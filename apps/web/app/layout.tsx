import type React from "react"
import type { Metadata } from "next"
import { SITE_URL } from "@/lib/seo"

// Base for absolute URLs in metadata of routes outside app/[locale]
// (generated icons and the share image).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
}

// The <html> and <body> elements live in app/[locale]/layout.tsx so that the
// `lang` attribute can follow the active locale.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children
}
