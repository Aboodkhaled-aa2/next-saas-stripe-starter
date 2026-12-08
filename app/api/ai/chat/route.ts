import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { runCustomerAgent } from "@/lib/ai/customer-agent-runtime";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";

type UsageReservation = {
  id: string;
  extra: boolean;
};

async function reserveAiChatMessage(userId: string, isAdmin: boolean): Promise<UsageReservation | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      plan: true,
      stripeSubscriptionId: true,
      trialStartedAt: true,
      trialEndsAt: true,
    },
  });

  if (!user) return null;

  const now = new Date();
  const trialActive =
    !isAdmin &&
    !user.stripeSubscriptionId &&
    Boolean(user.trialEndsAt && user.trialEndsAt > now);

  const paidActive = Boolean(user.stripeSubscriptionId);
  if (!isAdmin && !trialActive && !paidActive) return null;

  let periodStart: Date;
  let periodEnd: Date;

  if (trialActive) {
    periodStart = user.trialStartedAt ?? now;
    periodEnd = user.trialEndsAt!;
  } else if (paidActive && user.stripeSubscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
    periodStart = new Date(subscription.current_period_start * 1000);
    periodEnd = new Date(subscription.current_period_end * 1000);
  } else {
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
    periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  }

  const includedLimit = isAdmin
    ? 15000
    : trialActive
      ? 100
      : user.plan === "PRO"
        ? 15000
        : user.plan === "BUSINESS"
          ? 6000
          : 3000;

  return prisma.$transaction(async (tx) => {
    // Serialize reservations per account so concurrent requests cannot overspend.
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;

    const [usage, account] = await Promise.all([
      tx.aIChatUsage.aggregate({
        where: {
          userId,
          status: { in: ["PENDING", "SENT"] },
          createdAt: { gte: periodStart, lt: periodEnd },
        },
        _sum: {
          includedMessagesUsed: true,
          extraMessagesUsed: true,
        },
      }),
      tx.user.findUnique({
        where: { id: userId },
        select: { extraMessageCredits: true },
      }),
    ]);

    const usedIncluded = usage._sum.includedMessagesUsed ?? 0;
    const extraBalance = account?.extraMessageCredits ?? 0;
    const useExtra = usedIncluded >= includedLimit;

    if (useExtra && (trialActive || extraBalance <= 0)) return null;

    if (useExtra) {
      await tx.user.update({
        where: { id: userId },
        data: { extraMessageCredits: { decrement: 1 } },
      });
    }

    const reservation = await tx.aIChatUsage.create({
      data: {
        userId,
        includedMessagesUsed: useExtra ? 0 : 1,
        extraMessagesUsed: useExtra ? 1 : 0,
        status: "PENDING",
      },
      select: { id: true },
    });

    return { id: reservation.id, extra: useExtra };
  });
}

async function releaseAiChatMessage(reservation: UsageReservation) {
  await prisma.$transaction(async (tx) => {
    await tx.aIChatUsage.delete({ where: { id: reservation.id } });
    if (reservation.extra) {
      const usage = await tx.aIChatUsage.findUnique({
        where: { id: reservation.id },
        select: { userId: true },
      });
      // The deleted row is unavailable; the user ID is restored by the caller instead.
    }
  });
}

export async function POST(req: Request) {
  let reservation: UsageReservation | null = null;
  let userId: string | null = null;

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const previousResponseId =
      typeof body.previousResponseId === "string"
        ? body.previousResponseId.trim()
        : undefined;

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    if (!user.id) {
      return NextResponse.json({ error: "User ID is missing" }, { status: 400 });
    }

    userId = user.id;
    reservation = await reserveAiChatMessage(user.id, user.role === "ADMIN");

    if (!reservation) {
      return NextResponse.json(
        { error: "Your AI message allowance is exhausted. Upgrade your plan or purchase extra AI messages." },
        { status: 402 },
      );
    }

    const result = await runCustomerAgent({
      userId: user.id,
      message,
      ...(previousResponseId ? { previousResponseId } : {}),
    });

    if (!result.text?.trim()) {
      throw new Error("AI returned an empty response.");
    }

    await prisma.aIChatUsage.update({
      where: { id: reservation.id },
      data: { status: "SENT" },
    });

    return NextResponse.json({
      success: true,
      message: result.text,
      responseId: result.responseId,
    });
  } catch (error) {
    if (reservation && userId) {
      await prisma.$transaction(async (tx) => {
        await tx.aIChatUsage.deleteMany({ where: { id: reservation!.id, userId: userId! } });
        if (reservation!.extra) {
          await tx.user.update({
            where: { id: userId! },
            data: { extraMessageCredits: { increment: 1 } },
          });
        }
      }).catch((releaseError) => {
        console.error("Failed to release AI message reservation:", releaseError);
      });
    }

    console.error("AI chat error:", error);
    return NextResponse.json({ error: "Failed to generate AI response" }, { status: 500 });
  }
}
