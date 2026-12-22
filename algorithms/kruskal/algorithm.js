// Kruskalov algoritam i union-find: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const NAMES = "ABCDEFG", NO_TREE = "nije moguće";
  // Skoro ista mesta kao na stranici algoritma Dijkstra, malo razmaknuta da stanu petlje i duple ivice.
  const POS = [[70, 185], [205, 68], [215, 300], [370, 150], [410, 300], [575, 62], [690, 186]];
  const name = (v) => NAMES[v];
  const N = (v) => `<code>${name(v)}</code>`;
  const cost = (w) => (w < 0 ? `−${-w}` : `${w}`);
  const list = (vs) => vs.map(N).join(", ");
  const EMPTY = new Set();

  // ---------- provera i pomoćni računi, bez Kruskala i Prima ----------
  /** Oznaka povezanog dela za svaki čvor; oznake se šire dok ima promene. */
  function labels({ n, edges }, set) {
    const mine = Array.from({ length: n }, (_, v) => v);
    for (let changed = true; changed;) {
      changed = false;
      for (const i of set) {
        const [a, b] = edges[i], low = Math.min(mine[a], mine[b]);
        if (mine[a] !== low || mine[b] !== low) { mine[a] = mine[b] = low; changed = true; }
      }
    }
    return mine;
  }
  const sum = ({ edges }, set) => [...set].reduce((t, i) => t + edges[i][2], 0);
  const spans = (input, set) => labels(input, set).every((l) => l === 0);
  const memo = new WeakMap();
  /** Nezavisna provera: isproba svaki skup od n − 1 ivica. Vraća najjeftinije i najskuplje stablo, ili null. */
  function trees(input) {
    if (memo.has(input)) return memo.get(input);
    const { n, edges } = input, out = { count: 0, same: 0, low: null, high: null }, chosen = [];
    const pick = (from) => {
      if (chosen.length === n - 1) {
        if (!spans(input, chosen)) return;
        const c = sum(input, chosen);
        out.count++;
        if (!out.low || c < out.low.cost) { out.low = { cost: c, set: new Set(chosen) }; out.same = 0; }
        if (c === out.low.cost) out.same++;
        if (!out.high || c > out.high.cost) out.high = { cost: c, set: new Set(chosen) };
        return;
      }
      for (let i = from; i <= edges.length - (n - 1 - chosen.length); i++) { chosen.push(i); pick(i + 1); chosen.pop(); }
    };
    pick(0);
    const result = out.count ? out : null;
    memo.set(input, result);
    return result;
  }
  /** Ivice na putu od a do b kroz skup bez kruga, ili null ako puta nema. */
  function pathIn({ edges }, set, a, b) {
    const walk = (u, came) => {
      if (u === b) return [];
      for (const i of set) {
        const [x, y] = edges[i];
        if (i === came || x === y || (x !== u && y !== u)) continue;
        const rest = walk(x === u ? y : x, i);
        if (rest) return [i, ...rest];
      }
      return null;
    };
    return walk(a, -1);
  }
  const nodesOn = ({ edges }, path, a) => path.reduce((out, i) => { const [x, y] = edges[i]; out.push(out.at(-1) === x ? y : x); return out; }, [a]);
  /** Najkraći putevi iz A i stablo koje čine. Sa negativnom neusmerenom ivicom nemaju smisla. */
  function shortest({ n, edges }) {
    if (edges.some((e) => e[2] < 0)) return null;
    const dist = Array(n).fill(Infinity), via = Array(n).fill(null);
    dist[0] = 0;
    for (let k = 0; k < n; k++) edges.forEach(([a, b, w], i) => { for (const [u, v] of [[a, b], [b, a]]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; via[v] = i; } });
    return { dist, set: new Set(via.filter((i) => i !== null)) };
  }
  const sortedOrder = ({ edges }) => edges.map((_, i) => i).sort((i, j) => edges[i][2] - edges[j][2] || i - j);

  // ---------- crtanje ----------
  const strong = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "strong", size: 15, ...o });
  const label = (k, x, y, text) => mark.text(k, x, y, text, { cls: "label", size: 14 });
  const right = (k, y, text) => strong(k, W - 24, y, text, { anchor: "end" });
  const toLine = (px, py, l) => {
    const dx = l.x2 - l.x1, dy = l.y2 - l.y1, t = Math.max(0, Math.min(1, ((px - l.x1) * dx + (py - l.y1) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - l.x1 - t * dx, py - l.y1 - t * dy);
  };
  /** Graf. `st` su stanja čvorova, `es` stanja ivica po rednom broju; `small` je uži crtež, uz šumu roditelja. */
  function graph(input, { st = {}, es = {}, small = false }) {
    const { n, edges } = input, R = small ? 18 : 22, at = (v) => (small ? [44 + (POS[v][0] - 70) * 0.61, POS[v][1]] : POS[v]);
    const m = [], lines = [], twins = {};
    edges.forEach(([a, b], i) => (twins[`${a}-${b}`] ??= []).push(i));
    edges.forEach(([a, b], i) => {
      const [x1, y1] = at(a), [x2, y2] = at(b);
      if (a === b) return;
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, pair = twins[`${a}-${b}`], r = R + 2;
      // Dve ivice između istih čvorova razmaknu se, svaka na svoju stranu.
      const off = pair.length > 1 ? (pair.indexOf(i) ? 9 : -9) : 0, sx = -uy * off, sy = ux * off;
      lines.push({ i, x1: x1 + ux * r + sx, y1: y1 + uy * r + sy, x2: x2 - ux * r + sx, y2: y2 - uy * r + sy });
    });
    for (const l of lines) m.push(mark.link("e" + l.i, l.x1, l.y1, l.x2, l.y2, { state: es[l.i] ?? "idle" }));
    // Broj stoji na svojoj ivici (kod petlje pored nje), tamo gde ne pada na drugu ivicu, broj ili čvor.
    const spots = [];
    const put = (i, own, options) => {
      let best = null;
      for (const [x, y] of options) {
        const bad = lines.filter((o) => o.i !== own && toLine(x, y, o) < 11).length + 5 * spots.filter((s) => Math.abs(s[0] - x) < 32 && Math.abs(s[1] - y) < 18).length
          + 9 * POS.slice(0, n).filter((_, v) => Math.abs(at(v)[0] - x) < R + 17 && Math.abs(at(v)[1] - y) < R + 11).length;
        if (!best || bad < best.bad) best = { bad, x, y };
      }
      spots.push([best.x, best.y]);
      m.push(strong("w" + i, best.x, best.y + 6, cost(edges[i][2]), { anchor: "middle", size: 16, onWire: true, state: es[i] === "dim" ? "dim" : "idle" }));
    };
    for (const l of lines) put(l.i, l.i, [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73, 0.2, 0.8].map((t) => [l.x1 + (l.x2 - l.x1) * t, l.y1 + (l.y2 - l.y1) * t]));
    edges.forEach(([a, b], i) => {
      if (a !== b) return;
      const [x, y] = at(a);
      m.push(mark.arc("e" + i, x - 11, x + 11, y - R + 3, { lift: 34, state: es[i] ?? "idle" }));
      put(i, -1, [[x + 28, y - R - 16], [x - 28, y - R - 16], [x, y - R - 38]]);
    });
    for (let v = 0; v < n; v++) { const [x, y] = at(v); m.push(mark.cell("n" + v, x - R, y - R, 2 * R, 2 * R, name(v), { round: true, size: small ? 16 : 18, state: st[v] ?? "idle" })); }
    return m;
  }
  /** Šuma roditelja u pravougaoniku širine w od x: strelica ide od čvora ka roditelju, a nad korenom piše veličina. */
  function forest(parent, size, { x, y, w, step = 37, dy = 64, st = {}, hot = EMPTY, names = NAMES }) {
    const kids = parent.map(() => []), spot = [], m = [];
    parent.forEach((p, v) => { if (p !== v) kids[p].push(v); });
    let column = 0;
    const put = (v, d) => {
      kids[v].forEach((k) => put(k, d + 1));
      spot[v] = [kids[v].length ? (spot[kids[v][0]][0] + spot[kids[v].at(-1)][0]) / 2 : column++, d];
    };
    parent.forEach((p, v) => { if (p === v) put(v, 0); });
    const x0 = x + (w - (column - 1) * step) / 2, at = (v) => [x0 + spot[v][0] * step, y + spot[v][1] * dy];
    parent.forEach((p, v) => {
      if (p === v) return;
      const [x1, y1] = at(v), [x2, y2] = at(p), a = Math.atan2(y2 - y1, x2 - x1);
      m.push(mark.link("p" + v, x1 + 16 * Math.cos(a), y1 + 16 * Math.sin(a), x2 - 17 * Math.cos(a), y2 - 17 * Math.sin(a), { arrow: true, state: hot.has(v) ? "active" : "idle" }));
    });
    parent.forEach((p, v) => {
      const [cx, cy] = at(v);
      m.push(mark.cell("f" + v, cx - 14, cy - 14, 28, 28, names[v], { round: true, size: 14, state: st[v] ?? "idle" }));
      if (p === v) m.push(strong("s" + v, cx, cy - 21, size[v], { anchor: "middle", size: 14 }));
    });
    return m;
  }
  const ROW = 362;
  /** Ivice uređene po ceni; trenutna je istaknuta, uzete i preskočene ostaju obeležene. */
  function orderRow(input, f) {
    const order = sortedOrder(input), w = Math.min(70, (W - 48) / order.length - 5);
    return [label("ol", 24, ROW - 10, "ivice od najjeftinije"),
      ...order.map((i, k) => mark.cell("o" + i, 24 + k * (w + 5), ROW, w, 32, `${edgeName(input, i)} ${cost(input.edges[i][2])}`, { size: 14, state: f.cur === i ? (f.skip ? "compare" : f.took ? "found" : "active") : f.taken.includes(i) ? "found" : f.dropped.includes(i) || f.unused ? "dim" : "idle" }))];
  }
  const edgeName = ({ edges }, i) => name(edges[i][0]) + name(edges[i][1]);
  // Dve ivice između ista dva čvora razlikuju se samo po ceni, pa ona stoji uz ime.
  const E = (input, i) => {
    const [a, b, w] = input.edges[i], twin = a !== b && input.edges.filter((e) => e[0] === a && e[1] === b).length > 1;
    return `<code>${edgeName(input, i)}${twin ? ` za ${cost(w)}` : ""}</code>`;
  };
  const plus = (input, set) => [...set].map((i) => cost(input.edges[i][2])).join(" + ").replace(/\+ −/g, "− ");

  // ---------- 0. zadatak ----------
  /**
   * Podela čvorova u kojoj je `x` najjeftinija ivica preko granice. Kad je dato i stablo `other`, traži se
   * podela preko koje ono prelazi skupljom ivicom `y`. Od svih takvih podela uzima se najravnomernija.
   */
  function findCut(input, low, other) {
    const { n, edges } = input;
    let best = null;
    for (const x of low) for (let mask = 1; mask < 1 << n; mask += 2) {
      const side = (v) => (mask >> v) & 1, cross = edges.map((_, i) => i).filter((i) => side(edges[i][0]) !== side(edges[i][1]));
      if (!cross.includes(x) || cross.some((i) => edges[i][2] < edges[x][2])) continue;
      let y = null;
      if (other) {
        if (other.has(x)) continue;
        y = pathIn(input, other, edges[x][0], edges[x][1]).filter((i) => cross.includes(i)).reduce((p, q) => (edges[q][2] > edges[p][2] ? q : p));
      }
      const left = Array.from({ length: n }, (_, v) => v).filter(side).length;
      const score = (other && edges[y][2] > edges[x][2] ? 100 : 0) + 10 * Math.min(left, n - left) - cross.length - mask / 1000;
      if (!best || score > best.score) best = { score, x, y, cross, side: Array.from({ length: n }, (_, v) => Boolean(side(v))) };
    }
    return best;
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: najjeftinije povezati sva mesta", height: 372,
    lead: "Svaka ivica ima cenu. Izaberi ivice tako da se od svakog čvora može stići do svakog drugog, a da zbir cena bude najmanji mogući.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Mesta treba spojiti kablom, a za svaki mogući pravac se zna koliko košta kopanje. Nije važno koliko je dugačak put signala od jednog do drugog mesta, nego samo koliko se <b>ukupno</b> iskopa. Takav izbor ivica zove se <b>najmanje razapinjuće stablo</b> (<i>minimum spanning tree</i>).</p>
        <p>Funkcija vraća ukupnu cenu i izabrane ivice. Ako se sva mesta ne mogu povezati, vraća <code>None</code>.</p>`],
      ["Zašto je rešenje stablo", `
        <p>Kad među izabranim ivicama postoji krug, svaka ivica kruga ima zaobilazni put preko ostalih. Bilo koja može da se izbaci, a da sve ostane povezano. Zato najjeftinije rešenje nema potrebe za krugom, a povezan graf bez kruga sa <code>n</code> čvorova ima tačno <code>n − 1</code> ivica.</p>
        <p>Sa negativnim cenama to više nije samo ušteda nego pravilo: traži se <b>stablo</b>, pa se ni ivica koja „donosi“ novac ne uzima ako zatvara krug.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Podeli čvorove na dva dela, kako god. Nešto mora da ih spoji, pa svako rešenje sadrži bar jednu ivicu preko granice. Tvrdnja je da <b>najjeftinija ivica preko granice uvek sme da se uzme</b>.</p>
        <p>Dokaz je zamena. Neka neko rešenje nju nema. Kad je dodamo, nastane krug, a krug koji pređe granicu mora i da se vrati, dakle preko još jedne ivice. Nju izbacimo. Sve je i dalje povezano, a zbir nije porastao, jer je izbačena bar toliko skupa. Dakle, ko uzme skuplju, uvek može da je zameni.</p>
        <p>Isto važi i usred posla: ako su već uzete ivice deo nekog najjeftinijeg rešenja i nijedna ne prelazi granicu, zamena ih ne dira.</p>`],
      ["Ovo nije najkraći put", `
        <p>Lako je pomisliti da najjeftinije stablo daje i najjeftinije puteve. Ne daje. Početni graf je isti kao na stranici <a href="../dijkstra/index.html">Dijkstra's algorithm</a>. Tamo je najjeftiniji put od A do E <code>A → C → E</code> i košta 8. Kroz najjeftinije stablo se od A do E ide <code>A → C → B → D → E</code>, za 11, jer ivica CE u njemu ne postoji.</p>
        <p>Važi i obrnuto: kad se iz A povuku svi najjeftiniji putevi, dobije se stablo od 23, a najjeftinije košta 19. Jedno pitanje štedi na <b>svakom putovanju</b>, drugo na <b>izgradnji</b>.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Nepovezan graf.</b> Ovde je odgovor <code>None</code>. Ko hoće najjeftinije povezivanje svakog dela posebno (šumu), vraća ono što je skupljeno, bez poslednje provere.</li>
        <li><b>Jednake cene.</b> Ispravnih stabala tada može da bude više. Cena im je ista, pa se odgovor proverava po ceni i po tome da li je sve povezano, a ne poređenjem spiska ivica.</li>
        <li><b>Petlja</b> (ivica iz čvora u njega samog) ne povezuje ništa, ma koliko bila jeftina.</li>
        <li><b>Dve ivice između ista dva čvora</b> su dozvoljene; uzima se najviše jedna.</li></ul>`],
    ],
    frames(input) {
      const { n, edges } = input, f = [], T = trees(input), all = edges.map((_, i) => i), rest = (set, state) => Object.fromEntries(all.map((i) => [i, set.has(i) ? state : "dim"]));
      f.push({ say: `Broj na ivici je cena njene izgradnje. Treba povezati sva mesta (ovde ih je ${n}) tako da <b>ukupna</b> cena bude najmanja. Nije važno kuda se ide, samo da se od svakog mesta može stići do svakog.` });
      if (!T) {
        const mine = labels(input, all), st = Object.fromEntries(mine.map((l, v) => [v, l === 0 ? "active" : "compare"]));
        const inside = mine.flatMap((l, v) => (l === 0 ? [v] : [])), out = mine.flatMap((l, v) => (l === 0 ? [] : [v]));
        f.push({ st, say: `Iz ${N(0)} se, i kad se uzmu <b>sve</b> ivice, stiže samo do: ${list(inside)}. Van toga ostaje: ${list(out)}.` });
        f.push({ st, note: "preko granice: 0 ivica", answer: NO_TREE, say: `Preko granice između ta dva dela ne prelazi nijedna ivica, pa ih ništa ne može spojiti. Odgovor je <code>None</code>: nema rešenja, ma koliko se platilo.` });
        return f;
      }
      const low = T.low.set, extra = all.filter((i) => !low.has(i)), real = extra.filter((i) => edges[i][0] !== edges[i][1]).sort((i, j) => i - j);
      const everything = `sve ivice: ${cost(sum(input, all))}`;
      if (real.length) {
        const x = real[0], way = pathIn(input, low, edges[x][0], edges[x][1]), ring = [x, ...way];
        f.push({ es: Object.fromEntries(ring.map((i) => [i, "compare"])), note: everything, say: `Sve ivice zajedno koštaju ${cost(sum(input, all))}. Ali nisu sve potrebne: istaknute (${ring.map((i) => E(input, i)).join(", ")}) čine <b>krug</b>. Izbaci bilo koju, i preko ostalih se i dalje stiže svuda. Zato rešenje nema krug, a ivica u njemu je tačno <code>n − 1 = ${n - 1}</code>.` });
      } else f.push({ es: Object.fromEntries(all.map((i) => [i, low.has(i) ? "active" : "dim"])), note: everything, say: extra.length ? `Petlja ${E(input, extra[0])} vodi iz mesta u njega samog i ne povezuje ništa. Sve ostale ivice su neophodne, jer ih ima tačno <code>n − 1 = ${n - 1}</code>.` : `Ivica ima tačno <code>n − 1 = ${n - 1}</code>, i nijedna ne zatvara krug. Izbaci bilo koju, i nešto ostane odsečeno. Ovde zato nema izbora.` });
      // Kandidat koji nije najjeftiniji: najkraći putevi iz A, ili najskuplje stablo.
      const sp = shortest(input), spCost = sp && sum(input, sp.set);
      const rival = sp && spCost > T.low.cost ? { set: sp.set, cost: spCost, paths: true } : T.high.cost > T.low.cost ? { ...T.high } : null;
      const cut = findCut(input, low, rival?.set), x = cut.x, y = cut.y, wx = edges[x][2];
      const sides = Object.fromEntries(cut.side.map((s, v) => [v, s ? "active" : "compare"])), A = cut.side.flatMap((s, v) => (s ? [v] : [])), B = cut.side.flatMap((s, v) => (s ? [] : [v]));
      if (rival) f.push({ es: rest(rival.set, "active"), note: `ukupno: ${cost(rival.cost)}`, say: rival.paths
        ? `Prva pomisao: povuci <b>najjeftinije puteve</b> iz ${N(0)} do svih ostalih. To povezuje sve i nema suvišnih ivica, a košta <code>${plus(input, rival.set)} = ${cost(rival.cost)}</code>. Može li jeftinije?`
        : `Evo jednog načina da se sve poveže: <code>${plus(input, rival.set)}${n > 2 ? ` = ${cost(rival.cost)}` : ""}</code>. Može li jeftinije?` });
      f.push({ st: sides, es: Object.fromEntries(all.map((i) => [i, i === x ? "found" : cut.cross.includes(i) ? "compare" : "dim"])), note: `najjeftinija preko granice: ${cost(wx)}`, say: `Podelimo mesta na dva dela, recimo ${list(A)} i ${list(B)}. ${cut.cross.length > 1 ? `Preko granice prelaze samo istaknute ivice, i <b>bar jednu</b> od njih mora da ima svako rešenje. Najjeftinija je ${E(input, x)}, sa cenom ${cost(wx)}.` : `Preko granice prelazi samo ${E(input, x)}, pa je ima svako rešenje.`}` });
      if (rival) {
        const ring = [x, ...pathIn(input, rival.set, edges[x][0], edges[x][1])], wy = edges[y][2];
        f.push({ st: sides, es: Object.fromEntries(all.map((i) => [i, i === x ? "found" : i === y ? "compare" : ring.includes(i) ? "active" : rival.set.has(i) ? "seen" : "dim"])), note: `dodata ${edgeName(input, x)}, ${cost(wx)}`, say: `Naše rešenje nju nema, pa je dodajmo. Nastaje krug. Krug koji pređe granicu mora i da se <b>vrati</b>, i to radi preko ${E(input, y)}, koja košta ${cost(wy)}.` });
        const after = new Set([...rival.set].filter((i) => i !== y).concat(x)), c = sum(input, after);
        f.push({ es: { ...rest(after, "active"), [x]: "found" }, note: `${cost(rival.cost)} → ${cost(c)}`, say: `Ivicu ${E(input, y)} sada možemo da izbacimo: njeni krajevi su povezani preko ostatka kruga. ${wy > wx ? `Sve je i dalje spojeno, a ukupno je <code>${cost(c)}</code> umesto <code>${cost(rival.cost)}</code>.` : `Cena je ista, jer obe koštaju ${cost(wx)}.`} <b>Ko uzme skuplju ivicu preko granice, uvek može da je zameni najjeftinijom.</b>${c > T.low.cost ? " Ovo još nije kraj: iste zamene se mogu nastaviti." : ""}` });
      }
      const first = sortedOrder(input).find((i) => edges[i][0] !== edges[i][1]), [p, q] = edges[first];
      f.push({ st: { [p]: "active", [q]: "compare" }, es: { [first]: "found" }, note: "podela je bila proizvoljna", say: `To važi za <b>svaku</b> podelu. Zato ivice smemo da uzimamo od najjeftinije: ${E(input, first)} je najjeftinija od svih, pa i preko svake granice koja razdvaja ${N(p)} i ${N(q)}. Isto važi za svaku sledeću čiji krajevi još nisu povezani. Ako već jesu, ona samo zatvara krug i <b>preskače se</b>.` });
      const total = `ukupno: ${cost(T.low.cost)}`;
      if (sp && n > 2) {
        const far = sp.dist.map((d, v) => [sum(input, pathIn(input, low, 0, v)) - d, v]).reduce((s, t) => (t[0] > s[0] ? t : s));
        if (far[0] > 0) {
          const v = far[1], way = pathIn(input, low, 0, v), quick = pathIn(input, sp.set, 0, v), along = nodesOn(input, way, 0), direct = nodesOn(input, quick, 0);
          const arrows = (vs) => `<code>${vs.map(name).join(" → ")}</code>`;
          f.push({ es: rest(low, "active"), note: total, say: `Ovako se dobije najjeftinije povezivanje, <code>${plus(input, low)}${n > 2 ? ` = ${cost(T.low.cost)}` : ""}</code>. Da li su sada i <b>putevi</b> najjeftiniji?` });
          f.push({ st: { [0]: "active", [v]: "active" }, es: Object.fromEntries(all.map((i) => [i, quick.includes(i) ? "found" : way.includes(i) ? "compare" : "dim"])), note: `${name(0)} do ${name(v)}: ${cost(sum(input, way))}, a može ${cost(sp.dist[v])}`, say: `Nisu. Kroz stablo se od ${N(0)} do ${N(v)} ide ${arrows(along)}, za ${cost(sum(input, way))}. <a href="../dijkstra/index.html">Najkraći put</a> je ${arrows(direct)} i košta ${cost(sp.dist[v])}. Najjeftinija <b>izgradnja</b> i najjeftinije <b>putovanje</b> su dva različita pitanja.` });
        }
      }
      f.push({ st: Object.fromEntries(all.length ? Array.from({ length: n }, (_, v) => [v, "found"]) : []), es: rest(low, "found"), note: total, answer: T.low.cost, say: `Odgovor je <code>${cost(T.low.cost)}</code>. ${T.count > 1 ? `Različitih stabala koja sve povezuju je i na ovako malom grafu ${T.count}. ${T.same > 1 ? `Sa najmanjom cenom ih je ${T.same}, i svako od tih je ispravan odgovor.` : `Najmanju cenu ima samo ovo.`} Na velikom grafu se ne mogu isprobati sva; uzimanje od najjeftinije ih i ne isprobava.` : "Drugog stabla ovde nema."}` });
      return f;
    },
    draw(f, input) {
      const m = graph(input, { st: f.st, es: f.es });
      if (f.note) m.push(strong("note", 24, 360, f.note, { size: 17 }));
      return m;
    },
  };

  // ---------- zajednički završetak oba Kruskala ----------
  function finish(input, taken, order, k, snap, extra) {
    const { n, edges } = input, need = n - 1, total = sum(input, taken), left = order.slice(k);
    if (taken.length === need) snap({ unused: true, tree: [...taken], answer: total, hl: left.length ? ["if tree.len() + 1 >= n {"] : [".then_some((total, tree))"], say: `${left.length ? `Uzetih ivica je <code>n − 1 = ${need}</code>, pa je sve povezano i <b>stajemo</b>. Neproverene ostaju: ${left.map((i) => E(input, i)).join(", ")}. Svaka bi samo zatvorila krug.` : `Sve ivice su prošle, a uzeto je potrebnih <code>n − 1 = ${need}</code>.`} Ukupno: <code>${need > 1 ? `${plus(input, taken)} = ` : ""}${cost(total)}</code>. ${extra}` });
    else {
      const mine = labels(input, taken), groups = new Set(mine).size;
      snap({ unused: true, tree: [...taken], answer: NO_TREE, parts: groups, hl: [".then_some((total, tree))"], say: `Ivica više nema, a uzeto ih je ${taken.length} umesto <code>n − 1 = ${need}</code>. Ostalo je odvojenih delova: ${groups}. Funkcija vraća <code>None</code>. Bez ove provere bismo dobili najjeftiniju <b>šumu</b>, po jedno stablo za svaki deo.` });
    }
  }
  const progress = (f, input) => f.tree ? (f.parts ? "nije sve povezano" : `povezano, cena: ${cost(sum(input, f.taken))}`) : `uzeto: ${f.taken.length} od ${input.n - 1}, cena: ${cost(sum(input, f.taken))}`;
  const edgeLook = (f) => {
    const es = {};
    f.taken.forEach((i) => { es[i] = "found"; });
    f.dropped.forEach((i) => { es[i] = "dim"; });
    if (f.unused) Object.keys(f.all).forEach((i) => { es[i] ??= "dim"; });
    return es;
  };

  // ---------- 1. Kruskal sa pretragom ----------
  const naive = {
    id: "pretraga", tab: "1. Pretraga za krug", name: "Kruskal sa pretragom", file: "naive", title: "Kruskal, a krug se svaki put traži iznova", height: 404,
    time: "O(E log E + E · V)", space: "O(V + E)",
    lead: "Ivice idu od najjeftinije. Pre svake se pretragom po već uzetim ivicama proveri da li su njeni krajevi povezani. Tačno, ali se isti čvorovi obilaze iznova za svaku ivicu.",
    pro: "Bez ijedne nove strukture; pretraga je već poznata", con: "Što je stablo veće, svaka provera je skuplja",
    article: [
      ["Ideja: pohlepno, sa jednim pitanjem", `
        <p>Uredi ivice po ceni i uzimaj ih redom. Za svaku postoji samo jedno pitanje: <b>da li su njeni krajevi već povezani?</b> Ako nisu, uzmi je. Ako jesu, zatvorila bi krug, pa je preskoči. O ivici se odlučuje jednom i odluka se nikad ne menja; takav izbor je <a href="../../concepts/pohlepni-izbor.html">pohlepan</a>, i obično traži dokaz da je tačan.</p>`],
      ["Zašto je svaki korak bezbedan", `
        <p>Neka je na redu ivica <code>ab</code>, a krajevi nisu povezani. Podelimo čvorove na one do kojih se iz <code>a</code> stiže uzetim ivicama i na sve ostale. Nijedna uzeta ivica ne prelazi tu granicu. Nijedna <b>jeftinija</b> je takođe ne prelazi: jeftinije su već bile na redu, i ona koja spaja dva odvojena dela bila bi uzeta. Dakle <code>ab</code> je najjeftinija preko granice, a takva sme da se uzme, što je pokazano u sceni „Zadatak“.</p>
        <p>Za preskočenu nema šta da se dokazuje: između njenih krajeva put već postoji.</p>`],
      ["Kako se traži krug", `
        <p>Od <code>a</code> krenemo samo uzetim ivicama, kao u <a href="../../concepts/pretraga-u-dubinu.html">pretrazi u dubinu</a>. Ako naiđemo na <code>b</code>, put postoji. Pošto uzete ivice nikad ne prave krug, ne treba nam spisak posećenih čvorova: dovoljno je da se ne vraćamo onom iz kog smo došli.</p>`],
      ["Složenost", `
        <p><b>Vreme O(E log E + E · V).</b> Uređivanje ivica je prvi deo. Drugi je skuplji: svaka od E provera može da obiđe celo dosadašnje stablo. Za 1.000 čvorova i 3.000 ivica to je do tri miliona posećenih čvorova, a za deset puta veći graf sto puta više.</p>
        <p><b>Memorija O(V + E)</b>, za kopiju ivica i spisak suseda.</p>`],
      ["Zamke", `
        <ul><li><b>Provera krajeva umesto puta.</b> Česta greška je da se ivica preskoči kad su oba kraja „već viđena“. Čvorovi mogu biti viđeni, a u dva odvojena dela, i tada je baš ta ivica potrebna. U početnom primeru je to BD: obe strane su već dotaknute, a ona ih spaja.</li>
        <li><b>Bez ranog stajanja</b> rezultat je isti, ali se proveravaju i ivice koje sigurno zatvaraju krug. A baš tada su provere najskuplje, jer je stablo najveće.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>edges.to_vec()</code> pravi kopiju, pa ulaz pozivaoca ostaje u svom redosledu. <code>sort_unstable_by_key</code> ne garantuje redosled ivica iste cene, i to ovde ne smeta: svaki redosled daje istu ukupnu cenu.</p>
        <p><code>(uslov).then_some(vrednost)</code> vraća <code>Some(vrednost)</code> kad uslov važi, inače <code>None</code>. Uslov je napisan kao <code>tree.len() + 1 &gt;= n</code>, a ne <code>tree.len() &gt;= n - 1</code>, jer bi za prazan graf <code>n - 1</code> prešlo ispod nule.</p>`],
    ],
    frames(input) {
      const { n, edges } = input, order = sortedOrder(input), near = Array.from({ length: n }, () => []), taken = [], dropped = [], f = [];
      let looked = 0, joined = 0, searched = 0;
      const snap = (o) => f.push({ taken: [...taken], dropped: [...dropped], looked, all: edges, ...o });
      snap({ hl: ["order.sort_unstable_by_key"], say: `Ivice su uređene od najjeftinije. Pre svake pitamo isto: da li se između njenih krajeva već može stići <b>uzetim</b> ivicama?` });
      let k = 0;
      for (; k < order.length && taken.length < n - 1; k++) {
        const i = order[k], [a, b, w] = edges[i], stack = [[a, a]], seen = [];
        let hit = false;
        while (stack.length) {
          const [u, from] = stack.pop();
          seen.push(u);
          if (u === b) { hit = true; break; }
          for (const v of near[u]) if (v !== from) stack.push([v, u]);
        }
        looked += seen.length; searched++;
        snap({ cur: i, seen, target: b, hl: hit ? ["if u == b {"] : ["if connected(&near, a, b) {"], say: a === b
          ? `${E(input, i)} je petlja: pretraga kreće iz ${N(a)} i odmah je na cilju.`
          : `Na redu je ${E(input, i)}, cena ${cost(w)}. Iz ${N(a)} uzetim ivicama stižemo do: ${list(seen)}. ${hit ? `Među njima je i ${N(b)}, dakle put <b>već postoji</b>.` : `${N(b)} nije među njima.`}${searched === 1 ? " Još nijedna ivica nije uzeta, pa je svako mesto samo za sebe." : ""}` });
        if (hit) {
          dropped.push(i);
          snap({ cur: i, skip: true, hl: ["continue;"], say: `${E(input, i)} bi zatvorila krug, pa je preskačemo. ${a === b ? "Petlja nikad ništa ne spaja." : `Put koji već imamo čine ivice koje su sve jeftinije ili iste cene.`}` });
        } else {
          near[a].push(b); near[b].push(a); taken.push(i); joined++;
          snap({ cur: i, took: true, hl: ["near[a].push(b);", "tree.push((a, b, w));"], say: joined === 1 ? `Uzimamo ${E(input, i)}. Od svih ivica preko granice „${N(a)} i ostali“ ova je najjeftinija: jeftinije koje spajaju dva mesta uopšte nema.`
            : joined === 2 ? `Uzimamo ${E(input, i)}. Sve jeftinije su već prošle i nijedna nije spojila ova dva dela, pa je ovo najjeftinija preko njihove granice.` : `Uzimamo ${E(input, i)}. Odvojenih delova je sada: ${n - taken.length}.` });
        }
      }
      finish(input, taken, order, k, snap, `Provere su ukupno posetile čvorova: ${looked}. Iste čvorove smo obilazili iznova za svaku ivicu.`);
      return f;
    },
    draw(f, input) {
      const st = {}, es = edgeLook(f);
      if (f.seen) { f.seen.forEach((v) => { st[v] = "active"; }); st[f.target] = "compare"; f.taken.forEach((i) => { const [a, b] = input.edges[i]; if (f.seen.includes(a) && f.seen.includes(b)) es[i] = "active"; }); }
      if (f.cur != null) es[f.cur] = f.took ? "found" : f.skip ? "compare" : "active";
      if (f.took) input.edges[f.cur].slice(0, 2).forEach((v) => { st[v] = "found"; });
      if (f.tree && !f.parts) for (let v = 0; v < input.n; v++) st[v] = "found";
      return [...graph(input, { st, es }), ...orderRow(input, f), strong("prog", 250, ROW - 10, progress(f, input)), right("looked", ROW - 10, `posećeno: ${f.looked}`)];
    },
  };

  // ---------- 2. Kruskal sa union-find ----------
  const kruskal = {
    id: "union-find", tab: "2. Union-find", name: "Kruskal sa union-find", file: "kruskal", title: "Kruskal sa union-find: jesu li već u istoj grupi?", height: 404,
    time: "O(E log E)", space: "O(V + E)", best: true,
    lead: "Isti redosled i iste odluke. Samo, umesto da se put traži, za svaki čvor se zna kojoj <b>grupi</b> pripada: dva poređenja predstavnika umesto obilaska stabla.",
    pro: "Provera kruga je skoro besplatna; ostaje samo uređivanje ivica", con: "Sve ivice moraju da se znaju unapred i da se urede",
    article: [
      ["Šta zaista pitamo", `
        <p>Pretraga pronađe ceo put od <code>a</code> do <code>b</code>, a nama put ne treba. Treba samo odgovor da ili ne: <b>jesu li u istom delu?</b> Uzimanje ivice spaja dva dela u jedan, a delovi se nikad ne razdvajaju. Tačno to nudi struktura union-find, opisana na stranici <a href="../../concepts/disjunktni-skupovi.html">Disjunktni skupovi</a>: <code>find</code> kaže ko predstavlja grupu, a <i>union</i> dve grupe spoji.</p>`],
      ["Šuma roditelja uz graf", `
        <p>Desno na crtežu su iste grupe, zapisane kao stabla: strelica vodi od čvora ka roditelju, a koren je predstavnik. <b>Te strelice nisu ivice grafa.</b> U početnom primeru D visi pod A, iako ivica AD ne postoji. Šuma pamti samo ko je sa kim, a ne kuda se ide.</p>
        <p>Korak po korak, uz dve male animacije o lancu i skraćivanju puta, struktura je objašnjena u tabu „Dublje: union-find“.</p>`],
      ["Zašto je tačno", `
        <p>Odluke su iste kao u prvom rešenju, pa važi isti dokaz. Treba još samo proveriti da grupa uvek znači „povezani uzetim ivicama“. Na početku je svako sam i nijedna ivica nije uzeta. Kad se ivica uzme, spoje se baš dve grupe njenih krajeva. Kad se preskoči, ne menja se ništa.</p>`],
      ["Složenost", `
        <p><b>Vreme O(E log E)</b>, i to je samo uređivanje ivica. Prolaz sa union-find je O(E · α(V)), gde je α funkcija koja za svaki broj čvorova koji staje u memoriju ne prelazi 4. Za 1.000 čvorova i 3.000 ivica uređivanje je reda 3.000 · 12 = 36.000 poređenja, a union-find najviše 6.000 kratkih poziva <code>find</code>.</p>
        <p>Pošto ivica bez duplih ima najviše V²/2, log E je najviše dvaput veći od log V, pa se isto piše i kao O(E log V).</p>
        <p><b>Memorija O(V + E)</b>: kopija ivica i dva niza dužine V.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje roditelja umesto predstavnika.</b> <code>parent[a] == parent[b]</code> izgleda razumno i često radi. U početnom primeru pukne na ivici CE: roditelji su A i D, različiti, a predstavnik je kod oba A. Takva provera bi uzela ivicu koja zatvara krug.</li>
        <li><b>Spajanje čvorova umesto korena.</b> <code>parent[a] = b</code> otkači <code>a</code> od njegove grupe, a ostali ostanu u staroj. Vezuje se uvek koren za koren.</li>
        <li><b>Čitanje <code>size</code> van korena.</b> Broj važi samo kod predstavnika; ostali čuvaju zastarelu vrednost.</li>
        <li><b>Zaboravljena provera na kraju.</b> Na nepovezanom grafu bi funkcija vratila cenu šume, kao da je sve u redu.</li>
        <li><b>Jednake cene u testu.</b> Drugo ispravno stablo iste cene nije greška. Testovi zato proveravaju zbir, broj ivica i povezanost.</li></ul>`],
      ["Negativne cene", `
        <p>Dijkstra sa negativnom ivicom tiho greši, jer mu dokaz počiva na tome da cena puta samo raste. Ovde se cene nigde ne sabiraju da bi se donela odluka, nego se samo <b>porede</b>. Dokaz sa zamenom radi i za negativne brojeve: kad bi se svim ivicama dodao isti broj, svako stablo bi poskupelo jednako, jer sva imaju <code>n − 1</code> ivica.</p>
        <p>Iz istog razloga se <b>najskuplje</b> stablo dobije istim kodom: samo se ivice urede obrnuto.</p>`],
      ["Detalji u Rustu", `
        <p><code>find</code> dobija <code>&amp;mut [usize]</code>, jer usput skraćuje puteve. Dve izmenljive pozajmice ne smeju da traju istovremeno, ali <code>(find(..), find(..))</code> ipak prolazi: prvi poziv vrati običan broj, pa se njegova pozajmica završi pre drugog.</p>
        <p><code>find</code> je petlja, a ne rekurzija, pa dubok lanac ne može da prepuni stack. Nizovi <code>parent</code> i <code>size</code> su lokalni; kad strukturu koristi više funkcija, umotaju se u <code>struct</code>, kao na stranici pojma.</p>`],
    ],
    frames(input) {
      const { n, edges } = input, order = sortedOrder(input), parent = Array.from({ length: n }, (_, v) => v), size = Array(n).fill(1), taken = [], dropped = [], f = [];
      let steps = 0, joined = 0, tied = false, shortened = false;
      const root = (v) => { while (parent[v] !== v) v = parent[v]; return v; };
      const group = (r) => parent.flatMap((_, v) => (root(v) === r ? [v] : []));
      const snap = (o) => f.push({ parent: [...parent], size: [...size], taken: [...taken], dropped: [...dropped], steps, all: edges, ...o });
      const find = (v) => { while (parent[v] !== v) { parent[v] = parent[parent[v]]; v = parent[v]; steps++; } return v; };
      const climb = (v) => { const out = []; while (parent[v] !== v) { out.push(v); v = parent[v]; } return out; };
      snap({ hl: ["let mut parent: Vec<usize> = (0..n).collect();", "let mut size = vec![1; n];"], say: `Ivice su uređene. Desno je šuma roditelja: na početku je svako mesto samo u svojoj grupi i samo svoj predstavnik. Broj iznad korena je veličina grupe.` });
      let k = 0;
      for (; k < order.length && taken.length < n - 1; k++) {
        const i = order[k], [a, b, w] = edges[i], x = root(a), y = root(b), hot = [...climb(a), ...climb(b)], pa = parent[a], pb = parent[b], before = [...parent];
        const ga = group(x), gb = group(y), st = Object.fromEntries([...ga.map((v) => [v, "active"]), ...gb.map((v) => [v, "compare"])]);
        snap({ cur: i, st, hot, hl: ["let (x, y) = (find(&mut parent, a), find(&mut parent, b));"], say: a === b ? `${E(input, i)} je petlja: oba kraja su isti čvor, pa im je i predstavnik isti, ${N(x)}.`
          : `Na redu je ${E(input, i)}, cena ${cost(w)}. ${hot.length ? `Penjemo se strelicama do korena: predstavnik od ${N(a)} je ${N(x)}, a od ${N(b)} je ${N(y)}.` : `I ${N(a)} i ${N(b)} su sami sebi predstavnici.`} ${x === y ? `<b>Isti je</b>, pa put između njih već postoji.${pa !== pb ? ` Neposredni roditelji su različiti (${N(pa)} i ${N(pb)}): ko bi njih poredio, pogrešno bi uzeo ovu ivicu.` : ""}` : `Različiti su, dakle dve odvojene grupe.`}` });
        // Brojač broji korake petlje u kodu: prevezivanje na dedu ume da preskoči čvor.
        find(a); find(b);
        f.at(-1).steps = steps;
        const moved = parent.flatMap((p, v) => (p !== before[v] ? [v] : []));
        if (moved.length) {
          snap({ cur: i, st, hot: moved, hl: ["parent[x] = parent[parent[x]];"], say: `Usput je ${moved.map((v) => `${N(v)} prevezan sa ${N(before[v])} na njegovog roditelja ${N(parent[v])}`).join(", a ")}.${shortened ? "" : " Grupa je ista, samo je stablo pliće, pa će sledeće penjanje odatle biti kraće. To je <b>skraćivanje puta</b>."}` });
          shortened = true;
        }
        if (x === y) {
          dropped.push(i);
          snap({ cur: i, skip: true, st: Object.fromEntries(ga.map((v) => [v, "seen"])), hl: ["if x == y {", "continue;"], say: `${E(input, i)} bi zatvorila krug, pa je preskačemo. Za odgovor nije trebalo obići grupu, nego samo uporediti dva predstavnika.` });
          continue;
        }
        const [big, small] = size[x] >= size[y] ? [x, y] : [y, x], sb = size[big], ss = size[small];
        parent[small] = big; size[big] += ss; taken.push(i); joined++;
        const why = sb > ss ? `Grupa od ${N(small)} je manja (${ss} prema ${sb}), pa njen koren ide pod ${N(big)}.` : `Grupe su iste veličine (${ss}), pa je svejedno; ${N(small)} ide pod ${N(big)}.`;
        const deeper = !tied && sb > ss && ss > 1;
        if (deeper) tied = true;
        snap({ cur: i, took: true, st: Object.fromEntries(group(big).map((v) => [v, "found"])), hot: [small], hl: ["parent[small] = big;", "size[big] += size[small];", "tree.push((a, b, w));"], say: `Uzimamo ${E(input, i)}${joined === 2 ? ": sve jeftinije su već prošle, pa je najjeftinija koja ovu grupu spaja sa ostatkom" : ""}. ${why}${joined === 1 ? " Strelica nije ivica grafa, samo zapis ko je sa kim." : deeper ? " Tako se za korak udalji manjina, a ne većina." : ""}` });
      }
      finish(input, taken, order, k, snap, `Uz strelice je bilo koraka: ${steps}. Prva verzija je za isti graf posetila čvorova: ${naive.frames(input).at(-1).looked}.`);
      return f;
    },
    draw(f, input) {
      const es = edgeLook(f), st = { ...f.st };
      if (f.cur != null) es[f.cur] = f.took ? "found" : f.skip ? "compare" : "active";
      if (f.tree && !f.parts) for (let v = 0; v < input.n; v++) st[v] = "found";
      return [...graph(input, { st, es, small: true }), label("fl", 480, 34, "šuma roditelja, uz koren veličina"),
        ...forest(f.parent, f.size, { x: 470, y: 96, w: 280, st, hot: new Set(f.hot) }),
        ...orderRow(input, f), strong("prog", 250, ROW - 10, progress(f, input)), right("steps", ROW - 10, `koraka: ${f.steps}`)];
    },
  };

  // ---------- 3. Prim ----------
  const prim = {
    id: "prim", tab: "3. Prim", name: "Prim sa gomilom", file: "prim", title: "Prim: jedno stablo raste iz jednog mesta", height: 440,
    time: "O(E log E)", space: "O(V + E)",
    lead: "Isto zapažanje, druga podela: sa jedne strane je uvek dosadašnje stablo, sa druge sve ostalo. Najjeftiniju ivicu preko te granice daje gomila.",
    pro: "Ne uređuje sve ivice unapred; susede može i da računa usput", con: "Na retkom grafu su spisak suseda i gomila skuplji od jednog uređivanja",
    article: [
      ["Ideja: granica koja se pomera", `
        <p>Kruskal uzima ivice po celom grafu, pa dugo ima mnogo malih delova koji se tek na kraju spoje. Prim ima samo <b>jedan</b> deo. Kreće od jednog čvora i svaki put uzme najjeftiniju ivicu koja iz stabla vodi napolje, dakle najjeftiniju preko granice „stablo i ostali“. Da takva sme da se uzme, dokazano je u sceni „Zadatak“.</p>
        <p>Krug ne može ni da nastane: jedan kraj svake uzete ivice je van stabla.</p>`],
      ["Skoro Dijkstra", `
        <p>Petlja je ista kao u rešenju <a href="../dijkstra/index.html#gomila">Dijkstra sa gomilom</a>, uključujući i zastarele unose koji se preskaču. Razlika je šta stoji u gomili: kod Dijkstre <b>ceo put od starta</b> (<code>d + w</code>), a ovde <b>samo ta ivica</b> (<code>w</code>). Zbog te jedne promene algoritam odgovara na drugo pitanje.</p>`],
      ["Zašto ima zastarelih unosa", `
        <p>U gomili može da čeka više ivica ka istom čvoru. Prva koja izađe ga pripoji, a ostale od tog trenutka imaju oba kraja u stablu. Vađenje iz sredine gomile bi bilo skupo, pa se takva ivica prepozna i baci tek kad izađe.</p>`],
      ["Složenost", `
        <p><b>Vreme O(E log E).</b> Svaka ivica uđe u gomilu najviše jednom i najviše jednom izađe. Red veličine je isti kao kod Kruskala, ali su konstante druge: tamo je jedno uređivanje niza, a ovde spisak suseda, pa mnogo malih ubacivanja i vađenja.</p>
        <p><b>Memorija O(V + E)</b>, za spisak suseda, u kom je svaka ivica zapisana dvaput, i za gomilu.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <ul><li><b>Susedi se već znaju</b>, jer graf stoji kao spisak suseda, pa kopija u obliku spiska ivica ne mora ni da se pravi.</li>
        <li><b>Ivice se računaju</b>, na primer rastojanja između tačaka. Njih je oko V²/2. Prim bez gomile ih računa usput i pamti samo V brojeva, dok Kruskal mora sve da ih ima odjednom.</li>
        <li><b>Gust graf.</b> Prim staje čim pripoji poslednji čvor, pa veliki deo ivica iz gomile nikad i ne izvadi. Merenje je u tabu „Poređenje“.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Znak pitanja u <code>heap.pop()?</code> radi ceo posao za nepovezan graf: kad je gomila prazna, <code>pop</code> vrati <code>None</code>, i funkcija odmah vrati isto.</p>
        <p><code>let (w, from, to) = loop { ... break edge; }</code>: petlja u Rustu može da vrati vrednost kroz <code>break</code>, pa promenljiva dobije tek ivicu koja je prošla proveru. Cena je prva u trojci, jer se trojke porede redom po poljima, a <code>Reverse</code> okreće poređenje jer <code>BinaryHeap</code> inače daje najveći element.</p>`],
    ],
    frames(input) {
      const { n, edges } = input, inside = Array(n).fill(false), taken = [], f = [];
      let heap = [], u = 0, told = false;
      const snap = (o) => f.push({ inside: [...inside], taken: [...taken], heap: [...heap].sort(before), ...o });
      const before = (p, q) => p.w - q.w || p.u - q.u || p.v - q.v;
      const grow = () => {
        inside[u] = true;
        const fresh = edges.flatMap(([a, b, w], i) => (a === u && !inside[b] ? [{ i, w, u, v: b }] : b === u && !inside[a] ? [{ i, w, u, v: a }] : []));
        heap.push(...fresh);
        const what = fresh.map((h) => E(input, h.i)).join(", ");
        snap({ cur: u, fresh: fresh.map((h) => h.i), hl: fresh.length ? ["heap.push(Reverse((w, u, v)));"] : ["if !inside[v] {"], say: !taken.length
          ? `Stablo je na početku samo ${N(0)}. ${fresh.length ? `U gomilu ${fresh.length === 1 ? "ide ivica koja" : "idu ivice koje"} iz njega ${fresh.length === 1 ? "vodi" : "vode"} napolje: ${what}. To su tačno ivice preko granice „stablo i ostali“.` : "Iz njega napolje ne vodi nijedna ivica."}`
          : fresh.length ? `Iz ${N(u)} napolje ${fresh.length === 1 ? "vodi" : "vode"}: ${what}. ${fresh.length === 1 ? "I ona ide" : "I one idu"} u gomilu.` : `Iz ${N(u)} nijedna ivica ne vodi napolje: svi susedi su već u stablu.` });
      };
      snap({ hl: ["let mut heap = BinaryHeap::new();"], say: `Ivice ovde nisu uređene unapred. Stablo će rasti iz jednog mesta, a u gomili će čekati samo ivice koje iz njega vode napolje. Početno mesto je proizvoljno; uzimamo ${N(0)}.` });
      while (taken.length < n - 1) {
        grow();
        let got = null;
        while (heap.length && !got) {
          heap.sort(before);
          const top = heap.shift();
          if (inside[top.v]) {
            snap({ out: top, stale: true, hl: ["if !inside[edge.2] {"], say: `Izlazi ${E(input, top.i)}, cena ${cost(top.w)}, ali su oba njena kraja već u stablu. ${told ? "Bacamo je." : `Dok je čekala, ${N(top.v)} je pripojen drugom ivicom. Zatvorila bi krug, pa je bacamo.`}` });
            told = true;
          } else got = top;
        }
        if (!got) {
          snap({ answer: NO_TREE, parts: true, tree: [...taken], hl: ["let Reverse(edge) = heap.pop()?;"], say: `Gomila je prazna, a van stabla ostaje: ${list(inside.flatMap((s, v) => (s ? [] : [v])))}. Do njih ne vodi nijedna ivica, pa funkcija vraća <code>None</code>.` });
          return f;
        }
        taken.push(got.i); u = got.v;
        inside[u] = true;
        snap({ out: got, took: got.i, cur: u, hl: ["break edge;", "tree.push((from, to, w));"], say: `Najjeftinija ivica preko granice je ${E(input, got.i)}, cena ${cost(got.w)}. ${N(got.v)} ulazi u stablo.${taken.length === 1 ? ` Pogledaj: važna je cena <b>ivice</b>, a ne udaljenost od ${N(0)}. Po tome se Prim razlikuje od Dijkstre.` : ""}` });
      }
      const total = sum(input, taken), rest = heap.length;
      snap({ tree: [...taken], answer: total, hl: ["while tree.len() + 1 < n {", "Some((total, tree))"], say: `U stablu su sva mesta, pa petlja staje. Ukupno: <code>${n > 2 ? `${plus(input, taken)} = ` : ""}${cost(total)}</code>, isto kao kod Kruskala, ${String(taken) === String(naive.frames(input).at(-1).tree) ? "ovde i istim redom" : "ali drugim redom"}.${rest ? ` U gomili je ostalo ivica: ${rest}. Njih ne treba ni vaditi.` : ""}` });
      return f;
    },
    draw(f, input) {
      const st = {}, es = {}, w = 53;
      f.inside.forEach((s, v) => { if (s) st[v] = f.tree && !f.parts ? "found" : "seen"; });
      if (f.cur != null) st[f.cur] = f.took != null ? "found" : "active";
      f.heap.forEach((h) => { es[h.i] = f.inside[h.v] ? "dim" : "compare"; });
      f.taken.forEach((i) => { es[i] = "found"; });
      if (f.stale) es[f.out.i] = "dim";
      const m = [...graph(input, { st, es }), label("outL", 24, 352, "izašla"), label("heapL", 24, 386, "gomila, najjeftinija prva"), right("prog", 352, progress(f, input))];
      const text = (h) => `${edgeName(input, h.i)} ${cost(h.w)}`;
      if (f.out) m.push(mark.cell("h" + f.out.i, 80, 332, 60, 30, text(f.out), { size: 14, state: f.stale ? "dim" : "found" }));
      f.heap.forEach((h, k) => m.push(mark.cell("h" + h.i, 24 + k * (w + 6), 396, w, 32, text(h), { size: 14, state: f.inside[h.v] ? "ghost" : f.fresh?.includes(h.i) ? "active" : "compare" })));
      if (!f.heap.length) m.push(label("heapE", 24, 417, "prazna"));
      return m;
    },
  };

  // ---------- dublje: union-find ----------
  const LINE = (i) => 80 + i * 100, LY = 210;
  /** Čvorovi u redu, a luk vodi nadesno, od čvora ka roditelju. */
  const lineMarks = (parent, { hot = EMPTY, ends = [] }) => [
    ...parent.flatMap((p, v) => (p === v ? [] : [mark.arc("a" + v, LINE(v) + 6, LINE(p) - 6, LY - 24, { state: hot.has(v) ? "active" : "idle", lift: 20 + (p - v) * 22 })])),
    ...parent.map((p, v) => mark.cell("c" + v, LINE(v) - 20, LY - 20, 40, 40, name(v), { round: true, size: 17, state: ends.includes(v) ? "active" : "idle", sub: p === v ? "koren" : "" })),
  ];
  const chainFigure = {
    label: "Lanac koji nastane bez oba pravila", height: 270,
    frames() {
      const n = 7, parent = Array.from({ length: n }, (_, v) => v), f = [];
      let total = 0;
      f.push({ parent: [...parent], now: 0, total, say: "Zvezda: ivice AB, AC, AD, AE, AF i AG, od najjeftinije. Spajamo bez ijednog pravila: koren prvog kraja uvek ide pod koren drugog. Luk vodi nadesno, ka roditelju." });
      for (let v = 1; v < n; v++) {
        const hot = [];
        let x = 0;
        while (parent[x] !== x) { hot.push(x); x = parent[x]; }
        total += hot.length;
        parent[x] = v;
        f.push({ parent: [...parent], hot, now: hot.length, total, edge: `A${name(v)}`, fresh: x, say: v === 1 ? `Ivica AB: A je sam svoj koren, pa ide pod B.` : v === 2 ? `Ivica AC: od A se penjemo do korena B, pa tek onda B ide pod C. A je sada dva koraka od korena.`
          : v === n - 1 ? `Poslednja ivica, AG, traži već ${hot.length} koraka. Ukupno je bilo ${total}. Za zvezdu sa 10.000 čvorova bilo bi oko 50 miliona, a svaki <code>find(A)</code> prelazi ceo put.` : `Ivica A${name(v)}: opet od A, kroz ceo lanac. Koraka: ${hot.length}. Lanac je svaki put duži za jedan.` });
      }
      return f;
    },
    draw(f) {
      const hot = new Set(f.hot);
      return [...lineMarks(f.parent, { hot, ends: f.fresh == null ? [] : [0, f.fresh] }),
        strong("now", 24, 34, f.edge ? `ivica ${f.edge}, koraka: ${f.now}` : "svako za sebe"), right("tot", 34, `ukupno koraka: ${f.total}`)];
    },
  };
  const sizeFigure = {
    label: "Najgore što može uz spajanje po veličini", height: 300,
    frames() {
      const n = 8, parent = Array.from({ length: n }, (_, v) => v), size = Array(n).fill(1), f = [];
      const snap = (o) => f.push({ parent: [...parent], size: [...size], ...o });
      snap({ depth: 0, say: "Koliko duboko može da se stigne kad manja grupa uvek ide pod veću? Ako je jedna grupa veća, dublje ide samo manjina. Najgore je zato spajati <b>jednake</b> grupe." });
      for (let k = 1, d = 1; k < n; k *= 2, d++) {
        const hot = [];
        for (let v = 0; v < n; v += 2 * k) { parent[v + k] = v; size[v] += size[v + k]; hot.push(v + k); }
        snap({ depth: d, hot, say: d === 1 ? "Spojimo parove jednakih. Grupe imaju po 2 člana, a dubina je 1." : d === 2 ? "Spojimo jednake dvojke. Grupe imaju po 4 člana, a dubina je 2. Svaki korak dublje tražio je <b>duplo</b> veću grupu." : "Spojimo i četvorke: 8 članova, a najveća dubina je samo 3, dakle log₂ 8. Za milion članova je najviše 19, umesto lanca od milion." });
      }
      return f;
    },
    draw: (f) => [...forest(f.parent, f.size, { x: 20, y: 70, w: 720, step: 80, dy: 62, hot: new Set(f.hot), st: Object.fromEntries((f.hot ?? []).map((v) => [v, "active"])), names: "ABCDEFGH" }),
      strong("depth", 24, 30, `najveća dubina: ${f.depth}`)],
  };
  const shortenFigure = {
    label: "Skraćivanje puta na lancu", height: 270,
    frames() {
      const n = 7, parent = Array.from({ length: n }, (_, v) => Math.min(v + 1, n - 1)), f = [{ parent: Array.from({ length: n }, (_, v) => Math.min(v + 1, n - 1)), depth: n - 1, say: "Neka lanac već postoji: od A do korena G ima 6 lukova. Pustimo <code>find(A)</code> koji usput svaki čvor na koji stane preveže na <b>dedu</b>." }];
      for (let r = 1; parent[0] !== n - 1; r++) {
        const hot = [];
        let x = 0;
        while (parent[x] !== x) { parent[x] = parent[parent[x]]; hot.push(x); x = parent[x]; }
        let depth = 0;
        for (x = 0; parent[x] !== x; x = parent[x]) depth++;
        f.push({ parent: [...parent], hot, depth, say: r === 1 ? `Prvi <code>find(A)</code> skače preko svakog drugog čvora i napravi ${hot.length} koraka umesto 6. Za sobom ostavlja put od ${depth} luka, a i B, D i F su se približili korenu.` : depth > 1 ? `Drugi <code>find(A)</code>: koraka ${hot.length}, a ostaje put od ${depth} luka.` : `Treći <code>find(A)</code>: A sada visi direktno na korenu. Put je plaćen jednom, a posle njega je svako penjanje odatle jedan korak.` });
      }
      return f;
    },
    draw: (f) => [...lineMarks(f.parent, { hot: new Set(f.hot), ends: [0, 6] }), strong("now", 24, 34, `od A do korena, lukova: ${f.depth}`)],
  };
  const deep = {
    tab: "Dublje: union-find", title: "Union-find: zašto je provera kruga skoro besplatna",
    article: [
      ["Jedan niz za dva pitanja", `
        <p>Cela struktura je niz <code>parent</code>. Ko je u istoj grupi, stiže do istog korena. Kako se to piše kao zaseban tip, kako se broje grupe i gde se još koristi, opisano je na stranici <a href="../../concepts/disjunktni-skupovi.html">Disjunktni skupovi</a>. Ovde gledamo samo ono od čega zavisi brzina: <b>koliko su stabla duboka</b>.</p>`],
      ["Bez pravila: lanac", `
        <p>Spajanje je tačno i kad se koreni vezuju bez razmišljanja. Ali stablo tada može da se izrodi u lanac. Za to nije potreban čudan graf: dovoljna je zvezda, dakle jedno središte i mnogo suseda, čije ivice redom poskupljuju.</p>`],
      ["Prvo pravilo: manje pod veće", `
        <p>Kad se grupa veže pod tuđ koren, svi njeni članovi se udalje za jedan korak. Zato neka to budu oni kojih je manje. Dokaz da to pomaže staje u rečenicu: član se udalji samo kad njegova grupa postane <b>bar duplo veća</b>, a grupa može da se udvostruči najviše log₂ n puta.</p>
        <p>Na zvezdi iz prethodne slike ovo pravilo ne dozvoli ni prvi korak lanca: svaki novi čvor ide pod A, i sve ostane na dubini 1.</p>`],
      ["Drugo pravilo: skraćivanje puta", `
        <p>Ko je već prešao dugačak put, neka ga skrati za sledeće. Kod ne pamti put i ne vraća se: svaki čvor na koji stane preveže na dedu, i tamo odmah i skoči. To je jedan dodatni red u petlji.</p>`],
      ["Zašto je zajedno skoro O(1)", `
        <p>Jedan <code>find</code> i dalje može da traje log₂ n koraka. Ali dugačak put se ne može platiti više puta, jer ga prvi prolaz skrati, a novi dugačak put nastaje samo spajanjem mnogo jednakih grupa, kojih ima malo. Kad se trošak raspodeli na sve pozive, m poziva košta O(m · α(n)), gde je α inverzna Akermanova funkcija i u praksi ne prelazi 4. Ceo dokaz je dugačak i ovde nije izveden.</p>
        <p>„Skoro O(1)“ zato znači <b>u proseku po pozivu, u najgorem nizu poziva</b>, a ne da je svaki pojedinačan poziv kratak.</p>`],
      ["Šta se ne dobija", `
        <ul><li><b>Put.</b> Struktura zna da su dva čvora povezana, ali ne i kako.</li>
        <li><b>Razdvajanje.</b> Kad se ivica ukloni, grupa ne ume da se podeli. Kruskalu to i ne treba, jer odluke ne menja.</li></ul>
        <p>Isti kod, bez cena i bez uređivanja, broji ostrva u zadatku <a href="../../problems/leetcode_0200_number_of_islands/index.html#skupovi">Number of Islands</a>.</p>`],
    ],
    figures: { "Bez pravila: lanac": chainFigure, "Prvo pravilo: manje pod veće": sizeFigure, "Drugo pravilo: skraćivanje puta": shortenFigure },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj čvorova", race: [10, 100, 1000],
    layouts: [["redak", "redak graf (oko 3 ivice po čvoru)"], ["uredjen", "redak, ivice već uređene"], ["gust", "gust graf (svako sa svakim)"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>. Nanosekunde važe za ovaj računar; bitni su odnosi. Svaki poziv u krugu dobija drugi graf, sa slučajnim cenama. Merenje uključuje i kopiranje i uređivanje ivica, odnosno pravljenje spiska suseda, jer sva rešenja dobijaju isti spisak ivica. Kruskal sa pretragom na 10.000 čvorova nije meren, jer predugo traje.",
    verdictTitle: "Izabrano: Kruskal sa union-find",
    verdict(bench, num) {
      const one = (x) => num(Math.round(x * 10) / 10), times = (a, b) => (a / b >= 20 ? num(Math.round(a / b)) : one(a / b)), ms = (x) => `${num(Math.round(x / 1e4) / 100)} ms`, us = (x) => `${num(Math.round(x / 1000))} µs`;
      const s = at(bench.redak, 1000), big = at(bench.redak, 3000), tiny = at(bench.redak, 10), g = at(bench.gust, 1000), g3 = at(bench.gust, 3000), gh = at(bench.gust, 100), u = at(bench.uredjen, 1000), l = at(bench.lanac, 10000), share = (r) => { const p = (100 * r.uf) / (r.uf + r.sort); return p < 1 ? "ispod 1 %" : `${num(Math.round(p))} %`; };
      const ratio = (r) => (Math.abs(r.kruskal / r.prim - 1) < 0.05 ? "izjednačeno" : r.kruskal > r.prim ? `Prim ${one(r.kruskal / r.prim)} puta brži` : `Kruskal ${one(r.prim / r.kruskal)} puta brži`);
      return `<p>Na retkom grafu sa 1.000 čvorova Kruskal sa union-find traje ${us(s.kruskal)}, a isti algoritam sa pretragom ${ms(s.naive)}, <b>${times(s.naive, s.kruskal)} puta</b> više. Na 3.000 čvorova razlika je ${times(big.naive, big.kruskal)} puta. Prim je na retkom grafu od 1.000 čvorova ${times(s.prim, s.kruskal)} puta sporiji od izabranog, a čak i na 10 čvorova izabrano je ${times(tiny.prim, tiny.kruskal)} puta brže od njega.</p>
        <p>Gde odlazi vreme u Kruskalu, na 1.000 čvorova:</p>
        <table><thead><tr><th>graf</th><th>kopija i uređivanje ivica</th><th>prolaz sa union-find</th><th>udeo union-find</th></tr></thead><tbody>
        <tr><td>redak</td><td>${us(s.sort)}</td><td>${us(s.uf)}</td><td>${share(s)}</td></tr>
        <tr><td>redak, već uređen</td><td>${us(u.sort)}</td><td>${us(u.uf)}</td><td>${share(u)}</td></tr>
        <tr><td>gust</td><td>${us(g.sort)}</td><td>${us(g.uf)}</td><td>${share(g)}</td></tr></tbody></table>
        <p>Kad ivice stižu izmešane, većinu vremena nosi uređivanje, i tu treba tražiti dalje ubrzanje. Kad već stignu uređene, ostaje skoro samo union-find.</p>
        <ul><li><b>Šta nose dva pravila:</b> na zvezdi sa 10.000 čvorova union-find bez ijednog pravila traje ${ms(l.plain)}, jer nastane lanac. Samo sa spajanjem po veličini je ${us(l.by_size)}, samo sa skraćivanjem ${us(l.shorten)}, a sa oba ${us(l.both)}. Na ovom ulazu je dovoljno bilo koje jedno.</li>
        <li><b>Gust graf, prema Primu:</b> na 100 čvorova: ${ratio(gh)}; na 1.000: ${ratio(g)}; na 3.000: ${ratio(g3)}.</li>
        <li><b>Gde izabrano gubi:</b> na gustom grafu uredi sve ivice, a stane posle malog dela. Kruskal u kom ivice izlaze iz gomile dok su potrebne tamo je ${times(g.kruskal, g.lazy)} puta brži na 1.000 čvorova (${ms(g.lazy)} prema ${ms(g.kruskal)}). Na retkom grafu je ${times(s.lazy, s.kruskal)} puta <b>sporiji</b>, jer skoro sve ivice ionako moraju da izađu.</li></ul>`;
    },
    article: [
      ["Ista tvrdnja, dva redosleda", `
        <p>Oba algoritma stoje na istom dokazu: najjeftinija ivica preko bilo koje podele sme da se uzme. Razlikuje se samo koju podelu gledaju.</p>
        <table><thead><tr><th></th><th>podela u svakom koraku</th><th>šta traži od grafa</th></tr></thead><tbody>
        <tr><td>Kruskal</td><td>grupa jednog kraja ivice, i svi ostali</td><td>spisak ivica, ceo unapred</td></tr>
        <tr><td>Prim</td><td>dosadašnje stablo, i svi ostali</td><td>susede jednog po jednog čvora</td></tr></tbody></table>`],
      ["Najmanje stablo, najkraći put ili najmanje koraka", `
        <table><thead><tr><th>pitanje</th><th>izbor</th></tr></thead><tbody>
        <tr><td>najjeftinije sve povezati</td><td>Kruskal ili Prim</td></tr>
        <tr><td>najjeftinije stići iz jednog mesta</td><td><a href="../dijkstra/index.html">Dijkstra</a></td></tr>
        <tr><td>stići uz najmanje prelazaka</td><td><a href="../bfs/index.html">pretraga u širinu</a></td></tr>
        <tr><td>da li je sve uopšte povezano</td><td>jedna pretraga, ili union-find bez uređivanja</td></tr></tbody></table>
        <p>Najmanje stablo ipak kaže nešto i o putevima: od svih puteva između dva čvora, onaj kroz stablo ima <b>najmanju najskuplju ivicu</b>. Ako ivica znači visinu prolaza ili rizik deonice, to je baš pravo pitanje.</p>`],
      ["Grupisanje kao usputni rezultat", `
        <p>Ako se Kruskal zaustavi ranije, dok ima <code>k</code> odvojenih delova, dobija se podela tačaka na <code>k</code> grupa u kojoj je najmanje rastojanje između dve grupe najveće moguće. Isti kod, samo drugi uslov za kraj.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Kruskal sa gomilom umesto uređivanja.</b> Ista ideja, pa nema svoju scenu: gomila se napravi za O(E), a ivice izlaze dok god su potrebne. Na gustom grafu je brže, na retkom sporije; brojke su gore. Kad je graf gust, uzmi nju.</li>
        <li><b>Prim bez gomile.</b> Za svaki čvor van stabla pamti najjeftiniju ivicu do stabla i svaki put pregleda sve: O(V²), bez spiska ivica. Dobar je kad se cene računaju, na primer rastojanja između svih parova tačaka. Nije meren ovde.</li>
        <li><b>Oznaka grupe u nizu.</b> Umesto šume, svaki čvor čuva broj svoje grupe, a pri spajanju se manja grupa prepiše. Provera je jedno čitanje, a svih prepisivanja je najviše V · log₂ V. Korak između prvog i drugog rešenja.</li>
        <li><b>Borůvka.</b> U svakom krugu svaka grupa uzme svoju najjeftiniju ivicu napolje. Zgodan je za više niti, ali kod jednakih cena mora pažljivo da se bira, inače nastane krug.</li>
        <li><b>Izbacivanje od najskuplje.</b> Obrnuti postupak: skidaj najskuplje ivice dok graf ostaje povezan. Tačan je, ali traži proveru povezanosti posle svakog skidanja.</li>
        <li><b>Usmeren graf.</b> Dokaz sa zamenom tu ne važi, i za to postoji drugi algoritam (Edmonds).</li></ul>`],
    ],
  };

  LC.start({
    title: "Kruskal's algorithm", group: "Graphs", strict: true,
    summary: "Najjeftinije povezivanje svih čvorova: uzimaj ivice od najjeftinije, a preskoči onu koja zatvara krug. Krug otkriva union-find.",
    input: {
      fields: [{ id: "edges", label: "ivice", size: 60 }],
      presets: [
        { label: "Isti graf kao kod Dijkstre", values: { edges: "A B 7, A C 2, B C 3, B D 4, C D 9, C E 6, D E 2, D F 6, E F 8, E G 12, F G 2" } },
        { label: "Jednake cene, više ispravnih stabala", values: { edges: "A B 2, A C 2, B C 2, B D 2, C D 2, D E 1, D F 3, E F 3" } },
        { label: "Ne može sve da se poveže", values: { edges: "A B 3, A C 4, B C 2, D E 1, D F 5, E F 4" } },
        { label: "Petlje i dupla ivica", values: { edges: "A A 1, A B 4, A B 2, B C 3, C C 2, A C 5, C D 1, B D 3" } },
        { label: "Negativne cene", values: { edges: "A B 4, A C -3, B C 2, B D -1, C D 6, C E 5, D E 1" } },
        { label: "Zvezda iz A", values: { edges: "A B 1, A C 2, A D 3, A E 4, A F 5, A G 6" } },
      ],
      parse({ edges }) {
        const have = {}, out = edges.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^([A-Ga-g])\s+([A-Ga-g])\s+([-−]?)(\d{1,2})$/.exec(s);
          if (!m) throw new Error(`„${s}“: ivica se piše kao „A B 4“, dva slova od A do G i cena od −99 do 99.`);
          const [a, b] = [m[1], m[2]].map((c) => NAMES.indexOf(c.toUpperCase())).sort((x, y) => x - y), k = `${a}-${b}`;
          have[k] = (have[k] ?? 0) + 1;
          if (have[k] > (a === b ? 1 : 2)) throw new Error(a === b ? `Čvor ${name(a)} ima više od jedne petlje, a za prikaz staje jedna.` : `Između ${name(a)} i ${name(b)} za prikaz staju najviše dve ivice.`);
          return [a, b, m[3] && Number(m[4]) ? -Number(m[4]) : Number(m[4])];
        });
        if (!out.length || out.length > 12) throw new Error("Za prikaz treba između 1 i 12 ivica.");
        const n = Math.max(...out.flatMap(([a, b]) => [a, b])) + 1;
        if (n < 2) throw new Error("Za prikaz trebaju bar dva čvora.");
        return { n, edges: out };
      },
      // Za scripts/dev/build_algorithms.mjs: i petlje, duple ivice, jednake i negativne cene, nepovezani grafovi.
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 6), p = 0.25 + rnd() * 0.6, low = rnd() < 0.3 ? -5 : 0, spread = rnd() < 0.3 ? 3 : 12, edges = [];
        for (let a = 0; a < n; a++) for (let b = a; b < n; b++) for (let k = 0; k < (a === b ? 1 : 2); k++) if (rnd() < (a === b || k ? 0.08 : p)) edges.push([a, b, low + Math.floor(rnd() * spread)]);
        while (edges.length > 12) edges.splice(Math.floor(rnd() * edges.length), 1);
        return { n, edges: edges.length ? edges : [[0, n - 1, 1]] };
      },
      // Cena se poredi sa isprobavanjem svih skupova ivica. Spisak ivica se ne poredi, jer ih ispravnih može biti više.
      valid(input, ans, scene) {
        const T = trees(input);
        if (!T) return ans === NO_TREE;
        if (ans !== T.low.cost) return false;
        if (!scene.file) return true;
        const tree = new Set(scene.frames(input).at(-1).tree);
        return tree.size === input.n - 1 && spans(input, tree) && sum(input, tree) === ans;
      },
    },
    scenes: [task, naive, kruskal, prim],
    deep,
    compare,
  });
})();
