"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Radar,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { isExplicitlyNonEu, TELEGRAM_CHANNEL_URL } from "@/lib/constants";
import type { Job, JobStatus, Profile, UserMode } from "@/lib/types";

const CATEGORIES = ["All", "IB", "M&A", "PE", "CorpFin", "VC"] as const;
const STATUS_OPTIONS: JobStatus[] = [
  "new",
  "applied",
  "interview",
  "rejected",
  "archived",
];

function scoreBadgeStyle(score: number): string {
  if (score >= 8) {
    return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
  }
  if (score >= 5) {
    return "border-amber-500/40 bg-amber-500/15 text-amber-300";
  }
  return "border-slate-700 bg-slate-800 text-slate-400";
}

export default function RadarClient({
  initialProfile,
  initialJobs,
}: {
  initialProfile: Profile;
  initialJobs: Job[];
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Filters
  const [region, setRegion] = useState<"eu" | "global">("eu");
  const [category, setCategory] = useState<string>("All");
  const [minScore, setMinScore] = useState<number>(0);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  // Scan state
  const [scanning, setScanning] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [scanStageIdx, setScanStageIdx] = useState(0);
  const [scanBanner, setScanBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Outreach state
  const [generatingOutreach, setGeneratingOutreach] = useState(false);
  const [outreachError, setOutreachError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const total = jobs.length;
    const highMatch = jobs.filter((j) => j.match_score >= 8).length;
    const applied = jobs.filter(
      (j) => j.status === "applied" || j.status === "interview"
    ).length;
    const outreachCount = jobs.filter(
      (j) => Boolean(j.cover_letter || j.linkedin_dm)
    ).length;
    return { total, highMatch, applied, outreachCount };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (region === "eu" && isExplicitlyNonEu(`${job.location} ${job.title}`)) {
        return false;
      }
      if (category !== "All" && job.category !== category) return false;
      if (job.match_score < minScore) return false;
      if (statusFilter !== "all" && job.status !== statusFilter) return false;
      if (q) {
        const hay = `${job.title} ${job.company} ${job.location} ${job.category} ${job.match_verdict}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, region, category, minScore, statusFilter, search]);

  async function handleModeToggle(nextMode: UserMode) {
    if (nextMode === profile.mode) return;
    setProfile((prev) => ({ ...prev, mode: nextMode }));
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: nextMode }),
    });
    router.refresh();
  }

  async function handleRunScan() {
    setScanning(true);
    setScanStageIdx(0);
    setScanBanner(null);

    const timer = setInterval(() => {
      setScanStageIdx((prev) =>
        Math.min(prev + 1, t.radar.scanStages.length - 1)
      );
    }, 2400);

    try {
      const res = await fetch("/api/radar/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ region }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Radar scan failed");
      }

      setScanBanner({
        type: "success",
        text: `MCP (${data.sourcesScanned}): ${data.rawCount} → ${data.insertedCount} new (${data.highMatchCount} score 8+, ${data.telegramSentCount} Telegram)`,
      });

      router.refresh();
      const refreshRes = await fetch("/api/jobs/list");
      if (refreshRes.ok) {
        const listData = await refreshRes.json();
        if (Array.isArray(listData.jobs)) {
          setJobs(listData.jobs);
        }
      }
    } catch (err) {
      setScanBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Radar scan failed",
      });
    } finally {
      clearInterval(timer);
      setScanning(false);
    }
  }

  async function handleStatusChange(jobId: string, newStatus: JobStatus) {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j))
    );
    if (selectedJob?.id === jobId) {
      setSelectedJob((prev) => (prev ? { ...prev, status: newStatus } : null));
    }

    await fetch(`/api/jobs/${jobId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
  }

  async function handleClearRadar() {
    if (jobs.length === 0) return;
    if (!window.confirm(t.radar.clearConfirm)) return;

    setClearing(true);
    setScanBanner(null);
    try {
      const res = await fetch("/api/jobs/clear", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to clear radar");

      setJobs([]);
      setSelectedJob(null);
      setScanBanner({ type: "success", text: t.radar.clearedSuccess });
      router.refresh();
    } catch (err) {
      setScanBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to clear radar",
      });
    } finally {
      setClearing(false);
    }
  }

  async function handleDeleteJob(jobId: string) {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    if (selectedJob?.id === jobId) {
      setSelectedJob(null);
    }

    const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
    if (!res.ok) {
      router.refresh();
    }
  }

  async function handleGenerateOutreach(job: Job) {
    setGeneratingOutreach(true);
    setOutreachError(null);
    try {
      const res = await fetch(`/api/jobs/${job.id}/outreach`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate outreach");
      }

      const updated: Job = {
        ...job,
        cover_letter: data.cover_letter,
        linkedin_dm: data.linkedin_dm,
      };
      setSelectedJob(updated);
      setJobs((prev) => prev.map((j) => (j.id === job.id ? updated : j)));
      if (typeof data.ai_generations_used === "number") {
        setProfile((prev) => ({
          ...prev,
          ai_generations_used: data.ai_generations_used,
        }));
      }
    } catch (err) {
      setOutreachError(
        err instanceof Error ? err.message : "Outreach generation failed"
      );
    } finally {
      setGeneratingOutreach(false);
    }
  }

  function copyText(label: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {t.radar.title}
            </h1>
            <span
              className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold uppercase ${
                profile.plan === "pro"
                  ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border border-slate-700 bg-slate-800 text-slate-300"
              }`}
            >
              {profile.plan}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">{t.radar.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* EU Only / Global Region Toggle */}
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setRegion("eu")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
                region === "eu"
                  ? "bg-sky-500/20 text-sky-300"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              {t.radar.regionEu}
            </button>
            <button
              type="button"
              onClick={() => setRegion("global")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
                region === "global"
                  ? "bg-slate-700 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t.radar.regionGlobal}
            </button>
          </div>

          {/* Candidate / Headhunter Toggle */}
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => handleModeToggle("candidate")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
                profile.mode === "candidate"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              {t.common.candidate}
            </button>
            <button
              type="button"
              onClick={() => handleModeToggle("recruiter")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
                profile.mode === "recruiter"
                  ? "bg-amber-500/20 text-amber-300"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              {t.common.headhunter}
            </button>
          </div>

          {/* Telegram Alerts Channel Button */}
          <a
            href={TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <Send className="h-3.5 w-3.5" />
            {t.common.telegramChannel}
            <ExternalLink className="h-3 w-3" />
          </a>

          {/* Clear Old Radar Jobs Button */}
          {jobs.length > 0 && (
            <button
              type="button"
              onClick={handleClearRadar}
              disabled={clearing || scanning}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-60"
            >
              {clearing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t.radar.clearingRadar}
                </>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.radar.clearRadar}
                </>
              )}
            </button>
          )}

          {/* Run AI Radar Scan Button */}
          <button
            type="button"
            onClick={handleRunScan}
            disabled={scanning}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:opacity-70"
          >
            {scanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.radar.scanStages[scanStageIdx]}
              </>
            ) : (
              <>
                <Radar className="h-4 w-4" />
                {t.radar.runScan}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Missing CV nudge */}
      {!profile.cv_text && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>{t.radar.missingCvText}</span>
          </div>
          <Link
            href="/dashboard/profile"
            className="rounded-md bg-amber-500/20 px-3 py-1 font-semibold text-amber-200 hover:bg-amber-500/30"
          >
            {t.radar.setupProfile}
          </Link>
        </div>
      )}

      {/* Scan Result Banner */}
      {scanBanner && (
        <div
          className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${
            scanBanner.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          <span>{scanBanner.text}</span>
          <button
            onClick={() => setScanBanner(null)}
            className="ml-4 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: t.radar.kpiTotal,
            value: kpis.total,
            accent: "text-white",
          },
          {
            label: t.radar.kpiHighMatch,
            value: kpis.highMatch,
            accent: "text-emerald-400",
          },
          {
            label:
              profile.mode === "recruiter"
                ? t.radar.kpiAppliedHh
                : t.radar.kpiAppliedCand,
            value: kpis.applied,
            accent: "text-amber-400",
          },
          {
            label: t.radar.kpiOutreach,
            value: kpis.outreachCount,
            accent: "text-sky-400",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4"
          >
            <p className="text-xs font-medium text-slate-400">{kpi.label}</p>
            <p className={`mt-1.5 font-mono text-2xl font-bold ${kpi.accent}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters Row */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-slate-900/40 p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? "bg-emerald-500 font-semibold text-slate-950"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {cat === "All" ? t.common.all : cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Min score */}
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-xs">
            {[
              { label: t.common.all, val: 0 },
              { label: "7+", val: 7 },
              { label: "8+", val: 8 },
            ].map((s) => (
              <button
                key={s.val}
                onClick={() => setMinScore(s.val)}
                className={`rounded-md px-2.5 py-1 font-mono transition ${
                  minScore === s.val
                    ? "bg-slate-800 text-emerald-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Pipeline Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">{t.radar.allStatuses}</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {t.radar.statuses[st] || st}
              </option>
            ))}
          </select>

          {/* Search */}
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.radar.searchPlaceholder}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Job Cards */}
      {filteredJobs.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-12 text-center">
          <Radar className="mx-auto h-10 w-10 text-emerald-500/60" />
          <h3 className="mt-4 text-base font-semibold text-white">
            {jobs.length === 0
              ? t.radar.emptyTitleFirst
              : t.radar.emptyTitleFiltered}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-400">
            {jobs.length === 0
              ? t.radar.emptyDescFirst
              : t.radar.emptyDescFiltered}
          </p>
          {jobs.length === 0 && (
            <button
              onClick={handleRunScan}
              disabled={scanning}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Radar className="h-4 w-4" />
              {t.radar.runScan}
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              onClick={() => {
                setSelectedJob(job);
                setOutreachError(null);
              }}
              className="group cursor-pointer rounded-xl border border-slate-800/90 bg-slate-900/60 p-5 transition hover:border-emerald-500/40 hover:bg-slate-900/90"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-300">
                      {job.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      {job.seniority}
                    </span>
                    {job.telegram_sent && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-300">
                        <Send className="h-2.5 w-2.5" />
                        {t.radar.alerted}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 truncate text-base font-semibold text-white group-hover:text-emerald-300">
                    {job.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 text-slate-200">
                      <Building2 className="h-3.5 w-3.5 text-slate-500" />
                      {job.company}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      {job.location}
                    </span>
                  </div>
                </div>

                <div
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-center font-mono ${scoreBadgeStyle(
                    job.match_score
                  )}`}
                >
                  <div className="text-base font-bold leading-none">
                    {job.match_score}
                  </div>
                  <div className="mt-0.5 text-[9px] uppercase opacity-80">
                    / 10
                  </div>
                </div>
              </div>

              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-400">
                {job.match_verdict || t.radar.defaultVerdict}
              </p>

              <div
                className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3"
                onClick={(e) => e.stopPropagation()}
              >
                <select
                  value={job.status}
                  onChange={(e) =>
                    handleStatusChange(job.id, e.target.value as JobStatus)
                  }
                  className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {t.radar.statuses[st] || st}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDeleteJob(job.id)}
                    title={t.radar.deleteJob}
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedJob(job);
                      setOutreachError(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300"
                  >
                    {job.cover_letter
                      ? t.radar.viewOutreach
                      : t.radar.analyzeOutreach}{" "}
                    →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Detail Drawer */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-slate-800 bg-[#090f1c] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${scoreBadgeStyle(
                      selectedJob.match_score
                    )}`}
                  >
                    {t.radar.scoreLabel} {selectedJob.match_score}/10
                  </span>
                  <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
                    {selectedJob.category} · {selectedJob.seniority}
                  </span>
                </div>
                <h2 className="mt-2.5 text-xl font-bold text-white">
                  {selectedJob.title}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedJob.company} · {selectedJob.location}
                </p>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Action Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={selectedJob.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-white"
              >
                {t.radar.openPosting}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <select
                value={selectedJob.status}
                onChange={(e) =>
                  handleStatusChange(
                    selectedJob.id,
                    e.target.value as JobStatus
                  )
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {t.radar.statusPrefix}: {t.radar.statuses[st] || st}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => handleDeleteJob(selectedJob.id)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.radar.deleteJob}
              </button>
            </div>

            {/* AI Fit Analysis */}
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  {t.radar.aiVerdictTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {selectedJob.match_verdict}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    {t.radar.strengthsTitle}
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-300">
                    {(selectedJob.strengths || []).length > 0 ? (
                      selectedJob.strengths.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{s}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-slate-500">{t.radar.noStrengths}</li>
                    )}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    {t.radar.gapsTitle}
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-300">
                    {(selectedJob.gaps || []).length > 0 ? (
                      selectedJob.gaps.map((g, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                          <span>{g}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-slate-500">{t.radar.noGaps}</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Outreach Section */}
            <div className="mt-6 border-t border-slate-800 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {profile.mode === "recruiter"
                      ? t.radar.outreachTitleHh
                      : t.radar.outreachTitleCand}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {profile.mode === "recruiter"
                      ? t.radar.outreachDescHh
                      : t.radar.outreachDescCand}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleGenerateOutreach(selectedJob)}
                  disabled={generatingOutreach}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
                >
                  {generatingOutreach ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {t.radar.generating}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      {selectedJob.cover_letter
                        ? t.radar.regenerateOutreach
                        : t.radar.generateOutreach}
                    </>
                  )}
                </button>
              </div>

              {outreachError && (
                <div className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                  {outreachError}
                </div>
              )}

              {selectedJob.cover_letter && (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {profile.mode === "recruiter"
                          ? t.radar.clientPitchLabel
                          : t.radar.coverLetterLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText("cover", selectedJob.cover_letter || "")
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                      >
                        {copiedField === "cover" ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            {t.common.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t.common.copy}
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-200">
                      {selectedJob.cover_letter}
                    </pre>
                  </div>

                  {selectedJob.linkedin_dm && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          {profile.mode === "recruiter"
                            ? t.radar.bdDmLabel
                            : t.radar.coldDmLabel}{" "}
                          <span className="font-mono text-[10px] text-slate-500">
                            ({selectedJob.linkedin_dm.length}{" "}
                            {t.radar.charsLabel})
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText("dm", selectedJob.linkedin_dm || "")
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                        >
                          {copiedField === "dm" ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              {t.common.copied}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              {t.common.copy}
                            </>
                          )}
                        </button>
                      </div>
                      <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-200">
                        {selectedJob.linkedin_dm}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
