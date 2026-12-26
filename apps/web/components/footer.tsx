"use client"

import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { Github, Twitter, Linkedin } from "@/components/ui/brand-icons"
import { SiteLogo } from "@/components/site-logo"
import { localize } from "@/lib/site-config"
import { siteConfig } from "@/site.config"

const linkClass = "text-sm text-muted-foreground transition-colors hover:text-foreground"

export function Footer() {
  const t = useTranslations("footer")
  const nav = useTranslations("nav")
  const locale = useLocale()

  const currentYear = new Date().getFullYear()
  const { social, org } = siteConfig

  const socialLinks = [
    { href: social.github, label: "GitHub", Icon: Github },
    { href: social.twitter, label: "X / Twitter", Icon: Twitter },
    { href: social.linkedin, label: "LinkedIn", Icon: Linkedin },
  ].flatMap((link) => (link.href ? [{ ...link, href: link.href }] : []))

  const textSocialLinks = [
    { href: social.facebook, label: "Facebook" },
    { href: social.instagram, label: "Instagram" },
  ].flatMap((link) => (link.href ? [{ ...link, href: link.href }] : []))

  const exploreLinks = [
    { href: "/", label: nav("home") },
    { href: "/fund", label: nav("campaigns") },
    { href: "/fund/general", label: nav("generalFund") },
    { href: "/why-fund", label: nav("whyGive") },
    { href: "/about", label: nav("about") },
    { href: "/volunteer", label: nav("volunteer") },
    { href: "/transparency", label: nav("transparency") },
  ]

  const legalLinks = [
    { href: "/terms", label: t("terms") },
    { href: "/privacy", label: t("privacy") },
    { href: "/cookie-policy", label: t("cookiePolicy") },
  ]

  return (
    <footer className="border-t border-border bg-muted/30" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center" aria-label={nav("homeAria")}>
              <SiteLogo variant="lockup" size={36} tagline={localize(org.tagline, locale)} />
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              {localize(org.description, locale)}
            </p>
            {socialLinks.length + textSocialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-4">
                {socialLinks.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={label}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </a>
                ))}
                {textSocialLinks.map(({ href, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">{t("navigation")}</h3>
            <ul className="mt-4 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">{t("legal")}</h3>
            <ul className="mt-4 space-y-3">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={`mailto:${org.email}`} className={linkClass}>
                  {t("contact")}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-8">
          <p className="text-center text-sm text-muted-foreground">{t("copyright", { year: currentYear })}</p>
        </div>
      </div>
    </footer>
  )
}
