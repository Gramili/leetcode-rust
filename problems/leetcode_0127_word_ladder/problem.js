// Word Ladder: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const wordsOf = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const stepsOf = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const list = (ws) => ws.map(code).join(", ");

  // ---------- graf reči ----------
  // Čvor 0 je početna reč, zatim reči iz rečnika. Ciljna reč koje nema u rečniku dobija poslednje mesto i nijednu granu.
  const MAX_WORDS = 12, MAX_LEN = 5, MAX_ROWS = 5, MAX_COLS = 8, CW = 60, CH = 30, ROW = 54, TOP = 46;
  const oneApart = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && ++d > 1) return false; return d === 1; };
  const cache = new WeakMap();
  /** Graf, udaljenosti od početne reči i mesta na crtežu: kolona je broj koraka, a nedostižne reči su u poslednjoj koloni. */
  function build(input) {
    if (cache.has(input)) return cache.get(input);
    const { begin, end, words } = input;
    const nodes = [begin, ...words.filter((w) => w !== begin)], missing = !words.includes(end);
    if (missing) nodes.push(end);
    const n = nodes.length, goal = nodes.indexOf(end), inGraph = (i) => !(missing && i === goal);
    const adj = nodes.map((a, i) => (inGraph(i) ? nodes.flatMap((b, j) => (inGraph(j) && oneApart(a, b) ? [j] : [])) : []));
    const dist = Array(n).fill(-1), order = [0];
    dist[0] = 0;
    for (const u of order) for (const v of adj[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; order.push(v); }
    const far = Math.max(...dist), col = dist.map((d) => (d < 0 ? far + 1 : d)), cols = Math.max(...col) + 1;
    if (cols > MAX_COLS) throw new Error(`za prikaz najviše ${MAX_COLS} kolona; ovde je najkraći put predug.`);
    const byCol = [], row = Array(n).fill(0);
    for (let c = 0; c < cols; c++) {
      const members = nodes.map((_, i) => i).filter((i) => col[i] === c);
      const key = (i) => { const prev = adj[i].filter((j) => col[j] === c - 1); return prev.length ? prev.reduce((s, j) => s + row[j], 0) / prev.length : 99; };
      members.sort((a, b) => key(a) - key(b) || (nodes[a] < nodes[b] ? -1 : 1));
      members.forEach((i, r) => (row[i] = r));
      byCol.push(members);
    }
    if (byCol.some((m) => m.length > MAX_ROWS)) throw new Error(`za prikaz najviše ${MAX_ROWS} reči u istoj koloni.`);
    const step = cols > 1 ? Math.min(118, (W - 40 - CW) / (cols - 1)) : 0, left = (W - (cols - 1) * step - CW) / 2;
    const x = (i) => left + col[i] * step, y = (i) => TOP + (row[i] + (MAX_ROWS - byCol[col[i]].length) / 2) * ROW;
    const edges = [], lanes = {};
    for (let a = 0; a < n; a++) for (const b of adj[a]) if (a < b) edges.push({ a, b, lane: col[a] === col[b] ? (lanes[col[a]] = (lanes[col[a]] ?? 0) + 1) : 0 });
    const g = { nodes, n, goal, missing, adj, dist, col, cols, byCol, x, y, edges };
    cache.set(input, g);
    return g;
  }
  /** Reči od početne do v, preko zapamćenih roditelja. */
  const chain = (parent, v) => { const out = [v]; while (parent[out[0]] != null) out.unshift(parent[out[0]]); return out; };
  const pairsOf = (path) => new Set(path.slice(1).map((v, k) => [path[k], v].sort((p, q) => p - q).join("_")));
  /**
   * Graf na sceni. `node(i)` vraća { state, sub }, a `edge(a, b)` { state, to }; `to` je kraj grane na kom je strelica.
   * Grana između reči u istoj koloni ide spolja, desno od njih, da ne preseče reč između.
   */
  function drawGraph(g, { node = () => ({}), edge = () => ({}) } = {}) {
    const m = [];
    g.byCol.forEach((ids, c) => m.push(mark.text(`h${c}`, g.x(ids[0]) + CW / 2, 22, ids.every((i) => g.dist[i] < 0) ? "nedostižne" : c === 0 ? "početak" : stepsOf(c), { anchor: "middle", cls: "label", size: 13 })));
    for (const { a, b, lane } of g.edges) {
      const o = edge(a, b) || {}, key = `e${a}_${b}`;
      if (g.col[a] !== g.col[b]) {
        const [l, r] = g.col[a] < g.col[b] ? [a, b] : [b, a];
        let pts = [g.x(l) + CW, g.y(l) + CH / 2, g.x(r), g.y(r) + CH / 2];
        if (o.to === l) pts = [pts[2], pts[3], pts[0], pts[1]];
        m.push(mark.link(key, ...pts, { state: o.state, arrow: o.to != null }));
      } else {
        const out = Math.min(W - 2, g.x(a) + CW + 4 + 6 * lane), ya = g.y(a) + CH / 2, yb = g.y(b) + CH / 2;
        m.push(mark.link(key + "a", g.x(a) + CW, ya, out, ya, { state: o.state }), mark.link(key + "b", out, ya, out, yb, { state: o.state }), mark.link(key + "c", out, yb, g.x(b) + CW, yb, { state: o.state }));
      }
    }
    for (let i = 0; i < g.n; i++) {
      const o = node(i) || {}, sub = i === g.goal ? (o.sub != null ? `cilj · ${o.sub}` : "cilj") : o.sub;
      m.push(mark.cell(`n${i}`, g.x(i), g.y(i), CW, CH, g.nodes[i], { size: 15, state: g.missing && i === g.goal ? "ghost" : o.state, sub }));
    }
    return m;
  }
  /** Red polja ispod grafa; isti `key` za istu reč, pa se polje pomera kad se red pomeri. */
  function strip(key, y, label, ids, g, look = () => ({})) {
    const left = 30, step = ids.length > 1 ? Math.min(64, (W - 60 - 54) / (ids.length - 1)) : 64;
    return [mark.text(`l${key}`, left, y - 10, label, { cls: "label", size: 14 }), ...ids.map((i, k) => mark.cell(`${key}${i}`, left + k * step, y, 54, CH, g.nodes[i], { size: 14, ...look(i, k) }))];
  }
  const note = (key, y, text) => mark.text(key, 30, y, text, { cls: "label", size: 14 });
  /** Izgled koji dele scene sa jednim talasom: koraci ispod reči, strelica od roditelja ka detetu. */
  function waveLook(f) {
    const onPath = pairsOf(f.path);
    return {
      node: (i) => ({ state: f.path.includes(i) ? "found" : i === f.at ? "active" : f.hits.includes(i) ? "found" : f.look.includes(i) ? "compare" : f.steps[i] != null ? "seen" : "idle", sub: f.steps[i] }),
      edge: (a, b) => {
        const child = f.parent[b] === a ? b : f.parent[a] === b ? a : null;
        if (onPath.has(`${a}_${b}`)) return { state: "found", to: child };
        if (child == null) return {};
        return { state: f.hits.includes(child) && f.parent[child] === f.at ? "active" : "seen", to: child };
      },
    };
  }
  const done = (g, steps, parent) => (steps[g.goal] != null ? chain(parent, g.goal) : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Lestvica reči", height: 330,
    lead: "Od početne reči treba stići do ciljne, menjajući jedno slovo po korak. Svaka reč na putu, osim početne, mora da bude u rečniku. Koliko reči ima najkraći takav niz, računajući i početnu i ciljnu?",
    frames(input) {
      const g = build(input), f = [], { begin, end } = input, steps = {}, parent = {};
      const snap = (o) => f.push({ steps: { ...steps }, parent: { ...parent }, path: [], hits: [], look: [], ...o });
      snap({ say: `Reči su čvorovi, a grana spaja dve reči koje se razlikuju u tačno jednom slovu. Tako zadatak postaje pitanje o ${concept("graf", "grafu")}: koliko grana ima najkraći put od ${code(begin)} do ${code(end)}?` });
      snap({ at: 0, say: `Početna reč ${code(begin)} ${input.words.includes(begin) ? "je i u rečniku, ali to ništa ne menja: ona se ionako ne broji kao novi korak." : "nije u rečniku, i ne mora da bude. Uslov važi samo za reči u koje se prelazi."} Kolone su poređane po broju koraka od nje.` });
      if (g.missing) {
        snap({ done: true, answer: 0, say: `Ciljne reči ${code(end)} nema u rečniku, pa se u nju ne može preći ni iz jedne reči. Odgovor je 0, bez ikakve pretrage.` });
        return f;
      }
      steps[0] = 1;
      const far = Math.max(...g.dist);
      for (let d = 1; d <= far; d++) {
        const layer = g.byCol[d];
        for (const v of layer) { steps[v] = d + 1; parent[v] = g.adj[v].find((u) => g.dist[u] === d - 1); }
        snap({ hits: layer, say: `Za ${stepsOf(d)} stiže se do ${layer.length === 1 ? "reči" : "reči"} ${list(layer.map((i) => g.nodes[i]))}. Broj ispod reči je dužina niza do nje, zajedno sa početnom.${layer.includes(g.goal) ? " Tu je i cilj." : ""}` });
        if (layer.includes(g.goal)) break;
      }
      const path = done(g, steps, parent);
      const dead = g.nodes.map((_, i) => i).filter((i) => g.dist[i] < 0);
      snap({ done: true, path, answer: path.length, say: path.length ? `Najkraći niz je ${list(path.map((i) => g.nodes[i]))}: ${wordsOf(path.length)}, i to je odgovor. Broje se reči, a ne koraci, pa je odgovor za jedan veći od broja promena.${dead.length ? ` Reči ${list(dead.map((i) => g.nodes[i]))} se ne mogu dostići ni na koji način.` : ""}` : `Cilj ${code(end)} je u rečniku, ali nijedan niz promena ne vodi do njega. Odgovor je 0.` });
      return f;
    },
    draw: (f, input) => drawGraph(build(input), waveLook(f)),
    article: [
      ["Šta se traži", `
        <p>Data je početna reč, ciljna reč i rečnik. U jednom koraku se menja tačno jedno slovo, a reč koja tako nastane mora da postoji u rečniku. Traži se <b>broj reči</b> u najkraćem nizu, zajedno sa početnom i ciljnom, ili 0 ako niza nema.</p>
        <p>Za ${code("hit")} i ${code("cog")} sa rečnikom ${code("hot, dot, dog, lot, log, cog")} najkraći niz je ${code("hit → hot → dot → dog → cog")}, dakle 5 reči i 4 koraka.</p>`],
      ["Zadatak je u stvari graf", `
        <p>Reči su čvorovi, a dve reči su povezane ako se razlikuju u jednom slovu. Veza važi u oba smera, i sve veze su jednako „duge“. U takvom ${concept("graf", "grafu")} najkraći put nalazi ${concept("pretraga-u-sirinu", "pretraga u širinu")}: prvo se obiđu sve reči na jedan korak, pa sve na dva, i prvi dolazak do cilja je i najkraći.</p>
        <p>Teškoća nije u pretrazi, nego u tome što graf nije dat. Grane treba otkriti, a za to postoje bar tri načina: porediti reči dve po dve, menjati slova i proveravati rečnik, ili unapred razvrstati reči po obrascima kao ${code("h*t")}. Četvrto rešenje uz to pretragu pušta sa oba kraja.</p>`],
      ["Zamke", `
        <ul><li><b>Početna reč ne mora da bude u rečniku.</b> Ciljna mora: ako je nema, odgovor je odmah 0.</li>
        <li><b>Broje se reči, ne koraci.</b> Niz ${code("a → c")} ima 2 reči i 1 korak; odgovor je 2.</li>
        <li><b>Prvi sused nije uvek dobar izbor.</b> Reč ${code("hat")} u prvom primeru je na jedan korak od početne, ali vodi u slepu ulicu. Pohlepno biranje „najsličnije reči cilju“ ne daje najkraći put.</li>
        <li><b>Posećene reči se moraju pamtiti.</b> Bez toga se pretraga vrti u krug, jer je svaka veza dvosmerna: ${code("hot → dot → hot → …")}.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči imaju od 1 do 10 slova, sva mala engleska, i sve su iste dužine.</li><li>Rečnik ima od 1 do 5.000 reči, bez ponavljanja.</li><li>Početna i ciljna reč se razlikuju.</li></ul>
        <p>Za ovu stranu je rečnik ograničen na ${MAX_WORDS} reči od najviše ${MAX_LEN} slova, da bi graf stao na scenu. Merenja ispod koriste pune veličine.</p>`],
      ["Srodni zadaci", `
        <p><a href="../leetcode_0126_word_ladder_2/index.html">126</a> traži isti graf, ali umesto dužine vraća <b>sve</b> najkraće nizove. Udaljenost u neotežanom grafu kroz red čekanja računaju i <a href="../leetcode_0102_level_order/index.html">102</a> (nivoi stabla) i <a href="../leetcode_0111_min_depth/index.html">111</a> (najbliži list).</p>`],
    ],
  };

  // ---------- 1. poređenje sa svima ----------
  const scan = {
    id: "poredjenje-parova", tab: "1. Svaka sa svakom", name: "Poređenje sa svim neposećenim", file: "pairwise_scan", title: "Ko je od ostalih na jedno slovo?", height: 430,
    time: "O(m · n²)", space: "O(n)",
    lead: "Obična pretraga u širinu, a susedi se nalaze grubo: reč koja izađe iz reda poredi se slovo po slovo sa svakom rečju do koje se još nije stiglo.",
    pro: "Nema heširanja ni pomoćnih tabela; za mali rečnik ili retke susede je najbrže", con: "Za gust rečnik od 5.000 reči svaka reč iz reda poredi se sa hiljadama drugih",
    why: [["Prednost", "Poređenje staje na drugoj razlici, pa je jedno poređenje vrlo jeftino."], ["Mana", "Broj poređenja raste sa kvadratom veličine rečnika."]],
    frames(input) {
      const g = build(input), f = [], steps = { 0: 1 }, parent = {}, queue = [0];
      const left = input.words.map((w) => g.nodes.indexOf(w)).filter((i) => i !== 0);
      let count = 0;
      const snap = (o) => f.push({ steps: { ...steps }, parent: { ...parent }, queue: [...queue], count, path: [], hits: [], look: [], ...o });
      if (g.missing) {
        snap({ done: true, answer: 0, hl: ["if !left.contains(&end) {"], say: `Pre pretrage se proverava da li je cilj ${code(input.end)} u rečniku. Nije, pa je odgovor 0.` });
        return f;
      }
      snap({ hl: ["let mut queue = VecDeque::from([(begin, 1)]);"], say: `Cilj je u rečniku, pa pretraga može da počne. U redu je početna reč sa brojem 1: niz koji se završava njom ima jednu reč. Spisak ${code("left")} drži ${wordsOf(left.length)} iz rečnika${input.words.includes(input.begin) ? ", sve osim početne" : ""}.` });
      let first = true, reached = false;
      while (queue.length && !reached) {
        const u = queue.shift(), look = [], hits = [], before = left.length;
        for (let i = 0; i < left.length;) {
          count++;
          if (!oneApart(g.nodes[u], g.nodes[left[i]])) { look.push(left[i]); i++; continue; }
          const v = left[i];
          left[i] = left[left.length - 1];
          left.pop();
          hits.push(v); steps[v] = steps[u] + 1; parent[v] = u;
          if (v === g.goal) { reached = true; break; }
          queue.push(v);
        }
        const what = hits.length ? `${hits.length === 1 ? "Sused je" : "Susedi su"} ${list(hits.map((i) => g.nodes[i]))}` : "Nijedna nije sused";
        snap({ at: u, look, hits, hl: reached ? ["return steps + 1;"] : hits.length ? ["let next = left.swap_remove(i);", "queue.push_back((next, steps + 1));"] : ["if !one_apart(word, left[i]) {"],
          say: `${first ? `Iz reda izlazi ${code(g.nodes[u])} i poredi se sa svih ${wordsOf(before)} iz ${code("left")}, slovo po slovo.` : `Izlazi ${code(g.nodes[u])}; ${plural(before, "ostala je", "ostale su", "ostalo je")} ${wordsOf(before)} za poređenje.`} ${what}.${reached ? ` Među njima je i cilj, pa se odmah vraća ${steps[g.goal]}: ne treba čekati da sused izađe iz reda, jer nijedan kasniji dolazak ne može biti kraći.` : hits.length ? ` Izlaze iz ${code("left")} i ulaze u red sa brojem ${steps[u] + 1}.${first ? ` ${code("swap_remove")} na njihovo mesto stavlja poslednju reč, pa se indeks tada ne povećava.` : ""}` : ""}` });
        first = false;
      }
      const path = done(g, steps, parent);
      snap({ done: true, path, answer: path.length, hl: reached ? ["return steps + 1;"] : ["while let Some((word, steps)) = queue.pop_front() {"], say: path.length ? `Odgovor je ${path.length}: ${list(path.map((i) => g.nodes[i]))}. Ukupno je bilo ${count} poređenja reči.` : `Red je prazan, a cilj nije dostignut: odgovor je 0. Bilo je ${count} poređenja.` });
      return f;
    },
    draw(f, input) {
      const g = build(input);
      return [...drawGraph(g, waveLook(f)), ...strip("q", 344, "red: izlazi se levo", f.queue, g), note("cnt", 418, `poređenja reči: ${f.count}`)];
    },
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} ne mora da zna ceo graf unapred. Dovoljno je da za reč koja izađe iz reda ume da nabroji susede. Ovde se to radi najprostije: tekuća reč se poredi sa svakom rečju do koje se još nije stiglo, i svaka koja se razlikuje u jednom slovu je sused.</p>
        <p>Spisak ${code("left")} je istovremeno i oznaka „neposećeno“: reč iz njega izlazi čim uđe u red, pa se nikad ne poredi dvaput sa istom rečju iz reda, niti dvaput ulazi u red.</p>`],
      ["Zašto je tačno", `
        <p>Red čuva redosled po broju koraka: prvo izlaze sve reči na udaljenosti 1, pa sve na 2, i tako dalje. Reč dobija broj kad je prvi put viđena, a tada je viđena iz reči sa najmanjim mogućim brojem, pa je i njen broj najmanji mogući.</p>
        <p>Zato se cilj može vratiti već kad se nađe kao sused, a ne tek kad izađe iz reda. Svaki drugi put do njega prolazi kroz reč koja izlazi kasnije, dakle nije kraći.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n²)</b>, gde je n broj reči, a m njihova dužina. Svaka reč iz reda poredi se sa najviše n reči, a jedno poređenje čita najviše m slova. Za 5.000 reči to je do 12,5 miliona poređenja, jer se spisak ${code("left")} smanjuje.</p>
        <p>U praksi poređenje staje na drugoj razlici, obično posle jednog ili dva slova. Kad je put kratak i reči iz reda malo, kao u retkom rečniku, rešenje je gotovo pre nego što bi druga uopšte napravila svoje tabele.</p>
        <p><b>Memorija, O(n)</b>: spisak pogleda na reči i red. Same reči se ne kopiraju.</p>`],
      ["Zamke", `
        <ul><li><b>${code("swap_remove")} menja redosled.</b> Na mesto izbačene reči dolazi poslednja, i ona još nije proverena. Zato se indeks ne povećava posle izbacivanja. Sa ${code("i += 1")} bi ta reč bila preskočena.</li>
        <li><b>${code("remove(i)")} umesto ${code("swap_remove(i)")}</b> je tačno, ali pomera ceo ostatak niza, pa i samo izbacivanje postaje O(n).</li>
        <li><b>Početna reč u rečniku.</b> Mora odmah da izađe iz ${code("left")}. Od same sebe se razlikuje u nula slova, ali je sused svojim susedima, pa bi se kasnije vratila u red sa većim brojem. Odgovor bi i dalje bio tačan, ali bi se ista reč obrađivala dvaput.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as_bytes()")} daje pogled na slova kao bajtove. Reči su samo mala engleska slova, pa je bajt isto što i slovo, a poređenje bajtova je najjeftinije moguće.</li>
        <li>Pomoćna funkcija ${code("one_apart")} je unutar glavne, da bi ceo kod mogao da se nalepi u LeetCode. Petlja izlazi čim razlika postane 2. Vidi ${concept("zip", "zip")}.</li>
        <li>Red je ${concept("vecdeque", "VecDeque")} parova (reč, broj reči do nje). Broj putuje uz reč, pa nije potreban poseban niz udaljenosti.</li>
        <li>Izbacivanje radi ${concept("swap-remove", "swap_remove")}, u O(1).</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad je rečnik mali, ili kad reči imaju mnogo slova pa je suseda malo i put se brzo nađe. Merenje ispod pokazuje da je za rečnik od deset reči ovo rešenje višestruko brže od svih ostalih: nema nijednog heša, nijednog zauzimanja memorije osim spiska i reda.</p>`],
    ],
  };

  // ---------- 2. zamena slova ----------
  const swap = {
    id: "zamena-slova", tab: "2. Zamena slova", name: "Zamena svakog slova sa a–z", file: "letter_swap", title: "Isprobaj sva slova na svakom mestu", height: 450,
    time: "O(m² · n)", space: "O(m · n)",
    lead: "Rečnik ide u heš skup. Susede reči nalazi tako što na svakom mestu redom upiše a, b, …, z i pita skup da li takva reč postoji.",
    pro: "Broj pokušaja ne zavisi od veličine rečnika, nego samo od dužine reči", con: "Uvek 26 · m pitanja po reči, i svako hešira celu reč",
    why: [["Prednost", "Za gust rečnik od 5.000 reči je višestruko brže od poređenja sa svima."], ["Mana", "Za rečnik od deset reči je dvadesetak puta sporije, a u retkom rasporedu i sedamdesetak, jer heširanje košta više od samog poređenja."]],
    frames(input) {
      const g = build(input), f = [], steps = { 0: 1 }, parent = {}, queue = [0];
      const unseen = new Set(input.words.map((w) => g.nodes.indexOf(w))), byWord = new Map(g.nodes.map((w, i) => [w, i]));
      let probes = 0;
      const snap = (o) => f.push({ steps: { ...steps }, parent: { ...parent }, queue: [...queue], probes, path: [], hits: [], look: [], ...o });
      if (g.missing) {
        snap({ done: true, answer: 0, hl: ["if !unseen.contains(end) {"], say: `Skup reči iz rečnika ne sadrži ${code(input.end)}, pa je odgovor 0.` });
        return f;
      }
      unseen.delete(0);
      snap({ hl: ["unseen.remove(begin_word.as_bytes());"], say: `Svih ${wordsOf(input.words.length)} iz rečnika je u skupu ${code("unseen")}.${input.words.includes(input.begin) ? ` Početna reč je među njima, pa se izbacuje, da je zamena slova ne bi vratila u red.` : ` Početne reči u njemu nema, pa izbacivanje ne menja ništa.`}` });
      let first = true, reached = false;
      while (queue.length && !reached) {
        const u = queue.shift(), word = g.nodes[u], hits = [];
        for (let i = 0; i < word.length && !reached; i++) {
          const found = [];
          for (let c = 0; c < 26 && !reached; c++) {
            probes++;
            const v = byWord.get(word.slice(0, i) + String.fromCharCode(97 + c) + word.slice(i + 1));
            if (v == null || !unseen.has(v)) continue;
            unseen.delete(v); found.push(v); hits.push(v); steps[v] = steps[u] + 1; parent[v] = u;
            if (v === g.goal) reached = true; else queue.push(v);
          }
          if (first) {
            const mask = word.slice(0, i) + "?" + word.slice(i + 1);
            snap({ at: u, hits: [...found], mask, hl: found.length ? ["let Some(next) = unseen.take(&buf[..]) else {", ...(reached ? ["return steps + 1;"] : ["queue.push_back((next, steps + 1));"])] : ["for c in b'a'..=b'z' {"],
              say: `${i === 0 ? `Iz reda izlazi ${code(word)}. ` : ""}Mesto ${i + 1}: ${code(mask)} sa svih 26 slova. ${found.length ? `U skupu ${found.length === 1 ? "je" : "su"} ${list(found.map((k) => g.nodes[k]))}; ${code("take")} ${found.length === 1 ? "je vadi" : "ih vadi"} iz skupa i ${reached ? "među njima je cilj." : `${found.length === 1 ? "ona ulazi" : "ulaze"} u red.`}` : i === 0 ? "Nijedna od tih reči nije u skupu, a i sama polazna reč je iz njega već izbačena." : "Nijedna nije u skupu."}` });
          }
        }
        if (!first) snap({ at: u, hits, hl: hits.length ? ["let Some(next) = unseen.take(&buf[..]) else {"] : ["for i in 0..buf.len() {"], say: `Izlazi ${code(word)}: ${word.length} · 26 = ${word.length * 26} pitanja skupu. ${hits.length ? `Nove reči: ${list(hits.map((k) => g.nodes[k]))}.` : "Nijedne nove reči."}${reached ? " Među njima je cilj." : ""}` });
        first = false;
      }
      const path = done(g, steps, parent);
      snap({ done: true, path, answer: path.length, hl: reached ? ["return steps + 1;"] : ["while let Some((word, steps)) = queue.pop_front() {"], say: path.length ? `Odgovor je ${path.length}: ${list(path.map((i) => g.nodes[i]))}. Skup je pitan ${probes} puta, bez obzira na to koliko je reči u rečniku.` : `Red je prazan, odgovor je 0. Skup je pitan ${probes} puta.` });
      return f;
    },
    draw(f, input) {
      const g = build(input);
      return [...drawGraph(g, waveLook(f)), ...strip("q", 344, "red: izlazi se levo", f.queue, g),
        note("cnt", 418, `pitanja skupu: ${f.probes}`), ...(f.mask ? [mark.text("mask", W - 30, 418, `kandidati: ${f.mask.replace("?", "a")}, ${f.mask.replace("?", "b")}, …, ${f.mask.replace("?", "z")}`, { anchor: "end", cls: "label", size: 14 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se pita „koje su od ovih reči na jedno slovo od mene“, pita se obrnuto: „koje reči na jedno slovo od mene postoje u rečniku“. Takvih kandidata ima tačno 25 · m, za svaku dužinu reči m, i svi se mogu napraviti na licu mesta. Rečnik u ${concept("hashset", "HashSet")} odgovara na svako pitanje u proseku za O(1).</p>`],
      ["Zašto je tačno", `
        <p>Svaka reč na jedno slovo od tekuće dobija se zamenom tačno jednog slova, pa je među kandidatima. Obrnuto, kandidat koji je u skupu je u rečniku i razlikuje se u jednom slovu. Dakle, nabrojani su tačno susedi, i ostatak je ista ${concept("pretraga-u-sirinu", "pretraga u širinu")} kao u prvom rešenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n).</b> Svaka reč izađe iz reda najviše jednom i napravi 26 · m kandidata, a heširanje kandidata čita m slova. Za 5.000 reči od 10 slova to je do 1,3 miliona pitanja, nezavisno od toga koliko je rečnik gust.</p>
        <p>Ista cena se plaća i kad suseda nema. Zato je kod malog rečnika ovo rešenje sporije od prvog: deset poređenja je jeftinije od 26 · m heširanja.</p>
        <p><b>Memorija, O(m · n)</b> za skup, ako se računaju i reči. Ovde skup drži samo poglede na postojeće reči, pa se slova ne kopiraju.</p>`],
      ["Zamke", `
        <ul><li><b>Slovo se mora vratiti.</b> Posle isprobavanja mesta i, u ${code("buf")} je ${code("z")}. Bez ${code("buf[i] = old")} bi se na sledećem mestu menjala pogrešna reč.</li>
        <li><b>Početna reč u skupu.</b> Zamena slova sobom (${code("c == old")}) daje baš tekuću reč. Za reči iz reda to ne smeta, jer su već izbačene, ali početna to nije ako se na početku ne izbaci.</li>
        <li><b>Brisanje tek pri izlasku iz reda.</b> Ako se reč obeleži tek kad izađe, može ući u red više puta, i posao raste.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Skup je ${code("HashSet<&[u8]>")}, a pita se sa ${code("&buf[..]")}, koji je privremen niz. To radi jer ${code("&[u8]")} ume da se pozajmi kao ${code("[u8]")}, pa skup ne traži ključ istog tipa.</li>
        <li>${code("take")} vraća reč iz skupa i izbacuje je. To je provera i oznaka „posećeno“ u jednom heširanju, a vraćeni pogled živi koliko i rečnik, pa može u red.</li>
        <li>${concept("let-else", "let else")} preskače kandidate kojih nema, bez dodatnog uvlačenja.</li>
        <li>Jedan ${code("buf")} služi za sve kandidate, pa se memorija zauzima jednom.</li></ul>`],
      ["Gde je ovo pravi izbor", `
        <p>Kad je skup mogućih promena mali i poznat, a skup postojećih stanja veliki. Isti obrazac se koristi za ispravljanje kucanja (sve reči na jednu izmenu od pogrešne), i uopšte kad je lakše nabrojati susede nego ih tražiti.</p>`],
    ],
  };

  // ---------- 3. kante po obrascu ----------
  const buckets = {
    id: "kante", tab: "3. Kante po obrascu", name: "Kante po obrascu h*t", file: "wildcard_buckets", title: "Susedi dele obrazac sa zvezdicom", height: 500,
    time: "O(m² · n)", space: "O(m² · n)",
    lead: "Svaka reč se unapred stavi u m kanti, po jednu za svako mesto: hot ide u *ot, h*t i ho*. Dve reči su susedi tačno kad dele kantu, pa se susedi čitaju iz kanti.",
    pro: "Ne zavisi od veličine azbuke; kanta daje samo prave susede", con: "Pravi m · n ključeva unapred, i svaki je nov niz u memoriji",
    why: [["Prednost", "Kad je azbuka velika (Unicode, celi brojevi), zamena „svih slova“ nije moguća, a kante rade."], ["Mana", "Za retke susede je i 30 puta sporije od zamene slova, jer se kante prave i za reči do kojih se nikad ne stigne."]],
    frames(input) {
      const g = build(input), f = [], steps = { 0: 1 }, parent = {}, queue = [0], seen = new Set([0]);
      const pattern = (w, i) => w.slice(0, i) + "*" + w.slice(i + 1);
      const ids = input.words.map((w) => g.nodes.indexOf(w)), kanta = new Map();
      for (const v of ids) for (let i = 0; i < g.nodes[v].length; i++) { const p = pattern(g.nodes[v], i); if (!kanta.has(p)) kanta.set(p, []); kanta.get(p).push(v); }
      let reads = 0;
      const snap = (o) => f.push({ steps: { ...steps }, parent: { ...parent }, queue: [...queue], reads, rows: [], path: [], hits: [], look: [], ...o });
      if (g.missing) {
        snap({ done: true, answer: 0, hl: ["if !words.contains(&end) {"], say: `Cilja ${code(input.end)} nema u rečniku, pa se ni kante ne prave. Odgovor je 0.` });
        return f;
      }
      const shared = [...kanta].filter(([, m]) => m.length > 1);
      snap({ rows: shared.slice(0, 5).map(([p, m]) => ({ t: `${p}: ${m.map((i) => g.nodes[i]).join(", ")}` })), hl: ["buckets.entry(pattern(w, i)).or_default().push(w);"], say: `Pre pretrage se svaka reč rečnika upisuje u ${g.nodes[0].length} ${plural(g.nodes[0].length, "kantu", "kante", "kanti")}. Ukupno je ${kanta.size} kanti, a ${shared.length} ${plural(shared.length, "ima", "imaju", "ima")} više od jedne reči; ispod ${shared.length > 5 ? "je prvih pet" : shared.length === 1 ? "je ta jedna" : "su sve"}. Samo takve kante daju grane.` });
      let first = true, reached = false;
      while (queue.length && !reached) {
        const u = queue.shift(), word = g.nodes[u], hits = [], rows = [];
        for (let i = 0; i < word.length && !reached; i++) {
          const p = pattern(word, i), group = kanta.get(p);
          if (!group) { rows.push({ t: `${p}: nema je ili je već ispražnjena`, dim: true }); continue; }
          kanta.delete(p);
          const fresh = [];
          for (const v of group) {
            reads++;
            if (seen.has(v)) continue;
            seen.add(v); fresh.push(v); hits.push(v); steps[v] = steps[u] + 1; parent[v] = u;
            if (v === g.goal) { reached = true; break; } else queue.push(v);
          }
          rows.push({ t: `${p}: ${group.map((v) => g.nodes[v]).join(", ")}${fresh.length ? `  → novo: ${fresh.map((v) => g.nodes[v]).join(", ")}` : ""}` });
        }
        snap({ at: u, hits, rows, hl: reached ? ["return steps + 1;"] : hits.length ? ["let Some(group) = buckets.remove(&pattern(word, i)) else {", "queue.push_back((next, steps + 1));"] : ["let Some(group) = buckets.remove(&pattern(word, i)) else {"],
          say: `${first ? `Iz reda izlazi ${code(word)}. Njegovi obrasci su ključevi kanti, a sve reči iz tih kanti su mu susedi.` : `Izlazi ${code(word)}.`} ${hits.length ? `Nove reči: ${list(hits.map((v) => g.nodes[v]))}.` : "Nijedne nove reči."}${first ? " Pročitana kanta se briše: sve njene reči su sada u redu ili već viđene, pa drugi put ne bi dala ništa." : ""}${reached ? " Među njima je cilj." : ""}` });
        first = false;
      }
      const path = done(g, steps, parent);
      snap({ done: true, path, answer: path.length, hl: reached ? ["return steps + 1;"] : ["while let Some((word, steps)) = queue.pop_front() {"], say: path.length ? `Odgovor je ${path.length}: ${list(path.map((i) => g.nodes[i]))}. Iz kanti je pročitano ${reads} reči.` : `Red je prazan, odgovor je 0. Iz kanti je pročitano ${reads} reči.` });
      return f;
    },
    draw(f, input) {
      const g = build(input);
      return [...drawGraph(g, waveLook(f)), ...strip("q", 344, "red: izlazi se levo", f.queue, g),
        note("cnt", 404, `reči pročitanih iz kanti: ${f.reads}`), ...f.rows.map((r, k) => mark.text(`r${k}`, 30, 428 + k * 16, r.t, { size: 13, state: r.dim ? "dim" : undefined }))];
    },
    article: [
      ["Ideja", `
        <p>Reči ${code("hot")} i ${code("hit")} se razlikuju na drugom mestu. Ako se to mesto zameni zvezdicom, obe postaju ${code("h*t")}. To važi uopšte: dve reči su na jedno slovo razlike tačno kad imaju isti obrazac za neko mesto. Obrazac je ${concept("kanonski-oblik", "kanonski oblik")} za grupu reči koje se razlikuju samo na tom mestu.</p>
        <p>Zato se reči unapred razvrstaju u ${concept("hashmap", "HashMap")} od obrasca do spiska reči. Tehnika je opisana na stranici ${concept("kante-po-obrascu", "Kante po obrascu")}.</p>`],
      ["Zašto je tačno", `
        <p>Ako se ${code("a")} i ${code("b")} razlikuju samo na mestu i, obrazac na mestu i im je isti, pa su u istoj kanti. Obrnuto, reči iz iste kante se poklapaju svuda osim možda na jednom mestu. Pošto su sve reči u rečniku različite, razlikuju se baš tamo.</p>
        <p>Brisanje pročitane kante ne gubi grane: u trenutku čitanja svaka reč iz kante dobija svoj najmanji broj, ili ga je već imala.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n).</b> Pravi se m · n obrazaca, svaki od m slova. Pretraga zatim pročita svaku kantu najviše jednom, a zbir veličina svih kanti je m · n.</p>
        <p>Bez brisanja kante bi gust rečnik postao kvadratan: u kanti ${code("*ot")} od stotinu reči svaka bi je čitala ponovo.</p>
        <p><b>Memorija, O(m² · n)</b>: m · n ključeva od po m slova, plus spiskovi.</p>`],
      ["Zašto je ipak sporo", `
        <p>Kante se prave za ceo rečnik, iako pretraga često stigne do cilja posle nekoliko desetina reči. Svaki ključ je nov ${code("Vec<u8>")}, pa je to m · n zauzimanja memorije: za 5.000 reči od 10 slova, 50.000. Zamena slova ne pravi ništa unapred i plaća samo reči koje zaista izađu iz reda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("entry(…).or_default().push(w)")} dodaje reč u kantu i pravi kantu ako je nema, sa jednim heširanjem. Vidi ${concept("entry", "entry")} i ${concept("or-default", "or_default")}.</li>
        <li>${code("buckets.remove")} vraća ceo spisak i briše ga iz mape, pa se kroz spisak prolazi kao vlasnik, bez kopiranja.</li>
        <li>${code("seen.insert")} vraća ${code("false")} ako je reč već bila tu, pa je provera i upis jedan poziv.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <ul><li>Kad je azbuka velika ili nepoznata, pa „sva slova“ ne mogu da se nabroje.</li>
        <li>Kad se nad istim rečnikom postavlja mnogo pitanja: kante se naprave jednom, a svako pitanje ih samo čita (tada se ne brišu, nego se pamti šta je viđeno).</li></ul>`],
    ],
  };

  // ---------- 4. dvosmerna pretraga ----------
  const both = {
    id: "dvosmerna", tab: "4. Dvosmerna", name: "Dvosmerna pretraga u širinu", file: "bidirectional", title: "Dva talasa koji se sreću", height: 480, best: true, technique: ["Bidirectional BFS"],
    time: "O(m² · n)", space: "O(n)",
    lead: "Pretraga kreće i od početne i od ciljne reči. U svakom krugu se za jedan korak širi manji od dva talasa, a kraj je kad neki kandidat već pripada drugom talasu.",
    pro: "Najbrže za gust rečnik i kad puta nema; reč je broj, pa je heš jeftin", con: "Za rečnik od nekoliko reči je sporije od običnog poređenja",
    why: [["Prednost", "Svaki talas ide samo do pola puta, a uvek se širi manji."], ["Mana", "Tri skupa umesto jednog reda, i sopstvena heš funkcija."]],
    frames(input) {
      const g = build(input), f = [], side = {}, lvl = {}, parent = {};
      let probes = 0;
      const snap = (o) => f.push({ side: { ...side }, lvl: { ...lvl }, parent: { ...parent }, probes, path: [], hits: [], ...o });
      if (g.missing) {
        snap({ done: true, answer: 0, hl: ["if !unseen.remove(&end) {"], say: `Cilja ${code(input.end)} nema u skupu, pa nema ni drugog talasa. Odgovor je 0.` });
        return f;
      }
      const unseen = new Set(input.words.map((w) => g.nodes.indexOf(w))), byWord = new Map(g.nodes.map((w, i) => [w, i]));
      unseen.delete(g.goal); unseen.delete(0);
      side[0] = "b"; lvl[0] = 0; side[g.goal] = "e"; lvl[g.goal] = 0;
      let front = [0], back = [g.goal], fromBegin = true, steps = 1, met = null;
      snap({ hl: ["let mut back = Set::default();"], say: `Svaka reč postaje broj: slovo na mestu i zauzima pet bitova. Talas sa početka je samo ${code(input.begin)}, a talas sa cilja samo ${code(input.end)}. Obe reči su izbačene iz skupa neviđenih.` });
      let first = true;
      while (front.length && back.length && !met) {
        let swapped = false;
        if (front.length > back.length) { [front, back] = [back, front]; fromBegin = !fromBegin; swapped = true; }
        steps++;
        const name = fromBegin ? "sa početka" : "sa cilja", mine = fromBegin ? "b" : "e";
        snap({ grow: mine, hl: [swapped ? "mem::swap(&mut front, &mut back);" : "steps += 1;"], say: `${first ? `Oba talasa imaju po jednu reč, pa se širi talas sa početka.` : `Talas ${name} ima ${wordsOf(front.length)}, a drugi ${wordsOf(back.length)}. Širi se manji, ${name}.`} Spoj posle ovog kruga dao bi niz od ${wordsOf(steps)}.` });
        const next = [];
        for (const u of front) {
          const word = g.nodes[u], hits = [];
          for (let i = 0; i < word.length && !met; i++) for (let c = 0; c < 26 && !met; c++) {
            probes++;
            const v = byWord.get(word.slice(0, i) + String.fromCharCode(97 + c) + word.slice(i + 1));
            if (v == null) continue;
            if (back.includes(v)) { met = [u, v]; break; }
            if (unseen.has(v)) { unseen.delete(v); next.push(v); hits.push(v); side[v] = mine; lvl[v] = lvl[u] + 1; parent[v] = u; }
          }
          snap({ grow: mine, at: u, hits, meet: met, hl: met ? ["if back.contains(&candidate) {"] : hits.length ? ["if unseen.remove(&candidate) {"] : ["for c in 0..26 {"],
            say: met ? `Kandidat ${code(g.nodes[met[1]])} iz ${code(word)} već pripada drugom talasu: talasi su se dodirnuli. Niz ima ${wordsOf(steps)}.` : `${first ? `Reč ${code(word)} prolazi kroz istih 26 · ${word.length} kandidata kao u drugom rešenju, ali se prvo pita skup drugog talasa.` : `${code(word)}:`} ${hits.length ? `Nove reči ${list(hits.map((v) => g.nodes[v]))} ulaze u novi sloj talasa ${name}.` : "Nijedne nove reči."}` });
          first = false;
          if (met) break;
        }
        if (met) break;
        front = next;
        if (!front.length) snap({ grow: mine, hl: ["while !front.is_empty() && !back.is_empty() {"], say: `Talas ${name} nije dobio nijednu novu reč. Sve do čega se sa te strane može stići je već viđeno, a drugi talas nije dodirnut. Puta nema.` });
      }
      let path = [];
      if (met) {
        const [u, v] = met, toward = (x) => { const out = [x]; while (parent[out.at(-1)] != null) out.push(parent[out.at(-1)]); return out; };
        const [b, e] = side[u] === "b" ? [u, v] : [v, u];
        path = [...toward(b).reverse(), ...toward(e)];
      }
      snap({ done: true, path, meet: met, answer: met ? steps : 0, hl: met ? ["return steps;"] : ["while !front.is_empty() && !back.is_empty() {"], say: met ? `Odgovor je ${steps}: ${list(path.map((i) => g.nodes[i]))}. Skup je pitan ${probes} puta.` : `Odgovor je 0. Skup je pitan ${probes} puta.` });
      return f;
    },
    draw(f, input) {
      const g = build(input), onPath = pairsOf(f.path), meetKey = f.meet ? [...f.meet].sort((a, b) => a - b).join("_") : null;
      const sub = (i) => (f.side[i] == null ? undefined : `${f.side[i] === "b" ? "▶" : "◀"}${f.lvl[i]}`);
      const look = {
        node: (i) => ({ state: f.path.includes(i) ? "found" : i === f.at ? "active" : f.hits.includes(i) || (f.meet && f.meet[1] === i) ? "found" : f.side[i] ? (f.side[i] === "e" ? "compare" : "seen") : "idle", sub: sub(i) }),
        edge: (a, b) => {
          const child = f.parent[b] === a ? b : f.parent[a] === b ? a : null;
          if (onPath.has(`${a}_${b}`) || `${a}_${b}` === meetKey) return { state: "found", to: child };
          if (child == null) return {};
          return { state: f.hits.includes(child) && f.parent[child] === f.at ? "active" : "seen", to: child };
        },
      };
      const wave = (s) => Object.keys(f.side).map(Number).filter((i) => f.side[i] === s && f.lvl[i] === Math.max(...Object.keys(f.side).filter((k) => f.side[k] === s).map((k) => f.lvl[k])));
      return [...drawGraph(g, look), ...strip("b", 344, `talas sa početka${f.grow === "b" ? ", širi se" : ""}`, wave("b"), g, (i) => ({ state: i === f.at ? "active" : f.grow === "b" ? "seen" : undefined })),
        ...strip("e", 410, `talas sa cilja${f.grow === "e" ? ", širi se" : ""}`, wave("e"), g, (i) => ({ state: i === f.at ? "active" : "compare" })), note("cnt", 474, `pitanja skupovima: ${f.probes}`)];
    },
    article: [
      ["Ideja", `
        <p>Obična pretraga u širinu se širi kao krug oko početne reči. Ako je cilj na d koraka, a svaka reč ima oko b suseda, krug obuhvati oko b<sup>d</sup> reči. Dva kruga, jedan oko početka i jedan oko cilja, dodirnu se već kad svaki ima poluprečnik d/2, a to je oko 2 · b<sup>d/2</sup> reči. Za b = 10 i d = 6 to je 2.000 umesto milion.</p>
        <p>Pravilo „širi se manji talas“ čuva tu prednost i kad je jedna strana gušća: posao ide tamo gde je jeftiniji. Opširnije: ${concept("dvosmerna-pretraga-u-sirinu", "Dvosmerna pretraga u širinu")}.</p>`],
      ["Zašto je tačno", `
        <p>Talasi se šire u celim slojevima. Posle k krugova talas sa početka sadrži tačno reči na udaljenosti k<sub>1</sub> od početka, a talas sa cilja reči na k<sub>2</sub> od cilja, gde je k<sub>1</sub> + k<sub>2</sub> = k. Ako u krugu k + 1 kandidat iz jednog talasa pripada drugom, postoji put od k + 1 koraka.</p>
        <p>Kraćeg nema: put od najviše k koraka bi imao reč koja je istovremeno na najviše k<sub>1</sub> od početka i na najviše k<sub>2</sub> od cilja, pa bi talasi već imali zajedničku reč ili granu, i susret bi bio otkriven ranije. Broj reči u nizu je broj koraka plus 1, i to je ${code("steps")}.</p>`],
      ["Kraj kad puta nema", `
        <p>Kad talas ostane bez novih reči, sve do čega se sa njegove strane može stići je viđeno. To je velika prednost u rasporedu „bez puta“: ako je cilj usamljen, njegov talas presahne posle prvog kruga, a obična pretraga obilazi ceo deo rečnika do kog stiže sa početka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n)</b> u najgorem slučaju, kao i obična pretraga: svaka reč izađe iz talasa najviše jednom i napravi 26 · m kandidata. U proseku obiđe mnogo manje reči, i tu je cela dobit.</p>
        <p><b>Memorija, O(n)</b>: tri skupa brojeva i skup neviđenih.</p>`],
      ["Reč kao broj", `
        <p>Merenje je pokazalo da u ovom zadatku najviše košta heširanje. Zato je reč ovde jedan ${code("u64")}: slovo na mestu i je broj od 0 do 25 u bitovima 5i do 5i + 4, pa 10 slova staje u 50 bitova. Kandidat nastaje sa dve operacije nad bitovima, bez kopiranja niza: ${code("hole | c << (5 * i)")}. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</p>
        <p>Podrazumevani heš u Rustu (SipHash) je otporan na napade, ali spor za kratke ključeve. Brojevi su ovde iz zadatka, a ne od napadača, pa je dovoljno množenje neparnim brojem. To radi ${code("Hasher")} sa ${code("BuildHasherDefault")}, opisano na stranici ${concept("hasher-i-buildhasherdefault", "Hasher i BuildHasherDefault")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-swap", "mem::swap")} zameni dva skupa u O(1), pa „širi manji“ ne kopira ništa.</li>
        <li>${code("next")} se prazni sa ${code("clear")} i posle zamene ponovo koristi, pa skupovi ne zauzimaju memoriju iznova u svakom krugu.</li>
        <li>${code("unseen.remove")} vraća da li je broj bio tu: provera i oznaka „posećeno“ u jednom heširanju.</li></ul>`],
    ],
  };

  const valid = ({ begin, end, words }, ans) => {
    const dict = new Set(words);
    if (!dict.has(end)) return ans === 0;
    const dist = new Map([[begin, 1]]), queue = [begin];
    for (const w of queue) for (const v of dict) if (!dist.has(v) && oneApart(w, v)) { dist.set(v, dist.get(w) + 1); queue.push(v); }
    return ans === (dist.get(end) ?? 0);
  };
  function parse(q) {
    const word = (s, what) => { const w = s.trim(); if (!/^[a-z]+$/.test(w)) throw new Error(`${what}: samo mala slova a–z.`); return w; };
    const begin = word(q.b, "početna reč"), end = word(q.e, "ciljna reč");
    const words = q.w.split(/[\s,]+/).filter(Boolean).map((w) => word(w, "rečnik"));
    if (!words.length) throw new Error("rečnik: bar jedna reč.");
    if (words.length > MAX_WORDS) throw new Error(`rečnik: za prikaz najviše ${MAX_WORDS} reči.`);
    if (begin.length > MAX_LEN) throw new Error(`reči: za prikaz najviše ${MAX_LEN} slova.`);
    if ([end, ...words].some((w) => w.length !== begin.length)) throw new Error("sve reči moraju da budu iste dužine.");
    if (begin === end) throw new Error("početna i ciljna reč moraju da se razlikuju.");
    if (new Set(words).size !== words.length) throw new Error("rečnik: reči se ne ponavljaju.");
    const input = { begin, end, words };
    build(input);
    return input;
  }
  function random(rnd) {
    for (;;) {
      const len = 2 + Math.floor(rnd() * 3), letters = 3 + Math.floor(rnd() * 2), make = () => Array.from({ length: len }, () => String.fromCharCode(97 + Math.floor(rnd() * letters))).join("");
      const words = [...new Set(Array.from({ length: 3 + Math.floor(rnd() * 10) }, make))].slice(0, MAX_WORDS);
      const begin = make(), end = rnd() < 0.8 ? words[Math.floor(rnd() * words.length)] : make();
      if (begin === end) continue;
      try { return parse({ b: begin, e: end, w: words.join(", ") }); } catch { /* ne staje na scenu, pa novi pokušaj */ }
    }
  }

  LC.start({
    number: 127, title: "Word Ladder", difficulty: "Teško", url: "https://leetcode.com/problems/word-ladder/",
    meta: {
      date: "2026-12-17",
      card: "najmanje-koraka",
      summary: "Najmanji broj reči u nizu od početne do ciljne, kad se u svakom koraku menja jedno slovo, a svaka nova reč mora da bude u rečniku.",
      topics: ["Graph", "Strings"],
      techniques: ["Bidirectional BFS", "Pattern buckets", "Canonical form", "Breadth-first search"],
      structures: ["Graph", "HashMap", "HashSet", "VecDeque"],
      rust: ["entry", "Hasher and BuildHasherDefault", "let else", "mem::swap", "or_default", "Bit shifts", "swap_remove", "zip"],
    },
    input: {
      fields: [{ id: "b", label: "početna", size: 6 }, { id: "e", label: "ciljna", size: 6 }, { id: "w", label: "rečnik", size: 40 }],
      presets: [
        { label: "Slepa ulica i nedostižna reč", values: { b: "hit", e: "cog", w: "hot, dot, dog, lot, log, cog, hat, mat, pig" } },
        { label: "LeetCode 1", values: { b: "hit", e: "cog", w: "hot, dot, dog, lot, log, cog" } },
        { label: "LeetCode 2", values: { b: "hit", e: "cog", w: "hot, dot, dog, lot, log" } },
        { label: "Cilj odsečen", values: { b: "abc", e: "xyz", w: "abd, xbc, xbd, xyz" } },
        { label: "Jedan korak", values: { b: "a", e: "c", w: "a, b, c" } },
        { label: "Četiri slova", values: { b: "cold", e: "warm", w: "cord, card, ward, warm, word, worm, bold, bolt" } },
      ],
      parse,
      random,
      valid,
    },
    scenes: [task, scan, swap, buckets, both],
    compare: {
      nLabel: "broj reči u rečniku", race: [10, 100, 1000, 5000],
      layouts: [["dense", "gust rečnik"], ["sparse", "duge reči, retki susedi"], ["none", "puta nema"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Za svaku veličinu se smenjuje 8 različitih rečnika. Gust rečnik: reči od 5 slova iz azbuke od 6 slova. Retki susedi: reči od 10 slova iz cele azbuke. U oba je podmetnut put od početka do cilja. Puta nema: kao gust, ali cilj nema nijednog suseda. Kopiranje ulaza se ne meri; oslobađanje rečnika na kraju poziva se meri, isto za sva rešenja. Zadatak dozvoljava do 5.000 reči.",
      verdictTitle: "Izabrano: dvosmerna pretraga u širinu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const d = at("dense", 5000), s = at("sparse", 5000), z = at("none", 5000), small = at("dense", 10);
        const names = { pairwise_scan: "svaka sa svakom", letter_swap: "zamena slova", wildcard_buckets: "kante" }, kinds = { dense: "gust", sparse: "retki susedi", none: "bez puta" };
        // Po rasporedu: do kog n neko drugo rešenje pobeđuje za više od 10 %, i koliko najviše.
        const loses = Object.keys(kinds).flatMap((l) => {
          const rows = bench[l].map((b) => { const k = Object.keys(names).sort((p, q) => b[p] - b[q])[0]; return { b, k }; }).filter(({ b, k }) => b[k] < b.bidirectional * 0.9);
          if (!rows.length) return [];
          const worst = rows.reduce((a, r) => (r.b.bidirectional / r.b[r.k] > a.b.bidirectional / a.b[a.k] ? r : a));
          return [`${kinds[l]}, do n = ${num(rows.at(-1).b.n)}; najviše kod n = ${num(worst.b.n)}, gde je ${names[worst.k]} ${x(worst.b.bidirectional, worst.b[worst.k])} puta brže`];
        });
        return `<p>Sva četiri rešenja su ista pretraga u širinu i razlikuju se u tome kako nalaze susede i odakle kreću. Za 5.000 reči u gustom rečniku dvosmerna pretraga završi za ${us(d.bidirectional)}.</p>
        <ul><li><b>Zašto ne svaka sa svakom:</b> kvadratna je. Za gust rečnik od 5.000 reči traje ${x(d.pairwise_scan, d.bidirectional)} puta duže, a kad puta nema ${x(z.pairwise_scan, z.bidirectional)} puta duže.</li>
        <li><b>Zašto ne zamena slova:</b> isti posao po reči, ali obilazi ceo krug oko početka. Za gust rečnik ${x(d.letter_swap, d.bidirectional)} puta duže, bez puta ${x(z.letter_swap, z.bidirectional)} puta. Deo razlike je i heš: ovo rešenje hešira niz slova podrazumevanim SipHash-om.</li>
        <li><b>Zašto ne kante:</b> pravi m · n ključeva unapred. Kod dugih reči sa retkim susedima traje ${x(s.wildcard_buckets, s.bidirectional)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> kod malih rečnika, gde se pravljenje skupova ne isplati. Za gust rečnik od 10 reči poređenje sa svima traje ${us(small.pairwise_scan)}, a dvosmerna ${us(small.bidirectional)}. Gde je neko drugo rešenje brže za više od 10 %: ${loses.length ? loses.join("; ") : "nigde"}.</li></ul>`;
      },
      article: [
        ["Kako ko nalazi susede", `
          <table><thead><tr><th>rešenje</th><th>susedi</th><th>cena po reči iz reda</th><th>pravi unapred</th></tr></thead><tbody>
          <tr><td>svaka sa svakom</td><td>poređenje sa neposećenima</td><td>do n poređenja</td><td>ništa</td></tr>
          <tr><td>zamena slova</td><td>26 · m kandidata u skupu</td><td>26 · m heširanja</td><td>skup reči</td></tr>
          <tr><td>kante</td><td>reči sa istim obrascem</td><td>m heširanja</td><td>m · n ključeva</td></tr>
          <tr><td>dvosmerna</td><td>26 · m kandidata, dva skupa</td><td>52 · m jeftinih heširanja</td><td>skup brojeva</td></tr></tbody></table>`],
        ["Šta odlučuje", `
          <p>U gustom rečniku i kad puta nema odlučuje broj obiđenih reči, i tu dvosmerna pretraga nema premca: talas sa usamljenog cilja presahne odmah, a u gustom rečniku se dva mala talasa sretnu na sredini.</p>
          <p>Kod malog rečnika odlučuje stalna cena: pravljenje skupa i heširanje. Tu je najbrže najprostije rešenje, poređenje sa svima, jer deset poređenja od po dva slova košta manje od jednog zauzimanja memorije.</p>`],
        ["Koliko donosi broj umesto reči", `
          <p>Dvosmerna pretraga sa rečima kao nizovima i podrazumevanim hešom je u probnom merenju bila oko dva i po puta sporija od izabrane za gust rečnik od 5.000 reči, a i dalje oko osam puta brža od zamene slova. Najveći deo dobiti je dakle od dvosmernosti, a ostatak od jeftinijeg heša.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Malo reči, ili duge reči sa retkim susedima:</b> svaka sa svakom.</li>
          <li><b>Veliki rečnik, jedno pitanje:</b> dvosmerna pretraga.</li>
          <li><b>Mnogo pitanja nad istim rečnikom, ili velika azbuka:</b> kante, napravljene jednom.</li>
          <li><b>Treba i sam niz, ne samo dužina:</b> zapamtiti roditelja svake reči, kao u zadatku 126.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga u dubinu.</b> Prvi nađeni put nije najkraći, pa bi morala da isproba sve. To je gruba sila iz zadatka 126.</li>
          <li><b>Dajkstrin algoritam ili A*.</b> Sve grane su iste dužine, pa je red sa prioritetom samo sporiji red. A* sa brojem različitih slova kao procenom pomaže tek kod vrlo velikih rečnika.</li>
          <li><b>Graf napravljen unapred poređenjem svih parova.</b> Isto kao prvo rešenje, samo uvek plaća svih n² poređenja, i kad je cilj blizu.</li>
          <li><b>Obična pretraga sa rečju kao brojem.</b> Isti heš kao izabrano, ali jedan talas; razlika prema izabranom je cela dobit od dvosmernosti.</li></ul>`],
      ],
    },
  });
})();
