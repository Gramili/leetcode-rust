// Hash array mapped trie: mapa čije verzije dele stablo, a put kroz njega su bitovi heša. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const X0 = 16, RIGHT = 744, KEYS = "abcdefgh";

  // ---------- izmišljeni heševi: po dva bita za svaki nivo, redom kojim se troše ----------
  const HASH = { a: [1, 2, 0], b: [3, 0, 1], c: [1, 0, 3], d: [0, 1, 1], e: [0, 3, 2], f: [1, 2, 3], g: [2, 1, 0], h: [3, 0, 1] };
  const two = (n) => n.toString(2).padStart(2, "0"), bitsOf = (k) => HASH[k].map(two).join(" "), sameHash = (a, b) => String(HASH[a]) === String(HASH[b]);

  // ---------- operacije iz unosa ----------
  const who = (v) => (v == null ? "sada" : `v${v}`), sorted = (m) => Object.keys(m).sort();
  const show = (m) => `{${sorted(m).map((k) => `${k} ${m[k]}`).join(", ")}}`;
  const answerOf = (s) => `${[...s.saved.map((m, k) => `v${k} ${show(m)}`), `sada ${show(s.now)}`].join("; ")}${s.reads.length ? `; pročitano: ${s.reads.join(" ")}` : ""}`;
  /** Stanja redom, bez ijedne strukture. */
  const play = ({ map, ops }, each = () => {}) => {
    const s = { now: { ...map }, saved: [], reads: [] };
    ops.forEach((op, k) => {
      const before = { ...s.now };
      if (op.kind === "save") s.saved.push({ ...s.now });
      else if (op.kind === "set") s.now[op.key] = op.value;
      else if (op.kind === "del") delete s.now[op.key];
      else if (op.kind === "back") s.now = { ...s.saved[op.v] };
      else s.reads.push((op.v == null ? s.now : s.saved[op.v])[op.key] ?? "–");
      each(op, s, k, before);
    });
    return s;
  };
  const nameOf = (op, saves) => (op.kind === "save" ? `sačuvaj ${who(saves)}` : op.kind === "set" ? `${op.key} = ${op.value}` : op.kind === "del" ? `izbaci ${op.key}` : op.kind === "back" ? `nastavi od ${who(op.v)}` : `pročitaj ${op.key} u ${op.v == null ? "sadašnjem stanju" : who(op.v)}`);
  const titles = ({ ops }) => { let saves = 0; return ops.map((op, k) => `${k + 1}. ${nameOf(op, op.kind === "save" ? saves++ : 0)}`); };
  const head = (f, what) => [label("top", X0, 22, f.top), strong("cnt", RIGHT, 22, `${what}: ${f.moved}`, { anchor: "end" })];
  const readLine = (f, y) => (f.reads?.length ? [strong("reads", RIGHT, y, `pročitano: ${f.reads.join(" ")}`, { anchor: "end" })] : []);

  // ---------- zadatak ----------
  /** Mesto u tabeli od 16: prvi pa drugi deo heša; b i h, kao i a i f, se tu sudaraju, pa drugi ide na sledeće. */
  const PLACE = { a: 6, b: 12, c: 4, d: 1, e: 3, f: 7, g: 9, h: 13 }, at16 = (i) => sorted(PLACE).find((k) => PLACE[k] === i);
  const TX = 64, TW = 42, tableRow = (key, name, m, y, look, cut) => [strong(`${key}n`, X0, y + 20, name), ...Array.from({ length: 16 }, (_, i) => { const k = at16(i), has = k && m[k] != null; return mark.cell(`${key}${i}`, TX + i * TW + (cut ? Math.floor(i / 4) * 5 : 0), y, TW - 3, 30, has ? `${k} ${m[k]}` : "", { size: 14, state: look(i, has) }); })];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Iz heš-tabele ne može da se podeli pola", height: 330,
    lead: "Mapa se menja ključ po ključ, a stare verzije moraju da ostanu čitljive. Kod niza se deli isečen niz. Slika pokazuje šta to znači za heš-tabelu, u kojoj je veći deo mesta prazan.",
    article: [
      ["Šta se traži", `
        <p>Mapa sa šest operacija. U polju za unos ${code("a=7")} upiše 7 pod ključ a, ${code("-b")} izbaci b, ${code("*")} sačuva sadašnje stanje kao sledeću verziju (v0, v1...), ${code("0:a?")} pročita a u verziji v0, ${code("a?")} u sadašnjem stanju, a ${code("@0")} <b>nastavi od v0</b>, kao da izmena posle nje nije bilo. Sačuvane verzije se nikad ne menjaju.</p>`],
      ["Gde se ovo sreće", `
        <ul><li>Podešavanja koja nit čita dok ih druga menja: čitalac drži verziju sa kojom je počeo.</li>
        <li>Promenljive u interpretatoru: svaka funkcija vidi mapu kakva je bila kad je nastala.</li>
        <li>Pretraga koja proba izmenu, pa se vrati na stanje pre nje.</li></ul>`],
      ["Zašto ne može obična heš-tabela", `
        <p>${page("data_structures/hash_map", "Hash map")} je jedan niz. Deljenje delova traži da se on iseče, i tu ${page("data_structures/persistent_vector", "Persistent vector")} već ima odgovor: stablo nad kratkim nizovima. Ali niz ima element na svakom mestu, a tabela mora da ima i prazna mesta, inače bi sudara bilo previše. U stablu bi se ona ponovila u svakom čvoru.</p>`],
      ["Ključno zapažanje", `
        <p>Heš je već ravnomerno izmešan. Ako prvih nekoliko bitova bira granu, sledećih nekoliko sledeću, ključevi se sami raspodele, bez rotacija i bez poređenja po veličini. A prazna mesta ne moraju da postoje: dovoljno je po jedan <b>bit</b> koji kaže da li grana postoji.</p>`],
    ],
    frames(input) {
      const s = play(input), ans = answerOf(s), f = [], rows = [...s.saved.map((m, k) => [who(k), m]), ["sada", s.now]], n = sorted(input.map).length;
      const differ = (a, b, k) => k != null && a[k] !== b[k], diff = rows.map(([, m], r) => Array.from({ length: 16 }, (_, i) => r > 0 && differ(m, rows[r - 1][1], at16(i))));
      const lost = KEYS.split("").find((k) => s.saved[0][k] !== s.now[k]), none = () => "idle", base = (i, has) => (has ? "idle" : "ghost");
      const pieces = rows.slice(1).map((_, r) => [0, 1, 2, 3].map((p) => diff[r + 1].slice(p * 4, p * 4 + 4).some(Boolean))), changed = pieces.flat().filter(Boolean).length;
      f.push({ rows: [["sada", input.map]], look: () => base, note: `parova: ${n}, praznih mesta: ${16 - n}`, say: `Početna mapa kao heš-tabela sa 16 mesta. Mesto ključa se računa iz njegovog heša. Praznih mesta je ${16 - n}, i ona su namerno tu: što je tabela punija, to su sudari češći.` });
      f.push({ rows: [["sada", s.now]], look: () => base, note: lost ? `šta je bilo pod ${lost} u v0? ne zna se` : "v0 je ista kao sadašnje stanje", say: `Posle svih operacija u jednoj tabeli ostaje samo poslednje stanje. ${lost ? `Pod ključem ${lost} je u v0 bilo ${s.saved[0][lost] ?? "prazno"}, a sada je ${s.now[lost] ?? "prazno"}. Iz tabele se to više ne vidi.` : "Ovoga puta je isto kao v0, ali se ni to iz tabele ne vidi."}` });
      f.push({ rows, look: () => base, note: `prepisano mesta: ${16 * s.saved.length}`, say: `Najprostije je da se za svaku verziju prepiše cela tabela. Prepisuju se i prazna mesta, jer su deo niza: ukupno ${16 * s.saved.length}.` });
      f.push({ rows, look: (r) => (i, has) => (diff[r][i] ? "compare" : has ? "seen" : "ghost"), note: `razlikuje se mesta: ${diff.flat().filter(Boolean).length}`, say: `Obojena su samo mesta koja se razlikuju od reda iznad: ${diff.flat().filter(Boolean).length}. Sve ostalo je isti sadržaj, zapisan ponovo.` });
      f.push({ rows, cut: true, look: (r) => (i, has) => (r && pieces[r - 1][Math.floor(i / 4)] ? "active" : has ? "seen" : "ghost"), note: `novih delova: ${changed}, umesto ${4 * s.saved.length}`, say: `Prva dva bita heša biraju četvrtinu tabele. Kad se tabela tu iseče, nov mora da bude samo deo u kome se nešto promenilo: ${changed}, a ne ${4 * s.saved.length}. Ostale mogu da dele sve verzije.` });
      f.push({ rows, cut: true, look: () => (i, has) => (has ? "found" : "compare"), note: `praznih: ${rows.reduce((t, [, m]) => t + 16 - sorted(m).length, 0)} od ${16 * rows.length}`, say: "Ostaje drugi trošak. Ko iseče tabelu, iseče i praznine, i svaki nov deo ih opet prepisuje. Umesto praznog mesta dovoljan je jedan bit: 0 znači da tu nema ničega. Čvor onda čuva samo ono što postoji." });
      f.push({ rows, look: () => (i, has) => (has ? "found" : "ghost"), note: "", answer: ans, say: `Sva rešenja moraju da daju isto: ${ans}. Razlikuju se po ceni nove verzije, čitanja i povratka na staru.` });
      return f;
    },
    draw: (f) => [label("l", X0, 26, f.cut ? "ista tabela, isečena po prva dva bita heša" : f.rows.length > 1 ? "sve što treba da postoji" : "jedna tabela, izmene u mestu"), ...f.rows.flatMap(([name, m], r) => tableRow(`r${name}_`, name, m, 48 + r * 54, f.look(r), f.cut)), ...(f.note ? [strong("note", X0, 300, f.note)] : [])],
  };

  // ---------- 1. cela kopija ----------
  const clones = {
    id: "kopija", tab: "1. Cela kopija", name: "HashMap::clone", file: "clones", title: "Svaka verzija je posebna mapa", height: 290,
    time: "O(n) po verziji", space: "O(n) po verziji",
    lead: "Sadašnje stanje je običan <code>HashMap</code>. Kad verziju treba sačuvati, cela mapa se kopira. Povratak na staru verziju je još jedna kopija.",
    pro: "Čitanje i izmena su kao u svakoj mapi, i iz stare verzije", con: "I za jednu izmenu se prepiše cela tabela, sa praznim mestima",
    article: [
      ["Ideja", `<p>Verzije nemaju ništa zajedničko, pa ne mogu da smetaju jedna drugoj. Sačuvana verzija je običan ${concept("hashmap", "<code>HashMap</code>")}, i može da se preda svakoj funkciji koja ga očekuje.</p>`],
      ["Šta tačno košta", `<p>Tabela za milion parova ima 2.097.152 mesta, jer im je broj uvek stepen dvojke, a do kraja se ne puni (test ${code("one_million_pairs_need_two_million_places")}). Kopija ih prepiše sva. Kad su ključ i vrednost obični brojevi, to je prepisivanje jednog komada memorije, i zato na malim mapama pobeđuje.</p>`],
      ["Kad ključ nije broj", `<p>${concept("clone", "<code>clone</code>")} mape sa ${code("String")} ključevima kopira svaki tekst posebno: po jedno zauzimanje memorije za svaki ključ. Sa ${code("Rc<str>")} se tekstovi dele, a kopiraju se samo adrese.</p>`],
      ["Kad je dovoljno", `<ul><li>Mapa do nekoliko stotina parova; granica je u <a href="#poredjenje">merenju</a>.</li><li>Verzija se čuva retko, a između dva čuvanja je mnogo izmena.</li><li>Čita se neuporedivo više nego što se čuva.</li></ul>`],
    ],
    frames(input) {
      const f = [], names = titles(input); let moved = 0, first = true;
      f.push({ now: { ...input.map }, saved: [], reads: [], moved, top: "na početku", hl: ["Self { now, saved }"], say: `Jedna mapa sa parovima: ${sorted(input.map).length}. Sačuvanih verzija još nema.` });
      const s = play(input, (op, st, k, before) => {
        const snap = { top: names[k], now: { ...st.now }, saved: st.saved.map((m) => ({ ...m })), reads: [...st.reads] }, n = sorted(st.now).length;
        if (op.kind === "save") { moved += n; f.push({ ...snap, moved, fresh: st.saved.length - 1, hl: ["self.saved.push(self.now.clone());"], say: `Kopira se cela mapa, parova: ${n}. ${first ? "Ne zna se šta će se kasnije menjati, pa mora sve." : "I ono što je isto kao u prethodnoj verziji."}` }); first = false; }
        else if (op.kind === "back") { moved += n; f.push({ ...snap, moved, all: true, hl: ["self.now = self.saved[version].clone();"], say: `Sadašnje stanje se odbacuje, i zamenjuje kopijom verzije ${who(op.v)}. Opet svi parovi, njih ${n}: da je uzeta sama v${op.v}, sledeća izmena bi je pokvarila.` }); }
        else if (op.kind === "set") f.push({ ...snap, moved, hot: op.key, hl: ["self.now.insert(key, value)"], say: `Izmena samo u sadašnjoj mapi: pod ${op.key} je ${before[op.key] == null ? `sada ${op.value}, a pre toga ga nije bilo` : `bilo ${before[op.key]}, a sada je ${op.value}`}.` });
        else if (op.kind === "del") f.push({ ...snap, moved, hot: op.key, hl: ["self.now.remove(key)"], say: `Ključ ${op.key} izlazi iz sadašnje mape. Sačuvane kopije ga i dalje imaju, ako su ga imale.` });
        else f.push({ ...snap, moved, look: [op.v, op.key], hl: [op.v == null ? "pub now: HashMap<K, V>," : "self.saved.get(version)?.get(key)"], say: `${op.v == null ? "Sadašnje stanje" : who(op.v)} je obična mapa, pa je ovo jedno obično traženje. ${st.reads.at(-1) === "–" ? `Ključa ${op.key} tu nema.` : `Pod ${op.key} je ${st.reads.at(-1)}.`}` });
      });
      f.push({ top: "kraj", moved, now: s.now, saved: s.saved, reads: s.reads, done: true, answer: answerOf(s), hl: ["pub struct History<K, V> {"], say: `Dobijeno je ${answerOf(s)}. Prepisano je parova: ${moved}, a izmena je bilo ${input.ops.filter((o) => ["set", "del"].includes(o.kind)).length}.` });
      return f;
    },
    draw(f, input) {
      const keys = keysOf(input), row = (key, name, m, y, v) => [strong(`${key}n`, X0, y + 22, name), ...keys.map((k, i) => mark.cell(`${key}${k}`, 74 + i * 82, y, 76, 32, m[k] == null ? "" : `${k} ${m[k]}`, { size: 15, state: f.look?.[0] === v && f.look[1] === k ? "found" : f.hot === k && v == null ? "active" : m[k] == null ? "ghost" : f.done ? "found" : v == null ? (f.all ? "compare" : "idle") : f.fresh === v ? "compare" : "seen" }))];
      return [...head(f, "prepisano parova"), ...row("now", "sada", f.now, 44, null), ...f.saved.flatMap((m, v) => row(`v${v}_`, who(v), m, 100 + v * 50, v)), ...readLine(f, 276)];
    },
  };
  const keysOf = ({ map, ops }) => [...new Set([...Object.keys(map), ...ops.filter((o) => o.kind === "set").map((o) => o.key)])].sort();

  // ---------- 2. istorija uz ključ ----------
  const records = {
    id: "istorija", tab: "2. Istorija uz ključ", name: "Istorija uz ključ", file: "records", title: "Jedna mapa, a ispod svakog ključa sve što je na njemu pisalo", height: 300,
    time: "O(n) po povratku", space: "O(n + k)",
    lead: "Umesto da se čuvaju verzije mape, čuvaju se verzije svakog ključa. Zapis kaže od koje verzije važi, pa se stanje bilo koje verzije pročita bez ijedne kopije.",
    pro: "Čuvanje je jedan broj, izmena jedan kratak zapis, a čitanje jedno traženje u mapi", con: "Povratak na staru verziju i zaboravljanje prolaze kroz sve ključeve",
    article: [
      ["Ideja", `<p>Mapa je jedna, a vrednost je spisak: ${code("(od koje verzije, šta)")}. Sačuvati verziju znači povećati broj. Sledeća izmena nekog ključa tada ne prepisuje njegov zapis, nego dodaje nov. Baze podataka koje čitaocu daju stanje iz jednog trenutka rade nešto slično: uz red čuvaju i njegove ranije oblike.</p>`],
      ["Kako se čita stara verzija", `<p>Zapisi jednog ključa su uređeni po verziji. Za v1 važi poslednji koji nije mlađi od 1, i nalazi se ${concept("partition-point", "binarnom pretragom")}. Zato cena zavisi od toga koliko je puta menjan <b>taj</b> ključ, a ne od ukupnog broja izmena.</p>`],
      ["Brisanje je takođe zapis", `<p>Ključ se ne sme izbaciti iz mape, jer ga starije verzije i dalje imaju. Upisuje se ${code("None")}. Posledica: mapa u kojoj se ključevi stalno dodaju i brišu raste i kad u njoj uvek ima isto toliko parova, sve dok se stare verzije ne zaborave.</p>`],
      ["Zašto je povratak skup", `<p>Verzije su u jednoj liniji. „Nastavi od v0“ zato ne može da znači „pogledaj v0“, jer bi se nove izmene pomešale sa onima posle v0. Mora da se upiše kao niz novih izmena, a da bi se našlo šta sve treba vratiti, prolazi se kroz sve ključeve. Spisak izmenjenih ključeva po verziji bi to skratio na broj izmena, uz još jednu strukturu koja se održava.</p>`],
      ["Zaboravljanje", `<p>Iz istog razloga je i odbacivanje starih verzija prolaz kroz sve. Zapis nekog ključa ne zna da li ga još neko čita. Kod stabla koje sledi to radi brojač vlasnika.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("match list.last_mut()")} sa uslovom: ako je poslednji zapis iz iste verzije, prepiše se. Hiljadu izmena istog ključa između dva čuvanja je i dalje jedan zapis.</li><li>${code("get")} vraća ${code("Option<&V>")}: jedan ${code("None")} znači i „nikad ga nije bilo“ i „obrisan je“, a upitnik i ${code("as_ref")} ih spoje bez grananja.</li></ul>`],
    ],
    frames(input) {
      const log = {}, f = [], names = titles(input); let version = 0, told = false; Object.keys(input.map).forEach((k) => (log[k] = [[0, input.map[k]]]));
      const count = () => Object.values(log).reduce((n, l) => n + l.length, 0), snap = (o) => f.push({ log: Object.fromEntries(Object.entries(log).map(([k, l]) => [k, l.map((x) => [...x])])), moved: count(), version, reads: [], hot: {}, ...o });
      const write = (k, value) => { const l = (log[k] ??= []), last = l.at(-1); if (last?.[0] === version) { last[1] = value; return false; } l.push([version, value]); return true; };
      snap({ top: "na početku", hl: ["let first = |(key, value)| (key, vec![(0, Some(value))]);"], say: "Svaki ključ ima svoj stubac zapisa. Za sada po jedan: važi od v0, dakle od početka." });
      const s = play(input, (op, st, k, before) => {
        const top = names[k], reads = [...st.reads];
        if (op.kind === "save") { version++; return snap({ top, reads, hl: ["self.version += 1;"], say: `${who(version - 1)} je sačuvana, a promenio se samo jedan broj: sledeće izmene važe od v${version}. ${version === 1 ? "Nijedan zapis nije ni pročitan." : ""}` }); }
        if (op.kind === "set") { const fresh = write(op.key, op.value); snap({ top, reads, hot: { [op.key]: [log[op.key].length - 1, "active"] }, hl: ["write(list, self.version, Some(value))", fresh ? "list.push((version, value));" : "Some(last) if last.0 == version => mem::replace(&mut last.1, value),"], say: fresh ? `Dodaje se zapis „od v${version}: ${op.value}“. ${log[op.key].length > 1 ? `Stari ostaje iznad njega${told ? "." : ", i za ranije verzije i dalje važi."}` : `Ključ je nov, pa pre v${version} o njemu ne piše ništa.`}` : `Poslednji zapis je već iz v${version}, a nju još niko nije sačuvao. Zato se prepiše, i ne dodaje se nov.` }); told ||= log[op.key].length > 1; return; }
        if (op.kind === "del") { write(op.key, null); return snap({ top, reads, hot: { [op.key]: [log[op.key].length - 1, "active"] }, hl: ["write(list, self.version, None)"], say: `Upisuje se da od v${version} ključa ${op.key} nema. Stubac ostaje, jer sačuvane verzije mogu još da ga traže.` }); }
        if (op.kind === "back") {
          const hot = {}; let n = 0;
          for (const key of Object.keys(log)) { const old = log[key].filter((x) => x[0] <= op.v), v = old.length ? old.at(-1)[1] : null; if (old.length < log[key].length) { write(key, v); n++; hot[key] = [log[key].length - 1, "active"]; } }
          return snap({ top, reads, hot, scan: true, hl: ["for list in self.log.values_mut() {", "write(list, self.version, old);"], say: `Koji su ključevi menjani posle v${op.v}, ne piše nigde, pa se gledaju svi stupci: ${Object.keys(log).length}. Onima koji su menjani, njih ${n}, upisuje se vrednost iz v${op.v} kao nova izmena.` });
        }
        const l = log[op.key] ?? [], i = op.v == null ? l.length - 1 : l.filter((x) => x[0] <= op.v).length - 1, v = reads.at(-1);
        snap({ top, reads, look: op.key, hot: i >= 0 ? { [op.key]: [i, "found"] } : {}, hl: op.v == null ? ["self.log.get(key)?.last()?.1.as_ref()"] : ["let count = list.partition_point(|change| change.0 <= version);", "list[..count].last()?.1.as_ref()"], say: i < 0 ? `Pod ključem ${op.key} nema nijednog zapisa koji važi ${op.v == null ? "sada" : `u v${op.v}`}, pa ga tu nema.` : `Zapisa pod ${op.key}: ${l.length}. ${op.v == null ? "Za sadašnje stanje važi poslednji" : `Za v${op.v} važi poslednji koji nije mlađi od v${op.v}, a to je onaj „od v${l[i][0]}“`}: ${v === "–" ? "obrisan, dakle ključa nema" : v}.` });
      });
      snap({ top: "kraj", done: true, reads: s.reads, answer: answerOf(s), hl: ["log: HashMap<K, Vec<(usize, Option<V>)>>,"], say: `Iz istih stubaca se čitaju sve verzije: ${answerOf(s)}. Zapisa je ${count()}, a verzija ih ne umnožava: zapis nastaje samo kad se ključ stvarno promeni.` });
      return f;
    },
    draw(f, input) {
      const m = head(f, "zapisa");
      keysOf(input).forEach((k, i) => {
        const x = X0 + i * 92, l = f.log[k];
        m.push(strong(`k${k}`, x + 42, 62, k, { anchor: "middle", size: 16 }));
        if (!l) return m.push(mark.cell(`none${k}`, x, 74, 86, 30, "", { state: "ghost" }));
        l.forEach(([v, val], j) => m.push(mark.cell(`c${k}${j}`, x, 74 + j * 36, 86, 30, `od v${v}: ${val ?? "–"}`, { size: 13, state: f.hot[k]?.[0] === j ? f.hot[k][1] : f.look === k || f.scan ? "compare" : f.done && j === l.length - 1 ? "found" : j < l.length - 1 ? "seen" : "idle" })));
      });
      return [...m, label("ver", X0, 280, `nove izmene važe od v${f.version}`), ...readLine(f, 280)];
    },
  };

  // ---------- 3. HAMT: isti potezi kao u Rustu, sa po dva bita na nivou ----------
  const trie = () => {
    let next = 0; const made = [], t = { copied: 0, made, now: null, saved: [] };
    const node = (lv, pre, slots, same = false) => { const n = { id: next++, lv, pre, slots, same, most: slots.length }; made.push(n); return n; };
    t.live = () => {
      const out = new Map(), hold = (n, name) => { let e = out.get(n); if (!e) { out.set(n, (e = { n, count: 0, names: [] })); n.slots.forEach((s) => s.n && hold(s.n)); } e.count++; if (name) e.names.push(name); };
      t.saved.forEach((r, k) => hold(r, who(k))); hold(t.now, "sada");
      return out;
    };
    const own = (n, put, ev) => {
      if (t.live().get(n).count < 2) { ev?.("same", n); return n; }
      const c = node(n.lv, n.pre, n.slots.map((s) => ({ ...s })), n.same); t.copied += c.slots.length; put(c); ev?.("copy", c); return c;
    };
    const add = (n, s) => { n.slots.push(s); n.slots.sort((a, b) => a.b - b.b); n.most = Math.max(n.most, n.slots.length); };
    t.set = (k, v, ev = () => {}) => {
      let n = own(t.now, (c) => (t.now = c), ev);
      for (let lv = 0; ; lv++) {
        const p = n, b = HASH[k][lv], s = p.slots.find((x) => x.b === b);
        if (!s) { add(p, { b, k, v }); return ev("new", p, k); }
        if (s.n) {
          n = own(s.n, (c) => (s.n = c), ev);
          if (!n.same) continue;
          const pair = n.slots.find((x) => x.k === k);
          if (pair) { pair.v = v; return ev("value", n, k); }
          add(n, { b: n.slots.length, k, v }); return ev("push", n, k);
        }
        if (s.k === k) { s.v = v; return ev("value", p, k); }
        const old = { k: s.k, v: s.v }; delete s.k; delete s.v;
        if (sameHash(old.k, k)) { s.n = node(lv + 1, p.pre + b, [{ b: 0, ...old }, { b: 1, k, v }], true); return ev("list", s.n, k, old.k); }
        n = s.n = node(lv + 1, p.pre + b, [{ b: HASH[old.k][lv + 1], ...old }]); ev("split", n, k, old.k);
      }
    };
    t.del = (k, ev = () => {}) => {
      const go = (n, lv) => {
        const s = n.same ? n.slots.find((x) => x.k === k) : n.slots.find((x) => x.b === HASH[k][lv]);
        if (s.k === k) { n.slots.splice(n.slots.indexOf(s), 1); return ev("gone", n, k); }
        const kid = own(s.n, (c) => (s.n = c), ev); go(kid, lv + 1);
        if (kid.slots.length === 1 && !kid.slots[0].n) { const [last] = kid.slots; delete s.n; Object.assign(s, { k: last.k, v: last.v }); ev("rise", n, last.k); }
        else if (kid.slots.length === 1 && kid.slots[0].n.same) { s.n = kid.slots[0].n; ev("rise", n, s.n.slots[0].k); }
      };
      go(own(t.now, (c) => (t.now = c), ev), 0);
    };
    t.path = (root, k) => { const out = [root]; for (let lv = 0; ; lv++) { const n = out.at(-1), s = n.same ? n.slots.find((x) => x.k === k) : n.slots.find((x) => x.b === HASH[k][lv]); if (!s?.n) return { nodes: out, hit: s?.k === k ? s : null }; out.push(s.n); } };
    t.start = (map) => { t.now = node(0, "", []); sorted(map).forEach((k) => t.set(k, map[k])); t.copied = 0; };
    return t;
  };
  const BW = 44, SW = 32, YS = [58, 142, 226], wide = (n) => BW + SW * n;
  /** Mesto za svaki čvor koji će ikad postojati, da se slika ne pomera. Vraća null ako ne staje. */
  const layout = (made) => {
    const at = new Map();
    for (let lv = 0; lv < 3; lv++) {
      const row = made.filter((n) => n.lv === lv).sort((a, b) => (a.pre < b.pre ? -1 : a.pre > b.pre ? 1 : a.id - b.id)), sum = row.reduce((s, n) => s + wide(n.most), 0);
      if (!row.length) continue;
      const room = RIGHT - X0 - sum, gap = Math.min(26, room / Math.max(1, row.length - 1));
      if (room < 0 || gap < 8) return null;
      let x = X0 + (room - gap * (row.length - 1)) / 2;
      for (const n of row) { at.set(n.id, { x, y: YS[lv] }); x += wide(n.most) + gap; }
    }
    return at;
  };
  const run = ({ map, ops }) => { const t = trie(); t.start(map); for (const o of ops) { if (o.kind === "save") t.saved.push(t.now); else if (o.kind === "set") t.set(o.key, o.value); else if (o.kind === "del") t.del(o.key); else if (o.kind === "back") t.now = t.saved[o.v]; } return t; };
  const HL = { root: "let root = Rc::make_mut(&mut self.root);", down: "return kid.put((hash, shift + BITS), (key, value), hasher);", isNew: ["self.used |= bit;", "self.slots.insert(at, Slot::One(key, value));"], value: "if *k == key {", split: ["let moved = self.slots.remove(at);", "self.slots.insert(at, Slot::Kid(Rc::new(kid)));"], list: ["self.slots[at] = Slot::Same(Rc::new(pairs));"], push: ["pairs.push((key, value));"], save: ["root: Rc::clone(&self.root),"], place: "(bit, (self.used & (bit - 1)).count_ones() as usize)", get: "Slot::Kid(kid) => node = kid,", got: "Slot::One(k, value) => return (k == key).then_some(value),", gone: "self.used &= !bit;", cut: "let value = kid.take(hash, shift + BITS, key)?;", rise: "self.slots[at] = slot;" };
  const hamt = {
    id: "hamt", tab: "3. HAMT", name: "HAMT", file: "hamt", title: "Bitovi heša su put, a bitmapa kaže koje grane postoje", height: 352, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Stablo u kome se ključ traži po delovima svog heša. Verzije su različiti koreni nad istim čvorovima. Na slici svaki nivo troši dva bita i čvor ima do četiri deteta, a u programu pet bitova i do 32 deteta.",
    pro: "Nova verzija, povratak i zaboravljanje diraju samo put kroz stablo; svaka verzija je mapa za sebe", con: "I čitanje i obilazak su sporiji nego u jednoj tabeli",
    article: [
      ["Ideja", `<p>Ključ se pretvori u heš, a heš se troši redom: prvih pet bitova bira dete korena, sledećih pet dete tog deteta. Čim je neki ključ na svom putu sam, tu i stoji; niže se ide samo tamo gde se više njih nije razišlo. Zato put najčešće ima tri ili četiri čvora, iako heš ima 64 bita.</p>`],
      ["Bitmapa umesto praznih mesta", `<p>Čvor ima broj ${code("used")} od 32 bita i spisak samo onih grana koje postoje. Ako je bit broj 13 jednak 1, grana 13 postoji, a njeno mesto u spisku je broj jedinica <b>ispred</b> tog bita. ${code("count_ones")} to prebroji nad celim brojem odjednom; vidi ${concept("trailing-zeros-i-count-ones", "trailing_zeros i count_ones")}. Na slici je bitmapa ispisana sleva nadesno, istim redom kao i polja. Slika sa 32 grane je u tabu „Dublje“.</p>`],
      ["Nova verzija", `<p>${code("clone")} kopira adresu korena. Prva izmena posle toga kopira put od korena do ključa, a svaki drugi čvor ostaje zajednički. To radi ${code("Rc::make_mut")}, isto kao kod ${page("data_structures/persistent_vector", "Persistent vector")}: tamo je objašnjeno zašto brojanje vlasnika to rešava samo. Razlika je što su ovde parovi u samim čvorovima, pa kopija čvora kopira i njih, do 32. Zato mapa traži ${code("K: Clone")} i ${code("V: Clone")}, a velike vrednosti vredi držati u ${code("Rc")}-u.</p>`],
      ["Zašto se ne uravnotežava", `<p>Oblik stabla zavisi samo od heševa ključeva, a ne od reda kojim su stizali. Pošto je heš izmešan, grane su ravnomerne same od sebe. Napadač koji bira ključeve bi mogao to da pokvari kad bi znao heš; zato ${code("RandomState")} za svaku mapu bira tajne brojeve.</p>`],
      ["Kad je ceo heš isti", `<p>Dva ključa sa istim hešom se ne razilaze ni na jednom nivou. Oni dobijaju običan spisak, i traže se redom. To je ${code("Slot::Same")}, na slici čvor sa znakom =. Ako kasnije stigne ključ koji sa njima deli samo početak heša, spisak kao celina siđe niže. Test ${code("same_as_copies")} pušta sve operacije i sa hešom koji ima samo tri različite vrednosti.</p>`],
      ["Brisanje ne ostavlja trag", `<p>Kad u čvoru posle brisanja ostane samo jedan par, on se penje na mesto tog čvora. Zbog toga je stablo uvek isto kao da obrisanog ključa nikad nije bilo. Test ${code("removal_leaves_no_trace")} pravi istu mapu na dva načina i poredi i broj čvorova i redosled obilaska. Bez toga bi mapa koja je nekad bila velika ostala duboka i spora.</p>`],
      ["Složenost", `<p>Dubina je oko log₃₂ n: za sto hiljada ključeva se po izmeni kopira u proseku između 3 i 4,5 čvora, što proverava test ${code("only_the_path_is_new")}. Najviše može da bude 13 nivoa, jer se 64 bita potroše u grupama po pet. Kao i kod svake heš-mape, to važi dok je heš dobar: ključevi sa potpuno istim hešom se traže redom, O(n).</p>`],
      ["Detalji u Rustu", `<ul><li>Pre brisanja se proverava da li ključ postoji. Bez toga bi i neuspelo brisanje kopiralo ceo put.</li>
        <li>Heš se ne pamti uz ključ. Kad se dva ključa sretnu na istom mestu, heš zatečenog se izračuna ponovo; to je ređe od čitanja, a svaki par je manji za 8 bajtova.</li>
        <li>${code("Clone")} je napisan rukom: izveden bi tražio da se i ${code("K")} i ${code("V")} kopiraju, a ovde se kopira samo adresa.</li>
        <li>${code("Rc")} važi za jednu nit. Za čitanje iz druge niti isti kod radi sa ${code("Arc")}, uz skuplje brojanje vlasnika.</li></ul>`],
    ],
    frames(input) {
      const t = trie(), f = [], names = titles(input), reads = []; t.start(input.map);
      const snap = (o) => f.push({ nodes: [...t.live().values()].map(({ n, count, names: list }) => ({ id: n.id, same: n.same, count, names: list, slots: n.slots.map((s) => ({ b: s.b, k: s.k, v: s.v, n: s.n?.id })) })), moved: t.copied, reads: [...reads], fresh: [], path: [], ...o });
      const first = sorted(input.map).sort((a, b) => t.path(t.now, b).nodes.length - t.path(t.now, a).nodes.length)[0], walk = t.path(t.now, first);
      snap({ top: "na početku", hl: ["used: u32,", "slots: Vec<Slot<K, V>>,"], say: `Dole je heš svakog ključa, po dva bita za svaki nivo (izmišljen, da bi stao na sliku). Svaki čvor počinje bitmapom: jedinica na mestu i znači da grana i postoji. Iza nje su samo grane koje postoje: par, ili tačka od koje strelica vodi niže.` });
      walk.nodes.forEach((n, lv) => {
        if (n.same) return snap({ top: `gde je ključ ${first}?`, key: first, path: walk.nodes.slice(0, lv + 1).map((x) => x.id), hit: [n.id, first], hl: ["let pair = pairs.iter().find(|pair| pair.0 == *key);"], say: `Ovi ključevi imaju potpuno isti heš, pa ih bitovi ne razlikuju. Spisak se pregleda redom: ${first} je ${walk.hit.v}.` });
        const b = HASH[first][lv], i = n.slots.findIndex((s) => s.b === b), end = lv === walk.nodes.length - 1;
        snap({ top: `gde je ključ ${first}?`, key: first, path: walk.nodes.slice(0, lv + 1).map((x) => x.id), hit: end ? [n.id, first] : undefined, hl: end ? [HL.got] : [HL.place, HL.get], say: `${["Prva", "Druga", "Treća"][lv]} dva bita heša su ${two(b)}, dakle grana ${b}. Njen bit je 1. ${lv ? `Jedinica ispred njega: ${i}, pa je to polje broj ${i}.` : `Mesto u spisku se dobija brojanjem: jedinica ispred njega ima ${i}, pa je to polje broj ${i} (broji se od nule).`} ${end ? `Tu je par ${first} ${walk.hit.v}. Ključ se ipak poredi, jer bi tu mogao da stoji i neki drugi sa istim početkom heša.` : "Tu još ima više ključeva, pa se ide niže."}` });
      });
      let told = false, saves = 0, inPlace = 0;
      input.ops.forEach((op, i) => {
        const top = names[i], start = t.copied, fresh = [], path = [];
        if (op.kind === "save") { t.saved.push(t.now); return snap({ top, path: [t.now.id], hl: HL.save, say: `${who(t.saved.length - 1)} dobija adresu sadašnjeg korena. ${saves++ ? "Opet nije prepisan nijedan par." : "Nijedan par nije prepisan, a od sada sve što je ispod tog korena pripada obema."}` }); }
        if (op.kind === "back") { t.now = t.saved[op.v]; return snap({ top, path: [t.now.id], hl: HL.save, say: `Sadašnje stanje je od sada isti koren kao ${who(op.v)}. Jedna adresa, ma kolika bila mapa. Čvorove koje je imalo samo odbačeno stanje niko više ne drži, pa su nestali.` }); }
        if (op.kind === "read") { const p = t.path(op.v == null ? t.now : t.saved[op.v], op.key), v = p.hit?.v ?? "–"; reads.push(v); return snap({ top, key: op.key, path: p.nodes.map((n) => n.id), hit: p.hit ? [p.nodes.at(-1).id, op.key] : undefined, hl: p.nodes.length > 1 ? ["hash >>= BITS;", HL.get] : ["let mut hash = self.hasher.hash_one(key);"], say: `Kreće se od korena koji drži ${op.v == null ? "sadašnje stanje" : who(op.v)}. Heš ključa ${op.key} je ${bitsOf(op.key)}. ${p.hit ? `Čvorova na putu: ${p.nodes.length}, a na kraju je ${v}.` : "Na tom putu ga nema, dakle nema ga u ovoj verziji."}` }); }
        const shared = t.live().get(t.now).count > 1, slow = shared && !told; let last = null;
        const step = (what, n, k, old) => {
          if (what === "copy" || what === "same") { path.push(n.id); if (what === "copy") fresh.push(n.id); }
          if (["split", "list"].includes(what)) { path.push(n.id); fresh.push(n.id); }
          last = { what, n, k, old, list: [...(last?.list ?? []), what] };
          if (!slow) return;
          if (what === "copy") snap({ top, key: op.key, path: [...path], fresh: [...fresh], hl: [path.length === 1 && op.kind === "set" ? HL.root : op.kind === "set" ? HL.down : HL.cut], say: path.length === 1 ? `Koren drže i ${who(t.saved.length - 1)} i sadašnje stanje, pa se ne sme menjati. Sadašnje stanje dobija svoju kopiju, polja: ${n.slots.length}. Tačke u njoj vode na iste čvorove kao u originalu.` : `Bitovi ${two(HASH[op.key][path.length - 2])} vode niže. I ovaj čvor drže dva roditelja, stari i novi koren, pa se kopira. Polja: ${n.slots.length}. Ostali čvorovi na ovom nivou se ne diraju.` });
        };
        if (op.kind === "set") t.set(op.key, op.value, step); else t.del(op.key, step);
        told ||= shared;
        const n = last.n, c = t.copied - start, how = c ? `Prepisano je polja: ${c}, u kopijama čvorova na putu.` : inPlace++ ? "Ništa nije kopirano." : "Put drži samo sadašnje stanje, pa se piše u mestu, bez ijedne kopije.", split = last.list.filter((x) => x === "split").length;
        const text = { value: () => `Upisuje se ${op.value} na mesto stare vrednosti ključa ${op.key}.`, new: () => (split ? `Na mestu ključa ${op.key} (${bitsOf(op.key)}) je stajao ključ sa istim početkom heša. Dobijaju zajednički čvor niže, gde se razilaze. Novih čvorova: ${split}.` : `Grana ${n.slots.find((s) => s.k === op.key).b} do sada nije postojala: njen bit postaje 1, a par ${op.key} ${op.value} dolazi na svoje mesto u spisku.`), list: () => `Na mestu je ključ ${last.old}, a njegov heš je <b>potpuno isti</b>: ${bitsOf(op.key)}. Nijedan nivo ih ne bi razdvojio, pa dobijaju zajednički spisak, označen sa =.`, push: () => `Ključevi sa istim hešom već imaju spisak, pa se ${op.key} dopisuje na kraj.`, gone: () => `Polje ključa ${op.key} izlazi iz spiska, a njegov bit postaje 0.`, rise: () => `Ključ ${op.key} izlazi, a u čvoru ostaje samo ${last.k}. Sam nema od koga da se razilazi, pa se penje nivo više, a čvor nestaje. Stablo je isto kao da ${op.key} nikad nije bio tu.` }[last.what]();
        const alive = new Set([...t.live().keys()].map((x) => x.id)), hit = op.kind === "set" ? [n.id, op.key] : last.what === "rise" && !n.slots.every((s) => s.k !== last.k) ? [n.id, last.k] : undefined;
        snap({ top, key: op.key, path: path.filter((x) => alive.has(x)), fresh: fresh.filter((x) => alive.has(x)), hit, done1: true, hl: { value: [HL.value], new: split ? HL.split : HL.isNew, list: HL.list, push: HL.push, gone: [n.same ? "let value = pairs.swap_remove(i).1;" : HL.gone], rise: [HL.rise] }[last.what], say: `${text} ${how}` });
      });
      const s = play(input), live = t.live().size, size = (n) => 1 + n.slots.reduce((a, x) => a + (x.n ? size(x.n) : 0), 0), apart = [...t.saved, t.now].reduce((a, r) => a + size(r), 0);
      snap({ top: "kraj", done: true, answer: answerOf(s), hl: ["pub fn for_each(&self, mut visit: impl FnMut(&K, &V)) {"], say: `Iz svakog korena se obilazi njegovo stablo: ${answerOf(s)}. Svih stanja je ${t.saved.length + 1}, a zajedno imaju čvorova: ${live}. Da ništa ne dele, bilo bi ih ${apart}.` });
      const at = layout(t.made);
      return f.map((x) => ({ ...x, at }));
    },
    draw(f, input) {
      const links = [], out = [], by = new Map(f.nodes.map((n) => [n.id, n]));
      for (const n of f.nodes) {
        const { x, y } = f.at.get(n.id), on = f.path.includes(n.id), state = f.fresh.includes(n.id) ? "active" : on ? "compare" : n.count > 1 ? "seen" : "idle", root = f.done && n.names.length;
        out.push(mark.cell(`b${n.id}`, x, y, BW - 2, 30, n.same ? "=" : [0, 1, 2, 3].map((i) => (n.slots.some((s) => s.b === i) ? 1 : 0)).join(""), { size: 13, round: true, state: root ? "found" : state }));
        n.slots.forEach((s, i) => {
          const sx = x + BW + i * SW;
          out.push(mark.cell(`s${n.id}_${s.b}`, sx, y, SW - 2, 30, s.n == null ? `${s.k} ${s.v}` : "•", { size: 13, state: f.hit?.[0] === n.id && f.hit[1] === s.k ? "found" : state }));
          if (s.n == null) return;
          const to = f.at.get(s.n), kid = by.get(s.n);
          links.push(mark.link(`e${n.id}_${s.b}`, sx + SW / 2 - 1, y + 31, to.x + wide(kid.slots.length) / 2, to.y - 3, { arrow: true, state: on && f.path.includes(s.n) ? "active" : undefined }));
        });
        if (n.names.length) out.push(strong(`u${n.id}`, x, y - 8, n.names.join(" "), { size: 13 }));
      }
      const keys = keysOf(input);
      return [...links, ...out, ...head(f, "prepisano polja"), ...keys.map((k, i) => mark.cell(`h${k}`, X0 + i * 92, 284, 88, 26, `${k} ${bitsOf(k)}`, { size: 13, state: f.key === k ? "active" : "idle" })), label("leg", X0, 336, "heš ključa; prva dva bita biraju granu korena", { size: 13 }), ...readLine(f, 336)];
    },
  };

  // ---------- poređenje ----------
  const rowAt = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "parova u mapi",
    layouts: [["verzija", "nova verzija i jedna izmena"], ["zaborav", "isto, uz zaboravljanje"], ["povratak", "16 izmena, pa povratak"], ["izmena", "izmena bez verzija"], ["citanje", "čitanje iz sadašnjeg stanja"], ["staro", "čitanje iz stare verzije"], ["prolaz", "obilazak cele mape"]],
    benchNote: "Ključevi i vrednosti su <code>u64</code>, nasumični ključevi, a heš je u sva tri rešenja isti, onaj iz standardne biblioteke. <b>Nova verzija</b>: sačuvaj, pa promeni jedan ključ; kopije i HAMT posle svakih 16 verzija odbace stare, a istorija ih zadržava. <b>Uz zaboravljanje</b>: odbacuju je svi. <b>Povratak</b>: ceo krug, sačuvaj, promeni 16 ključeva i vrati se. <b>Čitanje</b> je posle 1.000 verzija (kod kopija manje, da stanu u memoriju). Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: HAMT",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`), b = (x) => (x < 1e3 ? `${num(Math.round(x))} B` : x < 1e6 ? `${r(x / 1e3)} kB` : `${r(x / 1e6)} MB`), M = 1000000, K = 1000;
      const FILES = [["clones", "HashMap::clone"], ["records", "istorija uz ključ"], ["hamt", "HAMT"]], at = (k, n) => rowAt(bench[k], n);
      const line = (name, x, f = t) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${f(x[k])}</td>`).join("")}</tr>`;
      const table = (n) => `<table><thead><tr><th>${num(n)} parova</th>${FILES.map(([, x]) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${line("nova verzija i izmena", at("verzija", n))}${line("isto, uz zaboravljanje starih", at("zaborav", n))}${line("16 izmena, pa povratak", at("povratak", n))}${line("izmena bez verzija", at("izmena", n))}${line("čitanje, sadašnje stanje", at("citanje", n))}${line("čitanje, stara verzija", at("staro", n))}${line("obilazak cele mape", at("prolaz", n))}${line("memorija po verziji", at("memorija", n), b)}${line("memorija po paru, bez verzija", at("osnova", n), b)}</tbody></table>`;
      const lost = bench.verzija.filter((x) => x.clones < x.hamt).map((x) => x.n), back = at("povratak", M), v = at("verzija", M), c = at("citanje", M), o = at("staro", M), p = at("prolaz", M), m = at("memorija", M), small = lost.at(-1);
      return `${table(K)}${table(M)}
        <p>HAMT je jedini kod koga nijedna operacija nad verzijama ne prolazi kroz celu mapu: ni čuvanje, ni povratak, ni zaboravljanje. Cena raste samo sa dubinom stabla. Na ${num(M)} parova povratak posle 16 izmena traje ${t(back.hamt)}, a sa kopijom ${t(back.clones)} i sa istorijom uz ključ ${t(back.records)}. I svaka verzija je mapa za sebe: može da se menja, prosledi ili odbaci bez znanja o ostalima. Zbog toga je izabran, a ne zbog brzine čitanja.</p>
        <ul><li><b>Gde gubi, verzije samo idu napred:</b> ako se na staru verziju nikad ne vraća da bi se od nje nastavilo, istorija uz ključ je bolja. Nova verzija je ${t(v.records)} prema ${t(v.hamt)}, čitanje stare ${t(o.records)} prema ${t(o.hamt)}, a memorija po verziji ${b(m.records)} prema ${b(m.hamt)}.</li>
        <li><b>Gde gubi, mala mapa:</b> ${lost.length ? `kopija cele mape je brža do ${num(small)} parova: ${t(at("verzija", small).clones)} prema ${t(at("verzija", small).hamt)}` : "ovde nije sporiji od kopije ni na jednoj veličini"}.</li>
        <li><b>Gde gubi, čitanje:</b> ${t(c.hamt)} prema ${t(c.clones)} u ${code("HashMap")}-u na ${num(M)} parova. Obilazak cele mape je ${r(p.hamt / p.clones)} puta sporiji, jer se skače od čvora do čvora.</li>
        <li><b>Gde gubi, kad verzije ne trebaju:</b> izmena je ${t(at("izmena", M).hamt)} prema ${t(at("izmena", M).clones)}, a par zauzima ${b(at("osnova", M).hamt)} prema ${b(at("osnova", M).clones)}. Tada nema razloga ni za jedno od ovoga: uzmi ${code("HashMap")}.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Linija kopije prati veličinu tabele. Linija HAMT-a raste polako: na svaka 32 puta više ključeva dodaje se jedan nivo, a uz to čvorovi sve češće nisu u kešu. Istorija uz ključ u prvom rasporedu raste vrlo malo, a u drugom i trećem raste kao i kopija, jer i zaboravljanje i povratak prolaze kroz sve ključeve.</p>
        <p>Čitanje u HAMT-u ima po jedan skok za čvor i jedan za njegov spisak. Tabela ima jedan skok, i to objašnjava razliku na velikim mapama.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>šta treba</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>samo sadašnje stanje</td><td>${code("HashMap")}</td></tr>
        <tr><td>jedan zajednički snimak koji mnogi čitaju, a menja se retko</td><td>${code("Arc<HashMap>")} i cela kopija pri izmeni</td></tr>
        <tr><td>„šta je pisalo tada“, bez nastavljanja od starog</td><td>istorija uz ključ</td></tr>
        <tr><td>poništavanje, grananje, verzije koje žive nezavisno</td><td>HAMT, gotov paket</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>HashMap::clone</th><th>istorija uz ključ</th><th>HAMT</th></tr></thead><tbody>
        <tr><td>dva različita nastavka iste verzije</td><td>dve kopije</td><td>ne može: verzije su u jednoj liniji</td><td>${code("clone")} pa izmena, dvaput</td></tr>
        <tr><td>zaboravi samo najstariju verziju</td><td>odmah</td><td>prolaz kroz sve zapise</td><td>odmah; ostalo rešava brojač vlasnika</td></tr>
        <tr><td>šta se promenilo između v0 i v1</td><td>uporedi sve ključeve</td><td>prođi kroz sve stupce</td><td>preskoči zajedničke čvorove; slika u tabu „Dublje“</td></tr>
        <tr><td>istorija jednog ključa kroz vreme</td><td>traži u svakoj verziji</td><td>već je tu, jedan spisak</td><td>traži u svakoj verziji</td></tr>
        <tr><td>daj verziju drugoj niti</td><td>radi</td><td>treba brava oko cele istorije</td><td>${code("Arc")} umesto ${code("Rc")}</td></tr>
        <tr><td>ključevi po abecedi</td><td colspan="2">uredi posle čitanja</td><td>ne ume: redosled je po hešu. Treba uređeno stablo</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema ovakvu mapu. Paket ${code("rpds")} ima ${code("HashTrieMap")}, za koji dokumentacija kaže: „A persistent map with structural sharing. This implementation uses a hash array mapped trie.“ Paket ${code("imbl")} ima ${code("HashMap")} istog porekla, sa jeftinim ${code("clone")}. Nijedan nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Spisak svih izmena redom.</b> Stanje bi se dobijalo čitanjem unazad kroz ceo spisak. Slika i merenje toga su na stranici ${page("data_structures/persistent_vector", "Persistent vector")}; istorija uz ključ je isti podatak, samo već razvrstan po ključu.</li>
        <li><b>Uravnoteženo stablo po ključu.</b> I ono može da deli čvorove između verzija, i uz to drži redosled. Grananje je dvoje umesto do 32, pa je put duži.</li>
        <li><b>Broj bitova po nivou.</b> Pet je uobičajeno jer bitmapa tada staje u ${code("u32")}. Kako širina čvora menja cenu kopije i čitanja, izmereno je kod Persistent vector-a.</li>
        <li><b>Odvojeni spiskovi za parove i za čvorove.</b> Poznato kao CHAMP: čvor ima dve bitmape, pa ne treba oznaka vrste uz svako polje. Isti princip, nešto više koda.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const ON = [2, 7, 9, 13, 20, 28], CELL = 22, ASK = 13;
  const bitmap = {
    label: "čvor sa 32 moguće grane, a postoji ih šest", height: 236,
    frames: () => [
      { n: 0, say: "Trideset dva mesta, po jedno za svaku vrednost pet bitova. Postoji samo šest grana. U nizu od 32 mesta bi ostalih 26 bilo prazno, i svaka kopija čvora bi ih prepisala." },
      { n: 1, say: "Zato se čuvaju samo šest polja, a gornji red postaje jedan broj od 32 bita. Prazno mesto košta jedan bit." },
      { n: 2, say: "Traži se grana 13. Njen bit je 1, dakle postoji. Ali u spisku nije na mestu 13." },
      { n: 3, say: "Maska <code>bit - 1</code> zadrži samo ono što je ispred nje. Tu su tri jedinice: grane 2, 7 i 9. <code>count_ones</code> ih prebroji odjednom." },
      { n: 4, say: "Tri su ispred, pa je grana 13 na mestu 3. Da je bit bio 0, odgovor „nema“ bi stigao bez ijednog čitanja iz spiska." },
    ],
    draw(f) {
      const m = [label("l", X0, 30, f.n ? "used: jedan broj od 32 bita" : "niz od 32 mesta")];
      for (let i = 0; i < 32; i++) m.push(mark.cell(`b${i}`, X0 + 12 + i * CELL, 44, CELL - 3, 28, f.n ? (ON.includes(i) ? "1" : "0") : "", { size: 13, state: f.n >= 2 && i === ASK ? (f.n === 4 ? "found" : "active") : f.n >= 3 && i < ASK ? (ON.includes(i) ? "compare" : "dim") : ON.includes(i) ? "idle" : "ghost" }));
      for (const i of [0, 31, ASK]) if (i !== ASK || f.n >= 2) m.push(label(`n${i}`, X0 + 21 + i * CELL, 90, String(i), { size: 12, anchor: "middle" }));
      if (f.n) m.push(label("l2", X0, 130, "slots: samo grane koje postoje"), ...ON.map((g, i) => mark.cell(`s${g}`, X0 + 12 + i * 92, 144, 84, 34, `grana ${g}`, { size: 13, sub: String(i), state: f.n === 4 && g === ASK ? "found" : f.n >= 3 && g < ASK ? "compare" : "idle" })));
      return [...m, strong("t", X0, 226, ["prazno: 26 od 32", "u spisku: 6 polja", "bit 13 je 1: postoji", "jedinica ispred: 3", "slots[3]"][f.n])];
    },
  };
  const diff = {
    label: "v0 i v1 se razlikuju u jednom ključu", height: 300,
    frames: () => [
      { n: 0, say: "Dve verzije mape. Između njih je promenjen jedan ključ, a pitanje je koji. Kod dve odvojene tabele odgovor traži poređenje svih parova." },
      { n: 1, say: "Koreni imaju različite adrese, pa se silazi. Dete po dete: prvo je <b>isti čvor</b> u obe. Pošto se čvor koji neko drži nikad ne menja, sve ispod njega je sigurno isto, i preskače se bez čitanja." },
      { n: 2, say: "Isto važi i za treće i četvrto dete. Za svako je dovoljno jedno poređenje adresa, <code>Rc::ptr_eq</code>, ma koliko ključeva bilo ispod." },
      { n: 3, say: "Drugo dete ima dve različite adrese, i samo se u njemu gleda sadržaj. Tu je razlika: x je bilo 1, a sada je 5. Cena zavisi od toga koliko je promenjeno, a ne koliko ima ključeva." },
    ],
    draw(f) {
      const box = (k, x, y, w, t, state) => mark.cell(k, x, y, w, 34, t, { size: 13, state }), ln = (k, a, b, c, d, state) => mark.link(k, a, b, c, d, { arrow: true, state });
      const same = (i) => (f.n >= 1 && i === 0) || (f.n >= 2 && i > 1) ? "found" : "seen", X = [20, 440, 600], hot = f.n === 3 ? "active" : "idle";
      return [strong("a", 200, 34, "v0", { anchor: "middle" }), strong("b", 520, 34, "v1", { anchor: "middle" }), box("r0", 130, 46, 140, "koren", f.n === 1 ? "compare" : "idle"), box("r1", 450, 46, 140, "koren", f.n === 1 ? "compare" : "idle"),
        ln("p0", 150, 82, 84, 157), ln("p1", 188, 82, 222, 157, f.n === 3 ? "active" : undefined), ln("p2", 222, 82, 480, 157), ln("p3", 254, 82, 636, 157),
        ln("q0", 468, 82, 112, 157), ln("q1", 504, 82, 356, 157, f.n === 3 ? "active" : undefined), ln("q2", 540, 82, 512, 157), ln("q3", 572, 82, 668, 157),
        box("k0", X[0], 160, 130, "čvor 0", same(0)), box("k1", 164, 160, 124, f.n === 3 ? "x 1" : "čvor 1", hot), box("k1b", 302, 160, 124, f.n === 3 ? "x 5" : "nov čvor 1", hot), box("k2", X[1], 160, 130, "čvor 2", same(2)), box("k3", X[2], 160, 130, "čvor 3", same(3)),
        label("l", 20, 244, "zeleno: ista adresa, ne silazi se"), strong("t", 20, 280, `poređenja adresa: ${[0, 2, 4, 5][f.n]}, pročitano čvorova ispod korena: ${f.n === 3 ? 2 : 0}`)];
    },
  };
  const deep = {
    title: "HAMT: bitmapa, razlika verzija i cena čitanja",
    figures: { "Mesto iz broja jedinica": bitmap, "Šta se promenilo između dve verzije": diff },
    article: [
      ["Čemu služi", `<p>Za mapu čije verzije žive nezavisno: jedna se menja, druga se čita, od treće se nastavlja drugim putem. Kad to nije slučaj, običan ${code("HashMap")} je i brži i manji.</p>`],
      ["Analogija", `<p>Arhiva u kojoj se predmet traži po ciframa iz broja: prva cifra bira sprat, druga ormar, treća fioku. Na vratima sprata visi spisak ormara koji stvarno postoje, pa se prazni ne prave. Kad se jedan predmet promeni, prepiše se samo njegova fioka, spisak za taj ormar i spisak za taj sprat. Ko ima stare spiskove, i dalje nalazi staru fioku.</p>`],
      ["Mesto iz broja jedinica", `<p>Ovo je cela razlika prema ${page("data_structures/trie", "trie-ju")} sa poljem za svako slovo. Tamo se prazna mesta drže zato što je mesto odmah poznato. Ovde se do mesta dolazi jednim brojanjem, a praznih nema. Na računaru za koji program sme da koristi naredbu ${code("popcnt")} to je jedna naredba, a inače nekoliko njih.</p>`],
      ["Šta se promenilo između dve verzije", `<p>Metoda ${code("new_nodes")} radi baš ovaj obilazak i broji čvorove koje stara verzija nema. Na njoj počivaju testovi: posle čuvanja je rezultat 0, a posle jedne izmene samo dužina puta. Struktura koja bi kopirala sve bi dala iste odgovore na sva čitanja, pa se deljenje mora proveriti posebno.</p>`],
      ["Kako se implementira", `<ol><li>Napiši ${code("place")}: bit, i broj jedinica ispred njega. Sve ostalo to koristi.</li><li>${code("get")} je petlja koja pomera heš za pet bitova.</li><li>U ubacivanju razdvoji tri slučaja: grana ne postoji, na njoj je isti ključ, na njoj je drugi ključ. U trećem zatečeni ode niže, pa se nastavi kao da je tu bio oduvek.</li><li>Jednake heševe reši odmah, i testiraj ih namerno lošim hešom. Sa dobrim hešom taj kod nikad ne bi bio pokrenut.</li><li>Posle brisanja podigni par koji je ostao sam.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> broj sačuvanih verzija nije ograničen veličinom mape; svaka je adresa i dužina.</li><li><b>Za:</b> nema velikog zastoja kad mapa poraste. ${code("HashMap")} tada premešta sve parove odjednom, a ovde nastane jedan čvor.</li><li><b>Protiv:</b> svaki čvor je posebno zauzeta memorija, sa brojačima vlasnika i spiskom.</li><li><b>Protiv:</b> redosled obilaska je po hešu, dakle ni uređen ni redom ubacivanja.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/persistent_vector", "Persistent vector")}</b>: ista podela na pet bitova, ali od rednog broja umesto od heša, pa bitmapa ne treba.</li><li><b>${page("data_structures/hash_map", "Hash map")}</b>: sudari, popunjenost i brisanje u jednoj tabeli.</li><li><b>${page("data_structures/lsm_tree", "LSM tree")}</b>: i tamo je brisanje poseban zapis, kao u istoriji uz ključ.</li><li>Pojmovi: ${concept("bitmaska", "bitmaska")}, ${concept("pomeranje-bitova", "pomeranje bitova")}, ${concept("rc-i-refcell", "Rc i RefCell")}, ${concept("trie", "trie")}.</li><li><a href="../../memory/rc_make_mut/index.html"><b>Rc::make_mut and copy on write</b></a>: isto na dva reda tabele.</li></ul>`],
    ],
  };

  const fits = (input) => { const ks = keysOf(input); return ks.length <= 8 && layout(run(input).made) != null; };
  LC.start({
    title: "Hash array mapped trie", group: "Persistent", home: "data_structures/index.html", strict: true,
    summary: "Mapa čije stare verzije ostaju: put kroz stablo su bitovi heša, prazne grane ne zauzimaju mesto, a izmena prepiše samo nekoliko čvorova.",
    input: {
      fields: [{ id: "map", label: "mapa (ključevi a do h)", size: 24 }, { id: "ops", label: "redom: *  a=7  -b  0:a?  a?  @0", size: 34 }],
      presets: [
        { label: "Dve verzije i jedno brisanje", values: { map: "a1 b2 c3 d4 e5 f6", ops: "* a=7 g=8 * -f 0:a? 1:f?" } },
        { label: "Povratak na v0, pa drugi nastavak", values: { map: "a1 b2 c3 d4 g5", ops: "* a=9 -d @0 c=8 0:d? d?" } },
        { label: "Dva ključa sa istim hešom", values: { map: "b1 d2", ops: "* h=3 b=4 * -b 1:b? 0:h?" } },
        { label: "Isti ključ, tri verzije", values: { map: "a1 c2 f3", ops: "* a=4 * a=5 * a=6 0:a? 1:a?" } },
        { label: "Mala mapa: kopija je dovoljna", values: { map: "d1", ops: "* d=2 0:d?" } },
      ],
      parse(v) {
        const map = {}, items = v.map.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
        for (const s of items) { const m = /^([a-h])=?(\d)$/.exec(s); if (!m) throw new Error(`„${s}“ nije par kao a1: slovo od a do h i jedna cifra.`); if (map[m[1]] != null) throw new Error(`Ključ ${m[1]} je naveden dvaput.`); map[m[1]] = +m[2]; }
        if (!items.length) throw new Error("Mapa: bar jedan par, na primer a1.");
        const ops = [], saved = []; let now = { ...map }, writes = 0, reads = 0, fresh = true;
        for (const s of v.ops.trim().toLowerCase().split(/\s+/).filter(Boolean)) {
          let m;
          if (s === "*") { if (!fresh) throw new Error("Dva puta * bez izmene između dalo bi dve iste verzije."); if (saved.length === 3) throw new Error("Za prikaz najviše 3 sačuvane verzije."); saved.push({ ...now }); fresh = false; ops.push({ kind: "save" }); continue; }
          if ((m = /^([a-h])=(\d)$/.exec(s))) { now[m[1]] = +m[2]; ops.push({ kind: "set", key: m[1], value: +m[2] }); writes++; fresh = true; continue; }
          if ((m = /^[-−–]([a-h])$/.exec(s))) { if (now[m[1]] == null) throw new Error(`„${s}“: ključa ${m[1]} tada nema u mapi.`); delete now[m[1]]; ops.push({ kind: "del", key: m[1] }); writes++; fresh = true; continue; }
          if ((m = /^@(\d)$/.exec(s))) { if (+m[1] >= saved.length) throw new Error(`„${s}“: verzija v${m[1]} tada još ne postoji.`); if (!fresh) throw new Error(`„${s}“: odmah posle * nema od čega da se odustane.`); now = { ...saved[+m[1]] }; ops.push({ kind: "back", v: +m[1] }); fresh = false; continue; }
          if (!(m = /^(?:(\d):)?([a-h])\?$/.exec(s))) throw new Error(`„${s}“ nije ni *, ni a=7, ni -a, ni @0, ni čitanje (0:a? ili a?).`);
          if (m[1] != null && +m[1] >= saved.length) throw new Error(`„${s}“: verzija v${m[1]} tada još ne postoji.`);
          ops.push({ kind: "read", v: m[1] == null ? null : +m[1], key: m[2] }); reads++;
        }
        if (!saved.length || !writes) throw new Error("Bar jedno * i bar jedna izmena, na primer: * a=5");
        if (ops[0].kind !== "save") throw new Error("Prva operacija neka bude *, da postoji verzija od koje se kreće.");
        if (writes > 5 || reads > 2) throw new Error("Za prikaz najviše 5 izmena i 2 čitanja.");
        if (!fits({ map, ops })) throw new Error("Ovoliko verzija pravi previše čvorova za prikaz. Izostavi neki ključ ili jedno *.");
        return { map, ops };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), any = () => KEYS[below(8)];
        for (;;) {
          const map = {}; for (let k = 1 + below(6); k > 0; k--) map[any()] = below(10);
          const ops = [{ kind: "save" }], saved = [{ ...map }]; let now = { ...map }, writes = 0, reads = 0, fresh = false;
          for (let k = 2 + below(9); k > 0 || !writes; k--) {
            const what = below(10), key = any();
            if (what < 1 && fresh && saved.length < 3) { ops.push({ kind: "save" }); saved.push({ ...now }); fresh = false; }
            else if (what === 1 && fresh) { const v = below(saved.length); ops.push({ kind: "back", v }); now = { ...saved[v] }; fresh = false; }
            else if (what < 5 && writes < 5) { const value = below(10); ops.push({ kind: "set", key, value }); now[key] = value; writes++; fresh = true; }
            else if (what < 8 && now[key] != null && writes < 5) { ops.push({ kind: "del", key }); delete now[key]; writes++; fresh = true; }
            else if (what >= 8 && reads < 2) { ops.push({ kind: "read", v: below(2) ? below(saved.length) : null, key }); reads++; }
          }
          if (fits({ map, ops })) return { map, ops };
        }
      },
      /** Nezavisno od scena: vrednost ključa se traži unazad kroz operacije, a povratak skače na mesto čuvanja. */
      valid({ map, ops }, ans) {
        const cuts = ops.flatMap((o, i) => (o.kind === "save" ? [i] : []));
        const value = (k, i) => { while (--i >= 0) { const o = ops[i]; if (o.kind === "back") i = cuts[o.v]; else if (o.key === k && o.kind === "set") return o.value; else if (o.key === k && o.kind === "del") return null; } return map[k] ?? null; };
        const all = (i) => `{${KEYS.split("").map((k) => [k, value(k, i)]).filter((p) => p[1] != null).map((p) => p.join(" ")).join(", ")}}`;
        const reads = ops.flatMap((o, i) => (o.kind === "read" ? [value(o.key, o.v == null ? i : cuts[o.v]) ?? "–"] : []));
        return ans === `${cuts.map((c, k) => `v${k} ${all(c)}; `).join("")}sada ${all(ops.length)}${reads.length ? `; pročitano: ${reads.join(" ")}` : ""}`;
      },
    },
    scenes: [task, clones, records, hamt], compare, deep,
  });
})();
