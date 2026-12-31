// Segment tree: gotovi odgovori za polovine, četvrtine i tako redom, sa odloženom izmenom opsega. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CAP = 8, COL = 88, PITCH = 58, TOP = 36;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const elems = (n) => `${n} ${plural(n, "element", "elementa", "elemenata")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (left, right) => [...(left ? [label("top", 8, 22, left)] : []), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];
  const signed = (d) => (d < 0 ? `−${-d}` : `+${d}`);
  const NAMES = { zbir: "zbir", min: "najmanji", max: "najveći" }, FIELD = { zbir: "sum", min: "min", max: "max" };
  const EMPTY = { sum: 0, min: Infinity, max: -Infinity };
  const join = (a, b) => ({ sum: a.sum + b.sum, min: Math.min(a.min, b.min), max: Math.max(a.max, b.max) });
  const partOf = (a) => a.reduce((p, v) => join(p, { sum: v, min: v, max: v }), EMPTY);
  const opName = (op) => (op.ask ? `${NAMES[op.ask]} u ${op.from}..${op.to}` : `${op.from}..${op.to}: ${signed(op.delta)}`);
  const answerOf = (out) => `odgovori: ${out.join(", ")}`;
  const run = ({ nums, ops }) => { const a = [...nums], out = []; for (const op of ops) if (op.ask) out.push(`${op.ask} ${partOf(a.slice(op.from, op.to))[FIELD[op.ask]]}`); else for (let i = op.from; i < op.to; i++) a[i] += op.delta; return out; };

  // ---------- stablo ----------
  /** Čvorovi istim redom kao u Rustu: levo dete je odmah iza roditelja, desno iza celog levog. */
  function build(nums) {
    const nodes = [];
    const make = (lo, hi, depth) => {
      const at = nodes.length, node = { lo, hi, depth, owed: 0 };
      nodes.push(node);
      if (hi - lo === 1) return Object.assign(node, partOf([nums[lo]])), at;
      const mid = lo + ((hi - lo) >> 1);
      node.left = make(lo, mid, depth + 1); node.right = make(mid, hi, depth + 1);
      return Object.assign(node, join(nodes[node.left], nodes[node.right])), at;
    };
    make(0, nums.length, 0);
    return nodes;
  }
  /** Delovi od kojih se opseg sastavi, i svi čvorovi na putu do njih. */
  function walk(nodes, from, to) {
    const taken = [], met = [];
    const go = (at) => { const x = nodes[at]; if (from <= x.lo && x.hi <= to) return taken.push(at); met.push(at); if (from < nodes[x.left].hi) go(x.left); if (to > nodes[x.right].lo) go(x.right); };
    go(0);
    return { taken, met };
  }
  const copy = (nodes) => nodes.map((x) => ({ ...x }));
  const span = (x) => `${x.lo}..${x.hi}`;
  const names = (nodes, list) => list.map((at) => span(nodes[at])).join(", ");
  const x0 = (n) => (W - n * COL) / 2;
  const drawItems = (a, y, look = () => "idle") => a.map((v, i) => mark.cell("a" + i, x0(a.length) + i * COL + 3, y, COL - 6, 34, String(v), { size: 16, sub: String(i), state: look(i) }));
  const inside = (x) => (x.hi - x.lo === 1 ? String(x.sum) : `Σ${x.sum} ↓${x.min} ↑${x.max}`);
  /** Čvor je širok koliko i njegov deo niza, i stoji tačno iznad njega. */
  const drawTree = (nodes, n, look = () => "idle", text = inside) => nodes.map((x, at) => mark.cell("n" + at, x0(n) + x.lo * COL + 3, TOP + x.depth * PITCH, (x.hi - x.lo) * COL - 6, 32, text(x), { size: 14, state: look(at), sub: x.owed && x.hi - x.lo > 1 ? `dug ${signed(x.owed)}` : "" }));
  const LEGEND = "Σ zbir, ↓ najmanji, ↑ najveći";
  const drawOut = (out, y) => label("out", 8, y, out.length ? answerOf(out) : "odgovori: još nijedan");

  // ---------- zadatak ----------
  const PA = [1, 6, 4, 7, 5, 9, 8], PB = [1, 6, 4, 7, 2, 9, 8];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najmanji se ne dobija oduzimanjem", height: 360,
    lead: "Broj slobodnih soba po danima: rezervacija smanji ceo opseg dana, a pitanje je ima li sobe baš svakog dana boravka, dakle koliki je najmanji broj u opsegu. Slika pokazuje zašto trik sa prefiksima ovde ne radi, i šta radi umesto njega.",
    article: [
      ["Šta se traži", `
        <p>Nad jednim nizom se mešaju dve operacije, i obe rade sa <b>celim opsegom</b>. Izmena doda isti broj svim elementima od l do r, a pitanje traži zbir, najmanji ili najveći od l do r. Opseg je bez kraja, kao ${code("l..r")} u Rustu.</p>
        <p>U polju za unos ${code("1..8-1")} smanjuje elemente od 1 do 7 za jedan, a ${code("min4..7")}, ${code("max4..7")} i ${code("zbir4..7")} su pitanja.</p>`],
      ["Gde se to sreće", `
        <p>Rezervacije su najčistiji primer: gost koji ostaje od trećeg do sedmog dana zauzima sobu svakog od tih dana, a novi gost može da dođe samo ako je najmanji broj slobodnih u njegovom opsegu bar jedan. Isto su mesta u vozu po deonicama, broj istovremenih poslova na mašini, i popust koji važi za opseg cena.</p>`],
      ["Zašto ne Fenwick tree", `
        <p>${page("data_structures/fenwick_tree", "Fenwick tree")} čuva samo ono što treba za prefikse, pa deo iz sredine dobija <b>oduzimanjem</b>: prvih 7 manje prvih 4. Za zbir je to dovoljno. Za najmanji nije, jer najmanji u dužem prefiksu ne kaže ništa o tome odakle je došao. Dva niza sa slike imaju iste najmanje u svakom prefiksu, a različit odgovor za opseg.</p>`],
      ["Ključno zapažanje", `
        <p>Oduzimanje nije potrebno ako se opseg <b>sastavi od delova koji su ceo u njemu</b>. Najmanji od najmanjih je tačan odgovor, sve dok se delovi ne preklapaju pogrešno i ne izlaze van opsega.</p>
        <p>Koje delove držati spremne? Ceo niz, njegove polovine, njihove polovine, i tako do pojedinačnih elemenata. Svaki opseg se od njih sastavi sa najviše dva dela po nivou, a nivoa je oko log₂ n. Zašto dva, pokazuje slika u tabu „Dublje“.</p>
        <p>Isto važi i za izmenu: ako se menja ceo jedan deo, njegov zbir, najmanji i najveći mogu da se isprave <b>bez silaska do elemenata</b>. Šta sa elementima koji za to ne znaju, rešava treća scena.</p>`],
    ],
    frames(input) {
      const { nums, ops } = input, n = nums.length, nodes = build(nums), f = [];
      const q = ops.find((op) => op.ask), c = ops.find((op) => !op.ask) ?? { from: 0, to: n, delta: 1 };
      const inQ = (i) => i >= q.from && i < q.to, inC = (i) => i >= c.from && i < c.to, part = nums.slice(q.from, q.to), parts = walk(nodes, q.from, q.to).taken, hit = walk(nodes, c.from, c.to).taken;
      f.push({ kind: "items", a: nums, look: (i) => (inQ(i) ? "compare" : "dim"), top: opName(q), right: `čitanja: ${q.to - q.from}`, say: `Slobodne sobe po danima. Pitanje je ${NAMES[q.ask]} u opsegu ${q.from}..${q.to}. Kad postoji samo niz, čita se svaki element opsega: ${part.join(", ")}.` });
      f.push({ kind: "items", a: nums.map((v, i) => (inC(i) ? v + c.delta : v)), look: (i) => (inC(i) ? "active" : "idle"), top: `izmena ${opName(c)}`, right: `upisi: ${c.to - c.from}`, say: `I izmena je ceo opseg: svakom elementu od ${c.from} do ${c.to - 1} dodaje se ${signed(c.delta)}. Upisa ima koliko i elemenata. Obe operacije su dakle O(n), i nijedna ne može da se žrtvuje zbog druge.` });
      f.push({ kind: "two", n: 1, top: "najmanji među prvih i elemenata", right: "", say: "Za zbirove postoji trik: čuvaj zbir svakog prefiksa, pa oduzmi dva. Isto za najmanji: ispod niza piše najmanji među prvih i. Pošto je prvi element 1, svuda piše 1." });
      f.push({ kind: "two", n: 2, top: "isti prefiksi, različit odgovor", right: "", say: "Drugi niz se razlikuje na samo jednom mestu, a svi njegovi prefiksi su <b>isti</b>. Najmanji od mesta 4 nadalje je u prvom 5, a u drugom 2. Iz prefiksa se dakle ne može saznati, i oduzimanje tu ne pomaže." });
      f.push({ kind: "parts", parts, note: null, look: (i) => (inQ(i) ? "seen" : "dim"), top: `opseg ${q.from}..${q.to} iz celih delova`, right: `delova: ${parts.length}`, say: `Drugi put: opseg se <b>sastavi od celih delova</b> koji su već izračunati. ${parts.length === 1 ? `Ovde je dovoljan jedan, ${names(nodes, parts)}.` : `Ovde su to ${names(nodes, parts)}.`} Spajanje je samo ${q.ask === "zbir" ? "sabiranje" : "poređenje"}, i ništa se ne oduzima.` });
      f.push({ kind: "parts", parts: hit, note: c.delta, look: (i) => (inC(i) ? "seen" : "dim"), top: `izmena ${opName(c)}, isto iz delova`, right: `delova: ${hit.length}, elemenata: ${c.to - c.from}`, say: `Isti delovi služe i izmeni. Kad se celom delu doda ${signed(c.delta)}, njegov najmanji i najveći se promene za toliko, a zbir za toliko puta broj elemenata. Dovoljno je zapisati jednu izmenu <b>po delu</b>, a ne po elementu.` });
      f.push({ kind: "bars", answer: answerOf(run(input)), top: "milion elemenata, opseg od drugog do pretposlednjeg", right: "", say: `Za milion elemenata običan niz dotakne skoro svaki od njih, a stablo delova poseti ${nodesOf(75)}. Teško pitanje je kako elementi ispod dela saznaju za izmenu. Za unos iznad ${answerOf(run(input)).replace("odgovori:", "odgovori su:")}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, out = top(f.top, f.right);
      if (f.kind === "items") return [...out, label("al", 8, 128, "slobodne sobe po danima"), ...drawItems(f.a, 142, f.look)];
      if (f.kind === "two") return [...out, ...[PA, PB].slice(0, f.n).flatMap((a, r) => [label("tl" + r, 8, 62 + r * 150, r ? "drugi niz" : "prvi niz"), ...a.map((v, i) => mark.cell(`t${r}_${i}`, 130 + i * 84, 44 + r * 150, 78, 34, String(v), { size: 16, state: f.n === 2 && i >= 4 ? (v === (r ? 2 : 5) ? "found" : "seen") : "idle" })), label("pl" + r, 8, 116 + r * 150, "prefiksi"), ...a.map((_, i) => mark.cell(`p${r}_${i}`, 130 + i * 84, 96 + r * 150, 78, 30, String(Math.min(...a.slice(0, i + 1))), { size: 14, state: "compare" }))])];
      if (f.kind === "parts") { const nodes = build(nums); return [...out, ...f.parts.map((at) => { const x = nodes[at]; return mark.cell("n" + at, x0(n) + x.lo * COL + 3, 120, (x.hi - x.lo) * COL - 6, 40, f.note == null ? inside(x) : signed(f.note), { size: 15, state: f.note == null ? "active" : "compare" }); }), ...drawItems(nums, 200, f.look), label("lg", 8, 290, LEGEND)]; }
      return [...out, ...[["običan niz: elemenata u jednoj operaciji", 540, "999.998", "compare"], ["stablo delova: posećenih čvorova", 6, "75", "found"]].flatMap(([name, w, text, state], i) => [label("bn" + i, 24, 96 + i * 96, name), mark.cell("b" + i, 24, 110 + i * 96, w, 36, "", { state }), strong("bv" + i, 40 + w, 134 + i * 96, text)])];
    },
  };

  // ---------- 1. običan niz ----------
  const plain = {
    id: "niz", tab: "1. Običan niz", name: "Običan niz", file: "plain", title: "Jedan prolaz za svaku operaciju", height: 240,
    time: "O(n)", space: "O(n)",
    lead: "Izmena prođe kroz opseg i menja, pitanje prođe kroz opseg i čita. Ništa se ne pamti, pa ništa ne može ni da zastari.",
    pro: "Nekoliko redova koda i osam bajtova po elementu; za kratke opsege brže od oba stabla, ma koliko niz bio dugačak", con: "Cena raste sa dužinom opsega, i kod izmene i kod pitanja",
    article: [
      ["Ideja", `
        <p>Sve što treba već postoji u jeziku: ${code("for item in &mut self.items[from..to]")} menja, a ${code("iter().sum()")}, ${code("min()")} i ${code("max()")} čitaju.</p>`],
      ["Od čega zavisi cena", `
        <p>Ne od dužine niza, nego od <b>dužine opsega</b>. Ko ima milion dana, a rezervacije od po nekoliko noći, dira samo nekoliko susednih brojeva. To je drugačije pitanje od „koliki je niz“, i vredi ga postaviti pre bilo kakve strukture. Merenje u poređenju zato ima poseban raspored sa kratkim opsezima.</p>`],
      ["Zašto je prolaz brz", `
        <p>Elementi su jedan do drugog, čitaju se redom, i prevodilac sme da obradi više njih jednom naredbom. Zbog toga prolaz pobeđuje stablo i na opsezima od nekoliko stotina elemenata, iako stablo poseti manje čvorova.</p>`],
      ["Prazan opseg", `
        <p>${code("min()")} vraća ${code("Option")}, jer u praznom opsegu najmanjeg nema. Zbir praznog je nula. Stablo u sledećim scenama prazan deo predstavlja vrednošću koja pri spajanju ne menja ništa.</p>`],
      ["Kad više nije dovoljno", `
        <p>Kad su i niz i opsezi dugački, a operacija mnogo: hiljadu izmena i hiljadu pitanja nad milion elemenata je u proseku više od pola milijarde dodira.</p>`],
    ],
    frames({ nums, ops }) {
      const a = [...nums], out = [], f = []; let touched = 0;
      const snap = (o) => f.push({ a: [...a], out: [...out], right: `dodira: ${touched}`, look: () => "idle", ...o });
      snap({ top: "na početku", hl: ["items: items.to_vec(),"], say: "Čuvaju se samo elementi, onakvi kakvi su stigli." });
      ops.forEach((op, k) => {
        const len = op.to - op.from, cap = `${k + 1}. ${opName(op)}`; touched += len;
        if (!op.ask) { for (let i = op.from; i < op.to; i++) a[i] += op.delta; return snap({ look: (i) => (i >= op.from && i < op.to ? "active" : "idle"), top: cap, hl: ["for item in &mut self.items[from..to] {", "*item += delta;"], say: `Svaki element od ${op.from} do ${op.to - 1} se menja za ${signed(op.delta)}. ${elems(len)}, toliko i upisa.` }); }
        const part = a.slice(op.from, op.to), v = partOf(part)[FIELD[op.ask]]; out.push(`${op.ask} ${v}`);
        snap({ look: (i) => (i >= op.from && i < op.to ? (op.ask !== "zbir" && a[i] === v ? "found" : "compare") : "dim"), top: cap, hl: [op.ask === "zbir" ? "self.items[from..to].iter().sum()" : `self.items[from..to].iter().copied().${op.ask}()`], say: `Čita se ceo opseg: ${part.join(", ")}. ${op.ask === "zbir" ? "Zbir" : op.ask === "min" ? "Najmanji" : "Najveći"} je <b>${v}</b>.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno dodira: ${touched}`, answer: answerOf(out), hl: ["pub struct Plain {"], say: `Ukupno dodira: ${touched}. Na ${elems(nums.length)} to nije ništa strašno, i ovako kratak niz ne treba ni da ima drugo rešenje.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawItems(f.a, 90, f.look), drawOut(f.out, 210)],
  };

  // ---------- 2. stablo bez odlaganja ----------
  const HEIGHT = 380, ROW = TOP + 4 * PITCH + 16;
  const pieces = (nodes, op, taken) => {
    const vals = taken.map((at) => nodes[at][FIELD[op.ask]]), v = taken.reduce((p, at) => join(p, nodes[at]), EMPTY)[FIELD[op.ask]];
    return { v, text: taken.length === 1 ? `Odgovor je odmah <b>${v}</b>` : op.ask === "zbir" ? `${vals.join(" + ")} = <b>${v}</b>` : `${op.ask === "min" ? "Najmanji" : "Najveći"} od ${vals.join(", ")} je <b>${v}</b>` };
  };
  const eager = {
    id: "stablo", tab: "2. Stablo bez odlaganja", name: "Stablo bez odlaganja", file: "eager", title: "Pitanje je brzo, a izmena siđe do svakog lista", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Iznad niza stoje čvorovi za polovine, četvrtine i tako redom, sa gotovim odgovorima. Pitanje uzme nekoliko njih. Izmena opsega, međutim, mora da ispravi sve ispod i sve iznad.",
    pro: "Pitanje je O(log n) i ne menja stablo, pa je dovoljna obična pozajmica; izmena jednog elementa je takođe O(log n)", con: "Izmena celog opsega je skuplja nego u običnom nizu: ispravlja listove i sve čvorove iznad njih",
    article: [
      ["Ideja", `
        <p>Čvor za deo ${code("lo..hi")} čuva zbir, najmanji i najveći tog dela. Deca su mu leva i desna polovina, a list je jedan element. Roditelj se dobija spajanjem dece: zbirovi se saberu, od dva najmanja se uzme manji. Kako se do ovoga dolazi prirodno, pokazuje i ${concept("podeli-pa-vladaj", "podeli pa vladaj")}; ovde se međurezultati samo ne bacaju.</p>`],
      ["Pitanje", `
        <p>Kreće se od korena. Tri su mogućnosti: deo je ceo u opsegu, pa se njegov odgovor uzme i ne silazi se dalje; deo se preklapa delimično, pa se pitaju deca; deo je van opsega, i do njega se i ne dolazi, jer ${code("if from < mid")} i ${code("if to > mid")} propuste samo decu koja imaju nešto zajedničko sa opsegom.</p>`],
      ["Zašto je tačno", `
        <p>Uzeti delovi se ne preklapaju, jer su deca istog čvora razdvojena na mestu ${code("mid")}. Zajedno pokrivaju ceo opseg, jer se deo napušta samo kad je uzet ceo. Spajaju se sleva nadesno, pa bi radilo i spajanje kome je redosled važan.</p>`],
      ["Gde puca", `
        <p>Izmena jednog elementa je jeftina: jedan list i njegovi preci. Ali izmena opsega siđe do <b>svakog</b> lista u njemu, a onda na povratku ispravi svaki čvor iznad. Za ceo niz to su svi čvorovi, 2n − 1. Pametnija struktura je tako za ovu operaciju sporija od običnog prolaza, i to se vidi u merenju.</p>`],
      ["Kako su čvorovi poređani", `
        <p>Stablo sa n listova ima tačno 2n − 1 čvorova. Svi su u jednom ${concept("vec", "Vec")}-u, bez ijednog pokazivača: levo dete je odmah iza roditelja, a desno iza celog levog podstabla. Levo podstablo od m elemenata zauzima 2m − 1 mesta, pa je desno na ${code("at + 2 * m")}.</p>
        <p>Češće se sreće numeracija iz gomile, deca na 2k i 2k + 1. I ona radi, ali kad n nije stepen dvojke traži prazna mesta u nizu, ponekad do 4n.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Part")} je ${code("Copy")}, pa ${code("join")} prima dve vrednosti i vraća treću, bez pozajmica unutar istog niza.</li>
        <li>${code("Part::EMPTY")} ima najmanji ${code("i64::MAX")}: poređenje sa njim uvek izgubi, pa spajanje ne menja ništa. Isto važi za nulu u zbiru.</li>
        <li>Rekurzija je duboka koliko i stablo, za milion elemenata 21 poziv, pa stack nije u opasnosti.</li></ul>`],
    ],
    frames({ nums, ops }) {
      const nodes = build(nums), a = [...nums], out = [], f = []; let count = 0, asked = 0, changed = 0;
      const snap = (o) => f.push({ nodes: copy(nodes), a: [...a], out: [...out], right: `posećeno čvorova: ${count}`, look: () => "idle", items: () => "idle", ...o });
      snap({ top: LEGEND, hl: ["first.join(self.build(right, (mid, hi), items))"], say: `Stablo je napravljeno jednom, odozdo naviše. Koren pokriva ceo niz, a svaki čvor ispod po polovinu roditelja. ${nodes.length === 1 ? "Ovde je to jedan čvor." : `Za ${elems(nums.length)} ima ih 2 · ${nums.length} − 1 = ${nodes.length}.`}` });
      ops.forEach((op, k) => {
        const cap = `${k + 1}. ${opName(op)}`, inOp = (i) => i >= op.from && i < op.to;
        if (op.ask) {
          const { taken, met } = walk(nodes, op.from, op.to); count += taken.length + met.length;
          const { v, text } = pieces(nodes, op, taken);
          if (met.length) snap({ look: (at) => (met.includes(at) ? "compare" : "idle"), items: (i) => (inOp(i) ? "seen" : "dim"), top: cap, hl: ["self.ask(left, (lo, mid), goal)", "self.ask(right, (mid, hi), goal)"], say: `${asked ? "Samo delimično u opsegu su" : "Kreće se od korena. Čvorovi koji su samo delimično u opsegu ne mogu da odgovore, nego pitaju decu. To su"} ${names(nodes, met)}.` });
          asked++; out.push(`${op.ask} ${v}`);
          return snap({ look: (at) => (taken.includes(at) ? "found" : "idle"), items: (i) => (inOp(i) ? "seen" : "dim"), top: cap, hl: ["return self.nodes[at];"], say: `${taken.length === 1 ? `Deo ${names(nodes, taken)} je ceo u opsegu. Njegov odgovor je gotov i ispod njega se ne silazi.` : `Celi u opsegu: ${names(nodes, taken)}. Njihovi odgovori su gotovi i ispod njih se ne silazi.`} ${text}.` });
        }
        const leaves = [], above = [];
        nodes.forEach((x, at) => { if (x.hi - x.lo === 1) { if (inOp(x.lo)) leaves.push(at); } else if (x.lo < op.to && x.hi > op.from) above.push(at); });
        for (const at of leaves) { const x = nodes[at]; a[x.lo] += op.delta; Object.assign(x, partOf([a[x.lo]])); }
        count += leaves.length;
        snap({ look: (at) => (leaves.includes(at) ? "active" : above.includes(at) ? "compare" : "idle"), items: (i) => (inOp(i) ? "active" : "idle"), top: cap, hl: ["self.nodes[at] = Part::one(self.nodes[at].sum + delta);"], say: `${changed ? "Opet do svakog lista" : "Izmena silazi do <b>svakog</b> lista u opsegu"}: ${leaves.length}. Označeni čvorovi iznad njih još drže stare odgovore.` });
        if (above.length) {
          for (const at of [...above].reverse()) Object.assign(nodes[at], join(nodes[nodes[at].left], nodes[nodes[at].right]));
          count += above.length;
          snap({ look: (at) => (above.includes(at) ? "active" : "idle"), items: (i) => (inOp(i) ? "seen" : "idle"), top: cap, hl: ["self.nodes[at] = self.nodes[left].join(self.nodes[right]);"], say: `Na povratku se svaki roditelj ponovo spoji od dece: ${above.length}. Izmena je posetila ${nodesOf(leaves.length + above.length)}, a običan niz bi za isto imao ${leaves.length} ${plural(leaves.length, "upis", "upisa", "upisa")}.` });
        }
        changed++;
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno čvorova: ${count}`, answer: answerOf(out), hl: ["pub fn query(&self, from: usize, to: usize) -> Part {"], say: `Ukupno posećeno čvorova: ${count}. Pitanja su stala visoko u stablu, a izmene nisu. Da bi stale i one, čvor mora nekako da zapamti da njegova deca kasne.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawTree(f.nodes, f.a.length, f.look), ...drawItems(f.a, ROW, f.items), drawOut(f.out, 368)],
  };

  // ---------- 3. odloženo ----------
  const lazy = {
    id: "odlozeno", tab: "3. Segment tree", name: "Segment tree", file: "lazy", title: "Izmena stane visoko i ostavi dug", height: HEIGHT, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Kad je ceo deo u opsegu, ispravi se samo njegov čvor, a uz njega se zapiše koliko duguje deci. Dug se preda tek kad neko mora da siđe ispod (engleski: lazy propagation).",
    pro: "I izmena opsega i pitanje su O(log n), za zbir, najmanji i najveći odjednom", con: "Osam puta više memorije od niza; i pitanje menja stablo; na kratkim nizovima i kratkim opsezima sporije od običnog prolaza",
    article: [
      ["Ideja", `
        <p>Izmena radi isto što i pitanje: stane na čvoru čiji je ceo deo u opsegu. Odgovor tog čvora može da se ispravi bez dece, jer se zna šta dodavanje broja d radi celom delu od m elemenata: najmanji i najveći se promene za d, a zbir za d · m.</p>
        <p>Deca tada kasne. To nije greška dok niko ne gleda ispod, a da se ne bi zaboravilo, čvor zapiše <b>dug</b>, ${code("owed")}: koliko treba dodati svemu ispod njega.</p>`],
      ["Pravilo koje stalno važi", `
        <p>Čvor je tačan <b>čim nijedan njegov predak nema dug</b>. Zato se pri svakom silasku dug prvo preda deci, funkcijom ${code("settle")}: isprave se njihovi odgovori, dug se doda njihovom, a kod roditelja postane nula. Ko god stigne do nekog čvora, na putu je već raščistio sve iznad njega.</p>`],
      ["Zašto predaja ne pokvari složenost", `
        <p>Dug se predaje samo jedan nivo naniže, dakle dva čvora po posećenom čvoru. Posećenih je najviše četiri po nivou, pa je i sa predajom sve O(log n). Dug koji nikome ne treba može da ostane gore zauvek, i to je baš ušteda.</p>`],
      ["Zašto se dugovi samo sabiraju", `
        <p>Dodaj 3, pa oduzmi 1, isto je što i dodaj 2, bez obzira na redosled. Zato je dovoljan jedan broj po čvoru, ma koliko izmena prošlo. Kad izmena nije dodavanje nego „postavi na v“, dugovi se ne sabiraju: noviji briše stariji. To je jedino mesto koje se tada menja.</p>`],
      ["Zamke", `
        <ul><li><b>Silazak bez predaje.</b> Ako ${code("add")} siđe a dug ostane gore, roditelj se na povratku sastavi od dece koja kasne, i stara izmena <b>nestane</b> iz odgovora. Greška se ne vidi dok se dva opsega ne preklope.</li>
        <li><b>Zbir i dužina.</b> Najmanji se menja za d, a zbir za d · m. Ko zaboravi množenje, dobije tačan zbir samo za listove.</li>
        <li><b>List nema kome da duguje.</b> I njemu se dug upisuje, ali ga niko ne čita: list je uvek ili ceo u opsegu ili van njega.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Za milion elemenata stablo ima 21 nivo. Opseg od drugog do pretposlednjeg elementa sastavi se od 37 delova, uz 75 posećenih čvorova; test uz kod to broji. Memorija je 2n − 1 čvorova po 32 bajta, dakle oko 64 bajta po elementu, prema 8 u običnom nizu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>${code("query")} traži ${code("&mut self")}</b>, iako samo pita, jer usput predaje dugove. Preko obične pozajmice se ne prevodi (${code("E0596")}), i dva čitaoca ne mogu da pitaju istovremeno. Ako to smeta, pitanje može i da ne predaje dug, nego da ga usput sabira i dodaje na rezultat; tada je dovoljno ${code("&self")}.</li>
        <li>${concept("take", "std::mem::take")} pročita dug i ostavi nulu u jednom potezu, pa ne može da se desi da se dug preda dvaput.</li>
        <li>${code("cover")} se zove i iz izmene i iz predaje. Pravilo „šta dodavanje radi celom delu“ zato piše na samo jednom mestu.</li></ul>`],
    ],
    frames({ nums, ops }) {
      const nodes = build(nums), a = [...nums], out = [], f = [], told = {}; let count = 0;
      const snap = (o) => f.push({ nodes: copy(nodes), a: [...a], out: [...out], right: `posećeno čvorova: ${count}`, look: () => "idle", items: () => "idle", ...o });
      const cover = (at, d) => { const x = nodes[at]; x.sum += d * (x.hi - x.lo); x.min += d; x.max += d; x.owed += d; };
      snap({ top: LEGEND, hl: ["owed: i64,"], say: "Isto stablo kao u prethodnoj sceni. Svaki čvor ima još jedan broj, dug prema deci, i za sada je svuda nula, pa se ne ispisuje. Donji red je niz kakav stvarno jeste; on se ne čuva, tu je samo da se vidi ko u stablu kasni." });
      ops.forEach((op, k) => {
        const cap = `${k + 1}. ${opName(op)}`, inOp = (i) => i >= op.from && i < op.to, row = (i) => (inOp(i) ? "seen" : op.ask ? "dim" : "idle"), taken = [], met = [];
        if (!op.ask) for (let i = op.from; i < op.to; i++) a[i] += op.delta;
        const go = (at) => {
          const x = nodes[at]; count++;
          if (op.from <= x.lo && x.hi <= op.to) {
            taken.push(at);
            if (op.ask) return;
            const m = x.hi - x.lo;
            cover(at, op.delta);
            const first = !told[m === 1 ? "leaf" : "cover"];
            told[m === 1 ? "leaf" : "cover"] = true;
            return snap({ look: (j) => (j === at ? "active" : taken.includes(j) ? "seen" : "idle"), items: row, top: cap, hl: ["self.cover(at, hi - lo, delta);", ...(m > 1 ? ["node.owed += delta;"] : [])], say: m === 1 ? `${first ? "Ovo je list, pa se samo ispravi. Element" : "Element"} ${x.lo} je sada ${x.sum}.` : !first ? `Deo ${span(x)} je ceo u opsegu. Zbir se menja za ${signed(op.delta)} · ${m}, a dug je sada ${signed(x.owed)}.`.replace("sada +0", "sada nula") : `Deo ${span(x)} je <b>ceo u opsegu</b>, pa se dalje ne silazi. Najmanji i najveći se menjaju za ${signed(op.delta)}, a zbir za ${signed(op.delta)} · ${m}. Za ${elems(m)} ispod zapisuje se dug: deca sada kasne za donjim redom, i to je u redu dok ih niko ne pita.` });
          }
          met.push(at);
          if (x.owed) {
            const d = x.owed; x.owed = 0; cover(x.left, d); cover(x.right, d);
            snap({ look: (j) => (j === at ? "compare" : j === x.left || j === x.right ? "active" : "idle"), items: row, top: cap, hl: ["let owed = std::mem::take(&mut self.nodes[at].owed);", "self.cover(left, mid - lo, owed);", "self.cover(right, hi - mid, owed);"], say: `${told.settle ? `I ${span(x)} ima dug, ${signed(d)}, a mora ispod njega.` : `Mora ispod čvora ${span(x)}, a on ima dug od ${signed(d)}. Pre silaska se dug <b>preda deci</b>, i to samo njima, ne celom podstablu.`} Delovi ${span(nodes[x.left])} i ${span(nodes[x.right])} su sada tačni${nodes[x.left].hi - nodes[x.left].lo > 1 || nodes[x.right].hi - nodes[x.right].lo > 1 ? ", a dug je prešao na njih" : ""}.` });
            told.settle = true;
          }
          if (op.from < nodes[x.left].hi) go(x.left);
          if (op.to > nodes[x.right].lo) go(x.right);
          if (!op.ask) Object.assign(x, join(nodes[x.left], nodes[x.right]));
        };
        go(0);
        if (op.ask) {
          const { v, text } = pieces(nodes, op, taken), first = !told.ask;
          out.push(`${op.ask} ${v}`); told.ask = true;
          return snap({ look: (at) => (taken.includes(at) ? "found" : met.includes(at) ? "compare" : "idle"), items: row, top: cap, hl: ["return self.nodes[at].part;"], say: `${taken.length === 1 ? `Deo ${names(nodes, taken)} je ceo u opsegu i uzima se.` : `${first ? "Uzimaju se delovi koji su celi u opsegu" : "Uzeti delovi"}: ${names(nodes, taken)}.`} ${text}.${!first ? "" : ` Posećeno je čvorova: ${taken.length + met.length}.`}` });
        }
        if (met.length) snap({ look: (at) => (met.includes(at) ? "active" : taken.includes(at) ? "seen" : "idle"), items: row, top: cap, hl: ["self.nodes[at].part = first.join(self.nodes[right].part);"], say: `Na povratku se preci spoje iznova: ${names(nodes, met)}. Izmena je posetila ${nodesOf(taken.length + met.length)}, a promenila ${elems(op.to - op.from)}.` });
      });
      const late = nodes.filter((x) => x.owed && x.hi - x.lo > 1).length;
      snap({ look: (at) => (nodes[at].owed && nodes[at].hi - nodes[at].lo > 1 ? "compare" : "seen"), top: "kraj", right: `ukupno čvorova: ${count}`, answer: answerOf(out), hl: ["pub struct SegmentTree {"], say: `Ukupno posećeno čvorova: ${count}. ${late ? `Čvorova koji još duguju deci: ${late}. Ako ispod njih niko više ne siđe, taj posao se nikad i ne uradi.` : told.cover ? "Svi dugovi su usput predati, jer se kasnije silazilo ispod svakog od njih." : "Nijedna izmena nije pokrila deo od više elemenata, pa dugova nije ni bilo."}` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawTree(f.nodes, f.a.length, f.look), ...drawItems(f.a, ROW, f.items), drawOut(f.out, 368)],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata u nizu",
    layouts: [["opseg", "izmena opsega, pa najmanji"], ["kratko", "isto, opsezi do 16"], ["zbir", "izmena opsega, pa zbir"], ["tacka", "izmena jednog, pa zbir"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>; izmena i pitanje se smenjuju, a opsezi su nasumični, u proseku trećina niza (osim u rasporedu sa kratkim). Elementi su <code>i64</code>. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: segment tree sa odlaganjem",
    verdict(bench, num) {
      const M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brže` : mine / other >= 1.15 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const big = at(bench.opseg, M), lost = bench.opseg.filter((x) => x.plain < x.lazy).map((x) => x.n), short = at(bench.kratko, M), sums = bench.zbir.filter((x) => x.n >= 100), one = at(bench.tacka, M);
      return `<p>Jedino od tri rešenja kod kog ni izmena opsega ni pitanje ne zavise srazmerno od dužine opsega. Na ${num(M)} elemenata, kad se smenjuju izmena opsega i pitanje za najmanji, troši ${t(big.lazy)} po operaciji: ${versus(big.lazy, big.plain)} od običnog niza (${t(big.plain)}). Stablo bez odlaganja je na tom poslu ${versus(big.eager, big.plain)} od običnog niza.</p>
        <ul><li><b>Gde gubi, kraći niz:</b> ${lost.length ? `na merenim veličinama do ${num(lost.at(-1))} elemenata običan prolaz je brži, na ${num(100)} elemenata ${t(at(bench.opseg, 100).plain)} prema ${t(at(bench.opseg, 100).lazy)}` : "u ovom merenju ni na jednoj veličini"}.</li>
        <li><b>Gde gubi, kratki opsezi:</b> kad je opseg najviše 16 elemenata, ni niz od ${num(M)} ne pomaže stablu: običan niz troši ${t(short.plain)}, a stablo ${t(short.lazy)}.</li>
        <li><b>Gde gubi, samo zbirovi:</b> dva Fenwick tree-a na ${num(M)} elemenata rade isti posao, izmenu opsega i zbir opsega, ${versus(at(bench.zbir, M).fenwick, at(bench.zbir, M).lazy)}. Kad se menja po jedan element dovoljan je jedan, i on je ${versus(one.fenwick, one.lazy)} (${t(one.fenwick)} prema ${t(one.lazy)}).</li></ul>
        <p>Izmena opsega, pa zbir opsega, sa Fenwick tree-om koji ume samo to:</p>
        <table><thead><tr><th>n</th><th>običan niz</th><th>segment tree</th><th>dva Fenwick tree-a</th></tr></thead><tbody>
        ${sums.map((x) => `<tr><td>${num(x.n)}</td><td>${t(x.plain)}</td><td>${t(x.lazy)}</td><td>${t(x.fenwick)}</td></tr>`).join("")}</tbody></table>`;
    },
    article: [
      ["Kako da izabereš", `
        <table><thead><tr><th>podaci i pitanja</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>opsezi su kratki, ili je niz kratak</td><td>običan niz i prolaz</td></tr>
        <tr><td>niz se ne menja, traže se zbirovi</td><td>${page("algorithms/prefix_sums", "prefiksne zbirove")}</td></tr>
        <tr><td>menja se, traže se <b>samo zbirovi</b></td><td>${page("data_structures/fenwick_tree", "Fenwick tree")}: manje koda, manje memorije i brže; za izmenu opsega dva takva</td></tr>
        <tr><td>menjaju se opsezi, traži se najmanji ili najveći</td><td>segment tree sa odlaganjem</td></tr>
        <tr><td>menja se po jedan element, traži se najmanji ili najveći</td><td>stablo bez odlaganja; dug tada nema čemu da služi</td></tr>
        <tr><td>opseg uvek klizi udesno</td><td>${concept("monotoni-red", "monotoni red")}, bez ikakvog stabla</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>U rasporedu „izmena opsega, pa najmanji“ linija običnog niza raste srazmerno sa n, a linija segment tree-a jedva. Stablo bez odlaganja ima isti nagib kao niz, samo više: dobilo je brza pitanja, a svaka izmena ih je preplatila.</p>
        <p>U rasporedu sa kratkim opsezima niz skoro da ne raste, jer cena zavisi od opsega. Stablo i dalje mora od korena do dna, pa mu na velikom nizu smeta i to što čvorovi ne staju u brzu memoriju.</p>`],
      ["Zašto je Fenwick brži kad ume isto", `
        <p>Čuva osam bajtova po elementu (dva stabla šesnaest), a radi u kratkoj petlji, bez rekurzije. Segment tree za svaki čvor računa i zbir i najmanji i najveći, i kad je traženo samo jedno. Ta širina je razlog da se uzme, a ne besplatan dodatak.</p>
        <p>Dva Fenwick tree-a za izmenu opsega: izmena d od mesta l nadalje menja zbir prvih k elemenata za d · k − d · l. Jedno stablo čuva d, drugo d · l, pa se zbir prvih k sastavi od oba. Kod je u ${code("lib.rs")}, a test ga poredi sa običnim nizom.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>običan niz</th><th>stablo bez odlaganja</th><th>segment tree</th></tr></thead><tbody>
        <tr><td>i mesto najmanjeg, ne samo vrednost</td><td>${code("enumerate().min_by_key(...)")}</td><td>još jedno polje u ${code("Part")}</td><td>još jedno polje u ${code("Part")}, a dug ga ne dira</td></tr>
        <tr><td>„postavi ceo opseg na v“</td><td>${code("fill")}</td><td>samo list se menja drugačije</td><td>dug postaje ${code("Option")}, i noviji briše stariji</td></tr>
        <tr><td>najveći zajednički delilac opsega</td><td>petlja</td><td>drugo spajanje</td><td>drugo spajanje, ali dodavanje celom delu ne može da se izračuna iz delioca</td></tr>
        <tr><td>prvi dan sa najviše k slobodnih</td><td>petlja</td><td>silazak kroz najmanje, O(log n)</td><td>isto, uz predaju dugova; slika u tabu „Dublje“</td></tr>
        <tr><td>više niti samo čita</td><td>${code("&self")}</td><td>${code("&self")}</td><td>pitanje koje dug sabira usput, umesto da ga predaje</td></tr>
        <tr><td>ubaci element u sredinu</td><td>pomeranje</td><td>pravljenje iznova</td><td>pravljenje iznova</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema segment tree. Kad podaci već stoje u bazi, ${code("MIN")} uz indeks po danu je prvi izbor, a ovakva struktura tek kad upiti stižu brže nego što baza odgovara.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Podela na blokove od √n.</b> Uz svaki blok se čuva najmanji i dug, dakle isto odlaganje u samo dva nivoa. Kraći kod, ali O(√n). Blokovi su izmereni na drugom poslu, na stranici <a href="../sqrt_decomposition/index.html"><b>Sqrt decomposition</b></a>.</li>
        <li><b>Stablo odozdo, bez rekurzije.</b> Za izmenu jednog elementa je kraće: list i je na mestu n + i, a roditelj na polovini. Izmereno je na stranici ${page("data_structures/fenwick_tree", "Fenwick tree")}. Sa odlaganjem gubi jednostavnost, jer dug mora da se predaje odozgo.</li>
        <li><b>Tabela delova dužine stepena dvojke.</b> Za niz koji se ne menja najmanji u opsegu je jedno poređenje, uz O(n log n) memorije.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const N16 = build(Array(16).fill(0)), C16 = 44;
  const ladder = (look) => N16.map((x, i) => mark.cell("l" + i, 28 + x.lo * C16 + 2, 40 + x.depth * 42, (x.hi - x.lo) * C16 - 4, 30, span(x).length * 7.8 > (x.hi - x.lo) * C16 - 6 ? String(x.lo) : span(x), { size: 13, state: look(i, x) }));
  const DAYS = [5, 3, 6, 4, 7, 2, 8, 1], DT = build(DAYS), LIMIT = 2;
  const figures = {
    "Najviše dva dela po nivou": {
      label: "Opseg 1..15 u nizu od 16 elemenata", height: 262,
      frames: () => {
        const { taken, met } = walk(N16, 1, 15), say = [
          "Traži se opseg od 1 do 15, bez prvog i poslednjeg elementa. Koren nije ceo u njemu, pa pita oba deteta. To je <b>jedino</b> račvanje u dve nepotpune strane.",
          "Leva polovina, 0..8, prelazi levu ivicu opsega. Desna, 8..16, prelazi desnu. Obe moraju dalje.",
          "U levoj polovini desno dete, 4..8, je celo u opsegu i uzima se. Dalje ide samo dete na ivici. U desnoj polovini je isto, u ogledalu.",
          "Opet: jedno dete uz svaku ivicu ide dalje, a ono sa unutrašnje strane se uzme celo. Nepotpuna su najviše dva čvora po nivou, jer opseg ima samo <b>dve ivice</b>.",
          "Na dnu se uzmu elementi 1 i 14. Svega je uzeto delova: " + taken.length + ", po najviše dva u svakom redu. Nivo više ili manje znači dvostruko duži ili kraći niz, i zato je sve O(log n).",
        ];
        return say.map((s, d) => ({ d, taken, met, say: s }));
      },
      draw: (f) => [strong("t", 28, 24, `uzeto delova: ${f.taken.filter((i) => N16[i].depth <= f.d).length}`), ...ladder((i, x) => (x.depth > f.d ? "idle" : f.taken.includes(i) ? "found" : f.met.includes(i) ? "compare" : "dim"))],
    },
    "Dugovi se sabiraju": {
      label: "Četiri izmene celog dela, pa jedno pitanje ispod njega", height: 236,
      frames: () => {
        const nodes = build([4, 7, 2, 5]), f = [];
        const cover = (at, d) => { const x = nodes[at]; x.sum += d * (x.hi - x.lo); x.min += d; x.max += d; x.owed += d; };
        const snap = (t, say, hot = []) => f.push({ nodes: copy(nodes), t, hot, say });
        snap("na početku", "Četiri elementa i nijedan dug.");
        [3, -1, 2, 4].forEach((d, i) => { cover(0, d); snap(`izmena 0..4: ${signed(d)}`, i ? `Još jedna izmena celog niza. Dug je sada ${signed(nodes[0].owed)}, i dalje jedan broj. Ispod korena se ništa nije pomerilo.` : "Ceo niz dobija +3. Menja se samo koren, a dug je +3.", [0]); });
        const d = nodes[0].owed; nodes[0].owed = 0; cover(nodes[0].left, d); cover(nodes[0].right, d);
        snap("pitanje za 0..2", `Tek sada neko silazi. Četiri izmene stižu do dece kao <b>jedna</b>, ${signed(d)}. Leva polovina je ceo odgovor, a listovi i dalje ne znaju ništa.`, [nodes[0].left, nodes[0].right]);
        return f;
      },
      draw: (f) => [strong("t", 8, 22, f.t), ...drawTree(f.nodes, 4, (at) => (f.hot.includes(at) ? "active" : "idle"))],
    },
    "Prvi dan sa najviše dve sobe": {
      label: "Silazak kroz najmanje, bez zadatog opsega", height: 276,
      frames: () => {
        const f = [{ at: 0, gone: [], say: `U svakom čvoru piše najmanji u njegovom delu. Traži se <b>prvi</b> dan sa najviše ${LIMIT} slobodne sobe. U korenu je ${DT[0].min}, dakle takav dan postoji.` }]; let at = 0; const gone = [];
        while (DT[at].left != null) {
          const x = DT[at], l = DT[x.left], ok = l.min <= LIMIT;
          if (!ok) gone.push(x.left);
          at = ok ? x.left : x.right;
          f.push({ at, gone: [...gone], say: ok ? `Najmanji u levoj polovini, ${span(l)}, je ${l.min}. Traženi je dakle tu, i desna strana se ne gleda, čak ni ako i ona ima takav dan.` : `Najmanji u levoj polovini, ${span(l)}, je ${l.min}, više od ${LIMIT}. Cela leva polovina otpada u jednom poređenju, pa se ide desno.` });
        }
        f.push({ at, gone: [...gone], done: true, say: `Dan <b>${DT[at].lo}</b>. Dan 7 ima još manje soba, ali nije prvi. Koraka ima koliko i nivoa. Ovo nije u kodu na stranici: to je ista struktura sa još jednom kratkom funkcijom.` });
        return f;
      },
      draw: (f) => [label("t", 8, 22, `najmanji u svakom delu, granica ${LIMIT}`), ...drawTree(DT, 8, (at) => (at === f.at ? (f.done ? "found" : "active") : f.gone.includes(at) ? "dim" : "idle"), (x) => `↓${x.min}`)],
    },
  };
  const deep = {
    title: "Segment tree: delovi, dugovi i silazak",
    article: [
      ["Čemu služi", `
        <p>Za niz kome se menjaju celi opsezi, a pita se za najmanji, najveći ili zbir opsega. Osim rezervacija, tako se računa i površina koju pokrije mnogo pravougaonika, i obris zgrada kad se zgrade dodaju jedna po jedna; jednokratna verzija tog posla je zadatak <a href="../../problems/leetcode_0218_the_skyline_problem/index.html">The Skyline Problem</a>.</p>`],
      ["Najviše dva dela po nivou", `
        <p>Nepotpun može da bude samo čvor kroz koji prolazi ivica opsega, a ivice su dve. Svaki nepotpun čvor na sledećem nivou ima dva deteta, pa se poseti najviše četiri, a uzmu najviše dva. Test uz kod to proverava za sve opsege svih nizova do 70 elemenata.</p>`],
      ["Dugovi se sabiraju", `
        <p>Ušteda od odlaganja nije samo u tome što se posao pomeri za kasnije, nego što se <b>više poslova spoji u jedan</b>. Da bi to radilo, dva duga moraju da mogu da se zamene jednim. Dodavanje to može, „postavi na v“ takođe, a mešavina ta dva traži par brojeva i pravilo kojim se slažu.</p>`],
      ["Prvi dan sa najviše dve sobe", `
        <p>Polovljenje po opsezima bi za svaki korak pitalo stablo iz početka, O(log² n). Jedan silazak je dovoljan, jer čvor već sadrži odgovor na pitanje „ima li ga u ovoj polovini“. Isto radi i ${page("data_structures/fenwick_tree", "Fenwick tree")} za zbirove.</p>`],
      ["Šta sme da stoji u čvoru", `
        <p>Dva uslova, i oba su o računu, a ne o stablu:</p>
        <ul><li><b>Dva susedna dela se spoje u jedan, bez gledanja elemenata.</b> Zbir, najmanji, najveći, najveći zajednički delilac, najveći zbir uzastopnih (sa četiri broja po delu, kao u zadatku <a href="../../problems/leetcode_0053_maximum_subarray/index.html">Maximum Subarray</a>). Medijana ne može: iz medijana dve polovine se ne zna medijana celine.</li>
        <li><b>Izmena celog dela se vidi iz onoga što u čvoru već piše</b>, i njegove dužine. Dodavanje na zbir i najmanji može. Broj parnih elemenata posle dodavanja jedinice takođe može, ako se zna i dužina: parni i neparni zamene mesta.</li></ul>
        <p>Drugi uslov treba samo za odlaganje. Bez njega ostaje stablo sa izmenom po jednog elementa.</p>`],
      ["Analogija", `
        <p>Direktor kaže načelniku: „svi u tvom sektoru dobijaju tri hiljade više“. Načelnik odmah ispravi ukupan iznos za sektor i zapiše poruku, ali ne obilazi kancelarije. Kad neko dođe da pita za jedno odeljenje, poruka se prenese samo šefovima odeljenja. Ako u međuvremenu stigne još jedna povišica, dve poruke postanu jedna.</p>`],
      ["Veze sa drugim strukturama", `
        <ul><li>Šta sve može da se spaja, sa opštim oblikom u Rustu, piše u pojmu ${concept("segmentno-stablo", "Segment tree")}. Kraći oblik, odozdo naviše, korak po korak je u zadatku ${page("problems/leetcode_0307_range_sum_query_mutable", "Range Sum Query - Mutable")}.</li>
        <li><a href="../interval_tree/index.html"><b>Interval tree</b></a>: pita koji se termini preklapaju, a ne koliki je zbir opsega.</li><li><b>${page("data_structures/fenwick_tree", "Fenwick tree")}</b>: ista podela na delove po stepenima dvojke, ali bez polovine čvorova. Izbačeni su baš oni koji se dobijaju oduzimanjem, i zato ume samo ono što može da se oduzme.</li>
        <li><b>${page("data_structures/binary_heap", "Binary heap")}</b>: i tamo je najmanji na vrhu, ali samo za ceo skup, ne za opseg.</li>
        <li><b>${page("data_structures/red_black_tree", "Red-black tree")}</b> i ${page("data_structures/b_tree", "B-tree")} mogu uz svako podstablo da nose isti takav zbirni podatak. Tada rade i dodavanje u sredinu i pitanje za opseg.</li>
        <li><b>${page("algorithms/merge_sort", "Merge sort")}</b> ima isto stablo polovina, samo ga prođe jednom i ne čuva.</li>
        <li><a href="../merkle_tree/index.html"><b>Merkle tree</b></a>: isto stablo, sa hešom umesto zbira, da se nađe gde se dva skupa podataka razlikuju.</li>
        <li><a href="../sparse_table/index.html"><b>Sparse table</b></a>: najmanji u opsegu kad se niz ne menja.</li></ul>`],
    ],
    figures,
  };

  LC.start({
    title: "Segment tree", group: "Range queries", home: "data_structures/index.html", strict: true,
    summary: "Izmena celog opsega i zbir, najmanji ili najveći u opsegu, sve O(log n): čvorovi drže gotove odgovore za polovine niza, a izmena se deci predaje tek kad zatreba.",
    input: {
      fields: [{ id: "nums", label: "niz", size: 20 }, { id: "ops", label: "redom", size: 40 }],
      presets: [
        { label: "Rezervacije: dva opsega se preklapaju", values: { nums: "5 3 8 2 6 4 7 9", ops: "min4..7 1..8-1 min4..7 2..6+3 zbir3..7 max0..8" } },
        { label: "Izmena celog niza: jedan čvor", values: { nums: "5 3 8 2 6 4 7 9", ops: "0..8+2 min0..8 0..8+1 max2..4" } },
        { label: "Dug koji niko ne naplati", values: { nums: "4 7 1 6 3 8 2 5", ops: "0..4+5 zbir4..8 0..4-2 zbir0..8" } },
        { label: "Opsezi od jednog elementa", values: { nums: "4 7 1 6 3 8", ops: "2..3+4 min0..3 5..6-6 min3..6" } },
        { label: "Neparna dužina", values: { nums: "9 4 6 2 7", ops: "1..5-1 min1..4 0..3+2 max0..5" } },
      ],
      parse(v) {
        const nums = v.nums.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s)) throw new Error("Elementi niza su celi brojevi od 0 do 99."); return Number(s); });
        if (nums.length < 2 || nums.length > CAP) throw new Error(`Za prikaz treba od 2 do ${CAP} elemenata.`);
        const now = [...nums];
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          const m = /^(min|max|zbir)?(\d+)\.\.(\d+)(?:([+−-])(\d{1,2}))?$/.exec(s);
          if (!m || !!m[1] === !!m[4]) throw new Error(`„${s}“ nije ni pitanje (min2..6, max2..6, zbir2..6) ni izmena (2..6+3 ili 2..6-3).`);
          const [from, to] = [Number(m[2]), Number(m[3])];
          if (from >= to || to > nums.length) throw new Error(`Opseg „${s}“ mora da bude rastući i unutar niza; najveći je 0..${nums.length}.`);
          if (m[1]) return { ask: m[1], from, to };
          const delta = m[4] === "+" ? Number(m[5]) : -Number(m[5]);
          if (!delta) throw new Error("Izmena za nulu ništa ne menja.");
          for (let i = from; i < to; i++) { now[i] += delta; if (now[i] < 0 || now[i] > 99) throw new Error(`Element ${i} bi postao ${now[i]}; zbog prikaza treba da ostane od 0 do 99.`); }
          return { from, to, delta };
        });
        if (ops.length < 1 || ops.length > 6) throw new Error("Za prikaz treba od 1 do 6 operacija.");
        if (!ops.some((op) => op.ask)) throw new Error("Bar jedna operacija treba da bude pitanje, na primer min0..2.");
        return { nums, ops };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * (CAP - 1)), nums = Array.from({ length: n }, () => Math.floor(rnd() * 100)), now = [...nums], ops = [];
        const range = () => { const from = Math.floor(rnd() * n); return { from, to: from + 1 + Math.floor(rnd() * (n - from)) }; };
        const ask = () => ({ ask: ["min", "max", "zbir"][Math.floor(rnd() * 3)], ...range() });
        for (let k = Math.floor(rnd() * 6); k > 0; k--) {
          if (rnd() < 0.4) { ops.push(ask()); continue; }
          const { from, to } = range(), part = now.slice(from, to), low = -Math.min(...part), high = 99 - Math.max(...part), delta = low + Math.floor(rnd() * (high - low + 1));
          if (!delta) continue;
          for (let i = from; i < to; i++) now[i] += delta;
          ops.push({ from, to, delta });
        }
        ops.push(ask());
        return { nums, ops };
      },
      /** Nezavisno od scena: svaki element iz početka, sa svim izmenama koje su prethodile pitanju. */
      valid({ nums, ops }, ans) {
        const out = [];
        ops.forEach((op, k) => {
          if (!op.ask) return;
          const seen = nums.map((v, i) => ops.slice(0, k).reduce((s, o) => (!o.ask && o.from <= i && i < o.to ? s + o.delta : s), v)).slice(op.from, op.to).sort((a, b) => a - b);
          out.push(`${op.ask} ${op.ask === "min" ? seen[0] : op.ask === "max" ? seen.at(-1) : seen.reduce((a, b) => a + b, 0)}`);
        });
        return ans === `odgovori: ${out.join(", ")}`;
      },
    },
    scenes: [task, plain, eager, lazy],
    compare,
    deep,
  });
})();
