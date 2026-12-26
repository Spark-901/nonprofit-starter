import type { Metadata } from "next"
import { message } from "@/lib/messages"
import { createPageMetadata, toLocale } from "@/lib/seo"

export const LEGAL_ROUTES = {
  privacy: { path: "/privacy", messageKey: "privacy" },
  terms: { path: "/terms", messageKey: "terms" },
  "cookie-policy": { path: "/cookie-policy", messageKey: "cookiePolicy" },
} as const

export type LegalSlug = keyof typeof LEGAL_ROUTES

export function legalPageMetadata(localeRaw: string, slug: LegalSlug): Metadata {
  const locale = toLocale(localeRaw)
  const route = LEGAL_ROUTES[slug]
  const title = message(locale, `legal.${route.messageKey}.title`)
  const content = message(locale, `legal.${route.messageKey}.content`)
  // Strip HTML for the meta description.
  const plain = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  const description = plain.slice(0, 155) + (plain.length > 155 ? "…" : "")

  return createPageMetadata({ locale, path: route.path, title, description })
}
