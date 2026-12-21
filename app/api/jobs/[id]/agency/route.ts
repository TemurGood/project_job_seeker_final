import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeCompanyName, sanitizeTagList } from "@/lib/agencies";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const AgencyToggleSchema = z.object({
  is_agency: z.boolean(),
  applyToCompany: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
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

    const body = await request.json();
    const parsed = AgencyToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid agency update payload" },
        { status: 400 }
      );
    }

    const { is_agency, applyToCompany = false } = parsed.data;

    // Fetch target job owned by user
    const { data: job, error: jobErr } = await supabase
      .from("jobs")
      .select("id, company, is_agency")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (jobErr || !job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const { error: updateErr } = await supabase
      .from("jobs")
      .update({ is_agency })
      .eq("id", id)
      .eq("user_id", user.id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    let updatedJobIds: string[] = [id];
    let updatedCustomAgencies: string[] | undefined;

    if (applyToCompany && job.company) {
      const targetNorm = normalizeCompanyName(String(job.company));

      // Update all saved jobs of this company for the user
      const { data: allUserJobs } = await supabase
        .from("jobs")
        .select("id, company")
        .eq("user_id", user.id);

      const companyJobIds = (allUserJobs || [])
        .filter((j) => normalizeCompanyName(String(j.company || "")) === targetNorm)
        .map((j) => String(j.id));

      if (companyJobIds.length > 0) {
        await supabase
          .from("jobs")
          .update({ is_agency })
          .eq("user_id", user.id)
          .in("id", companyJobIds);
        updatedJobIds = companyJobIds;
      }

      // Sync with profiles.custom_agencies
      const { data: profileData } = await supabase
        .from("profiles")
        .select("custom_agencies")
        .eq("id", user.id)
        .single();

      const existingAgencies: string[] = Array.isArray(
        profileData?.custom_agencies
      )
        ? profileData.custom_agencies
        : [];

      if (is_agency) {
        const alreadyPresent = existingAgencies.some(
          (a) => normalizeCompanyName(a) === targetNorm
        );
        updatedCustomAgencies = alreadyPresent
          ? existingAgencies
          : sanitizeTagList([...existingAgencies, String(job.company)]);
      } else {
        updatedCustomAgencies = existingAgencies.filter(
          (a) => normalizeCompanyName(a) !== targetNorm
        );
      }

      await supabase
        .from("profiles")
        .update({ custom_agencies: updatedCustomAgencies })
        .eq("id", user.id);
    }

    return NextResponse.json({
      success: true,
      id,
      is_agency,
      updatedJobIds,
      custom_agencies: updatedCustomAgencies,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to update agency status",
      },
      { status: 500 }
    );
  }
}
