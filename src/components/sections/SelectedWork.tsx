import Link from "next/link";
import { products } from "@/content/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { ShowcaseVideo } from "@/components/video/ShowcaseVideo";
import styles from "./SelectedWork.module.css";

export function SelectedWork() {
  return (
    <section id="work" className="section section--white" aria-labelledby="work-title">
      <div className="container">
        <SectionHeading
          id="work-title"
          eyebrow="Selected work"
          title={
            <>
              Selected work. <span className="muted">Built to move business forward.</span>
            </>
          }
          intro="A selection of digital products designed to solve complex business challenges."
        />
        <ul className={styles.grid}>
          {products.map((p) => (
            <li key={p.slug} className={styles.card}>
              <ShowcaseVideo slug={p.slug} name={p.name} />
              <div className={styles.body}>
                <p className={styles.meta}>
                  <span>{p.index}</span>
                  {p.category}
                </p>
                <h3 className={styles.name}>
                  <Link href={`/products/${p.slug}`}>{p.name}</Link>
                </h3>
                <p className={styles.tagline}>{p.tagline}</p>
                <div className={styles.foot}>
                  <span className={styles.label}>Concept product</span>
                  <Link href={`/products/${p.slug}`} className="text-link" aria-label={`View the ${p.name} product concept`}>
                    View concept <Icon name="arrowRight" />
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
