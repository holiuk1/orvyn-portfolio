import { z } from "zod";

export const serviceOptions = [
  "Enterprise software",
  "Custom web application",
  "Mobile application",
  "SaaS platform",
  "Process automation",
  "AI-powered solution",
  "Data analytics & BI",
  "Internal management system",
  "Software integration",
  "Not sure yet",
] as const;
export const budgetOptions = ["Under €25k", "€25k – €75k", "€75k – €150k", "Over €150k", "Not sure yet"] as const;
export const timelineOptions = ["As soon as possible", "Within 3 months", "3 – 6 months", "6+ months", "Flexible"] as const;

const singleLine = (s: string) => !/[\r\n]/.test(s);
const optionalChoice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.union([z.enum(values), z.literal("")]).optional().default("");

/** Shared by the browser form and the API route; the server never trusts the client result. */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100, "Please keep your name under 100 characters.")
    .refine(singleLine, "Please use a single line."),
  email: z
    .string()
    .trim()
    .max(200, "Please use a shorter email address.")
    .pipe(z.email("Please enter a valid business email.")),
  company: z
    .string()
    .trim()
    .max(120, "Please keep the company name under 120 characters.")
    .refine(singleLine, "Please use a single line.")
    .optional()
    .default(""),
  service: optionalChoice(serviceOptions),
  budget: optionalChoice(budgetOptions),
  timeline: optionalChoice(timelineOptions),
  message: z
    .string()
    .trim()
    .min(20, "Please describe your project in at least 20 characters.")
    .max(5000, "Please keep the description under 5,000 characters."),
  consent: z.literal(true, "Please confirm so we can respond to your enquiry."),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
export type ContactField = keyof ContactInput;

/** Flattens Zod issues into one message per field. */
export function fieldErrors(error: z.ZodError): Partial<Record<ContactField, string>> {
  const out: Partial<Record<ContactField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as ContactField | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
