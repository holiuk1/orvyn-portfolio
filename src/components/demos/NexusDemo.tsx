"use client";

import { useMemo, useState } from "react";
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
  type Tone,
} from "./widgets";
import s from "./demo.module.css";

/* ---------- Illustrative sample data ---------- */
type View =
  | "overview"
  | "tasks"
  | "approvals"
  | "team"
  | "projects"
  | "reports"
  | "settings";
type Branch = "all" | "berlin" | "vienna" | "zurich";
type Range = "week" | "month";

const branches = [
  { value: "all", label: "All branches" },
  { value: "berlin", label: "Berlin" },
  { value: "vienna", label: "Vienna" },
  { value: "zurich", label: "Zurich" },
] as const;

const branchStats: Record<
  Branch,
  { projects: number; tasks: number; capacity: number }
> = {
  all: { projects: 24, tasks: 1284, capacity: 86 },
  berlin: { projects: 11, tasks: 602, capacity: 91 },
  vienna: { projects: 8, tasks: 431, capacity: 78 },
  zurich: { projects: 5, tasks: 251, capacity: 84 },
};
const branchFactor: Record<Branch, number> = {
  all: 1,
  berlin: 0.47,
  vienna: 0.34,
  zurich: 0.19,
};

const weekly = [
  { label: "Mon", a: 42, b: 18 },
  { label: "Tue", a: 58, b: 14 },
  { label: "Wed", a: 51, b: 22 },
  { label: "Thu", a: 73, b: 11 },
  { label: "Fri", a: 66, b: 16 },
  { label: "Sat", a: 21, b: 6 },
  { label: "Sun", a: 12, b: 4 },
];
const monthly = [
  { label: "W1", a: 248, b: 74 },
  { label: "W2", a: 296, b: 61 },
  { label: "W3", a: 274, b: 83 },
  { label: "W4", a: 331, b: 52 },
];

interface Task {
  id: number;
  title: string;
  dept: string;
  due: string;
  today: boolean;
  priority: "High" | "Medium" | "Low";
}
const initialTasks: Task[] = [
  {
    id: 1,
    title: "Q4 planning review",
    dept: "Operations",
    due: "Today",
    today: true,
    priority: "High",
  },
  {
    id: 2,
    title: "Approve team schedule",
    dept: "People",
    due: "Today",
    today: true,
    priority: "Medium",
  },
  {
    id: 3,
    title: "Review monthly report",
    dept: "Finance",
    due: "Thu",
    today: false,
    priority: "High",
  },
  {
    id: 4,
    title: "Onboarding checklist · Vienna",
    dept: "People",
    due: "Fri",
    today: false,
    priority: "Low",
  },
  {
    id: 5,
    title: "Supplier contract renewal",
    dept: "Procurement",
    due: "Next week",
    today: false,
    priority: "Medium",
  },
];
const priorityTone: Record<Task["priority"], Tone> = {
  High: "danger",
  Medium: "warning",
  Low: "neutral",
};

const team = [
  {
    name: "Lena Hoffmann",
    role: "Operations Lead",
    dept: "Operations",
    branch: "Berlin",
    load: 92,
  },
  {
    name: "Marco Steiner",
    role: "Finance Manager",
    dept: "Finance",
    branch: "Zurich",
    load: 74,
  },
  {
    name: "Sofia Brandt",
    role: "HR Partner",
    dept: "People",
    branch: "Vienna",
    load: 68,
  },
  {
    name: "Daniel Weber",
    role: "Project Manager",
    dept: "Operations",
    branch: "Vienna",
    load: 97,
  },
  {
    name: "Aylin Kaya",
    role: "Procurement Specialist",
    dept: "Procurement",
    branch: "Berlin",
    load: 81,
  },
  {
    name: "Tom de Vries",
    role: "IT Coordinator",
    dept: "IT",
    branch: "Berlin",
    load: 59,
  },
];
const depts = [
  { value: "all", label: "All departments" },
  { value: "Operations", label: "Operations" },
  { value: "Finance", label: "Finance" },
  { value: "People", label: "People" },
  { value: "Procurement", label: "Procurement" },
  { value: "IT", label: "IT" },
] as const;
type Dept = (typeof depts)[number]["value"];

const projects = [
  {
    name: "Warehouse process redesign",
    owner: "Lena Hoffmann",
    progress: 72,
    status: "On track",
    due: "Nov 28",
  },
  {
    name: "Branch onboarding · Zurich",
    owner: "Marco Steiner",
    progress: 45,
    status: "At risk",
    due: "Dec 12",
  },
  {
    name: "Procurement workflow rollout",
    owner: "Aylin Kaya",
    progress: 88,
    status: "On track",
    due: "Nov 21",
  },
  {
    name: "Quarterly planning cycle",
    owner: "Daniel Weber",
    progress: 30,
    status: "Planning",
    due: "Jan 09",
  },
];
const statusTone: Record<string, Tone> = {
  "On track": "success",
  "At risk": "warning",
  Planning: "neutral",
  Done: "accent",
};
const projectStatuses = ["Planning", "On track", "At risk", "Done"] as const;

const initialApprovals = [
  {
    id: 1,
    title: "Budget request #486 · €4,200",
    who: "Aylin Kaya",
    dept: "Procurement",
    age: "2 h ago",
  },
  {
    id: 2,
    title: "Leave request · 3 days",
    who: "Tom de Vries",
    dept: "IT",
    age: "5 h ago",
  },
  {
    id: 3,
    title: "New supplier · Brandt Logistik",
    who: "Lena Hoffmann",
    dept: "Operations",
    age: "Yesterday",
  },
  {
    id: 4,
    title: "Overtime · Vienna warehouse team",
    who: "Daniel Weber",
    dept: "Operations",
    age: "Yesterday",
  },
];
type Decision = "approved" | "rejected";

const activity = [
  {
    who: "Lena H.",
    what: "completed “Inventory audit · Hall B”",
    when: "12 min ago",
  },
  { who: "Marco S.", what: "approved budget request #482", when: "40 min ago" },
  { who: "Sofia B.", what: "added 2 members to Vienna team", when: "1 h ago" },
  {
    who: "Daniel W.",
    what: "moved “Planning cycle” to In progress",
    when: "2 h ago",
  },
];

const deptPerformance: Record<Range, { label: string; value: number }[]> = {
  week: [
    { label: "Operations", value: 94 },
    { label: "Finance", value: 88 },
    { label: "People", value: 91 },
    { label: "Procurement", value: 76 },
    { label: "IT", value: 83 },
  ],
  month: [
    { label: "Operations", value: 90 },
    { label: "Finance", value: 92 },
    { label: "People", value: 86 },
    { label: "Procurement", value: 81 },
    { label: "IT", value: 79 },
  ],
};

const roles = ["Administrator", "Manager", "Employee"] as const;
const permissions = [
  "View reports",
  "Approve workflows",
  "Manage team",
  "Edit settings",
] as const;
const initialMatrix: Record<string, boolean> = {
  "Administrator|View reports": true,
  "Administrator|Approve workflows": true,
  "Administrator|Manage team": true,
  "Administrator|Edit settings": true,
  "Manager|View reports": true,
  "Manager|Approve workflows": true,
  "Manager|Manage team": true,
  "Employee|View reports": true,
};

const rangeOptions = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
] as const;

/* ---------- Component ---------- */
export function NexusDemo() {
  const [view, setView] = useState<View>("overview");
  const [branch, setBranch] = useState<Branch>("all");
  const [range, setRange] = useState<Range>("week");
  const [tasks, setTasks] = useState(() =>
    initialTasks.map((t) => ({ ...t, done: false })),
  );
  const [taskFilter, setTaskFilter] = useState<"all" | "today" | "high">("all");
  const [dept, setDept] = useState<Dept>("all");
  const [matrix, setMatrix] = useState(initialMatrix);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState({
    title: "",
    dept: "Operations",
    priority: "Medium" as Task["priority"],
  });
  const [member, setMember] = useState<string | null>(null);
  const [projectState, setProjectState] = useState(() =>
    Object.fromEntries(
      projects.map((p) => [p.name, { progress: p.progress, status: p.status }]),
    ),
  );
  const [decisions, setDecisions] = useState<Record<number, Decision>>({});

  const openTasks = tasks.filter((t) => !t.done).length;
  const pendingApprovals = initialApprovals.filter(
    (a) => !decisions[a.id],
  ).length;
  const addTask = () => {
    const title = draft.title.trim();
    if (!title) return;
    setTasks((ts) => [
      {
        id: Date.now(),
        title,
        dept: draft.dept,
        due: "Today",
        today: true,
        priority: draft.priority,
        done: false,
      },
      ...ts,
    ]);
    setDraft((d) => ({ ...d, title: "" }));
  };
  const nav: NavItem<View>[] = [
    { id: "overview", label: "Overview", icon: "grid" },
    { id: "tasks", label: "My tasks", icon: "checkSquare", badge: openTasks },
    {
      id: "approvals",
      label: "Approvals",
      icon: "check",
      badge: pendingApprovals,
    },
    { id: "team", label: "Team", icon: "users" },
    { id: "projects", label: "Projects", icon: "folder" },
    { id: "reports", label: "Reports", icon: "chart" },
    { id: "settings", label: "Settings", icon: "settings" },
  ];

  const chartData = useMemo(() => {
    const base = range === "week" ? weekly : monthly;
    const f = branchFactor[branch];
    return base.map((d) => ({
      label: d.label,
      a: Math.round(d.a * f),
      b: Math.round(d.b * f),
    }));
  }, [range, branch]);

  const stats = branchStats[branch];
  const toggleTask = (id: number) =>
    setTasks((ts) =>
      ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );

  const heads: Record<View, [string, string]> = {
    overview: [
      "Good morning, Jordan",
      "Here’s what’s happening across your organisation.",
    ],
    tasks: [
      "My tasks",
      `${openTasks} open · ${tasks.length - openTasks} completed`,
    ],
    approvals: ["Approvals", `${pendingApprovals} waiting for your decision`],
    team: ["Team", "Capacity across departments and branches."],
    projects: ["Projects", "Active initiatives and delivery status."],
    reports: ["Reports", "Operational performance by department."],
    settings: ["Roles & permissions", "Control what each role can see and do."],
  };

  const actions =
    view === "overview" ? (
      <>
        <SelectFilter
          label="Branch"
          options={branches}
          value={branch}
          onChange={setBranch}
        />
        <Segmented
          label="Period"
          options={rangeOptions}
          value={range}
          onChange={setRange}
        />
      </>
    ) : view === "reports" ? (
      <Segmented
        label="Period"
        options={rangeOptions}
        value={range}
        onChange={setRange}
      />
    ) : null;

  const renderTask = (t: (typeof tasks)[number]) => (
    <li key={t.id} className={`${s.row} ${t.done ? s.done : ""}`}>
      <input
        type="checkbox"
        className={s.check}
        checked={t.done}
        onChange={() => toggleTask(t.id)}
        aria-label={`Mark “${t.title}” as ${t.done ? "open" : "done"}`}
      />
      <span className={s.rowMain}>
        <b>{t.title}</b>
        <small>
          {t.dept} · Due {t.due}
        </small>
      </span>
      <Badge tone={priorityTone[t.priority]}>{t.priority}</Badge>
    </li>
  );

  return (
    <DemoShell
      name="NEXUS"
      domain="nexus.orvyn.app"
      accent="#2659d6"
      accentSoft="#edf3ff"
      workspace="Northwind Group"
      user={{ initials: "JD", name: "Jordan Davis", role: "Administrator" }}
      nav={nav}
      active={view}
      onNavigate={setView}
      title={heads[view][0]}
      subtitle={heads[view][1]}
      actions={actions}
    >
      {view === "overview" && (
        <>
          <div className={s.grid3}>
            <StatCard
              label="Active projects"
              value={String(stats.projects)}
              delta="↑ 12.8% vs last month"
            />
            <StatCard
              label="Completed tasks"
              value={stats.tasks.toLocaleString("en-GB")}
              delta="↑ 8.2% vs last month"
            />
            <StatCard
              label="Team capacity"
              value={`${stats.capacity}%`}
              delta={
                stats.capacity > 88
                  ? "Near limit this week"
                  : "On track this week"
              }
              tone={stats.capacity > 88 ? "warning" : "success"}
            />
          </div>
          <div className={s.split}>
            <Panel
              title="Operational overview"
              meta={range === "week" ? "Last 7 days" : "Last 4 weeks"}
            >
              <BarChart
                data={chartData}
                legend={["Completed", "In progress"]}
                summary={`Tasks completed versus in progress, ${range === "week" ? "by day" : "by week"}, ${branches.find((b) => b.value === branch)?.label}`}
              />
            </Panel>
            <Panel
              title="Priority tasks"
              meta={
                <button
                  type="button"
                  className={s.actionBtn}
                  onClick={() => setView("tasks")}
                >
                  View all
                </button>
              }
            >
              <ul className={s.list}>
                {tasks
                  .filter((t) => t.priority !== "Low")
                  .slice(0, 4)
                  .map((t) => renderTask(t))}
              </ul>
            </Panel>
          </div>
          <Panel title="Recent activity">
            <ul className={s.list}>
              {activity.map((a) => (
                <li key={a.what} className={s.row}>
                  <span className={s.avatarSm} aria-hidden="true">
                    {a.who.slice(0, 1)}
                  </span>
                  <span className={s.rowMain}>
                    <b>
                      {a.who} <span className={s.muted}>{a.what}</span>
                    </b>
                  </span>
                  <small className={s.muted}>{a.when}</small>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      )}

      {view === "tasks" && (
        <Panel
          title="Assigned to me"
          meta={
            <Segmented
              label="Filter tasks"
              options={[
                { value: "all", label: "All" },
                { value: "today", label: "Due today" },
                { value: "high", label: "High priority" },
              ]}
              value={taskFilter}
              onChange={setTaskFilter}
            />
          }
        >
          <form
            className={s.form}
            onSubmit={(e) => {
              e.preventDefault();
              addTask();
            }}
          >
            <input
              className={s.input}
              value={draft.title}
              onChange={(e) =>
                setDraft((d) => ({ ...d, title: e.target.value }))
              }
              placeholder="New task title"
              aria-label="New task title"
              maxLength={80}
            />
            <SelectFilter
              label="Department"
              options={depts.slice(1)}
              value={draft.dept as Dept}
              onChange={(v) => setDraft((d) => ({ ...d, dept: v }))}
            />
            <SelectFilter
              label="Priority"
              options={[
                { value: "High", label: "High" },
                { value: "Medium", label: "Medium" },
                { value: "Low", label: "Low" },
              ]}
              value={draft.priority}
              onChange={(v) => setDraft((d) => ({ ...d, priority: v }))}
            />
            <button
              type="submit"
              className={s.primaryBtn}
              disabled={!draft.title.trim()}
            >
              Add task
            </button>
          </form>
          <input
            className={s.input}
            style={{ width: "100%", marginTop: 10 }}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks"
            aria-label="Search tasks"
          />
          <ul className={s.list}>
            {tasks
              .filter((t) =>
                t.title.toLowerCase().includes(query.trim().toLowerCase()),
              )
              .filter((t) =>
                taskFilter === "today"
                  ? t.today
                  : taskFilter === "high"
                    ? t.priority === "High"
                    : true,
              )
              .map((t) => renderTask(t))}
          </ul>
        </Panel>
      )}

      {view === "approvals" && (
        <Panel
          title="Requests"
          meta={`${initialApprovals.length - pendingApprovals} decided`}
        >
          <ul className={s.list}>
            {initialApprovals.map((a) => {
              const d = decisions[a.id];
              return (
                <li key={a.id} className={s.row}>
                  <span className={s.rowMain}>
                    <b>{a.title}</b>
                    <small>
                      {a.who} · {a.dept} · {a.age}
                    </small>
                  </span>
                  {d ? (
                    <>
                      <Badge tone={d === "approved" ? "success" : "danger"}>
                        {d === "approved" ? "Approved" : "Rejected"}
                      </Badge>
                      <button
                        type="button"
                        className={s.actionBtn}
                        onClick={() =>
                          setDecisions((m) => Object.fromEntries(Object.entries(m).filter(([k]) => Number(k) !== a.id)))
                        }
                      >
                        Undo
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className={s.primaryBtn}
                        onClick={() =>
                          setDecisions((m) => ({ ...m, [a.id]: "approved" }))
                        }
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className={s.actionBtn}
                        onClick={() =>
                          setDecisions((m) => ({ ...m, [a.id]: "rejected" }))
                        }
                      >
                        Reject
                      </button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      {view === "team" && (
        <Panel
          title="Members"
          meta={
            <SelectFilter
              label="Department"
              options={depts}
              value={dept}
              onChange={setDept}
            />
          }
        >
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Department</th>
                  <th scope="col" className={s.hideSm}>
                    Branch
                  </th>
                  <th scope="col">Capacity</th>
                </tr>
              </thead>
              <tbody>
                {team
                  .filter((m) => dept === "all" || m.dept === dept)
                  .map((m) => (
                    <tr key={m.name} aria-selected={member === m.name}>
                      <td>
                        <button
                          type="button"
                          className={s.rowBtn}
                          onClick={() =>
                            setMember(member === m.name ? null : m.name)
                          }
                          aria-expanded={member === m.name}
                        >
                          <b>{m.name}</b>
                        </button>
                        <br />
                        <small className={s.muted}>{m.role}</small>
                      </td>
                      <td>{m.dept}</td>
                      <td className={s.hideSm}>{m.branch}</td>
                      <td style={{ minWidth: 110 }}>
                        <Progress
                          value={m.load}
                          tone={m.load > 90 ? "warning" : "accent"}
                          label={`${m.name} capacity`}
                        />
                        <small className={s.muted}>{m.load}%</small>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {member ? (
            (() => {
              const m = team.find((x) => x.name === member)!;
              const own = tasks.filter((t) => t.dept === m.dept && !t.done);
              return (
                <div className={s.insight} style={{ marginTop: 12 }}>
                  <b>
                    {m.name} · {m.role}
                  </b>
                  <span>
                    {m.branch} · {m.dept} · capacity {m.load}%
                    {m.load > 90 ? " — consider reassigning work" : ""}
                  </span>
                  <span>
                    Open {m.dept} tasks:{" "}
                    {own.length ? own.map((t) => t.title).join(", ") : "none"}
                  </span>
                </div>
              );
            })()
          ) : (
            <small className={s.muted}>Select a name to see details.</small>
          )}
        </Panel>
      )}

      {view === "projects" && (
        <div className={s.splitEven}>
          {projects.map((p0) => {
            const p = { ...p0, ...projectState[p0.name]! };
            const update = (
              patch: Partial<{ progress: number; status: string }>,
            ) =>
              setProjectState((m) => ({
                ...m,
                [p.name]: { ...m[p.name]!, ...patch },
              }));
            return (
              <Panel
                key={p.name}
                title={p.name}
                meta={<Badge tone={statusTone[p.status]}>{p.status}</Badge>}
              >
                <div className={s.kv}>
                  <span>Owner</span>
                  <span>{p.owner}</span>
                </div>
                <div className={s.kv} style={{ margin: "6px 0 10px" }}>
                  <span>Due</span>
                  <span>{p.due}</span>
                </div>
                <Progress
                  value={p.progress}
                  tone={
                    statusTone[p.status] === "warning" ? "warning" : "accent"
                  }
                  label={`${p.name} progress`}
                />
                <small className={s.muted}>{p.progress}% complete</small>
                <div className={s.form} style={{ marginTop: 10 }}>
                  <SelectFilter
                    label={`${p.name} status`}
                    options={projectStatuses.map((v) => ({
                      value: v,
                      label: v,
                    }))}
                    value={p.status as (typeof projectStatuses)[number]}
                    onChange={(v) =>
                      update({
                        status: v,
                        progress: v === "Done" ? 100 : p.progress,
                      })
                    }
                  />
                  <button
                    type="button"
                    className={s.actionBtn}
                    disabled={p.progress >= 100}
                    onClick={() =>
                      update({
                        progress: Math.min(100, p.progress + 10),
                        status: p.progress + 10 >= 100 ? "Done" : p.status,
                      })
                    }
                  >
                    Log progress +10%
                  </button>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      {view === "reports" && (
        <Panel title="Department performance" meta="Tasks completed on time">
          {deptPerformance[range].map((d) => (
            <div key={d.label} className={s.hbar}>
              <span>{d.label}</span>
              <span className={s.hbarTrack}>
                <i style={{ width: `${d.value}%` }} />
              </span>
              <b className={s.num}>{d.value}%</b>
            </div>
          ))}
        </Panel>
      )}

      {view === "settings" && (
        <>
          <Panel title="Permission matrix">
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col">Permission</th>
                    {roles.map((r) => (
                      <th key={r} scope="col">
                        {r}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {permissions.map((p) => (
                    <tr key={p}>
                      <th
                        scope="row"
                        style={{
                          textTransform: "none",
                          letterSpacing: 0,
                          fontSize: 12.5,
                          color: "inherit",
                        }}
                      >
                        {p}
                      </th>
                      {roles.map((r) => {
                        const key = `${r}|${p}`;
                        return (
                          <td key={key}>
                            <input
                              type="checkbox"
                              className={s.check}
                              checked={Boolean(matrix[key])}
                              onChange={() =>
                                setMatrix((m) => ({ ...m, [key]: !m[key] }))
                              }
                              aria-label={`${r}: ${p}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <PreviewNote>
            Concept preview — changes are kept only in this browser tab and are
            not saved.
          </PreviewNote>
        </>
      )}
    </DemoShell>
  );
}
