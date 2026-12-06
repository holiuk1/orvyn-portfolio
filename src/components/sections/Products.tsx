import { products } from "@/content/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductShowcase } from "./ProductShowcase";

export function Products() {
  return (
    <section id="products" className="section" aria-labelledby="products-title">
      <div className="container">
        <SectionHeading
          id="products-title"
          eyebrow="Interactive previews"
          title={
            <>
              Complex ideas. <span className="muted">Clear experiences.</span>
            </>
          }
          intro="Try the same three concepts yourself: click through views, filters and actions. All data is illustrative sample data."
        />
        <ProductShowcase products={products} />
      </div>
    </section>
  );
}
