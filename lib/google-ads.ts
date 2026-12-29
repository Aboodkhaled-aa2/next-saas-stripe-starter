type GoogleConversionParams = {
  send_to: string;
  value: number;
  currency: string;
  event_callback?: () => void;
  event_timeout?: number;
};

type GoogleTag = (
  command: string,
  eventName: string,
  params: GoogleConversionParams,
) => void;

declare global {
  interface Window {
    gtag?: GoogleTag;
  }
}

/**
 * Queues the Google Ads sign-up conversion after a real signup completes.
 * When requested by a page that is navigating away, waits briefly for
 * Google's event_callback so the browser does not abandon the hit.
 */
export async function sendGoogleAdsSignupConversion(
  maxWaitMs = 8000,
  waitForCallback = false,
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

  if (!waitForCallback) {
    window.gtag("event", "conversion", {
      send_to: `AW-18654527365/${conversionLabel}`,
      value: 1.0,
      currency: "USD",
    });
    return true;
  }

  return new Promise<boolean>((resolve) => {
    let finished = false;
    const complete = (sent: boolean) => {
      if (finished) return;
      finished = true;
      resolve(sent);
    };

    window.gtag!("event", "conversion", {
      send_to: `AW-18654527365/${conversionLabel}`,
      value: 1.0,
      currency: "USD",
      event_callback: () => complete(true),
      event_timeout: 1500,
    });

    // Do not hold the user on verification indefinitely if tracking is blocked.
    window.setTimeout(() => complete(false), 1800);
  });
}
