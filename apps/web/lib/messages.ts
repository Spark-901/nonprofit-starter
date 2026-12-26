import { catalogs, type MessageTree } from "@/i18n/catalogs"
import { defaultLocale, type Locale } from "@/i18n/config"
import { localize, type SiteConfig } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

/**
 * Translation files never name the organization. They use `%TOKEN%`
 * placeholders that are filled from `site.config.ts` when a catalog is loaded,
 * so the same four files work for any organization.
 */
function tokensFor(config: SiteConfig, locale: Locale): Readonly<Record<string, string>> {
  const { tax } = config
  return {
    "%ORG_NAME%": config.org.name,
    "%ORG_LEGAL_NAME%": config.org.legalName,
    "%ORG_TAGLINE%": localize(config.org.tagline, locale),
    "%ORG_EMAIL%": config.org.email,
    "%ORG_LOCATION%": config.org.location.display,
    "%TAX_BASIS%": tax.kind === "deductible" || tax.kind === "not-deductible" ? localize(tax.basis, locale) : "",
    "%TAX_ID%": tax.kind === "deductible" ? tax.taxId : "",
    "%TAX_SPONSOR%": tax.kind === "fiscally-sponsored" ? tax.sponsorName : "",
    "%TAX_SPONSOR_ID%": tax.kind === "fiscally-sponsored" ? tax.sponsorTaxId : "",
  }
}

function fill(text: string, tokens: Readonly<Record<string, string>>): string {
  return text.replace(/%[A-Z_]+%/g, (token) => tokens[token] ?? token)
}

function fillTree(tree: MessageTree, tokens: Readonly<Record<string, string>>): MessageTree {
  const out: Record<string, MessageTree | string> = {}
  for (const [key, value] of Object.entries(tree)) {
    out[key] = typeof value === "string" ? fill(value, tokens) : fillTree(value, tokens)
  }
  return out
}

const cache = new Map<Locale, MessageTree>()

/** The catalog for `locale` with organization tokens filled in. */
export function loadMessages(locale: Locale): MessageTree {
  const cached = cache.get(locale)
  if (cached) return cached
  const filled = fillTree(catalogs[locale], tokensFor(siteConfig, locale))
  cache.set(locale, filled)
  return filled
}

/** Read one string by dotted path, e.g. `message("en", "metadata.title")`. */
export function message(locale: Locale, path: string): string {
  let node: MessageTree | string = loadMessages(locale)
  for (const segment of path.split(".")) {
    if (typeof node === "string") break
    const next: MessageTree | string | undefined = node[segment]
    if (next === undefined) {
      if (locale !== defaultLocale) return message(defaultLocale, path)
      throw new Error(`Missing translation: ${path}`)
    }
    node = next
  }
  if (typeof node !== "string") throw new Error(`Translation ${path} is not a string`)
  return node
}
