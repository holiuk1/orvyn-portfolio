import { ImageResponse } from "next/og";
import { getProduct, products } from "@/content/products";

export const alt = "ORVYN product concept";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#f8f9fb",
          color: "#17191e",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 800, letterSpacing: -1 }}>ORVYN</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#5f6672" }}>{product?.category}</div>
          <div style={{ fontSize: 110, fontWeight: 700, letterSpacing: 2, lineHeight: 1.1 }}>{product?.name}</div>
          <div style={{ fontSize: 44, color: "#5f6672" }}>{product?.tagline}</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#848b97" }}>Product concept by ORVYN · sample data</div>
      </div>
    ),
    size,
  );
}
