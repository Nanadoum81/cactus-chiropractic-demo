import { NextResponse } from "next/server";
import {
  emptyRequest,
  normaliseRequest,
  validateRequest,
  type AppointmentRequest,
} from "@/lib/appointment";
import { deliverLead, providerName } from "@/lib/crm";
import {
  claimInFlight,
  clientIp,
  forgetSubmission,
  looksAutomated,
  rateLimit,
  recallSubmission,
  releaseInFlight,
  rememberSubmission,
} from "@/lib/guard";
import { correlationId, logRequest } from "@/lib/log";
import { isDemo, productionBlocker } from "@/lib/mode";

/**
 * The appointment-request endpoint.
 *
 * Order matters: the cheap rejections come first and the expensive CRM call
 * comes last, so abuse never reaches the integration. A patient is told their
 * request arrived only once the CRM has actually accepted it.
 *
 * Nothing administrative is read from the request body. Pipeline stage, tags,
 * opportunity name and CRM ids are all derived server-side in lib/crm — a
 * browser cannot promote itself into a later stage or attach its own tags.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Fields the client may send. Anything else in the body is dropped before
 *  validation — an allowlist, not a blocklist. */
const ACCEPTED = Object.keys(emptyRequest) as (keyof AppointmentRequest)[];

function readBody(raw: Record<string, unknown>): AppointmentRequest {
  const data: AppointmentRequest = { ...emptyRequest };
  for (const key of ACCEPTED) {
    const v = raw[key];
    if (key === "started_at") data.started_at = typeof v === "number" ? v : 0;
    else if (typeof v === "string") (data[key] as string) = v;
  }
  return data;
}

export async function POST(request: Request) {
  const cid = correlationId();
  const began = Date.now();
  const ip = clientIp(request);

  /* ── 1. Rate limit ──────────────────────────────────────────────────── */
  const limit = rateLimit(ip);
  if (!limit.allowed) {
    logRequest("warn", { correlation_id: cid, stage: "rate_limit", outcome: "blocked" });
    return NextResponse.json(
      { error: "rate_limited", correlation_id: cid },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  /* ── 2. Parse ───────────────────────────────────────────────────────── */
  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    logRequest("warn", { correlation_id: cid, stage: "parse", outcome: "malformed" });
    return NextResponse.json({ error: "malformed_request", correlation_id: cid }, { status: 400 });
  }

  const submitted = readBody(raw);

  /* ── 3. Bot heuristics ──────────────────────────────────────────────── */
  const automated = looksAutomated(submitted.started_at, submitted.clinic_website);
  if (automated) {
    // Answer 200 so a bot learns nothing from the response, and deliver
    // nothing. A person filling in the form cannot reach this branch.
    logRequest("warn", {
      correlation_id: cid,
      stage: "bot_check",
      outcome: "discarded",
      detail: automated,
    });
    return NextResponse.json({ ok: true, correlation_id: cid });
  }

  /* ── 4. Idempotency ─────────────────────────────────────────────────── */
  const sid = submitted.submission_id.slice(0, 64);

  const previous = recallSubmission(sid);
  if (previous) {
    logRequest("info", { correlation_id: cid, stage: "idempotency", outcome: "replayed" });
    return NextResponse.json(previous.body, { status: previous.status });
  }

  if (sid && !claimInFlight(sid)) {
    // The same request is already being processed — a double tap, or a client
    // retry. Say so rather than creating a second lead for one patient.
    logRequest("info", { correlation_id: cid, stage: "idempotency", outcome: "in_flight" });
    return NextResponse.json({ error: "in_progress", correlation_id: cid }, { status: 409 });
  }

  try {
    /* ── 5. Normalise, then validate. The browser's version is not trusted ─ */
    const appointment = normaliseRequest(submitted);
    const errors = validateRequest(appointment);

    if (Object.keys(errors).length) {
      logRequest("info", {
        correlation_id: cid,
        stage: "validation",
        outcome: "rejected",
        detail: Object.keys(errors).join(","),
      });
      return NextResponse.json({ errors, correlation_id: cid }, { status: 422 });
    }

    /* ── 6. Demo mode stops here ─────────────────────────────────────────
       The request is validated exactly as it would be in production, and then
       nothing leaves this server. The client is told it was a demo so the
       confirmation screen cannot imply the practice received anything.      */
    if (isDemo()) {
      logRequest("info", {
        correlation_id: cid,
        stage: "demo",
        outcome: "accepted_not_delivered",
        provider: "none",
        patient_status: appointment.patient_status,
        contact_method: appointment.preferred_contact_method,
        duration_ms: Date.now() - began,
      });
      const body = { ok: true, mode: "demo" as const, correlation_id: cid };
      rememberSubmission(sid, 200, body);
      return NextResponse.json(body);
    }

    /* ── 7. Production: fail closed when delivery is not configured ─────── */
    const blocker = productionBlocker();
    if (blocker) {
      logRequest("error", {
        correlation_id: cid,
        stage: "configuration",
        outcome: "fail_closed",
        category: "not_configured",
        detail: blocker,
      });
      forgetSubmission(sid);
      return NextResponse.json({ error: "not_configured", correlation_id: cid }, { status: 503 });
    }

    /* ── 8. Deliver ──────────────────────────────────────────────────────── */
    const { result } = await deliverLead(appointment, cid);

    if (!result.ok) {
      const notConfigured = result.category === "not_configured";
      logRequest(notConfigured ? "warn" : "error", {
        correlation_id: cid,
        stage: result.stage,
        outcome: "delivery_failed",
        provider: result.provider,
        category: result.category,
        detail: result.detail,
        patient_status: appointment.patient_status,
        duration_ms: Date.now() - began,
      });

      // A failure is never remembered, so the patient can retry immediately
      // with the same submission id.
      forgetSubmission(sid);

      return NextResponse.json(
        { error: notConfigured ? "not_configured" : "delivery_failed", correlation_id: cid },
        { status: notConfigured ? 503 : 502 },
      );
    }

    logRequest("info", {
      correlation_id: cid,
      stage: "delivery",
      outcome: "accepted",
      provider: result.provider,
      patient_status: appointment.patient_status,
      contact_method: appointment.preferred_contact_method,
      duration_ms: Date.now() - began,
    });

    const body = { ok: true, mode: "production" as const, correlation_id: cid };
    rememberSubmission(sid, 200, body);
    return NextResponse.json(body);
  } catch (err) {
    logRequest("error", {
      correlation_id: cid,
      stage: "handler",
      outcome: "exception",
      category: "unexpected",
      detail: err instanceof Error ? err.name : "unknown",
      provider: providerName(),
    });
    forgetSubmission(sid);
    return NextResponse.json({ error: "delivery_failed", correlation_id: cid }, { status: 502 });
  } finally {
    releaseInFlight(sid);
  }
}
