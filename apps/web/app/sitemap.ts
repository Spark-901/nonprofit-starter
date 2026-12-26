import type { MetadataRoute } from "next"
import { locales } from "@/i18n/config"
import { projectSlugs } from "@/lib/projects"
import { SEO_ROUTES, absoluteLocalizedUrl } from "@/lib/seo"

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const entries: MetadataRoute.Sitemap = []

  for (const locale of locales) {
    for (const route of SEO_ROUTES) {
      entries.push({
        url: absoluteLocalizedUrl(locale, route.path || "/"),
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
      })
    }

    for (const slug of projectSlugs) {
      entries.push({
        url: absoluteLocalizedUrl(locale, `/fund/${slug}`),
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    }
  }

  return entries
}
