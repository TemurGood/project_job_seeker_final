import { NextResponse } from "next/server";
import { z } from "zod";
import { PLAN_LIMITS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

const CreateSourceSchema = z.object({
  name: z.string().min(2).max(120),
  type: z.enum(["rss", "ats_greenhouse", "ats_lever", "linkedin_email"]),
  url_or_slug: z.string().min(2).max(1000),
  is_active: z.boolean().optional(),
});

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("sources")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ sources: data || [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = CreateSourceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid source data" },
      { status: 400 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();

  const wantActive = parsed.data.is_active ?? true;

  if (wantActive && profile?.plan !== "pro") {
    const { count } = await supabase
      .from("sources")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_active", true);

    if ((count || 0) >= PLAN_LIMITS.free.maxActiveSources) {
      return NextResponse.json(
        {
          error: `Free plan allows up to ${PLAN_LIMITS.free.maxActiveSources} active sources. Disable an existing source or upgrade to Pro ($29/mo) for unlimited sources.`,
          code: "PLAN_LIMIT_REACHED",
        },
        { status: 403 }
      );
    }
  }

  const { data, error } = await supabase
    .from("sources")
    .insert({
      user_id: user.id,
      name: parsed.data.name.trim(),
      type: parsed.data.type,
      url_or_slug: parsed.data.url_or_slug.trim(),
      is_active: wantActive,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ source: data }, { status: 201 });
}
