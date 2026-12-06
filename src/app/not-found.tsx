import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 640 }}>
        <p className="eyebrow">404</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", letterSpacing: "-0.04em", margin: "1rem 0" }}>This page doesn’t exist.</h1>
        <p className="lead">The link may be outdated, or the page has moved.</p>
        <Link href="/" className="btn btn--primary" style={{ marginTop: "2rem" }}>
          Back to homepage <Icon name="arrowRight" />
        </Link>
      </div>
    </section>
  );
}
