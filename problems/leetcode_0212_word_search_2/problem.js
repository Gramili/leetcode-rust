// Word Search II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene = "") => `<a href="../leetcode_${n}_${dir}/index.html${scene && "#" + scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const tries = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const q = (t) => `„${t}“`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- račun ----------
  const MAX = { rows: 4, cols: 4, words: 6, word: 5, leaves: 6, nodes: 22 };
  const HEIGHT = 376;
  const spot = (b, id) => `(${Math.floor(id / b[0].length)}, ${id % b[0].length})`;
  const at = (b, id) => b[Math.floor(id / b[0].length)][id % b[0].length];
  const cellsOf = (b) => b.flatMap((row, r) => row.map((_, c) => r * row.length + c));
  /** Susedi redom desno, dole, levo, gore; null je ivica table. */
  const sides = (b, id) => [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([dr, dc]) => { const r = Math.floor(id / b[0].length) + dr, c = (id % b[0].length) + dc; return r < 0 || c < 0 || r >= b.length || c >= b[0].length ? null : r * b[0].length + c; });
  /** Svi putevi na kojima se čita reč, bez rekurzije; `repeat` dozvoljava da se polje ponovi. Nezavisno od scena. */
  function pathsOf(b, word, repeat = false) {
    let paths = cellsOf(b).filter((id) => at(b, id) === word[0]).map((id) => [id]);
    for (const letter of word.slice(1)) paths = paths.flatMap((p) => sides(b, p.at(-1)).filter((id) => id != null && at(b, id) === letter && (repeat || !p.includes(id))).map((id) => [...p, id]));
    return paths;
  }
  /** Čvorovi po redu nastanka; broj čvora je i njegovo mesto u nizu. Koren je 0. */
  function grow(words) {
    const all = [{ id: 0, path: "", letter: "", parent: null, depth: 0 }], by = new Map([["", 0]]);
    for (const w of words) for (let i = 1; i <= w.length; i++) {
      const path = w.slice(0, i);
      if (!by.has(path)) { by.set(path, all.length); all.push({ id: all.length, path, letter: path.at(-1), parent: by.get(path.slice(0, -1)), depth: i }); }
    }
    return { all, by };
  }
  const leavesOf = (all) => all.filter((n) => !all.some((m) => m.parent === n.id)).length;
  function places({ all }) {
    const kids = (id) => all.filter((n) => n.parent === id).sort((a, b) => (a.letter < b.letter ? -1 : 1)), spots = new Map(), leaves = leavesOf(all), step = Math.min(72, 430 / leaves);
    let column = 0;
    const walk = (n) => { const ks = kids(n.id); ks.forEach(walk); spots.set(n.id, { x: ks.length ? (spots.get(ks[0].id).x + spots.get(ks.at(-1).id).x) / 2 : 520 + (column++ - (leaves - 1) / 2) * step, y: 28 + n.depth * 50 + (n.depth ? 14 : 0) }); };
    walk(all[0]);
    return spots;
  }
  /** Reči za koje tabla ima dovoljno slova. */
  const lacking = (b, word) => [...new Set(word)].find((c) => word.split(c).length > b.flat().join("").split(c).length);

  /** Duga pretraga se skrati u sredini; svaki kadar je potpun, pa to sme. */
  const squeeze = (f, most = 40) => {
    if (f.length <= most) return f;
    const n = f.length - most + 1, head = f.slice(0, most - 16);
    return [...head, { ...head.at(-1), skip: `preskočeno koraka: ${n}`, say: `Ovde je preskočeno ${n} ${plural(n, "korak", "koraka", "koraka")} iste vrste. Nastavlja se od kraja pretrage.` }, ...f.slice(-15)];
  };

  // ---------- crtanje ----------
  const S = 42, P = 56, BX = 44, BY = 46;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Tabla sa putem. f.path su polja, f.win da je put cela tražena reč, f.clash polje koje je već na putu. */
  function board(b, f) {
    const out = [], cols = b[0].length, path = f.path ?? [], xy = (id) => [BX + (id % cols) * P, BY + Math.floor(id / cols) * P];
    for (let c = 0; c < cols; c++) out.push(label("col" + c, BX + c * P + S / 2, BY - 10, c, { anchor: "middle", size: 13 }));
    b.forEach((_, r) => out.push(label("row" + r, BX - 16, BY + r * P + S / 2 + 5, r, { anchor: "middle", size: 13 })));
    for (const id of cellsOf(b)) {
      const [x, y] = xy(id), state = id === f.clash ? "compare" : path.includes(id) ? (f.win ? "found" : id === path.at(-1) ? "active" : "seen") : id === f.miss ? "compare" : "idle";
      out.push(mark.cell("c" + id, x, y, S, S, at(b, id), { size: 20, state }));
    }
    path.slice(1).forEach((to, i) => {
      const [x1, y1] = xy(path[i]), [x2, y2] = xy(to), dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), h = S / 2;
      out.push(mark.link("p" + i, x1 + h + dx * (h + 2), y1 + h + dy * (h + 2), x2 + h - dx * (h + 2), y2 + h - dy * (h + 2), { arrow: true, state: f.win ? "found" : "active" }));
    });
    return out;
  }
  /** Spisak reči na dnu: nađene, odbačene unapred, i one koje se još traže. */
  const wordList = (words, f) => [label("wl", 24, 318, "reči"), ...words.map((w, i) => mark.cell("w" + i, 24 + i * 78, 328, 70, 28, w, { size: 14, state: f.found.includes(w) ? "found" : w === f.word ? "active" : f.out?.includes(w) ? "dim" : "idle" }))];
  const foot = (f) => [...(f.calls != null ? [label("cnt", 560, 347, `pokušaja: ${f.calls}`)] : []), ...(f.skip ? [label("skip", 24, 298, f.skip, { size: 13 })] : [])];
  /** Stablo slova. Prsten: reč koja još nije nađena. Skinuti čvorovi su prigušeni. */
  function trie(f, t) {
    const spots = places(t), out = [], dead = f.dead ?? [];
    for (const n of t.all) {
      const { x, y } = spots.get(n.id), on = f.here?.includes(n.id), gone = dead.includes(n.id);
      if (n.parent != null) {
        const p = spots.get(n.parent), sy = n.parent === 0 ? p.y + 14 : p.y, a = Math.atan2(y - sy, x - p.x);
        out.push(mark.link("e" + n.id, p.x + (n.parent ? 20 * Math.cos(a) : 0), sy + (n.parent ? 20 * Math.sin(a) : 0), x - 20 * Math.cos(a), y - 20 * Math.sin(a), { state: gone ? "dim" : on ? "active" : "idle" }));
      }
      if (f.ends.includes(n.id)) out.push(mark.cell("r" + n.id, x - 19, y - 19, 38, 38, "", { round: true, state: "found" }));
      const state = gone ? "dim" : n.id === f.here?.at(-1) ? "active" : on ? "compare" : "idle";
      out.push(n.id ? mark.cell("n" + n.id, x - 14, y - 14, 28, 28, n.letter, { round: true, size: 15, state }) : mark.cell("n0", x - 27, y - 13, 54, 26, "koren", { round: true, size: 12, state }));
    }
    return out;
  }

  // ---------- zajednička pretraga ----------
  /**
   * Jedan obilazak table za sve reči. Na polje se ulazi samo ako tekst puta ostaje početak neke reči.
   * Sa `v.cut` se grana bez nenađenih reči skida. `v` daje rečenice i redove koda.
   */
  function walk(b, words, v, f) {
    const t = grow(words), path = [], here = [0], found = [], dead = new Set(), done = new Set();
    let calls = 0, cutNow = [], told = { hit: false, dup: false, clash: false, dead: false, cut: false, go: false }, skipped = [];
    const ends = () => words.map((w) => t.by.get(w)).filter((id) => !done.has(id));
    const snap = (o) => f.push({ path: [...path], here: [...here], found: [...found], dead: [...dead], ends: ends(), calls, text: t.all[here.at(-1)].path, ...o });
    const name = (id) => (id ? q(t.all[id].path) : "korena");
    const kid = (id, c) => t.all.find((n) => n.parent === id && n.letter === c && !dead.has(n.id));
    const flush = () => {
      if (!cutNow.length) return;
      const names = cutNow.map((id) => q(t.all[id].path)); cutNow = [];
      snap({ hl: v.hl.cut, say: `${names.length === 1 ? `Ispod ${names[0]} više nema nijedne reči koja se traži, pa se taj čvor skida.` : `Skida se redom ${join(names)}: ispod njih više nema nijedne reči koja se traži.`} ${told.cut ? "" : "Od sada polja koja bi ponovo vodila tamo otpadaju na prvom koraku, kao da tih reči nikad nije ni bilo."}` });
      told.cut = true;
    };
    const visit = (id, parent) => {
      calls++;
      const n = id == null || path.includes(id) ? null : kid(parent, at(b, id));
      if (!n) return false;
      flush();
      const lead = path.length ? "" : skipped.length ? `${skipped.length === 1 ? "Polje" : "Polja"} ${join(skipped.map((s) => `${spot(b, s)} ${q(at(b, s))}`))} ${skipped.length === 1 ? "otpada" : "otpadaju"} odmah, jer tim slovom ne počinje nijedna reč${v.cut && dead.size ? " koja se još traži" : ""}. ` : "";
      skipped = [];
      path.push(id); here.push(n.id);
      const word = words.includes(n.path), hit = word && !done.has(n.id);
      if (hit) { done.add(n.id); found.push(n.path); }
      const below = t.all.some((m) => m.parent === n.id && !dead.has(m.id));
      snap({ win: hit, hl: hit ? v.hl.hit : v.hl.enter, say: `${lead}${v.enter(b, id, n, told)}${hit ? ` ${told.hit ? `Tu se završava reč koja još nije nađena: ${q(n.path)} ide u odgovor.` : `${v.flag.on}: ${q(n.path)} ide u odgovor, a ${v.flag.off}, da se ista reč ne bi prijavila dvaput.`}${below ? " Ne staje se, jer postoji i duža reč sa tim početkom." : ""}` : word ? ` Ovo je drugi put do reči ${q(n.path)}. ${told.dup ? "Već je nađena, pa se ne prijavljuje." : `${v.flag.was}, pa se sada ništa ne upisuje. Bez toga bi bila u odgovoru dvaput.`}` : ""}` });
      if (hit) told.hit = true; else if (word) told.dup = true;
      told.go = true;
      const next = sides(b, id), any = next.map((s) => visit(s, n.id)).some(Boolean);
      const clash = next.find((s) => s != null && path.includes(s) && kid(n.id, at(b, s)));
      if (!any && below) {
        flush();
        const want = t.all.filter((m) => m.parent === n.id && !dead.has(m.id)).map((m) => q(m.letter)), last = path.pop(); here.pop();
        snap({ miss: last, clash, hl: v.hl.back, say: clash != null ? `Od ${spot(b, last)} bi dalje trebalo ${join(want)}. To slovo je na ${spot(b, clash)}, ali je to polje <b>već na ovom putu</b>${told.clash ? "." : ", a u jednoj reči se polje ne sme upotrebiti dvaput."} Povratak.` : `Pored ${spot(b, last)} nema slobodnog polja sa slovom ${join(want).replace(/ i ([^ ]+)$/, " ili $1")}, pa se pretraga vraća${told.dead ? "." : ". Slovo se vrati na polje, da bi ono bilo slobodno za druge puteve."}` });
        if (clash != null) told.clash = true; else told.dead = true;
      } else { path.pop(); here.pop(); }
      if (v.cut && (done.has(n.id) || !word) && !t.all.some((m) => m.parent === n.id && !dead.has(m.id))) { dead.add(n.id); cutNow.push(n.id); }
      return true;
    };
    for (const id of cellsOf(b)) if (!visit(id, 0)) skipped.push(id);
    flush();
    return { t, found, calls, dead: [...dead], ends: ends(), skipped };
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Mnogo reči, jedna tabla", height: HEIGHT,
    lead: "Data je tabla slova i spisak reči. Vrati sve reči koje mogu da se pročitaju idući sa polja na susedno, gore, dole, levo ili desno. U jednoj reči <b>nijedno polje ne sme dvaput</b>.",
    frames({ board: b, words }) {
      const f = [], good = words.filter((w) => pathsOf(b, w).length), got = [];
      const snap = (o) => f.push({ path: [], found: [...got], rows: words, ...o });
      snap({ say: `Tabla ima ${b.length * b[0].length} polja, a ${plural(words.length, "traži se", "traže se", "traži se")} ${words.length} ${plural(words.length, "reč", "reči", "reči")}. Za jednu reč je to zadatak ${problem("0079", "word_search", "Word Search")}. Ovde je pitanje kako da se ne radi isti posao ispočetka za svaku.` });
      const twice = good.find((w) => pathsOf(b, w).length > 1), one = good.filter((w) => w !== twice).sort((x, y) => y.length - x.length)[0];
      if (twice) { const ps = pathsOf(b, twice); got.push(twice); snap({ path: ps[0], win: true, word: twice, say: `${q(twice)} postoji: kreni od ${spot(b, ps[0][0])}.` }); snap({ path: ps[1], win: true, word: twice, say: `Ista reč može da se pročita i ovako. Načina ima ${ps.length}, a u odgovor ide <b>jednom</b>. To je prva zamka.` }); }
      const loop = words.find((w) => !good.includes(w) && pathsOf(b, w, true).length);
      if (loop) { const p = pathsOf(b, loop, true)[0], i = p.findIndex((id, j) => p.indexOf(id) !== j); snap({ path: p.slice(0, i), clash: p[i], word: loop, say: `Druga zamka: za ${q(loop)} bi posle ${q(loop.slice(0, i))} trebalo ${q(loop[i])}, a najbliže je na ${spot(b, p[i])}, koje je već na putu. Polje se ne sme upotrebiti dvaput, pa reč ne postoji.` }); }
      if (one) { got.push(one); snap({ path: pathsOf(b, one)[0], win: true, word: one, say: `${q(one)} je na tabli.${twice && one.startsWith(twice) ? ` Put počinje isto kao za ${q(twice)}: kad je kraća reč nađena, duža je samo korak dalje.` : ""}` }); }
      const sum = words.reduce((s, w) => s + w.length, 0), t = grow(words), n = t.all.length - 1;
      const seen = new Set(), dup = words.flatMap((w, r) => [...w].flatMap((_, i) => { const k = w.slice(0, i + 1); if (seen.has(k)) return [`${r}_${i}`]; seen.add(k); return []; }));
      if (dup.length) snap({ dup, say: `Ključno zapažanje: istaknuta slova ponavljaju početak neke reči iznad. Od ${letters(sum)}, takvih je ${dup.length}. Ko te reči traži jednu po jednu, isti početak na tabli traži više puta.` });
      f.push({ path: [], found: [...got], tree: true, here: [], ends: words.map((w) => t.by.get(w)), say: `Zato se od reči napravi ${concept("trie", "stablo slova")}: ${dup.length ? `${letters(sum)} stane u ${nodes(n)}` : `ovde nema zajedničkih početaka, pa je čvorova koliko i slova, ${n}`}. Prsten je kraj reči. Sada put po tabli i put kroz stablo mogu da idu zajedno, jednom za sve reči.` });
      f.push({ path: [], found: good, tree: true, here: [0], ends: [], answer: good, say: `${good.length ? `Na tabli postoj${good.length === 1 ? "i" : "e"}: <b>${good.join(", ")}</b>.` : "Nijedna reč ne postoji na tabli, pa je odgovor <b>prazan spisak</b>."} Redosled u odgovoru nije važan.` });
      return f;
    },
    draw(f, { board: b, words }) {
      const t = grow(words), out = [...board(b, f), ...wordList(words, f)];
      if (f.tree) return [...out, ...trie(f, t)];
      const seen = new Set();
      words.forEach((w, r) => [...w].forEach((c, i) => {
        const id = t.by.get(w.slice(0, i + 1)), again = seen.has(id); seen.add(id);
        out.push(mark.cell(again ? `d${r}_${i}` : "n" + id, 400 + i * 42, 44 + r * 40, 28, 28, c, { round: true, size: 15, state: f.dup?.includes(`${r}_${i}`) ? "compare" : w === f.word ? "active" : "idle" }));
      }));
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Osmosmerka u kojoj reč sme da skreće, a traži se ceo spisak odjednom. LeetCode primer:</p>
        <pre>o a a n      words = oath, pea, eat, rain
e t a e
i h k r      odgovor: oath, eat
i f l v</pre>
        <p>Za ${q("pea")} nema slova p, a ${q("rain")} ima sva slova, ali nisu jedno do drugog.</p>`],
      ["Razlika od zadatka 79", `
        <p>${problem("0079", "word_search", "Word Search")} pita za jednu reč na tabli do 6 × 6. Tu se vredi potruditi oko jedne pretrage. Ovde reči ima do 30.000, pa je važnije da se isti put po tabli ne prelazi za svaku reč ponovo.</p>`],
      ["Ključno zapažanje", `
        <p>Put po tabli čita slovo po slovo, a isto tako se ide i kroz ${concept("trie", "stablo slova")}. Zato mogu da idu zajedno: korak na susedno polje je korak u jedno dete. Ako takvog deteta nema, <b>nijedna</b> reč ne počinje tako, i put se napušta. Jedno pitanje zamenjuje pitanje za svaku reč.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabla ima najviše 12 redova i 12 kolona.</li>
        <li>Reči ima od 1 do 30.000, svaka od 1 do 10 malih slova.</li>
        <li>Sve reči su različite. Kad to ne bi važilo, stablo bi ionako obe stavilo u isti čvor i vratilo reč jednom, a traženje reč po reč bi je vratilo dvaput.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Duplikat nalaza.</b> Reč se često čita na više načina. Najlakše je oznaku kraja skinuti čim se reč nađe.</li>
        <li><b>Polje upotrebljeno dvaput.</b> Dok je na putu, polje mora da bude zauzeto, a pri povratku mora da se oslobodi.</li>
        <li><b>Zaustavljanje na prvoj nađenoj reči.</b> ${q("kos")} je nađena, ali dalje može da bude i ${q("kosa")}. Posle nalaza se nastavlja.</li>
        <li><b>Tabla od samo jednog slova.</b> Tu slovo ništa ne odbacuje, i broj puteva raste najbrže. Tu se vidi razlika između rešenja.</li></ul>`],
    ],
  };

  // ---------- 1. reč po reč ----------
  const single = {
    id: "rec_po_rec", tab: "1. Reč po reč", name: "Reč po reč", file: "word_by_word", title: "Za svaku reč ponovo cela tabla", height: HEIGHT,
    time: "O(R · m · n · 3^L)", space: "O(L)",
    lead: "Zadatak 79, ponovljen za svaku reč. Svaka pretraga kreće od prvog polja i ne zna ništa o prethodnim.",
    pro: "Najmanje koda, bez ikakve dodatne strukture", con: "Isti početak se na tabli traži onoliko puta koliko reči ga ima",
    why: [["Prednost", "Čim se reč nađe, njena pretraga staje."], ["Mana", "Vreme se množi brojem reči."]],
    frames({ board: b, words }) {
      const f = [], found = [], path = [];
      let calls = 0, clashes = 0, dead = 0, shares = 0;
      const snap = (o) => f.push({ path: [...path], found: [...found], calls, ...o });
      snap({ done: 0, row: -1, hl: ["let (rows, cols) = (board.len(), board[0].len());"], say: `Reči se uzimaju redom, i za svaku se probaju sva polja kao početak. Broj pokušaja dole raste svaki put kad se neko polje uporedi sa slovom.` });
      words.forEach((w, row) => {
        const twin = words.slice(0, row).map((o) => { let k = 0; while (k < w.length && o[k] === w[k]) k++; return [k, o]; }).sort((x, y) => y[0] - x[0])[0];
        let started = false, best = 0;
        const read = (id, k) => {
          if (k === w.length) return true;
          calls++;
          if (id == null || at(b, id) !== w[k] || path.includes(id)) return false;
          path.push(id); best = Math.max(best, k + 1);
          const win = k + 1 === w.length;
          if (win) found.push(w);
          snap({ row, word: w, done: k + 1, win, hl: win ? ["let [first, rest @ ..] = rest else {"] : ["*cell = '.';", ".any(|next| read(board, next, rest));"],
            say: win ? `${q(w)} je pročitana do kraja, pa se pretraga za nju prekida.` : `${!started ? `Traži se ${q(w)}. ${row ? "Opet od prvog polja. " : ""}${twin && twin[0] > 1 ? (shares++ ? `I njen početak ${q(w.slice(0, twin[0]))} je već tražen. ` : `${twin[1].length === twin[0] ? `Malopre je tražena reč ${q(twin[1])}, a ona je njen početak.` : `Početak ${q(w.slice(0, twin[0]))} je isti kao kod reči ${q(twin[1])}.`} Dokle se tada stiglo nigde nije zapamćeno, pa se sve čita ponovo. `) : ""}` : ""}${k ? `Susedno polje ${spot(b, id)} ima ${q(w[k])}.` : `${q(w[0])} je na ${spot(b, id)}${row === 0 && !started ? ". Dok je polje na putu, u tabli umesto slova stoji tačka, pa ne može da se uzme dvaput" : ""}.`}` });
          started = true;
          if (sides(b, id).some((s) => read(s, k + 1))) { path.pop(); return true; }
          const clash = sides(b, id).find((s) => s != null && path.includes(s) && at(b, s) === w[k + 1]);
          path.pop();
          const stuck = !sides(b, id).some((s) => s != null && at(b, s) === w[k + 1] && !path.includes(s));
          if (stuck) snap({ row, word: w, done: k, miss: id, clash, hl: ["board[r][c] = *first;"], say: clash != null ? `Sledeće slovo, ${q(w[k + 1])}, pored ${spot(b, id)} postoji samo na ${spot(b, clash)}, a ono je već na putu. ${clashes++ ? "Nazad." : "Polje ne sme dvaput, pa se pretraga vraća."}` : `Pored ${spot(b, id)} nema ${q(w[k + 1])}. ${dead++ ? "Nazad." : "Polje se oslobađa i pretraga se vraća korak unazad."}` });
          return false;
        };
        const yes = cellsOf(b).some((id) => read(id, 0));
        if (!yes) snap({ row, word: w, done: 0, none: true, hl: [".filter(|word| {"], say: `Nijedno polje kao početak ne vodi do kraja reči ${q(w)}${best ? "" : `. Slova ${q(w[0])} na tabli i nema, ali je to provereno na svakom polju`}. Ona otpada.` });
      });
      const out = squeeze(f);
      out.push({ path: [], found, calls, done: 0, row: words.length, answer: found, hl: [".filter(|word| {"], say: `Nađeno: <b>${found.length ? found.join(", ") : "ništa"}</b>. ${plural(calls, "Bio je", "Bila su", "Bilo je")} ${calls} ${plural(calls, "pokušaj", "pokušaja", "pokušaja")}. Na maloj tabli i sa malo reči to nije mnogo, jer se za svaku reč staje čim se nađe. Ali sa deset puta više reči bilo bi ih oko deset puta više.` });
      return out;
    },
    draw(f, { board: b, words }) {
      const out = [label("rl", 400, 28, "svaka reč se čita za sebe")];
      words.forEach((w, r) => [...w].forEach((c, i) => out.push(mark.cell(`l${r}_${i}`, 400 + i * 42, 44 + r * 40, 30, 28, c, { size: 15, state: r === f.row ? (f.none ? "compare" : i < f.done ? "found" : i === f.done ? "active" : "idle") : r < f.row ? "dim" : "idle" }))));
      return [...board(b, f), ...out, ...wordList(words, f), ...foot(f)];
    },
    article: [
      ["Ideja", `<p>Zadatak se svodi na već rešen: za svaku reč pitaj da li postoji. Pretraga je ista kao ${problem("0079", "word_search", "oznaka u tabli", "oznaka")}. Na polju koje je na putu privremeno stoji tačka, a ona nije nijedno slovo, pa isto polje ne može da se uzme dvaput.</p>`],
      ["Zašto je tačno", `<p>Svaka reč se proveri nezavisno, od svakog polja i u svim smerovima. U odgovor ide najviše jednom, jer ${code("any")} stane na prvom uspehu, a ${code("filter")} reč zadrži ili odbaci.</p>`],
      ["Šta se ponavlja", `<p>Ako hiljadu reči počinje sa ${q("ko")}, polja sa k i njihovi susedi sa o nađu se hiljadu puta. Još je gore kad reči nema: tada se isproba svaki put koji se slaže sa njenim početkom.</p>
        <p>Primer koji ovo rešenje obara je tabla od samih ${q("a")} i reči ${q("aaaaaaaaab")}, ${q("aaaaaaaaac")} i slične. Za svaku se prođu svi putevi od devet polja, a razlika između njih je samo poslednje slovo.</p>`],
      ["Složenost", `<p>Neka je tabla m × n, reči R, a najduža ima L slova. <b>Vreme, O(R · m · n · 3^L)</b>: početaka ima m · n, a posle prvog koraka se može na najviše tri strane, jer je četvrta ona sa koje se došlo. <b>Memorija, O(L)</b>, samo rekurzija i slova jedne reči.</p>`],
      ["Kada je ipak dovoljno", `<p>Na običnoj tabli, sa raznim slovima, skoro svaki put otpadne posle koraka ili dva. Tada je i ovo rešenje pristojno: u merenju je na takvim tablama bilo brže od sledećeg, koje pamti početke u mapi. Razlika između dobre i loše ideje vidi se tek na teškim tablama.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("get_mut(r).and_then(...)")} daje polje ili ${code("None")} ako je van table. ${code("wrapping_sub(1)")} od nule napravi ogroman broj, a on je sigurno van table. Vidi ${concept("wrapping-add", "wrapping_add")}.</li>
        <li>${code("into_iter().filter(...).collect()")} reči samo premesti u odgovor, bez kopiranja teksta.</li>
        <li>Zatvorenje u ${code("filter")} menja ${code("board")}, pa je ${code("board")} u potpisu ${code("mut")}.</li></ul>`],
    ],
  };

  // ---------- 2. mapa početaka ----------
  const prefixes = {
    id: "mapa_pocetaka", tab: "2. Mapa početaka", name: "Mapa početaka", file: "prefix_map", title: "Jedan obilazak za sve reči", height: HEIGHT,
    time: "O(m · n · 3^L · L)", space: "O(R · L²)",
    lead: "Uloge se zamene: ne traži se reč na tabli, nego se obilazi tabla i za tekst na putu pita da li neka reč tako počinje. Odgovor daje mapa svih početaka.",
    pro: "Broj reči više ne množi broj puteva", con: "Svaki korak ponovo hešira ceo tekst od početka puta",
    why: [["Prednost", "Prvo rešenje kom na teškoj tabli ne smeta duži spisak reči."], ["Mana", "Na običnoj tabli je najsporije od sva četiri."]],
    frames({ board: b, words }) {
      const f = [], t = grow(words);
      f.push({ path: [], here: [], found: [], ends: words.map((w) => t.by.get(w)), calls: 0, text: "", hl: ["starts.insert(word[..end].to_string(), false);", "starts.insert(word, true);"], say: `U mapu idu svi početci svih reči, njih ${t.all.length - 1}. Zelena su oni koji su i cele reči. Ista mapa je objašnjena u ${problem("0208", "implement_trie", "zadatku 208", "svi_poceci")}.` });
      const g = [], r = walk(b, words, {
        flag: { on: "Vrednost uz taj ključ je true, dakle to je cela reč", off: "vrednost postaje false", was: "Vrednost je postala false kad je nađena prvi put" },
        hl: { enter: ["if let Some(wanted) = s.starts.get_mut(&s.text) {", "board[r][c] = '.';"], hit: ["*wanted = false;", "s.found.push(s.text.clone());"], back: ["board[r][c] = letter;", "s.text.pop();"], cut: [] },
        enter: (b2, id, n, told) => (n.depth === 1 ? `Slovo ${q(n.letter)} na ${spot(b2, id)} je u mapi, ${told.go ? "pa put kreće i odatle." : "dakle neka reč tako počinje. Put kreće odatle, za sve takve reči odjednom."}` : `Na ${spot(b2, id)} je ${q(n.letter)}. Tekst na putu je sada ${q(n.path)}, i on je u mapi.${n.depth === 2 && !told.two ? ((told.two = true), " Susedna polja sa kojima bi tekst bio van mape otpadaju.") : ""}`),
      }, g);
      f.push(...squeeze(g, 38));
      f.push({ path: [], here: [], found: r.found, ends: r.ends, calls: r.calls, text: "", done: true, answer: r.found, hl: ["visit(&mut search, &mut board, r, c);"], say: `Nađeno: <b>${r.found.length ? r.found.join(", ") : "ništa"}</b>, iz ${r.calls} ${plural(r.calls, "pokušaja", "pokušaja", "pokušaja")}. Svaki pokušaj na tabli je jedno heširanje celog teksta. Put od deset polja tako prvo slovo hešira deset puta.` });
      return f;
    },
    draw(f, { board: b, words }) {
      const t = grow(words), out = [label("kl", 300, 28, "starts: svi početci, zeleno je cela nenađena reč")];
      for (let d = 1; d <= MAX.word; d++) t.all.filter((n) => n.depth === d).sort((x, y) => (x.path < y.path ? -1 : 1)).forEach((n, r) => out.push(mark.cell("n" + n.id, 300 + (d - 1) * 88, 44 + r * 38, 76, 28, n.path, { size: 14, state: n.id === f.here.at(-1) ? "active" : f.ends.includes(n.id) ? "found" : "idle" })));
      return [...board(b, f), ...out, label("tx", 300, 298, f.text ? `tekst na putu: ${f.text}` : "put je prazan"), ...wordList(words, f), ...foot(f)];
    },
    article: [
      ["Ideja", `<p>Obilazak table je isti za svaku reč, pa je dovoljan jedan. Kreće se od svakog polja i put se produžava na sve strane. Da ne bi obišao sve moguće puteve, posle svakog koraka se pita: počinje li ijedna reč ovim tekstom? Ako ne, dalje nema smisla ići.</p>
        <p>Odgovor je u ${concept("hashmap", "heš mapi")}: ključ je svaki početak svake reči, a vrednost kaže da li je to cela reč koja još nije nađena.</p>`],
      ["Zašto je tačno", `<p>Ako reč postoji na tabli, postoji i put kojim se čita, a svaki početak tog puta je ključ u mapi. Zato pretraga na tom putu nigde ne stane pre kraja. Obrnuto, u odgovor ide samo tekst koji je pročitan na ispravnom putu i stoji u mapi kao reč.</p>`],
      ["Duplikat nalaza", `<p>Kad se reč nađe, vrednost uz nju postane ${code("false")}. Sledeći put do istog teksta je tada samo početak kao i svaki drugi. Put se ipak nastavlja, jer iza može da stoji duža reč.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n · 3^L · L)</b>. Broj reči je nestao iz broja puteva, ali svaki korak hešira tekst od najviše L slova. Tome se dodaje pravljenje mape, O(R · L²). <b>Memorija, O(R · L²)</b>, jer je svaki početak poseban tekst.</p>`],
      ["Zašto je na običnoj tabli sporo", `<p>Broj pokušaja je manji nego kod traženja reč po reč, a vreme veće. Jedan pokušaj tamo je poređenje dva slova, a ovde heširanje teksta. Uz to se mapa pravi iz početka pri svakom pozivu, sa po jednim novim tekstom za svaki početak. Manje koraka ne znači i manje vremena, ako je korak mnogo skuplji.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("visit")} je obična funkcija, a ne zatvorenje, jer zatvorenje ne može da pozove samo sebe. Zato se sve što joj treba predaje kroz strukturu ${code("Search")}.</li>
        <li>${code("text")} je jedan ${code("String")} kome se slovo doda i skine. Bez toga bi svaki korak pravio nov tekst. Vidi ${concept("push-i-pop", "push i pop")}.</li>
        <li>${code("get_mut")} vraća ${code("&mut bool")}, pa vrednost može da se promeni bez drugog traženja.</li></ul>`],
    ],
  };

  // ---------- 3. stablo ----------
  const ring = { on: "Tu je prsten, dakle kraj reči", off: "prsten se skida", was: "Prsten je skinut kad je nađena prvi put" };
  const treeHl = { enter: ["let at = s.nodes[parent].children[usize::from(letter)] as usize;", "s.cells[cell] = BLOCKED;"], hit: ["let word = std::mem::take(&mut s.nodes[at].word);", "s.found.push(word as usize - 1);"], back: ["s.cells[cell] = letter;"], cut: ["s.nodes[parent].children[usize::from(letter)] = 0;"] };
  const stepDown = (b, id, n, told) => (n.depth === 1 ? `${q(n.letter)} na ${spot(b, id)}: koren ima to dete, ${told.go ? "pa se kreće." : "pa se kreće istovremeno po tabli i po stablu."}` : `Na ${spot(b, id)} je ${q(n.letter)}, a čvor ${q(n.path.slice(0, -1))} ima to dete. ${n.depth === 2 && !told.two ? ((told.two = true), "Susedi za čije slovo ovaj čvor nema dete otpadaju. ") : ""}Silazi se u ${q(n.path)}.`);
  const treeDraw = (f, b, words, used) => [...board(b, f), ...trie(f, grow(used)), ...wordList(words, f), ...foot(f)];

  const plain = {
    id: "stablo", tab: "3. Stablo slova", name: "Stablo slova", file: "trie_walk", title: "Korak po tabli je korak u dete", height: HEIGHT,
    time: "O(m · n · 3^L)", space: "O(R · L)",
    lead: "Isti obilazak, ali početak puta ne mora ponovo da se traži: čvor stabla do kog se stiglo već kaže šta sme da bude sledeće.",
    pro: "Korak je jedno čitanje iz niza, a ne heširanje teksta", con: "Posle nalaza nastavlja da obilazi i grane u kojima više nema šta da se nađe",
    why: [["Prednost", "Isti putevi kao sa mapom, a svaki korak mnogo jeftiniji."], ["Mana", "Tabla od istih slova se obiđe cela, i kad su sve reči odavno nađene."]],
    frames({ board: b, words }) {
      const f = [], t = grow(words);
      f.push({ path: [], here: [0], found: [], ends: words.map((w) => t.by.get(w)), calls: 0, hl: ["nodes[at].word = i as u32 + 1;"], say: `Od reči je napravljeno stablo, u jednom nizu kao u ${problem("0208", "implement_trie", "zadatku 208", "niz_cvorova")}. Na kraju puta ne stoji samo oznaka, nego redni broj reči. Zato tekst sa puta nigde ne mora da se skuplja.` });
      const g = [], r = walk(b, words, { hl: treeHl, flag: ring, enter: stepDown }, g);
      f.push(...squeeze(g, 38));
      f.push({ path: [], here: [], found: r.found, ends: r.ends, calls: r.calls, answer: r.found, hl: ["visit(&mut search, cell, 0);"], say: `Nađeno: <b>${r.found.length ? r.found.join(", ") : "ništa"}</b>. Pokušaja je ${r.calls}, i tačno toliko bi ih bilo i sa mapom početaka: obilaze se isti putevi.${pathsWaste(b, words, r.calls)}` });
      return f;
    },
    draw: (f, { board: b, words }) => treeDraw(f, b, words, words),
    article: [
      ["Ideja", `<p>Mapa početaka svaki put počinje od prvog slova, iako se tekst od prethodnog koraka razlikuje samo za jedno. ${concept("trie", "Stablo slova")} to pamti: gde si u stablu je isto što i tekst koji je do sada pročitan. Sledeće pitanje je samo „ima li ovaj čvor dete za slovo na susednom polju“.</p>`],
      ["Zašto je tačno", `<p>U svakom trenutku put po tabli i put od korena daju isti tekst. Na susedno polje se ide ako i samo ako odgovarajuće dete postoji, dakle ako neka reč počinje tim tekstom. Zato se obiđu tačno oni putevi koji mogu da postanu reč, i nijedan drugi.</p>`],
      ["Okvir umesto provera", `<p>Tabla je prepisana u jedan niz, sa po jednim praznim redom i kolonom sa svake strane. Na tim poljima stoji broj 26, a isti broj se privremeno upiše i na polje koje je na putu. Svaki čvor ima 27 mesta za decu, i poslednje je uvek nula.</p>
        <p>Zato jedno čitanje odgovara na tri pitanja: da li je polje na tabli, da li je slobodno, i da li je slovo pravo. Ista ideja kao ${concept("cuvar-na-pocetku-liste", "čuvar")} kod liste: dodatni element koji ukida poseban slučaj.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n · 3^L)</b>, i uz to O(R · L) za pravljenje stabla. Za tablu 12 × 12 i reči od 10 slova prvi deo na papiru daje 144 · 4 · 3⁸, skoro četiri miliona puteva. Stvarno ih je manje, jer put ne sme da preseče sam sebe i ivice ga sputavaju. Na tabli od istih slova se mera tome približi, a na običnoj slova odbace skoro sve.</p>
        <p><b>Memorija, O(R · L)</b> čvorova po 112 bajtova.</p>`],
      ["Gde još radi uzalud", `<p>Kad je reč nađena, put do nje i dalje postoji u stablu. Svako sledeće polje sa istim početkom ga ponovo prođe do kraja, samo da bi zaključilo da prstena nema. Na tabli od samih ${q("a")}, sa rečima ${q("a")}, ${q("aa")}, i tako do deset slova, sve se nađe odmah, a obilazak traje kao da nije nađeno ništa.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("mem-take", "std::mem::take")} pročita broj reči i na njegovom mestu ostavi nulu. Tako su nalaz i zaštita od duplikata jedan potez.</li>
        <li>U stablu je redni broj uvećan za jedan, pa nula znači „ovde se reč ne završava“. Tako je dovoljan običan ${code("u32")}.</li>
        <li>${code("cells[width..].chunks_mut(width)")} daje redove sa okvirom, a ${code("zip")} ih spoji sa redovima table. Vidi ${concept("chunks", "chunks")}.</li>
        <li>Reči se kopiraju tek na kraju, i to samo nađene.</li></ul>`],
    ],
  };
  /** Koliko manje pokušaja bi bilo sa skraćivanjem; rečenica za kraj trećeg rešenja. */
  function pathsWaste(b, words, calls) {
    const less = walk(b, words.filter((w) => !lacking(b, w)), { cut: true, hl: {}, flag: ring, enter: () => "" }, []).calls;
    return less < calls ? ` Bar ${calls - less} od njih ne može ništa da donese: idu ka rečima koje su već nađene ili za koje tabla nema dovoljno slova.` : "";
  }

  // ---------- 4. stablo koje se skraćuje ----------
  const pruned = {
    id: "skracivanje", tab: "4. Stablo koje se skraćuje", name: "Stablo koje se skraćuje", file: "pruned_trie", title: "Nađena reč više ne postoji", height: HEIGHT, best: true, technique: ["Pruning", "Depth-first search", "Trie", "Backtracking"],
    time: "O(m · n · 3^L)", space: "O(R · L)",
    lead: "Stablo čuva samo ono što još vredi tražiti. Reč za koju tabla nema dovoljno slova ne ulazi u njega, a grana u kojoj je sve nađeno se odmah skida.",
    pro: "Na tabli od istih slova posao se završi čim se reči nađu", con: "Kad reči nema, a sva slova postoje, skraćivanje ne pomaže",
    why: [["Zašto ovo", "Na teškim tablama je i hiljadama puta brže, a na običnim praktično isto."], ["Cena", "Jedan brojač po čvoru i jedno prebrojavanje slova."]],
    frames({ board: b, words }) {
      const f = [], used = words.filter((w) => !lacking(b, w)), out = words.filter((w) => lacking(b, w)), t = grow(used);
      const base = { path: [], here: [0], found: [], ends: used.map((w) => t.by.get(w)) };
      const need = out.map((w) => { const c = lacking(b, w), n = w.split(c).length - 1, has = b.flat().filter((x) => x === c).length; return `${q(w)} traži ${q(c)} ${tries(n)}, a tabla ga ima ${has ? `samo ${tries(has)}` : "nula puta"}`; });
      f.push({ ...base, out, hl: ["supply[*letter as usize - 'a' as usize] += 1;", ...(out.length ? ["if !enough {"] : [])], say: `Prvo se prebroje slova na tabli. ${out.length ? `${need.slice(0, 2).join("; ")}. ${out.length > 1 ? `Takvih reči je ${out.length}, i` : "Ta reč"} ne ulaz${out.length > 1 ? "e" : "i"} u stablo.` : "Za svaku reč ih ima dovoljno, pa sve ulaze u stablo."}` });
      f.push({ ...base, out, calls: 0, hl: ["nodes[at].alive += 1;"], say: `Uz decu, svaki čvor pamti i koliko ih još ima: ${code("alive")}. Kad to padne na nulu, a reč u čvoru je nađena ili je nema, čvor više nema svrhu.` });
      const g = [], r = walk(b, used, { cut: true, hl: treeHl, flag: ring, enter: stepDown }, g);
      f.push(...squeeze(g, 36).map((x) => ({ ...x, out })));
      const before = walk(b, words, { hl: {}, flag: ring, enter: () => "" }, []).calls;
      f.push({ path: [], here: [], found: r.found, dead: r.dead, ends: r.ends, out, calls: r.calls, answer: r.found, hl: ["visit(&mut search, cell, 0);"], say: `Nađeno: <b>${r.found.length ? r.found.join(", ") : "ništa"}</b>, iz ${r.calls} ${plural(r.calls, "pokušaja", "pokušaja", "pokušaja")}. ${r.calls < before ? `Bez skraćivanja ih je ${before}. ` : "Na ovoj tabli skraćivanje nije uštedelo nijedan. "}${r.dead.length === t.all.length - 1 && r.dead.length ? "Stablo je na kraju prazno, pa je svako preostalo polje odbačeno jednim čitanjem." : r.ends.length ? "U stablu su ostale samo reči koje ne postoje. Za njih pretraga mora da proba sve." : ""}` });
      return f;
    },
    draw: (f, { board: b, words }) => treeDraw(f, b, words, words.filter((w) => !lacking(b, w))),
    article: [
      ["Ideja", `<p>Prethodno rešenje obilazi sve što liči na neku reč. Ali za već nađenu reč odgovor je poznat, i nema razloga da je pretraga ponovo sreće. Zato se stablo menja dok traje pretraga: kad u grani više nema nenađenih reči, ona se otkači od roditelja. To je ${concept("odsecanje", "odsecanje")} koje je sve jače što je više reči nađeno.</p>`],
      ["Zašto je bezbedno", `<p>Grana se skida samo kad u njoj nema nijedne reči koja se traži. Svaki put koji bi kroz nju prošao mogao bi da nađe samo reč koja je već u odgovoru. Zato se ne gubi ništa.</p>
        <p>Skidanje se dešava <b>posle</b> obilaska suseda, pri povratku. Tada pretraga više nije u tom čvoru, pa se ne otkačinje ono po čemu se još hoda. Roditelj istu proveru uradi kad se završi njegov red, pa se prazna grana sama skupi do korena. Provera je potrebna samo ako je u tom čvoru upravo nešto nađeno ili skinuto, i zato funkcija vraća da li je čvor skinut.</p>`],
      ["Drugo odsecanje: prebroj slova", `<p>Reč koja traži tri slova b, a tabla ima dva, sigurno ne postoji. Ta provera ne gleda raspored, samo broj, i traje jedan prolaz kroz reč. Ista provera je u ${problem("0079", "word_search", "zadatku 79", "dostizna")}.</p>
        <p>Dva odsecanja se dopunjuju. Skidanje grana pomaže kad reči <b>postoje</b>, a brojanje kad ih <b>nema</b>. Tabla od samih ${q("a")} i reč ${q("aaaaaaaaab")} je za prvo nerešiva: reč se nikad ne nađe, pa se grana nikad ne skine. Brojanje je odbaci pre početka.</p>`],
      ["Gde ne pomaže", `<p>Stavi na tablu od slova a jedno jedino b, i traži devet slova a pa b. Slova ima dovoljno, a reči od te dužine do tog mesta možda nema. Tada se obilaze svi putevi, kao i bez skraćivanja. Zato najgori slučaj ostaje isti i na papiru i u merenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n · 3^L + R · L)</b>. Prvi deo je gornja granica koja se retko dostiže, a drugi je pravljenje stabla, i na običnim tablama baš on odnosi većinu vremena. <b>Memorija, O(R · L)</b> čvorova.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("let mut left = supply")} kopira svih 26 brojača, jer je niz ${code("i32")} tip koji se kopira. Svaka reč tako troši svoju zalihu. Kopija od stotinak bajtova je jeftinija od vraćanja.</li>
        <li>${code("all")} staje na prvom slovu kog nema dovoljno. Vidi ${concept("any-i-all", "any i all")}.</li>
        <li>Skinut čvor ostaje u nizu ${code("nodes")}, samo do njega više ne vodi nijedna veza. Memorija se vraća odjednom, na kraju.</li>
        <li>Sve je u strukturi ${code("Search")}, pa rekurzija ima jednu ${code("&mut")} pozajmicu umesto pet.</li></ul>`],
    ],
  };

  LC.start({
    number: 212, title: "Word Search II", difficulty: "Teško", url: "https://leetcode.com/problems/word-search-ii/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: spisak reči na tabli slova je igra (Boggle); mnogo reči u običnom tekstu je drugi problem, kartica tekst-u-tekstu",
      summary: "Sve reči iz spiska koje mogu da se pročitaju po susednim poljima table, bez ponavljanja polja.",
      topics: ["Grid traversal", "Recursion", "Strings", "Trie"],
      techniques: ["Hash table", "In-place modification", "Pruning", "Counting", "Depth-first search", "Trie", "Backtracking"],
      structures: ["HashMap", "Matrix", "String", "Trie", "Vec"],
      rust: ["any and all", "chunks", "flat_map", "get", "if let", "let else", "mem::take", "push and pop", "Slice patterns", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "board", label: "board", size: 20 }, { id: "words", label: "words", size: 34 }],
      presets: [
        { label: "Zajednički početak i dva puta do iste reči", values: { board: "msa, kos, rat", words: "kos, kosa, kost, oko, osa, rat" } },
        { label: "LeetCode primer", values: { board: "oaan, etae, ihkr, iflv", words: "oath, pea, eat, rain" } },
        { label: "Samo jedno slovo", values: { board: "aaa, aaa", words: "a, aa, aaa, aaaa" } },
        { label: "Skraćivanje ne pomaže", values: { board: "caa, aab", words: "caaab, baaac" } },
        { label: "Polje upotrebljeno dvaput", values: { board: "ab, cd", words: "abcb, aba, abd" } },
      ],
      parse(v) {
        const split = (t) => t.replace(/["'[\]]/g, "").split(/[,;\s]+/).filter(Boolean), board = split(v.board).map((r) => [...r]), words = split(v.words);
        if (!board.length || board.length > MAX.rows || board[0].length > MAX.cols) throw new Error(`board: za prikaz od 1 do ${MAX.rows} reda sa najviše ${MAX.cols} slova, odvojena zarezom.`);
        if (board.some((r) => r.length !== board[0].length)) throw new Error("Svi redovi table moraju da budu iste dužine.");
        if (![...board.flat(), ...words.join("")].every((c) => /[a-z]/.test(c))) throw new Error("Dozvoljena su samo mala slova a–z.");
        if (!words.length || words.length > MAX.words || words.some((w) => w.length > MAX.word)) throw new Error(`words: za prikaz od 1 do ${MAX.words} reči, najviše po ${MAX.word} slova.`);
        if (new Set(words).size < words.length) throw new Error("words: sve reči moraju da budu različite, kao i u zadatku.");
        const { all } = grow(words);
        if (all.length > MAX.nodes || leavesOf(all) > MAX.leaves) throw new Error("words: za prikaz ima previše različitih početaka; skrati reči.");
        return { board, words };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), abc = ["ab", "abc", "akos"][pick(3)], letter = () => abc[pick(abc.length)];
        for (;;) {
          const rows = 1 + pick(3), cols = 1 + pick(4), board = Array.from({ length: rows }, () => Array.from({ length: cols }, letter));
          const words = [...new Set(Array.from({ length: 1 + pick(MAX.words) }, () => Array.from({ length: 1 + pick(MAX.word) }, letter).join("")))];
          if (grow(words).all.length <= MAX.nodes) return { board, words };
        }
      },
      /** Nezavisno od scena: svi putevi za svaku reč, bez rekurzije. */
      valid: ({ board, words }, ans) => JSON.stringify([...ans].sort()) === JSON.stringify(words.filter((w) => pathsOf(board, w).length).sort()),
    },
    scenes: [task, single, prefixes, plain, pruned],
    compare: {
      nLabel: "broj reči",
      layouts: [["plain", "obična tabla"], ["only_a", "samo slovo a"], ["rare_end", "redak kraj reči"]],
      benchNote: "Vreme je za ceo poziv, sa pravljenjem stabla ili mape. Medijana 7 merenja, svako sa drugim ulazima, <code>cargo run --release</code>, Intel i7-3930K. Tabla je uvek 12 × 12, najveća dozvoljena. <b>Obična tabla:</b> nasumična slova, a pola reči je pročitano sa nje. <b>Samo slovo a:</b> reči su AA…A, koje postoje, i AA…A sa drugim slovima na kraju, koje ne postoje. <b>Redak kraj reči:</b> sve je a osim poslednjeg reda, u kom je svako od slova b–m po jednom; reči su AA…A i dva ili tri od tih slova. Reč po reč na poslednje dve table sa 1.000 reči nije mereno, jer bi jedan poziv trajao više sekundi.",
      verdictTitle: "Izabrano: stablo koje se skraćuje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : v < 1000 ? Math.round(v) : Math.round(v / 100) * 100); };
        const t = (v) => (v < 1e6 ? `${num(v < 1e5 ? Math.round(v / 100) / 10 : Math.round(v / 1e3))} µs` : `${num(v < 1e8 ? Math.round(v / 1e5) / 10 : Math.round(v / 1e6))} ms`);
        const p = at("plain", 1000), a = at("only_a", 100), r = at("rare_end", 100), names = { word_by_word: "reč po reč", prefix_map: "mapa početaka", trie_walk: "stablo slova" }, kinds = { plain: "obična tabla", only_a: "samo slovo a", rare_end: "redak kraj reči" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => bench[l].filter((o) => o[s] != null && o[s] < o.pruned_trie * 0.97).map((o) => `${names[s]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[s])} prema ${t(o.pruned_trie)}`)));
        return `<p>Poslednja dva rešenja imaju istu, najbolju granicu u najgorem slučaju, pa odlučuje merenje. Na tabli od samog slova a, sa 100 reči, skraćivanje spusti vreme sa ${t(a.trie_walk)} na ${t(a.pruned_trie)}.</p>
        <ul><li><b>Zašto ne reč po reč:</b> na istoj tabli isti spisak traje ${t(a.word_by_word)}, a za duži bi vreme raslo zajedno sa njim. Na običnoj tabli sa 1.000 reči je ${x(p.word_by_word, p.pruned_trie)} puta sporije.</li>
        <li><b>Zašto ne mapa početaka:</b> obilazi iste puteve kao stablo, ali svaki korak hešira ceo tekst. Na tabli od slova a je ${x(a.prefix_map, a.trie_walk)} puta sporija od stabla bez skraćivanja, a na običnoj tabli ${x(p.prefix_map, p.word_by_word)} puta sporija i od traženja reč po reč.</li>
        <li><b>Zašto ne stablo bez skraćivanja:</b> na običnoj tabli je skoro isto, ${t(p.trie_walk)} prema ${t(p.pruned_trie)}. Ali kad su slova ista, i dalje prolazi sve puteve.</li>
        <li><b>Gde izabrano gubi</b>, za više od 3 %: ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini"}. To je cena brojača i prebrojavanja slova.</li>
        <li><b>Šta ni ono ne rešava:</b> kad je kraj reči redak, ali postoji, nema šta da se odseče unapred. Tada poziv traje ${t(r.pruned_trie)}, skoro koliko i bez skraćivanja (${t(r.trie_walk)}).</li></ul>`;
      },
      article: [
        ["Tri uštede, jedna za drugom", `
          <table><thead><tr><th>korak</th><th>šta se štedi</th></tr></thead><tbody>
          <tr><td>od reči do početaka</td><td>tabla se obilazi jednom, a ne za svaku reč</td></tr>
          <tr><td>od mape do stabla</td><td>korak je jedno čitanje, a ne heširanje celog teksta</td></tr>
          <tr><td>od stabla do skraćivanja</td><td>ono što je nađeno ili je nemoguće više se ne obilazi</td></tr></tbody></table>
          <p>Prva menja složenost, druga konstantu, a treća ponašanje na teškim ulazima. Na papiru se vidi samo prva.</p>`],
        ["Zašto obična tabla ne pokazuje razliku", `
          <p>Sa raznim slovima skoro svaki put otpadne posle dva ili tri koraka. Obilazak 144 polja je tada sitnica, a vreme odlazi na pravljenje stabla. Zato poslednja dva rešenja tu traju skoro isto, i zato program koji radi brzo na običnim primerima ume da stane na tabli od jednog slova. Ako se bira samo po običnom primeru, skraćivanje izgleda kao suvišan posao.</p>`],
        ["Kako da izabereš", `
          <ul><li><b>Jedna reč:</b> ${problem("0079", "word_search", "zadatak 79")}. Stablo za jednu reč je samo duži način da se ona zapiše.</li>
          <li><b>Mnogo reči, jedna tabla:</b> stablo koje se skraćuje.</li>
          <li><b>Isti rečnik, mnogo tabli</b>, kao u igri Boggle: stablo se napravi jednom i ne sme da se menja. Tada se umesto skidanja grana za svaku tablu pamti koje su reči nađene.</li>
          <li><b>Mnogo reči u običnom tekstu</b>, a ne na tabli: to je drugi problem. Rešava ga stablo sa dodatnim vezama (Aho-Korasik), jer tekst ima samo jedan pravac.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi putevi sa table, pa provera u skupu reči.</b> Bez pitanja o početku nijedan put ne otpada, i svaka tabla se ponaša kao ona od jednog slova.</li>
          <li><b>Samo skidanje grana, bez brojanja slova</b>, i obrnuto. To su dve polovine četvrtog rešenja. Svaka pokriva slučaj koji druga ne pokriva.</li>
          <li><b>Čitanje reči unazad</b> kad je poslednje slovo ređe od prvog. U ${problem("0079", "word_search", "zadatku 79", "dostizna")} to mnogo pomaže, i ovde bi popravilo tablu sa retkim krajem. Ali obrnute i obične reči tada dele stablo, a ista dva slova mogu da dođu od dve reči, pa čvor mora da pamti više njih. Nije mereno.</li>
          <li><b>Rečnik kao ${concept("btreeset", "uređen skup")}.</b> I on ume da odgovori na pitanje o početku, ali svaki korak je pretraga umesto jednog čitanja.</li>
          <li><b>Mnogo reči u običnom tekstu</b> umesto na tabli: stablu reči se dodaju veze, pa se tekst čita samo jednom. Vidi <a href="../../algorithms/aho_corasick/index.html">Aho-Corasick</a>.</li></ul>`],
      ],
    },
  });
})();
