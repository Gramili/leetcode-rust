#!/usr/bin/env node
// Šta se na telefonu ne vidi, za početni primer svakog zadatka (bez pregledača, traje nekoliko sekundi):
//   node scripts/dev/check_phone.mjs           sve scene gde se aktivno polje ne vidi u više od četvrtine kadrova
//   node scripts/dev/check_phone.mjs 0084      za izabrane zadatke ispiše i odsečene natpise
// Scena se pomera isto kao na stranici (LC.scrollFor). Ispis je spisak za pregled okom, a ne greška:
// širok crtež ponekad ne može da stane. Širina natpisa je procena. Zvezdica je izabrano rešenje.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

// Širina crteža na telefonu iz shared/lc.css, i vidljivi deo na ekranu od 390 piksela.
const DRAWN = 580, VIEW = 356;
const root = join(import.meta.dirname, "../.."), wanted = process.argv.slice(2);
const read = (path) => readFileSync(join(root, path), "utf8"), engine = read("shared/lc.js");
const folders = readdirSync(join(root, "problems")).sort().filter((d) => !wanted.length || wanted.some((n) => d.startsWith(`leetcode_${n}_`)));
if (!folders.length) { console.error(`nema zadatka: ${wanted.join(", ")}`); process.exit(1); }

let scenes = 0, hidden = 0;
for (const folder of folders) {
  let spec;
  const context = vm.createContext({ console });
  vm.runInContext(engine, context);
  const { LC } = context, k = DRAWN / LC.W;
  LC.start = (s) => { spec = s; };
  vm.runInContext(read(`problems/${folder}/problem.js`), context);
  const input = spec.input.parse(spec.input.presets[0].values);
  for (const scene of spec.scenes) {
    const frames = scene.frames(input), cut = new Map();
    let now = scene.fromLeft ? 0 : (DRAWN - VIEW) / 2, missed = 0;
    for (const frame of frames) {
      const marks = scene.draw(frame, input);
      now = Math.max(0, Math.min(DRAWN - VIEW, LC.scrollFor(marks, VIEW, now, k)));
      if (marks.some((m) => (m.type === "cell" || m.type === "pointer") && m.state === "active" && ((m.x + (m.w ?? 0) / 2) * k < now || (m.x + (m.w ?? 0) / 2) * k > now + VIEW))) missed++;
      for (const m of marks) if (m.type === "text" && String(m.text ?? "")) {
        const wide = String(m.text).length * (m.size ?? 16) * 0.52, from = m.x - (m.anchor === "end" ? wide : m.anchor === "middle" ? wide / 2 : 0);
        if (from * k < now - 2 || (from + wide) * k > now + VIEW + 2) cut.set(String(m.text), (cut.get(String(m.text)) ?? 0) + 1);
      }
    }
    scenes++;
    const bad = missed / frames.length > 0.25;
    if (bad) hidden++;
    if (bad || (wanted.length && cut.size)) console.log(`${folder.slice(9)} ${scene.id}${scene.best ? "*" : ""}: aktivno se ne vidi u ${missed} od ${frames.length} kadrova`);
    if (wanted.length) for (const [text, n] of cut) console.log(`    odsečen natpis (${n}): ${text}`);
  }
}
console.log(`${scenes} scena, za pregled ${hidden}`);
