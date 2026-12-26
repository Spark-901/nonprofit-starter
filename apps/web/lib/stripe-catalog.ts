import { siteConfig } from "@/site.config"

/**
 * Stripe needs no catalog setup for this site: Checkout creates the line item
 * inline from the campaign in `site.config.ts`.
 *
 * If you would rather group payments under Products you manage in the Stripe
 * Dashboard, set one environment variable per campaign:
 *
 *   STRIPE_PRODUCT_<SLUG>   e.g. slug "winter-coats" → STRIPE_PRODUCT_WINTER_COATS
 *
 * Product IDs differ between Stripe test and live mode, so set them per
 * environment. A test-mode ID used with a live key (or the reverse) makes
 * Checkout fail.
 */

export const CONTRIBUTION_MIN_USD: number = siteConfig.donations.minUsd
export const CONTRIBUTION_MAX_USD: number = siteConfig.donations.maxUsd
export const CONTRIBUTION_PRESETS_USD: readonly number[] = siteConfig.donations.presetsUsd

export function isStripeTestMode(): boolean {
  const key = process.env.STRIPE_SECRET_KEY ?? ""
  return key.startsWith("sk_test_") || key.startsWith("rk_test_")
}

export function stripeProductEnvName(projectSlug: string): string {
  return `STRIPE_PRODUCT_${projectSlug.toUpperCase().replace(/-/g, "_")}`
}

/** Dashboard Product ID for a campaign, when one is configured. */
export function getStripeProductId(projectSlug: string): string | undefined {
  const value = process.env[stripeProductEnvName(projectSlug)]
  return value && value.trim().length > 0 ? value.trim() : undefined
}
