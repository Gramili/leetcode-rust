// Pacific Atlantic Water Flow: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const looked = (n) => `${plural(n, "pregledano je", "pregledana su", "pregledano je")} ${fields(n)}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const all = (xs, state) => Object.fromEntries(xs.map((v) => [v, state]));
  const MAX_R = 5, MAX_C = 5, P = 1, A = 2, BOTH = 3;
  const SEA = { [P]: "Pacifik", [A]: "Atlantik" }, letters = (m) => ["–", "P", "A", "PA"][m];

  // ---------- račun ----------
  /** Tabela u jednom nizu; susedi redom gore, dole, levo, desno, kao u Rustu. */
  function read({ g }) {
    const R = g.length, C = g[0].length, h = g.flat(), row = (i) => Math.floor(i / C), col = (i) => i % C, cells = range(R * C);
    const near = cells.map((i) => [row(i) > 0 ? i - C : -1, row(i) < R - 1 ? i + C : -1, col(i) > 0 ? i - 1 : -1, col(i) < C - 1 ? i + 1 : -1].filter((x) => x >= 0));
    const coast = cells.map((i) => (row(i) === 0 || col(i) === 0 ? P : 0) | (row(i) === R - 1 || col(i) === C - 1 ? A : 0));
    const down = near.map((xs, i) => xs.filter((x) => h[x] <= h[i])), up = near.map((xs, i) => xs.filter((x) => h[x] >= h[i]));
    return { R, C, h, cells, near, coast, down, up, row, col, spot: (i) => `(${row(i)}, ${col(i)})` };
  }
  /** Najkraći put vode od polja do obale datog okeana, ili null. */
  function route(t, from, sea) {
    const back = { [from]: -1 }, line = [from];
    for (const i of line) {
      if (t.coast[i] & sea) { const p = []; for (let x = i; x !== -1; x = back[x]) p.push(x); return p.reverse(); }
      for (const x of t.down[i]) if (!(x in back)) { back[x] = i; line.push(x); }
    }
    return null;
  }
  /** Odgovor po definiciji, polje po polje; nezavisno od scena. */
  const truth = (t) => t.cells.map((i) => (route(t, i, P) ? P : 0) | (route(t, i, A) ? A : 0));
  /** Uvek na najniži susedni: tako kap ne mora da nađe izlaz koji postoji. */
  function steepest(t, from) {
    const p = [from];
    for (;;) {
      const i = p.at(-1), lower = t.near[i].filter((x) => t.h[x] < t.h[i]);
      if (t.coast[i] || !lower.length) return p;
      p.push(lower.reduce((b, x) => (t.h[x] < t.h[b] ? x : b)));
    }
  }
  const pairs = (t, mask) => t.cells.filter((i) => mask[i] === BOTH).map((i) => [t.row(i), t.col(i)]);
  const steps = (p) => p.slice(1).map((x, k) => `${p[k]}>${x}`);
  const heights = (t, p) => p.map((i) => t.h[i]).join(" → ");

  // ---------- crtanje ----------
  const S = 42, G = 58, Y = 80, LX = 54, RX = 436, H = 418;
  const at = (t, i, x) => [x + t.col(i) * G + ((MAX_C - t.C) * G) / 2, Y + t.row(i) * G];
  /** Leva tabela: visine, slova okeana uz ivice, i strelice iz `es` ("i>j" → stanje). */
  function land(t, st = {}, es = {}) {
    const [x0, y0] = at(t, 0, LX), x1 = x0 + t.C * G - 16, y1 = y0 + t.R * G - 16, m = S / 2, out = [mark.text("tl", x0 - 20, 34, "visine; P je Pacifik, A Atlantik", { cls: "label", size: 14 })];
    const letter = (key, x, y, s) => out.push(mark.text(key, x, y, s, { anchor: "middle", cls: "label", size: 13 }));
    range(t.C).forEach((c) => { letter("t" + c, x0 + c * G + m, y0 - 9, "P"); letter("b" + c, x0 + c * G + m, y1 + 18, "A"); });
    range(t.R).forEach((r) => { letter("l" + r, x0 - 13, y0 + r * G + m + 5, "P"); letter("r" + r, x1 + 13, y0 + r * G + m + 5, "A"); });
    for (const [key, state] of Object.entries(es)) {
      const [i, j] = key.split(">").map(Number), [ax, ay] = at(t, i, LX), [bx, by] = at(t, j, LX), dx = Math.sign(bx - ax), dy = Math.sign(by - ay);
      out.push(mark.link("e" + key, ax + m + dx * (m + 2), ay + m + dy * (m + 2), bx + m - dx * (m + 2), by + m - dy * (m + 2), { arrow: true, state }));
    }
    t.h.forEach((v, i) => out.push(mark.cell("h" + i, ...at(t, i, LX), S, S, v, { size: 17, state: st[i] ?? "idle" })));
    return out;
  }
  /** Desna tabela: dokle stiže voda sa polja. Prazno je još nepoznato, crta je „nikud“. */
  const table = (t, title, mask, st = {}) => [mark.text("tr", at(t, 0, RX)[0], 34, title, { cls: "label", size: 14 }),
    ...mask.map((v, i) => mark.cell("v" + i, ...at(t, i, RX), S, S, v == null ? "" : letters(v), { size: 16, state: st[i] ?? (v == null ? "ghost" : v === BOTH ? "found" : v ? "seen" : "dim") }))];
  const note = (t, s) => mark.text("note", W / 2, Y + t.R * G + 34, s, { anchor: "middle", cls: "strong", size: 16 });
  const answerSay = (n) => (n ? `Oba slova ima <b>${fields(n)}</b>, i to je odgovor.` : "Nijedno polje nema oba slova, pa je odgovor prazan spisak.");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti put, pročitan od mora ka polju", height: H,
    lead: "Ostrvo je tabela visina. Gore i levo je Pacifik, dole i desno Atlantik. Kišnica sa polja prelazi na susedno koje <b>nije više</b>. Treba naći polja sa kojih može da stigne u oba okeana.",
    frames(input) {
      const t = read(input), { h, cells, coast, spot } = t, T = truth(t), ans = pairs(t, T), f = [], none = h.map(() => null);
      f.push({ mask: none, st: all(cells.filter((i) => coast[i]), "compare"), note: `${t.R} × ${t.C}, na obali ${fields(cells.filter((i) => coast[i]).length)}`, say: `Istaknuta polja su na obali, i sa njih voda odmah otiče u more. ${cells.some((i) => coast[i] === BOTH) ? "Neka polja dodiruju oba okeana, na primer uglovi gore desno i dole levo, i ona su sigurno u odgovoru." : ""}` });
      const long = (i) => { if (T[i] !== BOTH) return 0; const p = route(t, i, P).length, a = route(t, i, A).length; return 100 * Math.min(p, a) + p + a; }, pick = cells.reduce((b, i) => (long(i) > long(b) ? i : b), 0);
      if (T[pick] === BOTH) {
        const p = route(t, pick, P), a = route(t, pick, A);
        f.push({ mask: none, st: { ...all(p, "found"), [pick]: "active" }, es: all(steps(p), "found"), note: `ka Pacifiku: ${heights(t, p)}`, say: p.length > 1 ? `Sa polja ${spot(pick)}, visine ${h[pick]}, voda ide ovako: ${heights(t, p)}. Na svakom koraku visina opada ili ostaje ista, a poslednje polje je na obali Pacifika.` : `Polje ${spot(pick)}, visine ${h[pick]}, već je na obali Pacifika.` });
        f.push({ mask: h.map((_, i) => (i === pick ? BOTH : null)), st: { ...all(a, "found"), [pick]: "active" }, es: all(steps(a), "found"), note: `ka Atlantiku: ${heights(t, a)}`, say: `${a.length > 1 ? `Sa istog polja postoji i put ka Atlantiku: ${heights(t, a)}.` : "Isto polje je i na obali Atlantika."} Putevi ne moraju da budu isti. Dovoljno je da oba postoje, i polje ulazi u odgovor.` });
        const back = [...(a.length > 1 ? a : p)].reverse();
        if (back.length > 1) f.push({ mask: h.map((_, i) => (i === pick ? BOTH : null)), st: { ...all(back, "compare"), [back[0]]: "active" }, es: all(steps(back), "active"), note: `unazad: ${heights(t, back)}`, say: `<b>Isti put pročitan unazad</b>, od mora ka polju: ${heights(t, back)}. Sada se ide uzbrdo ili po ravnom. Put od polja do mora postoji tačno kad postoji ovakav uspon od mora do polja. Zato umesto pitanja „kuda stiže ovo polje“ može da se pita „dokle se stiže od obale“.` });
      }
      const flat = cells.find((i) => !coast[i] && t.near[i].some((x) => h[x] === h[i] && !coast[x]));
      if (flat != null) { const x = t.near[flat].find((y) => h[y] === h[flat] && !coast[y]); f.push({ mask: none, st: all([flat, x], "compare"), es: { [`${flat}>${x}`]: "compare" }, note: "jednake visine: voda ide u oba smera", say: `${spot(flat)} i ${spot(x)} imaju istu visinu, ${h[flat]}. Voda sme da pređe i tamo i nazad, pa takva dva polja uvek imaju <b>isti odgovor</b>. Zbog toga ovde, za razliku od strogog pada, postoje krugovi.` }); }
      const trap = cells.find((i) => { const p = steepest(t, i), end = p.at(-1); return !coast[i] && T[i] && !coast[end]; }) ?? cells.find((i) => { const p = steepest(t, i); return !coast[i] && T[i] === BOTH && coast[p.at(-1)] !== BOTH; });
      if (trap != null) { const p = steepest(t, trap), end = p.at(-1); f.push({ mask: h.map((_, i) => (i === trap ? T[i] : null)), st: { ...all(p, "compare"), [trap]: "active" }, es: all(steps(p), "compare"), note: `uvek na najniži sused: ${heights(t, p)}`, say: `<b>Zamka: pustiti jednu kap uvek na najniži sused.</b> Od ${spot(trap)} bi išla ${heights(t, p)} i ${coast[end] ? `stigla samo u ${SEA[coast[end]]}` : "ostala u udubljenju"}. A sa tog polja voda ume da stigne u ${T[trap] === BOTH ? "oba okeana" : SEA[T[trap]]}. Moraju da se pogledaju <b>svi</b> susedi koji nisu viši.` }); }
      f.push({ mask: T, st: all(cells.filter((i) => T[i] === BOTH), "found"), answer: ans, note: `odgovor: ${fields(ans.length)}`, say: `Slova desno kažu dokle voda stiže. ${answerSay(ans.length)}${T.includes(0) ? " Crta znači da je polje u udubljenju: svi izlazi su viši." : ""} Redosled polja u odgovoru je proizvoljan.` });
      return f;
    },
    draw: (f, input) => { const t = read(input); return [...land(t, f.st, f.es), ...table(t, "dokle stiže voda", f.mask), note(t, f.note)]; },
    article: [
      ["Šta se traži", `
        <p>Spisak polja (red, kolona) sa kojih voda može da oteče i u Pacifik i u Atlantik. Primer sa LeetCode-a:</p>
        <pre>1 2 2 3 5
3 2 3 4 4
2 4 5 3 1   ->  (0,4) (1,3) (1,4) (2,2) (3,0) (3,1) (4,0)
6 7 1 4 5
5 1 1 2 4</pre>
        <p>Tabela sa jednim poljem daje to polje: ono dodiruje oba okeana.</p>`],
      ["Usmeren graf", `
        <p>Polja su čvorovi ${concept("graf", "grafa")}, a strelica vodi od polja ka susedu koji nije viši. Pitanje je sa kojih čvorova se stiže do obe obale. Dijagonala nije sused, kao ni u zadatku ${problem("0200", "number_of_islands", "Number of Islands")}, ali ovde veza ima <b>smer</b>: sa višeg na niže da, obrnuto ne.</p>`],
      ["Zašto je obrnut smer dovoljan", `
        <p>Neka je put vode od polja do obale p<sub>0</sub>, p<sub>1</sub>, …, p<sub>k</sub>, gde je p<sub>k</sub> na obali. Uslov za svaki korak je h(p<sub>i+1</sub>) ≤ h(p<sub>i</sub>). Pročitan od kraja, isti niz kreće od obale, a uslov za svaki korak glasi h(p<sub>i</sub>) ≥ h(p<sub>i+1</sub>). To je ista nejednakost.</p>
        <p>Zato važi u oba pravca: svaki put vode daje jedan uspon od obale, i svaki uspon od obale daje jedan put vode. Skup polja do kojih se penje od obale je <b>tačno</b> skup polja sa kojih voda stiže do te obale. Ništa se ne gubi i ništa se ne dodaje.</p>
        <p>Dobitak je u broju pretraga: umesto po jedne za svako polje, dovoljne su dve, po jedna za svaki okean.</p>`],
      ["Zamke", `
        <ul><li><b>Jednaka visina je prolaz.</b> Sa strogim „niže“ bi ravno ostrvo dalo samo obalu.</li>
        <li><b>Jedna kap nije dovoljna.</b> Voda se grana, i treba pratiti sve niže i jednake susede.</li>
        <li><b>Dva okeana se ne mešaju.</b> Jedna zajednička oznaka „viđeno“ ne može da kaže ko je stigao. Treba po jedna za svaki okean.</li>
        <li><b>Pamćenje kao u zadatku 329 ovde ne sme bez dopune.</b> U zadatku ${problem("0329", "longest_increasing_path", "Longest Increasing Path")} brojevi strogo rastu i kruga nema. Ovde jednaka polja čine krug, pa bi rekurzija naišla na polje koje je tek započeto i zapamtila nepotpun odgovor.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 200 redova i od 1 do 200 kolona, dakle najviše 40.000 polja.</li>
        <li>Visine su od 0 do 100.000, pa je −1 slobodno za more oko tabele.</li>
        <li>U tabeli sa jednim redom ili jednom kolonom svako polje dodiruje oba okeana, pa su sva u odgovoru.</li></ul>`],
    ],
  };

  // ---------- 1. sa svakog polja ----------
  const each = {
    id: "svako_polje", tab: "1. Sa svakog polja", name: "Pretraga sa svakog polja", file: "from_each_cell", technique: ["Brute force", "Depth-first search"], title: "Pusti vodu i vidi dokle stiže", height: H,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Za svako polje kreće nova pretraga nizbrdo. Čim su nađena oba okeana, staje se. Ako se sve pregleda, a neki okean fali, polje nije u odgovoru.",
    pro: "Radi baš ono što piše u zadatku, i rano staje kad je odgovor potvrdan", con: "Ista polja se pregledaju iznova za svaki početak",
    why: [["Prednost", "Na najmanjim tabelama i strmom terenu pretraga je kratka."], ["Mana", "Veliko udubljenje se obilazi celo, i to sa svakog svog polja."]],
    frames(input) {
      const t = read(input), { h, cells, coast, down, spot } = t, mask = h.map(() => null), f = [];
      let total = 0, detailed = false, trapped = false;
      const snap = (o) => f.push({ mask: [...mask], st: {}, es: {}, ...o });
      snap({ note: "pregledano: 0", hl: ["let mut seen = vec![0; rows * cols];"], say: "Polja se uzimaju redom. Uz svako polje se pamti u kom obilasku je poslednji put viđeno, pa se oznake ne brišu između dve pretrage." });
      for (const s of cells) {
        const seen = new Set([s]), stack = [s], done = [], es = {};
        let got = 0;
        // Prvi obilazak sa bar tri polja ide korak po korak.
        const probe = () => { const q = [s], z = new Set(q); let g = 0, n = 0; while (q.length) { const i = q.pop(); n++; g |= coast[i]; if (g === BOTH) break; for (const x of down[i]) if (!z.has(x)) { z.add(x); q.push(x); } } return n; };
        const show = !detailed && probe() >= 3 && probe() <= 6;
        if (show) detailed = true;
        while (stack.length) {
          const i = stack.pop(); done.push(i); total++; got |= coast[i];
          if (got === BOTH) break;
          const fresh = down[i].filter((x) => !seen.has(x));
          for (const x of fresh) { seen.add(x); stack.push(x); es[`${i}>${x}`] = "seen"; }
          if (show && stack.length) snap({ st: { ...all([...seen], "compare"), ...all(done, "seen"), [i]: "active" }, es: { ...es }, note: `polazno ${spot(s)}, na steku: ${stack.length}`, hl: ["if y < rows && x < cols && heights[y][x] <= heights[r][c] {", ...(fresh.length ? ["stack.push(next);"] : [])], say: `${i === s ? `Kreće se od ${spot(s)}, visine ${h[s]}.` : `Sa vrha steka: ${spot(i)}, visine ${h[i]}.`} ${coast[i] ? `Polje je na obali: ${SEA[coast[i]]}. ` : ""}${fresh.length ? `Voda odatle može na ${join(fresh.map((x) => `${spot(x)} sa visinom ${h[x]}`))}.` : "Odatle voda ne može ni na jedno novo polje."}` });
        }
        mask[s] = got;
        const end = done.at(-1), first = !got && !trapped; if (first) trapped = true;
        snap({ st: { ...all([...seen], "compare"), ...all(done, "seen"), [s]: "active" }, es, note: `polazno ${spot(s)}: ${letters(got)}, ukupno pregledano ${total}`, hl: got === BOTH ? ["if pacific && atlantic {", "answer.push(vec![r as i32, c as i32]);"] : ["while let Some(at) = stack.pop() {"], say: `${spot(s)}, visine ${h[s]}: ${got === BOTH ? (done.length === 1 ? "samo polje dodiruje oba okeana, pa je pretraga gotova odmah." : `oba okeana su nađena posle ${done.length} ${plural(done.length, "pregledanog polja", "pregledana polja", "pregledanih polja")}, poslednje je ${spot(end)}. Ostatak steka se odbacuje.`) : got ? `${looked(done.length)}, sve dokle voda može, a nađen je samo ${SEA[got]}. Nije u odgovoru.` : `${looked(done.length)}, i ${done.length === 1 ? "ono" : "nijedno"} nije na obali.${first ? " Voda ostaje u udubljenju." : ""}`}` });
      }
      const ans = pairs(t, mask);
      snap({ answer: ans, st: all(cells.filter((i) => mask[i] === BOTH), "found"), note: `odgovor: ${fields(ans.length)}`, hl: ["for start in 0..rows * cols {"], say: `${answerSay(ans.length)} Pregledano je ukupno ${total} puta za ${fields(cells.length)}${total > cells.length ? ": ista polja su gledana iznova za razne početke" : ""}.` });
      return f;
    },
    draw: (f, input) => { const t = read(input); return [...land(t, f.st, f.es), ...table(t, "dokle stiže voda", f.mask), note(t, f.note)]; },
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-dubinu", "Pretraga u dubinu")} sa ${concept("stek", "stekom")}: kreni od polja, i dodaj svaki sused koji nije viši. Usput pamti da li je neko polje bilo uz Pacifik i da li je neko bilo uz Atlantik.</p>`],
      ["Zašto je tačno", `
        <p>Pretraga pregleda tačno ona polja do kojih voda može da stigne, jer dodaje samo dozvoljene korake i nijedan ne preskače. Ako stane ranije, to je zato što su oba okeana već nađena, a ostatak ne može da promeni taj odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n²).</b> Polaznih polja je m · n, a svako u najgorem slučaju obiđe celu tabelu. Udubljenje 200 × 200 sa višim obodom ima 39.204 polja dna. Sa svakog od njih se obiđe svih 39.204, dakle preko milijardu i po pregleda.</p>
        <p><b>Memorija, O(m · n)</b>: broj obilaska uz svako polje, i stek.</p>`],
      ["Šta rano zaustavljanje rešava, a šta ne", `
        <p>Kad je odgovor „da“, dovoljno je naći po jedan put, i to često ide brzo. Kad je odgovor „ne“, mora da se pregleda sve dokle voda stiže. Zato je najskuplje baš tamo gde u odgovoru nema ničega.</p>`],
      ["Broj obilaska umesto brisanja", `
        <p>Obična tabela „viđeno“ mora da se obriše pre svake pretrage, i to je samo po sebi m · n upisa. Ovde se upisuje redni broj obilaska. Polje je viđeno ako nosi <b>trenutni</b> broj, a stari brojevi sami prestaju da važe.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("r.wrapping_sub(1)")} za red 0 daje najveći ${code("usize")}, pa ga odbije uslov ${code("y < rows")}. Vidi ${concept("wrapping-add", "wrapping_add")}.</li>
        <li>${code("stack.clear()")} isprazni niz, a zauzeto mesto zadrži za narednu pretragu.</li>
        <li>${code("pacific |= ...")} radi i nad logičkim vrednostima: jednom potvrđeno ostaje potvrđeno.</li></ul>`],
    ],
  };

  // ---------- 2. ponavljanje prolaza ----------
  const passes = {
    id: "prolazi", tab: "2. Ponavljanje prolaza", name: "Ponavljanje prolaza", file: "repeat_passes", technique: ["Repeated passes", "Forward and backward passes", "Bitmask"], title: "Polje pita susede, dok se nešto menja", height: H,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Svako polje preuzima slova od suseda koji nisu viši od njega, jer kuda stigne voda sa suseda, tuda stiže i odavde. Prolazi idu čas napred, čas unazad, dok jedan ne prođe bez izmene.",
    pro: "Dve petlje, bez steka i bez pretrage; lako se proverava", con: "Broj prolaza zavisi od oblika terena, a svaki čita celu tabelu",
    why: [["Prednost", "Kad su putevi do mora pravi, dovoljno je nekoliko prolaza."], ["Mana", "Kroz hodnik koji vijuga vest o moru napreduje po jednu ili dve deonice u prolazu."]],
    frames(input) {
      const t = read(input), { h, cells, coast, down, spot } = t, mask = h.map(() => 0), f = [];
      const snap = (o) => f.push({ mask: mask.map((v) => v || null), st: {}, look: {}, ...o });
      snap({ note: "ništa se još ne zna", hl: ["reach[1..=cols].fill(PACIFIC);", "let mut height = vec![-1; (rows + 2) * width];"], say: "Oko tabele je more, visine −1. Ono je niže od svakog polja i već nosi svoje slovo, pa obala ne traži poseban slučaj: i more je običan niži sused." });
      let forward = true, changed = true, pass = 0, again = false;
      while (changed) {
        changed = false; pass++;
        for (const r of forward ? range(t.R) : range(t.R).reverse()) {
          const row = cells.filter((i) => t.row(i) === r), got = [], src = [];
          for (const i of forward ? row : row.reverse()) {
            const now = down[i].reduce((m, x) => m | mask[x], mask[i] | coast[i]);
            if (now === mask[i]) continue;
            const add = now & ~mask[i];
            const from = down[i].filter((x) => mask[x] & add);
            got.push({ i, add, old: mask[i], from }); src.push(...from); mask[i] = now; changed = true;
          }
          if (!got.length) continue;
          const chain = got.find((g) => g.from.length && !(coast[g.i] & g.add)), late = !again && pass > 1 && got.find((g) => g.old);
          if (late) again = true;
          snap({ st: { ...all(src, "compare"), ...all(got.map((g) => g.i), "active") }, look: all(got.map((g) => g.i), "active"), note: `prolaz ${pass}, ${forward ? "napred" : "unazad"}, red ${r}`, hl: ["now |= reach[next];", "reach[at] = now;"],
            say: `${pass === 1 && r === 0 ? "Prvi prolaz ide odozgo nadole, sleva udesno. " : !forward && pass === 2 && r === cells.length / t.C - 1 ? "Drugi prolaz ide odozdo naviše, zdesna ulevo. " : ""}Red ${r}: ${[P, A, BOTH].flatMap((m) => { const who = got.filter((g) => g.add === m).map((g) => spot(g.i)); return who.length ? [`${letters(m)} ${who.length === 1 ? "dobija" : "dobijaju"} ${join(who)}`] : []; }).join(", a ")}. ${chain ? `Na primer ${spot(chain.i)}, visine ${h[chain.i]}, preuzima od ${spot(chain.from[0])}, visine ${h[chain.from[0]]}.` : "Sve to dolazi pravo iz mora."}${late ? ` Polje ${spot(late.i)} je već imalo ${letters(late.old)}, a drugo slovo je stiglo tek sada, jer sused od kog dolazi u ranijem prolazu još nije znao.` : ""}` });
        }
        if (!changed) snap({ note: `prolaz ${pass}: bez izmene`, look: {}, st: all(cells, "seen"), hl: ["while changed {"], say: `Prolaz ${pass} nije promenio ništa. Naredni bi video isto stanje, pa se staje.` });
        forward = !forward;
      }
      const ans = pairs(t, mask);
      snap({ mask: [...mask], answer: ans, st: all(cells.filter((i) => mask[i] === BOTH), "found"), note: `odgovor: ${fields(ans.length)}, prolaza: ${pass}`, hl: ["answer.push(vec![r as i32, c as i32]);"], say: `${answerSay(ans.length)} Bilo je ${pass} ${plural(pass, "prolaz", "prolaza", "prolaza")}, i svaki je pročitao svih ${fields(cells.length)}, bez obzira na to koliko ih se promenilo.` });
      return f;
    },
    draw: (f, input) => { const t = read(input); return [...land(t, f.st), ...table(t, "reach: dokle stiže", f.mask, f.look), note(t, f.note)]; },
    article: [
      ["Ideja", `
        <p>Ako voda sa susednog polja stiže u Pacifik, a sused nije viši, onda i odavde stiže u Pacifik. To pravilo se primenjuje na sva polja redom, iznova, dok ima izmena. Isti oblik kao ${concept("ponavljanje-prolaza", "ponavljanje prolaza")} u zadatku ${problem("0407", "trapping_rain_water_2", "Trapping Rain Water II")}.</p>`],
      ["Zašto je tačno, i zašto staje", `
        <p>Slovo se dodaje samo kad put zaista postoji, pa višak ne može da nastane. Kad prolaz ne promeni ništa, pravilo važi za svako polje. Uzmi put vode od nekog polja do mora i idi po njemu unazad: more ima slovo, polje pre njega ga onda takođe ima, i tako do početka. Dakle ništa i ne fali.</p>
        <p>Staje zato što se slova samo dodaju, najviše dva po polju.</p>`],
      ["Zašto napred pa unazad", `
        <p>U prolazu napred vest putuje nadole i udesno koliko god treba, jer je sledeće polje na redu upravo ono koje je čeka. Nagore i ulevo pređe samo jedno polje. Prolaz unazad ima obrnute smerove. ${concept("dva-prolaza-u-suprotnim-smerovima", "Dva suprotna prolaza")} zato zajedno pokriju svaki pravac.</p>`],
      ["Složenost", `
        <p><b>Vreme</b> je broj prolaza puta m · n. Na strmom ili ravnom terenu prolaza je malo. Put kojim vest ide stepenasto, gore pa desno pa gore, traži nov prolaz na svakom skretanju, pa ih u najgorem slučaju ima srazmerno broju polja: O(m² · n²). <b>Memorija, O(m · n)</b>.</p>`],
      ["Dva slova u jednom bajtu", `
        <p>Pacifik je bit 1, Atlantik bit 2. „Preuzmi sve što sused ima“ je tada jedna naredba, ${code("now |= reach[next]")}, a „ima oba“ je poređenje sa 3. Vidi ${concept("bitmaska", "bitmasku")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("PACIFIC | ATLANTIC")} se izračuna pri prevođenju. U izrazu ${code("reach[at] == PACIFIC | ATLANTIC")} zagrade ne trebaju: u Rustu ${code("|")} veže jače od ${code("==")}, suprotno nego u C-u.</li>
        <li>${concept("fill", "fill")} popuni ceo isečak, ovde gornje i donje more.</li></ul>`],
    ],
  };

  // ---------- 3. po visini ----------
  const byHeight = {
    id: "po_visini", tab: "3. Po visini", name: "Redom po visini", file: "by_height", technique: ["Sorting", "Flood fill", "Bit packing", "Bitmask"], title: "Niži susedi su već gotovi, a ravnina ide zajedno", height: H,
    time: "O(m · n log(m · n))", space: "O(m · n)",
    lead: "Polja se urede od najnižeg. Kad neko dođe na red, svi niži susedi već imaju konačan odgovor. Povezana polja iste visine čine zaravan i dobijaju zajednički odgovor.",
    pro: "Svaka zaravan se obradi jednom, i odgovor za nju je odmah konačan", con: "Sortiranje je najskuplji deo, a treba i posebno pravilo za zaravni",
    why: [["Prednost", "Odgovor za jednu zaravan se zna čim je obrađena, bez čekanja kraja."], ["Mana", "Logaritam u složenosti, koji pretraga od obale nema."]],
    frames(input) {
      const t = read(input), { h, cells, coast, near, spot } = t, order = [...cells].sort((a, b) => h[a] - h[b] || a - b), mask = h.map(() => null), f = [];
      const snap = (o) => f.push({ mask: [...mask], st: {}, look: {}, ...o });
      let told = false, flat = false, done = 0;
      snap({ note: `uređeno: ${order.slice(0, 14).map((i) => h[i]).join(", ")}${order.length > 14 ? "…" : ""}`, hl: ["order.sort_unstable();"], say: "Polja se urede po visini, od najnižeg. More je niže od svega i svoje slovo već ima." });
      for (const first of order) {
        if (mask[first] != null) continue;
        const group = [first];
        for (const i of group) for (const x of near[i]) if (h[x] === h[i] && !group.includes(x)) group.push(x);
        const lower = [...new Set(group.flatMap((i) => near[i].filter((x) => h[x] < h[i])))], sea = group.reduce((m, i) => m | coast[i], 0);
        const got = lower.reduce((m, x) => m | mask[x], sea);
        for (const i of group) mask[i] = got;
        done += group.length;
        const parts = [...(sea ? [`more daje ${letters(sea)}`] : []), ...(lower.length ? [`${lower.length === 1 ? "niži sused" : "niži susedi"} ${join(lower.map((x) => `${spot(x)} ${mask[x] ? `sa ${letters(mask[x])}` : "bez slova"}`))}`] : [])];
        let more = "";
        if (group.length > 1 && !flat) { flat = true; more = " Voda na zaravni ide u svim smerovima, pa slovo koje dobije jedno polje važi za sva."; }
        else if (lower.length && !told) { told = true; more = " Slova nižih suseda su konačna, jer su sva niža polja već obrađena."; }
        snap({ st: { ...all(cells.filter((i) => mask[i] != null), "seen"), ...all(lower, "compare"), ...all(group, "active") }, look: all(group, "active"), note: `visina ${h[first]}, obrađeno: ${done} od ${cells.length}`, hl: [...(group.length > 1 ? ["plateau.push(next);"] : []), "found |= reach[next];", "reach[at] |= found;"], say: `${group.length > 1 ? `Zaravan visine ${h[first]}: ${join(group.map(spot))}.` : `Polje ${spot(first)}, visine ${h[first]}.`} ${parts.length ? `${parts.join(", ").replace(/^./, (c) => c.toUpperCase())}. Upisuje se <b>${letters(got)}</b>.` : "Nema ni mora ni nižeg suseda, pa voda ostaje tu: upisuje se crta."}${more}` });
      }
      const ans = pairs(t, mask);
      snap({ answer: ans, st: all(cells.filter((i) => mask[i] === BOTH), "found"), note: `odgovor: ${fields(ans.length)}`, hl: ["if reach[(r + 1) * width + c + 1] & BOTH == BOTH {"], say: `Obrađena su sva polja, svako jednom. ${answerSay(ans.length)}` });
      return f;
    },
    draw: (f, input) => { const t = read(input); return [...land(t, f.st), ...table(t, "reach: dokle stiže", f.mask, f.look), note(t, f.note)]; },
    article: [
      ["Ideja", `
        <p>${concept("dinamicko-programiranje", "Dinamičko programiranje")} po visini: odgovor polja je unija odgovora svih nižih suseda, plus more ako je na obali. Uređen spisak garantuje da su niži već gotovi.</p>`],
      ["Zašto zaravan mora zajedno", `
        <p>Između jednakih polja voda ide tamo i nazad. Kad bi se obrađivala jedno po jedno, prvo ne bi znalo šta će drugo dobiti kasnije: možda drugo ima nižeg suseda koji vodi u Atlantik. Zato se ${concept("popunjavanje-oblasti", "prvo skupi cela oblast")} iste visine, pokupe se slova sa svih njenih nižih suseda, i tek onda se upiše isto svima.</p>
        <p>Isti problem bi imala i rekurzija sa pamćenjem. Ona radi u zadatku 329 samo zato što je tamo pad strog.</p>`],
      ["Zašto je tačno", `
        <p>Voda sa zaravni može da ode samo na niže polje ili u more. Kuda god dalje ide, ide odatle. Svi niži susedi imaju konačan odgovor, pa je i unija konačna. Zaravni iste visine koje se ne dodiruju nemaju uticaja jedna na drugu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n log(m · n))</b> zbog sortiranja; ostatak je linearan, jer svako polje uđe u tačno jednu zaravan. Za 40.000 polja je logaritam oko 15. <b>Memorija, O(m · n)</b>: osam bajtova po polju za spisak, i tabele visina i slova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Visina i mesto su u jednom ${code("u64")}, visina u gornjoj polovini. Sortiraju se obični brojevi, a ${code("key as u32")} vrati mesto. Vidi ${concept("pakovanje-u-bite", "Pakovanje u bite")}.</li>
        <li>Bit ${code("TAKEN")} razlikuje „još nije obrađeno“ od „obrađeno, a ne vodi nikud“. Bez njega bi se udubljenja skupljala iznova.</li>
        <li>${code("while i < plateau.len()")} umesto ${code("for")}: niz raste dok se kroz njega prolazi, a pozajmljen niz ne bi smeo da se menja.</li></ul>`],
    ],
  };

  // ---------- 4. od obala ----------
  const coasts = {
    id: "od_obala", tab: "4. Od obala uzbrdo", name: "Od obala uzbrdo", file: "from_coasts", best: true, technique: ["Depth-first search", "Flood fill", "Bitmask"], title: "Dve pretrage umesto jedne za svako polje", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Sva polja na obali Pacifika idu na stek odjednom, i odatle se penje na susede koji nisu niži. Isto se ponovi za Atlantik. Polja sa obe oznake su odgovor.",
    pro: "Svako polje se pregleda najviše dvaput, ma kakav bio teren", con: "Treba uočiti da se smer sme obrnuti; ne kaže kojim putem voda ide",
    why: [["Zašto je izabrano", "Jedino od četiri ima linearno vreme, i to na svakom obliku terena."], ["Ključ", "Put vode do mora, pročitan unazad, jeste uspon od mora."]],
    frames(input) {
      const t = read(input), { h, cells, up, spot } = t, mask = h.map(() => 0), f = [];
      let twice = false, lowSaid = false, flatSaid = false;
      const snap = (o) => f.push({ mask: mask.map((v) => v || null), st: {}, es: {}, look: {}, ...o });
      for (const sea of [P, A]) {
        const top = range(t.C).map((c) => (sea === P ? c : (t.R - 1) * t.C + c)), side = sea === P ? range(t.R).slice(1).map((r) => r * t.C) : range(t.R - 1).map((r) => r * t.C + t.C - 1), stack = [...top, ...side];
        for (const i of stack) mask[i] |= sea;
        const has = () => cells.filter((i) => mask[i] & sea);
        snap({ st: all(stack, "compare"), look: all(stack, "active"), note: `${SEA[sea]}, na steku: ${stack.length}`, hl: sea === P ? ["let top = (0..cols).map(|c| place(0, c));", "climb(&height, &mut reach, width, coast, PACIFIC);"] : ["let bottom = (0..cols).map(|c| place(rows - 1, c));", "climb(&height, &mut reach, width, coast, ATLANTIC);"], say: sea === P ? "Na stek idu <b>sva</b> polja uz Pacifik, gornji red i leva kolona, i odmah dobijaju slovo P. Pretraga je jedna, sa mnogo početaka." : "Pacifik je gotov. Ista pretraga sada kreće od donjeg reda i desne kolone, sa slovom A. Slova P joj ne smetaju: gleda samo svoje." });
        let idle = [];
        const flush = () => { if (!idle.length) return; const xs = idle; idle = []; const i = xs.at(-1), low = !lowSaid && t.near[i].find((x) => h[x] < h[i] && !(mask[x] & sea)); if (low != null && low !== false) lowSaid = true; snap({ st: { ...all(has(), "seen"), ...all(stack, "compare"), ...all(xs, "active") }, note: `${SEA[sea]}, na steku: ${stack.length}`, hl: ["while let Some(at) = stack.pop() {"], say: `Sa steka ${xs.length === 1 ? "silazi" : "silaze"} ${join(xs.map(spot))}, i ${xs.length === 1 ? "ne daje" : "ne daju"} nijedno novo polje.${low != null && low !== false ? ` Sused ${spot(low)} je niži, visine ${h[low]}: odatle voda ne može ovamo, pa se na njega ne prelazi.` : ""}` }); };
        while (stack.length) {
          const i = stack.pop(), fresh = up[i].filter((x) => !(mask[x] & sea));
          if (!fresh.length) { idle.push(i); continue; }
          flush();
          for (const x of fresh) { mask[x] |= sea; stack.push(x); }
          const both = fresh.filter((x) => mask[x] === BOTH), same = !flatSaid && fresh.find((x) => h[x] === h[i]);
          let more = "";
          if (both.length && !twice) { twice = true; more = ` ${both.length === 1 ? `${spot(both[0])} sada ima` : `${join(both.map(spot))} sada imaju`} oba slova, pa ${both.length === 1 ? "je" : "su"} u odgovoru.`; }
          else if (same !== false && same != null) { flatSaid = true; more = ` ${spot(same)} je na istoj visini, i to je dozvoljeno: voda po ravnom ide u oba smera.`; }
          snap({ st: { ...all(has(), "seen"), ...all(stack, "compare"), ...all(fresh, "found"), [i]: "active" }, es: all(fresh.map((x) => `${i}>${x}`), "active"), look: all(fresh, "active"), note: `${SEA[sea]}, na steku: ${stack.length}`, hl: ["if height[next] >= height[at] && reach[next] & sea == 0 {", "reach[next] |= sea;", "stack.push(next as u32);"], say: `Sa vrha steka: ${spot(i)}, visine ${h[i]}. ${fresh.length === 1 ? `Sused ${spot(fresh[0])}, visine ${h[fresh[0]]}, nije niži i još nema ${letters(sea)}` : `Susedi ${join(fresh.map((x) => `${spot(x)}, visine ${h[x]}`))}, nisu niži i još nemaju ${letters(sea)}`}. ${fresh.length === 1 ? "Dobija slovo i ide" : "Dobijaju slovo i idu"} na stek.${more}` });
        }
        flush();
      }
      const ans = pairs(t, mask), n = (s) => mask.filter((v) => v & s).length;
      snap({ mask: [...mask], answer: ans, st: all(cells.filter((i) => mask[i] === BOTH), "found"), note: `odgovor: ${fields(ans.length)}`, hl: ["if reach[place(r, c) as usize] == PACIFIC | ATLANTIC {"], say: `${answerSay(ans.length)} Slovo P je dobilo ${fields(n(P))}, a A ${fields(n(A))}. Toliko je ukupno i skidanja sa steka: ${n(P) + n(A)}.${mask.includes(0) ? " Na polja sa crtom se nije popelo nijednom." : ""}` });
      return f;
    },
    draw: (f, input) => { const t = read(input); return [...land(t, f.st, f.es), ...table(t, "reach: ko je stigao dovde", f.mask, f.look), note(t, f.note)]; },
    article: [
      ["Ideja", `
        <p>Umesto pitanja sa svakog polja, dva pitanja sa obale: dokle se može popeti od Pacifika, i dokle od Atlantika. Penje se na susede koji nisu niži. Presek ta dva skupa je odgovor.</p>
        <p>Isti obrt koristi zadatak ${problem("0130", "surrounded_regions", "Surrounded Regions")}: umesto da se za svaku oblast pita da li dodiruje ivicu, kreće se sa ivice.</p>`],
      ["Zašto je obrnut smer dovoljan", `
        <p>Korak vode sa polja a na polje b je dozvoljen kad je h(b) ≤ h(a). Korak pretrage sa b na a je dozvoljen kad je h(a) ≥ h(b). To je isti uslov, pa je svaka strelica u obrnutoj pretrazi tačno jedna strelica vode, okrenuta.</p>
        <p>Zato se od obale do polja može popeti ako i samo ako voda sa tog polja može do obale. Nema polja koje se ovako propusti, niti polja koje se dobije greškom. A pošto se kreće od <b>svih</b> obalnih polja, svejedno je na kom mestu voda dotakne more.</p>`],
      ["Svi počeci u istoj pretrazi", `
        <p>Pretraga sa svakog obalnog polja posebno bi do iste visoravni stizala mnogo puta. Ovde su svi počeci na steku od početka i dele oznake, kao kod ${concept("pretraga-iz-vise-izvora", "pretrage iz više izvora")}. Zato svako polje uđe na stek najviše jednom po okeanu.</p>
        <p>Redosled obilaska nije važan, jer se ne traži najkraći put, nego samo dokle se stiže. Zato stek može da se zameni redom, a odgovor ostaje isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Najviše 2 · 40.000 skidanja sa steka, i po četiri suseda za svako: 320.000 provera na najvećoj tabeli, bez obzira na oblik.</p>
        <p><b>Memorija, O(m · n)</b>: visine sa okvirom, po četiri bajta, jedan bajt oznaka po polju, i stek.</p>`],
      ["Zašto ne rekurzija", `
        <p>Najkraći zapis je rekurzivan, ali dubina poziva prati teren. Na ravnom ostrvu 200 × 200 rekurzija ide zmijom i otvori svih <b>40.000 poziva</b> jedan u drugom. Primer ${code("examples/stack_depth.rs")} to pušta sa zadatom veličinom stack-a. U brzom izdanju se sa 2 MB, koliko Rust daje novoj niti, i sa 4 MB program sruši, a sa 6 MB prođe. Isto preti i na zavojitom hodniku. ${concept("stek", "Stek")} u nizu na heap-u nema to ograničenje; test ga pušta na stack-u od 64 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Uslov mora da se okrene.</b> Ko krene od obale, a ostavi „niže ili jednako“, dobije polja do kojih voda sa obale otiče, a to je drugo pitanje.</li>
        <li><b>Oznaka pre steka.</b> Ako se polje označi tek kad se skine, uđe više puta.</li>
        <li><b>Jedno „viđeno“ za oba okeana</b> bi zaustavilo drugu pretragu na poljima koja je prva obišla, a baš ta polja su mogući odgovor.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Okvir visine −1 je niži od svakog polja, pa ga uslov ${code("height[next] >= height[at]")} odbije. Zato provera ivice ne postoji. Vidi ${concept("copy-from-slice", "copy_from_slice")} za popunjavanje redova.</li>
        <li>${concept("chain", "chain")} spoji gornji red i levu kolonu u jedan niz početaka. Ugao se u drugom delu preskače, inače bi na stek ušao dvaput.</li>
        <li>Unutrašnja funkcija ${code("climb")} ne vidi promenljive spolja, pa joj se sve predaje. ${code("coast")} dobija u vlasništvo i koristi ga odmah kao stek.</li>
        <li>${code("&")} u Rustu veže jače od ${code("==")}, pa ${code("reach[next] & sea == 0")} radi bez zagrada. U C-u bi to bila greška.</li></ul>`],
    ],
  };

  LC.start({
    number: 417, title: "Pacific Atlantic Water Flow", difficulty: "Srednje", url: "https://leetcode.com/problems/pacific-atlantic-water-flow/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "povezane-oblasti",
      summary: "Polja ostrva sa kojih voda, idući na susede koji nisu viši, stiže i u Pacifik i u Atlantik.",
      topics: ["Graph", "Grid traversal", "Matrix"],
      techniques: ["Bit packing", "Bitmask", "Brute force", "Depth-first search", "Flood fill", "Forward and backward passes", "Repeated passes", "Sorting"],
      structures: ["Bitmask", "Graph", "Matrix", "Stack", "Vec"],
      rust: ["Bit shifts", "chain", "const", "copy_from_slice", "fill", "push and pop", "while let", "with_capacity", "wrapping_add"],
    },
    input: {
      fields: [{ id: "g", label: "visine, redovi razdvojeni sa /", size: 40 }],
      presets: [
        { label: "Zaravan, udubljenje i zamka", values: { g: "5 3 2 2 5 / 5 5 5 4 3 / 4 1 6 7 3 / 6 2 5 5 1" } },
        { label: "LeetCode 1", values: { g: "1 2 2 3 5 / 3 2 3 4 4 / 2 4 5 3 1 / 6 7 1 4 5 / 5 1 1 2 4" } },
        { label: "Sve jednako", values: { g: "4 4 4 / 4 4 4 / 4 4 4" } },
        { label: "Udubljenje", values: { g: "3 3 3 3 / 3 1 1 3 / 3 1 1 3 / 3 3 3 3" } },
        { label: "Zavojit hodnik", values: { g: "2 1 2 2 2 / 2 1 1 1 2 / 2 2 2 1 2 / 2 1 1 1 2 / 2 2 2 2 2" } },
        { label: "Jedan red", values: { g: "3 0 5 0 3" } },
        { label: "Jedna kolona", values: { g: "3 / 0 / 5 / 1" } },
        { label: "Jedno polje", values: { g: "1" } },
      ],
      parse(q) {
        const g = q.g.split("/").map((row) => row.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^\d{1,3}$/.test(s)) throw new Error(`visine: „${s}“ nije ceo broj od 0 do 999.`); return Number(s); })).filter((row) => row.length);
        if (!g.length) throw new Error("visine: treba bar jedno polje.");
        if (g.some((row) => row.length !== g[0].length)) throw new Error("visine: svi redovi moraju da budu iste dužine.");
        if (g.length > MAX_R || g[0].length > MAX_C) throw new Error(`visine: za prikaz najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        return { g };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), R = 1 + pick(MAX_R), C = 1 + pick(MAX_C), top = [2, 3, 6, 1000][pick(4)];
        return { g: range(R).map(() => range(C).map(() => pick(top))) };
      },
      valid(input, ans) { const t = read(input), text = (xs) => xs.map(String).sort().join(" "); return text(ans) === text(pairs(t, truth(t))); },
    },
    scenes: [task, each, passes, byHeight, coasts],
    compare: {
      nLabel: "strana tabele",
      layouts: [["random", "nasumične visine"], ["steps", "visine 0–9"], ["flat", "sve jednako"], ["winding", "zavojit hodnik"], ["bowl", "udubljenje"]],
      race: [3, 5, 10, 30, 100],
      benchNote: "Tabela je kvadratna, n × n, dakle do 40.000 polja. Medijana 11 merenja (za najsporije redove 3), <code>cargo run --release</code>, Intel i7-3930K, svako merenje u novom procesu. Nasumične tabele u grupi su različite; ostali oblici za datu veličinu imaju samo jednu. U vreme ulaze i sastavljanje odgovora i oslobađanje ulaza. Pretraga sa svakog polja nije merena za n = 200 na hodniku i u udubljenju, jer bi trajala predugo.",
      verdictTitle: "Izabrano: od obala uzbrdo",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e4 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e4) / 100)} ms` : `${num(Math.round(v / 1e7) / 100)} s`);
        const kinds = { random: "nasumično", steps: "visine 0–9", flat: "sve jednako", winding: "hodnik", bowl: "udubljenje" }, names = { from_each_cell: "sa svakog polja", repeat_passes: "ponavljanje prolaza", by_height: "po visini" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.from_coasts * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.from_coasts)}`)));
        const r = at("random", 200), w = at("winding", 200), b = at("bowl", 100), f = at("flat", 200);
        return `<p>Pretraga od obala je jedina sa linearnim vremenom na svakom terenu. Na nasumičnoj tabeli 200 × 200, najvećoj po zadatku, treba joj ${t(r.from_coasts)}.</p>
        <ul><li><b>Zašto ne sa svakog polja:</b> na istoj tabeli ${t(r.from_each_cell)}, ${x(r.from_each_cell, r.from_coasts)} puta sporije. U udubljenju 100 × 100 traje ${t(b.from_each_cell)} prema ${t(b.from_coasts)}, jer se celo dno obilazi sa svakog svog polja.</li>
        <li><b>Zašto ne ponavljanje prolaza:</b> nasumično 200 × 200 je ${x(r.repeat_passes, r.from_coasts)} puta sporije, a u zavojitom hodniku iste veličine traje ${t(w.repeat_passes)} prema ${t(w.from_coasts)}.</li>
        <li><b>Zašto ne po visini:</b> nasumično 200 × 200 je ${x(r.by_height, r.from_coasts)} puta sporije, zbog sortiranja i nepredvidljivog redosleda polja.</li>
        <li><b>Kad je sve jednako</b>, razlike između poslednja tri rešenja su mnogo manje: za 200 × 200 je ${t(f.from_coasts)} prema ${t(f.by_height)} po visini i ${t(f.repeat_passes)} za prolaze. Tu je svako polje u odgovoru, a za svako se zauzima poseban mali niz, i to je isti posao za sva rešenja. Pretraga sa svakog polja i tu traje ${t(f.from_each_cell)}.</li>
        <li><b>Red umesto steka</b> na nasumičnoj tabeli 200 × 200 traži ${t(r.queue)}, a rekurzija ${t(r.recursive)}, dakle blizu izabranog. Razlog protiv rekurzije je dubina, a ne brzina.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 % od rešenja sa stranice: ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj tabeli."}</li></ul>`;
      },
      article: [
        ["Četiri načina da se stigne do istog skupa", `
          <table><thead><tr><th>rešenje</th><th>odakle kreće</th><th>koliko puta gleda isto polje</th></tr></thead><tbody>
          <tr><td>sa svakog polja</td><td>od polja nizbrdo</td><td>najviše jednom za svaki početak</td></tr>
          <tr><td>ponavljanje prolaza</td><td>svuda odjednom</td><td>jednom u svakom prolazu</td></tr>
          <tr><td>po visini</td><td>od najnižeg polja</td><td>jednom, posle sortiranja</td></tr>
          <tr><td>od obala</td><td>od mora uzbrdo</td><td>najviše jednom za svaki okean</td></tr></tbody></table>`],
        ["Kad se pretraga okreće", `
          <p>Pravilo važi u svakom usmerenom grafu: „ko sve može da stigne do cilja“ je isto što i „dokle se stiže od cilja obrnutim strelicama“. Isplati se kad je početaka mnogo, a ciljeva malo ili se smeju spojiti u jedan. Ovde je početaka do 40.000, a cilja su dva.</p>
          <p>Isti obrt van tabela: koja mesta mogu da stignu do bolnice jednosmernim ulicama, ili šta sve zavisi od jedne biblioteke.</p>`],
        ["Kada koje", `
          <ul><li><b>Treba odgovor za sva polja:</b> od obala.</li>
          <li><b>Pita se za jedno polje:</b> obična pretraga nizbrdo sa tog polja, bez ostalih 39.999.</li>
          <li><b>Treba i put kojim voda ide:</b> od obala, uz zapisan susedni korak ka moru pri svakom upisu na stek. Taj put ne mora da bude najkraći; za najkraći umesto steka ide ${concept("pretraga-u-sirinu", "red")}.</li>
          <li><b>Okeana ima mnogo:</b> po jedan bit za svaki, kao ovde za dva, i po jedna pretraga za svaki. Kad ih je baš mnogo, obrada po visini radi samo jedan prolaz, a sve bitove preuzima odjednom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Ista pretraga u širinu.</b> Red umesto steka menja samo redosled obilaska. Izmerena je i navedena iznad.</li>
          <li><b>Rekurzivna pretraga od obala.</b> Najkraći kod, ali na ravnom ostrvu 200 × 200 otvori 40.000 poziva i obara nit sa uobičajenih 2 MB stack-a.</li>
          <li><b>Rekurzija nizbrdo sa pamćenjem.</b> Bez posebne obrade zaravni daje pogrešan odgovor, a sa njom postaje treće rešenje u drugom obliku.</li></ul>`],
      ],
    },
  });
})();
