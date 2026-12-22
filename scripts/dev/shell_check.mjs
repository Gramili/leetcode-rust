#!/usr/bin/env node
// Provera shell rešenja: u praznom folderu napravi ulazni fajl (ime iz `sh.file`), pokrene skriptu u bash-u i uzme stdout.
// Poziva ga build.mjs za zadatke sa sh/ folderom; sam ne meri vreme (zavisi od alata i keša).
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Izvršava skriptu nad ulazom i vraća redove stdout-a (prazan izlaz je []; prazan red je ""). Greška skripte baca izuzetak. */
export function shellRows(script, input, sh) {
  const dir = mkdtempSync(join(tmpdir(), "lc-sh-"));
  try {
    writeFileSync(join(dir, sh.file), input);
    writeFileSync(join(dir, "solution.sh"), script);
    // grep vraća 1 kad nema redova, što je ispravan izlaz; svaka druga greška ili poruka na stderr je greška.
    const run = spawnSync("bash", ["solution.sh"], { cwd: dir, encoding: "utf8", timeout: 5000, maxBuffer: 1 << 22 });
    if (run.error || run.signal || (run.status !== 0 && run.status !== 1) || run.stderr) throw new Error(`${sh.file}: skripta je pala (kod ${run.status}, ${run.stderr || run.error || run.signal})`);
    const out = run.stdout;
    return out === "" ? [] : out.replace(/\n$/, "").split("\n");
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** Isti izlaz. Redosled se gleda samo kad je `ordered`. `same(got, want)` dozvoljava više tačnih izlaza (npr. izjednačeni brojevi). */
export function shellSame(got, want, sh) {
  if (sh.same) return sh.same(got, want);
  return sh.ordered ? got.join("\n") === want.join("\n") : [...got].sort().join("\n") === [...want].sort().join("\n");
}
