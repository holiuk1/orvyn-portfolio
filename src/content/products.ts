/**
 * Central product concept data. Used by the homepage showcase, product pages,
 * sitemap and metadata. These are product concepts built by ORVYN as
 * demonstrations, not client case studies.
 */

export type ProductSlug = "nexus" | "fleetos" | "insightiq";

interface Item {
  title: string;
  text: string;
}

/** A concept capability. `inPreview`: it can be tried in the interactive preview (with sample data). */
interface Feature extends Item {
  inPreview: boolean;
}

interface Screen {
  src: string;
  alt: string;
  caption: string;
}

export interface Product {
  slug: ProductSlug;
  index: string;
  name: string;
  category: string;
  shortCategory: string;
  tagline: string;
  description: string;
  highlights: string[];
  overview: string;
  features: Feature[];
  screens: Screen[];
  useCases: Item[];
  value: Item[];
  roadmap: string[];
}

export const products: Product[] = [
  {
    slug: "nexus",
    index: "01",
    name: "NEXUS",
    category: "Enterprise Operations Platform",
    shortCategory: "Operations",
    tagline: "One workspace. Your entire operation.",
    description:
      "Bring teams, tasks and performance into one connected command centre. Give every department the clarity to move faster.",
    highlights: [
      "Teams, branches and departments in one place",
      "Projects, tasks and workflows with clear ownership",
      "Role-based permissions and operational reporting",
    ],
    overview:
      "NEXUS is an operations platform for organisations that have outgrown spreadsheets and disconnected tools. It connects employees, departments and branches around shared projects, tasks and workflows — so leadership sees the full picture and every team knows what matters next.",
    features: [
      { title: "Project management", text: "Initiatives with owners, due dates, progress and delivery status.", inPreview: true },
      { title: "Task management", text: "Personal task lists with priorities, due-date filters and completion.", inPreview: true },
      { title: "Team management", text: "Members, roles and workload in one directory.", inPreview: true },
      { title: "Departments", text: "Filter people and performance by department; departments structure tasks, permissions and reports.", inPreview: true },
      { title: "Workflow automation", text: "Standardised processes such as onboarding, purchasing or approvals, with automated hand-offs between steps.", inPreview: false },
      { title: "Operational analytics", text: "Throughput, on-time delivery and capacity by branch, department and period.", inPreview: true },
    ],
    screens: [
      { src: "/products/nexus-projects.webp", alt: "NEXUS projects view: four initiatives with owner, due date, progress bar and status", caption: "Projects with owners, deadlines and delivery status" },
      { src: "/products/nexus-tasks-done.webp", alt: "NEXUS task list with priorities, due dates and one task marked complete", caption: "Personal tasks with priorities and filters" },
      { src: "/products/nexus-team.webp", alt: "NEXUS team directory with department, branch and capacity per member", caption: "Team directory by department" },
      { src: "/products/nexus-reports.webp", alt: "NEXUS reports: share of tasks completed on time per department", caption: "Department performance reporting" },
    ],
    useCases: [
      { title: "Multi-branch companies", text: "Coordinate operations across locations with consistent processes and local visibility." },
      { title: "Growing mid-sized businesses", text: "Replace scattered spreadsheets and chat threads with one structured source of truth." },
      { title: "Operations & PMO teams", text: "Track portfolio progress, priorities and capacity across departments." },
    ],
    value: [
      { title: "Clarity", text: "One shared view of projects, tasks and responsibilities across the organisation." },
      { title: "Speed", text: "Fewer status meetings and handoff delays because progress is visible by default." },
      { title: "Control", text: "Consistent processes and permissions that scale with headcount and locations." },
    ],
    roadmap: [
      "Multiple organisations and locations",
      "Workflow automation and approval chains",
      "Activity logs and audit trails",
      "Notifications and digests",
      "Third-party integrations (HR, ERP, identity providers)",
    ],
  },
  {
    slug: "fleetos",
    index: "02",
    name: "FLEETOS",
    category: "Fleet & Logistics Management",
    shortCategory: "Logistics",
    tagline: "Every vehicle. Every route. In sync.",
    description:
      "A unified logistics workspace for fleet visibility, dispatch operations and vehicle performance — built to keep deliveries moving.",
    highlights: [
      "Vehicles, drivers and routes in one workspace",
      "Dispatch board with delivery status",
      "Maintenance alerts and fuel insights",
    ],
    overview:
      "FLEETOS is a logistics workspace for companies that run their own vehicles. It brings the vehicle registry, drivers, routes, deliveries and maintenance together, giving dispatchers and fleet managers one consistent view of daily operations.",
    features: [
      { title: "Fleet overview", text: "Active vehicles, deliveries, on-time rate and utilisation at a glance.", inPreview: true },
      { title: "Vehicle management", text: "A registry of every vehicle with status, driver, utilisation and fuel use.", inPreview: true },
      { title: "Route planning", text: "Plan and assign routes per depot and driver. The preview shows sample routes on a map; planning itself is concept scope.", inPreview: false },
      { title: "Delivery tracking", text: "Each delivery with time window and status, from scheduled to delivered.", inPreview: true },
      { title: "Maintenance management", text: "Service intervals and inspection alerts, with scheduling before issues cause downtime.", inPreview: true },
      { title: "Fleet analytics", text: "Route performance, on-time rate and utilisation across depots and regions.", inPreview: true },
    ],
    screens: [
      { src: "/products/fleetos-vehicles.webp", alt: "FLEETOS vehicle registry with status, driver, utilisation and fuel consumption", caption: "Vehicle registry with status filters" },
      { src: "/products/fleetos-map-route.webp", alt: "FLEETOS fleet map with the East corridor route highlighted", caption: "Fleet map with highlighted route" },
      { src: "/products/fleetos-deliveries.webp", alt: "FLEETOS delivery schedule with time windows and delivery states", caption: "Daily delivery schedule" },
      { src: "/products/fleetos-maintenance.webp", alt: "FLEETOS maintenance list with service alerts and scheduling", caption: "Maintenance alerts and scheduling" },
    ],
    useCases: [
      { title: "Regional distribution", text: "Coordinate daily delivery routes across depots and regions." },
      { title: "Field service fleets", text: "Keep technicians' vehicles available with proactive maintenance." },
      { title: "Retail & wholesale logistics", text: "Give operations and customer service the same view of delivery status." },
    ],
    value: [
      { title: "Visibility", text: "Dispatch, fleet and management work from the same up-to-date picture." },
      { title: "Availability", text: "Planned maintenance instead of unplanned vehicle downtime." },
      { title: "Efficiency", text: "Better use of vehicles, routes and fuel through measurable insight." },
    ],
    roadmap: [
      "GPS and telematics integrations",
      "Live vehicle tracking",
      "Route optimisation",
      "Driver mobile application with proof of delivery",
      "Customer tracking portal",
    ],
  },
  {
    slug: "insightiq",
    index: "03",
    name: "INSIGHTIQ",
    category: "Business Intelligence Platform",
    shortCategory: "Analytics",
    tagline: "Turn business data into direction.",
    description:
      "Bring scattered business metrics together in one clear analytics layer. Spot patterns, track performance and make confident decisions.",
    highlights: [
      "Revenue, margin and cost in one analytics layer",
      "KPI targets, trends and department comparison",
      "Alerts and data-quality monitoring",
    ],
    overview:
      "INSIGHTIQ is a business intelligence layer for management teams. It unifies data from ERP, CRM and operational systems into consistent KPIs, so revenue, profitability and performance are discussed from one trusted set of numbers.",
    features: [
      { title: "Business analytics", text: "An executive overview of revenue, margin and data quality across all entities.", inPreview: true },
      { title: "Revenue reporting", text: "Revenue by region or product line against the prior year.", inPreview: true },
      { title: "KPI dashboards", text: "Key metrics against targets, with clear on-target and below-target states.", inPreview: true },
      { title: "Performance trends", text: "Six- and twelve-month trends of revenue against target.", inPreview: true },
      { title: "Data visualization", text: "Line, area and bar charts designed for fast reading in management meetings.", inPreview: true },
      { title: "Business insights", text: "Rule-based observations and alerts on the sample data. AI-assisted analysis is a possible extension, not part of the preview.", inPreview: true },
    ],
    screens: [
      { src: "/products/insightiq-revenue.webp", alt: "INSIGHTIQ revenue by region, this year compared with prior year", caption: "Revenue by region against prior year" },
      { src: "/products/insightiq-departments.webp", alt: "INSIGHTIQ profitability by department, year to date", caption: "Department profitability" },
      { src: "/products/insightiq-alerts.webp", alt: "INSIGHTIQ alerts list with severity and acknowledge actions", caption: "KPI alerts" },
      { src: "/products/insightiq-overview-final.webp", alt: "INSIGHTIQ executive overview with revenue, margin, data quality and revenue-versus-target chart", caption: "Executive overview" },
    ],
    useCases: [
      { title: "Management reporting", text: "Replace manual monthly spreadsheet reporting with a consistent, current view." },
      { title: "Multi-entity groups", text: "Compare subsidiaries, regions and business units on the same KPIs." },
      { title: "Commercial teams", text: "Track sales, customer performance and margin by segment." },
    ],
    value: [
      { title: "One version of the truth", text: "Shared KPI definitions end debates about whose numbers are right." },
      { title: "Earlier signals", text: "Trends and alerts surface issues before the month-end report." },
      { title: "Confident decisions", text: "Leadership decides with current, quality-checked data." },
    ],
    roadmap: [
      "Data connectors for ERP, CRM and warehouses",
      "Custom dashboards",
      "AI-assisted analysis and natural language queries",
      "Anomaly detection and forecasting",
      "Scheduled reports",
    ],
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
