import { NextResponse } from "next/server";

import { env } from "@/env.mjs";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { buildCustomerAgentSystemPrompt } from "@/lib/ai/customer-agent";
import { toolSchemas } from "../vapi/route";

export const maxDuration = 60;

const VAPI_BASE_URL = env.VAPI_API_BASE_URL || "https://api.vapi.ai";
const APP_BASE_URL =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : env.NEXT_PUBLIC_APP_URL || "https://smartcleaningdesk.com";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

async function vapiRequest(path: string, init: RequestInit) {
  const response = await fetch(`${VAPI_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.VAPI_PRIVATE_API_KEY}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = isRecord(payload)
      ? String(payload.message ?? payload.error ?? "")
      : "";
    throw new Error(`Vapi ${init.method ?? "GET"} ${path} failed (${response.status}). ${detail.slice(0, 250)}`);
  }
  return payload;
}

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user?.id || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (!env.VAPI_PRIVATE_API_KEY || !env.VAPI_WEBHOOK_SECRET) {
      return NextResponse.json(
        { error: "Vapi API and webhook credentials are not configured." },
        { status: 503 },
      );
    }

    const profile = await prisma.businessProfile.findUnique({
      where: { userId: user.id },
      include: { aiPhoneSettings: true },
    });
    if (!profile?.aiPhoneSettings?.phoneNumber) {
      return NextResponse.json(
        { error: "No existing AI Phone number is assigned to the admin account." },
        { status: 409 },
      );
    }

    const phone = await prisma.phoneNumber.findFirst({
      where: {
        userId: user.id,
        phoneNumber: profile.aiPhoneSettings.phoneNumber,
        status: "ACTIVE",
      },
    });
    const metadata = isRecord(phone?.metadata) ? phone.metadata : {};
    const vapiPhoneNumberId =
      typeof metadata.vapiPhoneNumberId === "string"
        ? metadata.vapiPhoneNumberId
        : "";
    if (!phone || !vapiPhoneNumberId) {
      return NextResponse.json(
        { error: "The existing number has not been imported into Vapi yet. No number was purchased." },
        { status: 409 },
      );
    }

    const knowledge = {
      businessName: profile.businessName,
      businessPhone: profile.businessPhone,
      businessEmail: profile.businessEmail,
      websiteUrl: profile.websiteUrl,
      services: profile.services,
      serviceAreas: profile.serviceAreas,
      pricing: profile.pricing,
      businessHours: profile.businessHours,
      paymentMethods: profile.paymentMethods,
      bookingRules: profile.bookingRules,
      cancellationPolicy: profile.cancellationPolicy,
      reschedulingPolicy: profile.reschedulingPolicy,
      aiInstructions: profile.aiInstructions,
      aiTone: profile.aiTone,
      humanHandoffInstructions: profile.humanHandoffInstructions,
      additionalNotes: profile.additionalNotes,
    };
    const businessName = profile.businessName?.trim() || "our cleaning company";
    const configuredGreeting = profile.aiPhoneSettings.greeting?.trim();
    const greeting = configuredGreeting || "How can I help you today?";
    const firstMessage = greeting.toLowerCase().includes(businessName.toLowerCase())
      ? greeting
      : `Thank you for calling ${businessName}. ${greeting}`;

    const existingAssistantId = profile.aiPhoneSettings.vapiAssistantId?.trim() || "";
    let currentAssistant: unknown = null;
    let assistantExists = false;

    if (existingAssistantId) {
      try {
        currentAssistant = await vapiRequest(
          `/assistant/${encodeURIComponent(existingAssistantId)}`,
          { method: "GET" },
        );
        assistantExists = true;
      } catch (error) {
        // The admin may have deleted the assistant directly in Vapi.
        // If the saved ID is stale, create a replacement and attach it to
        // the same existing phone number below.
        if (!(error instanceof Error) || !/failed \(404\)/.test(error.message)) {
          throw error;
        }
        console.warn("[ADMIN VAPI ASSISTANT SETUP] Saved assistant ID no longer exists; creating a replacement.");
      }
    }

    const currentModel =
      isRecord(currentAssistant) && isRecord(currentAssistant.model)
        ? currentAssistant.model
        : {};

    const assistantConfig = {
      name: profile.aiPhoneSettings.assistantName || "Smart Cleaning Desk Receptionist",
      firstMessage,
      // Preserve existing nested model settings while explicitly synchronizing
      // the provider, model, current business prompt, and server-side tools.
      model: {
        ...currentModel,
        provider: "openai",
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: buildCustomerAgentSystemPrompt(knowledge),
          },
        ],
        tools: [...toolSchemas, { type: "endCall" }],
      },
      serverMessages: ["end-of-call-report", "tool-calls"],
      server: {
        url: `${APP_BASE_URL}/api/ai-phone/vapi`,
        timeoutSeconds: 30,
        backoffPlan: {
          type: "exponential",
          maxRetries: 3,
          baseDelaySeconds: 2,
        },
        headers: { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` },
      },
    };

    // BOOM is an explicit sync action: update the saved assistant instead of
    // treating an existing ID as proof that its model and webhook are current.
    const assistant = await vapiRequest(
      assistantExists
        ? `/assistant/${encodeURIComponent(existingAssistantId)}`
        : "/assistant",
      {
        method: assistantExists ? "PATCH" : "POST",
        body: JSON.stringify(assistantConfig),
      },
    );

    const assistantId = isRecord(assistant) && typeof assistant.id === "string"
      ? assistant.id
      : existingAssistantId;
    if (!assistantId) {
      throw new Error("Vapi did not return an assistant ID.");
    }

    // Verify the persisted assistant configuration instead of trusting the
    // PATCH response. Vapi may accept a request without retaining every field.
    const verifiedAssistant = await vapiRequest(
      `/assistant/${encodeURIComponent(assistantId)}`,
      { method: "GET" },
    );
    const verifiedModel =
      isRecord(verifiedAssistant) && isRecord(verifiedAssistant.model)
        ? verifiedAssistant.model
        : {};
    if (
      verifiedModel.provider !== "openai" ||
      verifiedModel.model !== "gpt-4o"
    ) {
      throw new Error(
        `Vapi assistant verification failed: expected openai/gpt-4o, received ${String(verifiedModel.provider ?? "unknown")}/${String(verifiedModel.model ?? "unknown")}.`,
      );
    }

    const verifiedServer =
      isRecord(verifiedAssistant) && isRecord(verifiedAssistant.server)
        ? verifiedAssistant.server
        : {};
    if (verifiedServer.url !== `${APP_BASE_URL}/api/ai-phone/vapi`) {
      throw new Error("Vapi assistant verification failed: the webhook URL was not saved.");
    }

    try {
      await vapiRequest(`/phone-number/${encodeURIComponent(vapiPhoneNumberId)}`, {
        method: "PATCH",
        body: JSON.stringify({ assistantId }),
      });

      // Confirm the existing number now points to this exact assistant.
      const verifiedPhone = await vapiRequest(
        `/phone-number/${encodeURIComponent(vapiPhoneNumberId)}`,
        { method: "GET" },
      );
      if (
        !isRecord(verifiedPhone) ||
        verifiedPhone.assistantId !== assistantId
      ) {
        throw new Error(
          "Vapi phone-number verification failed: the existing number is not connected to the synchronized assistant.",
        );
      }
    } catch (error) {
      if (!assistantExists) {
        await vapiRequest(`/assistant/${encodeURIComponent(assistantId)}`, {
          method: "DELETE",
        }).catch(() => null);
      }
      throw error;
    }

    await prisma.aIPhoneSettings.update({
      where: { id: profile.aiPhoneSettings.id },
      data: { vapiAssistantId: assistantId },
    });

    return NextResponse.json({
      success: true,
      verified: true,
      assistantId,
      phoneNumber: phone.phoneNumber,
      updatedExisting: assistantExists,
      model: "gpt-4o",
      phoneNumberConnected: true,
      webhookVerified: true,
    });
  } catch (error) {
    console.error("[ADMIN VAPI ASSISTANT SETUP]", {
      message: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to connect the Vapi assistant." },
      { status: 500 },
    );
  }
}
