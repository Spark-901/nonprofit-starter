#!/usr/bin/env node
// Guards the rules that keep this starter safe to hand to any organization:
//
//   1. Tax-deductibility wording exists ONLY in the `tax` namespace of
//      messages/*.json, where lib/tax.ts picks the variant that matches `tax`
//      in site.config.ts. Tax wording anywhere else (another translation key,
//      or typed straight into a page or component) could contradict the
//      configured status, so it fails here.
//   2. Every tax status has both a `short` and a `full` wording in every locale.
//   3. site.config.ts states `tax` explicitly, and translations never hard-code
//      an organization: every %TOKEN% used is one lib/messages.ts fills in.
//   4. With SITE_CONFIG_STRICT=1 (production), the placeholder legal pages
//      must have been replaced.
//
// Structural validation of site.config.ts itself (colors, slugs, totals,
// required tax fields) runs inside `next build` via next.config.ts.
//
// Suppress a line in app/ or components/ that mentions tax wording for a
// legitimate reason with `// validate-config-allow: <reason>` on the line above.

import { readdirSync, readFileSync } from "node:fs"
import { extname, join } from "node:path"
import { fileURLToPath } from "node:url"

const WEB_ROOT = fileURLToPath(new URL("..", import.meta.url))
const MESSAGES_DIR = join(WEB_ROOT, "messages")

const TAX_WORDING = /deductib|deducib|tax[- ]exempt|exent[oa]s? de impuestos|501\s*\(c\)|控除|免税|抵税|抵扣/i
const TAX_KINDS = ["deductible", "fiscallySponsored", "notDeductible", "unset"]
const KNOWN_TOKENS = new Set([
  "%ORG_NAME%",
  "%ORG_LEGAL_NAME%",
  "%ORG_TAGLINE%",
  "%ORG_EMAIL%",
  "%ORG_LOCATION%",
  "%TAX_BASIS%",
  "%TAX_ID%",
  "%TAX_SPONSOR%",
  "%TAX_SPONSOR_ID%",
])
const LEGAL_PLACEHOLDER = "data-starter-placeholder"
const strict = process.env.SITE_CONFIG_STRICT === "1" || process.env.VERCEL_ENV === "production"

let failed = false
function fail(message) {
  console.error(`[validate-config] ${message}`)
  failed = true
}

function flatten(node, prefix, out) {
  for (const [key, value] of Object.entries(node)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === "string") out.push([path, value])
    else if (value !== null && typeof value === "object") flatten(value, path, out)
  }
  return out
}

for (const file of readdirSync(MESSAGES_DIR).filter((name) => name.endsWith(".json"))) {
  const tree = JSON.parse(readFileSync(join(MESSAGES_DIR, file), "utf8"))

  for (const kind of TAX_KINDS) {
    for (const length of ["short", "full"]) {
      const text = tree.tax?.[kind]?.[length]
      if (typeof text !== "string" || text.trim().length === 0) {
        fail(`${file}: tax.${kind}.${length} is missing.`)
      }
    }
  }

  for (const [path, text] of flatten(tree, "", [])) {
    if (!path.startsWith("tax.") && TAX_WORDING.test(text)) {
      fail(`${file}: "${path}" contains tax-deductibility wording. Keep it in the "tax" namespace only.`)
    }
    for (const token of text.match(/%[A-Z_]+%/g) ?? []) {
      if (!KNOWN_TOKENS.has(token)) fail(`${file}: "${path}" uses unknown token ${token}.`)
    }
    if (strict && text.includes(LEGAL_PLACEHOLDER)) {
      fail(`${file}: "${path}" is still the starter placeholder. Publish your real policy text before going live.`)
    }
  }
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", "ui"].includes(entry.name)) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if ([".ts", ".tsx"].includes(extname(entry.name))) out.push(full)
  }
  return out
}

for (const dir of ["app", "components"]) {
  for (const file of walk(join(WEB_ROOT, dir))) {
    const lines = readFileSync(file, "utf8").split("\n")
    lines.forEach((line, index) => {
      if (!TAX_WORDING.test(line)) return
      if (/validate-config-allow:/.test(lines[index - 1] ?? "")) return
      fail(`${file}:${index + 1} — tax wording typed into a page/component. Render <TaxNotice /> instead.`)
    })
  }
}

const configSource = readFileSync(join(WEB_ROOT, "site.config.ts"), "utf8")
if (!/^\s*tax:\s*\{\s*kind:\s*"(deductible|fiscally-sponsored|not-deductible|unset)"/m.test(configSource)) {
  fail('site.config.ts must state `tax: { kind: "…" }` explicitly.')
}

if (failed) process.exit(1)
console.log(
  `[validate-config] OK — tax wording is confined to the "tax" namespace, all tokens are known${strict ? ", legal pages are published" : ""}.`,
)
