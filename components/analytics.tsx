"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";

import { sendGoogleAdsSignupConversion } from "@/lib/google-ads";

export function Analytics() {
  const { data: session, update } = useSession();

  useEffect(() => {
    if (!session?.user?.isNewGoogleSignup) return;

    const userKey = session.user.id || session.user.email;
    if (!userKey) return;

    const storageKey = `scd_google_signup_conversion_sent:${userKey}`;

    try {
      if (window.localStorage.getItem(storageKey) === "sent") {
        void update({ isNewGoogleSignup: false });
        return;
      }
      // Lock before awaiting the tag so React Strict Mode cannot double-send.
      if (window.localStorage.getItem(storageKey) === "pending") return;
      window.localStorage.setItem(storageKey, "pending");
    } catch {
      // Continue without browser storage; the JWT flag is cleared after sending.
    }

    let cancelled = false;

    void (async () => {
      const sent = await sendGoogleAdsSignupConversion();
      if (cancelled) return;

      try {
        if (sent) {
          window.localStorage.setItem(storageKey, "sent");
        } else {
          window.localStorage.removeItem(storageKey);
        }
      } catch {
        // Tracking must never interfere with account access.
      }

      if (sent) {
        void update({ isNewGoogleSignup: false });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, session?.user?.email, session?.user?.isNewGoogleSignup, update]);

  return <VercelAnalytics />;
}
