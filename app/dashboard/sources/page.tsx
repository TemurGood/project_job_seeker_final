import SourcesClient from "@/components/SourcesClient";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Source } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profileData }, { data: sourcesData }, { count: gmailJobsCount }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user!.id).single(),
      supabase
        .from("sources")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: true }),
      supabase
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user!.id)
        .ilike("external_url", "%linkedin.com%"),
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

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "") ||
    "https://projectjobseekerfinal.vercel.app";

  const gmailBridgeConfigured = Boolean(
    process.env.GMAIL_BRIDGE_URL?.trim().startsWith("https://")
  );
  const emailWebhookConfigured = Boolean(
    process.env.EMAIL_WEBHOOK_SECRET?.trim()
  );

  return (
    <SourcesClient
      profile={profile}
      initialSources={(sourcesData as Source[]) || []}
      gmailStatus={{
        bridgeConfigured: gmailBridgeConfigured,
        webhookConfigured: emailWebhookConfigured,
        webhookEndpoint: `${appUrl}/api/webhooks/email`,
        gmailJobsCount: gmailJobsCount || 0,
      }}
    />
  );
}
