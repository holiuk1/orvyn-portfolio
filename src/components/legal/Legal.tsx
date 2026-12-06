import type { ReactNode } from "react";
import { legalIsComplete } from "@/content/legal";
import styles from "./Legal.module.css";

/** Renders a value from content/legal.ts, or a clearly marked placeholder while it is missing. */
export function Field({ value, label }: { value: string | null; label: string }) {
  return value ? <>{value}</> : <mark className={styles.placeholder}>[To be completed: {label}]</mark>;
}

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <article className={`container ${styles.page}`}>
      {!legalIsComplete && (
        <div className={styles.draft} role="note">
          <strong>Draft — not ready for publication.</strong> Highlighted fields must be completed with the company’s
          details in <code>src/content/legal.ts</code>, and the full text reviewed by a qualified lawyer before launch.
        </div>
      )}
      <p className="eyebrow">Legal</p>
      <h1>{title}</h1>
      <p className={styles.intro}>{intro}</p>
      <div className={styles.body}>{children}</div>
    </article>
  );
}
