// Android Unlock Patterns: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n, one, few, many) => `${num(n)} ${plural(n, one, few, many)}`;
  const patterns = (n) => times(n, "uzorak", "uzorka", "uzoraka");
  const dots = (n) => times(n, "tačka", "tačke", "tačaka");
  const join = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} i ${l.at(-1)}`);
  const sum = (l) => l.reduce((a, b) => a + b, 0);

  // ---------- pravila ----------
  // Tačke su u kodu 0 do 8, a na slici i u tekstu 1 do 9.
  const at = (d) => [Math.floor(d / 3), d % 3];
  const between = (a, b) => { const [r, c] = at(a), [s, e] = at(b); return (r + s) % 2 || (c + e) % 2 ? null : (a + b) / 2; };
  /** Tačka koja smeta na potezu, ili null. */
  const blocker = (used, a, b) => { const m = between(a, b); return m != null && !used.includes(m) ? m : null; };
  const moves = (used, last) => range(9).filter((d) => !used.includes(d) && blocker(used, last, d) == null);
  const stopped = (used, last) => range(9).filter((d) => !used.includes(d) && blocker(used, last, d) != null);
  const name = (path) => path.map((d) => d + 1).join(" → ");
  const set = (used) => `{${[...used].sort().map((d) => d + 1).join(", ")}}`;
  const maskOf = (used) => sum(used.map((d) => 1 << d));
  /** Broj uzoraka po skupu i poslednjoj tački; `seeds` su [početak, težina]. */
  function table(seeds) {
    const ways = range(512).map(() => Array(9).fill(0));
    for (const [d, w] of seeds) ways[1 << d][d] = w;
    for (const u of range(512)) for (const last of range(9)) if (ways[u][last]) for (const d of moves(range(9).filter((x) => (u >> x) & 1), last)) ways[u | (1 << d)][d] += ways[u][last];
    return ways;
  }
  const size = (u) => range(9).filter((d) => (u >> d) & 1).length;
  /** FROM[početak][dužina]: koliko uzoraka te dužine počinje u toj tački. */
  const FROM = range(9).map((s) => { const w = table([[s, 1]]), out = Array(10).fill(0); w.forEach((row, u) => { out[size(u)] += sum(row); }); return out; });
  const ALL = range(10).map((k) => sum(FROM.map((row) => row[k])));
  const WAYS = table([[0, 4], [1, 4], [4, 1]]);
  const part = (row, m, n) => sum(row.slice(m, n + 1));
  const span = (m, n) => (m === n ? `dužine ${m}` : `dužine od ${m} do ${n}`);

  // ---------- crtanje ----------
  const GAP = 104, R = 26, PX = 344, H = 340;
  const cx = (d) => 66 + at(d)[1] * GAP, cy = (d) => 66 + at(d)[0] * GAP;
  /** Potez; kad prelazi preko tačke, linija se prekine na njenom obodu i malo pomeri, da se vidi i kad se vraća istim putem. */
  function line(key, a, b, o = {}) {
    const m = between(a, b), stops = m == null ? [a, b] : [a, m, b], len = Math.hypot(cx(b) - cx(a), cy(b) - cy(a)), ux = (cx(b) - cx(a)) / len, uy = (cy(b) - cy(a)) / len, s = m == null ? 0 : 7;
    return stops.slice(1).map((d, i) => { const p = stops[i], last = d === b; return mark.link(`${key}_${i}`, cx(p) + ux * (R + 2) - uy * s, cy(p) + uy * (R + 2) + ux * s, cx(d) - ux * (R + 3) - uy * s, cy(d) - uy * (R + 3) + ux * s, { state: "seen", arrow: last, ...o }); });
  }
  const board = (look = () => "idle") => range(9).map((d) => mark.cell("d" + d, cx(d) - R, cy(d) - R, 2 * R, 2 * R, d + 1, { round: true, size: 20, state: look(d) }));
  const drawPath = (path, state) => path.slice(1).flatMap((d, i) => line(`p${i}`, path[i], d, { state }));
  const pathLook = (path) => (d) => (d === path.at(-1) ? "active" : path.includes(d) ? "seen" : "idle");
  const say = (key, y, t, o = {}) => mark.text(key, PX, y, t, { cls: "label", size: 15, ...o });
  const big = (y, t) => mark.text("big", PX, y, t, { cls: "strong", size: 20 });
  /** Broj uzoraka po dužini, jedan red po dužini. */
  const lengths = (title, value, look, x = PX) => [mark.text("lt", x, 26, title, { cls: "label", size: 14 }), ...range(9).flatMap((i) => [mark.text("ln" + i, x + 74, 56 + i * 32, `dužina ${i + 1}`, { anchor: "end", cls: "label", size: 14 }), mark.cell("lv" + i, x + 88, 38 + i * 32, 100, 27, value(i + 1) == null ? "" : num(value(i + 1)), { size: 15, state: look(i + 1) })])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko puteva kroz devet tačaka", height: H, fromLeft: true,
    lead: "Devet tačaka stoji u mreži 3 × 3. Uzorak ih spaja jednu za drugom, svaku najviše jednom. Treba prebrojati sve uzorke koji imaju bar m, a najviše n tačaka.",
    frames({ m, n }) {
      const total = part(ALL, m, n);
      return [
        { path: [], lines: ["9 tačaka, brojevi služe samo za čitanje"], say: `Uzorak je <b>niz različitih tačaka</b>. Redosled je važan: 1 → 2 i 2 → 1 su dva uzorka. Traže se oni ${span(m, n)}.` },
        { path: [0, 1, 4, 8], title: "1 → 2 → 5 → 9", lines: ["4 tačke, dužina je 4"], say: "Ovo je jedan uzorak dužine 4. Dužina je broj tačaka, a ne broj poteza." },
        { path: [0], bad: [0, 2], title: "1 → 3 ne može", lines: ["tačka 2 je na putu, i slobodna je"], say: "Pravilo koje pravi zadatak: od 1 do 3 prava linija prelazi <b>tačno preko tačke 2</b>. Ona još nije upotrebljena, pa potez nije dozvoljen." },
        { path: [1, 0, 2], title: "2 → 1 → 3 može", lines: ["tačka 2 je na putu, ali je već upotrebljena"], say: "Isti potez od 1 do 3, ali je tačka 2 ovog puta već u uzorku. Preko upotrebljene tačke sme da se pređe. Zato o potezu ne odlučuju samo dva kraja, nego i sve što je nacrtano pre njega." },
        { path: [0, 5, 6], title: "1 → 6 → 7 može", lines: ["linija prolazi između tačaka"], say: "Od 1 do 6 linija prođe <b>između</b> tačaka 2 i 5, a ni preko jedne. Takav potez je uvek dozvoljen. Isto važi i za 6 → 7. Smeta samo tačka koja je tačno na sredini poteza." },
        { path: [], table: true, answer: total, say: `Za svaku dužinu postoji određen broj uzoraka. Za m = ${m} i n = ${n} ${m === n ? "uzima se jedan red" : "sabiraju se istaknuti redovi"}: <b>${num(total)}</b>. Dužine 8 i 9 imaju isto uzoraka. Kad je upotrebljeno osam tačaka, deveta je jedina preostala, a na putu do nje više ništa ne smeta.` },
      ];
    },
    draw(f, { m, n }) {
      const hit = f.bad ? between(...f.bad) : null;
      const out = [...board((d) => (d === hit ? "compare" : f.bad?.[1] === d ? "ghost" : pathLook(f.path)(d))), ...drawPath(f.path, "active"), ...(f.bad ? line("bad", ...f.bad, { state: "compare" }) : [])];
      if (f.table) return [...out, ...lengths("uzoraka svake dužine", (k) => ALL[k], (k) => (k >= m && k <= n ? "found" : "idle")), mark.text("ts", PX + 220, 170, `zbir: ${num(f.answer)}`, { cls: "strong", size: 18 })];
      return [...out, ...(f.title ? [big(70, f.title)] : []), ...f.lines.map((t, i) => say("t" + i, 104 + i * 26, t))];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dati su m i n, oba od 1 do 9. Uzorak se crta u jednom potezu, od tačke do tačke. Vraća se broj uzoraka koji imaju najmanje m, a najviše n tačaka i poštuju dva pravila:</p>
        <ul><li>nijedna tačka se ne koristi dvaput;</li>
        <li>ako prava linija između dve uzastopne tačke prelazi preko sredine treće, ta treća mora da je već upotrebljena.</li></ul>
        <p>Za m = n = 1 odgovor je 9. Za m = 1 i n = 2 je 65: devet uzoraka od jedne tačke i 56 od dve.</p>`],
      ["Koji potezi imaju tačku na putu", `
        <p>Samo oni između dva kraja neke linije od tri tačke. Takvih linija je osam: tri reda, tri kolone i dve dijagonale. Sve ostale linije prolaze između tačaka.</p>
        <table><thead><tr><th>linija</th><th>krajevi</th><th>na putu</th></tr></thead><tbody>
        <tr><td>redovi</td><td>1 i 3, 4 i 6, 7 i 9</td><td>2, 5, 8</td></tr>
        <tr><td>kolone</td><td>1 i 7, 2 i 8, 3 i 9</td><td>4, 5, 6</td></tr>
        <tr><td>dijagonale</td><td>1 i 9, 3 i 7</td><td>5</td></tr></tbody></table>
        <p>Provera sa 56: od dve različite tačke može da se napravi 9 · 8 = 72 niza. Osam linija u dva smera daje 16 zabranjenih, a 72 − 16 = 56.</p>`],
      ["Kako se sredina prepozna računom", `
        <p>Tačka ima red i kolonu od 0 do 2. Sredina poteza je prosek redova i prosek kolona. Ona je tačka mreže samo kad su <b>oba</b> proseka celi brojevi, to jest kad su oba zbira parna.</p>
        <ul><li>1 je (0, 0), 3 je (0, 2): zbirovi su 0 i 2, sredina je (0, 1), dakle tačka 2.</li>
        <li>1 je (0, 0), 6 je (1, 2): zbir redova je 1, pa sredina nije tačka.</li>
        <li>1 je (0, 0), 2 je (0, 1): zbir kolona je 1. Susedi zato nikad nemaju nikog između.</li></ul>`],
      ["Zašto nema proste formule", `
        <p>Bez drugog pravila bi uzoraka dužine k bilo 9 · 8 · 7 · ..., po jedan činilac manje za svaku tačku. Drugo pravilo to kvari, jer broj dozvoljenih nastavaka zavisi od toga koje su tačke potrošene i gde se stoji. Zato se broji pretragom ili po stanjima.</p>`],
      ["Tri rešenja", `
        <ol><li>Nacrtaj svaki uzorak, tačku po tačku.</li>
        <li>Isto, ali samo iz tri početka, jer su uglovi međusobno isti, a tako i ivice.</li>
        <li>Broji stanja, a ne uzorke: skup upotrebljenih tačaka i poslednja tačka.</li></ol>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  const HEAD = 15;
  const back = {
    id: "vracanje", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking"], title: "Nacrtaj svaki, i prebroj", height: H, fromLeft: true,
    time: "O(k · k!)", space: "O(k)",
    lead: "Od poslednje tačke se proba svaka slobodna. Ako potez ne preskače slobodnu tačku, ona se doda i nastavlja se odatle. Kad se svi nastavci prebroje, tačka se oslobodi.",
    pro: "Pravila zadatka se čitaju pravo iz koda", con: "Svaki uzorak se zaista prođe: do 389.497 poziva",
    why: [["Prednost", "Najlakše se napiše tačno, i odmah može i da ispiše uzorke, a ne samo da ih prebroji."], ["Mana", "Iste nastavke broji iznova za svaki redosled kojim se do njih stiglo."]],
    frames({ m, n }) {
      const f = [], path = [];
      let calls = 0, found = 0;
      const tell = (o) => f.push({ path: [...path], calls, found, ...o });
      const enter = () => { calls++; if (path.length >= m) found++; };
      const counted = () => (path.length >= m ? "Dužina je u traženim granicama, pa se broji." : `Kraći je od ${m}, pa se ne broji, ali se nastavlja.`);
      const COUNT = "let mut total = i32::from(length >= m);", PUT = "used[next] = true;", SKIP = "continue; // preskočila bi slobodnu tačku", FIRST = "used[first] = true;";
      let explained = 0, full = false;
      // Pravi redosled poziva iz tačke 1, prekinut posle HEAD kadrova.
      const go = (last) => {
        for (const next of range(9)) {
          if (f.length >= HEAD) return;
          if (path.includes(next)) continue;
          const stop = blocker(path, last, next);
          if (stop != null) { tell({ bad: [last, next], hl: [SKIP], say: explained++ ? `${last + 1} → ${next + 1}: na putu je ${stop + 1}, slobodna. Preskače se.` : `Potez ${last + 1} → ${next + 1} prelazi preko tačke ${stop + 1}, a ona nije upotrebljena. Ta grana se odbacuje pre nego što počne.` }); continue; }
          path.push(next); enter();
          const end = path.length === n;
          tell({ hl: [PUT, COUNT], say: `${name(path)}. ${f.length < 4 ? counted() : path.length >= m ? "Broji se." : "Još je prekratak."}${end && !full ? ` Dostignuto je n = ${n}, pa se odavde ne ide dalje. Tačka ${next + 1} se oslobađa i proba se sledeća.` : ""}` });
          if (end) full = true; else go(next);
          path.pop();
        }
      };
      path.push(0); enter();
      tell({ hl: [FIRST], say: `Prvi početak je tačka 1. ${counted()}` });
      if (n > 1) go(0);
      const done = (s) => { calls = sum(range(s + 1).map((d) => part(FROM[d], 1, n))); found = sum(range(s + 1).map((d) => part(FROM[d], m, n))); path.length = 0; path.push(s); };
      done(0); tell({ whole: 0, hl: ["total += count(first, 1, m, n, &mut used);"], say: `${n > 2 ? "(Preskočen je ostatak iste pretrage.) " : ""}Sve što počinje tačkom 1 je prebrojano: ${patterns(part(FROM[0], m, n))}.` });
      if (n >= 3) {
        path.length = 0;
        for (const d of [1, 0, 2]) { path.push(d); enter(); tell({ hl: path.length === 1 ? [FIRST] : [PUT, COUNT], say: path.length === 1 ? "Drugi početak je tačka 2." : path.length === 2 ? `${name(path)}. Sada je tačka 2 upotrebljena, a stoji se u tački 1.` : `${name(path)}. Potez 1 → 3 je malopre bio zabranjen, a sada prolazi: <b>tačka 2 je već u uzorku</b>. Zato provera gleda <code>used</code>, a ne samo dva kraja.` }); }
      }
      for (const s of range(9).slice(1)) { done(s); tell({ whole: s, hl: ["for first in 0..9 {"], say: `Početak ${s + 1}: ${patterns(part(FROM[s], m, n))}.${s === 2 ? " Isto kao za početak 1. To nije slučajno." : s === 4 && n > 1 ? " Iz sredine ih je najviše, jer od nje nijedan potez nema prepreku." : ""}` }); }
      path.length = 0;
      tell({ end: true, answer: found, hl: ["pub fn number_of_patterns"], say: `Ukupno <b>${num(found)}</b>, posle ${times(calls, "poziva", "poziva", "poziva")}. Svaki uzorak do dužine ${n} je dobio svoj poziv.` });
      return f;
    },
    draw(f, { m, n }) {
      const stop = f.bad ? between(...f.bad) : null;
      const look = (d) => (f.end ? "seen" : f.whole != null ? (d === f.whole ? "found" : d < f.whole ? "seen" : "idle") : d === stop ? "compare" : f.bad?.[1] === d ? "ghost" : pathLook(f.path)(d));
      return [...board(look), ...(f.whole == null ? drawPath(f.path, "seen") : []), ...(f.bad ? line("bad", ...f.bad, { state: "compare" }) : []),
        say("a", 40, f.end ? "svi počeci su gotovi" : f.whole != null ? "gotov početak" : f.bad ? "probani potez" : "uzorak"),
        ...(f.end ? [] : [big(70, f.whole != null ? String(f.whole + 1) : f.bad ? `${f.bad[0] + 1} → ${f.bad[1] + 1}` : f.path.length > 6 ? `${name(f.path.slice(0, 2))} → … → ${name(f.path.slice(-3))}` : name(f.path))]),
        ...(f.whole == null && !f.end ? [say("len", 98, `dužina ${f.path.length}, a traži se ${m === n ? m : `od ${m} do ${n}`}`)] : []),
        say("c", 180, "poziva do sada"), mark.cell("cv", PX, 190, 130, 34, num(f.calls), { size: 17, state: "idle" }),
        mark.text("g", PX + 190, 180, "nađeno uzoraka", { cls: "label", size: 15 }), mark.cell("gv", PX + 190, 190, 130, 34, num(f.found), { size: 17, state: f.end ? "found" : "idle" })];
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("vracanje-unazad", "vraćanje unazad")}: izaberi, nastavi, poništi. Izbor je sledeća tačka, a jedino što se pamti je koje su tačke upotrebljene i gde se stoji.</p>
        <p>Funkcija <code>count</code> vraća broj ispravnih uzoraka koji <b>počinju</b> onim što je već nacrtano. U njih spada i sam nacrtani deo, ako ima bar m tačaka.</p>`],
      ["Zašto je tačno", `
        <p>Svaki uzorak je niz tačaka, pa do njega vodi tačno jedan put u pretrazi: prva tačka, druga, treća. Zato se broji jednom. Potez se odbacuje samo kad krši pravilo, a prekršaj se kasnije ne može ispraviti: ono što je preskočeno u tom trenutku nije bilo upotrebljeno.</p>`],
      ["Zašto se kraći uzorci ne preskaču", `
        <p>Donja granica m ne štedi ništa. Da bi se stiglo do uzorka dužine 4, mora da se prođe kroz onaj dužine 3. Zato se m koristi samo pri brojanju, a petlju zaustavlja jedino n.</p>`],
      ["Provera sredine", `
        <p>Uslov „oba zbira parna“ je u kodu napisan kao „ista parnost“: dva broja imaju paran zbir baš kad su oba parna ili oba neparna. Kad je ispunjen, broj srednje tačke je prosek brojeva krajeva. Za 0 i 2 je to 1, za 2 i 6 je 4.</p>
        <p>Česta greška je da se gleda samo razlika brojeva. Tačke 2 i 4 (na slici 3 i 5) imaju razliku 2, kao 0 i 2, ali između njih nema ničega.</p>`],
      ["Složenost", `
        <p>Neka je k broj tačaka, ovde 9. <b>Vreme, O(k · k!)</b>: nizova različitih tačaka ima najviše k! · (1 + 1/1! + 1/2! + ...), dakle manje od 3 · k!. Za svaki petlja pogleda svih k tačaka.</p>
        <p>Bez pravila o preskakanju bi za n = 9 bilo 986.409 nizova. Pravilo ostavi 389.497. <b>Memorija, O(k)</b>, za rekurziju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>then_some</code> od uslova pravi <code>Option</code>: vrednost ako važi, inače <code>None</code>.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_some_and")} spaja dva pitanja: ima li tačke na putu, i da li je slobodna.</li>
        <li><code>i32::from(length >= m)</code> je 1 ili 0, pa brojanje ne traži poseban <code>if</code>.</li></ul>`],
    ],
  };

  // ---------- 2. simetrija ----------
  const turn = (d) => { const [r, c] = at(d); return c * 3 + 2 - r; };
  const KIND = [{ start: 0, label: "iz ugla", who: "ugla", twins: [2, 6, 8], times: 4 }, { start: 1, label: "sa ivice", who: "ivice", twins: [3, 5, 7], times: 4 }, { start: 4, label: "iz sredine", who: "sredine", twins: [], times: 1 }];
  const group = (d) => (d === 4 ? "found" : d % 2 ? "compare" : "active");
  const symmetry = {
    id: "simetrija", tab: "2. Simetrija", name: "Simetrija", file: "symmetry", technique: ["Backtracking", "Bitmask", "Symmetry"], title: "Tri početka umesto devet", height: H, fromLeft: true,
    time: "O(k · k!)", space: "O(k)",
    lead: "Kad se mreža okrene za četvrtinu kruga, ispravan uzorak ostaje ispravan. Zato iz svakog ugla kreće isti broj uzoraka, a tako i sa svake ivice. Dovoljno je prebrojati tri početka.",
    pro: "Skoro tri puta manje poziva, uz jedan red računa; najbrže za kratke uzorke", con: "I dalje prolazi kroz svaki uzorak iz ta tri početka",
    why: [["Prednost", "Za n do 3 je brže i od brojanja po stanjima, jer nema tabelu koju mora da pripremi."], ["Mana", "Menja se samo množilac, a ne rast."]],
    frames({ m, n }) {
      const f = [], cols = [0, 0, 0], P = [0, 1, 5];
      const tell = (o) => f.push({ cols: [...cols], ...o });
      tell({ groups: true, hl: ["4 * corner + 4 * edge + center"], say: "Po položaju postoje samo tri vrste tačaka: četiri <b>ugla</b>, četiri <b>ivice</b> i jedna <b>sredina</b>." });
      let p = P;
      tell({ path: p, title: name(p), hl: ["let corner = starting_at(0);"], say: `Uzmimo uzorak ${name(p)}, koji kreće iz ugla 1.` });
      for (const i of range(3)) { p = p.map(turn); tell({ path: p, title: name(p), hl: ["let corner = starting_at(0);"], say: i === 0 ? `Mreža okrenuta za četvrtinu kruga: isti oblik je sada ${name(p)}, iz ugla 3. Redovi i kolone su zamenili mesta, ali je sredina svake linije ostala sredina. Zato je i okrenut uzorak ispravan.` : i === 1 ? `Još jednom: ${name(p)}, iz ugla 9.` : `I iz ugla 7: ${name(p)}. Svaki uzorak iz ugla 1 ima po jednog dvojnika u ostala tri ugla. Isto važi za četiri ivice.` }); }
      KIND.forEach((k, i) => {
        const line = ["let corner = starting_at(0);", "let edge = starting_at(1);", "let center = starting_at(4);"][i];
        if (n > 1) tell({ from: k.start, hl: ["used & bit == 0 && rules.over[last][next] & !used == 0"], say: i === 0 ? `Iz ugla 1 prvi potez može na ${join(moves([0], 0).map((d) => d + 1))}. Do ${join(stopped([0], 0).map((d) => d + 1))} je na putu slobodna tačka. Provera su dve operacije nad bitovima: da li je cilj upotrebljen, i da li je na putu neko ko nije.` : i === 1 ? `Sa ivice 2 je otvoreno sedam poteza. Zabranjen je samo onaj do 8, preko sredine.` : "Iz sredine je svih osam poteza slobodno. Ona nije kraj nijedne linije, pa nema šta da preskoči." });
        cols[i] = n;
        tell({ from: k.start, only: true, hl: [line], say: `Pretraga ${k.label}: ${patterns(part(FROM[k.start], m, n))} ${span(m, n)}. ${k.times === 4 ? `Računa se jednom, a vredi četiri puta: i za ${join(k.twins.map((d) => d + 1))}.` : "Sredina je jedna, pa se ne množi."}` });
      });
      const [a, b, c] = KIND.map((k) => part(FROM[k.start], m, n)), total = 4 * a + 4 * b + c, calls = sum(KIND.map((k) => part(FROM[k.start], 1, n)));
      tell({ groups: true, end: true, answer: total, hl: ["4 * corner + 4 * edge + center"], say: `4 · ${num(a)} + 4 · ${num(b)} + ${num(c)} = <b>${num(total)}</b>. Poziva je bilo ${num(calls)}, umesto ${num(part(ALL, 1, n))}.` });
      return f;
    },
    draw(f, { m, n }) {
      const open = f.from == null || f.only ? [] : moves([f.from], f.from), shut = f.from == null || f.only ? [] : stopped([f.from], f.from), hit = shut.map((d) => between(f.from, d));
      const twins = f.only ? KIND.find((k) => k.start === f.from).twins : [];
      const look = (d) => (f.groups ? group(d) : f.path ? pathLook(f.path)(d) : d === f.from ? "active" : twins.includes(d) ? "seen" : shut.includes(d) ? "ghost" : "idle");
      const out = [...board(look), ...(f.path ? drawPath(f.path, "active") : []), ...open.flatMap((d) => line("o" + d, f.from, d, { state: "seen" })), ...shut.flatMap((d) => line("x" + d, f.from, d, { state: "compare" }).slice(0, 1))];
      if (hit.length) out.push(mark.text("key", 40, 330, `kratka linija: na putu ${plural(hit.length, "stoji", "stoje", "stoji")} ${join(hit.map((d) => d + 1))}`, { cls: "label", size: 13 }));
      if (f.path) return [...out, say("a", 40, "isti oblik, okrenut"), big(70, f.title)];
      const X = [PX + 26, PX + 122, PX + 218], TX = PX + 314, W = 92, live = (k) => k >= m && k <= n;
      out.push(...KIND.map((k, i) => mark.text("h" + i, X[i] + W / 2, 24, k.label, { anchor: "middle", cls: "label", size: 13 })), mark.text("ht", TX + W / 2, 24, "4 · u + 4 · i + s", { anchor: "middle", cls: "label", size: 12 }));
      for (const j of range(9)) {
        out.push(mark.text("l" + j, PX + 14, 49 + j * 29, j + 1, { anchor: "end", cls: "label", size: 14 }));
        KIND.forEach((k, i) => out.push(mark.cell(`c${i}_${j}`, X[i], 32 + j * 29, W, 25, j + 1 <= f.cols[i] ? num(FROM[k.start][j + 1]) : "", { size: 14, state: j + 1 > n ? "ghost" : f.only && f.from === k.start && live(j + 1) ? "active" : j + 1 <= f.cols[i] ? "seen" : "idle" })));
        out.push(mark.cell("t" + j, TX, 32 + j * 29, W, 25, f.end && j + 1 <= n ? num(ALL[j + 1]) : "", { size: 14, state: f.end && live(j + 1) ? "found" : j + 1 > n ? "ghost" : "idle" }));
      }
      out.push(mark.text("foot", PX, 320, f.end ? `zbir od ${m} do ${n}: ${num(f.answer)}` : "redovi su dužine uzorka", { cls: f.end ? "strong" : "label", size: f.end ? 17 : 14 }));
      return out;
    },
    article: [
      ["Ideja", `
        <p>${concept("simetrija", "Simetrija")} kaže: ako promena čuva pravila, a može da se vrati nazad, onda i broj rešenja ostaje isti. Ovde je promena okretanje mreže za četvrtinu kruga. Ono ugao 1 prevodi u 3, pa u 9, pa u 7, i nazad u 1.</p>`],
      ["Zašto je okrenut uzorak ispravan", `
        <p>Postoje dva pravila, i oba prežive okretanje:</p>
        <ul><li>Različite tačke posle okretanja ostaju različite.</li>
        <li>Prava linija ostaje prava, a njena sredina ostaje sredina. Ako je na putu bila tačka 2, posle okretanja je na putu tačka u koju je 2 prešla. A ona je upotrebljena baš ako je i tačka 2 bila.</li></ul>
        <p>Pošto okretanje može da se vrati, uzorci iz ugla 1 i uzorci iz ugla 3 su upareni jedan na jedan.</p>`],
      ["Zašto ovde nema zamke sa duplim brojanjem", `
        <p>Kod simetrije se često pogreši na rešenju koje je samo sebi par. Ovde to ne može da se desi, jer se množi po <b>prvoj tački</b>. Uzorak iz ugla 1 i njegov dvojnik iz ugla 3 imaju različit početak, pa su sigurno dva različita uzorka. Sredina okretanjem ostaje na mestu, i zato se ona ne množi.</p>
        <p>Srodan primer gde o tome mora da se misli je <a href="../leetcode_0052_n_queens_2/index.html#ogledalo">N-Queens II</a>.</p>`],
      ["Skup kao broj", `
        <p>Upotrebljene tačke su ${concept("bitmaska", "bitmaska")}: bit d je 1 ako je tačka d upotrebljena. Tabela <code>over</code> za svaki par tačaka čuva bit one koja je na putu, ili 0. Izraz <code>over &amp; !used</code> je tada „na putu je, a nije upotrebljena“. Kad nikog nema na putu, to je 0 bez ikakvog posebnog slučaja.</p>
        <p>Pošto se maska prosleđuje kao vrednost, nema ni oslobađanja tačke posle povratka: pozivalac i dalje ima svoju.</p>`],
      ["Složenost", `
        <p>Red veličine je isti, <b>O(k · k!)</b>. Za n = 9 poziva je 145.597 umesto 389.497, dakle 2,7 puta manje. Nije 9 : 3, jer iz sredine kreće najviše uzoraka, a ona se ne štedi. <b>Memorija, O(k)</b>, za rekurziju.</p>`],
      ["Može i dalje, ali nije vredno", `
        <p>Uzorci iz ugla 1 mogu da se prepolove još jednom, ogledalom preko dijagonale 1–5–9. Tada uzorak može da bude sam sebi par (1 → 5 → 9), pa se takvi broje posebno. Kod postaje duži, a dobitak je najviše još dvostruk. Sledeće rešenje dobija mnogo više.</p>`],
    ],
  };

  // ---------- 3. stanja ----------
  const states = {
    id: "stanja", tab: "3. Skup i poslednja tačka", name: "Skup i poslednja tačka", file: "subset_dp", best: true, technique: ["Bitmask", "Bitmask DP", "Gosper's hack", "Symmetry"], title: "Nije važno kojim se redom stiglo", height: H, fromLeft: true,
    time: "O(k² · 2ᵏ)", space: "O(k · 2ᵏ)",
    lead: "Kako uzorak može da se nastavi zavisi samo od dve stvari: koje su tačke upotrebljene i u kojoj se stoji. Svi uzorci kod kojih je to isto broje se zajedno, kao jedan broj.",
    pro: "Za n = 9 najviše 2.304 stanja umesto 389.497 uzoraka", con: "Tabela od 512 redova mora da se pripremi i kad je n malo",
    why: [["Zašto je izabrano", "Jedino ne raste kao faktorijel, i ubedljivo je najbrže za duge uzorke."], ["Gde gubi", "Za n do 3 je simetrija brža, jer uzoraka ima manje nego redova u tabeli."]],
    frames({ m, n }) {
      const f = [];
      let total = 0;
      const STEP = "ways[used | 1 << next][next] += count;", ADD = "total += ways[used].iter().sum::<i32>();", SEED = ["ways[1 << 0][0] = 4;", "ways[1 << 1][1] = 4;", "ways[1 << 4][4] = 1;"];
      const tell = (o) => f.push({ total, ...o });
      tell({ used: [0], last: null, hl: ["let mut ways = [[0_i32; 9]; ALL + 1];"], say: "Za svaki skup tačaka postoji red od devet brojeva. Broj na mestu t kaže koliko uzoraka koristi <b>baš taj skup</b> i završava se u tački t. Skup je zapisan kao devet bitova. Tabela je na početku prazna." });
      [0, 1, 4].forEach((s, i) => tell({ used: [s], last: s, row: true, hl: [SEED[i], ...(n > 1 ? [STEP] : [])], say: `${i === 0 ? "Uzorak od jedne tačke iz ugla upisuje se kao <b>4</b>, a ne kao 1: vredi i za ostala tri ugla." : i === 1 ? "Ivica 2 takođe vredi 4." : "Sredina vredi 1."} ${n > 1 ? `${i === 0 ? "Svaka strelica je dozvoljen potez, i svaka taj broj prenosi u veći skup." : `Njen broj ide na ${times(moves([s], s).length, "stranu", "strane", "strana")}.`}` : "Pošto je n = 1, dalje se ne ide."}` }));
      const close = (k, text) => { if (k >= m) total += ALL[k]; tell({ layer: k, hl: k >= m ? [ADD] : ["if length >= m {"], say: text }); };
      close(1, `Dužina 1 je gotova: 4 + 4 + 1 = 9.${m > 1 ? ` Kraća je od m = ${m}, pa ne ulazi u zbir, ali je bila potrebna za dalje.` : " Ulazi u zbir."}`);
      if (n >= 2) {
        const on = n >= 3;
        tell({ used: [0, 1], last: 0, row: true, stay: !on, hl: on ? [STEP] : ["if count == 0 || length == n {"], say: `Skup ${set([0, 1])} sa krajem u 1. Vrednost 4 je stigla od uzorka 2 → 1. ${on ? "Odavde sme i na 3, jer je tačka 2 u skupu. <b>Skup je dovoljan za tu odluku</b>, redosled nije potreban." : `Dužina je već n = ${n}, pa se ne nastavlja.`}` });
        tell({ used: [0, 1], last: 1, row: true, stay: !on, hl: ["let count = ways[used][last];"], say: `Isti skup, ali kraj je u 2: uzorak 1 → 2. ${on ? "To je posebno stanje, jer su odavde dozvoljeni drugi potezi. Do 8 se ne može, tačka 5 je slobodna." : "Drugi uzorak, pa i drugo mesto u redu."}` });
        tell({ used: [0, 2], last: null, row: true, hl: ["used = up | ((used ^ up) >> (low.trailing_zeros() + 2));"], say: `Sledeći broj sa dve jedinice je skup ${set([0, 2])}. U njemu su sve nule: 1 → 3 i 3 → 1 preskaču slobodnu tačku 2. Takvo stanje nema šta da prenese.` });
        close(2, `Kad se prođu svi skupovi od dve tačke, njihovi brojevi daju ${num(ALL[2])}.${2 >= m ? " Ulaze u zbir." : " I to je kraće od m."}`);
      }
      if (n >= 3) {
        tell({ used: [0, 1, 4], last: 4, merge: true, row: true, hl: [STEP], say: "Ovde se vidi ušteda. U skup {1, 2, 5} sa krajem u 5 stižu <b>dva</b> uzorka: 1 → 2 → 5 i 2 → 1 → 5. Svaki nosi 4, pa na tom mestu piše 8. Sve što sledi je za oba isto, i računa se jednom." });
        for (const k of range(n + 1).slice(3)) { const sets = WAYS.filter((_, u) => size(u) === k).length; close(k, `Dužina ${k}: ${times(sets, "skup", "skupa", "skupova")}, a zbir svih brojeva u ${sets === 1 ? "njemu" : "njima"} je ${num(ALL[k])}.${k === 3 ? " Skupovi se obilaze po veličini, pa je svaki broj konačan pre nego što se pročita." : k === 9 ? " To su sve tačke, a brojeva je devet, po jedan za svaki kraj." : ""}`); }
      }
      tell({ layer: n, end: true, answer: total, hl: ["pub fn number_of_patterns"], say: `Zbir za ${m === n ? `dužinu ${m}` : span(m, n)} je <b>${num(total)}</b>. Nijedan uzorak nije nacrtan do kraja, a prebrojani su svi.` });
      return f;
    },
    draw(f, { m, n }) {
      if (f.layer) return [...board(() => (f.end ? "seen" : "idle")), ...lengths("zbir po dužini", (k) => (k <= f.layer ? ALL[k] : null), (k) => (k > n ? "ghost" : k > f.layer ? "idle" : f.end ? (k >= m ? "found" : "seen") : k === f.layer ? "active" : "seen")), mark.text("tl", PX + 220, 150, "total", { cls: "label", size: 15 }), mark.cell("tv", PX + 220, 160, 130, 36, num(f.total), { size: 17, state: f.end ? "found" : "idle" })];
      const go = f.last != null && !f.stay && !f.merge && n > 1, open = go ? moves(f.used, f.last) : [], shut = go ? stopped(f.used, f.last) : [], values = WAYS[maskOf(f.used)];
      const look = (d) => (d === f.last ? "active" : f.row && f.used.includes(d) ? "seen" : shut.includes(d) ? "ghost" : "idle"), CW = 44;
      const strip = (key, y, title, text, state, sub) => [say(key + "_", y - 8, title, { size: 14 }), ...range(9).map((i) => mark.cell(key + i, PX + i * CW, y, CW - 4, 32, text(i), { size: 16, state: state(i), sub: sub(i) }))];
      return [...board(look), ...open.flatMap((d) => line("o" + d, f.last, d, { state: "seen" })), ...shut.flatMap((d) => line("x" + d, f.last, d, { state: "compare" }).slice(0, 1)),
        ...(f.merge ? [...line("m0", 0, 1, { state: "seen", arrow: false }), ...line("m1", 1, 4, { state: "active" }), ...line("m2", 0, 4, { state: "compare" })] : []),
        ...strip("b", 54, f.row ? `used: skup ${set(f.used)} kao devet bitova` : "used: skup kao devet bitova", (i) => (f.row && f.used.includes(8 - i) ? 1 : 0), (i) => (f.row && f.used.includes(8 - i) ? "seen" : "ghost"), (i) => 9 - i),
        ...strip("w", 156, "ways[used]: brojevi po poslednjoj tački", (i) => (f.row ? values[i] : 0), (i) => (f.row && i === f.last ? "active" : f.row && values[i] ? "seen" : "ghost"), (i) => i + 1),
        ...(f.merge ? [say("e1", 246, "1 → 2 → 5 nosi 4"), say("e2", 270, "2 → 1 → 5 nosi 4"), say("e3", 296, "zajedno 8", { cls: "strong", size: 17 })] : open.length ? [say("e1", 246, `broj ${values[f.last]} ide na: ${open.map((d) => d + 1).join(", ")}`), ...(shut.length ? [say("e2", 270, `ne može na: ${shut.map((d) => d + 1).join(", ")}`)] : [])] : [])];
    },
    article: [
      ["Ideja", `
        <p>Vraćanje unazad posle 1 → 2 → 5 i posle 2 → 1 → 5 radi potpuno isti posao: iste su tačke slobodne, stoji se na istom mestu, i ista su preskakanja dozvoljena. Kako se do tog stanja stiglo više nije važno. Zato je dovoljno znati <b>koliko</b> uzoraka je u njemu.</p>
        <p>Stanje je par (skup, poslednja tačka). Skupova ima 2⁹ = 512, a poslednja tačka mora da bude u skupu, pa je stanja najviše 9 · 2⁸ = 2.304. To je ${concept("dp-nad-podskupovima", "dinamičko programiranje nad podskupovima")}.</p>`],
      ["Zašto oba dela stanja moraju da ostanu", `
        <ul><li><b>Bez poslednje tačke</b> ne zna se odakle kreće sledeći potez, pa ni koga preskače.</li>
        <li><b>Bez skupa</b>, samo sa dužinom, ne zna se ko je slobodan, a ni preko koga sme da se pređe.</li>
        <li><b>Redosled</b> ostalih tačaka se nigde ne pita, i zato sme da se zaboravi.</li></ul>`],
      ["Kojim redom se popunjava", `
        <p>Svaki potez dodaje jednu tačku, pa broj iz skupa veličine 3 ide samo u skupove veličine 4. Zato se skupovi obilaze po veličini: kad se čita red, u njega je već stiglo sve.</p>
        <p>Obilazak svih skupova iste veličine radi ${concept("gosperov-postupak", "Gosperov postupak")}, prikazan u zadatku <a href="../leetcode_0077_combinations/index.html#gosper">Combinations</a>: iz jednog broja, bez petlje, dobija sledeći veći sa istim brojem jedinica. Mogle su da se obiđu i sve maske od 1 do 511, i to bi bilo tačno, jer dodavanje bita povećava broj. Ali za malo n bi se prolazilo kroz stotine nepotrebnih.</p>`],
      ["Simetrija kao početna vrednost", `
        <p>Prethodno rešenje na kraju množi sa četiri. Ovde se množi na početku: uzorak iz ugla 1 se upiše kao 4. Svaki njegov nastavak zatim nosi istu četvorku, pa je i zbir na kraju isti. Devet početaka je tako zamenjeno sa tri, bez ijednog reda više.</p>
        <p>Posledica je da broj na jednom mestu tabele više ne govori koliko uzoraka ima baš taj skup. Tačni su zbirovi po dužini, a samo oni su potrebni.</p>`],
      ["Složenost", `
        <p>Neka je k broj tačaka. <b>Vreme, O(k² · 2ᵏ)</b>: 2ᵏ skupova, k završetaka i do k nastavaka. Za k = 9 je to najviše 41.472 koraka, a stvarnih prenosa je za n = 9 samo 5.502. <b>Memorija, O(k · 2ᵏ)</b>: 512 · 9 brojeva od četiri bajta, oko 18 KB na stack-u.</p>
        <p>Razlika bi na većoj mreži bila još veća. Za 16 tačaka je k² · 2ᵏ oko 17 miliona, a 16! oko 21 bilion.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1 &lt;&lt; next</code> ima prednost ispred <code>|</code>, pa <code>used | 1 &lt;&lt; next</code> ne traži zagrade.</li>
        <li><code>free &amp;= free - 1</code> gasi najnižu jedinicu, a ${concept("trailing-zeros-i-count-ones", "trailing_zeros")} kaže koja je to bila. Tako se obilaze samo slobodne tačke.</li>
        <li><code>sum::&lt;i32&gt;()</code> mora da navede tip, jer <code>+=</code> prima i broj i vezu ka broju.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 351, title: "Android Unlock Patterns", difficulty: "Srednje", url: "https://leetcode.com/problems/android-unlock-patterns/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: brojanje uzoraka na maloj mreži je zagonetka; stanje „skup obavljenog i poslednje mesto“ vredi za obilazak više mesta, ali tamo se traži najjeftiniji put, a ne broj puteva",
      summary: "Koliko uzoraka na mreži 3 × 3 spaja od m do n tačaka, a ne preskače nijednu slobodnu.",
      topics: ["Bit manipulation", "Dynamic programming", "Permutations", "Recursion"],
      techniques: ["Backtracking", "Bitmask", "Bitmask DP", "Gosper's hack", "Symmetry"],
      structures: ["Array", "Bitmask"],
      rust: ["Bit shifts", "const", "is_some_and and is_none_or", "sum and product", "trailing_zeros and count_ones", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "m", label: "m", size: 3 }, { id: "n", label: "n", size: 3 }],
      presets: [
        { label: "Dve ili tri tačke", values: { m: "2", n: "3" } },
        { label: "LeetCode 1: m = 1, n = 1", values: { m: "1", n: "1" } },
        { label: "LeetCode 2: m = 1, n = 2", values: { m: "1", n: "2" } },
        { label: "Od četiri do devet", values: { m: "4", n: "9" } },
        { label: "Samo sve tačke", values: { m: "9", n: "9" } },
      ],
      parse(v) {
        const [m, n] = ["m", "n"].map((k) => { if (!/^\s*[1-9]\s*$/.test(v[k])) throw new Error(`${k}: potreban je ceo broj od 1 do 9.`); return +v[k]; });
        if (m > n) throw new Error("m ne sme da bude veće od n: takvih uzoraka nema, pa je odgovor 0.");
        return { m, n };
      },
      random(rnd) { const a = 1 + Math.floor(rnd() * 9), b = 1 + Math.floor(rnd() * 9); return { m: Math.min(a, b), n: Math.max(a, b) }; },
      /** Nezavisno od scena: brojevi po dužini, iz grube sile u testovima (src/lib.rs). */
      valid: ({ m, n }, ans) => ans === sum([9, 56, 320, 1624, 7152, 26016, 72912, 140704, 140704].slice(m - 1, n)),
    },
    scenes: [task, back, symmetry, states],
    compare: {
      nLabel: "najveća dužina uzorka",
      race: [3, 5, 7, 9],
      layouts: [["all", "m = 1"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ulaz su samo dva broja, pa se isti poziv ponavlja, i procesor kratke pretrage može da nauči napamet. Donja granica m je uvek 1; ona ne menja količinu posla.",
      verdictTitle: "Izabrano: skup i poslednja tačka",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const s = at(9), names = { backtracking: "vraćanje unazad", symmetry: "simetrija" };
        const lost = bench.all.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.subset_dp * 0.97).map((k) => `n = ${r.n}: ${names[k]}, ${t(r[k])} prema ${t(r.subset_dp)}`));
        return `<p>Za n = 9 traje ${t(s.subset_dp)}. Jedino broji stanja, a ne uzorke, pa mu vreme od n = 7 skoro više ne raste.</p>
        <ul><li><b>Zašto ne simetrija:</b> za n = 9 traje ${t(s.symmetry)}, ${x(s.symmetry, s.subset_dp)} puta duže, jer prolazi kroz 145.597 uzoraka.</li>
        <li><b>Zašto ne vraćanje unazad:</b> ${t(s.backtracking)}, ${x(s.backtracking, s.subset_dp)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `na kratkim uzorcima, jer tabela od 18 KB mora da se napuni nulama pre prvog koraka. ${lost.join("; ")}.` : "u ovom merenju nigde."}</li></ul>
        <p>Izbor je po najgorem dozvoljenom slučaju. Tamo gde gubi, i samo traje najviše nekoliko mikrosekundi.</p>`;
      },
      article: [
        ["Šta se u kom rešenju broji", `
          <table><thead><tr><th>rešenje</th><th>jedinica posla</th><th>koliko ih je za n = 9</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>uzorak, bilo koji početak</td><td>389.497</td></tr>
          <tr><td>simetrija</td><td>uzorak iz jednog od tri početka</td><td>145.597</td></tr>
          <tr><td>skup i poslednja tačka</td><td>prenos broja iz stanja u stanje</td><td>5.502</td></tr></tbody></table>`],
        ["Dve različite uštede", `
          <p>Simetrija uklanja uzorke koji su <b>okrenuti</b> isti. Stanja spajaju uzorke koji imaju <b>istu budućnost</b>. To su nezavisne stvari, pa mogu i zajedno: izabrano rešenje koristi obe. Bez simetrije bi imalo 7.304 prenosa umesto 5.502.</p>`],
        ["Kad se stanja isplate", `
          <p>Kod <a href="../leetcode_0052_n_queens_2/index.html#pamcenje">N-Queens II</a> je pamćenje stanja izgubilo, jer se ona skoro nikad ne ponavljaju. Ovde se jedno stanje u proseku sretne više od sto puta. Razlika nije u postupku, nego u odnosu ta dva broja: koliko ima puteva, a koliko različitih stanja.</p>
          <p>Za n = 3 taj odnos je mali, pa pobeđuje simetrija. Tabela tu nema šta da uštedi.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela gotovih odgovora.</b> Broj uzoraka po dužini je devet stalnih brojeva, pa bi funkcija mogla samo da ih sabere. Bilo bi najbrže, ali te brojeve prvo mora da izračuna jedno od ovih rešenja.</li>
          <li><b>Rekurzija sa pamćenjem</b> (${concept("memoizacija", "memoizacija")}) nad istim stanjem. Ista ideja, drugi smer: računa broj nastavaka, a ne broj dolazaka.</li>
          <li><b>Svi nizovi, pa provera na kraju.</b> Pravi 986.409 nizova, od kojih više od polovine otpadne. Koristi se u testovima, kao nezavisna provera.</li>
          <li><b>Izbor postupka prema n.</b> Za n do 3 bi se pozvala simetrija, a inače stanja. Dobitak je manji od mikrosekunde, a kod bi bio dvostruko duži.</li></ul>`],
      ],
    },
  });
})();
