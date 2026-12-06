"use client";

import { useState } from "react";
import { DemoShell, type NavItem } from "./DemoShell";
import {
  Badge,
  BarChart,
  Panel,
  PreviewNote,
  Progress,
  Segmented,
  StatCard,
} from "./widgets";
import s from "./demo.module.css";

/* ---------- Illustrative sample data (simulated residence, no real devices) ---------- */
type View =
  "home" | "concierge" | "climate" | "lighting" | "security" | "energy";
type Scene = "welcome" | "evening" | "dinner" | "cinema" | "night" | "off";
type Alarm = "disarmed" | "armed_home" | "armed_away";

const rooms = [
  { id: "hall", name: "Entrance hall", watts: 44 },
  { id: "living", name: "Living room", watts: 100 },
  { id: "kitchen", name: "Kitchen & dining", watts: 70 },
  { id: "study", name: "Study", watts: 52 },
  { id: "cinema", name: "Cinema", watts: 34 },
  { id: "suite", name: "Primary suite", watts: 62 },
  { id: "terrace", name: "Terrace & pool", watts: 94 },
] as const;
type RoomId = (typeof rooms)[number]["id"];
type Levels = Record<RoomId, number>;

// Brightness per room for each scene (0 = off).
const scenes: Record<Scene, { label: string; levels: Levels }> = {
  welcome: {
    label: "Welcome",
    levels: {
      hall: 70,
      living: 45,
      kitchen: 40,
      study: 0,
      cinema: 0,
      suite: 0,
      terrace: 0,
    },
  },
  evening: {
    label: "Evening",
    levels: {
      hall: 25,
      living: 40,
      kitchen: 35,
      study: 0,
      cinema: 0,
      suite: 0,
      terrace: 25,
    },
  },
  dinner: {
    label: "Dinner",
    levels: {
      hall: 15,
      living: 25,
      kitchen: 55,
      study: 0,
      cinema: 0,
      suite: 0,
      terrace: 30,
    },
  },
  cinema: {
    label: "Cinema",
    levels: {
      hall: 8,
      living: 0,
      kitchen: 8,
      study: 0,
      cinema: 10,
      suite: 0,
      terrace: 0,
    },
  },
  night: {
    label: "Night",
    levels: {
      hall: 8,
      living: 0,
      kitchen: 0,
      study: 0,
      cinema: 0,
      suite: 0,
      terrace: 0,
    },
  },
  off: {
    label: "All off",
    levels: {
      hall: 0,
      living: 0,
      kitchen: 0,
      study: 0,
      cinema: 0,
      suite: 0,
      terrace: 0,
    },
  },
};
const sceneOptions = (Object.keys(scenes) as Scene[]).map((k) => ({
  value: k,
  label: scenes[k].label,
}));

const zones = [
  { id: "living", name: "Living room", current: 21.3, humidity: 46 },
  { id: "kitchen", name: "Kitchen & dining", current: 21.1, humidity: 48 },
  { id: "suite", name: "Primary suite", current: 19.8, humidity: 44 },
  { id: "study", name: "Study", current: 20.9, humidity: 45 },
  { id: "bath", name: "Primary bathroom", current: 22.6, humidity: 58 },
  { id: "cinema", name: "Cinema", current: 20.7, humidity: 43 },
] as const;
type ZoneId = (typeof zones)[number]["id"];
const initialTargets: Record<ZoneId, number> = {
  living: 21,
  kitchen: 21,
  suite: 20,
  study: 21,
  bath: 23,
  cinema: 21,
};

const doors = [
  "Front door",
  "Garage access",
  "Service entrance",
  "Terrace doors",
] as const;
type Door = (typeof doors)[number];
const allLocked: Record<Door, boolean> = {
  "Front door": true,
  "Garage access": true,
  "Service entrance": true,
  "Terrace doors": true,
};

const cameras = [
  { name: "Front gate", event: "Delivery courier · 3 h ago" },
  { name: "Driveway", event: "Vehicle left · 08:14" },
  { name: "Garden", event: "Fox crossing lawn · 04:12" },
  { name: "Pool terrace", event: "No events today" },
];

const alarmOptions = [
  { value: "disarmed", label: "Disarmed" },
  { value: "armed_home", label: "Armed · home" },
  { value: "armed_away", label: "Armed · away" },
] as const;
const alarmLabel: Record<Alarm, string> = {
  disarmed: "Disarmed",
  armed_home: "Armed · home",
  armed_away: "Armed · away",
};

const week = [27.4, 31.2, 29.8, 26.1, 33.5, 35.0, 28.9].map((v, i) => ({
  label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]!,
  a: v,
}));

const prompts = [
  "Prepare the house for the evening",
  "Set a dinner atmosphere",
  "Start a movie in the cinema",
  "Good night",
  "Unlock the front door",
  "Is anything open?",
] as const;

interface Message {
  from: "you" | "aurel";
  text: string;
  actions?: string[];
}
interface Pending {
  label: string;
  apply: () => void;
}

/* ---------- Component ---------- */
export function AurelDemo() {
  const [view, setView] = useState<View>("home");
  const [scene, setScene] = useState<Scene | null>("evening");
  const [levels, setLevels] = useState<Levels>(scenes.evening.levels);
  const [targets, setTargets] = useState(initialTargets);
  const [locks, setLocks] = useState(allLocked);
  const [alarm, setAlarm] = useState<Alarm>("disarmed");
  const [pending, setPending] = useState<Pending | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      from: "aurel",
      text: "Good evening, Elena. Everything is calm at Villa Serrana. What would you like?",
    },
  ]);

  const applyScene = (k: Scene) => {
    setScene(k);
    setLevels(scenes[k].levels);
  };
  const setZones = (ids: ZoneId[], t: number) =>
    setTargets((ts) => ({
      ...ts,
      ...Object.fromEntries(ids.map((id) => [id, t])),
    }));
  const unlocked = doors.filter((d) => !locks[d]);

  // Every security-relevant action passes through one confirmation, whoever asks (UI or concierge).
  const confirm = (label: string, apply: () => void) =>
    setPending({ label, apply });
  const unlock = (d: Door) =>
    confirm(`Unlock the ${d.toLowerCase()}?`, () =>
      setLocks((l) => ({ ...l, [d]: false })),
    );
  const changeAlarm = (a: Alarm) =>
    a === "disarmed"
      ? confirm("Disarm the alarm?", () => setAlarm(a))
      : setAlarm(a);

  const ask = (p: (typeof prompts)[number]) => {
    const reply = (text: string, actions?: string[]): Message => ({
      from: "aurel",
      text,
      actions,
    });
    let answer: Message;
    switch (p) {
      case "Prepare the house for the evening":
        applyScene("evening");
        setZones(["living", "kitchen"], 21.5);
        setLocks(allLocked);
        answer = reply("The house is ready for the evening.", [
          "Lights: Evening scene",
          "Living areas set to 21.5°",
          "All doors locked",
        ]);
        break;
      case "Set a dinner atmosphere":
        applyScene("dinner");
        setZones(["living", "kitchen"], 21.5);
        answer = reply(
          "Low amber light over the table and a soft glow in the garden.",
          [
            "Lights: Dinner scene",
            "Kitchen & living at 21.5°",
            "Music: Dinner, Low · 18%",
          ],
        );
        break;
      case "Start a movie in the cinema":
        applyScene("cinema");
        setZones(["cinema"], 21);
        answer = reply("The cinema is ready. Lights are down.", [
          "Lights: Cinema scene",
          "Cinema at 21°",
          "Projector on",
        ]);
        break;
      case "Good night":
        applyScene("night");
        setLocks(allLocked);
        setAlarm("armed_home");
        answer = reply("Good night. Only a faint path light stays on.", [
          "Lights: Night scene",
          "All doors locked",
          "Alarm armed · home",
        ]);
        break;
      case "Unlock the front door":
        unlock("Front door");
        answer = reply(
          "Unlocking needs your confirmation. Please confirm above.",
        );
        break;
      case "Is anything open?":
        answer = reply(
          unlocked.length
            ? `Unlocked: ${unlocked.join(", ")}. The guest window is open.`
            : "All doors are locked. The guest window is open.",
          [`Alarm: ${alarmLabel[alarm]}`],
        );
        break;
    }
    setMessages((m) => [...m, { from: "you", text: p }, answer]);
  };

  const lightsOn = rooms.filter((r) => levels[r.id] > 0).length;
  const powerKw =
    0.9 +
    rooms.reduce((sum, r) => sum + (r.watts * levels[r.id]) / 100, 0) / 1000 +
    (alarm === "armed_away" ? 0 : 0.6);

  const nav: NavItem<View>[] = [
    { id: "home", label: "Residence", icon: "home" },
    { id: "concierge", label: "Concierge", icon: "chat" },
    { id: "climate", label: "Climate", icon: "thermometer" },
    { id: "lighting", label: "Lighting", icon: "bulb", badge: lightsOn },
    { id: "security", label: "Security", icon: "shield" },
    { id: "energy", label: "Energy", icon: "bolt" },
  ];
  const heads: Record<View, [string, string]> = {
    home: [
      "Good evening, Elena",
      "Villa Serrana · simulated residence in demo mode.",
    ],
    concierge: [
      "Concierge",
      "Ask in plain words. The house acts and tells you what it did.",
    ],
    climate: ["Climate", "Target temperature for each zone."],
    lighting: [
      "Lighting",
      `${lightsOn} of ${rooms.length} rooms lit${scene ? ` · ${scenes[scene].label} scene` : ""}`,
    ],
    security: [
      "Security",
      "Locks, alarm and cameras. Unlocking and disarming always ask first.",
    ],
    energy: ["Energy", "Consumption of the simulated residence."],
  };

  const sceneControl = (
    <Segmented
      label="Lighting scene"
      options={sceneOptions}
      value={scene ?? ("" as Scene)}
      onChange={applyScene}
    />
  );

  return (
    <DemoShell
      name="AUREL"
      domain="aurel.orvyn.app"
      accent="#7a5c39"
      accentSoft="#f4eee5"
      workspace="Villa Serrana"
      user={{ initials: "EM", name: "Elena M.", role: "Owner" }}
      nav={nav}
      active={view}
      onNavigate={setView}
      title={heads[view][0]}
      subtitle={heads[view][1]}
      actions={view === "lighting" ? sceneControl : null}
    >
      {pending && (
        <div
          className={s.insight}
          role="alertdialog"
          aria-label="Confirmation required"
        >
          <b>{pending.label}</b>
          <span>
            Security actions always need your confirmation, whether you tap a
            control or ask the concierge.
          </span>
          <span className={s.toolbar} style={{ justifyContent: "flex-start" }}>
            <button
              type="button"
              className={s.actionBtn}
              onClick={() => {
                pending.apply();
                setPending(null);
              }}
            >
              Confirm
            </button>
            <button
              type="button"
              className={s.actionBtn}
              onClick={() => setPending(null)}
            >
              Cancel
            </button>
          </span>
        </div>
      )}

      {view === "home" && (
        <>
          <div className={s.grid3}>
            <StatCard
              label="Inside"
              value={`${targets.living.toFixed(1)}°`}
              delta="Living room target"
              tone="neutral"
            />
            <StatCard
              label="Power now"
              value={`${powerKw.toFixed(2)} kW`}
              delta="Solar covering 18%"
            />
            <StatCard
              label="Security"
              value={alarmLabel[alarm]}
              delta={
                unlocked.length
                  ? `${unlocked.length} door unlocked`
                  : "All doors locked"
              }
              tone={unlocked.length ? "warning" : "success"}
            />
          </div>
          <Panel title="Scenes" meta={scene ? scenes[scene].label : "Custom"}>
            {sceneControl}
          </Panel>
          <div className={s.splitEven}>
            <Panel title="Rooms">
              <ul className={s.list}>
                {rooms.slice(0, 5).map((r) => (
                  <li key={r.id} className={s.row}>
                    <span className={s.rowMain}>
                      <b>{r.name}</b>
                      <small>
                        {levels[r.id]
                          ? `Lights ${levels[r.id]}%`
                          : "Lights off"}
                      </small>
                    </span>
                    {r.id === "living" || r.id === "kitchen" ? (
                      <Badge tone="accent">Occupied</Badge>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel
              title="Ask the concierge"
              meta={
                <button
                  type="button"
                  className={s.actionBtn}
                  onClick={() => setView("concierge")}
                >
                  Open
                </button>
              }
            >
              <ul className={s.list}>
                {prompts.slice(0, 3).map((p) => (
                  <li key={p} className={s.row}>
                    <button
                      type="button"
                      className={s.actionBtn}
                      onClick={() => {
                        ask(p);
                        setView("concierge");
                      }}
                    >
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}

      {view === "concierge" && (
        <>
          <Panel
            title="Conversation"
            meta="Demo agent · rule-based, not a language model"
          >
            <ul className={s.list} aria-live="polite">
              {messages.slice(-5).map((m, i) => (
                <li
                  key={i}
                  className={s.row}
                  style={{ alignItems: "flex-start" }}
                >
                  <span className={s.avatarSm} aria-hidden="true">
                    {m.from === "you" ? "E" : "A"}
                  </span>
                  <span className={s.rowMain}>
                    <b>{m.from === "you" ? "Elena" : "AUREL"}</b>
                    <span>{m.text}</span>
                    {m.actions?.map((a) => (
                      <small key={a}>✓ {a}</small>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Try asking">
            <div className={s.toolbar} style={{ justifyContent: "flex-start" }}>
              {prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={s.actionBtn}
                  onClick={() => ask(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </Panel>
        </>
      )}

      {view === "climate" && (
        <Panel title="Zones" meta="Heat pump · auto">
          <ul className={s.list}>
            {zones.map((z) => (
              <li key={z.id} className={s.row}>
                <span className={s.rowMain}>
                  <b>{z.name}</b>
                  <small>
                    Now {z.current.toFixed(1)}° · humidity {z.humidity}%
                  </small>
                </span>
                <button
                  type="button"
                  className={s.actionBtn}
                  aria-label={`Lower ${z.name} target`}
                  onClick={() => setZones([z.id], targets[z.id] - 0.5)}
                >
                  −
                </button>
                <b className={s.num} aria-live="polite">
                  {targets[z.id].toFixed(1)}°
                </b>
                <button
                  type="button"
                  className={s.actionBtn}
                  aria-label={`Raise ${z.name} target`}
                  onClick={() => setZones([z.id], targets[z.id] + 0.5)}
                >
                  +
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {view === "lighting" && (
        <Panel title="Rooms" meta="Tap to switch a room on or off">
          <ul className={s.list}>
            {rooms.map((r) => (
              <li key={r.id} className={s.row}>
                <input
                  type="checkbox"
                  className={s.check}
                  checked={levels[r.id] > 0}
                  onChange={() => {
                    setScene(null);
                    setLevels((l) => ({ ...l, [r.id]: l[r.id] > 0 ? 0 : 60 }));
                  }}
                  aria-label={`${r.name} lights`}
                />
                <span className={s.rowMain}>
                  <b>{r.name}</b>
                  <small>
                    {levels[r.id] ? `${levels[r.id]}% · warm white` : "Off"}
                  </small>
                </span>
                <span style={{ width: 120 }}>
                  <Progress
                    value={levels[r.id]}
                    label={`${r.name} brightness`}
                  />
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {view === "security" && (
        <>
          <Panel
            title="Alarm"
            meta={
              <Segmented
                label="Alarm mode"
                options={alarmOptions}
                value={alarm}
                onChange={changeAlarm}
              />
            }
          >
            <small className={s.muted}>
              Arming never asks. Disarming always asks for confirmation.
            </small>
          </Panel>
          <div className={s.splitEven}>
            <Panel title="Locks">
              <ul className={s.list}>
                {doors.map((d) => (
                  <li key={d} className={s.row}>
                    <span className={s.rowMain}>
                      <b>{d}</b>
                    </span>
                    <Badge tone={locks[d] ? "success" : "warning"}>
                      {locks[d] ? "Locked" : "Unlocked"}
                    </Badge>
                    <button
                      type="button"
                      className={s.actionBtn}
                      onClick={() =>
                        locks[d]
                          ? unlock(d)
                          : setLocks((l) => ({ ...l, [d]: true }))
                      }
                    >
                      {locks[d] ? "Unlock" : "Lock"}
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Cameras" meta="Demo mode · no live feed">
              <ul className={s.list}>
                {cameras.map((c) => (
                  <li key={c.name} className={s.row}>
                    <span className={s.rowMain}>
                      <b>{c.name}</b>
                      <small>{c.event}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}

      {view === "energy" && (
        <>
          <div className={s.grid3}>
            <StatCard
              label="Power now"
              value={`${powerKw.toFixed(2)} kW`}
              delta="Follows lights and alarm mode"
              tone="neutral"
            />
            <StatCard
              label="This week"
              value={`${week.reduce((a, d) => a + d.a, 0).toFixed(1)} kWh`}
              delta="↓ 6% vs last week"
            />
            <StatCard
              label="Peak tariff"
              value="18:00–21:00"
              delta="€0.31 / kWh"
              tone="warning"
            />
          </div>
          <Panel title="Daily consumption" meta="Last 7 days">
            <BarChart
              data={week}
              legend={["kWh per day"]}
              summary="Daily electricity use of the simulated residence over the last seven days"
            />
          </Panel>
          <PreviewNote>
            Demo mode — Villa Serrana is simulated. No real device is connected
            and nothing is saved.
          </PreviewNote>
        </>
      )}
    </DemoShell>
  );
}
