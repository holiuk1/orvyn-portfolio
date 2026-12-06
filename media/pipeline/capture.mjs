// Captures the product demo window in several states via Chrome DevTools Protocol.
// usage: node capture.mjs <outDir>
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = process.argv[2];
const BASE = "http://localhost:3000";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;

const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, "--no-first-run", "--hide-scrollbars",
  `--user-data-dir=${join(OUT, ".chrome")}`, "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 40 && !target; i++) {
  await sleep(250);
  try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => (await send("Runtime.evaluate", { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true })).result.value;

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

const helpers = `
  const fig = document.querySelector('figure');
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const btn = (txt, scope = fig) => [...scope.querySelectorAll('button')].find(b => b.textContent.trim().startsWith(txt));
  const nav = (txt) => btn(txt, fig.querySelector('nav'));
`;

async function shoot(file) {
  const r = await evaluate(`${helpers} fig.scrollIntoView({block:'center'}); await wait(300); const b = fig.getBoundingClientRect(); return {x:b.x+scrollX, y:b.y+scrollY, w:b.width, h:b.height};`);
  const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: r.x, y: r.y, width: r.w, height: r.h, scale: 1 } });
  writeFileSync(file, Buffer.from(data, "base64"));
  console.log("saved", file, Math.round(r.w), "x", Math.round(r.h));
}

const plans = {
  nexus: [
    ["01-overview", ""],
    ["02-overview-filtered", `const s=fig.querySelector('select'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,'berlin'); s.dispatchEvent(new Event('change',{bubbles:true})); btn('This month').click();`],
    ["03-projects", `nav('Projects').click();`],
    ["04-tasks", `nav('My tasks').click();`],
    ["05-tasks-done", `fig.querySelector('input[type=checkbox]').click();`],
    ["06-team", `nav('Team').click();`],
    ["07-reports", `nav('Reports').click();`],
    ["08-overview-final", `nav('Overview').click(); const s=fig.querySelector('select'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,'all'); s.dispatchEvent(new Event('change',{bubbles:true})); btn('This week').click();`],
  ],
  fleetos: [
    ["01-overview", ""],
    ["02-vehicles", `nav('Vehicles').click();`],
    ["03-map", `nav('Fleet map').click();`],
    ["04-map-route", `btn('East').click();`],
    ["05-deliveries", `nav('Deliveries').click();`],
    ["06-maintenance", `nav('Maintenance').click(); btn('Schedule').click();`],
    ["07-overview-final", `nav('Overview').click();`],
  ],
  insightiq: [
    ["01-overview", ""],
    ["02-overview-6m", `btn('6 months').click();`],
    ["03-revenue", `nav('Revenue').click();`],
    ["04-revenue-product", `btn('Product line').click();`],
    ["05-departments", `nav('Departments').click();`],
    ["06-alerts", `nav('Alerts').click(); btn('Acknowledge').click();`],
    ["07-overview-final", `nav('Overview').click();`],
  ],
};

for (const [slug, steps] of Object.entries(plans)) {
  mkdirSync(join(OUT, slug), { recursive: true });
  await send("Page.navigate", { url: `${BASE}/products/${slug}` });
  await sleep(2500);
  for (const [name, action] of steps) {
    if (action) await evaluate(`${helpers} ${action} await wait(400);`);
    await shoot(join(OUT, slug, `${name}.png`));
  }
}
ws.close(); chrome.kill();
