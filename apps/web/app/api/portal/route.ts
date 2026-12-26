import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createLogger } from "@/lib/logger"
import { getSiteOrigin, isStripeConfigured, requireStripe } from "@/lib/stripe"

const log = createLogger({ service: "web" }).child({
  component: "api.portal",
})

const bodySchema = z.object({
  sessionId: z.string().min(1).max(200),
  // Same-site path only: one leading slash, never "//host".
  returnPath: z
    .string()
    .max(300)
    .regex(/^\/(?!\/)/)
    .optional(),
})

/**
 * Creates a Stripe Customer Portal session so monthly donors can
 * update payment methods or cancel recurring contributions.
 */
export async function POST(request: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 })
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }
  const parsed = bodySchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: "A checkout session id is required." }, { status: 400 })
  }
  const body = parsed.data

  const stripe = requireStripe()
  const origin = getSiteOrigin(request.headers.get("origin"))
  const returnPath = body.returnPath ?? "/fund"

  try {
    // The customer is always derived from a Checkout Session the caller holds;
    // a bare customer id is never accepted.
    const session = await stripe.checkout.sessions.retrieve(body.sessionId)
    const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id
    if (!customerId) {
      return NextResponse.json({ error: "No customer is attached to that session." }, { status: 400 })
    }
    const portal = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}${returnPath}`,
    })

    return NextResponse.json({ url: portal.url })
  } catch (error) {
    log.error("Stripe billing portal session creation failed", error, {
      route: "/api/portal",
    })
    return NextResponse.json(
      {
        error:
          "Could not open the billing portal. Enable the Customer Portal in Stripe Dashboard → Settings → Billing → Customer portal.",
      },
      { status: 500 },
    )
  }
}
