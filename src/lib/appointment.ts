/**
 * The appointment-request schema — imported by both the form and the API
 * route, so client-side and server-side validation cannot drift apart.
 *
 * Field names are snake_case and flat so they map onto GoHighLevel contact and
 * opportunity fields without a translation layer.
 *
 * What is deliberately NOT collected: date of birth, insurance member ids,
 * social security numbers, medications, diagnoses, or any description of a
 * medical condition. This is a marketing site, not a patient portal, and it
 * makes no HIPAA claim. The optional message field is for scheduling notes,
 * and the form says so next to it.
 */

export const CONTACT_METHODS = [
  { value: "call", label: "Call me", note: "Fastest, during office hours." },
  { value: "text", label: "Text me", note: "Good if you cannot take a call at work." },
  { value: "email", label: "Email me", note: "No rush, and nothing to answer live." },
] as const;

export const PATIENT_STATUS = [
  { value: "new", label: "I'm a new patient" },
  { value: "existing", label: "I've been seen here before" },
] as const;

export const TIME_WINDOWS = [
  { value: "", label: "No preference" },
  { value: "morning", label: "Morning (8:00 – 12:00)" },
  { value: "afternoon", label: "Afternoon (1:45 – 6:00)" },
] as const;

/** Days the office is open, for the preferred-day control. Derived from the
 *  same hours table the rest of the site renders. */
export const OPEN_DAYS = [
  { value: "", label: "No preference" },
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday (mornings only)" },
  { value: "wednesday", label: "Wednesday" },
  { value: "friday", label: "Friday" },
] as const;

export type AppointmentRequest = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  preferred_contact_method: string;
  patient_status: string;
  preferred_day: string;
  preferred_time: string;
  message: string;

  /** Attribution — hidden, populated by the client from the URL and referrer. */
  source_page: string;
  referrer: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;

  /** Stable per-visit id, used server-side to collapse duplicate POSTs. */
  submission_id: string;
  /** Epoch ms when the form was opened — a bot-timing heuristic. */
  started_at: number;
  /** Honeypot. Hidden from people, visible to anything reading the DOM. */
  clinic_website: string;
};

export const emptyRequest: AppointmentRequest = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  preferred_contact_method: "",
  patient_status: "",
  preferred_day: "",
  preferred_time: "",
  message: "",
  source_page: "",
  referrer: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  submission_id: "",
  started_at: 0,
  clinic_website: "",
};

export type Errors = Partial<Record<keyof AppointmentRequest, string>>;

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const digits = (v: string) => v.replace(/\D/g, "");

/**
 * Validation.
 *
 * The conditional rule is the heart of it: whichever way someone asks to be
 * contacted, that channel becomes required. Choosing "text me" and leaving no
 * number strands the office; choosing "email me" and leaving no address does
 * the same. Everything else stays optional so the form stays short.
 */
export function validateRequest(data: AppointmentRequest): Errors {
  const e: Errors = {};

  if (!data.first_name.trim()) e.first_name = "Please tell us your first name.";
  if (!data.last_name.trim()) e.last_name = "Please add a last name.";

  if (!CONTACT_METHODS.some((m) => m.value === data.preferred_contact_method)) {
    e.preferred_contact_method = "Let us know how you would like to hear back.";
  }

  if (!PATIENT_STATUS.some((s) => s.value === data.patient_status)) {
    e.patient_status = "Let us know whether you have been seen here before.";
  }

  const wantsPhone =
    data.preferred_contact_method === "call" || data.preferred_contact_method === "text";
  const wantsEmail = data.preferred_contact_method === "email";

  const phoneDigits = digits(data.phone);
  if (data.phone.trim() && (phoneDigits.length < 10 || phoneDigits.length > 15)) {
    e.phone = "That number looks incomplete — we need all ten digits.";
  } else if (wantsPhone && !data.phone.trim()) {
    e.phone =
      data.preferred_contact_method === "text"
        ? "We will need a mobile number to text you."
        : "We will need a number to call you on.";
  }

  if (data.email.trim() && !isEmail(data.email)) {
    e.email = "That email address does not look quite right — worth a second look.";
  } else if (wantsEmail && !data.email.trim()) {
    e.email = "We will need an email address to reply to.";
  }

  if (data.preferred_day && !OPEN_DAYS.some((d) => d.value === data.preferred_day)) {
    e.preferred_day = "Please choose one of the days the office is open.";
  }
  if (data.preferred_time && !TIME_WINDOWS.some((t) => t.value === data.preferred_time)) {
    e.preferred_time = "Please choose one of the listed times.";
  }
  // The office is closed every afternoon on Tuesday.
  if (data.preferred_day === "tuesday" && data.preferred_time === "afternoon") {
    e.preferred_time = "The office closes at noon on Tuesdays — try a morning, or another day.";
  }

  if (data.message.length > 1500) {
    e.message = "That is a little long for this box — the rest is better said on the phone.";
  }

  return e;
}

/* ── Normalisation ────────────────────────────────────────────────────────
   Applied on the server before anything is validated or forwarded. The
   browser's version of these values is never trusted.                      */

const collapse = (v: string) => v.replace(/\s+/g, " ").trim();

/** Ten digits become +1XXXXXXXXXX; eleven beginning with 1, the same. Longer
 *  international numbers pass through with a leading +. Anything else is
 *  returned trimmed so the validator can reject it rather than a bad value
 *  reaching the CRM. */
export function normalisePhone(raw: string): string {
  const d = digits(raw);
  if (!d) return "";
  if (d.length === 10) return `+1${d}`;
  if (d.length === 11 && d.startsWith("1")) return `+${d}`;
  if (d.length > 11 && d.length <= 15) return `+${d}`;
  return collapse(raw);
}

/** Title-cases a name that was typed in one case, and leaves mixed-case names
 *  (McKay, DeVore-Meehan) exactly as the person wrote them. Exported so the
 *  confirmation screen greets someone the same way the server recorded them,
 *  rather than echoing "marisol" back at them. */
export function tidyName(raw: string): string {
  const v = collapse(raw).slice(0, 80);
  if (!v) return v;
  // Only touch a name typed entirely in one case — someone who typed "marisol"
  // or "ORTEGA" was not making a statement about capitalisation. A name with
  // deliberate internal case (McKay, DeVore-Meehan, van Dijk) is left alone.
  const uniform = v === v.toLowerCase() || v === v.toUpperCase();
  if (!uniform) return v;
  return v
    .toLowerCase()
    .replace(/(^|[\s'-])([a-z])/g, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
}

export function normaliseRequest(data: AppointmentRequest): AppointmentRequest {
  return {
    ...data,
    first_name: tidyName(data.first_name),
    last_name: tidyName(data.last_name),
    email: collapse(data.email).toLowerCase().slice(0, 254),
    phone: normalisePhone(data.phone),
    preferred_contact_method: data.preferred_contact_method.trim().slice(0, 20),
    patient_status: data.patient_status.trim().slice(0, 20),
    preferred_day: data.preferred_day.trim().slice(0, 20),
    preferred_time: data.preferred_time.trim().slice(0, 20),
    // Line breaks are meaningful, so only the ends are trimmed.
    message: data.message.replace(/\r\n/g, "\n").trim().slice(0, 1500),
    source_page: collapse(data.source_page).slice(0, 500),
    referrer: collapse(data.referrer).slice(0, 500),
    utm_source: collapse(data.utm_source).slice(0, 120),
    utm_medium: collapse(data.utm_medium).slice(0, 120),
    utm_campaign: collapse(data.utm_campaign).slice(0, 120),
    utm_content: collapse(data.utm_content).slice(0, 120),
    submission_id: collapse(data.submission_id).slice(0, 64),
    clinic_website: collapse(data.clinic_website).slice(0, 200),
  };
}

/** How the office will get back in touch, phrased for the confirmation screen. */
export function replyPromise(data: AppointmentRequest): string {
  switch (data.preferred_contact_method) {
    case "call":
      return `The office will call you on ${data.phone ? formatPhone(data.phone) : "the number you gave"}.`;
    case "text":
      return `The office will text ${data.phone ? formatPhone(data.phone) : "the number you gave"}.`;
    case "email":
      return `The office will email ${data.email || "the address you gave"}.`;
    default:
      return "The office will be in touch.";
  }
}

/** +16239793998 → (623) 979-3998, for display back to the visitor. */
export function formatPhone(e164: string): string {
  const d = digits(e164);
  const ten = d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
  if (ten.length !== 10) return e164;
  return `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
}
