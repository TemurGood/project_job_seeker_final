"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PLAN_LIMITS } from "@/lib/constants";
import type { Profile } from "@/lib/types";

export default function BillingClient({
  profile,
  activeSourcesCount,
  stripeReady,
  webhookReady,
  checkoutStatus,
}: {
  profile: Profile;
  activeSourcesCount: number;
  stripeReady: boolean;
  webhookReady: boolean;
  checkoutStatus: string | null;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPro = profile.plan === "pro";
  const maxSources = PLAN_LIMITS.free.maxActiveSources;
  const maxAi = PLAN_LIMITS.free.maxAiGenerations;

  const sourcePct = isPro
    ? 100
    : Math.min(100, Math.round((activeSourcesCount / maxSources) * 100));
  const aiPct = isPro
    ? 100
    : Math.min(100, Math.round((profile.ai_generations_used / maxAi) * 100));

  async function handleUpgrade() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Could not start Stripe Checkout");
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white">Billing &amp; Plan</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track your usage limits and upgrade to FinSniper Pro via Stripe Test
            Mode.
          </p>
        </div>
        <span
          className={`rounded-lg px-3 py-1 font-mono text-xs font-bold uppercase ${
            isPro
              ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              : "border border-slate-700 bg-slate-800 text-slate-300"
          }`}
        >
          Current Plan: {profile.plan}
        </span>
      </div>

      {checkoutStatus === "success" && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            Stripe Checkout completed! Once the Stripe webhook delivers{" "}
            <span className="font-mono">checkout.session.completed</span>, your
            account upgrades to Pro automatically.
          </span>
        </div>
      )}

      {checkoutStatus === "canceled" && (
        <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
          Checkout was canceled. You remain on the Free plan.
        </div>
      )}

      {!webhookReady && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <span className="font-mono">STRIPE_WEBHOOK_SECRET</span> is still a
            placeholder. Checkout works in Test Mode, and once you connect your
            Stripe CLI or Dashboard webhook endpoint (
            <span className="font-mono">/api/webhooks/stripe</span>), plan
            upgrades will sync automatically.
          </span>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Usage Bars */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Active Sources</span>
            <span className="font-mono text-slate-200">
              {activeSourcesCount} / {isPro ? "∞" : maxSources}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${sourcePct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">
              AI Outreach Generations
            </span>
            <span className="font-mono text-slate-200">
              {profile.ai_generations_used} / {isPro ? "∞" : maxAi}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                !isPro && profile.ai_generations_used >= maxAi
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
              style={{ width: `${aiPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Plan Comparison */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <span className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-300">
            FREE
          </span>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="font-mono text-3xl font-bold text-white">$0</span>
            <span className="text-xs text-slate-400">/ month</span>
          </div>
          <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Up to 3 active RSS / ATS sources
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              5 AI Outreach generations total
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Manual MCP Radar scans &amp; AI fit scoring
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-emerald-500/50 bg-slate-900/90 p-6 shadow-lg shadow-emerald-500/10">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              PRO
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-amber-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Stripe Test Mode
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="font-mono text-3xl font-bold text-white">$29</span>
            <span className="text-xs text-slate-400">/ month</span>
          </div>
          <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Unlimited active RSS, RSS.app &amp; ATS boards
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Unlimited AI Cover Letters, Cold DMs &amp; BD Pitches
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Automatic Telegram alerts for 8+ matches
            </li>
          </ul>

          <button
            type="button"
            onClick={handleUpgrade}
            disabled={loading || isPro || !stripeReady}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Redirecting to Stripe...
              </>
            ) : isPro ? (
              "You are on FinSniper Pro"
            ) : !stripeReady ? (
              "Configure Stripe Keys in .env.local"
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                Upgrade to Pro ($29/mo)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
