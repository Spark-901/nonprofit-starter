#!/usr/bin/env node
// Guards against a silent Tailwind v4 failure: the logo's fill-brand* classes
// depend on CSS custom properties declared in BOTH :root/.dark AND the
// @theme block of the stylesheet the app actually imports. If a token is
// missing (or lives in a stylesheet nothing imports), Tailwind generates no
// utility and the logo renders unfilled/black everywhere, with no error.
//
// This script checks the ACTUAL BUILD OUTPUT, not just source — it verifies the
// exact failure mode is impossible, regardless of how the theme wiring changes
// in the future. Run AFTER `next build` (needs .next/ to exist).
//
// Suppress a specific class if it's genuinely no longer used:
//   remove it from WATCHED_CLASSES below with a comment saying why.

import { readdirSync, readFileSync, existsSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const WEB_ROOT = fileURLToPath(new URL("..", import.meta.url))

// Every fill-* class components/site-logo.tsx can emit for a brand token.
// checkLogoUsesWatchedClasses() below fails if the two drift apart.
const LOGO_COMPONENT = join(WEB_ROOT, "components", "site-logo.tsx")
const WATCHED_CLASSES = ["fill-brand", "fill-brand-tile", "fill-brand-tile-inverse"]

function checkLogoUsesWatchedClasses() {
  const source = readFileSync(LOGO_COMPONENT, "utf8")
  const used = new Set(source.match(/\bfill-brand[a-z-]*/g) ?? [])
  const watched = new Set(WATCHED_CLASSES)
  const unwatched = [...used].filter((cls) => !watched.has(cls))
  const unused = WATCHED_CLASSES.filter((cls) => !used.has(cls))
  if (unwatched.length > 0 || unused.length > 0) {
    console.error("[validate-brand-render] WATCHED_CLASSES is out of step with components/site-logo.tsx:")
    for (const cls of unwatched) console.error(`  used but not watched: ${cls}`)
    for (const cls of unused) console.error(`  watched but not used: ${cls}`)
    return false
  }
  return true
}

function findCssFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) findCssFiles(full, out)
    else if (entry.name.endsWith(".css")) out.push(full)
  }
  return out
}

function checkOrphanedGlobalsCss() {
  // A second globals.css that nothing imports is how brand tokens go missing.
  // Fail loudly on that shape before it even reaches the render check.
  const appDir = join(WEB_ROOT, "app")
  const allGlobals = findCssFiles(WEB_ROOT).filter((f) => f.endsWith("globals.css"))
  const tsxFiles = []
  ;(function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".next") continue
      const full = join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(tsx?|jsx?)$/.test(entry.name)) tsxFiles.push(full)
    }
  })(appDir)

  const imported = new Set()
  for (const f of tsxFiles) {
    const content = readFileSync(f, "utf8")
    const m = content.match(/import\s+["']([^"']*globals\.css)["']/)
    if (m) imported.add(fileURLToPath(new URL(m[1], pathToFileURL(f))))
  }

  const orphans = allGlobals.filter((f) => !imported.has(f))
  if (orphans.length > 0) {
    console.error("[validate-brand-render] Orphaned globals.css file(s) found — nothing imports them:")
    for (const o of orphans) console.error(`  ${o}`)
    console.error(
      "A stylesheet that exists but is never imported hides brand tokens from Tailwind. Delete it or import it."
    )
    return false
  }
  return true
}

function checkCompiledCssHasBrandFills() {
  const nextDir = join(WEB_ROOT, ".next")
  if (!existsSync(nextDir)) {
    console.error("[validate-brand-render] .next/ not found — run `next build` before this script.")
    return false
  }
  const cssFiles = findCssFiles(nextDir)
  if (cssFiles.length === 0) {
    console.error("[validate-brand-render] No compiled CSS found under .next/ — build may have failed.")
    return false
  }
  const compiled = cssFiles.map((f) => readFileSync(f, "utf8")).join("\n")

  const missing = []
  for (const cls of WATCHED_CLASSES) {
    // Tailwind emits e.g. `.fill-brand-tile{fill:var(--brand-tile)}` — accept minified
    // or spaced variants, but require an actual `fill:` declaration, not just the
    // selector existing with no body (which shouldn't happen, but be strict anyway).
    const escaped = cls.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const re = new RegExp(`\\.${escaped}\\s*\\{[^}]*fill\\s*:\\s*[^;}]+`)
    if (!re.test(compiled)) missing.push(cls)
  }

  if (missing.length > 0) {
    console.error("[validate-brand-render] These brand utility classes did not generate a real CSS rule:")
    for (const cls of missing) console.error(`  ${cls}`)
    console.error(
      "A class used in components/site-logo.tsx has no matching " +
        "--color-* token in the @theme block of the stylesheet actually imported by app/[locale]/layout.tsx. " +
        "The logo will render unfilled/black. Check that the token is defined in BOTH :root/.dark AND @theme inline."
    )
    return false
  }
  return true
}

const okLogo = checkLogoUsesWatchedClasses()
const okOrphan = checkOrphanedGlobalsCss()
const okRender = checkCompiledCssHasBrandFills()

if (!okLogo || !okOrphan || !okRender) {
  process.exit(1)
}
console.log(`[validate-brand-render] OK — no orphaned globals.css, all ${WATCHED_CLASSES.length} brand classes render.`)
