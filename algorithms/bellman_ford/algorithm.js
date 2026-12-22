// Bellman-Ford: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const NAMES = "ABCDEFG", NO_PATH = "nema puta", R = 24;
  // Mesta su izabrana tako da nijedna moguća ivica ne prođe preko tuđeg čvora.
  const POS = [[40, 197], [111, 112], [76, 301], [315, 178], [410, 41], [410, 294], [315, 350]];
  const name = (v) => NAMES[v];
  const key = (a, b) => `${a}>${b}`;
  const num = (x) => (x == null ? "∞" : String(x).replace("-", "−"));
  const N = (v) => `<code>${name(v)}</code>`;
  const V = (x) => `<code>${num(x)}</code>`;
  const E = ([a, b]) => `<code>${name(a)}→${name(b)}</code>`;
  const arrows = (p) => p.map(name).join(" → ");
  const list = (vs) => vs.map(N).join(", ");
  const plural = (k, one, few, many) => `${k} ${k % 10 === 1 && k % 100 !== 11 ? one : [2, 3, 4].includes(k % 10) && ![12, 13, 14].includes(k % 100) ? few : many}`;
  const edgesWord = (k) => plural(k, "ivicu", "ivice", "ivica");
  const sum = (a, b) => `${num(a)} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${num(a + b)}`;
  const chain = (ws) => ws.map((w, i) => (i ? `${w < 0 ? "−" : "+"} ${Math.abs(w)}` : num(w))).join(" ");

  // ---------- nezavisna provera ----------
  // Nabraja sve staze bez ponavljanja čvorova, dakle bez popravljanja ivica: graf ima najviše 7 čvorova.
  const memo = new WeakMap();
  function truth(input) {
    if (memo.has(input)) return memo.get(input);
    const { n, edges, from } = input, best = Array(n).fill(null), cycles = [], trail = [from];
    const walk = (u, cost) => {
      const b = best[u];
      if (!b || cost < b.cost || (cost === b.cost && trail.length < b.path.length)) best[u] = { cost, path: [...trail] };
      for (const [a, v, w] of edges) {
        if (a !== u) continue;
        const at = trail.indexOf(v);
        if (at < 0) { trail.push(v); walk(v, cost + w); trail.pop(); } else {
          const nodes = trail.slice(at), total = costOf(input, [...nodes, v]);
          if (total < 0 && !cycles.some((c) => c.nodes.length === nodes.length && nodes.every((x) => c.nodes.includes(x)))) cycles.push({ nodes, total });
        }
      }
    };
    walk(from, 0);
    const bad = Array(n).fill(false), mark = (v) => { if (!bad[v]) { bad[v] = true; for (const [a, b] of edges) if (a === v) mark(b); } };
    cycles.forEach((c) => c.nodes.forEach(mark));
    const t = { best, cycles, bad };
    memo.set(input, t);
    return t;
  }
  const weight = (input, a, b) => input.edges.find(([x, y]) => x === a && y === b)?.[2];
  const weights = (input, p) => p.slice(1).map((v, i) => weight(input, p[i], v));
  const costOf = (input, p) => weights(input, p).reduce((a, b) => a + b, 0);
  const pathAnswer = (cost, p) => `${num(cost)}, put ${arrows(p)}`;
  const cycleAnswer = (c) => `krug ${arrows([...c, c[0]])}`;

  // ---------- crtanje ----------
  /** Krajevi ivica i mesto za cenu, jednom po ulazu: cena ide na prvo mesto duž ivice na kom ne smeta. */
  const places = new WeakMap();
  function lines(input) {
    if (places.has(input)) return places.get(input);
    const has = new Set(input.edges.map(([a, b]) => key(a, b)));
    const out = input.edges.map(([a, b, w]) => {
      const [ax, ay] = POS[a], [bx, by] = POS[b], len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
      // Dve ivice između istih čvorova idu jedna pored druge.
      const s = has.has(key(b, a)) ? 8 : 0, ox = -uy * s, oy = ux * s;
      return { a, b, w, x1: ax + ox + ux * (R + 2), y1: ay + oy + uy * (R + 2), x2: bx + ox - ux * (R + 4), y2: by + oy - uy * (R + 4) };
    });
    const boxes = input.n ? POS.slice(0, input.n).map(([x, y]) => [x - R, y - R, x + R, y + R]) : [];
    const gap = (p, l) => { const dx = l.x2 - l.x1, dy = l.y2 - l.y1, t = Math.max(0, Math.min(1, ((p.x - l.x1) * dx + (p.y - l.y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - l.x1 - t * dx, p.y - l.y1 - t * dy); };
    for (const l of out) {
      const half = num(l.w).length * 4.8 + 2;
      let best = null;
      for (const t of [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75, 0.2, 0.8, 0.15, 0.85]) {
        const p = { x: l.x1 + (l.x2 - l.x1) * t, y: l.y1 + (l.y2 - l.y1) * t }, box = [p.x - half, p.y - 8, p.x + half, p.y + 8];
        const hits = boxes.filter((q) => box[0] < q[2] && q[0] < box[2] && box[1] < q[3] && q[1] < box[3]).length;
        const cost = hits * 100 + out.filter((o) => o !== l && gap(p, o) < 12).length * 3 + Math.abs(t - 0.5);
        if (!best || cost < best.cost) best = { cost, box, ...p };
      }
      l.at = best;
      boxes.push(best.box);
    }
    places.set(input, out);
    return out;
  }
  function graph(input, { st = {}, es = {}, dist = null }) {
    const m = [];
    for (const l of lines(input)) {
      const state = es[key(l.a, l.b)] ?? "idle";
      m.push(mark.link("e" + key(l.a, l.b), l.x1, l.y1, l.x2, l.y2, { arrow: true, state }));
      m.push(mark.text("w" + key(l.a, l.b), l.at.x, l.at.y + 5, num(l.w), { anchor: "middle", cls: "strong", size: 15, onWire: true, state: state === "dim" ? "dim" : "idle" }));
    }
    for (let v = 0; v < input.n; v++) {
      const [x, y] = POS[v], state = st[v] ?? "idle";
      m.push(mark.cell("n" + v, x - R, y - R, 2 * R, 2 * R, dist ? "" : name(v), { round: true, size: 18, state }));
      if (dist) m.push(mark.text("nn" + v, x, y - 4, name(v), { anchor: "middle", size: 14, cls: "label" }), mark.text("nd" + v, x, y + 13, num(dist[v]), { anchor: "middle", size: 14, cls: "strong" }));
    }
    return m;
  }
  const onPath = (p, state) => ({ st: Object.fromEntries(p.map((v) => [v, state])), es: Object.fromEntries(p.slice(1).map((v, i) => [key(p[i], v), state])) });
  const label = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "label", size: 13, ...o });
  const COL = (v) => 496 + v * 37, ROW = (k) => 44 + k * 32;
  const small = (x) => (num(x).length > 4 ? 11 : 13);
  const header = (input) => Array.from({ length: input.n }, (_, v) => label("h" + v, COL(v) + 17, 36, name(v), { anchor: "middle", size: 14 }));
  const endsLabel = (input) => label("ends", 24, 20, `start ${name(input.from)}, cilj ${name(input.to)}`, { size: 14 });

  // ---------- 0. zadatak ----------
  /** Dijkstra nad usmerenim grafom. Vraća i prvi trenutak u kom mu treba već zaključan čvor. */
  function dijkstra(input) {
    const { n, edges, from } = input, dist = Array(n).fill(null), prev = Array(n).fill(null), done = [];
    let slip = null;
    dist[from] = 0;
    for (;;) {
      const open = dist.map((d, v) => [d, v]).filter(([d, v]) => d !== null && !done.includes(v)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      if (!open.length) break;
      const [d, u] = open[0];
      done.push(u);
      for (const [a, v, w] of edges) {
        if (a !== u || (dist[v] !== null && d + w >= dist[v])) continue;
        if (done.includes(v)) { slip ??= { u, v, w, d, had: dist[v], dist: [...dist], done: [...done] }; continue; }
        dist[v] = d + w; prev[v] = u;
      }
    }
    return { dist, prev, slip, done };
  }
  const follow = (prev, v) => { const p = [v]; while (prev[p[0]] !== null && p.length <= prev.length) p.unshift(prev[p[0]]); return p; };

  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: najjeftiniji put kad cena sme da bude negativna", height: 420,
    lead: "Graf je usmeren, i neke ivice imaju negativnu cenu: prelazak preko njih smanjuje zbir. Nađi najjeftinije puteve od starta, ili pokaži da ih nema.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Svaka ivica ima smer i cenu. Pozitivna cena je trošak, a negativna dobitak: popust, povraćaj, energija koju vozilo vrati nizbrdo. Cena puta je zbir cena na njemu. Tri su moguća ishoda:</p>
        <ul><li><b>cena i put</b> do svakog čvora do kog se stiže;</li>
        <li><b>nema puta</b>, za čvorove do kojih ne vodi ništa;</li>
        <li><b>negativan krug</b>: obilazak koji košta manje od nule. Svaki sledeći obilazak još pojeftini put, pa najmanja cena ne postoji.</li></ul>
        <pre>start A  →  A: 0, B: 2, C: 6, D: 5, E: 7, F: 8</pre>`],
      ["Zašto Dijkstra ovde greši", `
        <p><a href="../dijkstra/index.html">Dijkstra</a> uzme najjeftiniji poznati čvor i zauvek ga zaključa. To sme zato što bi svaki drugi put do njega prvo prošao kroz nešto skuplje, a odatle bi cena mogla samo da <b>raste</b>. Negativna ivica obara baš taj poslednji deo rečenice.</p>
        <p>U početnom primeru <code>B</code> se zaključa sa 4. Skuplji čvor <code>C</code> dolazi na red kasnije, i tek tada se vidi da kroz njega <code>B</code> košta 2. Pogrešnih 4 je do tada već prosleđeno dalje, pa je na kraju pogrešna cena i za <code>D</code>, <code>E</code> i <code>F</code>. Program se ne sruši i ne prijavi ništa.</p>`],
      ["Zašto ne pomaže dodavanje konstante", `
        <p>Prva ideja je da se svakoj ivici doda isti broj, taman da nijedna ne bude negativna, pa da se pusti Dijkstra. Time se menja pitanje: put od pet ivica poskupi pet puta, a put od četiri samo četiri puta. Duži putevi su kažnjeni, i pobedi pogrešan.</p>
        <p>Pomeranje koje jeste ispravno zavisi od čvora, a ne samo od ivice. To radi Johnsonov algoritam, pomenut na kraju poređenja, ali mu za izračunavanje tih pomeraja treba baš Bellman-Ford.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Uzmi najjeftiniji put i pogledaj da li se na njemu neki čvor ponavlja. Ako se ponavlja, između dva pojavljivanja je krug. Negativnih krugova nema, pa izbacivanje tog kruga ne poskupljuje put. Zato uvek postoji najjeftiniji put <b>bez ponavljanja</b>, a on prolazi kroz najviše <code>n</code> čvorova, dakle ima najviše <code>n − 1</code> ivica.</p>
        <p>Ne moramo, dakle, da znamo <b>koji</b> je čvor konačan. Dovoljno je da redom nađemo najjeftinije puteve sa najviše jednom, dve, tri ivice. Posle <code>n − 1</code> koraka gotovi smo sa svima.</p>
        <p>Isto zapažanje daje i proveru: ako <code>n</code>-ta ivica još nešto pojeftini, taj put ponavlja čvor, a krug na njemu mora da bude negativan.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Krug mora da bude dostupan iz starta.</b> Negativan krug u delu grafa do kog se ne stiže ne utiče ni na jednu cenu, i ne sme da se prijavi.</li>
        <li><b>Neusmerena negativna ivica je već negativan krug.</b> Prelazi se tamo i nazad, svaki put sa dobitkom. Zato je ovaj zadatak smislen samo na usmerenom grafu.</li>
        <li><b>Krug sa zbirom nula ne smeta.</b> Ne poskupljuje i ne pojeftinjuje, pa najmanja cena postoji.</li>
        <li><b>Putevi bez ponavljanja čvorova nisu izlaz.</b> Zvuči kao popravka kad postoji negativan krug, ali je to mnogo teži problem (NP-težak), i nijedan algoritam sa ove stranice ga ne rešava.</li></ul>`],
    ],
    frames(input) {
      const { from, to, edges, n } = input, f = [], t = truth(input), goal = t.best[to], neg = edges.filter((e) => e[2] < 0), right = t.best.map((b) => b?.cost ?? null);
      f.push({ st: { [from]: "active", [to]: "compare" }, es: Object.fromEntries(neg.map((e) => [key(e[0], e[1]), "compare"])), say: `Krećemo iz ${N(from)} i hoćemo u ${N(to)}, samo u smeru strelica. ${neg.length ? `${neg.length === 1 ? `Ivica ${E(neg[0])} ima negativnu cenu: ko njom prođe, zbir mu se smanji.` : `Istaknute ivice imaju negativnu cenu: ko njima prođe, zbir mu se smanji.`}` : "Negativnih cena u ovom primeru nema."}` });
      if (t.cycles.length) {
        const c = t.cycles[0], loop = [...c.nodes, c.nodes[0]], ws = weights(input, loop), entry = t.best[c.nodes[0]].cost;
        f.push({ ...onPath(loop, "compare"), note: `${chain(ws)} = ${num(c.total)}`, say: `Pogledaj krug <code>${arrows(loop)}</code>. Jedan obilazak košta <code>${chain(ws)} = ${num(c.total)}</code>, dakle manje od nule.` });
        const turns = [0, 1, 2, 3].map((k) => num(entry + k * c.total));
        f.push({ ...onPath(loop, "active"), note: `${name(c.nodes[0])}: ${turns.join(", ")}, ...`, say: `Vraćamo se u ${N(c.nodes[0])} sa sve manjom cenom: <code>${turns.join(", ")}</code>, i tako bez kraja. Koju god cenu neko ponudi kao najmanju, još jedan obilazak je obori.` });
        const bad = t.bad.flatMap((b, v) => (b ? [v] : []));
        f.push({ st: Object.fromEntries(bad.map((v) => [v, "compare"])), es: onPath(loop, "compare").es, note: cycleAnswer(c.nodes), answer: cycleAnswer(c.nodes), say: `Najmanju cenu nema nijedan čvor do kog se stiže preko kruga: ${list(bad)}. ${t.bad[to] ? `Među njima je i cilj ${N(to)}.` : `Cilj ${N(to)} nije među njima, ali funkcija računa cene za sve čvorove odjednom, pa i tada prijavljuje krug.`} Odgovor je zato sam krug, da se vidi šta treba ispraviti.` });
        return f;
      }
      if (!goal) {
        const st = Object.fromEntries(right.flatMap((d, v) => (d === null ? [] : [[v, "seen"]])));
        f.push({ st: { ...st, [to]: "compare" }, right, say: `Iz ${N(from)} se stiže samo do: ${list(right.flatMap((d, v) => (d === null ? [] : [v])))}. Nijedna strelica odatle ne vodi dalje ka ${N(to)}.` });
        f.push({ st: { ...st, [to]: "compare" }, right, note: NO_PATH, answer: NO_PATH, say: `Odgovor je „nema puta“. U Rustu je to <code>None</code>, a ne neki ogroman broj: ogromnom broju bi negativna ivica mogla da „pojeftini“ cenu, i nedostupan čvor bi izgledao kao dostupan.` });
        return f;
      }
      const dj = dijkstra(input), wrong = dj.dist.some((d, v) => d !== right[v]), goalPath = goal.path, sumText = (p) => { const ws = weights(input, p); return ws.length > 1 ? `${chain(ws)} = ${num(costOf(input, p))}` : num(costOf(input, p)); };
      const doneState = (ds) => Object.fromEntries(ds.map((v) => [v, "seen"]));
      if (dj.slip) {
        const s = dj.slip, locked = s.done.slice(0, s.done.indexOf(s.v) + 1);
        f.push({ st: { ...doneState(locked), [s.v]: "active" }, dij: dj.dist.map((_, v) => (locked.includes(v) ? s.dist[v] : null)), say: `Pustimo prvo Dijkstru. Najjeftiniji poznati čvor je u jednom trenutku ${N(s.v)} sa ${V(s.had)}, i on ga <b>zaključa</b>: svaki drugi put bi prvo prošao kroz nešto bar toliko skupo, a dalje, misli Dijkstra, može samo da poskupi.` });
        f.push({ st: { ...doneState(s.done), [s.u]: "active", [s.v]: "compare" }, es: { [key(s.u, s.v)]: "compare" }, dij: s.dist.map((d, v) => (s.done.includes(v) ? d : null)), note: `${name(s.v)} preko ${name(s.u)}: ${sum(s.d, s.w)}`, say: `Kasnije dolazi na red skuplji ${N(s.u)}, a iz njega u ${N(s.v)} vodi negativna ivica: <code>${sum(s.d, s.w)}</code>, manje od ${V(s.had)}. Prekasno, ${N(s.v)} je zaključan, a njegova stara cena je već iskorišćena za susede.` });
      }
      const dp = follow(dj.prev, to);
      f.push({ path: dp, look: dj.dist[to] === goal.cost ? "found" : "compare", dij: dj.dist, note: `Dijkstra: ${sumText(dp)}`, say: dj.dist[to] !== goal.cost
        ? `Dijkstra završi i za ${N(to)} vrati ${V(dj.dist[to])}, putem <code>${arrows(dp)}</code>. Ne javi nikakvu grešku.`
        : `Dijkstra za ${N(to)} vrati ${V(dj.dist[to])}. ${wrong ? "To je ovog puta tačno, ali neki drugi čvorovi imaju pogrešnu cenu." : neg.length ? "Ovde je pogodio, jer negativna ivica nije stigla do čvora koji je već zaključan. Na to ne sme da se računa." : "Bez negativnih cena na putu i mora da bude tačan."}` });
      if (dj.dist[to] !== goal.cost) f.push({ path: goalPath, look: "found", dij: dj.dist, right, note: sumText(goalPath), say: `A put <code>${arrows(goalPath)}</code> košta <code>${sumText(goalPath)}</code>, dakle manje. U tabeli desno vidi se i da greška nije ostala na jednom čvoru: sve što je računato preko njega takođe je pogrešno.` });
      const low = Math.min(...edges.map((e) => e[2]));
      if (low < 0 && goalPath.length > 1) {
        const moved = { ...input, edges: edges.map(([a, b, w]) => [a, b, w - low]) }, q = truth(moved).best[to];
        if (costOf(input, q.path) !== goal.cost) f.push({ path: q.path, look: "compare", right, note: `uz +${-low}: ${q.cost} umesto ${costOf(moved, goalPath)}`, say: `Da li pomaže ako svakoj ivici dodamo ${-low}, pa više nijedna nije negativna? Ne: tada je najjeftiniji <code>${arrows(q.path)}</code> sa ${q.cost}, a pravi put ima ${edgesWord(goalPath.length - 1)} i narastao je na ${costOf(moved, goalPath)}. Dodatak se plaća po ivici, pa kažnjava duže puteve.` });
      }
      const ks = t.best.map((b) => (b ? b.path.length - 1 : null)), most = Math.max(...ks);
      f.push({ path: goalPath, look: "seen", right, ks, say: `Treba nam nešto što važi i sa negativnim cenama. Treći red broji <b>ivice</b> na najjeftinijem putu. Najviše ih ima ${most}, a više od <code>n − 1 = ${n - 1}</code> ne može: duži put bi ponovio čvor, a krug koji nije negativan samo bi odmogao.` });
      f.push({ path: goalPath, look: "found", right, ks, note: pathAnswer(goal.cost, goalPath), answer: pathAnswer(goal.cost, goalPath), say: `Odgovor za ${N(to)} je ${V(goal.cost)}. Do njega dolazimo tako što ne zaključavamo nijedan čvor, nego nađemo najjeftinije puteve sa najviše jednom ivicom, pa sa najviše dve, i tako do ${n - 1}.` });
      return f;
    },
    draw(f, input) {
      let { st = {}, es = {} } = f;
      if (f.path) { const p = onPath(f.path, f.look); st = p.st; es = { ...Object.fromEntries(input.edges.map(([a, b]) => [key(a, b), "dim"])), ...(f.look === "seen" ? Object.fromEntries(Object.keys(p.es).map((k) => [k, "active"])) : p.es) }; }
      const m = [endsLabel(input), ...graph(input, { st, es })];
      const band = (k, y, title, values, state) => m.push(label(k, 496, y, title), ...values.map((x, v) => mark.cell(k + v, COL(v), y + 9, 34, 28, num(x), { size: small(x), state: state(v) })));
      if (f.dij || f.right) m.push(...header(input));
      if (f.dij) band("dij", 72, "cena kod Dijkstre", f.dij, (v) => (f.dij[v] === null ? "idle" : f.right ? (f.dij[v] !== f.right[v] ? "compare" : "idle") : f.path || f.st?.[v] === "seen" ? "seen" : f.st?.[v] ?? "idle"));
      if (f.right) band("ok", 142, "tačna cena", f.right, (v) => (f.right[v] === null ? "idle" : "found"));
      if (f.ks) band("ks", 212, "ivica na najjeftinijem putu", f.ks.map((k) => k ?? null), (v) => (f.ks[v] === null ? "idle" : "active"));
      if (f.note) m.push(mark.text("note", 24, 406, f.note, { cls: "strong", size: 17 }));
      return m;
    },
  };

  // ---------- zajedničko za sva tri rešenja ----------
  /** Desna tabela: red je prolaz (ili talas), a boja kaže da li je cena već tačna i da li je to bilo obećano. */
  function grid(f, input, title) {
    const t = truth(input), m = [label("gt", 470, 18, title), ...header(input)];
    f.rows.forEach((row, k) => {
      m.push(label("gk" + k, 480, ROW(k) + 19, k, { anchor: "middle", size: 14 }));
      row.forEach((x, v) => {
        const open = f.open && k === f.rows.length - 1, right = x !== null && !t.bad[v] && x === t.best[v]?.cost;
        let state = right ? (t.best[v].path.length - 1 <= k ? "found" : "seen") : "idle";
        // Red koji se tek puni: nedirnuta polja su samo prepisana iz gornjeg.
        if (open && !f.touched.includes(v)) state = "dim";
        if (f.cells?.some(([r, c]) => r === k && c === v)) state = "compare";
        if (f.src && f.src[0] === k && f.src[1] === v) state = "compare";
        if (f.tgt && f.tgt[0] === k && f.tgt[1] === v) state = "active";
        m.push(mark.cell(`g${k}_${v}`, COL(v), ROW(k), 34, 28, num(x), { size: small(x), state }));
      });
    });
    m.push(label("leg1", 470, 322, "zeleno: tačno, put ima najviše toliko ivica", { size: 12 }));
    if (f.ahead) m.push(label("leg2", 470, 342, "sivo: tačno i pre nego što je moralo", { size: 12 }));
    return m;
  }
  function drawRun(f, input, title) {
    const st = {}, es = {};
    f.prev.forEach((u, v) => { if (u !== null) es[key(u, v)] = "active"; });
    if (f.edge) { es[key(f.edge[0], f.edge[1])] = f.better ? "found" : "compare"; st[f.edge[0]] = "compare"; if (f.better) st[f.edge[1]] = "active"; }
    if (f.cur != null && st[f.cur] == null) st[f.cur] = "compare";
    if (f.trail) f.trail.slice(1).forEach((u, i) => { es[key(u, f.trail[i])] = "compare"; });
    if (f.focus) f.focus.forEach((v) => { st[v] = "active"; });
    if (f.path) { const p = onPath(f.path, f.look); for (const k in es) es[k] = "idle"; Object.assign(st, p.st); Object.assign(es, p.es); }
    if (f.lost) f.lost.forEach((v) => { st[v] = "compare"; });
    return [endsLabel(input), ...graph(input, { st, es, dist: f.dist }), ...grid(f, input, title),
      mark.text("looked", 752, 388, `pogledano ivica: ${f.looked}`, { anchor: "end", cls: "strong", size: 14 })];
  }
  /** Poslednji kadrovi kad krug postoji. `trail` ide unazad od popravljenog čvora, `cycle` u smeru ivica. */
  function cycleEnd(input, snap, { v, trail, cycle, cells, unit, hl }) {
    const t = truth(input), on = cycle.includes(v), loop = [...cycle, cycle[0]], ws = weights(input, loop), { n, to } = input;
    snap({ focus: [v], hl: hl.found, say: `To je bio ${n}. ${unit}, a najjeftiniji put bez ponavljanja ima najviše ${edgesWord(n - 1)}. Nešto se <b>ipak</b> promenilo, na primer ${N(v)}. Zato negativan krug sigurno postoji. ${on ? `Ovde je i ${N(v)} na krugu, ali to ne mora da bude tako: mogao je da bude i tek iza njega.` : `Ali ${N(v)} nije na krugu, nego iza njega: do njega je pojeftinjenje samo doteklo.`}` });
    snap({ focus: [trail.at(-1)], cells, trail, hl: hl.back, say: cells
      ? `Put do polja u redu ${n} ima tačno ${edgesWord(n)}. Pratimo prethodnike naviše, red po red: <code>${trail.map(name).join(" ← ")}</code>. Čvor ${N(trail.at(-1))} se pojavio drugi put, i između ta dva pojavljivanja je krug.`
      : `Zato se po prethodnicima vratimo ${n} koraka unazad: <code>${trail.map(name).join(" ← ")}</code>. Rep iza kruga je kraći od toga, pa smo na ${N(trail.at(-1))} <b>sigurno na krugu</b>.` });
    snap({ path: loop, look: "compare", hl: hl.loop, say: `${cells ? "Taj deo puta je" : `Od ${N(trail.at(-1))} idemo unazad dok se ne vratimo u njega, i dobijeni spisak okrenemo. Krug je`} <code>${arrows(loop)}</code>, sa zbirom <code>${chain(ws)} = ${num(costOf(input, loop))}</code>.` });
    const lost = t.bad.flatMap((b, x) => (b ? [x] : []));
    snap({ path: loop, look: "compare", lost, focus: [], dist: null, lostDist: true, hl: hl.out, answer: cycleAnswer(cycle), say: `Brojevi za ${list(lost)} ne znače ništa (−∞): još jedan obilazak bi ih opet smanjio. ${t.bad[to] ? `Među njima je i cilj ${N(to)}, pa je odgovor krug.` : `Cilj ${N(to)} nije iza kruga, pa mu cena ${t.best[to] ? `${V(t.best[to].cost)} i dalje važi` : "i dalje ne postoji"}. Funkcija ipak vraća krug, jer obećava cene za sve čvorove.`}` });
  }
  const backwards = (prev, v, steps) => { const trail = [v]; for (let k = 0; k < steps; k++) { v = prev[v] ?? v; trail.push(v); } return trail; };
  const loopFrom = (prev, v) => { const c = [v]; let u = prev[v]; while (u !== v) { c.push(u); u = prev[u]; } return c.reverse(); };
  function pathEnd(input, snap, dist, prev, hl, extra) {
    const { from, to } = input;
    if (dist[to] === null) { snap({ goalMiss: true, focus: [to], answer: NO_PATH, hl, say: `Gotovo, a ${N(to)} je ostao na ∞: iz ${N(from)} se do njega ne stiže. Funkcija za njega vraća <code>None</code>. ${extra}` }); return; }
    const p = follow(prev, to);
    snap({ path: p, look: "found", answer: pathAnswer(dist[to], p), hl, say: `Gotovo: ${N(to)} košta ${V(dist[to])}${p.length > 1 ? `, a put pročitan po prethodnicima je <code>${arrows(p)}</code>` : ", jer smo već na cilju"}. ${extra}` });
  }

  // ---------- 1. i 2. prolazi kroz sve ivice ----------
  /** `copy`: čita se gornji red (tabela). Inače se čita i piše isti niz. */
  function sweep(input, copy) {
    const { n, edges, from } = input, t = truth(input), f = [], dist = Array(n).fill(null), prev = Array(n).fill(null), rows = [], back = [];
    let looked = 0, told = false, explained = false;
    const snap = (o) => f.push({ rows: rows.map((r) => [...r]), dist: [...dist], prev: [...prev], looked, touched: [], ahead: !copy, seen: -1, ...o, ...(o.lostDist ? { dist: dist.map((d, v) => (t.bad[v] ? "−∞" : d)) } : {}) });
    const ready = () => dist.filter((d, v) => d !== null && !t.bad[v] && d === t.best[v].cost).length;
    dist[from] = 0; rows.push([...dist]); back.push([...prev]);
    snap({ hl: [copy ? "rows[0][start] = Some((0, start));" : "dist[start] = Some(0);"], say: copy
      ? `Red 0: najmanje cene sa <b>nula</b> ivica. Bez ijedne ivice možemo samo da stojimo u ${N(from)}, pa je tu 0, a svuda drugde ∞. Svaki sledeći red dozvoljava jednu ivicu više.`
      : `Uz svaki čvor piše najmanja dosad poznata cena: 0 za ${N(from)}, a ∞ tamo gde puta još nema. Dole su ivice, <b>onim redom kojim stoje u ulazu</b>. Svaki prolaz ih pogleda sve, tim redom.` });
    for (let k = 1; k <= n; k++) {
      const old = [...dist], touched = [];
      let changed = null, idle = [];
      rows.push([...dist]);
      edges.forEach((e, i) => {
        const [u, v, w] = e, d = copy ? old[u] : dist[u];
        looked++;
        if (d === null || (dist[v] !== null && d + w >= dist[v])) { idle.push([e, d]); return; }
        const had = dist[v];
        dist[v] = d + w; prev[v] = u; changed = v; rows[k][v] = dist[v];
        if (!touched.includes(v)) touched.push(v);
        const early = !copy && old[u] !== dist[u];
        const skip = idle.filter(([, x]) => x === null).map(([x]) => E(x));
        const pre = !told && skip.length ? `${skip.join(", ")}: polazni čvor je još ∞, pa se preskače. ` : "";
        if (pre) told = true;
        const why = copy
          ? (k > 1 && !explained ? ` Cena ${V(d)} je iz <b>gornjeg</b> reda, pa novi put ima najviše ${k} ivice.` : "")
          : early && !explained ? ` Ovaj broj za ${N(u)} je upisan malopre, <b>u istom prolazu</b>: cena je jednim prolazom prešla dve ivice.` : "";
        if (why) explained = true;
        snap({ open: true, touched: [...touched], seen: i, edge: e, better: true, src: [copy ? k - 1 : k, u], tgt: [k, v], hl: copy ? ["if row[v].is_none_or(|(best, _)| d + w < best) {", "row[v] = Some((d + w, u));"] : ["if dist[v].is_none_or(|old| d + w < old) {", "dist[v] = Some(d + w);"],
          say: `${pre}${E(e)}: <code>${sum(d, w)}</code>${had === null ? `, prvi poznati put do ${N(v)}.` : `, manje od dosadašnjih ${V(had)}.`}${why}` });
        idle = [];
      });
      back.push([...prev]);
      if (changed === null) {
        rows[k] = [...dist];
        snap({ open: true, seen: edges.length, hl: [copy ? "let Some(v) = changed else {" : "if changed.is_none() {"], say: `${copy ? "Red" : "Prolaz"} ${k}: pogledane su sve ivice, i nijedna nije popravila ništa. ${copy ? "Novi red je isti kao gornji, pa bi i svi sledeći bili isti" : "Sledeći prolaz bi gledao iste brojeve i opet ne bi promenio ništa"}. Stajemo${k < n ? ` posle ${k}. umesto posle ${n}. ${copy ? "reda" : "prolaza"}` : ""}${k === n ? `. Ovo je bio ${n}. prolaz, pa usput znamo i da negativnog kruga nema` : ""}.` });
        pathEnd(input, snap, dist, prev, ["return Ok((dist, prev));"], copy ? `Tabela ima ${plural(rows.length, "red", "reda", "redova")}, a gledali smo ${edgesWord(looked)}. Redosled ivica na to ne utiče.` : `Pogledali smo ${edgesWord(looked)}. Isti graf sa drugačijim redosledom ivica može da traži i mnogo više prolaza i mnogo manje.`);
        return f;
      }
      if (k === n) {
        const unit = copy ? "red" : "prolaz";
        let trail, cycle;
        if (copy) {
          trail = [changed];
          let v = changed;
          for (let r = n; r > 0; r--) { v = back[r][v]; trail.push(v); if (trail.indexOf(v) < trail.length - 1) break; }
          cycle = trail.slice(trail.indexOf(v), -1).reverse();
        } else { trail = backwards(prev, changed, n); cycle = loopFrom(prev, trail.at(-1)); }
        cycleEnd(input, snap, { v: changed, trail, cycle, unit, cells: copy ? trail.map((v, i) => [n - i, v]) : null, hl: copy
          ? { found: ["if k == n {"], back: ["let Some((_, u)) = row[v] else {"], loop: ["if let Some(first) = seen_at[u] {"], out: ["found.reverse();"] }
          : { found: ["let Some(mut v) = changed else {"], back: ["v = prev[v].unwrap_or(v);"], loop: ["cycle.push(u);"], out: ["Err(cycle)"] } });
        return f;
      }
      const must = t.best.filter((b, v) => b && !t.bad[v] && b.path.length - 1 <= k).length, got = ready();
      snap({ seen: edges.length, hl: [copy ? "rows.push(row);" : "        changed = None;"], say: `${copy ? `Red ${k} je gotov` : `Prolaz ${k} je gotov`}. ${k === 1 ? `Sve cene čiji najjeftiniji put ima najviše jednu ivicu su <b>konačne</b>` : `Konačne su sve cene čiji put ima najviše ${edgesWord(k)}`}: zelenih je ${must}.${got > must ? ` Sivih je ${got - must}: i te cene su već tačne, ranije nego što je obećano, jer redosled ivica ide naruku.` : ""}` });
    }
    return f;
  }
  function drawSweep(f, input, title) {
    const m = drawRun(f, input, title);
    m.push(label("ordL", 24, 388, "redosled ivica", { size: 14 }));
    input.edges.forEach(([a, b, w], i) => m.push(mark.cell("c" + key(a, b), 24 + i * 61, 396, 58, 26, `${name(a)}→${name(b)} ${num(w)}`, { size: 12, state: i === f.seen ? "active" : i < f.seen ? "seen" : "idle" })));
    return m;
  }

  const table = {
    id: "tabela", tab: "1. Tabela po broju ivica", name: "Tabela po broju ivica", file: "table", title: "Tabela: najjeftinije sa najviše k ivica", height: 432,
    time: "O(V · E)", space: "O(V²)",
    lead: "Red k čuva najmanje cene puteva sa najviše k ivica. Svaki red se dobija iz gornjeg, dodavanjem jedne ivice. Red n − 1 je odgovor, a red n proverava ima li negativnog kruga.",
    pro: "Dokaz se vidi u samim podacima; redosled ivica ne utiče na broj redova; ume i pitanje „najviše k ivica“", con: "Čuva sve redove, i nikad ne iskoristi cenu koju je upravo popravio",
    article: [
      ["Ideja: ograniči broj ivica, pa popuštaj", `
        <p>Pitanje „koliko košta najjeftiniji put do <code>F</code>“ je teško jer ne znamo koji čvor prvo da rešimo. Zato postavljamo lakše: koliko košta ako smemo da pređemo <b>najviše jednu</b> ivicu? Pa najviše dve? Svaki sledeći odgovor dobija se iz prethodnog.</p>
        <p>Najjeftiniji put do <code>v</code> sa najviše <code>k</code> ivica je ili onaj koji već imamo sa najviše <code>k − 1</code>, ili se završava nekom ivicom <code>u→v</code>, a do <code>u</code> je stigao sa najviše <code>k − 1</code>:</p>
        <pre>red[k][v] = najmanje od  red[k − 1][v]
                        i  red[k − 1][u] + w, za svaku ivicu u→v</pre>
        <p>Ovo je dinamičko programiranje, i odavde potiče ceo algoritam. Druga scena je ista formula, samo štedljivije zapisana.</p>`],
      ["Zašto je tačno", `
        <p>Red 0 je tačan: bez ivica se ne može nikuda. Ako je tačan red <code>k − 1</code>, tačan je i red <code>k</code>, jer formula pogleda svaku moguću poslednju ivicu. Nigde se ne koristi znak cene, pa negativne ivice ne smetaju.</p>
        <p>Najjeftiniji put bez ponavljanja čvorova ima najviše <code>n − 1</code> ivica, pa su u redu <code>n − 1</code> sve cene konačne. U tabeli se to vidi kao zelene stepenice: u početnom primeru svaki red doda nove tačne cene, po redu kako putevi postaju duži.</p>`],
      ["Kako se nalazi negativan krug", `
        <p>Ako se i red <code>n</code> razlikuje od reda <code>n − 1</code>, neki put sa tačno <code>n</code> ivica jeftiniji je od svih kraćih. On prolazi kroz <code>n + 1</code> čvorova, a ima ih samo <code>n</code>, pa se neki ponavlja. Kad bi krug između dva pojavljivanja koštao nula ili više, izbacili bismo ga i dobili kraći put koji nije skuplji, a takvog po pretpostavci nema. Dakle, <b>svaki</b> krug na tom putu je negativan.</p>
        <p>Ispis je zato lak: od promenjenog polja u redu <code>n</code> idemo po prethodnicima naviše, po jedan red za svaku ivicu, i stanemo na prvom čvoru koji smo već videli.</p>`],
      ["Složenost", `
        <p><b>Vreme O(V · E).</b> Najviše <code>n</code> redova, i za svaki se pogledaju sve ivice. Za 1.000 čvorova i 3.000 ivica to je najviše tri miliona pogleda. Uz to se svaki red prvo prepiše iz gornjeg.</p>
        <p><b>Memorija O(V²)</b> u najgorem slučaju. Polje zauzima 24 bajta, pa tabela sa 1.000 redova po 1.000 polja traži 24 MB, a sa 3.000 puta 3.000 već 216 MB. Ako se dva susedna reda izjednače ranije, tabela se tu i završi.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <ul><li><b>Najviše k ivica.</b> „Najjeftiniji let sa najviše dva presedanja“ je red 3 ove tabele. Rešenje sa jednim nizom to <b>ne</b> ume: u njemu cena za jedan prolaz može da pređe i više ivica, pa posle trećeg prolaza stoji i put od pet ivica.</li>
        <li><b>Kada treba odgovor za svako k</b>, na primer koliko se uštedi svakim dodatnim presedanjem.</li></ul>
        <p>Ako je potreban samo jedan red, dovoljna su dva niza, stari i novi, i memorija pada na O(V).</p>`],
      ["Detalji u Rustu", `
        <ul><li><b><code>let old = &amp;rows[k - 1]</code></b> pozajmljuje red iz tabele. <code>rows.push(row)</code> dolazi tek kad <code>old</code> više nije potreban, inače prevodilac ne dozvoljava: dodavanje može da premesti ceo niz u memoriji.</li>
        <li><b>Polje je <code>Option&lt;(i64, usize)&gt;</code></b>: ili oba podatka postoje, ili nijedan. Tako ne može da se desi da cena postoji, a prethodnik ne.</li>
        <li><b>Start je sam sebi prethodnik</b>, pa <code>filter(|&amp;u| u != v)</code> na kraju to pretvori u <code>None</code>.</li>
        <li><b>Pomoćna funkcija <code>cycle</code></b> je unutar glavne i posle <code>return</code>. Funkcije u Rustu važe u celom bloku, bez obzira na red u kom su napisane.</li></ul>`],
    ],
    frames: (input) => sweep(input, true),
    draw: (f, input) => drawSweep(f, input, "red k: najviše k ivica"),
  };

  const passes = {
    id: "prolazi", tab: "2. Bellman-Ford", name: "Bellman-Ford", file: "passes", title: "Bellman-Ford: jedan niz, prolaz za prolazom", height: 432,
    time: "O(V · E)", space: "O(V)", best: true,
    lead: "Umesto tabele, jedan niz cena koji se popravlja na mestu. Tačna cena nikad ne kasni za tabelom, a sa dobrim redosledom ivica stiže mnogo ranije. Prolaz bez promene je kraj.",
    pro: "Najmanje memorije i najkraći kod; čita samo spisak ivica; na slučajnim grafovima najbrži ovde", con: "Broj prolaza zavisi od redosleda ivica, i u lošem redosledu ih je n",
    article: [
      ["Šta se promenilo", `
        <p>Tabela svaki red računa samo iz gornjeg. Ali ako je cena čvora <code>B</code> upravo popravljena, zašto čekati sledeći red da se iskoristi? Zato ostaje jedan niz, koji se i čita i menja. To se zove <b>popravka</b> ivice (<i>relaxation</i>), ista kao kod Dijkstre. Razlika je u tome što se ovde nijedan čvor ne zaključava.</p>`],
      ["Zašto je i dalje tačno", `
        <p>Dve stvari važe u svakom trenutku:</p>
        <ul><li><b>Nikad premalo.</b> Svaki upisan broj je cena nekog stvarnog obilaska od starta, pa ne može da bude manji od najmanje cene.</li>
        <li><b>Nikad prekasno.</b> Posle prolaza <code>k</code> cena nije veća od cene najjeftinijeg puta sa najviše <code>k</code> ivica. Takav put do <code>v</code> završava se ivicom <code>u→v</code>. Cena za <code>u</code> je bila dovoljno mala već posle prolaza <code>k − 1</code>, a u prolazu <code>k</code> ta ivica sigurno dođe na red.</li></ul>
        <p>Posle <code>n − 1</code> prolaza cena je i ne manja i ne veća od prave. U tabeli desno zeleno je ono što je <b>moralo</b> da bude tačno, a sivo ono što je stiglo ranije.</p>`],
      ["Redosled ivica: od jednog do n prolaza", `
        <p>Primeri „dobar redosled“ i „loš redosled“ su <b>isti graf</b> i isti odgovor. Ako ivice stoje redom kojim ih najjeftiniji putevi prelaze, sve cene su konačne posle jednog prolaza, a drugi samo potvrdi da promene nema. Ako stoje obrnuto, svaki prolaz pomeri tačnu cenu za samo jednu ivicu, i treba ih <code>n − 1</code>, pa još jedan za potvrdu.</p>
        <p>Kad graf nema nijedan krug, dobar redosled uvek postoji i lako se nalazi: to je <b>topološki redosled</b>, u kom svaka ivica vodi od ranijeg ka kasnijem čvoru. Tada je ceo posao jedan prolaz, O(V + E), i sa negativnim cenama.</p>`],
      ["Rano stajanje", `
        <p>Udžbenička verzija uvek napravi <code>n − 1</code> prolaz, pa još jedan za proveru. Ali prolaz u kom se ništa nije promenilo znači da će i svaki sledeći biti isti, jer bi gledao iste brojeve. Na slučajnom grafu sa hiljadu čvorova to je razlika između desetak prolaza i hiljadu.</p>
        <p>Isti uslov radi i drugi posao: ako je petlja stigla do kraja, a <code>changed</code> nije prazan, promenilo se nešto u <code>n</code>-tom prolazu, i negativan krug postoji.</p>`],
      ["Ispis kruga: zašto n koraka unazad", `
        <p>Čvor popravljen u <code>n</code>-tom prolazu <b>ne mora da bude na krugu</b>. Pojeftinjenje se sa kruga preliva dalje, i poslednji popravljen može da bude daleko iza njega. Ko odatle krene unazad i čeka da se vrati u isti čvor, vrteće se zauvek.</p>
        <p>Ako je <code>v</code> popravljen u prolazu <code>n</code>, njegov prethodnik je popravljen najranije u prolazu <code>n − 1</code>, njegov u <code>n − 2</code>, i tako dalje. Prethodnika zato ima za svih <code>n</code> koraka, a različitih čvorova je samo <code>n</code>: put unazad mora da uđe u krug, i posle <code>n</code> koraka je sigurno u njemu. Odatle se jednom obiđe krug i zapiše.</p>`],
      ["Zamke", `
        <ul><li><b>Ogroman broj umesto „nema puta“.</b> Ako je beskonačno <code>i64::MAX</code>, zbir sa pozitivnom cenom prekorači tip. Ako je „samo“ veoma veliko, gore je: <code>1000000 − 3</code> je manje od <code>1000000</code>, pa nedostupan čvor odjednom ima „jeftiniji put“, a negativan krug koji start i ne vidi bude prijavljen. <code>Option</code> i <code>let ... else</code> to sprečavaju: iz čvora bez cene se ne računa.</li>
        <li><b>Prelivanje kad krug postoji.</b> Cene se smanjuju iz prolaza u prolaz, ali ne bez granice: svaka popravka doda jednu ivicu, a popravki je najviše <code>V · E</code>. Cena je zato po veličini najviše <code>V · E · |w|</code>, što za 10⁵ čvorova, 10⁶ ivica i cene do 10⁶ iznosi 10¹⁷ i staje u <code>i64</code>. U <code>i32</code> ne bi.</li>
        <li><b>Neusmeren graf.</b> Kad se neusmerena ivica upiše u oba smera, a cena joj je negativna, dobija se krug od dva čvora. Algoritam to ispravno prijavi, ali pitanje je bilo pogrešno postavljeno.</li>
        <li><b>Decimalne cene.</b> Zbog zaokruživanja krug čiji je pravi zbir nula ume da ispadne <code>−1e-17</code>. Tada se poredi sa malim pragom, <code>d + w &lt; old - eps</code>, ili se računa u celim brojevima.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>let Some(d) = dist[u] else { continue; }</code> istovremeno izvadi cenu i preskoči čvor bez nje. <code>is_none_or</code> se čita doslovno: ili cene još nema, ili je nova manja.</p>
        <p><code>changed</code> je <code>Option&lt;usize&gt;</code> i nosi dva podatka odjednom: da li se nešto promenilo i koji čvor poslednji. Da je običan <code>bool</code>, za ispis kruga bi trebala još jedna promenljiva.</p>
        <p>Povratni tip <code>Result&lt;Paths, Cycle&gt;</code> tera pozivaoca da odluči šta radi sa krugom. Sam put se čita od cilja unazad, po <code>prev</code>, pa se okrene.</p>`],
    ],
    frames: (input) => sweep(input, false),
    draw: (f, input) => drawSweep(f, input, "cene posle prolaza k"),
  };

  // ---------- 3. red promenjenih čvorova ----------
  const queue = {
    id: "red", tab: "3. Red promenjenih", name: "Red promenjenih čvorova (SPFA)", file: "queue", title: "Red promenjenih: gledaj samo ono što ima smisla", height: 432,
    time: "O(V · E)", space: "O(V + E)",
    lead: "Ivica može nešto da popravi samo ako se njenom polaznom čvoru cena promenila. Zato promenjeni čvorovi čekaju u redu, i gledaju se samo njihove ivice.",
    pro: "Gleda samo ivice promenjenih čvorova: kad se malo menja, malo se i gleda", con: "Najgori slučaj je isti, i ovde zavisi od redosleda ivica, a svaki korak je skuplji: treba spisak suseda i red",
    article: [
      ["Ideja", `
        <p>U prolazu kroz sve ivice većina pogleda je uzaludna. Ako se cena čvora <code>u</code> od prošlog puta nije promenila, nijedna ivica iz njega ne može ništa novo da donese. Zato pamtimo ko se promenio, i u sledećem krugu obrađujemo samo njih.</p>
        <p>Takva grupa promenjenih ovde se zove <b>talas</b>. Čvor koji se promeni dok već čeka ne upisuje se ponovo: kad dođe na red, ionako će pročitati najnoviju cenu. Ako se promeni pošto je obrađen, čeka u sledećem talasu.</p>`],
      ["Zašto je tačno", `
        <p>Talas <code>k</code> popravi isto što bi popravio i prolaz <code>k</code>, jer su preskočene samo ivice koje sigurno ništa ne menjaju. Važi i isto obećanje: posle talasa <code>k</code> tačne su sve cene čiji put ima najviše <code>k</code> ivica. Kad talas ostane prazan, nijedna ivica više ne može ništa da popravi.</p>
        <p>Ako posle <code>n</code> talasa neko još čeka, negativan krug postoji, i nalazi se istim povratkom od <code>n</code> koraka.</p>`],
      ["Složenost: najgori slučaj je isti", `
        <p>Ovaj način se često navodi pod imenom SPFA (<i>Shortest Path Faster Algorithm</i>), uz tvrdnju da radi u O(E). To <b>nije</b> granica, nego zapažanje sa nekih slučajnih grafova. Najgori slučaj je i dalje <b>O(V · E)</b>: postoje grafovi na kojima se skoro svaki čvor promeni u skoro svakom talasu.</p>
        <p>Takav graf je i u merenju, pod „nezgodan za red“: iz svakog čvora ivice vode jedno, dva i tri mesta unapred, cena raste sa kvadratom dužine, a najduža je u spisku prva. Dalji čvorovi se tako obrade sa lošom cenom, pa ponovo sa malo boljom, i tako do poslednjeg talasa. Za 1.000 čvorova red pogleda oko milion ivica, trećinu od punih <code>V · E</code>. I ovde odlučuje redosled: kad je u istom grafu najkraća ivica prva, dovoljno je oko 3.000 pogleda.</p>
        <p><b>Memorija O(V + E)</b>, jer se uz cene pravi i spisak suseda.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <ul><li><b>Putevi su dugi, a spisak ivica ide naopako.</b> Na lancu sa prečicama svaki od hiljadu prolaza gleda sve ivice da bi popravio malo njih, a red prati samo ono što se menja.</li>
        <li><b>Mala izmena gotovog rešenja.</b> Ako se jednoj ivici cena <b>smanji</b>, dovoljno je u red staviti njen kraj i nastaviti od starih cena.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno <code>waiting[u] = false</code>.</b> Čvor koji se jednom obradi više nikad ne bi ušao u red, i cene bi ostale zastarele. Dobio bi se tihi pogrešan odgovor, kao kod Dijkstre.</li>
        <li><b>Brojanje ulazaka u red.</b> Umesto talasa, krug se često otkriva brojačem: čvor koji uđe u red <code>n</code>-ti put. I to je ispravno, ali nije svejedno odakle se tada ide unazad. Sa talasima znamo da je svaki čvor koji čeka popravljen u poslednjem, pa <code>n</code> koraka unazad sigurno postoji.</li>
        <li><b>Red sa prednošću umesto običnog.</b> Ako se uvek vadi najjeftiniji, a čvorovi smeju da se vrate, dobija se Dijkstra bez zaključavanja. Sa negativnim cenama je tačan, ali najgori slučaj postaje eksponencijalan.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Red su dva obična vektora: po <code>wave</code> se ide redom, a <code>next</code> se puni. Posle talasa je <code>wave = next</code>, što ne kopira sadržaj, nego preuzima vektor i oslobodi stari. <code>VecDeque</code> bi obišao čvorove istim redosledom, ali bi granicu talasa trebalo posebno pamtiti.</p>
        <p><code>for &amp;u in &amp;wave</code> pozajmljuje vektor samo za čitanje, pa dodavanje u <code>next</code> ne smeta. U isti vektor kroz koji se prolazi ne bi smelo da se dodaje, i Rust to ne prevodi.</p>`],
    ],
    frames(input) {
      const { n, edges, from } = input, t = truth(input), f = [], dist = Array(n).fill(null), prev = Array(n).fill(null), rows = [];
      const near = Array.from({ length: n }, (_, u) => edges.filter(([a]) => a === u));
      let wave = [from], next = [], at = -1, looked = 0, kept = false, again = false;
      const waiting = Array(n).fill(false);
      waiting[from] = true;
      dist[from] = 0; rows.push([...dist]);
      const snap = (o) => f.push({ rows: rows.map((r) => [...r]), dist: [...dist], prev: [...prev], looked, touched: [], ahead: true, wave: [...wave], next: [...next], at, ...o, ...(o.lostDist ? { dist: dist.map((d, v) => (t.bad[v] ? "−∞" : d)) } : {}) });
      snap({ hl: ["let mut wave = vec![start];"], say: `Cenu ima samo ${N(from)}, pa samo njegove ivice mogu nešto da promene. On je ceo prvi talas.` });
      const processed = Array(n).fill(0);
      for (let k = 1; k <= n; k++) {
        const touched = [];
        rows.push([...dist]); next = [];
        for (at = 0; at < wave.length; at++) {
          const u = wave[at];
          waiting[u] = false; processed[u]++;
          const redo = processed[u] === 2 && !again ? ` ${N(u)} je već bio obrađen, ali mu se cena u međuvremenu smanjila, pa njegove ivice gledamo ponovo. Dijkstra baš ovo ne dozvoljava.` : "";
          let hit = false;
          for (const e of near[u]) {
            const [, v, w] = e, d = dist[u], had = dist[v];
            looked++;
            if (had !== null && d + w >= had) continue;
            dist[v] = d + w; prev[v] = u; rows[k][v] = dist[v];
            if (!touched.includes(v)) touched.push(v);
            const fresh = !waiting[v];
            if (fresh) { waiting[v] = true; next.push(v); }
            snap({ open: true, touched: [...touched], cur: u, edge: e, better: true, src: [k, u], tgt: [k, v], hl: ["if dist[v].is_none_or(|old| d + w < old) {", ...(fresh ? ["next.push(v);"] : ["if !waiting[v] {"])], say: `${E(e)}: <code>${sum(d, w)}</code>${had === null ? "" : `, manje od ${V(had)}`}. ${fresh ? `${N(v)} se promenio, pa ide u sledeći talas.` : `${N(v)} već čeka, pa se ne upisuje ponovo${kept ? "" : ": kad dođe na red, uzeće ovu novu cenu"}.`}${hit ? "" : redo}` });
            if (!fresh) kept = true;
            if (redo) again = true;
            hit = true;
          }
          if (!hit) { snap({ open: true, touched: [...touched], cur: u, hl: ["for &u in &wave {"], say: near[u].length ? `${N(u)}: ${near[u].map((e) => `<code>${name(u)}→${name(e[1])}</code> daje ${V(dist[u] + e[2])}, a već imamo ${V(dist[e[1]])}`).join("; ")}. Nema promene.${redo}` : `Iz ${N(u)} ne izlazi nijedna ivica, pa nema šta da se pogleda.` }); if (redo) again = true; }
        }
        if (!next.length) {
          wave = []; at = -1;
          pathEnd(input, snap, dist, prev, ["if next.is_empty() {"], `Niko se nije promenio, pa je sledeći talas prazan. Pogledali smo ${edgesWord(looked)}.`);
          return f;
        }
        wave = next; next = []; at = -1;
        if (k === n) break;
        snap({ hl: ["wave = next;"], say: k === 1 ? `Talas 1 je gotov. U sledeći ide ko se upravo promenio: ${list(wave)}. Ivice svih ostalih preskačemo, jer bi dale iste brojeve kao i pre.` : `Talas ${k} je gotov. ${wave.length === 1 ? `Promenio se samo ${list(wave)}` : `Promenili su se ${list(wave)}`}.` });
      }
      const v = wave[0], trail = backwards(prev, v, n);
      cycleEnd(input, snap, { v, trail, cycle: loopFrom(prev, trail.at(-1)), unit: "talas", cells: null, hl: { found: ["let mut v = wave[0];"], back: ["v = prev[v].unwrap_or(v);"], loop: ["cycle.push(u);"], out: ["Err(cycle)"] } });
      return f;
    },
    draw(f, input) {
      const m = drawRun(f, input, "cene posle talasa k");
      m.push(label("wl", 24, 415, "talas", { size: 14 }), label("nl", 372, 415, "sledeći", { size: 14 }));
      f.wave.forEach((v, i) => m.push(mark.cell("q" + i, 72 + i * 38, 396, 34, 28, name(v), { size: 15, state: i === f.at ? "active" : f.at >= 0 && i < f.at ? "dim" : "compare" })));
      f.next.forEach((v, i) => m.push(mark.cell("x" + i, 434 + i * 38, 396, 34, 28, name(v), { size: 15, state: "found" })));
      if (!f.wave.length) m.push(label("we", 72, 415, "prazan", { size: 14 }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj čvorova",
    layouts: [["redak", "slučajan redak graf, sa negativnim cenama"], ["los", "lanac sa prečicama, loš redosled ivica"], ["dobar", "isti lanac, dobar redosled"], ["talasi", "nezgodan za red"], ["merilo", "slučajan redak graf, bez negativnih cena"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>. Nanosekunde važe za ovaj računar; bitni su odnosi. Svi grafovi imaju najviše oko 3 ivice po čvoru. Red i Dijkstra dobijaju isti spisak ivica kao i ostali, pa je u njihovo vreme uračunato i pravljenje spiska suseda. Na lancu i na nezgodnom grafu tabela za 3.000 čvorova nije merena, jer bi zauzela 216 MB. Dijkstra nije u tabeli sa rešenjima, jer za negativne cene nije rešenje; njegove brojke su u zaključku.",
    verdictTitle: "Izabrano: Bellman-Ford sa jednim nizom i ranim stajanjem",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), ms = (x) => `${r(x / 1e6)} ms`, us = (x) => `${num(Math.round(x / 1000))} µs`, time = (x) => (x == null ? "nije mereno" : x >= 1e6 ? ms(x) : us(x));
      const s = at(bench.redak, 1000), bad = at(bench.los, 1000), bad3 = at(bench.los, 3000), good = at(bench.dobar, 1000), w = at(bench.talasi, 1000), m = at(bench.merilo, 1000);
      const ratios = bench.redak.map((x) => x.queue / x.passes), row = (title, x, d) => `<tr><td>${title}</td><td>${time(x.table)}</td><td>${time(x.passes)}</td><td>${time(x.queue)}</td><td>${d}</td></tr>`;
      return `<p>Sva tri rešenja imaju isti najgori slučaj, O(V · E), pa odlučuje merenje. Na slučajnom retkom grafu sa negativnim cenama jedan niz je najbrži na svakoj izmerenoj veličini: za 1.000 čvorova ${us(s.passes)}, prema ${us(s.queue)} za red i ${us(s.table)} za tabelu. Red je tu ${r(Math.min(...ratios))} do ${r(Math.max(...ratios))} puta sporiji, iako gleda manje ivica. Uz to jedan niz traži najmanje memorije i nema ničega osim spiska ivica.</p>
        <p>Vreme za 1.000 čvorova, uz Dijkstru kao merilo tamo gde cene nisu negativne:</p>
        <table><thead><tr><th>graf</th><th>tabela</th><th>Bellman-Ford</th><th>red</th><th>Dijkstra</th></tr></thead><tbody>
        ${row("slučajan, sa negativnim cenama", s, "ne sme")}${row("slučajan, bez negativnih", m, time(m.dijkstra))}${row("lanac, dobar redosled", good, time(good.dijkstra))}${row("lanac, loš redosled", bad, time(bad.dijkstra))}${row("nezgodan za red", w, time(w.dijkstra))}</tbody></table>
        <ul><li><b>Gde gubi, loš redosled ivica:</b> isti lanac koji sa dobrim redosledom traje ${us(good.passes)}, sa lošim traje ${ms(bad.passes)}. Red je tu ${num(Math.round(bad.passes / bad.queue))} puta brži, a na 3.000 čvorova ${num(Math.round(bad3.passes / bad3.queue))} puta. Ako su putevi dugi, a redosled ivica ne biraš ti, probaj red.</li>
        <li><b>Ni red nije osiguranje:</b> na grafu koji je za njega nezgodan traje ${ms(w.queue)}, a prolazi ${ms(w.passes)}. Ista granica važi za oba.</li>
        <li><b>Gde gubi, cene bez negativnih:</b> Dijkstra na lošem redosledu završi za ${time(bad.dijkstra)}, ${num(Math.round(bad.passes / bad.dijkstra))} puta brže, i redosled mu je svejedno. Čim negativnih cena nema, on je sigurniji izbor, iako na slučajnom grafu prolazi ovde budu ${r(m.dijkstra / m.passes)} puta brži od njega.</li></ul>`;
    },
    article: [
      ["Zašto prolazi na slučajnom grafu pobede i Dijkstru", `
        <p>Po računu to ne bi smelo da se desi: O(V · E) prema O((V + E) log V). Ali O(V · E) je granica za <b>najgori</b> slučaj. U slučajnom grafu putevi su kratki, broj ivica na njima raste otprilike kao logaritam broja čvorova, pa se prolazi zaustave posle desetak umesto posle hiljadu. Svaki od njih je pravolinijsko čitanje jednog niza, što procesor radi vrlo brzo, dok Dijkstra pravi spisak suseda i održava gomilu.</p>
        <p>Mreža ulica nije takva. U njoj su putevi dugi, i prolaza bi bilo mnogo. Zato iz ovog merenja ne sledi da Bellman-Ford treba koristiti umesto Dijkstre.</p>`],
      ["Kako izabrati", `
        <table><thead><tr><th>situacija</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>sve ivice koštaju isto</td><td><a href="../bfs/index.html">pretraga u širinu</a></td></tr>
        <tr><td>cene nisu negativne</td><td><a href="../dijkstra/index.html">Dijkstra</a></td></tr>
        <tr><td>ima negativnih, a graf nema nijedan krug</td><td>jedan prolaz topološkim redosledom</td></tr>
        <tr><td>ima negativnih, ili se traži negativan krug</td><td>Bellman-Ford</td></tr>
        <tr><td>isto to, dugi putevi i loš redosled ivica</td><td>red promenjenih, ali izmeri na svojim podacima</td></tr>
        <tr><td>najviše k ivica na putu</td><td>tabela, ili dva njena reda</td></tr></tbody></table>`],
      ["Primena: razmena valuta", `
        <p>Čvorovi su valute, a ivica nosi kurs. Duž puta se kursevi <b>množe</b>, a naši algoritmi sabiraju. Most je logaritam, jer je <code>ln(a · b) = ln a + ln b</code>. Ako je cena ivice <code>−ln(kurs)</code>, najjeftiniji put je onaj sa najvećim proizvodom kurseva.</p>
        <pre>EUR → USD 1,10    −ln = −0,0953
USD → GBP 0,80    −ln =  0,2231
GBP → EUR 1,15    −ln = −0,1398
proizvod  1,012   zbir  −0,0119</pre>
        <p>Proizvod veći od 1 je isto što i negativan zbir. Pitanje „da li su kursevi međusobno usklađeni“ zato je pitanje „postoji li negativan krug“, a ispis kruga kaže koji se kursevi ne slažu. Pošto su logaritmi decimalni, potreban je mali prag: bez njega i savršeno usklađeni kursevi zbog zaokruživanja umeju da prijave krug.</p>`],
      ["Primena: ograničenja razlike", `
        <p>Raspored sa uslovima poput „B počinje bar 3 sata posle A“ i „C počinje najviše 5 sati posle A“ sastoji se od nejednačina oblika <code>x − y ≤ w</code>. To je isto što i <code>x ≤ y + w</code>, a baš to važi za cene kad su sve popravke gotove: <code>dist[v] ≤ dist[u] + w</code>. Zato svaka nejednačina postaje ivica <code>y→x</code> sa cenom <code>w</code>. „Bar 3 sata“ je <code>A − B ≤ −3</code>, i otuda negativna cena.</p>
        <p>Doda se pomoćni start sa ivicom cene nula ka svima. Izračunate cene su jedan ispravan raspored. Negativan krug znači da uslovi protivreče jedan drugom, a ispisan krug kaže baš koji, što je korisnije od poruke „nema rešenja“.</p>`],
      ["Primena: protokoli rutiranja", `
        <p>Popravka ivice traži samo cenu suseda, ne i ceo graf. Zato algoritam može da se rasporedi na mnogo uređaja: svaki ruter čuva svoju tabelu udaljenosti, povremeno je pošalje susedima, i popravi svoju kad od njih stigne nešto bolje. Na tome počiva protokol RIP i cela vrsta protokola zvana <i>distance-vector</i>.</p>
        <p>Cene su tu pozitivne, pa je razlog izbora raspodeljen rad, a ne negativne ivice. Poznata mana je što loša vest putuje sporo: kad veza pukne, susedi jedan drugom vraćaju zastarele cene, i one rastu korak po korak (<i>count to infinity</i>). RIP to ograničava tako što je 16 skokova već „beskonačno“.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Uvek n − 1 prolaz, bez ranog stajanja.</b> Isti algoritam, samo nepotrebno spor kad se cene smire ranije. Rano stajanje košta jednu promenljivu.</li>
        <li><b>Dva reda umesto cele tabele.</b> Ista ideja kao prvo rešenje, sa O(V) memorije, ali bez istorije iz koje se vidi dokaz.</li>
        <li><b>Mešanje ivica pre početka.</b> Čuva od zlonamerno poređanog ulaza: slučajan redosled lošeg lanca očekivano traži manje prolaza od obrnutog. Granica ostaje O(V · E).</li>
        <li><b>Dijkstra.</b> U sceni „Zadatak“ je kao prikaz greške, a u merenju samo na grafovima bez negativnih cena.</li>
        <li><b><a href="../floyd_warshall/index.html#johnson">Johnsonov algoritam</a>.</b> Najkraći putevi između svih parova u retkom grafu. Jednom pusti Bellman-Ford, njegovim cenama pomeri sve ivice tako da nijedna ne bude negativna, a da najjeftiniji putevi ostanu isti, pa iz svakog čvora pusti Dijkstru. Pomeranje cena „visinama“ čvorova iskorišćeno je i u našem merenju, da slučajan graf dobije negativne cene bez negativnog kruga.</li>
        <li><b><a href="../floyd_warshall/index.html">Floyd-Warshall</a>.</b> Svi parovi u O(V³), i sa negativnim cenama. Negativan krug se vidi kao negativna cena od čvora do njega samog.</li></ul>`],
    ],
  };

  LC.start({
    title: "Bellman-Ford", group: "Graphs", strict: true,
    summary: "Najjeftiniji putevi od jednog čvora i kad su neke cene negativne: popravi sve ivice najviše n puta, i usput otkrij negativan krug.",
    input: {
      fields: [{ id: "edges", label: "ivice, sa smerom", size: 52 }, { id: "from", label: "start", size: 3 }, { id: "to", label: "cilj", size: 3 }],
      presets: [
        { label: "Dijkstra ovde greši", values: { edges: "A B 4, A C 6, B D 3, B E 8, C B -4, D E 2, E F 1", from: "A", to: "F" } },
        { label: "Isti graf, loš redosled ivica", values: { edges: "E F 1, D E 2, B E 8, B D 3, C B -4, A C 6, A B 4", from: "A", to: "F" } },
        { label: "Isti graf, dobar redosled ivica", values: { edges: "A C 6, A B 4, C B -4, B D 3, B E 8, D E 2, E F 1", from: "A", to: "F" } },
        { label: "Negativan krug sa repom", values: { edges: "A B 4, B C 3, C D -5, D B 1, D E 2, E F 2", from: "A", to: "F" } },
        { label: "Krug koji start ne vidi", values: { edges: "A B 3, B C -1, D E -4, E D 2, E C 1", from: "A", to: "C" } },
        { label: "Krug postoji, ali cilj nije iza njega", values: { edges: "A B 1, A C 2, C D -3, D C 1", from: "A", to: "B" } },
        { label: "Neusmerena negativna ivica", values: { edges: "A B 5, B C -2, C B -2, C D 4", from: "A", to: "D" } },
        { label: "Nema puta", values: { edges: "A B 2, B C -1, D C 3, D E -2", from: "A", to: "E" } },
      ],
      parse({ edges, from, to }) {
        const letter = (s, what) => { const t = s.trim().toUpperCase(); if (!/^[A-G]$/.test(t)) throw new Error(`${what} mora biti jedno slovo od A do G.`); return NAMES.indexOf(t); };
        const have = new Set(), all = edges.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^([A-Ga-g])\s+([A-Ga-g])\s+([-−]?\d{1,2})$/.exec(s);
          if (!m || Math.abs(Number(m[3].replace("−", "-"))) > 30) throw new Error(`„${s}“: ivica se piše kao „A B -4“, odakle, kuda i cena od −30 do 30.`);
          const a = letter(m[1], "Čvor"), b = letter(m[2], "Čvor");
          if (a === b) throw new Error(`„${s}“: ivica ne može da vodi u isti čvor.`);
          if (have.has(key(a, b))) throw new Error(`Ivica ${name(a)}→${name(b)} je zadata dva puta.`);
          have.add(key(a, b));
          return [a, b, Number(m[3].replace("−", "-"))];
        });
        if (!all.length || all.length > 12) throw new Error("Za prikaz treba između 1 i 12 ivica.");
        const s = letter(from, "Start"), t = letter(to, "Cilj");
        return { n: Math.max(s, t, ...all.flatMap(([a, b]) => [a, b])) + 1, edges: all, from: s, to: t };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni usmereni grafovi, sa i bez negativnog kruga.
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 6), pairs = [], low = rnd() < 0.5 ? 2 : 5;
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) pairs.push([a, b]);
        for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
        const edges = pairs.slice(0, 1 + Math.floor(rnd() * Math.min(12, pairs.length))).map(([a, b]) => [a, b, Math.floor(rnd() * 14) - low]);
        return { n, edges, from: Math.floor(rnd() * n), to: Math.floor(rnd() * n) };
      },
      // Odgovor se proverava nabrajanjem svih staza, a ispisan put i krug još i sabiranjem njihovih ivica.
      valid(input, ans) {
        const t = truth(input), nodes = (s) => s.split(" → ").map((x) => NAMES.indexOf(x)), real = (p) => weights(input, p).every((w) => w !== undefined);
        if (t.cycles.length) {
          if (!ans.startsWith("krug ")) return false;
          const p = nodes(ans.slice(5)), inner = p.slice(0, -1);
          return p[0] === p.at(-1) && new Set(inner).size === inner.length && real(p) && costOf(input, p) < 0 && t.best[p[0]] !== null;
        }
        if (!t.best[input.to]) return ans === NO_PATH;
        const [cost, way] = ans.split(", put "), p = nodes(way);
        return cost === num(t.best[input.to].cost) && p[0] === input.from && p.at(-1) === input.to && real(p) && costOf(input, p) === t.best[input.to].cost;
      },
    },
    scenes: [task, table, passes, queue],
    compare,
  });
})();
