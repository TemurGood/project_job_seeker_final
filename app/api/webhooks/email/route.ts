import { NextResponse } from "next/server";
import { z } from "zod";
import {
  classifyJobsWithScoutAgent,
  deduplicateRawJobs,
} from "@/lib/agents/scout";
import { scoreJobsWithAgent } from "@/lib/agents/scorer";
import { callMcpTool } from "@/lib/mcp-client";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendTelegramJobAlert } from "@/lib/telegram";
import type { Profile, RawFeedJob } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const EmailWebhookSchema = z.object({
  rawEmailText: z.string().min(10, "Email text is too short"),
  subject: z.string().optional(),
  userId: z.string().uuid().optional(),
  userEmail: z.string().email().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EmailWebhookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const {
      rawEmailText,
      subject,
      userId: bodyUserId,
      userEmail: bodyUserEmail,
    } = parsed.data;

    // Support both authenticated UI test calls and secret-authenticated Gmail / Apps Script webhooks
    const webhookSecret = process.env.EMAIL_WEBHOOK_SECRET?.trim();
    const incomingSecret =
      request.headers.get("x-webhook-secret")?.trim() ||
      request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();

    const isSecretAuthorized = Boolean(
      webhookSecret && incomingSecret && incomingSecret === webhookSecret
    );

    let profile: Profile | null = null;
    const useAdmin = isSecretAuthorized;
    const db = useAdmin ? createAdminClient() : await createClient();

    if (!db) {
      return NextResponse.json(
        { error: "Supabase service client is not configured." },
        { status: 500 }
      );
    }

    if (isSecretAuthorized) {
      if (bodyUserId) {
        const { data } = await db
          .from("profiles")
          .select("*")
          .eq("id", bodyUserId)
          .single();
        profile = (data as Profile) || null;
      } else if (bodyUserEmail) {
        const { data } = await db
          .from("profiles")
          .select("*")
          .ilike("email", bodyUserEmail.trim())
          .limit(1)
          .maybeSingle();
        profile = (data as Profile) || null;
      } else {
        return NextResponse.json(
          {
            error:
              "When using x-webhook-secret, provide either userEmail or userId in the JSON body.",
          },
          { status: 400 }
        );
      }
    } else {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json(
          {
            error:
              "Unauthorized. Sign in or provide a valid x-webhook-secret header with userEmail or userId.",
          },
          { status: 401 }
        );
      }

      const { data } = await db
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = (data as Profile) || null;
    }

    if (!profile) {
      return NextResponse.json(
        {
          error:
            "Profile not found for the given userEmail / userId. Verify that this email is registered in FinSniper AI.",
        },
        { status: 404 }
      );
    }

    const targetUserId = profile.id;
    const origin = new URL(request.url).origin;

    // Ensure a dedicated 'linkedin_email' source exists so Gmail/LinkedIn jobs are clearly linked & visible
    let gmailSourceId: string | null = null;
    const { data: existingEmailSource } = await db
      .from("sources")
      .select("id")
      .eq("user_id", targetUserId)
      .eq("type", "linkedin_email")
      .limit(1)
      .maybeSingle();

    if (existingEmailSource?.id) {
      gmailSourceId = String(existingEmailSource.id);
    } else {
      const { data: createdSource } = await db
        .from("sources")
        .insert({
          user_id: targetUserId,
          name: "Gmail — LinkedIn Job Alerts",
          type: "linkedin_email",
          url_or_slug: "gmail:linkedin-alerts",
          is_active: true,
        })
        .select("id")
        .maybeSingle();
      if (createdSource?.id) {
        gmailSourceId = String(createdSource.id);
      }
    }

    // 1. Invoke MCP tool parse_linkedin_email_alert via MCP Client
    const mcpResult = await callMcpTool<{ jobs: RawFeedJob[]; count: number }>(
      "parse_linkedin_email_alert",
      { rawEmailText, subject },
      origin
    );

    if (!mcpResult.jobs || mcpResult.jobs.length === 0) {
      return NextResponse.json({
        success: true,
        parsedCount: 0,
        insertedCount: 0,
        telegramSentCount: 0,
        message:
          "No LinkedIn job URLs found in the provided email text. Ensure LinkedIn job links (/jobs/view/...) are included.",
      });
    }

    // 2. Deduplicate against already saved jobs
    const { data: existingJobs } = await db
      .from("jobs")
      .select("external_url")
      .eq("user_id", targetUserId);

    const existingUrls = new Set<string>(
      (existingJobs || []).map((j) => String(j.external_url))
    );

    const uniqueRaw = deduplicateRawJobs(mcpResult.jobs, existingUrls).slice(
      0,
      20
    );

    if (uniqueRaw.length === 0) {
      return NextResponse.json({
        success: true,
        parsedCount: mcpResult.count,
        insertedCount: 0,
        telegramSentCount: 0,
        message: "All jobs from this email are already in your Radar.",
      });
    }

    // 3. Scout Agent (two-layer agency detection + classification) -> Scorer Agent
    const scouted = await classifyJobsWithScoutAgent(
      uniqueRaw,
      profile.custom_agencies || []
    );
    const scored = await scoreJobsWithAgent({
      jobs: scouted,
      cvText: profile.cv_text,
      targetRoles: profile.target_roles,
      mode: profile.mode,
    });

    // 4. Persist jobs & dispatch filtered Telegram alerts for 8+ matches
    let insertedCount = 0;
    let agencyCount = 0;
    let telegramSentCount = 0;

    for (const job of scored) {
      const { data: inserted, error } = await db
        .from("jobs")
        .upsert(
          {
            user_id: targetUserId,
            source_id: gmailSourceId,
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

      if (error || !inserted) continue;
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
          await db
            .from("jobs")
            .update({ telegram_sent: true })
            .eq("id", inserted.id);
        }
      }
    }

    return NextResponse.json({
      success: true,
      parsedCount: mcpResult.count,
      insertedCount,
      agencyCount,
      telegramSentCount,
      jobs: scored.map((j) => ({
        title: j.title,
        company: j.company,
        category: j.category,
        match_score: j.match_score,
        is_agency: j.is_agency,
        external_url: j.external_url,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to process LinkedIn email alert",
      },
      { status: 500 }
    );
  }
}
