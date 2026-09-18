import { buildLeadRecord } from "./derive";
import { ghlConfigured, ghlProvider } from "./ghl";
import { webhookConfigured, webhookProvider } from "./webhook";
import type { CrmProvider, DeliveryResult, LeadRecord } from "./types";
import type { AppointmentRequest } from "@/lib/appointment";

export { buildLeadRecord };
export type { DeliveryResult, LeadRecord };

const TIMEOUT_MS = 10_000;

/**
 * Picks the delivery route from whatever the environment actually provides.
 * Direct GoHighLevel credentials win; otherwise an authenticated webhook;
 * otherwise nothing, and the caller reports that honestly rather than
 * pretending to have succeeded.
 */
export function activeProvider(): CrmProvider | null {
  if (ghlConfigured()) return ghlProvider;
  if (webhookConfigured()) return webhookProvider;
  return null;
}

export function providerName(): string {
  return activeProvider()?.name ?? "none";
}

/**
 * Delivers a request, with a timeout and one retry for failures that are
 * plausibly transient. Never throws — the caller gets a result either way.
 */
export async function deliverLead(
  request: AppointmentRequest,
  correlationId: string,
): Promise<{ result: DeliveryResult; lead: LeadRecord }> {
  const lead = buildLeadRecord(request, correlationId);
  const provider = activeProvider();

  if (!provider) {
    return {
      lead,
      result: {
        ok: false,
        provider: "none",
        stage: "configuration",
        category: "not_configured",
        detail: "no CRM destination configured",
      },
    };
  }

  const attempt = async (): Promise<DeliveryResult> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      return await provider.deliver(lead, controller.signal);
    } catch (err) {
      const aborted = err instanceof Error && err.name === "AbortError";
      return {
        ok: false,
        provider: provider.name,
        stage: "transport",
        category: aborted ? "timeout" : "network",
        detail: aborted ? `timed out after ${TIMEOUT_MS}ms` : "network error",
      };
    } finally {
      clearTimeout(timer);
    }
  };

  let result = await attempt();

  // One retry, and only for failures that might clear on their own. Auth and
  // 4xx errors will not, and retrying a rate limit immediately makes it worse.
  const retryable =
    !result.ok &&
    (result.category === "network" ||
      result.category === "timeout" ||
      result.category === "upstream_5xx");

  if (retryable) {
    await new Promise((r) => setTimeout(r, 400));
    result = await attempt();
  }

  return { result, lead };
}
