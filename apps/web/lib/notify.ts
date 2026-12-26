import { createLogger } from "@/lib/logger"
import { siteConfig } from "@/site.config"

const log = createLogger({ service: "web" }).child({ component: "lib.notify" })

/**
 * Optional outbound notification for form submissions and donation events.
 *
 * Set `OPS_WEBHOOK_URL` to any HTTPS endpoint you control. By default it
 * receives a JSON POST of {@link OpsEvent} plus `site` and `sentAt`. Set
 * `OPS_WEBHOOK_FORMAT=slack` to send a Slack incoming-webhook payload instead.
 *
 * This starter keeps NO copy of a submission. When the webhook is not
 * configured, form endpoints answer 503 rather than pretend the message was
 * received, and the volunteer page shows an email link instead of the form.
 * Donations are unaffected: Stripe is the record for those.
 */
export type OpsEvent = {
  /** Dotted event name, e.g. `volunteer.signup`. */
  eventType: string
  /** One-line human summary. Must not be the only place a value is stored. */
  details: string
  /** Flat display fields. Values may include contact details — treat the receiver as sensitive. */
  metadata: Record<string, string>
}

export type NotifyResult =
  | { delivered: true }
  | { delivered: false; reason: "not_configured" | "failed" }

function webhookUrl(): URL | null {
  const raw = process.env.OPS_WEBHOOK_URL
  if (!raw) return null
  try {
    const url = new URL(raw)
    return url.protocol === "https:" ? url : null
  } catch {
    return null
  }
}

export function isOpsWebhookConfigured(): boolean {
  return webhookUrl() !== null
}

function slackPayload(event: OpsEvent): { text: string } {
  const fields = Object.entries(event.metadata)
    .filter(([, value]) => value.length > 0)
    .map(([key, value]) => `• ${key}: ${value}`)
  return { text: [`[${event.eventType}] ${event.details}`, ...fields].join("\n") }
}

export async function notifyOps(event: OpsEvent): Promise<NotifyResult> {
  const url = webhookUrl()
  if (!url) return { delivered: false, reason: "not_configured" }

  const body =
    process.env.OPS_WEBHOOK_FORMAT === "slack"
      ? slackPayload(event)
      : { ...event, site: siteConfig.site.url, sentAt: new Date().toISOString() }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) {
      // Event type and status only — never the payload, which holds contact details.
      log.error("Ops webhook rejected the event", undefined, {
        eventType: event.eventType,
        status: response.status,
      })
      return { delivered: false, reason: "failed" }
    }
    return { delivered: true }
  } catch (error) {
    log.error("Ops webhook request failed", error, { eventType: event.eventType })
    return { delivered: false, reason: "failed" }
  }
}
