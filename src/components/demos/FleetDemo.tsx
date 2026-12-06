"use client";

import { useState } from "react";
import { DemoShell, type NavItem } from "./DemoShell";
import {
  Badge,
  Panel,
  PreviewNote,
  Progress,
  Segmented,
  SelectFilter,
  StatCard,
  type Tone,
} from "./widgets";
import s from "./demo.module.css";

/* ---------- Illustrative sample data ---------- */
type View =
  "overview" | "map" | "vehicles" | "drivers" | "deliveries" | "maintenance";
type Route = "north" | "east" | "south" | "west";
type Status = "On route" | "Delayed" | "Idle" | "Maintenance";

const routePaths: Record<Route, string> = {
  north: "M300 190 C 292 140, 250 90, 205 38",
  east: "M300 190 C 360 182, 445 152, 562 118",
  south: "M300 190 C 322 240, 362 290, 424 324",
  west: "M300 190 C 240 202, 140 230, 42 252",
};
const routeNames: Record<Route, string> = {
  north: "North loop",
  east: "East corridor",
  south: "South depot run",
  west: "West city",
};

interface Vehicle {
  id: string;
  driver: string;
  status: Status;
  route: Route | null;
  x: number; // position in map viewBox units (600 × 340)
  y: number;
  nextStop: string;
  utilisation: number;
  fuel: number;
}
const initialVehicles: Vehicle[] = [
  {
    id: "Unit 08",
    driver: "K. Novak",
    status: "On route",
    route: "north",
    x: 262,
    y: 112,
    nextStop: "Stop 4 of 9",
    utilisation: 88,
    fuel: 9.8,
  },
  {
    id: "Unit 21",
    driver: "M. Jansen",
    status: "On route",
    route: "east",
    x: 444,
    y: 158,
    nextStop: "Stop 6 of 11",
    utilisation: 92,
    fuel: 10.4,
  },
  {
    id: "Unit 03",
    driver: "S. Keller",
    status: "Delayed",
    route: "south",
    x: 352,
    y: 268,
    nextStop: "Stop 2 of 7",
    utilisation: 74,
    fuel: 11.9,
  },
  {
    id: "Unit 17",
    driver: "L. Moreau",
    status: "On route",
    route: "west",
    x: 152,
    y: 224,
    nextStop: "Stop 8 of 10",
    utilisation: 85,
    fuel: 9.1,
  },
  {
    id: "Van 14",
    driver: "—",
    status: "Maintenance",
    route: null,
    x: 338,
    y: 214,
    nextStop: "Workshop",
    utilisation: 0,
    fuel: 8.7,
  },
  {
    id: "Unit 11",
    driver: "A. Rossi",
    status: "Idle",
    route: null,
    x: 272,
    y: 214,
    nextStop: "Awaiting dispatch",
    utilisation: 41,
    fuel: 9.4,
  },
];
const statusTone: Record<Status, Tone> = {
  "On route": "accent",
  Delayed: "warning",
  Idle: "neutral",
  Maintenance: "danger",
};
const statusColor: Record<Status, string> = {
  "On route": "#0b7d6e",
  Delayed: "#c98a1c",
  Idle: "#8a93a2",
  Maintenance: "#c2453a",
};

const initialDeliveries = [
  {
    id: "D-1042",
    dest: "Retail partner · Hamburg",
    window: "09:00–11:00",
    status: "Delivered",
  },
  {
    id: "D-1043",
    dest: "Distribution hub · Bremen",
    window: "10:00–12:00",
    status: "In transit",
  },
  {
    id: "D-1047",
    dest: "Wholesale · Hanover",
    window: "11:30–13:00",
    status: "Delayed",
  },
  {
    id: "D-1051",
    dest: "Store 112 · Lübeck",
    window: "12:00–14:00",
    status: "In transit",
  },
  {
    id: "D-1052",
    dest: "Pharmacy group · Kiel",
    window: "13:00–15:00",
    status: "Scheduled",
  },
  {
    id: "D-1055",
    dest: "Retail partner · Rostock",
    window: "14:00–16:00",
    status: "Scheduled",
  },
] as const;
type DeliveryStatus = (typeof initialDeliveries)[number]["status"];
const deliveryTone: Record<DeliveryStatus, Tone> = {
  Delivered: "success",
  "In transit": "accent",
  Delayed: "warning",
  Scheduled: "neutral",
};

const alerts = [
  {
    id: "m1",
    vehicle: "Van 14",
    issue: "Brake inspection overdue",
    severity: "High",
  },
  {
    id: "m2",
    vehicle: "Unit 03",
    issue: "Service interval in 420 km",
    severity: "Medium",
  },
  {
    id: "m3",
    vehicle: "Unit 21",
    issue: "Tyre pressure check due",
    severity: "Low",
  },
  {
    id: "m4",
    vehicle: "Unit 08",
    issue: "Annual inspection in 14 days",
    severity: "Low",
  },
] as const;
const severityTone: Record<string, Tone> = {
  High: "danger",
  Medium: "warning",
  Low: "neutral",
};
const slots = [
  "Tomorrow 08:00",
  "Wed 13:00",
  "Fri 09:00",
  "Next Monday",
] as const;

const initialDrivers = [
  { name: "K. Novak", vehicle: "Unit 08", hours: 5.2, onDuty: true },
  { name: "M. Jansen", vehicle: "Unit 21", hours: 6.8, onDuty: true },
  { name: "S. Keller", vehicle: "Unit 03", hours: 4.1, onDuty: true },
  { name: "L. Moreau", vehicle: "Unit 17", hours: 7.6, onDuty: true },
  { name: "A. Rossi", vehicle: "Unit 11", hours: 1.3, onDuty: true },
  { name: "J. Weiss", vehicle: "—", hours: 0, onDuty: false },
];
const MAX_HOURS = 9; // daily driving limit used for the rest warning

const routePerformance = [
  { route: "North loop", stops: 9, onTime: 97, distance: "142 km" },
  { route: "East corridor", stops: 11, onTime: 95, distance: "188 km" },
  { route: "South depot run", stops: 7, onTime: 86, distance: "96 km" },
  { route: "West city", stops: 10, onTime: 93, distance: "64 km" },
];

/* ---------- Map ---------- */
function FleetMap({
  vehicles,
  selected,
  onSelect,
  highlight,
}: {
  vehicles: Vehicle[];
  selected: Vehicle;
  onSelect: (id: string) => void;
  highlight: Route | "all";
}) {
  return (
    <div className={s.map}>
      <svg viewBox="0 0 600 340" aria-hidden="true">
        <rect width="600" height="340" className={s.mapLand} />
        <path
          d="M0 300 C 120 280, 180 320, 300 300 S 480 250, 600 280 V340 H0z"
          className={s.mapWater}
        />
        <path d="M470 0 C 480 60, 520 90, 600 96 V0z" className={s.mapWater} />
        <path
          d="M0 120 H600 M0 236 C 200 228, 400 250, 600 214 M140 0 V340 M430 0 C 420 120, 470 220, 460 340"
          className={s.mapRoad}
        />
        <path
          d="M0 60 H600 M60 0 V340 M240 0 V340 M520 0 V340 M0 176 H600 M330 0 C 340 100, 300 240, 340 340"
          className={s.mapRoadMinor}
        />
        {(Object.keys(routePaths) as Route[]).map((r) => (
          <path
            key={r}
            d={routePaths[r]}
            className={s.mapRoute}
            data-active={
              highlight === r || (highlight === "all" && selected.route === r)
            }
          />
        ))}
        <rect
          x="288"
          y="178"
          width="24"
          height="24"
          rx="6"
          className={s.mapDepot}
        />
        <text x="300" y="168" textAnchor="middle" className={s.mapLabel}>
          Depot
        </text>
      </svg>
      {vehicles.map((v) => {
        const isSel = v.id === selected.id;
        return (
          <button
            key={v.id}
            type="button"
            onClick={() => onSelect(v.id)}
            aria-pressed={isSel}
            aria-label={`${v.id}, ${v.status}`}
            style={{
              position: "absolute",
              left: `${(v.x / 600) * 100}%`,
              top: `${(v.y / 340) * 100}%`,
              transform: "translate(-50%, -50%)",
              width: 30,
              height: 30,
              padding: 0,
              border: 0,
              borderRadius: "50%",
              background: isSel ? "rgb(11 125 110 / 0.18)" : "transparent",
              display: "grid",
              placeItems: "center",
            }}
          >
            <span
              style={{
                width: isSel ? 16 : 12,
                height: isSel ? 16 : 12,
                borderRadius: "50%",
                background: statusColor[v.status],
                border: "3px solid #fff",
                boxShadow: "0 1px 4px rgb(20 30 50 / 0.3)",
                transition: "width 150ms, height 150ms",
              }}
            />
          </button>
        );
      })}
      <div className={s.mapCard}>
        <div className={s.kv}>
          <b>{selected.id}</b>
          <Badge tone={statusTone[selected.status]}>{selected.status}</Badge>
        </div>
        <div className={s.kv}>
          <span>Driver</span>
          <span>{selected.driver}</span>
        </div>
        <div className={s.kv}>
          <span>Route</span>
          <span>{selected.route ? routeNames[selected.route] : "—"}</span>
        </div>
        <div className={s.kv}>
          <span>Progress</span>
          <span>{selected.nextStop}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Component ---------- */
export function FleetDemo() {
  const [view, setView] = useState<View>("overview");
  const [selectedId, setSelectedId] = useState("Unit 03");
  const [routeFilter, setRouteFilter] = useState<Route | "all">("all");
  const [vehicleFilter, setVehicleFilter] = useState<Status | "all">("all");
  const [deliveryFilter, setDeliveryFilter] = useState<DeliveryStatus | "all">(
    "all",
  );
  const [scheduled, setScheduled] = useState<Record<string, string>>({});
  const [slotPick, setSlotPick] = useState<
    Record<string, (typeof slots)[number]>
  >({});
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [deliveries, setDeliveries] = useState<
    { id: string; dest: string; window: string; status: DeliveryStatus }[]
  >(() => [...initialDeliveries]);
  const [deliveryQuery, setDeliveryQuery] = useState("");
  const [drivers, setDrivers] = useState(initialDrivers);
  const [assignRoute, setAssignRoute] = useState<Route>("north");

  const selected = vehicles.find((v) => v.id === selectedId) ?? vehicles[0]!;
  const openAlerts = alerts.filter((a) => !scheduled[a.id]).length;
  const nav: NavItem<View>[] = [
    { id: "overview", label: "Overview", icon: "grid" },
    { id: "map", label: "Fleet map", icon: "map" },
    { id: "vehicles", label: "Vehicles", icon: "truck" },
    { id: "drivers", label: "Drivers", icon: "users" },
    { id: "deliveries", label: "Deliveries", icon: "package" },
    {
      id: "maintenance",
      label: "Maintenance",
      icon: "wrench",
      badge: openAlerts,
    },
  ];

  const statusCounts = (
    ["On route", "Delayed", "Idle", "Maintenance"] as Status[]
  ).map((st) => ({
    status: st,
    // Scaled to the 42-vehicle sample fleet shown in the stats.
    count: { "On route": 31, Delayed: 4, Idle: 4, Maintenance: 3 }[st],
  }));

  const heads: Record<View, [string, string]> = {
    overview: ["Fleet overview", "Today’s operations across all depots."],
    map: ["Fleet map", "Planned routes and last reported vehicle positions."],
    vehicles: [
      "Vehicles",
      "Registry, status and efficiency. Select a vehicle for details.",
    ],
    drivers: [
      "Drivers",
      `${drivers.filter((d) => d.onDuty).length} on duty · daily limit ${MAX_HOURS} h`,
    ],
    deliveries: [
      "Deliveries",
      `${deliveries.filter((d) => d.status === "Delivered").length} of ${deliveries.length} delivered today`,
    ],
    maintenance: ["Maintenance", `${openAlerts} open alerts`],
  };

  const selectVehicle = (id: string) => {
    setSelectedId(id);
    setRouteFilter("all");
  };

  const renderAlert = (a: (typeof alerts)[number]) => (
    <li key={a.id} className={s.row}>
      <span className={s.dot} data-tone={severityTone[a.severity]} />
      <span className={s.rowMain}>
        <b>{a.issue}</b>
        <small>
          {a.vehicle} · {a.severity} priority
        </small>
      </span>
      {scheduled[a.id] ? (
        <>
          <Badge tone="success">✓ {scheduled[a.id]}</Badge>
          <button
            type="button"
            className={s.actionBtn}
            onClick={() =>
              setScheduled((m) => Object.fromEntries(Object.entries(m).filter(([k]) => k !== a.id)))
            }
          >
            Cancel
          </button>
        </>
      ) : (
        <>
          <SelectFilter
            label={`Workshop slot for ${a.vehicle}`}
            options={slots.map((v) => ({ value: v, label: v }))}
            value={slotPick[a.id] ?? slots[0]}
            onChange={(v) => setSlotPick((m) => ({ ...m, [a.id]: v }))}
          />
          <button
            type="button"
            className={s.actionBtn}
            onClick={() =>
              setScheduled((m) => ({
                ...m,
                [a.id]: slotPick[a.id] ?? slots[0],
              }))
            }
          >
            Schedule
          </button>
        </>
      )}
    </li>
  );

  return (
    <DemoShell
      name="FLEETOS"
      domain="fleetos.orvyn.app"
      accent="#0b7d6e"
      accentSoft="#e2f3f0"
      workspace="Nordline Logistics"
      user={{ initials: "MK", name: "Mia Krüger", role: "Fleet manager" }}
      nav={nav}
      active={view}
      onNavigate={setView}
      title={heads[view][0]}
      subtitle={heads[view][1]}
      actions={
        view === "map" ? (
          <Segmented
            label="Highlight route"
            options={[
              { value: "all", label: "All" },
              { value: "north", label: "North" },
              { value: "east", label: "East" },
              { value: "south", label: "South" },
              { value: "west", label: "West" },
            ]}
            value={routeFilter}
            onChange={(r) => {
              setRouteFilter(r);
              const v = vehicles.find((x) => x.route === r);
              if (v) setSelectedId(v.id);
            }}
          />
        ) : null
      }
    >
      {view === "overview" && (
        <>
          <div className={s.grid4}>
            <StatCard
              label="Active vehicles"
              value="38 / 42"
              delta="90% of fleet"
              tone="neutral"
            />
            <StatCard
              label="Deliveries today"
              value="412"
              delta="↑ 6% vs last Monday"
            />
            <StatCard
              label="On-time rate"
              value="94.2%"
              delta="↑ 1.4 pts this week"
            />
            <StatCard
              label="Fleet utilisation"
              value="81%"
              delta="Target 85%"
              tone="warning"
            />
          </div>
          <div className={s.split}>
            <Panel title="Fleet map" meta="Select a vehicle">
              <FleetMap
                vehicles={vehicles}
                selected={selected}
                onSelect={selectVehicle}
                highlight="all"
              />
            </Panel>
            <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
              <Panel title="Vehicle status">
                {statusCounts.map((c) => (
                  <div
                    key={c.status}
                    className={s.hbar}
                    style={{ gridTemplateColumns: "92px 1fr 28px" }}
                  >
                    <span>{c.status}</span>
                    <span className={s.hbarTrack}>
                      <i
                        style={{
                          width: `${(c.count / 42) * 100}%`,
                          background: statusColor[c.status],
                        }}
                      />
                    </span>
                    <b className={s.num}>{c.count}</b>
                  </div>
                ))}
              </Panel>
              <Panel
                title="Maintenance alerts"
                meta={
                  <button
                    type="button"
                    className={s.actionBtn}
                    onClick={() => setView("maintenance")}
                  >
                    View all
                  </button>
                }
              >
                <ul className={s.list}>
                  {alerts.slice(0, 2).map(renderAlert)}
                </ul>
              </Panel>
            </div>
          </div>
          <Panel title="Route performance" meta="Today">
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col">Route</th>
                    <th scope="col" className={s.num}>
                      Stops
                    </th>
                    <th scope="col" className={`${s.num} ${s.hideSm}`}>
                      Distance
                    </th>
                    <th scope="col">On time</th>
                  </tr>
                </thead>
                <tbody>
                  {routePerformance.map((r) => (
                    <tr key={r.route}>
                      <td>{r.route}</td>
                      <td className={s.num}>{r.stops}</td>
                      <td className={`${s.num} ${s.hideSm}`}>{r.distance}</td>
                      <td style={{ minWidth: 120 }}>
                        <Progress
                          value={r.onTime}
                          tone={r.onTime < 90 ? "warning" : "accent"}
                          label={`${r.route} on-time rate`}
                        />
                        <small className={s.muted}>{r.onTime}%</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}

      {view === "map" && (
        <>
          <Panel title="Routes" meta="Positions shown are sample data">
            <FleetMap
              vehicles={vehicles}
              selected={selected}
              onSelect={selectVehicle}
              highlight={routeFilter}
            />
          </Panel>
          <PreviewNote>
            Concept preview — a production version would connect to GPS or
            telematics providers.
          </PreviewNote>
        </>
      )}

      {view === "vehicles" && (
        <Panel
          title="Fleet registry"
          meta={
            <Segmented
              label="Filter by status"
              options={[
                { value: "all", label: "All" },
                { value: "On route", label: "On route" },
                { value: "Idle", label: "Idle" },
                { value: "Maintenance", label: "Maintenance" },
              ]}
              value={vehicleFilter}
              onChange={setVehicleFilter}
            />
          }
        >
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">Vehicle</th>
                  <th scope="col">Status</th>
                  <th scope="col" className={s.hideSm}>
                    Driver
                  </th>
                  <th scope="col">Utilisation</th>
                  <th scope="col" className={`${s.num} ${s.hideSm}`}>
                    Fuel L/100 km
                  </th>
                </tr>
              </thead>
              <tbody>
                {vehicles
                  .filter(
                    (v) =>
                      vehicleFilter === "all" ||
                      v.status === vehicleFilter ||
                      (vehicleFilter === "On route" && v.status === "Delayed"),
                  )
                  .map((v) => (
                    <tr key={v.id} aria-selected={v.id === selected.id}>
                      <td>
                        <button
                          type="button"
                          className={s.rowBtn}
                          onClick={() => setSelectedId(v.id)}
                          aria-pressed={v.id === selected.id}
                        >
                          <b>{v.id}</b>
                        </button>
                      </td>
                      <td>
                        <Badge tone={statusTone[v.status]}>{v.status}</Badge>
                      </td>
                      <td className={s.hideSm}>{v.driver}</td>
                      <td style={{ minWidth: 110 }}>
                        <Progress
                          value={v.utilisation}
                          label={`${v.id} utilisation`}
                        />
                        <small className={s.muted}>{v.utilisation}%</small>
                      </td>
                      <td className={`${s.num} ${s.hideSm}`}>
                        {v.fuel.toFixed(1)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className={s.insight} style={{ marginTop: 12 }}>
            <b>
              {selected.id} · {selected.status}
            </b>
            <span>
              Driver {selected.driver} ·{" "}
              {selected.route ? routeNames[selected.route] : "no route"} ·{" "}
              {selected.nextStop} · {selected.fuel.toFixed(1)} L/100 km
            </span>
            {selected.status === "Idle" ? (
              <span className={s.form}>
                <SelectFilter
                  label="Route to assign"
                  options={(Object.keys(routeNames) as Route[]).map((r) => ({
                    value: r,
                    label: routeNames[r],
                  }))}
                  value={assignRoute}
                  onChange={setAssignRoute}
                />
                <button
                  type="button"
                  className={s.primaryBtn}
                  onClick={() =>
                    setVehicles((vs) =>
                      vs.map((v) =>
                        v.id === selected.id
                          ? {
                              ...v,
                              status: "On route",
                              route: assignRoute,
                              nextStop: "Stop 1 of 8",
                              utilisation: 60,
                            }
                          : v,
                      ),
                    )
                  }
                >
                  Dispatch
                </button>
              </span>
            ) : selected.status === "On route" ||
              selected.status === "Delayed" ? (
              <span className={s.form}>
                <button
                  type="button"
                  className={s.actionBtn}
                  onClick={() =>
                    setVehicles((vs) =>
                      vs.map((v) =>
                        v.id === selected.id
                          ? {
                              ...v,
                              status: "Idle",
                              route: null,
                              nextStop: "Awaiting dispatch",
                              x: 272,
                              y: 214,
                            }
                          : v,
                      ),
                    )
                  }
                >
                  Recall to depot
                </button>
              </span>
            ) : null}
          </div>
        </Panel>
      )}

      {view === "drivers" && (
        <Panel title="Shift board" meta="Hours driven today">
          <ul className={s.list}>
            {drivers.map((d) => (
              <li key={d.name} className={s.row}>
                <span className={s.rowMain}>
                  <b>{d.name}</b>
                  <small>
                    {d.vehicle} · {d.hours.toFixed(1)} h of {MAX_HOURS} h
                  </small>
                </span>
                <span style={{ width: 110 }} className={s.hideSm}>
                  <Progress
                    value={(d.hours / MAX_HOURS) * 100}
                    tone={d.hours > 7 ? "warning" : "accent"}
                    label={`${d.name} driving hours`}
                  />
                </span>
                {d.onDuty && d.hours > 7 ? (
                  <Badge tone="warning">Rest due</Badge>
                ) : null}
                <button
                  type="button"
                  className={s.actionBtn}
                  aria-pressed={d.onDuty}
                  onClick={() =>
                    setDrivers((ds) =>
                      ds.map((x) =>
                        x.name === d.name ? { ...x, onDuty: !x.onDuty } : x,
                      ),
                    )
                  }
                >
                  {d.onDuty ? "On duty" : "Off duty"}
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {view === "deliveries" && (
        <Panel
          title="Today’s schedule"
          meta={
            <Segmented
              label="Filter deliveries"
              options={[
                { value: "all", label: "All" },
                { value: "In transit", label: "In transit" },
                { value: "Delivered", label: "Delivered" },
                { value: "Delayed", label: "Delayed" },
              ]}
              value={deliveryFilter}
              onChange={setDeliveryFilter}
            />
          }
        >
          <input
            className={s.input}
            style={{ width: "100%" }}
            type="search"
            value={deliveryQuery}
            onChange={(e) => setDeliveryQuery(e.target.value)}
            placeholder="Search by ID or destination"
            aria-label="Search deliveries"
          />
          <ul className={s.list}>
            {deliveries
              .filter((d) =>
                `${d.id} ${d.dest}`
                  .toLowerCase()
                  .includes(deliveryQuery.trim().toLowerCase()),
              )
              .filter(
                (d) => deliveryFilter === "all" || d.status === deliveryFilter,
              )
              .map((d) => (
                <li key={d.id} className={s.row}>
                  <span className={s.dot} data-tone={deliveryTone[d.status]} />
                  <span className={s.rowMain}>
                    <b>{d.dest}</b>
                    <small>
                      {d.id} · Window {d.window}
                    </small>
                  </span>
                  <Badge tone={deliveryTone[d.status]}>{d.status}</Badge>
                  {d.status === "In transit" || d.status === "Delayed" ? (
                    <button
                      type="button"
                      className={s.actionBtn}
                      onClick={() =>
                        setDeliveries((ds) =>
                          ds.map((x) =>
                            x.id === d.id ? { ...x, status: "Delivered" } : x,
                          ),
                        )
                      }
                    >
                      Mark delivered
                    </button>
                  ) : null}
                </li>
              ))}
          </ul>
        </Panel>
      )}

      {view === "maintenance" && (
        <>
          <Panel title="Alerts">
            <ul className={s.list}>{alerts.map(renderAlert)}</ul>
          </Panel>
          <PreviewNote>
            Concept preview — changes are kept only in this browser tab.
          </PreviewNote>
        </>
      )}
    </DemoShell>
  );
}
