import { getRequestConfig } from "next-intl/server"
import { cookies, headers } from "next/headers"
import { loadMessages } from "@/lib/messages"
import { defaultLocale, locales, type Locale } from "./config"

function asLocale(value: string | undefined): Locale | undefined {
  return locales.find((candidate) => candidate === value)
}

export default getRequestConfig(async ({ requestLocale }) => {
  // Prefer the `[locale]` segment from the URL (critical for localized SEO + messages).
  let locale = asLocale(await requestLocale)

  if (!locale) {
    const cookieStore = await cookies()
    locale = asLocale(cookieStore.get("NEXT_LOCALE")?.value)
  }
  if (!locale) {
    const headersList = await headers()
    locale = asLocale(headersList.get("accept-language")?.split(",")[0]?.split("-")[0])
  }

  const resolved = locale ?? defaultLocale
  return { locale: resolved, messages: loadMessages(resolved) }
})
