import styles from "./TrustStrip.module.css";

const stages = ["Strategy", "Design", "Engineering", "Evolution"];

export function TrustStrip() {
  return (
    <section className={styles.strip} aria-label="How we partner">
      <div className={`container ${styles.inner}`}>
        <p className={styles.label}>One partner, end to end</p>
        <ul className={styles.stages}>
          {stages.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className={styles.label}>Built around your business</p>
      </div>
    </section>
  );
}
