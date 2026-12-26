import type { Metadata } from "next"
import { AboutClient } from "./about-client"
import { locales } from "@/i18n/config"
import { message } from "@/lib/messages"
import { createPageMetadata, toLocale } from "@/lib/seo"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  return createPageMetadata({
    locale,
    path: "/about",
    title: message(locale, "seo.about.title"),
    description: message(locale, "seo.about.description"),
  })
}

export default function Page() {
  return <AboutClient />
}
