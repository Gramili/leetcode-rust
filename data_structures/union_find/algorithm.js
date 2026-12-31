// Union-Find: grupe koje se samo spajaju. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const N = 8, NAMES = "ABCDEFGH", L = (i) => NAMES[i], MILLION = 1000000;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const KRUSKAL = "algorithms/kruskal", ISLANDS = "problems/leetcode_0200_number_of_islands";
  const top = (left, right) => [...(left ? [label("top", 8, 22, left)] : []), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];
  const START = () => Array.from({ length: N }, (_, i) => i);

  // ---------- grupe ----------
  const rootOf = (parent, x) => { while (parent[x] !== x) x = parent[x]; return x; };
  const pathOf = (parent, x) => { const path = [x]; while (parent[x] !== x) path.push((x = parent[x])); return path; };
  const groupsOf = (parent) => { const g = new Map(); parent.forEach((_, x) => { const r = rootOf(parent, x); g.set(r, [...(g.get(r) ?? []), x]); }); return [...g.values()]; };
  const wordsOf = (parent) => groupsOf(parent).map((g) => g.map(L).join("")).join(" ");
  const answerOf = (parent, [a, b]) => `grupe: ${wordsOf(parent)}; ${L(a)} i ${L(b)}: ${rootOf(parent, a) === rootOf(parent, b) ? "ista" : "različite"}`;
  const deepest = (parent) => Math.max(...parent.map((_, x) => pathOf(parent, x).length - 1));
  const ended = (parent, [a, b]) => `${L(a)} i ${L(b)} ${rootOf(parent, a) === rootOf(parent, b) ? "<b>jesu</b> u istoj grupi" : "<b>nisu</b> u istoj grupi"}`;

  // ---------- crtanje ----------
  const COL = 88, X0 = (W - N * COL) / 2, rowX = (i) => X0 + i * COL + 12;
  /** Svaki list dobija svoju kolonu, a roditelj stoji iznad sredine svoje dece. */
  function drawForest(parent, { look = () => "idle", edge = () => "idle", y0 = 40, pitch = 56, w = 44, h = 28, col = COL, x0 = X0, names = NAMES, key = "" } = {}) {
    const kids = parent.map(() => []), x = {}, y = {}, out = []; let next = 0;
    parent.forEach((p, v) => { if (p !== v) kids[p].push(v); });
    const place = (v, d) => { y[v] = y0 + d * pitch; if (!kids[v].length) x[v] = x0 + (next++ + 0.5) * col; else { kids[v].forEach((k) => place(k, d + 1)); x[v] = (x[kids[v][0]] + x[kids[v].at(-1)]) / 2; } };
    parent.forEach((p, v) => { if (p === v) place(v, 0); });
    parent.forEach((p, v) => { if (p !== v) out.push(mark.link(`${key}e${v}`, x[v], y[v], x[p], y[p] + h + 1, { arrow: true, state: edge(v) })); });
    parent.forEach((p, v) => out.push(mark.cell(`${key}n${v}`, x[v] - w / 2, y[v], w, h, names[v], { size: 15, round: true, state: look(v) })));
    return out;
  }
  /** Red niza: u polju je ono što piše u memoriji, a ispod njega čije je to polje. */
  const drawRow = (key, y, name, cells, look = () => "idle", sub = true) => [label(key + "l", 8, y - 8, name), ...cells.map((t, i) => mark.cell(key + i, rowX(i), y, 64, 30, String(t), { size: 15, sub: sub ? L(i) : "", state: look(i) }))];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Spajanje grupa kao jedan jedini upis", height: 392,
    lead: "Elementi se postepeno povezuju u grupe, i stalno se pita da li su dva u istoj. Slika pokazuje zašto oznaka uz svaki element čini spajanje skupim, i kako predstavnik grupe to svede na jedan upis.",
    article: [
      ["Šta se traži", `
        <p>Ima n elemenata, svaki u početku sam. Stižu vesti oblika „A i B pripadaju zajedno“, a između njih pitanja „jesu li A i B u istoj grupi“. Struktura zato ima dve operacije: ${code("union(a, b)")} spoji dve grupe, a ${code("find(x)")} kaže ko predstavlja grupu elementa x.</p>
        <p>Dva naloga sa istom adresom, dva polja slike iste boje, dva računara na istom kablu: svuda su grupe posledica pojedinačnih veza, a niko ih ne zna unapred.</p>`],
      ["Veze nisu odgovor", `
        <p>Veze A–B i B–C znače da su i A i C zajedno, iako to niko nije rekao. Ko pamti samo veze, na svako pitanje mora da krene od jednog elementa i obiđe sve do kojih može da stigne (${page("algorithms/bfs", "breadth-first search")}). To je O(n + broj veza) po pitanju, i svaki put iz početka.</p>`],
      ["Ključno zapažanje", `
        <p>Pitanje je samo da li je grupa <b>ista</b>, a ne kako su povezani. Zato je dovoljno da svaka grupa ima jednog predstavnika i da svaki element nekako stigne do njega.</p>
        <p>Ako svaki element piše ime predstavnika, odgovor je trenutan, ali spajanje mora da ispravi sve članove jedne grupe. Ako umesto toga element pokazuje ka nekom drugom iz grupe, a tek poslednji u nizu je predstavnik, spajanje je <b>jedan upis</b>: jedan predstavnik pokaže na drugog. Svi ispod njega su istog trenutka promenili grupu, a da ih niko nije dodirnuo.</p>`],
      ["Šta se time platilo", `
        <p>Put do predstavnika više nije jedan korak. Pitanje „jesu li ista grupa“ sada košta onoliko koliko je put dug, pa sve zavisi od toga koliko duboka stabla nastanu. Druga scena pokazuje koliko loše može da bude, a treća dva pravila koja to sprečavaju.</p>`],
    ],
    frames({ joins, ask }) {
      const f = [], before = START(); let last = null;
      joins.forEach(([a, b], i) => { if (rootOf(before, a) !== rootOf(before, b)) { last = i; before[rootOf(before, b)] = rootOf(before, a); } });
      // Stanje pred poslednje spajanje koje zaista nešto menja; predstavnik je prvi po abecedi.
      const sets = START(); joins.slice(0, last).forEach(([a, b]) => { const [x, y] = [rootOf(sets, a), rootOf(sets, b)]; sets[Math.max(x, y)] = Math.min(x, y); });
      const flat = sets.map((_, x) => Math.min(...groupsOf(sets).find((g) => g.includes(x))));
      const [a, b] = joins[last], to = flat[a], from = flat[b], moved = flat.flatMap((r, x) => (r === from ? [x] : []));
      const after = flat.map((r) => (r === from ? to : r)), hung = [...flat]; hung[from] = to;
      f.push({ kind: "ties", upto: 0, top: "svako je sam", right: `grupa: ${N}`, say: `Osam elemenata, svaki u svojoj grupi. Stizaće vesti o tome ko sa kim pripada zajedno, a na kraju se pita za ${L(ask[0])} i ${L(ask[1])}.` });
      const end = START(); joins.forEach(([p, q]) => { end[rootOf(end, p)] = rootOf(end, q); });
      f.push({ kind: "ties", upto: joins.length, ask, top: `veze: ${joins.map(([p, q]) => L(p) + L(q)).join(", ")}`, right: `grupa: ${groupsOf(end).length}`, say: `Sve vesti odjednom, kao lukovi. Da li su ${L(ask[0])} i ${L(ask[1])} u istoj grupi, vidi se tek kad se lukovi prate od jednog do drugog. Ko pamti samo veze, to radi za svako pitanje iz početka.` });
      f.push({ kind: "labels", row: flat, look: {}, top: `pre spajanja ${L(a)} i ${L(b)}`, right: "pitanje: 2 čitanja", say: `Vratimo se na trenutak pre poslednje vesti koja nešto menja. Uz svaki element piše <b>oznaka njegove grupe</b>. Svako pitanje je sada poređenje dve oznake, ma koliko grupa bila velika.` });
      f.push({ kind: "labels", row: after, look: Object.fromEntries(moved.map((x) => [x, "compare"])), top: `spajanje ${L(a)} i ${L(b)}`, right: `pregledano: ${N}, prepisano: ${moved.length}`, say: `Spajanje dve grupe traži da svi iz jedne dobiju oznaku druge. Elemenata sa oznakom ${L(from)} ima ${moved.length}, ali da bi se oni našli, pregledano je svih ${N}. Odgovor je jeftin, promena je skupa.` });
      f.push({ kind: "forest", parent: flat, hot: null, top: "isto stanje, pre spajanja", right: `grupa: ${groupsOf(flat).length}`, say: "Isto to stanje, zapisano drugačije: element ne pamti ime grupe, nego <b>pokazuje</b> na njenog predstavnika. Predstavnik je onaj koji ne pokazuje ni na koga." });
      f.push({ kind: "forest", parent: hung, hot: from, moved, top: `spajanje ${L(a)} i ${L(b)}`, right: "upisa: 1", say: `Predstavnik ${L(from)} pokaže na predstavnika ${L(to)}. To je <b>jedan upis</b>, a broj elemenata koji su time dobili drugog predstavnika je ${moved.length}: ko god krene strelicama, sada stigne do ${L(to)}.` });
      f.push({ kind: "forest", parent: hung, hot: null, deep: true, answer: answerOf(end, ask), top: "cena se preselila u dubinu", right: `najduži put: ${deepest(hung)}`, say: `Platilo se dužim putem: ${deepest(hung) > 1 ? "neki elementi su sada dva koraka od predstavnika" : "ovde je put još jedan korak, ali svako sledeće spajanje može da ga produži"}. Ako se stabla puste da rastu kako stignu, put može da bude dug koliko i grupa. Na kraju, ${ended(end, ask)}.` });
      return f;
    },
    draw(f, { joins }) {
      const out = top(f.top, f.right);
      if (f.kind === "ties") return [...out, ...joins.slice(0, f.upto).map(([a, b], i) => mark.arc("j" + i, rowX(Math.min(a, b)) + 32, rowX(Math.max(a, b)) + 32, 232, { state: "active", lift: 24 + Math.abs(a - b) * 20 })), ...NAMES.split("").map((c, i) => mark.cell("n" + i, rowX(i), 236, 64, 40, c, { size: 18, round: true, state: f.ask?.includes(i) ? "found" : "idle" }))];
      if (f.kind === "labels") return [...out, ...NAMES.split("").map((c, i) => mark.cell("n" + i, rowX(i), 120, 64, 40, c, { size: 18, round: true, state: f.look[i] ?? "idle" })), ...drawRow("r", 210, "oznaka grupe", f.row.map(L), (i) => f.look[i] ?? "idle")];
      const far = f.deep ? f.parent.flatMap((_, x) => (pathOf(f.parent, x).length - 1 === deepest(f.parent) ? pathOf(f.parent, x) : [])) : [];
      return [...out, ...drawForest(f.parent, { y0: 70, pitch: 76, h: 32, look: (v) => (f.hot === v ? "active" : f.moved?.includes(v) ? "seen" : far.includes(v) ? "compare" : "idle"), edge: (v) => (f.hot === v ? "active" : far.includes(v) ? "compare" : "idle") }), ...drawRow("r", 320, "roditelj", f.parent.map(L), (i) => (f.hot === i ? "active" : "idle"))];
    },
  };

  // ---------- 1. oznake ----------
  const labels = {
    id: "oznake", tab: "1. Oznake", name: "Oznake grupa", file: "labels", title: "Svako pamti svoju grupu, pa spajanje prepisuje", height: 290,
    time: "O(n)", space: "O(n)",
    lead: "Jedan niz: uz svaki element piše oznaka grupe. Pitanje je poređenje dva broja, a spajanje prolazi ceo niz.",
    pro: "Pitanje je uvek tačno dva čitanja, bez petlje; brže od toga ne može", con: "Svako spajanje koje nešto menja pregleda svih n elemenata",
    article: [
      ["Ideja", `
        <p>Oznaka je broj. Na početku svaki element nosi svoj, pa su sve grupe različite. ${code("union")} nađe dve oznake, i ako su različite, svako pojavljivanje prve zameni drugom.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog spajanja važi: dva elementa imaju istu oznaku tačno kad su u istoj grupi. Spajanje menja samo elemente stare grupe, i sve ih menja na isti način, pa se nijedna treća grupa ne pokvari.</p>`],
      ["Gde je skupo", `
        <p>Niz ne kaže ko sve nosi neku oznaku, pa se pregleda od početka do kraja, i kad je grupa od jednog elementa. Da se n elemenata spoji u jednu grupu, treba n − 1 spajanja, dakle O(n²) ukupno. Za 100.000 elemenata to je deset milijardi pregleda.</p>`],
      ["Može li bolje sa istom idejom", `
        <p>Može: uz svaku oznaku čuvaj i spisak članova, pa prepisuj samo manju grupu. Element tada promeni oznaku najviše log₂ n puta, jer se posle svake promene nalazi u bar dvostruko većoj grupi. Ukupno je O(n log n) za sva spajanja, uz pitanje i dalje u O(1). Isti argument, o duplo većoj grupi, u trećoj sceni drži stabla plitkim.</p>`],
      ["Zamka", `
        <p>${code("self.label[a]")} mora da se pročita <b>pre</b> petlje. Ako se u petlji stalno poredi sa ${code("self.label[a]")}, prvi put kad se prepiše baš element a, stara oznaka je nestala, i ostatak grupe ostane neprepisan. U Rustu bi takav kod stao već na pozajmicama, jer petlja drži ceo niz.</p>`],
    ],
    frames({ joins, ask }) {
      const label = START(), f = []; let total = 0;
      const snap = (o) => f.push({ row: [...label], right: `prepisano: ${total}`, look: {}, ...o });
      snap({ top: "na početku", hl: ["label: (0..n).collect(),"], say: "Svaki element je sam, i oznaka grupe je njegovo ime. U kodu su to brojevi od 0 do 7, a ovde slova." });
      joins.forEach(([a, b], step) => {
        const [old, now] = [label[a], label[b]], cap = `${step + 1}. spajanje: ${L(a)} i ${L(b)}`;
        if (old === now) return snap({ look: { [a]: "seen", [b]: "seen" }, top: cap, hl: ["if old == new {"], say: `${L(a)} i ${L(b)} već nose istu oznaku, ${L(now)}. Nema šta da se spaja, i petlja se i ne pokrene.` });
        const hit = label.flatMap((l, x) => (l === old ? [x] : [])); hit.forEach((x) => { label[x] = now; }); total += hit.length;
        snap({ look: { [b]: "seen", ...Object.fromEntries(hit.map((x) => [x, "compare"])) }, top: cap, hl: ["for label in &mut self.label {", "*label = new;"], say: `Oznaka elementa ${L(a)} je ${L(old)}, a elementa ${L(b)} je ${L(now)}. Prolazi se ceo niz, i svako ${L(old)} postaje ${L(now)}. Prepisano: ${hit.length}, pregledano: ${N}.` });
      });
      snap({ look: { [ask[0]]: "found", [ask[1]]: "found" }, top: `pitanje: ${L(ask[0])} i ${L(ask[1])}`, right: `ukupno prepisano: ${total}`, answer: answerOf(label, ask), hl: ["self.find(a) == self.find(b)"], say: `Dva čitanja: ${L(label[ask[0]])} i ${L(label[ask[1]])}. Dakle, ${ended(label, ask)}. Pitanje je ovde najjeftinije od sva tri rešenja.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...NAMES.split("").map((c, i) => mark.cell("n" + i, rowX(i), 80, 64, 40, c, { size: 18, round: true, state: f.look[i] ?? "idle" })), ...drawRow("r", 180, "oznaka grupe", f.row.map(L), (i) => f.look[i] ?? "idle")],
  };

  // ---------- 2. stabla bez pravila ----------
  const walkText = (path) => (path.length === 1 ? `${L(path[0])} je sam svoj predstavnik` : `od ${L(path[0])} se stiže do ${L(path.at(-1))} (${steps(path.length - 1)})`);
  const rootsText = (p, q) => (p.length + q.length === 2 && p[0] !== q[0] ? `${L(p[0])} i ${L(q[0])} su već koreni svojih stabala, pa penjanja nema.` : `Traže se koreni: ${walkText(p)}, a ${walkText(q)}.`);
  const bothRoots = (x, y) => (x === y ? `Koren je za oba ${L(x)}` : `Koreni su ${L(x)} i ${L(y)}`);
  const forest = {
    id: "stabla", tab: "2. Stabla bez pravila", name: "Stabla bez pravila", file: "forest", title: "Jedan upis, a put raste bez granice", height: 408,
    time: "O(n)", space: "O(n)",
    lead: "Element pamti roditelja, a ne grupu. Spajanje je jedan upis, ali niko ne pazi ko ide pod koga, pa stablo može da postane lanac.",
    pro: "Najmanje koda; samo spajanje je jedan upis", con: "Put do predstavnika može da prođe kroz celu grupu, i to pri svakom spajanju i svakom pitanju",
    article: [
      ["Ideja", `
        <p>Niz ${code("parent")} je ceo zapis: za svaki element piše na koga pokazuje. Ko pokazuje na sebe, taj je koren i predstavnik grupe. ${code("find")} ide po roditeljima do korena, a ${code("union")} nađe oba korena i prvi okači pod drugi.</p>`],
      ["Zašto se kače koreni, a ne sami elementi", `
        <p>Da se umesto korena okači element a, on bi otišao u drugu grupu, a njegovi dotadašnji roditelji bi ostali u staroj: grupa bi se pocepala. Koren nema roditelja, pa se njegovim vezivanjem ništa ne prekida.</p>`],
      ["Zašto se izrodi", `
        <p>U početnom primeru se A redom spaja sa B, C i D. Svaki put se koren cele grupe okači pod element koji je do tada bio sam. Grupa je svaki put duža za jedan, a A je uvek na njenom dnu. Za n elemenata to je put od n − 1 koraka, i pravljenje je O(n²).</p>
        <p>Ovo nije izmišljen slučaj: isti redosled nastane kad se redom čitaju veze jednog elementa sa svima ostalima.</p>`],
      ["Može i gore od oznaka", `
        <p>Oznake uvek pregledaju n susednih polja. Ovde se pri lancu prelazi do n polja, ali svako sledeće je poznato tek kad se pročita prethodno. Procesor zato ne može da čita unapred. Kako to izgleda u brojkama, pokazuje raspored „zvezda“ u poređenju.</p>`],
      ["Zamka", `
        <p>Poređenje neposrednih roditelja umesto korena, ${code("parent[a] == parent[b]")}, radi na malim primerima, dok su stabla niska. Čim je jedan od dva elementa dublje, dobije se „nisu u istoj grupi“ iako jesu.</p>`],
    ],
    frames({ joins, ask }) {
      const parent = START(), f = []; let total = 0;
      const snap = (o) => f.push({ parent: [...parent], path: [], right: `koraka: ${total}`, ...o });
      snap({ top: "na početku", hl: ["parent: (0..n).collect(),"], say: "Svaki element je koren svog stabla i pokazuje na samog sebe. Strelica će uvek ići od elementa ka roditelju." });
      const climb = (a, b) => { const p = pathOf(parent, a), q = pathOf(parent, b); total += p.length + q.length - 2; return [p, q]; };
      joins.forEach(([a, b], step) => {
        const cap = `${step + 1}. spajanje: ${L(a)} i ${L(b)}`, [p, q] = climb(a, b), x = p.at(-1), y = q.at(-1);
        snap({ path: [...p, ...q], ends: [a, b], top: cap, hl: ["let (a, b) = (self.find(a), self.find(b));", ...(p.length + q.length > 2 ? ["x = self.parent[x];"] : [])], say: `${rootsText(p, q)}${x === y ? " Koren je isti, pa su već u istoj grupi i ništa se ne menja." : ""}` });
        if (x === y) return;
        parent[x] = y;
        snap({ path: [x], fresh: x, top: cap, hl: ["self.parent[a] = b;"], say: `${L(x)} dobija roditelja ${L(y)}. Jedan upis, i cela njegova grupa je promenila predstavnika. Najduži put: ${deepest(parent)}.` });
      });
      const [p, q] = climb(...ask);
      snap({ path: [...p, ...q], ends: ask, done: true, top: `pitanje: ${L(ask[0])} i ${L(ask[1])}`, right: `ukupno koraka: ${total}`, answer: answerOf(parent, ask), hl: ["self.find(a) == self.find(b)"], say: `${bothRoots(p.at(-1), q.at(-1))}, pa ${ended(parent, ask)}. Za to je trebalo ${steps(p.length + q.length - 2)}, a isto pitanje bi i sledeći put koštalo isto toliko.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawForest(f.parent, { y0: 36, pitch: 38, h: 26, look: (v) => (f.done && f.ends.includes(v) ? "found" : f.fresh === v || f.ends?.includes(v) ? "active" : f.path.includes(v) ? "compare" : "idle"), edge: (v) => (f.fresh === v ? "active" : f.path.includes(v) ? "compare" : "idle") }), ...drawRow("r", 354, "", f.parent.map(L), (i) => (f.fresh === i ? "active" : f.path.includes(i) ? "compare" : "idle")).slice(1)],
  };

  // ---------- 3. Union-Find ----------
  /** Kao u Rustu: usput se svaki na kog se stane preveže na dedu. Vraća posećene. */
  const halve = (parent, x) => { const seen = [x]; while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; seen.push(x); } return seen; };
  const full = {
    id: "union-find", tab: "3. Union-Find", name: "Union-Find", file: "union_find", title: "Manja grupa pod veću, a put se usput skraćuje", height: 408, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Isto stablo roditelja, uz dva pravila od po jednog reda: ko ide pod koga odlučuje veličina, a svako penjanje skrati put za sledeće.",
    pro: "Niz od m poziva košta O(m · α(n)), skoro kao O(1) po pozivu; i najgori pojedinačan poziv je O(log n)", con: "Pitanje je skuplje od poređenja dve oznake; grupe se ne mogu razdvojiti; i pitanje menja strukturu",
    article: [
      ["Prvo pravilo: po veličini", `
        <p>Kad se dve grupe spoje, svi iz one koja je okačena udalje se za jedan korak. Neka to bude manja. Veličina se čuva samo uz koren; u ostalim poljima ostane stara vrednost, koju niko ne čita.</p>`],
      ["Zašto je dubina najviše log₂ n", `
        <p>Pratimo jedan element. Udalji se od korena samo kad je njegova grupa manja ili jednaka drugoj, a tada je nova grupa <b>bar dvostruko veća</b> od njegove stare. Grupa krene od 1 i ne može da pređe n, pa se to dogodi najviše log₂ n puta. Za milion elemenata put ima najviše 19 koraka.</p>
        <p>Dokaz ne zavisi od redosleda, pa nema ulaza koji ovo pokvari. Test uz kod proverava dubinu na nasumičnim spajanjima, i posebno na najgorem mogućem, gde se granica zaista dostigne.</p>`],
      ["Drugo pravilo: skraćivanje puta", `
        <p>Pri penjanju se svaki element na koji se stane preveže na <b>dedu</b>, pa se skoči tamo. Odgovor se ne menja, jer je deda u istom stablu i bliži korenu. Put se tako otprilike prepolovi, i to baš onaj koji je upravo bio potreban.</p>
        <p>Cena je jedan upis po koraku. Petlja ostaje jedna, bez rekurzije i bez drugog prolaza.</p>`],
      ["Koliko je to zajedno", `
        <p>Jedno pravilo samo za sebe već daje O(log n) u proseku po pozivu. Oba zajedno daju O(α(n)), gde je α inverzna Akermanova funkcija: za svaki n koji staje u računar najviše 4. Taj dokaz (R. Tarjan, 1975) je dugačak i ovde nije izveden. Važno je kako se čita: <b>prosečno po pozivu, za bilo koji niz poziva</b>, a ne da je svaki poziv kratak.</p>
        <p>Koliko koje pravilo vredi u merenju, pokazuje posebna tabela u poređenju.</p>`],
      ["Zamke", `
        <ul><li><b>Spajanje bez poređenja korena.</b> Ako se za već istu grupu ipak saberu veličine, broj članova je dvostruk, i pravilo posle bira pogrešno.</li>
        <li><b>Čitanje ${code("size[x]")} umesto ${code("size[find(x)]")}.</b> Samo koren ima tačnu veličinu.</li>
        <li><b>${code("parent[x]")} kao predstavnik.</b> Posle skraćivanja je često tačno, pa greška prođe kroz male testove.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("find")} skraćuje put, pa traži ${code("&mut self")}. Zato i obično pitanje ${code("same")} traži izmenljiv pristup. Kad to smeta, napiše se i ${code("find")} bez skraćivanja, sa ${code("&self")}: uz spajanje po veličini i on je O(log n).</li>
        <li>${code("(big, small) = (small, big);")} zameni dve postojeće promenljive bez pomoćne.</li>
        <li>Sa ${code("u32")} umesto ${code("usize")} struktura je upola manja, što znači manje čekanja na memoriju kad je elemenata mnogo.</li></ul>`],
    ],
    frames({ joins, ask }) {
      const parent = START(), size = Array(N).fill(1), f = []; let total = 0, halves = 0;
      const snap = (o) => f.push({ parent: [...parent], size: [...size], path: [], right: `koraka: ${total}`, ...o });
      snap({ top: "na početku", hl: ["size: vec![1; n],"], say: "Isti početak kao u prethodnoj sceni, uz još jedan niz: broj članova grupe. Važi samo uz koren." });
      const climb = (a, b, o) => {
        const p = pathOf(parent, a), q = pathOf(parent, b), old = [...parent];
        snap({ path: [...p, ...q], ends: [a, b], ...o, say: `${rootsText(p, q)}${p.at(-1) === q.at(-1) ? " To je isti koren." : ""}` });
        const roots = [halve(parent, a), halve(parent, b)].map((seen) => { total += seen.length - 1; return seen.at(-1); });
        const moved = parent.flatMap((r, x) => (r !== old[x] ? [x] : []));
        if (moved.length) snap({ path: [], short: moved, ...o, hl: ["self.parent[x] = self.parent[self.parent[x]];"], say: `Usput je ${moved.map((x) => `${L(x)} prevezan sa ${L(old[x])} na ${L(parent[x])}`).join(", a ")}.${halves++ ? "" : " Deda je bliži korenu, a stablo je isto, pa se odgovor ne menja. Sledeći put odavde je kraći."}` });
        return roots;
      };
      joins.forEach(([a, b], step) => {
        const cap = `${step + 1}. spajanje: ${L(a)} i ${L(b)}`, [x, y] = climb(a, b, { top: cap, hl: ["let (mut big, mut small) = (self.find(a), self.find(b));"] });
        if (x === y) return snap({ path: [x], top: cap, hl: ["if big == small {"], say: `Oba puta vode do ${L(x)}, pa su ${L(a)} i ${L(b)} već u istoj grupi. Veličine se ne diraju.` });
        let [big, small] = [x, y]; const swap = size[big] < size[small]; if (swap) [big, small] = [small, big];
        const why = size[big] === size[small] ? `Grupe su jednake (po ${size[big]}), pa je svejedno: ${L(small)} ide pod ${L(big)}.` : `Grupa ${L(small)} ima ${size[small]}, a ${L(big)} ${size[big]}, pa manja ide pod veću.`;
        parent[small] = big; size[big] += size[small];
        snap({ path: [small], fresh: small, big, top: cap, hl: [...(swap ? ["(big, small) = (small, big);"] : []), "self.parent[small] = big;", "self.size[big] += self.size[small];"], say: `${why} Nova veličina je ${size[big]}, a najduži put ${deepest(parent)}.` });
      });
      const [x, y] = climb(...ask, { top: `pitanje: ${L(ask[0])} i ${L(ask[1])}`, hl: ["self.find(a) == self.find(b)"] });
      snap({ path: [x, y], done: true, ends: ask, top: `pitanje: ${L(ask[0])} i ${L(ask[1])}`, right: `ukupno koraka: ${total}`, answer: answerOf(parent, ask), hl: ["self.find(a) == self.find(b)"], say: `${bothRoots(x, y)}, pa ${ended(parent, ask)}. Ukupno je bilo ${steps(total)}. Najduži put u stablima je ${deepest(parent)}, a za ${N} elemenata ni u jednom redosledu ne može da bude veći od 3.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawForest(f.parent, { y0: 40, pitch: 58, look: (v) => (f.done && f.ends.includes(v) ? "found" : f.fresh === v || f.ends?.includes(v) || f.short?.includes(v) ? "active" : f.path.includes(v) ? "compare" : "idle"), edge: (v) => (f.fresh === v || f.short?.includes(v) ? "active" : f.path.includes(v) ? "compare" : "idle") }),
      ...drawRow("r", 282, "roditelj", f.parent.map(L), (i) => (f.fresh === i || f.short?.includes(i) ? "active" : f.path.includes(i) ? "compare" : "idle"), false),
      ...drawRow("s", 346, "veličina", f.size.map((s, i) => (f.parent[i] === i ? s : "")), (i) => (f.big === i ? "found" : f.parent[i] === i ? "idle" : "ghost"))],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata",
    layouts: [["nasumicno", "nasumična spajanja"], ["zvezda", "jedan sa svima"], ["pitanja", "samo pitanja"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>. <b>Nasumična spajanja</b>: n spajanja nasumičnih parova od n elemenata, zajedno sa pravljenjem strukture. <b>Jedan sa svima</b>: element 0 se redom spaja sa svim ostalima. <b>Samo pitanja</b>: posle n / 2 nasumičnih spajanja pita se za nasumične parove. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Gde kolona nema broj, posao je O(n²) i predugo bi trajao. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Union-Find",
    verdict(bench, num) {
      const K = 100000, T = 10000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns == null ? "nije mereno" : ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brže` : mine / other >= 1.15 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const j = at(bench.nasumicno, K), s = at(bench.zvezda, T), q = at(bench.pitanja, K), small = at(bench.nasumicno, 10), sm = at(bench.zvezda, 10);
      const rows = [["bez pravila", "forest"], ["samo po veličini", "by_size"], ["samo skraćivanje", "shorten"], ["oba (izabrano)", "union_find"]];
      return `<p>Union-Find je jedini od tri kod kog ni spajanje ni pitanje ne mogu da narastu do veličine grupe. Na ${num(K)} elemenata i isto toliko nasumičnih spajanja troši ${t(j.union_find)} po spajanju: u odnosu na oznake (${t(j.labels)}) radi ${versus(j.union_find, j.labels)}, a u odnosu na stabla bez pravila (${t(j.forest)}) ${versus(j.union_find, j.forest)}.</p>
        <ul><li><b>Gde gubi, pitanja:</b> kad je spajanje gotovo i samo se pita, oznake odgovaraju za ${t(q.labels)}, a Union-Find za ${t(q.union_find)} po paru. Ako je pitanja mnogo, posle poslednjeg spajanja jednim prolazom upiši ${code("find(x)")} za svaki x u niz oznaka, i pitaj njega.</li>
        <li><b>Malo elemenata:</b> sa 10 elemenata Union-Find u odnosu na stabla bez pravila nasumična spajanja radi ${versus(small.union_find, small.forest)} (${t(small.union_find)} prema ${t(small.forest)}), a kad se jedan spaja sa svima ${versus(sm.union_find, sm.forest)} (${t(sm.union_find)} prema ${t(sm.forest)}). Put tada nema gde da se produži, a drugi niz mora da se napravi.</li>
        <li><b>Najgori slučaj nije teorija:</b> kad se jedan element redom spaja sa ${num(T)} drugih, stabla bez pravila troše ${t(s.forest)} po spajanju, a oznake ${t(s.labels)}. Union-Find ostaje na ${t(s.union_find)}.</li></ul>
        <p>Koliko vredi svako pravilo posebno, po operaciji:</p>
        <table><thead><tr><th>pravila</th><th>nasumično, ${num(K)}</th><th>jedan sa svima, ${num(T)}</th><th>pitanja, ${num(K)}</th><th>nasumično, ${num(MILLION)}</th></tr></thead><tbody>
        ${rows.map(([name, k]) => `<tr><td>${name}</td><td>${t(j[k])}</td><td>${t(s[k])}</td><td>${t(q[k])}</td><td>${t(at(bench.nasumicno, MILLION)[k])}</td></tr>`).join("")}</tbody></table>
        <p>Svako od dva pravila je samo za sebe dovoljno da lanac nestane. Samo skraćivanje pri tom ne traži drugi niz. Izabrana su oba zato što tek zajedno daju garanciju O(α(n)), zato što bez veličine pojedinačan poziv i dalje može da bude dug, i zato što broj članova grupe često treba i sam.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U rasporedu „nasumična spajanja“ linija oznaka raste srazmerno sa n od samog početka. Stabla bez pravila dugo izgledaju dobro, pa krenu za njom: put se produžava tek kad nastane jedna velika grupa. To je razlog što se greška u testu sa malo elemenata ne primeti.</p>
        <p>Za mnogo elemenata i linija Union-Find-a polako raste. To nisu koraci, nego memorija: nasumični parovi gađaju polja koja više ne staju u brzu memoriju procesora.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>oznake</th><th>stabla bez pravila</th><th>Union-Find</th></tr></thead><tbody>
        <tr><td>koliko ima grupa</td><td>brojač koji se smanji pri svakom pravom spajanju</td><td>isto</td><td>isto; ${code("union")} zato vraća ${code("bool")}</td></tr>
        <tr><td>koliko je velika grupa</td><td>prebroj oznaku, O(n)</td><td>prebroj korene, skupo</td><td>već piše uz koren</td></tr>
        <tr><td>ispiši članove grupe</td><td>prolaz kroz niz</td><td>prolaz uz ${code("find")} za svaki</td><td>isto; ili još jedan niz „sledeći u grupi“, koji se pri spajanju poveže</td></tr>
        <tr><td>novi elementi stižu usput</td><td>${code("push")} nove oznake</td><td>${code("push")} novog korena</td><td>${code("push")} u oba niza</td></tr>
        <tr><td>poništi poslednje spajanje</td><td>zapamti ko je prepisan</td><td>vrati jedan upis</td><td>isto, ali bez skraćivanja puta; zato je tada dubina O(log n)</td></tr>
        <tr><td>elementi su tekst, a ne brojevi</td><td colspan="3">${page("data_structures/hash_map", "hash map")} od teksta do rednog broja, pa sve ostalo isto</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka ovu strukturu nema. Paket ${code("petgraph")} ima <a href="https://docs.rs/petgraph/latest/petgraph/unionfind/struct.UnionFind.html">UnionFind</a> (nije meren ovde). Sama struktura ima tridesetak redova, pa se često napiše uz program koji je koristi.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Spajanje po rangu.</b> Umesto broja članova čuva se gornja granica visine. Granice su iste, ali rang sam po sebi nikom ne treba, a veličina često treba.</li>
        <li><b>Potpuno skraćivanje.</b> Posle penjanja se drugim prolazom svi sa puta vežu pravo za koren. Razlika je na slici u tabu „Dublje“.</li>
        <li><b>Obilazak grafa.</b> Kad su sve veze poznate unapred, jedan obilazak (${page("algorithms/dfs", "depth-first search")}) nađe sve grupe u O(n + broj veza). Union-Find je za veze koje stižu jedna po jedna. Na mreži polja su oba oblika upoređena u zadatku ${page(ISLANDS, "Number of Islands")}.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  /** Najmanje stablo dubine d: dva najmanja dubine d − 1, spojena. */
  const binomial = (d) => { let p = [0]; for (let k = 0; k < d; k++) p = [...p, ...p.map((x) => x + p.length)].map((x, i) => (i === p.length ? 0 : x)); return p; };
  const BLANK = Array(8).fill("");
  const CHAIN = Array.from({ length: 8 }, (_, i) => Math.min(i + 1, 7));
  const halved = (times) => { const p = [...CHAIN]; for (let i = 0; i < times; i++) halve(p, 0); return p; };
  const FULL = CHAIN.map(() => 7);
  const lineX = (i) => 52 + i * 94;
  const drawLine = (key, y, parent, hot) => [...parent.flatMap((p, v) => (p === v ? [] : [mark.arc(`${key}a${v}`, lineX(v) + 4, lineX(p) - 4, y - 2, { state: hot.includes(v) ? "active" : "idle", lift: 14 + (p - v) * 11 })])), ...parent.map((p, v) => mark.cell(`${key}c${v}`, lineX(v) - 22, y, 44, 28, L(v), { size: 15, round: true, state: p === v ? "found" : hot.includes(v) ? "active" : "idle" }))];
  const visited = (parent) => halve([...parent], 0);
  const CUTS = [["AB", 1], ["BC", 3], ["CD", 4], ["DE", 2]];
  const BACK = [[], ["CD"], ["CD", "BC"], ["CD", "BC", "DE"]];
  const figures = {
    "Najmanja grupa za datu dubinu": {
      label: "Koliko članova mora da ima grupa dubine 0, 1, 2 i 3", height: 300,
      frames: () => [
        { n: 1, say: "Dubina 0: dovoljan je jedan element." },
        { n: 2, say: "Da bi nastala dubina 1, jedan koren mora da ode pod drugi. Najmanje su potrebna <b>2</b> elementa." },
        { n: 3, say: "Za dubinu 2 pod drugi koren mora da ode stablo dubine 1, a ono ima bar 2 člana. Pošto manja grupa ide pod veću, i druga ima bar 2. Zajedno su <b>4</b>." },
        { n: 4, say: "Isto i za dubinu 3: pod koren ide grupa od bar 4, pa i ona iznad ima bar 4. Zajedno <b>8</b>. Svaki korak dublje udvostruči najmanju grupu." },
        { n: 4, all: true, say: "Zato grupa od n članova ima dubinu najviše log₂ n. Za milion je to 19, jer bi dubina 20 tražila 1.048.576 članova. Bez pravila bi ista grupa mogla da ima dubinu 999.999." },
      ],
      draw: (f) => [0, 1, 2, 3].slice(0, f.n).flatMap((d) => { const x0 = [16, 96, 210, 400][d], col = d === 3 ? 84 : 60, leaves = d ? 2 ** (d - 1) : 1, mid = x0 + (leaves * col) / 2; return [...drawForest(binomial(d), { y0: 70, pitch: 54, w: 34, h: 26, col, x0, names: BLANK, key: "d" + d, look: () => (f.all ? "seen" : d === f.n - 1 ? "active" : "idle") }), strong("s" + d, mid, 44, `${2 ** d}`, { anchor: "middle" }), label("l" + d, mid, 20, `dubina ${d}`, { anchor: "middle" })]; }),
    },
    "Dva načina da se put skrati": {
      label: "Lanac od 8 elemenata, i nekoliko puta find(A)", height: 330,
      frames: () => [
        { a: CHAIN, b: CHAIN, ha: [], hb: [], t: ["prevezivanje na dedu", "potpuno skraćivanje"], say: "Isti lanac dvaput. Predstavnik je H, sedam koraka od A. Gore se usput prevezuje na <b>dedu</b>, kao u kodu. Dole se prvo nađe koren, pa se drugim prolazom svi sa puta vežu pravo za njega." },
        { a: halved(1), b: FULL, ha: visited(CHAIN).slice(0, -1), hb: [0, 1, 2, 3, 4, 5, 6], t: ["prvi find(A): 4 koraka, 4 upisa", "prvi find(A): 7 koraka, pa još 7 upisa"], say: "Posle prvog poziva dole je sve ravno, uz dva prolaza. Gore je put prepolovljen, u jednom prolazu. Elementi preko kojih se preskočilo nisu dirani." },
        { a: halved(2), b: FULL, ha: visited(halved(1)).slice(0, -1), hb: [0], t: ["drugi find(A): 2 koraka", "drugi find(A): 1 korak"], say: "Drugi poziv gore opet prepolovi ono što je ostalo. Dole je A već uz koren." },
        { a: halved(3), b: FULL, ha: visited(halved(2)).slice(0, -1), hb: [], t: ["treći find(A): 1 korak", "treći find(A): 1 korak"], say: "Posle trećeg poziva su za A oba oblika ista. U proseku po pozivu imaju istu granicu, a prevezivanje na dedu je jedna petlja bez pomoćnog spiska. Zato je ono u kodu." },
      ],
      draw: (f) => [label("ta", 8, 20, f.t[0]), ...drawLine("a", 120, f.a, f.ha), label("tb", 8, 182, f.t[1]), ...drawLine("b", 290, f.b, f.hb)],
    },
    "Kad veze nestaju: čitaj unazad": {
      label: "Kablovi se prekidaju jedan po jedan; kada su A i E prvi put razdvojeni?", height: 250,
      frames: () => [
        { on: ["AB", "BC", "CD", "DE"], order: true, t: "prekidaju se redom: AB, DE, BC, CD", say: "Pet računara na četiri kabla. Broj iznad kabla kaže kada će biti prekinut. Union-Find ne ume da podeli grupu, pa ovaj redosled ne može da prati." },
        { on: BACK[0], t: "kraj: sve je prekinuto, grupa: 5", say: "Ali ako je ceo redosled poznat unapred, krene se od <b>kraja</b>: svi kablovi su prekinuti i svako je sam. To je baš početno stanje Union-Find-a." },
        { on: BACK[1], hot: "CD", t: "unazad, prekid 4: spoji CD, grupa: 4", say: "Poslednji prekid, CD, unazad gledano postaje spajanje." },
        { on: BACK[2], hot: "BC", t: "unazad, prekid 3: spoji BC, grupa: 3", say: "Zatim BC. Grupa je BCD, a A i E su i dalje sami." },
        { on: BACK[3], hot: "DE", t: "unazad, prekid 2: spoji DE, grupa: 2", say: "Pa DE. Pre drugog prekida su B, C, D i E bili zajedno, a A nije." },
        { on: ["AB", "BC", "CD", "DE"], hot: "AB", t: "unazad, prekid 1: spoji AB, grupa: 1", say: "Tek sa AB su A i E zajedno. Dakle razdvojio ih je <b>prvi</b> prekid. Svaki korak je bio obično spajanje, pa je cena ista kao za pitanja unapred." },
      ],
      draw: (f) => [strong("t", 8, 24, f.t), ...CUTS.map(([e, k]) => { const i = NAMES.indexOf(e[0]); return mark.link("k" + e, 92 + i * 144 + 60, 130, 92 + (i + 1) * 144 - 4, 130, { state: f.hot === e ? "active" : f.on.includes(e) ? "seen" : "ghost" }); }), ...(f.order ? CUTS.map(([e, k]) => strong("o" + e, 92 + NAMES.indexOf(e[0]) * 144 + 100, 116, String(k), { anchor: "middle" })) : []), ...[0, 1, 2, 3, 4].map((i) => mark.cell("c" + i, 92 + i * 144, 108, 56, 44, L(i), { size: 18, round: true, state: f.hot?.includes(L(i)) ? "active" : "idle" }))],
    },
  };
  const deep = {
    title: "Union-Find: zašto dva kratka pravila vrede toliko",
    article: [
      ["Čemu služi", `
        <p>Svuda gde se iz pojedinačnih veza prave celine, a veze stižu postepeno: spajanje naloga iste osobe, oblasti iste boje na slici, mreža računara. Najpoznatija upotreba je ${page(KRUSKAL, "Kruskal's algorithm")}: ivica se uzima samo ako spaja dve različite grupe, jer bi inače zatvorila krug. Tamo je struktura deo algoritma; ovde je tema ona sama. O istoj ideji, sa primerima iz zadataka, govori pojam ${concept("disjunktni-skupovi", "Disjunktni skupovi")}.</p>`],
      ["Najmanja grupa za datu dubinu", `
        <p>Pravilo „manja pod veću“ se obično objasni rečenicom o udvostručavanju. Ista činjenica se može pročitati i obrnuto: koliko najmanje članova mora da postoji da bi nastala data dubina?</p>`],
      ["Dva načina da se put skrati", `
        <p>Skraćivanje može da bude potpuno ili delimično. Potpuno traži dva prolaza: prvi nađe koren, drugi sve poveže sa njim. Često se piše rekurzivno, i tada dugačak lanac može da prepuni stack. Prevezivanje na dedu to nema.</p>`],
      ["Kad veze nestaju: čitaj unazad", `
        <p>Najveće ograničenje strukture je što se grupe samo spajaju. Posle skraćivanja puta više se i ne zna koja je veza koga dovela, pa razdvajanje nema na čemu da se zasnuje. Ako su sva brisanja poznata unapred, to nije prepreka.</p>
        <p>Ako brisanja nisu poznata unapred, potrebna je sasvim druga struktura, ili ponovni obilazak grafa posle svakog brisanja.</p>`],
      ["Dodatni podaci uz koren", `
        <p>Uz koren može da stoji bilo šta što se pri spajanju računa iz dva dela: broj članova, najmanji element, zbir vrednosti. Pravilo je uvek isto: spoji podatke u novi koren, i čitaj ih samo kroz ${code("find")}.</p>
        <p>Može i uz svaku strelicu: ako se zna razlika između elementa i njegovog roditelja, skraćivanje puta razlike sabira. Tako se iz vesti „B je 3 više od A“ i „C je 2 više od B“ dobija da je C 5 više od A, a vest koja tome protivreči odmah se prepozna.</p>`],
      ["Analogija", `
        <p>Firme koje se spajaju. Zaposleni ne dobija novu legitimaciju kad njegovu firmu neko kupi; dovoljno je da se zna da je direktor te firme sada ispod drugog direktora. Ko hoće da sazna ko je na vrhu, pita svog šefa, pa šefa tog šefa. Kad jednom sazna, zapiše, pa sledeći put pita nekog bližeg vrhu. Mala firma ide pod veliku, jer se tako putanja produži manjem broju ljudi.</p>`],
      ["Veze sa drugim strukturama", `
        <ul><li><b>${page(KRUSKAL, "Kruskal's algorithm")}</b>: najčešća primena, sa merenjem cele primene.</li>
        <li><b>${page("data_structures/binary_heap", "Binary heap")}</b> je takođe stablo u nizu, ali se tamo roditelj računa iz mesta, a ovde se pamti. Zato ovde oblik može da se menja.</li>
        <li><b>${page("rust_patterns/arena_indices", "Arena indices")}</b>: ${code("parent")} je primer veza između elemenata zapisanih kao redni brojevi umesto pokazivača.</li>
        <li>Stabla roditelja su objavili B. Galler i M. Fischer 1964. godine.</li>
        <li><a href="../splay_tree/index.html"><b>Splay tree</b></a>: još jedna struktura u kojoj i samo traženje popravlja oblik.</li></ul>`],
    ],
    figures,
  };

  LC.start({
    title: "Union-Find", group: "Disjoint sets", home: "data_structures/index.html", strict: true,
    summary: "Grupe koje se samo spajaju, zapisane kao stabla roditelja u jednom nizu: manja ide pod veću, a svako penjanje skrati put, pa je poziv u proseku skoro O(1).",
    input: {
      fields: [{ id: "joins", label: "spajaju se", size: 34 }, { id: "ask", label: "pita se", size: 4 }],
      presets: [
        { label: "Jedan redom sa svima, pa dve grupe", values: { joins: "AB AC AD EF AE CF", ask: "BF" } },
        { label: "Najdublje moguće: uvek jednake grupe", values: { joins: "AB CD EF GH AC EG AE", ask: "DH" } },
        { label: "Lanac suseda", values: { joins: "AB BC CD DE EF FG GH", ask: "AH" } },
        { label: "Jedan sa svima: najduži lanac bez pravila", values: { joins: "AB AC AD AE AF AG AH", ask: "AB" } },
        { label: "Dve grupe koje se ne spoje", values: { joins: "AB BC EF FG AC", ask: "CE" } },
      ],
      parse(v) {
        const pair = (s) => { if (!/^[A-H]{2}$/.test(s) || s[0] === s[1]) throw new Error(`„${s}“ nije par dva različita slova od A do H, kao AB.`); return [NAMES.indexOf(s[0]), NAMES.indexOf(s[1])]; };
        const joins = v.joins.toUpperCase().split(/[\s,]+/).filter(Boolean).map(pair);
        if (joins.length < 1 || joins.length > 9) throw new Error("Za prikaz treba od 1 do 9 spajanja.");
        return { joins, ask: pair(v.ask.trim().toUpperCase()) };
      },
      random(rnd) {
        const pair = () => { const a = Math.floor(rnd() * N), b = (a + 1 + Math.floor(rnd() * (N - 1))) % N; return [a, b]; };
        const joins = Array.from({ length: 1 + Math.floor(rnd() * 9) }, pair);
        return { joins, ask: pair() };
      },
      /** Nezavisno od scena: grupe se nađu širenjem po vezama. */
      valid({ joins, ask }, ans) {
        const home = Array(N).fill(-1);
        for (let s = 0; s < N; s++) if (home[s] < 0) { const wait = [s]; home[s] = s; while (wait.length) { const x = wait.pop(); for (const [a, b] of joins) for (const [p, q] of [[a, b], [b, a]]) if (p === x && home[q] < 0) { home[q] = s; wait.push(q); } } }
        const words = [...new Set(home)].map((h) => NAMES.split("").filter((_, i) => home[i] === h).join("")).join(" ");
        return ans === `grupe: ${words}; ${L(ask[0])} i ${L(ask[1])}: ${home[ask[0]] === home[ask[1]] ? "ista" : "različite"}`;
      },
    },
    scenes: [task, labels, forest, full],
    compare,
    deep,
  });
})();
