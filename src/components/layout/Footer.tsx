import Link from "next/link";
import { navigation, site } from "@/content/site";
import { products } from "@/content/products";
import { Logo } from "@/components/ui/Logo";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div className={styles.brand}>
          <Logo inverted />
          <p>{site.tagline}</p>
          <p className={styles.meta}>{site.location}</p>
        </div>
        <nav aria-label="Footer" className={styles.cols}>
          <div>
            <h2>Studio</h2>
            <ul>
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Product concepts</h2>
            <ul>
              {products.map((p) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Legal</h2>
            <ul>
              <li>
                <Link href="/privacy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/impressum">Legal Notice / Impressum</Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <div className={`container ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} ORVYN</span>
        <span>Product concepts shown on this site use illustrative sample data.</span>
      </div>
    </footer>
  );
}
