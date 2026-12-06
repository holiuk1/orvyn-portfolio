import { contactSchema, fieldErrors } from "@/lib/contact-schema";
import { getEmailConfig, sendEnquiry } from "@/lib/email";
import { createRateLimiter } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 16_000;
const MIN_FILL_MS = 2_500; // humans need more than a couple of seconds to fill the form
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60_000 });

const json = (status: number, body: Record<string, unknown>, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

// Same-origin only: blocks cross-site form abuse. Requests without Origin (non-browser) pass to the other checks.
function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return json(403, { ok: false, error: "Forbidden." });
  }
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return json(415, { ok: false, error: "Unsupported request." });
  }

  const config = getEmailConfig();
  if (!config) {
    return json(503, { ok: false, error: "The contact form is not configured yet. Please try again later." });
  }

  const rate = limiter(clientIp(req));
  if (!rate.ok) {
    return json(
      429,
      { ok: false, error: "Too many requests. Please wait a few minutes and try again." },
      { "Retry-After": String(rate.retryAfterSec) },
    );
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json(413, { ok: false, error: "Your message is too long." });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: "Invalid request." });
  }

  // Spam traps: hidden honeypot field and implausibly fast submissions.
  // Answer with success so bots get no signal, but send nothing.
  const elapsed = typeof body.elapsedMs === "number" ? body.elapsedMs : 0;
  if ((typeof body.website === "string" && body.website.length > 0) || elapsed < MIN_FILL_MS) {
    return json(200, { ok: true });
  }

  const result = contactSchema.safeParse(body);
  if (!result.success) {
    return json(400, { ok: false, error: "Please check the highlighted fields.", fieldErrors: fieldErrors(result.error) });
  }

  try {
    await sendEnquiry(config, result.data);
  } catch (err) {
    console.error("[contact] delivery failed:", err instanceof Error ? err.message : err);
    return json(502, { ok: false, error: "We couldn't send your message right now. Please try again later." });
  }

  return json(200, { ok: true });
}
