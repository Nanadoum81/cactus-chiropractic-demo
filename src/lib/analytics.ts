"use client";

/**
 * Conversion events, pushed to `window.dataLayer` when a tag manager is
 * present and dropped harmlessly when one is not. No analytics vendor is
 * bundled with this site — this is the seam one attaches to, and it costs
 * nothing until it is used.
 *
 * Payloads carry enums and booleans only. No name, phone number, email
 * address or message text is ever included. The point is to learn which pages
 * and campaigns produce appointment requests, not who sent them.
 */

export type RequestEvent =
  | "appointment_form_opened"
  | "contact_method_selected"
  | "appointment_submitted"
  | "appointment_success"
  | "appointment_failed"
  | "call_tapped";

type Payload = {
  patient_status?: string;
  contact_method?: string;
  has_day_preference?: boolean;
  failure_reason?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  source_page?: string;
};

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: RequestEvent, payload: Payload = {}) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({ event, ...payload });
  } catch {
    // Analytics must never break the form.
  }
}
