"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";

export function Analytics() {
  const { data: session, update } = useSession();

  useEffect(() => {
    if (!session?.user?.isNewGoogleSignup) return;

    const conversionLabel =
      process.env.NEXT_PUBLIC_GOOGLE_ADS_SIGNUP_CONVERSION_LABEL;
    if (!conversionLabel) return;

    const storageKey = "scd_google_signup_conversion_sent";
    try {
      if (window.localStorage.getItem(storageKey) === session.user.id) {
        void update({ isNewGoogleSignup: false });
        return;
      }
    } catch {
      // Continue with the session flag if browser storage is unavailable.
    }

    const gtagWindow = window as typeof window & {
      gtag?: (
        command: string,
        eventName: string,
        params: { send_to: string; value: number; currency: string }
      ) => void;
    };

    if (typeof gtagWindow.gtag !== "function") return;

    gtagWindow.gtag("event", "conversion", {
      send_to: `AW-18654527365/${conversionLabel}`,
      value: 1.0,
      currency: "USD",
    });

    try {
      window.localStorage.setItem(storageKey, session.user.id ?? "sent");
    } catch {
      // The JWT flag is cleared below to prevent repeat events on refresh.
    }

    void update({ isNewGoogleSignup: false });
  }, [session?.user?.id, session?.user?.isNewGoogleSignup, update]);

  return <VercelAnalytics />;
}
