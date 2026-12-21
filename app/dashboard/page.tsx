import RadarClient from "@/components/RadarClient";
import { createClient } from "@/lib/supabase/server";
import type { Job, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profileData }, { data: jobsData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user!.id).single(),
    supabase
      .from("jobs")
      .select("*")
      .eq("user_id", user!.id)
      .order("match_score", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const profile: Profile = (profileData as Profile) || {
    id: user!.id,
    email: user!.email ?? null,
    mode: "candidate",
    cv_text: "",
    target_roles: "",
    plan: "free",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    ai_generations_used: 0,
    created_at: new Date().toISOString(),
  };

  const jobs: Job[] = ((jobsData as Job[]) || []).map((j) => ({
    ...j,
    strengths: Array.isArray(j.strengths) ? j.strengths : [],
    gaps: Array.isArray(j.gaps) ? j.gaps : [],
  }));

  return <RadarClient initialProfile={profile} initialJobs={jobs} />;
}
