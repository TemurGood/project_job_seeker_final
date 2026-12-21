import { NextResponse } from "next/server";
import { generateOutreachWithAgent } from "@/lib/agents/outreach";
import { PLAN_LIMITS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { Job, Profile } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [{ data: profileData }, { data: jobData }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase
        .from("jobs")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single(),
    ]);

    if (!profileData) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    if (!jobData) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const profile = profileData as Profile;
    const job = jobData as Job;

    // Server-side Free Plan limit enforcement
    if (
      profile.plan === "free" &&
      profile.ai_generations_used >= PLAN_LIMITS.free.maxAiGenerations
    ) {
      return NextResponse.json(
        {
          error: `Free plan limit reached (${PLAN_LIMITS.free.maxAiGenerations}/${PLAN_LIMITS.free.maxAiGenerations} AI outreach generations used). Upgrade to Pro ($29/mo) for unlimited outreach.`,
          code: "PLAN_LIMIT_REACHED",
        },
        { status: 403 }
      );
    }

    const outreach = await generateOutreachWithAgent({
      job,
      cvText: profile.cv_text,
      targetRoles: profile.target_roles,
      mode: profile.mode,
    });

    const { error: updateJobError } = await supabase
      .from("jobs")
      .update({
        cover_letter: outreach.cover_letter,
        linkedin_dm: outreach.linkedin_dm,
      })
      .eq("id", job.id)
      .eq("user_id", user.id);

    if (updateJobError) {
      return NextResponse.json(
        { error: updateJobError.message },
        { status: 500 }
      );
    }

    await supabase
      .from("profiles")
      .update({
        ai_generations_used: (profile.ai_generations_used || 0) + 1,
      })
      .eq("id", user.id);

    return NextResponse.json({
      success: true,
      mode: profile.mode,
      cover_letter: outreach.cover_letter,
      linkedin_dm: outreach.linkedin_dm,
      ai_generations_used: (profile.ai_generations_used || 0) + 1,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to generate outreach",
      },
      { status: 500 }
    );
  }
}
