import Link from "next/link"
import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { getProjectBySlug, projectSlugs } from "@/lib/projects"
import { ProjectFundingPanel } from "@/components/project-funding-panel"
import { OrganizationDirectory } from "@/components/organization-directory"
import { DevelopmentMilestones } from "@/components/development-milestones"
import { GitHubActivity } from "@/components/github-activity"
import { ProjectCover } from "@/components/project-cover"
import { JsonLd } from "@/components/json-ld"
import { TaxNotice } from "@/components/tax-notice"
import { locales } from "@/i18n/config"
import { isFeatureEnabled } from "@/lib/features"
import { message } from "@/lib/messages"
import { getProjectFundingStats } from "@/lib/stripe-stats"
import { breadcrumbJsonLd, campaignJsonLd, createPageMetadata, toLocale } from "@/lib/seo"
import { ArrowLeft, Flame, Info, Shield, Target, Users } from "lucide-react"
import { Github } from "@/components/ui/brand-icons"

export function generateStaticParams() {
  return locales.flatMap((locale) => projectSlugs.map((slug) => ({ locale, slug })))
}

interface ProjectPageProps {
  params: Promise<{ slug: string; locale: string }>
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug, locale: raw } = await params
  const locale = toLocale(raw)
  const project = getProjectBySlug(slug, locale)

  if (!project) {
    return { title: message(locale, "projectDetail.notFound") }
  }

  return createPageMetadata({
    locale,
    path: `/fund/${project.slug}`,
    title: project.name,
    description: project.description,
    ogDescription: project.tagline,
    type: "article",
    imageAlt: `${project.name} — ${project.tagline}`,
  })
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug, locale: raw } = await params
  const locale = toLocale(raw)
  setRequestLocale(locale)
  const baseProject = getProjectBySlug(slug, locale)
  const t = await getTranslations("projectDetail")

  if (!baseProject) {
    notFound()
  }

  const stripeStats = await getProjectFundingStats(baseProject.slug)
  const project = {
    ...baseProject,
    fundingRaised: stripeStats.fundingRaised,
    backers: stripeStats.backers,
    monthlyBackers: stripeStats.monthlyBackers,
  }

  const isAdoptionTrackerEnabled = isFeatureEnabled("ADOPTION_TRACKER")
  const isAlivenessSignalsEnabled = isFeatureEnabled("ALIVENESS_SIGNALS")
  const progressPercentage = Math.min((project.fundingRaised / project.fundingGoal) * 100, 100)
  const isFunded = project.status === "funded"
  const remaining = Math.max(project.fundingGoal - project.fundingRaised, 0)
  const isAlmostFunded = progressPercentage >= 75 && !isFunded

  return (
    <>
      <JsonLd data={campaignJsonLd(project, locale)} />
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: t("breadcrumbHome"), path: "/" },
            { name: t("breadcrumbCampaigns"), path: "/fund" },
            { name: project.name, path: `/fund/${project.slug}` },
          ],
          locale,
        )}
      />
      <div className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/fund"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t("backToAll")}
          </Link>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="relative overflow-hidden rounded-xl bg-muted">
                <ProjectCover
                  name={project.name}
                  category={project.category}
                  label={t("coverLabel", { name: project.name, tagline: project.tagline })}
                />
                <Badge
                  className={`absolute right-4 top-4 ${
                    isFunded ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"
                  }`}
                >
                  {isFunded ? t("fullyFundedBadge") : project.category}
                </Badge>
                {isAlmostFunded && (
                  <Badge className="absolute left-4 top-4 gap-1 bg-accent text-accent-foreground">
                    <Flame className="h-3 w-3" aria-hidden="true" />
                    {t("toGo", { amount: remaining.toLocaleString() })}
                  </Badge>
                )}
              </div>

              <div className="mt-6">
                <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{project.name}</h1>
                <p className="mt-2 text-lg font-medium text-primary">{project.tagline}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  <Users className="mr-1 inline h-4 w-4" aria-hidden="true" />
                  {t("backers", { count: project.backers })}
                </p>
              </div>

              {isAdoptionTrackerEnabled && project.adoptingOrganizations && (
                <OrganizationDirectory
                  organizations={project.adoptingOrganizations}
                  title={t("adoptingOrganizationsTitle")}
                />
              )}

              <section className="mt-8" aria-labelledby="what-it-does">
                <h2 id="what-it-does" className="flex items-center gap-2 text-xl font-semibold text-foreground">
                  <Info className="h-5 w-5 text-primary" aria-hidden="true" />
                  {t("whatItDoes")}
                </h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">{project.description}</p>
              </section>

              <section className="mt-8" aria-labelledby="who-it-helps">
                <h2 id="who-it-helps" className="flex items-center gap-2 text-xl font-semibold text-foreground">
                  <Users className="h-5 w-5 text-primary" aria-hidden="true" />
                  {t("whoItHelps")}
                </h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">{project.whoItHelps}</p>
              </section>

              {isAlivenessSignalsEnabled && project.milestones && (
                <DevelopmentMilestones milestones={project.milestones} fundingRaised={project.fundingRaised} />
              )}

              {project.impactMetrics.length > 0 && (
                <section className="mt-8" aria-labelledby="impact-metrics">
                  <h2 id="impact-metrics" className="flex items-center gap-2 text-xl font-semibold text-foreground">
                    <Target className="h-5 w-5 text-primary" aria-hidden="true" />
                    {t("impactMetrics")}
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    {project.impactMetrics.map((metric) => (
                      <Card key={metric.label} className="border-primary/20 bg-primary/5">
                        <CardContent className="p-4 text-center">
                          <p className="text-2xl font-bold text-primary">{metric.value}</p>
                          <p className="mt-1 text-sm text-muted-foreground">{metric.label}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {!isFunded && (
                <ProjectFundingPanel project={project} fundingTiersLabel={t("fundingTiers")} variant="tiers" />
              )}

              {isAlivenessSignalsEnabled && project.githubUrl && <GitHubActivity githubUrl={project.githubUrl} />}
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Funding progress — read live from Stripe, never hand-entered. */}
                <Card className={isAlmostFunded ? "border-accent" : ""}>
                  <CardContent className="p-6">
                    <div className="text-center">
                      <p className="text-4xl font-bold text-foreground">${project.fundingRaised.toLocaleString()}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {t("raisedOf", { goal: project.fundingGoal.toLocaleString() })}
                      </p>
                    </div>
                    <div className="mt-4">
                      <Progress
                        value={progressPercentage}
                        className={`h-3 ${isAlmostFunded ? "[&>div]:bg-accent" : ""}`}
                      />
                    </div>
                    <p
                      className={`mt-2 text-center text-sm font-medium ${isAlmostFunded ? "text-accent" : "text-primary"}`}
                    >
                      {t("percentFunded", { percent: progressPercentage.toFixed(0) })}
                    </p>
                    <p className="mt-1 text-center text-xs text-muted-foreground">
                      {t("backersLine", { backers: project.backers, monthly: project.monthlyBackers })}
                    </p>
                    <p className="mt-2 text-center text-[11px] text-muted-foreground">{t("totalsNote")}</p>
                  </CardContent>
                </Card>

                {!isFunded ? (
                  <ProjectFundingPanel project={project} fundingTiersLabel={t("fundingTiers")} variant="sidebar" />
                ) : (
                  <Card>
                    <CardContent className="p-6">
                      <div className="rounded-lg bg-accent/10 p-4 text-center">
                        <p className="font-semibold text-foreground">{t("fullyFunded")}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {t("fullyFundedThanks", { count: project.backers })}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{t("securePayment")}</span>
                    </div>
                    <TaxNotice className="mt-2 text-xs text-muted-foreground" />

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Github className="h-4 w-4" aria-hidden="true" />
                        <span>{t("viewCode")}</span>
                      </a>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
