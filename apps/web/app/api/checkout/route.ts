import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { defaultLocale } from "@/i18n/config"
import { createLogger } from "@/lib/logger"
import { message } from "@/lib/messages"
import { getProjectBySlug } from "@/lib/projects"
import { localizedPath, toLocale } from "@/lib/seo"
import { donationsEnabled } from "@/lib/site-config"
import {
  CONTRIBUTION_MAX_USD,
  CONTRIBUTION_MIN_USD,
  getStripeProductId,
  isStripeTestMode,
} from "@/lib/stripe-catalog"
import { getSiteOrigin, isStripeConfigured, requireStripe } from "@/lib/stripe"
import { taxMessageKey } from "@/lib/tax"
import { siteConfig } from "@/site.config"

const log = createLogger({ service: "web" }).child({
  component: "api.checkout",
})

const bodySchema = z.object({
  projectSlug: z.string().min(1).max(100),
  amount: z.number().int(),
  isRecurring: z.boolean().optional().default(false),
  locale: z.string().max(10).optional().default(defaultLocale),
})

export async function POST(request: NextRequest) {
  // Donations stay off until `tax` in site.config.ts is decided, so the site
  // can never take a gift while showing no (or the wrong) tax wording.
  if (!donationsEnabled(siteConfig)) {
    return NextResponse.json({ error: "Donations are not enabled for this site yet." }, { status: 503 })
  }

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured. Add STRIPE_SECRET_KEY to the environment." },
      { status: 503 },
    )
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  const { projectSlug, amount, isRecurring } = parsed.data
  const locale = toLocale(parsed.data.locale)

  const project = getProjectBySlug(projectSlug, locale)
  if (!project) {
    return NextResponse.json({ error: "Campaign not found." }, { status: 404 })
  }

  if (project.status === "funded") {
    return NextResponse.json({ error: "This campaign is fully funded." }, { status: 400 })
  }

  if (amount < CONTRIBUTION_MIN_USD) {
    return NextResponse.json({ error: `Minimum contribution is $${CONTRIBUTION_MIN_USD}.` }, { status: 400 })
  }

  if (amount > CONTRIBUTION_MAX_USD) {
    return NextResponse.json(
      { error: `Maximum contribution is $${CONTRIBUTION_MAX_USD.toLocaleString()}.` },
      { status: 400 },
    )
  }

  const stripe = requireStripe()
  const origin = getSiteOrigin(request.headers.get("origin"))
  const productId = getStripeProductId(projectSlug)
  const frequency = isRecurring ? "monthly" : "one_time"
  const stripeMode = isStripeTestMode() ? "test" : "live"

  const metadata = {
    projectSlug,
    projectId: project.id,
    projectTitle: project.name,
    frequency,
    amountUsd: String(amount),
    locale,
    stripeMode,
  }

  const campaignPath = localizedPath(locale, `/fund/${projectSlug}`)
  const priceBase = {
    currency: "usd",
    unit_amount: amount * 100,
    ...(isRecurring ? { recurring: { interval: "month" as const } } : {}),
  }
  const priceData = productId
    ? { ...priceBase, product: productId }
    : {
        ...priceBase,
        product_data: {
          name: `${siteConfig.org.name}: ${project.name}`,
          metadata: { project_slug: projectSlug, project_id: project.id },
        },
      }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: isRecurring ? "subscription" : "payment",
      customer_creation: isRecurring ? undefined : "always",
      billing_address_collection: "auto",
      submit_type: isRecurring ? undefined : "donate",
      // The site's locale codes (en/es/ja/zh) are all Stripe Checkout locales.
      locale,
      line_items: [{ price_data: priceData, quantity: 1 }],
      success_url: `${origin}${campaignPath}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${campaignPath}#fund`,
      metadata,
      payment_intent_data: isRecurring
        ? undefined
        : {
            metadata,
            statement_descriptor_suffix: siteConfig.donations.statementSuffix,
          },
      subscription_data: isRecurring ? { metadata } : undefined,
      // Same tax wording the site shows, chosen by `tax` in site.config.ts.
      custom_text: {
        submit: { message: message(locale, `tax.${taxMessageKey("short")}`) },
      },
      // Requires a Terms URL in Stripe Dashboard → Settings → Public details.
      ...(process.env.STRIPE_CHECKOUT_REQUIRE_TOS === "true"
        ? { consent_collection: { terms_of_service: "required" as const } }
        : {}),
    })

    if (!session.url) {
      return NextResponse.json({ error: "Checkout session missing redirect URL." }, { status: 500 })
    }

    return NextResponse.json({ url: session.url, sessionId: session.id })
  } catch (error) {
    log.error("Stripe checkout session creation failed", error, {
      route: "/api/checkout",
      projectSlug,
      frequency,
      amountUsd: amount,
      stripeMode,
    })
    return NextResponse.json({ error: "Failed to create checkout session." }, { status: 500 })
  }
}
