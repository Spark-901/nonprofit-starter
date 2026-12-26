/**
 * ─── YOUR ORGANIZATION ──────────────────────────────────────────────────────
 *
 * This is the one file to edit. Everything the site says about who you are —
 * name, tagline, colors, logo, contact, numbers, campaigns, domain — is read
 * from here. Field-by-field help is in the README ("Config reference") and in
 * the type definitions in `lib/site-config.ts`.
 *
 * Everything in this file is PUBLIC: it is shipped to visitors' browsers.
 * API keys and secrets never go here — they go in environment variables
 * (see `.env.example`).
 *
 * The values below are placeholders. The site builds and runs with them so you
 * can look around, but a production build refuses to ship until they are
 * replaced (see `findPlaceholderIssues` in `lib/site-config.ts`).
 */

import { defineSiteConfig } from "./lib/site-config"

export const siteConfig = defineSiteConfig({
  org: {
    name: "Your Organization",
    legalName: "Your Organization, Inc.",
    tagline: {
      en: "Your tagline goes here.",
      es: "Tu lema va aquí.",
      ja: "ここにキャッチフレーズが入ります。",
      zh: "在此填写您的标语。",
    },
    mission: {
      en: "Describe your mission here in one or two sentences: who you serve, what you do for them, and why it matters.",
      es: "Describe aquí tu misión en una o dos frases: a quién sirves, qué haces por esas personas y por qué importa.",
      ja: "ここに団体の使命を1〜2文で記載してください。誰のために、何を行い、なぜそれが大切なのか。",
      zh: "请用一两句话在此说明您的使命:服务对象是谁,为他们做什么,以及为什么重要。",
    },
    description: {
      en: "Replace this with a one-sentence description of your organization for search engines and link previews.",
      es: "Sustituye este texto por una descripción de una frase de tu organización para buscadores y vistas previas de enlaces.",
      ja: "検索エンジンやリンクプレビュー向けに、団体を一文で説明する文章に置き換えてください。",
      zh: "请将此处替换为一句话的机构简介,用于搜索引擎和链接预览。",
    },
    email: "hello@example.org",
    location: {
      display: "Your City, Your State",
      locality: "Your City",
      region: "Your State",
      country: "US",
    },
  },

  site: {
    url: "https://example.org",
    keywords: ["nonprofit", "community", "donate", "volunteer"],
  },

  // Add only the profiles you actually have; a missing one hides its link.
  social: {},

  brand: {
    logo: {
      monogram: "YO",
    },
    colors: {
      brand: "#f5f5f5",
      tile: "#1f2937",
      tileInverse: "#374151",
      light: {
        primary: "#1d4ed8",
        primaryForeground: "#ffffff",
        accent: "#b45309",
        accentForeground: "#ffffff",
      },
      dark: {
        primary: "#93c5fd",
        primaryForeground: "#0b1220",
        accent: "#fbbf24",
        accentForeground: "#1c1917",
      },
    },
  },

  // REQUIRED DECISION — there is no default. See `TaxStatus` in
  // lib/site-config.ts for the options, and confirm the answer with whoever
  // handles your tax filings. While this is "unset", donations are disabled.
  //
  //   tax: { kind: "deductible", basis: "a 501(c)(3) public charity", taxId: "12-3456789" },
  //   tax: { kind: "fiscally-sponsored", sponsorName: "Sponsor Org", sponsorTaxId: "12-3456789" },
  //   tax: { kind: "not-deductible", basis: "a limited liability company" },
  tax: { kind: "unset" },

  donations: {
    minUsd: 5,
    maxUsd: 50_000,
    presetsUsd: [10, 25, 50, 100, 250],
    statementSuffix: "DONATION",
  },

  // Real, sourced numbers only. Leave empty until you have them — an empty
  // list hides the section instead of showing zeros.
  stats: [],

  // Publish how gifts are used once your board has approved the figures.
  fundAllocation: [],

  // Dated, real news items for the transparency page.
  updates: [],

  generalFund: {
    id: "fund_general",
    slug: "general",
    name: {
      en: "General Fund",
      es: "Fondo General",
      ja: "一般基金",
      zh: "通用基金",
    },
    tagline: {
      en: "Flexible support for wherever it is needed most",
      es: "Apoyo flexible para donde más se necesite",
      ja: "最も必要とされるところへの柔軟な支援",
      zh: "灵活支持最需要的地方",
    },
    description:
      "Unrestricted gifts let us respond to what our community needs right now and keep every program running between campaigns.",
    whoItHelps:
      "Everyone we serve. Flexible gifts fill the gaps that program-specific funding leaves behind.",
    fundingGoal: 10_000,
    status: "active",
    category: "General",
    impactMetrics: [],
    fundingTiers: [
      {
        name: "Friend",
        amount: 25,
        description: "Helps cover everyday operating costs",
        benefits: ["Email updates on our work"],
      },
      {
        name: "Supporter",
        amount: 100,
        description: "Sustains a program through a slow month",
        benefits: ["Email updates on our work"],
      },
      {
        name: "Champion",
        amount: 500,
        description: "Underwrites a meaningful share of our year",
        benefits: ["Email updates on our work"],
      },
    ],
  },

  // Replace this example with your own campaigns, or leave the list empty to
  // run with the General Fund alone.
  campaigns: [
    {
      id: "campaign_example",
      slug: "example-campaign",
      name: "Example Campaign",
      tagline: "Replace this with a real campaign",
      description:
        "This is a starter example. Describe what the campaign pays for in plain language, in two or three sentences.",
      whoItHelps: "Say who benefits when this campaign is funded, and how they will notice the difference.",
      fundingGoal: 5_000,
      status: "active",
      category: "Example",
      impactMetrics: [],
      fundingTiers: [
        {
          name: "Supporter",
          amount: 50,
          description: "Describe what a gift of this size makes possible",
          benefits: ["Email updates on this campaign"],
        },
        {
          name: "Sponsor",
          amount: 500,
          description: "Describe what a gift of this size makes possible",
          benefits: ["Email updates on this campaign"],
        },
      ],
    },
  ],
})
