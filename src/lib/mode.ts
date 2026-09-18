import { activeProvider } from "@/lib/crm";

/**
 * Site mode.
 *
 * `demo`       — the build Blair Digital Studios presents to the practice.
 *                Every page works and the whole request flow works, but
 *                nothing leaves the server: no CRM record, no webhook, no
 *                email, no text message. The confirmation screen says plainly
 *                that it was a demonstration, so nobody can be left believing
 *                Cactus Chiropractic received an appointment request that it
 *                did not.
 *
 * `production` — live. Requires a configured CRM destination and fails closed
 *                without one. It never quietly degrades into demo behaviour:
 *                showing a patient a success screen for a request that was
 *                never delivered is worse than an honest error.
 *
 * Demo is the default. Going live is a deliberate act — SITE_MODE=production
 * plus delivery credentials, after the practice has authorised it.
 */

export type SiteMode = "demo" | "production";

export function siteMode(): SiteMode {
  return process.env.SITE_MODE === "production" ? "production" : "demo";
}

export const isDemo = () => siteMode() === "demo";

/** Whether this process may deliver a request anywhere at all. */
export function deliveryEnabled(): boolean {
  return siteMode() === "production";
}

/** Production readiness: the reason it is not ready, or null when it is. */
export function productionBlocker(): string | null {
  if (siteMode() !== "production") return null;
  if (!activeProvider()) {
    return "SITE_MODE=production but no CRM destination is configured";
  }
  return null;
}
