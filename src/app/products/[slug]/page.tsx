import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, hasDemo, products } from "@/content/products";
import { site } from "@/content/site";
import { ProductDemo } from "@/components/demos/ProductDemo";
import { Icon } from "@/components/ui/Icon";
import { ShowcaseVideo } from "@/components/video/ShowcaseVideo";
import styles from "./page.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  const title = `${product.name} — ${product.category}`;
  return {
    title,
    description: `${product.tagline} ${product.description}`,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description: product.description,
      url: `/products/${product.slug}`,
      videos: [
        {
          url: `${site.url}/videos/${product.slug}-showcase.mp4`,
          type: "video/mp4",
          width: 1920,
          height: 1080,
        },
      ],
    },
    twitter: { title, description: product.description },
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const others = products.filter((p) => p.slug !== product.slug);
  const demo = hasDemo(product.slug);

  return (
    <>
      <section className={styles.hero} aria-labelledby="product-title">
        <div className="container">
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/#work">Work</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.name}</span>
          </nav>
          <p className="eyebrow">
            {product.index} · {product.category}
          </p>
          <h1 id="product-title" className={styles.title}>
            {product.name}
          </h1>
          <p className={styles.tagline}>{product.tagline}</p>
          <p className={`lead ${styles.lead}`}>{product.description}</p>
          <p className={styles.overview}>{product.overview}</p>
          <div className={styles.actions}>
            <Link href="/#contact" className="btn btn--primary">
              Discuss a similar platform <Icon name="arrowUpRight" />
            </Link>
            {demo ? (
              <Link href="#preview" className="text-link">
                Try the interface <Icon name="arrowDown" />
              </Link>
            ) : null}
          </div>
          <p className={styles.note}>
            {product.name} is a product concept designed and built by ORVYN to
            demonstrate our approach. It is not a client project.
          </p>
        </div>
      </section>

      <section className={styles.video} aria-labelledby="video-title">
        <div className="container">
          <h2 id="video-title" className="sr-only">
            {product.name} showcase video
          </h2>
          <ShowcaseVideo slug={product.slug} name={product.name} large />
          <p className={styles.disclaimer}>
            Showcase of the {product.name} concept, recorded from the{" "}
            {demo ? "interactive preview" : "demo app"} · sample data.
          </p>
        </div>
      </section>

      {demo ? (
        <section
          id="preview"
          className={styles.preview}
          aria-labelledby="preview-title"
        >
          <div className="container">
            <h2 id="preview-title" className="sr-only">
              Interface preview
            </h2>
            <ProductDemo slug={product.slug} />
            <p className={styles.disclaimer}>
              Interactive concept preview · all data is illustrative sample
              data.
            </p>
          </div>
        </section>
      ) : null}

      <section
        className="section section--white"
        aria-labelledby="features-title"
      >
        <div className="container">
          <p className="eyebrow">Features</p>
          <h2 id="features-title" className={styles.h2}>
            What {product.name} covers
          </h2>
          <p className={styles.legend}>
            <span className={styles.tag} data-preview="true">
              {demo ? "In the preview" : "In the demo app"}
            </span>{" "}
            {demo
              ? "try it above with sample data"
              : "works in the demo app with a simulated residence"}
            <span className={styles.tag}>Concept</span> designed scope, not
            built in the preview
          </p>
          <ul className={styles.features}>
            {product.features.map((f) => (
              <li key={f.title}>
                <span
                  className={styles.tag}
                  data-preview={f.inPreview || undefined}
                >
                  {f.inPreview
                    ? demo
                      ? "In the preview"
                      : "In the demo app"
                    : "Concept"}
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
          <p className={styles.featureNote}>
            {demo
              ? `${product.name} is not a commercial product. The preview runs in your browser with illustrative data and no backend; a production version would be designed and built around your processes.`
              : `${product.name} is not a commercial product. Its demo app runs on a simulated residence with no real devices connected; device integrations are designed scope.`}
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="screens-title">
        <div className="container">
          <p className="eyebrow">Interface</p>
          <h2 id="screens-title" className={styles.h2}>
            Inside {product.name}
          </h2>
          <ul className={styles.screens}>
            {product.screens.map((sc) => (
              <li key={sc.src}>
                <figure>
                  <Image
                    src={sc.src}
                    alt={sc.alt}
                    width={1600}
                    height={832}
                    sizes="(max-width: 760px) 100vw, (max-width: 1240px) 50vw, 600px"
                  />
                  <figcaption>{sc.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="section section--white"
        aria-labelledby="usecases-title"
      >
        <div className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">Use cases</p>
            <h2 id="usecases-title" className={styles.h2}>
              Who it’s for
            </h2>
            <ul className={styles.list}>
              {product.useCases.map((u) => (
                <li key={u.title}>
                  <h3>{u.title}</h3>
                  <p>{u.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Business value</p>
            <h2 className={styles.h2}>Why it matters</h2>
            <ul className={styles.list}>
              {product.value.map((v) => (
                <li key={v.title}>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="roadmap-title">
        <div className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">Possible extensions</p>
            <h2 id="roadmap-title" className={styles.h2}>
              Built to grow with you
            </h2>
            <p className="lead">
              Capabilities a production version could add, depending on your
              processes and existing systems.
            </p>
          </div>
          <ul className={styles.roadmap}>
            {product.roadmap.map((r) => (
              <li key={r}>
                <Icon name="check" size={18} />
                {r}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.cta} aria-labelledby="cta-title">
        <div className={`container ${styles.ctaInner}`}>
          <div>
            <h2 id="cta-title">Need a platform like {product.name}?</h2>
            <p>
              We design and build custom software around your business — not the
              other way round.
            </p>
          </div>
          <Link href="/#contact" className="btn btn--light">
            Start a project <Icon name="arrowUpRight" />
          </Link>
        </div>
        <div className={`container ${styles.others}`}>
          <span>More concepts:</span>
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/products/${o.slug}`}
              className="text-link"
            >
              {o.name} <Icon name="arrowRight" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
