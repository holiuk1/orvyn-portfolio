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
  SelectFilter,
  StatCard,
} from "./widgets";
import s from "./demo.module.css";

/* ---------- Illustrative sample data (simulated residence, no real devices) ---------- */
type View =
  | "home"
  | "concierge"
  | "rooms"
  | "climate"
  | "lighting"
  | "media"
  | "security"
  | "routines"
  | "energy";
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
const roomWords: [RoomId, RegExp][] = [
  ["hall", /\b(hall|entrance|foyer)\b/],
  ["living", /\b(living|lounge)\b/],
  ["kitchen", /\b(kitchen|dining)\b/],
  ["study", /\b(study|office|library)\b/],
  ["cinema", /\b(cinema|theat(re|er))\b/],
  ["suite", /\b(suite|bedroom)\b/],
  ["terrace", /\b(terrace|pool|garden)\b/],
];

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
const clampTemp = (t: number) => Math.min(28, Math.max(16, t));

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
const doorIn = (t: string): Door =>
  /garage/.test(t)
    ? "Garage access"
    : /service|back/.test(t)
      ? "Service entrance"
      : /terrace|patio/.test(t)
        ? "Terrace doors"
        : "Front door";

const cameraList = [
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

const playlists = [
  "Quiet Evenings",
  "Piano Morning",
  "Jazz After Dark",
  "Dinner, Low",
  "Rain & Silence",
] as const;
type Playlist = (typeof playlists)[number];
interface AudioZone {
  room: string;
  playing: boolean;
  volume: number;
  playlist: Playlist;
}
const initialAudio: AudioZone[] = [
  "Living room",
  "Kitchen & dining",
  "Study",
  "Primary suite",
  "Primary bathroom",
  "Terrace & pool",
].map((room) => ({
  room,
  playing: false,
  volume: 22,
  playlist: "Quiet Evenings",
}));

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
type RoutineId = "morning" | "evening" | "night" | "away";
const routines: { id: RoutineId; name: string; when: string; does: string }[] =
  [
    {
      id: "morning",
      name: "Morning",
      when: "Weekdays · 07:00",
      does: "Welcome scene, suite at 21°, Piano Morning in the kitchen",
    },
    {
      id: "evening",
      name: "Evening",
      when: "Every day · at sunset",
      does: "Evening scene, living areas at 21.5°, doors locked",
    },
    {
      id: "night",
      name: "Night",
      when: "Every day · 23:30",
      does: "Night scene, all doors locked, alarm armed · home, music off",
    },
    {
      id: "away",
      name: "Away",
      when: "When everyone has left",
      does: "All lights off, doors locked, alarm armed · away",
    },
  ];

/* ---------- Component ---------- */
export function AurelDemo() {
  const [view, setView] = useState<View>("home");
  const [scene, setScene] = useState<Scene | null>("evening");
  const [levels, setLevels] = useState<Levels>(scenes.evening.levels);
  const [targets, setTargets] = useState(initialTargets);
  const [locks, setLocks] = useState(allLocked);
  const [alarm, setAlarm] = useState<Alarm>("disarmed");
  const [cams, setCams] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(cameraList.map((c) => [c.name, true])),
  );
  const [audio, setAudio] = useState(initialAudio);
  const [cinemaOn, setCinemaOn] = useState(false);
  const [routineOn, setRoutineOn] = useState<Record<RoutineId, boolean>>({
    morning: true,
    evening: true,
    night: true,
    away: false,
  });
  const [room, setRoom] = useState<RoomId>("living");
  const [pending, setPending] = useState<Pending | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      from: "aurel",
      text: "Good evening, Elena. Everything is calm at Villa Serrana. Ask me anything about the house.",
    },
  ]);

  /* ----- actions (one set, used by controls, concierge and routines) ----- */
  const applyScene = (k: Scene) => {
    setScene(k);
    setLevels(scenes[k].levels);
  };
  const setLevel = (id: RoomId, v: number) => {
    setScene(null);
    setLevels((l) => ({ ...l, [id]: v }));
  };
  const setZones = (ids: ZoneId[], t: number) =>
    setTargets((ts) => ({
      ...ts,
      ...Object.fromEntries(ids.map((id) => [id, clampTemp(t)])),
    }));
  const setZone = (name: string, patch: Partial<AudioZone>) =>
    setAudio((as) => as.map((a) => (a.room === name ? { ...a, ...patch } : a)));
  const playIn = (name: string, playlist: Playlist, volume = 18) =>
    setZone(name, { playing: true, playlist, volume });
  const stopMusic = () =>
    setAudio((as) => as.map((a) => ({ ...a, playing: false })));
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
  const toggleCam = (name: string) =>
    cams[name]
      ? confirm(`Switch off the ${name.toLowerCase()} camera?`, () =>
          setCams((c) => ({ ...c, [name]: false })),
        )
      : setCams((c) => ({ ...c, [name]: true }));

  // Routines run unattended, so they may lock and arm but never unlock, disarm or switch cameras off.
  const runRoutine = (id: RoutineId): string[] => {
    switch (id) {
      case "morning":
        applyScene("welcome");
        setZones(["suite"], 21);
        playIn("Kitchen & dining", "Piano Morning", 20);
        return [
          "Lights: Welcome scene",
          "Primary suite at 21°",
          "Music: Piano Morning in the kitchen",
        ];
      case "evening":
        applyScene("evening");
        setZones(["living", "kitchen"], 21.5);
        setLocks(allLocked);
        return [
          "Lights: Evening scene",
          "Living areas set to 21.5°",
          "All doors locked",
        ];
      case "night":
        applyScene("night");
        setLocks(allLocked);
        setAlarm("armed_home");
        stopMusic();
        setCinemaOn(false);
        return [
          "Lights: Night scene",
          "All doors locked",
          "Alarm armed · home",
          "Music off",
        ];
      case "away":
        applyScene("off");
        setLocks(allLocked);
        setAlarm("armed_away");
        stopMusic();
        setCinemaOn(false);
        return ["All lights off", "All doors locked", "Alarm armed · away"];
    }
  };

  /* ----- demo concierge: rule-based, maps phrases to the same actions ----- */
  const interpret = (raw: string): Message => {
    const t = raw.toLowerCase();
    const reply = (text: string, actions?: string[]): Message => ({
      from: "aurel",
      text,
      actions,
    });
    const roomIn = roomWords.find(([, re]) => re.test(t))?.[0];
    const zoneIn = (zones.find((z) => z.id === roomIn)?.id ??
      (/\bbath/.test(t) ? "bath" : "living")) as ZoneId;
    const zoneName = (id: ZoneId) => zones.find((z) => z.id === id)!.name;

    if (/\bunlock\b/.test(t)) {
      unlock(doorIn(t));
      return reply("Unlocking needs your confirmation. Please confirm above.");
    }
    if (/\bdisarm\b|alarm off/.test(t)) {
      changeAlarm("disarmed");
      return reply("Disarming needs your confirmation. Please confirm above.");
    }
    if (/\bcameras?\b/.test(t)) {
      if (/\boff\b|disable|stop/.test(t)) {
        confirm("Switch off all cameras?", () =>
          setCams(Object.fromEntries(cameraList.map((c) => [c.name, false]))),
        );
        return reply(
          "Switching cameras off needs your confirmation. Please confirm above.",
        );
      }
      setCams(Object.fromEntries(cameraList.map((c) => [c.name, true])));
      return reply("All cameras are on.", ["4 cameras recording"]);
    }
    if (/\b(arm|alarm)\b/.test(t)) {
      const away = /away|leaving|out/.test(t);
      setAlarm(away ? "armed_away" : "armed_home");
      return reply("The alarm is armed.", [
        `Alarm: ${away ? "Armed · away" : "Armed · home"}`,
      ]);
    }
    if (/\block\b/.test(t)) {
      setLocks(allLocked);
      return reply("All doors are locked.", ["4 doors locked"]);
    }
    if (/\bevening\b/.test(t))
      return reply(
        "The house is ready for the evening.",
        runRoutine("evening"),
      );
    if (/\b(good ?night|bed ?time|sleep)\b/.test(t))
      return reply(
        "Good night. Only a faint path light stays on.",
        runRoutine("night"),
      );
    if (/\b(good morning|wake)\b/.test(t))
      return reply(
        "Good morning. The house is waking up.",
        runRoutine("morning"),
      );
    if (/\b(leaving|going out|away)\b/.test(t))
      return reply(
        "Have a good trip. The house is secured.",
        runRoutine("away"),
      );
    if (/\b(dinner|romantic|guests?)\b/.test(t)) {
      applyScene("dinner");
      setZones(["living", "kitchen"], 21.5);
      playIn("Kitchen & dining", "Dinner, Low");
      return reply(
        "Low amber light over the table and a soft glow in the garden.",
        [
          "Lights: Dinner scene",
          "Kitchen & living at 21.5°",
          "Music: Dinner, Low · 18%",
        ],
      );
    }
    if (
      /\b(movie|film|cinema|screening)\b/.test(t) &&
      !/\b(lights?|temperature|degrees?|°)/.test(t)
    ) {
      applyScene("cinema");
      setZones(["cinema"], 21);
      setCinemaOn(true);
      stopMusic();
      return reply("The cinema is ready. Lights are down.", [
        "Lights: Cinema scene",
        "Cinema at 21°",
        "Projector on",
        "Music paused",
      ]);
    }
    if (
      /\b(stop|pause|mute)\b.*\bmusic\b|\bmusic\b.*\b(off|stop)\b|\bsilence\b/.test(
        t,
      )
    ) {
      stopMusic();
      return reply("Music is off everywhere.");
    }
    if (/\b(music|play|jazz|piano)\b/.test(t)) {
      const list =
        playlists.find((p) => t.includes(p.toLowerCase().split(/[ ,]/)[0]!)) ??
        "Quiet Evenings";
      const name = rooms.find((r) => r.id === roomIn)?.name;
      const zone = audio.find((a) => a.room === name)?.room ?? "Living room";
      playIn(zone, list, 22);
      return reply(`Playing ${list} in the ${zone.toLowerCase()}.`, [
        `Music: ${list} · 22%`,
      ]);
    }
    if (/\b(lights?|lamps?|dim|brighten|bright)\b/.test(t)) {
      const pct = Number(t.match(/(\d{1,3})\s*%/)?.[1]);
      const value = /\boff\b/.test(t)
        ? 0
        : Number.isFinite(pct)
          ? Math.min(100, pct)
          : /\bdim\b/.test(t)
            ? 25
            : 70;
      if (roomIn) {
        setLevel(roomIn, value);
        return reply("Done.", [
          `${rooms.find((r) => r.id === roomIn)!.name}: ${value ? `${value}%` : "off"}`,
        ]);
      }
      if (value === 0) {
        applyScene("off");
        return reply("All lights are off.", ["Lights: All off"]);
      }
      setScene(null);
      setLevels((l) => ({ ...l, living: value, kitchen: value }));
      return reply("Lights set where you are.", [
        `Living room and kitchen: ${value}%`,
      ]);
    }
    const deg = t.match(/\b(1[6-9]|2[0-8])(?:[.,]5)?\b/)?.[0];
    if (deg && /°|degree|temperature|warm|heat|cool|\bset\b/.test(t)) {
      const target = Number(deg.replace(",", "."));
      setZones([zoneIn], target);
      return reply("Temperature set.", [
        `${zoneName(zoneIn)}: ${clampTemp(target).toFixed(1)}°`,
      ]);
    }
    if (
      /\b(too (warm|hot)|cooler)\b/.test(t) ||
      /\b(too cold|warmer)\b/.test(t)
    ) {
      const next = targets[zoneIn] + (/\b(too cold|warmer)\b/.test(t) ? 1 : -1);
      setZones([zoneIn], next);
      return reply("Adjusted.", [
        `${zoneName(zoneIn)}: ${clampTemp(next).toFixed(1)}°`,
      ]);
    }
    if (/\b(open|status|secure|locked|anything)\b/.test(t)) {
      return reply(
        unlocked.length
          ? `Unlocked: ${unlocked.join(", ")}. The guest window is open.`
          : "All doors are locked. The guest window is open.",
        [
          `Alarm: ${alarmLabel[alarm]}`,
          `${Object.values(cams).filter(Boolean).length} of 4 cameras on`,
        ],
      );
    }
    return reply(
      "I did not find an action for that. In demo mode I understand lights, temperature, music, scenes, locks, alarm and cameras. Try one of the suggestions.",
    );
  };
  const ask = (text: string) => {
    const q = text.trim();
    if (!q) return;
    const answer = interpret(q);
    setMessages((m) => [...m, { from: "you", text: q }, answer]);
  };

  const lightsKw =
    rooms.reduce((sum, r) => sum + (r.watts * levels[r.id]) / 100, 0) / 1000;
  const lightsOn = rooms.filter((r) => levels[r.id] > 0).length;
  const playing = audio.filter((a) => a.playing).length;
  const mediaKw = playing * 0.05 + (cinemaOn ? 0.45 : 0);
  const climateKw = alarm === "armed_away" ? 0.2 : 0.6;
  const powerKw = 0.9 + lightsKw + mediaKw + climateKw;

  const nav: NavItem<View>[] = [
    { id: "home", label: "Residence", icon: "home" },
    { id: "concierge", label: "Concierge", icon: "chat" },
    { id: "rooms", label: "Rooms", icon: "grid" },
    { id: "climate", label: "Climate", icon: "thermometer" },
    { id: "lighting", label: "Lighting", icon: "bulb", badge: lightsOn },
    {
      id: "media",
      label: "Entertainment",
      icon: "play",
      badge: playing + (cinemaOn ? 1 : 0),
    },
    { id: "security", label: "Security", icon: "shield" },
    { id: "routines", label: "Routines", icon: "clock" },
    { id: "energy", label: "Energy", icon: "bolt" },
  ];
  const selectedRoom = rooms.find((r) => r.id === room)!;
  const heads: Record<View, [string, string]> = {
    home: [
      "Good evening, Elena",
      "Villa Serrana · simulated residence in demo mode.",
    ],
    concierge: [
      "Concierge",
      "Ask in plain words. The house acts and tells you what it did.",
    ],
    rooms: [selectedRoom.name, "Everything in one room."],
    climate: ["Climate", "Target temperature for each zone."],
    lighting: [
      "Lighting",
      `${lightsOn} of ${rooms.length} rooms lit${scene ? ` · ${scenes[scene].label} scene` : ""}`,
    ],
    media: [
      "Entertainment",
      `${playing} room${playing === 1 ? "" : "s"} playing · cinema ${cinemaOn ? "on" : "off"}`,
    ],
    security: [
      "Security",
      "Locks, alarm and cameras. Unlocking, disarming and cameras off always ask first.",
    ],
    routines: [
      "Routines",
      "Automations that run on their own. They can lock and arm, never unlock or disarm.",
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
  const lightRow = (r: (typeof rooms)[number]) => (
    <li key={r.id} className={s.row}>
      <input
        type="checkbox"
        className={s.check}
        checked={levels[r.id] > 0}
        onChange={() => setLevel(r.id, levels[r.id] > 0 ? 0 : 60)}
        aria-label={`${r.name} lights`}
      />
      <span className={s.rowMain}>
        <b>{r.name}</b>
        <small>{levels[r.id] ? `${levels[r.id]}% · warm white` : "Off"}</small>
      </span>
      <input
        type="range"
        className={s.range}
        min={0}
        max={100}
        step={5}
        value={levels[r.id]}
        onChange={(e) => setLevel(r.id, Number(e.target.value))}
        aria-label={`${r.name} brightness`}
      />
    </li>
  );
  const zoneRow = (z: (typeof zones)[number]) => (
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
  );
  const audioRow = (a: AudioZone) => (
    <li key={a.room} className={s.row}>
      <button
        type="button"
        className={s.actionBtn}
        aria-pressed={a.playing}
        aria-label={`${a.playing ? "Pause" : "Play"} music in ${a.room}`}
        onClick={() => setZone(a.room, { playing: !a.playing })}
      >
        {a.playing ? "❚❚" : "▶"}
      </button>
      <span className={s.rowMain}>
        <b>{a.room}</b>
        <small>
          {a.playing ? `${a.playlist} · ${a.volume}%` : "Not playing"}
        </small>
      </span>
      <SelectFilter
        label={`Playlist in ${a.room}`}
        options={playlists.map((p) => ({ value: p, label: p }))}
        value={a.playlist}
        onChange={(p) => setZone(a.room, { playlist: p })}
      />
      <input
        type="range"
        className={`${s.range} ${s.hideSm}`}
        min={0}
        max={60}
        value={a.volume}
        onChange={(e) => setZone(a.room, { volume: Number(e.target.value) })}
        aria-label={`Volume in ${a.room}`}
      />
    </li>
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
          <span className={s.form}>
            <button
              type="button"
              className={s.primaryBtn}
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
            <Panel
              title="Rooms"
              meta={
                <button
                  type="button"
                  className={s.actionBtn}
                  onClick={() => setView("rooms")}
                >
                  Open
                </button>
              }
            >
              <ul className={s.list}>
                {rooms.slice(0, 5).map((r) => (
                  <li key={r.id} className={s.row}>
                    <button
                      type="button"
                      className={s.rowBtn}
                      onClick={() => {
                        setRoom(r.id);
                        setView("rooms");
                      }}
                    >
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
                    </button>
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
              {messages.slice(-6).map((m, i) => (
                <li
                  key={messages.length - 6 + i}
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
            <form
              className={s.form}
              style={{ marginTop: 10 }}
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
                setInput("");
              }}
            >
              <input
                className={s.input}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. Dim the study lights to 30%"
                aria-label="Message to the concierge"
                maxLength={160}
              />
              <button
                type="submit"
                className={s.primaryBtn}
                disabled={!input.trim()}
              >
                Send
              </button>
            </form>
          </Panel>
          <Panel title="Try asking">
            <div className={s.form}>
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

      {view === "rooms" && (
        <>
          <div className={s.form} role="group" aria-label="Room">
            {rooms.map((r) => (
              <button
                key={r.id}
                type="button"
                className={s.actionBtn}
                aria-pressed={r.id === room}
                onClick={() => setRoom(r.id)}
              >
                {r.name}
              </button>
            ))}
          </div>
          <div className={s.splitEven}>
            <Panel title="Lighting">
              <ul className={s.list}>{lightRow(selectedRoom)}</ul>
            </Panel>
            <Panel title="Climate">
              {zones.some((z) => z.id === room) ? (
                <ul className={s.list}>
                  {zoneRow(zones.find((z) => z.id === room)!)}
                </ul>
              ) : (
                <small className={s.muted}>
                  {room === "terrace"
                    ? "Outdoor area · 14° outside"
                    : "Follows the living room zone"}
                </small>
              )}
            </Panel>
          </div>
          <Panel
            title="Music & presence"
            meta={
              room === "living" || room === "kitchen" ? (
                <Badge tone="accent">Occupied</Badge>
              ) : (
                <Badge>Empty</Badge>
              )
            }
          >
            {audio.some((a) => a.room === selectedRoom.name) ? (
              <ul className={s.list}>
                {audioRow(audio.find((a) => a.room === selectedRoom.name)!)}
              </ul>
            ) : room === "cinema" ? (
              <button
                type="button"
                className={s.actionBtn}
                aria-pressed={cinemaOn}
                onClick={() => setCinemaOn((v) => !v)}
              >
                {cinemaOn ? "Cinema on · switch off" : "Switch cinema on"}
              </button>
            ) : (
              <small className={s.muted}>No speakers in this room.</small>
            )}
          </Panel>
        </>
      )}

      {view === "climate" && (
        <Panel title="Zones" meta="Heat pump · auto">
          <ul className={s.list}>{zones.map(zoneRow)}</ul>
        </Panel>
      )}

      {view === "lighting" && (
        <Panel title="Rooms" meta="Switch or dim each room">
          <ul className={s.list}>{rooms.map(lightRow)}</ul>
        </Panel>
      )}

      {view === "media" && (
        <>
          <Panel
            title="Multi-room audio"
            meta={
              <button
                type="button"
                className={s.actionBtn}
                onClick={stopMusic}
                disabled={!playing}
              >
                Stop all
              </button>
            }
          >
            <ul className={s.list}>{audio.map(audioRow)}</ul>
          </Panel>
          <Panel
            title="Home cinema"
            meta={
              <Badge tone={cinemaOn ? "accent" : "neutral"}>
                {cinemaOn ? "On" : "Off"}
              </Badge>
            }
          >
            <div className={s.form}>
              <button
                type="button"
                className={s.primaryBtn}
                onClick={() => {
                  if (cinemaOn) {
                    setCinemaOn(false);
                    applyScene("evening");
                  } else {
                    setCinemaOn(true);
                    applyScene("cinema");
                    stopMusic();
                  }
                }}
              >
                {cinemaOn ? "End screening" : "Start screening"}
              </button>
              <small className={s.muted}>
                Starting dims the house to the Cinema scene and pauses music.
              </small>
            </div>
          </Panel>
        </>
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
                {cameraList.map((c) => (
                  <li key={c.name} className={s.row}>
                    <span className={s.rowMain}>
                      <b>{c.name}</b>
                      <small>{cams[c.name] ? c.event : "Switched off"}</small>
                    </span>
                    <button
                      type="button"
                      className={s.actionBtn}
                      aria-pressed={cams[c.name]}
                      aria-label={`${c.name} camera ${cams[c.name] ? "on" : "off"}`}
                      onClick={() => toggleCam(c.name)}
                    >
                      {cams[c.name] ? "On" : "Off"}
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}

      {view === "routines" && (
        <>
          <Panel
            title="Routines"
            meta={`${Object.values(routineOn).filter(Boolean).length} enabled`}
          >
            <ul className={s.list}>
              {routines.map((r) => (
                <li key={r.id} className={s.row}>
                  <input
                    type="checkbox"
                    className={s.check}
                    checked={routineOn[r.id]}
                    onChange={() =>
                      setRoutineOn((m) => ({ ...m, [r.id]: !m[r.id] }))
                    }
                    aria-label={`${r.name} routine enabled`}
                  />
                  <span className={s.rowMain}>
                    <b>
                      {r.name} · {r.when}
                    </b>
                    <small>{r.does}</small>
                  </span>
                  <button
                    type="button"
                    className={s.actionBtn}
                    onClick={() => {
                      const done = runRoutine(r.id);
                      setMessages((m) => [
                        ...m,
                        {
                          from: "aurel",
                          text: `${r.name} routine ran.`,
                          actions: done,
                        },
                      ]);
                    }}
                  >
                    Run now
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
          <PreviewNote>
            Schedules do not fire in the preview; use Run now to see what a
            routine does.
          </PreviewNote>
        </>
      )}

      {view === "energy" && (
        <>
          <div className={s.grid3}>
            <StatCard
              label="Power now"
              value={`${powerKw.toFixed(2)} kW`}
              delta="Follows lights, media and alarm mode"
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
          <div className={s.split}>
            <Panel title="Daily consumption" meta="Last 7 days">
              <BarChart
                data={week}
                legend={["kWh per day"]}
                summary="Daily electricity use of the simulated residence over the last seven days"
              />
            </Panel>
            <Panel title="Where it goes now" meta="kW">
              {[
                { label: "Climate", value: climateKw },
                { label: "Lighting", value: lightsKw },
                { label: "Media", value: mediaKw },
                { label: "Base load", value: 0.9 },
              ].map((d) => (
                <div key={d.label} className={s.hbar}>
                  <span>{d.label}</span>
                  <span className={s.hbarTrack}>
                    <i style={{ width: `${(d.value / powerKw) * 100}%` }} />
                  </span>
                  <b className={s.num}>{d.value.toFixed(2)}</b>
                </div>
              ))}
              <Progress
                value={18}
                tone="success"
                label="Share covered by solar"
              />
              <small className={s.muted}>18% covered by solar right now</small>
            </Panel>
          </div>
          <PreviewNote>
            Demo mode — Villa Serrana is simulated. No real device is connected
            and nothing is saved.
          </PreviewNote>
        </>
      )}
    </DemoShell>
  );
}
