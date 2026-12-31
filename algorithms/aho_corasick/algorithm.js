// Aho-Corasick: mnogo reči različitih dužina jednim prolazom kroz tekst. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, NONE = "nema", H = 408, Y1 = 34, P = 38, S = 34;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const page = (to, t) => `<a href="../${to}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const wordsN = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t, size = 15) => mark.text(key, C, y, t, { anchor: "middle", cls: "strong", size });
  const and = (list) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} i ${list.at(-1)}`);

  // ---------- račun ----------
  /** Automat sa imenom svakog čvora; koren je 0. Isti redosled čvorova kao u Rustu. */
  function automaton(words) {
    const nodes = [{ id: 0, name: "", next: {}, kids: [], word: false, fail: 0, output: 0 }];
    for (const w of words) {
      let at = 0;
      for (const c of w) {
        if (nodes[at].next[c] == null) { nodes[at].next[c] = nodes.length; nodes[at].kids.push(nodes.length); nodes.push({ id: nodes.length, name: nodes[at].name + c, next: {}, kids: [], word: false, fail: 0, output: 0, parent: at }); }
        at = nodes[at].next[c];
      }
      nodes[at].word = true;
    }
    const order = [0];
    for (const at of order) for (const to of nodes[at].kids) {
      const c = nodes[to].name.at(-1);
      if (at) { nodes[to].fail = walk(nodes, nodes[at].fail, c).to; const f = nodes[to].fail; nodes[to].output = nodes[f].word ? f : nodes[f].output; }
      order.push(to);
    }
    return { nodes, order };
  }
  /** Jedan korak: čvorovi kroz koje se pada, pa novi čvor. */
  function walk(nodes, from, c) {
    const falls = [];
    let at = from;
    while (nodes[at].next[c] == null) { if (!at) return { falls, to: 0, stuck: true }; at = nodes[at].fail; falls.push(at); }
    return { falls, to: nodes[at].next[c], stuck: false };
  }
  const chain = (nodes, at) => { const out = []; for (let h = nodes[at].word ? at : nodes[at].output; h; h = nodes[h].output) out.push(h); return out; };
  const title = (n) => n.name || "koren";
  /** Svi pogoci po definiciji: redom po kraju, na istom kraju prvo duži. */
  const hitsOf = ({ text, words }) => Array.from({ length: text.length }, (_, e) => Array.from({ length: e + 1 }, (_, s) => (words.includes(text.slice(s, e + 1)) ? [{ at: s, w: text.slice(s, e + 1) }] : [])).flat()).flat();
  const list = (hits) => (hits.length ? hits.map(({ at, w }) => `${w} na ${at}`).join(", ") : NONE);
  const ending = (hits) => (!hits.length ? "Nijedna reč se ne javlja, pa je spisak prazan." : hits.length > 8 ? `Pogodaka ima ${hits.length}.` : `Nađeno: ${hits.map(({ at, w }) => `${code(w)} na mestu ${at}`).join(", ")}.`);

  // ---------- zajedničko crtanje ----------
  const col = (i, { text }) => C - (text.length * P - (P - S)) / 2 + i * P;
  const textRow = (input, look) => [label("lt", 12, Y1 + 22, "tekst"), ...[...input.text].map((c, i) => mark.cell("t" + i, col(i, input), Y1, S, S, c, { size: 18, sub: String(i), state: look(i) }))];
  const covered = (hits, i) => hits.some((h) => i >= h.at && i < h.at + h.w.length);
  const foundLine = (hits) => {
    if (!hits.length) return [];
    const all = `nađeno: ${list(hits)}`;
    return [strong("hits", 398, all.length <= 78 ? all : `nađeno pogodaka: ${hits.length}, poslednji: ${list(hits.slice(-1))}`)];
  };
  const top = (left, right) => [left && label("cl", 12, 20, left), right && label("cr", W - 12, 20, right, { anchor: "end" })].filter(Boolean);
  const wordBoxes = ({ words }, y, look = () => "idle") => words.map((w, k) => mark.cell("w" + k, C - (words.length * 150 - 14) / 2 + k * 150, y, 136, 34, w, { size: 17, state: look(w) }));
  /** Pogoci kao trake ispod teksta; oni koji se preklapaju idu u različite redove. */
  function strips(hits, input, y) {
    const ends = [], out = [];
    for (const h of hits) {
      let r = ends.findIndex((e) => e <= h.at);
      if (r < 0) r = ends.length;
      ends[r] = h.at + h.w.length;
      if (r < 9) out.push(mark.cell(`hit${h.at}_${h.w}`, col(h.at, input), y + r * 26, h.w.length * P - (P - S), 22, h.w, { size: 14, state: "found" }));
    }
    return out;
  }

  // Stablo leži: koren je levo, a svako slovo je korak udesno. Zaobljen čvor je kraj neke reči.
  const TY = 128, TP = 62, NW = 66, NH = 26, TX = 106;
  function places(nodes) {
    const spot = [];
    let rows = 0;
    const put = (id, depth, row) => { spot[id] = { x: 10 + depth * TX, y: TY + row * TP }; nodes[id].kids.forEach((k, i) => put(k, depth + 1, i ? ++rows : row)); };
    put(0, 0, 0);
    return spot;
  }
  /** `shown` je broj čvorova koji već postoje, a look(id) daje { state, sub, edge }. */
  function trie(nodes, look, shown = nodes.length) {
    const at = places(nodes), out = [];
    for (const n of nodes.slice(0, shown)) {
      const { edge, ...o } = look(n.id), p = at[n.id];
      if (n.id) { const q = at[n.parent]; out.push(mark.link("e" + n.id, q.x + NW + 1, q.y + NH / 2, p.x - 1, p.y + NH / 2, { state: edge })); }
      out.push(mark.cell("n" + n.id, p.x, p.y, NW, NH, title(n), { size: 14, round: n.word, ...o }));
    }
    return out;
  }
  /** Skok u plići čvor: iznad reda u kom je čvor, pa kroz prazan prostor između kolona. */
  function jump(key, nodes, from, to, state) {
    const at = places(nodes), a = at[from], b = at[to], ya = a.y - 9, yb = b.y - 9, ax = a.x + NW / 2, bx = b.x + NW / 2, gx = b.x + NW + 20, line = (k, x1, y1, x2, y2, o) => mark.link(key + k, x1, y1, x2, y2, { state, ...o });
    return [line("a", ax, a.y, ax, ya), ...(ya === yb ? [line("b", ax, ya, bx, ya)] : [line("b", ax, ya, gx, ya), line("c", gx, ya, gx, yb), line("d", gx, yb, bx, yb)]), line("e", bx, yb, bx, b.y - 1, { arrow: true })];
  }

  // ---------- 0. zadatak ----------
  /** Mesto na kom se završava najviše reči, a među takvima ono sa najdužim početkom. */
  function event({ text, words }) {
    const { nodes } = automaton(words);
    let at = 0, best = null;
    [...text].forEach((c, i) => {
      at = walk(nodes, at, c).to;
      const count = chain(nodes, at).length, score = count * 100 + nodes[at].name.length;
      if (at && (!best || score > best.score)) best = { end: i + 1, node: nodes[at].name, count, score };
    });
    return best;
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Od svega pročitanog važan je samo jedan kraj", height: 360,
    lead: "Dati su tekst i spisak reči, <b>bilo kojih dužina</b>. Nađi svako pojavljivanje svake reči, i kad se preklapaju, i kad je jedna <b>unutar</b> druge.",
    frames(input) {
      const { text, words } = input, n = text.length, k = words.length, hits = hitsOf(input), f = [], longest = Math.max(...words.map((w) => w.length));
      f.push({ kind: "start", say: `Tekst ima ${letters(n)}, a na spisku ${plural(k, "je", "su", "je")} ${wordsN(k)}. ${new Set(words.map((w) => w.length)).size > 1 ? `Dužine su različite, pa ih ${page("rabin_karp", "Rabin-Karp")} ne može naći jednim prolazom: on ima prozor samo jedne širine.` : "Ovde su iste dužine, ali postupak to ne traži: svaka sme da bude druge."}` });
      f.push({ kind: "again", say: k > 1 ? `Tražena jedna po jedna, svaka reč traži da se tekst pročita iz početka. Ovde bi se čitao ${k} puta, a sa hiljadu reči hiljadu puta. Cilj je da se pročita <b>jednom</b>.` : `Za jednu reč je dovoljan jedan prolaz, i to rešava ${page("kmp", "KMP")}. Sa hiljadu reči bi prolaza bilo hiljadu. Cilj je da i tada bude <b>jedan</b>.` });
      const e = event(input);
      if (!e) {
        f.push({ kind: "end", done: true, answer: list(hits), say: `Nijedno slovo teksta nije prvo slovo neke reči, pa ovde nema šta ni da se pamti. ${ending(hits)}` });
        return f;
      }
      const { end, node } = e, longer = Math.min(end, longest), whole = Array.from({ length: longer }, (_, i) => text.slice(end - longer + i, end)).filter((x) => words.includes(x));
      const o = { end, node, longer };
      f.push({ kind: "read", ...o, say: `Recimo da je pročitano prvih ${letters(end)}: ${code(text.slice(0, end))}. Šta od toga treba zapamtiti da se nijedna reč ne bi izgubila?` });
      f.push({ kind: "ends", ...o, say: `Reč koja se završava ovde ili kasnije, a već je počela, mora da počinje <b>nekim krajem</b> pročitanog. ${longer > 1 ? `Krajeva kraćih od najduže reči ima samo nekoliko, i svi su ispisani.` : "Ovde je takav samo jedan."} Za svaki se pita: da li neka reč tako počinje?` });
      f.push({ kind: "best", ...o, say: `Krajevi kojima ne počinje nijedna reč su propali. Od ostalih je dovoljno zapamtiti <b>najduži</b>, ${code(node)}. ${node.length > 1 ? "Kraći su i njegovi krajevi, pa se iz njega vide i bez teksta." : ""}` });
      if (whole.length) f.push({ kind: "whole", ...o, whole, say: whole.length > 1
        ? `Zamka: ovde se završavaju ${and(whole.map(code))}, <b>odjednom</b>. Ko proveri samo da li je najduži kraj cela reč, prijavi jednu, a ${code(whole.at(-1))} izgubi. Kraća reč se krije unutar duže.`
        : whole[0] === node ? `Ujedno je završena i cela reč ${code(node)}.` : `Zamka: najduži kraj, ${code(node)}, nije cela reč, a ipak se ovde jedna završila: ${code(whole[0])}. Krije se unutar njega. Ko gleda samo najduži kraj, promaši je.` });
      f.push({ kind: "end", done: true, answer: list(hits), say: `${ending(hits)} Iz jednog zapamćenog kraja i sledećeg slova se dobija novi najduži kraj, a to zavisi <b>samo od reči</b>. Može dakle da se izračuna unapred, i to je ceo algoritam.` });
      return f;
    },
    draw(f, input) {
      const { words } = input, hits = hitsOf(input);
      const out = textRow(input, (i) => (f.done ? (covered(hits, i) ? "found" : "dim") : f.kind === "again" ? "compare" : f.end == null ? "idle" : i >= f.end ? "idle" : f.kind === "read" ? "active" : f.kind === "ends" || i >= f.end - f.node.length ? "seen" : "dim"));
      if (f.end == null && !f.done) return [...out, label("lw", 12, 146, "reči"), ...wordBoxes(input, 160, () => (f.kind === "again" ? "active" : "idle")), ...(f.kind === "again" ? [strong("times", 250, `čitanja teksta: ${words.length}`, 17)] : [])];
      if (f.done) return [...out, ...strips(hits, input, 112), ...(hits.length ? [] : [strong("none", 200, "nema pogodaka", 17)])];
      if (f.kind === "read") return [...out, strong("what", 200, "šta od ovoga treba zapamtiti?", 17)];
      for (let r = 0; r < f.longer; r++) {
        const from = f.end - f.longer + r, part = input.text.slice(from, f.end), start = words.some((w) => w.startsWith(part)), whole = f.whole?.includes(part);
        const state = whole ? "found" : f.kind === "ends" ? (start ? "active" : "idle") : !start ? "dim" : part === f.node ? "active" : f.kind === "whole" ? "dim" : "seen";
        for (let i = from; i < f.end; i++) out.push(mark.cell(`r${r}_${i}`, col(i, input), 112 + r * 34, S, 28, input.text[i], { size: 16, state }));
        out.push(label("lr" + r, W - 8, 131 + r * 34, whole ? "cela reč" : start ? "početak reči" : "ničiji", { anchor: "end" }));
      }
      if (f.kind !== "ends") out.push(strong("keep", 345, `pamti se: ${f.node}`, 16));
      return out;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Funkcija dobija tekst i k reči, i vraća parove: gde pojavljivanje počinje i koja je to reč. Dogovor je da idu redom po <b>kraju</b> u tekstu, a kad se dve reči završe na istom mestu, prvo duža. Tim redom se i saznaju dok se tekst čita.</p>
        <pre>find_all("kokosat", ["kosa", "osa", "os", "sat"])
   →  [(3, 2), (2, 0), (3, 1), (4, 3)]
       os      kosa    osa     sat</pre>
        <p>Pojavljivanja smeju da se preklapaju. Ovde ${code("sat")} deli slova sa ${code("kosa")}, a ${code("os")} je cela unutar nje.</p>`],
      ["Gde se ovakvo pitanje javlja", `
        <p>Uvek kad je spisak dugačak, a tekst stiže stalno: zabranjene reči u porukama, nazivi lekova u izveštajima, potpisi poznatih virusa u datotekama, tražene poruke u dnevniku rada servera. Spisak se menja retko, a tekst je svaki put drugi. Zato vredi da se priprema uloži u reči.</p>`],
      ["Ključno zapažanje", `
        <p>${page("kmp", "KMP")} za jednu reč pamti koliko se njenih slova poklapa sa krajem pročitanog. Sa više reči je pitanje isto, samo se pita za sve odjednom: koji je <b>najduži kraj pročitanog kojim počinje bar jedna reč</b>?</p>
        <p>Taj jedan podatak je dovoljan. Svaki drugi kraj koji još može da postane reč je kraći od njega, dakle i sam je njegov kraj. A sve što nije ničiji početak ne može nikad da postane pojavljivanje, ma šta dalje stiglo.</p>
        <p>Mogućih vrednosti tog podatka ima najviše koliko i slova u svim rečima zajedno. Zato mogu da se nabroje unapred, i za svaku da se izračuna šta biva posle svakog slova. To je ${concept("konacni-automat", "konačni automat")}.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Reč unutar reči.</b> Na jednom mestu može da se završi više reči, i to ona koja nije najduža.</li>
        <li><b>Broj pogodaka</b> može da bude mnogo veći od teksta. Sa rečima a, aa, aaa i tekstom od samih a, svako mesto daje po tri. Nijedan algoritam ne može brže nego što traje njihovo ispisivanje.</li>
        <li><b>Prazna reč</b> se preskače, kao kod KMP-a.</li>
        <li><b>Mesta su bajtovi.</b> Zbog svojstava zapisa UTF-8 se cela reč ne može naći usred slova, pa je pretraga tačna i za naša slova. Objašnjeno je uz <a href="../kmp/index.html#kmp">KMP</a>.</li></ul>`],
    ],
  };

  // ---------- 1. reč po reč ----------
  const naive = {
    id: "rec_po_rec", tab: "1. Reč po reč", name: "Reč po reč", file: "word_by_word", title: "Ceo tekst iz početka, za svaku reč", height: H,
    time: "O(n · M)", space: "O(1)",
    lead: "Za svaku reč se prođe kroz ceo tekst, pa se svi pogoci na kraju urede. M je zbir dužina svih reči.",
    pro: "Ništa se ne priprema; za jednu do tri reči na običnom tekstu je petlja oko <code>str::find</code> pravi izbor", con: "Tekst se čita onoliko puta koliko ima reči",
    frames(input) {
      const { text, words } = input, n = text.length, f = [], hits = [];
      f.push({ k: -1, hits: [], read: 0, hl: ["for (w, word) in words.iter().enumerate() {"], say: `Spoljna petlja ide po rečima, a unutrašnja po tekstu. Trake ispod teksta će biti pojavljivanja, onim redom kojim se nalaze.` });
      let read = 0;
      words.forEach((w, k) => {
        let here = 0, used = 0;
        for (let at = 0; at + w.length <= n; at++) { let j = 0; while (j < w.length && text[at + j] === w[j]) j++; used += Math.min(j + 1, w.length); if (j === w.length) { hits.push({ at, w }); here++; } }
        read += used;
        f.push({ k, hits: [...hits], read, hl: here ? ["found.push((start, w));"] : ["if window == word.as_bytes() {"], say: `${k + 1}. prolaz, reč ${code(w)}: ${w.length > n ? "duža je od teksta, pa nema nijednog mesta." : `${letters(used)} pročitano, ${here ? `a pojavljivanja: ${here}` : "a pojavljivanja nema"}.`}${k === 1 ? " Prethodni prolaz je video ista slova, ali od toga ništa nije ostalo." : ""}` });
      });
      const all = hitsOf(input);
      f.push({ k: words.length, done: true, hits: all, read, answer: list(all), hl: ["found.sort_by_key(|&(start, w)| (start + words[w].len(), start, w));"], say: `Pogoci su stigli poređani po rečima, pa se uređuju po kraju. ${ending(all)} Pročitano je ${letters(read)}, a tekst ih ima ${n}.` });
      return f;
    },
    draw: (f, input) => [...top(`pročitano slova: ${f.read}`), ...textRow(input, (i) => (f.done ? (covered(f.hits, i) ? "found" : "dim") : f.k < 0 ? "idle" : "active")), ...strips(f.hits, input, 104), ...wordBoxes(input, 352, (w) => (f.done ? (f.hits.some((h) => h.w === w) ? "found" : "dim") : w === input.words[f.k] ? "active" : input.words.indexOf(w) < f.k ? "seen" : "idle"))],
    article: [
      ["Ideja", `
        <p>Zadatak za k reči se svede na k zadataka za jednu reč. Tačno je i kratko, a za svaku reč može da se uzme i najbrža postojeća pretraga.</p>`],
      ["Zašto brža pretraga jedne reči ne spasava", `
        <p>${concept("str-find", "str::find")} na običnom tekstu preskoči veliki deo slova, pa je jedan prolaz vrlo jeftin. Ali prolaza je k. U merenju na kraju je zato i petlja oko biblioteke: njena linija počne najniže od svih i raste pravo srazmerno broju reči.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n · M)</b>, gde je M zbir dužina svih reči: u najgorem slučaju se na svakom mestu svaka reč poredi skoro do kraja. Na običnom tekstu je bliže n · k. Uređivanje pogodaka dodaje još O(z log z) za z pogodaka. <b>Dodatna memorija O(1)</b>, bez samog odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("windows(word.len())")} (${concept("windows", "windows")}) prekida program kad je dužina 0, pa se prazna reč preskače pre toga.</li>
        <li>${code("sort_by_key")} uređuje po trojci: kraj, početak, redni broj reči. Trojke se porede redom, član po član.</li></ul>`],
    ],
  };

  // ---------- 2. stablo od svakog mesta ----------
  /** Kadrovi pravljenja stabla, isti za rešenja 2 i 3. */
  function planting(nodes, words, snap) {
    let seen = 1;
    words.forEach((w, k) => {
      const path = [0];
      for (const c of w) path.push(nodes[path.at(-1)].next[c]);
      const before = seen, shared = path.filter((id) => id && id < before).length;
      seen = Math.max(seen, ...path.map((id) => id + 1));
      snap({ shown: seen, path, hl: ["nodes[at].words.push(w);"], say: k === 0
        ? `Reči se slažu u ${concept("trie", "stablo slova")}. Koren je prazan početak, svaki korak udesno dodaje slovo, a u čvoru piše šta je do tada pročitano. Reč ${code(w)} dodaje ${w.length} ${plural(w.length, "čvor", "čvora", "čvorova")}; poslednji je zaobljen, jer se tu završava cela reč.`
        : shared === w.length ? `Reč ${code(w)} je već ceo put u stablu. Samo se obeleži da se tu završava.`
          : shared ? `Reč ${code(w)} počinje kao neka ranija, pa se ${plural(shared, "prvi čvor deli", `prva ${shared} čvora dele`, `prvih ${shared} čvorova deli`)}. Nova grana kreće tek od prvog drugačijeg slova.`
            : `Reč ${code(w)} počinje novim slovom, pa dobija svoju granu iz korena.` });
    });
  }
  const scan = {
    id: "stablo", tab: "2. Stablo od svakog mesta", name: "Stablo od svakog mesta", file: "trie_scan", title: "Sve reči se probaju jednim silaskom", height: H,
    time: "O(M + n · L)", space: "O(M)",
    lead: "Reči sa istim početkom dele put kroz stablo. Od svakog mesta u tekstu se silazi dok ima grane, i usput se vide sve reči koje tu počinju. L je dužina najduže reči.",
    pro: "Vreme raste mnogo sporije od broja reči; na običnom tekstu silazak stane posle nekoliko slova", con: "Posle svakog silaska se vraća u tekstu i isto čita ponovo; kad se reči dugo poklapaju, to je i po sto puta",
    frames(input) {
      const { text, words } = input, { nodes } = automaton(words), n = text.length, f = [], hits = [], reads = Array(n).fill(0);
      planting(nodes, words, (o) => f.push({ reads: [...reads], hits: [], at: -1, ...o }));
      let back = false;
      for (let s = 0; s < n; s++) {
        const path = [0], here = [];
        let i = s;
        for (; i < n; i++) { reads[i]++; const to = nodes[path.at(-1)].next[text[i]]; if (to == null) break; path.push(to); if (nodes[to].word) here.push(to); }
        hits.push(...here.map((id) => ({ at: s, w: nodes[id].name })));
        const deep = path.length - 1, tail = i < n ? `, a slovom ${code(text[i])} se ne može dalje` : ", i tu je kraj teksta";
        f.push({ shown: nodes.length, at: s, stop: i, path, here, reads: [...reads], hits: [...hits], hl: here.length ? ["found.extend(nodes[at].words.iter().map(|&w| (start, w)));"] : deep ? ["at = to;"] : ["let Some(to) = child(&nodes[at], byte) else {"], say: `Mesto ${s}: ${deep ? `silazak kroz ${code(nodes[path.at(-1)].name)}${tail}.` : `nijedna reč ne počinje slovom ${code(text[s])}.`}${here.length ? ` Usput: ${and(here.map((id) => code(nodes[id].name)))}. <b>${here.length > 1 ? "Pogoci" : "Pogodak"}.</b>` : ""}${deep > 1 && !back ? ` Sada se kreće od mesta ${s + 1}, dakle <b>nazad</b> u tekstu, i sva ta slova se čitaju opet.` : ""}` });
        if (deep > 1) back = true;
      }
      const all = hitsOf(input), total = reads.reduce((a, b) => a + b, 0), most = Math.max(...reads);
      f.push({ shown: nodes.length, at: -1, path: [], done: true, reads, hits: all, answer: list(all), hl: ["found.sort_by_key(|&(start, w)| (start + words[w].len(), start, w));"], say: `${ending(all)} Pročitano je ${letters(total)} za tekst od ${n}. ${most > 1 ? `Neko slovo je čitano ${most} puta, svaki put sa drugog početka.` : "Ovde se nijedno slovo nije čitalo dvaput."}` });
      return f;
    },
    draw(f, input) {
      const { nodes } = automaton(input.words), on = new Set(f.path);
      return [...top(`pročitano slova: ${f.reads.reduce((a, b) => a + b, 0)}`), ...textRow(input, (i) => (f.done ? (covered(f.hits, i) ? "found" : "dim") : f.at < 0 ? "idle" : i < f.at ? "dim" : i < f.stop ? "active" : i === f.stop ? "compare" : "idle")),
        label("lr", 12, 108, "čitanja"), ...f.reads.map((v, i) => mark.text("r" + i, col(i, input) + S / 2, 108, String(v), { anchor: "middle", size: 14, cls: "strong" })),
        ...trie(nodes, (id) => ({ state: f.here?.includes(id) ? "found" : on.has(id) ? "active" : "idle", edge: id && on.has(id) ? "active" : undefined }), f.shown), ...foundLine(f.hits)];
    },
    article: [
      ["Ideja", `
        <p>Hiljadu reči na jednom mestu u tekstu ne mora da se proba hiljadu puta. Sve koje počinju slovom ${code("k")} imaju zajednički prvi korak, sve koje počinju sa ${code("ko")} i drugi. ${concept("trie", "Stablo slova")} te zajedničke korake spoji u jedan put. Silazak niz njega istovremeno proverava sve reči, i stane čim nijedna ne odgovara.</p>`],
      ["Zašto se ništa ne promaši", `
        <p>Pojavljivanje reči počinje na nekom mestu, a sa svakog mesta se kreće. Silazak od tog mesta mora da prođe kroz čvor u kom se reč završava, jer svako njeno slovo ima granu. Tako se nađu i ${code("os")} i ${code("osa")}: prvi čvor je na putu ka drugom.</p>`],
      ["Gde se gubi vreme", `
        <p>Red „čitanja“ kaže koliko puta je koje slovo pročitano. Posle silaska kroz ${code("kosa")} zna se šta piše na sledeća tri mesta, ali se kreće od prvog od njih i sve se čita opet. To je ista greška kao kod <a href="../kmp/index.html#naivno">naivne pretrage</a> jedne reči, samo sa stablom umesto reči.</p>
        <p>Na običnom tekstu to jedva smeta: većina silazaka stane posle dva-tri slova. Ali kad je tekst pun ponavljanja, a reči dugačke, svaki silazak ide do dna. U merenju je takav raspored „najgore“.</p>`],
      ["Složenost", `
        <p><b>Vreme O(M + n · L)</b>: pravljenje stabla, pa sa svakog od n mesta najviše L koraka. Broj reči se ne pojavljuje. Jedan korak traži granu među decom čvora, a njih je najviše koliko i različitih slova. <b>Dodatna memorija O(M)</b>: najviše jedan čvor po slovu svih reči.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čvorovi su u jednom ${concept("vec", "Vec")}, a veze su indeksi. Zato nema ni ${code("Box")} ni ${code("Rc")}, a dodavanje čvora ne kvari postojeće veze.</li>
        <li>Deca su spisak parova (slovo, čvor). Kod malog broja dece je prolaz kroz kratak spisak dovoljno brz, a memorije treba mnogo manje nego za 256 mesta po čvoru.</li>
        <li>${code("let Some(to) = ... else { break }")} (${concept("let-else", "let-else")}) čita se kao rečenica: nađi granu, inače stani.</li></ul>
        <p>Drugačiji oblici čvora su upoređeni na stranici <a href="../../data_structures/trie/index.html">Trie</a>.</p>`],
    ],
  };

  // ---------- 3. veze za promašaj ----------
  const ac = {
    id: "veze", tab: "3. Veze za promašaj", name: "Aho-Corasick sa vezama", file: "aho_corasick", title: "Umesto povratka u tekstu, skok u stablu", height: H,
    time: "O(M + n + z)", space: "O(M)",
    lead: "Svaki čvor unapred zna gde da nastavi kad sledeće slovo ne odgovara: u najdužem svom kraju koji je i sam početak neke reči. Tekst se čita jednom. Broj pogodaka je z.",
    pro: "Svako slovo teksta se uzme jednom, ma kakve reči bile; memorija ne zavisi od broja različitih slova", con: "Za jedno slovo ume da bude više skokova, i svaki traži granu među decom; na običnom tekstu otprilike izjednačeno sa prethodnim rešenjem",
    frames(input) {
      const { text, words } = input, { nodes, order } = automaton(words), n = text.length, f = [], hits = [], told = {};
      let steps = 0;
      const known = {}, snap = (o) => f.push({ at: -1, i: -1, steps, hits: [...hits], known: { ...known }, shown: nodes.length, ...o });
      planting(nodes, words, (o) => snap(o));
      nodes[0].kids.forEach((id) => (known[id] = true));
      snap({ path: [], now: nodes[0].kids, hl: ["if at != 0 {"], say: `Sada veze. Pitanje za svaki čvor: ako sledeće slovo ne odgovara, koji <b>kraći</b> kraj pročitanog još vredi? Od jednog slova kraći je samo prazan, pa se iz čvorova uz koren pada u koren. Veza se ispisuje ispod čvora, sa ↩.` });
      for (const to of order.filter((id) => id && nodes[id].parent)) {
        const p = nodes[to].parent, c = nodes[to].name.at(-1), w = walk(nodes, nodes[p].fail, c), x = nodes[to].fail;
        known[to] = true;
        const out = nodes[to].output, viaP = nodes[p].fail;
        snap({ path: [], now: [to], fall: x ? [[to, x]] : [], target: x, hl: out && !told.out ? ["let fail = step(&nodes, nodes[at].fail, byte);", "nodes[to].output = if nodes[fail].words.is_empty() {"] : ["let fail = step(&nodes, nodes[at].fail, byte);"], say: `${code(nodes[to].name)}: roditelj ${code(nodes[p].name)} pada u ${viaP ? code(nodes[viaP].name) : "koren"}. ${x
          ? `${w.falls.length ? "Odatle, posle još kraćeg kraja," : "Odatle"} slovo ${code(c)} vodi u ${code(nodes[x].name)}. ${told.fail ? "To je veza." : `To je najduži kraj od ${code(nodes[to].name)} kojim počinje neka reč, i to je veza. Tekst za ovo nije bio potreban.`}`
          : `Odatle slovom ${code(c)} nema grane, pa ne ostaje ništa: veza je koren.`}${out && !told.out ? ` Uz to se pamti i najbliža <b>cela</b> reč niz veze: ovde se uvek završava i ${code(nodes[out].name)}.` : ""}` });
        if (x) told.fail = true;
        if (out) told.out = true;
      }
      snap({ path: [], at: 0, go: true, hl: ["let nodes = build(words);"], say: `Priprema je gotova, i tekst nije ni pogledan. Kreće se iz korena. Od sada: jedno slovo teksta, pa korak udesno ako grana postoji, inače skok po vezi.` });
      let at = 0;
      [...text].forEach((c, i) => {
        const from = at, w = walk(nodes, at, c);
        if (w.falls.length) {
          steps += w.falls.length;
          const chainOf = [from, ...w.falls];
          snap({ i, at: from, miss: true, path: [], fall: chainOf.slice(1).map((to, k) => [chainOf[k], to]), target: w.falls.at(-1), hl: ["at = nodes[at].fail;"], say: `Slovo ${code(c)} (mesto ${i}): iz ${code(nodes[from].name)} takve grane nema. ${w.falls.length > 1 ? `Skače se redom: ${w.falls.map((id) => (id ? code(nodes[id].name) : "koren")).join(", pa ")}.` : `Skače se u ${w.falls[0] ? code(nodes[w.falls[0]].name) : "koren"}.`}${told.miss ? "" : ` <b>U tekstu se ostaje na mestu ${i}.</b> ${w.falls.at(-1) ? `Da je ${code(nodes[w.falls.at(-1)].name)} već pročitano, piše u stablu.` : "Od pročitanog više ništa ne vredi."}`}` });
          told.miss = true;
        }
        steps++;
        at = w.to;
        const ends = chain(nodes, at);
        hits.push(...ends.map((id) => ({ at: i + 1 - nodes[id].name.length, w: nodes[id].name })));
        const hidden = ends.filter((id) => id !== at), how = w.stuck ? `ni iz korena nema grane za ${code(c)}. Ostaje se u korenu, i ide se na sledeće slovo.` : w.falls.length ? `odatle ${code(c)} vodi u ${code(nodes[at].name)}.` : `grana postoji, korak u ${code(nodes[at].name)}.`;
        const links = ends.filter((id) => id !== at).map((id, k, all) => [k ? all[k - 1] : at, id]);
        snap({ i, at, path: [], ends, fall: links, output: true, hl: ends.length ? (hidden.length ? ["found.push((i + 1 - words[w].len(), w));", "hit = nodes[hit].output;"] : ["found.push((i + 1 - words[w].len(), w));"]) : w.stuck ? ["return 0; // ovim slovom ne počinje nijedna reč"] : ["return to;"], say: `Slovo ${code(c)} (mesto ${i}): ${how}${ends.length ? (hidden.length && !nodes[at].word
          ? ` ${told.hidden ? "I ovde se" : "Sam čvor nije cela reč, ali se"} unutar njega završava ${and(hidden.map((id) => code(nodes[id].name)))}. ${told.hidden ? "" : "Bez veze ka celoj reči bi se ovaj pogodak izgubio."}`
          : ` Kraj reči ${code(nodes[at].name)}${hidden.length ? `, a kroz vezu ka celoj reči i ${and(hidden.map((id) => code(nodes[id].name)))}` : ""}. <b>${ends.length > 1 ? "Pogoci" : "Pogodak"}.</b>`) : ""}` });
        if (hidden.length && !nodes[at].word) told.hidden = true;
      });
      snap({ done: true, path: [], hits: hitsOf(input), answer: list(hitsOf(input)), hl: ["for (i, byte) in text.bytes().enumerate() {"], say: `${ending(hits)} Koraka je bilo ${steps} za ${letters(n)} teksta: po jedan za svako slovo i ${steps - n} ${plural(steps - n, "skok", "skoka", "skokova")}. Skok uvek vodi u plići čvor, a dubina raste za najviše jedan po slovu, pa skokova ne može biti više nego slova.` });
      return f;
    },
    draw(f, input) {
      const { nodes } = automaton(input.words), on = new Set(f.path), now = new Set(f.now ?? []);
      return [...top(`koraka: ${f.steps}`, f.at >= 0 ? "tekst ide samo napred" : ""), ...textRow(input, (i) => (f.done ? (covered(f.hits, i) ? "found" : "dim") : f.i < 0 ? "idle" : i === f.i ? (f.miss ? "compare" : "active") : i < f.i ? "dim" : "idle")),
        ...trie(nodes, (id) => ({ state: f.ends?.includes(id) ? "found" : id === f.at ? (f.miss ? "compare" : "active") : f.miss && id === f.target ? "active" : now.has(id) || on.has(id) ? "active" : id && id === f.target ? "seen" : "idle", edge: on.has(id) && id ? "active" : undefined, sub: f.known[id] && id ? `↩ ${title(nodes[nodes[id].fail])}` : "" }), f.shown),
        ...(f.fall ?? []).flatMap(([a, b], k) => jump("f" + k, nodes, a, b, f.output ? "found" : "ghost")), ...foundLine(f.hits)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje se posle svakog silaska vraća u tekstu. A nema zašto: put kroz stablo već kaže šta je pročitano. Ako silazak zapne u čvoru ${code("kosa")}, sledeći početak koji bi mogao da uspe je u tekstu jedno mesto dalje, a tamo piše ${code("osa")}. Pošto se zna kuda bi ${code("osa")} vodilo kroz stablo, tamo se može i skočiti.</p>
        <p>Algoritam su objavili Alfred Aho i Margaret Korasik 1975. godine.</p>`],
      ["Šta tačno znači veza", `
        <p>Veza iz čvora vodi u čvor sa <b>najdužim pravim krajem</b> njegovog imena koji i sam postoji u stablu. Kad je na spisku jedna jedina reč, stablo je lanac, a veze su tačno ${code("border")} brojevi iz ${page("kmp", "KMP-a")}. Zato se kaže da je ovo KMP nad stablom.</p>
        <p>Najduži mora da bude iz istog razloga kao tamo: kraći bi preskočio početak koji još može da uspe.</p>`],
      ["Kako se veze računaju bez poređenja", `
        <p>Kraj reči ${code("kosa")} koji je početak neke reči mora da se završi slovom ${code("a")}, a bez njega je kraj od ${code("kos")}. Krajevi od ${code("kos")} su već poznati: niz njegovih veza. Zato je dovoljno poći od veze roditelja i odatle napraviti običan korak slovom ${code("a")}. To je ista funkcija ${code("step")} koja kasnije čita tekst.</p>
        <p>Uslov je da su veze plićih čvorova već gotove. Zato se čvorovi obilaze <b>po dubini</b>, kao u ${page("bfs", "pretrazi u širinu")}. Redom kojim su reči upisane ne bi radilo: ${code("kosa")} bi tražila vezu ka ${code("osa")}, koja još ne postoji.</p>`],
      ["Veza ka celoj reči", `
        <p>Kad se stigne u ${code("kos")}, završila se reč ${code("os")}, iako ${code("kos")} nije na spisku. Mogla bi da se nađe praćenjem svih veza do korena, na svakom slovu. To bi bilo tačno, ali za reči od samih ${code("a")} i sporo: svaki put ceo lanac, a uglavnom ni jedna cela reč na njemu.</p>
        <p>Zato svaki čvor ima i drugu vezu, ${code("output")}, koja preskače sve što nije cela reč. Svaki korak po njoj je tada jedan pogodak, pa se vreme potroši samo kad ima šta da se prijavi.</p>
        <p>Test uz kod ima i verziju bez toga: na početnom primeru nađe ${code("kosa")} i ${code("sat")}, a ${code("os")} i ${code("osa")} izgubi.</p>`],
      ["Zašto je linearno", `
        <p>Isti račun kao kod KMP-a. Dubina čvora raste najviše za jedan po slovu teksta, a svaki skok je smanji bar za jedan. Skokova zato ukupno nema više od slova, i koraka je najviše 2n. Za pripremu važi isto, posebno za svaku reč: ukupno O(M).</p>
        <p><b>Vreme O(M + n + z)</b>, gde je z broj pogodaka, uz traženje grane među decom čvora. <b>Dodatna memorija O(M)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Deca korena.</b> Po opštem pravilu bi ${code("k")} pošlo od veze korena, a to je koren, i slovom ${code("k")} stiglo u samo sebe. Beskonačna petlja pri prvom promašaju. Zato se za njih ništa ne računa.</li>
        <li><b>Zaboravljena veza ka celoj reči.</b> Program radi na svakom spisku u kom nijedna reč nije unutar druge, pa greška lako prođe testove.</li>
        <li><b>Mesto početka.</b> Čvor zna gde se reč <b>završila</b>. Početak je ${code("i + 1 - dužina")}, i računa se za svaku reč posebno.</li></ul>`],
    ],
  };

  // ---------- 4. gotova tabela ----------
  const alphabet = (words) => [...new Set(words.join(""))];
  const table = {
    id: "tabela", tab: "4. Gotova tabela", name: "Aho-Corasick sa tabelom", file: "full_table", title: "Svaki skok izračunat unapred: jedno slovo, jedno čitanje", height: H, best: true,
    time: "O(M · A + n + z)", space: "O(M · A)",
    lead: "Za svako stanje i svako slovo unapred se upiše gde se stiže, posle svih skokova. Čitanje teksta je tada samo hod po tabeli. A je broj različitih slova u rečima.",
    pro: "Od deset do nekoliko hiljada reči najbrže od četiri u svim izmerenim rasporedima; vreme po slovu ne zavisi ni od reči ni od teksta", con: "Tabela ima po jedno mesto za svaki par stanja i slova; za mnogo reči i kratak tekst skoro sve vreme ode na pripremu",
    frames(input) {
      const { text, words } = input, { nodes, order } = automaton(words), abc = alphabet(words), n = text.length, f = [], hits = [], filled = new Set(), told = {};
      const snap = (o) => f.push({ filled: new Set(filled), hits: [...hits], i: -1, ...o });
      snap({ at: -1, hl: ["table[cell] = table.len() as u32;"], say: `Isto stablo, zapisano kao tabela. Kolona je čvor, sada <b>stanje</b> sa rednim brojem, a red je slovo. Upisane su samo grane stabla: iz stanja 0 slovom ${code(words[0][0])} se ide u 1. Prazno mesto znači da grane nema.` });
      for (const at of order) {
        filled.add(at);
        const x = nodes[at].fail, copied = abc.filter((c) => nodes[at].next[c] == null);
        snap({ at, back: at ? x : null, hl: at ? (copied.length ? ["table[at + cell] = shorter;"] : ["fail[to / width] = shorter as usize;"]) : ["let shorter = if at == 0 { 0 } else { table[back + cell] };"], say: at === 0
          ? `Koren prvi. Slovo kojim ne počinje nijedna reč ostavlja automat u korenu, pa se na prazna mesta upiše 0. Prva kolona je time potpuna.`
          : `Stanje ${at}, ${code(nodes[at].name)}, pri promašaju pada u ${x ? `${x}, ${code(nodes[x].name)}` : "0, koren"}. ${copied.length ? (told.copy ? `Prazna mesta (${copied.join(", ")}) se prepišu iz te kolone.` : `Za svako slovo bez grane bi se nastavilo odatle, a tamo već piše kuda. Zato se <b>prazna mesta samo prepišu</b> iz te kolone: ${copied.join(", ")}.`) : "Sva slova imaju grane, pa nema šta da se prepiše."}${nodes[at].output && !nodes[at].word ? ` Prepiše se i red „reč“: ovde se završava ${code(nodes[nodes[at].output].name)}.` : ""}` });
        if (at && copied.length) told.copy = true;
      }
      snap({ at: 0, go: true, hl: ["let mut hit = table[at] as usize;"], say: `Tabela je potpuna: ${nodes.length} ${plural(nodes.length, "stanje", "stanja", "stanja")} puta ${letters(abc.length)}. Sada tekst. Veze više nisu potrebne za kretanje, jer je svaki skok već uračunat.` });
      let at = 0;
      [...text].forEach((c, i) => {
        const from = at, inWords = abc.includes(c);
        at = walk(nodes, at, c).to;
        const ends = chain(nodes, at);
        hits.push(...ends.map((id) => ({ at: i + 1 - nodes[id].name.length, w: nodes[id].name })));
        const jumped = walk(nodes, from, c).falls.length;
        snap({ i, from, at, letter: c, ends, hl: ends.length ? ["at = table[at + column[usize::from(byte)]] as usize;", "found.push((i + 1 - words[w].len(), w));"] : ["at = table[at + column[usize::from(byte)]] as usize;"], say: `Slovo ${code(c)}: ${inWords ? `u koloni ${from} piše ${at}${at ? `, to je ${code(nodes[at].name)}` : ", koren"}.${jumped && !told.jump ? " Prethodno rešenje je ovde moralo da skače po vezi, a ovo je i dalje <b>jedno čitanje</b>." : ""}` : `nema ga ni u jednoj reči, pa uvek vodi u stanje 0.`}${ends.length ? ` Red „reč“ kaže da se tu ${plural(ends.length, "završava", "završavaju", "završava")} ${and(ends.map((id) => code(nodes[id].name)))}.` : ""}` });
        if (jumped && inWords) told.jump = true;
      });
      snap({ at: -1, done: true, hits: hitsOf(input), answer: list(hitsOf(input)), hl: ["for (i, byte) in text.bytes().enumerate() {"], say: `${ending(hits)} Čitanja tabele je bilo ${n}, tačno koliko i slova. Vreme po slovu ne zavisi od toga šta u tekstu piše, ni koliko je reči na spisku.` });
      return f;
    },
    draw(f, input) {
      const { nodes } = automaton(input.words), abc = alphabet(input.words), X = 70, D = Math.min(56, (W - X - 8) / nodes.length), bw = D - 3, TT = 146, out = [];
      const real = (id, c) => nodes[id].next[c] != null, value = (id, c) => (real(id, c) ? nodes[id].next[c] : walk(nodes, id, c).to), first = (id) => (nodes[id].word ? id : nodes[id].output);
      const cur = f.at >= 0 ? nodes[f.at] : null;
      out.push(label("ls", 12, TT - 9, "stanje"), ...nodes.map((n) => mark.cell("h" + n.id, X + n.id * D, TT - 26, bw, 23, n.id, { size: 13, round: n.word, state: f.ends?.includes(n.id) ? "found" : n.id === f.at ? "active" : n.id === f.back ? "compare" : "idle" })));
      abc.forEach((c, r) => {
        const y = TT + 4 + r * 25;
        out.push(mark.text("a" + r, 46, y + 17, c, { anchor: "middle", size: 16, cls: "strong" }));
        nodes.forEach(({ id }) => {
          const done = f.filled.has(id), t = real(id, c) || done ? String(value(id, c)) : "", copy = !real(id, c);
          const state = f.i >= 0 && id === f.from && c === f.letter ? "active" : f.i < 0 && id === f.at && !f.go && copy ? "found" : f.i < 0 && f.back != null && id === f.back && nodes[f.at].next[c] == null ? "compare" : !t ? "ghost" : copy ? "dim" : "seen";
          out.push(mark.cell(`c${id}_${r}`, X + id * D, y, bw, 22, t, { size: 13, state }));
        });
      });
      const y = TT + 12 + abc.length * 25;
      out.push(label("lw", 12, y + 16, "reč"), ...nodes.map(({ id }) => { const v = nodes[id].word ? id : f.filled.has(id) ? first(id) : 0; return mark.cell("w" + id, X + id * D, y, bw, 22, v || "", { size: 13, state: f.i >= 0 && id === f.at && v ? "found" : v ? "seen" : "ghost" }); }));
      return [...top(f.i >= 0 || f.done ? `čitanja tabele: ${f.done ? input.text.length : f.i + 1}` : "", cur ? `stanje ${f.at}: ${title(cur)}` : ""), ...textRow(input, (i) => (f.done ? (covered(f.hits, i) ? "found" : "dim") : f.i < 0 ? "idle" : i === f.i ? "active" : i < f.i ? "dim" : "idle")), ...out, ...foundLine(f.hits)];
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju se za neka slova skače više puta. Ali kuda se na kraju stigne zavisi samo od čvora i slova, a parova čvora i slova ima konačno mnogo. Zato se svi unapred izračunaju i upišu. Stablo sa vezama tada postaje pravi ${concept("konacni-automat", "konačni automat")}, u kom za svako stanje i svako slovo postoji tačno jedan prelaz.</p>`],
      ["Zašto je dovoljno prepisati jednu kolonu", `
        <p>Ako iz stanja nema grane za slovo, prethodno rešenje skoči po vezi i odatle pokuša ponovo, možda i više puta. Rezultat tog pokušavanja iz kraćeg stanja već piše u njegovoj koloni, jer su plića stanja popunjena ranije. Zato se nijedan skok ne odigrava ni dok se tabela pravi: samo se prepiše.</p>
        <p>Red obilaska je opet po dubini, iz istog razloga kao i za veze.</p>`],
      ["Koliko je tabela velika", `
        <p>Jedan red u memoriji je jedno stanje, sa po jednim ${code("u32")} za svako različito slovo i još dva mesta. Tabela od 256 mesta po stanju bi imala kilobajt po stanju. Zato se slova prvo prebroje i svakom dodeli redni broj, a sva slova kojih u rečima nema dele jedno zajedničko mesto. DNK tako ima samo šest mesta po stanju: četiri slova i ta dva.</p>
        <p>Koliko memorije stvarno traži jedno, a koliko drugo rešenje, piše u poređenju.</p>`],
      ["Kako je zapisana", `
        <ul><li><b>Stanje je početak svog reda</b>, a ne redni broj. Tada je ${code("table[at + column]")} jedno sabiranje, bez množenja širinom. Na slici su radi čitljivosti redni brojevi.</li>
        <li><b>Prvo mesto u redu</b> je prva cela reč koja se tu završava. Stoji u istom redu iz kog se čita prelaz, pa ne mora da se gleda u drugi niz.</li>
        <li><b>${code("u32")} umesto ${code("usize")}</b> prepolovi tabelu. Granica je oko četiri milijarde mesta u tabeli, dakle 16 gigabajta. Za veće bi pretvaranje ${code("as u32")} tiho odseklo broj, pa bi tu trebala provera.</li></ul>`],
      ["Složenost", `
        <p><b>Priprema O(M · A)</b>, gde je A broj različitih slova. <b>Čitanje O(n + z)</b>, tačno jedno čitanje tabele po slovu. <b>Dodatna memorija O(M · A).</b></p>
        <p>I prethodno rešenje ima skriven činilac: granu traži među decom čvora, a korenu dece ume da bude koliko i slova. Zato A na papiru deluje kao mana samo ovog rešenja, a u merenju nije.</p>`],
      ["Kad tabela ne valja", `
        <p>Kad se spisak reči stalno menja. Jedna nova reč menja veze i prelaze mnogih stanja, pa se tabela pravi iznova. Tada je bolje obično stablo od svakog mesta, u koje se reč samo doda. Isto važi i kad je tekst kratak: priprema se ne stigne isplatiti.</p>
        <p>Kad se isti spisak koristi za mnogo tekstova, tabelu napravi jednom i čuvaj. Funkcija na ovoj stranici je radi jednostavnosti pravi pri svakom pozivu.</p>`],
    ],
  };

  // ---------- Dublje ----------
  const BAN = ["aa", "bbb"], banned = automaton(BAN), COUNT = 7;
  /** ways[k][s]: koliko tekstova dužine k završi u stanju s, a nijednom nije prošlo kroz zabranjenu reč. */
  const ways = (() => { const { nodes } = banned, out = [nodes.map((n) => +(n.id === 0))]; for (let k = 1; k <= COUNT; k++) { const row = nodes.map(() => 0); nodes.forEach((n) => ["a", "b"].forEach((c) => { const to = walk(nodes, n.id, c).to; if (!chain(nodes, to).length) row[to] += out[k - 1][n.id]; })); out.push(row); } return out; })();
  const SAFE = banned.nodes.filter((n) => !chain(banned.nodes, n.id).length);
  const DEMO = { text: "kokosatkosa", words: ["os", "kosa", "sat", "ko"] };
  const demoHits = hitsOf(DEMO).sort((a, b) => a.at - b.at || DEMO.words.indexOf(a.w) - DEMO.words.indexOf(b.w));
  const pick = (better) => { const out = []; for (let from = 0; ;) { const next = demoHits.filter((h) => h.at >= from), at = Math.min(...next.map((h) => h.at)); if (!next.length) return out; const best = next.filter((h) => h.at === at).sort(better)[0]; out.push(best); from = best.at + best.w.length; } };
  const byList = pick((a, b) => DEMO.words.indexOf(a.w) - DEMO.words.indexOf(b.w)), reversed = pick((a, b) => DEMO.words.indexOf(b.w) - DEMO.words.indexOf(a.w)), byLength = pick((a, b) => b.w.length - a.w.length);
  const figures = {
    "Svi pogoci ili zamena": {
      label: "Isti tekst i iste reči, tri različita odgovora", height: 250,
      frames: () => [
        { hits: demoHits, name: "svi pogoci", say: `Reči su ${and(DEMO.words.map(code))}. Kad se traže <b>svi</b> pogoci, preklapaju se: na mestu 2 počinju i ${code("kosa")} i ${code("ko")}, a unutar njih je ${code("os")}. Za brojanje je to tačno, a za zamenu teksta neupotrebljivo.` },
        { hits: byList, name: "prednost po spisku", say: `Za zamenu mora da se izabere. Pravilo: najlevlji početak, a na istom početku reč koja je <b>ranije na spisku</b>. Na mestu 2 pobedi ${code("kosa")}, i posle nje se nastavlja od mesta 6.` },
        { hits: reversed, name: "isti spisak, obrnut", say: `Isto pravilo, a spisak obrnut. Sada je ${code("ko")} ispred ${code("kosa")}, pa duža reč nikad ne stigne na red. Umesto nje se nađu ${code("ko")} i ${code("sat")}. <b>Redosled na spisku je postao deo značenja.</b>` },
        { hits: byLength, name: "prednost dužoj reči", say: `Treće pravilo: najlevlji početak, a na istom početku <b>najduža</b> reč. Redosled na spisku tada nije bitan. Ovo je obično ono što se očekuje kod zamene reči iz rečnika.` }],
      draw: (f) => [strong("name", 22, f.name, 16), ...[...DEMO.text].map((c, i) => mark.cell("t" + i, col(i, DEMO), 42, S, S, c, { size: 18, sub: String(i), state: covered(f.hits, i) ? "found" : "idle" })), ...strips(f.hits, DEMO, 112), label("n", 12, 240, `izabrano: ${f.hits.map((h) => `${h.w} na ${h.at}`).join(", ")}`)],
    },
    "Koliko ima tekstova bez zabranjenih reči": {
      label: "Zabranjeno: aa i bbb; tekst je od slova a i b", height: 250,
      frames: () => ways.map((row, k) => {
        const total = row.reduce((a, b) => a + b, 0);
        return { k, say: k === 0 ? `Koliko ima tekstova od slova a i b u kojima se nigde ne javlja ni ${code("aa")} ni ${code("bbb")}? Red je dozvoljeno stanje automata. Prazan tekst je jedan, i u korenu je.`
          : k === 1 ? `Svaki tekst se produži slovom a ili b, i automat kaže u koje stanje stiže. Od praznog nastanu dva: ${code("a")} i ${code("b")}.`
            : k === 2 ? `Iz stanja ${code("a")} slovo a vodi u zabranjenu reč, i taj tekst se <b>odbaci</b>. Ostala tri produženja su dozvoljena, pa je zbir 3.`
              : k === 3 ? `Iz stanja ${code("bb")} sme samo a, jer bi još jedno b napravilo ${code("bbb")}. Iz stanja ${code("b")} sme oboje. Nijedan tekst se ne ispisuje, samo se brojevi sabiraju: ${total}.`
                : k === COUNT ? `Tekstova dužine ${k} ima ${2 ** k}, a dozvoljenih ${total}. Nabrajanje bi raslo dvostruko sa svakim slovom, a ovde je svaka kolona isti, mali posao.` : `Dužina ${k}: dozvoljenih je ${total} od ${2 ** k}.` };
      }),
      draw: (f) => [...SAFE.flatMap((s, r) => [label("s" + s.id, 12, 62 + r * 36, title(s)), ...ways.map((row, k) => mark.cell(`w${s.id}_${k}`, 90 + k * 80, 42 + r * 36, 70, 30, k <= f.k ? row[s.id] : "", { size: 16, state: k === f.k ? "active" : k < f.k ? "seen" : "ghost" }))]),
        ...ways.map((_, k) => label("k" + k, 125 + k * 80, 30, k, { anchor: "middle" })), label("lk", 12, 30, "dužina"), label("lz", 12, 230, "zbir"),
        ...ways.map((row, k) => mark.cell("z" + k, 90 + k * 80, 210, 70, 30, k <= f.k ? row.reduce((a, b) => a + b, 0) : "", { size: 16, state: k === f.k ? "found" : k < f.k ? "seen" : "ghost" }))],
    },
  };
  const deep = {
    title: "Automat koji pamti samo ono što još vredi", figures,
    article: [
      ["Stanje umesto istorije", `
        <p>Snaga ovog postupka nije u stablu, nego u pitanju „šta od prošlosti utiče na budućnost“. Pročitano može da bude milion slova, a za nastavak je bitan samo jedan od najviše M + 1 čvorova. Čim je broj takvih stanja konačan i mali, svaki korak može da se izračuna unapred.</p>
        <p>Isto pitanje stoji iza ${page("knapsack", "ranca")} i ostalih zadataka ${concept("dinamicko-programiranje", "dinamičkog programiranja")}. Treća slika ispod spaja oba.</p>`],
      ["Svi pogoci ili zamena", `
        <p>„Nađi reči sa spiska“ ima više tačnih značenja, i greška u izboru se vidi tek na podacima. Za obaveštenje i brojanje trebaju svi pogoci. Za zamenu, isticanje i cenzuru pogoci ne smeju da se preklapaju, pa mora da postoji pravilo ko ima prednost.</p>
        <p>Paket ${code("aho-corasick")} to pravilo traži izričito, kroz ${code("MatchKind")}: ${code("Standard")} prijavljuje čim se reč završi i jedini dozvoljava preklapanja, ${code("LeftmostFirst")} bira prema redosledu na spisku, a ${code("LeftmostLongest")} najdužu.</p>`],
      ["Koliko ima tekstova bez zabranjenih reči", `
        <p>Automat ne mora da čita jedan određen tekst. Može da se pusti kroz <b>sve</b> tekstove odjednom: umesto jednog trenutnog stanja pamti se koliko tekstova je u kom. Prelaz iz tabele je isti, samo prenosi broj.</p>
        <p>Tako se odgovara na pitanja o lozinkama, nizovima DNK i kodovima u kojima nešto ne sme da se pojavi. Brojeve sa slike test uz kod proverava nabrajanjem svih tekstova.</p>`],
      ["Kad je bolje nešto drugo", `
        <ul><li><b>Tekst je stalan, a reči stalno nove.</b> Tada se priprema tekst: <a href="../../data_structures/suffix_array/index.html">Suffix array</a>.</li>
        <li><b>Traži se samo da li tekst počinje nekom rečju</b>, kao ruta ili pozivni broj: dovoljan je jedan silazak niz <a href="../../data_structures/trie/index.html">Trie</a>, bez veza.</li>
        <li><b>Reči su cele, odvojene razmacima.</b> Podeli tekst na reči i svaku potraži u ${concept("hashset", "HashSet")}. Automat bi uz to našao i ${code("rat")} unutar ${code("brat")}, što se tada obično ne želi.</li>
        <li><b>Reči imaju greške u kucanju.</b> Automat traži tačno poklapanje; vidi ${page("edit_distance", "Edit distance")}.</li></ul>`],
      ["Veze sa drugim algoritmima", `
        <ul><li><b>${page("kmp", "Knuth-Morris-Pratt")}</b>: isti postupak za jednu reč, i dokaz da skokova nema više nego koraka.</li>
        <li><b>${page("bfs", "Breadth-first search")}</b>: redosled kojim se veze računaju.</li>
        <li><b>${page("rabin_karp", "Rabin-Karp")}</b>: mnogo reči iste dužine, bez stabla.</li>
        <li><b><a href="../../problems/leetcode_0139_word_break/index.html">139. Word Break</a></b> i <b><a href="../../problems/leetcode_0212_word_search_2/index.html">212. Word Search II</a></b>: stablo reči u zadacima gde veze za promašaj ne pomažu.</li></ul>`],
    ],
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "broj reči na spisku",
    layouts: [["obican", "običan tekst, reči iz rečnika"], ["dnk", "DNK, reči od 8 do 24"], ["najgore", "aaa…a, reči aaa…ab"]],
    race: [1, 10, 100, 1000],
    benchNote: "Tekst uvek ima 50.000 bajtova, a n je <b>broj reči</b>. Meri se cela funkcija, dakle i priprema. Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 50 ms meren je tri puta. Reč po reč nije merena preko 1.000 reči. Nanosekunde važe za ovaj računar; bitni su odnosi. Običan tekst je isečak iz objašnjenja pojmova ovog projekta, a reči su različite reči iz istih objašnjenja, od bar četiri slova. U rasporedu „aaa…ab“ svaka reč ima 100 slova a, pa b i svoj redni broj, i nijedna se u tekstu ne javlja.",
    verdictTitle: "Izabrano: Aho-Corasick sa gotovom tabelom",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ms = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`), mb = (x) => (x >= 1e6 ? `${r(x / 1e6)} MB` : `${r(x / 1e3)} kB`);
      const row = (k, n) => bench[k].find((b) => b.n === n), all = compare.layouts.flatMap(([k, name]) => bench[k].map((b) => ({ name, b })));
      const factor = (a, b) => (a <= b ? `${r(b / a)} puta brža` : `${r(a / b)} puta sporija`);
      const names = { word_by_word: "poređenje reč po reč", trie_scan: "stablo od svakog mesta", aho_corasick: "veze za promašaj", std: "petlja oko <code>str::find</code>", hash_groups: "Rabin-Karp po dužinama" };
      const loses = Object.entries(names).flatMap(([s, what]) => {
        const at = compare.layouts.map(([k, name]) => [name, bench[k].filter((b) => b[s] != null && b[s] * 1.05 < b.full_table).map((b) => num(b.n)).join(", ")]).filter(([, n]) => n);
        return at.length ? [`${what} (${at.map(([name, n]) => `${name}, broj reči ${n}`).join("; ")})`] : [];
      });
      const big = row("obican", 1000), huge = row("obican", 10000), dna = row("dnk", 1000), worst = row("najgore", 100);
      const gain = all.map(({ b }) => b.aho_corasick / b.full_table);
      return `<p>Tekst od 50.000 bajtova i hiljadu reči:</p>
        <table><thead><tr><th>raspored</th><th>reč po reč</th><th>stablo</th><th>veze</th><th>tabela</th><th><code>str::find</code> za svaku</th><th>Rabin-Karp po dužinama</th></tr></thead><tbody>
        ${compare.layouts.map(([k, name]) => { const b = row(k, 1000); return `<tr><td>${name}</td>${["word_by_word", "trie_scan", "aho_corasick", "full_table", "std", "hash_groups"].map((s) => `<td>${ms(b[s])}</td>`).join("")}</tr>`; }).join("")}</tbody></table>
        <p>Veze i tabela su isti automat, i oba čitaju svako slovo teksta jednom. Na izmerenim ulazima je odnos vremena, veze prema tabeli, između ${r(Math.min(...gain))} i ${r(Math.max(...gain))}, pa je izabrana tabela.</p>
        <ul><li><b>Gde gubi:</b> ${loses.length ? `brže je od nje ${loses.join("; ")}.` : "ni na jednom izmerenom ulazu nije sporija od ostalih."}</li>
        <li><b>Priprema je glavni trošak kad je reči mnogo.</b> Za 1.000 reči na običnom tekstu odnese ${r((big.full_table_build / big.full_table) * 100)} % vremena, a za 10.000 reči ${r((huge.full_table_build / huge.full_table) * 100)} %. Zato automat napravi jednom, pa ga koristi za sve tekstove.</li>
        <li><b>Memorija</b> za 1.000 reči: na običnom tekstu tabela ${mb(big.full_table_mem)}, a veze ${mb(big.aho_corasick_mem)}; na DNK tabela ${mb(dna.full_table_mem)}, a veze ${mb(dna.aho_corasick_mem)}. Presudi broj različitih slova.</li>
        <li><b>Stablo od svakog mesta</b> je na običnom tekstu dobar i prost izbor (${ms(big.trie_scan)} za hiljadu reči). U najgorem rasporedu, za 100 reči, tabela je ${factor(worst.full_table, worst.trie_scan)}, i to je ono od čega automat čuva.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Vodoravna osa je broj reči, a ne dužina teksta. Reč po reč raste pravo srazmerno. Tabela je do stotinak reči skoro ravna: tekst se čita jednom, a jedno čitanje uvek isto košta. Stablo i veze rastu mnogo sporije od broja reči, ali rastu, jer sa više reči silazak ide dublje, a u čvoru ima više dece među kojima se traži grana. Kad reči bude na hiljade, i linija tabele krene naviše, ali zbog pripreme, a ne zbog teksta.</p>`],
      ["Zašto veze same ne ubrzavaju običan tekst", `
        <p>Veze čuvaju od ponovnog čitanja, a na običnom tekstu ponovnog čitanja ima malo: silazak najčešće stane posle dva-tri slova. Za to se plaća traženjem grane i proverom celih reči na svakom koraku. Dobitak je sigurnost, a ne brzina: niko ne može da pošalje tekst na kom će program odjednom raditi sto puta sporije.</p>
        <p>Brzinu donosi tek tabela, jer traženje grane među decom zameni jednim čitanjem.</p>`],
      ["Rabin-Karp po dužinama", `
        <p>Reči se podele po dužini, a svaka grupa dobije svoj prolaz ${page("rabin_karp", "kotrljajućim hešom")}. Prolaza je onoliko koliko ima različitih dužina, a ne reči. Zato mu linija raste dok se dužine ne „popune“, pa se izravna. Za reči jedne jedine dužine bi bio jedan prolaz, bez stabla i bez tabele.</p>`],
      ["U stvarnom programu", `
        <p>Uzmi paket ${code("aho-corasick")}. Ima isti izbor između štedljivijeg i bržeg oblika, bira ga prema broju reči, i ume da vrati i pogotke bez preklapanja. Nije meren ovde, jer nije u projektu.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Sažeta tabela.</b> Redovi su puni istih vrednosti, prepisanih iz korena, pa mogu da se slože jedan u drugi. Štedi memoriju, a kod je mnogo teži za čitanje.</li>
        <li><b>Pretraga sa preskakanjem</b> (Komenc-Valter, Vu-Manber). Čitaju kraj prozora i preskaču kad ga nema ni u jednoj reči. Dobre su kad su sve reči dugačke.</li>
        <li><b>Regularni izraz</b> ${code("a|b|c")}. Isti posao preko opštijeg alata; paket ${code("regex")} nije u projektu, pa nije ni meren.</li></ul>`],
    ],
  };

  LC.start({
    title: "Aho-Corasick", group: "Strings", strict: true,
    summary: "Sve reči sa spiska jednim prolazom kroz tekst: stablo slova u kom svaki čvor zna gde da nastavi posle promašaja i koje se kraće reči u njemu završavaju.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 16 }, { id: "words", label: "reči", size: 24 }],
      presets: [
        { label: "Reč unutar reči, i dva skoka", values: { text: "kokosat", words: "kosa osa os sat" } },
        { label: "Dugo poklapanje, pa promašaj", values: { text: "aaaaaaaab", words: "aaaab ab" } },
        { label: "Pogodaka više nego slova", values: { text: "aaaaaa", words: "a aa aaa" } },
        { label: "Slovo kog nema ni u jednoj reči", values: { text: "sokxkosok", words: "sok kos" } },
        { label: "Jedna reč: isto što i KMP", values: { text: "ababababaca", words: "ababac" } },
        { label: "Nijedan pogodak", values: { text: "kokoroko", words: "kosa rak" } },
      ],
      parse(v) {
        const text = v.text.trim(), words = [...new Set(v.words.split(/[\s,]+/).filter(Boolean))];
        if (!/^[a-z]{1,14}$/.test(text)) throw new Error("Tekst treba da ima od 1 do 14 malih slova engleske azbuke.");
        if (!words.length || words.length > 4) throw new Error("Za prikaz treba od 1 do 4 različite reči.");
        const bad = words.find((w) => !/^[a-z]{1,6}$/.test(w));
        if (bad) throw new Error(`„${bad}“: reč treba da ima od 1 do 6 malih slova engleske azbuke.`);
        if (words.join("").length > 16) throw new Error("Za prikaz reči zajedno smeju da imaju najviše 16 slova.");
        if (alphabet(words).length > 8) throw new Error("Za prikaz tabele u rečima sme da bude najviše 8 različitih slova.");
        return { text, words };
      },
      // Za scripts/dev/build_algorithms.mjs: malo različitih slova, da veza i ugnežđenih reči bude mnogo.
      random(rnd) {
        const kinds = "abc".slice(0, 1 + Math.floor(rnd() * 3)), make = (n) => Array.from({ length: n }, () => kinds[Math.floor(rnd() * kinds.length)]).join("");
        const words = new Set();
        for (let i = 0; i < 1 + Math.floor(rnd() * 4); i++) { const w = make(1 + Math.floor(rnd() * 6)); if ([...words, w].join("").length <= 16) words.add(w); }
        return { text: Array.from({ length: 1 + Math.floor(rnd() * 14) }, () => (rnd() < 0.08 ? "x" : make(1))).join(""), words: [...words] };
      },
      /** Nezavisno od scena: indexOf za svaku reč, pa uređeno po kraju i početku. */
      valid({ text, words }, ans) {
        const all = [];
        for (const w of words) for (let at = text.indexOf(w); at >= 0; at = text.indexOf(w, at + 1)) all.push([at + w.length, at, w]);
        all.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        return ans === (all.length ? all.map(([, at, w]) => `${w} na ${at}`).join(", ") : NONE);
      },
    },
    scenes: [task, naive, scan, ac, table],
    deep,
    compare,
  });
})();
