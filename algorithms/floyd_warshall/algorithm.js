// Floyd-Warshall: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const NAMES = "ABCDEF", NO_PATH = "nema puta", R = 22, INF = Infinity;
  const CX = 206, CY = 206, RING = 146;
  const name = (v) => NAMES[v];
  const key = (a, b) => `${a}>${b}`;
  const num = (x) => (x === INF || x == null ? "∞" : x === -INF ? "−∞" : String(x).replace("-", "−"));
  const N = (v) => `<code>${name(v)}</code>`;
  const V = (x) => `<code>${num(x)}</code>`;
  const P = (i, j) => `<code>${name(i)}→${name(j)}</code>`;
  const arrows = (p) => p.map(name).join(" → ");
  const list = (vs) => vs.map(N).join(", ");
  const plural = (k, one, few, many) => `${k} ${k % 10 === 1 && k % 100 !== 11 ? one : [2, 3, 4].includes(k % 10) && ![12, 13, 14].includes(k % 100) ? few : many}`;
  const sum = (a, b) => `${num(a)} ${b < 0 ? "−" : "+"} ${num(Math.abs(b))} = ${num(a + b)}`;
  const chain = (ws) => ws.map((w, i) => (i ? `${w < 0 ? "−" : "+"} ${Math.abs(w)}` : num(w))).join(" ");
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const copy = (m) => m.map((row) => [...row]);
  const link = (page, text) => `<a href="../${page}/index.html">${text}</a>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;

  // ---------- nezavisna provera ----------
  // Nabraja sve staze bez ponavljanja čvorova, iz svakog čvora. Bez matrice i bez popravljanja: graf ima najviše 6 čvorova.
  const memo = new WeakMap();
  function truth(input) {
    if (memo.has(input)) return memo.get(input);
    const { n, edges } = input, dist = range(n).map(() => Array(n).fill(INF)), onCycle = Array(n).fill(false);
    const walk = (trail, costs) => {
      const u = trail.at(-1), d = costs.at(-1);
      dist[trail[0]][u] = Math.min(dist[trail[0]][u], d);
      for (const [a, v, w] of edges) {
        if (a !== u) continue;
        const at = trail.indexOf(v);
        if (at < 0) walk([...trail, v], [...costs, d + w]);
        else if (d + w < costs[at]) trail.slice(at).forEach((x) => { onCycle[x] = true; });
      }
    };
    for (let s = 0; s < n; s++) walk([s], [0]);
    // Par nema najmanju cenu ako se usput može svratiti na negativan krug.
    const lost = range(n).map((i) => range(n).map((j) => onCycle.some((c, x) => c && dist[i][x] < INF && dist[x][j] < INF)));
    const t = { dist, lost, cycle: onCycle.includes(true) };
    memo.set(input, t);
    return t;
  }

  // ---------- račun za kadrove ----------
  /** Početne matrice: cena jedne ivice i prvi korak. Petlje koje nisu negativne ne menjaju nulu na dijagonali. */
  function start({ n, edges }) {
    const d = range(n).map((i) => range(n).map((j) => (i === j ? 0 : INF))), s = range(n).map(() => Array(n).fill(null));
    for (const [a, b, w] of edges) if (w < d[a][b]) { d[a][b] = w; s[a][b] = b; }
    return { d, s };
  }
  const badLoop = ({ edges }) => edges.find(([a, b, w]) => a === b && w < 0);
  const runs = new WeakMap();
  /** Floyd-Warshall sa zapisom: stanje pre svakog koraka i spisak popravki. Staje na negativnoj dijagonali. */
  function floydRun(input) {
    if (runs.has(input)) return runs.get(input);
    const { n } = input, { d, s } = start(input), before = [], fixes = [];
    let stop = badLoop(input) ? { k: badLoop(input)[0], loop: true } : null;
    for (let k = 0; k < n && !stop; k++) {
      before.push({ d: copy(d), s: copy(s) }); fixes.push([]);
      for (let i = 0; i < n && !stop; i++) {
        for (let j = 0; j < n; j++) {
          if (d[i][k] === INF || d[k][j] === INF || d[i][k] + d[k][j] >= d[i][j]) continue;
          fixes[k].push({ i, j, had: d[i][j], a: d[i][k], b: d[k][j] });
          d[i][j] = d[i][k] + d[k][j]; s[i][j] = s[i][k];
          fixes[k].at(-1).after = { d: copy(d), s: copy(s) };
        }
        if (d[i][i] < 0) stop = { k, i };
      }
    }
    const out = { d, s, before, fixes, stop };
    runs.set(input, out);
    return out;
  }
  /** Put po matrici sledećeg koraka, ili null. */
  function follow(s, i, j) {
    const p = [i];
    while (p.at(-1) !== j) { const x = s[p.at(-1)][j]; if (x == null || p.length > 12) return null; p.push(x); }
    return p;
  }
  const costs = (input, p) => { const { d } = start(input); return p.slice(1).map((v, i) => (p[i] === v ? badLoop(input)[2] : d[p[i]][v])); };
  const total = (ws) => ws.reduce((a, b) => a + b, 0);
  const sumText = (ws) => (ws.length > 1 ? `${chain(ws)} = ${num(total(ws))}` : num(total(ws)));
  /** Prost negativan krug kroz `v`, najkraći po broju ivica; null ako ga nema. */
  function cycleThrough(input, v) {
    let best = null;
    const walk = (p, d) => {
      for (const [a, b, w] of input.edges) {
        if (a !== p.at(-1)) continue;
        if (b === v) { if (d + w < 0 && (!best || p.length < best.length - 1)) best = [...p, v]; } else if (!p.includes(b)) walk([...p, b], d + w);
      }
    };
    walk([v], 0);
    return best;
  }
  const pathAnswer = (d, p) => (p ? `${num(d)}, put ${arrows(p)}` : NO_PATH);
  const cycleAnswer = (v) => `negativan krug kroz ${name(v)}`;

  // ---------- crtanje ----------
  // Čvorovi su na kružnici, pa nijedna ivica ne može da prođe preko tuđeg čvora.
  const pos = (v, n) => { const a = ((n === 2 ? 180 : -90) + (360 / n) * v) * (Math.PI / 180); return n === 1 ? [CX, CY] : [CX + RING * Math.cos(a), CY + RING * Math.sin(a)]; };
  /** Mesto za natpis petlje: iznad ili ispod čvora, malo ka spolja. */
  const loopAt = (v, n) => { const [x, y] = pos(v, n); return [x + Math.sign(Math.round(x - CX)) * 10, y + (y < CY - 5 ? -R - 8 : R + 18)]; };
  const places = new WeakMap();
  /** Krajevi ivica i mesto za cenu, jednom po ulazu: cena ide na prvo mesto duž ivice na kom ne smeta. */
  function lines(input) {
    if (places.has(input)) return places.get(input);
    const { n } = input, { d } = start(input), all = [], at = range(n).map((v) => pos(v, n));
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && input.edges.some(([x, y]) => x === a && y === b)) all.push([a, b, d[a][b]]);
    const has = new Set(all.map(([a, b]) => key(a, b)));
    const out = all.map(([a, b, w]) => {
      const [ax, ay] = at[a], [bx, by] = at[b], len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
      const s = has.has(key(b, a)) ? 9 : 0, ox = -uy * s, oy = ux * s;
      return { a, b, w, x1: ax + ox + ux * (R + 2), y1: ay + oy + uy * (R + 2), x2: bx + ox - ux * (R + 4), y2: by + oy - uy * (R + 4) };
    });
    const boxes = at.map(([x, y]) => [x - R, y - R, x + R, y + R]);
    for (const [a, b] of input.edges) if (a === b) { const [x, y] = loopAt(a, n); boxes.push([x - 22, y - 12, x + 22, y + 4]); }
    const gap = (p, l) => { const dx = l.x2 - l.x1, dy = l.y2 - l.y1, t = Math.max(0, Math.min(1, ((p.x - l.x1) * dx + (p.y - l.y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - l.x1 - t * dx, p.y - l.y1 - t * dy); };
    for (const l of out) {
      const half = 16;
      let best = null;
      for (let t = 0.1; t < 0.9; t += 0.02) {
        const p = { x: l.x1 + (l.x2 - l.x1) * t, y: l.y1 + (l.y2 - l.y1) * t }, box = [p.x - half, p.y - 9, p.x + half, p.y + 9];
        const hits = boxes.filter((q) => box[0] < q[2] && q[0] < box[2] && box[1] < q[3] && q[1] < box[3]).length;
        const cost = hits * 100 + out.filter((o) => o !== l && gap(p, o) < 13).length * 3 + Math.abs(t - 0.45);
        if (!best || cost < best.cost) best = { cost, box, ...p };
      }
      l.at = best;
      boxes.push(best.box);
    }
    places.set(input, out);
    return out;
  }
  /** st: stanja čvorova, es: stanja ivica, weight: cena za ispis umesto prave (pomerene cene). */
  function graph(input, { st = {}, es = {}, weight = null }) {
    const { n } = input, m = [];
    for (const l of lines(input)) {
      const state = es[key(l.a, l.b)] ?? "idle";
      m.push(mark.link("e" + key(l.a, l.b), l.x1, l.y1, l.x2, l.y2, { arrow: true, state }));
      m.push(mark.text("w" + key(l.a, l.b), l.at.x, l.at.y + 5, num(weight ? weight(l.a, l.b, l.w) : l.w), { anchor: "middle", cls: "strong", size: 15, onWire: true, state: state === "dim" ? "dim" : "idle" }));
    }
    for (let v = 0; v < n; v++) {
      const [x, y] = pos(v, n), loops = input.edges.filter(([a, b]) => a === v && b === v).map((e) => e[2]);
      m.push(mark.cell("n" + v, x - R, y - R, 2 * R, 2 * R, name(v), { round: true, size: 18, state: st[v] ?? "idle" }));
      // Petlja nije strelica, nego natpis uz čvor.
      if (loops.length) { const [lx, ly] = loopAt(v, n); m.push(mark.text("loop" + v, lx, ly, `↺ ${num(Math.min(...loops))}`, { anchor: "middle", cls: "strong", size: 13 })); }
    }
    return m;
  }
  const onPath = (p, state) => (p ? Object.fromEntries(p.slice(1).map((v, i) => [key(p[i], v), state])) : {});
  const label = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "label", size: 13, ...o });
  const GX = 470, PITCH = 47, CW = 44;
  const TOP = { y: 42, h: 28, step: 30 }, LOW = { y: 268, h: 22, step: 24 };
  /** Matrica n × n: red je „odakle“, kolona „kuda“. */
  function grid(k, at, title, rows, state = () => "idle", show = num) {
    const n = rows.length, m = [label(k + "t", GX - 22, at.y - 24, title)];
    for (let v = 0; v < n; v++) {
      m.push(label(`${k}c${v}`, GX + v * PITCH + CW / 2, at.y - 6, name(v), { anchor: "middle" }));
      m.push(label(`${k}r${v}`, GX - 14, at.y + v * at.step + at.h / 2 + 5, name(v), { anchor: "middle" }));
    }
    rows.forEach((row, i) => row.forEach((x, j) => m.push(mark.cell(`${k}${i}_${j}`, GX + j * PITCH, at.y + i * at.step, CW, at.h, show(x), { size: 13, state: state(i, j) }))));
    return m;
  }
  const letter = (x) => (x == null ? "·" : name(x));
  const ask = (input) => label("ask", 24, 20, `pitanje: ${name(input.from)} → ${name(input.to)}`, { size: 14 });
  const note = (text) => mark.text("note", 24, 420, text, { cls: "strong", size: 17 });
  /** Trougao i→k, k→j, i→j: iste boje u matrici i u grafu. */
  const tri = (h) => (i, j) => (i === h.i && j === h.j ? (h.better === false ? "dim" : "found") : i === h.i && j === h.k ? "compare" : i === h.k && j === h.j ? "active" : "idle");
  function halves(h, s) {
    const left = follow(s, h.i, h.k), right = follow(s, h.k, h.j);
    return { st: { [h.i]: "compare", [h.j]: "found", [h.k]: "active" }, es: { ...onPath(left, "compare"), ...onPath(right, "active") }, left, right };
  }

  // ---------- negativan krug, zajednički kadrovi ----------
  /** Krug, pa parovi bez najmanje cene. `v` je čvor koji rešenje prijavljuje. */
  function cycleFrames(input, v, extra = {}) {
    const t = truth(input), loop = cycleThrough(input, v), out = [];
    if (loop) {
      const ws = costs(input, loop);
      out.push({ ...extra, st: Object.fromEntries(loop.map((x) => [x, "compare"])), es: onPath(loop, "compare"), note: sumText(ws), say: `Krug <code>${arrows(loop)}</code> košta <code>${sumText(ws)}</code>. Svaki nov obilazak još spusti cenu, pa „najmanja“ ne postoji.` });
    }
    const count = t.lost.flat().filter(Boolean).length, { n } = input, kept = t.dist.flat().filter((d, c) => d < INF && !t.lost[Math.floor(c / n)][c % n]).length;
    out.push({ ...extra, st: { [v]: "compare" }, es: onPath(loop, "compare"), lostGrid: true, note: cycleAnswer(v), answer: cycleAnswer(v), say: `Ne propada sve. Bez najmanje cene (−∞) su samo parovi koji usput mogu da <b>svrate na krug</b>: iz <code>i</code> se stiže do njega, a sa njega do <code>j</code>. Ovde ih je ${count}. ${kept ? `Preostalih ${kept} sa putem ima svoju cenu kao i pre.` : "Nijedan par sa putem nije pošteđen."} Funkcija obećava cene za sve parove, pa vraća grešku sa čvorom ${N(v)}.` });
    return out;
  }
  const lostGrid = (input) => { const t = truth(input); return grid("g", TOP, "−∞: usput može da se svrati na krug", t.dist.map((row, i) => row.map((d, j) => (t.lost[i][j] ? -INF : d))), (i, j) => (t.lost[i][j] ? "compare" : t.dist[i][j] < INF ? "found" : "idle")); };
  const anyCycleNode = (input) => floydRun(input).stop.k;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: najjeftiniji put između svaka dva čvora", height: 440,
    lead: "Graf je usmeren, a cene smeju da budu negativne. Za <b>svaki par</b> čvorova nađi najjeftiniji put, ili prijavi da negativan krug to onemogućava.",
    article: [
      ["Zadatak svojim rečima", `
        <p>${link("dijkstra", "Dijkstra")} i ${link("bellman_ford", "Bellman-Ford")} odgovaraju na pitanje „koliko košta iz <code>A</code> do svih ostalih“. Ovde se traži cela tabela rastojanja, kakva stoji na poslednjoj strani auto-karte: red je odakle, kolona je kuda. Za <code>n</code> čvorova to je <code>n²</code> odgovora.</p>
        <p>Uz svaku cenu treba i sam put. Ako negde postoji krug koji košta manje od nule, najmanje cene ne postoje, pa je odgovor greška.</p>
        <pre>A→C 1, C→D −2, D→B 2, B→E 2   pa je   A→E = 3</pre>`],
      ["Zapažanje: razvrstaj puteve po tome kroz koga prolaze", `
        <p>Bellman-Ford puteve razvrstava po broju ivica. Ovde je merilo drugo: <b>koje čvorove put sme da koristi usput</b>. Krajevi se ne računaju, samo unutrašnjost.</p>
        <p>Dok ne sme nijedan, jedini put je jedna ivica. Zatim dozvolimo <code>A</code>, pa <code>A</code> i <code>B</code>, i tako redom. Kad se dozvoli novi čvor <code>k</code>, za svaki par postoje samo dve mogućnosti:</p>
        <ul><li>najbolji put ne ide kroz <code>k</code>, pa je to onaj koji već imamo;</li>
        <li>ide kroz <code>k</code>. Tada ga <code>k</code> deli na dva dela, <code>i→k</code> i <code>k→j</code>, a <b>nijedan od njih nema <code>k</code> u unutrašnjosti</b>. Oba su zato već izračunata, u prethodnom koraku.</li></ul>
        <pre>novo(i, j) = manje od  staro(i, j)
                     i  staro(i, k) + staro(k, j)</pre>`],
      ["Zašto se kroz k prolazi samo jednom", `
        <p>Ako bi put kroz <code>k</code> prošao dvaput, između ta dva prolaska bio bi krug. Negativnih krugova nema, pa njegovo izbacivanje ne poskupljuje put. Zato uvek postoji najjeftiniji put na kom se <code>k</code> javlja najviše jednom, i rez je jednoznačan.</p>
        <p>Ovo je jedino mesto u dokazu gde se koristi da negativnog kruga nema. Znak pojedinačne ivice se nigde ne pominje, pa negativne ivice ne smetaju.</p>`],
      ["Koliko je to posla", `
        <p>Za svaki od <code>n</code> dozvoljenih čvorova postavi se jedno pitanje za svaki od <code>n²</code> parova: ukupno <code>n³</code>. Za 5 čvorova to je 125, a za 1.000 milijarda. Samih puteva je mnogo više: između dva čvora gustog grafa sa 20 čvorova ima ih preko 10<sup>16</sup>.</p>
        <p>To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: mnogo puteva, a malo različitih potpitanja.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Dijagonala je 0.</b> Stajanje u mestu je put bez ijedne ivice. Petlja <code>A→A</code> sa cenom 3 to ne menja, a sa cenom −1 je već negativan krug.</li>
        <li><b>Više ivica između istih čvorova.</b> U matricu staje jedna, i mora da bude najjeftinija, a ne poslednja pročitana.</li>
        <li><b>„Nema puta“ nije veliki broj.</b> Ako se ∞ zapiše kao običan broj, zbir sa negativnom cenom ispadne malo manji od njega, i nedostupan par odjednom dobije „put“.</li>
        <li><b>Neusmerena negativna ivica</b> su dve usmerene, dakle negativan krug od dva čvora.</li></ul>`],
    ],
    frames(input) {
      const { n, from, to, edges } = input, f = [], { d, s } = start(input), run = floydRun(input), t = truth(input);
      const pairs = edges.map(([a, b]) => key(a, b)), twice = pairs.find((p, i) => pairs.indexOf(p) !== i), loop = edges.find(([a, b]) => a === b);
      const extra = `${twice ? ` Između ${N(+twice[0])} i ${N(+twice[2])} ima više ivica, pa u polje ide najjeftinija.` : ""}${loop && loop[2] >= 0 ? ` Petlja na ${N(loop[0])} (znak ↺) ne menja ništa: ostati u mestu je besplatno.` : ""}`;
      f.push({ st: { [from]: "compare", [to]: "found" }, rows: d, say: `Desno je ono što se zna odmah: red je <b>odakle</b>, kolona <b>kuda</b>, a u polju cena jedne ivice. Dijagonala je 0, a ∞ znači da direktne ivice nema.${extra} Treba popuniti celu tabelu, ${n * n} polja. Pratićemo jedno: ${P(from, to)}.` });
      if (t.cycle) {
        const v = anyCycleNode(input);
        f.push({ st: { [v]: "compare" }, rows: d, say: `Pogledaj šta se dešava kad se iz ${N(v)} krene i vrati u isti čvor. Na dijagonali piše 0, jer stajanje ne košta ništa. Da li može jeftinije?` });
        f.push(...cycleFrames(input, v, { rows: d }));
        return f;
      }
      const story = [];
      const add = (title, p, cost, state) => story.push({ title, path: p, cost, state });
      const first = follow(s, from, to);
      add("niko", first, d[from][to]);
      const done = () => story.map((x) => ({ ...x }));
      f.push({ story: done(), st: { [from]: "compare", [to]: "found" }, es: onPath(first, "found"), say: from === to ? `Polazak i cilj su isti čvor, pa je put prazan i košta 0. Pitanje je samo može li išta da bude jeftinije od toga.` : `Puteve od ${N(from)} do ${N(to)} razvrstajmo po tome <b>kroz koje čvorove prolaze usput</b>. Ako usput ne sme niko, ostaje samo direktna ivica: ${first ? V(d[from][to]) : "nema je, pa je cena ∞"}.` });
      let told = false;
      for (let k = 0; k < n; k++) {
        const b = run.before[k], a = b.d[from][k], c = b.d[k][to], old = b.d[from][to], better = a + c < old, title = `${range(k + 1).map(name).join(" ")}`;
        const allowed = Object.fromEntries(range(k).map((v) => [v, "seen"])), base = { prev: b.d, k };
        const now = run.before[k + 1] ?? run;
        if (k === from || k === to) {
          add(title, follow(now.s, from, to), now.d[from][to]);
          f.push({ ...base, story: done(), st: { ...allowed, [from]: "compare", [to]: "found", [k]: "active" }, es: onPath(follow(now.s, from, to), "found"), say: `Dozvoljavamo i ${N(k)}. On je ${k === from ? "početak" : "kraj"} ovog puta, pa prolaz kroz njega ne donosi ništa: bio bi to krug nazad u isti čvor. Cena ostaje ${V(old)}.` });
          continue;
        }
        const h = halves({ i: from, j: to, k }, b.s);
        if (!better) {
          add(title, follow(now.s, from, to), now.d[from][to]);
          f.push({ ...base, tri: { i: from, j: to, k }, story: done(), st: { ...allowed, ...h.st }, es: h.es, say: `Dozvoljavamo i ${N(k)}. Put preko njega bi bio spoj ${P(from, k)} i ${P(k, to)}${a === INF || c === INF ? `, ali ${a === INF ? P(from, k) : P(k, to)} je ∞, pa spoja nema` : `: <code>${sum(a, c)}</code>, što nije manje od ${V(old)}`}. Ostaje stari put.` });
          continue;
        }
        f.push({ ...base, tri: { i: from, j: to, k }, story: done(), st: { ...allowed, ...h.st }, es: h.es, note: sum(a, c), say: `Dozvoljavamo i ${N(k)}. Put kroz njega ima dva dela, ${P(from, k)} i ${P(k, to)}. ${told ? "Oba su opet u matrici od pre ovog koraka." : `Nijedan od ta dva dela nema ${N(k)} <b>u unutrašnjosti</b>, jer bi inače put kroz njega prošao dvaput, a krug nikad ne pomaže. Zato su oba <b>već izračunata</b>: to su istaknuta polja dole, iz vremena kad ${N(k)} još nije smeo.`}` });
        told = true;
        add(title, follow(now.s, from, to), now.d[from][to], "found");
        f.push({ ...base, tri: { i: from, j: to, k }, story: done(), st: { ...allowed, ...h.st }, es: onPath(follow(now.s, from, to), "found"), note: sum(a, c), say: `<code>${sum(a, c)}</code> je manje od ${V(old)}, pa je novi najbolji put <code>${arrows(follow(now.s, from, to))}</code>. Druge mogućnosti nema: put ili ne ide kroz ${N(k)} i ostaje stari, ili je baš ovaj spoj.` });
        story.at(-1).state = undefined;
      }
      const p = follow(run.s, from, to), ans = pathAnswer(run.d[from][to], p);
      f.push({ rows: run.d, rowsTitle: "svi parovi, svi čvorovi dozvoljeni", matrix: run.d, mark: [from, to], st: p ? Object.fromEntries(p.map((v) => [v, "found"])) : { [from]: "compare", [to]: "compare" }, es: onPath(p, "found"), note: ans, answer: ans, say: `Svi čvorovi su dozvoljeni, pa je ovo konačno: ${p ? `${P(from, to)} košta ${V(run.d[from][to])}` : `od ${N(from)} do ${N(to)} puta nema`}. Isto pitanje se u svakom koraku postavi za <b>svaki</b> par, pa se popuni cela tabela: ${n} · ${n} · ${n} = ${n ** 3} poređenja.` });
      return f;
    },
    draw(f, input) {
      const m = [ask(input), ...graph(input, f)];
      if (f.lostGrid) m.push(...lostGrid(input));
      else if (f.rows) m.push(...grid("g", TOP, f.rowsTitle ?? "cena jedne ivice", f.rows, (i, j) => ((f.mark ? i === f.mark[0] && j === f.mark[1] : i === input.from && j === input.to) ? "found" : f.mark && f.rows[i][j] < INF ? "seen" : "idle")));
      if (f.story) {
        m.push(label("sh1", 424, 18, "sme usput"), label("sh2", 540, 18, "najbolji put"), label("sh3", 728, 18, "cena", { anchor: "middle" }));
        f.story.forEach((x, r) => {
          const y = 28 + r * 28, last = r === f.story.length - 1;
          m.push(mark.text("sa" + r, 424, y + 17, x.title, { size: 13, cls: "strong" }), mark.text("sp" + r, 540, y + 17, x.path ? x.path.map(name).join("→") : "nema", { size: 13 }), mark.cell("sc" + r, 706, y, 44, 24, num(x.cost), { size: 13, state: x.state ?? (last ? "seen" : "idle") }));
        });
      }
      if (f.prev) m.push(...grid("p", LOW, `cene pre nego što ${name(f.k)} sme`, f.prev, f.tri ? (i, j) => { const s = tri(f.tri)(i, j); return s === "found" ? "seen" : s; } : (i, j) => (i === input.from && j === input.to ? "seen" : "idle")));
      if (f.note) m.push(note(f.note));
      return m;
    },
  };

  // ---------- zajednički kraj: čitanje puta ----------
  function readPath(input, snap, d, s, hl) {
    const { from, to } = input, p = follow(s, from, to), ans = pathAnswer(d[from][to], p);
    if (!p) { snap({ look: [from, to], answer: ans, hl: hl.none, say: `Gotovo. Polje ${P(from, to)} je ostalo ∞: puta nema, i funkcija za njega vraća <code>None</code>.` }); return; }
    for (let x = 0; x < p.length - 1; x++) snap({ steps: p.slice(0, x + 1), st: { [to]: "found", [p[x]]: "active" }, es: onPath(p.slice(0, x + 2), "found"), hl: hl.step, say: x === 0
      ? `Sve je izračunato. Put čitamo iz donje matrice, uvek iz kolone cilja ${N(to)}: red ${N(p[0])} kaže „prvo u ${N(p[1])}“.`
      : `Sad smo u ${N(p[x])}, pa gledamo <b>njegov</b> red, ista kolona: dalje u ${N(p[x + 1])}.` });
    const ws = costs(input, p);
    snap({ st: Object.fromEntries(p.map((v) => [v, "found"])), es: onPath(p, "found"), look: [from, to], answer: ans, note: ans, hl: hl.done, say: p.length > 1 ? `Stigli smo. Put je <code>${arrows(p)}</code>, a cene ivica na njemu daju <code>${sumText(ws)}</code>, koliko i piše u gornjoj matrici.` : `Polazak i cilj su isti čvor: put je samo ${N(from)}, a cena 0.` });
  }
  /** Dve matrice desno: cene gore, sledeći korak dole. */
  function drawBoard(f, input, titles) {
    const m = [ask(input), ...graph(input, f)];
    if (f.lostGrid) m.push(...lostGrid(input));
    else m.push(...grid("g", TOP, f.topTitle ?? titles[0], f.d, f.top ?? ((i, j) => (f.look && i === f.look[0] && j === f.look[1] ? "found" : "idle"))));
    if (f.s) m.push(...grid("s", LOW, f.lowTitle ?? titles[1], f.s, f.low ?? ((i, j) => (f.steps && j === input.to && f.steps.includes(i) ? (f.steps.at(-1) === i ? "active" : "seen") : "idle")), f.lowShow ?? letter));
    if (f.note) m.push(note(f.note));
    return m;
  }
  const loopFrames = (input, snap, hl) => {
    const [v, , w] = badLoop(input);
    snap({ st: { [v]: "compare" }, hl, note: `${name(v)}→${name(v)} košta ${num(w)}`, say: `Pri upisu ivica nailazimo na petlju ${P(v, v)} sa cenom ${V(w)}. Ona počinje i završava se u istom čvoru, dakle već je negativan krug. Nema šta dalje da se računa.` });
    cycleFrames(input, v).slice(-1).forEach((x) => snap({ ...x, hl }));
  };

  // ---------- 1. udvostručavanje ----------
  const doubling = {
    id: "udvostrucavanje", tab: "1. Udvostručavanje", name: "Udvostručavanje", file: "doubling", title: "Udvostručavanje: najviše 1, 2, 4, 8 ivica", height: 440,
    time: "O(V³ log V)", space: "O(V²)",
    lead: "Prvo merilo koje padne na pamet je broj ivica. Dva najbolja puta od po m ivica daju najbolji od 2m, pa se dužina svaki put udvostruči.",
    pro: "Direktan nastavak tabele iz Bellman-Forda; isti obrazac kao stepenovanje matrice", con: "Svaki red veličine dužine traži ceo prolaz od V³; troši dva para matrica",
    article: [
      ["Ideja: nastavi tabelu iz Bellman-Forda", `
        <p>Na stranici ${link("bellman_ford", "Bellman-Ford")} red <code>k</code> tabele sadrži najjeftinije puteve sa najviše <code>k</code> ivica, od jednog čvora. Za sve parove je to cela matrica po svakom <code>k</code>, a dodavanje jedne po jedne ivice traži <code>n</code> takvih matrica: O(V⁴) na gustom grafu.</p>
        <p>Ali put od najviše <code>2m</code> ivica može da se preseče na dva dela od po najviše <code>m</code>. Ako znamo sve parove za <code>m</code>, znamo ih i za <code>2m</code>:</p>
        <pre>novo(i, j) = najmanje po svim k od  staro(i, k) + staro(k, j)</pre>
        <p>Dužine su 1, 2, 4, 8, ..., pa je za 1.000 čvorova dovoljno deset koraka umesto hiljadu.</p>`],
      ["To je množenje matrica", `
        <p>U običnom proizvodu polje <code>(i, j)</code> je <b>zbir proizvoda</b> reda <code>i</code> i kolone <code>j</code>. Ovde je <b>najmanji zbir</b>. Sabiranje je zamenjeno minimumom, a množenje sabiranjem, a oblik petlji je isti. Uloga nule pripada ∞, a uloga jedinice nuli, pa je „jedinična matrica“ ona sa nulama na dijagonali.</p>
        <p>Udvostručavanje je zato ${concept("stepenovanje-matrice", "stepenovanje matrice")}: kvadrat, pa kvadrat kvadrata. Brzo množenje matrica (Strassenovo) ovde ne pomaže, jer koristi oduzimanje, a minimum se ne može „oduzeti“.</p>`],
      ["Zašto je tačno", `
        <p>Na početku matrica zna sve puteve sa najviše jednom ivicom. Put sa najviše <code>2m</code> ivica ima čvor na sredini, a obe polovine imaju najviše <code>m</code>. Najmanja cena po svim sredinama je zato tačno najjeftiniji takav put. Najjeftiniji put bez ponavljanja čvorova ima najviše <code>n − 1</code> ivica, pa se posle oko log₂ n udvostručavanja zna sve.</p>
        <p>Petlja ide do <code>n</code>, a ne do <code>n − 1</code>: za cene bi bilo dovoljno i manje, ali negativan krug može da ima svih <code>n</code> ivica, i tek tada se vidi kao negativan broj na dijagonali.</p>`],
      ["Gde se gubi", `
        <p>U svakom koraku svako polje pita <b>svaki</b> čvor <code>k</code> da li je dobra sredina. U sledećem koraku pita sve iste ponovo, za duplo duže puteve. Isti čvor se tako ispituje log V puta.</p>
        <p>Floyd-Warshall svaki čvor ispita <b>jednom</b>. Ne pita gde je sredina, nego da li put prolazi kroz <code>k</code>, a na to je dovoljan jedan odgovor. Tu nestaje log V.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V³ log V).</b> Za 1.000 čvorova do deset puta po milijardu koraka. Ako se matrica ranije umiri, staje se ranije: na grafu sa kratkim putevima to je desetak ivica, dakle četiri do pet udvostručavanja.</p>
        <p><b>Memorija O(V²)</b>, ali četiri matrice: stare i nove cene, stari i novi koraci. Mora da se čita iz stare, jer bi se inače broj ivica izgubio. Rezultat bi i tada bio tačan, ali se za polje više ne bi znalo koliko ivica pokriva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Redosled petlji <code>i, k, j</code>.</b> Ovde je to dozvoljeno, jer se čita iz stare, a piše u novu matricu, pa redosled ne može da pokvari rezultat. U Floyd-Warshallu isti taj redosled <b>greši</b>, vidi scenu „Redosled petlji“.</li>
        <li><b><code>match second { NO_PATH => NO_PATH, ... }</code></b> koristi konstantu kao obrazac. Da je ime napisano malim slovima, bilo bi to novo ime koje hvata svaku vrednost.</li>
        <li><b><code>dist = new</code></b> ne kopira ništa, nego preuzme vektor, a stari se oslobodi.</li></ul>`],
    ],
    frames(input) {
      const { n, from, to } = input, f = [];
      let { d, s } = start(input), reach = 1, asked = 0;
      const snap = (o) => f.push({ d: copy(d), s: copy(d), lowShow: num, reach, ...o });
      const T = (m) => `najviše ${plural(m, "ivica", "ivice", "ivica")}`;
      const base = () => ({ topTitle: T(reach), lowTitle: `${T(reach * 2)} (nova)`, low: () => "dim" });
      if (badLoop(input)) { snap({ topTitle: T(1), s: null, hl: ["let mut dist = vec![NO_PATH; n * n];"], say: `Matrica počinje sa ∞ i nulama na dijagonali, pa se upisuju ivice.` }); loopFrames(input, (o) => snap({ topTitle: T(1), s: null, ...o }), ["if u == v && w < 0 {"]); return f; }
      snap({ topTitle: T(1), s: null, look: [from, to], hl: ["let mut reach = 1;"], say: `Početna matrica zna sve puteve sa <b>najviše jednom</b> ivicom. Merilo je ovde dužina puta, kao u tabeli na stranici Bellman-Ford.` });
      if (n === 1) snap({ topTitle: T(1), s: null, hl: ["while reach < n {"], say: "Čvor je samo jedan, pa nema šta da se udvostručuje: petlja se nijednom ne izvrši." });
      let told = false;
      while (reach < n) {
        const nd = copy(d), ns = copy(s), fixes = [];
        for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) if (d[i][k] + d[k][j] < nd[i][j]) { nd[i][j] = d[i][k] + d[k][j]; ns[i][j] = s[i][k]; const old = fixes.find((x) => x.i === i && x.j === j); if (old) old.k = k; else fixes.push({ i, j, k }); }
        asked += n ** 3;
        const neg = range(n).find((v) => nd[v][v] < 0);
        snap({ ...base(), s: copy(d), hl: ["let mut new = dist.clone();"], say: told ? `Isti postupak, samo su sada polovine duže: u gornjoj matrici imaju ${T(reach)}, pa spoj ima ${T(reach * 2)}. Svih ${n} čvorova se opet ispituje za svako polje.` : `Nova matrica, dole, kreće kao kopija stare. Za svako njeno polje pitamo svih ${n} čvorova: „jesi li ti sredina?“. Obe polovine se čitaju iz <b>gornje</b> matrice i imaju ${T(reach).replace("ivica", "ivicu")}, pa spoj ima ${T(reach * 2)}.` });
        const show = [...fixes].sort((a, b) => (b.i === from && b.j === to) - (a.i === from && a.j === to)).slice(0, told ? 1 : 2);
        const part = copy(d), shown = [];
        for (const x of show) {
          const h = halves(x, s), a = d[x.i][x.k], b = d[x.k][x.j];
          part[x.i][x.j] = nd[x.i][x.j]; shown.push(key(x.i, x.j));
          const seen = [...shown];
          snap({ ...base(), s: copy(part), st: h.st, es: h.es, top: (i, j) => (i === x.i && j === x.k ? "compare" : i === x.k && j === x.j ? "active" : i === x.i || j === x.j ? "seen" : "idle"), low: (i, j) => (i === x.i && j === x.j ? "found" : seen.includes(key(i, j)) ? "seen" : "dim"), note: `${name(x.i)}→${name(x.k)}→${name(x.j)}: ${sum(a, b)}`, hl: ["cost => first + cost,", "*d = sum.min(*d);"], say: `Polje ${P(x.i, x.j)}: red ${N(x.i)} i kolona ${N(x.j)}, najmanji zbir po svim sredinama. Najbolja je ${N(x.k)}: <code>${sum(a, b)}</code>${d[x.i][x.j] === INF ? "" : `, umesto ${V(d[x.i][x.j])}`}.${told ? "" : " Isto kao množenje matrica, samo je proizvod zamenjen zbirom, a zbir najmanjim."}` });
          told = true;
        }
        const was = d;
        if (neg !== undefined) {
          snap({ ...base(), s: copy(nd), st: { [neg]: "compare" }, low: (i, j) => (i === neg && j === neg ? "compare" : nd[i][j] < was[i][j] ? "seen" : "dim"), hl: ["(0..n).find(|&v| new[v * n + v] < 0)"], note: `${name(neg)}→${name(neg)}: ${num(nd[neg][neg])}`, say: `Na dijagonali je ${P(neg, neg)} = ${V(nd[neg][neg])}: iz ${N(neg)} se u njega vraća za manje od nule. To može samo negativan krug.` });
          cycleFrames(input, neg).forEach((x) => snap({ ...x, s: null, hl: ["(0..n).find(|&v| new[v * n + v] < 0)"] }));
          return f;
        }
        if (!fixes.length) {
          snap({ ...base(), s: copy(nd), low: () => "found", hl: ["if new == dist {"], say: `Nijedno polje se nije promenilo. Kad ni duplo duži putevi ne pomažu, neće pomoći ni još duži, pa stajemo.` });
          break;
        }
        snap({ ...base(), s: copy(nd), low: (i, j) => (nd[i][j] < was[i][j] ? "found" : "dim"), hl: ["dist = new;", "reach *= 2;"], say: `Kad se to uradi za sva polja, popravljeno ih je ${fixes.length}. Nova matrica postaje stara, a dozvoljena dužina se <b>udvostruči</b>: sada je ${T(reach * 2)}.` });
        d = nd; s = ns; reach *= 2;
      }
      const p = follow(s, from, to), ans = pathAnswer(d[from][to], p);
      snap({ topTitle: "konačne cene", lowTitle: "sledeći korak", s: copy(s), lowShow: letter, matrix: copy(d), look: [from, to], steps: p ? p.slice(0, -1) : [], st: p ? Object.fromEntries(p.map((v) => [v, "found"])) : {}, es: onPath(p, "found"), note: ans, answer: ans, hl: ["Ok((dist, next))"], say: `Gotovo: ${p ? `${P(from, to)} košta ${V(d[from][to])}` : `za ${P(from, to)} puta nema`}. ${asked > n ** 3 ? `Pitanja je bilo ${asked}, jer se u svakom udvostručavanju <b>isti</b> čvorovi ispituju iz početka. Floyd-Warshall svaki ispita jednom: ${n ** 3}.` : "Ovde je bilo dovoljno najviše jedno udvostručavanje. Na dužim putevima bi se isti čvorovi ispitivali iz početka, svaki put za duplo duže puteve."}` });
      return f;
    },
    draw: (f, input) => drawBoard(f, input, ["", ""]),
  };

  // ---------- 2. Floyd-Warshall ----------
  const floyd = {
    id: "floyd", tab: "2. Floyd-Warshall", name: "Floyd-Warshall", file: "floyd", title: "Floyd-Warshall: dozvoli još jedan čvor, pa pitaj svaki par", height: 440,
    time: "O(V³)", space: "O(V²)", best: true,
    lead: "U koraku k za svaki par važi samo jedno pitanje: da li je jeftinije preko k? Dva broja koja trebaju već stoje u istoj matrici, u redu k i koloni k.",
    pro: "Tri petlje i jedno poređenje; broj ivica i njihov znak ne utiču na posao; čita memoriju redom", con: "Uvek V³, i kad graf ima malo ivica; traži celu matricu u memoriji",
    article: [
      ["Ideja", `
        <p>Matrica na početku zna samo ivice. U koraku <code>k</code> svi putevi dobiju dozvolu da prođu kroz <code>k</code>. Za par <code>(i, j)</code> nova mogućnost je samo jedna: <code>i→k</code>, pa <code>k→j</code>. Slika i dokaz su u sceni „Zadatak“, ovde se to isto uradi za sve parove.</p>
        <p>Posle koraka <code>k</code> svako polje je najmanja cena puta koji usput koristi samo čvorove od prvog do <code>k</code>-tog. Posle poslednjeg ograničenja više nema.</p>`],
      ["Zašto sve sme u istoj matrici", `
        <p>Formula kaže „staro(i, k) + staro(k, j)“, a mi pišemo preko starih vrednosti. Izgleda opasno, ali se baš ta dva broja u koraku <code>k</code> ne menjaju. Za kolonu <code>k</code> važi:</p>
        <pre>novo(i, k) = manje od  staro(i, k)
                     i  staro(i, k) + staro(k, k)</pre>
        <p>Pošto je <code>staro(k, k) = 0</code>, drugi red je isti kao prvi. Isto važi i za red <code>k</code>. Zato je svejedno da li je polje već obrađeno u ovom koraku. Uslov je da na dijagonali bude 0, dakle da negativnog kruga nema, i zato se ona proverava odmah, a ne na kraju.</p>
        <p>Da to nije tako, trebala bi nova matrica za svaki <code>k</code>: <code>V</code> matrica umesto jedne.</p>`],
      ["Matrica sledećeg koraka", `
        <p>Uz cenu se pamti samo <b>prvi korak</b>: u koji čvor se iz <code>i</code> prvo ide ka <code>j</code>. Kad pobedi put preko <code>k</code>, prema <code>j</code> se kreće isto kao prema <code>k</code>, pa je dovoljno prepisati jedno polje: <code>next(i, j) = next(i, k)</code>.</p>
        <p>Put se čita korak po korak. Iz <code>A</code> prema <code>E</code> piše <code>C</code>, pa se gleda red <code>C</code>, ista kolona. Svaki čvor zna svoj sledeći korak, kao putokaz na raskrsnici. Tako rade i tabele rutiranja.</p>
        <p><b>Poređenje mora da bude strogo.</b> Uz <code>&lt;=</code> bi i jednako skup put menjao korak, pa ivice <code>A B 0, B A 0, A C 5, B C 5</code> daju „iz <code>A</code> ka <code>C</code> preko <code>B</code>“ i „iz <code>B</code> ka <code>C</code> preko <code>A</code>“. Cene su tačne, a ispis puta se vrti zauvek.</p>`],
      ["Negativan krug", `
        <p>Povratak u isti čvor je na početku 0. Ako ikad postane manji, pronađen je obilazak koji košta manje od nule. Negativan krug ne može da promakne: kad se dozvoli poslednji čvor sa kruga, recimo <code>k</code>, za svaki drugi čvor <code>i</code> sa kruga oba dela, od <code>i</code> do <code>k</code> i nazad, već su poznata, i zbir na dijagonali je negativan.</p>
        <p>Funkcija vraća <code>k</code>, a ne <code>i</code>. Pre ovog koraka negativnog kruga nije bilo među dozvoljenim čvorovima, pa svaki koji je sada otkriven prolazi baš kroz <code>k</code>. Od <code>i</code> se do kruga možda samo dolazi.</p>
        <p>Ko ne želi da stane, nego da zna <b>koji</b> parovi nemaju najmanju cenu: za svaki čvor <code>x</code> sa kruga to su svi <code>(i, j)</code> za koje postoji put <code>i→x</code> i put <code>x→j</code>. Ostali parovi imaju uredne cene. Ispis samog kruga je obrađen na stranici ${link("bellman_ford", "Bellman-Ford")}.</p>`],
      ["Zamke", `
        <ul><li><b>Prelivanje kad postoji negativan krug.</b> Bez zaustavljanja cene ne tonu polako, nego <b>eksponencijalno</b>: u svakom koraku se saberu dva već potonula broja. Za graf sa 30 čvorova i ivicom cene −1 između svaka dva, <code>i32</code> je prekoračen posle 13 koraka, a <code>i64</code> posle 25. Zato „proveriću dijagonalu na kraju“ nije bezbedno: do kraja je mogla da se okrene u pozitivan broj.</li>
        <li><b>Sabiranje sa beskonačno.</b> Sa <code>i32::MAX</code> prvi zbir prekorači tip. Zato je <code>NO_PATH</code> pola opsega. To nije dovoljno: <code>NO_PATH − 5</code> je manje od <code>NO_PATH</code>, pa bi nedostupan par dobio „put“. Zato se ∞ preskače izričito, na oba mesta.</li>
        <li><b>Dijagonala bez nule.</b> Ako se početna matrica samo napuni sa ∞, cene između različitih čvorova i dalje budu tačne, ali na dijagonali umesto 0 ostane cena najjeftinijeg kruga kroz taj čvor. Nekad se baš to i traži, ali je drugo pitanje.</li>
        <li><b>Više ivica.</b> <code>dist[u * n + v] = w</code> bez poređenja zadrži poslednju, a ne najjeftiniju.</li>
        <li><b>Redosled petlji.</b> Najčešća greška, i ima svoju scenu: „Redosled petlji“.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme O(V³)</b>, i to skoro tačno <code>V³</code> jednostavnih koraka. Za 300 čvorova 27 miliona, za 1.000 milijarda. Broj ivica utiče malo: preskaču se samo redovi iz kojih se do <code>k</code> još ne stiže.</p>
        <p><b>Memorija O(V²).</b> Dve matrice po 4 bajta: za 1.000 čvorova 8 MB, a za 10.000 već 800 MB. Tu algoritam praktično prestaje da se koristi, i pre nego što ga zaustavi vreme.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Ravna matrica.</b> Polje <code>(i, j)</code> je na mestu <code>i * n + j</code>, pa je cela matrica jedan komad memorije, a red je isečak <code>[i * n..(i + 1) * n]</code>.</li>
        <li><b><code>row_k.copy_from_slice(...)</code>.</b> Red <code>i</code> se menja dok se red <code>k</code> čita, a oba su u istom vektoru. Rust takvu dvostruku pozajmicu ne dozvoljava, jer ne zna da se ne preklapaju. Kopija reda to reši, i tačna je baš zato što se red <code>k</code> u ovom koraku ne menja. Vidi ${concept("copy-from-slice", "copy_from_slice")}.</li>
        <li><b><code>zip</code> umesto indeksa.</b> Tri niza iste dužine idu zajedno, pa nema provere granica po polju. Vidi ${concept("zip", "zip")}.</li>
        <li><b>Upis uvek, bez skoka.</b> <code>*d = sum.min(*d)</code> upisuje i kad nije bolje. Prevodilac takvu petlju ume da pretvori u naredbe koje obrađuju po četiri polja odjednom. Koliko to vredi, piše u poređenju.</li>
        <li><b><code>i32</code>.</b> Duplo više polja stane u istu naredbu nego sa <code>i64</code>. Cena je ograničenje zapisano iznad funkcije: cena svakog puta mora da bude manja od 2<sup>29</sup> po veličini.</li></ul>`],
      ["Srodna primena: ko do koga može da stigne", `
        <p>Kad cene ne zanimaju, u polju je dovoljno da ili ne: „iz <code>i</code> se stiže do <code>j</code>“. Formula ostaje ista, samo je minimum postao „ili“, a zbir „i“. Rezultat se zove <b>tranzitivno zatvorenje</b>, a tu verziju je objavio Warshall.</p>
        <p>Da i ne staju u jedan bit, pa je red matrice niz reči po 64 bita, a cela unutrašnja petlja postaje „ili“ nad rečima:</p>
        <pre>for k in 0..n {
    let row_k = reach[k].clone();
    for row in &amp;mut reach {
        // Ko stiže do k, stiže i svuda gde stiže k.
        if row[k / 64] >> (k % 64) &amp; 1 == 1 {
            for (word, &amp;more) in row.iter_mut().zip(&amp;row_k) {
                *word |= more;
            }
        }
    }
}</pre>
        <p>To je <code>V³ / 64</code> koraka. Koristi se za pitanja „da li paket <code>X</code> posredno zavisi od <code>Y</code>“ ili „može li se iz ovog stanja u ono“. Vidi ${concept("pakovanje-u-bite", "pakovanje u bite")}. Za samo jedan polazni čvor dovoljna je ${link("bfs", "pretraga u širinu")}.</p>`],
    ],
    frames(input) {
      const { n, from, to } = input, f = [], run = floydRun(input);
      let cur = start(input);
      const snap = (o) => f.push({ d: copy(cur.d), s: copy(cur.s), ...o });
      snap({ look: [from, to], hl: ["let mut dist = vec![NO_PATH; n * n];", "let mut next = vec![u32::MAX; n * n];"], say: `Gore su cene, dole <b>sledeći korak</b>: u koji čvor se iz reda prvo ide ka koloni. Za sada su to samo direktne ivice, dakle putevi na kojima usput ne sme niko.` });
      if (run.stop?.loop) { loopFrames(input, snap, ["if u == v && w < 0 {"]); return f; }
      let copied = false, held = false;
      for (let k = 0; k < run.before.length; k++) {
        cur = run.before[k];
        const { d } = cur, ins = range(n).filter((i) => i !== k && d[i][k] < INF), outs = range(n).filter((j) => j !== k && d[k][j] < INF), fixes = run.fixes[k];
        const cross = (i, j) => (i === k && j === k ? "seen" : j === k ? (d[i][k] < INF ? "compare" : "dim") : i === k ? (d[k][j] < INF ? "active" : "dim") : "idle");
        const why = !held && ins.length && outs.length ? ` Ta kolona i taj red se u ovom koraku <b>ne menjaju</b>: ${N(k)} im nudi put preko samog sebe, a to je +0. Zato sve sme u istoj matrici.` : "";
        if (why) held = true;
        snap({ st: { ...Object.fromEntries(range(k).map((v) => [v, "seen"])), [k]: "active" }, top: cross, topTitle: `korak ${name(k)}: cene`, hl: ["for k in 0..n {", "row_k.copy_from_slice("], say: `Korak ${N(k)}: od sada svaki put sme i kroz ${N(k)}. Kolona ${N(k)} kaže ko do njega stiže: ${ins.length ? list(ins) : "niko"}. Red ${N(k)} kaže dokle se iz njega stiže: ${outs.length ? list(outs) : "nikuda"}.${!ins.length || !outs.length ? " Zato se preko njega ništa ne može spojiti, i ovaj korak ne menja nijedno polje." : `${why}${fixes.length ? "" : " Nijedan spoj nije jeftiniji od onoga što već piše."}`}` });
        for (const x of fixes) {
          const h = halves({ ...x, k }, cur.s), before = cur.s;
          cur = x.after;
          const diag = x.i === x.j;
          snap({ st: h.st, es: h.es, topTitle: `korak ${name(k)}: cene`, top: diag ? (i, j) => (i === x.i && j === x.j ? "compare" : tri({ ...x, k })(i, j)) : tri({ ...x, k }), low: (i, j) => (i === x.i && j === x.j ? "found" : i === x.i && j === k ? "compare" : "idle"), note: `${name(x.i)}→${name(k)}→${name(x.j)}: ${sum(x.a, x.b)}`, hl: diag ? ["if dist[i * n + i] < 0 {", "return Err(k);"] : ["cost => to_k + cost,", "*s = if sum < *d { step } else { *s };", "*d = sum.min(*d);"], say: diag
            ? `${P(x.i, x.i)} preko ${N(k)}: <code>${sum(x.a, x.b)}</code>, manje od 0 na dijagonali. Iz ${N(x.i)} se u njega vraća sa dobitkom, pa negativan krug postoji. Do ovog koraka ga nije bilo, dakle prolazi baš kroz ${N(k)}.`
            : `${P(x.i, x.j)}: ${P(x.i, k)} pa ${P(k, x.j)} je <code>${sum(x.a, x.b)}</code>, ${x.had === INF ? "a do sada puta nije bilo" : `manje od ${V(x.had)}`}.${copied ? "" : ` Dole se prepiše prvi korak: ka ${N(x.j)} se iz ${N(x.i)} sada kreće isto kao ka ${N(k)}, dakle u ${N(before[x.i][k])}.`}` });
          if (!diag) copied = true;
        }
      }
      if (run.stop) { cycleFrames(input, run.stop.k).forEach((x) => snap({ ...x, s: null, hl: ["return Err(k);"] })); return f; }
      cur = run;
      readPath(input, (o) => snap({ topTitle: "konačne cene", matrix: copy(run.d), ...o }), run.d, run.s, { none: ["return None;"], step: ["while at != j {", "at = next[at * n + j] as usize;"], done: ["Some(nodes)"] });
      return f;
    },
    draw: (f, input) => drawBoard(f, input, ["cene", "sledeći korak"]),
  };

  // ---------- redosled petlji ----------
  /** Cela trostruka petlja sa pogrešnim redosledom i zapisom: stanje posle svakog koraka srednje petlje. */
  function wrongRun(input, kInner) {
    const { n } = input, { d } = start(input), snaps = {};
    for (let i = 0; i < n; i++) for (let a = 0; a < n; a++) {
      snaps[key(i, a)] = { before: copy(d) };
      for (let b = 0; b < n; b++) { const [j, k] = kInner ? [a, b] : [b, a]; if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]; }
      snaps[key(i, a)].after = copy(d);
    }
    return { d, snaps };
  }
  const order = {
    id: "redosled", tab: "Redosled petlji", title: "Zašto k mora da bude spoljna petlja", height: 440,
    lead: "Tri petlje, jedno poređenje, i šest načina da se poređaju. Program u kom k nije spoljna petlja prevodi se, ne ruši se, i na mnogim grafovima slučajno pogodi.",
    article: [
      ["Zašto se ova greška stalno ponavlja", `
        <p>Petlje po <code>i</code> i <code>j</code> idu kroz matricu, a <code>k</code> „traži posrednika“, pa deluje prirodno da bude unutra: za svaki par probaj sve posrednike. Tako izgleda i množenje matrica, gde je redosled petlji zaista svejedno.</p>
        <pre>for i { for j { for k { ... } } }     // pogrešno
for i { for k { for j { ... } } }     // pogrešno
for k { for i { for j { ... } } }     // ispravno</pre>`],
      ["Redosled i, j, k", `
        <p>Svako polje se tada obradi <b>jednom i konačno</b>: probaju se svi posrednici, pa se prelazi na sledeće. Ali cene <code>i→k</code> i <code>k→j</code> koje se pri tom koriste još nisu gotove. U početnom primeru <code>A→B</code> dolazi na red pre <code>A→D</code>. Pravi put ide preko <code>D</code>, a u tom trenutku piše da se iz <code>A</code> do <code>D</code> ne stiže. Kad se to polje malo kasnije popravi, niko se ne vraća na <code>A→B</code>.</p>
        <p>Greška se dalje prenosi: <code>A→E</code> računa na <code>A→B</code>, pa i ono ostaje preskupo.</p>`],
      ["Redosled i, k, j", `
        <p>Privlačan je jer unutrašnja petlja i dalje ide niz red, pa je brz. Ovde se ceo red <code>i</code> završi pre nego što se pređe na sledeći. Kad se radi red <code>A</code>, redovi ispod njega sadrže još samo gole ivice, pa se <code>k→j</code> čita sirovo. U početnom primeru tako greše <code>A→E</code> i <code>C→E</code>.</p>`],
      ["Zašto je k spolja ispravno", `
        <p>Kad je <code>k</code> spolja, ceo korak za jedan <code>k</code> završi se za <b>sve</b> parove pre nego što počne sledeći. Zato u koraku <code>k</code> obe polovine već uračunavaju sve ranije čvorove. Redosled <code>i</code> i <code>j</code> unutar koraka je svejedno, jer se red i kolona <code>k</code> u njemu ne menjaju.</p>
        <p>Korisno je zapamtiti značenje, a ne redosled: spoljna petlja je <b>ono po čemu raste dozvola</b>. Petlja po <code>k</code> nije „traženje posrednika“.</p>`],
      ["Popravka ponavljanjem", `
        <p>Ako se pogrešna trostruka petlja pusti više puta nad istom matricom, cene se na kraju ipak srede. Na 20.000 slučajnih grafova iz testova redosledu <code>i, j, k</code> su uvek bila dovoljna tri puštanja, a redosledu <code>i, k, j</code> dva. To je poznat rezultat i važi za svaki graf bez negativnog kruga (Hide, Kumabe i Maehara, 2019). Ispravan redosled isti posao uradi jednom, pa je ovo zanimljivost, a ne preporuka.</p>`],
      ["Kako se greška hvata testom", `
        <p>Mali ručno napravljen primer često prođe: dovoljno je da se čvorovi na putu slučajno ređaju po abecedi. U istim testovima jedno puštanje sa pogrešnim redosledom pogrešilo je na 43 % grafova za <code>i, j, k</code> i na 48 % za <code>i, k, j</code>. Grafovi su imali 2 do 10 čvorova i dvaput toliko ivica. Poređenje sa Bellman-Fordom iz svakog čvora, na slučajnim grafovima, uhvati je odmah.</p>`],
    ],
    frames(input) {
      const { n, from, to } = input, f = [], t = truth(input), first = start(input);
      f.push({ d: first.d, topTitle: "cena jedne ivice", say: `Isti graf, ista početna matrica i isto poređenje. Menjamo samo to koja je petlja spolja. Prvo „prirodno“: za svaki par <code>i, j</code> probaj sve posrednike <code>k</code>.`, look: [from, to] });
      if (t.cycle) {
        const v = anyCycleNode(input);
        f.push({ d: first.d, st: { [v]: "compare" }, look: [v, v], say: `Na ovom grafu poređenje redosleda nema smisla: postoji negativan krug kroz ${N(v)}, pa ni ispravan redosled nema šta da izračuna. Izaberi neki od primera bez njega.` });
        f.push(...cycleFrames(input, v, { d: first.d }));
        return f;
      }
      const right = floydRun(input), ans = pathAnswer(right.d[from][to], follow(right.s, from, to));
      const inner = (i, j) => follow(right.s, i, j).slice(1, -1);
      for (const kInner of [true, false]) {
        const run = wrongRun(input, kInner), title = kInner ? "redosled i, j, k" : "redosled i, k, j", all = range(n * n).map((c) => [Math.floor(c / n), c % n]), wrong = all.filter(([i, j]) => run.d[i][j] !== right.d[i][j]);
        if (wrong.length) {
          const [i, j] = wrong[0];
          const at = (k) => run.snaps[key(i, kInner ? j : k)].before, seen = (k) => at(k)[i][k] + at(k)[k][j], later = (k) => run.d[i][k] + run.d[k][j];
          const k = [...inner(i, j)].sort((a, b) => later(a) - later(b) || (seen(b) > seen(a) ? 1 : -1))[0], b = at(k), path = follow(right.s, i, j), x = { i, j, k };
          const late = b[i][k] > right.d[i][k] ? [i, k] : [k, j];
          const low = { s: right.d, lowShow: num, lowTitle: "tačne cene", low: tri(x) };
          f.push({ d: b, topTitle: `${title}, u trenutku ${kInner ? `${name(i)}→${name(j)}` : `i = ${name(i)}, k = ${name(k)}`}`, top: (a, c) => (a === i && c === j ? "seen" : tri(x)(a, c)), ...low, st: { [i]: "compare", [j]: "found", [k]: "active" }, es: onPath(path, "found"), note: `treba ${num(right.d[i][k])} i ${num(right.d[k][j])}, a piše ${num(b[i][k])} i ${num(b[k][j])}`, say: kInner
            ? `Na redu je ${P(i, j)}. Tačan put je <code>${arrows(path)}</code>, dakle preko ${N(k)}. Ali ${P(...late)} je <b>u ovom trenutku</b> ${V(b[late[0]][late[1]])}, a treba ${V(right.d[late[0]][late[1]])}: to polje još nije došlo na red. Probaju se svi posrednici, ostane ${V(run.snaps[key(i, j)].after[i][j])}, i polje se <b>više nikad ne gleda</b>.`
            : `Sada je <code>k</code> u sredini: red ${N(i)} se završi za sve <code>k</code> pre nego što se pređe na sledeći red. Za ${P(i, j)} preko ${N(k)} treba ${P(i, k)} i ${P(k, j)}. Pravi brojevi su dole, a u matrici još piše ${V(b[i][k])} i ${V(b[k][j])}, jer ${late[0] === i ? `se do ${N(k)} kasnije nađe jeftiniji put` : `red ${N(k)} još nije obrađen`}.` });
          if (later(k) < run.d[i][j]) f.push({ d: run.d, topTitle: `${title}, na kraju`, top: tri(x), ...low, st: { [i]: "compare", [j]: "compare", [k]: "active" }, es: onPath(path, "found"), note: `${sum(run.d[i][k], run.d[k][j])}, a piše ${num(run.d[i][j])}`, say: `Kad je petlja gotova, oba dela su popravljena i spoj bi dao <code>${sum(run.d[i][k], run.d[k][j])}</code>. U polju ${P(i, j)} i dalje stoji ${V(run.d[i][j])}. Cena je stigla prekasno.` });
        }
        f.push({ d: run.d, topTitle: `${title}, rezultat`, top: (i, j) => (run.d[i][j] !== right.d[i][j] ? "compare" : "dim"), s: right.d, lowShow: num, lowTitle: "tačne cene", low: (i, j) => (run.d[i][j] !== right.d[i][j] ? "found" : "dim"), note: `pogrešnih polja: ${wrong.length}`, say: wrong.length
          ? `Redosled ${kInner ? "<code>i, j, k</code>" : "<code>i, k, j</code>"} na kraju ima pogrešno: ${wrong.map(([i, j]) => `${P(i, j)} ${V(run.d[i][j])} umesto ${V(right.d[i][j])}`).join(", ")}. Program se ne sruši i ništa ne javi.`
          : `Na ovom grafu redosled ${kInner ? "<code>i, j, k</code>" : "<code>i, k, j</code>"} <b>slučajno</b> daje sve tačno. Baš zato greška lako prođe: pogledaj početni primer, gde se isti kod prevari.` });
      }
      f.push({ d: right.d, topTitle: "k spolja: sve tačno", top: (i, j) => (i === from && j === to ? "found" : "seen"), matrix: right.d, note: ans, answer: ans, es: onPath(follow(right.s, from, to), "found"), say: `Kad je <code>k</code> spolja, korak se završi za <b>sve</b> parove pre nego što počne sledeći. Zato obe polovine uvek sadrže sve što je do tada dozvoljeno, i nijedna ne stiže prekasno.` });
      return f;
    },
    draw: (f, input) => drawBoard(f, input, ["", ""]),
  };

  // ---------- 3. Johnson ----------
  const johnson = {
    id: "johnson", tab: "3. Johnson", name: "Johnson", file: "johnson", title: "Johnson: pomeri cene, pa pusti Dijkstru za svaki cilj", height: 440,
    time: "O(V · (V + E) log V)", space: "O(V² + E)",
    lead: "Ako ivica ima malo, jeftinije je rešiti svaki cilj posebno, Dijkstrom. Negativne cene joj smetaju, pa ih prvo uklonimo, ali tako da najjeftiniji putevi ostanu isti.",
    pro: "Posao prati broj ivica: na velikom retkom grafu najbrži od tri", con: "Tri algoritma u jednom; na gustom grafu gubi na svakoj izmerenoj veličini",
    article: [
      ["Ideja", `
        <p>Svi parovi su <code>n</code> zadataka sa po jednim ciljem, a svaki rešava jedna ${link("dijkstra", "Dijkstra")}. Na retkom grafu je ona mnogo jeftinija od <code>n²</code>, pa je i <code>n</code> pokretanja jeftinije od <code>n³</code>. Ako negativnih cena nema, to je već celo rešenje, i prvi deo ispod se preskače.</p>
        <p>Ako ih ima, treba ih ukloniti. Dodavanje iste konstante svakoj ivici ne valja: kažnjava puteve sa više ivica, što je pokazano na stranici ${link("bellman_ford", "Bellman-Ford")}.</p>`],
      ["Visine: pomeranje koje ne menja pobednika", `
        <p>Svakom čvoru dodelimo broj <code>h</code>, njegovu visinu, i ivici <code>u→v</code> promenimo cenu:</p>
        <pre>nova cena = w + h(u) − h(v)</pre>
        <p>Duž puta se visine svih unutrašnjih čvorova ponište: svaka se jednom doda i jednom oduzme. Od celog puta <code>i→j</code> ostane samo <code>h(i) − h(j)</code>. Svi putevi između ista dva čvora pomere se za <b>isti</b> broj, pa je najjeftiniji i dalje najjeftiniji. Na kraju se taj broj vrati.</p>`],
      ["Odakle visine", `
        <p>Treba <code>w + h(u) − h(v) ≥ 0</code>, što je isto što i <code>h(v) ≤ h(u) + w</code>. A baš to važi za najjeftinije cene kad više nema popravki. Zato se visine računaju Bellman-Fordom, iz pomoćnog čvora koji ivicom cene 0 vodi u svaki. Pomoćni čvor se ne pravi stvarno: dovoljno je da svi počnu od 0.</p>
        <p>Usput se dobija i provera: ako se visine ne smire ni posle <code>n</code> prolaza, negativan krug postoji. Uvek se nađe, ma gde bio, jer pomoćni čvor vidi ceo graf.</p>`],
      ["Zašto Dijkstra ide unazad, od cilja", `
        <p>Moglo bi i od svakog polaska. Ovde se polazi od cilja i ide suprotno od strelica, jer se tako u svakom trenutku zna baš ono što matrica pamti: sledeći korak. Ako se do cilja iz <code>v</code> već zna, a postoji ivica <code>u→v</code>, iz <code>u</code> se kreće u <code>v</code>.</p>
        <p>Ima i dublji razlog. Jedno pokretanje popuni celu <b>kolonu</b>, a put ka cilju se čita samo iz nje. Svi koraci u njoj dolaze iz istog stabla, pa ne mogu da se zavrte ni kad ima mnogo jednako skupih puteva ili krugova sa zbirom nula.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V · (V + E) log V)</b>, uz jedan Bellman-Ford od O(V · E). Za 1.000 čvorova i 3.000 ivica to su desetine miliona koraka, prema milijardi. Za gust graf je E oko V², pa izlazi O(V³ log V), <b>gore</b> od tri petlje.</p>
        <p><b>Memorija O(V² + E).</b> Izlaz je isti, ali ako se rezultati troše redom, matrica ne mora da se čuva: dovoljna je po jedna kolona.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno vraćanje visina.</b> Putevi su tačni, a cene nisu. Greška se ne vidi dok neko ne sabere ivice.</li>
        <li><b>Znak.</b> Ivici se dodaje <code>h(u) − h(v)</code>, pa se od cene puta oduzima <code>h(i)</code> i dodaje <code>h(j)</code>.</li>
        <li><b>Decimalne cene.</b> Zbog zaokruživanja nova cena ume da ispadne <code>−1e-17</code> umesto 0. Sa celim brojevima toga nema.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><b><code>heights(n, edges)?</code></b> vraća ili visine ili čvor sa kruga, a upitnik grešku prosledi odmah dalje.</li>
        <li><b><code>if d > best[v]</code></b> odbacuje zastarele unose, pa poseban niz završenih čvorova ne treba.</li>
        <li><b>Jedna gomila za sve ciljeve.</b> Na kraju svakog pokretanja je prazna, a zauzeta memorija ostaje za sledeće.</li>
        <li><b><code>return Ok(...)</code> pre pomoćne funkcije.</b> Funkcije važe u celom bloku, bez obzira na red u kom su napisane.</li></ul>`],
    ],
    frames(input) {
      const { n, from, to, edges } = input, f = [], direct = start(input);
      const blank = () => range(n).map(() => Array(n).fill(null));
      const h = Array(n).fill(0);
      let d = blank(), s = blank(), shifted = false;
      const snap = (o) => f.push({ d: copy(d), h: [...h], shifted, ...o });
      snap({ hl: ["let mut height = vec![0; n];"], say: `Plan je da za svaki cilj pustimo Dijkstru, ali ona ne trpi negativne cene. Zato prvo računamo <b>visine</b> čvorova. Sve počinju od 0, kao da iz pomoćnog čvora u svaki vodi ivica cene 0.` });
      if (truth(input).cycle) {
        const prev = range(n), v0 = { v: null };
        for (let r = 0; r < n; r++) for (const [a, b, w] of edges) if (h[a] + w < h[b]) { h[b] = h[a] + w; prev[b] = a; v0.v = b; }
        let v = v0.v;
        for (let r = 0; r < n; r++) v = prev[v];
        snap({ st: { [v]: "compare" }, changed: [v0.v], hl: ["let Some(mut v) = changed else {"], say: `Visine popravljamo kao u Bellman-Fordu, prolaz po prolaz. Bez negativnog kruga smirile bi se najkasnije do ${n}. prolaza, a promena je bilo i u njemu, na primer ${N(v0.v)}. Po prethodnicima, ${n} koraka unazad, stižemo na krug: u ${N(v)}.` });
        cycleFrames(input, v).forEach((x) => snap({ ...x, hl: ["Err(v)"] }));
        return f;
      }
      for (let r = 0; r < n; r++) for (const [a, b, w] of edges) if (h[a] + w < h[b]) h[b] = h[a] + w;
      const low = range(n).filter((v) => h[v] < 0), none = !low.length, moved = (a, b, w) => w + h[a] - h[b], nd = direct.d.map((row, a) => row.map((w, b) => moved(a, b, w)));
      if (!none) snap({ changed: low, st: Object.fromEntries(low.map((v) => [v, "compare"])), hl: ["let height = heights(n, edges)?;"], say: `Bellman-Ford ih spusti tamo gde negativne cene to dozvoljavaju: ${low.map((v) => `${N(v)} na ${V(h[v])}`).join(", ")}. Za svaku ivicu sada važi da kraj nije viši od početka uvećanog za cenu.` });
      shifted = true;
      const turned = edges.find(([a, b, w]) => w < 0 && a !== b) ?? edges.find(([a, b]) => a !== b), changedEdges = Object.fromEntries(lines(input).filter((l) => moved(l.a, l.b, l.w) !== l.w).map((l) => [key(l.a, l.b), "active"]));
      snap({ es: changedEdges, hl: ["into[v].push((u, w + height[u] - height[v]));"], weights: true, say: none ? "Nijedna visina nije pala ispod 0, jer negativnih cena nema. Pomeranje zato ne menja nijednu ivicu, i ceo ovaj deo je mogao da se preskoči: dovoljna je Dijkstra." : turned ? `Svakoj ivici dodamo visinu početka i oduzmemo visinu kraja. Za ${P(turned[0], turned[1])}: <code>${num(turned[2])} ${h[turned[0]] < 0 ? "−" : "+"} ${Math.abs(h[turned[0]])} ${h[turned[1]] < 0 ? "+" : "−"} ${Math.abs(h[turned[1]])} = ${num(moved(...turned))}</code>. Na grafu su sada pomerene cene, i <b>nijedna nije negativna</b>.` : `Ivica između različitih čvorova nema, pa nema šta ni da se pomeri.` });
      const run = floydRun(input), p = follow(run.s, from, to);
      if (p && p.length > 1) {
        const ws = costs(input, p), ms = p.slice(1).map((v, i) => moved(p[i], v, ws[i]));
        snap({ st: Object.fromEntries(p.map((v) => [v, "seen"])), es: onPath(p, "found"), note: `pomereno: ${sumText(ms)}`, hl: ["into[v].push((u, w + height[u] - height[v]));"], say: `Zašto to sme? Duž puta <code>${arrows(p)}</code> svaka unutrašnja visina se jednom doda i jednom oduzme, pa ostaju samo krajevi: pravih ${V(total(ws))} plus ${V(h[from])} minus ${V(h[to])} daje ${V(total(ms))}. Svaki drugi put od ${N(from)} do ${N(to)} pomeren je za isto toliko, pa je <b>pobednik isti</b>.` });
      }
      let pops = 0;
      for (let goal = 0; goal < n; goal++) {
        const best = Array(n).fill(INF), open = new Set([goal]), tree = [], out = [];
        best[goal] = 0;
        while (open.size) {
          const v = [...open].sort((a, b) => best[a] - best[b] || a - b)[0];
          open.delete(v); out.push(v); pops++;
          for (let u = 0; u < n; u++) if (u !== v && direct.d[u][v] < INF && best[v] + nd[u][v] < best[u]) { best[u] = best[v] + nd[u][v]; s[u][goal] = v; open.add(u); }
        }
        out.forEach((v) => { if (v !== goal) tree.push([key(v, s[v][goal]), "found"]); });
        const st = { ...Object.fromEntries(out.map((v) => [v, "seen"])), [goal]: "found" };
        if (goal === 0 || goal === to) snap({ goal, best: [...best], st, es: Object.fromEntries(tree), hl: ["for goal in 0..n {", "while let Some(Reverse((d, v))) = heap.pop() {", "next[u * n + goal] = v as u32;"], say: `Cilj ${N(goal)}: Dijkstra kreće od njega i ide <b>unazad</b>, suprotno od strelica. ${out.length > 1 ? `Čvorovi izlaze redom ${list(out)}, a istaknute ivice su njihovi sledeći koraci ka ${N(goal)}.` : `U ${N(goal)} ne ulazi nijedna ivica, pa je odmah gotovo.`}` });
        for (let v = 0; v < n; v++) d[v][goal] = best[v] === INF ? INF : best[v] - h[v] + h[goal];
        const ex = out.find((v) => h[v] !== h[goal]) ?? out.at(-1);
        snap({ goal, best: [...best], filled: goal, st, es: Object.fromEntries(tree), hl: ["dist[v * n + goal] = d - height[v] + height[goal];"], say: goal === 0 || goal === to ? `Visine se vrate i kolona ${N(goal)} je gotova. Za ${P(ex, goal)}: <code>${num(best[ex])} ${h[ex] < 0 ? "+" : "−"} ${Math.abs(h[ex])} ${h[goal] < 0 ? "−" : "+"} ${Math.abs(h[goal])} = ${num(d[ex][goal])}</code>.` : `Cilj ${N(goal)}, isti postupak: ${out.length > 1 ? `stiže se iz ${list(out.slice(1))}` : "do njega ne stiže niko"}. Kolona ${N(goal)} je popunjena.` });
      }
      const q = follow(s, from, to), ans = pathAnswer(d[from][to], q);
      shifted = false;
      snap({ matrix: copy(d), look: [from, to], st: q ? Object.fromEntries(q.map((v) => [v, "found"])) : {}, es: onPath(q, "found"), note: ans, answer: ans, hl: ["return Ok((dist, next));"], say: `Sve kolone su popunjene${q ? `, a ${P(from, to)} je ${V(d[from][to])}, sa pravim cenama na grafu` : `. Za ${P(from, to)} puta nema`}. Iz gomile je izašlo ${plural(pops, "čvor", "čvora", "čvorova")}. Posao zavisi od broja ivica, a ne od <code>${n}³</code>.` });
      return f;
    },
    draw(f, input) {
      const { n } = input, m = [ask(input), ...graph(input, { ...f, weight: f.shifted ? (a, b, w) => w + f.h[a] - f.h[b] : null })];
      if (f.shifted) m.push(label("shift", 246, 20, "na grafu su pomerene cene", { size: 13 }));
      if (f.lostGrid) return [...m, ...lostGrid(input), note(f.note)];
      const row = (k, y, title, values, state) => m.push(label(k + "t", GX - 22, y, title), ...range(n).flatMap((v) => [label(`${k}h${v}`, GX + v * PITCH + CW / 2, y + 18, name(v), { anchor: "middle" }), mark.cell(k + v, GX + v * PITCH, y + 24, CW, 26, values[v], { size: 13, state: state(v) })]));
      row("h", 18, "visine", f.h.map(num), (v) => (f.changed?.includes(v) ? "compare" : "idle"));
      if (f.best) row("b", 92, `pomerene cene do ${name(f.goal)}`, f.best.map(num), (v) => (v === f.goal ? "found" : f.best[v] < INF ? "seen" : "idle"));
      m.push(...grid("g", LOW, "cene (red: odakle, kolona: kuda)", f.d, (i, j) => (f.look ? (i === f.look[0] && j === f.look[1] ? "found" : "idle") : f.filled === j ? "found" : f.goal === j ? "active" : "idle"), (x) => (x === null ? "" : num(x))));
      if (f.note) m.push(note(f.note));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj čvorova",
    layouts: [["redak", "redak graf (3 ivice po čvoru)"], ["gust", "gust graf (svako sa svakim)"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms (5 krugova kad jedan poziv traje preko 0,2 s), <code>cargo run --release</code>. Nanosekunde važe za ovaj računar; bitni su odnosi. Svi grafovi imaju negativnih cena, a nemaju negativnog kruga, i iz svakog čvora se stiže svuda. Sva rešenja dobijaju isti spisak ivica i vraćaju i cene i sledeći korak. Udvostručavanje za 1.000 čvorova nije mereno, jer bi jedan poziv trajao nekoliko sekundi.",
    verdictTitle: "Izabrano: Floyd-Warshall",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), time = (x) => (x == null ? "nije mereno" : x >= 1e6 ? `${x >= 1e8 ? num(Math.round(x / 1e6)) : r(x / 1e6)} ms` : `${num(Math.round(x / 1000))} µs`);
      const s = bench.redak, g = bench.gust, s3 = at(s, 300), s10 = at(s, 1000), g10 = at(g, 1000), g3 = at(g, 300), wins = s.filter((x) => x.floyd < x.johnson).at(-1), loses = s.find((x) => x.floyd >= x.johnson);
      const dense = bench.gustina, cross = dense.filter((x) => x.johnson < x.floyd).at(-1), over = dense.find((x) => x.johnson >= x.floyd), o = at(bench.oblici, 300);
      const doub = [...s, ...g].filter((x) => x.doubling != null).map((x) => x.doubling / x.floyd), gl = g.map((x) => x.johnson / x.floyd), bl = s.filter((x) => x.bellman != null).map((x) => x.bellman / x.johnson);
      return `<p>Floyd-Warshall ima najbolji najgori slučaj od ova tri, O(V³), a posao mu gotovo ne zavisi od broja ivica, i nimalo od njihovog znaka. Na gustom grafu je najbrži na svakoj izmerenoj veličini: Johnson je ${r(Math.min(...gl))} do ${r(Math.max(...gl))} puta sporiji, a za 1.000 čvorova je to ${time(g10.floyd)} prema ${time(g10.johnson)}. Udvostručavanje je svuda sporije, ${r(Math.min(...doub))} do ${r(Math.max(...doub))} puta.</p>
        <ul><li><b>Gde gubi, veliki redak graf:</b> sa 3 ivice po čvoru ${wins ? `vodi do ${num(wins.n)} čvorova, a ` : ""}${loses ? `od ${num(loses.n)} je brži Johnson` : "nije izgubio ni na jednoj veličini"}. Za 300 čvorova ${time(s3.floyd)} prema ${time(s3.johnson)}, a za 1.000 ${time(s10.floyd)} prema ${time(s10.johnson)}, <b>${r(s10.floyd / s10.johnson)} puta</b> sporije.</li>
        <li><b>Gde se ukrštaju po gustini:</b> za 300 čvorova ${cross ? `Johnson vodi još na ${num(cross.n)} ivica po čvoru` : "Johnson ne vodi ni na jednoj gustini"}${over ? `, a na ${num(over.n)} je brži Floyd-Warshall` : ""}. Njemu je svejedno: ${time(dense[0].floyd)} na najređem i ${time(dense.at(-1).floyd)} na najgušćem, dok Johnson ode sa ${time(dense[0].johnson)} na ${time(dense.at(-1).johnson)}.</li>
        <li><b>Bellman-Ford za svaki cilj</b>, bez Dijkstre i bez visina, na ovim retkim grafovima traje ${r(Math.min(...bl)) === r(Math.max(...bl)) ? `oko ${r(bl[0])}` : `${r(Math.min(...bl))} do ${r(Math.max(...bl))}`} Johnsonovog vremena. Putevi su ovde kratki, pa stane posle malo prolaza. Kad su putevi dugi, a redosled ivica loš, prolaza ima mnogo: to je izmereno na stranici ${link("bellman_ford", "Bellman-Ford")}. Na gustom grafu sa 300 čvorova traje ${time(g3.bellman)}, ${num(Math.round(g3.bellman / g3.floyd))} puta duže od Floyd-Warshalla, a najgori slučaj mu je O(V² · E), na gustom grafu O(V⁴).</li></ul>
        <p>Ista trostruka petlja, napisana na više načina. Graf ima 300 čvorova i 10 ivica po čvoru:</p>
        <table><thead><tr><th>oblik</th><th>vreme</th><th>prema izabranom</th></tr></thead><tbody>
        ${[["red po red, upis bez skoka (izabrano)", o.floyd], ["isto, samo cene, bez sledećeg koraka", o.costs], ["red po red, upis samo kad je bolje", o.branch], ["niz kolonu: petlje k, j, i", o.columns], ["<code>Vec&lt;Vec&lt;Option&gt;&gt;</code>, kako se najčešće napiše", o.nested], ["samo „stiže li se“, po 64 bita", o.closure]].map(([t, x]) => `<tr><td>${t}</td><td>${time(x)}</td><td>${num(Math.round((x / o.floyd) * 100) / 100)}</td></tr>`).join("")}</tbody></table>`;
    },
    article: [
      ["Zašto je unutrašnja petlja tako brza", `
        <p>Po broju koraka Floyd-Warshall na retkom grafu ne bi trebalo da ima šansu ni za stotinak čvorova. Ima je zato što mu je korak neobično jeftin. Tri stvari se slože:</p>
        <ul><li><b>Čita se redom.</b> Za dato <code>k</code> i <code>i</code> petlja ide niz jedan red matrice i niz red <code>k</code>. Procesor sledeće bajtove učita unapred. Kad se petlje po <code>i</code> i <code>j</code> zamene, rezultat je isti, ali svako polje je iz drugog reda.</li>
        <li><b>Nema skoka.</b> „Ako je bolje, upiši“ je pitanje čiji odgovor procesor mora da pogađa. „Upiši manji od dva“ nije.</li>
        <li><b>Više polja odjednom.</b> Baš zato što je svako polje nezavisno i bez skoka, prevodilac petlju pretvori u naredbe nad četiri broja od 32 bita. Koristi samo osnovni skup naredbi (SSE2), koji ima svaki 64-bitni x86 procesor.</li></ul>
        <p>Dijkstra ništa od toga nema: skače od čvora do čvora i održava gomilu. Zato se ukrštanje ne vidi iz O-zapisa, nego samo iz merenja.</p>
        <p>U tabeli iznad vidi se i cena matrice sledećeg koraka, kao i koliko se izgubi kad je svaki red poseban vektor sa <code>Option</code> u polju: ono je veće, ima grananje, i ne može po četiri odjednom.</p>`],
      ["Kako izabrati", `
        <table><thead><tr><th>situacija</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>jedan polazak, cene nisu negativne</td><td>${link("dijkstra", "Dijkstra")}</td></tr>
        <tr><td>jedan polazak, ima negativnih</td><td>${link("bellman_ford", "Bellman-Ford")}</td></tr>
        <tr><td>svi parovi, do stotinak čvorova</td><td>Floyd-Warshall, bez razmišljanja o gustini</td></tr>
        <tr><td>svi parovi, gust graf</td><td>Floyd-Warshall, dok matrica staje u memoriju</td></tr>
        <tr><td>svi parovi, veliki redak graf bez negativnih</td><td>Dijkstra iz svakog čvora</td></tr>
        <tr><td>isto, sa negativnim</td><td>Johnson, a kad su putevi kratki dovoljan je i Bellman-Ford za svaki cilj</td></tr>
        <tr><td>svi parovi, sve ivice vrede isto</td><td>${link("bfs", "pretraga u širinu")} iz svakog čvora</td></tr>
        <tr><td>samo „stiže li se“</td><td>tranzitivno zatvorenje nad bitovima</td></tr></tbody></table>`],
      ["Dve podele istog skupa puteva", `
        <p>Udvostručavanje i Floyd-Warshall rade nad istom matricom i istim zbirom dva polja, a razlikuju se samo po tome <b>šta raste</b>:</p>
        <table><thead><tr><th></th><th>šta je dozvoljeno</th><th>pitanja po koraku</th><th>koraka</th></tr></thead><tbody>
        <tr><td>Udvostručavanje</td><td>najviše m ivica</td><td>V³: gde je sredina?</td><td>log V</td></tr>
        <tr><td>Floyd-Warshall</td><td>usput samo prvih k čvorova</td><td>V²: prolazi li kroz k?</td><td>V</td></tr></tbody></table>
        <p>To je česta pouka u ${concept("dinamicko-programiranje", "dinamičkom programiranju")}: pre petlji vredi potražiti merilo po kom se svaki slučaj deli na samo dve mogućnosti. Isti rez „sa njim ili bez njega“ koristi i ${concept("problem-ranca", "problem ranca")}.</p>`],
      ["Nova ivica bez računanja ispočetka", `
        <p>Kad je matrica gotova i pojavi se jeftinija ivica <code>u→v</code>, ne treba ponoviti sve. Nov put može da je iskoristi samo na jedan način: <code>i→u</code>, pa nova ivica, pa <code>v→j</code>. Jedan prolaz kroz sve parove, O(V²), popravi celu matricu. Ako je posle toga neko polje na dijagonali negativno, nova ivica je zatvorila negativan krug.</p>
        <p>Obrnuto ne važi. Kad ivica <b>poskupi</b> ili nestane, iz matrice se ne vidi koji su je putevi koristili, pa se u opštem slučaju računa iznova.</p>`],
      ["Isti kostur, druga pitanja", `
        <p>Formula traži samo način da se dva dela spoje i način da se izabere bolji. Zameni ih i dobiješ drugi zadatak:</p>
        <table><thead><tr><th>pitanje</th><th>spajanje</th><th>izbor</th></tr></thead><tbody>
        <tr><td>najjeftiniji put</td><td>zbir</td><td>manji</td></tr>
        <tr><td>stiže li se</td><td>i</td><td>ili</td></tr>
        <tr><td>najšire usko grlo (koliko najviše može da prođe)</td><td>manji</td><td>veći</td></tr>
        <tr><td>najmanji najveći uspon na putu</td><td>veći</td><td>manji</td></tr>
        <tr><td>najpouzdaniji put (verovatnoće do 1)</td><td>proizvod</td><td>veći</td></tr></tbody></table>
        <p>Uslov je isti kao i ovde: obilazak kruga ne sme da popravi rezultat.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Bellman-Ford za svaki cilj.</b> Najkraće rešenje za napisati i, po merenju iznad, nimalo loše dok je graf redak a putevi kratki. Nema svoju scenu jer ne donosi novu ideju: to je ${link("bellman_ford", "cela jedna stranica")} ponovljena <code>n</code> puta.</li>
        <li><b>Dijkstra iz svakog čvora bez visina.</b> Isto što i treća scena bez prvog dela. Dovoljna je kad negativnih cena nema.</li>
        <li><b>Nova matrica za svako k.</b> Doslovan prepis formule, O(V³) memorije. Kopija ne treba, jer se red i kolona <code>k</code> ne menjaju.</li>
        <li><b>Računanje po blokovima.</b> Matrica se podeli na kvadrate koji staju u brzu memoriju procesora, pa se koraci rade kvadrat po kvadrat. Isti broj koraka, manje čekanja na memoriju kad matrica postane velika. Ovde nije mereno.</li>
        <li><b>Matrica srednjeg čvora umesto sledećeg koraka.</b> Pamti se poslednje <code>k</code> koje je popravilo polje, a put se ispisuje rekurzivno, levi deo pa desni. Radi jednako dobro, ali se bez rekurzije teže čita.</li></ul>`],
    ],
  };

  LC.start({
    title: "Floyd-Warshall", group: "Graphs", strict: true,
    summary: "Najjeftiniji put između svaka dva čvora, i sa negativnim cenama: dozvoljavaj usput po jedan čvor više i za svaki par pitaj da li je preko njega jeftinije.",
    input: {
      fields: [{ id: "edges", label: "ivice, sa smerom", size: 52 }, { id: "from", label: "odakle", size: 3 }, { id: "to", label: "kuda", size: 3 }],
      presets: [
        { label: "Svaki čvor nešto popravi", values: { edges: "A B 9, A C 1, B E 2, C D -2, C E 5, D B 2, E B 7", from: "A", to: "E" } },
        { label: "Svi redosledi slučajno pogode", values: { edges: "A B 2, B C 3, C D 1, A D 9, D E -1", from: "A", to: "E" } },
        { label: "Negativan krug, ali ne za sve", values: { edges: "A B 2, B C 1, C B -3, C D 4, E D 2, E A 1", from: "A", to: "D" } },
        { label: "Krug sa zbirom nula", values: { edges: "A B 2, B C -3, C A 1, C D 4", from: "A", to: "D" } },
        { label: "Nula u oba smera, dva jednaka puta", values: { edges: "A B 0, B A 0, A C 5, B C 5", from: "A", to: "C" } },
        { label: "Više ivica i petlja", values: { edges: "A B 5, A B 2, A B 8, B B 3, B C -1", from: "A", to: "C" } },
        { label: "Negativna petlja", values: { edges: "A B 3, B B -1, B C 2", from: "A", to: "C" } },
        { label: "Negativna ivica iza nedostupnog čvora", values: { edges: "A B 4, C B -5, C D -2", from: "A", to: "D" } },
      ],
      parse({ edges, from, to }) {
        const letter = (s, what) => { const t = s.trim().toUpperCase(); if (!/^[A-F]$/.test(t)) throw new Error(`${what} mora biti jedno slovo od A do F.`); return NAMES.indexOf(t); };
        const all = edges.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^([A-Fa-f])\s+([A-Fa-f])\s+([-−]?\d{1,2})$/.exec(s), w = m && Number(m[3].replace("−", "-"));
          if (!m || Math.abs(w) > 30) throw new Error(`„${LC.esc(s)}“: ivica se piše kao „A B -4“, odakle, kuda i cena od −30 do 30. Čvorovi su od A do F.`);
          return [letter(m[1], "Čvor"), letter(m[2], "Čvor"), w];
        });
        if (!all.length || all.length > 12) throw new Error("Za prikaz treba između 1 i 12 ivica.");
        const s = letter(from, "Polazak"), t = letter(to, "Cilj");
        return { n: Math.max(s, t, ...all.flatMap(([a, b]) => [a, b])) + 1, edges: all, from: s, to: t };
      },
      // Za scripts/dev/build_algorithms.mjs: sa negativnim krugom i bez njega, sa petljama i višestrukim ivicama.
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 6), low = [0, 2, 4][Math.floor(rnd() * 3)], count = 1 + Math.floor(rnd() * Math.min(12, 3 * n));
        const pick = () => Math.floor(rnd() * n);
        const edges = range(count).map(() => { let a = pick(), b = pick(); if (a === b && rnd() < 0.7) b = (b + 1) % n; return [a, b, Math.floor(rnd() * 14) - low]; });
        return { n, edges, from: pick(), to: pick() };
      },
      // Odgovor i cela matrica porede se sa nabrajanjem svih staza, a ispisan put i sabiranjem ivica.
      valid(input, ans, scene) {
        const t = truth(input), last = scene.frames(input).at(-1);
        if (t.cycle) {
          const m = /^negativan krug kroz ([A-F])$/.exec(ans), v = m && NAMES.indexOf(m[1]);
          if (!m || !t.lost[v][v]) return false;
          // Udvostručavanje prijavljuje i čvor koji na krug samo svraća; ostali baš čvor sa kruga.
          return scene.id === "udvostrucavanje" || cycleThrough(input, v) !== null;
        }
        if (!last.matrix || last.matrix.some((row, i) => row.some((d, j) => d !== t.dist[i][j]))) return false;
        const want = t.dist[input.from][input.to];
        if (want === INF) return ans === NO_PATH;
        const [cost, way] = ans.split(", put "), p = way.split(" → ").map((x) => NAMES.indexOf(x)), { d } = start(input);
        return cost === num(want) && p[0] === input.from && p.at(-1) === input.to && total(p.slice(1).map((v, i) => d[p[i]][v])) === want;
      },
    },
    scenes: [task, doubling, floyd, order, johnson],
    compare,
  });
})();
