import type { SupabaseClient } from "@supabase/supabase-js";
import {
  classifyJobsWithScoutAgent,
  deduplicateRawJobs,
} from "@/lib/agents/scout";
import { scoreJobsWithAgent } from "@/lib/agents/scorer";
import { isExplicitlyNonEu } from "@/lib/constants";
import { callMcpTool } from "@/lib/mcp-client";
import { sendTelegramJobAlert } from "@/lib/telegram";
import type { Profile, RawFeedJob, Source } from "@/lib/types";

export interface PulledGmailEmail {
  subject?: string;
  rawEmailText: string;
}

export interface GmailPullResult {
  bridgeConfigured: boolean;
  bridgeStatus?: number;
  error?: string;
  emailsFetched: number;
  parsedCount: number;
  insertedCount: number;
  agencyCount: number;
  telegramSentCount: number;
  gmailJobsCount: number;
  source: Source | null;
}

export async function ensureGmailSource(
  supabase: SupabaseClient,
  userId: string
): Promise<Source | null> {
  const { data: existing } = await supabase
    .from("sources")
    .select("*")
    .eq("user_id", userId)
    .eq("type", "linkedin_email")
    .limit(1)
    .maybeSingle();

  if (existing) return existing as Source;

  const { data: created } = await supabase
    .from("sources")
    .insert({
      user_id: userId,
      name: "Gmail — LinkedIn Job Alerts",
      type: "linkedin_email",
      url_or_slug: "gmail:linkedin-alerts",
      is_active: true,
    })
    .select("*")
    .maybeSingle();

  return (created as Source) || null;
}

export async function syncGmailIntoRadar(params: {
  supabase: SupabaseClient;
  profile: Profile;
  origin: string;
  forceRescan?: boolean;
  region?: "eu" | "global";
  maxEmails?: number;
}): Promise<GmailPullResult> {
  const {
    supabase,
    profile,
    origin,
    forceRescan = false,
    region = "global",
    maxEmails = 5,
  } = params;

  const emailSource = await ensureGmailSource(supabase, profile.id);
  const bridgeUrl = process.env.GMAIL_BRIDGE_URL?.trim();

  const countGmailJobs = async (): Promise<number> => {
    const { count } = await supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id)
      .ilike("external_url", "%linkedin.com%");
    return count || 0;
  };

  if (!bridgeUrl || !bridgeUrl.startsWith("https://")) {
    return {
      bridgeConfigured: false,
      error:
        "GMAIL_BRIDGE_URL is not configured in Vercel Environment Variables.",
      emailsFetched: 0,
      parsedCount: 0,
      insertedCount: 0,
      agencyCount: 0,
      telegramSentCount: 0,
      gmailJobsCount: await countGmailJobs(),
      source: emailSource,
    };
  }

  const beforeCount = await countGmailJobs();

  let bridgeRes: Response;
  try {
    bridgeRes = await fetch(bridgeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": process.env.EMAIL_WEBHOOK_SECRET?.trim() || "",
      },
      body: JSON.stringify({
        mode: "pull",
        userEmail: profile.email,
        forceRescan,
        maxEmails,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(25000),
    });
  } catch (err) {
    return {
      bridgeConfigured: true,
      error: `Gmail Bridge request timed out or failed: ${
        err instanceof Error ? err.message : "Network error"
      }`,
      emailsFetched: 0,
      parsedCount: 0,
      insertedCount: 0,
      agencyCount: 0,
      telegramSentCount: 0,
      gmailJobsCount: await countGmailJobs(),
      source: emailSource,
    };
  }

  const rawText = await bridgeRes.text().catch(() => "");
  const contentType = bridgeRes.headers.get("content-type") || "";
  const looksLikeHtml =
    contentType.includes("text/html") ||
    rawText.trimStart().startsWith("<!DOCTYPE") ||
    rawText.trimStart().startsWith("<html");

  if (!bridgeRes.ok || looksLikeHtml) {
    return {
      bridgeConfigured: true,
      bridgeStatus: bridgeRes.status,
      error: looksLikeHtml
        ? "Google Apps Script returned HTML instead of JSON. Deploy it as a Web App with 'Execute as: Me' and 'Who has access: Anyone', make sure doPost(e) is top-level, and update GMAIL_BRIDGE_URL in Vercel."
        : `Gmail Bridge returned HTTP ${bridgeRes.status}: ${rawText.slice(0, 180)}`,
      emailsFetched: 0,
      parsedCount: 0,
      insertedCount: 0,
      agencyCount: 0,
      telegramSentCount: 0,
      gmailJobsCount: await countGmailJobs(),
      source: emailSource,
    };
  }

  let bridgePayload: { ok?: boolean; emails?: PulledGmailEmail[] } = {};
  try {
    bridgePayload = JSON.parse(rawText) as {
      ok?: boolean;
      emails?: PulledGmailEmail[];
    };
  } catch {
    // Legacy Apps Script returning plain text
  }

  // Direct pull mode: Apps Script returned raw LinkedIn email payloads directly
  const emails = Array.isArray(bridgePayload.emails)
    ? bridgePayload.emails.filter(
        (e) => typeof e?.rawEmailText === "string" && e.rawEmailText.trim().length >= 20
      )
    : [];

  if (emails.length === 0) {
    const afterCount = await countGmailJobs();
    return {
      bridgeConfigured: true,
      bridgeStatus: bridgeRes.status,
      emailsFetched: 0,
      parsedCount: 0,
      insertedCount: Math.max(0, afterCount - beforeCount),
      agencyCount: 0,
      telegramSentCount: 0,
      gmailJobsCount: afterCount,
      source: emailSource,
    };
  }

  // Parse pulled Gmail emails in parallel via MCP parse_linkedin_email_alert
  const allRawJobs: RawFeedJob[] = [];
  let totalParsed = 0;

  const mcpResults = await Promise.all(
    emails.slice(0, maxEmails).map((mail) =>
      callMcpTool<{ jobs: RawFeedJob[]; count: number }>(
        "parse_linkedin_email_alert",
        {
          rawEmailText: mail.rawEmailText,
          subject: mail.subject || "LinkedIn Job Alert",
        },
        origin
      ).catch(() => ({ jobs: [], count: 0 }))
    )
  );

  for (const mcpRes of mcpResults) {
    totalParsed += mcpRes.count || 0;
    for (const j of mcpRes.jobs || []) {
      allRawJobs.push({
        ...j,
        source_id: emailSource?.id ?? null,
      });
    }
  }

  if (allRawJobs.length === 0) {
    return {
      bridgeConfigured: true,
      bridgeStatus: bridgeRes.status,
      emailsFetched: emails.length,
      parsedCount: 0,
      insertedCount: 0,
      agencyCount: 0,
      telegramSentCount: 0,
      gmailJobsCount: await countGmailJobs(),
      source: emailSource,
    };
  }

  const { data: existingJobs } = await supabase
    .from("jobs")
    .select("external_url")
    .eq("user_id", profile.id);

  const existingUrls = new Set<string>(
    (existingJobs || []).map((j) => String(j.external_url))
  );

  const uniqueRaw = deduplicateRawJobs(allRawJobs, existingUrls).slice(0, 10);
  if (uniqueRaw.length === 0) {
    return {
      bridgeConfigured: true,
      bridgeStatus: bridgeRes.status,
      emailsFetched: emails.length,
      parsedCount: totalParsed,
      insertedCount: 0,
      agencyCount: 0,
      telegramSentCount: 0,
      gmailJobsCount: await countGmailJobs(),
      source: emailSource,
    };
  }

  const classified = await classifyJobsWithScoutAgent(
    uniqueRaw,
    profile.custom_agencies || []
  );
  const filteredByRegion =
    region === "eu"
      ? classified.filter((j) => !isExplicitlyNonEu(`${j.location} ${j.title}`))
      : classified;

  const scored = await scoreJobsWithAgent({
    jobs: filteredByRegion,
    cvText: profile.cv_text,
    targetRoles: profile.target_roles,
    mode: profile.mode,
  });

  let insertedCount = 0;
  let agencyCount = 0;
  let telegramSentCount = 0;

  await Promise.all(
    scored.map(async (job) => {
      const { data: inserted, error } = await supabase
        .from("jobs")
        .upsert(
          {
            user_id: profile.id,
            source_id: emailSource?.id ?? null,
            external_url: job.external_url,
            title: job.title,
            company: job.company,
            category: job.category,
            seniority: job.seniority,
            location: job.location,
            raw_description: job.raw_description,
            match_score: job.match_score,
            match_verdict: job.match_verdict,
            strengths: job.strengths,
            gaps: job.gaps,
            is_agency: Boolean(job.is_agency),
            status: "new",
          },
          { onConflict: "user_id,external_url", ignoreDuplicates: true }
        )
        .select("id")
        .maybeSingle();

      if (error || !inserted) return;
      insertedCount++;
      if (job.is_agency) agencyCount++;

      if (job.match_score >= 8) {
        const tg = await sendTelegramJobAlert(
          job,
          profile.mode,
          profile.exclude_keywords || []
        );
        if (tg.sent) {
          telegramSentCount++;
          await supabase
            .from("jobs")
            .update({ telegram_sent: true })
            .eq("id", inserted.id);
        }
      }
    })
  );

  return {
    bridgeConfigured: true,
    bridgeStatus: bridgeRes.status,
    emailsFetched: emails.length,
    parsedCount: totalParsed,
    insertedCount,
    agencyCount,
    telegramSentCount,
    gmailJobsCount: await countGmailJobs(),
    source: emailSource,
  };
}
