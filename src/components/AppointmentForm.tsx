"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CONTACT_METHODS,
  OPEN_DAYS,
  PATIENT_STATUS,
  TIME_WINDOWS,
  emptyRequest,
  formatPhone,
  replyPromise,
  tidyName,
  validateRequest,
  type AppointmentRequest,
  type Errors,
} from "@/lib/appointment";
import { track } from "@/lib/analytics";
import { business } from "@/data/business";

type Status =
  | { kind: "editing" }
  | { kind: "sending" }
  | { kind: "sent"; mode: "demo" | "production" }
  | { kind: "failed"; reason: string; correlationId?: string };

/**
 * One screen, nine controls, no wizard.
 *
 * The practice's actual bottleneck is that a patient can only reach it by
 * telephone during a limited set of weekday hours. The job here is to remove
 * that bottleneck in under a minute — so the form asks the least it can and
 * collects nothing medical.
 */
export default function AppointmentForm() {
  const [data, setData] = useState<AppointmentRequest>(emptyRequest);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof AppointmentRequest, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "editing" });

  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);

  /**
   * Attribution and anti-automation metadata. Held in a ref rather than in
   * state: none of it is rendered, it must stay stable across a retry (the
   * submission id is what makes the endpoint idempotent), and reading
   * `window` is only safe once the component has actually mounted.
   */
  const meta = useRef<Partial<AppointmentRequest>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    meta.current = {
      source_page: window.location.pathname + window.location.search,
      referrer: document.referrer || "",
      utm_source: params.get("utm_source") ?? "",
      utm_medium: params.get("utm_medium") ?? "",
      utm_campaign: params.get("utm_campaign") ?? "",
      utm_content: params.get("utm_content") ?? "",
      submission_id: crypto.randomUUID(),
      started_at: Date.now(),
    };
    track("appointment_form_opened", {
      source_page: window.location.pathname,
      utm_source: params.get("utm_source") ?? undefined,
      utm_campaign: params.get("utm_campaign") ?? undefined,
    });
  }, []);

  useEffect(() => {
    if (status.kind === "sent") confirmationRef.current?.focus();
  }, [status.kind]);

  const set = <K extends keyof AppointmentRequest>(key: K, value: AppointmentRequest[K]) => {
    setData((d) => {
      const next = { ...d, [key]: value };
      // Once a field has been corrected, clear its error as they type rather
      // than making them submit again to find out.
      if (touched[key] || errors[key]) {
        const fresh = validateRequest(next);
        setErrors((e) => ({ ...e, [key]: fresh[key] }));
      }
      return next;
    });
  };

  const blur = (key: keyof AppointmentRequest) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors((e) => ({ ...e, [key]: validateRequest(data)[key] }));
  };

  /** Which contact detail is required right now, for the field hints. */
  const need = useMemo(() => {
    const m = data.preferred_contact_method;
    return {
      phone: m === "call" || m === "text",
      email: m === "email",
    };
  }, [data.preferred_contact_method]);

  const errorList = Object.entries(errors).filter(([, v]) => Boolean(v)) as [string, string][];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status.kind === "sending") return;

    const found = validateRequest(data);
    setErrors(found);

    if (Object.keys(found).some((k) => found[k as keyof Errors])) {
      // Send focus to the summary so a screen reader announces the problems
      // and a sighted visitor is not left scrolling for a red outline.
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setStatus({ kind: "sending" });
    track("appointment_submitted", {
      patient_status: data.patient_status,
      contact_method: data.preferred_contact_method,
      has_day_preference: Boolean(data.preferred_day),
    });

    try {
      const res = await fetch("/api/appointment-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ...meta.current }),
      });

      if (res.ok) {
        const body = (await res.json()) as { mode?: "demo" | "production" };
        setStatus({ kind: "sent", mode: body.mode ?? "production" });
        track("appointment_success", { contact_method: data.preferred_contact_method });
        return;
      }

      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        errors?: Errors;
        correlation_id?: string;
      };

      if (res.status === 422 && body.errors) {
        // The server found something the browser did not. Trust the server.
        setErrors(body.errors);
        setStatus({ kind: "editing" });
        requestAnimationFrame(() => errorSummaryRef.current?.focus());
        return;
      }

      const reason =
        res.status === 429
          ? "too_many"
          : res.status === 409
            ? "in_progress"
            : body.error ?? "delivery_failed";

      setStatus({ kind: "failed", reason, correlationId: body.correlation_id });
      track("appointment_failed", { failure_reason: reason });
    } catch {
      setStatus({ kind: "failed", reason: "network" });
      track("appointment_failed", { failure_reason: "network" });
    }
  }

  /* ── Confirmation ──────────────────────────────────────────────────── */
  if (status.kind === "sent") {
    return (
      <div
        ref={confirmationRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="border border-rule bg-paper-warm p-8 sm:p-12"
      >
        <p className="eyebrow">Request received</p>
        <h2 className="mt-4 font-display text-4xl leading-tight text-ink sm:text-5xl">
          Thank you, {tidyName(data.first_name)}.
        </h2>
        <p className="prose-measure mt-5 text-lg text-ink-soft">{replyPromise(data)}</p>
        <p className="prose-measure mt-3 text-ink-soft">
          The office is open Monday, Wednesday and Friday, and on Tuesday mornings. If your
          request arrived outside those hours, you will hear back once it opens.
        </p>

        {status.mode === "demo" && (
          <div className="mt-8 border-l-2 border-clay-deep bg-clay-wash/60 p-5">
            <p className="text-sm font-semibold text-clay-deep">
              This site is a demonstration build.
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              Your request was validated exactly as it would be on the live site, and then
              stopped here. Nothing was sent to Cactus Chiropractic, and no record was
              created anywhere. If you need to reach the practice, please call{" "}
              <a href={business.phone.href} className="underline underline-offset-2">
                {business.phone.display}
              </a>
              .
            </p>
          </div>
        )}

        <div className="rule mt-10 pt-8">
          <p className="text-ink-soft">
            In a hurry, or something changed?
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <a
              href={business.phone.href}
              onClick={() => track("call_tapped")}
              className="btn btn-secondary"
            >
              Call {business.phone.display}
            </a>
            <Link href="/new-patients" className="btn btn-secondary">
              What a first visit involves
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sending = status.kind === "sending";

  return (
    <form onSubmit={submit} noValidate className="mt-10">
      {/* Honeypot. Hidden from people and from assistive technology; a script
          reading the DOM fills it in and is silently discarded server-side. */}
      <div aria-hidden className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="clinic_website">Clinic website</label>
        <input
          id="clinic_website"
          name="clinic_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={data.clinic_website}
          onChange={(e) => set("clinic_website", e.target.value)}
        />
      </div>

      {errorList.length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-8 border-l-2 border-[#9b2c1c] bg-[#f7e9e6] p-5"
        >
          <p className="font-semibold text-[#7d2416]">
            {errorList.length === 1
              ? "One thing needs a look before this can be sent."
              : `${errorList.length} things need a look before this can be sent.`}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-[#7d2416]">
            {errorList.map(([key, message]) => (
              <li key={key}>
                <a href={`#${key}`} className="underline underline-offset-2">
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Who you are ───────────────────────────────────────────────── */}
      <fieldset className="border-t border-rule pt-8">
        <legend className="sr-only">Your name</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          <Text
            id="first_name"
            label="First name"
            value={data.first_name}
            error={errors.first_name}
            autoComplete="given-name"
            onChange={(v) => set("first_name", v)}
            onBlur={() => blur("first_name")}
            required
          />
          <Text
            id="last_name"
            label="Last name"
            value={data.last_name}
            error={errors.last_name}
            autoComplete="family-name"
            onChange={(v) => set("last_name", v)}
            onBlur={() => blur("last_name")}
            required
          />
        </div>
      </fieldset>

      {/* ── How to reach you ──────────────────────────────────────────── */}
      <fieldset className="mt-12 border-t border-rule pt-8">
        <legend className="field-label mb-4 p-0">
          How would you like to hear back? <Req />
        </legend>
        <div
          role="radiogroup"
          aria-labelledby="preferred_contact_method_label"
          aria-describedby={errors.preferred_contact_method ? "preferred_contact_method_error" : undefined}
          className="grid gap-px bg-rule sm:grid-cols-3"
        >
          <span id="preferred_contact_method_label" className="sr-only">
            Preferred contact method
          </span>
          {CONTACT_METHODS.map((m) => {
            const active = data.preferred_contact_method === m.value;
            return (
              <label
                key={m.value}
                className={`flex cursor-pointer flex-col justify-center px-5 py-5 transition-colors ${
                  active ? "bg-clay-deep text-paper-warm" : "bg-paper hover:bg-paper-deep"
                }`}
              >
                <input
                  id={active ? "preferred_contact_method" : undefined}
                  type="radio"
                  name="preferred_contact_method"
                  value={m.value}
                  checked={active}
                  onChange={() => {
                    set("preferred_contact_method", m.value);
                    track("contact_method_selected", { contact_method: m.value });
                  }}
                  className="sr-only"
                />
                <span className="font-display text-xl">{m.label}</span>
                <span className={`mt-1 text-sm ${active ? "text-paper-warm/80" : "text-ink-faint"}`}>
                  {m.note}
                </span>
              </label>
            );
          })}
        </div>
        {errors.preferred_contact_method && (
          <p id="preferred_contact_method_error" className="mt-2 text-sm text-[#9b2c1c]">
            {errors.preferred_contact_method}
          </p>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <Text
            id="phone"
            label="Phone"
            type="tel"
            inputMode="tel"
            value={data.phone}
            error={errors.phone}
            autoComplete="tel"
            hint={need.phone ? "We will use this one." : "Optional."}
            onChange={(v) => set("phone", v)}
            onBlur={() => blur("phone")}
            required={need.phone}
          />
          <Text
            id="email"
            label="Email"
            type="email"
            inputMode="email"
            value={data.email}
            error={errors.email}
            autoComplete="email"
            hint={need.email ? "We will use this one." : "Optional."}
            onChange={(v) => set("email", v)}
            onBlur={() => blur("email")}
            required={need.email}
          />
        </div>
      </fieldset>

      {/* ── About the visit ───────────────────────────────────────────── */}
      <fieldset className="mt-12 border-t border-rule pt-8">
        <legend className="field-label mb-4 p-0">
          Have you been seen here before? <Req />
        </legend>
        <div role="radiogroup" className="flex flex-col gap-3 sm:flex-row">
          {PATIENT_STATUS.map((s) => {
            const active = data.patient_status === s.value;
            return (
              <label
                key={s.value}
                className={`flex min-h-[3rem] cursor-pointer items-center border px-5 py-3 transition-colors ${
                  active
                    ? "border-clay-deep bg-clay-wash text-ink"
                    : "border-rule hover:border-ink-faint"
                }`}
              >
                <input
                  id={active ? "patient_status" : undefined}
                  type="radio"
                  name="patient_status"
                  value={s.value}
                  checked={active}
                  onChange={() => set("patient_status", s.value)}
                  className="sr-only"
                />
                {s.label}
              </label>
            );
          })}
        </div>
        {errors.patient_status && (
          <p className="mt-2 text-sm text-[#9b2c1c]">{errors.patient_status}</p>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <Select
            id="preferred_day"
            label="Preferred day"
            hint="Optional. The office is closed Thursdays."
            value={data.preferred_day}
            error={errors.preferred_day}
            options={OPEN_DAYS}
            onChange={(v) => set("preferred_day", v)}
          />
          <Select
            id="preferred_time"
            label="Preferred time"
            hint="Optional. Closed between noon and 1:45."
            value={data.preferred_time}
            error={errors.preferred_time}
            options={TIME_WINDOWS}
            onChange={(v) => set("preferred_time", v)}
          />
        </div>

        <div className="mt-8">
          <label htmlFor="message" className="field-label">
            Anything the office should know
          </label>
          <p id="message_hint" className="mb-2 text-sm text-ink-faint">
            Optional — scheduling notes are all that is needed here. Please do not include
            medical history, insurance numbers, or other sensitive personal information in
            this form. Bring it to your visit instead.
          </p>
          <textarea
            id="message"
            name="message"
            rows={4}
            maxLength={1500}
            value={data.message}
            aria-describedby="message_hint"
            aria-invalid={errors.message ? true : undefined}
            onChange={(e) => set("message", e.target.value)}
            onBlur={() => blur("message")}
            className={`field resize-y ${errors.message ? "field-invalid" : ""}`}
          />
          {errors.message && <p className="mt-2 text-sm text-[#9b2c1c]">{errors.message}</p>}
        </div>
      </fieldset>

      {/* ── Send ──────────────────────────────────────────────────────── */}
      <div className="mt-12 border-t border-rule pt-8">
        {status.kind === "failed" && (
          <div role="alert" className="mb-6 border-l-2 border-[#9b2c1c] bg-[#f7e9e6] p-5">
            <p className="font-semibold text-[#7d2416]">
              {status.reason === "too_many"
                ? "That is a few requests in a short space of time."
                : status.reason === "in_progress"
                  ? "That request is already being sent."
                  : "This did not go through."}
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              {status.reason === "too_many" ? (
                <>Give it a few minutes, or call the office on{" "}
                  <a href={business.phone.href} className="underline underline-offset-2">
                    {business.phone.display}
                  </a>.
                </>
              ) : status.reason === "in_progress" ? (
                <>Hold on a moment — no need to send it twice.</>
              ) : (
                <>
                  Nothing was lost. Press send again, or call the office on{" "}
                  <a href={business.phone.href} className="underline underline-offset-2">
                    {business.phone.display}
                  </a>{" "}
                  and they will take it down over the phone.
                </>
              )}
            </p>
            {status.correlationId && (
              <p className="mt-2 text-xs text-ink-faint">Reference {status.correlationId}</p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <button type="submit" disabled={sending} className="btn btn-primary disabled:opacity-60">
            {sending ? "Sending…" : status.kind === "failed" ? "Try again" : "Send this request"}
          </button>
          <p className="text-sm text-ink-faint">
            Or call{" "}
            <a
              href={business.phone.href}
              onClick={() => track("call_tapped")}
              className="text-ink underline underline-offset-2"
            >
              {formatPhone(business.phone.e164)}
            </a>
          </p>
        </div>

        <p aria-live="polite" className="sr-only">
          {sending ? "Sending your request" : ""}
        </p>
      </div>
    </form>
  );
}

/* ── Field primitives ─────────────────────────────────────────────────── */

function Req() {
  return (
    <span className="text-clay-deep" aria-hidden>
      *
    </span>
  );
}

function Text({
  id,
  label,
  value,
  error,
  hint,
  type = "text",
  inputMode,
  autoComplete,
  required,
  onChange,
  onBlur,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  hint?: string;
  type?: string;
  inputMode?: "tel" | "email" | "text";
  autoComplete?: string;
  required?: boolean;
  onChange: (v: string) => void;
  onBlur: () => void;
}) {
  const describedBy = [hint ? `${id}_hint` : null, error ? `${id}_error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {required && <Req />}
      </label>
      {hint && (
        <p id={`${id}_hint`} className="mb-1 text-sm text-ink-faint">
          {hint}
        </p>
      )}
      <input
        id={id}
        name={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={`field ${error ? "field-invalid" : ""}`}
      />
      {error && (
        <p id={`${id}_error`} className="mt-2 text-sm text-[#9b2c1c]">
          {error}
        </p>
      )}
    </div>
  );
}

function Select({
  id,
  label,
  hint,
  value,
  error,
  options,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  error?: string;
  options: readonly { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {hint && (
        <p id={`${id}_hint`} className="mb-1 text-sm text-ink-faint">
          {hint}
        </p>
      )}
      <select
        id={id}
        name={id}
        value={value}
        aria-describedby={hint ? `${id}_hint` : undefined}
        aria-invalid={error ? true : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`field ${error ? "field-invalid" : ""}`}
      >
        {options.map((o) => (
          <option key={o.value || "none"} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-2 text-sm text-[#9b2c1c]">{error}</p>}
    </div>
  );
}
