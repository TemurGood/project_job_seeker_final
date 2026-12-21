import SourcesClient from "@/components/SourcesClient";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Source } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profileData }, { data: sourcesData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user!.id).single(),
    supabase
      .from("sources")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: true }),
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

  return (
    <SourcesClient
      profile={profile}
      initialSources={(sourcesData as Source[]) || []}
    />
  );
}
