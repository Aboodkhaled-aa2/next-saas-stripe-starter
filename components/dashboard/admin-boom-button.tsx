"use client";

import { useState } from "react";

export function AdminBoomButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function run() {
    if (loading) return;
    const confirmed = window.confirm(
      "Synchronize the admin Vapi receptionist to GPT-4o and reconnect the same existing phone number? No phone number will be purchased or replaced."
    );
    if (!confirmed) return;

    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/ai-phone/admin-assistant", {
        method: "POST",
        cache: "no-store",
      });
      const data = (await response.json()) as {
        error?: string;
        alreadyConnected?: boolean;
        updatedExisting?: boolean;
        model?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || "Unable to connect the Vapi assistant.");
      }
      setMessage(
        data.updatedExisting
          ? "Existing admin assistant updated to GPT-4o and reconnected to the same number."
          : "Admin assistant created with GPT-4o and connected to the existing number."
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to connect the Vapi assistant."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => void run()}
        disabled={loading}
        className="inline-flex h-11 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-6 text-sm font-bold tracking-wider text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "BOOM..." : "BOOM"}
      </button>
      {message ? (
        <p role="status" className="max-w-md text-xs leading-5 text-slate-300">
          {message}
        </p>
      ) : null}
    </div>
  );
}
