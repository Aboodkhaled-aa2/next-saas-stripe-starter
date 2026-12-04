"use client";

import { useState } from "react";

export function BoomVapiButton() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleBoom() {
    if (busy) return;
    const confirmed = window.confirm(
      "Create a Vapi assistant and connect it to the existing reception number? No phone number will be purchased."
    );
    if (!confirmed) return;

    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/ai-phone/admin-assistant", {
        method: "POST",
        cache: "no-store",
      });
      const data = (await response.json()) as {
        error?: string;
        alreadyConnected?: boolean;
      };
      if (!response.ok) {
        throw new Error(data.error || "Unable to connect the Vapi assistant.");
      }
      setMessage(
        data.alreadyConnected
          ? "A Vapi assistant is already connected."
          : "BOOM completed: Vapi assistant connected."
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to connect the Vapi assistant."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => void handleBoom()}
        disabled={busy}
        className="inline-flex h-11 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-400/10 px-6 text-sm font-extrabold tracking-widest text-amber-200 transition-colors hover:bg-amber-400/20 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "WORKING..." : "BOOM"}
      </button>
      {message ? (
        <p role="status" className="text-xs text-slate-300">{message}</p>
      ) : null}
    </div>
  );
}
