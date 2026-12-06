export const site = {
  name: "ORVYN",
  tagline: "Software built for what's next.",
  title: "ORVYN — Enterprise software & digital product studio",
  description:
    "ORVYN is an independent software studio building enterprise platforms, SaaS products, automation and data solutions for ambitious businesses across Europe.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  availability: { label: "Available for selected projects", region: "Germany & worldwide" },
  location: "Europe · Working worldwide",
  responseTime: "Typically replies within 2 business days",
} as const;

export const navigation = [
  { label: "Work", href: "/#work" },
  { label: "Products", href: "/#products" },
  { label: "Expertise", href: "/#expertise" },
  { label: "Approach", href: "/#approach" },
  { label: "Contact", href: "/#contact" },
] as const;
