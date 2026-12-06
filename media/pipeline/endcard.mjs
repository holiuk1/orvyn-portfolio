// Renders end cards (product name + tagline) with the site's own self-hosted fonts.
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
const PORT = 9334;
const SITE = process.argv[3] ?? "http://localhost:3000"; // a running ORVYN build (its self-hosted fonts are used)
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${PORT}`, "--no-first-run", "--hide-scrollbars", `--user-data-dir=${join(OUT, ".chrome")}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 40 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => m.error ? rej(new Error(m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `${SITE}/privacy` }); await sleep(2500);
const cards = [
  ["nexus", "NEXUS", "One workspace. Your entire operation.", "#2659d6"],
  ["fleetos", "FLEETOS", "Every vehicle. Every route. In sync.", "#0b7d6e"],
  ["insightiq", "INSIGHTIQ", "Turn business data into direction.", "#5b45c9"],
  ["aurel", "AUREL", "The house understands you.", "#7a5c39"],
];
for (const [slug, name, tag, accent] of cards) {
  const html = `<div style="position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#f4f5f7,#e9ebef);font-family:var(--font-manrope),sans-serif;color:#0f1115">
    <i style="display:block;width:56px;height:6px;border-radius:3px;background:${accent};margin-bottom:40px"></i>
    <div style="font-size:120px;font-weight:700;letter-spacing:0.06em;line-height:1">${name}</div>
    <div style="margin-top:32px;font-family:var(--font-dm-sans),sans-serif;font-size:40px;color:#4b515c">${tag}</div>
    <div style="position:absolute;bottom:64px;font-family:var(--font-dm-sans),sans-serif;font-size:22px;letter-spacing:0.14em;text-transform:uppercase;color:#7a808a">Product concept by ORVYN · Sample data</div></div>`;
  await send("Runtime.evaluate", { expression: `document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(html)}); document.fonts.ready.then(()=>1)`, awaitPromise: true });
  await sleep(500);
  const { data } = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } });
  writeFileSync(join(OUT, `${slug}-end.png`), Buffer.from(data, "base64"));
  await send("Runtime.evaluate", { expression: `document.body.lastElementChild.remove()` });
  console.log("saved", slug);
}
ws.close(); chrome.kill();
