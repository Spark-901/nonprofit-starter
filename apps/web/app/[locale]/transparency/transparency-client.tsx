"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle, ArrowRight, ExternalLink, Shield } from "lucide-react"
import { Github } from "@/components/ui/brand-icons"
import { TaxNotice } from "@/components/tax-notice"
import { localize } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

const BAR_COLORS = ["bg-primary", "bg-accent", "bg-chart-3", "bg-chart-4", "bg-chart-5"]

export function TransparencyClient() {
  const t = useTranslations("transparency")
  const locale = useLocale()
  const { fundAllocation, updates, social, org } = siteConfig

  const dateFormat = new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  const sortedUpdates = [...updates].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="flex flex-col">
      <section className="bg-gradient-to-b from-primary/5 to-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <Shield className="h-4 w-4" aria-hidden="true" />
            {t("badge")}
          </div>
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>
      </section>

      {/* How funds are used — published figures from site.config.ts only. */}
      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="allocation-title">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <h2 id="allocation-title" className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t("howFundsUsed")}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              {fundAllocation.length > 0 ? t("fundsDescription") : t("allocationPending")}
            </p>
          </div>

          {fundAllocation.length > 0 && (
            <Card className="mt-12 border-none bg-card shadow-sm">
              <CardContent className="space-y-6 p-6">
                {fundAllocation.map((item, index) => (
                  <div key={localize(item.label, locale)}>
                    <div className="mb-2 flex items-center justify-between gap-4">
                      <span className="font-medium text-foreground">{localize(item.label, locale)}</span>
                      <span className="text-sm font-semibold text-foreground">{item.percent}%</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${BAR_COLORS[index % BAR_COLORS.length]}`}
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{localize(item.description, locale)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {social.github && (
        <section className="bg-muted/30 px-4 py-16 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="opensource-title">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="opensource-title" className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t("openSourceTitle")}
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">{t("openSourceNote")}</p>
            <Button asChild className="mt-8 gap-2 bg-transparent" variant="outline">
              <a href={social.github} target="_blank" rel="noopener noreferrer">
                <Github className="h-4 w-4" aria-hidden="true" />
                {t("viewGithub")}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>
      )}

      {sortedUpdates.length > 0 && (
        <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="updates-title">
          <div className="mx-auto max-w-4xl">
            <div className="text-center">
              <h2 id="updates-title" className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {t("updatesTitle")}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">{t("updatesSubtitle")}</p>
            </div>
            <div className="mt-12 space-y-4">
              {sortedUpdates.map((update) => (
                <Card key={update.date + localize(update.title, locale)} className="border-none bg-card shadow-sm">
                  <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                    <div className="shrink-0 rounded-lg bg-primary/10 px-4 py-2 text-center sm:w-44">
                      <p className="text-sm font-medium text-primary">
                        {dateFormat.format(new Date(`${update.date}T00:00:00Z`))}
                      </p>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{localize(update.title, locale)}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{localize(update.description, locale)}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Legal status — wording comes from `tax` in site.config.ts. */}
      <section className="bg-muted/30 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="flex gap-4 p-6">
              <AlertCircle className="h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <div>
                <h3 className="font-semibold text-foreground">{t("legalTitle")}</h3>
                <TaxNotice length="full" className="mt-1 text-sm text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="contact-cta">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="contact-cta" className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("questionsTitle")}
          </h2>
          <p className="mt-4 text-muted-foreground">{t("questionsBody")}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/fund">
                {t("give")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={`mailto:${org.email}`}>{t("contact")}</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
