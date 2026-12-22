#!/usr/bin/env node
// Slike svih kadrova svih scena na stranicama celina (algorithms, patterns, ...), za pregled okom.
//   node scripts/dev/frames.mjs algorithms/bfs            svetla tema
//   node scripts/dev/frames.mjs algorithms/bfs dark       tamna tema
// Izlaz: scratch/frames/<folder>_<scena>.png, zbirna slika po sceni, sa tekstom ispod svakog kadra,
// i <folder>_poredjenje.png. Potrebni su Chrome (CHROME=...) i ImageMagick (montage).
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "../.."), args = process.argv.slice(2), dark = args.includes("dark"), folders = args.filter((a) => a !== "dark");
if (!folders.length) { console.error("node scripts/dev/frames.mjs <folder>... [dark]"); process.exit(1); }
const out = join(root, "scratch/frames");
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "leetcode-frames-"));
const chrome = spawn(process.env.CHROME ?? "google-chrome", ["--headless=new", "--disable-gpu", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
process.on("exit", () => { chrome.kill(); try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome još piše u profil */ } });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1));

const port = await new Promise((done, fail) => {
  let log = "";
  chrome.stderr.on("data", (d) => { const m = /127\.0\.0\.1:(\d+)/.exec(log += d); if (m) done(m[1]); });
  chrome.on("error", fail);
});
const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((done) => { ws.onopen = done; });
let id = 0;
const waiting = new Map(), events = new Map();
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { waiting.get(m.id)(m.result ?? {}); waiting.delete(m.id); }
  else if (m.method === "Runtime.exceptionThrown") console.log("greška na stranici:", m.params.exceptionDetails.exception?.description);
  else events.get(m.method)?.();
};
const send = (method, params = {}) => new Promise((done) => { waiting.set(++id, done); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });

/** Slika jednog elementa (po indeksu među zadatim selektorom) iz trenutnog kadra. */
const shotOf = async (selector, index, file) => {
  const clip = await js(`(() => { const r = document.querySelectorAll(${JSON.stringify(selector)})[${index}].getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, scale: 1 }; })()`);
  let data;
  for (let i = 0; i < 5 && !data; i++) {
    await send("Page.bringToFront");
    ({ data } = await Promise.race([send("Page.captureScreenshot", { clip, captureBeyondViewport: true }), wait(4000).then(() => ({}))]));
  }
  if (!data) throw new Error(`slika nije uspela: ${file}`);
  writeFileSync(file, Buffer.from(data, "base64"));
  return file;
};

for (const folder of folders) {
  const name = folder.replace(/\/$/, "").replace(/\//g, "_") + (dark ? "_dark" : "");
  const url = `${pathToFileURL(join(root, folder, "index.html")).href}${dark ? "?tema=dark" : ""}`;
  const open = async (hash) => {
    await js(`location.hash = ${JSON.stringify(hash)}`);
    await wait(60);
  };
  const loaded = new Promise((done) => events.set("Page.loadEventFired", done));
  await send("Page.navigate", { url });
  await loaded;
  await wait(500);
  const tabs = await js(`[...document.querySelectorAll('[role="tab"]')].map((b) => b.dataset.id)`);
  for (const tab of tabs) {
    await open(`${tab}:0`);
    const total = await js(`Number(document.querySelector(".controls .count")?.textContent.split("/")[1] ?? 0)`);
    const frames = [];
    if (!total || tab === "dublje") {
      await wait(5600);
      await shotOf("#app", 0, join(out, `${name}_${tab}.png`));
      console.log(`${name} ${tab}: cela stranica`);
      continue;
    }
    for (let n = 0; n < total; n++) {
      await open(`${tab}:${n}`);
      const file = join(profile, `${tab}_${String(n).padStart(3, "0")}.png`);
      await shotOf(".stage", 0, file);
      frames.push(file);
    }
    execFileSync("montage", [...frames, "-tile", "3x", "-geometry", "620x+6+6", "-background", "#888", join(out, `${name}_${tab}.png`)]);
    console.log(`${name} ${tab}: ${total} kadrova`);
  }
}
ws.close();
process.exit(0);
