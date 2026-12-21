import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure the Gmail LinkedIn source exists in sources table
    let { data: emailSource } = await supabase
      .from("sources")
      .select("*")
      .eq("user_id", user.id)
      .eq("type", "linkedin_email")
      .limit(1)
      .maybeSingle();

    if (!emailSource) {
      const { data: created } = await supabase
        .from("sources")
        .insert({
          user_id: user.id,
          name: "Gmail — LinkedIn Job Alerts",
          type: "linkedin_email",
          url_or_slug: "gmail:linkedin-alerts",
          is_active: true,
        })
        .select("*")
        .maybeSingle();
      emailSource = created;
    }

    const bridgeUrl = process.env.GMAIL_BRIDGE_URL?.trim();
    if (!bridgeUrl || !bridgeUrl.startsWith("https://")) {
      return NextResponse.json(
        {
          error:
            "GMAIL_BRIDGE_URL is not configured yet in Vercel Environment Variables. Deploy your Google Apps Script as a Web App and add GMAIL_BRIDGE_URL.",
        },
        { status: 400 }
      );
    }

    const beforeCountRes = await supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .ilike("external_url", "%linkedin.com%");
    const beforeCount = beforeCountRes.count || 0;

    // Google Apps Script Web Apps return a 302 redirect to script.googleusercontent.com; fetch follows redirects cleanly
    const bridgeRes = await fetch(bridgeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": process.env.EMAIL_WEBHOOK_SECRET?.trim() || "",
      },
      body: JSON.stringify({ userEmail: user.email }),
      redirect: "follow",
      signal: AbortSignal.timeout(45000),
    });

    if (!bridgeRes.ok) {
      const errText = await bridgeRes.text().catch(() => "");
      return NextResponse.json(
        {
          error: `Gmail Bridge returned HTTP ${bridgeRes.status}: ${errText.slice(
            0,
            180
          )}`,
        },
        { status: 502 }
      );
    }

    const afterCountRes = await supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .ilike("external_url", "%linkedin.com%");
    const afterCount = afterCountRes.count || 0;

    return NextResponse.json({
      success: true,
      gmailJobsCount: afterCount,
      newlyImported: Math.max(0, afterCount - beforeCount),
      source: emailSource,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to sync Gmail LinkedIn alerts",
      },
      { status: 500 }
    );
  }
}
