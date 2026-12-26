"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, Eye, HandHeart, MapPin, Users } from "lucide-react"
import { SiteLogo } from "@/components/site-logo"
import { localize } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

export function AboutClient() {
  const t = useTranslations("about")
  const locale = useLocale()
  const { org } = siteConfig

  const values = [
    { title: t("values.community"), description: t("values.communityDesc"), Icon: Users },
    { title: t("values.transparency"), description: t("values.transparencyDesc"), Icon: Eye },
    { title: t("values.stewardship"), description: t("values.stewardshipDesc"), Icon: HandHeart },
  ]

  return (
    <div className="flex flex-col">
      <section className="bg-gradient-to-b from-primary/5 to-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {org.location.display}
          </div>
          <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            {localize(org.mission, locale)}
          </p>
        </div>
      </section>

      <section className="bg-muted/30 px-4 py-16 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="values-title">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 id="values-title" className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t("values.title")}
            </h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {values.map(({ title, description, Icon }) => (
              <Card key={title} className="border-none bg-card shadow-sm">
                <CardContent className="p-6 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                    <Icon className="h-7 w-7 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-foreground">{title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="join-cta">
        <div className="mx-auto max-w-3xl text-center">
          <SiteLogo variant="icon" size={48} className="mx-auto" />
          <h2 id="join-cta" className="mt-4 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("cta.title")}
          </h2>
          <p className="mt-4 text-muted-foreground">{t("cta.body")}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/fund">
                {t("cta.give")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent">
              <Link href="/volunteer">{t("cta.volunteer")}</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
