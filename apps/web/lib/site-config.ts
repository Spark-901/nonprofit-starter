/**
 * Types and helpers for `site.config.ts` — the single file an organization
 * edits to make this starter its own.
 *
 * This module uses RELATIVE imports only: `next.config.ts` loads it at build
 * time, before the `@/` path alias exists.
 */

import { locales, type Locale } from "../i18n/config"

/**
 * Text that may be translated. A plain string is shown in every locale;
 * an object must carry the default-locale text and may carry the others.
 */
export type Localized = string | ({ readonly en: string } & Partial<Readonly<Record<Locale, string>>>)

/**
 * Whether gifts to this organization are tax-deductible.
 *
 * REQUIRED, and there is deliberately no default: every donation surface
 * (form, campaign pages, Stripe Checkout, receipts page, transparency page)
 * reads its tax wording from this one field. Get it confirmed by whoever
 * handles the organization's tax filings before choosing.
 *
 * - `deductible`          the organization itself holds tax-exempt status that
 *                         makes gifts deductible (in the US: 501(c)(3)).
 * - `fiscally-sponsored`  gifts are deductible because a sponsor with that
 *                         status receives them on the organization's behalf.
 * - `not-deductible`      gifts are NOT deductible (LLC, 501(c)(4), unincorporated
 *                         group, pending determination, …).
 * - `unset`               not decided yet. The site builds for local work, but
 *                         donations are switched off and production builds fail.
 */
export type TaxStatus =
  | {
      readonly kind: "deductible"
      /** How the status is described to donors, e.g. "a 501(c)(3) public charity". */
      readonly basis: Localized
      /** Tax ID shown to donors, e.g. a US EIN "12-3456789". */
      readonly taxId: string
    }
  | {
      readonly kind: "fiscally-sponsored"
      readonly sponsorName: string
      readonly sponsorTaxId: string
    }
  | {
      readonly kind: "not-deductible"
      /** How the legal form is described to donors, e.g. "a Tennessee LLC". */
      readonly basis: Localized
    }
  | { readonly kind: "unset" }

export type TaxStatusKind = TaxStatus["kind"]

export interface Palette {
  readonly primary: string
  readonly primaryForeground: string
  readonly accent: string
  readonly accentForeground: string
}

export interface CampaignTier {
  readonly name: Localized
  readonly amount: number
  readonly description: Localized
  readonly benefits: readonly Localized[]
}

export interface CampaignMilestone {
  readonly title: Localized
  readonly targetAmount: number
  readonly status: "completed" | "in-progress" | "pending"
  readonly description?: Localized
}

export interface Campaign {
  /** Stable internal id, stored in Stripe metadata. Never reuse or rename. */
  readonly id: string
  /** URL segment under /fund/. Lowercase letters, digits and hyphens. */
  readonly slug: string
  readonly name: Localized
  readonly tagline: Localized
  readonly description: Localized
  readonly whoItHelps: Localized
  /** Goal in whole US dollars. Amount raised is read live from Stripe. */
  readonly fundingGoal: number
  readonly status: "active" | "funded" | "in-development"
  readonly category: Localized
  readonly impactMetrics: readonly { readonly label: Localized; readonly value: Localized }[]
  readonly fundingTiers: readonly CampaignTier[]
  /** Public repository, if the campaign funds open-source work. */
  readonly githubUrl?: string
  /** Real organizations only — get permission before listing one. */
  readonly adoptingOrganizations?: readonly {
    readonly name: string
    readonly logoUrl?: string
    readonly website?: string
    readonly note?: Localized
  }[]
  readonly milestones?: readonly CampaignMilestone[]
}

export interface SiteConfig {
  readonly org: {
    /** Short public name, used everywhere in copy. */
    readonly name: string
    /** Registered legal name, used in legal and tax wording. */
    readonly legalName: string
    readonly tagline: Localized
    /** One or two sentences. Shown on the About page. */
    readonly mission: Localized
    /** Search-engine / link-preview description (about 150 characters). */
    readonly description: Localized
    readonly email: string
    readonly location: {
      /** As shown to visitors, e.g. "Springfield, Illinois". */
      readonly display: string
      readonly locality: string
      readonly region: string
      /** ISO 3166-1 alpha-2, e.g. "US". */
      readonly country: string
    }
  }
  readonly site: {
    /** Canonical production origin, no trailing slash. */
    readonly url: string
    readonly keywords: readonly string[]
  }
  /** Leave a profile out to hide its link. */
  readonly social: {
    readonly github?: string
    readonly twitter?: string
    /** Without the "@". */
    readonly twitterHandle?: string
    readonly linkedin?: string
    readonly facebook?: string
    readonly instagram?: string
  }
  readonly brand: {
    readonly logo: {
      /** 1–3 characters drawn inside the generated logo tile and app icons. */
      readonly monogram: string
      /** Optional real logo in /public (e.g. "/logo.svg"). Replaces the generated wordmark icon. */
      readonly imageSrc?: string
      readonly imageSrcDark?: string
    }
    readonly colors: {
      /** Logo mark color. */
      readonly brand: string
      /** Logo tile on light backgrounds. */
      readonly tile: string
      /** Logo tile on dark backgrounds. */
      readonly tileInverse: string
      readonly light: Palette
      readonly dark: Palette
    }
  }
  readonly tax: TaxStatus
  readonly donations: {
    readonly minUsd: number
    readonly maxUsd: number
    readonly presetsUsd: readonly number[]
    /** Up to 10 letters appended to the card-statement descriptor. */
    readonly statementSuffix: string
  }
  /** Headline numbers on the home page. Real, sourced figures only; empty hides the band. */
  readonly stats: readonly { readonly value: string; readonly label: Localized }[]
  /** How funds are used, for the transparency page. Must total 100; empty hides the section. */
  readonly fundAllocation: readonly {
    readonly label: Localized
    readonly percent: number
    readonly description: Localized
  }[]
  /** Dated news for the transparency page. Real events only; empty hides the section. */
  readonly updates: readonly {
    /** ISO date, e.g. "2026-01-15". */
    readonly date: string
    readonly title: Localized
    readonly description: Localized
  }[]
  /** The unrestricted fund, served at /fund/general. Its slug must be "general". */
  readonly generalFund: Campaign
  readonly campaigns: readonly Campaign[]
}

/** Identity helper that gives `site.config.ts` full type checking and inference. */
export function defineSiteConfig(config: SiteConfig): SiteConfig {
  return config
}

export const GENERAL_FUND_SLUG = "general"

export function localize(value: Localized, locale: string): string {
  if (typeof value === "string") return value
  for (const candidate of locales) {
    if (candidate === locale) return value[candidate] ?? value.en
  }
  return value.en
}

/** True when the site may take donations at all. */
export function donationsEnabled(config: SiteConfig): boolean {
  return config.tax.kind !== "unset"
}

const SAFE_COLOR = /^[#a-zA-Z0-9(),.%\s/+-]{1,64}$/
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
/** Characters that would be parsed as ICU message syntax once substituted into translations. */
const ICU_UNSAFE = /[{}<>]/

/**
 * Structural problems that make the config unusable. These fail every build,
 * including local ones.
 */
export function findConfigErrors(config: SiteConfig): string[] {
  const errors: string[] = []
  const substituted: readonly [string, string][] = [
    ["org.name", config.org.name],
    ["org.legalName", config.org.legalName],
    ["org.email", config.org.email],
    ["org.location.display", config.org.location.display],
  ]
  for (const [path, value] of substituted) {
    if (value.trim().length === 0) errors.push(`${path} is empty.`)
    if (ICU_UNSAFE.test(value)) errors.push(`${path} must not contain { } < or >.`)
  }

  if (!/^https?:\/\/[^/]+$/.test(config.site.url)) {
    errors.push("site.url must be an origin such as https://example.org (no path, no trailing slash).")
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(config.org.email)) {
    errors.push("org.email is not an email address.")
  }

  const monogram = config.brand.logo.monogram
  if (monogram.length < 1 || monogram.length > 3) {
    errors.push("brand.logo.monogram must be 1–3 characters.")
  }

  const { colors } = config.brand
  const colorValues: readonly [string, string][] = [
    ["brand.colors.brand", colors.brand],
    ["brand.colors.tile", colors.tile],
    ["brand.colors.tileInverse", colors.tileInverse],
    ["brand.colors.light.primary", colors.light.primary],
    ["brand.colors.light.primaryForeground", colors.light.primaryForeground],
    ["brand.colors.light.accent", colors.light.accent],
    ["brand.colors.light.accentForeground", colors.light.accentForeground],
    ["brand.colors.dark.primary", colors.dark.primary],
    ["brand.colors.dark.primaryForeground", colors.dark.primaryForeground],
    ["brand.colors.dark.accent", colors.dark.accent],
    ["brand.colors.dark.accentForeground", colors.dark.accentForeground],
  ]
  for (const [path, value] of colorValues) {
    if (!SAFE_COLOR.test(value)) errors.push(`${path} is not a plain CSS color value.`)
  }
  // Icons and the share image are drawn outside the browser's CSS engine,
  // which only understands hex colors.
  for (const [path, value] of colorValues.slice(0, 3)) {
    if (!/^#[0-9a-fA-F]{6}$/.test(value)) errors.push(`${path} must be a 6-digit hex color such as #1f6feb.`)
  }

  if (config.tax.kind === "deductible" && config.tax.taxId.trim().length === 0) {
    errors.push("tax.taxId is required when tax.kind is \"deductible\".")
  }
  if (config.tax.kind === "fiscally-sponsored") {
    if (config.tax.sponsorName.trim().length === 0 || config.tax.sponsorTaxId.trim().length === 0) {
      errors.push("tax.sponsorName and tax.sponsorTaxId are required when tax.kind is \"fiscally-sponsored\".")
    }
    if (ICU_UNSAFE.test(config.tax.sponsorName)) errors.push("tax.sponsorName must not contain { } < or >.")
  }

  const { minUsd, maxUsd, presetsUsd, statementSuffix } = config.donations
  if (!Number.isInteger(minUsd) || minUsd < 1) errors.push("donations.minUsd must be a whole number of at least 1.")
  if (!Number.isInteger(maxUsd) || maxUsd <= minUsd) errors.push("donations.maxUsd must be greater than donations.minUsd.")
  if (presetsUsd.length === 0 || presetsUsd.some((p) => !Number.isInteger(p) || p < minUsd || p > maxUsd)) {
    errors.push("donations.presetsUsd must be whole numbers between minUsd and maxUsd.")
  }
  if (!/^[A-Za-z0-9 ]{1,10}$/.test(statementSuffix)) {
    errors.push("donations.statementSuffix must be 1–10 letters, digits or spaces.")
  }

  if (config.fundAllocation.length > 0) {
    const total = config.fundAllocation.reduce((sum, item) => sum + item.percent, 0)
    if (total !== 100) errors.push(`fundAllocation percentages total ${total}, not 100.`)
  }

  for (const update of config.updates) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(update.date)) errors.push(`updates: "${update.date}" is not an ISO date (YYYY-MM-DD).`)
  }

  if (config.generalFund.slug !== GENERAL_FUND_SLUG) {
    errors.push(`generalFund.slug must be "${GENERAL_FUND_SLUG}".`)
  }
  const seenSlugs = new Set<string>()
  const seenIds = new Set<string>()
  for (const campaign of [config.generalFund, ...config.campaigns]) {
    if (!SLUG.test(campaign.slug)) errors.push(`Campaign slug "${campaign.slug}" must be lowercase letters, digits and hyphens.`)
    if (seenSlugs.has(campaign.slug)) errors.push(`Campaign slug "${campaign.slug}" is used twice.`)
    if (seenIds.has(campaign.id)) errors.push(`Campaign id "${campaign.id}" is used twice.`)
    seenSlugs.add(campaign.slug)
    seenIds.add(campaign.id)
    if (!Number.isInteger(campaign.fundingGoal) || campaign.fundingGoal <= 0) {
      errors.push(`Campaign "${campaign.slug}": fundingGoal must be a positive whole number.`)
    }
    if (campaign.fundingTiers.length === 0) errors.push(`Campaign "${campaign.slug}" needs at least one funding tier.`)
  }
  if (config.campaigns.some((c) => c.slug === GENERAL_FUND_SLUG)) {
    errors.push(`"${GENERAL_FUND_SLUG}" is reserved for generalFund; do not also list it in campaigns.`)
  }

  return errors
}

/**
 * Values still at their starter placeholders. Allowed locally and in CI;
 * they fail a production build (see `next.config.ts`).
 */
export function findPlaceholderIssues(config: SiteConfig): string[] {
  const issues: string[] = []
  if (config.tax.kind === "unset") {
    issues.push("tax.kind is \"unset\" — decide whether gifts are tax-deductible. Donations stay disabled until then.")
  }
  if (config.org.name === "Your Organization") issues.push("org.name is still the placeholder.")
  if (config.org.legalName === "Your Organization, Inc.") issues.push("org.legalName is still the placeholder.")
  if (/@example\.(org|com)$/i.test(config.org.email)) issues.push("org.email is still an example.org address.")
  if (/\/\/([^/]*\.)?example\.(org|com)$/i.test(config.site.url)) issues.push("site.url is still example.org.")
  if (config.org.location.display === "Your City, Your State") issues.push("org.location is still the placeholder.")
  for (const campaign of config.campaigns) {
    if (campaign.slug.startsWith("example-")) {
      issues.push(`Campaign "${campaign.slug}" is the starter example — replace or remove it.`)
    }
  }
  return issues
}

/** Throws on structural errors; throws on placeholders too when `strict`. */
export function assertConfigReady(config: SiteConfig, options: { readonly strict: boolean }): string[] {
  const errors = findConfigErrors(config)
  if (errors.length > 0) {
    throw new Error(`site.config.ts is invalid:\n- ${errors.join("\n- ")}`)
  }
  const placeholders = findPlaceholderIssues(config)
  if (options.strict && placeholders.length > 0) {
    throw new Error(
      `site.config.ts still has starter placeholders, so this production build was stopped:\n- ${placeholders.join("\n- ")}`,
    )
  }
  return placeholders
}

/**
 * CSS custom properties for the configured colors. Rendered into a <style>
 * tag by the locale layout; `globals.css` holds the neutral fallbacks.
 */
export function brandCssVariables(config: SiteConfig): string {
  const { brand, tile, tileInverse, light, dark } = config.brand.colors
  const block = (palette: Palette): string =>
    [
      `--brand:${brand}`,
      `--brand-tile:${tile}`,
      `--brand-tile-inverse:${tileInverse}`,
      `--primary:${palette.primary}`,
      `--primary-foreground:${palette.primaryForeground}`,
      `--accent:${palette.accent}`,
      `--accent-foreground:${palette.accentForeground}`,
      `--ring:${palette.primary}`,
      `--chart-1:${palette.primary}`,
      `--chart-2:${palette.accent}`,
      `--sidebar-primary:${palette.primary}`,
      `--sidebar-primary-foreground:${palette.primaryForeground}`,
      `--sidebar-ring:${palette.primary}`,
    ].join(";")
  return `html:root{${block(light)}}html.dark{${block(dark)}}`
}
