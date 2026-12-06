// Server-only module: imported exclusively by the /api/contact route handler.
import type { ContactData } from "./contact-schema";

interface EmailConfig {
  apiKey: string;
  to: string;
  from: string;
}

export function getEmailConfig(): EmailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  return apiKey && to && from ? { apiKey, to, from } : null;
}

export function isEmailConfigured() {
  return getEmailConfig() !== null;
}

function formatEnquiry(d: ContactData) {
  const line = (label: string, value: string) => `${label}: ${value || "—"}`;
  return [
    "New project enquiry from the ORVYN website",
    "",
    line("Name", d.name),
    line("Email", d.email),
    line("Company", d.company),
    line("Service", d.service),
    line("Budget", d.budget),
    line("Timeline", d.timeline),
    "",
    "Project description:",
    d.message,
    "",
    "—",
    "The visitor agreed to the processing of these details to answer the enquiry.",
  ].join("\n");
}

/** Sends the enquiry to the studio inbox via the Resend REST API (plain text only, no HTML rendering). */
export async function sendEnquiry(config: EmailConfig, data: ContactData): Promise<void> {
  const subject = `Project enquiry: ${data.name}${data.company ? ` (${data.company})` : ""}`.slice(0, 180);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.from,
      to: [config.to],
      reply_to: data.email,
      subject,
      text: formatEnquiry(data),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    // Log status and provider message server-side only; never forwarded to the visitor.
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend responded ${res.status}: ${detail.slice(0, 300)}`);
  }
}
