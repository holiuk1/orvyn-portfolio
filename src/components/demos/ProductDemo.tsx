"use client";

import type { ProductSlug } from "@/content/products";
import { FleetDemo } from "./FleetDemo";
import { InsightDemo } from "./InsightDemo";
import { NexusDemo } from "./NexusDemo";

const demos: Partial<Record<ProductSlug, () => React.JSX.Element>> = {
  nexus: NexusDemo,
  fleetos: FleetDemo,
  insightiq: InsightDemo,
};

export function ProductDemo({ slug }: { slug: ProductSlug }) {
  const Demo = demos[slug];
  return Demo ? <Demo /> : null;
}
