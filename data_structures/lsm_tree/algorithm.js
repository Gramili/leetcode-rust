// LSM tree: tabela u memoriji, uređeni delovi i njihovo spajanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC, { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const records = (n) => `${n} ${plural(n, "zapis", "zapisa", "zapisa")}`;
  const LIMIT = 3, PAGE = 10;
  const BTREE = "../b_tree/index.html", BLOOM = "../bloom_filter/index.html", SKIP = "../skip_list/index.html", MERGE = "../../algorithms/merge_sort/index.html#spajanje";

  // ---------- isti postupak kao u Rustu; zapis je { k, v, del }, a v je redni broj operacije ----------
  const MASK = (1n << 64n) - 1n;
  const places = (key, words) => {
    const bits = BigInt(words * 64); let h = (BigInt(key) * 0x9e3779b97f4a7c15n) & MASK;
    h = ((h ^ (h >> 32n)) * 0xd6e8feb86659fd93n) & MASK; h ^= h >> 32n;
    const start = h % bits, step = (h >> 32n) | 1n;
    return Array.from({ length: 7 }, (_, i) => Number((start + BigInt(i) * step) % bits));
  };
  const filterOf = (e) => { const words = Math.ceil((e.length * 10) / 64), on = new Set(e.flatMap((r) => places(r.k, words))); return (key) => places(key, words).every((p) => on.has(p)); };
  const byKey = (a, b) => a.k - b.k;
  function mergeParts(old, fresh, last) {
    const map = new Map([...old, ...fresh].map((r) => [r.k, r]));
    const kept = [...map.values()].sort(byKey), out = kept.filter((r) => !r.del || !last);
    return { out, covered: old.filter((r) => map.get(r.k) !== r), marks: kept.filter((r) => r.del && last) };
  }
  const put = (table, r) => [...table.filter((x) => x.k !== r.k), r].sort(byKey);
  const writes = (ops) => ops.map((o, i) => ({ ...o, v: i + 1 })).filter((o) => o.kind !== "get").map((o) => ({ k: o.key, v: o.v, del: o.kind === "del" }));

  /** Odgovor iz unosa, nezavisno od scena: obična mapa. */
  const expected = (ops) => {
    const map = new Map(), out = [];
    ops.forEach(({ kind, key }, i) => { if (kind === "put") map.set(key, i + 1); else if (kind === "del") map.delete(key); else out.push(map.has(key) ? `${key} → ${map.get(key)}` : `${key} nema`); });
    return answerText(out, map.size);
  };
  const answerText = (out, size) => `${out.length ? `${out.join(", ")} · ` : ""}ključeva ${size}`;
  const alive = (all) => { const map = new Map(); for (const r of [...all].sort((a, b) => a.v - b.v)) map.set(r.k, r); return [...map.values()].filter((r) => !r.del).length; };

  // ---------- zajednički crtež ----------
  const OPW = 46, X0 = 140, CW = 40, ROWS = 126, PITCH = 62;
  const opsRow = (ops, now) => ops.map((o, i) => mark.cell(`op${i}`, 380 - (ops.length * OPW) / 2 + i * OPW, 8, OPW - 6, 28, `${{ put: "+", del: "-", get: "?" }[o.kind]}${o.key}`, { size: 14, state: i < now ? "seen" : i === now ? "active" : "idle" }));
  /** Zapis: ključ, a ispod njega redni broj operacije koja ga je upisala; brisanje ima krst. */
  const record = (r, x, y, state) => mark.cell(`e${r.v}`, x, y, CW - 4, 30, String(r.k), { size: 15, sub: `${r.del ? "✝" : ""}${r.v}`, state: state ?? "idle" });
  function drawParts(f, { ops }) {
    const m = [...opsRow(ops, f.op), label("mem", 12, 78, "u memoriji")];
    for (let i = 0; i < LIMIT; i++) m.push(mark.cell(`slot${i}`, X0 - 2 + i * CW, 56, CW, 34, "", { state: "ghost" }));
    f.table.forEach((r, i) => m.push(record(r, X0 + i * CW, 58, f.look?.[r.v])));
    m.push(strong("note", 748, 78, f.note ?? "", { anchor: "end", size: 14 }));
    [...f.runs].reverse().forEach((run, i) => {
      const y = ROWS + i * PITCH, id = run.id;
      m.push(label(`r${id}`, 12, y + 14, `deo ${id}`));
      if (f.filter?.[id]) m.push(label(`q${id}`, 12, y + 32, `filter: ${f.filter[id]}`, { size: 12 }));
      run.e.forEach((r, j) => m.push(record(r, X0 + j * CW, y, f.look?.[r.v] ?? f.part?.[id])));
    });
    return m;
  }

  /** Kadrovi za delove, sa spajanjem i filterom ili bez njih. */
  function partFrames({ ops }, merging, HL) {
    let table = [], runs = [], id = 0, written = 0, total = 0;
    const f = [], out = [], told = {};
    const snap = (o) => f.push({ table: [...table], runs: runs.map((r) => ({ ...r })), note: `upisano u delove: ${written}`, ...o });
    const paint = (list, state) => Object.fromEntries(list.map((r) => [r.v, state]));
    const add = (e) => { written += e.length; if (e.length) runs.push({ id: ++id, e, may: filterOf(e) }); };
    snap({ op: -1, hl: [HL.table], say: `Tabela u memoriji prima najviše ${LIMIT} različita ključa. Delova „na disku“ još nema. Broj ispod ključa biće redni broj operacije koja ga je upisala, i to je ovde i vrednost.` });
    ops.forEach(({ kind, key }, op) => {
      if (kind !== "get") {
        const r = { k: key, v: op + 1, del: kind === "del" }, same = table.find((x) => x.k === key);
        table = put(table, r);
        snap({ op, look: { [r.v]: "active" }, hl: [r.del ? HL.del : HL.ins, HL.put], say: r.del
          ? `Brisanje ključa ${key} je takođe upis: u tabelu ide <b>oznaka brisanja</b> (✝). ${told.del ? "" : "Stari zapis je možda u nekom delu, a delovi se ne menjaju, pa oznaka mora da ga sakrije."}`
          : same ? `Ključ ${key} je još u memoriji, pa se vrednost menja na mestu. Broj zapisa u tabeli ostaje isti.` : `Ključ ${key} ide u tabelu u memoriji, na svoje mesto po veličini. ${told.put ? "" : "Disk se ne dira, i ne proverava se da li ključ negde već postoji."}` });
        told[kind] = true;
        if (table.length < LIMIT) return;
        const e = table; table = []; add(e);
        const fresh = runs.at(-1), older = runs.at(-2);
        snap({ op, look: paint(e, "active"), hl: [HL.full, HL.flush], say: `Tabela je puna, pa se <b>izliva</b>: sva tri zapisa odlaze u deo ${fresh.id}. ${told.flush ? "Tabela je opet prazna." : "Već su uređeni, pa je dovoljan jedan prolaz. Tabela je opet prazna, a deo se više nikad ne menja."}${merging && older && older.e.length >= 2 * e.length ? ` Stariji sused ima ${records(older.e.length)}, bar dvaput više, pa se ništa ne spaja.` : ""}` });
        told.flush = true;
        while (merging && runs.length > 1 && runs.at(-2).e.length < 2 * runs.at(-1).e.length) {
          const [a, b] = runs.slice(-2), last = runs.length === 2, { out: e2, covered, marks } = mergeParts(a.e, b.e, last);
          snap({ op, part: { [a.id]: "compare", [b.id]: "compare" }, hl: [HL.small, HL.merge], say: `Deo ${a.id} ima ${a.e.length}, a noviji deo ${b.id} ima ${b.e.length}. Stariji nije bar dvaput veći, pa se spajaju. Oba su uređena, i dovoljan je jedan prolaz.` });
          runs = runs.slice(0, -2); add(e2); told.merge = true;
          const gone = [covered.length ? `prekrivene stare verzije: ${covered.map((r) => r.k).join(", ")}` : "", marks.length ? `oznake brisanja, jer starijeg dela nema: ${marks.map((r) => r.k).join(", ")}` : ""].filter(Boolean).join("; ");
          const held = !last && e2.some((r) => r.del);
          snap({ op, look: paint(e2, "active"), hl: [HL.trunc, HL.keep], say: `${e2.length ? `Nastao je deo ${runs.at(-1).id}, ${records(e2.length)}.` : "Sve se poništilo, pa novog dela nema."} ${gone ? `Izbačeno: ${gone}.` : "Ništa nije izbačeno, jer su svi ključevi različiti."}${held ? " Oznaka brisanja ostaje, jer ispod ima još jedan deo." : ""}` });
        }
        return;
      }
      const inTable = table.find((x) => x.k === key), result = (r) => { const has = r && !r.del; out.push(has ? `${key} → ${r.v}` : `${key} nema`); return has; };
      total++;
      if (inTable) {
        const has = result(inTable);
        return snap({ op, look: { [inTable.v]: "found" }, note: "pretraženo delova: 0", hl: [HL.mem], say: `Traži se ${key}. Najnovije izmene su u memoriji, i tu je ${has ? `vrednost ${inTable.v}` : "oznaka brisanja, dakle ključa nema"}. Nijedan deo se ne čita.` });
      }
      const filter = {}, part = {}; let looked = 0, done = false;
      if (!runs.length) snap({ op, note: "pretraženo delova: 0", hl: [HL.none], say: `Traži se ${key}. U memoriji ga nema, a delova još nema, pa ključa nema.` });
      for (const run of [...runs].reverse()) {
        const head = run === runs.at(-1) ? `Traži se ${key}. U memoriji ga nema, pa se ide od najnovijeg dela. ` : "";
        if (merging) {
          const may = run.may(key); filter[run.id] = may ? "možda" : "nema";
          if (!may) { part[run.id] = "dim"; snap({ op, part: { ...part }, filter: { ...filter }, note: `pretraženo delova: ${looked}`, hl: [HL.filter], say: `${head}Filter dela ${run.id} kaže da ključa ${key} <b>sigurno nema</b>. Deo se preskače, bez čitanja zapisa.` }); continue; }
        }
        looked++;
        const hit = run.e.find((r) => r.k === key);
        if (!hit) { part[run.id] = "seen"; snap({ op, part: { ...part, [run.id]: "compare" }, filter: { ...filter }, note: `pretraženo delova: ${looked}`, hl: [HL.search], say: `${head}${merging ? `Filter kaže „možda“, a binarna pretraga dela ${run.id} ključ ne nađe. To je lažna uzbuna filtera.` : `Binarna pretraga dela ${run.id}: ključa ${key} nema. Može da bude u starijem, pa se nastavlja.`}` }); continue; }
        const has = result(hit); done = true;
        snap({ op, part: { ...part }, look: { [hit.v]: "found" }, filter: { ...filter }, note: `pretraženo delova: ${looked}`, hl: [HL.search, HL.hit], say: `${head}${merging ? "Filter kaže „možda“, i ovog puta je tačno. " : ""}U delu ${run.id} je ${has ? `vrednost ${hit.v}` : `<b>oznaka brisanja</b>, i odgovor je „nema“`}. ${has ? (run === runs[0] ? "Ovo je i najstariji deo, dakle poslednji koji je dolazio u obzir." : "Ako stariji deo ima isti ključ, tamo je zastarela verzija, pa se dalje ne gleda.") : "Bez nje bi pretraga nastavila u starije delove, i mogla bi tamo da nađe obrisanu vrednost."}` });
        break;
      }
      if (!done) { result(null); if (runs.length) snap({ op, part: Object.fromEntries(runs.map((r) => [r.id, "dim"])), filter: { ...filter }, note: `ključ ${key}: nema`, hl: [HL.none], say: `Delova više nema, pa ključ ${key} ne postoji. ${merging ? `Pretraženo ih je ${looked} od ${runs.length}.` : `Pretraženi su svi: ${looked}. Ključ kog nema je najskuplje pitanje.`}` }); }
    });
    const sizes = runs.map((r) => r.e.length), size = alive([...table, ...runs.flatMap((r) => r.e)]);
    snap({ op: ops.length, note: `delova: ${runs.length}, upisano: ${written}`, hl: [], answer: answerText(out, size), say: merging
      ? `Gotovo. Delova: ${runs.length}${sizes.length ? `, sa veličinama ${sizes.join(", ")}` : ""}. U delove je upisano ukupno ${records(written)}. ${told.merge ? "Pri spajanju se stari zapisi prepisuju, i to je cena za brzo čitanje." : "Spajanja još nije bilo, pa ništa nije prepisano."}`
      : `Gotovo. Delova: ${runs.length}, i svako novo izlivanje dodaje još jedan. Upisano je ukupno ${records(written)}: ništa se ne prepisuje, ali se ništa i ne počisti.` });
    return f;
  }

  // ---------- Zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Mala izmena, a upiše se cela strana", height: 330,
    lead: "Podaci na disku se čitaju i upisuju u stranama, a ne zapis po zapis. Uređena tabela koja se menja na mestu zato za jednu malu izmenu upiše celu stranu. Šta ako se izmene prvo skupe?",
    article: [
      ["Šta se traži", `
        <p>Mapa iz ključa u vrednost: upis (<b>+</b>), brisanje (<b>−</b>) i pitanje (<b>?</b>). Vrednost je ovde redni broj operacije, da se vidi koja je verzija najnovija. Podataka ima više nego što staje u memoriju, i izmene stižu nasumičnim redom.</p>
        <p>U memoriji ovo radi ${concept("btreeset", "BTreeMap")}, i <a href="#poredjenje">poređenje</a> pokazuje da tamo i pobeđuje. Struktura sa ove stranice postoji zbog diska.</p>`],
      ["Zašto se broje strane", `
        <p>Baze podatke drže u stranama stalne veličine. U PostgreSQL-u je <a href="https://www.postgresql.org/docs/current/storage-page-layout.html">svaka tabela i svaki indeks niz takvih strana</a>, obično od 8 KB. Strana je najmanje što se upiše, pa izmena od dvadesetak bajtova košta celu stranu.</p>
        <p>Zato se ovde ne broje poređenja, nego strane. Taj broj ne zavisi od računara i može da se prebroji u testu.</p>`],
      ["Ključno zapažanje", `
        <p>Kad je tabela mnogo veća od broja izmena, nasumične izmene skoro uvek padnu na različite strane. Ali ako se prvo skupe u memoriji i urede, mogu da se upišu <b>jedna do druge</b>, na nove strane. Tada je svaka upisana strana puna novih podataka.</p>
        <p>Cena je što isti ključ sada može da stoji na više mesta, a pitanje mora da nađe najnovije. Sledeće tri scene su tri odgovora na to: ne uređuj ništa, uredi po delovima, i spajaj delove.</p>`],
    ],
    frames({ ops }) {
      const all = writes(ops), W = all.length, f = [], asked = ops.find((o) => o.kind === "get")?.key ?? all[0].k;
      let table = []; const runs = [];
      for (const r of all) { table = put(table, r); if (table.length === LIMIT) { runs.push(table); table = []; } }
      const hits = (n) => all.slice(0, n).reduce((c, r) => { const p = Math.floor(r.k / PAGE); c[p] = (c[p] ?? 0) + 1; return c; }, {});
      f.push({ n: 0, hits: {}, say: `Uređena tabela na disku, podeljena na deset strana. Zapis sa ključem 47 uvek stoji na strani 40–49. Da bi se promenio jedan zapis, upiše se cela strana.` });
      all.slice(0, 3).forEach((r, i) => f.push({ n: i + 1, now: Math.floor(r.k / PAGE), hits: hits(i + 1), say: `${r.del ? "Brisanje" : "Upis"} ključa ${r.k}: strana ${Math.floor(r.k / PAGE) * PAGE}–${Math.floor(r.k / PAGE) * PAGE + 9} se upisuje ponovo, zbog jednog zapisa.` }));
      f.push({ n: W, done: true, hits: hits(W), say: `Ukupno izmena: ${W}. Strana upisano: takođe ${W}, i na svakoj je promenjen samo jedan zapis.` });
      f.push({ n: W, done: true, hits: hits(W), runs, table, say: `Drugi put: izmene se skupljaju u memoriji, po tri različita ključa, pa se urede i upišu zajedno. ${runs.length ? `Strana upisano: ${runs.length}, umesto ${W}${table.length ? ", a ostatak čeka u memoriji" : ""}.` : "Ovde ih je premalo, pa su sve još u memoriji."}` });
      f.push({ n: W, done: true, hits: hits(W), runs, table, asked, answer: expected(ops), say: `Ali gde je sada ključ ${asked}? Ranije je bila moguća samo jedna strana. Sada može da bude u ${runs.length ? "bilo kojoj grupi" : "memoriji, a kasnije i u bilo kojoj grupi"}, i to u više verzija. Tačan odgovor na sve operacije je: ${expected(ops)}.` });
      return f;
    },
    draw(f) {
      const m = [label("t", 30, 30, "izmene na mestu: strana je određena ključem"), strong("tn", 730, 30, `upisano strana: ${f.n}`, { anchor: "end" })];
      for (let i = 0; i < 10; i++) m.push(mark.cell(`p${i}`, 30 + i * 70, 48, 66, 46, `${i * 10}–${i * 10 + 9}`, { size: 14, sub: f.hits[i] ? `${f.hits[i]}×` : "", state: f.now === i ? "active" : f.hits[i] ? "compare" : "idle" }));
      if (!f.runs) return m;
      m.push(label("b", 30, 176, "izmene skupljene po tri, pa upisane zajedno"), strong("bn", 730, 176, `upisano strana: ${f.runs.length}`, { anchor: "end" }));
      [...f.runs, ...(f.table.length ? [f.table] : [])].forEach((e, g) => {
        const x = 30 + g * 142, mem = g === f.runs.length;
        m.push(mark.cell(`g${g}`, x, 194, 132, 46, "", { state: mem ? "ghost" : f.asked != null ? "compare" : "found" }), label(`gl${g}`, x + 66, 262, mem ? "u memoriji" : `grupa ${g + 1}`, { anchor: "middle", size: 13 }));
        e.forEach((r, i) => m.push(mark.cell(`e${r.v}`, x + 6 + i * 41, 200, 38, 34, `${r.del ? "✝" : ""}${r.k}`, { size: 15, state: f.asked === r.k ? "active" : "idle" })));
      });
      if (f.asked != null) m.push(strong("q", 380, 308, `ključ ${f.asked}: u kojoj je grupi?`, { anchor: "middle", size: 16 }));
      return m;
    },
  };

  // ---------- 1. Dnevnik ----------
  const log = {
    id: "dnevnik", tab: "1. Dnevnik", name: "Dnevnik", file: "append_log", title: "Samo dopisuj na kraj, a traži od kraja", height: 230,
    time: "O(n)", space: "O(broj upisa)",
    lead: "Svaka izmena je nov zapis na kraju. Upis je najjeftiniji mogući, a pitanje čita unazad dok ne naiđe na ključ.",
    pro: "Upis je jedno dopisivanje, uvek na isto mesto", con: "Pitanje čita sve do ključa; ako ključa nema, ceo dnevnik. Stare verzije se gomilaju",
    article: [
      ["Ideja", `<p>Ništa se ne traži i ništa se ne menja. Nova vrednost ne briše staru, nego stoji iza nje. Zato se pri čitanju ide <b>od kraja</b>: prvi zapis sa traženim ključem je najnoviji.</p>`],
      ["Zašto je tačno", `<p>Redosled u dnevniku je redosled izmena. Poslednji zapis za neki ključ je zato njegovo trenutno stanje, bilo da je vrednost ili oznaka brisanja.</p>`],
      ["Brisanje je dopisivanje", `<p>Obrisati stari zapis značilo bi menjati sredinu, a baš to se izbegava. Zato se dopiše zapis bez vrednosti. U Rustu je to ${code("None")} na mestu vrednosti, pa tip ${code("Option<u64>")} ne dozvoljava da se na taj slučaj zaboravi.</p>`],
      ["Gde se ipak koristi", `<p>Kad se skoro nikad ne pita za jedan ključ, nego se sve pročita redom. Tako radi dnevnik izmena koji čuva tabelu u memoriji od pada programa (tab „Dublje“), a slična je i ideja iz <a href="../../architecture/event_sourcing/index.html">Event sourcing</a>.</p>`],
      ["Složenost", `<p>Upis je O(1) u proseku, zbog rasta ${code("Vec")}-a. Pitanje je O(n), gde je n broj <b>upisa</b>, a ne broj ključeva: hiljadu izmena istog ključa je hiljadu zapisa.</p>`],
    ],
    frames({ ops }) {
      const f = [{ op: -1, log: [], note: "prazan dnevnik", hl: ["log: Vec<Entry>,"], say: "Dnevnik je običan niz. Novo ide isključivo na kraj." }], logs = [], out = [], told = {};
      ops.forEach(({ kind, key }, op) => {
        if (kind !== "get") {
          const old = logs.findLast((r) => r.k === key);
          logs.push({ k: key, v: op + 1, del: kind === "del" });
          f.push({ op, log: [...logs], look: { [op + 1]: "active" }, note: `zapisa: ${logs.length}`, hl: [kind === "del" ? "self.log.push((key, None));" : "self.log.push((key, Some(value)));"], say: kind === "del" ? `Brisanje ključa ${key} je nov zapis bez vrednosti (✝). ${old ? `Raniji zapis za ${key} ostaje gde je bio.` : "Da li ključ uopšte postoji, niko nije proverio."}` : `Ključ ${key} sa vrednošću ${op + 1} ide na kraj. ${old ? `Stara verzija, ${old.v}, ostaje i dalje zauzima mesto.` : told.put ? "" : "Red po veličini se ne održava."}` });
          told[kind] = true; return;
        }
        const at = logs.findLastIndex((r) => r.k === key), n = at < 0 ? logs.length : logs.length - at, r = logs[at], has = r && !r.del;
        out.push(has ? `${key} → ${r.v}` : `${key} nema`);
        f.push({ op, log: [...logs], look: Object.fromEntries(logs.slice(at < 0 ? 0 : at).map((x) => [x.v, x === r ? "found" : "compare"])), note: `pregledano zapisa: ${n}`, hl: ["for &(k, value) in self.log.iter().rev() {", at < 0 ? "(None, looked)" : "return (value, looked);"], say: `Traži se ${key}, od kraja. Pregledano zapisa: ${n} od ${logs.length}. ${at < 0 ? "Ključa nema, a to se zna tek kad se pročita ceo dnevnik." : has ? `Prva verzija na koju se naiđe, ${r.v}, je i najnovija.` : "Naišlo se na oznaku brisanja, pa je odgovor „nema“, iako stariji zapis možda ima vrednost."}` });
      });
      f.push({ op: ops.length, log: [...logs], note: `zapisa: ${logs.length}, ključeva: ${alive(logs)}`, hl: [], answer: answerText(out, alive(logs)), say: `Gotovo. Zapisa je ${logs.length}, a postojećih ključeva ${alive(logs)}. Upis nije mogao da bude jeftiniji, ali svako pitanje zavisi od dužine celog dnevnika.` });
      return f;
    },
    draw: (f, { ops }) => [...opsRow(ops, f.op), strong("note", 380, 78, f.note, { anchor: "middle" }), ...f.log.map((r, i) => record(r, 30 + i * 47, 108, f.look?.[r.v])), label("leg", 380, 212, "ispod ključa je vrednost: redni broj operacije · ✝ znači obrisan", { anchor: "middle", size: 13 })],
  };

  // ---------- 2. Uređeni delovi ----------
  const RUNS = { table: "table: BTreeMap<u64, Option<u64>>,", ins: "self.put(key, Some(value));", del: "self.put(key, None);", put: "self.table.insert(key, value);", full: "if self.table.len() >= self.limit {", flush: "self.runs.push(table.into_iter().collect());", mem: "if let Some(&value) = self.table.get(&key) {", search: "let at = run.binary_search_by_key(&key, |e| e.0);", hit: "return (run[at].1, looked);", none: "(None, looked)" };
  const runs = {
    id: "delovi", tab: "2. Uređeni delovi", name: "Uređeni delovi bez spajanja", file: "runs", title: "Uredi u memoriji, pa izlij ceo deo", height: 440,
    time: "O(n)", space: "O(broj upisa)",
    lead: "Izmene se skupljaju u uređenoj tabeli u memoriji. Kad se napuni, izlije se u nov uređen deo koji se više ne menja.",
    pro: "Svaki zapis se u delove upiše tačno jednom; u delu se traži binarno", con: "Broj delova raste bez kraja, a pitanje može da ih obiđe sve",
    article: [
      ["Ideja", `<p>Dnevnik nije mogao brzo da se pretražuje jer nije uređen. Ovde se uredi komad po komad, u memoriji, gde je to jeftino. Tabela je ${concept("btreeset", "BTreeMap")}, pa se pri izlivanju samo pročita redom. <a href="${SKIP}">Skip list</a> bi radila isti posao.</p>`],
      ["Zašto se delovi ne menjaju", `<p>Da bi se u postojeći deo ubacio ključ, morao bi da se pomeri ostatak, i opet bi se menjale nasumične strane. Nepromenljiv deo se napiše jednim prolazom. Uz to, ko ga čita ne mora da strahuje da će se pod njim promeniti.</p>`],
      ["Zašto od najnovijeg", `<p>Isti ključ može da bude u više delova. Deo koji je nastao kasnije sadrži kasniju izmenu, a tabela u memoriji najkasniju. Prvi zapis na koji se naiđe tim redom je zato važeći, i pretraga sme odmah da stane.</p>`],
      ["Oznaka brisanja je odgovor", `<p>Zapis ✝ se ne preskače. On znači „ključ je obrisan posle svega što je u starijim delovima“, i na njemu se staje isto kao na vrednosti. Čest propust je napisati ${code("if let Some(value)")} nad vrednošću i nastaviti dalje kad je ona ${code("None")}: tada se vrati obrisana vrednost.</p>`],
      ["Gde puca", `<p>Posle n različitih ključeva delova je n / ${code("limit")}. Za ključ kog nema pretraže se svi. Test ${code("number_of_parts")} na 100.000 ključeva i tabeli od 100 dobija 1.000 delova. Uz to, prekrivene verzije i obrisani ključevi nikad ne nestaju.</p>`],
      ["Detalji u Rustu", `<p>${code("std::mem::take")} izvadi punu tabelu i na njeno mesto stavi praznu (<a href="../../rust_patterns/take_replace/index.html">Take and replace</a>). ${code("BTreeMap::into_iter")} daje parove po redu ključeva, pa ${code("collect")} odmah napravi uređen ${code("Vec")}.</p>`],
    ],
    frames: (input) => partFrames(input, false, RUNS),
    draw: drawParts,
  };

  // ---------- 3. LSM ----------
  const LSM = { ...RUNS, table: "pub struct Store {", flush: "self.add(table.into_iter().collect());", small: "if old.entries.len() >= 2 * new.entries.len() {", merge: "let merged = merge(&old.entries, &new.entries, last);", trunc: "self.runs.truncate(self.runs.len() - 2);", keep: "if entry.1.is_some() || !last {", filter: "if !run.filter.may_have(key) {", search: "run.entries.binary_search_by_key(&key, |e| e.0);", hit: "return (run.entries[at].1, looked);" };
  const lsm = {
    id: "lsm", tab: "3. LSM tree", name: "LSM tree", file: "lsm", title: "Spajaj delove, i preskoči one koji sigurno nemaju ključ", height: 330, best: true,
    time: "O(log² n) prosečno, O(n) najgore", space: "O(n)",
    lead: "Isto izlivanje, uz dva dodatka. Delovi sličnih veličina se spajaju, pa ih ostaje malo, a ispred svakog stoji Bloom filter koji odbije većinu suvišnih pretraga.",
    pro: "Malo delova, malo suvišnih čitanja, i mnogo manje upisanih strana nego kod izmene na mestu", con: "Svaki zapis se prepiše više puta, a povremeno jedan upis pokrene spajanje svega",
    article: [
      ["Pravilo spajanja", `<p>Posle svakog izlivanja se porede dva najnovija dela. Dok stariji nije <b>bar dvaput veći</b>, spajaju se. Zato se veličine od novijeg ka starijem bar udvostručuju, a tako ih može biti samo oko log₂ (n / ${code("limit")}). Test posle svakog koraka proverava baš to.</p>
        <p>Spajanje je isto kao u <a href="${MERGE}">Merge sort-u</a>: dva pokazivača i jedan prolaz. Razlika je kod istog ključa, gde ostaje samo noviji zapis. Slika je u tabu „Dublje“.</p>`],
      ["Kada oznaka sme da nestane", `<p>Tek kad se spaja sa <b>najstarijim</b> delom. Tada ispod nema ničega što bi ona krila. Ako se baci ranije, stara vrednost iz dubljeg dela ponovo postane vidljiva, i obrisan ključ oživi. Zato ${code("merge")} dobija ${code("last")}.</p>`],
      ["Bloom filter", `<p>Najskuplje pitanje je za ključ kog u delu nema. <a href="${BLOOM}">Bloom filter</a> od deset bitova po zapisu na to pitanje odgovori „sigurno nema“ bez čitanja dela, a pogreši u oko jednom od sto slučajeva. Greška je uvek na bezbednu stranu: deo se pretraži uzalud.</p>
        <p>Filter mora da zna i za oznake brisanja. Da ih izostavi, rekao bi „nema“ za deo koji baš ima odgovor, i pretraga bi otišla do stare vrednosti.</p>`],
      ["Zašto se delovi ne prave ponovo na mestu", `<p>Spajanje čita dva stara dela i piše <b>nov</b>. Stari se bacaju tek kad je nov ceo. U pravoj bazi to znači da pad usred spajanja ne kvari ništa, i da čitaoci za to vreme koriste stare delove. Cena je što je na trenutak zauzeto dvostruko mesta.</p>`],
      ["Složenost", `<p>Pretraga je u najgorem slučaju binarna u svakom od O(log n) delova, dakle O(log² n), a filter većinu njih preskoči. Zapis se pri spajanju prepiše u osetno veći deo, pa ga čeka O(log n) prepisivanja; to je prosečna cena upisa.</p>
        <p>Pojedinačan upis može da košta O(n), kad se spajaju svi delovi. Ovde se to dešava u samom upisu. Prave baze spajanje rade u pozadini; tako <a href="https://github.com/google/leveldb/blob/main/doc/impl.md">LevelDB</a> opisuje svoj postupak.</p>`],
      ["Šta filter ne ume", `<p>Pitanje „svi ključevi od 20 do 40“ mora u svaki deo, jer Bloom filter odgovara samo za tačan ključ. Delovi se tada čitaju uporedo, kao pri spajanju. Opseg ovde nije napisan.</p>`],
      ["Detalji u Rustu", `<p>${code("while let [.., old, new] = &self.runs[..]")} (${concept("sabloni-isecaka", "šablon nad isečkom")}) istovremeno proverava da delova ima bar dva i imenuje poslednja dva. Pozajmica traje do ${code("merge")}, koji vrati nov ${code("Vec")}, pa posle nje ${code("truncate")} sme da menja isti niz.</p>
        <p>Zapis je ${code("(u64, Option<u64>)")} i ima 24 bajta: ${code("Option")} oko ${code("u64")} nema slobodnu vrednost za ${code("None")}, pa dodaje oznaku i poravnanje.</p>`],
    ],
    frames: (input) => partFrames(input, true, LSM),
    draw: drawParts,
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const LAYOUTS = [["upis", "upis, nasumičan red"], ["pogodak", "traži se postojeći ključ"], ["promasaj", "traži se ključ kog nema"]];
  const compare = {
    nLabel: "broj ključeva", layouts: LAYOUTS, race: [1000, 10000, 100000],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>, sve u memoriji. Medijana do 11 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Tabela u memoriji prima 1.000 ključeva. Upis je vreme punjenja od praznog, podeljeno brojem ključeva. Gde broja nema, čitanje dnevnika bi predugo trajalo. Brojke važe za ovaj računar; bitni su odnosi. Broj delova, prepisivanja i strana je <b>prebrojan</b>, i ne zavisi od računara.",
    verdictTitle: "Izabrano: LSM tree, ali za disk",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), M = 1000000, c = row(bench.brojanje, M);
      const FILES = [["append_log", "dnevnik"], ["runs", "delovi bez spajanja"], ["lsm", "LSM tree"], ["std", "BTreeMap"]];
      const t = (k) => row(bench[k], M), versus = (a, b) => (a <= b ? `${r(b / a)} puta brže` : `${r(a / b)} puta sporije`);
      return `<table><thead><tr><th>${num(M)} ključeva, ns</th>${FILES.map(([, x]) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${LAYOUTS.map(([k, x]) => `<tr><td>${x}</td>${FILES.map(([f]) => `<td>${t(k)[f] == null ? "nije mereno" : r(t(k)[f])}</td>`).join("")}</tr>`).join("")}</tbody></table>
        <p>Od tri rešenja, samo LSM tree drži i broj delova i broj prepisivanja malim. Na ${num(M)} ključeva ima ${c.delova} delova umesto ${num(c.bez_spajanja)}, pa postojeći ključ traži ${versus(t("pogodak").lsm, t("pogodak").runs)} nego bez spajanja.</p>
        <ul><li><b>U memoriji pobeđuje ${code("BTreeMap")}.</b> Na ${num(M)} ključeva LSM tree upisuje ${versus(t("upis").lsm, t("upis").std)}, a postojeći ključ nalazi ${versus(t("pogodak").lsm, t("pogodak").std)}. Kad podaci staju u memoriju, uzmi ${code("BTreeMap")}.</li>
        <li><b>Gde gubi od prostijih oblika:</b> upisuje ${versus(t("upis").lsm, t("upis").runs)} nego bez spajanja, i ${versus(t("upis").lsm, t("upis").append_log)} nego u dnevnik. Zapis se u proseku upiše ${r(c.prepisano)} puta umesto jednom.</li>
        <li><b>Najgori pojedinačan upis:</b> na ${num(M)} ključeva je jedan upis pokrenuo prepisivanje ${num(c.najvise)} zapisa.</li></ul>
        <p><b>Zašto na disku nije tako.</b> Tu se plaća strana, a ne poređenje. Prebrojano za ${num(M)} izmena nasumičnih postojećih ključeva, sa stranom od 4 KB i skupljanjem po 1.000 u oba slučaja:</p>
        <table><thead><tr><th>ključeva</th><th>upisano strana na 1.000 izmena, na mestu</th><th>isto, LSM tree</th><th>pretraženo delova za ključ koji postoji</th><th>isto, bez filtera i spajanja</th></tr></thead><tbody>
        ${bench.brojanje.filter((x) => x.n > 1000).map((x) => `<tr><td>${num(x.n)}</td><td>${r(x.strana_na_mestu)}</td><td>${r(x.strana_lsm)}</td><td>${num(Math.round(x.pogodak * 100) / 100)}</td><td>${r(x.pogodak_bez)}</td></tr>`).join("")}</tbody></table>
        <p>Na ${num(M)} ključeva LSM tree upiše ${r(c.strana_na_mestu / c.strana_lsm)} puta manje strana, <b>i kad se uračuna sve prepisivanje</b>. Vreme na pravom disku ovde nije mereno.</p>`;
    },
    article: [
      ["Kako su brojane strane", `
        <p>Zapis ima 24 bajta, pa na stranu od 4.096 staje 170. „Na mestu“ znači uređenu tabelu od punih strana: skupi se 1.000 izmena, pa se svaka strana na kojoj je bar jedna od njih upiše jednom. To je najpovoljniji slučaj za izmenu na mestu: strane <a href="${BTREE}">B-stabla</a> nisu pune do vrha, pa bi ih bilo više. Viši nivoi stabla nisu brojani.</p>
        <p>Za LSM tree se broje svi zapisi upisani u delove, i pri izlivanju i pri svakom spajanju, podeljeno sa 170. Filteri nisu brojani; deset bitova na zapis od 24 bajta je oko pet odsto više. Čitanje pri spajanju takođe nije u tabeli.</p>`],
      ["Kada je prednost mala", `
        <p>Što je tabela manja, to više izmena padne na istu stranu, pa izmena na mestu postaje jeftina: vidi prvi red tabele iznad. Prednost je najveća kad je podataka mnogo više nego što se odjednom skupi, a izmene su nasumične. Ključevi koji stižu redom idu na iste strane i u B-stablu, pa tada nema šta da se uštedi.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>dnevnik</th><th>delovi bez spajanja</th><th>LSM tree</th></tr></thead><tbody>
        <tr><td>svi ključevi od a do b</td><td>čitanje svega</td><td>spajanje svih delova</td><td>spajanje nekoliko delova; filter ne pomaže</td></tr>
        <tr><td>mnogo brisanja</td><td>dnevnik i dalje raste</td><td>oznake se gomilaju</td><td>oznake nestanu tek na dnu</td></tr>
        <tr><td>upis samo ako ključ ne postoji</td><td colspan="3">svaki upis dobija i čitanje, pa se gubi glavna prednost</td></tr>
        <tr><td>bez povremenih sporih upisa</td><td>već ispunjeno</td><td>ostaje samo izlivanje</td><td>spajanje mora u drugu nit</td></tr>
        <tr><td>podaci prežive pad programa</td><td>već jeste taj zapis</td><td colspan="2">uz tabelu u memoriji treba i dnevnik</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Nivoi.</b> LevelDB delove drži u nivoima, od kojih je svaki deset puta veći od prethodnog, i spaja ih po manjim fajlovima. <a href="https://github.com/facebook/rocksdb/wiki/Compaction">RocksDB</a> to poredi ovako: nivoi štede prostor a više prepisuju, dok spajanje delova slične veličine, kakvo je i ovde, prepisuje manje a troši više prostora i čitanja.</li>
        <li><b>Hash tabela u memoriji.</b> Upis u nju ne održava red, ali bi pre izlivanja morala da se uredi, a opseg ključeva ne bi mogao da se čita.</li>
        <li><b>Spajanje više delova odjednom.</b> Sa hipom umesto dva pokazivača, kao u <a href="../../problems/leetcode_0023_merge_k_lists/index.html">zadatku 23</a>. Kada se šta isplati, piše u kartici <code>spajanje-uredjenih</code>.</li><li><a href="../../architecture/write_ahead_log/index.html"><b>Write-ahead log</b></a>: kako upisi koji su još u memoriji prežive pad programa.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const OLD = [{ k: 10, v: 2 }, { k: 20, v: 4 }, { k: 30, v: 3 }, { k: 50, v: 5 }], NEW = [{ k: 10, v: 7 }, { k: 30, v: 8, del: true }, { k: 70, v: 9 }];
  const cells = (key, list, x, y, look = () => "idle") => list.map((r, i) => mark.cell(`${key}${r.v}`, x + i * 62, y, 54, 34, String(r.k), { size: 16, sub: `${r.del ? "✝" : ""}${r.v}`, state: look(r, i) }));
  const mergeFig = {
    label: "Dva pokazivača, i jedan izlaz", height: 270,
    frames() {
      const f = [{ i: 0, j: 0, out: [], say: "Stariji deo je gore, noviji ispod. Oba su uređena, pa se uvek gleda samo prvi nepotrošen zapis iz svakog." }], out = [];
      let i = 0, j = 0;
      while (i < OLD.length || j < NEW.length) {
        const a = OLD[i], b = NEW[j], side = !a ? 1 : !b ? -1 : a.k - b.k, r = side < 0 ? a : b;
        if (side <= 0) i++;
        if (side >= 0) j++;
        if (!r.del) out.push(r);
        f.push({ i, j, out: [...out], fresh: r.v, say: r.del ? `Ključ ${r.k} je u oba, a noviji je oznaka brisanja. Stara vrednost se baca. Pošto starijeg dela nema, ni oznaka nema šta da krije, pa <b>nestaju oba</b>.` : side === 0 ? `Ključ ${r.k} je u oba. Troše se oba zapisa, a u izlaz ide samo noviji, sa vrednošću ${r.v}.` : side < 0 ? `${b ? `${a.k} je manji od ${b.k}, pa` : "Noviji deo je potrošen, pa"} ide iz starijeg.` : `${a ? `${b.k} je manji od ${a.k}, pa` : "Stariji deo je potrošen, pa"} ide iz novijeg.` });
      }
      f.push({ i, j, out: [...out], end: true, say: `Od ${OLD.length + NEW.length} zapisa ostala su ${out.length}. Svaki je pročitan jednom, redom, i izlaz je upisan redom.` });
      return f;
    },
    draw: (f) => [label("a", 20, 48, "stariji deo"), label("b", 20, 128, "noviji deo"), label("c", 20, 218, "nov deo"),
      ...cells("o", OLD, 140, 26, (r, i) => (i < f.i ? "dim" : i === f.i ? "compare" : "idle")), ...cells("n", NEW, 140, 106, (r, i) => (i < f.j ? "dim" : i === f.j ? "compare" : "idle")), ...cells("x", f.out, 140, 196, (r) => (f.end ? "found" : r.v === f.fresh ? "active" : "seen"))],
  };
  const reviveFig = {
    label: "Tri dela, i oznaka koja nestane prerano", height: 270,
    frames: () => [
      { rows: [[{ k: 30, v: 8, del: true }], [{ k: 50, v: 5 }], [{ k: 30, v: 1 }]], names: ["najnoviji", "srednji", "najstariji"], say: "Ključ 30 je upisan davno, a skoro je obrisan. Pretraga ide odozgo: naiđe na oznaku ✝ i kaže „nema“. To je tačno." },
      { rows: [[{ k: 50, v: 5 }], [{ k: 30, v: 1 }]], names: ["nov deo", "najstariji"], bad: 50, say: "Spajaju se samo dva gornja dela, i pri tome se oznaka baci. Izgleda kao ušteda: obrisanog ključa u njima ionako nema." },
      { rows: [[{ k: 50, v: 5 }], [{ k: 30, v: 1 }]], names: ["nov deo", "najstariji"], bad: 30, ask: true, say: "Traži se 30. U novom delu ga nema, pa se ide dublje, i nađe se vrednost 1. <b>Obrisan ključ je oživeo</b>, a nijedna operacija ga nije upisala." },
      { rows: [[{ k: 30, v: 8, del: true }, { k: 50, v: 5 }], [{ k: 30, v: 1 }]], names: ["nov deo", "najstariji"], ok: 8, say: "Ispravno: dok ispod postoji stariji deo, oznaka se prenosi u spojeni. Pretraga opet staje na njoj." },
      { rows: [[{ k: 50, v: 5 }]], names: ["jedini deo"], ok: 5, say: "Tek kad se spoji i sa najstarijim delom, nestaju i oznaka i vrednost koju je krila. Zato obrisani podaci mogu dugo da zauzimaju mesto." },
    ],
    draw(f) {
      const m = [];
      f.rows.forEach((e, i) => { const y = 24 + i * 76; m.push(label(`l${i}`, 40, y + 22, f.names[i])); m.push(...cells("e", e, 180, y, (r) => (r.v === f.ok ? "found" : r.k === f.bad ? "compare" : "idle"))); });
      m.push(strong("s", 480, 46, f.ask ? "30 → 1, pogrešno" : f.bad ? "oznaka je bačena" : f.ok === 5 ? "30: nema, i ništa ne ostaje" : "30: nema", { size: 16 }));
      return m;
    },
  };
  const crashFig = {
    label: "Šta ostane kad program padne", height: 250,
    frames: () => [
      { mem: "10 40", log: "40 10", run: "20 50 60", on: ["l", "m"], say: "Svaka izmena ide na dva mesta: dopiše se u dnevnik na disku, pa uđe u tabelu u memoriji. Dopisivanje na kraj je najjeftiniji upis." },
      { mem: "", log: "40 10", run: "20 50 60", dead: true, say: "Program padne. Sve iz memorije nestaje, a tabela nije stigla da se izlije. Bez dnevnika bi 40 i 10 bili izgubljeni, iako je upis potvrđen." },
      { mem: "10 40", log: "40 10", run: "20 50 60", on: ["m"], back: true, say: "Posle pokretanja se dnevnik pročita od početka i tabela se napravi ponovo. Ovo je onaj prvi oblik sa ove stranice, na poslu koji mu odgovara: čita se ceo, i to retko." },
      { mem: "", log: "", run: "10 30 40", on: ["r"], flush: true, say: "Kad se tabela napuni i izlije, njeni zapisi su na disku u delu. Dnevnik do tog mesta više ne treba, i počinje nov." },
    ],
    draw(f) {
      const s = (k) => (f.on?.includes(k) ? "active" : "idle"), M = { x: 300, y: 30, w: 170, h: 62 }, L = { x: 80, y: 150, w: 190, h: 66 }, R = { x: 490, y: 150, w: 190, h: 66 };
      return [label("dl", 380, 188, "na disku", { anchor: "middle" }), ...box("m", M, "tabela u memoriji", { lines: [f.dead ? "izgubljeno" : f.mem || "prazna"], state: f.dead ? "compare" : s("m") }), ...box("l", L, "dnevnik", { lines: [f.log || "prazan"], state: s("l") }), ...box("r", R, "najnoviji deo", { lines: [f.run], state: s("r") }),
        ...(f.back ? wire("lm", L, M, { state: "active" }) : []), ...(f.flush ? wire("mr", M, R, { state: "active" }) : [])];
    },
  };

  const deep = {
    title: "LSM tree, dublje",
    figures: { "Spajanje dva dela": mergeFig, "Zašto oznaka brisanja ne sme rano da nestane": reviveFig, "Pad programa": crashFig },
    article: [
      ["Spajanje dva dela", `
        <p>Isti korak kao u <a href="${MERGE}">Merge sort-u</a>, sa jednom razlikom: kad je ključ u oba dela, troše se oba, a ostaje noviji. Zato ulaz mora da kaže <b>koji je deo noviji</b>. Sami zapisi to ne znaju; ovde redosled čuva mesto u nizu ${code("runs")}.</p>
        <p>Spajaju se samo delovi koji su susedi po starosti. Ako bi se spojio prvi sa trećim, drugi ne bi imao ispravno mesto: za neke ključeve bi bio noviji od spojenog, a za neke stariji.</p>`],
      ["Zašto oznaka brisanja ne sme rano da nestane", `
        <p>Test ${code("dropping_a_mark_early_revives_the_key")} radi baš ono što je na slici. LevelDB ima isto pravilo: oznake brisanja se odbacuju tek kad nijedan dublji nivo nema fajl čiji raspon obuhvata taj ključ.</p>
        <p>Posledica koju lako iznenadi: brisanje mnogo podataka u početku <b>povećava</b> zauzeto mesto, jer se dodaju oznake. Mesto se oslobodi tek posle spajanja.</p>`],
      ["Pad programa", `
        <p>Kod na ovoj stranici dnevnik nema, jer ni delovi nisu pravi fajlovi. U bazi je obavezan. LevelDB drži isti sadržaj dvaput: u dnevniku na disku, i u tabeli u memoriji iz koje se čita.</p>
        <p>Dnevnik i tabela rade različite poslove. Dnevnik se samo piše i čita se jedino posle pada, a tabela služi za sve ostalo i ne mora da preživi.</p>`],
      ["Tri cene koje se ne mogu sve smanjiti", `
        <table><thead><tr><th>cena</th><th>šta je</th><th>češće spajanje</th><th>ređe spajanje</th></tr></thead><tbody>
        <tr><td>write amplification</td><td>koliko se puta zapis upiše</td><td>raste</td><td>pada</td></tr>
        <tr><td>read amplification</td><td>koliko se delova pogleda</td><td>pada</td><td>raste</td></tr>
        <tr><td>space amplification</td><td>koliko mesta drže stare verzije</td><td>pada</td><td>raste</td></tr></tbody></table>
        <p>Druga scena je jedan kraj ove tabele: zapis se upiše jednom, a delova je sve više. Drugi kraj bi bio samo jedan deo, u koji se svako izlivanje odmah spoji. Broj 2 u uslovu ${code("2 * new.entries.len()")} bira mesto između.</p>`],
      ["Analogija", `
        <p>Fascikla sa računima. Novi računi se bacaju u fioku na stolu. Kad se fioka napuni, urede se po datumu i odlože kao tanka fascikla. Kad se nakupi tankih, spoje se u jednu deblju. Niko zbog jednog računa ne otvara debelu fasciklu iz sredine ormara i ne pomera ostatak.</p>`],
      ["Veze", `
        <ul><li><b><a href="${BTREE}">B-tree</a></b> isti zadatak rešava izmenom na mestu. Čitanje ide pravo do jedne strane, a svaka nasumična izmena upiše celu.</li>
        <li><b><a href="${BLOOM}">Bloom filter</a></b> je ovde na svom najpoznatijem poslu: stoji ispred skupog čitanja.</li>
        <li><b><a href="${SKIP}">Skip list</a></b> stoji na mestu tabele u memoriji <a href="https://github.com/facebook/rocksdb/wiki/MemTable">u RocksDB-u</a>, gde je ovde ${code("BTreeMap")}.</li>
        <li><b><a href="${MERGE}">Merge sort</a></b> spaja delove istim korakom, a i pravilo o sličnim veličinama ima isti razlog: mali deo ne treba stalno spajati u ogroman.</li>
        <li><b>${concept("lenjo-brisanje", "Lenjo brisanje")}</b> je opšti naziv za ideju oznake ✝.</li>
        <li><a href="../cuckoo_filter/index.html"><b>Cuckoo filter</b></a>: zamena za Bloom filter kad ključevi treba i da se brišu.</li></ul>`],
    ],
  };

  LC.start({
    title: "LSM tree", group: "Ordered sets", home: "data_structures/index.html", strict: true,
    summary: "Izmene se skupljaju u memoriji i izlivaju u uređene delove koji se ne menjaju, a delovi se spajaju. Upiše se mnogo manje strana nego kod izmene na mestu.",
    input: {
      fields: [{ id: "ops", label: "operacije", size: 52 }],
      presets: [
        { label: "Prepravka i brisanje", values: { ops: "+40 +10 +30 +20 +50 +60 +10 -30 +70 ?40 ?30 ?45" } },
        { label: "Oznaka preživi prvo spajanje", values: { ops: "+40 +10 +30 +20 +50 +60 +10 -30 +70 +80 +90 +5 ?30 ?10" } },
        { label: "Isti ključ stalno", values: { ops: "+7 +7 +7 +7 +7 ?7 ?8" } },
        { label: "Sve obrisano", values: { ops: "+1 +2 +3 -1 -2 -3 ?2" } },
        { label: "Pitanje pre izlivanja", values: { ops: "+15 +25 ?15 -15 ?15" } },
        { label: "Pet izlivanja", values: { ops: "+5 +25 +45 +65 +85 +15 +35 +55 +75 +95 +10 +30 +50 +70 +90 ?5" } },
      ],
      parse(v) {
        const parts = v.ops.trim().split(/[\s,]+/).filter(Boolean);
        if (parts.length < 1 || parts.length > 16) throw new Error("Za prikaz treba od 1 do 16 operacija.");
        const ops = parts.map((p) => {
          const m = /^([+\-?])(\d{1,2})$/.exec(p);
          if (!m) throw new Error(`„${p}“: piše se +12 (upiši), -12 (obriši) ili ?12 (pitaj), sa ključem od 0 do 99.`);
          return { kind: { "+": "put", "-": "del", "?": "get" }[m[1]], key: Number(m[2]) };
        });
        const w = ops.filter((o) => o.kind !== "get").length;
        if (w < 1 || w > 15) throw new Error("Treba od 1 do 15 upisa i brisanja.");
        return { ops };
      },
      random(rnd) {
        const range = rnd() < 0.5 ? 8 : 100, n = 1 + Math.floor(rnd() * 16), ops = [{ kind: "put", key: Math.floor(rnd() * range) }];
        while (ops.length < n) { const x = rnd(); ops.push({ kind: x < 0.55 ? "put" : x < 0.75 ? "del" : "get", key: Math.floor(rnd() * range) }); }
        if (n === 16) ops[15].kind = "get";
        return { ops };
      },
      valid: ({ ops }, ans) => ans === expected(ops),
    },
    scenes: [task, log, runs, lsm], compare, deep,
  });
})();
