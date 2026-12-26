"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, Eye, Repeat, Target } from "lucide-react"
import { TaxNotice } from "@/components/tax-notice"

export function WhyFundClient() {
  const t = useTranslations("whyGive")

  const reasons = [
    { title: t("reasons.designated.title"), description: t("reasons.designated.description"), Icon: Target },
    { title: t("reasons.visible.title"), description: t("reasons.visible.description"), Icon: Eye },
    { title: t("reasons.monthly.title"), description: t("reasons.monthly.description"), Icon: Repeat },
  ]

  return (
    <div className="flex flex-col">
      <section className="bg-gradient-to-b from-primary/5 to-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="reasons-title">
        <div className="mx-auto max-w-7xl">
          <h2 id="reasons-title" className="text-center text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("reasons.title")}
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {reasons.map(({ title, description, Icon }) => (
              <Card key={title} className="border-none bg-card shadow-sm">
                <CardContent className="p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-foreground">{title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/30 px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="tax-title">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="tax-title" className="text-xl font-semibold text-foreground">
            {t("taxTitle")}
          </h2>
          <TaxNotice length="full" className="mt-3 leading-relaxed text-muted-foreground" />
        </div>
      </section>

      <section className="bg-primary px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-balance text-2xl font-bold tracking-tight text-primary-foreground sm:text-3xl">
            {t("cta.title")}
          </h2>
          <p className="mt-4 text-primary-foreground/80">{t("cta.body")}</p>
          <Button asChild size="lg" className="mt-8 gap-2 bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/fund">
              {t("cta.button")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
