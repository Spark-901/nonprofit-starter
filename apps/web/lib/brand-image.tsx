import type { ReactElement } from "react"
import { siteConfig } from "@/site.config"

/**
 * The generated logo tile (monogram on the brand tile color), shared by the
 * favicon, the Apple touch icon and the web manifest icons. Organizations
 * with a real logo can replace app/icon.tsx and app/apple-icon.tsx with image
 * files of the same name (icon.png, apple-icon.png) — Next.js picks them up.
 */
export function monogramTile(size: number): ReactElement {
  const { monogram } = siteConfig.brand.logo
  const { brand, tile } = siteConfig.brand.colors
  const scale = monogram.length >= 3 ? 0.34 : monogram.length === 2 ? 0.44 : 0.58
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: tile,
        color: brand,
        fontSize: Math.round(size * scale),
        fontWeight: 700,
        letterSpacing: "-0.02em",
        borderRadius: Math.round(size * 0.2),
      }}
    >
      {monogram}
    </div>
  )
}
