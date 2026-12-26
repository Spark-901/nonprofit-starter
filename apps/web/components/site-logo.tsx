import { cn } from "@/lib/utils"
import { siteConfig } from "@/site.config"

type IconTone = "auto" | "on-light" | "on-dark"

type SiteLogoProps = {
  /** `icon` = monogram tile; `wordmark` = icon + name; `lockup` = + tagline */
  variant?: "icon" | "wordmark" | "lockup"
  /**
   * Tile contrast for the icon.
   * `auto` follows light/dark theme (dark tile on light UI, light tile on dark UI).
   */
  iconTone?: IconTone
  /** Shown under the name in the `lockup` variant. Pass the localized tagline. */
  tagline?: string
  className?: string
  /** Edge length of the icon tile in pixels. */
  size?: number
}

const { monogram, imageSrc, imageSrcDark } = siteConfig.brand.logo

/**
 * The generated logo: the configured monogram on a rounded tile, in the
 * configured colors. The three `fill-brand*` utilities used here are checked
 * against the compiled CSS by `scripts/validate-brand-render.mjs` — if you add
 * another, add it to WATCHED_CLASSES there.
 */
function LogoIcon({ className, size = 32, tone = "auto" }: { className?: string; size?: number; tone?: IconTone }) {
  if (imageSrc) {
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt=""
          width={size}
          height={size}
          className={cn("shrink-0", imageSrcDark ? "dark:hidden" : "", className)}
        />
        {imageSrcDark ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrcDark}
            alt=""
            width={size}
            height={size}
            className={cn("hidden shrink-0 dark:block", className)}
          />
        ) : null}
      </>
    )
  }

  const tileClass =
    tone === "on-light"
      ? "fill-brand-tile"
      : tone === "on-dark"
        ? "fill-brand-tile-inverse"
        : "fill-brand-tile dark:fill-brand-tile-inverse"

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect x="6" y="6" width="88" height="88" rx="20" className={tileClass} />
      <text
        x="50"
        y="52"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={monogram.length > 2 ? 30 : monogram.length === 2 ? 40 : 54}
        fontWeight={700}
        className="fill-brand"
      >
        {monogram}
      </text>
    </svg>
  )
}

export function SiteLogo({ variant = "wordmark", iconTone = "auto", tagline, className, size = 32 }: SiteLogoProps) {
  if (variant === "icon") {
    return <LogoIcon className={className} size={size} tone={iconTone} />
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoIcon size={size} tone={iconTone} />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="text-xl font-bold tracking-tight text-foreground">{siteConfig.org.name}</span>
        {variant === "lockup" && tagline ? (
          <span className="mt-1 text-[11px] font-medium tracking-wide text-muted-foreground">{tagline}</span>
        ) : null}
      </span>
    </span>
  )
}
