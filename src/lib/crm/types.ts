import type { AppointmentRequest } from "@/lib/appointment";

/**
 * The pipeline Blair stands up for this practice. Order matters — it is the
 * order a new patient actually moves through, from a request landing to the
 * patient sitting on the table.
 */
export const PIPELINE_NAME = "Cactus Chiropractic — New Patient Pipeline";

export const PIPELINE_STAGES = [
  "NEW INQUIRY",
  "CONTACT ATTEMPTED",
  "APPOINTMENT REQUESTED",
  "APPOINTMENT SCHEDULED",
  "SHOWED",
  "FOLLOW-UP",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export type ErrorCategory =
  | "not_configured"
  | "auth"
  | "rate_limited"
  | "upstream_4xx"
  | "upstream_5xx"
  | "network"
  | "timeout"
  | "unexpected";

export type DeliveryResult =
  | { ok: true; provider: string; contactId?: string; opportunityId?: string }
  | { ok: false; provider: string; stage: string; category: ErrorCategory; detail: string };

/** Everything the CRM needs, derived server-side. The browser cannot
 *  influence any of these values. */
export type LeadRecord = {
  request: AppointmentRequest;
  full_name: string;
  pipeline_stage: PipelineStage;
  tags: string[];
  opportunity_name: string;
  /** Whether a transactional SMS acknowledgement is permitted for this person. */
  sms_ack_permitted: boolean;
  submitted_at: string;
  correlation_id: string;
};

export interface CrmProvider {
  readonly name: string;
  deliver(lead: LeadRecord, signal: AbortSignal): Promise<DeliveryResult>;
}
