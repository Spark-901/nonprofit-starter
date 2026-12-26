import type { TaxStatusKind } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

/**
 * The ONLY place tax-deductibility wording is chosen. Every donation surface
 * calls this, so the copy always matches `tax` in `site.config.ts`.
 *
 * The wording itself lives under the `tax` namespace of `messages/*.json`;
 * `scripts/validate-config.mjs` fails the build if tax wording appears
 * anywhere else in the translations.
 */
const MESSAGE_KEY: Readonly<Record<TaxStatusKind, string>> = {
  deductible: "deductible",
  "fiscally-sponsored": "fiscallySponsored",
  "not-deductible": "notDeductible",
  unset: "unset",
}

/** `short` fits under a donate button; `full` adds the legal-entity sentence. */
export type TaxNoticeLength = "short" | "full"

/** Key inside the `tax` message namespace, e.g. `notDeductible.short`. */
export function taxMessageKey(length: TaxNoticeLength): string {
  return `${MESSAGE_KEY[siteConfig.tax.kind]}.${length}`
}

export const taxStatusKind: TaxStatusKind = siteConfig.tax.kind
