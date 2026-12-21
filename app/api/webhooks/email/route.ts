import { NextResponse } from "next/server";
import { z } from "zod";
import { classifyJobsWithScoutAgent, deduplicateRawJobs } from "@/lib/agents/scout";
import { scoreJobsWithAgent } from "@/lib/agents/scorer";
import { callMcpTool } from "@/lib/mcp-client";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendTelegramJobAlert } from "@/lib/telegram";
import type { Profile, RawFeedJob } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EmailWebhookSchema = z.object({
  rawEmailText: z.string().min(10, "Email text is too short"),
  subject: z.string().optional(),
  userId: z.string().uuid().optional(),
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

    const { rawEmailText, subject, userId: bodyUserId } = parsed.data;

    // Support both authenticated UI test calls and secret-authenticated inbound webhooks
    const webhookSecret = process.env.EMAIL_WEBHOOK_SECRET?.trim();
    const incomingSecret =
      request.headers.get("x-webhook-secret") ||
      request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

    let targetUserId: string | null = null;
    let useAdmin = false;

    if (webhookSecret && incomingSecret && incomingSecret === webhookSecret && bodyUserId) {
      targetUserId = bodyUserId;
      useAdmin = true;
    } else {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        targetUserId = user.id;
      }
    }

    if (!targetUserId) {
      return NextResponse.json(
        {
          error:
            "Unauthorized. Sign in or provide a valid x-webhook-secret header with userId.",
        },
        { status: 401 }
      );
    }

    const db = useAdmin ? createAdminClient() : await createClient();
    if (!db) {
      return NextResponse.json(
        { error: "Supabase service client is not configured." },
        { status: 500 }
      );
    }

    const { data: profileData } = await db
      .from("profiles")
      .select("*")
      .eq("id", targetUserId)
      .single();

    if (!profileData) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    const profile = profileData as Profile;

    const origin = new URL(request.url).origin;

    // Invoke MCP tool parse_linkedin_email_alert via MCP Client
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
        message:
          "No job URLs found in the provided email text. Ensure LinkedIn job links (https://...) are included.",
      });
    }

    const { data: existingJobs } = await db
      .from("jobs")
      .select("external_url")
      .eq("user_id", targetUserId);

    const existingUrls = new Set<string>(
      (existingJobs || []).map((j) => String(j.external_url))
    );

    const uniqueRaw = deduplicateRawJobs(mcpResult.jobs, existingUrls);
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

    let insertedCount = 0;
    let telegramSentCount = 0;

    for (const job of scored) {
      const { data: inserted, error } = await db
        .from("jobs")
        .upsert(
          {
            user_id: targetUserId,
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
