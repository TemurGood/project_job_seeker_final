import BillingClient from "@/components/BillingClient";
import { isStripeConfigured, isStripeWebhookSecretConfigured } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profileData }, { count: activeSourcesCount }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user!.id).single(),
      supabase
        .from("sources")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user!.id)
        .eq("is_active", true),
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
    <BillingClient
      profile={profile}
      activeSourcesCount={activeSourcesCount || 0}
      stripeReady={isStripeConfigured()}
      webhookReady={isStripeWebhookSecretConfigured()}
      checkoutStatus={params.checkout || null}
    />
  );
}
