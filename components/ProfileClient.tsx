"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  Loader2,
  Save,
  Sparkles,
  Zap,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  DEFAULT_DEMO_CV,
  DEFAULT_DEMO_RECRUITER_BIO,
} from "@/lib/constants";
import type { Profile, UserMode } from "@/lib/types";

export default function ProfileClient({
  initialProfile,
}: {
  initialProfile: Profile;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const [mode, setMode] = useState<UserMode>(initialProfile.mode);
  const [targetRoles, setTargetRoles] = useState(
    initialProfile.target_roles || ""
  );
  const [cvText, setCvText] = useState(initialProfile.cv_text || "");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          target_roles: targetRoles,
          cv_text: cvText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save profile");

      setSavedMsg(t.profile.savedSuccess);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-zinc-200 pb-5 dark:border-zinc-800/80">
        <h1 className="text-2xl font-bold text-zinc-950 dark:text-zinc-100">
          {t.profile.title}
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {t.profile.subtitle}
        </p>
      </div>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        {/* Operating Mode */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {t.profile.operatingMode}
          </label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode("candidate")}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                mode === "candidate"
                  ? "border-zinc-950 bg-zinc-100 dark:border-zinc-300/60 dark:bg-zinc-300/10"
                  : "border-zinc-200 bg-zinc-50 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
              }`}
            >
              <Briefcase className="mt-0.5 h-5 w-5 text-zinc-900 dark:text-zinc-100" />
              <div>
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                  {t.profile.candTitle}
                </p>
                <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {t.profile.candDesc}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMode("recruiter")}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                mode === "recruiter"
                  ? "border-zinc-950 bg-zinc-100 dark:border-zinc-300/60 dark:bg-zinc-300/10"
                  : "border-zinc-200 bg-zinc-50 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
              }`}
            >
              <Zap className="mt-0.5 h-5 w-5 text-zinc-900 dark:text-zinc-100" />
              <div>
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                  {t.profile.hhTitle}
                </p>
                <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {t.profile.hhDesc}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Target Roles */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {t.profile.targetRolesLabel}
          </label>
          <input
            type="text"
            value={targetRoles}
            onChange={(e) => setTargetRoles(e.target.value)}
            placeholder={t.profile.targetRolesPlaceholder}
            className="mt-2.5 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
          />
        </div>

        {/* CV / Bio */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {mode === "recruiter"
                ? t.profile.cvLabelHh
                : t.profile.cvLabelCand}
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("candidate");
                  setCvText(DEFAULT_DEMO_CV);
                  setTargetRoles(
                    "Investment Banking Analyst, M&A Associate, Private Equity Associate, Corporate Development, Strategic Finance"
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-200 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200 dark:hover:bg-zinc-300/15"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t.profile.loadDemoCv}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("recruiter");
                  setCvText(DEFAULT_DEMO_RECRUITER_BIO);
                  setTargetRoles(
                    "IB VP, M&A Director, Private Equity Associate, Corporate Development Lead"
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                <Zap className="h-3.5 w-3.5" />
                {t.profile.loadDemoHh}
              </button>
            </div>
          </div>

          <textarea
            rows={14}
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder={t.profile.cvPlaceholder}
            className="mt-3 w-full rounded-lg border border-zinc-300 bg-zinc-50 p-3.5 font-mono text-xs leading-relaxed text-zinc-900 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {savedMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-zinc-300 bg-zinc-100 px-4 py-3 text-xs text-zinc-900 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.common.saving}
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {t.profile.saveBtn}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
