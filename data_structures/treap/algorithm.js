// Treap: po ključu stablo pretrage, po slučajnoj važnosti gomila; k-ti po redu iz veličina podstabala. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (left, right) => [label("top", 8, 22, left), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];
  const sorted = (keys) => [...keys].sort((a, b) => a - b);
  const every = ({ ops }) => sorted(new Set(ops.filter((o) => o > 0)));
  const remaining = ({ ops }) => { const s = new Set(); for (const o of ops) if (o > 0) s.add(o); else s.delete(-o); return sorted(s); };
  const answerOf = (input) => { const now = remaining(input); return `${now.join(" ")}; ${input.k}. po redu: ${now[input.k - 1]}`; };

  // ---------- isti postupci kao u Rustu, nad čvorovima { key, pr, kids } ----------
  /** Isti xorshift kao `roll`; na slici je važnost svedena na 0–999. */
  const dice = () => { let x = 0x92d68ca2 | 0; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return Math.floor(((x >>> 0) * 1000) / 2 ** 32); }; };
  const node = (key, pr = 0, kids = [null, null]) => ({ key, pr, kids });
  const size = (n) => (n ? 1 + size(n.kids[0]) + size(n.kids[1]) : 0);
  const height = (n) => (n ? 1 + Math.max(height(n.kids[0]), height(n.kids[1])) : 0);
  const keysIn = (n) => (n ? [...keysIn(n.kids[0]), n.key, ...keysIn(n.kids[1])] : []);
  const list = (n, depth = 0, up = null) => (n ? [...list(n.kids[0], depth + 1, n.key), { key: n.key, pr: n.pr, size: size(n), depth, up }, ...list(n.kids[1], depth + 1, n.key)] : []);
  function split(n, less) {
    if (!n) return [null, null];
    const side = less(n) ? 1 : 0, parts = split(n.kids[side], less);
    n.kids[side] = parts[1 - side]; parts[1 - side] = n;
    return parts;
  }
  function merge(a, b) {
    if (!a || !b) return a ?? b;
    if (a.pr >= b.pr) { a.kids[1] = merge(a.kids[1], b); return a; }
    b.kids[0] = merge(a, b.kids[0]); return b;
  }
  /** Put od korena do ključa, ili do mesta gde bi stajao; `stop` ga skraćuje. */
  const walk = (root, key, stop = () => false) => { const p = []; let n = root; while (n && !stop(n)) { p.push(n); if (n.key === key) break; n = n.kids[key > n.key ? 1 : 0]; } return { path: p, next: n }; };
  const hang = (t, path, key, n) => { const up = path.at(-1); if (up) up.kids[key > up.key ? 1 : 0] = n; else t.root = n; };
  /** Koraci do k-tog (k od nule): čvor, koliko ih je ispred njega, i šta se dalje traži. */
  const kthSteps = (root, k) => { const out = []; let n = root; for (;;) { const before = size(n.kids[0]); out.push({ n, before, k }); if (k === before) return out; if (k > before) { k -= before + 1; n = n.kids[1]; } else n = n.kids[0]; } };

  // ---------- crtanje ----------
  const CW = 40, H = 23, STEP = 72;
  const colX = (i, n) => (W - n * STEP) / 2 + i * STEP;
  /** Kolone su mesta po veličini u `all`, pa se ključ pomera samo gore i dole. Desno od čvora piše `note`. */
  function drawTree(shape, all, { note = () => "", look = () => "idle", wires = () => "idle", y0 = 84, pitch = 34 } = {}) {
    const by = new Map(shape.map((n) => [n.key, n])), x = (key) => colX(all.indexOf(key), all.length), y = (n) => y0 + n.depth * pitch;
    return shape.flatMap((n) => [
      ...(n.up != null && by.has(n.up) ? [mark.link("w" + n.key, x(n.up) + CW / 2, y(by.get(n.up)) + H, x(n.key) + CW / 2, y(n), { state: wires(n) })] : []),
      mark.cell("k" + n.key, x(n.key), y(n), CW, H, String(n.key), { size: 15, state: look(n) }),
      ...(note(n) === "" ? [] : [label("p" + n.key, x(n.key) + CW + 4, y(n) + 16, String(note(n)), { size: 12 })]),
    ]);
  }
  const newcomer = (f, all) => (f.fresh == null ? [] : [mark.cell("k" + f.fresh.key, colX(all.indexOf(f.fresh.key), all.length), 36, CW, H, String(f.fresh.key), { size: 15, state: "active" }), label("p" + f.fresh.key, colX(all.indexOf(f.fresh.key), all.length) + CW + 4, 52, String(f.fresh.pr), { size: 12 })]);
  const fitted = (f) => { const tall = Math.max(...f.map((x) => Math.max(0, ...x.shape.map((n) => n.depth)))); for (const x of f) x.pitch = Math.min(50, Math.floor(272 / Math.max(1, tall))); return f; };
  const showPr = (n) => n.pr, showSize = (n) => n.size;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dobar redosled dolaska se može odglumiti", height: 392,
    lead: "Stablo pretrage je nisko kad ključevi stižu izmešano, a lanac kad stižu uređeno. Redosled dolaska ne biramo mi. Slika pokazuje kako se svakom ključu ipak dodeli slučajno mesto u redu, i to naknadno.",
    article: [
      ["Šta se traži", `
        <p>Uređen skup koji se stalno menja, a uz ${code("insert")}, ${code("remove")} i ${code("contains")} odgovara i na pitanje <b>ko je k-ti po redu</b>: koji je rezultat peti na rang listi, koliko je kasnila sredina svih zahteva, gde počinje treća strana spiska.</p>
        <p>U polju za unos broj dodaje ključ, a broj sa minusom ga briše. Drugo polje je redni broj koji se traži, od 1. U kodu ${code("kth")} broji od nule.</p>`],
      ["Zašto gotov skup nije dovoljan", `
        <p>${concept("btreeset", "<code>BTreeSet</code>")} drži ključeve uređene, ali ne zna koliko ih je u kom delu stabla. Do k-tog se zato ide redom, ${code("iter().nth(k)")}, i to je O(k).</p>`],
      ["Oblik je zapis redosleda", `
        <p>U ${concept("binarno-stablo-pretrage", "stablu pretrage")} bez ispravljanja ključ koji stigne prvi postaje koren, i zauvek ostaje iznad svih ostalih. Uzlazan redosled daje lanac, a nasumičan u proseku daje nisko stablo. Zašto je lanac toliko loš, broji ${page("data_structures/red_black_tree", "Red-black tree")}.</p>`],
      ["Ključno zapažanje", `
        <p>Ako svaki ključ dobije slučajan broj, <b>važnost</b>, stablo se može držati u obliku koji bi imalo da su ključevi stigli <b>po važnosti</b>, a ne po satu. Za taj oblik je dovoljno jedno pravilo koje se proverava lokalno: roditelj je važniji od dece. To je pravilo ${page("data_structures/binary_heap", "gomile")}, a otuda i ime: <i>tree</i> + <i>heap</i>.</p>
        <p>Za date ključeve i različite važnosti postoji <b>samo jedno</b> takvo stablo: najvažniji mora da bude koren, manji od njega idu levo, veći desno, pa isto važi za obe strane. Oblik zato ne zavisi od toga kojim su redom ključevi stizali, ni od toga ko je u međuvremenu obrisan. Test ${code("shape_depends_only_on_priorities")} to proverava posle svake izmene.</p>`],
    ],
    frames(input) {
      const all = every(input), n = all.length, roll = dice(), f = [], t = { root: null };
      const chain = all.map((key, i) => ({ key, pr: 0, size: n - i, depth: i, up: i ? all[i - 1] : null }));
      f.push({ shape: chain, pitch: 34, look: () => "compare", top: "ključevi stižu uzlazno", right: `visina: ${n}`, say: `Ključevi iz unosa, redom od najmanjeg. Svaki je veći od svih pre sebe, pa staje desno od poslednjeg. Ko je stigao prvi, ostaje na vrhu, i od stabla nastane lista.` });
      for (const key of all) { const pr = roll(), { path, next } = walk(t.root, key, (x) => x.pr < pr); hang(t, path, key, node(key, pr, split(next, (x) => x.key < key))); }
      const shape = list(t.root), h = height(t.root), pitch = 50;
      const raised = (d) => shape.map((x) => (x.depth < d ? x : { ...x, depth: d, up: null }));
      const best = shape.find((x) => !x.depth);
      f.push({ shape: raised(0), pr: true, pitch, look: () => "idle", top: "svaki ključ baci kocku", right: "", say: `Isti ključevi, ali svaki pri dolasku dobije slučajan broj, svoju <b>važnost</b>. Piše desno od ključa. Sa veličinom ključa i sa trenutkom dolaska nema nikakve veze.` });
      for (let d = 1; d < Math.min(h, 3); d++) f.push({ shape: raised(d), pr: true, pitch, look: (x) => (x.depth === d - 1 ? "active" : "idle"), top: d === 1 ? "najvažniji ide na vrh" : "isto za svaku stranu", right: "", say: d === 1 ? `Najveću važnost ima ${best.key}: ${best.pr}. On je koren, kao da je stigao prvi. Manji ključevi su levo od njega, veći desno.` : "U svakoj grupi se opet podigne najvažniji. Ključevi se pri tom ne mešaju: levo su i dalje manji, desno veći." });
      f.push({ shape, pr: true, pitch: Math.min(50, Math.floor(272 / Math.max(1, h - 1))), look: () => "found", top: "stablo po ključu, gomila po važnosti", right: `visina: ${h}`, say: `Gotovo. Levo manji, desno veći, a nijedno dete nije važnije od roditelja. Visina je ${h}${h < n ? ` umesto ${n}` : ", i ovog puta slučaj nije pomogao"}. Od istih važnosti bi nastalo <b>isto stablo</b> i da su ključevi stizali silazno ili izmešano: drugog izbora za koren nema.` });
      const rest = remaining(input), k = Math.min(input.k, n), steps = kthSteps(t.root, k - 1), on = new Set(steps.map((s) => s.n.key)), hit = steps.at(-1).n.key;
      f.push({ shape, sizes: true, pitch: f.at(-1).pitch, look: (x) => (x.key === hit ? "found" : on.has(x.key) ? "active" : "dim"), wires: (x) => (on.has(x.key) ? "active" : "idle"), top: `ko je ${k}. po redu`, right: `koraka: ${steps.length}`, say: `Umesto važnosti sada piše <b>koliko je ključeva u podstablu</b>. U korenu se vidi da je levo ${count(steps[0].before, "ključ", "ključa", "ključeva")}, pa se zna na kojoj je strani ${k}. po redu, i druga strana se preskače cela. Ovde je to ${hit}.` });
      f.push({ bars: true, shape: [], top: "milion ključeva koji stižu uzlazno", right: "", answer: answerOf(input), say: `U lancu od milion ključeva se do poslednjeg prolazi kroz svih milion. U treapu je to u proseku oko 26 čvorova, a savršeno stablo ih na najdužem putu ima 20. Za unos iznad, na kraju ostaje ${rest.join(" ")}, i ${input.k}. po redu je <b>${rest[input.k - 1]}</b>.` });
      return f;
    },
    draw(f, input) {
      if (f.bars) return [...top(f.top), ...[["lanac, najduži put", 560, "1.000.000", "compare"], ["treap, prosečan put", 9, "oko 26", "found"], ["savršeno stablo, najduži put", 7, "20", "seen"]].flatMap(([name, w, text, state], i) => [label("bn" + i, 24, 80 + i * 90, name), mark.cell("b" + i, 24, 92 + i * 90, w, 34, "", { state }), strong("bv" + i, 40 + w, 115 + i * 90, text)])];
      return [...top(f.top, f.right), ...drawTree(f.shape, every(input), { look: f.look, wires: f.wires, pitch: f.pitch, y0: 60, note: f.sizes ? showSize : f.pr ? showPr : undefined })];
    },
  };

  // ---------- 1. uređen niz ----------
  const vec = {
    id: "niz", tab: "1. Uređen niz", name: "Uređen niz", file: "sorted", title: "K-ti je samo mesto, a svaka izmena pomera rep", height: 230,
    time: "O(n)", space: "O(n)",
    lead: "Ključevi stoje jedan do drugog, po veličini. Ko je k-ti, pročita se jednim čitanjem. Zato nov ključ mora sebi da napravi mesto.",
    pro: "K-ti po redu je jedno čitanje, a memorije ide samo koliko i ključeva", con: "Dodavanje i brisanje pomeraju u proseku pola niza",
    article: [
      ["Ideja", `
        <p>${code("Vec<i32>")} u kom su ključevi uređeni. Mesto se nađe ${concept("binarna-pretraga", "binarnom pretragom")}, a ${code("insert")} pomeri sve veće za jedno mesto udesno.</p>`],
      ["Dve cene u jednom dodavanju", `
        <p>Traženje mesta je O(log n), a pomeranje O(n). Drugo je veće, ali je i neobično jeftino: pomera se neprekidan komad memorije, bez ijednog poređenja i bez skokova. Zato niz pobeđuje mnogo duže nego što bi se iz složenosti očekivalo; gde tačno prestane, piše u poređenju.</p>`],
      ["Kad je ovo pravi izbor", `
        <ul><li><b>Skup je mali</b>, do nekoliko hiljada ključeva.</li>
        <li><b>Izmena je malo, a pitanja mnogo.</b> Nijedno stablo ne može da stigne jedno čitanje iz niza.</li>
        <li><b>Ključevi stižu uzlazno.</b> Tada svaki ide na kraj i ništa se ne pomera. Baš raspored koji stablo pretvori u lanac, nizu najviše odgovara.</li></ul>`],
      ["Zamka", `
        <p>Pravljenje skupa dodavanjem jednog po jednog je O(n²). Kad su svi ključevi poznati unapred, treba ih uneti odjednom i jednom urediti, na primer sa ${code("sort_unstable")} i ${code("dedup")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("binary-search", "<code>binary_search</code>")} vraća ${code("Ok(mesto)")} ili ${code("Err(mesto)")}, a ono iz ${code("Err")} je baš mesto na koje ključ treba da dođe.</li>
        <li>${concept("let-else", "<code>let ... else</code>")} odmah izađe kad ključ već postoji, pa ostatak funkcije nema uvlačenje.</li></ul>`],
    ],
    frames(input) {
      const { ops, k } = input, now = [], f = []; let moved = 0;
      const snap = (o) => f.push({ now: [...now], right: `pomereno ukupno: ${moved}`, look: () => "idle", ...o });
      ops.forEach((op, i) => {
        const key = Math.abs(op), at = now.filter((x) => x < key).length, behind = now.length - at - (op > 0 ? 0 : 1);
        moved += behind;
        if (op > 0) now.splice(at, 0, key); else now.splice(at, 1);
        const say = op > 0
          ? (behind ? `${key} treba da stoji na mestu ${at}. Pre upisa su se svi veći pomerili za jedno mesto udesno: ${behind}.` : i ? `${key} je veći od svih, pa ide na kraj. Ništa se ne pomera.` : `${key} ulazi u prazan niz.`)
          : (behind ? `${key} izlazi, a rupa ne sme da ostane. Svi veći se vraćaju za jedno mesto ulevo: ${behind}.` : `${key} je bio poslednji, pa se samo skrati niz.`);
        snap({ look: (j) => (op > 0 && j === at ? "active" : behind && j >= at ? "compare" : "idle"), top: `${op > 0 ? "dodaje se" : "briše se"} ${key}`, hl: [op > 0 ? "self.keys.insert(at, key);" : "self.keys.remove(at);"], say });
      });
      snap({ look: (j) => (j === k - 1 ? "found" : "dim"), top: `ko je ${k}. po redu`, hl: ["self.keys.get(k).copied()"], answer: answerOf(input), say: `${k}. po redu je na mestu ${k - 1}: <b>${now[k - 1]}</b>. Jedno čitanje, bez ijednog poređenja. Sve je plaćeno ranije, pri izmenama: ukupno pomeranja ${moved}.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...f.now.map((key, i) => mark.cell("k" + key, 60 + i * 72, 90, 64, 40, String(key), { size: 18, sub: String(i), state: f.look(i) })), label("lg", 60, 200, "ispod svakog ključa je njegovo mesto u nizu")],
  };

  /** Kadrovi traženja k-tog, isti za oba stabla. */
  const kthFrames = (t, input, snap, end) => {
    const steps = kthSteps(t.root, input.k - 1);
    steps.forEach((s, i) => {
      const last = i === steps.length - 1, on = new Set(steps.slice(0, i + 1).map((x) => x.n.key));
      snap({
        note: "size", look: (x) => (x.key === s.n.key ? (last ? "found" : "active") : on.has(x.key) ? "seen" : "dim"), wires: (x) => (on.has(x.key) ? "active" : "idle"), top: `ko je ${input.k}. po redu`, right: `poseta: ${i + 1}`,
        hl: last ? ["if k == before {"] : s.k > s.before ? ["k -= before + 1;"] : ["let right = k > before;"],
        say: `${i ? "" : "Desno od svakog ključa sada piše veličina njegovog podstabla. "}Traži se ključ koji ovde ima ${s.k} ispred sebe. Levo od ${s.n.key} ih je ${s.before}${last ? `, tačno toliko: to je <b>${s.n.key}</b>. ${end()}` : s.k > s.before ? `${s.before ? `, pa se ${s.before === 1 ? "on" : "oni"} i ${s.n.key} preskaču` : `, pa se preskače samo ${s.n.key}`}. Desno se traži onaj sa ${s.k - s.before - 1} ispred sebe.` : `, dakle dovoljno. Ide se levo, a desna strana otpada.`}`,
        ...(last ? { answer: answerOf(input) } : {}),
      });
    });
  };

  // ---------- 2. stablo sa veličinama ----------
  const counted = {
    id: "velicine", tab: "2. Stablo sa veličinama", name: "Stablo sa veličinama", file: "counted", title: "Svaki čvor zna koliko ih je ispod njega", height: 392,
    time: "O(n)", space: "O(n)",
    lead: "Obično stablo pretrage, uz jedan broj po čvoru: veličinu podstabla. Iz nje se k-ti nalazi jednim spuštanjem. Oblik i dalje zavisi od redosleda dolaska.",
    pro: "Na izmešanom ulazu sve tri operacije idu jednim putem, bez ikakvog ispravljanja", con: "Uzlazan ulaz ga pretvori u lanac, i tada je i k-ti po redu O(n)",
    article: [
      ["Ideja", `
        <p>Uz ključ i dva deteta čvor pamti ${code("size")}: koliko je ključeva u njegovom podstablu, zajedno sa njim. Kad se traži k-ti, veličina levog deteta kaže koliko ih je ispred čvora:</p>
        <ul><li>tačno k: to je on;</li><li>više od k: traženi je levo;</li><li>manje od k: levi i sam čvor se preskoče, a desno se traži onaj sa toliko manje ispred sebe.</li></ul>`],
      ["Isti broj, obrnuto pitanje", `
        <p>${code("rank(key)")} vraća koliko je ključeva manjih od datog. Spušta se kao pretraga, a kad god skrene desno, sabere preskočene. Zajedno ${code("kth")} i ${code("rank")} odgovaraju i na „koliko ključeva je između a i b“.</p>`],
      ["Kako veličine ostaju tačne", `
        <p>Dodavanje i brisanje menjaju samo podstabla na jednom putu, pa se svakom čvoru na putu doda ili oduzme jedan. Ključ koji već postoji ne sme ništa da promeni, i zato ${code("insert")} prvo proverava, pa tek onda broji.</p>
        <p>Kad se briše čvor sa dva deteta, na njegovo mesto dolazi prvi veći ključ, a i na putu do njega sve veličine padaju za jedan. Ko to zaboravi, dobije stablo koje tačno nalazi ključeve, a pogrešno broji.</p>`],
      ["Gde puca", `
        <p>Veličine ne ispravljaju oblik. Ako ključevi stižu uzlazno, put je dug koliko i skup, i za ${code("insert")} i za ${code("kth")}. Šta se onda događa sa vremenom, vidi se u rasporedu „uzlazno“ u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Čvor 0 stoji umesto deteta kog nema</b>, i veličina mu je 0. Zato ${code("self.size(left)")} nikad ne pita postoji li dete.</li>
        <li>${code("usize::from(key > node.key)")} je 0 ili 1, dakle redni broj strane na koju se ide.</li>
        <li>Kad je najviše jedno dete, ${code("left.max(right)")} je baš ono, jer je drugo 0.</li>
        <li>Čvorovi su u jednom nizu, a veze su njihovi redni brojevi: ${page("rust_patterns/arena_indices", "Arena indices")}.</li></ul>`],
    ],
    frames(input) {
      const t = { root: null }, f = []; let told = false;
      const snap = (o) => f.push({ shape: list(t.root), note: "size", look: () => "idle", wires: () => "idle", right: `visina: ${height(t.root)}`, ...o });
      input.ops.forEach((op, i) => {
        const key = Math.abs(op), { path } = walk(t.root, key);
        if (op > 0) {
          hang(t, path, key, node(key));
          const on = new Set(path.map((x) => x.key));
          const say = !i ? `${key} je prvi, pa je koren. Broj pored njega je veličina podstabla: 1.` : `${key} staje ispod ${path.at(-1).key}. ${told ? `Čvorova na putu do njega: ${path.length}, i svaki broji jednog više.` : "Svakom čvoru na putu veličina poraste za jedan, jer je u njegovom podstablu sada jedan više."}`;
          told ||= i > 0;
          return snap({ look: (x) => (x.key === key ? "active" : on.has(x.key) ? "compare" : "idle"), wires: (x) => (x.key === key || on.has(x.key) ? "active" : "idle"), top: `dodaje se ${key}`, hl: i ? ["node.size += 1;", "self.hang(up, side, new);"] : ["self.hang(up, side, new);"], say });
        }
        const gone = path.at(-1), up = path.slice(0, -1);
        let next = null;
        if (gone.kids[0] && gone.kids[1]) {
          let above = gone, at = gone.kids[1], side = 1;
          while (at.kids[0]) { above = at; at = at.kids[0]; side = 0; }
          above.kids[side] = at.kids[1]; next = at.key; gone.key = next;
        } else hang(t, up, key, gone.kids[0] ?? gone.kids[1]);
        snap({ look: (x) => (x.key === next ? "active" : "idle"), top: `briše se ${key}`, hl: [next ? "self.nodes[goal].key = self.nodes[at as usize].key;" : "self.hang(up, side, left.max(right));"], say: next ? `${key} ima dva deteta, pa na njegovo mesto dolazi prvi veći ključ, ${next}. Veličine su pale za jedan na celom putu do mesta sa kog je ${next} otišao.` : `${key} ima najviše jedno dete, i ono dolazi na njegovo mesto. Svima iznad veličina pada za jedan.` });
      });
      const h = height(t.root), n = size(t.root);
      kthFrames(t, input, snap, () => (h > 2 * Math.ceil(Math.log2(n + 1)) - 2 && h > 3 ? `Visina stabla je ${h}, a ključeva je ${n}: ulaz je bio skoro uređen, i svaka operacija to plaća.` : `Visina stabla je ${h}, a ključeva je ${n}: ovaj redosled je bio povoljan.`));
      return f;
    },
    draw: (f, input) => [...top(f.top, f.right), ...drawTree(f.shape, every(input), { note: showSize, look: f.look, wires: f.wires, y0: 60 })],
  };

  // ---------- 3. treap ----------
  const LEGEND = (key) => `sivo: manji od ${key}, narandžasto: veći od ${key}`;
  const treap = {
    id: "treap", tab: "3. Treap", name: "Treap", file: "treap", title: "Podeli ispod sebe, ili spoji ono što ostane", height: 392, best: true,
    time: "O(log n) očekivano", space: "O(n)",
    lead: "Nov ključ dobije slučajnu važnost i siđe do prvog manje važnog. Ono što je tu bilo podeli se na manje i veće, i to su njegova deca. Brisanje radi obrnuto: dva deteta se spoje u jedno.",
    pro: "Očekivano O(log n) za svaki redosled dolaska; cela popravka su dve kratke funkcije, a iste dve seku i lepe cele skupove", con: "Visina je samo očekivana; čvor nosi još dva broja, a na malom skupu je običan niz brži",
    article: [
      ["Ideja", `
        <p>Dva pravila u istom stablu: po ključu levo manji, desno veći, a po važnosti nijedno dete nije iznad roditelja. Sve izmene koriste dve operacije:</p>
        <ul><li>${code("split(at, key)")} deli podstablo na ključeve manje od ${code("key")} i ostale;</li>
        <li>${code("merge(left, right)")} spaja dva podstabla, od kojih su u prvom svi ključevi manji nego u drugom.</li></ul>`],
      ["Dodavanje", `
        <p>Važniji od novog moraju da ostanu iznad njega, pa se kroz njih samo prođe. Prvi manje važan je mesto za nov čvor. Njegovo podstablo se podeli po novom ključu, a dva dela postanu deca. Oba pravila tada važe: svi ispod su manje važni, a manji i veći su na svojim stranama.</p>`],
      ["Deljenje ide jednim putem", `
        <p>Ako je čvor manji od ključa po kom se deli, on i celo njegovo levo podstablo idu u prvi deo. Sporno ostaje samo desno podstablo, i ono se podeli na isti način. Vidi se jedan put naniže, a sve pored njega ostaje celo. Slika po koracima je u tabu „Dublje“.</p>`],
      ["Brisanje", `
        <p>Čvor izlazi, a ostaju dva podstabla. Pošto su svi ključevi u levom manji od svih u desnom, dovoljno je pitati koji je od dva korena važniji. On ostaje gore, a drugi se spaja sa jednim njegovim detetom. Nema slučajeva po boji ni po visini.</p>`],
      ["Zašto je visina O(log n)", `
        <p>Oblik je isti kao kod običnog stabla u koje su ključevi stizali po važnosti, a važnosti su slučajne. Prosečna dubina čvora je tada 2 · (1 + 1/2 + ... + 1/n) − 4, što je za milion ključeva oko 25 veza, ili 26 čvorova na putu. Test ${code("ascending_keys_stay_shallow")} doda 100.000 uzastopnih brojeva i proveri da prosek od te formule ne odstupa više od 1,5, a da je visina ispod 60.</p>
        <p>Očekivanje je nad bacanjima kocke, a ne nad ulazom: nema redosleda koji je sam po sebi loš.</p>`],
      ["Zamka: poznate važnosti", `
        <p>Generator ovde uvek kreće od istog broja, da bi slika i test bili ponovljivi. Ko to zna, može unapred da izračuna sve važnosti i pošalje ključeve tako da nastane lanac: test ${code("known_priorities_can_be_abused")} to i uradi, sa 1.000 ključeva i visinom 1.000. Kad ključeve bira neko spolja, početni broj treba da bude slučajan.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>${code("split")} vraća niz ${code("[u32; 2]")}</b>, a strana je 0 ili 1, pa je isti red dovoljan za obe strane: ${code("parts[1 - side]")} je deo kome čvor pripada.</li>
        <li><b>Veličina se računa pri povratku iz rekurzije.</b> ${code("recount")} čita samo decu, i zato mora da se pozove tek kad su ona gotova.</li>
        <li><b>Rekurzija</b> je duboka koliko i jedan put, očekivano nekoliko desetina poziva i za milion ključeva.</li>
        <li><b>Čvor je 20 bajtova</b>: ključ, važnost, veličina i dva deteta, sve po četiri.</li></ul>`],
    ],
    frames(input) {
      const t = { root: null }, f = [], roll = dice(); let told = {};
      const first = (what) => { const is = !told[what]; told[what] = true; return is; };
      const snap = (o) => f.push({ shape: list(t.root), note: "pr", look: () => "idle", wires: () => "idle", right: `visina: ${height(t.root)}`, ...o });
      input.ops.forEach((op, i) => {
        const key = Math.abs(op);
        if (op > 0) {
          const pr = roll(), { path, next } = walk(t.root, key, (x) => x.pr < pr), on = new Set(path.map((x) => x.key)), below = keysIn(next), up = path.at(-1);
          const less = below.filter((x) => x < key), more = below.filter((x) => x > key);
          if (next) {
            const say = `${key} dobija važnost <b>${pr}</b>. ${up ? `Spušta se kroz važnije od sebe i staje kod ${next.key}, jer ${next.pr} nije dovoljno da ostane iznad.` : `Važniji je i od korena ${next.key}, koji ima ${next.pr}, pa mora na sam vrh.`} ${first("cut") ? "Sve odatle naniže ide ispod njega, ali se prvo podeli na manje i veće." : `Ispod njega idu ${[less.length ? `manji: ${less.length}` : "", more.length ? `veći: ${more.length}` : ""].filter(Boolean).join(", a ")}.`}`;
            snap({ fresh: { key, pr }, look: (x) => (on.has(x.key) ? "active" : less.includes(x.key) ? "seen" : more.includes(x.key) ? "compare" : "idle"), wires: (x) => (on.has(x.key) ? "active" : "idle"), legend: LEGEND(key), top: `dodaje se ${key}`, hl: ["while at != 0 && self.nodes[at as usize].priority >= priority {", "let kids = self.split(at, key);"], say });
          }
          hang(t, path, key, node(key, pr, split(next, (x) => x.key < key)));
          const say = next
            ? `${less.length && more.length ? "Manji su postali levo dete, a veći desno." : less.length ? "Svi su bili manji, pa su levo dete, a desnog nema." : "Svi su bili veći, pa su desno dete, a levog nema."} ${first("cutDone") ? `${key} je tačno tamo gde bi bio da je stigao pre njih. Nijedan drugi deo stabla nije pipnut.` : `Visina je ${height(t.root)}.`}`
            : !i ? `${key} je prvi i postaje koren. Desno od ključa piše važnost koju je dobio: ${pr}.` : `${key} dobija važnost ${pr}. ${first("leaf") ? `Svi na putu su važniji, pa staje kao list ispod ${up.key}. Isto kao u običnom stablu.` : `Manje važan od svih na putu, pa je list ispod ${up.key}.`}`;
          return snap({ look: (x) => (x.key === key ? "active" : less.includes(x.key) ? "seen" : more.includes(x.key) ? "compare" : "idle"), wires: (x) => (x.key === key || x.up === key ? "active" : "idle"), legend: next ? LEGEND(key) : null, top: next ? `${key} je na svom mestu` : `dodaje se ${key}`, hl: next ? ["self.hang(up, side, new);"] : ["let priority = self.roll();", "self.hang(up, side, new);"], say });
        }
        const { path } = walk(t.root, key), gone = path.at(-1), [l, r] = gone.kids, less = keysIn(l), more = keysIn(r);
        snap({ look: (x) => (x.key === key ? "active" : less.includes(x.key) ? "seen" : more.includes(x.key) ? "compare" : "idle"), legend: l || r ? LEGEND(key) : null, top: `briše se ${key}`, hl: ["while self.nodes[at as usize].key != key {"], say: l && r ? `${key} izlazi, a iza njega ostaju dva podstabla. Svaki ključ u levom je manji od svakog u desnom, pa mogu da se spoje bez poređenja ključeva: pitaju se samo važnosti.` : l || r ? `${key} izlazi, a ima samo jedno dete, ${(l ?? r).key}.` : `${key} je list, i ispod njega nema nikoga.` });
        hang(t, path.slice(0, -1), key, merge(l, r));
        snap({ look: (x) => (less.includes(x.key) ? "seen" : more.includes(x.key) ? "compare" : "idle"), legend: l || r ? LEGEND(key) : null, top: `${key} je obrisan`, hl: ["let joined = self.merge(left, right);", "self.hang(up, side, joined);"], say: l && r ? `Od korena ${l.key} (${l.pr}) i ${r.key} (${r.pr}) važniji je ${l.pr >= r.pr ? l.key : r.key}, i on ide gore. Dalje se isto pita samo duž jednog puta. Stablo je sada baš ono koje bi nastalo da ${key} nikad nije ni došao.` : l || r ? `${(l ?? r).key} dolazi na njegovo mesto, zajedno sa svime ispod sebe.` : "Veza ka njemu je prekinuta, i to je ceo posao." });
      });
      kthFrames(t, input, snap, () => { const plain = { root: null }; for (const op of input.ops) if (op > 0) hang(plain, walk(plain.root, op).path, op, node(op)); return `Visina treapa je ${height(t.root)}. Da niko nije obrisan, obično stablo bi od istih dolazaka imalo ${height(plain.root)}.`; });
      return fitted(f);
    },
    draw: (f, input) => { const all = every(input); return [...top(f.top, f.right), ...newcomer(f, all), ...drawTree(f.shape, all, { note: f.note === "pr" ? showPr : showSize, look: f.look, wires: f.wires, pitch: f.pitch }), ...(f.legend ? [label("lg", 8, 390, f.legend, { size: 12 })] : [])]; },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj ključeva u skupu",
    layouts: [["rang", "izmene i k-ti po redu"], ["uzlazno", "dodavanje, uzlazan red"], ["dodavanje", "dodavanje, nasumičan red"], ["kti", "samo k-ti po redu"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>. „Izmene i k-ti“: jedan ključ izlazi, drugi ulazi, pa se pita ko je na nasumičnom mestu, a veličina skupa ostaje ista. Kod dodavanja je to vreme pravljenja celog skupa podeljeno brojem ključeva. Medijana do 9 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svaki skup u novom procesu; ključevi su <code>i32</code>. Gde kolona nema broj, merenje bi trajalo predugo. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: treap",
    verdict(bench, num) {
      const T = 10000, B = 100000, M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns == null ? "—" : ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${r(other / mine)} puta brže` : mine / other >= 1.1 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const rank = at(bench.rang, B), up = at(bench.uzlazno, T), rnd = at(bench.dodavanje, B), kth = at(bench.kti, B), mem = at(bench.memorija, B), mv = at(bench.premestanje, B), small = at(bench.premestanje, 100), stdRank = at(bench.rang, T);
      const lost = bench.rang.filter((x) => x.sorted != null && x.sorted < x.treap), won = bench.rang.filter((x) => x.sorted >= x.treap).map((x) => x.n);
      const cols = [["sorted", "uređen niz"], ["counted", "sa veličinama"], ["treap", "treap"], ["red_black", "red-black tree"], ["std", "BTreeSet"]];
      const row = (name, x, show = t) => `<tr><td>${name}</td>${cols.map(([k]) => `<td>${x[k] == null ? "—" : show(x[k])}</td>`).join("")}</tr>`;
      return `<p>Jedino od tri rešenja koje i pri izmenama i pri pitanju „ko je k-ti“ ima O(log n) za <b>svaki</b> redosled dolaska, mada u očekivanju. Na ${num(B)} ključeva troši ${t(rank.treap)} po operaciji, ${versus(rank.treap, rank.sorted)} od uređenog niza (${t(rank.sorted)}). Kad ${num(T)} ključeva stigne uzlazno, dodavanje je ${versus(up.treap, up.counted)} nego u stablu koje ne ispravlja oblik (${t(up.treap)} prema ${t(up.counted)}).</p>
        <table><thead><tr><th></th>${cols.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${row(`izmene i k-ti, n = ${num(B)}`, rank)}${row(`uzlazno, n = ${num(T)}`, up)}${row(`nasumično, n = ${num(B)}`, rnd)}${row(`samo k-ti, n = ${num(B)}`, kth)}${row(`bajtova po ključu, n = ${num(B)}`, mem, r)}</tbody></table>
        <ul><li><b>Gde gubi, mali skup:</b> ${lost.length ? `u izmenama i pitanjima zajedno uređen niz je brži za ${lost.map((x) => `n = ${num(x.n)} (${t(x.sorted)} prema ${t(x.treap)})`).join(" i ")}` : "ovde uređen niz nije brži ni na jednoj veličini"}. ${won.length ? `Treap pobeđuje počev od merene veličine ${num(won[0])}.` : ""} Za samo čitanje k-tog niz je brži na svakoj veličini.</li>
        <li><b>Gde gubi, izmešan ulaz:</b> stablo bez ispravljanja na ${num(B)} ključeva troši ${t(rank.counted)} po operaciji, a treap ${t(rank.treap)}. Ako je redosled sigurno nasumičan, važnosti samo koštaju.</li>
        <li><b>Prema biblioteci:</b> ko ne pita za redni broj, treba da uzme ${code("BTreeSet")}. Dodavanje mu na ${num(B)} nasumičnih ključeva traje ${t(rnd.std)}, a u treapu ${t(rnd.treap)}. Čim se pita za redni broj, odnos se okrene: na ${num(T)} ključeva ${t(stdRank.std)} prema ${t(stdRank.treap)} po operaciji.</li>
        <li><b>Prema crveno-crnom stablu:</b> na nasumičnom redosledu treap radi ${versus(rnd.treap, rnd.red_black)} (${t(rnd.treap)} prema ${t(rnd.red_black)}). Dobija se popravka bez posebnih slučajeva i lako sečenje, a ne brzina.</li>
        <li><b>Premeštanje komada niza</b> od ${num(B)} elemenata: treap iz taba „Dublje“ troši ${t(mv.sequence)}, a okretanje dela u ${code("Vec")}-u ${t(mv.vec)}. Na 100 elemenata je ${t(small.sequence)} prema ${t(small.vec)}.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U prvom rasporedu linija uređenog niza raste srazmerno broju ključeva, a dva stabla mnogo sporije. Tamo gde se linije seku je granica do koje se stablo ne isplati. Rast kod stabala nije samo log n: kad čvorovi više ne staju u brzu memoriju, svaki korak naniže je jedan skok do sporije.</p>
        <p>Drugi raspored je razlog zbog kog treap postoji. Obično stablo i treap imaju isti kod za pretragu; razlika je samo u tome ko odlučuje o obliku.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>posao</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>uređen skup, bez pitanja o rednom broju</td><td>${code("BTreeSet")}</td></tr>
        <tr><td>k-ti po redu, a skup je mali ili se retko menja</td><td>uređen ${code("Vec")}</td></tr>
        <tr><td>k-ti po redu, skup je velik i stalno se menja</td><td>treap sa veličinama</td></tr>
        <tr><td>ključevi su iz malog, poznatog raspona</td><td>${page("data_structures/fenwick_tree", "Fenwick tree")} sa brojem pojava</td></tr>
        <tr><td>seku se i lepe celi delovi niza</td><td>treap bez ključa, vidi „Dublje“</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>uređen niz</th><th>stablo sa veličinama</th><th>treap</th></tr></thead><tbody>
        <tr><td>obriši sve ključeve od a do b</td><td>jedan ${code("drain")}, O(n)</td><td>jedan po jedan</td><td>dva ${code("split")}, jedan ${code("merge")}; ostaje da se mesta vrate u ${code("free")}</td></tr>
        <tr><td>podeli skup na dva po ključu</td><td>${code("split_off")}, kopira rep</td><td>pravljenje iznova</td><td>jedan ${code("split")}</td></tr>
        <tr><td>zbir vrednosti od a do b</td><td>prolaz</td><td>još jedan broj po čvoru</td><td>još jedan broj po čvoru, u ${code("recount")}</td></tr>
        <tr><td>najviše toliko vremena po izmeni, zagarantovano</td><td>O(n)</td><td>O(n)</td><td>samo očekivano; garanciju daje ${page("data_structures/red_black_tree", "red-black tree")} sa veličinama</td></tr>
        <tr><td>ključeve šalje neko nepoznat</td><td>radi</td><td>može da napravi lanac</td><td>radi, ako je početni broj generatora slučajan</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Treap sa rotacijama.</b> Ključ se okači kao list, pa se diže dok je važniji od roditelja. Oblik na kraju mora da bude isti, jer je samo jedan moguć. Izostavljen je jer iste rotacije već objašnjava ${concept("rotacija-stabla", "Rotacija stabla")}, a ${code("split")} i ${code("merge")} daju i sečenje.</li>
        <li><b>Važnost iz heša ključa.</b> Broj ne mora da se čuva, jer se može ponovo izračunati, a isti skup uvek daje isto stablo. Nije mereno ovde.</li>
        <li><b>${page("data_structures/skip_list", "Skip list")}.</b> I ona visinu prepušta slučaju, ali je lista sa trakama, a ne stablo.</li>
        <li><b>Crveno-crno stablo sa veličinama.</b> Može sve isto i bez slučajnosti, uz ispravku veličina u svakoj rotaciji. U tabeli je bez veličina, samo da se vidi cena popravki.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const DEMO = [10, 20, 30, 40, 50, 60, 70, 80];
  const demo = () => { const roll = dice(), t = { root: null }; for (const key of DEMO) { const pr = roll(), { path, next } = walk(t.root, key, (x) => x.pr < pr); hang(t, path, key, node(key, pr, split(next, (x) => x.key < key))); } return t.root; };
  const LETTERS = "ABCDEFGH";
  /** Isti oblik, ali su u čvorovima slova, a ključ je samo mesto u nizu. */
  const word = () => { const go = (n) => (n ? node(LETTERS[DEMO.indexOf(n.key)], n.pr, n.kids.map(go)) : null); return go(demo()); };
  const cutAt = (n, k) => { if (!n) return [null, null]; const before = size(n.kids[0]), side = k > before ? 1 : 0, parts = cutAt(n.kids[side], side ? k - before - 1 : k); n.kids[side] = parts[1 - side]; parts[1 - side] = n; return parts; };
  const figures = {
    "Deljenje ide jednim putem": {
      label: "Skup se deli na manje od 45 i ostale", height: 330,
      frames() {
        const whole = list(demo()), path = walk(demo(), 45).path.map((x) => x.key), [a, b] = split(demo(), (x) => x.key < 45), both = [...list(a), ...list(b)];
        const seenTo = (i) => path.slice(0, i + 1), f = [];
        path.forEach((key, i) => {
          const done = seenTo(i), less = whole.filter((x) => done.some((p) => p < 45 && x.key <= p)).map((x) => x.key), more = whole.filter((x) => done.some((p) => p > 45 && x.key >= p)).map((x) => x.key);
          f.push({ shape: whole, at: key, less, more, say: key < 45 ? `${key} je manji od 45, pa on i sve levo od njega idu u prvi deo, <b>bez gledanja</b>. ${i === path.length - 1 ? "Desno više nema ničega, i put je gotov." : "Sporno je samo ono desno od njega."}` : `${key} nije manji od 45, pa on i sve desno od njega idu u drugi deo, <b>bez gledanja</b>. ${i === path.length - 1 ? "Levo više nema ničega, i put je gotov." : "Sporno je samo ono levo od njega."}` });
        });
        f.push({ shape: both, less: keysIn(a), more: keysIn(b), over: true, say: `Dva treapa, sa korenima ${a.key} i ${b.key}. Pogledana su ${count(path.length, "čvor", "čvora", "čvorova")} od ${DEMO.length}. Čvorovi pored puta su otišli zajedno sa svojim podstablima, a prevezane su samo ivice na putu.` });
        return f;
      },
      draw: (f) => [...top(f.over ? "posle deljenja" : "deli se po 45", `manji: ${f.less.length}, ostali: ${f.more.length}`), ...drawTree(f.shape, DEMO, { note: showPr, pitch: 60, y0: 56, look: (x) => (x.key === f.at ? "active" : f.less.includes(x.key) ? "seen" : f.more.includes(x.key) ? "compare" : "idle") }), label("lg", 8, 318, "sivo: manji od 45, narandžasto: ostali", { size: 12 })],
    },
    "Niz bez ključeva": {
      label: "Komad BCD ide na kraj niza", height: 340,
      frames() {
        const whole = word(), start = { shape: list(whole), row: keysIn(whole) }, [a, rest] = cutAt(word(), 1), [piece, back] = cutAt(rest, 3), parts = { shape: [...list(a), ...list(piece), ...list(back)], row: LETTERS.split("") };
        const names = [a, piece, back].map((x) => x.key), left = merge(a, back), mid = { shape: [...list(left), ...list(piece)], row: [...keysIn(left), ...keysIn(piece)] }, all = merge(left, piece), end = { shape: list(all), row: keysIn(all) }, cut = ["B", "C", "D"];
        return [
          { ...start, sizes: true, say: "Osam slova u nizu. U stablu nema ključa po kom bi se poredilo: mesto slova je broj onih koji su levo od njega, a to se računa iz veličina, kao i k-ti po redu." },
          { ...start, sizes: true, cut, say: "Komad B, C, D treba da ode na kraj. U običnom nizu bi se zbog toga pomerila sva slova posle A." },
          { ...parts, sizes: true, cut, say: `Dva deljenja, posle prvog slova i posle još tri. Ostala su tri treapa, sa korenima ${names[0]}, ${names[1]} i ${names[2]}. Nijedno slovo nije prepisano.` },
          { ...mid, sizes: true, cut, say: "Prvi i treći se spoje, i niz bez komada je opet jedan treap." },
          { ...end, sizes: true, cut, say: `Na kraj se doda isečeni komad. Niz je sada ${end.row.join(" ")}, a urađena su dva deljenja i dva spajanja, svako duž jednog puta. Da je komad imao milion slova, bilo bi isto toliko operacija.` },
        ];
      },
      draw: (f) => { const look = (key) => (f.cut?.includes(key) ? "active" : "idle"); return [...drawTree(f.shape, f.row, { note: showSize, pitch: 56, y0: 24, look: (x) => look(x.key) }), label("nl", 8, 268, "niz koji se dobija obilaskom sleva nadesno"), ...f.row.map((key, i) => mark.cell("r" + key, colX(i, 8), 280, CW, 34, key, { size: 16, state: look(key) }))]; },
    },
  };
  const deep = {
    title: "Treap: slučajnost umesto pravila", figures,
    article: [
      ["Čemu služi", `
        <p>Za uređen skup koji mora da zna redne brojeve, ili da se seče i lepi: rang lista sa stalnim izmenama, medijana prozora koji klizi, red čekanja iz kog se izbacuje i sredina, tekst ili lista u kojoj se premeštaju celi komadi. U svakom od tih poslova podatak o podstablu (veličina, zbir, najveći) vredi više od same pretrage.</p>`],
      ["Deljenje ide jednim putem", `
        <p>${code("split")} se spušta kao obična pretraga. U svakom čvoru odluči za njega i za celo jedno podstablo, i nastavi samo u drugom. Zato je posao dužina puta, a ne broj ključeva. ${code("merge")} je isto to unazad: silazi niz desnu ivicu levog i levu ivicu desnog treapa, i uvek bira važnijeg.</p>
        <p>Posle deljenja oba dela su ispravni treapi: važnosti se nisu menjale, a ko je bio ispod nekoga, i dalje je ispod njega ili je u drugom delu.</p>`],
      ["Niz bez ključeva", `
        <p>Kad se iz čvora izbaci ključ, a ostane veličina, treap postaje niz: element na mestu i je onaj koji ima tačno i elemenata levo od sebe. To se zove <b>implicitni ključ</b>. Posle premeštanja se mesta svih elemenata promene, a da nijedan čvor nije ni pročitan zbog toga.</p>
        <p>Kod je u ${code("sequence")}, u ${code("src/lib.rs")} uz ovu stranicu, a test ${code("moving_a_piece")} ga poredi sa ${code("Vec::drain")} i ${code("splice")}. Cena je što ni čitanje i-tog elementa više nije jedno čitanje, nego spuštanje kroz stablo. Istu ideju, sa komadima teksta umesto pojedinačnih elemenata, ima ${page("data_structures/rope", "Rope")}.</p>`],
      ["Koliko slučajnosti treba", `
        <p>Važnosti treba da budu različite skoro uvek. Sa 32 bita i milion ključeva će poneke dve biti jednake, i to ne kvari tačnost: jednaki se ponašaju kao da je jedan malo važniji, pa se samo izgubi tvrdnja da je oblik jedinstven. Generator ne mora da bude jak, ali njegov početni broj ne sme da zna onaj ko bira ključeve.</p>`],
      ["Analogija", `
        <p>Red za šalter u kom se ne zna ko je najvažniji, pa svako izvuče broj. Najveći broj postaje vođa, a ostali stanu levo ili desno od njega po prezimenu, i u svakoj grupi se ponovi isto. Ko dođe kasnije sa velikim brojem, ne čeka na kraju: stane gde bi stajao da je bio tu od početka, a grupa ispod njega se podeli po prezimenu.</p>`],
      ["Kako se implementira", `
        <ol><li>Napiši ${code("split")} i ${code("merge")}, i ${code("recount")} koji se zove na kraju svakog koraka.</li>
        <li>Najkraći oblik celog skupa: dodavanje je ${code("split")} celog stabla i dva ${code("merge")}, brisanje dva ${code("split")} i jedan ${code("merge")}. Ovde se umesto toga prvo spusti do mesta, pa se deli samo ono što je ispod; posla je manje, a rezultat je isti.</li>
        <li>Test neka proverava i <b>oblik</b>, a ne samo odgovore. Sa pogrešnom važnošću skup i dalje tačno odgovara, samo je previsok.</li>
        <li>Veličine proveri kroz ${code("kth")} i ${code("rank")} posle svake izmene, jer se greška u brojanju u pretrazi ne vidi.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> nema slučajeva. Dodavanje, brisanje, sečenje i lepljenje koriste iste dve funkcije od po dvadesetak redova.</li>
        <li><b>Za:</b> podatak o podstablu se računa na jednom mestu, pa se nov dodaje jednim redom.</li>
        <li><b>Protiv:</b> nema garancije za pojedinačnu operaciju, samo za prosek po bacanjima.</li>
        <li><b>Protiv:</b> jedan ključ po čvoru, i čvorovi razbacani po memoriji. Zato je ${code("BTreeSet")} brži čim redni broj ne treba.</li></ul>`],
      ["Veze sa drugim strukturama", `
        <ul><li><b>${page("data_structures/binary_heap", "Binary heap")}</b>: isto pravilo roditelja i dece, ali bez reda među ključevima, i zato u običnom nizu.</li>
        <li><b>${page("data_structures/red_black_tree", "Red-black tree")}</b>: ravnoteža iz pravila, sa granicom koja uvek važi.</li>
        <li><b>${page("data_structures/skip_list", "Skip list")}</b>: ravnoteža iz novčića, bez stabla.</li>
        <li><b>${page("data_structures/splay_tree", "Splay tree")}</b>: oblik ne određuje slučaj, nego to ko se često traži.</li>
        <li><b>${page("data_structures/segment_tree", "Segment tree")}</b>: isto sabiranje po podstablima, ali nad nizom stalne dužine.</li></ul>`],
    ],
  };

  LC.start({
    title: "Treap", group: "Ordered sets", home: "data_structures/index.html", strict: true, date: "2026-12-30",
    summary: "Uređen skup u kom svaki ključ dobije slučajnu važnost: po ključu stablo pretrage, po važnosti gomila. Visinu čuva slučaj, a k-ti po redu se nalazi iz veličina podstabala.",
    input: {
      fields: [{ id: "ops", label: "redom", size: 40 }, { id: "k", label: "k-ti po redu", size: 3 }],
      presets: [
        { label: "Uzlazno, pa brisanje i umetanje", values: { ops: "10 20 30 40 50 60 70 80 -20 45", k: "4" } },
        { label: "Izmešano: i obično stablo je nisko", values: { ops: "50 20 80 10 30 70 90 60 -20", k: "3" } },
        { label: "Silazno, traži se poslednji", values: { ops: "90 80 70 60 50 40 30 20", k: "8" } },
        { label: "Briše se koren sa dva deteta", values: { ops: "15 25 35 45 55 65 75 -55 -25", k: "2" } },
        { label: "Mali skup", values: { ops: "30 10 20", k: "2" } },
      ],
      parse(v) {
        const bad = () => { throw new Error("Ključevi su celi brojevi od 2 do 99; broj sa minusom briše ključ."); };
        const has = new Set(), ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          const m = /^([−-])?(\d{1,2})$/.exec(s), key = m ? Number(m[2]) : 0;
          if (key < 2) bad();
          if (m[1]) { if (!has.delete(key)) throw new Error(`Ključ ${key} ne može da se obriše, jer u tom trenutku nije u skupu.`); return -key; }
          if (has.has(key)) throw new Error(`Ključ ${key} je već u skupu.`);
          has.add(key); return key;
        });
        const all = new Set(ops.filter((o) => o > 0));
        if (all.size < 3 || all.size > 9) throw new Error("Za prikaz treba od 3 do 9 različitih ključeva.");
        if (ops.length > 14) throw new Error("Za prikaz je dovoljno najviše 14 izmena.");
        if (!has.size) throw new Error("Na kraju bar jedan ključ treba da ostane u skupu.");
        const k = Number(v.k.trim());
        if (!Number.isInteger(k) || k < 1 || k > has.size) throw new Error(`Redni broj je od 1 do ${has.size}, koliko ključeva ostane na kraju.`);
        return { ops, k };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), pool = new Set(), want = 3 + below(7);
        while (pool.size < want) pool.add(2 + below(98));
        let keys = [...pool]; if (rnd() < 0.4) keys = sorted(keys);
        const has = [], ops = [];
        for (const key of keys) { ops.push(key); has.push(key); if (has.length > 1 && ops.length < 9 && rnd() < 0.15) ops.push(-has.splice(below(has.length), 1)[0]); }
        while (has.length > 1 && ops.length < 14 && rnd() < 0.6) ops.push(-has.splice(below(has.length), 1)[0]);
        return { ops, k: 1 + below(has.length) };
      },
      /** Nezavisno od scena: ključ ostaje ako mu je poslednja izmena bila dodavanje. */
      valid({ ops, k }, ans) {
        const stays = [...Array(100).keys()].filter((key) => key && ops.lastIndexOf(key) > ops.lastIndexOf(-key));
        return ans === `${stays.join(" ")}; ${k}. po redu: ${stays[k - 1]}`;
      },
    },
    scenes: [task, vec, counted, treap],
    compare,
    deep,
  });
})();
