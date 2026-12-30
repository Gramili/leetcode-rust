// Otvara sve stranice u Chrome-u, na širokom ekranu (verzija za telefon se ne pravi), i proverava:
// nema grešaka u JavaScriptu, glavne veze su vidljive i posle listanja, a aktivna je istaknuta, ništa ne
// izlazi van širine, „sledeća“ i „prethodna“ vode tamo i nazad, a kod na širokom ekranu staje bez pomeranja.
// node scripts/dev/check_pages.mjs [deo adrese]   samo te stranice, npr. patterns/decorator
// node scripts/dev/check_pages.mjs   (putanja do pregledača: CHROME=...)
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";

const root = join(import.meta.dirname, "../..");
// Svaka stanica putanje se otvara i iz putanje, da se vidi da red putanje postoji.
const window = {};
vm.runInNewContext(readFileSync(join(root, "paths/paths.data.js"), "utf8"), { window });
const stations = window.LC_PATHS.flatMap((p) => p.steps.map((s) => `${s.href}?putanja=${p.id}`));
const pages = ["index.html", "log/index.html", "map/index.html", "paths/index.html", ...stations, ...readdirSync(join(root, "concepts")).filter((f) => f.endsWith(".html")).map((f) => `concepts/${f}`),
  ...readdirSync(join(root, "problems")).map((d) => `problems/${d}/index.html`),
  ...["algorithms", "data_structures", "patterns", "rust_patterns", "memory", "architecture"].flatMap((unit) => [`${unit}/index.html`,
    ...readdirSync(join(root, unit), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `${unit}/${e.name}/index.html`)])].filter((p) => p.includes(process.argv[2] ?? ""));

// Više pregledača uporedo, svaki uzima sledeću stranicu sa spiska. Zasebni procesi, a ne kartice:
// kartica u pozadini ne crta, pa bi provera na njoj čekala zauvek. POSLOVA=1 vraća rad redom.
const JOBS = Number(process.env.POSLOVA ?? 4);
async function browser() {
  const profile = mkdtempSync(join(tmpdir(), "leetcode-chrome-"));
  const chrome = spawn(process.env.CHROME ?? "google-chrome", ["--headless=new", "--disable-gpu", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((done, fail) => {
    let log = "";
    chrome.stderr.on("data", (d) => { const m = /127\.0\.0\.1:(\d+)/.exec(log += d); if (m) done(m[1]); });
    chrome.on("error", fail);
    chrome.on("exit", () => fail(new Error(`Chrome se ugasio:\n${log}`)));
  });
  const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done) => { ws.onopen = done; });

  let id = 0, thrown = [];
  const waiting = new Map(), events = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { waiting.get(m.id)(m.result); waiting.delete(m.id); }
    else if (m.method === "Runtime.exceptionThrown") thrown.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    else events.get(m.method)?.();
  };
  const send = (method, params = {}) => new Promise((done) => { waiting.set(++id, done); ws.send(JSON.stringify({ id, method, params })); });
  const open = async (url) => { const loaded = new Promise((done) => events.set("Page.loadEventFired", done)); await send("Page.navigate", { url }); await loaded; };
  const close = async () => {
    chrome.removeAllListeners("exit");
    const gone = new Promise((done) => chrome.on("exit", done));
    // Uredno gašenje: posle kill() pomoćni procesi još pišu u profil.
    send("Browser.close");
    await gone;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  };
  return { send, open, close, clear: () => (thrown = []), thrown: () => thrown };
}

const probe = `(async () => {
  await document.fonts.ready;
  scrollTo(0, 900);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const out = [], links = [...document.querySelectorAll(".bar nav a")];
  if (links.length !== 14) out.push("glavnih veza: " + links.length);
  if (!links.some((a) => a.ariaCurrent)) out.push("nijedna glavna veza nije istaknuta");
  for (const a of links) { const r = a.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) out.push("nije vidljiva veza " + a.textContent); }
  const nav = document.querySelector(".bar nav");
  if (nav.scrollWidth > nav.clientWidth) out.push("glavne veze ne staju u traku");
  if (document.documentElement.scrollWidth > innerWidth) out.push("stranica je šira od ekrana");
  if (innerWidth > 1000) for (const p of document.querySelectorAll(".article pre")) if (p.scrollWidth > p.clientWidth + 1) out.push("kod ne staje: " + p.textContent.slice(0, 40));
  if (location.search.includes("putanja=") && !document.querySelector(".onpath .next")) out.push("nema reda putanje");
  const steps = [...document.querySelectorAll(".steps.upper nav")].map((n) => [n.querySelector(".all").textContent.replace(/ \\d+\\/\\d+$/, ""), n.querySelector(".prev")?.pathname, n.querySelector(".next")?.pathname]);
  // Tab „Uporedo“: obe strane moraju da budu nacrtane, u prvom i u poslednjem kadru.
  const pair = document.querySelector('.tabs [data-id="uporedo"]');
  if (pair) {
    pair.click();
    const range = document.querySelector(".pair + .controls input[type=range]");
    for (const at of [0, +range.max]) {
      range.value = at; range.dispatchEvent(new Event("input"));
      await new Promise((r) => requestAnimationFrame(r));
      const drawn = [...document.querySelectorAll(".pair svg")].filter((s) => s.querySelector(".mark")).length;
      if (drawn !== 2) out.push("uporedo: nacrtano strana " + drawn + " u kadru " + at);
    }
    if (document.querySelectorAll(".pair .stage.done").length !== 2) out.push("uporedo: na kraju nisu obe strane gotove");
    if (document.documentElement.scrollWidth > innerWidth) out.push("uporedo: stranica je šira od ekrana");
  }
  // Tab „Primeri“: svaki primer mora da se nacrta i da na kraju ima ispis.
  if (document.querySelector('.tabs [data-id="primeri"]')) {
    document.querySelector('.tabs [data-id="primeri"]').click();
    for (let k = 0; k < 3; k++) {
      document.querySelectorAll(".examples button")[k]?.click();
      const range = document.querySelector(".stage input[type=range]");
      range.value = range.max; range.dispatchEvent(new Event("input"));
      await new Promise((r) => requestAnimationFrame(r));
      if (!document.querySelector(".stage svg .mark") || !document.querySelector(".printed")?.textContent || !document.querySelector(".ln.on")) out.push("primer " + (k + 1) + " nije nacrtan");
      if (document.documentElement.scrollWidth > innerWidth) out.push("primer " + (k + 1) + ": stranica je šira od ekrana");
      if (!document.querySelector(".uml-figure .panel > svg")) out.push("primer " + (k + 1) + ": nema UML dijagrama");
    }
    document.querySelector('.tabs [data-id="uml"]').click();
    if (document.querySelectorAll(".uml-figure .panel > svg").length !== 2) out.push("tab UML nema oba dijagrama");
    // Širina slova u dijagramu je procenjena; ovde se proverava prava.
    for (const t of document.querySelectorAll(".uml .class text")) { const r = t.parentNode.querySelector("rect").getBBox(), b = t.getBBox(); if (b.x < r.x || b.x + b.width > r.x + r.width) out.push("UML: „" + t.textContent + "“ ne staje u kutiju"); }
  }
  return { out, steps, path: location.pathname };
})()`;

let bad = 0;
for (const width of [1500]) {
  const steps = new Map(), queue = [...pages];
  await Promise.all(Array.from({ length: JOBS }, async () => {
    const { send, open, close, clear, thrown } = await browser();
    await send("Runtime.enable");
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width, height: 850, deviceScaleFactor: 1, mobile: width < 1000 });
    for (let page; (page = queue.shift()); ) {
      clear();
      await open("about:blank");
      const [file, query] = page.split("?");
      await open(pathToFileURL(join(root, file)).href + (query ? `?${query}` : ""));
      const { result } = await send("Runtime.evaluate", { expression: probe, awaitPromise: true, returnByValue: true });
      for (const problem of [...thrown(), ...(result.value?.out ?? ["provera nije uspela"])]) { bad++; console.log(`${page} (${width}): ${problem}`); }
      for (const [list, prev, next] of result.value?.steps ?? []) steps.set(`${list} ${result.value.path}`, { list, prev, next, path: result.value.path });
    }
    await close();
  }));
  if (!process.argv[2] && !steps.size) { bad++; console.log("nijedna stranica nema prethodnu i sledeću"); }
  for (const s of steps.values()) if (!process.argv[2] && s.next && steps.get(`${s.list} ${s.next}`)?.prev !== s.path) { bad++; console.log(`${s.path}: sledeća (${s.list}) ne vodi nazad`); }
}
console.log(bad ? `grešaka: ${bad}` : `${pages.length} stranica u redu`);
process.exit(bad ? 1 : 0);
