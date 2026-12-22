#!/usr/bin/env node
// Slike figura u tabu „Dublje“: svaki kadar svake male animacije, složen u jednu zbirnu sliku po figuri.
//   node scripts/dev/figures.mjs patterns/adapter            sve figure obrasca
//   node scripts/dev/figures.mjs patterns/adapter patterns/strategy
// Izlaz: scratch/figs/<folder>_fig<k>.png (zbirna), i pojedinačni kadrovi pored nje.
// Potrebni su Chrome (CHROME=...) i ImageMagick (montage).
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "../.."), folders = process.argv.slice(2);
if (!folders.length) { console.error("node scripts/dev/figures.mjs <folder>..."); process.exit(1); }
const out = join(root, "scratch/figs");
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "leetcode-figs-"));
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
  const name = folder.replace(/\//g, "_");
  const loaded = new Promise((done) => events.set("Page.loadEventFired", done));
  await send("Page.navigate", { url: `${pathToFileURL(join(root, folder, "index.html")).href}#dublje` });
  await loaded;
  await wait(900);
  const count = await js(`document.querySelectorAll(".deep .work.solo").length`);
  if (!count) { console.log(`${folder}: nema figura u tabu „Dublje“`); continue; }
  for (let k = 0; k < count; k++) {
    const frames = [];
    // Kadar 0 je već nacrtan; korak napred ide dok dugme ne postane neaktivno.
    const total = await js(`document.querySelectorAll(".deep .work.solo")[${k}].querySelector(".count")?.textContent ?? ""`);
    for (let n = 0; ; n++) {
      const file = join(out, `${name}_fig${k}_${n}.png`);
      await shotOf(".deep .work.solo .stage", k, file);
      frames.push(file);
      const last = await js(`document.querySelectorAll(".deep .work.solo")[${k}].querySelector('button[aria-label="Korak napred"]').disabled`);
      if (last) break;
      await js(`document.querySelectorAll(".deep .work.solo")[${k}].querySelector('button[aria-label="Korak napred"]').click()`);
      await wait(450);
    }
    const sheet = join(out, `${name}_fig${k}.png`);
    execFileSync("montage", [...frames, "-tile", "3x", "-geometry", "+6+6", "-background", "#f4f4f4", sheet]);
    console.log(`${folder} figura ${k}: ${frames.length} kadrova ${total} -> ${sheet}`);
  }
}
ws.close();
process.exit(0);
