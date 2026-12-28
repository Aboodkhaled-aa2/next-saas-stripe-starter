type GoogleTag = (
  command: string,
  eventName: string,
  params: { send_to: string; value: number; currency: string },
) => void;

declare global {
  interface Window {
    gtag?: GoogleTag;
  }
}

/**
 * Sends the Google Ads sign-up conversion after a real signup completes.
 * Wait briefly for the Google tag to initialize; never fail the signup flow
 * just because tracking is blocked or unavailable.
 */
export async function sendGoogleAdsSignupConversion(
  maxWaitMs = 8000,
): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const conversionLabel =
    process.env.NEXT_PUBLIC_GOOGLE_ADS_SIGNUP_CONVERSION_LABEL;
  if (!conversionLabel) return false;

  const deadline = Date.now() + maxWaitMs;
  while (typeof window.gtag !== "function" && Date.now() < deadline) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 100));
  }

  if (typeof window.gtag !== "function") return false;

  window.gtag("event", "conversion", {
    send_to: `AW-18654527365/${conversionLabel}`,
    value: 1.0,
    currency: "USD",
  });

  return true;
}
