// A* na mapi od polja: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const NO_PATH = "nema puta", S = 44, P = 46, X0 = 40, Y0 = 34, SIDE = 562, LETTERS = "ABCDEFGHIJK";
  const code = (s) => `<code>${s}</code>`;
  const plural = (k, one, few, many) => (k % 10 === 1 && k % 100 !== 11 ? one : [2, 3, 4].includes(k % 10) && ![12, 13, 14].includes(k % 100) ? few : many);
  const cells = (k) => `${k} ${plural(k, "polje", "polja", "polja")}`;
  const name = ([r, c]) => `${LETTERS[c]}${r + 1}`;
  const N = (p) => code(name(p));
  const id = ([r, c]) => `${r}_${c}`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const label = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "strong", size: 15, ...o });
  const page = (path, text) => `<a href="../../${path}">${text}</a>`;
  const concept = (p, text) => page(`concepts/${p}.html`, text);
  const DIJKSTRA = page("algorithms/dijkstra/index.html", "Dijkstra's algorithm");

  // ---------- račun ----------
  const around = (map, [r, c]) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => map[a]?.[b] > 0);
  const all = (map) => map.flatMap((row, r) => row.flatMap((v, c) => (v > 0 ? [[r, c]] : [])));
  const guess = ({ goal }, [r, c]) => Math.abs(r - goal[0]) + Math.abs(c - goal[1]);
  /** Najmanja cena od starta do svakog polja, bez gomile: popravljaj dok ima šta (Bellman-Ford). */
  function costs({ map, start }) {
    const d = { [id(start)]: 0 };
    for (let changed = true; changed;) {
      changed = false;
      for (const u of all(map)) if (d[id(u)] != null) for (const v of around(map, u)) {
        const w = d[id(u)] + map[v[0]][v[1]];
        if (d[id(v)] == null || w < d[id(v)]) { d[id(v)] = w; changed = true; }
      }
    }
    return d;
  }
  const best = (input) => costs(input)[id(input.goal)] ?? null;
  /** Put sa najmanje koraka, a među takvima najjeftiniji. */
  function fewest(input) {
    const { map, start, goal } = input, at = { [id(start)]: { steps: 0, cost: 0, prev: null } }, queue = [start];
    for (const u of queue) for (const v of around(map, u)) {
      const cost = at[id(u)].cost + map[v[0]][v[1]], steps = at[id(u)].steps + 1, old = at[id(v)];
      if (!old) { at[id(v)] = { steps, cost, prev: u }; queue.push(v); } else if (old.steps === steps && cost < old.cost) Object.assign(old, { cost, prev: u });
    }
    return at[id(goal)] ? trail((v) => at[id(v)].prev, goal) : null;
  }
  function trail(prev, goal) { const p = [goal]; while (prev(p[0])) p.unshift(prev(p[0])); return p; }
  const price = ({ map }, path) => path.slice(1).reduce((s, [r, c]) => s + map[r][c], 0);

  /**
   * Isti obilazak za sva rešenja, razlikuje se samo ključ po kom se ređa gomila. `first` znači da prvi
   * nađen put do polja ostaje. Vraća događaje: po jedan za svako polje koje izađe iz gomile.
   */
  function explore(input, keyOf, first = false) {
    const { map, start, goal } = input, g = { [id(start)]: 0 }, prev = {}, done = {}, events = [], order = [];
    const row = ([r, c]) => r * 100 + c, less = (a, b) => { for (let i = 0; i < a.k.length; i++) if (a.k[i] !== b.k[i]) return a.k[i] - b.k[i]; return row(a.at) - row(b.at); };
    let heap = [{ k: keyOf(0, guess(input, start)), at: start, g: 0, n: 0 }], n = 1;
    while (heap.length) {
      heap.sort(less);
      const top = heap.shift(), u = top.at;
      if (done[id(u)]) { events.push({ stale: true, top, at: u, added: [], better: [], heap: [...heap], order: [...order], g: { ...g } }); continue; }
      done[id(u)] = true; order.push(u);
      const added = [], better = [], worse = [];
      if (!same(u, goal)) for (const v of around(map, u)) {
        const w = top.g + map[v[0]][v[1]], old = g[id(v)];
        if (old == null || (!first && w < old)) {
          g[id(v)] = w; prev[id(v)] = u;
          heap.push({ k: keyOf(w, guess(input, v)), at: v, g: w, n: n++ });
          (old == null ? added : better).push(v);
        } else if (first && w < old) worse.push({ v, w, old });
      }
      events.push({ top, at: u, added, better, worse, heap: [...heap].sort(less), order: [...order], g: { ...g } });
      if (same(u, goal)) return { events, cost: top.g, path: trail((v) => prev[id(v)], goal), order };
    }
    return { events, cost: null, path: null, order };
  }
  const byCost = (g) => [g], bySum = (g, h) => [g + h, h], byGuess = (_, h) => [h];

  // ---------- crtanje ----------
  /**
   * Mapa: `state(p)` boji polje, `mid(p)` je broj u sredini, `low(p)` mali tekst pri dnu. Cena skupljeg
   * polja je uvek u gornjem levom uglu.
   */
  function board({ map, start, goal }, { state = () => "idle", mid = () => "", low = () => "" } = {}) {
    const m = [];
    map[0].forEach((_, c) => m.push(label("col" + c, X0 + c * P + S / 2, Y0 - 9, LETTERS[c], { anchor: "middle" })));
    map.forEach((row, r) => {
      m.push(label("row" + r, 22, Y0 + r * P + 27, String(r + 1), { anchor: "middle" }));
      row.forEach((v, c) => {
        const p = [r, c], x = X0 + c * P, y = Y0 + r * P, k = id(p);
        if (!v) { m.push(mark.cell("c" + k, x, y, S, S, "█", { state: "dim", size: 30 })); return; }
        const role = same(p, start) ? "S" : same(p, goal) ? "C" : "", st = state(p) ?? "idle", dim = st === "dim" ? { state: "dim" } : {};
        m.push(mark.cell("c" + k, x, y, S, S, "", { state: st }));
        if (role) m.push(strong("r" + k, x + 5, y + 14, role, { size: 13 }));
        else if (v > 1) m.push(label("p" + k, x + 5, y + 14, "×" + v, { size: 12, ...dim }));
        const t = mid(p), l = low(p);
        if (t !== "" && t != null) m.push(strong("m" + k, x + S / 2, y + 28, String(t), { anchor: "middle", size: 15, ...dim }));
        if (l) m.push(label("l" + k, x + S / 2, y + 41, l, { anchor: "middle", size: 12, ...dim }));
      });
    });
    return m;
  }
  const side = (lines) => lines.map((t, i) => (t ? (i ? label : strong)("s" + i, SIDE, Y0 + 14 + i * 24, t, i ? {} : { size: 15 }) : null)).filter(Boolean);
  const bottom = ({ map }) => Y0 + map.length * P;
  const HEIGHT = 390, HEAP = 344;
  const heapRow = (heap, text, look = () => "idle") => {
    const w = 72, gap = 6, shown = heap.slice(0, 8), m = [label("hl", 22, HEAP - 9, heap.length ? "gomila, prvi izlazi levi" : "gomila je prazna")];
    shown.forEach((h, i) => m.push(mark.cell("h" + h.n, 22 + i * (w + gap), HEAP, w, 30, text(h), { size: 13, state: look(h, i) })));
    if (heap.length > 8) m.push(label("more", 22 + 8 * (w + gap) + 4, HEAP + 20, `i još ${heap.length - 8}`));
    return m;
  };
  const answerOf = (c) => (c == null ? NO_PATH : c);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Neka polja nije trebalo ni pogledati", height: 336,
    lead: "Mapa od polja: neka su zid, a neka skuplja. Nađi <b>najjeftiniji</b> put od <b>S</b> do <b>C</b>. Slika pokazuje koliko posla Dijkstra uradi na pogrešnoj strani, i po čemu se to može znati unapred.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Kreće se gore, dole, levo i desno. Ulazak na polje košta onoliko koliko piše u uglu: ${code("×5")} je pet, a bez oznake je jedan. Puna polja su zid. Cena puta je zbir svih polja na koja se ušlo; start se ne plaća, cilj da.</p>
        <p>Funkcija vraća najmanju cenu i, da bi se rešenja mogla porediti, broj polja koja je usput <b>završila</b>. Ako puta nema, vraća ${code("None")}.</p>`],
      ["Ovo već umemo", `
        <p>Mapa je graf: polja su čvorovi, a susedna polja su povezana. Cene nisu negativne, pa posao rešava ${DIJKSTRA}. Kako radi gomila, zašto je polje koje iz nje izađe konačno i šta su zastareli unosi, objašnjeno je tamo i ovde se ne ponavlja.</p>
        <p>Ali Dijkstra odgovara na šire pitanje: koliko košta <b>svako</b> mesto. Cilj mu nije poznat, pa se širi na sve strane podjednako. Ko vozi iz Beograda u Novi Sad ne proverava usput put ka Nišu, iako je i Niš na početku blizu.</p>`],
      ["Ključno zapažanje", `
        <p>Za svako polje se, i bez ikakve pretrage, zna <b>najmanje</b> što preostaje do cilja: onoliko koraka koliko ih deli po redovima i kolonama, a svaki košta bar 1. Zid i skuplji teren to mogu samo da povećaju.</p>
        <p>Neka je <code>g</code> ono što je do polja plaćeno, a <code>h</code> to najmanje što preostaje. Tada svaki put kroz polje košta bar <code>g + h</code>. Ako je taj zbir veći od cene najboljeg puta, polje <b>ne može</b> da bude na njemu, i vreme potrošeno na njega je bačeno.</p>`],
      ["Zašto se ne može prosto izbaciti", `
        <p>Zvuči kao krug: da bi se znalo koja polja preskočiti, treba znati cenu najboljeg puta, a nju baš tražimo. Izlaz je u redosledu. Ako se polja uzimaju od najmanjeg zbira ka najvećem, onda cilj, čiji je zbir baš cena puta, dođe na red <b>pre</b> svih polja sa većim zbirom. Ona ostanu u gomili i niko ih ne dodirne.</p>`],
      ["Na šta paziti", `
        <ul><li><b>„Najmanje“ mora zaista da bude najmanje.</b> Procena koja nekad preceni može da sakrije pravi put. Primer je u tabu „Dublje“.</li>
        <li><b>Najjeftiniji korak.</b> Ako je i najjeftinije polje na mapi 10, a ne 1, procena u koracima je deset puta preslaba. Ako ima besplatnih polja, prejaka je.</li>
        <li><b>Puta možda nema.</b> Tada nikakva procena ne pomaže, i mora da se obiđe sve do čega se može doći.</li></ul>`],
    ],
    frames(input) {
      const { map, start, goal } = input, d = costs(input), c = best(input), f = [], h = (p) => guess(input, p);
      f.push({ kind: "map", side: ["mapa", "×5: ulazak košta 5", "bez oznake: 1", "puno polje: zid"], say: `Od ${N(start)} (slovo S) do ${N(goal)} (slovo C). Ulazak na polje košta koliko piše u uglu, a bez oznake 1. Tražimo najmanji zbir.` });
      if (c == null) {
        const got = all(map).filter((p) => d[id(p)] != null);
        f.push({ kind: "reach", d, side: ["dostupna polja", `ukupno: ${got.length}`], say: `Obojena su sva polja do kojih se od starta uopšte može stići, sa cenom. Cilj nije među njima: između njih i cilja je zid.` });
        f.push({ kind: "guess", side: ["procena h", "ne vidi zid"], say: `Procena računa samo rastojanje, i za ${N(start)} kaže ${h(start)}. Ona <b>ne zna za zidove</b>, pa ne može da javi da puta nema.` });
        f.push({ kind: "reach", d, done: true, answer: NO_PATH, side: ["nema puta", `obići: ${got.length}`], say: `Odgovor je „nema puta“. Da bi se to znalo sigurno, mora da se obiđe svako dostupno polje, ${got.length}. Tu procena ništa ne štedi.` });
        return f;
      }
      const run = explore(input, byCost), good = run.path, short = fewest(input), shortCost = price(input, short);
      if (shortCost > c) f.push({ kind: "path", path: short, look: "compare", side: ["najmanje koraka", `koraka: ${short.length - 1}`, `cena: ${shortCost}`], say: `Put sa najmanje koraka ima ih ${short.length - 1}, ali prelazi preko skupljih polja i košta ${code(shortCost)}.` });
      f.push({ kind: "path", path: good, look: "found", side: ["najjeftiniji", `koraka: ${good.length - 1}`, `cena: ${c}`], say: shortCost > c ? `Najjeftiniji put ide okolo: ${good.length - 1} ${plural(good.length - 1, "korak", "koraka", "koraka")}, cena ${code(c)}. Pitanje je kako do njega doći bez gledanja cele mape.` : `Najjeftiniji put košta ${code(c)}. Pitanje je kako do njega doći bez gledanja cele mape.` });
      const seen = run.order;
      f.push({ kind: "cost", d, seen, side: ["g: plaćeno", `završeno: ${seen.length}`, `od ukupno ${all(map).length}`], say: `Evo šta uradi Dijkstra pre nego što stigne do cilja. Broj je <b>plaćena cena</b> od starta, <code>g</code>. Završeno je ${cells(seen.length)}${seen.some((p) => h(p) > h(start)) ? ", i to na strani suprotnoj od cilja jednako kao na pravoj" : ""}.` });
      f.push({ kind: "guess", side: ["h: bar još toliko", "redovi + kolone", "bez zidova, sve po 1"], say: `A ovo se zna i <b>bez pretrage</b>: koliko koraka polje deli od cilja po redovima i kolonama. Jeftinije od toga ne može niko, jer svaki korak košta bar 1. To je <code>h</code>, najmanje što preostaje.` });
      const over = seen.filter((p) => d[id(p)] + h(p) > c), ex = over.reduce((a, p) => (!a || d[id(p)] + h(p) > d[id(a)] + h(a) ? p : a), null);
      if (ex) f.push({ kind: "one", d, one: ex, seen, side: [`polje ${name(ex)}`, `plaćeno: ${d[id(ex)]}`, `preostaje bar: ${h(ex)}`, `zbir: ${d[id(ex)] + h(ex)}`, `najbolji put: ${c}`], say: `Uzmimo ${N(ex)}. Do njega je plaćeno ${d[id(ex)]}, a odatle treba bar još ${h(ex)}. Svaki put kroz ${N(ex)} košta <b>bar ${d[id(ex)] + h(ex)}</b>, a najbolji košta ${c}. Dijkstra ga je završio uzalud.` });
      const keep = all(map).filter((p) => d[id(p)] != null && d[id(p)] + h(p) <= c);
      f.push({ kind: "sum", d, c, side: ["zbir g + h", `najviše ${c}: ${keep.length}`, `Dijkstra: ${seen.length}`], say: `Isti račun za sva polja. Zatamnjena imaju zbir veći od ${c}, pa <b>ni na jednom najboljem putu ne mogu da budu</b>. Za obradu ostaje najviše ${keep.length}, a Dijkstra je završio ${seen.length}.${over.length ? "" : " Ovde Dijkstra nije završio nijedno suvišno, pa nema šta da se uštedi."}` });
      f.push({ kind: "sum", d, c, path: good, answer: c, side: [`cena: ${c}`, "red: po zbiru g + h", `dovoljno: ${keep.length} ili manje`], say: `Cenu ${c} unapred ne znamo, ali nije ni potrebna. Kad se polja uzimaju <b>od najmanjeg zbira</b>, cilj izađe pre svih zatamnjenih, i ona ostanu nedirnuta. To je A*.` });
      return f;
    },
    draw(f, input) {
      const h = (p) => guess(input, p), on = (p) => f.path?.some((q) => same(p, q)), hit = (list, p) => list.some((q) => same(p, q));
      const ends = (p) => (same(p, input.start) ? "active" : same(p, input.goal) ? "compare" : "idle");
      const look = {
        map: { state: ends },
        path: { state: (p) => (on(p) ? f.look : "idle") },
        reach: { state: (p) => (same(p, input.goal) ? "compare" : f.d?.[id(p)] != null ? (f.done ? "found" : "seen") : "idle"), mid: (p) => f.d?.[id(p)] ?? "" },
        cost: { state: (p) => (hit(f.seen ?? [], p) ? (same(p, input.goal) ? "found" : "seen") : "idle"), mid: (p) => (hit(f.seen ?? [], p) ? f.d[id(p)] : "") },
        guess: { state: ends, mid: h },
        one: { state: (p) => (same(p, f.one ?? [-1]) ? "compare" : same(p, input.goal) ? "found" : hit(f.seen ?? [], p) ? "seen" : "idle"), mid: (p) => (same(p, f.one ?? [-1]) ? f.d[id(p)] + h(p) : ""), low: (p) => (same(p, f.one ?? [-1]) ? `${f.d[id(p)]}+${h(p)}` : "") },
        sum: { state: (p) => (f.d?.[id(p)] == null || f.d[id(p)] + h(p) > f.c ? "dim" : on(p) ? "found" : "seen"), mid: (p) => (f.d?.[id(p)] == null ? "" : f.d[id(p)] + h(p)), low: (p) => (f.d?.[id(p)] == null ? "" : `${f.d[id(p)]}+${h(p)}`) },
      }[f.kind];
      return [...board(input, look), ...side(f.side)];
    },
  };

  // ---------- zajedničko za scene sa obilaskom ----------
  const inList = (list, p) => list.some((q) => same(p, q));
  /** Boje: završeno, trenutno, novo u gomili. U sredini je broj po kom se bira. */
  function drawRun(f, input, { mid, low = () => "", chip }) {
    const waiting = new Map(f.heap.map((x) => [id(x.at), x]));
    const state = (p) => (f.path ? (inList(f.path, p) ? "found" : inList(f.order, p) ? "seen" : "idle")
      : f.cur && inList(f.cur, p) ? "active" : inList(f.order, p) ? "seen" : waiting.has(id(p)) ? "compare" : "idle");
    const known = (p) => f.g[id(p)] != null;
    return [...board(input, { state, mid: (p) => (known(p) ? mid(p, f) : ""), low: (p) => (known(p) ? low(p, f) : "") }), ...side(f.side), ...heapRow(f.heap, chip, (h) => (f.order && inList(f.order, h.at) ? "ghost" : f.fresh?.some((v) => same(v, h.at)) ? "compare" : "idle"))];
  }
  const pathText = (path) => (path.length <= 14 ? code(path.map(name).join(" ")) : `${code(path.slice(0, 5).map(name).join(" "))} … ${code(path.slice(-4).map(name).join(" "))}`);

  // ---------- 1. Dijkstra ----------
  const dijkstra = {
    id: "dijkstra", tab: "1. Dijkstra", name: "Dijkstra sa prekidom", file: "dijkstra", title: "Dijkstra: talas koji ne zna gde je cilj", height: HEIGHT,
    time: "O(n log n)", space: "O(n)",
    lead: "Uvek završi polje do kog se stiglo najjeftinije, i stane čim je to cilj. Tačan je, ali se širi na sve strane podjednako.",
    pro: "Ne traži nikakvo znanje o mapi, i u jednom prolazu ume da nađe najbliži od više ciljeva", con: "Završi svako polje jeftinije od cilja, i ono na pogrešnoj strani",
    article: [
      ["Ideja", `
        <p>Isti algoritam kao na stranici ${DIJKSTRA}, samo je graf mapa, a petlja staje kad cilj izađe iz gomile. Animacija zato ne ide polje po polje, nego <b>talas po talas</b>: u jednom kadru su sva polja iste cene.</p>
        <p>Na ravnom terenu talasi su rombovi oko starta. Skuplja polja ih uspore, a zidovi savijaju. Izgleda kao prosuta voda, i zna o cilju isto koliko i voda: ništa.</p>`],
      ["Kada tačno sme da se stane", `
        <p>Kad cilj <b>izađe</b> iz gomile, a ne kad u nju uđe. Dok čeka, do njega može da se nađe jeftiniji put. Na mapi gde je do cilja prvo stigao put kroz skupa polja, prerano stajanje vratilo bi baš njega. U kodu zato provera ${code("at == goal")} stoji posle ${code("heap.pop()")}.</p>`],
      ["Koliko polja završi", `
        <p>Sva čija je cena manja od cene cilja, i možda neka iste cene. Na otvorenoj mapi to raste sa <b>kvadratom</b> udaljenosti: cilj na 100 koraka znači romb od oko 20.000 polja, a put ima samo sto. Zato je pitanje ove stranice koliko tih polja može da se preskoči.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n log n)</b> za n polja: svako ima najviše četiri suseda, pa u gomilu uđe najviše 4n unosa. <b>Memorija O(n)</b>, za cene, oznake i gomilu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("r.wrapping_sub(1)")} za ${code("r = 0")} daje najveći ${code("usize")}, a ${code("map.get(…)")} za takav red vrati ${code("None")}. Tako ivica mape i zid prolaze kroz istu proveru, bez poređenja sa nulom. Vidi ${concept("wrapping-add", "wrapping_add")}.</li>
        <li>${code("let Some(&price) = … else { continue };")} je ${concept("let-else", "let-else")}: ostatak petlje radi sa običnim brojem.</li>
        <li>Polje je u nizu na mestu ${code("r * cols + c")}. Jedan niz umesto niza nizova znači jedno zauzimanje memorije.</li></ul>`],
    ],
    frames(input) {
      const { events, cost, path } = explore(input, byCost), f = [], live = events.filter((e) => !e.stale);
      f.push({ order: [], cur: [input.start], g: { [id(input.start)]: 0 }, heap: [{ at: input.start, g: 0, n: 0 }], side: ["završeno: 0"], hl: ["let mut heap = BinaryHeap::from([Reverse((0, start))]);"], say: `U gomili je samo start, sa cenom 0. O cilju ${N(input.goal)} kod ne zna ništa dok na njega ne naiđe.` });
      for (let i = 0; i < live.length;) {
        const g = live[i].top.g;
        let j = i;
        while (j + 1 < live.length && live[j + 1].top.g === g) j++;
        const e = live[j], wave = live.slice(i, j + 1).map((x) => x.at), goal = same(wave.at(-1), input.goal);
        if (!(goal && wave.length === 1)) f.push({ order: e.order, cur: goal ? wave.slice(0, -1) : wave, g: e.g, heap: goal ? [...e.heap] : e.heap, side: [`završeno: ${e.order.length}`, `cena talasa: ${g}`], hl: ["done[r * cols + c] = true;", "heap.push(Reverse((g + price, next)));"], say: f.length === 1
          ? `Start je završen, i njegovi susedi ulaze u gomilu sa svojim cenama.`
          : f.length === 2 ? `Sledeći talas: ${plural(wave.length, "polje", "sva polja", "sva polja")} sa cenom ${g} (${wave.length}). U gomili prednost ima najjeftinije, bez obzira na <b>smer</b>.`
            : `Talas cene ${g}: ${cells(wave.length)}. ${wave.some((p) => guess(input, p) > guess(input, input.start)) ? `Među njima su i polja koja su od cilja dalje nego što je bio start, na primer ${N(wave.find((p) => guess(input, p) > guess(input, input.start)))}.` : `Ukupno završeno: ${e.order.length}.`}` });
        i = j + 1;
      }
      const e = live.at(-1);
      f.push(path ? { order: e.order, path, g: e.g, heap: e.heap, side: [`završeno: ${e.order.length}`, `cena puta: ${cost}`], answer: cost, hl: ["if at == goal {", "return Some((g, finished));"], say: `Iz gomile izlazi cilj, i njegova cena ${code(cost)} je konačna. Put od ${path.length - 1} ${plural(path.length - 1, "koraka", "koraka", "koraka")} tražio je ${cells(e.order.length)}: sve što je jeftinije od cilja moralo je pre njega.` }
        : { order: e.order, path: [], g: e.g, heap: [], side: [`završeno: ${e.order.length}`, "cilj nije dostignut"], answer: NO_PATH, hl: ["while let Some(Reverse("], say: `Gomila je prazna, a cilj nije izašao. Obiđeno je sve do čega se može stići, ${cells(e.order.length)}, pa puta sigurno nema.` });
      return f;
    },
    draw: (f, input) => drawRun(f, input, { mid: (p) => f.g[id(p)], chip: (h) => `${h.g} ${name(h.at)}` }),
  };

  // ---------- 2. pohlepno ----------
  const greedy = {
    id: "pohlepno", tab: "2. Samo procena", name: "Pohlepno po proceni", file: "greedy", title: "Samo procena: pravo ka cilju, i kroz blato", height: HEIGHT,
    time: "O(n log n)", space: "O(n)",
    lead: "Uvek uzme polje koje je najbliže cilju. Plaćena cena se ne gleda, pa je brzo, ali put ne mora da bude najjeftiniji.",
    pro: "Na otvorenoj mapi završi daleko najmanje polja; kad je dovoljan bilo kakav put, teško je naći brže", con: "Vraća pogrešnu cenu, i to bez ikakvog znaka da je pogrešna",
    article: [
      ["Ideja", `
        <p>Suprotna krajnost od Dijkstre. On gleda samo koliko je <b>plaćeno</b>, a ovo samo koliko <b>preostaje</b>. Broj u polju je zato rastojanje do cilja, i iz gomile izlazi najmanji.</p>
        <p>Zove se pohlepna pretraga po najboljem (<i>greedy best-first search</i>). Uporedi sa ${concept("pohlepni-izbor", "pohlepnim izborom")}: i ovde se bira ono što trenutno najbolje izgleda, samo što ovde nema dokaza da je to i ispravno.</p>`],
      ["Gde tačno greši", `
        <p>U početnom primeru je pravo ispred starta blato, ${code("×5")}. Svako takvo polje je korak bliže cilju, pa odmah dolazi na red, a zaobilazni put preko prvog reda počinje korakom u stranu i čeka u gomili. Kad se cilj dostigne, on se tamo još nalazi, <b>jeftiniji i neproveren</b>.</p>
        <p>Greška nije u kodu nego u pitanju: cena polja ne učestvuje u izboru.</p>`],
      ["Zašto se pamti prvi put do polja", `
        <p>Polje se označi kao viđeno čim uđe u gomilu, i kasnije jeftiniji put do njega se odbaci. Popravljanje cene bi ponekad dalo nešto jeftiniji put. Ali procena polja ne zavisi od puta kojim se do njega stiglo, pa bi redosled obilaska ostao isti, i garancije i dalje ne bi bilo. Zato je ovde zadržan kraći kod.</p>`],
      ["Kada je ipak dobro", `
        <p>Kad se pita samo <b>može li</b> da se stigne, a ne po kojoj ceni. Ili kad sva polja koštaju isto, a malo duži put ne smeta. U lavirintu bez krugova postoji samo jedan put, pa je svaki nađen ujedno i najbolji. Merenje u „Poređenju“ to pokazuje.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n log n), memorija O(n)</b> u najgorem slučaju, kad procena stalno vodi u ćorsokake. Na otvorenoj mapi broj završenih polja raste otprilike sa dužinom puta, a ne sa njenim kvadratom.</p>`],
    ],
    frames(input) {
      const { events, cost, path } = explore(input, byGuess, true), f = [], right = best(input), told = {};
      f.push({ order: [], cur: [input.start], g: { [id(input.start)]: 0 }, heap: [events[0].top], side: ["završeno: 0", "broj je h: do cilja"], hl: ["let guess = |(r, c): Cell| r.abs_diff(goal.0) + c.abs_diff(goal.1);"], say: `Broj u polju sada nije cena, nego <b>procena</b>: koliko koraka ga deli od ${N(input.goal)}. Za start je to ${guess(input, input.start)}.` });
      events.forEach((e) => {
        if (same(e.at, input.goal)) return;
        const [r, c] = e.at, v = input.map[r][c], h = guess(input, e.at);
        let say = `Najbliže cilju je ${N(e.at)}, procena ${h}.`;
        if (v > 1 && !told.price) { say += ` Ulazak košta <b>${v}</b>, ali to za izbor nije važno. Dosad plaćeno: ${e.top.g}.`; told.price = true; } else if (e.worse?.length && !told.worse) { const w = e.worse[0]; say += ` Do ${N(w.v)} bi se odavde stiglo za ${w.w} umesto ${w.old}, ali prvi nađen put ostaje.`; told.worse = true; } else if (!e.added.length) say += ` Odavde nema novih polja: ćorsokak, i vraća se na sledeće iz gomile.`;
        else say += ` Plaćeno: ${e.top.g}.`;
        f.push({ order: e.order, cur: [e.at], g: e.g, heap: e.heap, fresh: e.added, side: [`završeno: ${e.order.length}`, `plaćeno: ${e.top.g}`, "broj je h: do cilja"], hl: e.added.length ? ["finished += 1;", "heap.push(Reverse((guess(next), next, g + price)));"] : ["finished += 1;"], say });
      });
      const e = events.at(-1);
      f.push(path ? { order: e.order, path, g: e.g, heap: e.heap, side: [`završeno: ${e.order.length}`, `cena puta: ${cost}`, `najmanja: ${right}`], answer: cost, hl: ["return Some((g, finished));"], say: cost > right
        ? `Cilj je dostignut posle samo ${cells(e.order.length)}, ali put košta ${code(cost)}, a postoji i za ${code(right)}. <b>Funkcija to ne zna</b> i ne može da upozori. Jeftiniji zaobilazak je ostao u gomili.`
        : `Cilj je dostignut posle ${cells(e.order.length)}, i cena ${code(cost)} je ovde baš najmanja. To je slučajnost ove mape, a ne garancija.` }
        : { order: e.order, path: [], g: e.g, heap: [], side: [`završeno: ${e.order.length}`, "cilj nije dostignut"], answer: NO_PATH, hl: ["while let Some(Reverse("], say: `Gomila je prazna, pa puta nema. Kad je pitanje samo „može li“, i ova pretraga daje tačan odgovor.` });
      return f;
    },
    draw: (f, input) => drawRun(f, input, { mid: (p) => guess(input, p), chip: (h) => `${h.k[0]} ${name(h.at)}` }),
  };

  // ---------- 3. A* ----------
  const astar = {
    id: "astar", tab: "3. A*", name: "A*", file: "astar", title: "A*: plaćeno i najmanje što preostaje, zajedno", height: HEIGHT, best: true,
    time: "O(n log n)", space: "O(n)",
    lead: "Dijkstra u kom se u gomilu ne stavlja plaćena cena <code>g</code>, nego zbir <code>f = g + h</code>. Odgovor je isti, a polja na pogrešnoj strani ostanu nedirnuta.",
    pro: "Tačno koliko i Dijkstra, a nikad ne završi više polja; na otvorenoj mapi ih je višestruko manje", con: "Vredi koliko i procena: na skupom terenu, u lavirintu i kad puta nema, dobitak nestane, a račun ostane",
    article: [
      ["Šta se promenilo", `
        <p>U odnosu na Dijkstru samo ključ u gomili. Popravljanje suseda, zastareli unosi i prekid kad cilj izađe ostaju isti. Mali zbir pri dnu polja je <code>g+h</code>, a veliki broj je <code>f</code>, najmanje što bi put kroz to polje mogao da košta.</p>
        <p>Korak ka cilju poveća <code>g</code> za cenu polja, a <code>h</code> smanji za 1. Na jeftinom terenu zbir zato ostane isti. Korak <b>od</b> cilja poveća oba, pa zbir skoči za bar 2, i takvo polje čeka.</p>`],
      ["Zašto je cena cilja tačna", `
        <p>Neka je cilj izašao iz gomile sa cenom <code>f</code>, i pretpostavimo da postoji jeftiniji put. Taj put polazi od starta, koji je završen, pa na njemu postoji prvo polje koje još nije završeno, nazovimo ga <code>x</code>. Polje ispred njega je završeno, i to najjeftinije moguće (zašto, piše u sledećem odeljku), pa <code>x</code> čeka u gomili sa cenom koju daje baš taj put.</p>
        <p>Pošto procena ne precenjuje, zbir polja <code>x</code> nije veći od cene celog tog puta, a ona je manja od <code>f</code>. Znači da <code>x</code> ima manji zbir i da je moralo da izađe <b>pre</b> cilja. Protivrečnost.</p>
        <p>Ceo dokaz stoji na rečima „procena ne precenjuje“. Takva procena se zove <b>dopustiva</b> (<i>admissible</i>).</p>`],
      ["Zašto je dovoljno završiti polje jednom", `
        <p>Provera ${code("if done[…]")} polje zauvek zatvori čim prvi put izađe. Za to dopustivost nije dovoljna. Potrebno je i da procena od jednog polja do susednog ne padne više nego što taj korak košta. To se zove <b>doslednost</b> (<i>consistency</i>).</p>
        <p>Rastojanje po redovima i kolonama se jednim korakom promeni tačno za 1, a korak košta bar 1, pa je uslov ispunjen. Zbir duž puta zato nikad ne opada, i ko izađe prvi, stigao je najjeftinije. Tab „Dublje“ pokazuje procenu koja je dopustiva, a nije dosledna, i gde zbog toga nastane pogrešan odgovor.</p>`],
      ["Isti zbir, ko je prvi", `
        <p>Na praznoj mapi <b>svako</b> polje u pravougaoniku između starta i cilja ima isti zbir. Ako kod istog zbira ne odluči ništa pametno, završe se sva. U kodu je zato u gomili trojka: zbir, pa <code>h</code>, pa polje. Od jednakih izlazi ono bliže cilju, i pretraga ide pravo.</p>
        <p>Na praznoj mapi 100 × 100, od ugla do ugla, to je razlika između <b>199 i 10.000</b> završenih polja. Test ${code("ties_decide_on_an_empty_map")} proverava oba broja. Cena puta je ista, pa se greška vidi samo na satu.</p>`],
      ["Zamka: jedinica mere", `
        <p>Procena i cena moraju da budu u istoj jedinici. Ako su cene u metrima, a jedno polje je široko 10 metara, procena u koracima je deset puta preslaba. Odgovor ostaje tačan, ali se dobitak istopi. Na praznoj mapi 60 × 60 sa cenom 10 po polju, za cilj na 20 koraka, takva procena završi 599 polja, Dijkstra 802, a ispravna, puta deset, samo 21.</p>
        <p>Obrnuto je opasnije. Ako na mapi postoje besplatna polja, „bar 1 po koraku“ više ne važi, i procena precenjuje. Kod zato ${code("0")} čita kao zid.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n log n), memorija O(n)</b>: u najgorem slučaju obiđe sve, isto kao Dijkstra. Razlika je u tome koliko je stvarno završeno. Uvek su to samo polja sa zbirom <b>najviše</b> jednakim ceni puta, a sva sa manjim zbirom moraju da se završe. Zato bolja procena, dakle veća a i dalje dopustiva, znači manje posla.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U gomili nije posebno zapisano <code>g</code>: dobija se kao ${code("f - h")}. Kod cilja je <code>h</code> nula, pa je ${code("f")} odmah odgovor.</li>
        <li>${code("abs_diff")} oduzima dva ${code("usize")} broja bez straha od negativnog. Vidi ${concept("abs-diff", "abs_diff")}.</li>
        <li>${code("guess")} je zatvorenje koje pamti ${code("goal")}. Za drugačiju mapu menja se samo ono.</li>
        <li>Za decimalne udaljenosti ${code("f64")} ne može u gomilu; vidi ${page("rust_patterns/total_order/index.html", "Total order for floats")}.</li></ul>`],
    ],
    frames(input) {
      const { events, cost, path } = explore(input, bySum), f = [], h0 = guess(input, input.start), told = {}, wide = explore(input, byCost).order.length;
      f.push({ order: [], cur: [input.start], g: { [id(input.start)]: 0 }, heap: [events[0].top], side: ["završeno: 0", "veliki broj je f", "ispod: g + h"], hl: ["let mut heap = BinaryHeap::from([Reverse((h, h, start))]);"], say: `Za start je plaćeno 0, a do cilja preostaje bar ${h0}. Zbir ${code(`f = 0 + ${h0}`)} je najmanje što bi <b>bilo koji</b> put mogao da košta.` });
      let last = h0;
      events.forEach((e) => {
        if (same(e.at, input.goal) && !e.stale) return;
        const h = guess(input, e.at), sum = e.top.g + h, G = N(e.at);
        if (e.stale) { f.push({ order: e.order, cur: [e.at], stale: true, g: e.g, heap: e.heap, side: [`završeno: ${e.order.length}`, `${name(e.at)}: zastareo unos`], hl: ["if done[r * cols + c] {"], say: `Izlazi stari unos za ${G}, sa zbirom ${sum}. Polje je već završeno jeftinije, pa se ovaj baca.` }); return; }
        const tie = e.order.length > 1 && f.length > 1 && e.heap.some((x) => x.k[0] === sum && x.k[1] > h && !e.added.concat(e.better).some((v) => same(v, x.at)));
        let say = `Izlazi ${G}: ${code(`${e.top.g} + ${h} = ${sum}`)}.`;
        const away = e.added.filter((v) => guess(input, v) > h), pricey = e.added.filter((v) => input.map[v[0]][v[1]] > 1 && guess(input, v) < h);
        if (!told.first && e.order.length === 1) { say = `Izlazi start, i susedi dobijaju zbir. ${away.length ? `${N(away[0])} je korak <b>od</b> cilja: i plaćeno i preostalo porastu, pa mu je zbir ${e.g[id(away[0])] + guess(input, away[0])}.` : "Od starta ovde nijedan korak ne vodi dalje od cilja."}`; told.first = true; } else if (sum > last && !told.rise) { say += ` Zbir je porastao sa ${last} na ${sum}: jeftinijih mogućnosti <b>više nema</b>, pa sada znamo da put košta bar ${sum}.`; told.rise = true; } else if (sum > last) say += ` Nova donja granica za cenu puta je ${sum}.`;
        else if (pricey.length && !told.pricey) { const v = pricey[0]; say += ` ${N(v)} je bliže cilju, ali košta ${input.map[v[0]][v[1]]}: zbir mu je ${e.g[id(v)] + guess(input, v)}, i <b>čeka</b>. Pohlepna pretraga bi krenula baš tamo.`; told.pricey = true; } else if (e.better.length) say += ` Do ${N(e.better[0])} se odavde stiže jeftinije nego ranije, pa ulazi nov unos.`;
        else if (tie && !told.tie) { say += ` Bilo je i drugih sa zbirom ${sum}, ali kod istog zbira prednost ima <b>manje h</b>, dakle polje bliže cilju.`; told.tie = true; } else if (!e.added.length) say += ` Novih polja odavde nema.`;
        else say += ` U gomilu ${plural(e.added.length, "ulazi", "ulaze", "ulazi")} ${e.added.map((v) => `${N(v)} sa ${e.g[id(v)] + guess(input, v)}`).join(", ")}.`;
        last = Math.max(last, sum);
        f.push({ order: e.order, cur: [e.at], g: e.g, heap: e.heap, fresh: [...e.added, ...e.better], side: [`završeno: ${e.order.length}`, `plaćeno g: ${e.top.g}`, `preostaje bar h: ${h}`, `zbir f: ${sum}`], hl: e.added.length + e.better.length ? ["let g = f - h;", "heap.push(Reverse((g + price + h, h, next)));"] : ["let g = f - h;"], say });
      });
      const e = events.filter((x) => !x.stale).at(-1);
      f.push(path ? { order: e.order, path, g: e.g, heap: e.heap, side: [`završeno: ${e.order.length}`, `Dijkstra: ${wide}`, `cena puta: ${cost}`], answer: cost, hl: ["return Some((f, finished));"], say: `Izlazi cilj, sa ${code(`${cost} + 0`)}. Sve što je ostalo u gomili ima zbir bar ${cost}, pa jeftinijeg puta nema. Završeno je ${cells(e.order.length)}${wide > e.order.length ? `, a Dijkstra je za isti odgovor završio ${wide}` : ", isto koliko i kod Dijkstre: ovde procena nije imala šta da odbaci"}. Put: ${pathText(path)}.` }
        : { order: e.order, path: [], g: e.g, heap: [], side: [`završeno: ${e.order.length}`, `Dijkstra: ${wide}`, "cilj nije dostignut"], answer: NO_PATH, hl: ["while let Some(Reverse("], say: `Gomila je prazna. Obiđena su sva dostupna polja (${e.order.length}), isto koliko i kod Dijkstre. <b>Kad puta nema, procena ne štedi ništa.</b>` });
      return f;
    },
    draw: (f, input) => drawRun(f, input, { mid: (p) => f.g[id(p)] + guess(input, p), low: (p) => `${f.g[id(p)]}+${guess(input, p)}`, chip: (h) => `${h.k[0]} ${name(h.at)}` }),
  };

  // ---------- dublje ----------
  /** Mali usmereni graf za dva primera sa pogrešnom procenom: mesta, strelice sa cenom i procena uz čvor. */
  const small = (spots, edges, h) => (f) => {
    const m = [], R = 24;
    for (const [a, b, w, [dx, dy] = [0, -10]] of edges) {
      const [x1, y1] = spots[a], [x2, y2] = spots[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      m.push(mark.link("e" + a + b, x1 + ux * (R + 2), y1 + uy * (R + 2), x2 - ux * (R + 5), y2 - uy * (R + 5), { arrow: true, state: f.on?.includes(a + b) ? f.look ?? "active" : "idle" }));
      m.push(strong("w" + a + b, (x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, String(w), { anchor: "middle", size: 16 }));
    }
    for (const [v, [x, y]] of Object.entries(spots)) {
      m.push(mark.cell("n" + v, x - R, y - R, 2 * R, 2 * R, v, { round: true, size: 18, state: f.st?.[v] ?? "idle" }));
      const up = y < 100;
      m.push(label("h" + v, x, up ? y - R - 10 : y + R + 20, `h = ${h[v]}`, { anchor: "middle" }));
    }
    m.push(label("ql", 470, 40, "gomila: g + h"));
    f.heap.forEach((t, i) => m.push(mark.cell("q" + t[0] + t[1], 470, 54 + i * 36, 150, 30, `${t[0]}: ${t[1]}+${h[t[0]]}=${t[1] + h[t[0]]}`, { size: 14, state: i ? "idle" : "active" })));
    if (!f.heap.length) m.push(label("qe", 470, 74, "prazna"));
    m.push(strong("note", 470, 200, f.note));
    return m;
  };
  const over = small({ S: [60, 130], A: [220, 60], B: [220, 200], C: [390, 130] }, [["S", "A", 1], ["S", "B", 2, [0, 26]], ["A", "C", 3], ["B", "C", 1, [0, 26]]], { S: 3, A: 3, B: 5, C: 0 });
  const uneven = small({ S: [60, 200], A: [190, 60], B: [300, 200], C: [420, 60] }, [["S", "A", 1, [-14, 0]], ["A", "B", 1, [16, 0]], ["S", "B", 3, [0, -10]], ["B", "C", 3, [18, 8]]], { S: 5, A: 4, B: 1, C: 0 });
  const WEIGHTS = [[0, "h × 0: Dijkstra"], [1, "h × 1: A*"], [2, "h × 2"], [5, "h × 5"], [null, "samo h: pohlepno"]];
  const figures = {
    "Kad procena preceni": {
      label: "Četiri čvora, a procena za B je 5 umesto 1", height: 256, draw: over,
      frames: () => [
        { st: { S: "active" }, heap: [["S", 0]], note: "procena za B laže", say: "Put preko B košta <code>2 + 1 = 3</code>, a preko A <code>1 + 3 = 4</code>. Ali uz B piše da do C preostaje bar 5, iako preostaje samo 1. Procena <b>precenjuje</b>." },
        { st: { S: "seen", A: "compare", B: "compare" }, on: ["SA", "SB"], heap: [["A", 1], ["B", 2]], note: "B ide na začelje", say: "Izlazi S. Čvor A dobija zbir 4, a B zbir 7. Pravi zbir za B bi bio 3, i bio bi prvi na redu." },
        { st: { S: "seen", A: "active", C: "compare", B: "compare" }, on: ["AC"], heap: [["C", 4], ["B", 2]], note: "C ulazi sa 4", say: "Izlazi A, i preko njega C ulazi u gomilu sa cenom 4. Kod cilja je procena nula, pa je zbir 4 manji od 7." },
        { st: { S: "seen", A: "seen", C: "compare" }, on: ["SA", "AC"], look: "compare", heap: [["B", 2]], note: "vraća 4, a tačno je 3", say: "Izlazi C i pretraga staje sa cenom <b>4</b>. Čvor B je ostao u gomili, i put za 3 niko nije proverio. Jedna laž uz jedan čvor je dovoljna." },
      ],
    },
    "Dopustiva, a nedosledna": {
      label: "Procena nigde ne precenjuje, a čvor se ipak završi prerano", height: 256, draw: uneven,
      frames: () => [
        { st: { S: "active" }, heap: [["S", 0]], note: "procena je dopustiva", say: "Stvarne cene do C su: od A 4, od B 3, od S 5. Nijedna procena nije veća od stvarne, pa je sve <b>dopustivo</b>. Ali od A do B procena padne sa 4 na 1, a korak košta samo 1." },
        { st: { S: "seen", A: "compare", B: "compare" }, on: ["SA", "SB"], heap: [["B", 3], ["A", 1]], note: "B je prvi, sa g = 3", say: "Izlazi S. Čvor B ima zbir 4, a A zbir 5, iako se baš preko A do B stiže jeftinije: <code>1 + 1 = 2</code>." },
        { st: { S: "seen", B: "active", A: "compare", C: "compare" }, on: ["BC"], heap: [["A", 1], ["C", 6]], note: "B završen prerano", say: "Izlazi B sa cenom 3 i zaključa se. C dobija <code>3 + 3 = 6</code>." },
        { st: { S: "seen", B: "compare", A: "active", C: "compare" }, on: ["AB"], look: "compare", heap: [["C", 6]], note: "2 < 3, ali kasno", say: "Izlazi A i vidi da do B vodi put za 2. Kod koji polje završava samo jednom to <b>odbaci</b>, i vrati 6. Tačno je <code>1 + 1 + 3 = 5</code>." },
        { st: { S: "seen", A: "seen", B: "active", C: "found" }, on: ["SA", "AB", "BC"], look: "found", heap: [["B", 2], ["C", 6]], note: "sa ponovnim otvaranjem: 5", say: "Lek je da se B ponovo otvori: vrati se u gomilu sa cenom 2, i C tada dobije 5. Procena koja je dosledna ovo nikad ne traži, a rastojanje po redovima i kolonama je takvo." },
      ],
    },
    "Koliko verovati proceni": {
      label: "Ista mapa, procena pomnožena sa 0, 1, 2 i 5", height: 336,
      frames(input) {
        const c = best(input);
        return WEIGHTS.map(([w, title]) => {
          const run = explore(input, w == null ? byGuess : w ? (g, h) => [g + w * h, h] : byCost, w == null), n = run.order.length;
          return { run, side: [title, `završeno: ${n}`, run.path ? `cena: ${run.cost}` : NO_PATH], say: !run.path ? `${title}: završeno je svih ${n}. Kad puta nema, težina procene ne menja ništa.`
            : w === 0 ? `Procena pomnožena nulom je kao da je nema: ovo je Dijkstra. Završeno je ${cells(n)}, cena je ${run.cost}.`
              : w === 1 ? `Procena uzeta onakva kakva jeste. Završeno je ${cells(n)}, cena je i dalje najmanja, ${run.cost}.`
                : w ? `Procena se računa ${w} puta. Pretraga više žuri ka cilju: završeno je ${n}, a cena je ${run.cost}${run.cost > c ? `, umesto ${c}` : ", ovde i dalje najmanja"}. Garancija je sada slabija: najviše ${w} puta skuplje od najboljeg.`
                  : `Plaćena cena se uopšte ne gleda. Završeno je ${n}, cena je ${run.cost}${run.cost > c ? `, umesto ${c}` : ", ovde slučajno najmanja"}, i garancije više nema nikakve.` };
        });
      },
      draw: (f, input) => [...board(input, { state: (p) => (f.run.path && inList(f.run.path, p) ? "found" : inList(f.run.order, p) ? "seen" : "idle") }), ...side(f.side)],
    },
  };
  const deep = {
    title: "A*: šta sve sme da bude procena", figures,
    article: [
      ["Čemu služi", `
        <p>Za svako traženje <b>jednog</b> cilja u velikom prostoru, kad se o preostalom putu unapred zna bar nešto. Mape i igre su najpoznatije, ali prostor ne mora da bude prostor. Kod slagalice sa pločicama polje je raspored, korak je pomeranje pločice, a procena je zbir udaljenosti pločica od njihovih mesta.</p>
        <p>Algoritam su objavili Peter Hart, Nils Nilsson i Bertram Raphael 1968. godine, radeći na robotu Shakey.</p>`],
      ["Analogija", `
        <p>Traži se izlaz iz nepoznatog grada, a u daljini se vidi toranj pored izlaza. Dijkstra ide svim ulicama redom, kao da toranj ne postoji. Pohlepna pretraga ide pravo ka tornju, i kroz gradilište. A* na svakoj raskrsnici sabere dokle je prešao i koliko još ima do tornja vazdušnom linijom, pa nastavi odande gde je zbir najmanji, makar to značilo povratak na raniju raskrsnicu.</p>`],
      ["Kad procena preceni", `
        <p>Dokaz iz scene „A*“ koristi da procena nije veća od stvarne preostale cene. Evo šta se desi kad jeste, na najmanjem mogućem grafu.</p>`],
      ["Dopustiva, a nedosledna", `
        <p>Ovu zamku je teže primetiti, jer su sve procene poštene kad se gledaju pojedinačno. Smeta tek njihov <b>odnos</b>. Uslov glasi: za svaki korak od a do b, <code>h(a) ≤ cena + h(b)</code>. Ovde je <code>4 ≤ 1 + 1</code> netačno.</p>`],
      ["Kako se dolazi do procene", `
        <p>Pravilo je jedno: <b>olakšaj zadatak</b>, pa izračunaj tačan odgovor na lakši. Ukloni zidove, dozvoli da se pločice preklope, pretpostavi najbolji put svuda. Lakši zadatak nikad nije skuplji od pravog, pa je njegov odgovor dopustiva procena.</p>
        <table><thead><tr><th>kretanje</th><th>procena</th></tr></thead><tbody>
        <tr><td>četiri smera</td><td><code>|Δr| + |Δc|</code>, puta najjeftiniji korak</td></tr>
        <tr><td>osam smerova, svaki korak 1</td><td><code>max(|Δr|, |Δc|)</code>; zbir bi ovde precenio, jer se dijagonalom prelaze oba odjednom</td></tr>
        <tr><td>putevi na karti, cena u kilometrima</td><td>vazdušna linija</td></tr>
        <tr><td>putevi na karti, cena u minutima</td><td>vazdušna linija podeljena <b>najvećom</b> dozvoljenom brzinom na celoj mreži, a ne prosečnom</td></tr>
        <tr><td>dve dopustive procene</td><td>veća od njih; i ona je dopustiva</td></tr></tbody></table>
        <p>Procena nula je uvek dopustiva, i daje Dijkstru.</p>`],
      ["Koliko verovati proceni", `
        <p>Između Dijkstre i pohlepne pretrage postoji ceo klizač: <code>f = g + w · h</code>. Za <code>w</code> veće od 1 odgovor više nije sigurno najbolji, ali može da bude skuplji najviše <code>w</code> puta. Kad je mapa ogromna, a put „dovoljno dobar“ odgovara, to je pošten dogovor. Ispod je mapa iz unosa.</p>`],
      ["Prednosti i mane", `
        <ul><li><b>Dobija:</b> jedan cilj, otvoren prostor, procena blizu stvarne cene.</li>
        <li><b>Ne dobija:</b> više ciljeva odjednom (procena mora da bude najmanja među njima, pa oslabi), lavirint, nedostižan cilj.</li>
        <li><b>Memorija</b> je i dalje najveća granica: sve viđeno se pamti. Za prostore kao što je slagalica koristi se IDA*, koji isti zbir spoji sa ${concept("iterativno-produbljivanje", "iterativnim produbljivanjem")} i pamti samo trenutni put.</li></ul>`],
      ["Veze sa drugim algoritmima", `
        <p>${page("algorithms/bfs/index.html", "Breadth-first search")} je dovoljan kad svi koraci koštaju isto i mapa je mala. ${DIJKSTRA} je A* bez procene, i pravi izbor kad treba cena do <b>svih</b> mesta. ${page("algorithms/bellman_ford/index.html", "Bellman-Ford")} ostaje za negativne cene, koje ni A* ne podnosi. Zadaci na mreži polja su skupljeni u pojmu ${concept("kretanje-po-mrezi", "Kretanje po mreži")}.</p>`],
    ],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const BIG = 1000000;
  const compare = {
    nLabel: "broj polja na mapi",
    layouts: [["otvoreno", "ista cena, petina zidova"], ["teren", "cene od 1 do 9, petina zidova"], ["lavirint", "lavirint bez krugova"], ["nema", "zazidan cilj"]],
    race: [100, 10000, BIG],
    benchNote: "Medijana 9 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta. Nanosekunde važe za ovaj računar; bitni su odnosi. Vreme je prosek po pretrazi, za više slučajnih parova start i cilj udaljenih bar pola stranice mape. Pohlepna pretraga je u merenju iako joj odgovor ne mora da bude tačan.",
    verdictTitle: "Izabrano: A*",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), whole = (x) => num(Math.round(x)), ms = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const [o, t, l, z] = ["otvoreno", "teren", "lavirint", "nema"].map((k) => at(bench[k], BIG));
      const times = (a, b) => (Math.abs(a / b - 1) < 0.05 ? "praktično jednak Dijkstri" : a >= b ? `${r(a / b)} puta brži od Dijkstre` : `${r(b / a)} puta sporiji od Dijkstre`);
      return `<p>Na mapi od milion polja, prosečno po pretrazi:</p>
        <table><thead><tr><th>mapa</th><th>Dijkstra</th><th>pohlepno</th><th>A*</th><th>završeno: Dijkstra</th><th>završeno: A*</th><th>pohlepna cena prema najmanjoj</th></tr></thead><tbody>
        ${[["ista cena", o], ["cene 1–9", t], ["lavirint", l], ["zazidan cilj", z]].map(([k, b]) => `<tr><td>${k}</td><td>${ms(b.dijkstra)}</td><td>${ms(b.greedy)}</td><td>${ms(b.astar)}</td><td>${b.dijkstra_polja ? whole(b.dijkstra_polja) : "sva dostupna"}</td><td>${b.astar_polja ? whole(b.astar_polja) : "sva dostupna"}</td><td>${b.greedy_cena ? `${r((b.greedy_cena / b.astar_cena) * 100 - 100)} % više` : "–"}</td></tr>`).join("")}</tbody></table>
        <p>A* je izabran jer je tačan koliko i Dijkstra, nikad ne završi više polja, a tamo gde je procena dobra dobitak je veliki: na mapi sa istom cenom je ${times(o.dijkstra, o.astar)}.</p>
        <ul><li><b>Gde dobitak skoro nestane, skup teren:</b> kad polja koštaju od 1 do 9, procena računa sa 1 po koraku i jako potceni. A* je tada ${times(t.dijkstra, t.astar)}, jer završi ${whole((t.astar_polja / t.dijkstra_polja) * 100)} % istih polja.</li>
        <li><b>Gde ne pomaže, lavirint i zazidan cilj:</b> u lavirintu je ${times(l.dijkstra, l.astar)}, a kad puta nema ${times(z.dijkstra, z.astar)}. Broj polja je isti ili skoro isti, a svako nosi i procenu.</li>
        <li><b>Pohlepna je najbrža tamo gde puta ima</b>, ali na skupom terenu nađe put koji je u proseku ${whole((t.greedy_cena / t.astar_cena) * 100 - 100)} % skuplji. U lavirintu je put jedan, pa ne može da pogreši, i tamo je dobar izbor.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Uporedi prvi i drugi raspored. Algoritam je isti, mapa je iste veličine, i zidova je isto. Razlikuje se samo koliko je procena blizu istine. Kad svi koraci koštaju 1, procena greši samo zbog zidova. Kad koštaju od 1 do 9, i najjeftiniji put plaća mnogo više od 1 po koraku, pa je <code>h</code> mali deo zbira i A* se ponaša skoro kao Dijkstra.</p>
        <p>To je najvažnija poruka stranice: <b>A* nije brz sam po sebi</b>. Brza je dobra procena.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>Dijkstra</th><th>samo procena</th><th>A*</th></tr></thead><tbody>
        <tr><td>dijagonalni koraci</td><td>još četiri suseda</td><td>susedi i procena</td><td>susedi i procena; stara bi precenila i dala pogrešan odgovor</td></tr>
        <tr><td>najbliži od pet izlaza</td><td>samo uslov za kraj</td><td>procena do najbližeg</td><td>najmanja od pet procena, ili Dijkstra</td></tr>
        <tr><td>cena do svih polja</td><td>izbaci uslov za kraj</td><td>ne može</td><td>ne vredi, procena nema čemu da služi</td></tr>
        <tr><td>polje koje ne košta ništa</td><td>ništa, osim oznake za zid</td><td>isto</td><td>procena više ne važi; mora da bude nula ili pametnija</td></tr>
        <tr><td>treba i sam put</td><td colspan="3">niz „odakle se stiglo“, upisan pri svakoj popravci, pa čitanje unazad od cilja</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka ga nema. Paket <code>pathfinding</code> ima funkciju <a href="https://docs.rs/pathfinding/latest/pathfinding/directed/astar/fn.astar.html">astar</a>, kojoj se predaju susedi, procena i uslov za kraj, a <code>petgraph</code> ima <a href="https://docs.rs/petgraph/latest/petgraph/algo/astar/fn.astar.html">svoju</a>. Nijedna nije merena ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pretraga sa oba kraja.</b> Dva talasa koji se sretnu na sredini. Za korake iste cene je objašnjena u pojmu ${concept("dvosmerna-pretraga-u-sirinu", "Dvosmerna pretraga u širinu")}. Sa cenama je uslov za kraj osetljiviji: prvo polje na kom se talasi sretnu ne mora da bude na najboljem putu.</li>
        <li><b>Procena sa ponderom i IDA*.</b> Varijante iste ideje, u tabu „Dublje“.</li>
        <li><b>Priprema mape unapred.</b> Kad se na istoj mapi pita milion puta, vredi unapred izračunati udaljenosti do nekoliko izabranih mesta i iz njih praviti bolju procenu. To je drugi zadatak: ovde se svaka pretraga plaća iz početka.</li></ul>`],
    ],
  };

  LC.start({
    title: "A* search", group: "Graphs", strict: true,
    summary: "Najjeftiniji put do jednog cilja: Dijkstra koji plaćenoj ceni doda i najmanje što još preostaje, pa polja na pogrešnoj strani ne dira.",
    input: {
      fields: [{ id: "map", label: "mapa", size: 68 }],
      presets: [
        { label: "Blato i džep ispred cilja", values: { map: ".........../....###..../.S.55#..C../....5#...../..........." } },
        { label: "Prazna mapa: svi zbirovi isti", values: { map: "........../.S......../........../........C./.........." } },
        { label: "Sve je skupo: procena je slaba", values: { map: "444444444/4S4444444/444444444/444444C44/444444444" } },
        { label: "Lavirint: cilj je blizu, put nije", values: { map: "S#...#.../.#.#.#.#./.#.#.#.#./...#...#C" } },
        { label: "Nema puta", values: { map: "......#../.S....#.C/......#../......#.." } },
      ],
      parse({ map }) {
        const rows = map.split(/[/\n]+/).map((s) => s.trim()).filter(Boolean);
        if (!rows.length || rows.length > 6 || rows[0].length < 2 || rows[0].length > 11) throw new Error("Za prikaz treba 1 do 6 redova i 2 do 11 kolona; redovi se razdvajaju sa „/“.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("Svi redovi moraju da budu iste dužine.");
        const bad = map.match(/[^.#SCsc1-9/\s]/);
        if (bad) throw new Error(`„${bad[0]}“: dozvoljeno je „.“ (cena 1), cifra od 1 do 9, „#“ (zid), S i C.`);
        const find = (x) => rows.flatMap((r, i) => [...r.toUpperCase()].flatMap((y, j) => (y === x ? [[i, j]] : [])));
        const [s, g] = [find("S"), find("C")];
        if (s.length !== 1 || g.length !== 1) throw new Error("Mapa mora da ima tačno jedno S (start) i jedno C (cilj).");
        return { map: rows.map((r) => [...r.toUpperCase()].map((x) => (x === "#" ? 0 : /\d/.test(x) ? Number(x) : 1))), start: s[0], goal: g[0] };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajne mape, od otvorenih do skoro zazidanih.
      random(rnd) {
        const rows = 1 + Math.floor(rnd() * 6), cols = 2 + Math.floor(rnd() * 10), walls = rnd() * 0.45, spread = rnd() < 0.5 ? 1 : 9;
        const map = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < walls ? 0 : 1 + Math.floor(rnd() * spread))));
        const pick = () => [Math.floor(rnd() * rows), Math.floor(rnd() * cols)], start = pick();
        let goal = pick();
        while (same(start, goal)) goal = pick();
        map[start[0]][start[1]] = map[goal[0]][goal[1]] = 1;
        return { map, start, goal };
      },
      // Pohlepna sme da promaši cenu naviše, ali mora da nađe put tačno kad on postoji.
      valid(input, ans, scene) {
        const c = best(input);
        return scene.file === "greedy" ? (c == null ? ans === NO_PATH : typeof ans === "number" && ans >= c) : ans === answerOf(c);
      },
    },
    scenes: [task, dijkstra, greedy, astar],
    deep,
    compare,
  });
})();
