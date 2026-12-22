#!/usr/bin/env node
// Pušta SQL rešenja i u MariaDB (bliža MySQL-u nego SQLite) i poredi sa odgovorom animacije.
//   node scripts/dev/sql_maria.mjs 0175 0176 ...
// Podigne privremen server bez mreže, u privremenom folderu, i na kraju ga ugasi. Traži mariadbd.
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
import { setupSql } from "./sql_check.mjs";

const root = join(import.meta.dirname, "../.."), tmp = mkdtempSync(join(tmpdir(), "maria-")), socket = join(tmp, "s");
const client = (input) => execFileSync("mariadb", ["--no-defaults", "-uroot", "-S", socket, "--batch"], { input, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
// MariaDB piše 0.50, a animacija 0.5: decimalni broj se poredi po vrednosti.
const text = (row) => JSON.stringify(Object.entries(row).map(([k, v]) => [k, /^-?\d+\.\d+$/.test(v) ? String(Number(v)) : String(v)]).sort());

function loadSpec(dir) {
  let spec;
  const c = vm.createContext({ console, structuredClone, Intl });
  c.window = c;
  vm.runInContext(readFileSync(join(root, "shared/lc.js"), "utf8"), c);
  c.LC = { ...c.LC, start: (s) => { spec = s; } };
  vm.runInContext(readFileSync(join(dir, "problem.js"), "utf8"), c);
  return spec;
}

let server, bad = 0;
try {
  execFileSync("mariadb-install-db", ["--no-defaults", `--datadir=${tmp}/data`, "--auth-root-authentication-method=normal"], { stdio: "ignore" });
  server = spawn("/usr/sbin/mariadbd", ["--no-defaults", `--datadir=${tmp}/data`, `--socket=${socket}`, "--skip-networking"], { stdio: "ignore" });
  for (let i = 0; ; i++) {
    try { client("select 1"); break; } catch (e) { if (i > 60) throw e; await new Promise((ok) => setTimeout(ok, 500)); }
  }
  for (const n of process.argv.slice(2)) {
    const dir = join(root, "problems", readdirSync(join(root, "problems")).find((x) => x.startsWith(`leetcode_${n}_`))), spec = loadSpec(dir);
    let seed = 7;
    const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
    const inputs = [...spec.input.presets.map((p) => spec.input.parse(p.values)), ...Array.from({ length: 25 }, () => spec.input.random(rnd))];
    for (const scene of spec.scenes.filter((s) => s.file)) {
      for (const input of inputs) {
        const params = spec.sql.params?.(input) ?? {}, want = scene.frames(input).at(-1).answer.map(text);
        const query = readFileSync(join(dir, "sql", `${scene.file}.sql`), "utf8").replace(/:(\w+)\b/g, (m, k) => (k in params ? String(params[k]) : m));
        const out = client(`drop database if exists t; create database t; use t;\n${setupSql(input.tables, spec.sql.tables)}\n${query}\n;${spec.sql.after ?? ""}`).trim().split("\n").filter(Boolean);
        const cols = (out.shift() ?? "").split("\t"), got = out.map((l) => text(Object.fromEntries(l.split("\t").map((v, k) => [cols[k], v === "NULL" ? null : v]))));
        if (!spec.sql.ordered) { got.sort(); want.sort(); }
        if (got.join() !== want.join()) { bad++; console.log(`${n} ${scene.file}: MariaDB ${got}, animacija ${want}`); break; }
      }
      console.log(`${n} ${scene.file}: ${inputs.length} ulaza pušteno`);
    }
  }
} finally {
  if (server) await new Promise((ok) => { server.on("exit", ok); server.kill(); });
  rmSync(tmp, { recursive: true, force: true });
}
console.log(bad ? `razlika: ${bad}` : "MariaDB i animacije se slažu");
process.exit(bad ? 1 : 0);
