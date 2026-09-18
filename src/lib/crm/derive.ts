import type { AppointmentRequest } from "@/lib/appointment";
import type { LeadRecord, PipelineStage } from "./types";

/**
 * Everything below is derived on the server from validated input.
 *
 * Pipeline stage, tags and opportunity names are deliberately NOT read from
 * the request body. A browser must never be able to place itself into a later
 * pipeline stage or attach arbitrary tags to a CRM record.
 */

/**
 * Every web request enters at NEW INQUIRY. Somebody naming a day and a time
 * has told us more than somebody who has not, so that one enters at
 * APPOINTMENT REQUESTED — but nothing a form can collect is ever enough to
 * call an appointment scheduled. The office decides that.
 */
export function derivePipelineStage(req: AppointmentRequest): PipelineStage {
  return req.preferred_day && req.preferred_time ? "APPOINTMENT REQUESTED" : "NEW INQUIRY";
}

function slug(v: string): string {
  return v
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/**
 * A small taxonomy on purpose. One source tag, one patient-status tag, the
 * requested contact channel, and campaign attribution when a campaign exists.
 * Tag sprawl makes a CRM unusable within a month.
 */
export function deriveTags(req: AppointmentRequest): string[] {
  const tags = ["cactus-web-request"];

  if (req.patient_status === "new") tags.push("cactus-new-patient");
  else if (req.patient_status === "existing") tags.push("cactus-existing-patient");

  if (req.preferred_contact_method) tags.push(`prefers-${slug(req.preferred_contact_method)}`);

  if (req.utm_campaign) tags.push(`campaign-${slug(req.utm_campaign)}`);
  else if (req.utm_source) tags.push(`source-${slug(req.utm_source)}`);

  return tags.filter((t) => t.length > 6);
}

export function deriveOpportunityName(req: AppointmentRequest, fullName: string): string {
  const status = req.patient_status === "existing" ? "Returning patient" : "New patient";
  return `${fullName} · ${status}`;
}

/**
 * A text acknowledgement is only permitted when the person asked to be
 * texted and left a mobile number. Asking to be called is not consent to be
 * texted, and neither is asking to be emailed.
 */
export function smsAckPermitted(req: AppointmentRequest): boolean {
  return Boolean(req.phone) && req.preferred_contact_method === "text";
}

export function buildLeadRecord(req: AppointmentRequest, correlationId: string): LeadRecord {
  const full_name = `${req.first_name} ${req.last_name}`.trim();
  return {
    request: req,
    full_name,
    pipeline_stage: derivePipelineStage(req),
    tags: deriveTags(req),
    opportunity_name: deriveOpportunityName(req, full_name),
    sms_ack_permitted: smsAckPermitted(req),
    submitted_at: new Date().toISOString(),
    correlation_id: correlationId,
  };
}
