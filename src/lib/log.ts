/**
 * Structured server logging for the appointment pipeline.
 *
 * It records what an operator needs in order to debug a failure — when, which
 * request, which stage, which category of error — and nothing about the
 * person who submitted it. Names, phone numbers, email addresses and the
 * free-text message never reach the logs. Neither do secrets: nothing here
 * reads a key, and upstream error bodies are reduced to a status code rather
 * than echoed, because those bodies can quote back submitted values.
 */

type Level = "info" | "warn" | "error";

export type RequestLog = {
  correlation_id: string;
  stage: string;
  outcome: string;
  provider?: string;
  category?: string;
  detail?: string;
  patient_status?: string;
  contact_method?: string;
  duration_ms?: number;
};

export function logRequest(level: Level, entry: RequestLog) {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    scope: "appointment_request",
    ...entry,
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/** Short, unguessable, and enough to tie a visitor's report to a log line. */
export function correlationId(): string {
  return crypto.randomUUID().slice(0, 8);
}
