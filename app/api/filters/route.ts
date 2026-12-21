import { NextResponse } from "next/server";
import { z } from "zod";
import {
  DEFAULT_CUSTOM_LOCATIONS,
  detectKnownAgency,
  normalizeCompanyName,
  sanitizeTagList,
} from "@/lib/agencies";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const UpdateFiltersSchema = z.object({
  custom_agencies: z.array(z.string()).max(200).optional(),
  exclude_keywords: z.array(z.string()).max(200).optional(),
  custom_locations: z.array(z.string()).max(50).optional(),
  custom_keywords: z.array(z.string()).max(100).optional(),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("profiles")
      .select(
        "custom_agencies, exclude_keywords, custom_locations, custom_keywords"
      )
      .eq("id", user.id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      filters: {
        custom_agencies: Array.isArray(data?.custom_agencies)
          ? data.custom_agencies
          : [],
        exclude_keywords: Array.isArray(data?.exclude_keywords)
          ? data.exclude_keywords
          : [],
        custom_locations: Array.isArray(data?.custom_locations)
          ? data.custom_locations
          : DEFAULT_CUSTOM_LOCATIONS,
        custom_keywords: Array.isArray(data?.custom_keywords)
          ? data.custom_keywords
          : [],
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load user filters",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = UpdateFiltersSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid filter payload" },
        { status: 400 }
      );
    }

    // Load current filters to detect newly added custom_agencies
    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("custom_agencies")
      .eq("id", user.id)
      .single();

    const prevAgencies: string[] = Array.isArray(
      currentProfile?.custom_agencies
    )
      ? currentProfile.custom_agencies
      : [];

    const updatePayload: Record<string, string[]> = {};
    if (parsed.data.custom_agencies !== undefined) {
      updatePayload.custom_agencies = sanitizeTagList(
        parsed.data.custom_agencies
      );
    }
    if (parsed.data.exclude_keywords !== undefined) {
      updatePayload.exclude_keywords = sanitizeTagList(
        parsed.data.exclude_keywords
      );
    }
    if (parsed.data.custom_locations !== undefined) {
      updatePayload.custom_locations = sanitizeTagList(
        parsed.data.custom_locations
      );
    }
    if (parsed.data.custom_keywords !== undefined) {
      updatePayload.custom_keywords = sanitizeTagList(
        parsed.data.custom_keywords
      );
    }

    const { data: updatedProfile, error: updateError } = await supabase
      .from("profiles")
      .update(updatePayload)
      .eq("id", user.id)
      .select(
        "custom_agencies, exclude_keywords, custom_locations, custom_keywords"
      )
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    // Retroactively mark existing saved jobs as is_agency = true for newly added custom agencies
    let retroactiveUpdatedIds: string[] = [];
    if (updatePayload.custom_agencies) {
      const prevNormSet = new Set(
        prevAgencies.map((a) => normalizeCompanyName(a)).filter(Boolean)
      );
      const newlyAdded = updatePayload.custom_agencies.filter((a) => {
        const n = normalizeCompanyName(a);
        return n && !prevNormSet.has(n);
      });

      if (newlyAdded.length > 0) {
        const { data: userJobs } = await supabase
          .from("jobs")
          .select("id, company, is_agency")
          .eq("user_id", user.id)
          .eq("is_agency", false);

        const matchingIds = (userJobs || [])
          .filter((j) => detectKnownAgency(String(j.company || ""), newlyAdded))
          .map((j) => String(j.id));

        if (matchingIds.length > 0) {
          const { error: retroErr } = await supabase
            .from("jobs")
            .update({ is_agency: true })
            .eq("user_id", user.id)
            .in("id", matchingIds);

          if (!retroErr) {
            retroactiveUpdatedIds = matchingIds;
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      filters: {
        custom_agencies: updatedProfile?.custom_agencies || [],
        exclude_keywords: updatedProfile?.exclude_keywords || [],
        custom_locations:
          updatedProfile?.custom_locations || DEFAULT_CUSTOM_LOCATIONS,
        custom_keywords: updatedProfile?.custom_keywords || [],
      },
      retroactiveUpdatedIds,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update user filters",
      },
      { status: 500 }
    );
  }
}
