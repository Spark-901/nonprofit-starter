import type { Metadata } from "next"
import { VolunteerClient } from "./volunteer-client"
import { locales } from "@/i18n/config"
import { message } from "@/lib/messages"
import { isOpsWebhookConfigured } from "@/lib/notify"
import { createPageMetadata, toLocale } from "@/lib/seo"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  return createPageMetadata({
    locale,
    path: "/volunteer",
    title: message(locale, "seo.volunteer.title"),
    description: message(locale, "seo.volunteer.description"),
  })
}

export default function Page() {
  // The form only appears when submissions have somewhere to go (OPS_WEBHOOK_URL).
  return <VolunteerClient formEnabled={isOpsWebhookConfigured()} />
}
