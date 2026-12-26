import type { MetadataRoute } from "next"
import { defaultLocale } from "@/i18n/config"
import { localize } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.org.name,
    short_name: siteConfig.org.name,
    description: localize(siteConfig.org.description, defaultLocale),
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: siteConfig.brand.colors.tile,
    icons: [
      { src: "/icon", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  }
}
