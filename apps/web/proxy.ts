import createMiddleware from "next-intl/middleware"
import { locales, defaultLocale } from "./i18n/config"

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
})

export const config = {
  matcher: [
    // Every path except API routes, Next.js internals, the generated
    // icon / share-image routes, and anything with a file extension
    // (public files, robots.txt, sitemap.xml, manifest.webmanifest).
    "/((?!api|_next|_vercel|icon|apple-icon|opengraph-image|.*\\..*).*)",
  ],
}
