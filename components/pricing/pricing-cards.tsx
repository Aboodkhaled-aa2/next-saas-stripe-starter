"use client";

import { useContext, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { pricingData } from "@/config/subscriptions";
import { UserSubscriptionPlan } from "@/types";
import { cn } from "@/lib/utils";

import { BillingFormButton } from "@/components/forms/billing-form-button";
import { ModalContext } from "@/components/modals/providers";
import { HeaderSection } from "@/components/shared/header-section";
import { Icons } from "@/components/shared/icons";
import MaxWidthWrapper from "@/components/shared/max-width-wrapper";

interface PricingCardsProps {
  userId?: string;
  subscriptionPlan?: UserSubscriptionPlan;
  isTrialPlanSelection?: boolean;
}

export function PricingCards({
  userId,
  subscriptionPlan,
  isTrialPlanSelection = false,
}: PricingCardsProps) {
  const { setShowSignInModal } = useContext(ModalContext);
  const searchParams = useSearchParams();
  const choosingTrialPlan = isTrialPlanSelection || searchParams.get("choose") === "1";
  const [selectingPlan, setSelectingPlan] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  async function subscribeNow(plan: string) {
    setSelectingPlan(plan);
    setPlanError(null);
    try {
      if (choosingTrialPlan) {
        const response = await fetch("/api/trial/select-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) {
          setPlanError(result.error || "Unable to save your selected plan. Please try again.");
          return;
        }
        window.location.assign(result.redirect || "/dashboard");
        return;
      }

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.url) {
        setPlanError(result.error || "Unable to start Stripe Checkout. Please try again.");
        return;
      }
      window.location.assign(result.url);
    } catch {
      setPlanError("Unable to start Stripe Checkout. Please try again.");
    } finally {
      setSelectingPlan(null);
    }
  }
  const PricingCard = ({
    offer,
  }: {
    offer: (typeof pricingData)[number];
  }) => {
    const isBusiness = offer.title.toLowerCase() === "business";

    return (
      <div
        className={cn(
          "relative flex flex-col overflow-hidden rounded-3xl border p-8 text-left transition-all",
          "border-gray-800 bg-[#0a0f1d] hover:border-gray-700",
          isBusiness &&
            "border-2 border-blue-600 shadow-2xl shadow-blue-900/20",
        )}
        key={offer.title}
      >
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-lg font-bold uppercase tracking-wider text-white">
              {offer.title}
            </span>
          </div>

          <p className="min-h-[40px] text-sm text-gray-400">
            {offer.description}
          </p>
        </div>

        <div className="mb-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500 line-through decoration-2">
              ${offer.title === "Starter" ? 69 : offer.title === "Business" ? 149 : 399}
            </span>
            <span className="inline-flex items-center rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
              {offer.title === "Starter" ? "29% OFF" : offer.title === "Business" ? "34% OFF" : "38% OFF"}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-5xl font-extrabold tracking-tight text-white">
              ${offer.prices.monthly}
            </span>
            <span className="text-sm text-gray-400">/month</span>
          </div>
          <p className="mt-2 text-xs font-medium text-emerald-300">
            Limited-time launch offer
          </p>
        </div>

        {userId ? null : (
          <p className="mb-6 text-sm font-semibold text-blue-400">
            7-day free trial · No credit card required
          </p>
        )}

        <div className="mb-8">
          {userId ? (
            <button
              type="button"
              onClick={() => void subscribeNow(offer.title.toLowerCase())}
              disabled={selectingPlan !== null}
              className="inline-block w-full rounded-xl border border-blue-500/60 bg-transparent px-4 py-3 text-center font-medium text-blue-300 transition-colors hover:bg-blue-950/50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {selectingPlan === offer.title.toLowerCase() ? (choosingTrialPlan ? "Saving plan..." : "Opening Stripe...") : (choosingTrialPlan ? "Choose This Plan" : "Subscribe Now")}
            </button>
          ) : (
            <Link
              href={"/signup?plan=" + offer.title.toLowerCase()}
              className="inline-block w-full rounded-xl bg-blue-600 px-4 py-3 text-center font-medium text-white shadow-lg shadow-blue-600/30 transition-colors hover:bg-blue-500"
            >
              Choose Plan
            </Link>
          )}
          {planError && (
            <p role="alert" className="mt-2 text-sm text-red-400">{planError}</p>
          )}
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-blue-500/20 bg-blue-950/20 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-gray-300">AI Messages / Month</span>
            <span className="text-sm font-bold text-white">
              {offer.title === "Pro" ? "15,000" : offer.title === "Business" ? "6,000" : "3,000"}
            </span>
          </div>
          {offer.title !== "Starter" && (
            <div className="flex items-center justify-between gap-3 border-t border-gray-800 pt-3">
              <span className="text-sm text-gray-300">AI Voice Minutes / Month</span>
              <span className="text-sm font-bold text-white">
                {offer.title === "Pro" ? "500" : "200"}
              </span>
            </div>
          )}
          <p className="text-xs leading-5 text-gray-500">
            One shared message allowance across Facebook, Instagram, and WhatsApp. Incoming messages and outgoing AI replies both count.
          </p>
        </div>

        <div className="mt-auto border-t border-gray-800/80 pt-6">
          <p className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-400">
            INCLUDES
          </p>

          <ul className="space-y-3 text-sm text-gray-300">
            {offer.benefits.slice(0, 5).map((feature) => (
              <li
                className="flex items-start gap-x-3"
                key={feature}
              >
                <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-blue-800 bg-blue-950">
                  <Icons.check className="size-3.5 text-blue-400" />
                </div>
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {offer.benefits.length > 5 && (
            <details className="mt-5 border-t border-gray-800/80 pt-4">
              <summary className="cursor-pointer list-none text-center text-sm font-semibold text-blue-400 transition hover:text-blue-300">
                View all features
              </summary>
              <ul className="mt-4 space-y-3 text-sm text-gray-300">
                {offer.benefits.slice(5).map((feature) => (
                  <li className="flex items-start gap-x-3" key={feature}>
                    <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-blue-800 bg-blue-950">
                      <Icons.check className="size-3.5 text-blue-400" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    );
  };

  return (
    <MaxWidthWrapper>
      <section className="flex flex-col items-center py-10 text-center">
        <HeaderSection
          label="Pricing"
          title="Choose your AI employee"
          subtitle="Start with customer service, add AI voice and booking, or unlock advanced controls."
        />

        <div className="grid w-full max-w-7xl items-stretch gap-8 bg-inherit py-10 lg:grid-cols-3">
          {pricingData.map((offer) => (
            <PricingCard
              offer={offer}
              key={offer.title}
            />
          ))}
        </div>

        <p className="mt-6 text-center text-base text-gray-400">
          Email{" "}
          <a
            className="font-medium text-blue-400 hover:underline"
            href="mailto:supportsmartcleaningdesk@gmail.com"
          >
            supportsmartcleaningdesk@gmail.com
          </a>{" "}
          to contact our support team.
        </p>
      </section>
    </MaxWidthWrapper>
  );
}
