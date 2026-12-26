import type { Metadata } from "next"
import { FundClient } from "./fund-client"
import { locales } from "@/i18n/config"
import { message } from "@/lib/messages"
import { getAllProjects } from "@/lib/projects"
import { createPageMetadata, toLocale } from "@/lib/seo"
import { enrichProjectsWithStripeStats } from "@/lib/stripe-stats"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  return createPageMetadata({
    locale,
    path: "/fund",
    title: message(locale, "seo.campaigns.title"),
    description: message(locale, "seo.campaigns.description"),
  })
}

export default async function FundPage({ params }: Props) {
  const locale = toLocale((await params).locale)
  const projects = await enrichProjectsWithStripeStats(getAllProjects(locale))
  return <FundClient projects={projects} />
}
