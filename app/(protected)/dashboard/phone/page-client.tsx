"use client";

import { useEffect, useState } from "react";

type AIPhoneSettings = {
  phoneNumber: string | null;
  assistantName: string | null;
  vapiAssistantId?: string | null;
  status: string;
  enabled: boolean;
};

type AIPhoneResponse = {
  success?: boolean;
  aiPhoneSettings?: AIPhoneSettings | null;
  phoneNumber?: string;
  error?: string;
  message?: string;
};

export default function PhoneNumberPage() {
  const [settings, setSettings] = useState<AIPhoneSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [connectingAssistant, setConnectingAssistant] = useState(false);
  const [areaCode, setAreaCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadSettings() {
    try {
      const response = await fetch("/api/ai-phone", {
        cache: "no-store",
      });
      const data = (await response.json()) as AIPhoneResponse;

      if (!response.ok) {
        throw new Error(data.error || "Unable to load AI Phone settings.");
      }

      setSettings(data.aiPhoneSettings ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load AI Phone settings.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSettings();
  }, []);

  async function activatePhone(retryExisting = false) {
    if (activating) return;

    const confirmed = window.confirm(
      retryExisting
        ? "Reconnect your existing reception number? No new number will be purchased."
        : "Activate a dedicated US reception number? The system will purchase an available local number and connect it to your AI receptionist.",
    );

    if (!confirmed) return;

    setActivating(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/ai-phone/activate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          retryExisting
            ? { action: "retry-existing" }
            : areaCode
              ? { areaCode }
              : {},
        ),
      });

      const data = (await response.json()) as AIPhoneResponse;

      if (!response.ok) {
        throw new Error(data.error || "Unable to activate AI Phone.");
      }

      if (data.aiPhoneSettings) {
        setSettings(data.aiPhoneSettings);
      } else {
        await loadSettings();
      }

      setNotice(data.message || "Your AI Phone number is connected.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to activate AI Phone.",
      );
    } finally {
      setActivating(false);
    }
  }

  async function connectStaticAssistant() {
    if (connectingAssistant || !settings?.phoneNumber) return;

    const confirmed = window.confirm(
      "Create a Vapi assistant and connect it to your existing reception number? No phone number will be purchased."
    );
    if (!confirmed) return;

    setConnectingAssistant(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/ai-phone/admin-assistant", {
        method: "POST",
        cache: "no-store",
      });
      const data = (await response.json()) as AIPhoneResponse & {
        assistantId?: string;
        alreadyConnected?: boolean;
      };

      if (!response.ok) {
        throw new Error(data.error || "Unable to connect the Vapi assistant.");
      }

      await loadSettings();
      setNotice(
        data.alreadyConnected
          ? "A Vapi assistant is already connected to this number."
          : "Vapi assistant created and connected to your existing number."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect the Vapi assistant."
      );
    } finally {
      setConnectingAssistant(false);
    }
  }

  const hasNumber = Boolean(settings?.phoneNumber);
  const isEnabled = Boolean(settings?.enabled);

  return (
    <main className="min-h-screen bg-[#020617] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <p className="text-sm font-medium text-blue-400">SMART CLEANING DESK</p>
          <h1 className="mt-2 text-3xl font-bold">AI Phone</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Activate a dedicated US reception number for your AI receptionist.
            Your existing business number can stay with your current phone provider.
          </p>
        </header>

        {error ? (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
          >
            {error}
          </div>
        ) : null}

        {notice ? (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200"
          >
            {notice}
          </div>
        ) : null}

        <section className="rounded-2xl border border-blue-400/10 bg-slate-950/80 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 4h3l2 5-2 1.5a15 15 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2 2C9.7 21 3 14.3 3 6a2 2 0 0 1 2-2Z"
                />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold">Reception number</h2>
              {loading ? (
                <p className="mt-2 text-sm text-slate-400">
                  Loading your phone settings...
                </p>
              ) : hasNumber ? (
                <>
                  <p className="mt-2 break-all text-2xl font-bold tracking-wide">
                    {settings?.phoneNumber}
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    {settings?.assistantName
                      ? `Connected to ${settings.assistantName}`
                      : "Your dedicated number is assigned to this account."}
                  </p>
                  <span className="mt-4 inline-flex rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300">
                    {isEnabled ? "Active and connected" : "Number assigned — setup pending"}
                  </span>
                </>
              ) : (
                <>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    No reception number has been assigned to your account yet.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Activate AI Phone to automatically purchase and connect a dedicated US number.
                  </p>
                </>
              )}
            </div>
          </div>

          {!loading && hasNumber ? (
            <div className="mt-6 border-t border-blue-400/10 pt-6">
              <div className="mb-4">
                <p className="text-sm font-medium text-slate-200">Vapi assistant</p>
                <p className="mt-1 text-xs text-slate-500">
                  {settings?.vapiAssistantId
                    ? "A static assistant ID is saved for this number."
                    : "No static assistant is connected yet."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void connectStaticAssistant()}
                disabled={connectingAssistant || Boolean(settings?.vapiAssistantId)}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-blue-500/40 bg-blue-500/15 px-5 text-sm font-semibold text-blue-200 transition-colors hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {connectingAssistant
                  ? "Creating and connecting assistant..."
                  : settings?.vapiAssistantId
                    ? "Vapi Assistant Connected"
                    : "Generate & Connect Vapi Assistant"}
              </button>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Uses only the existing number assigned to this admin account. It does not purchase or replace a phone number.
              </p>
            </div>
          ) : null}

          {!loading ? (
            <div className="mt-6 border-t border-blue-400/10 pt-6">
              <button
                type="button"
                onClick={() => void activatePhone(true)}
                disabled={activating}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {activating ? "Reconnecting your saved number..." : "Reconnect Existing Number"}
              </button>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                This admin-only action retries setup for the number already saved to your account. It will not purchase a new number.
              </p>
            </div>
          ) : null}
        </section>

        <section className="mt-5 rounded-2xl border border-blue-400/10 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/35 shadow-lg shadow-blue-950/20 p-6">
          <h2 className="font-semibold">Keep your existing business number</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Once your dedicated reception number is active, you can set up call
            forwarding with your current phone provider. Customers can continue
            calling your existing business number.
          </p>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Call forwarding instructions will be shown after the reception
            number is provisioned and connected successfully.
          </p>
        </section>

        <section className="mt-5 rounded-2xl border border-blue-400/10 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/35 shadow-lg shadow-blue-950/20 p-6">
          <h2 className="font-semibold text-white">When Should AI Answer?</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Choose how calls from your existing business number should be
            forwarded to your AI receptionist. Set these options with your
            current phone provider:
          </p>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li><span className="font-medium text-white">Always Forward:</span> Send every incoming call to your AI receptionist.</li>
            <li><span className="font-medium text-white">When Busy:</span> Forward calls when your business line is busy.</li>
            <li><span className="font-medium text-white">When No Answer:</span> Forward calls if you do not answer after a few rings.</li>
            <li><span className="font-medium text-white">After Business Hours:</span> Forward calls outside your normal working hours.</li>
            <li><span className="font-medium text-white">When Unavailable:</span> Forward calls when your phone is switched off or out of coverage.</li>
          </ul>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            Available forwarding options depend on your phone provider and
            service. Contact your provider to confirm which options are
            supported and whether forwarding charges apply.
          </p>
        </section>
      </div>
    </main>
  );
}
