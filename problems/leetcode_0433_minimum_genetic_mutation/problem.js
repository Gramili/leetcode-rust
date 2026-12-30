// Minimum Genetic Mutation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const steps = (n) => `${n} ${plural(n, "mutacija", "mutacije", "mutacija")}`;
  const stepsAcc = (n) => `${n} ${plural(n, "mutaciju", "mutacije", "mutacija")}`;
  const genes = (n) => `${n} ${plural(n, "gen", "gena", "gena")}`;
  const list = (gs) => gs.map(code).join(", ");

  // ---------- graf gena ----------
  // Čvor 0 je početni gen, zatim redom spisak. Cilj kog na spisku nema dobija poslednje mesto i nijednu granu.
  const MAX_BANK = 8, MAX_ROWS = 4, MAX_COLS = 6, LEN = 8, CW = 78, CH = 26, ROW = 50, TOP = 40;
  const apart = (a, b) => [...a].filter((c, i) => c !== b[i]).length;
  const near = (a, b) => apart(a, b) === 1;
  const cache = new WeakMap();
  /** Graf, broj mutacija od početka i mesta na crtežu: kolona je broj mutacija, a nedostižni su u poslednjoj koloni. */
  function build(input) {
    if (cache.has(input)) return cache.get(input);
    const { start, end, bank } = input, nodes = [start, ...bank.filter((g) => g !== start)], missing = !nodes.includes(end);
    if (missing) nodes.push(end);
    const n = nodes.length, goal = nodes.indexOf(end), inGraph = (i) => !(missing && i === goal);
    const adj = nodes.map((a, i) => nodes.flatMap((b, j) => (inGraph(i) && inGraph(j) && near(a, b) ? [j] : [])));
    const dist = Array(n).fill(-1), order = [0]; dist[0] = 0;
    for (const u of order) for (const w of adj[u]) if (dist[w] < 0) { dist[w] = dist[u] + 1; order.push(w); }
    const far = Math.max(...dist), col = dist.map((d) => (d < 0 ? far + 1 : d)), cols = Math.max(...col) + 1;
    if (cols > MAX_COLS) throw new Error(`za prikaz najviše ${MAX_COLS} kolona, a ovde je lanac duži.`);
    const byCol = [], row = Array(n).fill(0);
    for (let c = 0; c < cols; c++) {
      const members = nodes.map((_, i) => i).filter((i) => col[i] === c);
      const key = (i) => { const prev = adj[i].filter((j) => col[j] === c - 1); return prev.length ? prev.reduce((s, j) => s + row[j], 0) / prev.length : 99; };
      members.sort((a, b) => key(a) - key(b) || a - b).forEach((i, r) => (row[i] = r));
      byCol.push(members);
    }
    if (byCol.some((m) => m.length > MAX_ROWS)) throw new Error(`za prikaz najviše ${MAX_ROWS} gena na istom broju mutacija.`);
    const step = cols > 1 ? Math.min(150, (W - 60 - CW) / (cols - 1)) : 0, left = (W - (cols - 1) * step - CW) / 2;
    const x = (i) => left + col[i] * step, y = (i) => TOP + (row[i] + (MAX_ROWS - byCol[col[i]].length) / 2) * ROW;
    const edges = [], lanes = {};
    for (let a = 0; a < n; a++) for (const b of adj[a]) if (a < b) edges.push({ a, b, lane: col[a] === col[b] ? (lanes[col[a]] = (lanes[col[a]] ?? 0) + 1) : 0 });
    const g = { nodes, n, goal, missing, adj, dist, col, cols, byCol, x, y, edges };
    cache.set(input, g);
    return g;
  }
  const chain = (parent, i) => { const out = [i]; while (parent[out[0]] != null) out.unshift(parent[out[0]]); return out; };
  const pairsOf = (path) => new Set(path.slice(1).map((w, k) => [path[k], w].sort((p, q) => p - q).join("_")));

  /** `node(i)` vraća { state, sub }, a `edge(a, b)` { state, to }; `to` je kraj na kom je strelica. */
  function drawGraph(g, node, edge) {
    const m = g.byCol.map((ids, c) => mark.text(`h${c}`, g.x(ids[0]) + CW / 2, 20, ids.every((i) => g.dist[i] < 0) ? "bez puta" : c === 0 ? "početak" : steps(c), { anchor: "middle", cls: "label", size: 13 }));
    for (const { a, b, lane } of g.edges) {
      const o = edge(a, b), key = `e${a}_${b}`;
      if (g.col[a] !== g.col[b]) {
        const [l, r] = g.col[a] < g.col[b] ? [a, b] : [b, a], p = [g.x(l) + CW, g.y(l) + CH / 2], q = [g.x(r), g.y(r) + CH / 2];
        m.push(mark.link(key, ...(o.to === l ? [...q, ...p] : [...p, ...q]), { state: o.state, arrow: o.to != null }));
      } else {
        // Ista kolona: grana ide spolja, desno od gena, da ne preseče one između.
        const right = g.x(a) + CW, out = right + 4 + 5 * lane, ya = g.y(a) + CH / 2, yb = g.y(b) + CH / 2;
        m.push(mark.link(key + "a", right, ya, out, ya, { state: o.state }), mark.link(key + "b", out, ya, out, yb, { state: o.state }), mark.link(key + "c", out, yb, right, yb, { state: o.state }));
      }
    }
    for (let i = 0; i < g.n; i++) {
      const o = node(i), sub = [i === g.goal ? "cilj" : "", o.sub ?? ""].filter((t) => t !== "").join(" · ");
      m.push(mark.cell(`n${i}`, g.x(i), g.y(i), CW, CH, g.nodes[i], { size: 14, state: g.missing && i === g.goal ? "ghost" : o.state, sub: sub || undefined }));
    }
    return m;
  }
  /** Izgled scena sa jednim talasom: broj mutacija ispod gena i strelica od roditelja. */
  function wave(f) {
    const onPath = pairsOf(f.path ?? []);
    return [(i) => ({ state: f.path?.includes(i) ? "found" : i === f.at ? "active" : f.hits?.includes(i) ? "found" : f.dist[i] != null ? "seen" : f.look?.includes(i) ? "compare" : "idle", sub: f.dist[i] }),
      (a, b) => { const child = f.parent[b] === a ? b : f.parent[a] === b ? a : null; return onPath.has(`${a}_${b}`) ? { state: "found", to: child } : child == null ? {} : { state: f.hits?.includes(child) && f.parent[child] === f.at ? "active" : "seen", to: child }; }];
  }
  const note = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const BELOW = TOP + MAX_ROWS * ROW + 24;
  /** Red gena ispod grafa. */
  const strip = (key, y, name, ids, g, look = () => ({})) => [note(key + "_n", 20, y + 18, name, { size: 13 }), ...ids.map((i, k) => mark.cell(key + k, 116 + k * 70, y, 66, 26, g.nodes[i], { size: 12, ...look(i, k) }))];
  const trivial = "Početak je već cilj, pa nije potrebna nijedna mutacija. Spisak se i ne gleda, jer se u početni gen ne prelazi.";
  /** Posle poslednjeg koraka: isti tekst za sve scene sa jednim talasom. */
  const verdictOf = (g, path) => (path.length ? `Odgovor je <b>${path.length - 1}</b>: ${path.map((i) => code(g.nodes[i])).join(" → ")}.` : "Odgovor je <b>−1</b>.");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Od gena do gena, slovo po slovo", height: 330,
    lead: "Gen je niz od osam slova iz azbuke A, C, G, T. Jedna mutacija menja jedno slovo, a gen koji nastane mora da bude na spisku. Koliko je najmanje mutacija od početnog do ciljnog gena?",
    frames(input) {
      const g = build(input), f = [], dist = {}, parent = {}, { start, end } = input;
      const snap = (o) => f.push({ dist: { ...dist }, parent: { ...parent }, ...o });
      snap({ say: `Svaki gen je jedna tačka, a crta spaja dva gena koja se razlikuju u tačno jednom slovu. Najmanji broj mutacija je tada najkraći put u ${concept("graf", "grafu")}.` });
      const d = apart(start, end);
      dist[0] = 0;
      if (!d) { snap({ done: true, path: [0], answer: 0, say: `${trivial} Odgovor je <b>0</b>.` }); return f; }
      const missing = [...start].map((c, i) => [c, end[i], i + 1]).filter(([a, b]) => a !== b).map(([a, b, i]) => `${i}. (${a} → ${b})`);
      snap({ cmp: true, say: `Početak i cilj se razlikuju na ${d} ${plural(d, "mestu", "mesta", "mesta")}: ${missing.join(", ")}. Sa manje mutacija od toga sigurno ne može, jer svaka menja samo jedno slovo. Ali <b>više može da zatreba</b>, jer usputni geni moraju da budu na spisku.` });
      if (g.missing) { snap({ cmp: true, done: true, answer: -1, say: `Cilja ${code(end)} nema na spisku, pa ne sme da nastane nijednom mutacijom. Odgovor je <b>−1</b>, ma kako blizu bio.` }); return f; }
      for (let k = 1; k < g.cols && g.dist[g.byCol[k][0]] >= 0; k++) {
        const layer = g.byCol[k];
        for (const i of layer) { dist[i] = k; parent[i] = g.adj[i].find((u) => g.dist[u] === k - 1); }
        snap({ hits: layer, say: `Za ${stepsAcc(k)} se stiže do ${list(layer.map((i) => g.nodes[i]))}.${layer.includes(g.goal) ? " Tu je i cilj." : ""}` });
        if (layer.includes(g.goal)) break;
      }
      const path = dist[g.goal] != null ? chain(parent, g.goal) : [], lost = g.nodes.map((_, i) => i).filter((i) => g.dist[i] < 0);
      snap({ done: true, path, cmp: !path.length, answer: path.length - 1, say: path.length ? `${verdictOf(g, path)}${path.length - 1 > d ? ` To je više od ${d} razlika između početka i cilja: neko slovo je moralo da se promeni i dvaput, jer kraćeg puta kroz spisak nema.` : ""}${lost.length ? ` Do gena ${list(lost.map((i) => g.nodes[i]))} se ne stiže nikako.` : ""}` : `Cilj ${code(end)} jeste na spisku, ali nijedan lanac mutacija ne vodi do njega. Odgovor je <b>−1</b>.` });
      return f;
    },
    draw(f, input) {
      const g = build(input), letters = (key, y, name, gene, other) => [note(key, 170, y + 18, name, { anchor: "end", size: 13 }), ...[...gene].map((c, i) => mark.cell(key + i, 186 + i * 40, y, 36, 26, c, { size: 15, state: c !== other[i] ? "compare" : "idle" }))];
      return [...drawGraph(g, ...wave(f)), ...(f.cmp ? [...letters("s", BELOW + 2, "početak", input.start, input.end), ...letters("t", BELOW + 34, "cilj", input.end, input.start), ...(f.done ? [note("v", 530, BELOW + 52, g.missing ? "cilja nema na spisku" : "do cilja nema puta")] : [])] : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Od ${code("AACCGGTT")} do ${code("AAACGGTA")} sa spiskom ${code("AACCGGTA, AACCGCTA, AAACGGTA")} treba 2 mutacije: prvo se promeni poslednje slovo, pa treće. Oba gena koja tako nastanu su na spisku.</p>
        <p>Broje se <b>mutacije</b>, a ne geni. Kad puta nema, odgovor je −1.</p>`],
      ["Isti zadatak kao Word Ladder", `
        <p>U zadatku ${problem("0127", "word_ladder", "", "Word Ladder")} su reči umesto gena i 26 slova umesto četiri. Razlike su dve: tamo se broje reči, pa je odgovor za jedan veći, a kad puta nema, vraća se 0.</p>
        <p>Pravi zaokret je u veličini. Tamo rečnik ima do 5.000 reči, a ovde je na spisku najviše 10 gena. Što je tamo bilo pametno, ovde ume da bude čist trošak.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Svaki gen ima tačno 8 slova iz azbuke A, C, G, T.</li>
        <li>Na spisku je od 0 do 10 gena.</li>
        <li>Početni gen je ispravan i kad ga na spisku nema.</li></ul>
        <p>Da li početak i cilj smeju da budu isti nije izričito rečeno. Rešenja ovde za to vraćaju 0: ne treba nijedna mutacija, pa spisak nije važan.</p>`],
      ["Zamke", `
        <ul><li><b>Broj različitih slova nije odgovor.</b> On je samo donja granica. Usputni geni moraju da budu na spisku, pa put ume da bude i duži.</li>
        <li><b>Cilj mora da bude na spisku.</b> Kad ga nema, odgovor je −1 i kad je na jedno slovo od početka.</li>
        <li><b>Najbliži cilju nije uvek pravi put.</b> Gen koji je od svih najsličniji cilju može da bude slepa ulica.</li></ul>`],
    ],
  };

  // ---------- 1. poređenje sa spiskom ----------
  const scan = {
    id: "ceo-spisak", tab: "1. Poređenje sa spiskom", name: "Pretraga u širinu, poređenje sa celim spiskom", file: "bank_scan", technique: ["Breadth-first search"], title: "Ko je na jedno slovo od ovog gena?", height: 330,
    time: "O(m · n²)", space: "O(n)",
    lead: "Obična pretraga u širinu. Gen koji izađe iz reda poredi se slovo po slovo sa svakim genom do kog se još nije stiglo, i svaki sused ulazi u red.",
    pro: "Kratko, bez skupova; za deset gena već dovoljno brzo", con: "Broj poređenja raste sa kvadratom dužine spiska",
    why: [["Prednost", "Uz najviše deset gena je to najviše 55 poređenja."], ["Mana", "Svako poređenje čita svih osam slova oba gena."]],
    frames(input) {
      const g = build(input), f = [], dist = { 0: 0 }, parent = {}, queue = [0]; let left = Array.from({ length: g.missing ? g.n - 2 : g.n - 1 }, (_, i) => i + 1), count = 0, told = false;
      const snap = (o) => f.push({ dist: { ...dist }, parent: { ...parent }, queue: [...queue], count, ...o });
      snap({ hl: ["let mut queue = VecDeque::from([(start_gene.as_str(), 0)]);"], say: `U redu je samo početni gen, sa brojem 0. Na spisku ${plural(left.length, "čeka", "čekaju", "čeka")} ${genes(left.length)}.` });
      if (g.goal === 0) { snap({ path: [0], done: true, answer: 0, hl: ["return 0;"], say: `${trivial} Odgovor je <b>0</b>.` }); return f; }
      while (queue.length) {
        const u = queue.shift(), look = [...left], hits = []; let won = false;
        // Isti redosled kao u kodu: na mesto izbačenog dolazi poslednji.
        for (let i = 0; i < left.length;) { count++; const w = left[i]; if (!near(g.nodes[u], g.nodes[w])) { i++; continue; } const last = left.pop(); if (i < left.length) left[i] = last; hits.push(w); dist[w] = dist[u] + 1; parent[w] = u; if (w === g.goal) { won = true; break; } queue.push(w); }
        snap({ at: u, look, hits, hl: won ? ["return steps + 1;"] : hits.length ? ["let next = left.swap_remove(i);", "queue.push_back((next, steps + 1));"] : ["if !one_apart(gene, left[i]) {"], say: `Iz reda izlazi ${code(g.nodes[u])}. ${look.length ? `Poredi se sa ${won ? "neviđenima redom" : `${plural(look.length, "preostalim", "preostala", "preostalih")} ${look.length}`}. ${hits.length ? `Na jedno slovo ${plural(hits.length, "je", "su", "je")} ${list(hits.map((i) => g.nodes[i]))}.` : "Nijedan nije na jedno slovo."}` : "Neviđenih više nema."}${won ? " Među njima je i cilj, pa pretraga staje." : hits.length && !told ? " Ko uđe u red, odmah izlazi iz spiska neviđenih, pa u red ne može da uđe dvaput." : ""}` });
        if (hits.length) told = true;
        if (won) { snap({ path: chain(parent, g.goal), done: true, answer: dist[g.goal], hl: ["if next == end_gene {"], say: `${verdictOf(g, chain(parent, g.goal))} Red izlazi po rastućem broju mutacija, pa je prvi dolazak do cilja i najkraći. Poređenja: ${count}.` }); return f; }
      }
      snap({ done: true, answer: -1, hl: ["-1"], say: `Red je prazan${g.missing ? ", a cilja na spisku nema" : ", a do cilja se nije stiglo"}. ${verdictOf(g, [])} Poređenja: ${count}.` });
      return f;
    },
    draw: (f, input) => { const g = build(input); return [...drawGraph(g, ...wave(f)), ...strip("q", BELOW + 14, "red", f.queue, g), note("c", 740, BELOW + 60, `poređenja: ${f.count}`, { anchor: "end" }), ...(f.done && f.answer === -1 ? [note("r", 20, BELOW + 60, "puta nema")] : [])]; },
    article: [
      ["Ideja", `<p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} obilazi gene po broju mutacija: prvo sve na jednu, pa sve na dve. Susedi nisu dati, nego se traže. Najprostije je pitati svaki preostali gen da li je na jedno slovo razlike.</p>`],
      ["Zašto je tačno", `<p>U redu su uvek geni sa istim brojem mutacija, ili sa za jedan većim, tim redom. Gen dobije broj kad ga prvi put vidi neko sa najmanjim mogućim brojem. Zato kraćeg puta do njega nema, i prvi dolazak do cilja je odgovor.</p>`],
      ["Kad cilja nema na spisku", `<p>Posebne provere nema: cilj nikad ne može da se nađe među susedima, red se isprazni, i vraća se −1. Cena je što se pre toga obiđe sve do čega se može stići.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n²)</b>, gde je n broj gena na spisku, a m dužina gena, ovde 8. Svaki od n gena se poredi sa najviše n drugih. <b>Memorija, O(n)</b> za spisak i red. Čuvaju se samo pogledi na tekst.</p>`],
      ["Zamke", `<ul><li><b>Indeks posle izbacivanja.</b> ${code("swap_remove")} na prazno mesto stavi poslednji gen, a on još nije proveren. Ako se ${code("i")} i tada poveća, jedan sused se preskoči.</li>
        <li><b>Oznaka tek pri izlasku iz reda.</b> Isti gen bi ušao više puta. Ovde se izbacuje čim uđe.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>Pomoćna funkcija je unutar glavne, da bi se rešenje kopiralo kao celina.</li>
        <li>${code("while let")} vadi parove iz reda dok ih ima. Vidi ${concept("while-let", "while let")} i ${concept("vecdeque", "VecDeque")}.</li>
        <li>${concept("swap-remove", "swap_remove")} izbacuje u O(1), jer redosled spiska nije važan.</li></ul>`],
    ],
  };

  // ---------- 2. sve izmene ----------
  const swap = {
    id: "sve-izmene", tab: "2. Sve izmene", name: "Pretraga u širinu, sve jednoslovne izmene", file: "letter_swap", technique: ["Breadth-first search", "Hash table"], title: "Napravi sve moguće mutacije i pitaj skup", height: 360,
    time: "O(m² · n)", space: "O(n)",
    lead: "Spisak ide u heš skup. Umesto da se gen poredi sa svima, prave se sve njegove mutacije, 4 slova na 8 mesta, i za svaku se pita da li je u skupu.",
    pro: "Broj pitanja po genu je uvek 32, ma koliki bio spisak", con: "Za deset gena je 32 pitanja više od deset poređenja, a svako računa heš",
    why: [["Prednost", "Za spisak od hiljadu gena bi bila pravi izbor umesto poređenja sa svima."], ["Mana", "Za najviše deset gena, koliko zadatak dozvoljava, najsporije u svim merenim rasporedima sa dostižnim ciljem."]],
    frames(input) {
      const g = build(input), f = [], dist = { 0: 0 }, parent = {}, queue = [0], unseen = new Set(input.bank), at = new Map(g.nodes.map((x, i) => [x, i])); let count = 0, told = false;
      const snap = (o) => f.push({ dist: { ...dist }, parent: { ...parent }, queue: [...queue], count, ...o });
      snap({ hl: ["let mut unseen: HashSet<&[u8]> = bank.iter().map(|g| g.as_bytes()).collect();"], say: `Svi geni sa spiska su u skupu neviđenih. Skup na pitanje „da li postoji“ odgovara bez prolaska kroz spisak.` });
      if (g.goal === 0) { snap({ path: [0], done: true, answer: 0, hl: ["return 0;"], say: `${trivial} Odgovor je <b>0</b>.` }); return f; }
      if (g.missing) { snap({ done: true, absent: true, answer: -1, hl: ["return -1; // u cilj ne sme da se pređe, pa pretraga ne treba"], say: `Prvo pitanje je da li je cilj uopšte u skupu. Nije, pa se odmah vraća <b>−1</b>, bez pretrage.` }); return f; }
      while (queue.length) {
        const u = queue.shift(), hits = [], tried = [], gene = g.nodes[u]; let won = false;
        for (let i = 0; i < LEN && !won; i++) for (const c of "ACGT") {
          const x = gene.slice(0, i) + c + gene.slice(i + 1); count++;
          const hit = unseen.has(x); tried.push({ i, c, own: c === gene[i], hit });
          if (!hit) continue;
          unseen.delete(x); const w = at.get(x); if (w === 0) { continue; }
          hits.push(w); dist[w] = dist[u] + 1; parent[w] = u; if (w === g.goal) { won = true; break; } queue.push(w);
        }
        snap({ at: u, hits, tried, hl: won ? ["return steps + 1;"] : hits.length ? ["let Some(next) = unseen.take(&candidate[..]) else {", "queue.push_back((next, steps + 1));"] : ["candidate[i] = letter;"], say: `Izlazi ${code(gene)}${told ? ", i prave se njegove 32 izmene" : ". Za svako mesto se probaju sva četiri slova; na slici su to kolone"}. ${hits.length ? `U skupu ${plural(hits.length, "je", "su", "je")} ${list(hits.map((i) => g.nodes[i]))}.` : "Nijedna mutacija nije u skupu."}${won ? " Poslednja je cilj, pa se ostatak i ne pravi." : told ? "" : ` Jedno slovo u svakoj koloni je ono koje već stoji, pa daje isti gen. To je ${LEN} suvišnih pitanja, ali je kod bez izuzetka kraći.`}` });
        told = true;
        if (won) { const path = chain(parent, g.goal); snap({ path, done: true, answer: dist[g.goal], hl: ["if next == goal {"], say: `${verdictOf(g, path)} Skup je pitan ${count} ${plural(count, "put", "puta", "puta")}, za spisak od ${input.bank.length}.` }); return f; }
      }
      snap({ done: true, answer: -1, hl: ["while let Some((gene, steps)) = queue.pop_front() {"], say: `Red je prazan, a cilj je ostao u skupu neviđenih. ${verdictOf(g, [])} Pitanja skupu: ${count}.` });
      return f;
    },
    draw(f, input) {
      const g = build(input), y = BELOW - 4, grid = f.tried ? f.tried.map((t) => mark.cell(`g${t.i}${t.c}`, 116 + t.i * 32, y + "ACGT".indexOf(t.c) * 19, 28, 17, t.c, { size: 12, state: t.hit ? "found" : t.own ? "active" : "seen" })) : [];
      return [...drawGraph(g, ...wave(f)), ...grid, ...(f.tried ? [note("gn", 20, y + 13, "probano", { size: 13 })] : []), ...f.queue.slice(0, 4).map((i, k) => mark.cell("q" + k, 440 + k * 74, y + 18, 70, 26, g.nodes[i], { size: 12, state: "seen" })), note("qn", 440, y + 8, "red", { size: 13 }), note("c", 440, y + 66, f.absent ? "cilj nije u skupu" : `pitanja skupu: ${f.count}`)];
    },
    article: [
      ["Ideja", `<p>Gen ima 8 mesta i po 3 druga slova na svakom, dakle tačno 24 moguće mutacije, i nijednu više. Kad je spisak dugačak, lakše je napraviti njih 24 i proveriti ih u ${concept("hashset", "skupu")} nego prolaziti ceo spisak.</p>`],
      ["Zašto je tačno", `<p>Svaki gen na jedno slovo razlike je među napravljenima, jer su probana sva mesta i sva slova. Obrnuto, svaki napravljeni koji je u skupu je na spisku i razlikuje se u jednom slovu. Susedi su dakle isti kao u prvom rešenju, a pretraga je ista.</p>`],
      ["Kad se isplati", `<p>Poređenje sa svima košta n po genu, a pravljenje izmena stalno 32 pitanja, od kojih svako računa heš osam slova. Za spisak do deset gena je n uvek manje od 32. Za hiljadu gena je odnos obrnut, i to se u merenju vidi: tamo je ovo rešenje u svakom merenom rasporedu bar dvaput brže od poređenja sa spiskom.</p>`],
      ["Složenost", `<p><b>Vreme, O(m² · n)</b> u proseku: n gena, za svaki 4 · m izmena, i za svaku heš od m slova. Veličina azbuke je stalna. <b>Memorija, O(n)</b>: skup pogleda na postojeće tekstove i jedna radna kopija po genu.</p>`],
      ["Zamke", `<ul><li><b>Slovo se mora vratiti.</b> Bez ${code("candidate[i] = gene[i]")} bi se na sledećem mestu pravili geni sa dve izmene.</li>
        <li><b>Početni gen na spisku.</b> Suvišno pitanje sa istim slovom ga nađe i izbaci iz skupa. Ne bi smetalo ni da ostane: samo bi još jednom prošao kroz red, sa većim brojem.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code('for letter in *b"ACGT"')} ide kroz bajtove po vrednosti. ${code('b"ACGT"')} je referenca na niz od četiri bajta.</li>
        <li>${code("take")} vraća element iz skupa i istovremeno ga izbacuje. Tako u red ide pogled na originalni tekst, a ne na radnu kopiju koja se menja.</li>
        <li>${concept("let-else", "let else")} preskače mutacije koje nisu u skupu.</li></ul>`],
    ],
  };

  // ---------- 3. dvosmerna ----------
  const both = {
    id: "dvosmerna", tab: "3. Dvosmerna", name: "Dvosmerna pretraga u širinu", file: "bidirectional", technique: ["Bidirectional BFS"], title: "Dva talasa, i širi se uvek manji", height: 370,
    time: "O(m · n²)", space: "O(n)",
    lead: "Mutacija može i da se vrati, pa se od cilja može krenuti unazad. Dva talasa se šire jedan prema drugom, i kraj je kad se dodirnu.",
    pro: "Svaki talas ide samo deo puta; kad je cilj odsečen, njegov talas odmah presahne", con: "Uz deset gena talasi nemaju gde da narastu, pa je ušteda mala",
    why: [["Prednost", "Kod velikih spiskova obilazi mnogo manje gena."], ["Mana", "Više vođenja računa: dva talasa, zamena uloga i provera dodira."]],
    frames(input) {
      const g = build(input), f = [], side = {}, dist = {}; let count = 0, told = false, joined = null, total = 0;
      const parent = {};
      let front = [0], back = [], names = ["od početka", "od cilja"], left = [];
      const snap = (o) => f.push({ side: { ...side }, dist: { ...dist }, parent: { ...parent }, front: [...front], back: [...back], names: [...names], count, joined, ...o });
      side[0] = "s"; dist[0] = 0;
      if (g.goal === 0) { snap({ hl: ["if start_gene == end_gene {"], say: "Prvo se porede početak i cilj." }); snap({ path: [0], done: true, answer: 0, hl: ["return 0;"], say: `${trivial} Odgovor je <b>0</b>.` }); return f; }
      if (g.missing) { snap({ hl: ["let mut left: Vec<&str> = bank.iter().map(String::as_str).collect();"], say: "Talas od početka je spreman. Za drugi talas treba naći cilj na spisku." }); snap({ done: true, answer: -1, hl: ["let Some(goal) = left.iter().position(|&g| g == end_gene) else {", "return -1;"], say: `Cilja ${code(input.end)} na spisku nema, pa drugi talas nema odakle da krene. Odgovor je <b>−1</b>.` }); return f; }
      left = g.nodes.map((_, i) => i).filter((i) => i !== 0 && i !== g.goal); back = [g.goal]; side[g.goal] = "t"; dist[g.goal] = 0;
      snap({ hl: ["let mut back = vec![left.swap_remove(goal)];", "let mut front = vec![start_gene.as_str()];"], say: `Jedan talas kreće od početka, a drugi od cilja. Oba imaju po jedan gen. Neviđenih je ${left.length}.` });
      while (front.length && back.length) {
        let swapped = false;
        if (front.length > back.length) { [front, back] = [back, front]; names.reverse(); swapped = true; }
        total++;
        const next = [], from = [...front], mine = side[front[0]];
        for (const u of from) {
          for (const o of back) { count++; if (near(g.nodes[u], g.nodes[o])) { joined = [u, o]; break; } }
          if (joined) break;
          for (const w of [...left]) { count++; if (near(g.nodes[u], g.nodes[w])) { left = left.filter((z) => z !== w); next.push(w); side[w] = mine; dist[w] = dist[u] + 1; parent[w] = u; } }
        }
        const who = `${swapped ? "Drugi talas je sada manji, pa se uloge menjaju. " : ""}Širi se talas <b>${names[0]}</b>, ${genes(from.length)}: ${list(from.map((i) => g.nodes[i]))}.`;
        if (joined) {
          const half = (i) => chain(parent, i), [s, t] = side[joined[0]] === "s" ? joined : [joined[1], joined[0]], path = [...half(s), ...half(t).reverse()];
          snap({ at: joined[0], hits: [joined[1]], hl: ["if back.iter().any(|other| one_apart(gene, other)) {", "return steps;"], say: `${who} ${code(g.nodes[joined[0]])} i ${code(g.nodes[joined[1]])} iz drugog talasa se razlikuju u jednom slovu: talasi su se dodirnuli.` });
          snap({ path, done: true, answer: total, hl: ["steps += 1;"], say: `${verdictOf(g, path)} Svako širenje je jedna mutacija, pa je njihov broj ujedno i dužina puta. Poređenja: ${count}.` });
          return f;
        }
        front = next;
        snap({ hits: next, from, hl: ["next.push(left.swap_remove(i));", "front = next;"], say: `${who} Dodira sa drugim nema. ${next.length ? `Nov sloj ${plural(next.length, "je", "su", "je")} ${list(next.map((i) => g.nodes[i]))}.` : "Novih gena nema, i talas je presahnuo."}${told ? "" : " Pre širenja se uvek prvo proverava dodir, jer bi se inače preskočio kraći spoj."}` });
        told = true;
      }
      snap({ done: true, answer: -1, hl: ["while !front.is_empty() && !back.is_empty() {"], say: `Jedan talas nema više kuda, a drugi nije dodirnuo. ${verdictOf(g, [])} Poređenja: ${count}.` });
      return f;
    },
    draw(f, input) {
      const g = build(input), onPath = pairsOf(f.path ?? []), bridge = f.joined ? pairsOf(f.joined) : new Set();
      const node = (i) => ({ state: f.path?.includes(i) ? "found" : i === f.at ? "active" : f.hits?.includes(i) ? "found" : f.side[i] === "s" ? "seen" : f.side[i] === "t" ? "compare" : "idle", sub: f.dist[i] });
      const edge = (a, b) => { const k = `${a}_${b}`, child = f.parent[b] === a ? b : f.parent[a] === b ? a : null; return onPath.has(k) ? { state: "found", to: child } : bridge.has(k) ? { state: "active" } : child == null ? {} : { state: "seen", to: child }; };
      const s = f.names[0] === "od početka" ? f.front : f.back, t = f.names[0] === "od početka" ? f.back : f.front;
      return [...drawGraph(g, node, edge), ...strip("s", BELOW + 6, "od početka", s, g, () => ({ state: "seen" })), ...strip("t", BELOW + 38, "od cilja", t, g, () => ({ state: "compare" })), note("c", 740, BELOW + 92, `poređenja: ${f.count}`, { anchor: "end" }), ...(f.done && f.answer < 0 ? [note("r", 20, BELOW + 92, "dodira nema")] : [])];
    },
    article: [
      ["Ideja", `<p>Ako svaki gen ima oko b suseda, a cilj je na d mutacija, jedan talas obiđe oko b<sup>d</sup> gena. Dva talasa idu svaki do pola, pa zajedno obiđu oko 2 · b<sup>d/2</sup>. Više je na stranici ${concept("dvosmerna-pretraga-u-sirinu", "Bidirectional BFS")}.</p>`],
      ["Zašto sme unazad", `<p>Ako jedna mutacija od gena x daje gen y, ista takva izmena vraća y u x. Usputni geni su na spisku u oba smera, pa je put unazad ispravan. Jedino se početni gen ne nalazi uvek na spisku, i zato talas od cilja ne sme da ga traži među neviđenima, nego u drugom talasu.</p>`],
      ["Zašto je prvi dodir najkraći", `<p>Kad su talasi na udaljenosti a od početka i b od cilja, svi kraći spojevi su već provereni pri ranijim širenjima. Dodir preko još jedne mutacije daje put dužine a + b + 1, a to je tačno broj širenja do tada.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n²)</b> u najgorem slučaju, isto kao prvo rešenje. <b>Memorija, O(n)</b>. Dobitak je u prosečnom slučaju, i to tek kad je spisak dugačak.</p>`],
      ["Zašto ovde nema skupa", `<p>U zadatku ${problem("0127", "word_ladder", "dvosmerna", "Word Ladder")} dvosmerna pretraga pravi sve izmene i pita skupove. Ovde se namerno poredi sa spiskom, da bi se od prvog rešenja razlikovala samo u jednoj stvari: odakle se kreće.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("mem-swap", "mem::swap")} zameni dva talasa bez kopiranja gena; menjaju se samo vlasnici spiskova.</li>
        <li>${code("for gene in front")} troši stari talas, a odmah posle petlje ${code("front = next")} daje promenljivoj novu vrednost. Kompajler to dozvoljava, jer se između ne čita.</li>
        <li>${concept("position", "position")} vraća mesto cilja, i ono odmah služi za izbacivanje iz neviđenih.</li></ul>`],
    ],
  };

  // ---------- 4. dva bita po slovu ----------
  const BITS = { A: "00", C: "01", T: "10", G: "11" };
  const packed = {
    id: "xor", tab: "4. Dva bita po slovu", name: "Gen kao broj, razlika jednim XOR-om", file: "packed_xor", best: true, technique: ["Bit packing", "Breadth-first search", "XOR"], title: "Ceo gen staje u 16 bitova", height: 400,
    time: "O(m · n + n²)", space: "O(n)",
    lead: "Četiri slova su dva bita, pa je gen od osam slova jedan broj od 16 bitova. Da li se dva gena razlikuju u jednom slovu kaže jedan XOR i brojanje jedinica. Red pretrage je sam spisak, podeljen na tri dela.",
    pro: "Poređenje dva gena je pet operacija umesto osam slova, i nema nijedne strukture osim jednog niza", con: "Vezano za malu azbuku i kratke gene; za hiljade gena je i dalje kvadratno",
    why: [["Zašto ovo", "Za spisak do deset gena je važno koliko košta jedno poređenje, a ovde košta najmanje."], ["Kada ne", "Kad spisak ima hiljade gena, treba pretraga koja ne poredi sve sa svima."]],
    frames(input) {
      const g = build(input), f = [], dist = { 0: 0 }, parent = {}, A = g.nodes.map((_, i) => i).filter((i) => !(g.missing && i === g.goal)); let layer = 0, seen = 1, count = 0, told = false;
      const snap = (o) => f.push({ dist: { ...dist }, parent: { ...parent }, A: [...A], layer, seen, count, ...o });
      if (g.goal === 0) { snap({ pack: 0, hl: ["let (start, goal) = (pack(&start_gene), pack(&end_gene));"], say: `Svako slovo postaje dva bita: ${Object.entries(BITS).map(([c, b]) => `${c} je ${b}`).join(", ")}. Početak i cilj daju isti broj.` }); snap({ path: [0], done: true, answer: 0, hl: ["return 0;"], say: `${trivial} Odgovor je <b>0</b>.` }); return f; }
      snap({ pack: 0, hl: ["let bits = gene.bytes().map(|letter| u16::from(letter >> 1 & 3));", "bits.fold(0, |code, two| code << 2 | two)"], say: `Svako slovo postaje dva bita: ${Object.entries(BITS).map(([c, b]) => `${c} je ${b}`).join(", ")}. To nije izmišljena tabela, nego dva bita koja slova već imaju u ASCII kodu. Početak ${code(input.start)} je tako jedan broj.` });
      if (g.missing) { snap({ pack: 0, done: true, absent: true, answer: -1, hl: ["if !genes.contains(&goal) {", "return -1;"], say: `Među brojevima sa spiska nema cilja, pa se odmah vraća <b>−1</b>. Provera je jedan prolaz kroz niz.` }); return f; }
      const far = A.find((i) => i && !near(g.nodes[0], g.nodes[i])), close = A.find((i) => near(g.nodes[0], g.nodes[i]));
      for (const i of [close, far]) if (i != null) snap({ cmp: [0, i], hl: ["((diff | diff >> 1) & 0x5555).count_ones() == 1"], say: `${code(g.nodes[0])} i ${code(g.nodes[i])}: XOR je 00 tamo gde su slova ista. Svaki drugačiji par se svede na jednu jedinicu, i ${plural(apart(g.nodes[0], g.nodes[i]), "ostaje", "ostaju", "ostaje")} ${apart(g.nodes[0], g.nodes[i])}. ${i === close ? "Tačno jedna, dakle susedi su." : "Traži se tačno jedna, pa nisu susedi."}` });
      while (layer < seen) {
        const end = seen, before = layer, found = [];
        for (let at = layer; at < end; at++) for (let i = seen; i < A.length; i++) {
          count++; const u = A[at], w = A[i]; if (!near(g.nodes[u], g.nodes[w])) continue;
          dist[w] = dist[u] + 1; parent[w] = u; found.push(w);
          if (w === g.goal) {
            const path = chain(parent, w);
            snap({ at: u, hits: found, hl: ["return steps;"], say: `Sloj ${plural(end - before, "čini", "čine", "čini")} ${list(A.slice(before, end).map((j) => g.nodes[j]))}. Od ${code(g.nodes[u])} je na jedno slovo baš cilj ${code(g.nodes[w])}.` });
            snap({ path, done: true, answer: dist[w], hl: ["steps += 1;"], say: `${verdictOf(g, path)} Broj slojeva je broj mutacija. Poređenja: ${count}, svako sa nekoliko operacija nad brojevima.` });
            return f;
          }
          [A[i], A[seen]] = [A[seen], A[i]]; seen++;
        }
        layer = end;
        snap({ hits: found, hl: found.length ? ["genes.swap(i, seen);", "seen += 1;"] : ["layer = layer_end;"], say: `Širi se sloj ${list(A.slice(before, end).map((j) => g.nodes[j]))}. ${found.length ? `Na jedno slovo ${plural(found.length, "je", "su", "je")} ${list(found.map((j) => g.nodes[j]))}, i ${plural(found.length, "prelazi", "prelaze", "prelazi")} na kraj viđenog dela.` : "Suseda među neviđenima nema."}${found.length && !told ? " Zamena mesta je i oznaka „viđen“ i ulazak u red, pa poseban red ne treba." : ""}` });
        if (found.length) told = true;
      }
      snap({ done: true, answer: -1, hl: ["while layer < seen {"], say: `Nov sloj je prazan, a cilj je ostao u neviđenom delu. ${verdictOf(g, [])} Poređenja: ${count}.` });
      return f;
    },
    draw(f, input) {
      const g = build(input), y = BELOW + 2, bits = (i) => [...g.nodes[i]].map((c) => BITS[c]);
      const row = (key, yy, name, items, look) => [note(key + "_n", 170, yy + 17, name, { anchor: "end", size: 13 }), ...items.map((t, i) => mark.cell(key + i, 186 + i * 42, yy, 38, 24, t, { size: 13, state: look?.(i) }))];
      const graph = drawGraph(g, ...wave(f));
      if (f.pack != null) return [...graph, ...row("a", y, "slova", [...g.nodes[f.pack]]), ...row("b", y + 30, "bitovi", bits(f.pack), () => (f.done ? "seen" : "active")), ...(f.absent ? [note("abs", 186, y + 86, "cilja među brojevima nema")] : [])];
      if (f.cmp) {
        const [p, q] = f.cmp.map(bits), x = p.map((b, i) => [...b].map((c, k) => (c === q[i][k] ? "0" : "1")).join(""));
        return [...graph, ...row("a", y, g.nodes[f.cmp[0]], p), ...row("b", y + 28, g.nodes[f.cmp[1]], q), ...row("x", y + 60, "XOR", x, (i) => (x[i] === "00" ? "ghost" : "compare")), ...row("o", y + 88, "svedeno", x.map((t) => (t === "00" ? "00" : "01")), (i) => (x[i] === "00" ? "ghost" : "active")), note("sum", 548, y + 105, `jedinica: ${x.filter((t) => t !== "00").length}`)];
      }
      const start = f.layer, k = (i) => 20 + i * 80;
      return [...graph, note("t", 20, y + 12, "niz genes: obrađeni, sloj koji je sledeći, pa neviđeni"), ...f.A.map((i, j) => mark.cell("A" + i, k(j), y + 26, 74, 28, g.nodes[i], { size: 13, sub: j < start ? "obrađen" : j < f.seen ? "sloj" : "neviđen", state: f.path?.includes(i) ? "found" : j < start ? "seen" : j < f.seen ? "active" : "idle" })), note("c", 740, y + 100, `poređenja: ${f.count}`, { anchor: "end" }), ...(f.done && f.answer < 0 ? [note("r", 20, y + 100, "sloj je prazan")] : [])];
    },
    article: [
      ["Ideja", `<p>Azbuka ima četiri slova, pa su za svako dovoljna dva bita. Osam slova je 16 bitova, tačno jedan ${code("u16")}. To je ${concept("pakovanje-u-bite", "pakovanje u bite")}: umesto osam poređenja po slovu, dva gena se porede odjednom.</p>`],
      ["Odakle dva bita", `<p>ASCII kodovi su A = 0100 0001, C = 0100 0011, T = 0101 0100 i G = 0100 0111. Bitovi na mestima 1 i 2 su redom 00, 01, 10 i 11, dakle svako slovo ima svoj par. ${code("letter >> 1 & 3")} ih izdvoji bez ijednog grananja. To važi baš za ova četiri slova; za neku drugu azbuku bi trebala tabela.</p>`],
      ["Zašto XOR pa svođenje", `<p>${concept("xor", "XOR")} daje 00 za ista slova, a za različita 01, 10 ili 11. Broj jedinica u njemu zato nije broj razlika: A i G daju 11, dve jedinice za jedno slovo. ${code("diff | diff >> 1")} na donji bit svakog para upiše da li je u paru bilo išta, a ${code("0x5555")} zadrži samo te donje bitove. Tek tada je broj jedinica broj različitih slova.</p>`],
      ["Red bez reda", `<p>Niz ${code("genes")} je podeljen na obrađene, sloj koji se širi i neviđene. Kad se nađe sused, zameni mesto sa prvim neviđenim, i granica se pomeri za jedan. Obrađeni i sloj zajedno su redosled u kom bi izlazili iz reda, a neviđeni su spisak za poređenje. Sve troje je jedan komad memorije.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n + n²)</b>: pakovanje čita svako slovo jednom, a zatim se porede brojevi. <b>Memorija, O(n)</b>: dva bajta po genu. Za deset gena je to najviše 55 poređenja i 22 bajta.</p>`],
      ["Zamke", `<ul><li><b>${code("count_ones")} odmah nad XOR-om.</b> Par A i G bi se brojao kao dve razlike, i put bi se izgubio.</li>
        <li><b>Stepen dvojke kao provera.</b> Uslov „tačno jedna jedinica“ bez svođenja ima istu grešku.</li>
        <li><b>Zamena usred petlje.</b> Gen koji ustupa mesto je već upoređen sa tekućim, jer je levo od ${code("i")}, pa se ništa ne preskače.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>U Rustu ${code(">>")} vezuje jače od ${code("&")}, a ${code("&")} jače od ${code("|")}, pa ${code("letter >> 1 & 3")} ne traži zagrade.</li>
        <li>${concept("fold", "fold")} gradi broj sleva: pomeri dosadašnje za dva mesta, pa dopiši novi par.</li>
        <li>${code("count_ones()")} je na ovom procesoru jedna instrukcija samo ako je prevođenje za to podešeno; inače je nekoliko sabiranja. Vidi ${concept("trailing-zeros-i-count-ones", "count_ones")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 433, title: "Minimum Genetic Mutation", difficulty: "Srednje", url: "https://leetcode.com/problems/minimum-genetic-mutation/",
    meta: {
      date: "2026-12-30",
      card: "najmanje-koraka",
      summary: "Najmanji broj promena jednog slova od početnog do ciljnog gena, kad svaki usputni gen mora da bude na spisku.",
      topics: ["Bit manipulation", "Graph", "Hash table", "Strings"],
      techniques: ["Bidirectional BFS", "Bit packing", "Breadth-first search", "Hash table", "XOR"],
      structures: ["Graph", "HashSet", "Vec", "VecDeque"],
      rust: ["as_bytes", "Bit shifts", "fold", "let else", "mem::swap", "position", "swap_remove", "trailing_zeros and count_ones", "while let", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "početni", size: 10 }, { id: "e", label: "ciljni", size: 10 }, { id: "b", label: "spisak", size: 56 }],
      presets: [
        { label: "Duži put od broja razlika, slepa ulica", values: { s: "AACCGGTT", e: "AAACGGTA", b: "AACCGCTT, AACCGGTC, AACCGCTA, AAACGGTC, TTACGGTA, AAACGGTA" } },
        { label: "LeetCode 1", values: { s: "AACCGGTT", e: "AACCGGTA", b: "AACCGGTA" } },
        { label: "LeetCode 2", values: { s: "AACCGGTT", e: "AAACGGTA", b: "AACCGGTA, AACCGCTA, AAACGGTA" } },
        { label: "Cilj nije na spisku", values: { s: "AACCGGTT", e: "AACCGGTA", b: "AACCGGTC, AAACGGTT" } },
        { label: "Cilj je na spisku, ali odsečen", values: { s: "AACCGGTT", e: "AAAAGGGG", b: "AACCGGTA, AAAAGGGT, AAAAGGGG, AACCGGGA" } },
        { label: "Početak je već cilj", values: { s: "AACCGGTT", e: "AACCGGTT", b: "AACCGGTA" } },
      ],
      parse(q) {
        const gene = (t, what) => { const x = t.trim().toUpperCase(); if (!/^[ACGT]{8}$/.test(x)) throw new Error(`${what}: „${t.trim()}“ treba da ima tačno 8 slova, samo A, C, G i T.`); return x; };
        const bank = [...new Set(q.b.split(/[\s,;"[\]]+/).filter(Boolean).map((t) => gene(t, "spisak")))];
        if (bank.length > MAX_BANK) throw new Error(`spisak: za prikaz najviše ${MAX_BANK} gena.`);
        const input = { start: gene(q.s, "početni"), end: gene(q.e, "ciljni"), bank };
        build(input);
        return input;
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t);
        for (;;) {
          const places = 2 + r(3), kinds = 2 + r(3), make = () => Array.from("AACCGGTT", (c, i) => (i < places ? "ACGT"[r(kinds)] : c)).join("");
          const bank = [...new Set(Array.from({ length: r(MAX_BANK + 1) }, make))], start = make(), end = rnd() < 0.8 && bank.length ? bank[r(bank.length)] : make(), input = { start, end, bank };
          try { build(input); return input; } catch { /* ne staje na scenu, pa novi pokušaj */ }
        }
      },
      /** Nezavisno od scena: udaljenosti se popravljaju dok ima šta. */
      valid({ start, end, bank }, ans) {
        const d = new Map([[start, 0]]); let changed = true;
        while (changed) { changed = false; for (const a of [...d.keys()]) for (const b of bank) if (near(a, b) && d.get(a) + 1 < (d.get(b) ?? 99)) { d.set(b, d.get(a) + 1); changed = true; } }
        return ans === (d.get(end) ?? -1);
      },
    },
    scenes: [task, scan, swap, both, packed],
    compare: {
      nLabel: "broj gena na spisku", race: [2, 5, 10, 100],
      layouts: [["chain", "lanac, cilj na kraju"], ["dense", "mnogo suseda"], ["apart", "cilj odsečen"], ["absent", "cilj nije na spisku"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugi spisak. <b>Zadatak dozvoljava najviše 10 gena</b>; 100 i 1.000 su izmereni samo da se vidi kako bi prošao duži spisak. U vreme ulazi i oslobađanje ulaza, jednako za sva rešenja, a kod malih spiskova je to velik deo ukupnog.",
      verdictTitle: "Izabrano: gen kao broj, razlika jednim XOR-om",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const t = (q) => (q < 1e3 ? `${num(Math.round(q))} ns` : q < 1e6 ? `${num(Math.round(q / 100) / 10)} µs` : `${num(Math.round(q / 1e5) / 10)} ms`);
        const c = at("chain", 10), d = at("dense", 10), big = at("dense", 1000);
        const names = { bank_scan: "poređenje sa spiskom", letter_swap: "sve izmene", bidirectional: "dvosmerna" }, kinds = { chain: "lanac", dense: "mnogo suseda", apart: "cilj odsečen", absent: "cilj nije na spisku" };
        const lost = (ok) => Object.keys(kinds).flatMap((l) => bench[l].filter((b) => ok(b.n)).flatMap((b) => Object.keys(names).filter((r) => b[r] < b.packed_xor * 0.9).map((r) => `${names[r]}, ${kinds[l]}, za n = ${num(b.n)}: ${t(b[r])} prema ${t(b.packed_xor)}`)));
        const inside = lost((n) => n <= 10), outside = lost((n) => n > 10);
        return `<p>Za najviše deset gena odlučuje cena jednog poređenja, i to što nema pomoćnih struktura. Za lanac od 10 gena treba ${t(c.packed_xor)}, od čega je samo oslobađanje ulaza ${t(c.release)}.</p>
        <ul><li><b>Zašto ne poređenje sa spiskom:</b> isti obilazak, ali svako poređenje čita osam slova. Za lanac od 10 gena je ${t(c.bank_scan)} prema ${t(c.packed_xor)}.</li>
        <li><b>Zašto ne sve izmene:</b> 32 pitanja skupu po genu su više posla od deset poređenja: ${t(c.letter_swap)} prema ${t(c.packed_xor)}. Za 1.000 gena sa mnogo suseda je brže od poređenja sa spiskom ${x(big.bank_scan, big.letter_swap)} puta, ali tolikog spiska u zadatku nema.</li>
        <li><b>Zašto ne dvosmerna:</b> uz deset gena talasi ne stignu da narastu. Lanac od 10: ${t(c.bidirectional)}, a mnogo suseda: ${t(d.bidirectional)} prema ${t(d.packed_xor)}.</li>
        <li><b>Gde izabrano gubi:</b> do 10 gena ${inside.length ? `za više od 10 %: ${inside.join("; ")}` : "ni na jednom merenom ulazu za više od 10 %"}. Van granica zadatka ${outside.length ? outside.join("; ") : "takođe nigde"}.</li></ul>`;
      },
      article: [
        ["Dve odvojene odluke", `
          <p>Sva četiri rešenja su pretraga u širinu. Razlikuju se po tome kako nalaze susede, odakle kreću i kako je gen zapisan:</p>
          <table><thead><tr><th>rešenje</th><th>susedi</th><th>odakle</th><th>gen je</th></tr></thead><tbody>
          <tr><td>poređenje sa spiskom</td><td>poređenje sa neviđenima</td><td>od početka</td><td>tekst</td></tr>
          <tr><td>sve izmene</td><td>32 pitanja skupu</td><td>od početka</td><td>tekst</td></tr>
          <tr><td>dvosmerna</td><td>poređenje sa neviđenima</td><td>sa oba kraja</td><td>tekst</td></tr>
          <tr><td>dva bita po slovu</td><td>poređenje sa neviđenima</td><td>od početka</td><td>broj</td></tr></tbody></table>`],
        ["Zašto je izbor drugačiji nego u zadatku 127", `
          <p>Tamo je izabrana dvosmerna pretraga koja pravi sve izmene, jer rečnik ima do 5.000 reči. Ovde je spisak kraći od broja mogućih izmena jednog gena, pa je poređenje sa svima jeftinije od pravljenja izmena. Odgovor su promenila ograničenja zadatka, a ne ideja.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Desetine stanja:</b> poređenje sa svima, a zapis u bitovima ako je azbuka mala.</li>
          <li><b>Hiljade stanja, malo mogućih izmena:</b> pravljenje izmena i skup.</li>
          <li><b>Hiljade stanja i poznat cilj:</b> dvosmerna pretraga, uz pravljenje izmena.</li>
          <li><b>Treba i sam lanac, a ne samo dužina:</b> uz svako stanje zapamtiti roditelja, kao u zadatku ${problem("0126", "word_ladder_2", "", "Word Ladder II")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga u dubinu sa vraćanjem.</b> Isproba sve lance, i kad je spisak mali prođe, ali prvi nađeni lanac nije najkraći.</li>
          <li><b>Tabela od 65.536 mesta, po jedno za svaki mogući gen.</b> Pitanje „da li je na spisku“ bi bilo jedno čitanje, i prelaza bi bilo 24 po genu. Za hiljade gena bi to bio dobar dodatak uz dva bita po slovu. Za deset gena bi samo čišćenje tabele bilo skuplje od cele pretrage.</li>
          <li><b>A* sa brojem različitih slova.</b> Donja granica je tačna, ali uz deset gena nema šta da uštedi.</li></ul>`],
      ],
    },
  });
})();
