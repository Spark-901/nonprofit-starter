/**
 * Feature flags — optional sections that are off unless switched on.
 *
 * To add one: add the variable to `.env.example`, then add it here. Flags are
 * `NEXT_PUBLIC_*` because pages read them in the browser too; never put a
 * secret behind this mechanism.
 */

export const FEATURE_FLAGS = {
  /** Lists the organizations named in a campaign's `adoptingOrganizations`. */
  ADOPTION_TRACKER: process.env.NEXT_PUBLIC_ENABLE_ADOPTION_TRACKER === "true",

  /** Shows campaign milestones and, when `githubUrl` is set, recent GitHub activity. */
  ALIVENESS_SIGNALS: process.env.NEXT_PUBLIC_ENABLE_ALIVENESS_SIGNALS === "true",
} as const

export type FeatureFlag = keyof typeof FEATURE_FLAGS

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURE_FLAGS[flag]
}
