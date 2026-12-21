import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const StatusSchema = z.object({
  status: z.enum(["new", "applied", "interview", "rejected", "archived"]),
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
    const parsed = StatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("jobs")
      .update({ status: parsed.data.status })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id, status")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, job: data });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to update status",
      },
      { status: 500 }
    );
  }
}
