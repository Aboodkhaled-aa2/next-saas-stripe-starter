import { NextResponse } from "next/server";

import { env } from "@/env.mjs";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { buildCustomerAgentSystemPrompt } from "@/lib/ai/customer-agent";
import { toolSchemas } from "../vapi/route";

export const maxDuration = 60;

const VAPI_BASE_URL = env.VAPI_API_BASE_URL || "https://api.vapi.ai";
const ADMIN_PHONE_NUMBER = "+12076722426";
const SIGNALWIRE_PHONE_ID = "c2d2022b-c7cc-4906-a0d6-79ecc84fc6b0";
const EXPECTED_VAPI_SIP_CREDENTIAL_ID = "f3c91bc9-ba87-47de-b910-e90fb74b7bbe";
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

    if (
      env.VAPI_SIGNALWIRE_CREDENTIAL_ID !== EXPECTED_VAPI_SIP_CREDENTIAL_ID
    ) {
      return NextResponse.json(
        { error: "The configured Vapi SignalWire credential does not match the SIP destination already assigned to this SignalWire number. No changes were made." },
        { status: 409 },
      );
    }

    const profile = await prisma.businessProfile.findUnique({
      where: { userId: user.id },
      include: { aiPhoneSettings: true, user: { select: { role: true } } },
    });
    if (!profile) {
      return NextResponse.json(
        { error: "The admin business profile was not found." },
        { status: 404 },
      );
    }

    // Never claim a phone number already assigned to another account.
    const existingOwner = await prisma.phoneNumber.findUnique({
      where: { phoneNumber: ADMIN_PHONE_NUMBER },
    });
    if (existingOwner && existingOwner.userId !== user.id) {
      return NextResponse.json(
        { error: "This number is already assigned to another account. No reassignment was performed." },
        { status: 409 },
      );
    }
    if (
      existingOwner &&
      existingOwner.providerId !== SIGNALWIRE_PHONE_ID
    ) {
      return NextResponse.json(
        { error: "The saved SignalWire phone ID does not match the verified number record. No changes were made." },
        { status: 409 },
      );
    }

    // Reuse an existing Vapi import when present; otherwise import this already-owned
    // SignalWire number. This endpoint never purchases or releases phone numbers.
    const phoneList = await vapiRequest("/phone-number", { method: "GET" });
    const phoneListItems = Array.isArray(phoneList)
      ? phoneList
      : isRecord(phoneList) && Array.isArray(phoneList.data)
        ? phoneList.data
        : [];
    const importedPhone = phoneListItems.find(
      (item: unknown) =>
        isRecord(item) &&
        (item.number === ADMIN_PHONE_NUMBER || item.numberE164 === ADMIN_PHONE_NUMBER),
    );
    let vapiPhoneNumberId =
      isRecord(importedPhone) && typeof importedPhone.id === "string"
        ? importedPhone.id
        : "";

    if (!vapiPhoneNumberId) {
      const imported = await vapiRequest("/phone-number", {
        method: "POST",
        body: JSON.stringify({
          provider: "byo-phone-number",
          number: ADMIN_PHONE_NUMBER,
          numberE164CheckEnabled: false,
          credentialId: env.VAPI_SIGNALWIRE_CREDENTIAL_ID,
          name: "Smart Cleaning Desk Admin Phone",
          server: {
            url: `${APP_BASE_URL}/api/ai-phone/vapi`,
            timeoutSeconds: 30,
            headers: { Authorization: `Bearer ${env.VAPI_WEBHOOK_SECRET}` },
          },
        }),
      });
      vapiPhoneNumberId =
        isRecord(imported) && typeof imported.id === "string" ? imported.id : "";
    }

    if (!vapiPhoneNumberId) {
      throw new Error("Vapi did not confirm the admin phone number import.");
    }

    let phone = existingOwner;
    if (!phone) {
      phone = await prisma.phoneNumber.create({
        data: {
          userId: user.id,
          provider: "SIGNALWIRE",
          providerId: SIGNALWIRE_PHONE_ID,
          phoneNumber: ADMIN_PHONE_NUMBER,
          countryCode: "US",
          status: "ACTIVE",
          metadata: {
            provisioningStatus: "ADMIN_CONNECTED",
            vapiPhoneNumberId,
            vapiCredentialId: env.VAPI_SIGNALWIRE_CREDENTIAL_ID,
            signalWireInboundResource: "Smart Cleaning Desk Vapi Inbound",
          },
        },
      });
    } else {
      const previousMetadata = isRecord(phone.metadata) ? phone.metadata : {};
      phone = await prisma.phoneNumber.update({
        where: { id: phone.id },
        data: {
          status: "ACTIVE",
          metadata: {
            ...previousMetadata,
            provisioningStatus: "ADMIN_CONNECTED",
            vapiPhoneNumberId,
            vapiCredentialId: env.VAPI_SIGNALWIRE_CREDENTIAL_ID,
            signalWireInboundResource: "Smart Cleaning Desk Vapi Inbound",
          },
        },
      });
    }

    const settings = await prisma.aIPhoneSettings.upsert({
      where: { businessProfileId: profile.id },
      create: {
        businessProfileId: profile.id,
        status: "ACTIVE",
        provider: "Vapi",
        phoneNumber: ADMIN_PHONE_NUMBER,
        assistantName: "Smart Cleaning Desk Admin Assistant",
        enabled: true,
      },
      update: {
        status: "ACTIVE",
        provider: "Vapi",
        phoneNumber: ADMIN_PHONE_NUMBER,
        assistantName: "Smart Cleaning Desk Admin Assistant",
        enabled: true,
      },
    });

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
    const configuredGreeting = settings.greeting?.trim();
    const greeting = configuredGreeting || "How can I help you today?";
    const firstMessage = greeting.toLowerCase().includes(businessName.toLowerCase())
      ? greeting
      : `Thank you for calling ${businessName}. ${greeting}`;

    const existingAssistantId = settings.vapiAssistantId?.trim() || "";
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

    try {
      await vapiRequest(`/phone-number/${encodeURIComponent(vapiPhoneNumberId)}`, {
        method: "PATCH",
        body: JSON.stringify({ assistantId }),
      });
    } catch (error) {
      if (!assistantExists) {
        await vapiRequest(`/assistant/${encodeURIComponent(assistantId)}`, {
          method: "DELETE",
        }).catch(() => null);
      }
      throw error;
    }

    const [verifiedPhone, verifiedAssistant] = await Promise.all([
      vapiRequest(`/phone-number/${encodeURIComponent(vapiPhoneNumberId)}`, {
        method: "GET",
      }),
      vapiRequest(`/assistant/${encodeURIComponent(assistantId)}`, {
        method: "GET",
      }),
    ]);
    if (
      !isRecord(verifiedPhone) ||
      verifiedPhone.assistantId !== assistantId ||
      !isRecord(verifiedAssistant) ||
      !isRecord(verifiedAssistant.model) ||
      verifiedAssistant.model.provider !== "openai" ||
      verifiedAssistant.model.model !== "gpt-4o"
    ) {
      throw new Error("Vapi verification failed: the phone number, assistant, or GPT-4o model did not match. The connection was not reported as successful.");
    }

    await prisma.aIPhoneSettings.update({
      where: { id: settings.id },
      data: { vapiAssistantId: assistantId },
    });

    return NextResponse.json({
      success: true,
      assistantId,
      phoneNumber: ADMIN_PHONE_NUMBER,
      phoneNumberId: vapiPhoneNumberId,
      updatedExisting: assistantExists,
      model: "gpt-4o",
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
