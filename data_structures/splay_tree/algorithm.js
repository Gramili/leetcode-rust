// Splay tree: traženi ključ ide u koren po dva nivoa, pa se česti ključevi drže pri vrhu. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const nodes = (n) => count(n, "čvor", "čvora", "čvorova");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (left, right) => [label("top", 8, 22, left), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];
  const sorted = (keys) => [...keys].sort((a, b) => a - b);
  const answerOf = ({ keys, asks }) => asks.map((q) => `${q} ${keys.includes(q) ? "ima" : "nema"}`).join(", ");

  // ---------- isti postupci kao u Rustu, nad čvorovima { key, kids } ----------
  const node = (key, kids = [null, null]) => ({ key, kids });
  const height = (n) => (n ? 1 + Math.max(height(n.kids[0]), height(n.kids[1])) : 0);
  const list = (n, depth = 0, up = null) => (n ? [...list(n.kids[0], depth + 1, n.key), { key: n.key, depth, up }, ...list(n.kids[1], depth + 1, n.key)] : []);
  const pathTo = (root, key) => { const p = []; let n = root; while (n) { p.push(n); if (n.key === key) break; n = n.kids[key > n.key ? 1 : 0]; } return p; };
  const sideOf = (up, n) => (up.kids[1] === n ? 1 : 0);
  function rotate(low, side) { const high = low.kids[side]; low.kids[side] = high.kids[1 - side]; high.kids[1 - side] = low; return high; }
  /** Diže poslednjeg sa puta u koren. `two` je splay, inače prosto dizanje. `see` se zove posle svakog koraka. */
  function lift(t, key, two, see = () => {}) {
    const path = pathTo(t.root, key), at = path.pop();
    if (!at) return;
    while (path.length) {
      const up = path.pop(), side = sideOf(up, at);
      if (!two || !path.length) {
        const above = path.at(-1), place = above && sideOf(above, up);
        rotate(up, side);
        if (above) above.kids[place] = at; else t.root = at;
        see("zig", { at, up, last: !path.length }); continue;
      }
      const g = path.pop(), above = path.at(-1), place = above && sideOf(above, g), bend = sideOf(g, up);
      if (bend === side) { rotate(g, bend); rotate(up, side); } else { g.kids[bend] = rotate(up, side); rotate(g, bend); }
      if (above) above.kids[place] = at; else t.root = at;
      see(bend === side ? "zig-zig" : "zig-zag", { at, up, g, last: !path.length });
    }
  }
  function insert(t, key, two) {
    lift(t, key, two);
    const kids = [t.root, t.root];
    if (t.root) { const side = key > t.root.key ? 1 : 0; kids[side] = t.root.kids[side]; t.root.kids[side] = null; }
    t.root = node(key, kids);
  }
  const grown = (keys, two) => { const t = { root: null }; for (const key of keys) insert(t, key, two); return t; };
  /** Ukupno posećenih čvorova za sve upite. */
  const total = (t, asks, two) => { let sum = 0; for (const q of asks) { sum += pathTo(t.root, q).length; if (two != null) lift(t, q, two); } return sum; };
  const balanced = (keys) => { if (!keys.length) return null; const m = keys.length >> 1; return node(keys[m], [balanced(keys.slice(0, m)), balanced(keys.slice(m + 1))]); };

  // ---------- crtanje ----------
  const CW = 44, H = 23, STEP = 72, HEIGHT = 392;
  const colX = (i, n) => (W - (n * STEP - (STEP - CW))) / 2 + i * STEP;
  /** Kolone su mesta po veličini u `all`, pa se ključ pomera samo gore i dole. */
  function drawTree(shape, all, { look = () => "idle", wires = () => "idle", y0 = 46, pitch = 34 } = {}) {
    const by = new Map(shape.map((n) => [n.key, n])), x = (key) => colX(all.indexOf(key), all.length), y = (n) => y0 + n.depth * pitch;
    return shape.flatMap((n) => [
      ...(n.up != null ? [mark.link("w" + n.key, x(n.up) + CW / 2, y(by.get(n.up)) + H, x(n.key) + CW / 2, y(n), { state: wires(n) })] : []),
      mark.cell("k" + n.key, x(n.key), y(n), CW, H, String(n.key), { size: 15, state: look(n) }),
    ]);
  }
  const drawAsks = ({ asks }, now, y = 360) => [label("al", 8, y + 17, "upiti"), ...asks.map((q, i) => mark.cell("a" + i, 60 + i * 56, y, 48, 25, String(q), { size: 14, state: i < now ? "seen" : i === now ? "active" : "idle" }))];
  const drawScene = (f, input) => [...top(f.top, f.right), ...drawTree(f.shape, sorted(input.keys), { look: f.look, wires: f.wires }), ...drawAsks(input, f.ask)];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najčešći ključ na dnu stabla", height: HEIGHT,
    lead: "Savršeno stablo je pravedno: nijedan ključ nije daleko. Upiti nisu pravedni. Slika broji koliko se gubi kad se isti ključ traži stalno, a stablo to ne zna.",
    article: [
      ["Šta se traži", `
        <p>Dat je skup ključeva i niz upita „da li postoji“. Upiti nisu ravnomerni: neki ključevi se traže stalno, a većina skoro nikad. Koji su to, ne zna se unapred, i vremenom se menja.</p>
        <p>Tako se ponašaju otvorene sesije na serveru, artikli u prodavnici, imena promenljivih dok se prevodi jedna funkcija, adrese kojima se paketi upravo šalju.</p>`],
      ["Zašto savršeno stablo nije najbolje moguće", `
        <p>Dubina O(log n) je granica za <b>najgori</b> ključ. Ako se zna koliko se koji ključ traži, manje posla daje stablo u kom je čest ključ visoko, makar redak bio dublje. Zbir (učestanost × dubina) je ono što se plaća.</p>`],
      ["Zašto se ne prave brojači", `
        <p>Moglo bi se brojati koliko je puta šta traženo, pa stablo povremeno složiti iznova. To traži još jedan broj po ključu, odluku kada se slaže, i zaboravljanje starih navika. Splay stablo ne pamti ništa: jedini trag prošlosti je njegov oblik.</p>`],
      ["Ključno zapažanje", `
        <p>Pravilo „ko je tražen, ide u koren“ je očigledno. Nije očigledno <b>kako</b> se penje. Put kojim se do njega došlo je plaćen, i ako posle dizanja ostane jednako dug, sledeći upit može da ga plati ponovo. Dizanje zato mora usput da skrati put. Druga i treća scena imaju isto pravilo, a razlikuju se samo u tome.</p>`],
    ],
    frames(input) {
      const { keys, asks } = input, all = sorted(keys), n = all.length, f = [];
      const times = new Map(); for (const q of asks) if (all.includes(q)) times.set(q, (times.get(q) ?? 0) + 1);
      const hot = [...times].sort((a, b) => b[1] - a[1])[0][0], often = times.get(hot);
      const flat = { root: balanced(all) }, i = all.indexOf(hot), bent = { root: node(hot, [balanced(all.slice(0, i)), balanced(all.slice(i + 1))]) };
      const cost = total(flat, asks), better = total(bent, asks), path = pathTo(flat.root, hot).map((x) => x.key), on = new Set(path);
      f.push({ shape: list(flat.root), ask: -1, top: "savršeno stablo", right: `visina: ${height(flat.root)}`, look: () => "idle", say: `${count(n, "ključ", "ključa", "ključeva")} u najnižem mogućem stablu. Do svakog se stiže kroz najviše ${nodes(height(flat.root))}. Dole su upiti koji će stići.` });
      f.push({ shape: list(flat.root), ask: asks.indexOf(hot), top: `najčešći upit: ${hot}`, right: `čvorova na putu: ${path.length}`, look: (x) => (x.key === hot ? "found" : on.has(x.key) ? "active" : "dim"), wires: (x) => (on.has(x.key) ? "active" : "idle"), say: `Najčešće se traži ${hot}, broj puta: ${often}. Put do njega ima ${nodes(path.length)}, i svaki put je isti. Stablo ne primećuje da je taj ključ čest.` });
      f.push({ shape: list(flat.root), ask: asks.length, top: "svi upiti u savršenom stablu", right: `posećeno ukupno: ${cost}`, look: () => "seen", say: `Za sve upite zajedno poseti se ${nodes(cost)}.` });
      f.push({ shape: list(bent.root), ask: asks.length, top: `${hot} je u korenu`, right: `posećeno ukupno: ${better}`, look: (x) => (x.key === hot ? "found" : "idle"), say: `Isti ključevi, ali je ${hot} podignut u koren. Visina je sada ${height(bent.root)}, a za iste upite se poseti ${nodes(better)}, ${better < cost ? `umesto ${cost}` : better === cost ? "isto toliko: ovi upiti nisu dovoljno neravnomerni" : `više nego ranijih ${cost}: ovaj ključ ne preteže dovoljno`}. ${better < cost ? "Više stablo je ovde bolje stablo." : "Dobitak zavisi od toga koliko jedan ključ preteže."}` });
      f.push({ bars: true, ask: asks.length, shape: [], top: "100.000 ključeva, a traži se samo njih deset", right: "", answer: answerOf(input), say: `Koji je ključ čest ne zna se unapred, pa se koristi najjednostavniji nagoveštaj: ko je upravo tražen, ide u koren. Kad se od 100.000 ključeva stalno traži istih deset, splay u proseku prođe manje od 6 čvorova. Za unos iznad odgovor je: ${answerOf(input)}.` });
      return f;
    },
    draw(f, input) {
      if (f.bars) return [...top(f.top), ...[["savršeno stablo, najduži put", 408, "17 čvorova", "compare"], ["splay, prosek kad se deset ključeva ustali pri vrhu", 144, "manje od 6 čvorova", "found"]].flatMap(([name, w, text, state], i) => [label("bn" + i, 24, 90 + i * 110, name), mark.cell("b" + i, 24, 102 + i * 110, w, 36, "", { state }), strong("bv" + i, 40 + w, 126 + i * 110, text)])];
      return drawScene(f, input);
    },
  };

  // ---------- 1. uređen niz ----------
  const vec = {
    id: "niz", tab: "1. Uređen niz", name: "Uređen niz", file: "sorted", title: "Polovljenje ne pamti šta se ranije tražilo", height: 250, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Ključevi su uređeni u nizu, a svaka pretraga polovi raspon. To je savršeno stablo bez ijedne veze, i svaki put prolazi istim putem.",
    pro: "O(log n) za svaku pretragu, bez izuzetka; čitanje ništa ne menja, i ključevi su zbijeni u memoriji", con: "Čest ključ košta koliko i redak; dodavanje i brisanje pomeraju rep",
    article: [
      ["Ideja", `
        <p>${concept("binarna-pretraga", "Binarna pretraga")} pogleda srednji ključ i odbaci polovinu. Za svaki ključ je put unapred određen: isti srednji, pa ista četvrtina, i tako do kraja. Ako se nacrta kao stablo, to je najniže moguće.</p>`],
      ["Šta se plaća više puta", `
        <p>Kad se isti ključ traži hiljadu puta, hiljadu puta se prođe isti put od oko log₂ n poređenja. Pretraga nema gde da zapiše da se nešto ponavlja, i to joj je i mana i prednost.</p>`],
      ["Zašto je ipak teško pobediti", `
        <p>Hardver primeti ono što algoritam ne primeti. Kad se isti ključevi ponavljaju, polja koja se čitaju već su u brzoj memoriji, i svako poređenje je jeftino. Ništa se ne upisuje. Koliko to vredi prema stablu koje se zaista prilagođava, piše u poređenju.</p>`],
      ["Kad skup mora da se menja", `
        <p>Dodavanje i brisanje su ovde O(n). Za skup koji se često menja uzima se ${concept("btreeset", "<code>BTreeSet</code>")}: on i za pretragu i za izmenu ima O(log n). Izmeren je u istoj tabeli.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("contains(&self, ...)")}: pretraga ne menja ništa, pa je mogu raditi mnoge niti odjednom.</li>
        <li>U svom programu je dovoljno ${code("keys.binary_search(&key).is_ok()")}. Petlja je ovde ispisana da se vidi svaki korak.</li></ul>`],
    ],
    frames(input) {
      const { asks } = input, all = sorted(input.keys), f = []; let sum = 0;
      const snap = (o) => f.push({ right: `pogledano ukupno: ${sum}`, seen: [], low: 0, high: all.length, ...o });
      snap({ ask: -1, top: "na početku", hl: ["keys: Vec<i32>,"], say: `Isti ključevi, uređeni u nizu: ${all.length}. Redosled kojim su dodati ovde ne ostavlja trag.` });
      asks.forEach((q, i) => {
        let low = 0, high = all.length, hit = false; const seen = [];
        while (low < high && !hit) {
          const m = low + ((high - low) >> 1); seen.push(m); sum++;
          hit = all[m] === q;
          const last = hit || (q > all[m] ? m + 1 >= high : m <= low), wasLow = low, wasHigh = high;
          if (!hit) { if (q > all[m]) low = m + 1; else high = m; }
          if (i && !last) continue;
          const where = hit ? `To je <b>${q}</b>, posle ${count(seen.length, "poređenja", "poređenja", "poređenja")}.` : `${q} je ${q > all[m] ? "veći, pa leva" : "manji, pa desna"} strana otpada.${last ? ` Raspon je prazan: <b>${q} ne postoji</b>.` : ""}`;
          const same = asks.slice(0, i).includes(q) ? "Isti ključ je već tražen, a put je potpuno isti kao prvi put. " : "";
          snap({ ask: i, seen: [...seen], low: wasLow, high: wasHigh, hit: hit ? m : null, top: `traži se ${q}`, hl: hit ? ["if self.keys[middle] == key {"] : ["let middle = low + (high - low) / 2;", q > all[m] ? "low = middle + 1;" : "high = middle;"], say: i ? `${same}Pogledani su redom ${seen.map((j) => all[j]).join(", ")}. ${where}` : `${seen.length === 1 ? "Gleda se srednji ključ, " : "Srednji u onom što je ostalo je "}${all[m]}. ${where}` });
        }
      });
      snap({ ask: asks.length, top: "kraj", answer: answerOf(input), hl: ["pub fn contains(&self, key: i32) -> bool {"], say: `Za sve upite zajedno pogledano je ${count(sum, "polje", "polja", "polja")}. Nijedan nije mogao da potraje, i nijedan nije ubrzan time što se ponavlja.` });
      return f;
    },
    draw(f, input) {
      const all = sorted(input.keys);
      return [...top(f.top, f.right), ...all.map((key, i) => mark.cell("k" + key, 60 + i * 72, 90, 64, 40, String(key), { size: 18, sub: f.seen.includes(i) ? `${f.seen.indexOf(i) + 1}.` : "", state: f.hit === i ? "found" : f.seen.at(-1) === i ? "active" : f.seen.includes(i) ? "compare" : i < f.low || i >= f.high ? "dim" : "idle" })), ...drawAsks(input, f.ask, 200)];
    },
  };

  /** Zajednički okvir za oba stabla koja se menjaju pri pretrazi. */
  function searches(input, two, tell) {
    const t = grown(input.keys, two), f = []; let sum = 0;
    const snap = (o) => f.push({ shape: list(t.root), look: () => "idle", wires: () => "idle", right: `posećeno ukupno: ${sum}`, ...o });
    snap({ ask: -1, top: "posle dodavanja", hl: ["self.root = match self.free.pop() {"], say: `Ključevi su dodati redom ${input.keys.join(", ")}, i svaki je pri dolasku stao u koren. Visina je ${height(t.root)}. ${input.keys.every((k, i) => !i || k > input.keys[i - 1]) ? "To je lanac, a ipak je svako dodavanje bilo jeftino: gledao se samo vrh." : "Odavde kreću upiti."}` });
    input.asks.forEach((q, i) => {
      const path = pathTo(t.root, q), end = path.at(-1), hit = end.key === q, on = new Set(path.map((x) => x.key)), before = height(t.root); sum += path.length;
      const found = hit ? "" : ` Ključa ${q} nema: put se završio kod ${end.key}, pa se diže on.`;
      snap({ ask: i, look: (x) => (x.key === end.key ? (hit ? "found" : "compare") : on.has(x.key) ? "active" : "dim"), wires: (x) => (on.has(x.key) ? "active" : "idle"), top: `traži se ${q}`, hl: ["self.find(key);"], say: `Do ${hit ? `ključa ${q}` : "kraja puta"} se prolazi kroz ${nodes(path.length)}.${found}${path.length === 1 ? " Već je u korenu, pa nema šta da se diže." : ""}` });
      tell({ t, q, i, snap, path, before });
    });
    return { t, f, snap, sum: () => sum };
  }

  // ---------- 2. prosto dizanje ----------
  const simple = {
    id: "prosto", tab: "2. Prosto dizanje", name: "Prosto dizanje", file: "move_to_root", title: "Ključ stigne na vrh, a put ostane jednako dug", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Prva pomisao: nađen ključ menja mesto sa roditeljem dok ne stigne u koren. Sledeća pretraga istog ključa je jedan korak. Slika pokazuje šta se desi sa ostalima.",
    pro: "Najkraće pravilo; kad se stalno traži nekoliko istih ključeva, oni zaista budu pri vrhu", con: "Dugačak put ostane dugačak, pa niz upita može da košta O(n) po upitu, i u proseku",
    article: [
      ["Ideja", `
        <p>${concept("rotacija-stabla", "Rotacija")} zameni dete i roditelja, a redosled ključeva ostane isti. Ako se ponavlja od dna do vrha, traženi ključ završi u korenu. Svaka rotacija je zamena sa trenutnim roditeljem, i nijedna ne gleda dalje od njega.</p>`],
      ["Zašto nije dovoljno", `
        <p>Kroz lanac se traženi provuče i izađe na vrh, a svi pored kojih je prošao ostanu <b>jedan ispod drugog</b>, istim redom. Dubina im se nije smanjila; ispod korena su sada svi za jedan dublje nego što bi bili bez njega. Plaćen je dug put, a ništa nije popravljeno.</p>`],
      ["Najgori niz upita", `
        <p>Ako su ključevi dodati uzlazno, pa se traže redom od najmanjeg, svaki sledeći je tačno na dnu: ispod svih većih od sebe. Ceo krug kroz n ključeva poseti oko n² / 2 čvorova, a na kraju je stablo opet lanac i krug može da se ponovi. Test ${code("scanning_in_order")} to broji na 2.000 ključeva. Dakle, O(n) po upitu nije samo najgori pojedinačni slučaj, nego i prosek.</p>`],
      ["Kad se ne primeti", `
        <p>Ako su upiti zaista skupljeni oko nekoliko ključeva, ili sasvim nasumični, ovo radi pristojno, i u merenju se od splaya malo razlikuje. To ga čini opasnim: loš niz upita nije neobičan, to je običan obilazak po redu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("path")} je polje strukture, a ne promenljiva u funkciji. ${code("clear()")} zadržava zauzetu memoriju, pa pretraga ne traži novu.</li>
        <li>Put se čita od kraja, sa ${code("pop()")}. Zato čvorovi ne moraju da pamte roditelja.</li>
        <li>I ${code("insert")} počinje pretragom: ona u koren dovede suseda novog ključa, pa se nov čvor stavi iznad njega bez ijednog daljeg koraka.</li></ul>`],
    ],
    frames(input) {
      let told = false;
      const { f, snap, sum, t } = searches(input, false, ({ t, q, i, snap, path, before }) => {
        const n = path.length - 1; if (!n) return;
        const all = !told; told = true; let step = 0;
        const run = (key) => lift(t, key, false, (_, o) => {
          step++;
          if (!all && !o.last) return;
          const after = height(t.root);
          snap({ ask: i, look: (x) => (x.key === o.at.key ? "active" : x.key === o.up.key ? "compare" : "idle"), wires: (x) => (x.key === o.up.key && all ? "active" : "idle"), top: all ? `rotacija ${step} od ${n}` : `posle dizanja, rotacija: ${n}`, hl: ["self.rotate(up, side);"], say: o.last ? `${o.at.key} je u korenu. ${after >= before ? `Visina je bila ${before}, a sada je ${after}: <b>put nije skraćen</b>, samo je na vrhu neko drugi.` : `Visina je sa ${before} pala na ${after}.`}` : `${o.at.key} menja mesto sa roditeljem ${o.up.key}. ${step === 1 ? "Redosled sleva nadesno je isti kao pre." : step === 2 ? "Oni pored kojih je prošao i dalje vise jedan ispod drugog." : "Isti korak, nivo više."}` });
        });
        run(path.at(-1).key);
      });
      const other = total(grown(input.keys, true), input.asks, true);
      snap({ ask: input.asks.length, look: () => "seen", top: "kraj", right: `posećeno ukupno: ${sum()}`, answer: answerOf(input), hl: ["pub fn contains(&mut self, key: i32) -> bool {"], say: `Svi upiti zajedno su prošli kroz ${nodes(sum())}, a splay za iste upite kroz ${other}. Visina na kraju je ${height(t.root)}.` });
      return f;
    },
    draw: drawScene,
  };

  // ---------- 3. splay ----------
  const splay = {
    id: "splay", tab: "3. Splay tree", name: "Splay tree", file: "splay_tree", title: "Po dva nivoa odjednom, i put se prepolovi", height: HEIGHT,
    time: "O(log n) amortizovano", space: "O(n)",
    lead: "Isto pravilo, ali se u jednom koraku gledaju i roditelj i deda. Kad su sva trojica na istoj strani, prvo se okrene gornja veza. Zbog te jedne razlike dugačak put posle jednog prolaska više nije dugačak.",
    pro: "Često traženi ključevi su sami od sebe pri vrhu; O(log n) amortizovano bez ijednog dodatnog broja u čvoru", con: "I čitanje menja stablo: traži &mut self, upisuje u memoriju i ne može uporedo",
    article: [
      ["Tri koraka", `
        <ul><li><b>Zig.</b> Roditelj je koren: jedna rotacija. Dešava se najviše jednom, na kraju.</li>
        <li><b>Zig-zig.</b> Čvor i roditelj su na istoj strani: prvo se roditelj digne iznad dede, pa čvor iznad roditelja.</li>
        <li><b>Zig-zag.</b> Čvor je na jednoj strani roditelja, a roditelj na drugoj strani dede: dve rotacije oko istog čvora, i deda i roditelj mu postanu deca.</li></ul>
        <p>Zig-zag je isti kao kod prostog dizanja. Sva razlika između ova dva rešenja je redosled rotacija u zig-zig koraku.</p>`],
      ["Zašto baš tim redom", `
        <p>U zig-zig koraku ono što je ispod čvora je najdublje. Kad se prvo okrene gornja veza, i čvor i <b>oba</b> njegova podstabla se penju. Kad se prvo okrene donja, jedno od njih ostane na istoj dubini. Slika je u tabu „Dublje“.</p>
        <p>Posledica za ceo put: čvorovi sa njega završe na otprilike upola manjoj dubini. Test ${code("one_search_halves_the_chain")} od lanca visine 1.000 jednom pretragom dobije visinu 502, a prosto dizanje ostavi 1.000.</p>`],
      ["Šta znači amortizovano", `
        <p>Jedna pretraga može da prođe kroz svih n čvorova. Ali takva pretraga usput popravi stablo, i sledeća takva mora tek da se zaradi. Za m pretraga u skupu od n ključeva ukupno se poseti najviše (3 · log₂ n + 1) · m + n · log₂ n čvorova, <b>ma kakvi bili upiti i početni oblik</b>. Test ${code("amortized_bound")} to proverava i kad se kao svaki drugi upit namerno traži trenutno najdublji ključ.</p>
        <p>Više o takvom računu: ${concept("dva-steka", "red od dva steka")}, gde povremeno skupa operacija isto plaća mnogo jeftinih.</p>`],
      ["Šta čest ključ dobija", `
        <p>Put do ključa zavisi od toga koliko je <b>različitih</b> ključeva traženo otkad je on poslednji put bio u korenu, a ne od veličine skupa. Test ${code("hot_keys_stay_near_the_root")}: od 100.000 ključeva se traži deset, i put je u proseku kraći od 6 čvorova.</p>`],
      ["Ni promašaj se ne preskače", `
        <p>Kad ključ ne postoji, u koren ide poslednji posećeni. Ko to izostavi, dobije tačne odgovore, ali izgubi granicu: isti nepostojeći ključ na dnu dugačkog puta može da se traži stalno, a da se put nikad ne skrati.</p>`],
      ["Zamka: čitanje je izmena", `
        <p>${code("contains")} traži ${code("&mut self")}. Funkcija koja ima samo ${code("&SplayTree")} ne može ništa da potraži:</p>
        <pre>error[E0596]: cannot borrow \`*set\` as mutable, as it is behind a \`&\` reference</pre>
        <p>Dve niti ne mogu da čitaju uporedo, ni uz ${code("RwLock")}: svako čitanje je pisanje, pa se čeka u redu. Iz istog razloga se ključ ne može držati kao ${code("&i32")} iz stabla dok se traži drugi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("rotate")} vraća broj čvora koji je došao gore, a ko ga drži, upisuje pozivalac. U zig-zag koraku ga odmah upiše deda, pa je cela dvostruka rotacija u dva reda.</li>
        <li>${code("std::mem::take(&mut old.kids[side])")} u ${code("insert")} uzme broj deteta i na njegovom mestu ostavi 0, dakle „deteta nema“.</li>
        <li>Čvor je 12 bajtova: ključ i dva deteta. Nema ni boje, ni visine, ni važnosti.</li></ul>`],
    ],
    frames(input) {
      const told = {};
      const { f, snap, sum, t } = searches(input, true, ({ t, i, snap, path, before }) => {
        lift(t, path.at(-1).key, true, (kind, o) => {
          const first = !told[kind]; told[kind] = true;
          const hl = { zig: ["let Some(top) = self.path.pop() else {"], "zig-zig": ["if bend == side {"], "zig-zag": ["self.nodes[top as usize].kids[bend] = self.rotate(up, side);"] }[kind];
          const text = {
            zig: `<b>Zig.</b> ${o.up.key} je koren, pa ostaje samo jedna rotacija.`,
            "zig-zig": `<b>Zig-zig.</b> ${o.at.key}, ${o.up.key} i ${o.g?.key} su na istoj strani. ${first ? `Prvo se ${o.up.key} digne iznad ${o.g?.key}, pa tek onda ${o.at.key} iznad ${o.up.key}.` : "Prvo gornja veza, pa donja."}`,
            "zig-zag": `<b>Zig-zag.</b> ${o.up.key} je na jednoj strani od ${o.g?.key}, a ${o.at.key} na drugoj strani od ${o.up.key}. ${first ? `${o.at.key} se digne dvaput, i oboje mu postanu deca.` : "Oboje postaju deca."}`,
          }[kind];
          const after = height(t.root);
          snap({ ask: i, look: (x) => (x.key === o.at.key ? "active" : x.key === o.up.key || x.key === o.g?.key ? "compare" : "idle"), wires: (x) => (x.key === o.up.key || x.key === o.g?.key ? "active" : "idle"), top: `diže se ${o.at.key}: ${kind}`, hl, say: `${text}${o.last ? ` Sada je u korenu, a visina je ${before === after ? `i dalje ${after}` : `sa ${before} ${after < before ? "pala" : "porasla"} na ${after}`}.` : ""}` });
        });
      });
      const other = total(grown(input.keys, false), input.asks, false), flat = total({ root: balanced(sorted(input.keys)) }, input.asks);
      snap({ ask: input.asks.length, look: () => "seen", top: "kraj", right: `posećeno ukupno: ${sum()}`, answer: answerOf(input), hl: ["pub fn contains(&mut self, key: i32) -> bool {"], say: `Svi upiti zajedno su prošli kroz ${nodes(sum())}. Prosto dizanje: ${other}, a savršeno stablo koje se ne menja: ${flat}. ${flat < sum() ? "Na ovako malom skupu se dizanje ne isplati. Za dobitak treba velik skup u kom se stalno traže isti ključevi." : "Dizanje se ovde isplatilo."}` });
      return f;
    },
    draw: drawScene,
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj ključeva u skupu",
    layouts: [["cipf", "neravnomerno (Cipf)"], ["sesija", "deset ključeva u opticaju"], ["ravnomerno", "ravnomerno"], ["redom", "redom od najmanjeg"], ["smena", "jedan izlazi, drugi ulazi"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>; svi traženi ključevi postoje. „Cipf“: r-ti najčešći ključ se traži r puta ređe od prvog. „Deset ključeva u opticaju“: traži se jedan od deset, a posle svakih 100 pretraga jedan od njih se zameni. „Jedan izlazi, drugi ulazi“: brisanje i dodavanje nasumičnih ključeva. Medijana do 9 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svaki skup u novom procesu. Gde kolona nema broj, merenje bi trajalo predugo. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: uređen niz, a ne splay",
    verdict(bench, num) {
      const T = 10000, B = 100000, M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns == null ? "—" : ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const ratio = (a, b) => num(Math.round((a / b) * 10) / 10);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${ratio(other, mine)} puta brže` : mine / other >= 1.1 ? `${ratio(mine, other)} puta sporije` : "otprilike jednako brzo");
      const cols = [["sorted", "uređen niz"], ["move_to_root", "prosto dizanje"], ["splay_tree", "splay tree"], ["std", "BTreeSet"]], rows = compare.layouts;
      const zipf = at(bench.cipf, B), flat = at(bench.ravnomerno, B), scan = at(bench.redom, T), hot = at(bench.sesija, M), swap = at(bench.smena, B);
      const wins = rows.slice(0, 4).flatMap(([key, name]) => bench[key].filter((x) => x.splay_tree * 1.1 < x.sorted).map((x) => `„${name}“, n = ${num(x.n)} (${t(x.splay_tree)} prema ${t(x.sorted)})`));
      const beats = rows.flatMap(([key, name]) => bench[key].filter((x) => x.splay_tree * 1.1 < x.std).map((x) => `„${name}“, n = ${num(x.n)} (${t(x.splay_tree)} prema ${t(x.std)})`));
      return `<p>Skup se ovde ne menja, a pretražuje se neravnomerno. Baš za to je splay smišljen, i ipak gubi. Uređen niz garantuje O(log n) za <b>svaku</b> pretragu, a splay samo u zbiru; uz to, na ${num(B)} ključeva sa Cipfovom raspodelom niz troši ${t(zipf.sorted)}, a splay ${t(zipf.splay_tree)}. Splay ne plaća samo posećene čvorove: svaki od njih na putu do korena i <b>promeni</b>.</p>
        <table><thead><tr><th>n = ${num(B)}</th>${cols.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${rows.map(([key, name]) => `<tr><td>${name}</td>${cols.map(([k]) => `<td>${t(at(bench[key], B)[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>
        <ul><li><b>Gde izabrano gubi od splaya:</b> ${wins.length ? wins.join("; ") : "u ovom merenju ni na jednoj veličini, u pretragama, za više od desetine"}. Kad je u opticaju deset ključeva od ${num(M)}, splay radi ${versus(hot.splay_tree, hot.sorted)} od niza (${t(hot.splay_tree)} prema ${t(hot.sorted)}).</li>
        <li><b>Gde izabrano gubi kad se skup menja:</b> na ${num(B)} ključeva jedna izmena niza traje ${t(swap.sorted)}, a splaya ${t(swap.splay_tree)}. Za takav posao ipak ne treba splay, nego ${code("BTreeSet")}: ${t(swap.std)}.</li>
        <li><b>Splay prema ${code("BTreeSet")}-u:</b> ${beats.length ? `brži je samo za ${beats.join("; ")}` : "nije brži ni u jednom rasporedu za više od desetine"}.</li>
        <li><b>Ravnomerni upiti</b> su najgori za splay: ${versus(flat.splay_tree, flat.sorted)} od niza (${t(flat.splay_tree)} prema ${t(flat.sorted)}). Dizanje se tada plaća svaki put, a isti ključ se skoro nikad ne ponovi.</li>
        <li><b>Prosto dizanje</b> je u ravnomernom i Cipfovom rasporedu ${flat.move_to_root < flat.splay_tree && zipf.move_to_root < zipf.splay_tree ? "čak i brže od splaya, jer mu je korak jednostavniji" : "blizu splaya"}. A onda dođe običan obilazak redom: na ${num(T)} ključeva ${t(scan.move_to_root)} po pretrazi, prema ${t(scan.splay_tree)} u splayu. Zato se ne uzima.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Broj posećenih čvorova i vreme ovde ne govore isto. U rasporedu sa deset ključeva u opticaju splay poseti nekoliko čvorova, a niz uvek oko log₂ n polja. Ipak je na malom skupu niz bar jednako brz: njegova polja se samo čitaju, a splay u svakom čvoru sa puta upiše i nove veze.</p>
        <p>U rasporedu „redom“ se vidi čemu služi zig-zig. Prosto dizanje raste srazmerno skupu, a splay ostaje blizu niza dok skup staje u brzu memoriju.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>posao</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>skup se napravi jednom, pa se samo pita</td><td>uređen ${code("Vec")} i ${code("binary_search")}</td></tr>
        <tr><td>skup se menja</td><td>${code("BTreeSet")}</td></tr>
        <tr><td>treba samo „ima ili nema“, bez redosleda</td><td>${code("HashSet")}, vidi ${page("data_structures/hash_map", "Hash map")}</td></tr>
        <tr><td>nekoliko ključeva čini skoro sve upite</td><td>mali keš ispred: ${page("data_structures/lru_cache", "LRU cache")}</td></tr>
        <tr><td>skup se stalno seče i lepi, a upiti idu blizu prethodnih</td><td>splay, ili ${page("data_structures/treap", "treap")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>uređen niz</th><th>prosto dizanje</th><th>splay tree</th></tr></thead><tbody>
        <tr><td>više niti čita uporedo</td><td>radi, dovoljno je ${code("&self")}</td><td>samo jedna po jedna</td><td>samo jedna po jedna</td></tr>
        <tr><td>dodavanje i brisanje su česti</td><td>O(n)</td><td>O(n), i u proseku</td><td>O(log n) amortizovano</td></tr>
        <tr><td>podeli skup po ključu</td><td>${code("split_off")}, kopira rep</td><td>digni ključ, pa iseci jednu vezu</td><td>digni ključ, pa iseci jednu vezu</td></tr>
        <tr><td>svaki odgovor mora da stigne na vreme</td><td>radi</td><td>ne može</td><td>ne može: jedna pretraga sme da traje O(n)</td></tr>
        <tr><td>k-ti po redu</td><td>jedno čitanje</td><td>veličina po čvoru, i u rotaciji</td><td>veličina po čvoru, i u rotaciji</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Splay odozgo naniže.</b> Stablo se preslaže već u silasku, pa put ne mora da se pamti. Ima istu amortizovanu granicu. Nije mereno ovde.</li>
        <li><b>Dizanje samo ponekad</b>, na primer na svaku desetu pretragu ili samo kad je put predugačak. Upisa je manje, ali se stablo sporije prilagođava. Nije mereno ovde.</li>
        <li><b>Optimalno stablo za poznate učestanosti.</b> Može se izračunati ${concept("dinamicko-programiranje", "dinamičkim programiranjem")} kad se učestanosti znaju i ne menjaju. Ovde se ne znaju.</li>
        <li><b>${page("data_structures/red_black_tree", "Red-black tree")}</b>: garantuje visinu, a učestanost ne vidi, kao ni niz.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const G = (n, kids) => ({ n, kids });
  const leaf = (n) => G(n, []);
  const SHAPES = {
    before: G("30", [G("20", [G("10", [leaf("A"), leaf("B")]), leaf("C")]), leaf("D")]),
    mid: G("20", [G("10", [leaf("A"), leaf("B")]), G("30", [leaf("C"), leaf("D")])]),
    splay: G("10", [leaf("A"), G("20", [leaf("B"), G("30", [leaf("C"), leaf("D")])])]),
    midSimple: G("30", [G("10", [leaf("A"), G("20", [leaf("B"), leaf("C")])]), leaf("D")]),
    simple: G("10", [leaf("A"), G("30", [G("20", [leaf("B"), leaf("C")]), leaf("D")])]),
  };
  const ORDER = ["A", "10", "B", "20", "C", "30", "D"];
  const SCAN = Array.from({ length: 12 }, (_, i) => (i + 1) * 5);
  const scanCosts = (two) => { const t = grown(SCAN, two); return SCAN.map((q) => { const c = pathTo(t.root, q).length; lift(t, q, two); return c; }); };
  const figures = {
    "Zašto prvo gornja veza": {
      label: "Tri čvora na istoj strani; A, B, C i D su cela podstabla", height: 330,
      frames: () => [
        { s: "before", say: "Čvor 10 treba da se popne iznad 20 i 30. Najdublje su njegova podstabla A i B, na dubini 3: kroz njih je prošao dugačak put." },
        { s: "midSimple", look: ["10", "20"], say: "<b>Prosto dizanje</b> prvo okrene donju vezu: 10 se popne iznad 20. Podstablo A se popelo, a B je ostalo na dubini 3, sada ispod 20." },
        { s: "simple", look: ["10", "30"], deep: ["B", "C"], say: "Zatim i gornju: 10 je na vrhu. Ali <b>B je i dalje na dubini 3</b>, a tamo je i C. Od dva podstabla sa dugačkog puta popelo se samo jedno." },
        { s: "before", again: true, say: "Ponovo isti početak, a sada <b>zig-zig</b>." },
        { s: "mid", look: ["20", "30"], say: "Prvo se okrene gornja veza: 20 se popne iznad 30. Sa njim su se za jedan popeli i 10, i A, i B." },
        { s: "splay", look: ["10", "20"], good: ["A", "B"], say: "Zatim donja: 10 je na vrhu. Sada je A na dubini 1, a B na dubini 2. <b>Popela su se oba</b>, a sišla su C i D, koji nisu bili na putu. Isto se ponovi na svaka dva nivoa puta, i zato se dugačak put prepolovi." },
      ],
      draw(f) {
        const out = [], x = (n) => 80 + ORDER.indexOf(n) * 100, y = (d) => 50 + d * 72;
        const go = (g, d, up) => {
          const isLeaf = !g.kids.length;
          if (up) out.push(mark.link("w" + g.n, x(up.n), y(d - 1) + 32, x(g.n), y(d), { state: f.look?.includes(g.n) && f.look.includes(up.n) ? "active" : "idle" }));
          out.push(mark.cell("k" + g.n, x(g.n) - 26, y(d), 52, 32, g.n, { size: 16, state: f.deep?.includes(g.n) ? "compare" : f.good?.includes(g.n) ? "found" : f.look?.includes(g.n) ? "active" : isLeaf ? "seen" : "idle" }));
          if (isLeaf) out.push(label("d" + g.n, x(g.n), y(d) + 50, `dubina ${d}`, { size: 12, anchor: "middle" }));
          for (const k of g.kids) go(k, d + 1, g);
        };
        go(SHAPES[f.s], 0, null);
        return [...top({ before: "pre dizanja", mid: "zig-zig, prva rotacija", splay: "zig-zig, gotovo", midSimple: "prosto dizanje, prva rotacija", simple: "prosto dizanje, gotovo" }[f.s], f.again ? "drugi način" : ""), ...out];
      },
    },
    "Dug put se plaća jednom": {
      label: "Dvanaest ključeva dodatih uzlazno, pa traženih redom", height: 300,
      frames() {
        const a = scanCosts(false), b = scanCosts(true), sum = (x, n) => x.slice(0, n).reduce((p, c) => p + c, 0);
        return [
          { a, b, n: 1, say: `Stablo je na početku lanac, a traži se ključ sa dna. Oba načina prođu kroz svih ${a[0]} čvorova.` },
          { a, b, n: 2, say: `Drugi ključ: prosto dizanje opet ${a[1]}, a splay ${b[1]}. Prvi prolaz je kod splaya prepolovio lanac.` },
          { a, b, n: 5, say: `Posle pet ključeva: ${sum(a, 5)} prema ${sum(b, 5)}. Splay povremeno ima i skuplji upit, ali posle svakog takvog stablo bude niže.` },
          { a, b, n: 12, say: `Ceo krug: <b>${sum(a, 12)}</b> prema <b>${sum(b, 12)}</b>. Kod prostog dizanja zbir raste sa kvadratom broja ključeva, a kod splaya srazmerno njemu: test na 2.000 ključeva daje više od dva miliona čvorova prema manje od dvanaest hiljada.` },
        ];
      },
      draw(f) {
        const sum = (x) => x.slice(0, f.n).reduce((p, c) => p + c, 0);
        const bars = (key, vals, base, state) => vals.map((v, i) => [v, i]).filter(([, i]) => i < f.n).flatMap(([v, i]) => [mark.cell(key + i, 170 + i * 46, base - v * 7, 34, v * 7, "", { state }), mark.text(key + "t" + i, 187 + i * 46, base + 16, String(v), { size: 12, anchor: "middle" })]);
        return [label("la", 8, 100, "prosto dizanje"), strong("sa", 8, 122, `ukupno ${sum(f.a)}`), ...bars("a", f.a, 124, "compare"), label("lb", 8, 236, "splay"), strong("sb", 8, 258, `ukupno ${sum(f.b)}`), ...bars("b", f.b, 260, "found")];
      },
    },
  };
  const deep = {
    title: "Splay tree: oblik kao pamćenje", figures,
    article: [
      ["Čemu služi", `
        <p>Za uređen skup u kom se upiti <b>drže zajedno</b>: isti ključ se traži više puta, ili se posle jednog traži njegov sused. Tada se stablo samo preuredi oko mesta na kom se trenutno radi. Uz to ume da se seče i lepi, pa se koristi i kao pomoćna struktura unutar drugih algoritama, gde je bitan ukupan broj koraka, a ne pojedinačna pretraga.</p>`],
      ["Zašto prvo gornja veza", `
        <p>Oba načina u zig-zig položaju urade po dve rotacije i dignu isti čvor na isto mesto. Razlikuje se samo ono što ostane ispod. Pravilo za pamćenje: ono što je bilo najdublje treba da se popne <b>celo</b>, a ne samo sa jednom polovinom.</p>`],
      ["Dug put se plaća jednom", `
        <p>Splay dozvoljava skup upit, ali ne dozvoljava dva ista zaredom. Tačan dokaz svakom čvoru dodeli log₂ veličine njegovog podstabla i sabere ih: to je dug zapisan u obliku. Lanac ima velik zbir, nisko stablo mali. Dugačak prolaz smanji zbir skoro za onoliko koliko je i koštao, pa se stvarna cena i promena zbira zajedno drže ispod 3 · log₂ n + 1.</p>`],
      ["Šta se dokazano zna", `
        <ul><li>Na dovoljno dugom nizu upita je, do na stalan činilac, bar jednako dobar kao savršeno stablo.</li>
        <li>Ako su učestanosti stalne, a svaki ključ se traži bar jednom, dobar je, opet do na stalan činilac, kao najbolje nepokretno stablo za njih, iako te učestanosti ne zna.</li>
        <li>Obilazak svih ključeva redom košta O(n) ukupno, ma kakav bio početni oblik.</li></ul>
        <p>Sleator i Tarjan su strukturu objavili 1985. godine, u radu „Self-adjusting binary search trees“. Tamo su postavili i pretpostavku da nijedno stablo koje se menja rotacijama ne može da bude više nego stalan broj puta bolje, ni na jednom nizu upita.</p>
        <p>Sve to broji posećene čvorove. U nanosekundama „stalan činilac“ ume da presudi, i u ovom merenju presudi protiv splaya.</p>`],
      ["Analogija", `
        <p>Papiri na stolu. Ko uzme papir sa dna gomile, vrati ga na vrh, i posle nedelju dana je na vrhu ono sa čime se zaista radi, bez ijedne nalepnice. Kad drugi treba da pogleda isti sto, vidi se i mana: ni samo čitanje ne ostavlja gomilu istom, pa ne mogu dvoje da čitaju odjednom.</p>`],
      ["Kako se implementira", `
        <ol><li>Napiši ${code("rotate")} koji vraća ko je došao gore, a vezu odozgo ostavi pozivaocu.</li>
        <li>Zapamti put pri silasku, pa ga čitaj od kraja po dva čvora.</li>
        <li>Diži i kad ključ nije nađen: poslednjeg posećenog.</li>
        <li>Dodavanje i brisanje izvedi iz pretrage. Posle nje je sused u korenu, i ostaje jedna izmena veze.</li>
        <li>Testiraj i <b>broj posećenih čvorova</b>. Sa pogrešnim redosledom u zig-zig koraku svi odgovori su i dalje tačni, samo je struktura postala prosto dizanje.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> prilagođava se bez brojača i bez podešavanja, i kad se navike usput promene.</li>
        <li><b>Za:</b> čvor nema nijedan dodatni broj, a ${code("insert")}, ${code("remove")} i sečenje su po nekoliko redova.</li>
        <li><b>Protiv:</b> svaka pretraga upisuje, i to baš u čvorove pri vrhu, koje svi koriste.</li>
        <li><b>Protiv:</b> granica važi samo za zbir. Jedna pretraga sme da prođe kroz celo stablo, pa nije za posao sa rokom.</li></ul>`],
      ["Veze sa drugim strukturama", `
        <ul><li><b>${page("data_structures/lru_cache", "LRU cache")}</b>: isto pravilo, skoro traženi ide na početak, ali bez redosleda po ključu.</li>
        <li><b>${page("data_structures/treap", "Treap")}</b>: iste operacije sečenja, a oblik ne zavisi od upita, pa je čitanje samo čitanje.</li>
        <li><b>${page("data_structures/red_black_tree", "Red-black tree")}</b>: granica za svaku operaciju posebno, uz bit boje u čvoru.</li>
        <li><b>${page("data_structures/union_find", "Union-Find")}</b>: i tamo pretraga usput skraćuje put, i granica važi samo za zbir.</li></ul>`],
    ],
  };

  LC.start({
    title: "Splay tree", group: "Ordered sets", home: "data_structures/index.html", strict: true, date: "2026-12-30",
    summary: "Stablo pretrage koje traženi ključ podigne u koren, po dva nivoa odjednom, pa su česti ključevi blizu vrha. Uz merenje koje pokazuje kad to ipak ne pobeđuje običan uređen niz.",
    input: {
      fields: [{ id: "keys", label: "ključevi, redom dodavanja", size: 30 }, { id: "asks", label: "upiti", size: 20 }],
      presets: [
        { label: "Lanac, a traži se sa dna", values: { keys: "10 20 30 40 50 60 70 80 90", asks: "10 10 20 10 85" } },
        { label: "Izmešano, jedan ključ stalno", values: { keys: "50 20 80 10 30 70 90 60", asks: "30 30 70 30 30" } },
        { label: "Redom od najmanjeg", values: { keys: "10 20 30 40 50 60 70", asks: "10 20 30 40 50 60" } },
        { label: "Traži se ono čega nema", values: { keys: "10 20 30 40 50 60 70 80", asks: "80 5 5 45" } },
        { label: "Mali skup", values: { keys: "20 10 30", asks: "10 30 10" } },
      ],
      parse(v) {
        const read = (text, what) => text.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s) || Number(s) < 1) throw new Error(`${what} su celi brojevi od 1 do 99.`); return Number(s); });
        const keys = read(v.keys, "Ključevi"), asks = read(v.asks, "Upiti");
        if (new Set(keys).size !== keys.length) throw new Error("Isti ključ se dodaje samo jednom.");
        if (keys.length < 3 || keys.length > 9) throw new Error("Za prikaz treba od 3 do 9 ključeva.");
        if (asks.length < 2 || asks.length > 6) throw new Error("Za prikaz treba od 2 do 6 upita.");
        if (!asks.some((q) => keys.includes(q))) throw new Error("Bar jedan traženi ključ treba da postoji.");
        return { keys, asks };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), pool = new Set(), want = 3 + below(7);
        while (pool.size < want) pool.add(1 + below(99));
        let keys = [...pool]; const order = rnd(); if (order < 0.3) keys = sorted(keys); else if (order < 0.5) keys = sorted(keys).reverse();
        const asks = [keys[below(want)]], len = 2 + below(5);
        while (asks.length < len) asks.push(rnd() < 0.3 ? asks[below(asks.length)] : rnd() < 0.8 ? keys[below(want)] : 1 + below(99));
        return { keys, asks };
      },
      /** Nezavisno od scena: broj je u skupu ako je u spisku ključeva. */
      valid: ({ keys, asks }, ans) => { const has = new Set(keys); return ans === asks.map((q) => `${q} ${has.has(q) ? "ima" : "nema"}`).join(", "); },
    },
    scenes: [task, vec, simple, splay],
    compare,
    deep,
  });
})();
