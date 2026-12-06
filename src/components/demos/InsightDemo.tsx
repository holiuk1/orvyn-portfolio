"use client";

import { useState } from "react";
import { DemoShell, type NavItem } from "./DemoShell";
import { Badge, BarChart, LineChart, Panel, PreviewNote, Progress, Segmented, Sparkline, StatCard, type Tone } from "./widgets";
import s from "./demo.module.css";

/* ---------- Illustrative sample data ---------- */
type View = "overview" | "revenue" | "departments" | "alerts" | "sources";
type Period = "6m" | "12m";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const revenue = [312, 298, 335, 351, 344, 372, 365, 389, 402, 418, 431, 446]; // € thousands
const target = [320, 320, 330, 340, 350, 360, 370, 380, 390, 400, 410, 420];

const kpiByPeriod: Record<Period, { revenue: string; margin: string; quality: string; delta: string }> = {
  "6m": { revenue: "€2.45M", margin: "+2.4 pts", quality: "97.2%", delta: "↑ 9.6% vs prior 6 months" },
  "12m": { revenue: "€4.46M", margin: "+3.1 pts", quality: "96.8%", delta: "↑ 11.2% vs prior year" },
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
  { name: "Sales", revenue: "€1.92M", cost: "€0.61M", margin: 41.2, trend: [30, 32, 31, 35, 37, 39, 41] },
  { name: "Operations", revenue: "€1.21M", cost: "€0.88M", margin: 27.3, trend: [29, 28, 27, 28, 26, 27, 27] },
  { name: "Services", revenue: "€0.86M", cost: "€0.49M", margin: 43.0, trend: [36, 38, 39, 40, 42, 41, 43] },
  { name: "E-commerce", revenue: "€0.47M", cost: "€0.31M", margin: 34.0, trend: [38, 37, 36, 35, 34, 35, 34] },
];

const alertsData = [
  { id: "a1", title: "Operations cost above budget", detail: "Logistics costs +8.4% vs plan in October", severity: "High" },
  { id: "a2", title: "UK revenue below target", detail: "−3.8% vs target, third consecutive week", severity: "Medium" },
  { id: "a3", title: "CRM sync delayed", detail: "Last successful sync 26 hours ago", severity: "Medium" },
  { id: "a4", title: "Nordics growth above forecast", detail: "+21% vs prior year, review capacity", severity: "Info" },
] as const;
const severityTone: Record<string, Tone> = { High: "danger", Medium: "warning", Info: "accent" };

const sources = [
  { name: "ERP · Finance ledger", kind: "Database", synced: "12 min ago", quality: 99.1, ok: true },
  { name: "CRM · Opportunities", kind: "API", synced: "26 h ago", quality: 92.4, ok: false },
  { name: "Warehouse · Orders", kind: "Data warehouse", synced: "1 h ago", quality: 98.3, ok: true },
  { name: "HR · Headcount", kind: "CSV upload", synced: "3 days ago", quality: 95.7, ok: true },
];

const insights = [
  { title: "Services margin rising", text: "Margin up 7 pts in six months, driven by fewer subcontracted hours." },
  { title: "DACH drives growth", text: "DACH contributes 41% of revenue growth this year." },
];

/* ---------- Component ---------- */
export function InsightDemo() {
  const [view, setView] = useState<View>("overview");
  const [period, setPeriod] = useState<Period>("12m");
  const [split, setSplit] = useState<"region" | "product">("region");
  const [ack, setAck] = useState<Record<string, boolean>>({});
  const [severity, setSeverity] = useState<"all" | "High" | "Medium" | "Info">("all");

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
    departments: ["Departments", "Profitability by department, year to date."],
    alerts: ["Alerts", `${openAlerts} require attention`],
    sources: ["Data sources", "Freshness and quality of connected systems."],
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
            <StatCard label="Revenue tracked" value={kpi.revenue} delta={kpi.delta} />
            <StatCard label="Margin growth" value={kpi.margin} delta="Gross margin 38.4%" tone="neutral" />
            <StatCard label="Data quality" value={kpi.quality} delta="1 source needs attention" tone="warning" />
          </div>
          <div className={s.split}>
            <Panel title="Revenue vs target" meta="€ thousands">
              <LineChart
                labels={labels}
                series={[
                  { name: "Revenue", values: revenue.slice(-n), variant: "primary" },
                  { name: "Target", values: target.slice(-n), variant: "muted" },
                ]}
                summary={`Monthly revenue against target over the last ${n} months; revenue ends above target.`}
              />
            </Panel>
            <Panel title="KPI vs target">
              <ul className={s.list}>
                {kpiComparison.map((k) => {
                  const better = k.label === "Cost ratio" ? k.actual <= k.target : k.actual >= k.target;
                  const fmt = (v: number) => (k.unit === "€" ? `€${v.toLocaleString("en-GB")}` : `${v}${k.unit}`);
                  return (
                    <li key={k.label} className={s.row}>
                      <span className={s.rowMain}>
                        <b>{k.label}</b>
                        <small>Target {fmt(k.target)}</small>
                      </span>
                      <b className={s.num}>{fmt(k.actual)}</b>
                      <Badge tone={better ? "success" : "warning"}>{better ? "On target" : "Below"}</Badge>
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
            <Panel title="Alerts" meta={<button type="button" className={s.actionBtn} onClick={() => setView("alerts")}>View all</button>}>
              <ul className={s.list}>{alertsData.slice(0, 2).map(renderAlert)}</ul>
            </Panel>
          </div>
        </>
      )}

      {view === "revenue" && (
        <Panel
          title={split === "region" ? "Revenue by region" : "Revenue by product line"}
          meta={
            <Segmented
              label="Group by"
              options={[
                { value: "region", label: "Region" },
                { value: "product", label: "Product line" },
              ]}
              value={split}
              onChange={setSplit}
            />
          }
        >
          <BarChart
            data={split === "region" ? byRegion : byProduct}
            legend={["This year", "Prior year"]}
            summary={`Revenue this year versus prior year by ${split === "region" ? "region" : "product line"}, in € thousands.`}
          />
        </Panel>
      )}

      {view === "departments" && (
        <Panel title="Profitability">
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">Department</th>
                  <th scope="col" className={s.num}>Revenue</th>
                  <th scope="col" className={`${s.num} ${s.hideSm}`}>Cost</th>
                  <th scope="col" className={s.num}>Margin</th>
                  <th scope="col" className={s.hideSm}>Trend</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d.name}>
                    <td>
                      <b>{d.name}</b>
                    </td>
                    <td className={s.num}>{d.revenue}</td>
                    <td className={`${s.num} ${s.hideSm}`}>{d.cost}</td>
                    <td className={s.num}>{d.margin.toFixed(1)}%</td>
                    <td className={s.hideSm}>
                      <Sparkline values={d.trend} label={`${d.name} margin trend over 7 months`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
            <ul className={s.list}>{alertsData.filter((a) => severity === "all" || a.severity === severity).map(renderAlert)}</ul>
          </Panel>
          <PreviewNote>Concept preview — acknowledgements are kept only in this browser tab.</PreviewNote>
        </>
      )}

      {view === "sources" && (
        <Panel title="Connected systems" meta="Sample connectors">
          <ul className={s.list}>
            {sources.map((src) => (
              <li key={src.name} className={s.row}>
                <span className={s.dot} data-tone={src.ok ? "success" : "warning"} />
                <span className={s.rowMain}>
                  <b>{src.name}</b>
                  <small>
                    {src.kind} · Synced {src.synced}
                  </small>
                </span>
                <span style={{ width: 110 }} className={s.hideSm}>
                  <Progress value={src.quality} tone={src.ok ? "success" : "warning"} label={`${src.name} data quality`} />
                </span>
                <b className={s.num}>{src.quality}%</b>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </DemoShell>
  );
}
