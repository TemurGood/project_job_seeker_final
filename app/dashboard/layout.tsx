import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Fallback if user signed up before schema trigger was applied
  if (!profile) {
    const { data: inserted } = await supabase
      .from("profiles")
      .upsert({ id: user.id, email: user.email })
      .select("*")
      .single();
    profile = inserted;
  }

  const safeProfile: Profile = (profile as Profile) || {
    id: user.id,
    email: user.email ?? null,
    mode: "candidate",
    cv_text: "",
    target_roles:
      "Investment Banking Analyst, M&A Associate, Private Equity Associate",
    plan: "free",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    ai_generations_used: 0,
    created_at: new Date().toISOString(),
  };

  return <DashboardShell profile={safeProfile}>{children}</DashboardShell>;
}
