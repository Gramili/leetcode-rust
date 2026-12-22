#!/usr/bin/env node
// Svi testovi iz workspace-a, kao `cargo test --workspace --lib`, ali više paketa uporedo: cargo ih
// samo prevede, a programe pušta ova skripta, svaki u folderu svog paketa.
//   node scripts/dev/tests.mjs [koliko uporedo, početno 4]
import { spawn, spawnSync } from "node:child_process";
import { dirname, join } from "node:path";

const jobs = Number(process.argv[2] ?? 4), root = join(import.meta.dirname, "../..");
const made = spawnSync("cargo", ["test", "--workspace", "--lib", "--no-run", "--message-format=json"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "pipe"] });
if (made.status) { console.error(made.stderr); process.exit(1); }
const queue = made.stdout.split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((m) => m.executable && m.profile?.test);
const count = queue.length;
if (!count) { console.error("nijedan program sa testovima"); process.exit(1); }
let ok = 0, bad = 0, broken = 0;
await Promise.all(Array.from({ length: jobs }, async () => {
  for (let m; (m = queue.shift()); ) {
    const dir = dirname(m.manifest_path);
    const { status, out } = await new Promise((done) => {
      const run = spawn(m.executable, [], { cwd: dir, env: { ...process.env, CARGO_MANIFEST_DIR: dir } });
      let out = "";
      for (const s of [run.stdout, run.stderr]) s.on("data", (d) => (out += d));
      run.on("close", (status) => done({ status, out }));
    });
    const r = /^test result: .*? (\d+) passed; (\d+) failed/m.exec(out);
    if (r) { ok += Number(r[1]); bad += Number(r[2]); }
    if (status !== 0 || !r) { broken++; console.log(`${m.target.name}: palo\n${out}`); }
  }
}));
console.log(`testova prošlo: ${ok} palo: ${bad} (programa: ${count})`);
process.exit(broken || bad ? 1 : 0);
