"use client";

import type { ReactNode } from "react";
import s from "./demo.module.css";

export type Tone = "accent" | "success" | "warning" | "danger" | "neutral";

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className={s.segmented} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SelectFilter<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <label className={s.select}>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function StatCard({ label, value, delta, tone = "success" }: { label: string; value: string; delta?: string; tone?: Tone }) {
  return (
    <div className={s.stat}>
      <span className={s.statLabel}>{label}</span>
      <strong className={s.statValue}>{value}</strong>
      {delta ? <span className={s.statDelta} data-tone={tone}>{delta}</span> : null}
    </div>
  );
}

export function Panel({
  title,
  meta,
  children,
  className = "",
}: {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`${s.panel} ${className}`} aria-label={title}>
      <div className={s.panelHead}>
        <span className={s.panelTitle}>{title}</span>
        {meta ? <span className={s.panelMeta}>{meta}</span> : null}
      </div>
      {children}
    </section>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={s.badge} data-tone={tone}>
      {children}
    </span>
  );
}

export function Progress({ value, tone = "accent", label }: { value: number; tone?: Tone; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <span className={s.progress} data-tone={tone} role="img" aria-label={`${label}: ${v}%`}>
      <i style={{ width: `${v}%` }} />
    </span>
  );
}

export interface BarDatum {
  label: string;
  a: number;
  b?: number;
}

/** Grouped vertical bars (primary + optional secondary series), values as % of max. */
export function BarChart({ data, legend, summary }: { data: BarDatum[]; legend: [string, string?]; summary: string }) {
  const max = Math.max(...data.map((d) => Math.max(d.a, d.b ?? 0)), 1);
  return (
    <div>
      <div className={s.legend} aria-hidden="true">
        <span>
          <i className={s.legendA} /> {legend[0]}
        </span>
        {legend[1] ? (
          <span>
            <i className={s.legendB} /> {legend[1]}
          </span>
        ) : null}
      </div>
      <div className={s.bars} role="img" aria-label={summary}>
        {data.map((d) => (
          <div key={d.label} className={s.barCol}>
            <div className={s.barPair}>
              <i style={{ height: `${(d.a / max) * 100}%` }} title={`${d.label}: ${d.a}`} />
              {d.b !== undefined ? <b style={{ height: `${(d.b / max) * 100}%` }} title={`${d.label}: ${d.b}`} /> : null}
            </div>
            <small>{d.label}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface LineSeries {
  name: string;
  values: number[];
  variant: "primary" | "muted";
}

/** Smooth-ish line/area chart in SVG. */
export function LineChart({ series, labels, summary, unit = "" }: { series: LineSeries[]; labels: string[]; summary: string; unit?: string }) {
  const w = 560;
  const h = 180;
  const pad = { t: 10, r: 8, b: 24, l: 36 };
  const all = series.flatMap((x) => x.values);
  const max = Math.ceil(Math.max(...all) * 1.1);
  const min = Math.floor(Math.min(...all) * 0.85);
  const x = (i: number) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(labels.length - 1, 1);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min || 1)) * (h - pad.t - pad.b);
  const ticks = [0, 0.5, 1].map((t) => min + t * (max - min));

  return (
    <div>
      <div className={s.legend} aria-hidden="true">
        {series.map((sr) => (
          <span key={sr.name}>
            <i className={sr.variant === "primary" ? s.legendA : s.legendDash} /> {sr.name}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className={s.lineChart} role="img" aria-label={summary}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className={s.gridLine} />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className={s.axisText}>
              {Math.round(t)}
              {unit}
            </text>
          </g>
        ))}
        {series.map((sr) => {
          const pts = sr.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
          return (
            <g key={sr.name}>
              {sr.variant === "primary" ? (
                <polygon
                  points={`${x(0)},${h - pad.b} ${pts} ${x(sr.values.length - 1)},${h - pad.b}`}
                  className={s.area}
                />
              ) : null}
              <polyline points={pts} className={sr.variant === "primary" ? s.linePrimary : s.lineMuted} />
            </g>
          );
        })}
        {labels.map((l, i) => (
          <text key={l + i} x={x(i)} y={h - 6} textAnchor="middle" className={s.axisText}>
            {l}
          </text>
        ))}
      </svg>
    </div>
  );
}

export function Sparkline({ values, label }: { values: number[]; label: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 60},${18 - ((v - min) / (max - min || 1)) * 16}`).join(" ");
  return (
    <svg viewBox="0 0 60 20" className={s.spark} role="img" aria-label={label}>
      <polyline points={pts} />
    </svg>
  );
}

export function PreviewNote({ children }: { children: ReactNode }) {
  return <p className={s.previewNote}>{children}</p>;
}
