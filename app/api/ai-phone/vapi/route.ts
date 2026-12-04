import { NextResponse } from "next/server";

import { env } from "@/env.mjs";

import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import {
  buildCustomerAgentSystemPrompt,
  type CustomerAgentBusinessProfile,
} from "@/lib/ai/customer-agent";
import { executeCustomerAgentToolCall } from "@/lib/ai/customer-agent-runtime";

const APP_BASE_URL =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : env.NEXT_PUBLIC_APP_URL || "https://www.smartcleaningdesk.com";
const VAPI_WEBHOOK_URL = `${APP_BASE_URL}/api/ai-phone/vapi`;

export const toolSchemas = [
  {
    type: "function",
    function: {
      name: "save_customer_lead",
      description:
        "Save or update a cleaning business lead when a caller provides contact information or requests a service.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          name: { type: ["string", "null"] },
          phone: { type: ["string", "null"] },
          email: { type: ["string", "null"] },
          service: { type: ["string", "null"] },
          location: { type: ["string", "null"] },
          notes: { type: ["string", "null"] },
        },
        required: ["name", "phone", "email", "service", "location", "notes"],
        additionalProperties: false,
      },
    },
    server: {
      url: VAPI_WEBHOOK_URL,
      headers: env.VAPI_WEBHOOK_SECRET
        ? { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` }
        : undefined,
    },
  },
  {
    type: "function",
    function: {
      name: "get_booking_duration_rules",
      description:
        "Read the company's configured cleaning appointment duration. Never invent a duration.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          bedrooms: { type: ["number", "null"] },
          bathrooms: { type: ["number", "null"] },
          propertySize: { type: ["string", "null"] },
        },
        required: ["bedrooms", "bathrooms", "propertySize"],
        additionalProperties: false,
      },
    },
    server: {
      url: VAPI_WEBHOOK_URL,
      headers: env.VAPI_WEBHOOK_SECRET
        ? { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` }
        : undefined,
    },
  },
  {
    type: "function",
    function: {
      name: "find_booking",
      description:
        "Find a caller's non-cancelled booking using phone or email. Use this before changing or cancelling a booking.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          customerPhone: { type: ["string", "null"] },
          customerEmail: { type: ["string", "null"] },
        },
        required: ["customerPhone", "customerEmail"],
        additionalProperties: false,
      },
    },
    server: {
      url: VAPI_WEBHOOK_URL,
      headers: env.VAPI_WEBHOOK_SECRET
        ? { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` }
        : undefined,
    },
  },
  {
    type: "function",
    function: {
      name: "check_booking_availability",
      description:
        "Check whether a requested appointment window is available. Always use this before promising an appointment time.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          startAt: { type: "string" },
          endAt: { type: "string" },
          employeeId: { type: ["string", "null"] },
          travelBufferMinutes: { type: "number" },
          bedrooms: { type: ["number", "null"] },
          bathrooms: { type: ["number", "null"] },
          propertySize: { type: ["string", "null"] },
        },
        required: [
          "startAt",
          "endAt",
          "employeeId",
          "travelBufferMinutes",
          "bedrooms",
          "bathrooms",
          "propertySize",
        ],
        additionalProperties: false,
      },
    },
    server: {
      url: VAPI_WEBHOOK_URL,
      headers: env.VAPI_WEBHOOK_SECRET
        ? { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` }
        : undefined,
    },
  },
  {
    type: "function",
    function: {
      name: "create_booking",
      description:
        "Create a cleaning appointment only after the requested time has been checked and confirmed as available.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          customerName: { type: "string" },
          customerPhone: { type: ["string", "null"] },
          customerEmail: { type: ["string", "null"] },
          address: { type: ["string", "null"] },
          service: { type: "string" },
          propertyType: { type: ["string", "null"] },
          bedrooms: { type: ["number", "null"] },
          bathrooms: { type: ["number", "null"] },
          propertySize: { type: ["string", "null"] },
          notes: { type: ["string", "null"] },
          startAt: { type: "string" },
          durationMinutes: { type: "number" },
          travelBufferMinutes: { type: "number" },
          employeeId: { type: ["string", "null"] },
        },
        required: [
          "customerName",
          "customerPhone",
          "customerEmail",
          "address",
          "service",
          "propertyType",
          "bedrooms",
          "bathrooms",
          "propertySize",
          "notes",
          "startAt",
          "durationMinutes",
          "travelBufferMinutes",
          "employeeId",
        ],
        additionalProperties: false,
      },
    },
    server: {
      url: VAPI_WEBHOOK_URL,
      headers: env.VAPI_WEBHOOK_SECRET
        ? { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` }
        : undefined,
    },
  },
  {
    type: "function",
    function: {
      name: "reschedule_booking",
      description:
        "Move an existing customer booking to a new appointment time after checking the new time for conflicts.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          bookingId: { type: "string" },
          customerPhone: { type: ["string", "null"] },
          customerEmail: { type: ["string", "null"] },
          newStartAt: { type: "string" },
        },
        required: ["bookingId", "customerPhone", "customerEmail", "newStartAt"],
        additionalProperties: false,
      },
    },
    server: {
      url: VAPI_WEBHOOK_URL,
      headers: env.VAPI_WEBHOOK_SECRET
        ? { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` }
        : undefined,
    },
  },
  {
    type: "function",
    function: {
      name: "cancel_booking",
      description:
        "Cancel an existing customer booking only when the caller clearly asks to cancel.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          bookingId: { type: "string" },
          customerPhone: { type: ["string", "null"] },
          customerEmail: { type: ["string", "null"] },
        },
        required: ["bookingId", "customerPhone", "customerEmail"],
        additionalProperties: false,
      },
    },
    server: {
      url: VAPI_WEBHOOK_URL,
      headers: env.VAPI_WEBHOOK_SECRET
        ? { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` }
        : undefined,
    },
  },
];

type VapiMessage = {
  type?: string;
  call?: {
    id?: string;
    status?: string;
    startedAt?: string | null;
    endedAt?: string | null;
    duration?: number | null;
    phoneNumber?: {
      id?: string | null;
      number?: string | null;
    } | null;
    phoneNumberId?: string | null;
    assistantId?: string | null;
    durationSeconds?: number | null;
    durationMs?: number | null;
    endedReason?: string | null;
  } | null;
  startedAt?: string | null;
  endedAt?: string | null;
  phoneNumber?: {
    id?: string | null;
    number?: string | null;
  } | null;
  phoneNumberId?: string | null;
  assistantId?: string | null;
  durationSeconds?: number | null;
  durationMs?: number | null;
  endedReason?: string | null;
  toolCallList?: Array<{
    id?: string;
    name?: string;
    parameters?: Record<string, unknown>;
    function?: {
      name?: string;
      arguments?: Record<string, unknown> | string;
    };
  }>;
  toolWithToolCallList?: Array<{
    name?: string;
    toolCall?: {
      id?: string;
      parameters?: Record<string, unknown>;
      function?: {
        name?: string;
        arguments?: Record<string, unknown> | string;
      };
    };
  }>;
};

function getCalledNumber(message: VapiMessage) {
  return (
    message.call?.phoneNumber?.number?.trim() ||
    message.phoneNumber?.number?.trim() ||
    ""
  );
}

function getVapiPhoneNumberId(message: VapiMessage) {
  return (
    message.call?.phoneNumber?.id?.trim() ||
    message.call?.phoneNumberId?.trim() ||
    message.phoneNumber?.id?.trim() ||
    message.phoneNumberId?.trim() ||
    ""
  );
}

async function getBusinessByPhone(phoneNumber: string) {
  if (!phoneNumber) {
    return null;
  }

  return prisma.aIPhoneSettings.findFirst({
    where: {
      phoneNumber,
      status: {
        in: ["READY", "ACTIVE"],
      },
      enabled: true,
    },
    include: {
      businessProfile: true,
    },
  });
}

async function getBusinessByVapiPhoneNumberId(vapiPhoneNumberId: string) {
  if (!vapiPhoneNumberId) {
    return null;
  }

  const phone = await prisma.phoneNumber.findFirst({
    where: {
      status: "ACTIVE",
      metadata: {
        path: ["vapiPhoneNumberId"],
        equals: vapiPhoneNumberId,
      },
    },
    select: {
      phoneNumber: true,
    },
  });

  if (!phone?.phoneNumber) {
    return null;
  }

  return getBusinessByPhone(phone.phoneNumber);
}

async function getBusinessByAssistantId(assistantId: string) {
  if (!assistantId) return null;

  return prisma.aIPhoneSettings.findFirst({
    where: { vapiAssistantId: assistantId },
    include: { businessProfile: true },
  });
}

async function getBusinessForMessage(message: VapiMessage) {
  const vapiPhoneNumberId = getVapiPhoneNumberId(message);
  if (vapiPhoneNumberId) {
    const configuration = await getBusinessByVapiPhoneNumberId(vapiPhoneNumberId);
    if (configuration?.businessProfile) return configuration;
  }

  const phoneConfiguration = await getBusinessByPhone(getCalledNumber(message));
  if (phoneConfiguration?.businessProfile) return phoneConfiguration;

  const assistantId = message.call?.assistantId?.trim() || message.assistantId?.trim() || "";
  return getBusinessByAssistantId(assistantId);
}

function buildKnowledge(
  businessProfile: NonNullable<
    Awaited<ReturnType<typeof getBusinessByPhone>>
  >["businessProfile"],
): CustomerAgentBusinessProfile {
  return {
    businessName: businessProfile.businessName,
    businessPhone: businessProfile.businessPhone,
    businessEmail: businessProfile.businessEmail,
    websiteUrl: businessProfile.websiteUrl,
    services: businessProfile.services,
    serviceAreas: businessProfile.serviceAreas,
    pricing: businessProfile.pricing,
    businessHours: businessProfile.businessHours,
    paymentMethods: businessProfile.paymentMethods,
    bookingRules: businessProfile.bookingRules,
    cancellationPolicy: businessProfile.cancellationPolicy,
    reschedulingPolicy: businessProfile.reschedulingPolicy,
    aiInstructions: businessProfile.aiInstructions,
    aiTone: businessProfile.aiTone,
    humanHandoffInstructions: businessProfile.humanHandoffInstructions,
    additionalNotes: businessProfile.additionalNotes,
  };
}

function normalizeToolCalls(message: VapiMessage) {
  const directCalls = (message.toolCallList ?? []).map((call) => ({
    id: call.id ?? "",
    name: call.name ?? call.function?.name ?? "",
    parameters:
      typeof call.function?.arguments === "string"
        ? safeJsonObject(call.function.arguments)
        : call.parameters ?? call.function?.arguments ?? {},
  }));

  const wrappedCalls = (message.toolWithToolCallList ?? []).map((item) => {
    const rawArguments =
      item.toolCall?.function?.arguments ?? item.toolCall?.parameters ?? {};

    return {
      id: item.toolCall?.id ?? "",
      name: item.name ?? item.toolCall?.function?.name ?? "",
      parameters:
        typeof rawArguments === "string"
          ? safeJsonObject(rawArguments)
          : rawArguments,
    };
  });

  const calls = [...directCalls, ...wrappedCalls].filter(
    (call) => call.id && call.name,
  );

  // Vapi payloads can expose the same call in both supported shapes.
  // Deduplicate by call ID to prevent executing a booking twice.
  return Array.from(new Map(calls.map((call) => [call.id, call])).values());
}



function getCallDurationSeconds(message: VapiMessage) {
  const duration = message.call?.duration ?? message.call?.durationSeconds ?? message.durationSeconds;
  const durationMs = message.call?.durationMs ?? message.durationMs;

  if (typeof duration === "number" && Number.isFinite(duration) && duration >= 0) {
    return Math.round(duration);
  }
  if (typeof durationMs === "number" && Number.isFinite(durationMs) && durationMs >= 0) {
    return Math.round(durationMs / 1000);
  }

  const startedAt = message.call?.startedAt ?? message.startedAt;
  const endedAt = message.call?.endedAt ?? message.endedAt;

  if (!startedAt || !endedAt) {
    return null;
  }

  const start = new Date(startedAt).getTime();
  const end = new Date(endedAt).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return null;
  }

  return Math.round((end - start) / 1000);
}

function isAdminVoiceAccount(user: {
  role?: string | null;
  email?: string | null;
} | null | undefined) {
  return (
    user?.role === "ADMIN" ||
    user?.email?.toLowerCase() === "tawilabood8@gmail.com"
  );
}

async function hasActivePaidVoiceSubscription(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, email: true, stripeSubscriptionId: true },
  });

  // Use the same admin identity for tool access, minute allowance, and usage billing.
  if (isAdminVoiceAccount(user)) {
    return true;
  }

  // Internal free trials do not create Stripe subscriptions. Do not call Stripe
  // at all for those demo accounts.
  if (!user?.stripeSubscriptionId) {
    return false;
  }

  try {
    const subscription = await stripe.subscriptions.retrieve(
      user.stripeSubscriptionId,
    );
    return ["active", "trialing"].includes(subscription.status);
  } catch (error) {
    console.error("[VAPI PAID SUBSCRIPTION CHECK FAILED]", {
      userId,
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return false;
  }
}

async function hasVoiceMinutesAvailable(userId: string, plan: string | null | undefined) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      email: true,
      role: true,
      stripeSubscriptionId: true,
      extraVoiceMinutes: true,
      trialStartedAt: true,
      trialEndsAt: true,
    },
  });

  const isAdminAccount = isAdminVoiceAccount(user);
  // Admin always uses the Pro allowance: 500 included minutes per month.
  const effectivePlan = isAdminAccount ? "PRO" : plan;

  const now = Date.now();
  // Admin uses the same monthly included-minute allowance as a paid
  // subscriber; it must never fall into the internal free-trial bucket.
  const trialActive =
    !isAdminAccount &&
    !user?.stripeSubscriptionId &&
    Boolean(user?.trialEndsAt && user.trialEndsAt.getTime() > now);

  const trialVoiceMinutes =
    plan === "PRO" ? 30 : plan === "BUSINESS" ? 15 : 0;

  if (trialActive) {
    if (trialVoiceMinutes <= 0) {
      return {
        allowed: false,
        reason: "AI Phone requires a Business or Pro plan.",
      };
    }

    const trialStart = user?.trialStartedAt ?? new Date(now);
    const usage = await prisma.voiceUsage.aggregate({
      where: {
        userId,
        source: "VAPI_CALL",
        startedAt: {
          gte: trialStart,
          lt: user?.trialEndsAt ?? new Date(now),
        },
        metadata: {
          path: ["billingPeriod"],
          equals: "trial",
        },
      },
      _sum: { billedMinutes: true },
    });

    const usedTrialMinutes = usage._sum.billedMinutes ?? 0;
    const remaining = Math.max(trialVoiceMinutes - usedTrialMinutes, 0);

    return {
      allowed: remaining >= 10 / 60,
      remaining,
      maxDurationSeconds: Math.max(10, Math.floor(remaining * 60)),
      reason:
        remaining < 10 / 60
          ? "Trial voice minutes exhausted. Choose a plan to continue."
          : null,
    };
  }

  const planSupportsVoice =
    effectivePlan === "PRO" || effectivePlan === "BUSINESS";
  if (!planSupportsVoice) {
    return {
      allowed: false,
      reason: "AI Phone requires a Business or Pro plan.",
    };
  }

  const extraVoiceMinutes = Math.max(user?.extraVoiceMinutes ?? 0, 0);
  let includedRemaining = 0;
  let usagePeriodStart: Date | null = null;
  let usagePeriodEnd: Date | null = null;

  if (isAdminAccount && !user?.stripeSubscriptionId) {
    // Admin has no Stripe subscription, so use a calendar-month period.
    usagePeriodStart = new Date(now);
    usagePeriodStart.setDate(1);
    usagePeriodStart.setHours(0, 0, 0, 0);
    usagePeriodEnd = new Date(usagePeriodStart);
    usagePeriodEnd.setMonth(usagePeriodEnd.getMonth() + 1);
  } else if (user?.stripeSubscriptionId) {
    try {
      const subscription = await stripe.subscriptions.retrieve(
        user.stripeSubscriptionId,
      );

      if (["active", "trialing"].includes(subscription.status)) {
        usagePeriodStart = new Date(subscription.current_period_start * 1000);
        usagePeriodEnd = new Date(subscription.current_period_end * 1000);
      }
    } catch (error) {
      console.error("Unable to verify subscription for included AI Phone minutes:", error);
      // Purchased minutes remain independently usable if Stripe is unavailable.
    }
  }

  if (usagePeriodStart && usagePeriodEnd) {
    const includedVoiceMinutes = effectivePlan === "PRO" ? 500 : 200;
    const usage = await prisma.voiceUsage.aggregate({
      where: {
        userId,
        source: "VAPI_CALL",
        startedAt: { gte: usagePeriodStart, lt: usagePeriodEnd },
      },
      _sum: { includedMinutesUsed: true },
    });
    includedRemaining = Math.max(
      includedVoiceMinutes - (usage._sum.includedMinutesUsed ?? 0),
      0,
    );
  }

  const remaining = includedRemaining + extraVoiceMinutes;

  return {
    allowed: remaining >= 10 / 60,
    remaining,
    maxDurationSeconds: Math.max(10, Math.floor(remaining * 60)),
    reason:
      remaining < 10 / 60
        ? "Voice minutes exhausted. Please add more minutes to continue."
        : null,
  };
}
function safeJsonObject(value: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(value) as unknown;

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return {};
  }

  return {};
}

export async function POST(request: Request) {
  try {
    const webhookSecret = env.VAPI_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "Vapi webhook authentication is not configured." },
        { status: 503 },
      );
    }

    const authorization = request.headers.get("authorization");
    const legacySecret = request.headers.get("x-vapi-secret");
    const suppliedSecret = authorization?.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : legacySecret?.trim();

    if (!suppliedSecret || suppliedSecret !== webhookSecret) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as { message?: VapiMessage };
    const message = body.message;

    if (!message?.type) {
      console.error("[VAPI WEBHOOK INVALID PAYLOAD]", { hasMessage: Boolean(message) });
      return NextResponse.json(
        { error: "Invalid Vapi webhook payload." },
        { status: 400 },
      );
    }

    console.info("[VAPI WEBHOOK RECEIVED]", {
      messageType: message.type,
      callId: message.call?.id ?? null,
      assistantId: message.call?.assistantId ?? message.assistantId ?? null,
      phoneNumberId: getVapiPhoneNumberId(message) || null,
      hasCalledNumber: Boolean(getCalledNumber(message)),
    });

    // Resolve the tenant from Vapi's immutable imported phone-number ID first.
    // Fall back to the E.164 number for older webhook payloads.
    const calledNumber = getCalledNumber(message);
    const vapiPhoneNumberId = getVapiPhoneNumberId(message);
    const configuration = await getBusinessForMessage(message);

    if (!configuration?.businessProfile) {
      console.error("[VAPI WEBHOOK UNMATCHED PHONE]", {
        messageType: message.type,
        callId: message.call?.id ?? null,
        vapiPhoneNumberId: vapiPhoneNumberId || null,
        hasCalledNumber: Boolean(calledNumber),
      });

      return NextResponse.json(
        { error: "AI Phone configuration was not found." },
        { status: 404 },
      );
    }

    if (message.type === "assistant-request") {
      const voiceUser = await prisma.user.findUnique({
        where: { id: configuration.businessProfile.userId },
        select: { plan: true, stripeSubscriptionId: true },
      });

      const voiceBalance = await hasVoiceMinutesAvailable(
        configuration.businessProfile.userId,
        voiceUser?.plan,
      );
      const bookingToolsEnabled = await hasActivePaidVoiceSubscription(
        configuration.businessProfile.userId,
      );

      if (!voiceBalance.allowed) {
        return NextResponse.json(
          {
            error: voiceBalance.reason ?? "Voice minutes are unavailable.",
          },
          { status: 402 },
        );
      }

      const knowledge = buildKnowledge(configuration.businessProfile);
      const systemPrompt = buildCustomerAgentSystemPrompt(knowledge);
      const phoneSystemPrompt = `${systemPrompt}

PHONE CALL OPENING AND SERVICE RULES:
- At the start of every call, clearly say the exact business name: ${knowledge.businessName || "the company name configured for this business"}. Do not introduce yourself without identifying the company.
- Use a warm, natural greeting, then ask how you can help. Do not skip the company name even if a custom greeting is configured.
- Never end a call immediately after the caller states a request. First understand the request, answer what you can, and ask the next necessary question.
- Ask one clear question at a time. Do not make the caller repeat information already provided.
- This phone line may be running in demo/trial mode. The server will only expose interactive tools when the business has an active paid subscription.
- If tools are not available, explain politely that this is a demonstration line: you can explain services and answer general questions, but cannot check live availability, save leads, or place a booking during the trial. Do not collect full booking details as if making a real reservation, do not promise a slot, and do not imply a booking was made.
- When booking tools are available, follow this sequence for every real booking request:
  - Treat any clear request to schedule, book, reserve, or arrange a cleaning appointment as a booking request, not a general question.
  - For every booking request, collect the requested date and time plus the property details required by the company's duration rules. If a date or time is missing, ask the caller; never invent one.
  - Before calling create_booking, you MUST call get_booking_duration_rules with the caller's property details when duration depends on them. Then you MUST call check_booking_availability for the exact requested date and time. Do not skip either required tool, and do not claim the time is available based on business hours or assumptions.
  - If check_booking_availability returns available: false, do not call create_booking for that slot. Offer only the alternative times returned by the tool and ask which one the caller prefers.
  - If check_booking_availability returns success: false, explain that you could not verify availability and do not promise or book the appointment.
  - Call create_booking only after the requested slot has been confirmed available and all required customer details have been collected. A successful availability check is not a booking.
  - If the caller asks for any time today but gives no time, ask what time they prefer, then check that exact time. If the caller asks whether there is any availability today without a preferred time, check suitable slots during the business hours returned in the business context; if the exact business timezone or hours cannot be determined, ask a clarifying question rather than inventing a slot.
  - Never tell the caller that an appointment is scheduled unless create_booking returns success: true.
- Never end the call until you have either answered the caller's question, completed the requested action, or clearly explained what information/action is still needed and offered an appropriate next step.

PHONE CALL ENDING RULES (HIGHEST PRIORITY):
- Once the caller's request has been handled, treat a clear closing signal as the end of the conversation. Closing signals include "goodbye", "bye", "that's all", "I'm all set", and a brief "thank you" or "thanks for checking" when it follows a completed answer or a clear explanation that the requested time is unavailable.
- On the first clear closing signal, immediately invoke the endCall tool in that same assistant turn. Do not wait for the caller to say goodbye a second time.
- Do not speak a farewell before invoking endCall. Do not say "goodbye", "thank you", "you're welcome", "take care", or any other closing phrase yourself; the endCall tool handles termination.
- After invoking endCall, do not generate another conversational response.
- Never continue a closing exchange, repeat acknowledgments, or ask "anything else?" after the caller has given a clear closing signal.
- Do not invoke endCall if the caller is asking a new question, requesting another action, answering a question needed to complete the request, or explicitly asking you to wait.
- If the caller's requested time is unavailable, first offer the alternative times returned by the availability tool. If the caller declines or indicates they are done (including "thanks for checking"), invoke endCall immediately.
- Never claim an appointment is booked unless create_booking returned success: true.
- If check_booking_availability returns success: false, do not say the requested time is available.
- If create_booking returns success: false, clearly tell the caller the booking was NOT completed; offer an alternative time or human follow-up.
- Only confirm the exact date and time returned by a successful create_booking result. Do not treat an availability check as a booking.
- Never negotiate, discount, or change a price unless the configured business pricing explicitly authorizes it.
`;
      const maxDurationSeconds = Math.min(
        180,
        voiceBalance.maxDurationSeconds ?? 180,
      );

      console.info("[VAPI ASSISTANT CONFIGURED]", {
        callId: message.call?.id ?? null,
        bookingToolsEnabled,
        toolNames: [
          ...(bookingToolsEnabled
            ? toolSchemas.map((tool) => tool.function.name)
            : []),
          "endCall",
        ],
        maxDurationSeconds,
      });

      return NextResponse.json({
        assistant: {
          name: configuration.assistantName || "Smart Cleaning Desk Receptionist",
          firstMessage: (() => {
            const businessName =
              configuration.businessProfile.businessName?.trim() || "our cleaning company";
            const configuredGreeting = configuration.greeting?.trim();
            const greeting = configuredGreeting || "How can I help you today?";
            return greeting.toLowerCase().includes(businessName.toLowerCase())
              ? greeting
              : `Thank you for calling ${businessName}. ${greeting}`;
          })(),
          maxDurationSeconds,
          model: {
            provider: "openai",
            model: "gpt-4o",
            messages: [
              {
                role: "system",
                content: phoneSystemPrompt,
              },
            ],
            tools: [
            ...(bookingToolsEnabled ? toolSchemas : []),
            { type: "endCall" },
          ],
          },
          serverMessages: [
            "end-of-call-report",
            "tool-calls",
          ],
          server: {
            url: VAPI_WEBHOOK_URL,
            headers: env.VAPI_WEBHOOK_SECRET
              ? { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` }
              : undefined,
          },
        },
      });
    }

    if (message.type === "end-of-call-report") {
      const callId = message.call?.id?.trim();

      if (!callId) {
        console.error("[VAPI END REPORT INVALID]", { reason: "missing_call_id" });
        return NextResponse.json({ error: "Missing Vapi call ID." }, { status: 400 });
      }

      const durationSeconds = getCallDurationSeconds(message);
      console.info("[VAPI END REPORT PARSED]", {
        callId,
        durationSeconds,
        hasStartedAt: Boolean(message.call?.startedAt ?? message.startedAt),
        hasEndedAt: Boolean(message.call?.endedAt ?? message.endedAt),
      });

      if (durationSeconds === null) {
        return NextResponse.json(
          { error: "Missing Vapi call duration." },
          { status: 400 },
        );
      }

      const billedMinutes = durationSeconds / 60;

      const existingUsage = await prisma.voiceUsage.findUnique({
        where: { callId },
        select: { id: true },
      });

      if (existingUsage) {
        console.info("[VAPI USAGE DUPLICATE IGNORED]", { callId });
        return NextResponse.json({ ok: true, duplicate: true });
      }

      const user = await prisma.user.findUnique({
        where: { id: configuration.businessProfile.userId },
        select: {
          email: true,
          role: true,
          plan: true,
          stripeSubscriptionId: true,
          trialStartedAt: true,
          trialEndsAt: true,
          extraVoiceMinutes: true,
        },
      });

      const isAdminAccount = isAdminVoiceAccount(user);
      const trialActive =
        !isAdminAccount &&
        !user?.stripeSubscriptionId &&
        Boolean(user?.trialEndsAt && user.trialEndsAt.getTime() > Date.now());

      const includedVoiceMinutes = isAdminAccount
        ? 500
        : user?.plan === "PRO"
          ? 500
          : user?.plan === "BUSINESS"
            ? 200
            : 0;
      const trialVoiceMinutes =
        user?.plan === "PRO" ? 30 : user?.plan === "BUSINESS" ? 15 : 0;

      let includedRemaining = 0;
      let trialUsageMinutes = 0;

      if (trialActive && trialVoiceMinutes > 0) {
        const trialStart = user?.trialStartedAt ?? new Date();
        const trialUsage = await prisma.voiceUsage.aggregate({
          where: {
            userId: configuration.businessProfile.userId,
            source: "VAPI_CALL",
            startedAt: {
              gte: trialStart,
              lt: user?.trialEndsAt ?? new Date(),
            },
            metadata: {
              path: ["billingPeriod"],
              equals: "trial",
            },
          },
          _sum: {
            billedMinutes: true,
          },
        });

        trialUsageMinutes = trialUsage._sum.billedMinutes ?? 0;
        includedRemaining = Math.max(
          trialVoiceMinutes - trialUsageMinutes,
          0,
        );
      }

      let usagePeriodStart: Date | null = null;
      let usagePeriodEnd: Date | null = null;

      if (isAdminAccount && !user?.stripeSubscriptionId) {
        // Match the paid subscriber's accounting flow using the admin's
        // calendar-month allowance when there is no Stripe billing period.
        usagePeriodStart = new Date();
        usagePeriodStart.setDate(1);
        usagePeriodStart.setHours(0, 0, 0, 0);
        usagePeriodEnd = new Date(usagePeriodStart);
        usagePeriodEnd.setMonth(usagePeriodEnd.getMonth() + 1);
      } else if (!trialActive && user?.stripeSubscriptionId) {
        try {
          const subscription = await stripe.subscriptions.retrieve(
            user.stripeSubscriptionId,
          );

          if (["active", "trialing"].includes(subscription.status)) {
            usagePeriodStart = new Date(subscription.current_period_start * 1000);
            usagePeriodEnd = new Date(subscription.current_period_end * 1000);
          }
        } catch (error) {
          console.error(
            "Failed to retrieve Stripe subscription while recording AI Phone usage:",
            error,
          );
        }
      }

      if (usagePeriodStart && usagePeriodEnd && includedVoiceMinutes > 0) {
        const usage = await prisma.voiceUsage.aggregate({
          where: {
            userId: configuration.businessProfile.userId,
            source: "VAPI_CALL",
            startedAt: {
              gte: usagePeriodStart,
              lt: usagePeriodEnd,
            },
          },
          _sum: { includedMinutesUsed: true },
        });

        includedRemaining = Math.max(
          includedVoiceMinutes - (usage._sum.includedMinutesUsed ?? 0),
          0,
        );
      }

      const includedMinutesUsed = trialActive
        ? 0
        : Math.min(billedMinutes, includedRemaining);
      const trialMinutesUsed = trialActive
        ? Math.min(billedMinutes, includedRemaining)
        : 0;
      const extraMinutesUsed = trialActive
        ? 0
        : Math.max(billedMinutes - includedMinutesUsed, 0);

      let chargeableExtraMinutes = extraMinutesUsed;
      try {
        await prisma.$transaction(async (tx) => {
        const currentUsage = await tx.voiceUsage.findUnique({
          where: { callId },
          select: { id: true },
        });

        if (currentUsage) {
          return;
        }

        if (chargeableExtraMinutes > 0) {
          const deducted = await tx.user.updateMany({
            where: {
              id: configuration.businessProfile.userId,
              extraVoiceMinutes: {
                gte: chargeableExtraMinutes,
              },
            },
            data: {
              extraVoiceMinutes: {
                decrement: chargeableExtraMinutes,
              },
            },
          });

          if (deducted.count === 0) {
            const latestUser = await tx.user.findUnique({
              where: { id: configuration.businessProfile.userId },
              select: { extraVoiceMinutes: true },
            });

            const availableExtraMinutes = Math.max(
              latestUser?.extraVoiceMinutes ?? 0,
              0,
            );

            chargeableExtraMinutes = Math.min(
              chargeableExtraMinutes,
              availableExtraMinutes,
            );

            if (chargeableExtraMinutes > 0) {
              const retryDeduction = await tx.user.updateMany({
                where: {
                  id: configuration.businessProfile.userId,
                  extraVoiceMinutes: {
                    gte: chargeableExtraMinutes,
                  },
                },
                data: {
                  extraVoiceMinutes: {
                    decrement: chargeableExtraMinutes,
                  },
                },
              });

              if (retryDeduction.count === 0) {
                chargeableExtraMinutes = 0;
              }
            }
          }
        }

        await tx.voiceUsage.create({
          data: {
            userId: configuration.businessProfile.userId,
            callId,
            source: "VAPI_CALL",
            durationSeconds,
            billedMinutes,
            includedMinutesUsed,
            extraMinutesUsed: chargeableExtraMinutes,
            startedAt: message.call?.startedAt
              ? new Date(message.call.startedAt)
              : message.startedAt
                ? new Date(message.startedAt)
                : message.call?.endedAt
                  ? new Date(message.call.endedAt)
                  : message.endedAt
                    ? new Date(message.endedAt)
                    : new Date(),
            endedAt: message.call?.endedAt
              ? new Date(message.call.endedAt)
              : message.endedAt
                ? new Date(message.endedAt)
                : null,
            metadata: {
              billingPeriod: trialActive ? "trial" : "subscription",
              trialMinutesUsed,
              endedReason:
                typeof (message as { endedReason?: unknown }).endedReason === "string"
                  ? (message as { endedReason: string }).endedReason
                  : null,
            },
          },
        });
        });
      } catch (error) {
        if (
          error &&
          typeof error === "object" &&
          "code" in error &&
          error.code === "P2002"
        ) {
          console.info("[VAPI USAGE DUPLICATE RACE IGNORED]", { callId });
          return NextResponse.json({ ok: true, duplicate: true });
        }
        throw error;
      }

      console.info("[VAPI USAGE RECORDED]", {
        callId,
        durationSeconds,
        billedMinutes,
        includedMinutesUsed,
        trialMinutesUsed,
        extraMinutesUsed: chargeableExtraMinutes,
      });
      return NextResponse.json({ ok: true });
    }

    if (message.type === "tool-calls") {
      const toolCalls = normalizeToolCalls(message);
      const toolsEnabled = await hasActivePaidVoiceSubscription(
        configuration.businessProfile.userId,
      );

      if (!toolsEnabled) {
        console.warn("[VAPI DEMO TOOL CALLS BLOCKED]", {
          callId: message.call?.id ?? null,
          toolNames: toolCalls.map((toolCall) => toolCall.name),
        });
        return NextResponse.json({
          results: toolCalls.map((toolCall) => ({
            toolCallId: toolCall.id,
            result: JSON.stringify({
              success: false,
              error:
                "This is a demonstration line. Interactive tools and real bookings are available after activating a paid subscription.",
            }),
          })),
        });
      }
      const results: Array<{
        toolCallId: string;
        result: string;
      }> = [];

      console.info("[VAPI TOOL CALLS RECEIVED]", {
        callId: message.call?.id ?? null,
        count: toolCalls.length,
        toolNames: toolCalls.map((toolCall) => toolCall.name),
      });

      for (const toolCall of toolCalls) {
        let result: Record<string, unknown>;

        try {
          // Enforce an availability preflight on the server even if the voice model
          // attempts to call create_booking without first invoking the availability tool.
          if (toolCall.name === "create_booking") {
            const bookingArgs = toolCall.parameters;
            const startAt =
              typeof bookingArgs.startAt === "string"
                ? new Date(bookingArgs.startAt)
                : null;
            const durationMinutes =
              typeof bookingArgs.durationMinutes === "number"
                ? bookingArgs.durationMinutes
                : 0;

            if (
              !startAt ||
              Number.isNaN(startAt.getTime()) ||
              durationMinutes <= 0
            ) {
              result = {
                success: false,
                error: "A valid appointment date, time, and duration are required before checking availability.",
              };
            } else {
              const availability = await executeCustomerAgentToolCall({
                name: "check_booking_availability",
                arguments: {
                  startAt: startAt.toISOString(),
                  endAt: new Date(
                    startAt.getTime() + durationMinutes * 60_000,
                  ).toISOString(),
                  employeeId:
                    typeof bookingArgs.employeeId === "string"
                      ? bookingArgs.employeeId
                      : null,
                  travelBufferMinutes:
                    typeof bookingArgs.travelBufferMinutes === "number"
                      ? bookingArgs.travelBufferMinutes
                      : 0,
                  bedrooms:
                    typeof bookingArgs.bedrooms === "number"
                      ? bookingArgs.bedrooms
                      : null,
                  bathrooms:
                    typeof bookingArgs.bathrooms === "number"
                      ? bookingArgs.bathrooms
                      : null,
                  propertySize:
                    typeof bookingArgs.propertySize === "string"
                      ? bookingArgs.propertySize
                      : null,
                },
                userId: configuration.businessProfile.userId,
              });

              console.info("[VAPI BOOKING SERVER PREFLIGHT]", {
                callId: message.call?.id ?? null,
                success: availability.success === true,
                available: availability.available === true,
                error:
                  typeof availability.error === "string"
                    ? availability.error
                    : null,
              });

              if (
                availability.success !== true ||
                availability.available !== true
              ) {
                result = {
                  success: false,
                  error:
                    availability.success === true
                      ? "The requested appointment time is unavailable."
                      : "The requested appointment time could not be verified.",
                  alternativeTimes: availability.alternativeTimes ?? [],
                };
              } else {
                result = await executeCustomerAgentToolCall({
                  name: toolCall.name,
                  arguments: bookingArgs,
                  userId: configuration.businessProfile.userId,
                });
              }
            }
          } else {
            result = await executeCustomerAgentToolCall({
              name: toolCall.name,
              arguments: toolCall.parameters,
              userId: configuration.businessProfile.userId,
            });
          }

          if (toolCall.name === "check_booking_availability") {
            console.info("[VAPI BOOKING AVAILABILITY RESULT]", {
              callId: message.call?.id ?? null,
              success: result.success === true,
              available: result.available === true,
              durationMinutes:
                typeof result.durationMinutes === "number" ? result.durationMinutes : null,
              conflictCount: Array.isArray(result.conflicts) ? result.conflicts.length : 0,
              alternativeCount: Array.isArray(result.alternativeTimes)
                ? result.alternativeTimes.length
                : 0,
              error: typeof result.error === "string" ? result.error : null,
            });
          }

          if (toolCall.name === "create_booking") {
            console.info("[VAPI BOOKING CREATE RESULT]", {
              callId: message.call?.id ?? null,
              success: result.success === true,
              startAt:
                result.booking && typeof result.booking === "object" &&
                "startAt" in result.booking
                  ? result.booking.startAt
                  : null,
              error: typeof result.error === "string" ? result.error : null,
            });
          }

          console.info("[VAPI TOOL CALL COMPLETED]", {
            callId: message.call?.id ?? null,
            toolName: toolCall.name,
            success: result.success === true,
          });
        } catch (error) {
          console.error("[VAPI TOOL EXECUTION FAILED]", {
            callId: message.call?.id ?? null,
            toolName: toolCall.name,
            errorName: error instanceof Error ? error.name : "UnknownError",
          });

          result = {
            success: false,
            error: "The requested action could not be completed. Please offer a human follow-up.",
          };
        }

        results.push({
          toolCallId: toolCall.id,
          result: JSON.stringify(result),
        });
      }

      return NextResponse.json({ results });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Vapi AI Phone webhook error:", error);

    return NextResponse.json(
      {
        error: "Vapi AI Phone webhook failed.",
      },
      { status: 500 },
    );
  }
}