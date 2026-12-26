import { defaultLocale } from "@/i18n/config"
import { GENERAL_FUND_SLUG, localize, type Campaign } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

export { GENERAL_FUND_SLUG }

/**
 * A campaign as pages consume it: text resolved to one locale, plus funding
 * totals. Totals start at zero here and are filled from Stripe by
 * `lib/stripe-stats.ts` — they are never hand-entered.
 */
export interface Project {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  whoItHelps: string
  fundingGoal: number
  fundingRaised: number
  backers: number
  monthlyBackers: number
  status: "active" | "funded" | "in-development"
  category: string
  impactMetrics: { label: string; value: string }[]
  fundingTiers: { name: string; amount: number; description: string; benefits: string[] }[]
  githubUrl?: string
  adoptingOrganizations?: { name: string; logoUrl?: string; website?: string; note?: string }[]
  milestones?: {
    title: string
    targetAmount: number
    status: "completed" | "in-progress" | "pending"
    description?: string
  }[]
}

function resolve(campaign: Campaign, locale: string): Project {
  return {
    id: campaign.id,
    slug: campaign.slug,
    name: localize(campaign.name, locale),
    tagline: localize(campaign.tagline, locale),
    description: localize(campaign.description, locale),
    whoItHelps: localize(campaign.whoItHelps, locale),
    fundingGoal: campaign.fundingGoal,
    fundingRaised: 0,
    backers: 0,
    monthlyBackers: 0,
    status: campaign.status,
    category: localize(campaign.category, locale),
    impactMetrics: campaign.impactMetrics.map((metric) => ({
      label: localize(metric.label, locale),
      value: localize(metric.value, locale),
    })),
    fundingTiers: campaign.fundingTiers.map((tier) => ({
      name: localize(tier.name, locale),
      amount: tier.amount,
      description: localize(tier.description, locale),
      benefits: tier.benefits.map((benefit) => localize(benefit, locale)),
    })),
    githubUrl: campaign.githubUrl,
    adoptingOrganizations: campaign.adoptingOrganizations?.map((org) => ({
      name: org.name,
      logoUrl: org.logoUrl,
      website: org.website,
      note: org.note === undefined ? undefined : localize(org.note, locale),
    })),
    milestones: campaign.milestones?.map((milestone) => ({
      title: localize(milestone.title, locale),
      targetAmount: milestone.targetAmount,
      status: milestone.status,
      description: milestone.description === undefined ? undefined : localize(milestone.description, locale),
    })),
  }
}

const allCampaigns: readonly Campaign[] = [...siteConfig.campaigns, siteConfig.generalFund]

/** Every campaign slug, including the General Fund. Locale-independent. */
export const projectSlugs: readonly string[] = allCampaigns.map((campaign) => campaign.slug)

export function getAllProjects(locale: string = defaultLocale): Project[] {
  return allCampaigns.map((campaign) => resolve(campaign, locale))
}

export function getProjectBySlug(slug: string, locale: string = defaultLocale): Project | undefined {
  const campaign = allCampaigns.find((candidate) => candidate.slug === slug)
  return campaign ? resolve(campaign, locale) : undefined
}

export function getGeneralFund(locale: string = defaultLocale): Project {
  return resolve(siteConfig.generalFund, locale)
}
