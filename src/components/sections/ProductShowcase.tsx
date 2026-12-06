"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Product } from "@/content/products";
import { ProductDemo } from "@/components/demos/ProductDemo";
import { Icon } from "@/components/ui/Icon";
import styles from "./Products.module.css";

export function ProductShowcase({ products }: { products: Product[] }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const product = products[active]!;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = products.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div className={styles.tabs} role="tablist" aria-label="Product concepts" onKeyDown={onKeyDown}>
        {products.map((p, i) => (
          <button
            key={p.slug}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${p.slug}`}
            aria-selected={i === active}
            aria-controls={`panel-${p.slug}`}
            tabIndex={i === active ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(i)}
          >
            <span className={styles.tabIndex}>{p.index}</span>
            <span className={styles.tabName}>{p.name}</span>
            <span className={styles.tabCat}>{p.shortCategory}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${product.slug}`} aria-labelledby={`tab-${product.slug}`} className={styles.panel}>
        <div key={product.slug} className={styles.info}>
          <div>
            <div className={styles.kicker}>
              <span className={styles.tag}>Interactive concept</span>
              <span>{product.category}</span>
            </div>
            <h3 className={styles.name}>{product.name}</h3>
            <p className={styles.tagline}>{product.tagline}</p>
          </div>
          <div>
            <p className={styles.desc}>{product.description}</p>
            <ul className={styles.highlights}>
              {product.highlights.map((h) => (
                <li key={h}>
                  <Icon name="check" size={16} />
                  {h}
                </li>
              ))}
            </ul>
            <div className={styles.actions}>
              <Link href="#contact" className="btn btn--primary btn--sm">
                Build something similar <Icon name="arrowUpRight" />
              </Link>
              <Link href={`/products/${product.slug}`} className="text-link">
                Product details <Icon name="arrowRight" />
              </Link>
            </div>
          </div>
        </div>
        <ProductDemo key={`demo-${product.slug}`} slug={product.slug} />
        <p className={styles.disclaimer}>
          Concept interface built by ORVYN. All names, companies and figures are illustrative sample data. Try the
          navigation, filters and actions — nothing is sent or stored.
        </p>
      </div>
    </div>
  );
}
