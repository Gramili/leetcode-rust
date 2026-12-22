// Course Schedule II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
  const courses = (n) => `${n} ${plural(n, "predmet", "predmeta", "predmeta")}`;

  // ---------- zadatak: predmeti u redu, strelice kao lukovi ----------
  /** Jedan ispravan redosled: uvek najmanji (ili najveći) slobodan predmet. Ostatak je u krugu ili iza njega. */
  function greedy(input, last = false) {
    const need = needs(input), left = new Set(Array(input.n).keys()), order = [];
    for (;;) {
      const free = [...left].filter((c) => !need[c].some((b) => left.has(b)));
      if (!free.length) return { order, left: [...left] };
      const c = free.at(last ? -1 : 0);
      left.delete(c); order.push(c);
    }
  }
  const backward = (input, order) => arrowsOf(input).filter(([b, a]) => order.indexOf(b) > order.indexOf(a));
  const CY = 150, CS = 44;
  /** Predmeti poređani sleva nadesno. Ispunjen par je luk iznad, neispunjen je luk ispod. */
  function line(input, order, { st = {}, only = null, ring = [] }) {
    const step = Math.min(84, 640 / input.n), x = (v) => W / 2 + (order.indexOf(v) - (input.n - 1) / 2) * step;
    const arcs = (only ?? arrowsOf(input)).map((e) => {
      const ok = x(e[0]) < x(e[1]), d = ok ? 9 : -9, far = Math.min(90, 18 + Math.abs(x(e[1]) - x(e[0])) * 0.16);
      const state = !ok ? "active" : only || ring.some((r) => name(r) === name(e)) ? "compare" : "seen";
      return mark.arc("a" + name(e), x(e[0]) + d, x(e[1]) - d, ok ? CY - 3 : CY + CS + 3, { lift: ok ? far : -far, state });
    });
    return [...arcs, ...order.map((v) => mark.cell("v" + v, x(v) - CS / 2, CY, CS, CS, v, { size: 18, state: st[v] ?? "idle" }))];
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sve strelice moraju da idu udesno", height: 350,
    lead: "Par [a, b] znači da se b mora položiti pre a. Treba vratiti redosled u kom se svi predmeti mogu položiti, bilo koji, ili prazan niz ako ga nema.",
    frames(input) {
      const { n } = input, e = input.pairs.length, plain = [...Array(n).keys()], f = [], total = countOrders(input);
      const snap = (o) => { const bad = backward(input, o.order); f.push({ st: {}, ring: [], note: e ? `lukova unazad: ${bad.length} od ${e}` : "nema uslova", ...o }); };
      if (e) {
        const [a, b] = input.pairs[0], ok = b < a;
        snap({ order: plain, only: [[b, a]], st: { [b]: "found", [a]: "compare" }, note: `par [${a}, ${b}]: ${b} pre ${a}`, say: `Predmeti su poređani po brojevima. Par [${a}, ${b}] kaže da ${b} ide <b>pre</b> ${a}, iako je napisan drugi. ${ok ? `Ovde ${b} zaista stoji levo od ${a}, pa je uslov ispunjen: takav luk se crta iznad.` : `Ovde ${b} stoji desno od ${a}, pa uslov nije ispunjen: takav luk se crta ispod.`}` });
      }
      const wrong = backward(input, plain);
      snap({ order: plain, say: !e ? `Za ${courses(n)} nema nijednog uslova, pa je svaki redosled dobar.` : `Svi uslovi odjednom. Iznad su oni kod kojih raniji predmet stoji levo, a ispod oni koje ovaj redosled krši: ${wrong.length} od ${e}. ${wrong.length ? "<b>Tražimo redosled u kom su svi lukovi iznad.</b> Brojevi predmeta o tome ne govore ništa." : "Nijedan nije prekršen, pa ovde slučajno valja i red po brojevima. To ne mora da važi, jer brojevi predmeta ne govore ništa."}` });
      if (total) {
        const { order } = greedy(input), other = greedy(input, true).order;
        if (e) snap({ order: [...order].reverse(), note: "par pročitan naopako", say: `Ko par [a, b] pročita sleva, kao „a pa b“, dobije redosled u kom je <b>svaki</b> luk ispod: ${[...order].reverse().join(", ")}. Greška je potpuna, ali se lako prepozna: pravi redosled je isti niz, okrenut.` });
        const done = { st: all(plain, "found"), answer: order };
        snap({ order, note: "svi uslovi su ispunjeni", ...(total === 1 ? done : {}), say: `Redosled ${order.join(", ")}: ${e ? "svaki luk ide sleva nadesno, dakle svaki predmet dolazi posle svih koje čeka." : "nema šta da se prekrši."} ${total === 1 ? `To je jedini ispravan redosled, i on je odgovor.` : ""}` });
        if (total > 1) snap({ ...done, order: other, answer: other, note: `ispravnih redosleda: ${total.toLocaleString("sr-Latn")}`, say: `I ${other.join(", ")} je dobar odgovor. Ispravnih redosleda je ${total.toLocaleString("sr-Latn")}, od ${[...Array(n).keys()].reduce((p, i) => p * (i + 1), 1).toLocaleString("sr-Latn")} mogućih. Zadatak prihvata svaki od njih, pa će i rešenja ispod davati različite, a sva će biti u pravu.` });
        return f;
      }
      const { order, left } = greedy(input), need = needs(input), way = [left[0]];
      for (;;) { const b = need[way.at(-1)].find((x) => left.includes(x)); if (way.includes(b)) { way.splice(0, way.indexOf(b)); break; } way.push(b); }
      const ring = [...way].reverse(), others = left.filter((v) => !ring.includes(v)), at = (r) => [...order, ...r, ...others], around = ring.map((v, i) => [v, ring[(i + 1) % ring.length]]);
      const turned = [...ring.slice(1), ring[0]], show = (r, o) => snap({ order: at(r), ring: around, st: all(ring, "compare"), ...o });
      show(ring, { note: `krug: ${path([...ring, ring[0]])}`, say: `Predmeti ${join(ring)} čekaju jedan drugog u krug. Poređani su ovako da je što više lukova iznad, ali luk ${ring.at(-1)} → ${ring[0]} ide nazad: poslednji je potreban prvom.` });
      show(turned, { note: "bar jedan luk kruga uvek ide nazad", answer: [], say: `Ako se ${ring[0]} premesti na kraj, taj luk je ispravljen, ali se pokvari ${ring[0]} → ${ring[1]}. Krug izlazi iz svog prvog člana i mora da se vrati u njega, a to je uvek nalevo. Redosleda nema, i vraća se <b>prazan niz</b>.` });
      return f;
    },
    draw: (f, input) => [...line(input, f.order, f), mark.text("note", W / 2, 334, f.note, { anchor: "middle", cls: "strong", size: 16 })],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>numCourses = 2, prerequisites = [[1,0]]                    -> [0,1]
numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]  -> [0,2,1,3]
numCourses = 1, prerequisites = []                         -> [0]</pre>
        <p>Za drugi primer je jednako dobro i [0,1,2,3].</p>`],
      ["Šta je ispravan redosled", `
        <p>Predmeti se poređaju u jedan red, a svaki par je strelica od ranijeg ka kasnijem. Redosled je ispravan tačno kad <b>sve strelice idu udesno</b>. Takav redosled čvorova grafa se zove ${concept("topolosko-sortiranje", "topološki")}.</p>
        <p>Ovo je ujedno i način da se odgovor proveri: zapiše se mesto svakog predmeta, pa se za svaki par uporede dva broja. Testovi za ovaj zadatak rade baš to, jer poređenje sa jednim zadatim nizom odbacuje i ispravne odgovore.</p>`],
      ["Odnos prema prethodnom zadatku", `
        <p>${problem("0207", "course_schedule", "Course Schedule")} pita samo da li redosled postoji. Tamo je pokazano zašto je to isto što i pitanje ima li kruga. Ovde je krug samo razlog da se vrati prazan niz, a pažnja je na nečem drugom: kako redosled nastaje, i zašto baš taj valja.</p>`],
      ["Zamke", `
        <ul><li><b>Smer para.</b> Drugi u paru ide prvi. Na prethodnom zadatku se obrnut smer ne primeti, a ovde daje tačno naopak odgovor.</li>
        <li><b>Nepotpun odgovor.</b> Kad ima kruga, vraća se prazan niz, a ne deo koji je mogao da se poređa.</li>
        <li><b>Predmeti bez ijednog para</b> moraju da budu u odgovoru, na bilo kom mestu.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Predmeta je od 1 do 2.000.</li>
        <li>Parova je od 0 do n · (n − 1), svi su različiti, i predmet nikad ne čeka samog sebe.</li>
        <li>Bez kruga ih može biti najviše n · (n − 1) / 2, za 2.000 predmeta 1.999.000. Tada svaki čeka sve ranije i ispravan redosled je samo jedan.</li></ul>`],
    ],
  };

  // ---------- 1. prolaz po prolaz ----------
  const orderRow = (key, y, label, order, look) => strip(key, y, label, order.map((v) => ({ v, state: look(v) })));
  const passes = {
    id: "prolazi", tab: "1. Prolaz po prolaz", name: "Prolaz po prolaz", file: "passes", title: "U svakom prolazu uzmi sve koji mogu", height: 380,
    time: "O(n · (n + e))", space: "O(n)",
    lead: "Pročitaj sve parove i označi ko još nekoga čeka. Svi neoznačeni mogu odmah, pa idu u redosled. Ponavljaj dok ne odu svi, ili dok neki prolaz ne donese nikoga.",
    pro: "Graf se i ne pravi, memorija je samo po jedan podatak za svaki predmet. Usput kaže i šta može uporedo", con: "Svaki prolaz čita sve parove ispočetka, a prolaza ima koliko i predmeta u najdužem lancu",
    why: [["Prednost", "Grupe su gotov raspored po semestrima: svi iz jednog prolaza mogu istovremeno."], ["Mana", "Lanac od 2.000 predmeta traži 2.000 prolaza, i u svakom se položi samo jedan."]],
    frames(input) {
      const { n } = input, e = input.pairs.length, taken = new Map(), f = [];
      let read = 0, pass = 0;
      const snap = (o) => f.push({ taken: [...taken], read, pass, st: {}, ...o });
      snap({ hl: ["let mut taken = vec![false; n];"], say: `Još niko nije položen. Parovi se ne pretvaraju u graf: čitaju se onakvi kakvi su stigli, svaki put ispočetka.` });
      while (taken.size < n) {
        pass++; read += e;
        const blocked = new Set(input.pairs.filter(([, b]) => !taken.has(b)).map(([a]) => a)), rest = [...Array(n).keys()].filter((v) => !taken.has(v)), free = rest.filter((v) => !blocked.has(v)), wait = rest.filter((v) => blocked.has(v));
        snap({ st: { ...all(wait, "compare"), ...all(free, "active") }, hl: ["let mut blocked = taken.clone();", "blocked[pair[0] as usize] = true;"], say: `Prolaz ${pass}${e ? `: čita se ${pairs(e)}` : ""}. ${wait.length ? `Na nekog nepoloženog ${wait.length === 1 ? "čeka" : "čekaju"} ${join(wait)}.` : "Niko više ne čeka nikoga."} ${free.length ? `${free.length === 1 ? "Slobodan je" : "Slobodni su"} ${join(free)}.` : "<b>Slobodnih nema.</b>"}` });
        if (!free.length) {
          const cycle = onCycle(input);
          snap({ answer: [], dead: true, st: { ...all(rest, "seen"), ...all(cycle, "active") }, hl: ["return Vec::new();"], say: `Prolaz nije doneo nikoga, pa neće ni sledeći: ništa se nije promenilo. Preostali čekaju jedni druge. Vraća se prazan niz, i ono što je dotle poređano se odbacuje.` });
          return f;
        }
        for (const v of free) taken.set(v, pass);
        snap({ st: all(free, "found"), fresh: free, hl: ["if !blocked[c] {", "order.push(c as i32);"], say: `${free.length === 1 ? `${free[0]} ide u redosled.` : `${join(free)} idu u redosled, po brojevima.`} ${pass === 1 && free.length > 1 ? "Među njima nema nijedne strelice: da jedan čeka drugog, ne bi oba bila slobodna. Zato je njihov međusobni red nevažan, i <b>mogli bi i istovremeno</b>." : pass > 1 && pass === 2 ? "Sve što su čekali je položeno u ranijem prolazu, dakle stoji levo od njih." : ""}` });
      }
      snap({ over: true, st: all([...taken.keys()], "found"), answer: [...taken.keys()], hl: ["while order.len() < n {"], say: `Poređani su svi: ${[...taken.keys()].join(", ")}. Trebalo je ${pass} ${plural(pass, "prolaz", "prolaza", "prolaza")}, koliko predmeta ima najduži lanac, i ukupno ${read} ${plural(read, "čitanje para", "čitanja para", "čitanja para")}${e && pass > 1 ? `, a parova je samo ${e}` : ""}.` });
      return f;
    },
    draw(f, input) {
      const done = new Map(f.taken), st = { ...all([...done.keys()], "seen"), ...f.st };
      return [...graph(input, st, Object.fromEntries(arrowsOf(input).filter(([b]) => done.has(b) && !f.fresh?.includes(b)).map((x) => [name(x), "ghost"]))),
        ...orderRow("o", 292, f.dead ? "odbačeno" : f.over ? "gotov redosled" : "redosled", [...done.keys()], (v) => (f.over || f.fresh?.includes(v) ? "found" : f.dead ? "dim" : "seen")),
        ...(done.size ? [mark.text("lp", 234, 342, "iz prolaza", { anchor: "end", cls: "label", size: 14 }), ...[...done].map(([v, p], i) => mark.text("p" + v, 271 + i * 48, 342, p, { anchor: "middle", cls: "label", size: 14 }))] : []),
        mark.text("lr", 234, 368, "pročitanih parova", { anchor: "end", cls: "label", size: 14 }), mark.text("read", 250, 369, f.read, { cls: "strong", size: 18 })];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ono što bi čovek radio sa spiskom na papiru: prođe ga, precrta sve što može odmah, pa krene ispočetka. To je ${concept("ponavljanje-prolaza", "ponavljanje prolaza")}.</p>`],
      ["Zašto je tačno", `
        <p>Predmet uđe u redosled tek kad je svako koga čeka položen u nekom <b>ranijem</b> prolazu, dakle već stoji levo.</p>
        <p>Ako prolaz ne donese nikoga, svaki od preostalih čeka nekoga ko je takođe preostao. Pošto ih je konačno mnogo, čekanje se negde zatvara u krug, i redosleda nema.</p>`],
      ["Šta dobijaš uz redosled", `
        <p>Svi iz istog prolaza su međusobno nezavisni, pa mogu da se polažu istovremeno. Broj prolaza je zato najmanji mogući broj semestara, kad u semestar staje koliko god predmeta: lanac od k predmeta ne može da se završi za manje od k semestara.</p>
        <p>U programima je to pitanje šta sme da se pokrene uporedo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · (n + e)).</b> Svaki prolaz je O(n + e), a ima ih koliko i predmeta u najdužem lancu. Na nasumičnom grafu sa 2.000 predmeta i 5.000 parova najduži lanac ima oko 16 predmeta, pa se mana skoro i ne vidi. Na lancu od 2.000 je 2.000 prolaza po 1.999 parova, skoro četiri miliona čitanja.</p>
        <p><b>Memorija, O(n)</b>: dva niza oznaka i redosled, ukupno oko 12 KB. Parovi se samo čitaju.</p>`],
      ["Zamke", `
        <ul><li><b>Petlja bez izlaza.</b> Ako se ne proveri da li je prolaz išta doneo, krug je beskonačna petlja.</li>
        <li><b>Oznake se prave iznova.</b> Ko je čekao u prošlom prolazu možda više ne čeka, pa ${code("blocked")} ne sme da se prenosi.</li>
        <li><b>Položeni moraju da budu označeni.</b> Zato ${code("blocked")} kreće kao kopija niza ${code("taken")}. Inače bi svi već položeni ušli u redosled još jednom.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("taken.clone()")} svaki put zauzme nov niz. Za ovu petlju je to sitnica prema čitanju parova.</li>
        <li>${concept("with-capacity", "with_capacity")} odmah zauzme mesto za svih n, pa se redosled nikad ne seli.</li></ul>`],
    ],
  };

  // ---------- 2. obrnut završni red ----------
  const finishOrder = {
    id: "zavrsni-red", tab: "2. Obrnut završni red", name: "Obrnut završni red", file: "finish_order", title: "Zapiši predmet kad završi, pa okreni zapis", height: 390,
    time: "O(n + e)", space: "O(n + e)",
    lead: "Obilazak u dubinu ide strelicama dok može. Predmet se zapiše tek kad je gotovo sve što on otključava. U zapisu su zato kasniji ispred ranijih, i dovoljno ga je okrenuti.",
    pro: "Jedan obilazak daje i redosled i, kad ga nema, sam krug", con: "Tri podatka po predmetu umesto jednog: oznaka, dokle se stiglo i mesto na putu",
    why: [["Prednost", "Stane čim naiđe na krug, pa je tada obično najbrže."], ["Mana", "Na ostalim ulazima nešto sporije od Kanovog algoritma, i teže se vidi zašto valja."]],
    frames(input) {
      const { n } = input, next = unlocks(input), f = [], way = [], done = [], entered = [];
      let told = false, met = false, at = null;
      const snap = (o) => f.push({ way: [...way], done: [...done], es: along(way, "active"), ...o });
      const visit = (b) => {
        const from = way.at(-1);
        way.push(b); entered.push(b);
        snap({ hl: from == null ? ["color[root] = ON_PATH;", "path.push(root);"] : ["color[a] = ON_PATH;", "path.push(a);"], say: from == null ? (entered.length === 1 ? `Kreće se od predmeta ${b}. On je na putu, ali se <b>još ne zapisuje</b>.` : `${b} još nije viđen, pa odatle kreće nov put.`) : `Strelica ${from} → ${b} vodi na nov predmet. Put je ${path(way)}.` });
        for (const a of next[b]) {
          if (way.includes(a)) {
            const ring = [...way.slice(way.indexOf(a)), a];
            snap({ ring, es: { ...along(way, "seen"), ...along(ring, "compare") }, answer: [], hl: ["if color[a] == ON_PATH {", "return Vec::new();"], say: `Strelica ${b} → ${a} vodi nazad na sopstveni put: ${path(ring)}. Tu se ne zna ko bi prvi završio, pa redosleda nema. Vraća se prazan niz${done.length ? ", a dosadašnji zapis se odbacuje" : ""}.` });
            return true;
          }
          if (done.includes(a)) {
            snap({ es: { ...along(way, "active"), [name([b, a])]: "compare" }, on: a, hl: ["let a = unlocks[next[b] as usize] as usize;"], say: met ? `${b} → ${a}: ${a} je već zapisan.` : `Strelica ${b} → ${a} vodi na završen predmet. On je već u zapisu, a ${b} će doći <b>posle</b> njega. Kad se zapis okrene, biće ispred, kako i treba.` });
            met = true;
            continue;
          }
          if (visit(a)) return true;
        }
        way.pop(); done.push(b);
        snap({ fresh: b, hl: ["color[b] = DONE;", "order.push(b as i32);"], say: !told ? `${b} ${next[b].length ? "je pregledao sve što otključava" : "ne otključava nikoga"}, pa je završen i <b>ulazi u zapis</b>. Kao prvi u zapisu biće poslednji u redosledu.` : next[b].length ? `${b} je završen. ${next[b].length === 1 ? `${next[b][0]}, koga otključava, već je` : `${join(next[b])}, koje otključava, već su`} levo u zapisu.` : `${b} ne otključava nikoga, pa se odmah zapisuje.` });
        told = true;
        return false;
      };
      for (let b = 0; b < n; b++) if (!done.includes(b) && visit(b)) return f;
      const order = [...done].reverse(), early = [...entered].reverse(), broken = arrowsOf(input).find(([b, a]) => entered.indexOf(b) > entered.indexOf(a));
      snap({ over: true, done: order, answer: order, hl: ["order.reverse();"], say: `Svi su zapisani. Okrenut zapis je redosled: ${order.join(", ")}. ${broken ? `Da se zapisivalo pri <b>ulasku</b>, bilo bi ${entered.join(", ")}, i tu ${broken[1]} stoji ispred ${broken[0]}, koga čeka. Zato se čeka završetak.` : "Ovde bi slučajno valjao i red ulaska, ali to ne mora da važi."}` });
      return f;
    },
    draw(f, input) {
      const st = { ...all(f.done, f.over ? "found" : "seen"), ...all(f.way, "active"), ...(f.ring ? all(f.ring, "compare") : {}), ...(f.on != null ? { [f.on]: "compare" } : {}) };
      return [...graph(input, st, f.es), ...strip("p", 296, "na putu", f.way.map((v) => ({ v, state: f.ring?.includes(v) ? "compare" : "active" }))),
        ...orderRow("d", 342, f.over ? "okrenut zapis" : "zapis, redom", f.done, (v) => (f.over || v === f.fresh ? "found" : f.ring ? "dim" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Najlakše je znati ko ide <b>poslednji</b>: predmet koji nikoga ne otključava. Iza njega ionako niko ne mora da dođe. Obilazak ${concept("pretraga-u-dubinu", "u dubinu")} ide pravo ka takvima, i zapisuje ih pri povratku. Tako redosled nastaje od kraja ka početku.</p>`],
      ["Zašto je obrnut završni red ispravan", `
        <p>Uzmi bilo koju strelicu b → a i pitaj ko je pre zapisan. Kad obilazak u b pogleda tu strelicu, a je u jednom od tri stanja:</p>
        <ul><li><b>nov</b>: ulazi se u njega, i b ne može da završi dok a ne završi;</li>
        <li><b>završen</b>: već je zapisan, a b još nije;</li>
        <li><b>na putu</b>: to je krug, i ${concept("dfs-sa-tri-boje", "obilazak se prekida")}.</li></ul>
        <p>U oba dozvoljena slučaja a je zapisan pre b. Posle okretanja je b ispred a. To važi za svaku strelicu, dakle redosled je ispravan.</p>`],
      ["Zašto ne red ulaska", `
        <p>Obilazak u predmet uđe čim naiđe na njega, i kad ga neko treći još čeka. U početnom primeru se u 2 stigne preko 4, a 5 tada još nije ni viđen, iako i on mora pre 2. Završni red nema taj problem, jer 2 i 5 porede trenutke kad su gotovi, a ne kad su nađeni.</p>`],
      ["Može i bez okretanja", `
        <p>Ako se strelice čuvaju u suprotnom smeru, od predmeta ka onima koje čeka, obilazak prvo stigne do onih koji ne čekaju nikoga. Završni red je tada odmah traženi redosled. To je isti postupak, samo se okreće graf umesto niza.</p>`],
      ["Sopstveni stek", `
        <p>Rekurzivni oblik je u zadatku ${problem("0207", "course_schedule", "Course Schedule")}. Ovde je isti obilazak sa stekom ${code("path")}, pa dužina lanca nije važna. Teškoća je što povratak mora da nastavi tamo gde se stalo. Zato ${code("next[b]")} pamti dokle se stiglo u susedima predmeta b, što bi kod rekurzije pamtila petlja u svakom pozivu.</p>
        <p>Predmet ostaje na steku i dok se obilaze njegovi susedi: čita se sa ${code("path.last()")}, a skida tek na kraju. Na steku je zato uvek ceo put, i zato se krug prepozna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e).</b> Svaki predmet jednom uđe na stek i jednom siđe, a ${code("next[b]")} samo raste, pa se svaka strelica pogleda jednom.</p>
        <p><b>Memorija, O(n + e).</b> Susedi su 4 bajta po paru. Uz to idu oznaka, dva mesta u susedima, mesto na putu i mesto u redosledu, za 2.000 predmeta najviše oko 42 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(&b) = path.last()")} samo pogleda vrh. Znak ${code("&")} prepiše broj, pa posle toga stek sme da se menja.</li>
        <li>${concept("swap-i-reverse", "reverse")} okrene niz u mestu, bez drugog niza.</li>
        <li>Oznaka je ${code("u8")} sa tri ${concept("const", "konstante")}, pa ${code("color")} ima jedan bajt po predmetu.</li></ul>`],
    ],
  };

  // ---------- 3. Kanov algoritam ----------
  const kahn = {
    id: "kan", tab: "3. Kanov algoritam", name: "Kanov algoritam", file: "kahn", title: "Redosled je ujedno i red čekanja", height: 400, best: true, technique: ["Kahn's algorithm"],
    time: "O(n + e)", space: "O(n + e)",
    lead: "Na kraj redosleda ide svako ko više nikoga ne čeka. Zatim se redosled čita od početka: svaki pročitani predmet otključava svoje, a oni koji time padnu na nulu dopisuju se na kraj.",
    pro: "Redosled nastaje odmah, sleva nadesno, i iz njega se vidi zašto valja", con: "Kad krug postoji, sazna to tek na kraju, i ne kaže koji je",
    why: [["Zašto ovo", "Najbrže od tri kad redosled postoji, bez rekurzije i bez oznaka."], ["Kada ne", "Kad je krug čest, ili kad korisniku treba ispisati koji je to krug."]],
    frames(input) {
      const { n } = input, next = unlocks(input), waiting = needs(input).map((x) => x.length), f = [];
      let told = false, partial = false;
      const order = [...Array(n).keys()].filter((c) => !waiting[c]);
      const snap = (o) => f.push({ waiting: [...waiting], order: [], head: 0, st: {}, ...o });
      snap({ hl: ["waiting[pair[0] as usize] += 1;"], say: `Uz svaki predmet stoji koliko ih još čeka, dakle koliko strelica ulazi u njega.` });
      if (order.length) snap({ order: [...order], st: all(order, "compare"), mark: order, hl: ["order.extend((0..num_courses).filter(|&c| waiting[c as usize] == 0));"], say: `${join(order)} ${order.length === 1 ? "ne čeka" : "ne čekaju"} nikoga, pa ${order.length === 1 ? "odmah ide" : "odmah idu"} u redosled. Još nisu obrađeni: <b>isti niz služi i kao odgovor i kao red onih koji čekaju obradu</b>.` });
      for (let head = 0; head < order.length; head++) {
        const b = order[head], opened = [], still = [];
        for (const a of next[b]) { waiting[a]--; if (waiting[a]) still.push(a); else { opened.push(a); order.push(a); } }
        let say = `Na redu je ${b}. `;
        say += !next[b].length ? `Nikoga ne otključava.` : `${opened.length ? `${join(opened)} ${opened.length === 1 ? "pada" : "padaju"} na nulu i ${opened.length === 1 ? "ide" : "idu"} na kraj redosleda. ${told ? "" : `Svi koje ${opened.length === 1 ? `${opened[0]} čeka` : "čekaju"} već su levo. `}` : ""}${still.length ? `${join(still)} ${still.length === 1 ? "pada" : "padaju"} na ${still.length === 1 ? waiting[still[0]] : `${join(still.map((a) => waiting[a]))}`}, i zato još ne ${still.length === 1 ? "može" : "mogu"}${partial ? "" : ": neko koga čeka" + (still.length === 1 ? "" : "ju") + " još nije obrađen"}.` : ""}`;
        if (opened.length) told = true;
        if (still.length) partial = true;
        snap({ order: [...order], head: head + 1, now: b, mark: next[b], st: { ...all(order.slice(head + 1), "compare"), ...all(opened, "found"), [b]: "active" }, opened, hl: ["let b = order[head] as usize;", ...(next[b].length ? ["waiting[a as usize] -= 1;"] : []), ...(opened.length ? ["order.push(a as i32);"] : [])], say });
      }
      const rest = [...Array(n).keys()].filter((v) => !order.includes(v));
      snap({ over: true, dead: !!rest.length, order: [...order], head: order.length, st: rest.length ? all(rest, "compare") : all(order, "found"), answer: rest.length ? [] : [...order], hl: rest.length ? ["if order.len() < n {", "order.clear();"] : ["while head < order.len() {"], say: rest.length ? `${order.length ? `U redosled je ušlo ${order.length} od ${n}.` : "Nijedan predmet nije na nuli, pa redosled nema ni prvog člana."} ${join(rest)} nikad ${rest.length === 1 ? "nije pao" : "nisu pali"} na nulu: krug. Deo redosleda nije odgovor, pa se niz isprazni.` : `Obrađeni su svi, i redosled je ${order.join(", ")}. Svaki predmet je upisan tek kad je obrađen poslednji koga čeka, pa su svi oni levo od njega.` });
      return f;
    },
    draw(f, input) {
      const read = f.order.slice(0, f.head).filter((v) => v !== f.now), st = { ...all(read, "dim"), ...f.st }, gone = f.order.slice(0, f.head);
      const es = Object.fromEntries(arrowsOf(input).filter(([b]) => gone.includes(b)).map((e) => [name(e), e[0] === f.now ? "active" : "ghost"]));
      return [...graph(input, st, es),
        mark.text("lw", 234, 326, "koliko ih čeka", { anchor: "end", cls: "label", size: 14 }),
        ...f.waiting.flatMap((k, v) => [mark.text("h" + v, 271 + v * 48, 298, v, { anchor: "middle", cls: "label", size: 12 }), mark.cell("c" + v, 250 + v * 48, 304, 42, 32, k, { size: 16, state: f.mark?.includes(v) ? (k ? "compare" : "found") : gone.includes(v) ? "dim" : "idle" })]),
        ...orderRow("o", 352, f.dead ? "odbačeno" : "redosled", f.order, (v) => (f.dead ? "dim" : f.over || f.opened?.includes(v) ? "found" : v === f.now ? "active" : read.includes(v) ? "seen" : "compare"))];
    },
    article: [
      ["Ideja", `
        <p>${concept("kanov-algoritam", "Kanov algoritam")} gradi redosled od početka. U svakom trenutku se zna ko više nikoga ne čeka, i svaki takav sme na sledeće mesto. Novi slobodni nastaju samo kad se neko obradi, i to samo među onima koje on otključava, pa se nikad ne traže po celom grafu.</p>`],
      ["Zašto je redosled ispravan", `
        <p>Uzmi bilo koju strelicu b → a. Broj uz a se zbog nje uveća na početku, a smanji tek kad se b obradi. Predmet a uđe u redosled kad broj padne na nulu, dakle posle obrade b. A b je obrađen tek pošto je i sam bio u redosledu. Zato je b levo od a.</p>
        <p>Ako neko nikad ne uđe, broj mu je ostao veći od nule: čeka nekoga ko takođe nije ušao. Nastavljajući tako unazad, predmeti se moraju ponoviti, i to je krug.</p>`],
      ["Jedan niz umesto dva", `
        <p>Uobičajen zapis ima red, ${concept("vecdeque", "VecDeque")}, i poseban niz za odgovor. Predmet iz reda izađe istim redom kojim je ušao, i odmah se prepiše u odgovor. Ta dva niza su zato isti niz: levo od ${code("head")} su obrađeni, a desno oni koji čekaju. Dovoljno je pamtiti dokle se stiglo.</p>`],
      ["Zašto redosleda ima više", `
        <p>Kad je slobodno više njih, svejedno je koji ide prvi. Red bira najstarijeg. Stek bi birao najnovijeg i dao drugi ispravan redosled. ${concept("binaryheap", "BinaryHeap")} okrenut na najmanji daje leksikografski najmanji redosled, uz O(log n) po predmetu. To je korisno kad rezultat mora da bude uvek isti, bez obzira na red parova u ulazu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e).</b> Svaki predmet se obradi jednom, a svaka strelica smanji jedan broj jednom.</p>
        <p><b>Memorija, O(n + e).</b> Susedi su 4 bajta po paru, a počeci, brojevi i redosled po 4 bajta po predmetu. Za 2.000 predmeta i 5.000 parova to je 44.004 bajta.</p>`],
      ["Susedi u jednom nizu", `
        <p>Svi susedi su u nizu ${code("unlocks")}, a delovi se znaju iz niza ${code("start")}, koji nastaje ${concept("prefiksni-zbirovi", "sabiranjem")}. U probnom merenju je to bilo oko 2,4 puta brže od ${code("Vec<Vec<u32>>")} za 2.000 predmeta i 5.000 parova, jer se memorija zauzme dvaput, a ne po jednom za svaki predmet. Na potpunom grafu sa dva miliona parova razlike nije bilo: tu je skoro sav posao u samim strelicama.</p>
        <p>Upis ide unazad, pa svaki ${code("start[b]")} sam sklizne sa kraja na početak svog dela, i ne treba mu kopija.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Petlja je ${code("while head < order.len()")}, a ne ${code("for b in &order")}. Niz raste dok se čita, a ${code("for")} bi ga pozajmio do kraja petlje i ${code("push")} se ne bi preveo.</li>
        <li>${concept("extend", "extend")} dopisuje početne slobodne u već zauzet niz. Sa ${code("collect")} bi se mesto tražilo iznova.</li>
        <li>${code("order.clear()")} isprazni niz, a isti ${code("Vec")} se vraća i kad redosleda nema.</li></ul>`],
    ],
  };

  LC.start({
    number: 210, title: "Course Schedule II", difficulty: "Srednje", url: "https://leetcode.com/problems/course-schedule-ii/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "redosled-zavisnosti",
      summary: "Redosled u kom se svi predmeti mogu položiti kad neki moraju pre drugih, ili prazan niz ako ga nema.",
      topics: ["Graph", "Depth-first search", "Queue", "Topological sort"],
      techniques: ["Three-color DFS", "Kahn's algorithm", "Repeated passes", "Prefix sums", "Depth-first search"],
      structures: ["Graph", "Stack", "Vec"],
      rust: ["const", "extend", "push and pop", "swap and reverse", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "broj predmeta", size: 3 }, { id: "pairs", label: "parovi [a,b]: b ide pre a", size: 46 }],
      presets: [
        { label: "Dva početka, jedan kraj", values: { n: "7", pairs: "[4,0] [5,0] [2,4] [2,5] [1,2] [3,6] [1,3]" } },
        { label: "LeetCode 1", values: { n: "2", pairs: "[1,0]" } },
        { label: "LeetCode 2", values: { n: "4", pairs: "[1,0] [2,0] [3,1] [3,2]" } },
        { label: "Krug usred grafa", values: { n: "7", pairs: "[1,0] [2,1] [3,2] [1,3] [4,3] [5,0] [6,5]" } },
        { label: "Lanac unazad", values: { n: "6", pairs: "[0,1] [1,2] [2,3] [3,4] [4,5]" } },
        { label: "Jedini redosled", values: { n: "4", pairs: "[2,0] [3,0] [1,0] [3,2] [1,2] [1,3]" } },
        { label: "Bez uslova", values: { n: "4", pairs: "" } },
      ],
      parse: (q) => parseInput(q, false),
      random: (rnd) => randomInput(rnd, false),
      /** Svaki ispravan redosled je dobar; prazan niz samo kad ispravnog nema. */
      valid(input, ans) {
        if (!countOrders(input)) return ans.length === 0;
        return ans.length === input.n && new Set(ans).size === input.n && input.pairs.every(([a, b]) => ans.includes(a) && ans.includes(b) && ans.indexOf(b) < ans.indexOf(a));
      },
    },
    scenes: [task, passes, finishOrder, kahn],
    compare: {
      nLabel: "broj predmeta",
      layouts: [["sparse", "redak, bez kruga"], ["dense", "gust, bez kruga"], ["chain", "lanac"], ["cycle", "redak, sa krugom"]],
      race: [10, 100, 1000, 2000],
      benchNote: "Redak graf ima 2,5 para po predmetu. Gust ima sve moguće parove dok ih je do 100.000, a za veće n nasumičnih 100.000; zadatak bi za n = 2.000 bez kruga dozvolio i 1.999.000. Brojevi predmeta i parovi su izmešani. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiji graf.",
      verdictTitle: "Izabrano: Kanov algoritam",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), pct = (a, b) => `${num(Math.round((a / b - 1) * 100))} %`;
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { sparse: "redak", dense: "gust", chain: "lanac", cycle: "sa krugom" }, names = { passes: "prolaz po prolaz", finish_order: "obrnut završni red" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => { const rows = bench[l].filter((b) => b[s] < b.kahn * 0.97); return rows.length ? [`${names[s]}, ${kinds[l]}: ${rows.map((b) => `${t(b[s])} prema ${t(b.kahn)} za n = ${num(b.n)}`).join(", ")}`] : []; }));
        const s = at("sparse", 2000), d = at("dense", 2000), c = at("chain", 2000);
        return `<p>Dva rešenja su linearna. Na retkom grafu sa 2.000 predmeta i 5.000 parova Kanovom algoritmu treba ${t(s.kahn)}, a obrnutom završnom redu ${t(s.finish_order)}. Razlika nije velika, ali Kanov algoritam je uz to kraći, ne traži oznake, i zašto je redosled ispravan vidi se iz samog postupka.</p>
        <ul><li><b>Zašto ne obrnut završni red:</b> za n = 2.000 traži ${s.finish_order > s.kahn ? `${pct(s.finish_order, s.kahn)} više vremena` : "jednako vremena"} na retkom grafu i ${c.finish_order > c.kahn ? `${pct(c.finish_order, c.kahn)} više` : "jednako"} na lancu. Svaki predmet mora i da se stavi na put i da se sa njega skine.</li>
        <li><b>Zašto ne prolaz po prolaz:</b> na retkom grafu je ${x(s.passes, s.kahn)} puta sporije, jer su lanci kratki. Na gustom je ${x(d.passes, d.kahn)} puta, a na lancu ${x(c.passes, c.kahn)} puta: ${t(c.passes)} prema ${t(c.kahn)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom grafu."} Kad krug postoji, obilazak u dubinu stane čim naiđe na njega, a Kanov algoritam prvo isprazni sve što može.</li></ul>`;
      },
      article: [
        ["Tri redosleda, sva tri ispravna", `
          <p>Za početni primer rešenja daju tri različita odgovora:</p>
          <table><thead><tr><th>rešenje</th><th>redosled</th><th>po čemu je takav</th></tr></thead><tbody>
          <tr><td>prolaz po prolaz</td><td>0, 6, 3, 4, 5, 2, 1</td><td>po grupama koje mogu istovremeno, u grupi po brojevima</td></tr>
          <tr><td>obrnut završni red</td><td>6, 3, 0, 5, 4, 2, 1</td><td>ceo lanac ostaje na okupu</td></tr>
          <tr><td>Kanov algoritam</td><td>0, 6, 4, 5, 3, 2, 1</td><td>ko se pre oslobodi, pre je na redu</td></tr></tbody></table>
          <p>Zato test ne sme da poredi sa jednim nizom, nego proverava svaki par.</p>`],
        ["Od početka ili od kraja", `
          <p>Kanov algoritam na sledeće mesto stavlja nekoga ko <b>nikoga više ne čeka</b>. Obilazak u dubinu popunjava mesta od poslednjeg, i stavlja nekoga koga <b>niko više ne čeka</b>. Prolaz po prolaz radi isto što i prvi, samo svaki put iznova otkriva ko je slobodan, umesto da to pamti.</p>`],
        ["Kada koje", `
          <ul><li><b>Treba samo redosled:</b> Kanov algoritam.</li>
          <li><b>Treba ispisati krug kad ga ima:</b> obilazak u dubinu. Kanov algoritam ostavi i one koji na krug samo čekaju.</li>
          <li><b>Treba znati šta može uporedo:</b> Kanov algoritam grupu po grupu, gde je grupa sve što je u redu na početku kruga. Daje iste grupe kao prolaz po prolaz, a ostaje linearan.</li>
          <li><b>Nekoliko desetina stavki, jednokratno:</b> i prolaz po prolaz je dovoljan, i najlakše se napiše bez greške.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzivan obilazak u dubinu.</b> Isti postupak, prikazan u zadatku ${problem("0207", "course_schedule", "Course Schedule")}. U probnom merenju je na retkom grafu bio nekoliko procenata brži od Kanovog algoritma, a na lancu sporiji od njega. Za toliku razliku se ne isplati da dubina poziva zavisi od ulaza.</li>
          <li><b>Stek umesto reda.</b> Takođe daje ispravan redosled, samo drugi. Tada odgovor mora da bude poseban niz.</li>
          <li><b>Isprobavanje svih redosleda.</b> ${concept("vracanje-unazad", "Vraćanje unazad")} ima smisla kad se traže svi ispravni redosledi, a ne jedan. Za sedam predmeta iz početnog primera ispravnih je 30.</li>
          <li><b>Sortiranje poređenjem.</b> Ne radi: za dva predmeta između kojih nema puta ne može da se kaže koji je manji, a „nijedan“ se ne prenosi dalje. Ako 0 mora pre 2, a 1 nije vezan ni za koga, 1 bi bio „jednak“ i sa 0 i sa 2, iako 0 i 2 nisu jednaki.</li></ul>`],
      ],
    },
  });
})();
