"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, CheckCircle2, Heart, HandCoins, LineChart, MessageSquareHeart, Shield, Target } from "lucide-react"
import { SiteLogo } from "@/components/site-logo"
import { localize } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

export default function HomePage() {
  const t = useTranslations("home")
  const locale = useLocale()
  const { org, stats } = siteConfig

  const steps = [
    { title: t("howItWorks.step1.title"), description: t("howItWorks.step1.description"), Icon: Target },
    { title: t("howItWorks.step2.title"), description: t("howItWorks.step2.description"), Icon: HandCoins },
    { title: t("howItWorks.step3.title"), description: t("howItWorks.step3.description"), Icon: LineChart },
  ]

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background px-4 py-20 sm:px-6 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <Badge variant="secondary" className="mb-4 gap-2 bg-primary/10 text-primary hover:bg-primary/10">
            <SiteLogo variant="icon" size={14} className="rounded-sm" />
            {localize(org.tagline, locale)}
          </Badge>
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {t("hero.headline")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
            {t("hero.description")}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" className="gap-2 bg-accent text-accent-foreground shadow-lg hover:bg-accent/90">
              <Link href="/fund">
                {t("hero.cta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent">
              <Link href="/why-fund">{t("hero.secondaryCta")}</Link>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Shield className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {t("hero.trustTransparent")}
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {t("hero.trustSecure")}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {t("hero.trustCancel")}
            </span>
          </div>
        </div>
      </section>

      {/* Stats — only real figures from site.config.ts; hidden when there are none. */}
      {stats.length > 0 && (
        <section className="border-y border-border bg-card px-4 py-12 sm:px-6 lg:px-8" aria-label={t("statsAria")}>
          <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-16 gap-y-8">
            {stats.map((stat) => (
              <div key={stat.value + localize(stat.label, locale)} className="text-center">
                <p className="text-4xl font-bold text-primary">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{localize(stat.label, locale)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Impact */}
      <section className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8" aria-labelledby="impact-title">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="impact-title" className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("impact.title")}
          </h2>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">{t("impact.description")}</p>
          <Button asChild className="mt-8 gap-2">
            <Link href="/fund">
              {t("impact.cta")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted/30 px-4 py-20 sm:px-6 sm:py-24 lg:px-8" aria-labelledby="how-it-works-title">
        <div className="mx-auto max-w-7xl">
          <h2
            id="how-it-works-title"
            className="text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            {t("howItWorks.title")}
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map(({ title, description, Icon }, index) => (
              <Card key={title} className="relative border-none bg-card shadow-sm">
                <CardContent className="p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-xl font-bold text-accent-foreground">
                    {index + 1}
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-foreground">{title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{description}</p>
                  <Icon className="absolute bottom-6 right-6 h-8 w-8 text-muted-foreground/20" aria-hidden="true" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stories — an invitation, never invented testimonials. */}
      <section className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8" aria-labelledby="stories-title">
        <div className="mx-auto max-w-3xl text-center">
          <MessageSquareHeart className="mx-auto h-10 w-10 text-accent" aria-hidden="true" />
          <h2
            id="stories-title"
            className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            {t("stories.title")}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {t("stories.subtitle")}
          </p>
          <Button asChild size="lg" className="mt-8 gap-2 bg-accent text-accent-foreground shadow-lg hover:bg-accent/90">
            <a href={`mailto:${org.email}?subject=${encodeURIComponent(t("stories.emailSubject"))}`}>
              {t("stories.cta")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary px-4 py-20 sm:px-6 sm:py-24 lg:px-8" aria-labelledby="cta-title">
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="cta-title"
            className="text-balance text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl"
          >
            {t("cta.title")}
          </h2>
          <p className="mt-4 text-primary-foreground/80">{t("cta.subtitle")}</p>
          <Button asChild size="lg" className="mt-8 gap-2 bg-accent text-accent-foreground shadow-lg hover:bg-accent/90">
            <Link href="/fund">
              {t("cta.button")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <p className="mt-4 text-sm text-primary-foreground/70">{t("cta.note")}</p>
        </div>
      </section>
    </div>
  )
}
