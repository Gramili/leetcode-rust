#!/usr/bin/env node
// Slike stranica za pregled okom: preklapanja i izgled koje build.mjs ne vidi.
//   node scripts/dev/shots.mjs <folder> 0061            sve scene, po četiri kadra, i poređenje; jedna zbirna slika po sceni
//   node scripts/dev/shots.mjs <folder> 0061#red:3      tačno taj kadar, cela širina
//   node scripts/dev/shots.mjs <folder> concepts/trie   stranica pojma, cela
// Dodaci bilo gde iza foldera: dark (tamna tema), phone (širina 390), frames=8 (broj kadrova po sceni).
// Potrebni su Chrome (CHROME=...) i ImageMagick (montage).
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "../.."), [out, ...rest] = process.argv.slice(2);
const flags = rest.filter((a) => /^(dark|phone|frames=\d+)$/.test(a)), targets = rest.filter((a) => !flags.includes(a));
if (!out || !targets.length) { console.error("node scripts/dev/shots.mjs <folder> <0061 | 0061#scena:kadar | concepts/ime>... [dark] [phone] [frames=4]"); process.exit(1); }
const dark = flags.includes("dark"), phone = flags.includes("phone"), count = Number(flags.find((f) => f.startsWith("frames="))?.slice(7) ?? 4);
const tail = (dark ? "_dark" : "") + (phone ? "_phone" : "");
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "leetcode-shots-"));
const chrome = spawn(process.env.CHROME ?? "google-chrome", ["--headless=new", "--disable-gpu", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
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
const go = async (url) => { const loaded = new Promise((done) => events.set("Page.loadEventFired", done)); await send("Page.navigate", { url }); await loaded; };
const open = async (page, hash = "") => {
  await go("about:blank");
  await go(`${pathToFileURL(join(root, page)).href}?tema=${dark ? "dark" : "light"}${hash}`);
  await js("document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 250)))");
};
/** Slika dela stranice (CSS izbor) ili cele stranice. */
const shot = async (file, selector) => {
  const clip = await js(`(() => { const r = (${selector ? `document.querySelector(${JSON.stringify(selector)})` : "document.documentElement"}).getBoundingClientRect(); return { x: Math.max(0, r.x + scrollX), y: r.y + scrollY, width: Math.min(r.width, innerWidth), height: Math.min(r.height, 6000), scale: 1 }; })()`);
  // Chrome bez ekrana ponekad ne pošalje sliku; tada se traži ponovo.
  let data;
  for (let i = 0; i < 5 && !data; i++) {
    await send("Page.bringToFront");
    ({ data } = await Promise.race([send("Page.captureScreenshot", { clip, captureBeyondViewport: true }), new Promise((done) => setTimeout(done, 4000, {}))]));
  }
  if (!data) throw new Error(`slika nije uspela: ${file}`);
  writeFileSync(file, Buffer.from(data, "base64"));
  return file;
};

process.on("exit", () => chrome.kill());
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1));
await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: phone ? 390 : 1500, height: 900, deviceScaleFactor: 1, mobile: phone });
for (const t of targets) {
  if (t.startsWith("concepts/")) {
    const name = t.slice(9).replace(/\.(html|md)$/, "");
    await open(`concepts/${name}.html`);
    console.log(await shot(join(out, `${name}${tail}.png`)));
    continue;
  }
  const [number, hash] = t.split("#"), dir = readdirSync(join(root, "problems")).find((d) => d.includes(number));
  const page = `problems/${dir}/index.html`;
  if (hash) { await open(page, `#${hash}`); console.log(await shot(join(out, `${number}_${hash.replace(":", "_")}${tail}.png`))); continue; }
  await open(page);
  for (const scene of await js(`[...document.querySelectorAll(".tabs button")].map((b) => b.dataset.id)`)) {
    const name = join(out, `${number}_${scene}${tail}.png`);
    await open(page, `#${scene}:0`);
    if (scene === "poredjenje") { await js("new Promise((r) => setTimeout(r, 5300))"); console.log(await shot(name)); continue; }
    const last = await js(`+document.querySelector("input[type=range]").max`);
    const picks = [...new Set(Array.from({ length: count }, (_, i) => Math.round((last * i) / Math.max(1, count - 1))))], files = [];
    for (const f of picks) { await open(page, `#${scene}:${f}`); files.push(await shot(join(profile, `${f}.png`), ".stage")); }
    execFileSync("montage", [...files, "-tile", phone ? "4x" : "2x", "-geometry", "+6+6", "-background", "gray", name]);
    console.log(name, `kadrovi ${picks.join(", ")} od ${last}`);
  }
}
const gone = new Promise((done) => chrome.on("exit", done));
send("Browser.close");
await gone;
rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
process.exit(0);
