import { NextResponse } from "next/server";
import { runScoutAgent } from "@/lib/agents/scout";
import { scoreJobsWithAgent } from "@/lib/agents/scorer";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendTelegramJobAlert } from "@/lib/telegram";
import type { Profile, Source } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is not configured" },
      { status: 500 }
    );
  }

  const { data: proProfiles } = await admin
    .from("profiles")
    .select("*")
    .eq("plan", "pro");

  const origin = new URL(request.url).origin;
  const summary: Array<{ userId: string; inserted: number; alerts: number }> = [];

  for (const profile of (proProfiles || []) as Profile[]) {
    const [{ data: sources }, { data: existingJobs }] = await Promise.all([
      admin
        .from("sources")
        .select("*")
        .eq("user_id", profile.id)
        .eq("is_active", true),
      admin.from("jobs").select("external_url").eq("user_id", profile.id),
    ]);

    const activeSources = (sources || []) as Source[];
    if (activeSources.length === 0) continue;

    const existingUrls = new Set<string>(
      (existingJobs || []).map((j) => String(j.external_url))
    );

    const { scoutedJobs } = await runScoutAgent({
      sources: activeSources,
      existingUrls,
      baseUrl: origin,
      maxJobs: 10,
      customAgencies: profile.custom_agencies || [],
    });

    const scored = await scoreJobsWithAgent({
      jobs: scoutedJobs,
      cvText: profile.cv_text,
      targetRoles: profile.target_roles,
      mode: profile.mode,
    });

    let inserted = 0;
    let alerts = 0;

    for (const job of scored) {
      const { data: row } = await admin
        .from("jobs")
        .upsert(
          {
            user_id: profile.id,
            source_id: job.source_id ?? null,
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

      if (!row) continue;
      inserted++;

      if (job.match_score >= 8) {
        const tg = await sendTelegramJobAlert(
          job,
          profile.mode,
          profile.exclude_keywords || []
        );
        if (tg.sent) {
          alerts++;
          await admin
            .from("jobs")
            .update({ telegram_sent: true })
            .eq("id", row.id);
        }
      }
    }

    summary.push({ userId: profile.id, inserted, alerts });
  }

  return NextResponse.json({ success: true, processedUsers: summary.length, summary });
}
