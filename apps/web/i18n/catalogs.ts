import en from "../messages/en.json"
import es from "../messages/es.json"
import ja from "../messages/ja.json"
import zh from "../messages/zh.json"
import type { Locale } from "./config"

/** A translation catalog: nested objects whose leaves are all strings. */
export type MessageTree = { readonly [key: string]: MessageTree | string }

/**
 * Every locale declared in `i18n/config.ts` must appear here — the compiler
 * enforces it, and `scripts/validate-i18n-parity.mjs` checks the files match.
 */
export const catalogs: Readonly<Record<Locale, MessageTree>> = { en, es, ja, zh }
