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

      setSavedMsg("Profile saved. Scorer & Outreach agents will use this immediately.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-slate-800/80 pb-5">
        <h1 className="text-2xl font-bold text-white">Profile &amp; CV</h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure your operating mode, target finance roles, and CV or
          Headhunter Agency Bio for Gemini AI scoring and outreach.
        </p>
      </div>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        {/* Operating Mode */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Operating Mode
          </label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode("candidate")}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                mode === "candidate"
                  ? "border-emerald-500/60 bg-emerald-500/10"
                  : "border-slate-800 bg-slate-950 hover:border-slate-700"
              }`}
            >
              <Briefcase className="mt-0.5 h-5 w-5 text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-white">Candidate Mode</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Scores roles against your CV and writes Cover Letters +
                  Recruiter/VP Cold DMs.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMode("recruiter")}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                mode === "recruiter"
                  ? "border-amber-500/60 bg-amber-500/10"
                  : "border-slate-800 bg-slate-950 hover:border-slate-700"
              }`}
            >
              <Zap className="mt-0.5 h-5 w-5 text-amber-400" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Headhunter / BD Mode
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Treats roles as B2B mandates and drafts Client Pitch Emails +
                  Hiring Manager BD DMs.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Target Roles */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Target Roles &amp; Keywords
          </label>
          <input
            type="text"
            value={targetRoles}
            onChange={(e) => setTargetRoles(e.target.value)}
            placeholder="Investment Banking Analyst, M&A Associate, Private Equity, Corporate Development"
            className="mt-2.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* CV / Bio */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {mode === "recruiter"
                ? "Headhunter / Executive Search Bio"
                : "CV / Resume Text"}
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Load Demo IB Analyst CV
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
              >
                <Zap className="h-3.5 w-3.5" />
                Load Demo Headhunter Bio
              </button>
            </div>
          </div>

          <textarea
            rows={14}
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder="Paste your CV, deal sheet, DCF/LBO experience, education, and languages..."
            className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        {savedMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Profile
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
