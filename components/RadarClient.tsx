"use client";

import { useCallback, useMemo, useState } from "react";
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
  EyeOff,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Radar,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import CustomFiltersModal from "@/components/CustomFiltersModal";
import { useLanguage } from "@/components/LanguageProvider";
import {
  DEFAULT_CUSTOM_LOCATIONS,
  detectKnownAgency,
  matchesExcludeKeywords,
  matchesLocationTag,
} from "@/lib/agencies";
import {
  isExplicitlyNonEu,
  SAMPLE_LINKEDIN_ALERT_EMAIL,
  TELEGRAM_CHANNEL_URL,
} from "@/lib/constants";
import type {
  Job,
  JobStatus,
  Profile,
  UserFilters,
  UserMode,
} from "@/lib/types";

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
    return "border-zinc-900 bg-zinc-900 text-zinc-100 dark:border-zinc-400/50 dark:bg-zinc-300 dark:text-zinc-950";
  }
  if (score >= 5) {
    return "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300";
  }
  return "border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400";
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function RadarClient({
  initialProfile,
  initialJobs,
  gmailSourceIds = [],
}: {
  initialProfile: Profile;
  initialJobs: Job[];
  gmailSourceIds?: string[];
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // User dynamic filters (persisted in profiles table)
  const [filters, setFilters] = useState<UserFilters>({
    custom_agencies: Array.isArray(initialProfile.custom_agencies)
      ? initialProfile.custom_agencies
      : [],
    exclude_keywords: Array.isArray(initialProfile.exclude_keywords)
      ? initialProfile.exclude_keywords
      : [],
    custom_locations:
      Array.isArray(initialProfile.custom_locations) &&
      initialProfile.custom_locations.length > 0
        ? initialProfile.custom_locations
        : DEFAULT_CUSTOM_LOCATIONS,
    custom_keywords: Array.isArray(initialProfile.custom_keywords)
      ? initialProfile.custom_keywords
      : [],
  });
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);

  // Active radar filter controls
  const [region, setRegion] = useState<"eu" | "global">("eu");
  const [sourceOrigin, setSourceOrigin] = useState<"all" | "gmail" | "ats_rss">(
    "all"
  );
  const [hideAgencies, setHideAgencies] = useState<boolean>(
    initialProfile.mode === "recruiter"
  );
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [selectedKeyword, setSelectedKeyword] = useState<string>("All");
  const [showExcluded, setShowExcluded] = useState<boolean>(false);
  const [category, setCategory] = useState<string>("All");
  const [minScore, setMinScore] = useState<number>(0);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  // Inline LinkedIn Email Test Modal state
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState(
    'New jobs for "Investment Banking / M&A (Europe)"'
  );
  const [emailBody, setEmailBody] = useState("");
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailResult, setEmailResult] = useState<string | null>(null);

  // Scan / Clear state
  const [scanning, setScanning] = useState(false);
  const [syncingGmail, setSyncingGmail] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [togglingAgencyId, setTogglingAgencyId] = useState<string | null>(null);
  const [scanStageIdx, setScanStageIdx] = useState(0);
  const [scanBanner, setScanBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Outreach state
  const [generatingOutreach, setGeneratingOutreach] = useState(false);
  const [outreachError, setOutreachError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const gmailSourceIdSet = useMemo(
    () => new Set(gmailSourceIds),
    [gmailSourceIds]
  );

  const isGmailJob = useCallback(
    (job: Job): boolean => {
      if (job.source_id && gmailSourceIdSet.has(job.source_id)) return true;
      return job.external_url.toLowerCase().includes("linkedin.com");
    },
    [gmailSourceIdSet]
  );

  // Compute effective is_agency combining DB flag + live directory/custom_agencies detection
  const effectiveAgencyMap = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const job of jobs) {
      const flagged =
        Boolean(job.is_agency) ||
        detectKnownAgency(
          job.company,
          filters.custom_agencies,
          job.raw_description
        );
      map.set(job.id, flagged);
    }
    return map;
  }, [jobs, filters.custom_agencies]);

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

  const { filteredJobs, excludedCount } = useMemo(() => {
    const q = search.trim().toLowerCase();
    let hiddenByStopWords = 0;

    const visible = jobs.filter((job) => {
      if (region === "eu" && isExplicitlyNonEu(`${job.location} ${job.title}`)) {
        return false;
      }

      const fromGmail = isGmailJob(job);
      if (sourceOrigin === "gmail" && !fromGmail) return false;
      if (sourceOrigin === "ats_rss" && fromGmail) return false;

      const isAgency = effectiveAgencyMap.get(job.id) ?? Boolean(job.is_agency);
      if (hideAgencies && isAgency) return false;

      if (
        selectedLocation !== "All" &&
        !matchesLocationTag(`${job.location} ${job.title}`, selectedLocation)
      ) {
        return false;
      }

      if (selectedKeyword !== "All") {
        const kwHay =
          `${job.title} ${job.company} ${job.category} ${job.raw_description} ${job.match_verdict}`.toLowerCase();
        if (!kwHay.includes(selectedKeyword.toLowerCase())) return false;
      }

      if (category !== "All" && job.category !== category) return false;
      if (job.match_score < minScore) return false;
      if (statusFilter !== "all" && job.status !== statusFilter) return false;

      if (q) {
        const hay = `${job.title} ${job.company} ${job.location} ${job.category} ${job.match_verdict}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      // Stop-words check last so counter accurately reflects excluded items in current view
      const isExcluded = matchesExcludeKeywords(
        `${job.title} ${job.company} ${job.raw_description}`,
        filters.exclude_keywords
      );
      if (isExcluded) {
        hiddenByStopWords++;
        if (!showExcluded) return false;
      }

      return true;
    });

    return { filteredJobs: visible, excludedCount: hiddenByStopWords };
  }, [
    jobs,
    region,
    sourceOrigin,
    isGmailJob,
    hideAgencies,
    effectiveAgencyMap,
    selectedLocation,
    selectedKeyword,
    category,
    minScore,
    statusFilter,
    search,
    filters.exclude_keywords,
    showExcluded,
  ]);

  async function handleModeToggle(nextMode: UserMode) {
    if (nextMode === profile.mode) return;
    setProfile((prev) => ({ ...prev, mode: nextMode }));
    if (nextMode === "recruiter") {
      setHideAgencies(true);
    }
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
      const data = await safeParseJson(res);

      if (!res.ok) {
        throw new Error(
          typeof data.error === "string" ? data.error : "Radar scan failed"
        );
      }

      setScanBanner({
        type: "success",
        text: `MCP (${Number(data.sourcesScanned || 0)}): ${Number(data.rawCount || 0)} → ${Number(data.insertedCount || 0)} new (${Number(data.highMatchCount || 0)} score 8+, ${Number(data.telegramSentCount || 0)} Telegram · ${Number(data.gmailJobsCount || 0)} Gmail/LinkedIn)`,
      });

      router.refresh();
      const refreshRes = await fetch("/api/jobs/list");
      if (refreshRes.ok) {
        const listData = await safeParseJson(refreshRes);
        if (Array.isArray(listData.jobs)) {
          setJobs(listData.jobs as Job[]);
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

  async function handleToggleAgency(job: Job) {
    const currentlyAgency =
      effectiveAgencyMap.get(job.id) ?? Boolean(job.is_agency);
    const nextIsAgency = !currentlyAgency;

    setTogglingAgencyId(job.id);
    try {
      const res = await fetch(`/api/jobs/${job.id}/agency`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_agency: nextIsAgency,
          applyToCompany: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update agency status");
      }

      const updatedIds = new Set<string>(
        Array.isArray(data.updatedJobIds) ? data.updatedJobIds : [job.id]
      );

      setJobs((prev) =>
        prev.map((j) =>
          updatedIds.has(j.id) ? { ...j, is_agency: nextIsAgency } : j
        )
      );

      if (selectedJob && updatedIds.has(selectedJob.id)) {
        setSelectedJob((prev) =>
          prev ? { ...prev, is_agency: nextIsAgency } : null
        );
      }

      if (Array.isArray(data.custom_agencies)) {
        setFilters((prev) => ({
          ...prev,
          custom_agencies: data.custom_agencies,
        }));
      }
    } catch (err) {
      setScanBanner({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to update agency classification",
      });
    } finally {
      setTogglingAgencyId(null);
    }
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

  async function safeParseJson(res: Response): Promise<Record<string, unknown>> {
    const raw = await res.text();
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      const preview = raw
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 180);
      throw new Error(
        `Server returned non-JSON response (HTTP ${res.status}): ${preview || "Request timed out"}`
      );
    }
  }

  async function handleSyncGmailFromRadar() {
    setSyncingGmail(true);
    setScanBanner(null);
    try {
      const res = await fetch("/api/gmail/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceRescan: true, region }),
      });
      const data = await safeParseJson(res);
      if (!res.ok) {
        throw new Error(
          typeof data.error === "string" ? data.error : "Gmail sync failed"
        );
      }

      const refreshRes = await fetch("/api/jobs/list");
      if (refreshRes.ok) {
        const listData = await safeParseJson(refreshRes);
        if (Array.isArray(listData.jobs)) {
          setJobs(listData.jobs as Job[]);
        }
      }
      router.refresh();

      const noteText = typeof data.note === "string" ? ` — ${data.note}` : "";
      setScanBanner({
        type: "success",
        text: `${t.sources.gmailSyncSuccess}: +${Number(data.newlyImported || 0)} new (${Number(data.gmailJobsCount || 0)} Gmail/LinkedIn)${noteText}`,
      });
    } catch (err) {
      setScanBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Gmail sync failed",
      });
    } finally {
      setSyncingGmail(false);
    }
  }

  async function handleTestLinkedInEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!emailBody.trim()) return;
    setTestingEmail(true);
    setEmailResult(null);

    try {
      const res = await fetch("/api/webhooks/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: emailSubject,
          rawEmailText: emailBody,
        }),
      });
      const data = await safeParseJson(res);
      if (!res.ok) {
        throw new Error(
          typeof data.error === "string" ? data.error : "Email parse failed"
        );
      }

      setEmailResult(
        `MCP parse_linkedin_email_alert: ${Number(data.parsedCount || 0)} → ${Number(data.insertedCount || 0)} new (${Number(data.agencyCount || 0)} agency, ${Number(data.telegramSentCount || 0)} Telegram)`
      );

      const refreshRes = await fetch("/api/jobs/list");
      if (refreshRes.ok) {
        const listData = await safeParseJson(refreshRes);
        if (Array.isArray(listData.jobs)) {
          setJobs(listData.jobs as Job[]);
        }
      }
      router.refresh();
    } catch (err) {
      setEmailResult(
        `Error: ${err instanceof Error ? err.message : "Failed to parse email"}`
      );
    } finally {
      setTestingEmail(false);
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
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800/80 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-100">
              {t.radar.title}
            </h1>
            <span
              className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold uppercase ${
                profile.plan === "pro"
                  ? "bg-zinc-950 text-white dark:bg-zinc-300 dark:text-zinc-950"
                  : "border border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
              }`}
            >
              {profile.plan}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {t.radar.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* EU Only / Global Region Toggle */}
          <div className="inline-flex rounded-lg border border-zinc-300 bg-white p-1 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setRegion("eu")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
                region === "eu"
                  ? "bg-zinc-950 text-white dark:bg-zinc-300 dark:text-zinc-950"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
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
                  ? "bg-zinc-950 text-white dark:bg-zinc-300 dark:text-zinc-950"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {t.radar.regionGlobal}
            </button>
          </div>

          {/* Candidate / Headhunter Toggle */}
          <div className="inline-flex rounded-lg border border-zinc-300 bg-white p-1 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => handleModeToggle("candidate")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
                profile.mode === "candidate"
                  ? "bg-zinc-950 text-white dark:bg-zinc-300 dark:text-zinc-950"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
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
                  ? "bg-zinc-950 text-white dark:bg-zinc-300 dark:text-zinc-950"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              {t.common.headhunter}
            </button>
          </div>

          {/* Quick Test LinkedIn Email Button */}
          <button
            type="button"
            onClick={() => {
              setEmailModalOpen(true);
              setEmailResult(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 transition hover:border-zinc-500 dark:border-zinc-400/25 dark:bg-zinc-300/5 dark:text-zinc-200 dark:hover:bg-zinc-300/10"
          >
            <Mail className="h-3.5 w-3.5" />
            {t.radar.testEmailShort}
          </button>

          {/* Telegram Alerts Channel Button */}
          <a
            href={TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 transition hover:border-zinc-500 dark:border-zinc-400/25 dark:bg-zinc-300/5 dark:text-zinc-200 dark:hover:bg-zinc-300/10"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/20 disabled:opacity-60 dark:text-rose-300"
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
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-zinc-800 disabled:opacity-70 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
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
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{t.radar.missingCvText}</span>
          </div>
          <Link
            href="/dashboard/profile"
            className="rounded-md bg-amber-500/20 px-3 py-1 font-semibold hover:bg-amber-500/30"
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
              ? "border-zinc-300 bg-white text-zinc-900 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-100"
              : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200"
          }`}
        >
          <span>{scanBanner.text}</span>
          <button
            onClick={() => setScanBanner(null)}
            className="ml-4 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: t.radar.kpiTotal, value: kpis.total },
          { label: t.radar.kpiHighMatch, value: kpis.highMatch },
          {
            label:
              profile.mode === "recruiter"
                ? t.radar.kpiAppliedHh
                : t.radar.kpiAppliedCand,
            value: kpis.applied,
          },
          { label: t.radar.kpiOutreach, value: kpis.outreachCount },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800/90 dark:bg-zinc-900/60"
          >
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {kpi.label}
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-zinc-950 dark:text-zinc-100">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters Panel (Primary + Dynamic Custom Filters Row) */}
      <div className="mt-6 space-y-3 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
        {/* Row 1: Category, Score, Status, Search */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  category === cat
                    ? "bg-zinc-950 font-semibold text-white dark:bg-zinc-300 dark:text-zinc-950"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-700"
                }`}
              >
                {cat === "All" ? t.common.all : cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Min score */}
            <div className="inline-flex rounded-lg border border-zinc-300 bg-zinc-50 p-0.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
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
                      ? "bg-zinc-950 text-white dark:bg-zinc-300 dark:text-zinc-950"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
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
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-zinc-400"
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
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.radar.searchPlaceholder}
                className="w-full rounded-lg border border-zinc-300 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
              />
            </div>
          </div>
        </div>

        {/* Row 2: Hide Agencies Toggle + Custom Locations + Custom Keywords + "+ Filter" Button */}
        <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800/80">
          {/* Source Origin Filter (All / Gmail · LinkedIn / ATS & RSS) */}
          <div className="inline-flex rounded-lg border border-zinc-300 bg-zinc-50 p-0.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
            {(
              [
                { id: "all", label: t.radar.sourceAll },
                { id: "gmail", label: t.radar.sourceGmail },
                { id: "ats_rss", label: t.radar.sourceAtsRss },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSourceOrigin(opt.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  sourceOrigin === opt.id
                    ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-300 dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="hidden h-4 w-px bg-zinc-200 dark:bg-zinc-800 sm:inline-block" />

          {/* Hide Agencies / Direct Only Toggle */}
          <button
            type="button"
            onClick={() => setHideAgencies((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              hideAgencies
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "border-zinc-300 bg-zinc-50 text-zinc-600 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {t.radar.hideAgencies}
          </button>

          <span className="hidden h-4 w-px bg-zinc-200 dark:bg-zinc-800 sm:inline-block" />

          {/* Custom Location Chips */}
          <span className="text-[11px] font-medium text-zinc-500">
            {t.radar.locationsLabel}:
          </span>
          <button
            type="button"
            onClick={() => setSelectedLocation("All")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              selectedLocation === "All"
                ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-300 dark:text-zinc-950"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800/70 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {t.common.all}
          </button>
          {filters.custom_locations.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() =>
                setSelectedLocation((prev) => (prev === loc ? "All" : loc))
              }
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                selectedLocation === loc
                  ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-300 dark:text-zinc-950"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800/70 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {loc}
            </button>
          ))}

          {/* Custom Keywords Chips (if any configured) */}
          {filters.custom_keywords.length > 0 && (
            <>
              <span className="hidden h-4 w-px bg-zinc-200 dark:bg-zinc-800 sm:inline-block" />
              <span className="text-[11px] font-medium text-zinc-500">
                {t.radar.keywordsLabel}:
              </span>
              {filters.custom_keywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() =>
                    setSelectedKeyword((prev) => (prev === kw ? "All" : kw))
                  }
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    selectedKeyword === kw
                      ? "border-zinc-900 bg-zinc-900 text-zinc-100 dark:border-zinc-300 dark:bg-zinc-300 dark:text-zinc-950"
                      : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  #{kw}
                </button>
              ))}
            </>
          )}

          {/* Excluded Stop-words Counter */}
          {excludedCount > 0 && (
            <button
              type="button"
              onClick={() => setShowExcluded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-300"
            >
              <EyeOff className="h-3 w-3" />
              <span>
                {excludedCount} {t.radar.hiddenByStopWords} ·{" "}
                {showExcluded ? t.radar.hideExcluded : t.radar.showHidden}
              </span>
            </button>
          )}

          {/* "+ Filter" Manager Trigger */}
          <button
            type="button"
            onClick={() => setFiltersModalOpen(true)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition hover:border-zinc-500 dark:border-zinc-400/30 dark:bg-zinc-300/10 dark:text-zinc-200 dark:hover:bg-zinc-300/20"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {t.radar.addFilterBtn}
          </button>
        </div>
      </div>

      {/* Job Cards */}
      {filteredJobs.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
          <Radar className="mx-auto h-10 w-10 text-zinc-400 dark:text-zinc-500" />
          <h3 className="mt-4 text-base font-semibold text-zinc-950 dark:text-zinc-100">
            {jobs.length === 0
              ? t.radar.emptyTitleFirst
              : t.radar.emptyTitleFiltered}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-zinc-600 dark:text-zinc-400">
            {jobs.length === 0
              ? t.radar.emptyDescFirst
              : t.radar.emptyDescFiltered}
          </p>
          {jobs.length === 0 && (
            <button
              onClick={handleRunScan}
              disabled={scanning}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Radar className="h-4 w-4" />
              {t.radar.runScan}
            </button>
          )}
          {sourceOrigin === "gmail" && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleSyncGmailFromRadar}
                disabled={syncingGmail}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                {syncingGmail ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {t.sources.gmailSyncing}
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t.sources.gmailSyncNow}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailModalOpen(true);
                  setEmailResult(null);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-400"
              >
                <Mail className="h-3.5 w-3.5" />
                {t.radar.testEmailShort}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredJobs.map((job) => {
            const isAgency =
              effectiveAgencyMap.get(job.id) ?? Boolean(job.is_agency);
            return (
              <div
                key={job.id}
                onClick={() => {
                  setSelectedJob(job);
                  setOutreachError(null);
                }}
                className="group cursor-pointer rounded-xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-zinc-400 hover:shadow-md dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:hover:border-zinc-400/40 dark:hover:bg-zinc-900/90"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {job.category}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {job.seniority}
                      </span>
                      {isAgency ? (
                        <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          <ShieldAlert className="h-2.5 w-2.5" />
                          {t.radar.agencyBadge}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <ShieldCheck className="h-2.5 w-2.5" />
                          {t.radar.directBadge}
                        </span>
                      )}
                      {isGmailJob(job) && (
                        <span className="inline-flex items-center gap-1 rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                          <Mail className="h-2.5 w-2.5" />
                          {t.radar.gmailBadge}
                        </span>
                      )}
                      {job.telegram_sent && (
                        <span className="inline-flex items-center gap-1 rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-800 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200">
                          <Send className="h-2.5 w-2.5" />
                          {t.radar.alerted}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 truncate text-base font-semibold text-zinc-950 group-hover:underline dark:text-zinc-100">
                      {job.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1 font-medium text-zinc-800 dark:text-zinc-200">
                        <Building2 className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                        {job.company}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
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

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {job.match_verdict || t.radar.defaultVerdict}
                </p>

                <div
                  className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800/80"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-2">
                    <select
                      value={job.status}
                      onChange={(e) =>
                        handleStatusChange(job.id, e.target.value as JobStatus)
                      }
                      className="rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs text-zinc-800 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-zinc-400"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {t.radar.statuses[st] || st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={togglingAgencyId === job.id}
                      onClick={() => handleToggleAgency(job)}
                      className="rounded-md border border-zinc-300 bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      {isAgency ? t.radar.markAsDirect : t.radar.markAsAgency}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteJob(job.id)}
                      title={t.radar.deleteJob}
                      className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedJob(job);
                        setOutreachError(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
                    >
                      {job.cover_letter
                        ? t.radar.viewOutreach
                        : t.radar.analyzeOutreach}{" "}
                      →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Job Detail Drawer */}
      {selectedJob && (() => {
        const selectedIsAgency =
          effectiveAgencyMap.get(selectedJob.id) ??
          Boolean(selectedJob.is_agency);
        return (
          <div
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
            onClick={() => setSelectedJob(null)}
          >
            <div
              className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0f0f12]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${scoreBadgeStyle(
                        selectedJob.match_score
                      )}`}
                    >
                      {t.radar.scoreLabel} {selectedJob.match_score}/10
                    </span>
                    <span className="rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {selectedJob.category} · {selectedJob.seniority}
                    </span>
                    {selectedIsAgency ? (
                      <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                        <ShieldAlert className="h-3 w-3" />
                        {t.radar.agencyBadge}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="h-3 w-3" />
                        {t.radar.directBadge}
                      </span>
                    )}
                    {isGmailJob(selectedJob) && (
                      <span className="inline-flex items-center gap-1 rounded border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-sky-700 dark:text-sky-300">
                        <Mail className="h-3 w-3" />
                        {t.radar.gmailBadge}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2.5 text-xl font-bold text-zinc-950 dark:text-zinc-100">
                    {selectedJob.title}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {selectedJob.company} · {selectedJob.location}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedJob(null)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Action Bar */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  href={selectedJob.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs font-medium text-zinc-900 hover:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-400/50 dark:hover:text-zinc-100"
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
                  className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:focus:border-zinc-400"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {t.radar.statusPrefix}: {t.radar.statuses[st] || st}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={togglingAgencyId === selectedJob.id}
                  onClick={() => handleToggleAgency(selectedJob)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-800 hover:border-zinc-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-400"
                >
                  {selectedIsAgency ? (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      {t.radar.markAsDirect}
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                      {t.radar.markAsAgency}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteJob(selectedJob.id)}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.radar.deleteJob}
                </button>
              </div>

              {/* AI Fit Analysis */}
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                    {t.radar.aiVerdictTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
                    {selectedJob.match_verdict}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-white/15 dark:bg-white/[0.03]">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                      {t.radar.strengthsTitle}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                      {(selectedJob.strengths || []).length > 0 ? (
                        selectedJob.strengths.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-900 dark:text-zinc-100" />
                            <span>{s}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-zinc-500">{t.radar.noStrengths}</li>
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      {t.radar.gapsTitle}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                      {(selectedJob.gaps || []).length > 0 ? (
                        selectedJob.gaps.map((g, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                            <span>{g}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-zinc-500">{t.radar.noGaps}</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Outreach Section */}
              <div className="mt-6 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                      {profile.mode === "recruiter"
                        ? t.radar.outreachTitleHh
                        : t.radar.outreachTitleCand}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {profile.mode === "recruiter"
                        ? t.radar.outreachDescHh
                        : t.radar.outreachDescCand}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleGenerateOutreach(selectedJob)}
                    disabled={generatingOutreach}
                    className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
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
                  <div className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                    {outreachError}
                  </div>
                )}

                {selectedJob.cover_letter && (
                  <div className="mt-4 space-y-4">
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                          {profile.mode === "recruiter"
                            ? t.radar.clientPitchLabel
                            : t.radar.coverLetterLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText("cover", selectedJob.cover_letter || "")
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs text-zinc-700 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
                        >
                          {copiedField === "cover" ? (
                            <>
                              <Check className="h-3 w-3" />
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
                      <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                        {selectedJob.cover_letter}
                      </pre>
                    </div>

                    {selectedJob.linkedin_dm && (
                      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                            {profile.mode === "recruiter"
                              ? t.radar.bdDmLabel
                              : t.radar.coldDmLabel}{" "}
                            <span className="font-mono text-[10px] text-zinc-500">
                              ({countWords(selectedJob.linkedin_dm)}{" "}
                              {t.radar.charsLabel})
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyText("dm", selectedJob.linkedin_dm || "")
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs text-zinc-700 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
                          >
                            {copiedField === "dm" ? (
                              <>
                                <Check className="h-3 w-3" />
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
                        <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                          {selectedJob.linkedin_dm}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Inline Paste & Test LinkedIn Alert Email Modal */}
      {emailModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setEmailModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0f0f12]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-100">
                  {t.sources.modalTitle}
                </h3>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {t.sources.modalDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEmailModalOpen(false)}
                className="rounded-lg p-1 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleTestLinkedInEmail} className="mt-4 space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEmailBody(SAMPLE_LINKEDIN_ALERT_EMAIL)}
                  className="rounded-md border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-900 hover:bg-zinc-200 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200 dark:hover:bg-zinc-300/15"
                >
                  {t.sources.loadSampleEmail}
                </button>
              </div>

              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder={t.sources.subjectPlaceholder}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
              />

              <textarea
                rows={10}
                required
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder={t.sources.bodyPlaceholder}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 p-3 font-mono text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
              />

              {emailResult && (
                <div className="rounded-lg border border-zinc-300 bg-zinc-100 p-3 text-xs text-zinc-900 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-100">
                  {emailResult}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {t.common.close}
                </button>
                <button
                  type="submit"
                  disabled={testingEmail}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  {testingEmail ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {t.sources.parsingBtn}
                    </>
                  ) : (
                    t.sources.parseBtn
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Filters Manager Drawer */}
      <CustomFiltersModal
        key={JSON.stringify(filters) + String(filtersModalOpen)}
        open={filtersModalOpen}
        filters={filters}
        onClose={() => setFiltersModalOpen(false)}
        onSaved={(updated, retroactiveIds) => {
          setFilters(updated);
          if (
            selectedLocation !== "All" &&
            !updated.custom_locations.includes(selectedLocation)
          ) {
            setSelectedLocation("All");
          }
          if (
            selectedKeyword !== "All" &&
            !updated.custom_keywords.includes(selectedKeyword)
          ) {
            setSelectedKeyword("All");
          }
          if (retroactiveIds.length > 0) {
            const idSet = new Set(retroactiveIds);
            setJobs((prev) =>
              prev.map((j) => (idSet.has(j.id) ? { ...j, is_agency: true } : j))
            );
          }
        }}
      />
    </div>
  );
}
