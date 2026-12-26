import { readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"
import { assertConfigReady } from "./lib/site-config"
import { siteConfig } from "./site.config"

// Structural mistakes in site.config.ts stop every build. Leftover starter
// placeholders (including an undecided tax status) stop production builds:
// Vercel sets VERCEL_ENV=production there; on any other host set
// SITE_CONFIG_STRICT=1 in the production build environment.
const strict = process.env.VERCEL_ENV === "production" || process.env.SITE_CONFIG_STRICT === "1"
const placeholders = assertConfigReady(siteConfig, { strict })

// The legal pages ship as marked placeholders; production must replace them.
const LEGAL_PLACEHOLDER = "data-starter-placeholder"
if (readFileSync(join(process.cwd(), "messages", "en.json"), "utf8").includes(LEGAL_PLACEHOLDER)) {
  const issue = "messages/*.json: the privacy, terms and cookie pages are still starter placeholders."
  if (strict) throw new Error(`This production build was stopped:\n- ${issue}`)
  placeholders.push(issue)
}
if (placeholders.length > 0 && process.env.NODE_ENV === "production") {
  console.warn(
    `\nsite.config.ts still has starter placeholders (allowed outside production):\n- ${placeholders.join("\n- ")}\n`,
  )
}

const withNextIntl = createNextIntlPlugin("./i18n/request.ts")

// The repository root (two levels up): npm workspaces hoist node_modules there.
const repoRoot = resolve(process.cwd(), "..", "..")

const nextConfig: NextConfig = {
  outputFileTracingRoot: repoRoot,
  turbopack: {
    root: repoRoot,
  },
}

export default withNextIntl(nextConfig)
