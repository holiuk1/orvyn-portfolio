import Link from "next/link";
import { site } from "@/content/site";
import { Icon } from "@/components/ui/Icon";
import { SystemsVisual } from "./SystemsVisual";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <p className="eyebrow">Independent software studio · Europe</p>
          <h1 id="hero-title" className={styles.title}>
            We build software <br className={styles.br} />
            <span className="muted">that moves business</span> <br className={styles.br} />
            forward.
          </h1>
          <p className={`lead ${styles.lead}`}>
            From complex internal platforms to elegant digital products. We turn ambitious ideas into software people love
            to use.
          </p>
          <div className={styles.actions}>
            <Link href="#contact" className="btn btn--primary">
              Discuss your project <Icon name="arrowUpRight" />
            </Link>
            <Link href="#work" className="text-link">
              Explore our work <Icon name="arrowDown" />
            </Link>
          </div>
          <p className={styles.availability}>
            <span className="status-dot" aria-hidden="true" />
            {site.availability.label}
            <span aria-hidden="true" className={styles.sep}>
              ·
            </span>
            {site.availability.region}
          </p>
        </div>
        <SystemsVisual />
      </div>
    </section>
  );
}
