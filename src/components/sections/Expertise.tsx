import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import styles from "./Expertise.module.css";

const services: { index: string; label: string; icon: IconName; title: string; text: string; points: string[]; cta: string }[] = [
  {
    index: "01",
    label: "Product",
    icon: "layers",
    title: "Digital Products & SaaS Platforms",
    text: "From first concept to scalable product. We build web and mobile experiences around real user needs.",
    points: ["Custom web applications", "Mobile apps", "SaaS platforms"],
    cta: "Discuss a product",
  },
  {
    index: "02",
    label: "Enterprise",
    icon: "grid",
    title: "Business Systems & Automation",
    text: "Custom platforms that connect teams, data and workflows — reducing friction across your organisation.",
    points: ["Internal management systems", "Process automation", "Software integrations"],
    cta: "Discuss a business system",
  },
  {
    index: "03",
    label: "Intelligence",
    icon: "sparkle",
    title: "AI & Data-Driven Experiences",
    text: "Make better decisions with intelligent workflows, practical AI integrations and actionable analytics.",
    points: ["AI-powered solutions", "Data analytics & BI", "Decision dashboards"],
    cta: "Discuss AI & data",
  },
];

export function Expertise() {
  return (
    <section id="expertise" className="section section--white" aria-labelledby="expertise-title">
      <div className="container">
        <SectionHeading
          id="expertise-title"
          eyebrow="What we do"
          title={
            <>
              Technology with <span className="muted">a business purpose.</span>
            </>
          }
          intro="We combine product thinking, thoughtful design and reliable engineering to solve problems that matter to your organisation."
        />
        <ul className={styles.grid}>
          {services.map((s) => (
            <li key={s.index} className={styles.card}>
              <div className={styles.top}>
                <span className={styles.icon}>
                  <Icon name={s.icon} size={22} />
                </span>
                <span className={styles.label}>
                  {s.index} — {s.label}
                </span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul className={styles.points}>
                {s.points.map((p) => (
                  <li key={p}>
                    <Icon name="check" size={16} />
                    {p}
                  </li>
                ))}
              </ul>
              <Link href="#contact" className={`text-link ${styles.cta}`}>
                {s.cta} <Icon name="arrowUpRight" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
