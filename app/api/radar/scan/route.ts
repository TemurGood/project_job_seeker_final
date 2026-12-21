import { NextResponse } from "next/server";
import { runScoutAgent } from "@/lib/agents/scout";
import { scoreJobsWithAgent } from "@/lib/agents/scorer";
import { PLAN_LIMITS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { sendTelegramJobAlert } from "@/lib/telegram";
import type { Profile, Source } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profileData) {
      return NextResponse.json(
        {
          error:
            "Profile not found. Make sure supabase/schema.sql has been applied.",
        },
        { status: 400 }
      );
    }

    const profile = profileData as Profile;

    const { data: sourcesData, error: sourcesError } = await supabase
      .from("sources")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (sourcesError) {
      return NextResponse.json(
        { error: sourcesError.message },
        { status: 500 }
      );
    }

    const activeSources = (sourcesData || []) as Source[];
    const hasGmailSource = activeSources.some(
      (s) => s.type === "linkedin_email"
    );
    const scanableSources = activeSources.filter(
      (s) => s.type !== "linkedin_email"
    );

    if (activeSources.length === 0) {
      return NextResponse.json(
        {
          error:
            "No active sources enabled. Enable at least one RSS or ATS source in Sources & MCP.",
        },
        { status: 400 }
      );
    }

    // Optional live Gmail Apps Script Web App trigger (if GMAIL_BRIDGE_URL is configured)
    let gmailSynced = false;
    const gmailBridgeUrl = process.env.GMAIL_BRIDGE_URL?.trim();
    if (gmailBridgeUrl && gmailBridgeUrl.startsWith("https://")) {
      try {
        const bridgeRes = await fetch(gmailBridgeUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-webhook-secret": process.env.EMAIL_WEBHOOK_SECRET?.trim() || "",
          },
          body: JSON.stringify({ userEmail: profile.email }),
          signal: AbortSignal.timeout(15000),
        });
        if (bridgeRes.ok) gmailSynced = true;
      } catch {
        // Non-fatal: continue scanning RSS & ATS sources
      }
    }

    // Enforce server-side plan cap on active RSS/ATS sources scanned
    const maxSources =
      profile.plan === "pro"
        ? scanableSources.length
        : PLAN_LIMITS.free.maxActiveSources;
    const sourcesToScan = scanableSources.slice(0, maxSources);

    const { data: existingJobs } = await supabase
      .from("jobs")
      .select("external_url")
      .eq("user_id", user.id);

    const existingUrls = new Set<string>(
      (existingJobs || []).map((j) => String(j.external_url))
    );

    const origin = new URL(request.url).origin;

    let region: "eu" | "global" = "eu";
    try {
      const body = (await request.json()) as { region?: string };
      if (body?.region === "global" || body?.region === "eu") {
        region = body.region;
      }
    } catch {
      // Optional JSON body — default to EU-only
    }

    // 1. Scout Agent -> MCP Client -> /api/mcp
    const { scoutedJobs, rawCount, mcpErrors } = await runScoutAgent({
      sources: sourcesToScan,
      existingUrls,
      baseUrl: origin,
      maxJobs: 16,
      region,
      customAgencies: profile.custom_agencies || [],
    });

    // 2. Scorer Agent -> Gemini 2.5 Flash
    const scoredJobs = await scoreJobsWithAgent({
      jobs: scoutedJobs,
      cvText: profile.cv_text,
      targetRoles: profile.target_roles,
      mode: profile.mode,
    });

    // 3. Persist jobs & send Telegram alerts for 8+ matches
    let insertedCount = 0;
    let highMatchCount = 0;
    let telegramSentCount = 0;

    for (const job of scoredJobs) {
      const { data: inserted, error: insertError } = await supabase
        .from("jobs")
        .upsert(
          {
            user_id: user.id,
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
        .select("*")
        .maybeSingle();

      if (insertError || !inserted) continue;
      insertedCount++;

      if (job.match_score >= 8) {
        highMatchCount++;
        // Send Telegram alert for 8+ matches (respecting exclude_keywords & Headhunter agency filter)
        const tgRes = await sendTelegramJobAlert(
          job,
          profile.mode,
          profile.exclude_keywords || []
        );
        if (tgRes.sent) {
          telegramSentCount++;
          await supabase
            .from("jobs")
            .update({ telegram_sent: true })
            .eq("id", inserted.id);
        }
      }
    }

    const { count: gmailJobsCount } = await supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .ilike("external_url", "%linkedin.com%");

    return NextResponse.json({
      success: true,
      sourcesScanned: sourcesToScan.length + (hasGmailSource ? 1 : 0),
      rawCount,
      newJobsAnalyzed: scoredJobs.length,
      insertedCount,
      highMatchCount,
      telegramSentCount,
      gmailJobsCount: gmailJobsCount || 0,
      gmailSynced,
      mcpErrors,
      geminiConfigured: Boolean(
        process.env.GEMINI_API_KEY &&
          !process.env.GEMINI_API_KEY.startsWith("your_")
      ),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Radar scan failed unexpectedly",
      },
      { status: 500 }
    );
  }
}
