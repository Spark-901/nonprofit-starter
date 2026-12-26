import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { JsonLd } from "@/components/json-ld"
import { locales } from "@/i18n/config"
import { message } from "@/lib/messages"
import { SITE_URL, createPageMetadata, organizationJsonLd, toLocale, websiteJsonLd } from "@/lib/seo"
import { brandCssVariables } from "@/lib/site-config"
import { siteConfig } from "@/site.config"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const title = message(locale, "metadata.title")
  const base = createPageMetadata({
    locale,
    path: "/",
    title,
    description: message(locale, "metadata.description"),
    absoluteTitle: true,
  })

  return {
    ...base,
    metadataBase: new URL(SITE_URL),
    applicationName: siteConfig.org.name,
    authors: [{ name: siteConfig.org.name, url: SITE_URL }],
    creator: siteConfig.org.name,
    publisher: siteConfig.org.name,
    formatDetection: { email: false, address: false, telephone: false },
    keywords: [...siteConfig.site.keywords],
    // Icons, the share image and the web manifest are generated from
    // site.config.ts by app/icon.tsx, app/apple-icon.tsx,
    // app/opengraph-image.tsx and app/manifest.ts.
    title: {
      default: title,
      template: `%s | ${siteConfig.org.name}`,
    },
  }
}

// Applies the saved or system color scheme before first paint.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const locale = toLocale((await params).locale)
  setRequestLocale(locale)
  const messages = await getMessages()
  const t = await getTranslations("common")

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* Brand colors from site.config.ts. Values are validated as plain CSS colors at build time. */}
        <style dangerouslySetInnerHTML={{ __html: brandCssVariables(siteConfig) }} />
        <JsonLd data={organizationJsonLd(locale)} />
        <JsonLd data={websiteJsonLd(locale)} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <NextIntlClientProvider messages={messages}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            {t("skipToContent")}
          </a>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  )
}
