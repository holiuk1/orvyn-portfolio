import Link from "next/link";
import styles from "./Logo.module.css";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className={`${styles.logo} ${inverted ? styles.inverted : ""}`} aria-label="ORVYN — home">
      <span className={styles.mark} aria-hidden="true">
        <svg viewBox="0 0 32 32" width="30" height="30">
          <rect width="32" height="32" rx="9" fill="currentColor" />
          <circle cx="16" cy="16" r="7" fill="none" stroke="var(--logo-fg)" strokeWidth="3" />
          <circle cx="22.5" cy="9.5" r="2.2" fill="var(--logo-accent)" />
        </svg>
      </span>
      <span className={styles.word}>ORVYN</span>
    </Link>
  );
}
