import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import type Stripe from "stripe"
import { createLogger } from "@/lib/logger"
import { notifyOps } from "@/lib/notify"
import { isStripeConfigured, requireStripe } from "@/lib/stripe"

export const runtime = "nodejs"

const log = createLogger({ service: "web" }).child({
  component: "api.webhooks.stripe",
})

function formatUsdFromCents(cents: number | null | undefined): string {
  if (cents == null) return "unknown"
  return `$${(cents / 100).toFixed(2)}`
}

/*
 * Stripe is the record of every gift. The notifications below are a
 * convenience for staff and are skipped when OPS_WEBHOOK_URL is not set, so
 * their result is deliberately not checked. Donor names and emails go to the
 * webhook only — never to the logs.
 */

async function handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
  const campaign = session.metadata?.projectTitle || session.metadata?.projectSlug || "unknown"
  const frequency = session.metadata?.frequency || session.mode || "unknown"

  log.info("Stripe checkout.session.completed", {
    stripeEvent: "checkout.session.completed",
    sessionId: session.id,
    campaign,
    frequency,
    amountTotal: session.amount_total,
  })

  const projectSlug = session.metadata?.projectSlug
  if (projectSlug) {
    revalidateTag(`funding-${projectSlug}`, "max")
  }

  await notifyOps({
    eventType: "contribution.new",
    details: `New contribution to ${campaign} (${frequency})`,
    metadata: {
      Name: session.customer_details?.name || "",
      Email: session.customer_details?.email || session.customer_email || "",
      Campaign: campaign,
      Frequency: frequency,
      Amount: formatUsdFromCents(session.amount_total),
      Session: session.id,
    },
  })
}

async function handleInvoicePaid(invoice: Stripe.Invoice): Promise<void> {
  // The first invoice of a subscription is covered by checkout.session.completed.
  if (invoice.billing_reason === "subscription_create") return

  log.info("Stripe invoice.paid (renewal)", {
    stripeEvent: "invoice.paid",
    invoiceId: invoice.id,
    amountPaid: invoice.amount_paid,
  })

  await notifyOps({
    eventType: "contribution.renewed",
    details: "Monthly contribution renewed",
    metadata: {
      Amount: formatUsdFromCents(invoice.amount_paid),
      Invoice: invoice.id || "unknown",
      Customer: typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id || "unknown",
    },
  })
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
  log.info("Stripe customer.subscription.deleted", {
    stripeEvent: "customer.subscription.deleted",
    subscriptionId: subscription.id,
    campaign: subscription.metadata?.projectSlug,
  })

  const projectSlug = subscription.metadata?.projectSlug
  if (projectSlug) {
    revalidateTag(`funding-${projectSlug}`, "max")
  }

  await notifyOps({
    eventType: "contribution.canceled",
    details: "Monthly contribution canceled",
    metadata: {
      Subscription: subscription.id,
      Campaign: subscription.metadata?.projectTitle || subscription.metadata?.projectSlug || "unknown",
      Customer: typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id,
    },
  })
}

export async function POST(request: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    log.error("STRIPE_WEBHOOK_SECRET is not set", undefined, {
      route: "/api/webhooks/stripe",
    })
    return NextResponse.json({ error: "Webhook secret is not configured." }, { status: 503 })
  }

  const signature = request.headers.get("stripe-signature")
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 })
  }

  const stripe = requireStripe()
  const payload = await request.text()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret)
  } catch (err) {
    // `err` is a StripeSignatureVerificationError, which carries the raw
    // request body and signature header. The logger's error serializer
    // captures neither — do not widen this to dump the error object.
    log.error("Stripe webhook signature verification failed", err, {
      route: "/api/webhooks/stripe",
    })
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 })
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object)
        break
      case "invoice.paid":
        await handleInvoicePaid(event.data.object)
        break
      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object)
        break
      default:
        break
    }
  } catch (err) {
    log.error("Stripe webhook handler failed", err, {
      route: "/api/webhooks/stripe",
      stripeEvent: event.type,
      eventId: event.id,
    })
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
