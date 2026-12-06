"use client";

import { useState } from "react";
import { DemoShell, type NavItem } from "./DemoShell";
import {
  Badge,
  BarChart,
  LineChart,
  Panel,
  PreviewNote,
  Progress,
  Segmented,
  SelectFilter,
  Sparkline,
  StatCard,
  type Tone,
} from "./widgets";
import s from "./demo.module.css";

/* ---------- Illustrative sample data ---------- */
type View = "overview" | "revenue" | "departments" | "alerts" | "sources";
type Period = "6m" | "12m";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const revenue = [312, 298, 335, 351, 344, 372, 365, 389, 402, 418, 431, 446]; // € thousands
const target = [320, 320, 330, 340, 350, 360, 370, 380, 390, 400, 410, 420];

const kpiByPeriod: Record<
  Period,
  { revenue: string; margin: string; quality: string; delta: string }
> = {
  "6m": {
    revenue: "€2.45M",
    margin: "+2.4 pts",
    quality: "97.2%",
    delta: "↑ 9.6% vs prior 6 months",
  },
  "12m": {
    revenue: "€4.46M",
    margin: "+3.1 pts",
    quality: "96.8%",
    delta: "↑ 11.2% vs prior year",
  },
};

const kpiComparison = [
  { label: "Gross margin", actual: 38.4, target: 36, unit: "%" },
  { label: "Cost ratio", actual: 61.6, target: 63, unit: "%" },
  { label: "Avg. order value", actual: 1840, target: 1900, unit: "€" },
  { label: "Customer retention", actual: 91.2, target: 90, unit: "%" },
];

const byRegion = [
  { label: "DACH", a: 1840, b: 1620 },
  { label: "Benelux", a: 980, b: 910 },
  { label: "UK", a: 760, b: 790 },
  { label: "Nordics", a: 520, b: 430 },
  { label: "Other EU", a: 360, b: 340 },
];
const byProduct = [
  { label: "Services", a: 1720, b: 1580 },
  { label: "Software", a: 1390, b: 1150 },
  { label: "Hardware", a: 880, b: 960 },
  { label: "Support", a: 470, b: 400 },
];

const departments = [
  {
    name: "Sales",
    revenue: "€1.92M",
    cost: "€0.61M",
    margin: 41.2,
    trend: [30, 32, 31, 35, 37, 39, 41],
  },
  {
    name: "Operations",
    revenue: "€1.21M",
    cost: "€0.88M",
    margin: 27.3,
    trend: [29, 28, 27, 28, 26, 27, 27],
  },
  {
    name: "Services",
    revenue: "€0.86M",
    cost: "€0.49M",
    margin: 43.0,
    trend: [36, 38, 39, 40, 42, 41, 43],
  },
  {
    name: "E-commerce",
    revenue: "€0.47M",
    cost: "€0.31M",
    margin: 34.0,
    trend: [38, 37, 36, 35, 34, 35, 34],
  },
];

const alertsData = [
  {
    id: "a1",
    title: "Operations cost above budget",
    detail: "Logistics costs +8.4% vs plan in October",
    severity: "High",
  },
  {
    id: "a2",
    title: "UK revenue below target",
    detail: "−3.8% vs target, third consecutive week",
    severity: "Medium",
  },
  {
    id: "a3",
    title: "CRM sync delayed",
    detail: "Last successful sync 26 hours ago",
    severity: "Medium",
  },
  {
    id: "a4",
    title: "Nordics growth above forecast",
    detail: "+21% vs prior year, review capacity",
    severity: "Info",
  },
] as const;
const severityTone: Record<string, Tone> = {
  High: "danger",
  Medium: "warning",
  Info: "accent",
};

const initialSources = [
  {
    name: "ERP · Finance ledger",
    kind: "Database",
    synced: "12 min ago",
    quality: 99.1,
    ok: true,
  },
  {
    name: "CRM · Opportunities",
    kind: "API",
    synced: "26 h ago",
    quality: 92.4,
    ok: false,
  },
  {
    name: "Warehouse · Orders",
    kind: "Data warehouse",
    synced: "1 h ago",
    quality: 98.3,
    ok: true,
  },
  {
    name: "HR · Headcount",
    kind: "CSV upload",
    synced: "3 days ago",
    quality: 95.7,
    ok: true,
  },
];

const owners = [
  { value: "unassigned", label: "Unassigned" },
  { value: "Alex Lindqvist", label: "Alex Lindqvist" },
  { value: "Mira Osei", label: "Mira Osei" },
  { value: "Jonas Berg", label: "Jonas Berg" },
] as const;
type Owner = (typeof owners)[number]["value"];

const metrics = [
  { value: "Gross margin", label: "Gross margin" },
  { value: "Cost ratio", label: "Cost ratio" },
  { value: "Monthly revenue", label: "Monthly revenue" },
  { value: "Data freshness", label: "Data freshness" },
] as const;
type Metric = (typeof metrics)[number]["value"];
interface Rule {
  id: number;
  metric: Metric;
  op: "below" | "above";
  value: number;
  on: boolean;
}
const initialRules: Rule[] = [
  { id: 1, metric: "Gross margin", op: "below", value: 35, on: true },
  { id: 2, metric: "Data freshness", op: "above", value: 24, on: true },
];
const unitFor = (m: Metric) =>
  m === "Monthly revenue" ? " k€" : m === "Data freshness" ? " h" : "%";

const insights = [
  {
    title: "Services margin rising",
    text: "Margin up 7 pts in six months, driven by fewer subcontracted hours.",
  },
  {
    title: "DACH drives growth",
    text: "DACH contributes 41% of revenue growth this year.",
  },
];

/* ---------- Component ---------- */
export function InsightDemo() {
  const [view, setView] = useState<View>("overview");
  const [period, setPeriod] = useState<Period>("12m");
  const [split, setSplit] = useState<"region" | "product">("region");
  const [ack, setAck] = useState<Record<string, boolean>>({});
  const [severity, setSeverity] = useState<"all" | "High" | "Medium" | "Info">(
    "all",
  );
  const [revenueAs, setRevenueAs] = useState<"chart" | "table">("chart");
  const [dept, setDept] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"margin" | "name">("margin");
  const [owner, setOwner] = useState<Record<string, Owner>>({});
  const [rules, setRules] = useState(initialRules);
  const [ruleDraft, setRuleDraft] = useState<{
    metric: Metric;
    op: Rule["op"];
    value: string;
  }>({ metric: "Cost ratio", op: "above", value: "64" });
  const [sources, setSources] = useState(initialSources);
  const [syncing, setSyncing] = useState<string | null>(null);
  const syncSource = (name: string) => {
    setSyncing(name);
    window.setTimeout(() => {
      setSources((list) =>
        list.map((x) =>
          x.name === name
            ? {
                ...x,
                synced: "just now",
                ok: true,
                quality: Math.max(x.quality, 97.5),
              }
            : x,
        ),
      );
      setSyncing(null);
    }, 900);
  };

  const n = period === "6m" ? 6 : 12;
  const labels = months.slice(-n);
  const kpi = kpiByPeriod[period];
  const openAlerts = alertsData.filter((a) => !ack[a.id]).length;

  const nav: NavItem<View>[] = [
    { id: "overview", label: "Overview", icon: "grid" },
    { id: "revenue", label: "Revenue", icon: "trending" },
    { id: "departments", label: "Departments", icon: "layers" },
    { id: "alerts", label: "Alerts", icon: "alert", badge: openAlerts },
    { id: "sources", label: "Data sources", icon: "database" },
  ];

  const heads: Record<View, [string, string]> = {
    overview: ["Executive overview", "Group performance, all entities."],
    revenue: ["Revenue analysis", "Current year vs prior year, € thousands."],
    departments: [
      "Departments",
      "Profitability by department, year to date. Select one for its trend.",
    ],
    alerts: ["Alerts", `${openAlerts} require attention`],
    sources: [
      "Data sources",
      `${sources.filter((x) => !x.ok).length} need attention · freshness and quality of connected systems`,
    ],
  };

  const periodControl = (
    <Segmented
      label="Period"
      options={[
        { value: "6m", label: "6 months" },
        { value: "12m", label: "12 months" },
      ]}
      value={period}
      onChange={setPeriod}
    />
  );

  const renderAlert = (a: (typeof alertsData)[number]) => (
    <li key={a.id} className={s.row}>
      <span className={s.dot} data-tone={severityTone[a.severity]} />
      <span className={s.rowMain}>
        <b>{a.title}</b>
        <small>{a.detail}</small>
      </span>
      <SelectFilter
        label={`Owner of ${a.title}`}
        options={owners}
        value={owner[a.id] ?? "unassigned"}
        onChange={(v) => setOwner((m) => ({ ...m, [a.id]: v }))}
      />
      <button
        type="button"
        className={s.actionBtn}
        aria-pressed={Boolean(ack[a.id])}
        onClick={() => setAck((m) => ({ ...m, [a.id]: !m[a.id] }))}
      >
        {ack[a.id] ? "Acknowledged ✓" : "Acknowledge"}
      </button>
    </li>
  );

  return (
    <DemoShell
      name="INSIGHTIQ"
      domain="insightiq.orvyn.app"
      accent="#5b45c9"
      accentSoft="#efecfc"
      workspace="Meridian Holding"
      user={{ initials: "AL", name: "Alex Lindqvist", role: "CFO" }}
      nav={nav}
      active={view}
      onNavigate={setView}
      title={heads[view][0]}
      subtitle={heads[view][1]}
      actions={view === "overview" ? periodControl : null}
    >
      {view === "overview" && (
        <>
          <div className={s.grid3}>
            <StatCard
              label="Revenue tracked"
              value={kpi.revenue}
              delta={kpi.delta}
            />
            <StatCard
              label="Margin growth"
              value={kpi.margin}
              delta="Gross margin 38.4%"
              tone="neutral"
            />
            <StatCard
              label="Data quality"
              value={kpi.quality}
              delta="1 source needs attention"
              tone="warning"
            />
          </div>
          <div className={s.split}>
            <Panel title="Revenue vs target" meta="€ thousands">
              <LineChart
                labels={labels}
                series={[
                  {
                    name: "Revenue",
                    values: revenue.slice(-n),
                    variant: "primary",
                  },
                  {
                    name: "Target",
                    values: target.slice(-n),
                    variant: "muted",
                  },
                ]}
                summary={`Monthly revenue against target over the last ${n} months; revenue ends above target.`}
              />
            </Panel>
            <Panel title="KPI vs target">
              <ul className={s.list}>
                {kpiComparison.map((k) => {
                  const better =
                    k.label === "Cost ratio"
                      ? k.actual <= k.target
                      : k.actual >= k.target;
                  const fmt = (v: number) =>
                    k.unit === "€"
                      ? `€${v.toLocaleString("en-GB")}`
                      : `${v}${k.unit}`;
                  return (
                    <li key={k.label} className={s.row}>
                      <span className={s.rowMain}>
                        <b>{k.label}</b>
                        <small>Target {fmt(k.target)}</small>
                      </span>
                      <b className={s.num}>{fmt(k.actual)}</b>
                      <Badge tone={better ? "success" : "warning"}>
                        {better ? "On target" : "Below"}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </div>
          <div className={s.splitEven}>
            <Panel title="Insights" meta="Rule-based, sample">
              <div style={{ display: "grid", gap: 8 }}>
                {insights.map((i) => (
                  <div key={i.title} className={s.insight}>
                    <b>{i.title}</b>
                    <span>{i.text}</span>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel
              title="Alerts"
              meta={
                <button
                  type="button"
                  className={s.actionBtn}
                  onClick={() => setView("alerts")}
                >
                  View all
                </button>
              }
            >
              <ul className={s.list}>
                {alertsData.slice(0, 2).map(renderAlert)}
              </ul>
            </Panel>
          </div>
        </>
      )}

      {view === "revenue" && (
        <Panel
          title={
            split === "region" ? "Revenue by region" : "Revenue by product line"
          }
          meta={
            <span className={s.form}>
              <Segmented
                label="Show as"
                options={[
                  { value: "chart", label: "Chart" },
                  { value: "table", label: "Table" },
                ]}
                value={revenueAs}
                onChange={setRevenueAs}
              />
              <Segmented
                label="Group by"
                options={[
                  { value: "region", label: "Region" },
                  { value: "product", label: "Product line" },
                ]}
                value={split}
                onChange={setSplit}
              />
            </span>
          }
        >
          {revenueAs === "table" ? (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col">
                      {split === "region" ? "Region" : "Product line"}
                    </th>
                    <th scope="col" className={s.num}>
                      This year
                    </th>
                    <th scope="col" className={s.num}>
                      Prior year
                    </th>
                    <th scope="col" className={s.num}>
                      Change
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(split === "region" ? byRegion : byProduct).map((d) => {
                    const change = ((d.a - d.b) / d.b) * 100;
                    return (
                      <tr key={d.label}>
                        <td>{d.label}</td>
                        <td className={s.num}>
                          €{d.a.toLocaleString("en-GB")}k
                        </td>
                        <td className={s.num}>
                          €{d.b.toLocaleString("en-GB")}k
                        </td>
                        <td className={s.num}>
                          <Badge tone={change >= 0 ? "success" : "warning"}>
                            {change >= 0 ? "+" : ""}
                            {change.toFixed(1)}%
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <BarChart
              data={split === "region" ? byRegion : byProduct}
              legend={["This year", "Prior year"]}
              summary={`Revenue this year versus prior year by ${split === "region" ? "region" : "product line"}, in € thousands.`}
            />
          )}
        </Panel>
      )}

      {view === "departments" && (
        <Panel
          title="Profitability"
          meta={
            <Segmented
              label="Sort by"
              options={[
                { value: "margin", label: "Margin" },
                { value: "name", label: "Name" },
              ]}
              value={sortBy}
              onChange={setSortBy}
            />
          }
        >
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">Department</th>
                  <th scope="col" className={s.num}>
                    Revenue
                  </th>
                  <th scope="col" className={`${s.num} ${s.hideSm}`}>
                    Cost
                  </th>
                  <th scope="col" className={s.num}>
                    Margin
                  </th>
                  <th scope="col" className={s.hideSm}>
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...departments]
                  .sort((x, y) =>
                    sortBy === "margin"
                      ? y.margin - x.margin
                      : x.name.localeCompare(y.name),
                  )
                  .map((d) => (
                    <tr key={d.name} aria-selected={dept === d.name}>
                      <td>
                        <button
                          type="button"
                          className={s.rowBtn}
                          onClick={() =>
                            setDept(dept === d.name ? null : d.name)
                          }
                          aria-expanded={dept === d.name}
                        >
                          <b>{d.name}</b>
                        </button>
                      </td>
                      <td className={s.num}>{d.revenue}</td>
                      <td className={`${s.num} ${s.hideSm}`}>{d.cost}</td>
                      <td className={s.num}>{d.margin.toFixed(1)}%</td>
                      <td className={s.hideSm}>
                        <Sparkline
                          values={d.trend}
                          label={`${d.name} margin trend over 7 months`}
                        />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {dept
            ? (() => {
                const d = departments.find((x) => x.name === dept)!;
                return (
                  <div style={{ marginTop: 12 }}>
                    <LineChart
                      labels={months.slice(-7)}
                      series={[
                        {
                          name: `${d.name} margin`,
                          values: d.trend,
                          variant: "primary",
                        },
                      ]}
                      unit="%"
                      summary={`${d.name} margin over the last seven months, from ${d.trend[0]}% to ${d.trend.at(-1)}%.`}
                    />
                  </div>
                );
              })()
            : null}
        </Panel>
      )}

      {view === "alerts" && (
        <>
          <Panel
            title="All alerts"
            meta={
              <Segmented
                label="Filter by severity"
                options={[
                  { value: "all", label: "All" },
                  { value: "High", label: "High" },
                  { value: "Medium", label: "Medium" },
                  { value: "Info", label: "Info" },
                ]}
                value={severity}
                onChange={setSeverity}
              />
            }
          >
            <ul className={s.list}>
              {alertsData
                .filter((a) => severity === "all" || a.severity === severity)
                .map(renderAlert)}
            </ul>
          </Panel>
          <Panel
            title="Alert rules"
            meta={`${rules.filter((x) => x.on).length} active`}
          >
            <ul className={s.list}>
              {rules.map((rule) => (
                <li key={rule.id} className={s.row}>
                  <input
                    type="checkbox"
                    className={s.check}
                    checked={rule.on}
                    onChange={() =>
                      setRules((rs) =>
                        rs.map((x) =>
                          x.id === rule.id ? { ...x, on: !x.on } : x,
                        ),
                      )
                    }
                    aria-label={`Rule ${rule.metric} ${rule.op} ${rule.value} active`}
                  />
                  <span className={s.rowMain}>
                    <b>
                      Alert when {rule.metric.toLowerCase()} is {rule.op}{" "}
                      {rule.value}
                      {unitFor(rule.metric)}
                    </b>
                  </span>
                  <button
                    type="button"
                    className={s.actionBtn}
                    onClick={() =>
                      setRules((rs) => rs.filter((x) => x.id !== rule.id))
                    }
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <form
              className={s.form}
              style={{ marginTop: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                const value = Number(ruleDraft.value);
                if (!Number.isFinite(value)) return;
                setRules((rs) => [
                  ...rs,
                  {
                    id: Date.now(),
                    metric: ruleDraft.metric,
                    op: ruleDraft.op,
                    value,
                    on: true,
                  },
                ]);
              }}
            >
              <SelectFilter
                label="Metric"
                options={metrics}
                value={ruleDraft.metric}
                onChange={(v) => setRuleDraft((d) => ({ ...d, metric: v }))}
              />
              <SelectFilter
                label="Condition"
                options={[
                  { value: "above", label: "is above" },
                  { value: "below", label: "is below" },
                ]}
                value={ruleDraft.op}
                onChange={(v) => setRuleDraft((d) => ({ ...d, op: v }))}
              />
              <input
                className={s.input}
                style={{ flex: "0 1 90px" }}
                inputMode="decimal"
                value={ruleDraft.value}
                onChange={(e) =>
                  setRuleDraft((d) => ({ ...d, value: e.target.value }))
                }
                aria-label="Threshold"
              />
              <button
                type="submit"
                className={s.primaryBtn}
                disabled={
                  !Number.isFinite(Number(ruleDraft.value)) ||
                  ruleDraft.value.trim() === ""
                }
              >
                Add rule
              </button>
            </form>
          </Panel>
          <PreviewNote>
            Concept preview — changes are kept only in this browser tab.
          </PreviewNote>
        </>
      )}

      {view === "sources" && (
        <Panel title="Connected systems" meta="Sample connectors">
          <ul className={s.list}>
            {sources.map((src) => (
              <li key={src.name} className={s.row}>
                <span
                  className={s.dot}
                  data-tone={src.ok ? "success" : "warning"}
                />
                <span className={s.rowMain}>
                  <b>{src.name}</b>
                  <small>
                    {src.kind} · Synced {src.synced}
                  </small>
                </span>
                <span style={{ width: 110 }} className={s.hideSm}>
                  <Progress
                    value={src.quality}
                    tone={src.ok ? "success" : "warning"}
                    label={`${src.name} data quality`}
                  />
                </span>
                <b className={s.num}>{src.quality}%</b>
                <button
                  type="button"
                  className={s.actionBtn}
                  disabled={syncing !== null}
                  onClick={() => syncSource(src.name)}
                >
                  {syncing === src.name ? "Syncing…" : "Sync now"}
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </DemoShell>
  );
}
