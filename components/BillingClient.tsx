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
import { useLanguage } from "@/components/LanguageProvider";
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
  const { t } = useLanguage();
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-5 dark:border-zinc-800/80">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950 dark:text-zinc-100">
            {t.billing.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {t.billing.subtitle}
          </p>
        </div>
        <span
          className={`rounded-lg px-3 py-1 font-mono text-xs font-bold uppercase ${
            isPro
              ? "bg-zinc-950 text-white dark:bg-zinc-300 dark:text-zinc-950"
              : "border border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          }`}
        >
          {t.billing.currentPlan}: {profile.plan}
        </span>
      </div>

      {checkoutStatus === "success" && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-zinc-300 bg-white p-4 text-xs text-zinc-900 dark:border-white/25 dark:bg-white/10 dark:text-zinc-100">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{t.billing.checkoutSuccess}</span>
        </div>
      )}

      {checkoutStatus === "canceled" && (
        <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          {t.billing.checkoutCanceled}
        </div>
      )}

      {!webhookReady && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{t.billing.webhookWarning}</span>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Usage Bars */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              {t.billing.activeSourcesUsage}
            </span>
            <span className="font-mono text-zinc-950 dark:text-zinc-200">
              {activeSourcesCount} / {isPro ? "∞" : maxSources}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-zinc-950 transition-all dark:bg-zinc-300"
              style={{ width: `${sourcePct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              {t.billing.aiGenUsage}
            </span>
            <span className="font-mono text-zinc-950 dark:text-zinc-200">
              {profile.ai_generations_used} / {isPro ? "∞" : maxAi}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className={`h-full rounded-full transition-all ${
                !isPro && profile.ai_generations_used >= maxAi
                  ? "bg-amber-500"
                  : "bg-zinc-950 dark:bg-zinc-300"
              }`}
              style={{ width: `${aiPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Plan Comparison */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
          <span className="rounded bg-zinc-100 px-2.5 py-1 font-mono text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {t.common.free}
          </span>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="font-mono text-3xl font-bold text-zinc-950 dark:text-zinc-100">
              $0
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.common.perMonth}
            </span>
          </div>
          <ul className="mt-5 space-y-2.5 text-xs text-zinc-700 dark:text-zinc-300">
            {t.billing.freeBullets.map((b) => (
              <li key={b} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-100" />
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border-2 border-zinc-950 bg-white p-6 shadow-lg dark:border-zinc-400/35 dark:bg-zinc-900/90 dark:shadow-zinc-300/5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded bg-zinc-950 px-2.5 py-1 font-mono text-xs font-semibold text-white dark:bg-zinc-300 dark:text-zinc-950">
              <Sparkles className="h-3.5 w-3.5" />
              {t.common.pro}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.billing.stripeTestMode}
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="font-mono text-3xl font-bold text-zinc-950 dark:text-zinc-100">
              $29
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.common.perMonth}
            </span>
          </div>
          <ul className="mt-5 space-y-2.5 text-xs text-zinc-800 dark:text-zinc-200">
            {t.billing.proBullets.map((b) => (
              <li key={b} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-zinc-950 dark:text-zinc-100" />
                {b}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleUpgrade}
            disabled={loading || isPro || !stripeReady}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.billing.redirecting}
              </>
            ) : isPro ? (
              t.billing.alreadyPro
            ) : !stripeReady ? (
              t.billing.configureStripe
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                {t.billing.upgradeBtn}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
