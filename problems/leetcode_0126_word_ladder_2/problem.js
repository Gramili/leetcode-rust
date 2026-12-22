// Word Ladder II: kadrovi i crtanje. Motor i oznake su u shared/lc.js. Graf reči je isti kao u zadatku 127.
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
  const SHOWN = 8;
  const count = (text) => mark.text("cnt", W - 30, 352, text, { anchor: "end", cls: "label", size: 14 });
  const arrow = (path, g) => path.map((i) => g.nodes[i]).join(" → ");
  /** Spisak nizova ispod grafa, u dve kolone; višak se samo prebroji. */
  function pathLines(y, label, paths, g, look = () => undefined) {
    const m = [mark.text("pl", 30, y, label, { cls: "label", size: 14 })];
    paths.slice(0, SHOWN).forEach((p, k) => m.push(mark.text(`p${k}`, k < SHOWN / 2 ? 30 : 400, y + 22 + (k % (SHOWN / 2)) * 19, arrow(p, g), { size: 13, cls: look(k) })));
    if (paths.length > SHOWN) m.push(mark.text("pmore", 30, y + 22 + (SHOWN / 2) * 19, `… i još ${paths.length - SHOWN}`, { cls: "label", size: 13 }));
    return m;
  }
  const key = (a, b) => `${a}>${b}`;
  /**
   * Izgled koji dele scene: `dag` su zapamćene grane (strelica ka cilju), `cur` je put koji se upravo gradi ili čita,
   * `done` su gotovi nizovi. `sub(i)` je natpis ispod reči.
   */
  function look(f, sub = () => undefined) {
    const doneEdges = new Set(f.done.flatMap((p) => p.slice(1).map((v, k) => key(p[k], v)))), curEdges = new Set((f.cur || []).slice(1).map((v, k) => key(f.cur[k], v)));
    const onDone = new Set(f.done.flat()), dag = new Set(f.dag || []), hot = new Set(f.hotEdges || []);
    return {
      node: (i) => ({ state: (f.cur || []).at(-1) === i || f.at === i ? "active" : (f.cur || []).includes(i) ? "compare" : (f.hits || []).includes(i) ? "found" : onDone.has(i) ? "found" : (f.seen || []).includes(i) ? "seen" : "idle", sub: sub(i) }),
      edge: (a, b) => {
        for (const [p, q] of [[a, b], [b, a]]) {
          const k = key(p, q);
          if (curEdges.has(k)) return { state: "active", to: q };
          if (hot.has(k)) return { state: "active", to: dag.has(k) ? q : undefined };
          if (doneEdges.has(k)) return { state: "found", to: q };
          if (dag.has(k)) return { state: "seen", to: q };
        }
        return {};
      },
    };
  }
  /** Susedi kao u Rustu: mesto po mesto, slovo po slovo, samo reči iz rečnika i početna. */
  function nextTo(g, u) {
    const ids = new Map(g.nodes.map((w, i) => [w, i])), w = g.nodes[u], out = [];
    for (let i = 0; i < w.length; i++) for (let c = 0; c < 26; c++) {
      const ch = String.fromCharCode(97 + c);
      if (ch === w[i]) continue;
      const v = ids.get(w.slice(0, i) + ch + w.slice(i + 1));
      if (v != null && !(g.missing && v === g.goal)) out.push(v);
    }
    return out;
  }
  const many = (n) => `${n} ${plural(n, "niz", "niza", "nizova")}`;
  const missingFrame = (input) => ({ done: [], answer: [], hl: ["let Some(&goal) = index.get(end_word.as_bytes()) else {"], say: `Ciljne reči ${code(input.end)} nema u rečniku, pa nijedan niz ne može da se završi njom. Odgovor je prazan spisak.` });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svi najkraći nizovi", height: 470,
    lead: "Isti graf reči kao u zadatku 127, ali se ne traži samo dužina: treba vratiti svaki niz najmanje dužine, bilo kojim redom.",
    frames(input) {
      const g = build(input), f = [], { begin, end } = input;
      f.push({ done: [], say: `Reči su čvorovi, a grana spaja dve reči koje se razlikuju u jednom slovu. Kolone su poređane po broju koraka od ${code(begin)}.` });
      if (g.missing) return [...f, { ...missingFrame(input), hl: undefined }];
      const all = allShortest(g);
      if (!all.length) return [...f, { done: [], answer: [], say: `Cilj ${code(end)} je u rečniku, ali do njega se ne može stići. Odgovor je prazan spisak.` }];
      const d = all[0].length - 1;
      f.push({ done: [], seen: g.byCol[d - 1] ?? [], at: g.goal, say: `Cilj je na ${stepsOf(d)}. Najkraći niz ulazi u njega iz neke reči iz kolone ${d - 1}${g.byCol[d - 1].filter((i) => g.adj[g.goal].includes(i)).length > 1 ? ", a takvih ima više" : ""}. Svaki od tih ulaza je početak bar jednog niza, gledano od kraja.` });
      all.slice(0, 4).forEach((p, k) => f.push({ done: all.slice(0, k), cur: p, say: `${k + 1}. niz: ${code(arrow(p, g))}.${k === 0 ? " Svaki korak ide tačno jednu kolonu udesno: korak unazad ili u istoj koloni ne može biti na najkraćem putu." : ""}` }));
      f.push({ done: all, answer: all.map((p) => p.map((i) => g.nodes[i])), say: `Ukupno ${many(all.length)}, svaki sa ${wordsOf(d + 1)}.${all.length > 1 ? " Primeti da se delovi nizova ponavljaju: zajednički početak ili kraj je u odgovoru ispisan svaki put iznova." : ""}` });
      return f;
    },
    draw: (f, input) => { const g = build(input); return [...drawGraph(g, look(f)), ...pathLines(352, "najkraći nizovi", f.done, g)]; },
    article: [
      ["Šta se traži", `
        <p>Pravila su ista kao u <a href="../leetcode_0127_word_ladder/index.html">127</a>: u jednom koraku se menja jedno slovo, i svaka nova reč mora da bude u rečniku. Ali odgovor nije broj, nego spisak <b>svih</b> najkraćih nizova. Za ${code("red")} i ${code("tax")} sa rečnikom ${code("ted, tex, red, tax, tad, den, rex, pee")} to su tri niza od po četiri reči.</p>`],
      ["Zašto je teže od 127", `
        <p>Za dužinu je dovoljno znati da se do reči stiglo. Za sve nizove treba znati i <b>sve načine</b> na koje se do nje stiglo najkraćim putem. Reč ${code("tex")} u prvom primeru se dostiže i iz ${code("ted")} i iz ${code("rex")}, u istom koraku. Ko je obeleži kao posećenu čim do nje stigne prvi put, izgubiće jedan od nizova.</p>
        <p>Drugi problem je veličina odgovora. Najkraćih nizova može biti mnogo više nego reči: ako se tri slova menjaju nezavisno, a sve međureči postoje, ima ih 3! = 6 kroz samo osam reči. Rešenje koje pamti cele nizove dok traži plaća to i za nizove koji nikad ne stignu do cilja.</p>`],
      ["Zamke", `
        <ul><li><b>Prerano obeležavanje.</b> Reč sme da se obeleži tek kad se završi ceo sloj, inače se gube nizovi koji kroz nju prolaze iz drugog roditelja.</li>
        <li><b>Prekasno zaustavljanje.</b> Kad se cilj pojavi u sloju, dalje se ne ide, ali se taj sloj mora završiti: i drugi roditelji cilja daju nizove.</li>
        <li><b>Cilj van rečnika.</b> Odgovor je ${code("[]")}, kao i kad puta nema.</li>
        <li><b>Početna reč u rečniku</b> ne sme da se pojavi usred niza.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči imaju od 1 do 5 slova, sva mala engleska, sve iste dužine.</li><li>Rečnik ima od 1 do 500 reči, bez ponavljanja.</li><li>Zbir dužina svih najkraćih nizova u odgovoru nije veći od 100.000.</li></ul>
        <p>Poslednji uslov je bitan: bez njega bi sam odgovor mogao biti eksponencijalno veliki, pa nijedno rešenje ne bi bilo brzo. Na ovoj strani je rečnik ograničen na ${MAX_WORDS} reči, da graf stane na scenu.</p>`],
      ["Srodni zadaci", `
        <p><a href="../leetcode_0127_word_ladder/index.html">127</a> traži samo dužinu i tamo su objašnjena tri načina da se nađu susedi. Sastavljanje svih puteva iz zapamćenih roditelja je isto ${concept("vracanje-unazad", "vraćanje unazad")} kao u <a href="../leetcode_0113_path_sum_2/index.html">113</a>, gde se skupljaju svi putevi od korena do lista.</p>`],
    ],
  };
  /** Svi najkraći nizovi iz udaljenosti na crtežu, za scenu „Zadatak“. */
  function allShortest(g) {
    if (g.missing || g.dist[g.goal] < 0) return [];
    const out = [], walk = (path) => { const v = path[0]; if (v === 0) return out.push(path); for (const u of g.adj[v]) if (g.dist[u] === g.dist[v] - 1) walk([u, ...path]); };
    walk([g.goal]);
    return out.sort((a, b) => (arrow(a, g) < arrow(b, g) ? -1 : 1));
  }

  // ---------- 1. pretraga u dubinu sa granicom ----------
  const deepening = {
    id: "produbljivanje", tab: "1. Granica raste", name: "Pretraga u dubinu sa granicom koja raste", file: "iterative_deepening", title: "Svi putevi od jednog koraka, pa od dva…", height: 470,
    time: "O(bᵈ)", space: "O(d)",
    lead: "Pretraga u dubinu isproba sve puteve bez ponavljanja reči, ali samo do zadate dužine. Granica počinje od 1 i raste, a prva granica na kojoj neki put stigne do cilja daje sve najkraće nizove.",
    pro: "Pamti samo jedan put; nema reda, skupa slojeva ni grana", con: "Isti kratki putevi se obilaze iznova za svaku granicu, a bez puta isproba sve puteve u rečniku",
    why: [["Prednost", "Memorija je samo dužina puta."], ["Mana", "Broj puteva raste eksponencijalno sa dužinom; kad puta nema, merenje je odustalo već kod 100 reči."]],
    frames(input) {
      const g = build(input), f = [], found = [];
      if (g.missing) return [missingFrame(input)];
      let calls = 0;
      f.push({ done: [], calls, hl: ["let mut s = Search {"], say: `Graf se nigde ne zapisuje. Pretraga pamti samo put kojim upravo ide i oznaku ${code("on_path")} za reči na njemu, da se ne bi vrtela u krug.` });
      for (let limit = 1; limit < g.n; limit++) {
        const cuts = [];
        let cut = false;
        const dfs = (path, left) => {
          calls++;
          const u = path.at(-1);
          if (u === g.goal) { found.push([...path]); return; }
          if (left === 0) { cut = true; cuts.push([...path]); return; }
          for (const v of nextTo(g, u)) if (!path.includes(v)) dfs([...path, v], left - 1);
        };
        dfs([0], limit);
        const shown = cuts.slice(0, limit === 1 ? 2 : 1);
        shown.forEach((p, k) => f.push({ done: [], cur: p, calls, limit, hl: ["s.cut = true;"], say: `${k === 0 ? `Granica ${limit}. ` : ""}Put ${code(arrow(p, g))} je potrošio ${stepsOf(limit)}, a nije na cilju. Ovde se staje, ali se zapisuje da je granica nešto presekla: možda bi sa većom uspelo.` }));
        if (found.length) {
          found.slice(0, 4).forEach((p, k) => f.push({ done: found.slice(0, k), cur: p, calls, limit, hl: ["s.found.push(s.path.clone());"], say: `Put ${code(arrow(p, g))} stiže do cilja tačno na granici ${limit}.${k === 0 ? ` Sa granicom ${limit - 1} nijedan put nije stigao, pa je ovo najmanja moguća dužina.` : ""}` }));
          f.push({ done: found, calls, limit, answer: found.map((p) => p.map((i) => g.nodes[i])), hl: ["if !s.found.is_empty() || !s.cut {"], say: `Granica ${limit} je dala ${many(found.length)}, pa se dalje ne ide. Ukupno ${calls} poziva funkcije ${code("dfs")}, za sve granice zajedno.` });
          return f;
        }
        if (!cut) {
          f.push({ done: [], calls, limit, answer: [], hl: ["if !s.found.is_empty() || !s.cut {"], say: `Granica ${limit} nije presekla nijedan put: svi putevi bez ponavljanja su se završili sami, a nijedan nije stigao do cilja. Puta nema. Bilo je ${calls} poziva.` });
          return f;
        }
        f.push({ done: [], calls, limit, hl: ["for limit in 1..n {"], say: `Granica ${limit}: ${cuts.length} ${plural(cuts.length, "put je presečen", "puta su presečena", "puteva je presečeno")}, nijedan nije stigao do cilja. Granica raste na ${limit + 1}, i <b>sve</b> počinje ispočetka od ${code(input.begin)}.` });
      }
      f.push({ done: [], calls, answer: [], hl: ["for limit in 1..n {"], say: "Granica je stigla do broja reči, a put bez ponavljanja ne može biti duži. Puta nema." });
      return f;
    },
    draw: (f, input) => { const g = build(input); const pos = (i) => { const k = (f.cur || []).indexOf(i); return k >= 0 ? k : undefined; }; return [...drawGraph(g, look(f, pos)), ...pathLines(352, `nađeni nizovi${f.limit ? `, granica ${f.limit}` : ""}`, f.done, g), ...(f.calls != null ? [count(`pozivi funkcije dfs: ${f.calls}`)] : [])]; },
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-dubinu", "Pretraga u dubinu")} sama po sebi ne zna koji je put najkraći: ide prvim putem do kraja, pa se ${concept("vracanje-unazad", "vraća unazad")}. Ako joj se zabrani da ide dalje od L koraka, nabrojaće sve puteve od najviše L koraka. Kad se L povećava redom 1, 2, 3, …, prva granica na kojoj se cilj pojavi je dužina najkraćeg puta, a svi nađeni putevi su najkraći.</p>
        <p>Ovaj postupak se zove ${concept("iterativno-produbljivanje", "iterativno produbljivanje")}.</p>`],
      ["Zašto je tačno", `
        <p>Sa granicom L pretraga obiđe svaki put bez ponavljanja od najviše L koraka. Ako najkraći ima d koraka, granice 1 do d − 1 ne nađu ništa, a granica d nađe sve puteve od d koraka do cilja.</p>
        <p>Put kraći od granice ne može stići do cilja, jer bi ga našla manja granica. Zato je provera ${code("u == s.goal")} dovoljna, bez provere koliko je koraka ostalo.</p>`],
      ["Kraj kad puta nema", `
        <p>Ako nijedan put nije presečen granicom, svi putevi bez ponavljanja su se završili sami, u reči čiji su svi susedi već na putu. Veća granica ne bi otkrila ništa novo. Bez ove oznake bi petlja išla do n, i tek tada stala.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(b<sup>d</sup>)</b>, gde je b broj suseda, a d dužina najkraćeg puta. Poslednja granica košta najviše, a sve ranije zajedno su još jednom toliko. Kad puta nema, isprobavaju se <b>svi</b> putevi bez ponavljanja u celom delu rečnika do kog se stiže. U gustom rečniku od 100 reči to je toliko da merenje nije ni pokušano.</p>
        <p><b>Memorija, O(d)</b>: samo put i oznake na njemu (uz rečnik, koji imaju sva rešenja).</p>`],
      ["Zamke", `
        <ul><li><b>Oznaka „na putu“, a ne „posećeno“.</b> Reč skinuta sa puta mora ponovo da bude slobodna, jer kroz nju vode i drugi putevi. Globalno „posećeno“ bi izgubilo nizove.</li>
        <li><b>Rekurzija u Rustu i pozajmice.</b> Pomoćna funkcija treba i rečnik i put za upis, pa je sve skupljeno u strukturu ${code("Search")} koja se prosleđuje kao ${code("&mut")}.</li></ul>`],
      ["Kada ima smisla", `
        <p>Kad je memorija ograničena, a graf ogroman ili beskonačan, kao stanja slagalice. Tada je red pretrage u širinu preveliki, a ponavljanje plitkih nivoa jeftino u odnosu na poslednji. Ovde je rečnik mali, pa memorija nije problem, a vreme jeste.</p>`],
    ],
  };

  // ---------- 2. red celih nizova ----------
  const paths = {
    id: "red-puteva", tab: "2. Red nizova", name: "Pretraga u širinu nad celim nizovima", file: "path_queue", title: "U redu čekaju nizovi, ne reči", height: 470,
    time: "O(P · m²)", space: "O(P · d)",
    lead: "Pretraga u širinu, ali svaki element sloja je ceo niz od početne reči. Niz se produžava svakim susedom svoje poslednje reči. Reči se obeležavaju tek posle celog sloja, da bi više nizova smelo da prođe kroz istu reč.",
    pro: "Odgovor je gotov čim se cilj pojavi; nema drugog prolaza", con: "Čuva i kopira sve delimične nizove, i one koji nikad ne stignu do cilja",
    why: [["Prednost", "Najkraći kod za sve nizove."], ["Mana", "Broj delimičnih nizova P može biti mnogo veći od broja reči."]],
    frames(input) {
      const g = build(input), f = [];
      if (g.missing) return [missingFrame(input)];
      const used = new Set([0]);
      let level = [[0]], done = [], made = 0;
      f.push({ done: [], level, seen: [0], made, hl: ["let mut level: Vec<Vec<usize>> = vec![vec![start]];"], say: `Prvi sloj ima jedan niz, ${code(`[${input.begin}]`)}. Početna reč je odmah obeležena kao iskorišćena.` });
      let first = true;
      while (level.length && !done.length) {
        const next = [], reached = [], twice = new Map();
        for (const path of level) for (const v of nextTo(g, path.at(-1))) {
          if (used.has(v)) continue;
          made++;
          const longer = [...path, v];
          if (v === g.goal) done.push(longer); else { reached.push(v); next.push(longer); }
          twice.set(v, (twice.get(v) ?? 0) + 1);
        }
        const shared = [...twice].filter(([, k]) => k > 1).map(([v]) => v);
        for (const v of reached) used.add(v);
        const out = done.length ? done : next;
        f.push({ done: done.length ? done : [], level: out, dag: [...new Set(out.flatMap((p) => p.slice(1).map((v, k) => key(p[k], v))))], seen: [...used], hits: [...new Set(out.map((p) => p.at(-1)))], made, hl: done.length ? ["done.push(longer);"] : ["let mut longer = path.clone();", "used[v] = true;"],
          say: done.length ? `Neki nizovi su stigli do cilja: ${many(done.length)}. Petlja staje posle ovog sloja, a ostali nizovi iz njega se odbacuju.` : next.length ? `${first ? `Svaki niz se produžava svakim neiskorišćenim susedom poslednje reči. Produženje je nova kopija celog niza. ` : ""}Novi sloj ima ${many(next.length)}.${shared.length ? ` Reč ${list(shared.map((v) => g.nodes[v]))} je kraj više nizova u istom sloju; da je obeležena čim je prvi put viđena, ostali bi bili odbačeni. Zato se obeležava tek posle sloja.` : ""}` : "Nijedan niz ne može da se produži novom rečju. Puta nema." });
        first = false;
        level = next;
      }
      f.push({ done, level: done, seen: [...used], made, answer: done.map((p) => p.map((i) => g.nodes[i])), hl: ["while !level.is_empty() && done.is_empty() {"], say: done.length ? `Odgovor: ${many(done.length)}. Usput je napravljeno ${made} kopija nizova.` : `Odgovor je prazan spisak. Napravljeno je ${made} kopija nizova.` });
      return f;
    },
    draw: (f, input) => { const g = build(input); return [...drawGraph(g, look(f)), ...pathLines(352, f.answer ? "odgovor" : `tekući sloj nizova: ${(f.level || []).length}`, f.level || [], g), ...(f.made != null ? [count(`kopija nizova: ${f.made}`)] : [])]; },
    article: [
      ["Ideja", `
        <p>Obična ${concept("pretraga-u-sirinu", "pretraga u širinu")} pamti reči. Ako umesto reči pamti cele nizove, odgovor se skuplja usput: kad neki niz stigne do cilja, on je jedan od traženih. Pošto se sloj obrađuje ceo, svi nizovi koji stignu do cilja u istom sloju su iste, najmanje dužine.</p>`],
      ["Zašto se obeležava tek posle sloja", `
        <p>Ako dva niza u istom sloju stignu do iste reči, oba su najkraći putevi do nje, i oba mogu biti delovi traženih nizova. Prvi koji stigne ne sme da zatvori vrata drugom. Ali reč mora da bude zatvorena za <b>sledeće</b> slojeve: put koji do nje stigne kasnije je duži, pa nijedan niz kroz nju ne bi bio najkraći.</p>`],
      ["Zašto je tačno", `
        <p>Posle k slojeva ${code("level")} sadrži tačno sve najkraće puteve do reči na udaljenosti k. Za k = 0 je to sam početak. Produžavanjem svakog takvog puta svakim susedom koji nije na manjoj udaljenosti dobija se svaki najkraći put dužine k + 1, i samo takvi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(P · m²)</b>, gde je P broj delimičnih nizova koji se naprave. Svaki niz traži 26 · m kandidata. Ali P nije ograničeno brojem reči: ako je reč dostupna na 10 načina, i svaki njen sused nasledi tih 10 nizova. U gustom rečniku od 500 reči je to rešenje ${"tri"} puta sporije od rešenja sa roditeljima.</p>
        <p><b>Memorija, O(P · d)</b>: svaki niz je sopstvena kopija od do d reči.</p>`],
      ["Najgori slučaj: puta nema", `
        <p>Kad cilj nije dostižan, pretraga ne staje dok ne obiđe sve, a nizova u poslednjim slojevima ume da bude jako mnogo. U merenju „puta nema“ ovo je najsporije od tri rešenja koja koriste pretragu u širinu, i to višestruko.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("path.clone()")} pravi nov ${code("Vec")} za svako produženje; to je cela cena ovog rešenja. Vidi ${concept("clone", "clone")}.</li>
        <li>Reči su redni brojevi, a ${concept("hashmap", "HashMap")} prevodi tekst u broj. Tek na kraju se brojevi vrate u ${code("String")}.</li>
        <li>${code("entry(…).or_insert_with")} dodaje početnu reč samo ako je nema u rečniku. Vidi ${concept("entry", "entry")}.</li></ul>`],
    ],
  };

  // ---------- 3. roditelji ----------
  const parents = {
    id: "roditelji", tab: "3. Roditelji", name: "Pretraga u širinu sa svim roditeljima", file: "parent_lists", title: "Zapamti odakle se stiglo, pa čitaj od cilja", height: 470,
    time: "O(m² · n + K)", space: "O(m · n)",
    lead: "Pretraga u širinu ide sloj po sloj, i za svaku reč pamti sve reči iz prethodnog sloja iz kojih se u nju stiže. Kad se cilj pojavi, nizovi se sastave vraćanjem od cilja preko roditelja do početka.",
    pro: "Svaka reč se obradi jednom; nizovi se prave samo ako stižu do cilja", con: "Krug oko početka obuhvati i reči koje nikud ne vode",
    why: [["Prednost", "Posao pretrage ne zavisi od broja nizova."], ["Mana", "U gustom rečniku obiđe mnogo više reči nego dvosmerna pretraga."]],
    frames(input) {
      const g = build(input), f = [];
      if (g.missing) return [missingFrame(input)];
      const depth = { 0: 0 }, par = {}, dag = [];
      let layer = [0], d = 0;
      f.push({ done: [], dag: [], depth: { ...depth }, seen: [0], hl: ["let mut layer = vec![start];"], say: `Početna reč je na dubini 0. ${code("parents")} je za sada prazan za svaku reč.` });
      while (layer.length && depth[g.goal] == null) {
        d++;
        const next = [], extra = [];
        for (const u of layer) for (const v of nextTo(g, u)) {
          if (depth[v] == null) { depth[v] = d; next.push(v); }
          if (depth[v] === d) { (par[v] ??= []).push(u); dag.push(key(u, v)); if (par[v].length === 2) extra.push(v); }
        }
        layer = next;
        f.push({ done: [], dag: [...dag], depth: { ...depth }, seen: Object.keys(depth).map(Number), hits: next, hl: ["parents[v].push(u);", ...(next.length ? ["next.push(v);"] : [])],
          say: next.length ? `Sloj ${d}: ${list(next.map((v) => g.nodes[v]))}. Strelica vodi od roditelja ka detetu.${extra.length ? ` ${list(extra.map((v) => g.nodes[v]))} ${extra.length === 1 ? "ima" : "imaju"} više roditelja iz istog sloja: uslov ${code("depth[v] == d")} prima i drugi dolazak, jer je jednako kratak.` : ""}${next.includes(g.goal) ? " Cilj je u ovom sloju, pa se posle njega staje." : ""}` : "Novi sloj je prazan, a cilj nije dostignut. Puta nema." });
      }
      if (depth[g.goal] == null) { f.push({ done: [], dag, depth, answer: [], hl: ["while !layer.is_empty() && depth[goal] == FAR {"], say: "Odgovor je prazan spisak." }); return f; }
      const out = [], walk = (path) => { const v = path[0]; if (v === 0) { out.push(path); return; } for (const p of par[v]) walk([p, ...path]); };
      walk([g.goal]);
      out.slice(0, 4).forEach((p, k) => f.push({ done: out.slice(0, k), cur: p, dag, depth, hl: k === 0 ? ["collect(goal, start, &parents, &words, &mut Vec::new(), &mut out);", "out.push(path.iter().rev()"] : ["out.push(path.iter().rev()"],
        say: k === 0 ? `Sada se ide unazad: od cilja, preko svakog roditelja, do početka. Prvi niz je ${code(arrow(p, g))}. Put je skupljen od kraja, pa se okreće pre upisa.` : `Sledeći roditelj daje ${code(arrow(p, g))}.` }));
      f.push({ done: out, dag, depth, answer: out.map((p) => p.map((i) => g.nodes[i])), hl: ["collect(goal, start, &parents, &words, &mut Vec::new(), &mut out);"], say: `Odgovor: ${many(out.length)}. Svaka strelica do koje se od cilja stiže unazad je deo bar jednog niza; ostale strelice vode u slepe ulice i nikad se ne čitaju.` });
      return f;
    },
    draw: (f, input) => { const g = build(input); return [...drawGraph(g, look(f, (i) => f.depth?.[i])), ...pathLines(352, "nizovi sastavljeni od cilja", f.done, g)]; },
    article: [
      ["Ideja", `
        <p>Umesto celih nizova pamte se samo grane: za svaku reč spisak reči iz kojih se u nju stiže najkraćim putem. To je mali ${concept("graf", "graf")} bez krugova, i svaki put kroz njega od početka do cilja je jedan od traženih nizova. Pretraga ga gradi, a ${concept("vracanje-unazad", "vraćanje unazad")} ga čita.</p>`],
      ["Zašto se čita od cilja", `
        <p>Od početka vode strelice i u reči koje nikad ne stignu do cilja. Kad bi se čitalo od početka, obilazile bi se i te slepe ulice. Od cilja unazad vode samo strelice koje su na nekom najkraćem putu: svaki roditelj reči na udaljenosti k je na udaljenosti k − 1, i tako sve do početka. Zato je čitanje srazmerno veličini odgovora.</p>`],
      ["Zašto je tačno", `
        <p>U ${code("parents[v]")} je reč u tačno kad je ${code("depth[u] + 1 == depth[v]")} i u, v su susedi. Svaki najkraći put do v prolazi kroz neku takvu u, i obrnuto, najkraći put do u produžen sa v je najkraći do v. Indukcijom po dubini, putevi kroz roditelje od cilja do početka su tačno svi najkraći nizovi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n + K)</b>: pretraga je kao u zadatku 127, a sastavljanje je srazmerno ukupnoj dužini odgovora K. Ograničenje zadatka kaže da je K najviše 100.000.</p>
        <p><b>Memorija, O(m · n)</b>: svaka reč ima najviše 25 · m roditelja, a u praksi nekoliko.</p>`],
      ["Zamke", `
        <ul><li><b>Upis roditelja samo pri prvom dolasku.</b> Tada svaka reč ima jednog roditelja, i nađe se samo jedan niz.</li>
        <li><b>Roditelj iz istog sloja.</b> Uslov ${code("depth[v] == d")} odbacuje grane između reči iste dubine, koje nisu na najkraćem putu.</li>
        <li><b>Nastavak posle cilja.</b> Petlja staje čim je cilj dobio dubinu, ali tek posle celog sloja, da bi cilj dobio sve roditelje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Dubina ${code("usize::MAX")} znači „još neviđeno“; imenovana je ${code("FAR")}, da se ne meša sa pravom dubinom. Vidi ${concept("const", "const")}.</li>
        <li>${code("collect")} je rekurzija koja dopisuje u jedan zajednički ${code("path")} i skida sa njega na povratku; kopira se samo gotov niz.</li>
        <li>Pomoćne funkcije su unutar glavne, pa im se rečnik i roditelji prosleđuju kao parametri.</li></ul>`],
    ],
  };

  // ---------- 4. dvosmerna ----------
  const both = {
    id: "dvosmerna", tab: "4. Dvosmerna", name: "Dvosmerna pretraga, pa obilazak grana", file: "bidirectional", title: "Talasi sa oba kraja, grane ka cilju", height: 470, best: true, technique: ["Bidirectional BFS", "Depth-first search"],
    time: "O(m² · n + K)", space: "O(m · n)",
    lead: "Kao u 127, talasi kreću sa početka i sa cilja i uvek se širi manji. Usput se pamte grane, uvek u smeru ka cilju. Kad se talasi dodirnu, krug se završi do kraja, i svi nizovi se pročitaju od početka kroz zapamćene grane.",
    pro: "Obiđe najmanje reči; u gustom rečniku i bez puta višestruko brže", con: "Najviše knjigovodstva: strana, krug i odložene grane",
    why: [["Prednost", "Svaki talas ide do pola puta."], ["Mana", "Grane iz talasa sa početka mogu da vode u slepe ulice, pa se pri čitanju ponekad uđe u njih."]],
    frames(input) {
      const g = build(input), f = [];
      if (g.missing) return [missingFrame(input)];
      const side = { 0: "b", [g.goal]: "e" }, lvl = { 0: 0, [g.goal]: 0 }, dag = [];
      let front = [0], back = [g.goal], forward = true, met = false, round = 0;
      const snap = (o) => f.push({ done: [], dag: [...dag], side: { ...side }, lvl: { ...lvl }, seen: Object.keys(side).map(Number), ...o });
      snap({ hl: ["let (mut front, mut back) = (vec![start], vec![goal]);"], say: `Dva talasa: ${code(input.begin)} sa početka i ${code(input.end)} sa cilja. Natpis ispod reči kaže sa koje je strane i u kom koraku viđena.` });
      while (front.length && back.length && !met) {
        let swapped = false;
        if (front.length > back.length) { [front, back] = [back, front]; forward = !forward; swapped = true; }
        round++;
        const mine = forward ? "b" : "e", theirs = forward ? "e" : "b", name = forward ? "sa početka" : "sa cilja";
        const next = [], pending = [], meeting = [], fresh = {};
        for (const u of front) for (const v of nextTo(g, u)) {
          if (side[v] === theirs) { met = true; meeting.push([u, v]); }
          else if (side[v] == null) { side[v] = mine; lvl[v] = lvl[u] + 1; fresh[v] = round; next.push(v); pending.push([u, v]); }
          else if (side[v] === mine && fresh[v] === round) pending.push([u, v]);
        }
        const keep = met ? meeting : pending, edges = keep.map(([u, v]) => (forward ? key(u, v) : key(v, u)));
        if (met) for (const v of next) { delete side[v]; delete lvl[v]; }
        dag.push(...edges);
        snap({ hotEdges: edges, hits: met ? [] : next, hl: met ? ["meeting.push((u, v));", "let keep = if met { meeting } else { pending };"] : [...(swapped ? ["mem::swap(&mut front, &mut back);"] : []), ...(next.length ? ["next.push(v);", forward ? "toward[u].push(v);" : "toward[v].push(u);"] : [])],
          say: met ? `Talas ${name} dodiruje drugi talas: ${list([...new Set(meeting.map(([, v]) => g.nodes[v]))])}. Krug se ipak završava do kraja, da bi se našle <b>sve</b> grane susreta (${meeting.length}). Grane ka novim rečima iz ovog kruga se odbacuju: ne vode do drugog talasa.` : next.length ? `${swapped ? `Talas ${name} je sada manji, pa se on širi. ` : round === 1 ? "Oba talasa imaju po jednu reč, pa se širi talas sa početka. " : `Širi se talas ${name}. `}Nove reči: ${list(next.map((v) => g.nodes[v]))}.${!forward ? " Grane iz talasa sa cilja se upisuju okrenute, da bi i one pokazivale ka cilju." : ""}${pending.length > next.length ? " Neka reč je dobila više grana u istom krugu, kao više roditelja." : ""}` : `Talas ${name} nije dobio nijednu novu reč, a drugi nije dodirnut. Puta nema.` });
        front = met ? [] : next;
      }
      if (!met) { snap({ answer: [], hl: ["while !front.is_empty() && !back.is_empty() && !met {"], say: "Odgovor je prazan spisak." }); return f; }
      const out = [], toward = (u) => dag.filter((k) => k.startsWith(`${u}>`)).map((k) => Number(k.split(">")[1]));
      const walk = (path) => { const u = path.at(-1); if (u === g.goal) { out.push(path); return; } for (const v of toward(u)) walk([...path, v]); };
      walk([0]);
      out.slice(0, 4).forEach((p, k) => snap({ done: out.slice(0, k), cur: p, hl: k === 0 ? ["walk(start, goal, &toward, &words, &mut Vec::new(), &mut out);", "out.push(path.iter().map("] : ["out.push(path.iter().map("], say: k === 0 ? `Sve grane pokazuju ka cilju, pa se nizovi čitaju od početka, redom kojim idu. Prvi: ${code(arrow(p, g))}.` : `Sledeći: ${code(arrow(p, g))}.` }));
      snap({ done: out, answer: out.map((p) => p.map((i) => g.nodes[i])), hl: ["walk(start, goal, &toward, &words, &mut Vec::new(), &mut out);"], say: `Odgovor: ${many(out.length)}. Talasi su zajedno videli ${wordsOf(Object.keys(side).length)} od ${g.n}.` });
      return f;
    },
    draw: (f, input) => { const g = build(input); return [...drawGraph(g, look(f, (i) => (f.side?.[i] ? `${f.side[i] === "b" ? "▶" : "◀"}${f.lvl[i]}` : undefined))), ...pathLines(352, "nizovi kroz zapamćene grane", f.done, g)]; },
    article: [
      ["Ideja", `
        <p>${concept("dvosmerna-pretraga-u-sirinu", "Dvosmerna pretraga u širinu")} iz zadatka <a href="../leetcode_0127_word_ladder/index.html#dvosmerna">127</a>, sa dve izmene. Prvo, pamte se grane, kao roditelji u prethodnom rešenju, ali sve okrenute ka cilju. Drugo, ne staje se na prvom dodiru, nego se krug završi, jer svaka grana između talasa daje druge nizove.</p>`],
      ["Kako se pamte grane", `
        <p>Kad talas sa početka iz u nađe novu reč v, upisuje se u → v. Kad talas sa cilja iz u nađe v, upisuje se v → u, jer je v dalje od cilja. Tako svi putevi kroz zapamćene grane idu od početka ka cilju, i mogu se čitati od početka, bez okretanja.</p>
        <p>Grane ka novim rečima čekaju kraj kruga u ${code("pending")}. Ako je u tom krugu došlo do susreta, odbacuju se: nove reči su predaleko da bi bile na najkraćem putu, jer je put već zatvoren granama susreta.</p>`],
      ["Zašto je tačno", `
        <p>Kao u 127, posle susreta u krugu k + 1 najkraći put ima k + 1 korak, i svaki takav put prelazi iz jednog talasa u drugi tačno jednom granom susreta. Deo puta u svakom talasu je najkraći put do te strane, pa je sastavljen od zapamćenih grana. Obrnuto, svaki put od početka do cilja kroz zapamćene grane ima tačno k + 1 korak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n + K)</b> u najgorem slučaju, kao rešenje sa roditeljima, a u proseku talasi obiđu mnogo manje reči. Čitanje grana od početka ponekad uđe u slepu ulicu iz talasa sa početka, ali takvih grana ima najviše koliko i reči u tom talasu.</p>
        <p><b>Memorija, O(m · n)</b> za grane i oznake.</p>`],
      ["Zamke", `
        <ul><li><b>Grane iz talasa sa cilja nisu okrenute.</b> Tada bi se nizovi lomili na sredini.</li>
        <li><b>Prekid na prvom dodiru.</b> Dužina bi bila tačna, ali bi nedostajali nizovi kroz ostale grane susreta.</li>
        <li><b>Više roditelja.</b> Reč viđena u istom krugu iz dve reči mora dobiti obe grane; zato se pamti krug u kom je viđena (${code("round_of")}).</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Strana reči je jedan bajt: 0, 1 ili 2. Tako je provera „pripada li drugom talasu“ jedno čitanje niza, bez skupa.</li>
        <li>${concept("mem-swap", "mem::swap")} zameni talase, a ${code("forward")} pamti koji je koji, da se grane upišu u pravom smeru.</li>
        <li>${code("let keep = if met { meeting } else { pending };")} premesti ceo spisak, bez kopiranja.</li></ul>`],
    ],
  };

  /** Provera nezavisno od scena: svaki niz je ispravan i najkraći, nema ponavljanja, i ima ih koliko i najkraćih puteva. */
  function valid({ begin, end, words }, ans) {
    const dict = new Set(words);
    if (!Array.isArray(ans)) return false;
    if (!dict.has(end)) return ans.length === 0;
    const all = [begin, ...words.filter((w) => w !== begin)], dist = new Map([[begin, 0]]), ways = new Map([[begin, 1]]), queue = [begin];
    for (const w of queue) for (const v of all) if (oneApart(w, v)) {
      if (!dist.has(v)) { dist.set(v, dist.get(w) + 1); ways.set(v, 0); queue.push(v); }
      if (dist.get(v) === dist.get(w) + 1) ways.set(v, ways.get(v) + ways.get(w));
    }
    if (!dist.has(end)) return ans.length === 0;
    const ok = (p) => p.length === dist.get(end) + 1 && p[0] === begin && p.at(-1) === end && p.every((w, k) => k === 0 || (dict.has(w) && oneApart(p[k - 1], w)));
    return ans.every(ok) && new Set(ans.map((p) => p.join())).size === ans.length && ans.length === ways.get(end);
  }
  function parse(q) {
    const word = (s, what) => { const w = s.trim(); if (!/^[a-z]+$/.test(w)) throw new Error(`${what}: samo mala slova a–z.`); return w; };
    const begin = word(q.b, "početna reč"), end = word(q.e, "ciljna reč");
    const words = q.w.split(/[\s,]+/).filter(Boolean).map((w) => word(w, "rečnik"));
    if (!words.length) throw new Error("rečnik: bar jedna reč.");
    if (words.length > MAX_WORDS) throw new Error(`rečnik: za prikaz najviše ${MAX_WORDS} reči.`);
    if (begin.length > MAX_LEN) throw new Error(`reči: najviše ${MAX_LEN} slova.`);
    if ([end, ...words].some((w) => w.length !== begin.length)) throw new Error("sve reči moraju da budu iste dužine.");
    if (begin === end) throw new Error("početna i ciljna reč moraju da se razlikuju.");
    if (new Set(words).size !== words.length) throw new Error("rečnik: reči se ne ponavljaju.");
    const input = { begin, end, words };
    build(input);
    return input;
  }
  function random(rnd) {
    for (;;) {
      const len = 2 + Math.floor(rnd() * 3), letters = 2 + Math.floor(rnd() * 3), make = () => Array.from({ length: len }, () => String.fromCharCode(97 + Math.floor(rnd() * letters))).join("");
      const words = [...new Set(Array.from({ length: 3 + Math.floor(rnd() * 10) }, make))].slice(0, MAX_WORDS);
      const begin = make(), end = rnd() < 0.85 ? words[Math.floor(rnd() * words.length)] : make();
      if (begin === end) continue;
      try { return parse({ b: begin, e: end, w: words.join(", ") }); } catch { /* ne staje na scenu, pa novi pokušaj */ }
    }
  }

  LC.start({
    number: 126, title: "Word Ladder II", difficulty: "Teško", url: "https://leetcode.com/problems/word-ladder-ii/",
    meta: {
      date: "2026-12-17",
      card: "najmanje-koraka",
      summary: "Svi najkraći nizovi reči od početne do ciljne, kad se u svakom koraku menja jedno slovo, a svaka nova reč mora da bude u rečniku.",
      topics: ["Graph", "Strings"],
      techniques: ["Bidirectional BFS", "Iterative deepening", "Depth-first search", "Breadth-first search", "Backtracking"],
      structures: ["Graph", "HashMap", "Vec"],
      rust: ["clone", "const", "entry", "let else", "mem::swap"],
    },
    input: {
      fields: [{ id: "b", label: "početna", size: 6 }, { id: "e", label: "ciljna", size: 6 }, { id: "w", label: "rečnik", size: 40 }],
      presets: [
        { label: "Reč sa dva roditelja", values: { b: "red", e: "tax", w: "ted, tex, red, tax, tad, den, rex, pee" } },
        { label: "LeetCode 1", values: { b: "hit", e: "cog", w: "hot, dot, dog, lot, log, cog" } },
        { label: "LeetCode 2", values: { b: "hit", e: "cog", w: "hot, dot, dog, lot, log" } },
        { label: "Šest redosleda", values: { b: "aaa", e: "bbb", w: "aab, aba, baa, abb, bab, bba, bbb" } },
        { label: "Cilj odsečen", values: { b: "abc", e: "xyz", w: "abd, xbc, xbd, xyz" } },
        { label: "Jedan korak", values: { b: "a", e: "c", w: "a, b, c" } },
      ],
      parse,
      random,
      valid,
    },
    scenes: [task, deepening, paths, parents, both],
    compare: {
      nLabel: "broj reči u rečniku", race: [10, 30, 100, 300, 500],
      layouts: [["dense", "gust rečnik"], ["sparse", "retki susedi"], ["none", "puta nema"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Za svaku veličinu se smenjuje 8 različitih rečnika. Gust rečnik: reči od 4 slova iz azbuke od 5 slova, pa najkraćih nizova obično ima više. Retki susedi: reči od 5 slova iz cele azbuke, sa jednim podmetnutim nizom. Puta nema: kao gust, ali cilj nema nijednog suseda. Pretraga sa granicom se kad puta nema meri samo do 30 reči, jer bi dalje trajala satima. Zadatak dozvoljava do 500 reči.",
      verdictTitle: "Izabrano: dvosmerna pretraga, pa obilazak grana",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const d = at("dense", 500), s = at("sparse", 500), z = at("none", 500);
        const names = { iterative_deepening: "granica raste", path_queue: "red nizova", parent_lists: "roditelji" }, kinds = { dense: "gust", sparse: "retki susedi", none: "bez puta" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => { const k = Object.keys(names).filter((p) => b[p] != null).sort((p, q) => b[p] - b[q])[0]; return b[k] < b.bidirectional * 0.95 ? [`${kinds[l]}, n = ${num(b.n)}: ${names[k]} ${us(b[k])} prema ${us(b.bidirectional)}`] : []; }));
        return `<p>Za gust rečnik od 500 reči dvosmerna pretraga završi za ${us(d.bidirectional)}, a kad puta nema za ${us(z.bidirectional)}.</p>
        <ul><li><b>Zašto ne roditelji:</b> ista složenost, ali krug oko početka obuhvati više reči. Za gust rečnik traje ${x(d.parent_lists, d.bidirectional)} puta duže, a bez puta ${x(z.parent_lists, z.bidirectional)} puta.</li>
        <li><b>Zašto ne red nizova:</b> kopira delimične nizove. Za gust rečnik ${x(d.path_queue, d.bidirectional)} puta duže, a bez puta ${x(z.path_queue, z.bidirectional)} puta.</li>
        <li><b>Zašto ne granica koja raste:</b> eksponencijalna je. Za gust rečnik od 500 reči traje ${x(d.iterative_deepening, d.bidirectional)} puta duže, a bez puta je kod 100 reči merenje odustalo.</li>
        <li><b>Gde izabrano gubi:</b> kod retkih suseda sva tri rešenja sa pretragom u širinu rade isti mali posao (za 500 reči ${us(s.parent_lists)} prema ${us(s.bidirectional)}), jer najviše košta pravljenje rečnika. Razlike veće od 5 %: ${loses.length ? loses.join("; ") : "nema ih"}.</li></ul>`;
      },
      article: [
        ["Šta ko pamti", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>kad nastaju nizovi</th></tr></thead><tbody>
          <tr><td>granica raste</td><td>jedan put</td><td>tokom pretrage, za svaku granicu iznova</td></tr>
          <tr><td>red nizova</td><td>sve delimične nizove</td><td>tokom pretrage</td></tr>
          <tr><td>roditelji</td><td>grane ka prethodnom sloju</td><td>posle, od cilja unazad</td></tr>
          <tr><td>dvosmerna</td><td>grane ka cilju, iz oba talasa</td><td>posle, od početka</td></tr></tbody></table>`],
        ["Grane umesto nizova", `
          <p>Najvažnija razlika je između drugog i trećeg rešenja. Nizova može biti eksponencijalno mnogo, a grana nikad više od 25 · m po reči. Rešenja koja pamte grane plaćaju nizove samo jednom, na kraju, i samo one koji su deo odgovora.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Udaljenost od cilja, pa pretraga u dubinu od početka.</b> Pretraga u širinu od cilja zapiše udaljenost svake reči, a pretraga u dubinu od početka ide samo u reči čija je udaljenost za jedan manja. Isto kao rešenje sa roditeljima, samo se umesto spiskova pamti broj.</li>
          <li><b>Pretraga u dubinu bez granice</b>, koja pamti najkraći nađen put i odbacuje duže. I dalje eksponencijalna, a teže je dokazati da nije izgubila neki niz.</li>
          <li><b>Kante po obrascu i poređenje svih parova</b> za nalaženje suseda. Objašnjeni su u zadatku 127; ovde sva rešenja koriste zamenu slova, da bi se razlikovala samo po tome kako skupljaju nizove.</li></ul>`],
        ["Kada koje rešenje", `
          <ul><li><b>Veliki graf, cilj poznat:</b> dvosmerna pretraga.</li>
          <li><b>Treba jednostavno i dovoljno brzo:</b> roditelji, pa vraćanje od cilja.</li>
          <li><b>Malo memorije, ogroman graf:</b> granica koja raste.</li>
          <li><b>Nizova je sigurno malo, a kod treba da bude kratak:</b> red nizova.</li></ul>`],
      ],
    },
  });
})();
