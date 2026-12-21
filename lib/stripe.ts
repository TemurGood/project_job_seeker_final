import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key || !key.startsWith("sk_")) {
    return null;
  }

  if (!stripeInstance) {
    stripeInstance = new Stripe(key);
  }

  return stripeInstance;
}

export function isStripeConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  const priceId = process.env.STRIPE_PRO_PRICE_ID?.trim();
  return Boolean(
    key && key.startsWith("sk_") && priceId && priceId.startsWith("price_")
  );
}

export function isStripeWebhookSecretConfigured(): boolean {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  return Boolean(
    secret &&
      secret.startsWith("whsec_") &&
      !secret.includes("placeholder") &&
      !secret.includes("your_") &&
      secret.length > 15
  );
}
