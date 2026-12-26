import { ImageResponse } from "next/og"
import { defaultLocale } from "@/i18n/config"
import { localize } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const alt = siteConfig.org.name

/** Link-preview image, drawn from site.config.ts. Replace with opengraph-image.png to use artwork. */
export default function OpenGraphImage() {
  const { brand, tile } = siteConfig.brand.colors
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: tile,
          color: brand,
        }}
      >
        <div style={{ display: "flex", fontSize: 84, fontWeight: 700, letterSpacing: "-0.03em" }}>
          {siteConfig.org.name}
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 38, opacity: 0.85 }}>
          {localize(siteConfig.org.tagline, defaultLocale)}
        </div>
      </div>
    ),
    size,
  )
}
