// Course Schedule: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const pairs = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const path = (xs) => xs.join(" → ");

  // ---------- graf ----------
  // Par [a, b] znači da b ide pre a, pa je strelica svuda [b, a]: od ranijeg ka kasnijem.
  const MAX_N = 8, MAX_E = 10, SIZE = 40;
  const arrowsOf = (input) => input.pairs.map(([a, b]) => [b, a]);
  const name = ([b, a]) => `${b}>${a}`;
  const unlocks = (input) => { const out = Array.from({ length: input.n }, () => []); for (const [b, a] of arrowsOf(input)) out[b].push(a); return out; };
  const needs = (input) => { const out = Array.from({ length: input.n }, () => []); for (const [b, a] of arrowsOf(input)) out[a].push(b); return out; };

  /** Koliko je raspored loš: strelica kroz tuđi krug, ukrštanja, strelice nalevo, dužina. */
  function cost(at, arrows) {
    let sum = 0;
    const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    arrows.forEach(([b, a], i) => {
      const p = at[b], q = at[a], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
      sum += len / 60 + (dx <= 0 ? 14 : 0);
      at.forEach((c, v) => {
        if (v === a || v === b) return;
        const t = Math.max(0, Math.min(1, ((c[0] - p[0]) * dx + (c[1] - p[1]) * dy) / (len * len)));
        if (Math.hypot(p[0] + t * dx - c[0], p[1] + t * dy - c[1]) < 32) sum += 1000;
      });
      for (const [d, c] of arrows.slice(i + 1)) {
        if ([d, c].includes(a) || [d, c].includes(b)) continue;
        if (side(p, q, at[d]) !== side(p, q, at[c]) && side(at[d], at[c], p) !== side(at[d], at[c], q)) sum += 25;
      }
    });
    return sum;
  }
  /** Mesta čvorova: od reda po dubini, pa nasumične zamene dok se raspored popravlja. Isti ulaz uvek daje istu sliku. */
  const placed = new Map();
  function place(input) {
    const id = JSON.stringify(input);
    if (placed.has(id)) return placed.get(id);
    const { n } = input, arrows = arrowsOf(input).filter(([b, a]) => a !== b), spots = [];
    for (let c = 0; c < 7; c++) for (let r = 0; r < 4; r++) spots.push([70 + c * 103, 48 + r * 58 + (c % 2) * 29]);
    const depth = Array(n).fill(0);
    for (let k = 0; k < Math.min(n, 6); k++) for (const [b, a] of arrows) depth[a] = Math.min(6, Math.max(depth[a], depth[b] + 1));
    let seed = 7, best = null, low = Infinity;
    const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
    for (let round = 0; round < 2; round++) {
      const taken = Array(spots.length).fill(-1), where = [];
      for (let v = 0; v < n; v++) { let s = depth[v] * 4 + (round ? rnd(4) : 1); while (taken[s] >= 0) s = (s + 1) % spots.length; taken[s] = v; where[v] = s; }
      const score = () => cost(where.map((s) => spots[s]), arrows) + where.reduce((sum, s) => sum + Math.abs(spots[s][1] - 150) / 400 + Math.abs(spots[s][0] - 379) / 900, 0);
      let now = score();
      for (let k = 0; k < 450; k++) {
        const v = rnd(n), s = rnd(spots.length), old = where[v], other = taken[s];
        if (s === old) continue;
        const move = (x, y) => { taken[old] = x; taken[s] = y; if (x >= 0) where[x] = old; where[y] = s; };
        move(other, v);
        const next = score();
        if (next <= now) now = next; else { taken[old] = v; taken[s] = other; where[v] = old; if (other >= 0) where[other] = s; }
      }
      if (now < low) { low = now; best = where.map((s) => spots[s]); }
    }
    // Krug kao krajnja mera: kod osam temena nijedna tetiva ne prolazi kroz treće.
    if (low >= 1000) best = best.map((_, v) => [W / 2 + 108 * Math.cos((2 * Math.PI * v) / n), 155 + 108 * Math.sin((2 * Math.PI * v) / n)]);
    const xs = best.map((p) => p[0]), shift = W / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
    best = best.map(([x, y]) => [x + shift, y]);
    placed.set(id, best);
    return best;
  }
  /** Graf. `st[v]` je stanje čvora, `es["b>a"]` stanje strelice (null je krije). */
  function graph(input, st = {}, es = {}, rest = "idle") {
    const at = place(input), arrows = arrowsOf(input), has = new Set(arrows.map(name)), out = [];
    for (const e of arrows) {
      const [b, a] = e, state = name(e) in es ? es[name(e)] : rest;
      if (state == null) continue;
      if (a === b) { out.push(mark.arc("l" + a, at[a][0] - 10, at[a][0] + 10, at[a][1] - 19, { lift: 20, state })); continue; }
      const [x1, y1] = at[b], [x2, y2] = at[a], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      // Dva predmeta koja čekaju jedan drugog: dve uporedne strelice, a ne jedna preko druge.
      const s = has.has(`${a}>${b}`) ? 7 : 0, r = Math.sqrt(23 * 23 - s * s);
      out.push(mark.link("e" + name(e), x1 + ux * r - uy * s, y1 + uy * r + ux * s, x2 - ux * r - uy * s, y2 - uy * r + ux * s, { arrow: true, state }));
    }
    at.forEach(([x, y], v) => out.push(mark.cell("n" + v, x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, v, { round: true, size: 18, state: st[v] ?? "idle" })));
    return out;
  }
  const all = (xs, state) => Object.fromEntries(xs.map((v) => [v, state]));
  /** Strelice uzastopnih predmeta u putu. */
  const along = (xs, state) => Object.fromEntries(xs.slice(1).map((a, i) => [name([xs[i], a]), state]));
  /** Red polja sa natpisom levo. `key` polja je predmet, pa se isto polje seli kroz kadrove. */
  function strip(key, y, label, items, empty = "prazno") {
    const x0 = 250;
    return [mark.text("t" + key, x0 - 16, y + 22, label, { anchor: "end", cls: "label", size: 14 }),
      ...(items.length ? items.map(({ v, state, id = v }, i) => mark.cell(key + id, x0 + i * 48, y, 42, 32, v, { size: 16, state: state ?? "idle" })) : [mark.text("x" + key, x0, y + 21, empty, { cls: "label", size: 13 })])];
  }

  // ---------- račun, nezavisan od scena ----------
  /** Broj ispravnih redosleda: za svaki skup već položenih, na koliko se načina do njega stiže. Nula znači krug. */
  function countOrders({ n, pairs }) {
    const ways = Array(1 << n).fill(0);
    ways[0] = 1;
    for (let set = 0; set < 1 << n; set++) for (let c = 0; c < n; c++) if (!(set >> c & 1) && pairs.every(([a, b]) => a !== c || set >> b & 1)) ways[set | 1 << c] += ways[set];
    return ways.at(-1);
  }
  /** Predmeti koji su zaista u nekom krugu: od njih se strelicama stiže nazad do njih. */
  function onCycle(input) {
    const next = unlocks(input), out = [];
    for (let v = 0; v < input.n; v++) { const seen = new Set(), todo = [v]; while (todo.length) for (const a of next[todo.pop()]) if (!seen.has(a)) { seen.add(a); todo.push(a); } if (seen.has(v)) out.push(v); }
    return out;
  }
  const parseInput = (q, selfAllowed) => {
    const n = Number(q.n.trim()), text = q.pairs.trim();
    if (!Number.isInteger(n) || n < 1 || n > MAX_N) throw new Error(`broj predmeta: ceo broj od 1 do ${MAX_N}.`);
    if (!/^\[?\s*(\[\s*\d+\s*,\s*\d+\s*\][\s,]*)*\]?$/.test(text)) throw new Error("parovi: piši ih kao [1,0] [2,0]. Par [1,0] znači da 0 ide pre 1.");
    const list = [...text.matchAll(/(\d+)\s*,\s*(\d+)\s*\]/g)].map((m) => [Number(m[1]), Number(m[2])]);
    if (list.some((p) => p.some((v) => v >= n))) throw new Error(`parovi: predmeti su od 0 do ${n - 1}.`);
    if (!selfAllowed && list.some(([a, b]) => a === b)) throw new Error("parovi: predmet ne može da čeka samog sebe.");
    if (new Set(list.map(String)).size !== list.length) throw new Error("parovi: isti par je naveden dvaput.");
    if (list.length > MAX_E) throw new Error(`parovi: za prikaz ih treba najviše ${MAX_E}.`);
    return { n, pairs: list };
  };
  const randomInput = (rnd, self) => {
    const n = 1 + Math.floor(rnd() * MAX_N), list = new Map(), tries = Math.floor(rnd() * (MAX_E + 1)), forward = rnd() < 0.5;
    for (let i = 0; i < tries; i++) {
      let a = Math.floor(rnd() * n), b = Math.floor(rnd() * n);
      if (a === b && !(self && rnd() < 0.3)) continue;
      if (forward && a < b) [a, b] = [b, a];
      list.set(`${a},${b}`, [a, b]);
    }
    return { n, pairs: [...list.values()] };
  };

  // ---------- zadatak ----------
  /** Hod unazad: od predmeta ka nekome koga čeka, dok se može ili dok se neko ne ponovi. */
  function walkBack(v, need, left) {
    const way = [v];
    for (;;) {
      const b = need[way.at(-1)].find((x) => left.has(x));
      if (b == null) return { way, free: true };
      if (way.includes(b)) return { way: [...way, b], free: false };
      way.push(b);
    }
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko može prvi", height: 350,
    lead: "Ima n predmeta. Par [a, b] znači da se b mora položiti pre a. Pitanje je samo da li se svi mogu položiti, a ne i kojim redom.",
    frames(input) {
      const { n } = input, need = needs(input), cycle = onCycle(input), f = [], left = new Set(Array(n).keys());
      const snap = (o) => f.push({ st: {}, es: {}, ...o });
      if (input.pairs.length) {
        const [a, b] = input.pairs[0];
        snap({ rest: null, es: { [name([b, a])]: "active" }, st: a === b ? { [a]: "active" } : { [b]: "found", [a]: "compare" }, say: `Par [${a}, ${b}] se čita <b>zdesna nalevo</b>: ${a === b ? `predmet ${a} čeka samog sebe, i to već znači da odgovor mora biti „ne“.` : `prvo ${b}, pa tek onda ${a}. Strelica zato ide ${b} → ${a}, od ranijeg ka kasnijem. Ko par pročita sleva, dobije sve strelice naopako.`}` });
      }
      snap({ say: input.pairs.length ? `Svih ${n} predmeta i ${pairs(input.pairs.length)}. Predmet može da se položi kad su položeni svi iz kojih strelica ulazi u njega.` : `Predmeta je ${n}, a uslova nema.` });
      const walks = (free) => [...left].map((v) => walkBack(v, need, left)).filter((w) => w.free === free).sort((x, y) => y.way.length - x.way.length)[0];
      const down = walks(true);
      if (down?.way.length > 1) {
        const end = down.way.at(-1);
        snap({ st: { ...all(down.way, "active"), [end]: "found" }, es: along([...down.way].reverse(), "active"), label: `unazad od ${down.way[0]}`, row: down.way.map((v) => ({ v, state: v === end ? "found" : "active" })), say: `Ko može prvi? Kreni od predmeta ${down.way[0]} i idi <b>unazad</b>, ka nekome koga čeka: ${down.way.join(", ")}. Predmet ${end} ne čeka nikoga, i tu hod staje. On može prvi.` });
      }
      const order = [];
      for (let v; (v = [...left].find((c) => !need[c].some((b) => left.has(b)))) != null;) { left.delete(v); order.push(v); }
      const taken = all(order, "found"), gone = Object.fromEntries(arrowsOf(input).filter(([b]) => !left.has(b)).map((e) => [name(e), "ghost"]));
      if (!left.size) {
        snap({ st: taken, es: gone, label: "položeni redom", row: order.map((v) => ({ v, state: "found" })), answer: true, say: input.pairs.length ? `Položen predmet se skloni zajedno sa svojim strelicama, i na ostatku važi isto: opet neko ne čeka nikoga. Tako redom odu svi, pa je odgovor <b>da</b>.` : `Niko nikoga ne čeka, pa svaki redosled može. Odgovor je <b>da</b>.` });
        return f;
      }
      if (order.length) snap({ st: taken, es: gone, label: "položeni redom", row: order.map((v) => ({ v, state: "found" })), say: `Položen predmet se skloni zajedno sa svojim strelicama, pa se traži sledeći koji više nikoga ne čeka. Tako ${order.length === 1 ? "ode" : "odu"} ${join(order)}. Ostaju ${join([...left])}, i svaki od njih još nekoga čeka.` });
      const { way } = walks(false), again = way.at(-1), ring = way.slice(way.indexOf(again));
      snap({ st: { ...taken, ...all(way, "active") }, es: { ...gone, ...along([...way].reverse(), "active") }, label: `unazad od ${way[0]}`, row: way.map((v, i) => ({ v, id: i === way.length - 1 ? "again" : v, state: v === again ? "compare" : "active" })), say: `Isti hod unazad, od predmeta ${way[0]}: ${way.join(", ")}. ${ring.length === 2 ? `Predmet ${again} čeka samog sebe` : `Predmet ${again} se <b>ponovio</b>`}, pa se odavde hoda u krug zauvek. U tom krugu niko ne može prvi: ko god krene, mora da čeka onog pre sebe.` });
      const waiters = [...left].filter((v) => !cycle.includes(v));
      snap({ st: { ...taken, ...all([...left], "seen"), ...all(cycle, "compare") }, es: { ...gone, ...Object.fromEntries(arrowsOf(input).filter((e) => e.every((v) => cycle.includes(v))).map((e) => [name(e), "compare"])) }, label: "u krugu", row: cycle.map((v) => ({ v, state: "compare" })), answer: false, say: `Odgovor je <b>ne</b>. ${waiters.length ? `Primeti da ${waiters.length === 1 ? `predmet ${waiters[0]} nije ni u kakvom krugu, a ni on ne može da se položi: čeka` : `predmeti ${join(waiters)} nisu ni u kakvom krugu, a ni oni ne mogu da se polože: čekaju`} nekoga ko jeste.` : "Dovoljan je jedan krug, ma koliko ostalih predmeta bilo u redu."}` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, f.es, f.rest === null ? null : "idle"), ...(f.row ? strip("w", 296, f.label, f.row) : [])],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>numCourses = 2, prerequisites = [[1,0]]          -> true
numCourses = 2, prerequisites = [[1,0],[0,1]]    -> false</pre>
        <p>U prvom se položi 0, pa 1. U drugom 1 čeka 0, a 0 čeka 1.</p>`],
      ["Pitanje je: ima li kruga", `
        <p>Predmeti su čvorovi usmerenog ${concept("graf", "grafa")}, a svaki par je jedna strelica. Svi se mogu položiti <b>tačno onda kad nema kruga</b>. To su dve tvrdnje, i obe se vide na slici:</p>
        <ul><li><b>Ima kruga, pa ne može.</b> Od predmeta u krugu jedan bi morao da bude položen prvi. Ali i on čeka onog pre sebe, a taj je isto u krugu i još nije položen.</li>
        <li><b>Nema kruga, pa može.</b> Hod unazad nikad ne naiđe na isti predmet dvaput, pa posle najviše n − 1 koraka mora da stane. Staje na predmetu koji ne čeka nikoga. On se položi i skloni, a graf sa jednim predmetom manje i dalje nema krug. Isto se ponavlja do poslednjeg.</li></ul>`],
      ["Dva puta nisu krug", `
        <p>U početnom primeru se od 0 do 3 stiže na dva načina, preko 1 i preko 2. Takav oblik se zove dijamant. Bez obzira na smer izgleda kao krug, ali idući strelicama se nikad ne vrati na početak. Rešenja koja mešaju „već sam bio ovde“ sa „vrteo sam se u krug“ greše baš na ovom obliku.</p>`],
      ["Zamke", `
        <ul><li><b>Smer para.</b> Prvi u paru je onaj koji čeka. Kod ovog zadatka obrnut smer ne kvari odgovor, jer krug ostaje krug kad se sve strelice okrenu. Zato se greška ovde ne primeti, a na zadatku ${problem("0210", "course_schedule_2", "Course Schedule II")} daje redosled naopako.</li>
        <li><b>Graf iz više delova.</b> Od predmeta 0 se u početnom primeru ne stiže do kruga. Mora da se proveri svaki deo.</li>
        <li><b>Predmet bez ijednog para</b> i dalje postoji, i uvek može da se položi.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Predmeta je od 1 do 2.000, a parova od 0 do 5.000.</li>
        <li>Svi parovi su različiti. Nije rečeno da a i b moraju da budu različiti, pa rešenja ovde podnose i par [a, a]: predmet koji čeka sebe je krug od jednog člana.</li></ul>`],
    ],
  };

  // ---------- 1. od svakog traži sebe ----------
  const selfSearch = {
    id: "trazi-sebe", tab: "1. Traži sebe", name: "Traži sebe", file: "self_search", title: "Od svakog predmeta probaj da se vratiš na njega", height: 390,
    time: "O(n · (n + e))", space: "O(n + e)",
    lead: "Predmet je u krugu ako se od njega, idući strelicama, stiže nazad do njega. To se proveri pravo po definiciji: jedna pretraga od svakog predmeta.",
    pro: "Neposredno proverava definiciju kruga, bez ikakvog dokaza u pozadini", con: "Isti delovi grafa se obilaze iznova od svakog početka",
    why: [["Prednost", "Kad nađe krug, tačno zna jedan predmet koji je u njemu."], ["Mana", "Na lancu od 2.000 predmeta pređe oko dva miliona koraka, a predmeta je dve hiljade."]],
    frames(input) {
      const { n } = input, next = unlocks(input), f = [];
      let looks = 0, diamond = false, repeated = false;
      const snap = (o) => f.push({ st: {}, es: {}, stack: [], looks, ...o });
      snap({ hl: ["let mut unlocks: Vec<Vec<usize>> = vec![Vec::new(); n];"], say: `Strelica b → a znači „b otključava a“. Za svaki predmet se napravi spisak onih koje otključava, i po njemu se hoda.` });
      for (let origin = 0; origin < n; origin++) {
        const seen = new Set(), stack = [origin];
        while (stack.length) {
          const b = stack.pop(), added = [], twice = [], first = !looks;
          looks++;
          const back = next[b].indexOf(origin);
          for (const a of back < 0 ? next[b] : next[b].slice(0, back)) if (seen.has(a)) twice.push(a); else { seen.add(a); stack.push(a); added.push(a); }
          const st = { ...all([...seen], "seen"), ...all(stack, "compare"), [origin]: "found", ...(b !== origin ? { [b]: "active" } : {}) }, es = Object.fromEntries(next[b].map((a) => [name([b, a]), "active"]));
          if (back >= 0) {
            snap({ st: { ...st, [origin]: "compare" }, es: { [name([b, origin])]: "compare" }, origin, stack: [...stack], answer: false, hl: ["if a == origin {", "return false;"], say: b === origin ? `Strelica iz ${b} vodi pravo u ${b}: predmet čeka samog sebe. Odgovor je <b>ne</b>.` : `Strelica ${b} → ${origin} vodi <b>na polazni predmet</b>. Od ${origin} se stiglo nazad do ${origin}, dakle ${origin} čeka samog sebe preko drugih. Krug postoji, odgovor je <b>ne</b>.` });
            return f;
          }
          let say = b === origin ? (first ? `Polazi se od predmeta ${origin}, i pitanje je da li se strelicama može vratiti na njega. ` : `Nova pretraga, sada od ${origin}. ${repeated || !next[b].length ? "" : "Ono što je ranije viđeno se zaboravlja, jer je odgovaralo na drugo pitanje. "}`) : `Sa steka silazi ${b}. `;
          if (b === origin && !first && next[b].length) repeated = true;
          say += added.length ? (added.length === 1 ? `Strelica vodi u ${added[0]}, koji ide na stek.` : `Strelice vode u ${join(added)}, i oni idu na stek.`) : next[b].length && twice.length ? "" : `Iz njega ne izlazi nijedna strelica.`;
          if (twice.length) { say += ` ${join(twice)} ${twice.length === 1 ? "je već viđen" : "su već viđeni"} u ovoj pretrazi. ${diamond ? "Nije krug." : `<b>To nije krug</b>: do njega samo vode dva puta. Krug je isključivo povratak na ${origin}.`}`; diamond = true; }
          if (!stack.length) say += ` Stek je prazan: ${origin} nije u krugu.`;
          snap({ st, es, origin, stack: [...stack], hl: ["while let Some(b) = stack.pop() {", ...(b === origin ? ["stack.push(origin);"] : []), ...(added.length ? ["stack.push(a);"] : []), ...(twice.length ? ["if seen[a] != origin {"] : [])], say });
        }
      }
      snap({ st: all([...Array(n).keys()], "found"), answer: true, hl: ["for origin in 0..n {"], say: `Nijedan predmet se nije vratio na sebe, pa kruga nema i odgovor je <b>da</b>. Za ${n} ${plural(n, "predmet", "predmeta", "predmeta")} je ukupno pregledano ${looks}: ${looks > n ? "isti predmeti su obilaženi po više puta." : "ovde nijedan dvaput, ali samo zato što strelica nema."}` });
      return f;
    },
    draw: (f, input) => [...graph(input, f.st, f.es), ...strip("s", 296, f.origin == null ? "stek" : `polazak od ${f.origin}, stek`, f.stack.map((v) => ({ v, state: "compare" }))), mark.text("lc", 234, 360, "pregledano ukupno", { anchor: "end", cls: "label", size: 14 }), mark.text("looks", 250, 361, f.looks, { cls: "strong", size: 18 })],
    article: [
      ["Ideja", `
        <p>Krug se definiše ovako: od nekog predmeta se, prateći strelice, stigne nazad do njega. Ovo rešenje proverava baš to, redom za svaki predmet, običnom ${concept("pretraga-u-dubinu", "pretragom u dubinu")} sa stekom.</p>`],
      ["Zašto je tačno", `
        <p>Pretraga od jednog predmeta nađe sve do čega se od njega stiže. Ako je među njima i on sam, put do njega je krug. Ako krug postoji, svaki njegov član stiže do sebe, pa će ga naći pretraga od prvog člana koji dođe na red.</p>`],
      ["Već viđen i polazni su dve različite stvari", `
        <p>U jednoj pretrazi se na isti predmet može naići više puta. To samo znači da do njega vodi više puteva, i tada se preskače. Znak za krug je jedino povratak na <b>polazni</b> predmet. Kad bi se svaki već viđen računao kao krug, dijamant 0, 1, 2, 3 iz početnog primera bi dao pogrešno „ne“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · (n + e)).</b> Od svakog od n početaka se u najgorem slučaju prođe ceo graf. Na lancu od 2.000 predmeta to je 2.001.000 skidanja sa steka.</p>
        <p><b>Memorija, O(n + e)</b>: spisak suseda, niz viđenih i stek.</p>`],
      ["Gde se posao ponavlja", `
        <p>Pretraga od 0 prođe kroz sve do čega se od 0 stiže. Pretraga od 1 zatim prođe kroz dobar deo toga ponovo. Još gore: ako se od 0 stiže do kruga u kom 0 nije, pretraga kroz taj krug prođe, a ne primeti ga, jer gleda samo povratak na 0. Krug čeka da dođe red na nekog od svojih članova.</p>
        <p>Sledeće rešenje gleda povratak na <b>bilo koji</b> predmet sa trenutnog puta, i zapisuje gde kruga sigurno nema. Zato mu je dovoljan jedan obilazak.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("seen[a] = origin")} umesto ${code("bool")}: oznaka sama kaže iz koje je pretrage, pa niz ne mora da se briše n puta.</li>
        <li>${code("usize::MAX")} je početna vrednost jer nijedan predmet nema taj broj.</li>
        <li>${code("while let Some(b) = stack.pop()")} spaja vađenje i kraj petlje. Stek je na kraju svake pretrage prazan, pa isti ${code("Vec")} služi i narednoj.</li></ul>`],
    ],
  };

  // ---------- 2. tri boje ----------
  const threeColors = {
    id: "tri-boje", tab: "2. Tri boje", name: "Tri boje", file: "three_colors", title: "Krug je strelica nazad na sopstveni put", height: 390, best: true, technique: ["Three-color DFS", "Depth-first search", "Recursion"],
    time: "O(n + e)", space: "O(n + e)",
    lead: "Jedan obilazak u dubinu, a svaki predmet ima jednu od tri oznake: nov, na putu ili gotov. Strelica ka gotovom je bezopasna. Strelica ka predmetu koji je još na putu zatvara krug.",
    pro: "Svaki predmet i svaka strelica se pogledaju najviše jednom, a čim se naiđe na krug, sve staje", con: "Rekurzija duboka koliko i najduži lanac, do 2.000 poziva",
    why: [["Zašto ovo", "Kad krug postoji ne mora da pregleda ostatak, a kad ga nema, u rangu je sa skidanjem slobodnih ili malo brže."], ["Kada ne", "Kad lanac može da ima stotine hiljada članova: tada treba sopstveni stek ili skidanje slobodnih."]],
    frames(input) {
      const { n } = input, next = unlocks(input), f = [], way = [], done = [];
      let met = false, left = false;
      const snap = (o) => f.push({ way: [...way], done: [...done], es: along(way, "active"), ...o });
      const visit = (b) => {
        const from = way.at(-1);
        way.push(b);
        snap({ hl: from == null ? ["if color[b] == NEW && cyclic(b, (&start, &unlocks), &mut color) {", "color[b] = ON_PATH;"] : ["if color[a] == NEW && cyclic(a, graph, color) {", "color[b] = ON_PATH;"], say: from == null ? (b === 0 && !done.length ? `Kreće se od predmeta 0. Dobija oznaku <b>na putu</b>, i zadržava je sve dok se ne pregleda sve što on otključava.` : `${b} je još nov${done.length ? ", dakle od ranijih početaka se do njega nije stiglo" : ""}. Odatle kreće nov put.`) : `Strelica ${from} → ${b}. ${b} je nov, pa put ide dalje: ${path(way)}.` });
        for (const a of next[b]) {
          if (way.includes(a)) {
            const ring = [...way.slice(way.indexOf(a)), a];
            snap({ ring, es: { ...along(way, "seen"), ...along(ring, "compare") }, answer: false, hl: ["if color[a] == ON_PATH {", "return false;"], say: a === b ? `${a} otključava samog sebe, a još je na putu. Odgovor je <b>ne</b>.` : `Strelica ${b} → ${a} vodi na predmet koji je <b>još na putu</b>. Od ${a} se putem stiglo do ${b}, a odavde se vraća na ${a}: krug ${path(ring)}. Odgovor je <b>ne</b>, i ostatak grafa ne mora ni da se gleda.` });
            return true;
          }
          if (done.includes(a)) {
            snap({ es: { ...along(way, "active"), [name([b, a])]: "compare" }, on: a, hl: ["if color[a] == ON_PATH {", "if color[a] == NEW && cyclic(a, graph, color) {"], say: met ? `Strelica ${b} → ${a}: ${a} je gotov, pa se preskače.` : `Strelica ${b} → ${a} vodi na predmet koji je već viđen, ali je <b>gotov</b>, a ne na putu. To nije krug, nego drugi put do istog mesta. <b>Sa samo dve boje, viđen i neviđen, ovde bi bio prijavljen krug kog nema.</b>` });
            met = true;
            continue;
          }
          if (visit(a)) return true;
        }
        way.pop(); done.push(b);
        snap({ es: along(way, "active"), fresh: b, hl: ["color[b] = DONE;"], say: left ? `${b} je gotov${way.length ? `, povratak na ${way.at(-1)}` : ", i put je prazan"}.` : `${next[b].length ? `Sve što ${b} otključava je pregledano` : `${b} ne otključava nikoga`}, pa silazi sa puta i postaje <b>gotov</b>. To znači: od ${b} se sigurno ne stiže ni do kakvog kruga, i to više niko ne mora da proverava.` });
        left = true;
        return false;
      };
      for (let b = 0; b < n; b++) if (!done.includes(b) && visit(b)) return f;
      snap({ over: true, answer: true, hl: ["for b in 0..n {"], say: `Svi predmeti su gotovi, a nijedna strelica nije vodila nazad na put. Kruga nema, odgovor je <b>da</b>. Svaki predmet je na put stupio tačno jednom.` });
      return f;
    },
    draw(f, input) {
      const st = { ...all(f.done, f.over ? "found" : "seen"), ...all(f.way, "active"), ...(f.ring ? all(f.ring, "compare") : {}), ...(f.on != null ? { [f.on]: "compare" } : {}) };
      return [...graph(input, st, f.es), ...strip("p", 296, "na putu", f.way.map((v) => ({ v, state: f.ring?.includes(v) ? "compare" : "active" }))), ...strip("d", 342, "gotovi", f.done.map((v) => ({ v, state: f.over || v === f.fresh ? "found" : "seen" })))];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje od svakog predmeta kreće ispočetka. Ovo pamti šta je već utvrđeno, i to je ${concept("dfs-sa-tri-boje", "obilazak u dubinu sa tri boje")}:</p>
        <ul><li><b>nov</b>: još nije viđen;</li><li><b>na putu</b>: obilazak je u njega ušao i još nije izašao;</li><li><b>gotov</b>: pregledano je sve do čega se od njega stiže, i kruga tamo nema.</li></ul>`],
      ["Zašto je tačno", `
        <p><b>Prijavljen krug zaista postoji.</b> Svi na putu su povezani strelicama, svaki sa sledećim. Strelica sa kraja puta na nekog ranijeg zato zatvara krug, i on je baš taj deo puta.</p>
        <p><b>Nijedan krug ne promakne.</b> Neka je v član kruga u koji se prvo ušlo. Svi ostali članovi su tada novi, pa se od v do njih stigne pre nego što v bude gotov. Među njima je i onaj čija strelica vodi u v. Kad se ta strelica pogleda, v je još na putu, i krug je nađen.</p>`],
      ["Zašto dve boje nisu dovoljne", `
        <p>Sa samo „viđen“ i „neviđen“ ne može da se razlikuje strelica nazad od strelice ka predmetu do kog postoji još jedan put. Početni primer ima oba: 2 → 3 je bezopasna, a 6 → 4 zatvara krug. Obe vode na viđen predmet.</p>
        <p>Ima i suprotna greška: pamtiti samo put, a ne i gotove. Odgovor je tada tačan, ali se iza svakog dijamanta sve obilazi dvaput. Kad se dijamanti nadovežu, to se množi: 22 u nizu već daju preko četiri miliona puteva, a u 2.000 predmeta ih staje 666.</p>`],
      ["Koliko duboko ide rekurzija", `
        <p>Najdublje kad su predmeti u jednom lancu: 2.000 poziva jedan u drugom. Probano je na ovom računaru, sa lancem od 2.000 i nitima raznih veličina. Sa optimizacijom je bilo dovoljno 160 KB steka, a bez nje 768 KB. Nit u Rustu podrazumevano dobija 2 MB, pa za ova ograničenja rekurzija sme.</p>
        <p>Za duže lance ne sme: potrošnja raste sa dužinom. Isti obilazak sa sopstvenim stekom je u zadatku ${problem("0210", "course_schedule_2", "Course Schedule II")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e).</b> Funkcija se za svaki predmet pozove jednom, jer posle prvog poziva više nije nov. Svaka strelica se pogleda jednom, iz predmeta iz kog izlazi. Za najveći ulaz to je 2.000 poziva i 5.000 strelica.</p>
        <p><b>Memorija, O(n + e).</b> Susedi i njihovi počeci su oko 28 KB, oznake 2 KB, a najviše zauzme stack rekurzije.</p>`],
      ["Susedi u jednom nizu", `
        <p>Uobičajen zapis je ${code("Vec<Vec<u32>>")}, po jedan mali niz za svaki predmet. Ovde su svi susedi u jednom nizu ${code("unlocks")}, a ${code("start[b]..start[b + 1]")} je deo koji pripada predmetu b. Počeci se dobiju ${concept("prefiksni-zbirovi", "prefiksnim zbirom")} broja strelica.</p>
        <p>To su dva zauzimanja memorije umesto do 2.000. U probnom merenju, sa 2.000 predmeta i 5.000 parova, ceo postupak je tako bio oko dva i po puta brži.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Oznake su ${concept("const", "konstante")} tipa ${code("u8")}. ${concept("enum", "enum")} bi bio čitljiviji u većem programu, i jednako mali.</li>
        <li>Unutrašnja funkcija ne vidi promenljive spoljne, pa joj se graf i oznake predaju. Graf je par isečaka, da potpis stane u red.</li>
        <li>${code("if color[a] == NEW && cyclic(...)")}: drugi uslov se računa samo ako je prvi ispunjen, pa se u gotove ne ulazi.</li></ul>`],
    ],
  };

  // ---------- 3. skidanje slobodnih ----------
  const kahn = {
    id: "skidanje", tab: "3. Skidanje slobodnih", name: "Skidanje slobodnih", file: "kahn", title: "Skidaj one koji nikoga ne čekaju, pa prebroj", height: 400,
    time: "O(n + e)", space: "O(n + e)",
    lead: "Za svaki predmet se zna samo broj onih koje još čeka. Ko je na nuli, skida se, i svima koje otključava broj padne za jedan. Na kraju se pita samo jedno: da li su skinuti svi.",
    pro: "Bez rekurzije, i nigde se ne traži krug: samo se broji", con: "Uvek radi do kraja, i kad je krug na samom početku",
    why: [["Prednost", "Dubina lanca nije važna. Na lancu ume da bude i nešto brže od obilaska u dubinu."], ["Mana", "Kaže da kruga ima, ali ne i gde je: preostali nisu svi u njemu."]],
    frames(input) {
      const { n } = input, next = unlocks(input), waiting = needs(input).map((x) => x.length), f = [], gone = new Set();
      let told = false, partial = false;
      const snap = (o) => f.push({ waiting: [...waiting], free: [], gone: [...gone], st: {}, ...o });
      snap({ hl: ["waiting[pair[0] as usize] += 1;"], say: `Za svaki predmet se prebroji koliko strelica ulazi u njega. To je broj onih koje čeka. Koji su to, ne pamti se: <b>dovoljan je broj</b>.` });
      const free = [...Array(n).keys()].filter((c) => !waiting[c]);
      if (free.length) snap({ free: [...free], st: all(free, "compare"), hl: ["let mut free: Vec<usize> = (0..n).filter(|&c| waiting[c] == 0).collect();"], mark: free, say: `Na nuli ${free.length === 1 ? "je" : "su"} ${join(free)}. ${free.length === 1 ? "On je slobodan i ide" : "Oni su slobodni i idu"} na stek.` });
      while (free.length) {
        const b = free.pop(), opened = [], still = [];
        gone.add(b);
        for (const a of next[b]) { waiting[a]--; if (waiting[a]) still.push(a); else { opened.push(a); free.push(a); } }
        let say = `Skida se ${b}${told ? "" : ", a sa njim i njegove strelice"}. `;
        say += !next[b].length ? "On nikog ne otključava." : `${opened.length ? `${join(opened)} ${opened.length === 1 ? "je" : "su"} na nuli i ${opened.length === 1 ? "postaje slobodan" : "postaju slobodni"}. ` : ""}${still.length ? `${join(still)} još čeka${still.length === 1 ? "" : "ju"}${partial ? "." : `: ${still.map((a) => `${a} ima još ${waiting[a]}`).join(", ")}. <b>Na stek ide tek kad padne i poslednja strelica</b>, zato dva puta do istog predmeta ovde nikad nisu zabuna.`}` : ""}`;
        if (still.length) partial = true;
        told = true;
        snap({ free: [...free], st: { ...all(free, "compare"), ...all(opened, "found"), [b]: "active" }, now: b, mark: next[b], hl: ["while let Some(b) = free.pop() {", "taken += 1;", ...(next[b].length ? ["waiting[a] -= 1;"] : []), ...(opened.length ? ["free.push(a);"] : [])], say });
      }
      const rest = [...Array(n).keys()].filter((v) => !gone.has(v)), cycle = onCycle(input), outside = rest.filter((v) => !cycle.includes(v));
      snap({ over: true, st: rest.length ? all(rest, "compare") : all([...gone], "found"), answer: !rest.length, hl: ["taken == n"], say: rest.length ? `${gone.size ? `Slobodnih više nema, a skinuto je ${gone.size} od ${n}.` : "Nijedan predmet nije na nuli: svako nekoga čeka, i niko ne može da počne."} Preostali su ${join(rest)}, i odgovor je <b>ne</b>. ${outside.length ? `Pazi: to nije spisak članova kruga. U krugu ${cycle.length === 1 ? "je" : "su"} ${join(cycle)}, a ${join(outside)} ${outside.length === 1 ? "samo čeka" : "samo čekaju"} na njih.` : "Ovde su svi preostali zaista u krugu, ali to ne mora uvek da bude tako."}` : `Skinuto je svih ${n}, pa kruga nema i odgovor je <b>da</b>.` });
      return f;
    },
    draw(f, input) {
      const gone = f.gone.filter((v) => v !== f.now), st = { ...all(gone, f.over ? "found" : "dim"), ...f.st };
      const es = Object.fromEntries(arrowsOf(input).filter(([b]) => f.gone.includes(b)).map((e) => [name(e), e[0] === f.now ? "active" : "ghost"]));
      return [...graph(input, st, es),
        mark.text("lw", 234, 326, "koliko ih čeka", { anchor: "end", cls: "label", size: 14 }),
        ...f.waiting.flatMap((k, v) => [mark.text("h" + v, 271 + v * 48, 298, v, { anchor: "middle", cls: "label", size: 12 }), mark.cell("c" + v, 250 + v * 48, 304, 42, 32, k, { size: 16, state: f.mark?.includes(v) ? (k ? "compare" : "found") : f.gone.includes(v) ? "dim" : "idle" })]),
        ...strip("f", 352, "slobodni, stek", f.free.map((v) => ({ v, state: "compare" })))];
    },
    article: [
      ["Ideja", `
        <p>Ovo je prva scena pretvorena u postupak. Tamo se slobodan predmet tražio hodom unazad. Ovde se to nikad ne radi, jer se za svaki predmet stalno zna koliko ih još čeka. To je ${concept("kanov-algoritam", "Kanov algoritam")}, sveden na brojanje: redosled skidanja se ne pamti, jer ga niko ne traži.</p>`],
      ["Zašto je tačno", `
        <p>Predmet se skida samo kad su skinuti svi koje čeka, pa je skidanje zaista redosled u kom se može polagati. Ako su skinuti svi, kruga nema.</p>
        <p>Ako je neko ostao, svaki od preostalih čeka bar jednog koji je takođe ostao. Hod unazad kroz preostale zato nikad ne staje, a predmeta je konačno mnogo, pa se neki mora ponoviti. To je krug.</p>`],
      ["Preostali nisu krug", `
        <p>Ostaju članovi kruga, i svi do kojih se od kruga stiže strelicama. U početnom primeru su to 3, 4, 5 i 6, a krug čine samo poslednja tri. Ako treba poruka „ovi predmeti čekaju jedni druge“, preostale treba još pretražiti, ili uzeti obilazak u dubinu, koji krug ima pri ruci na svom putu.</p>`],
      ["Redosled skidanja nije važan", `
        <p>Opis ovog algoritma obično pominje red. Za ovo pitanje je svejedno da li se slobodni vade sa početka ili sa kraja: predmet koji je jednom slobodan ostaje slobodan, pa se skinu isti predmeti kojim god redom. Stek je ovde obično ${code("Vec")}, i to je dovoljno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e).</b> Svaki predmet se skine najviše jednom, a svaka strelica smanji tačno jedan broj, i to jednom. Za razliku od obilaska u dubinu, parovi se uvek pročitaju svi i brojevi napune do kraja, ma gde da je krug.</p>
        <p><b>Memorija, O(n + e)</b>: susedi, njihovi počeci, brojevi i stek, ukupno najviše oko 52 KB za 2.000 predmeta i 5.000 parova. Stack-a programa ne troši.</p>`],
      ["Zamke", `
        <ul><li><b>Na stek pri svakom smanjenju.</b> Predmet ide na stek samo kad broj padne <b>na nulu</b>. Inače se 3 u dijamantu skine dok 2 još nije položen.</li>
        <li><b>Isti par dvaput.</b> Ako se pri brojanju računa dvaput, mora i u spisku suseda da bude dvaput. Ovde oba dela čitaju isti ulaz, pa se uvek slažu.</li>
        <li><b>Zaboravljeni usamljeni predmeti.</b> Predmet bez ijednog para mora odmah na stek, inače ${code("taken")} nikad ne stigne do n.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(0..n).filter(|&c| waiting[c] == 0).collect()")} pravi početni stek u jednom redu.</li>
        <li>${code("waiting[a] -= 1")} nad ${code("u32")} ne može ispod nule: smanjuje se tačno onoliko puta koliko je i povećan.</li>
        <li>Poslednji red ${code("taken == n")} je izraz bez tačke i zareza, i to je vrednost koju funkcija vraća.</li></ul>`],
    ],
  };

  LC.start({
    number: 207, title: "Course Schedule", difficulty: "Srednje", url: "https://leetcode.com/problems/course-schedule/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "redosled-zavisnosti",
      summary: "Mogu li se položiti svi predmeti kad neki moraju pre drugih; isto što i pitanje ima li krug u usmerenom grafu.",
      topics: ["Graph", "Depth-first search", "Topological sort"],
      techniques: ["Three-color DFS", "Kahn's algorithm", "Prefix sums", "Depth-first search", "Recursion"],
      structures: ["Graph", "Stack", "Vec"],
      rust: ["Slice", "const", "push and pop", "while let"],
    },
    input: {
      fields: [{ id: "n", label: "broj predmeta", size: 3 }, { id: "pairs", label: "parovi [a,b]: b ide pre a", size: 46 }],
      presets: [
        { label: "Dijamant i krug", values: { n: "7", pairs: "[1,0] [2,0] [3,1] [3,2] [5,4] [3,5] [6,5] [4,6]" } },
        { label: "Isto, bez kruga", values: { n: "7", pairs: "[1,0] [2,0] [3,1] [3,2] [5,4] [3,5] [6,5]" } },
        { label: "LeetCode 1", values: { n: "2", pairs: "[1,0]" } },
        { label: "LeetCode 2", values: { n: "2", pairs: "[1,0] [0,1]" } },
        { label: "Prečica", values: { n: "4", pairs: "[1,0] [2,1] [3,2] [3,0]" } },
        { label: "Lanac unazad", values: { n: "6", pairs: "[0,1] [1,2] [2,3] [3,4] [4,5]" } },
        { label: "Krug od svih", values: { n: "5", pairs: "[1,0] [2,1] [3,2] [4,3] [0,4]" } },
        { label: "Čeka samog sebe", values: { n: "3", pairs: "[1,0] [2,2]" } },
        { label: "Bez uslova", values: { n: "4", pairs: "" } },
      ],
      parse: (q) => parseInput(q, true),
      random: (rnd) => randomInput(rnd, true),
      /** Nezavisno od scena: postoji li bar jedan redosled u kom su svi parovi ispunjeni. */
      valid: (input, ans) => ans === (countOrders(input) > 0),
    },
    scenes: [task, selfSearch, threeColors, kahn],
    compare: {
      nLabel: "broj predmeta",
      layouts: [["sparse", "redak, bez kruga"], ["dense", "gust, bez kruga"], ["chain", "lanac"], ["cycle", "redak, sa krugom"]],
      race: [10, 100, 1000, 2000],
      benchNote: "Redak graf ima 2,5 para po predmetu. Gust ima sve moguće parove dok ih je do 5.000, a za veće n nasumičnih 5.000, koliko zadatak dozvoljava. Za n = 2.000 su zato jednako gusti. Brojevi predmeta i parovi su izmešani. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiji graf.",
      verdictTitle: "Izabrano: tri boje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), pct = (a, b) => `${num(Math.round((a / b - 1) * 100))} %`;
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { sparse: "redak", dense: "gust", chain: "lanac", cycle: "sa krugom" };
        const loses = Object.keys(kinds).flatMap((l) => { const rows = bench[l].filter((b) => b.kahn < b.three_colors * 0.97); return rows.length ? [`${kinds[l]}: ${rows.map((b) => `${t(b.kahn)} prema ${t(b.three_colors)} za n = ${num(b.n)}`).join(", ")}`] : []; });
        const s = at("sparse", 2000), c = at("cycle", 2000), l = at("chain", 2000);
        return `<p>Dva rešenja su linearna, i odlučuje merenje. Na retkom grafu sa 2.000 predmeta i 5.000 parova obilasku sa tri boje treba ${t(s.three_colors)}, a skidanju slobodnih ${t(s.kahn)}. Kad krug postoji, razlika je veća: ${t(c.three_colors)} prema ${t(c.kahn)}, jer obilazak stane čim naiđe na njega.</p>
        <ul><li><b>Zašto ne skidanje slobodnih:</b> za n = 2.000 je na retkom grafu ${s.kahn > s.three_colors * 1.03 ? `${pct(s.kahn, s.three_colors)} sporije` : s.kahn < s.three_colors * 0.97 ? `${pct(s.three_colors, s.kahn)} brže` : "približno jednako brzo"}, a uz krug ${c.kahn > c.three_colors * 1.03 ? `${pct(c.kahn, c.three_colors)} sporije` : "približno jednako brzo"}. Kad lanci mogu da budu mnogo duži od 2.000, ono je sigurniji izbor, jer ne troši stack programa.</li>
        <li><b>Zašto ne „traži sebe“:</b> složenost mu je lošija, i na lancu se to vidi: ${t(l.self_search)} prema ${t(l.three_colors)}, ${x(l.self_search, l.three_colors)} puta sporije.</li>
        <li><b>Gde izabrano gubi</b> od skidanja slobodnih za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom grafu."}${l.kahn < l.three_colors ? " Na lancu svaki predmet otvori još jedan poziv funkcije, a svaki poziv se mora i završiti." : ""}</li></ul>`;
      },
      article: [
        ["Tri načina da se prepozna krug", `
          <table><thead><tr><th>rešenje</th><th>šta traži</th><th>kada kaže „ne“</th><th>šta zna o krugu</th></tr></thead><tbody>
          <tr><td>traži sebe</td><td>povratak na polazni predmet</td><td>odmah</td><td>jednog člana</td></tr>
          <tr><td>tri boje</td><td>strelicu nazad na put</td><td>odmah</td><td>ceo krug: to je kraj puta</td></tr>
          <tr><td>skidanje slobodnih</td><td>ne traži ništa, samo skida</td><td>tek na kraju</td><td>samo da postoji</td></tr></tbody></table>`],
        ["Šta se ponavlja, a šta ne", `
          <p>Prvo rešenje posle svake pretrage zaboravi sve što je saznalo. Oznaka „gotov“ je baš to znanje, zapisano: od ovog predmeta nema kruga. Zbog jedne dodatne vrednosti po predmetu posao pada sa n obilazaka na jedan.</p>`],
        ["Kada koje", `
          <ul><li><b>Treba reći korisniku koji je krug:</b> tri boje. Deo puta od ponovljenog predmeta do kraja je krug, spreman za ispis.</li>
          <li><b>Treba redosled, ili dubina nije ograničena:</b> skidanje slobodnih. U zadatku ${problem("0210", "course_schedule_2", "Course Schedule II")} se od njega dobija i sam redosled.</li>
          <li><b>Pita se samo za jedan određen predmet, da li je u krugu:</b> traži sebe, jednom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Ponavljanje prolaza kroz parove</b>, dok se ima šta položiti. Uči više o redosledu nego o krugu, pa je obrađeno u zadatku ${problem("0210", "course_schedule_2", "Course Schedule II")}.</li>
          <li><b>Tri boje sa sopstvenim stekom.</b> Isti postupak bez rekurzije, takođe tamo. Za 2.000 predmeta rekurzija staje u stek, a kod je kraći.</li>
          <li><b>${concept("disjunktni-skupovi", "Disjunktni skupovi")}.</b> Kod neusmerenih grafova otkrivaju krug, ali ne gledaju smer strelice. Dijamant bi im bio krug, pa ovde daju pogrešan odgovor.</li>
          <li><b>Tabela dostižnosti n × n.</b> Za svaki par se izračuna da li se od jednog stiže do drugog. Za 2.000 predmeta su to četiri miliona polja, a pitanje je samo da li je neko na dijagonali.</li></ul>`],
      ],
    },
  });
})();
