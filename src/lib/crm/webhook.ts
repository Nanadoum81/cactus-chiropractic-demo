import type { CrmProvider, DeliveryResult, ErrorCategory, LeadRecord } from "./types";

/**
 * Generic authenticated webhook delivery — a GoHighLevel inbound webhook,
 * Zapier, Make, or anything else that accepts JSON. Used when
 * CACTUS_LEAD_WEBHOOK_URL is set and direct GoHighLevel credentials are not.
 *
 * The payload is flat, named, and contains nothing the browser sent that we
 * did not explicitly ask for.
 */

function categorise(status: number): ErrorCategory {
  if (status === 401 || status === 403) return "auth";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "upstream_5xx";
  return "upstream_4xx";
}

export function webhookPayload(lead: LeadRecord) {
  const r = lead.request;
  return {
    // Contact
    first_name: r.first_name,
    last_name: r.last_name,
    full_name: lead.full_name,
    email: r.email,
    phone: r.phone,
    preferred_contact_method: r.preferred_contact_method,

    // Request
    patient_status: r.patient_status,
    preferred_day: r.preferred_day,
    preferred_time: r.preferred_time,
    message: r.message,

    // Attribution
    source_page: r.source_page,
    referrer: r.referrer,
    utm_source: r.utm_source,
    utm_medium: r.utm_medium,
    utm_campaign: r.utm_campaign,
    utm_content: r.utm_content,

    // Derived server-side — never accepted from the browser
    pipeline_stage: lead.pipeline_stage,
    tags: lead.tags,
    opportunity_name: lead.opportunity_name,
    sms_ack_permitted: lead.sms_ack_permitted,

    // Operational
    source: "cactus-chiropractic-website",
    submitted_at: lead.submitted_at,
    correlation_id: lead.correlation_id,
    /** Stable key so the receiving system can collapse duplicate deliveries. */
    dedupe_key: r.submission_id,
  };
}

export function webhookConfigured(): boolean {
  return Boolean(process.env.CACTUS_LEAD_WEBHOOK_URL);
}

export const webhookProvider: CrmProvider = {
  name: "webhook",

  async deliver(lead, signal): Promise<DeliveryResult> {
    const endpoint = process.env.CACTUS_LEAD_WEBHOOK_URL!;
    const res = await fetch(endpoint, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        "X-Correlation-Id": lead.correlation_id,
        ...(process.env.CACTUS_LEAD_WEBHOOK_SECRET
          ? { Authorization: `Bearer ${process.env.CACTUS_LEAD_WEBHOOK_SECRET}` }
          : {}),
      },
      body: JSON.stringify(webhookPayload(lead)),
    });

    if (!res.ok) {
      return {
        ok: false,
        provider: this.name,
        stage: "webhook_post",
        category: categorise(res.status),
        detail: `webhook returned ${res.status}`,
      };
    }
    return { ok: true, provider: this.name };
  },
};
