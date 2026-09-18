import type { CrmProvider, DeliveryResult, ErrorCategory, LeadRecord } from "./types";

/**
 * GoHighLevel (LeadConnector API v2).
 *
 * The contact is upserted first — GoHighLevel matches on email and phone, so a
 * patient who requests twice updates one record instead of creating two — and
 * the opportunity is created against the contact id that comes back.
 *
 * Custom field ids and pipeline stage ids are account-specific, so both are
 * supplied as JSON maps in environment variables rather than hardcoded. A
 * field with no mapping is skipped; nothing is silently dumped into a notes
 * blob where the office would never find it.
 *
 * NOTE FOR WHOEVER CONNECTS THIS: written against the documented v2 API shape
 * and exercised against a local mock. It has never run against a live
 * GoHighLevel account, because no credentials existed when it was built.
 * Treat the first real submission as the acceptance test — see
 * docs/cactus-ghl-integration.md.
 */

const API = "https://services.leadconnectorhq.com";
const API_VERSION = "2021-07-28";

/** Our field key -> GHL custom field id, from GHL_CUSTOM_FIELD_IDS. */
function customFieldMap(): Record<string, string> {
  const raw = process.env.GHL_CUSTOM_FIELD_IDS;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed ? (parsed as Record<string, string>) : {};
  } catch {
    console.error("[crm] GHL_CUSTOM_FIELD_IDS is not valid JSON — custom fields skipped");
    return {};
  }
}

/** The request detail that belongs on the contact record, in named fields. */
function customFieldValues(lead: LeadRecord): Record<string, string> {
  const r = lead.request;
  return {
    patient_status: r.patient_status,
    preferred_contact_method: r.preferred_contact_method,
    preferred_day: r.preferred_day,
    preferred_time: r.preferred_time,
    message: r.message,
    source_page: r.source_page,
    referrer: r.referrer,
    utm_source: r.utm_source,
    utm_medium: r.utm_medium,
    utm_campaign: r.utm_campaign,
    utm_content: r.utm_content,
    submitted_at: lead.submitted_at,
  };
}

function categorise(status: number): ErrorCategory {
  if (status === 401 || status === 403) return "auth";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "upstream_5xx";
  return "upstream_4xx";
}

async function call(
  path: string,
  body: unknown,
  signal: AbortSignal,
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number }> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${process.env.GHL_API_KEY}`,
      Version: API_VERSION,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  // Response bodies can echo submitted values, so they are never returned to
  // the caller for logging — only the status is.
  if (!res.ok) return { ok: false, status: res.status };
  return { ok: true, data: (await res.json().catch(() => ({}))) as Record<string, unknown> };
}

/** Stage ids are account-specific. GHL_STAGE_IDS maps our stage names to
 *  them; only the two entry stages are required to go live. */
function stageIdFor(stage: string): string | undefined {
  const raw = process.env.GHL_STAGE_IDS;
  if (!raw) return undefined;
  try {
    return (JSON.parse(raw) as Record<string, string>)[stage];
  } catch {
    console.error("[crm] GHL_STAGE_IDS is not valid JSON");
    return undefined;
  }
}

export function ghlConfigured(): boolean {
  return Boolean(
    process.env.GHL_API_KEY && process.env.GHL_LOCATION_ID && process.env.GHL_PIPELINE_ID,
  );
}

export const ghlProvider: CrmProvider = {
  name: "gohighlevel",

  async deliver(lead, signal): Promise<DeliveryResult> {
    const r = lead.request;
    const locationId = process.env.GHL_LOCATION_ID!;
    const map = customFieldMap();
    const values = customFieldValues(lead);

    const customFields = Object.entries(map)
      .filter(([key]) => values[key] !== undefined && values[key] !== "")
      .map(([key, id]) => ({ id, value: values[key] }));

    /* ── 1. Contact: upsert, so a repeat request matches the same record ── */
    const contactRes = await call(
      "/contacts/upsert",
      {
        locationId,
        firstName: r.first_name,
        lastName: r.last_name,
        name: lead.full_name,
        ...(r.email ? { email: r.email } : {}),
        ...(r.phone ? { phone: r.phone } : {}),
        source: "Cactus Chiropractic website",
        tags: lead.tags,
        customFields,
      },
      signal,
    );

    if (!contactRes.ok) {
      return {
        ok: false,
        provider: this.name,
        stage: "contact_upsert",
        category: categorise(contactRes.status),
        detail: `contact upsert returned ${contactRes.status}`,
      };
    }

    const contact = (contactRes.data.contact ?? contactRes.data) as Record<string, unknown>;
    const contactId = typeof contact.id === "string" ? contact.id : undefined;

    if (!contactId) {
      return {
        ok: false,
        provider: this.name,
        stage: "contact_upsert",
        category: "unexpected",
        detail: "contact upsert succeeded but returned no contact id",
      };
    }

    /* ── 2. Opportunity, at the stage derived server-side ───────────────── */
    const stageId = stageIdFor(lead.pipeline_stage);
    if (!stageId) {
      return {
        ok: false,
        provider: this.name,
        stage: "opportunity_create",
        category: "not_configured",
        detail: `no stage id mapped for "${lead.pipeline_stage}"`,
      };
    }

    const oppRes = await call(
      "/opportunities/",
      {
        locationId,
        pipelineId: process.env.GHL_PIPELINE_ID,
        pipelineStageId: stageId,
        contactId,
        name: lead.opportunity_name,
        status: "open",
      },
      signal,
    );

    if (!oppRes.ok) {
      // The contact exists by now, so the lead is not lost — but we still
      // report failure rather than show the patient a false success.
      return {
        ok: false,
        provider: this.name,
        stage: "opportunity_create",
        category: categorise(oppRes.status),
        detail: `opportunity create returned ${oppRes.status} (contact ${contactId} exists)`,
      };
    }

    const opp = (oppRes.data.opportunity ?? oppRes.data) as Record<string, unknown>;

    return {
      ok: true,
      provider: this.name,
      contactId,
      opportunityId: typeof opp.id === "string" ? opp.id : undefined,
    };
  },
};
