"use client"

import { useTranslations } from "next-intl"
import { taxMessageKey, type TaxNoticeLength } from "@/lib/tax"

/**
 * The statement of whether gifts reduce a donor's taxes. Its wording is chosen by `tax` in
 * `site.config.ts` — never hand-write tax wording next to a donate button,
 * render this instead.
 */
export function TaxNotice({ length = "short", className }: { length?: TaxNoticeLength; className?: string }) {
  const t = useTranslations("tax")
  return <p className={className}>{t(taxMessageKey(length))}</p>
}
