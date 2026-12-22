import { NextResponse } from "next/server";
import { syncGmailIntoRadar } from "@/lib/gmail-ingest";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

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

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profileData) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    let forceRescan = true;
    let region: "eu" | "global" = "global";
    try {
      const body = (await request.json()) as {
        forceRescan?: boolean;
        region?: string;
      };
      if (typeof body?.forceRescan === "boolean") {
        forceRescan = body.forceRescan;
      }
      if (body?.region === "eu" || body?.region === "global") {
        region = body.region;
      }
    } catch {
      // Defaults: forceRescan = true so clicking "Sync Gmail Now" always pulls recent LinkedIn emails into the site
    }

    const origin = new URL(request.url).origin;
    const result = await syncGmailIntoRadar({
      supabase,
      profile: profileData as Profile,
      origin,
      forceRescan,
      region,
      maxEmails: 5,
    });

    if (result.error) {
      return NextResponse.json(
        {
          error: result.error,
          bridgeStatus: result.bridgeStatus,
        },
        { status: result.bridgeConfigured ? 502 : 400 }
      );
    }

    return NextResponse.json({
      success: true,
      emailsFetched: result.emailsFetched,
      parsedCount: result.parsedCount,
      newlyImported: result.insertedCount,
      agencyCount: result.agencyCount,
      telegramSentCount: result.telegramSentCount,
      gmailJobsCount: result.gmailJobsCount,
      source: result.source,
      note:
        result.insertedCount === 0 && result.gmailJobsCount === 0
          ? "Gmail bridge responded OK, but returned 0 LinkedIn job alert emails. Update doPost(e) in Google Apps Script to return { ok: true, emails: [...] } and redeploy as a new version."
          : undefined,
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
