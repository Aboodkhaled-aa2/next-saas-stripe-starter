"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";

import { sendGoogleAdsSignupConversion } from "@/lib/google-ads";

const inFlightGoogleSignups = new Set<string>();
const PENDING_LOCK_MS = 15000;

export function Analytics() {
  const { data: session, update } = useSession();

  useEffect(() => {
    if (!session?.user?.isNewGoogleSignup) return;

    const userKey = session.user.id || session.user.email;
    if (!userKey || inFlightGoogleSignups.has(userKey)) return;

    const storageKey = `scd_google_signup_conversion_sent:${userKey}`;

    try {
      const stored = window.localStorage.getItem(storageKey);

      if (stored === "sent") {
        void update({ isNewGoogleSignup: false });
        return;
      }

      if (stored?.startsWith("pending:")) {
        const startedAt = Number(stored.slice("pending:".length));
        if (Number.isFinite(startedAt) && Date.now() - startedAt < PENDING_LOCK_MS) {
          return;
        }
      }

      // A stale pending lock must not block a conversion forever.
      window.localStorage.setItem(storageKey, `pending:${Date.now()}`);
    } catch {
      // Continue without local storage; the in-memory guard still prevents
      // duplicate sends during the current page lifetime.
    }

    inFlightGoogleSignups.add(userKey);

    void (async () => {
      const sent = await sendGoogleAdsSignupConversion();

      try {
        if (sent) {
          window.localStorage.setItem(storageKey, "sent");
        } else {
          window.localStorage.removeItem(storageKey);
        }
      } catch {
        // Tracking must never interfere with account access.
      } finally {
        inFlightGoogleSignups.delete(userKey);
      }

      if (sent) {
        void update({ isNewGoogleSignup: false });
      }
    })();
  }, [
    session?.user?.id,
    session?.user?.email,
    session?.user?.isNewGoogleSignup,
    update,
  ]);

  return <VercelAnalytics />;
}
