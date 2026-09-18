/**
 * Request protection for the public appointment endpoint.
 *
 * These caches live in the process. On a single long-running server that is
 * exactly right; on serverless they are per-instance and therefore best
 * effort, which is why the CRM side de-duplicates as well — GoHighLevel
 * upserts contacts on email and phone, and the webhook payload carries a
 * dedupe_key. Swap the maps for Redis if this ever runs across many
 * instances; the call signatures below are what the rest of the code depends
 * on, not the storage.
 */

type Bucket = { count: number; resetAt: number };

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX = 5; // requests per IP per window
const IDEMPOTENCY_TTL_MS = 30 * 60 * 1000;
const MAX_ENTRIES = 5_000;

const rateBuckets = new Map<string, Bucket>();
const submissions = new Map<string, { at: number; status: number; body: unknown }>();
const inFlight = new Set<string>();

/** Cheap sweep so neither map can grow without bound. */
function prune<T>(map: Map<string, T>, isStale: (v: T) => boolean) {
  if (map.size < MAX_ENTRIES) return;
  for (const [k, v] of map) if (isStale(v)) map.delete(k);
  if (map.size >= MAX_ENTRIES) {
    const drop = Math.floor(map.size / 3);
    let n = 0;
    for (const k of map.keys()) {
      map.delete(k);
      if (++n >= drop) break;
    }
  }
}

export function rateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  prune(rateBuckets, (b) => b.resetAt < now);

  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  bucket.count += 1;
  if (bucket.count > RATE_MAX) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

/** A previously completed request with this id, if we still remember it. */
export function recallSubmission(id: string) {
  if (!id) return null;
  const hit = submissions.get(id);
  if (!hit) return null;
  if (Date.now() - hit.at > IDEMPOTENCY_TTL_MS) {
    submissions.delete(id);
    return null;
  }
  return hit;
}

export function rememberSubmission(id: string, status: number, body: unknown) {
  if (!id) return;
  const now = Date.now();
  prune(submissions, (s) => now - s.at > IDEMPOTENCY_TTL_MS);
  submissions.set(id, { at: now, status, body });
}

/** Guards two identical POSTs landing at once — a double tap, or a browser
 *  retrying a request it believes stalled. */
export function claimInFlight(id: string): boolean {
  if (!id || inFlight.has(id)) return false;
  inFlight.add(id);
  return true;
}

export function releaseInFlight(id: string) {
  inFlight.delete(id);
}

/** A failure must be retryable immediately with the same id, so it is never
 *  left in the remembered set. */
export function forgetSubmission(id: string) {
  submissions.delete(id);
}

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

/** Minimum time between opening the form and submitting it. A person filling
 *  in a name, a number and two choices cannot beat this; a script posts at
 *  once. An absent timestamp is not punished — it just fails the heuristic
 *  open, and the honeypot still applies. */
const MIN_ELAPSED_MS = 3_500;

export function looksAutomated(startedAt: number, honeypot: string): string | null {
  if (honeypot.trim()) return "honeypot";
  if (!startedAt || !Number.isFinite(startedAt)) return null;
  const elapsed = Date.now() - startedAt;
  if (elapsed < 0) return "clock_skew";
  if (elapsed < MIN_ELAPSED_MS) return "too_fast";
  return null;
}
