import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

    let forceRescan = false;
    try {
      const body = (await request.json()) as { forceRescan?: boolean };
      forceRescan = Boolean(body?.forceRescan);
    } catch {
      // Optional JSON body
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
            "GMAIL_BRIDGE_URL is not configured in Vercel Environment Variables. Deploy your Google Apps Script as a Web App (Who has access: Anyone) and save its /exec URL as GMAIL_BRIDGE_URL.",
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

    // Call Google Apps Script Web App
    let bridgeRes: Response;
    try {
      bridgeRes = await fetch(bridgeUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": process.env.EMAIL_WEBHOOK_SECRET?.trim() || "",
        },
        body: JSON.stringify({
          userEmail: user.email,
          forceRescan,
        }),
        redirect: "follow",
        signal: AbortSignal.timeout(45000),
      });
    } catch (fetchErr) {
      return NextResponse.json(
        {
          error: `Gmail Bridge request failed or timed out: ${
            fetchErr instanceof Error ? fetchErr.message : "Network error"
          }. Your Apps Script may still finish importing in the background — refresh Radar in 10 seconds.`,
        },
        { status: 504 }
      );
    }

    const rawText = await bridgeRes.text().catch(() => "");
    const contentType = bridgeRes.headers.get("content-type") || "";
    const looksLikeHtml =
      contentType.includes("text/html") ||
      rawText.trimStart().startsWith("<!DOCTYPE") ||
      rawText.trimStart().startsWith("<html");

    if (!bridgeRes.ok || looksLikeHtml) {
      const hint = looksLikeHtml
        ? "Google Apps Script returned an HTML page instead of JSON. Make sure you deployed it as a Web App with 'Execute as: Me' and 'Who has access: Anyone', placed doPost(e) at top level (outside other functions), and copied the latest /exec URL into Vercel GMAIL_BRIDGE_URL."
        : `Gmail Bridge returned HTTP ${bridgeRes.status}: ${rawText.slice(0, 180)}`;

      return NextResponse.json(
        {
          error: hint,
          bridgeStatus: bridgeRes.status,
        },
        { status: 502 }
      );
    }

    let bridgeJson: Record<string, unknown> | null = null;
    try {
      bridgeJson = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      // Non-JSON plain text ok response from Apps Script is tolerated
    }

    const afterCountRes = await supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .ilike("external_url", "%linkedin.com%");
    const afterCount = afterCountRes.count || 0;
    const newlyImported = Math.max(0, afterCount - beforeCount);

    return NextResponse.json({
      success: true,
      gmailJobsCount: afterCount,
      newlyImported,
      bridgeResponse: bridgeJson,
      note:
        newlyImported === 0 && afterCount === 0
          ? "Sync succeeded, but 0 new LinkedIn emails were imported. If you previously cleared Radar, remove the 'FinSniperSent' label in Gmail or check that USER_EMAIL in Apps Script matches this account."
          : undefined,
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
