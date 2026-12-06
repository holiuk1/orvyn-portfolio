"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import {
  budgetOptions,
  contactSchema,
  fieldErrors,
  serviceOptions,
  timelineOptions,
  type ContactField,
} from "@/lib/contact-schema";
import { Icon } from "@/components/ui/Icon";
import styles from "./Contact.module.css";

type Status = "idle" | "submitting" | "success" | "error";
type Errors = Partial<Record<ContactField, string>>;

function readForm(form: HTMLFormElement) {
  const fd = new FormData(form);
  const str = (k: string) => String(fd.get(k) ?? "");
  return {
    name: str("name"),
    email: str("email"),
    company: str("company"),
    service: str("service"),
    budget: str("budget"),
    timeline: str("timeline"),
    message: str("message"),
    consent: fd.get("consent") === "on",
  };
}

export function ContactForm({ configured }: { configured: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [serverMessage, setServerMessage] = useState("");
  const [startedAt] = useState(() => Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  const focusFirstError = (errs: Errors) => {
    const first = Object.keys(errs)[0];
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  // Re-validate a single field after the visitor leaves it, once it has an error.
  const onBlur = (field: ContactField) => {
    if (!errors[field] || !formRef.current) return;
    const result = contactSchema.safeParse(readForm(formRef.current));
    const next = result.success ? {} : fieldErrors(result.error);
    setErrors((prev) => ({ ...prev, [field]: next[field] }));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const form = e.currentTarget;
    const values = readForm(form);

    const result = contactSchema.safeParse(values);
    if (!result.success) {
      const errs = fieldErrors(result.error);
      setErrors(errs);
      setStatus("idle");
      focusFirstError(errs);
      return;
    }

    setErrors({});
    setStatus("submitting");
    setServerMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          website: String(new FormData(form).get("website") ?? ""),
          elapsedMs: Date.now() - startedAt,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fieldErrors?: Errors };
      if (res.ok && data.ok) {
        setStatus("success");
        form.reset();
        return;
      }
      if (data.fieldErrors) {
        setErrors(data.fieldErrors);
        focusFirstError(data.fieldErrors);
      }
      setServerMessage(data.error ?? "Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setServerMessage("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className={styles.success} role="status" aria-live="polite">
        <span className={styles.successIcon}>
          <Icon name="check" size={26} />
        </span>
        <h3>Thank you — your message is on its way.</h3>
        <p>We’ll review your project and reply to the email you provided, typically within 2 business days.</p>
        <button type="button" className="btn btn--secondary btn--sm" onClick={() => setStatus("idle")}>
          Send another message
        </button>
      </div>
    );
  }

  const describe = (f: ContactField) => (errors[f] ? `${f}-error` : undefined);
  const err = (f: ContactField) =>
    errors[f] ? (
      <p id={`${f}-error`} className={styles.error}>
        {errors[f]}
      </p>
    ) : null;
  const submitting = status === "submitting";

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate aria-describedby={configured ? undefined : "form-unavailable"}>
      {!configured && (
        <p id="form-unavailable" className={styles.notice} role="note">
          The contact form is not connected to an email service yet, so messages cannot be sent from this deployment.
        </p>
      )}

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="name">
            Name <span aria-hidden="true">*</span>
          </label>
          <input id="name" name="name" autoComplete="name" required maxLength={100} aria-invalid={!!errors.name} aria-describedby={describe("name")} onBlur={() => onBlur("name")} />
          {err("name")}
        </div>
        <div className={styles.field}>
          <label htmlFor="email">
            Business email <span aria-hidden="true">*</span>
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} aria-invalid={!!errors.email} aria-describedby={describe("email")} onBlur={() => onBlur("email")} />
          {err("email")}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="company">Company</label>
          <input id="company" name="company" autoComplete="organization" maxLength={120} aria-invalid={!!errors.company} aria-describedby={describe("company")} />
          {err("company")}
        </div>
        <div className={styles.field}>
          <label htmlFor="service">Type of service</label>
          <select id="service" name="service" defaultValue="">
            <option value="">Select…</option>
            {serviceOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="budget">Project budget</label>
          <select id="budget" name="budget" defaultValue="">
            <option value="">Select…</option>
            {budgetOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="timeline">Desired timeline</label>
          <select id="timeline" name="timeline" defaultValue="">
            <option value="">Select…</option>
            {timelineOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="message">
          Project description <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          maxLength={5000}
          placeholder="What are you building, who is it for, and what does success look like?"
          aria-invalid={!!errors.message}
          aria-describedby={describe("message")}
          onBlur={() => onBlur("message")}
        />
        {err("message")}
      </div>

      {/* Honeypot: hidden from people and assistive tech, often filled by bots. */}
      <div className={styles.hp} aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.consent}>
        <input id="consent" name="consent" type="checkbox" required aria-invalid={!!errors.consent} aria-describedby={describe("consent")} onChange={() => errors.consent && onBlur("consent")} />
        <label htmlFor="consent">
          I agree that ORVYN may use my details to respond to this enquiry. More in the{" "}
          <Link href="/privacy">Privacy Policy</Link>. <span aria-hidden="true">*</span>
        </label>
      </div>
      {err("consent")}

      <div className={styles.submitRow}>
        <button type="submit" className="btn btn--primary" disabled={submitting || !configured} aria-disabled={submitting || !configured}>
          {submitting ? (
            <>
              <span className={styles.spinner} aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              Send enquiry <Icon name="arrowUpRight" />
            </>
          )}
        </button>
        <span className={styles.required}>* Required</span>
      </div>

      <div role="status" aria-live="polite" className={styles.statusRegion}>
        {status === "error" && serverMessage ? <p className={styles.formError}>{serverMessage}</p> : null}
      </div>
    </form>
  );
}
