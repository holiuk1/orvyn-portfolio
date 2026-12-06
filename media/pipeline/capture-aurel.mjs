// Captures AUREL screens (separate Vite app, hash routes) at 1440x792 CSS, DPR 1.667 -> 2400x1320.
// usage: node capture-aurel.mjs <outDir> [baseUrl]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const OUT = process.argv[2]; const BASE = process.argv[3] ?? "http://localhost:4173/";
mkdirSync(OUT, { recursive: true });
const PORT = 9336;
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${PORT}`, "--no-first-run", "--hide-scrollbars", `--user-data-dir=${join(OUT, ".chrome")}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let t; for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((x) => x.type === "page"); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const p = new Map(); ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { p.get(m.id)(m); p.delete(m.id); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; p.set(i, (m) => m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 792, deviceScaleFactor: 2400 / 1440, mobile: false });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
const routes = (process.argv[4] ?? "home:,concierge:concierge,concierge-chat:concierge,climate:climate,lighting:lighting,security:security,energy:energy,rooms:rooms,routines:routines,environment:environment,entertainment:entertainment").split(",");
await send("Page.navigate", { url: BASE }); await sleep(5000); // scheduled modes may fire on load; their toast lasts 4.2 s
for (const r of routes) {
  const [name, hash] = r.split(":");
  await send("Runtime.evaluate", { expression: `location.hash = ${JSON.stringify("/" + hash)}` });
  await sleep(1200);
  if (name === "concierge-chat") {
    // Ask the on-device demo agent a real question so the screen shows its answer.
    await send("Runtime.evaluate", { expression: `document.querySelector('main input, main textarea').focus()` });
    await send("Input.insertText", { text: "Prepare the house for the evening" });
    await sleep(200);
    await send("Runtime.evaluate", { expression: `document.querySelector('main form button[type=submit]').click()` });
    await sleep(5000); // agent reply + let its toasts expire
  }
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, "base64"));
  console.log("saved", name);
}
ws.close(); chrome.kill();
