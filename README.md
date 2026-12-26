# Nonprofit Starter

A donation and volunteer website your organization can make its own by editing
**one file**. Built with Next.js, it gives you:

- A home page, an About page, a "Why give" page and a Transparency page
- Fundraising campaigns with live progress bars, plus an unrestricted General Fund
- One-time and monthly giving through Stripe Checkout (no card data touches your site)
- A volunteer sign-up form protected from spam by Cloudflare Turnstile
- English, Spanish, Japanese and Chinese out of the box
- Light and dark themes in your colors, with a generated logo, favicon and share image
- Guardrails that stop common mistakes before they go live (see [Guardrails](#guardrails))

> **License: TODO.** No license has been chosen for this project yet. Until a
> `LICENSE` file is added, no permission to use, copy, modify or distribute
> this code is granted. Whoever publishes this repository must pick a license
> and add the file first.

## 10-minute setup

You need [Node.js 22](https://nodejs.org) and a terminal.

1. **Install.**

   ```bash
   npm install
   ```

2. **Start the site.** It runs with the placeholder organization so you can look around.

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

3. **Make it yours.** Open `apps/web/site.config.ts` and replace the
   placeholders: name, tagline, mission, email, location, web address, colors,
   logo initials, and your campaigns. Save, and the browser updates.

4. **Decide your tax status. This one is required.** In the same file, set
   `tax`. There is no default on purpose: every place the site talks to a
   donor about taxes reads from this one field, so the wording cannot drift
   out of step with your real status. Confirm the answer with whoever handles
   your tax filings.

   ```ts
   // Gifts are deductible because you hold the status yourself (US: 501(c)(3)):
   tax: { kind: "deductible", basis: "a 501(c)(3) public charity", taxId: "12-3456789" },

   // Gifts are deductible through a fiscal sponsor:
   tax: { kind: "fiscally-sponsored", sponsorName: "Sponsor Org", sponsorTaxId: "12-3456789" },

   // Gifts are NOT deductible (LLC, 501(c)(4), informal group, status pending):
   tax: { kind: "not-deductible", basis: "a limited liability company" },
   ```

   While it says `{ kind: "unset" }`, the donate form is switched off and a
   production build fails.

5. **Turn on donations locally (optional).** Copy `apps/web/.env.example` to
   `apps/web/.env.local` and paste in a Stripe **test** secret key
   (`STRIPE_SECRET_KEY`). Restart `npm run dev`. Use Stripe's test card
   `4242 4242 4242 4242` to try a gift.

6. **Check your work.**

   ```bash
   npm run type-check
   npm run validate
   ```

## Config reference

Everything about your organization lives in `apps/web/site.config.ts`. It is
type-checked: your editor underlines a missing or misspelled field, and the
comments in `apps/web/lib/site-config.ts` explain each one. Everything in this
file is public. Secrets never go here.

| Field | What it controls |
|---|---|
| `org.name`, `org.legalName` | Your name in all copy; your legal name in tax wording and the footer |
| `org.tagline`, `org.mission`, `org.description` | Header/footer tagline, About page mission, search-engine description |
| `org.email`, `org.location` | Contact links and structured data for search engines |
| `site.url`, `site.keywords` | Your web address (no trailing slash) and search keywords |
| `social` | Links in the footer. Leave one out to hide it |
| `brand.logo.monogram` | 1–3 letters drawn in the generated logo, favicon and app icon |
| `brand.logo.imageSrc` | Optional real logo file in `apps/web/public/` (e.g. `"/logo.svg"`) |
| `brand.colors` | Logo colors, plus primary and accent colors for light and dark themes |
| `tax` | **Required.** Whether gifts are tax-deductible (see setup step 4) |
| `donations` | Minimum, maximum and preset gift amounts; card-statement suffix |
| `stats` | Headline numbers on the home page. Empty hides the band |
| `fundAllocation` | "How funds are used" on the Transparency page. Must total 100. Empty shows "not yet published" |
| `updates` | Dated news on the Transparency page. Empty hides the section |
| `generalFund` | The unrestricted fund at `/fund/general` |
| `campaigns` | Your fundraising campaigns: goal, description, giving levels |

Notes:

- **Translated text.** Any text field takes either a plain string (shown in
  every language) or `{ en: "...", es: "...", ja: "...", zh: "..." }`.
- **Amounts raised are never typed in.** They are read live from Stripe.
- **Only publish real numbers.** `stats`, `fundAllocation` and `updates`
  start empty so the site never shows invented figures.
- **Page wording** (headings, buttons, form labels) lives in
  `apps/web/messages/*.json`. Those files never name your organization; they
  use tokens such as `%ORG_NAME%` that are filled in from the config.
- **Legal pages** (Privacy, Terms, Cookies) ship as clearly marked
  placeholders in `apps/web/messages/*.json` under `legal`. Replace them with
  your own reviewed text. A production build fails until you do.
- **Currency** is US dollars.

### Environment variables

Secrets and per-deployment settings are environment variables, never files in
this repository. `apps/web/.env.example` lists every name with an explanation.

| Name | Needed for |
|---|---|
| `STRIPE_SECRET_KEY` | Donations |
| `STRIPE_WEBHOOK_SECRET` | Instant refresh of campaign totals and staff notifications |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | The volunteer form |
| `OPS_WEBHOOK_URL` | Optional. Where volunteer sign-ups and donation notices are sent |
| `NEXT_PUBLIC_SITE_URL` | Optional. Overrides `site.url` for previews |
| `SITE_CONFIG_STRICT` | Set to `1` for production builds on hosts other than Vercel |

The site stores no personal data itself. Gifts are recorded by Stripe.
Volunteer sign-ups are forwarded to `OPS_WEBHOOK_URL` and not kept; if that is
not set, the volunteer page shows an email link instead of a form.

## Deploy

These steps use [Vercel](https://vercel.com). Any host that runs Next.js works.

1. **Choose a license and add a `LICENSE` file** if you will publish the code.
2. Push this repository to your own GitHub account.
3. In Vercel, import the repository and set **Root Directory** to `apps/web`.
4. Add environment variables (Production):
   - `STRIPE_SECRET_KEY` — your Stripe **live** secret key
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` — from a
     Cloudflare Turnstile widget created for your domain
   - `OPS_WEBHOOK_URL` — optional
5. Deploy. The build stops with a list of what is still a placeholder
   (including an undecided `tax`) until `site.config.ts` and the legal pages
   are finished.
6. In Stripe, go to Developers → Webhooks and add the endpoint
   `https://YOUR-DOMAIN/api/webhooks/stripe` with the events
   `checkout.session.completed`, `invoice.paid` and
   `customer.subscription.deleted`. Copy its signing secret into
   `STRIPE_WEBHOOK_SECRET` and redeploy.
7. In Stripe, turn on the Customer Portal (Settings → Billing → Customer
   portal) so monthly donors can manage their gifts.
8. Point your domain at the deployment and make sure `site.url` matches it.
9. Make one small real gift and confirm the receipt, the thank-you page and
   the campaign total.

## Guardrails

`npm run validate` and the CI workflow in `.github/workflows/ci.yml` run:

| Check | Stops |
|---|---|
| `validate:i18n` | A language missing a piece of text another language has |
| `validate:content` | Hardcoded testimonials and stock headshots |
| `validate:config` | Tax wording written anywhere except the one place driven by `tax` |
| `validate:brand` (after a build) | A logo that silently renders without its colors |
| `type-check` | Missing or mistyped config fields and code errors |
| production build | Placeholder config, undecided tax status, placeholder legal pages |

## Project layout

```
apps/web/site.config.ts    <- the one file you edit
apps/web/messages/         page wording, one file per language
apps/web/app/              pages and API routes
apps/web/components/       building blocks
apps/web/lib/              config types, Stripe, SEO helpers
apps/web/scripts/          the validators
```

## Credits

Originally built by Spark901 and donated as a starter for other nonprofits.
