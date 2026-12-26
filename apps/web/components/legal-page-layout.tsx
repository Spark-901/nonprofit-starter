"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

interface LegalPageLayoutProps {
  title: string
  lastUpdated?: string
  children: ReactNode
}

export function LegalPageLayout({ title, lastUpdated, children }: LegalPageLayoutProps) {
  const t = useTranslations("legal")

  return (
    <div className="min-h-screen bg-background px-4 py-16 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-12 border-b border-border pb-8">
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          {lastUpdated && (
            <p className="text-sm text-muted-foreground">{t("lastUpdatedLabel", { date: lastUpdated })}</p>
          )}
        </header>

        <article className="max-w-none space-y-4 leading-relaxed [&_h2]:mb-4 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_li]:mb-2 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </article>
      </div>
    </div>
  )
}
