import assert from "node:assert/strict";
import { test } from "node:test";
import { contactSchema, fieldErrors } from "./contact-schema.ts";

const valid = {
  name: "Anna Schmidt",
  email: "anna@example.com",
  company: "Example GmbH",
  service: "SaaS platform",
  budget: "",
  timeline: "Flexible",
  message: "We need a customer portal connected to our ERP system.",
  consent: true,
};

test("accepts a complete valid enquiry and trims input", () => {
  const r = contactSchema.safeParse({ ...valid, name: "  Anna Schmidt  " });
  assert.ok(r.success);
  assert.equal(r.data.name, "Anna Schmidt");
});

test("optional fields may be omitted", () => {
  const r = contactSchema.safeParse({ name: valid.name, email: valid.email, message: valid.message, consent: true });
  assert.ok(r.success);
  assert.equal(r.data.company, "");
});

test("rejects missing required fields with field messages", () => {
  const r = contactSchema.safeParse({ name: "", email: "nope", message: "short", consent: false });
  assert.ok(!r.success);
  const errs = fieldErrors(r.error);
  assert.ok(errs.name && errs.email && errs.message && errs.consent);
});

test("rejects header-injection attempts in single-line fields", () => {
  const r = contactSchema.safeParse({ ...valid, name: "Anna\r\nBcc: x@evil.test" });
  assert.ok(!r.success);
});

test("rejects values outside the allowed option lists", () => {
  assert.ok(!contactSchema.safeParse({ ...valid, budget: "a lot" }).success);
});

test("rejects oversized messages", () => {
  assert.ok(!contactSchema.safeParse({ ...valid, message: "x".repeat(5001) }).success);
});
