// Encode String with Shortest Length: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX = 18;

  // ---------- račun ----------
  const repeats = (p, u) => p.length % u === 0 && p.slice(u) === p.slice(0, p.length - u);
  const unitsOf = (p) => range((p.length >> 1) + 1).slice(1).filter((u) => repeats(p, u));
  /** E[i][j]: najkraći zapis dela s[i..j]; način je isti kao u DP po intervalima. */
  function solve(s) {
    const n = s.length, E = range(n + 1).map(() => Array(n + 1).fill(""));
    for (let len = 1; len <= n; len++) for (let i = 0; i + len <= n; i++) {
      const j = i + len, p = s.slice(i, j);
      let best = p;
      for (let c = i + 1; c < j; c++) if (E[i][c].length + E[c][j].length < best.length) best = E[i][c] + E[c][j];
      for (const u of unitsOf(p)) { const t = `${len / u}[${E[i][i + u]}]`; if (t.length < best.length) best = t; }
      E[i][j] = best;
    }
    return E;
  }
  /** Komadi najvišeg nivoa u zapisu: slovo ili ponavljanje, sa mestom u tekstu. */
  function piecesOf(text) {
    const out = [];
    let i = 0, at = 0;
    while (i < text.length) {
      if (/[a-z]/.test(text[i])) { out.push({ from: at, to: ++at, text: text[i++] }); continue; }
      const open = text.indexOf("[", i), times = +text.slice(i, open);
      let end = open, deep = 0;
      do { deep += text[end] === "[" ? 1 : text[end] === "]" ? -1 : 0; end++; } while (deep);
      const unit = decode(text.slice(open + 1, end - 1));
      out.push({ from: at, to: (at += times * unit.length), times, unit, inner: text.slice(open + 1, end - 1), text: text.slice(i, end) });
      i = end;
    }
    return out;
  }
  function decode(t) { let s = t; while (s.includes("[")) s = s.replace(/(\d+)\[([a-z]+)\]/g, (_, k, x) => x.repeat(+k)); return s; }

  // ---------- crtanje ----------
  const C = 38, S = 34, X = (n, i) => (W - n * C + C - S) / 2 + i * C;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  const row = (key, s, y, state = () => "idle", o = {}) => [...s].map((c, i) => mark.cell(key + i, X(s.length, i), y, S, S, c, { size: 17, state: state(i), ...o }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ponovljen deo jednom, i broj ispred njega", height: 270,
    lead: "Zapis <code>k[deo]</code> znači da se deo piše k puta zaredom. Zapiši tekst sa što manje znakova; i u zagradi sme da stoji takav zapis.",
    frames({ s }) {
      const n = s.length, best = solve(s)[0][n], pieces = piecesOf(best), packed = pieces.filter((p) => p.times), f = [];
      f.push({ line: s, say: `Tekst ima ${letters(n)}. Bez skraćivanja je i zapis toliko dugačak.` });
      let run = { from: 0, len: 1 };
      for (let i = 0; i < n; ) { let j = i; while (j < n && s[j] === s[i]) j++; if (j - i > run.len) run = { from: i, len: j - i }; i = j; }
      if (run.len > 1) {
        const t = `${run.len}[${s[run.from]}]`;
        f.push({ on: [run.from, run.from + run.len], line: `${s.slice(run.from, run.from + run.len)} ili ${t}`, say: `Najduži niz istih slova je ${code(s.slice(run.from, run.from + run.len))}. Kao ${code(t)} ima ${signs(t.length)}, a bez zagrade ${run.len}. ${t.length < run.len ? "To je kraće." : `Zapis ${t.length === run.len ? "ništa ne štedi" : "je <b>duži</b>"}: broj i dve zagrade koštaju bar tri znaka, i zato se ne isplati svako ponavljanje.`}` });
      }
      for (const p of packed) {
        const plain = `${p.times}[${p.unit}]`;
        f.push({ on: [p.from, p.to], unit: p.unit.length, line: plain, say: `${code(p.unit)} se ponavlja ${p.times} ${plural(p.times, "put", "puta", "puta")}: ${code(plain)}, ${signs(plain.length)} umesto ${p.to - p.from}.` });
        if (p.inner !== p.unit) f.push({ on: [p.from, p.from + p.unit.length], line: `${p.unit}  →  ${p.inner}`, say: `I ono u zagradi je tekst koji se može skratiti: ${code(p.unit)} postaje ${code(p.inner)}. Zagrade su zato <b>jedna u drugoj</b>, i ceo komad je ${code(p.text)}, ${signs(p.text.length)}.` });
      }
      if (!packed.length) f.push({ none: true, line: "nijedno ponavljanje ne štedi", say: "Nijedno ponavljanje u ovom tekstu ne skraćuje zapis, pa tekst ostaje kakav jeste." });
      f.push({ pieces, line: best, done: true, answer: best, say: `Najkraći zapis je ${code(best)}, ${signs(best.length)}. Kad se zagrade razviju, dobije se tačno početni tekst. Može da postoji još neki zapis iste dužine, i svaki takav je tačan.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, st = (i) => (f.done ? (f.pieces.find((p) => i >= p.from && i < p.to).times ? "found" : "seen") : !f.on ? (f.none ? "seen" : "idle") : i < f.on[0] || i >= f.on[1] ? "dim" : f.unit && Math.floor((i - f.on[0]) / f.unit) % 2 ? "compare" : "active");
      return [label("al", W / 2, 44, "tekst", { anchor: "middle" }), ...row("s", s, 54, st), label("bl", W / 2, 146, f.done ? "najkraći zapis" : "zapis", { anchor: "middle" }), center("line", 176, f.line, { size: 22 }), label("n", W / 2, 220, f.done ? `${signs(f.line.length)} umesto ${n}` : " ", { anchor: "middle" })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Umesto da se isti deo piše više puta, sme da se napiše jednom, u uglastoj zagradi, sa brojem ponavljanja ispred. Za ${code("aaaaa")} je to ${code("5[a]")}, a za ${code("aabcaabcd")} je ${code("2[aabc]d")}. Tekst ${code("aaa")} ostaje isti, jer bi ${code("3[a]")} bilo duže. Traži se zapis sa najmanje znakova. Ako ih je više iste dužine, vraća se bilo koji.</p>
        <p>Obrnut smer, od zapisa do teksta, je zadatak <a href="../leetcode_0394_decode_string/index.html">Decode String</a>.</p>`],
      ["Od čega se zapis sastoji", `
        <p>Svaki zapis je niz komada, a komad je ili <b>jedno slovo</b> ili <b>ponavljanje</b> ${code("k[zapis]")}. U zagradi je opet zapis. Odatle dolaze sva rešenja: ceo tekst je ili jedan komad, ili se između neka dva komada može preseći.</p>`],
      ["Od kada se isplati", `
        <p>Ponavljanje košta broj cifara od k, dve zagrade i zapis jedinice, dakle najmanje četiri znaka. Zato se tekst do <b>četiri slova</b> ne može skratiti. Ali ${code("ababab")} već može: ${code("3[ab]")} ima pet znakova, a ne šest.</p>`],
      ["Zamka: brojanje istih slova nije dovoljno", `
        <p>U zadatku <a href="../leetcode_0443_string_compression/index.html">String Compression</a> se broje samo uzastopna ista slova, i dovoljan je jedan prolaz. Ovde se ponavlja deo proizvoljne dužine, i može da počne bilo gde. Najduže ponavljanje takođe nije uvek deo najkraćeg zapisa, pa se izbor ne može doneti pohlepno.</p>`],
      ["Šta zadatak garantuje", `
        <p>Od 1 do 150 malih engleskih slova. Slovo je jedan bajt, pa su mesta u tekstu i mesta slova isto.</p>`],
    ],
  };

  // ---------- 1. sve podele ----------
  function callsOf(s, known = new Map()) {
    if (known.has(s)) return known.get(s);
    let c = 1;
    for (let k = 1; k < s.length; k++) c += callsOf(s.slice(0, k), known) + callsOf(s.slice(k), known);
    for (const u of unitsOf(s)) c += callsOf(s.slice(0, u), known);
    known.set(s, c);
    return c;
  }
  const all = {
    id: "podele", tab: "1. Sve podele", name: "Sve podele", file: "all_splits", technique: ["Recursion"], title: "Preseci svuda, i proveri da li je ceo tekst ponavljanje", height: 330,
    time: "O(3ⁿ)", space: "O(n²)",
    lead: "Za svaki rez se oba dela skrate posebno, pa sastave. Zatim se proba i ceo tekst kao ponavljanje svake moguće jedinice. Delovi se rešavaju istom funkcijom.",
    pro: "Doslovno prati pravilo zapisa, pa služi za proveru ostalih", con: "Isti deo rešava iznova bezbroj puta; već za 20 slova je neupotrebljivo",
    why: [["Prednost", "Ništa se ne pretpostavlja: probaju se svi rezovi i sve jedinice."], ["Mana", "Svako novo slovo utrostruči broj poziva."]],
    frames({ s }) {
      const n = s.length, E = solve(s), f = [], sums = Array(n).fill(null);
      let best = s;
      f.push({ sums: [], best, line: s, hl: ["let mut best = s.to_string();"], say: `Polazi se od samog teksta, ${signs(n)}. Svaki drugi zapis mora da bude kraći da bi ga zamenio.` });
      for (let c = 1; c < n; c++) {
        const a = E[0][c], b = E[c][n], better = a.length + b.length < best.length;
        sums[c] = a.length + b.length;
        if (better) best = a + b;
        f.push({ cut: c, sums: [...sums], best, line: `${a}  +  ${b}`, hl: [better ? "best = joined;" : "let joined = shortest(&s[..cut]) + &shortest(&s[cut..]);"], say: `Rez posle ${c}. slova: ${code(a)} i ${code(b)}, zajedno ${signs(sums[c])}. ${better ? "To je najkraće do sada." : c === 1 ? "Nije kraće. Za svaki od ta dva dela je pokrenuta cela ista pretraga." : "Nije kraće."}` });
      }
      for (const u of unitsOf(s)) {
        const t = `${n / u}[${E[0][u]}]`, better = t.length < best.length;
        if (better) best = t;
        f.push({ unit: u, sums: [...sums], best, line: t, hl: [better ? "best = packed;" : "let packed = format!("], say: `Ceo tekst je ${code(s.slice(0, u))} ponovljeno ${n / u} ${plural(n / u, "put", "puta", "puta")}. U zagradu ide najkraći zapis jedinice: ${code(t)}, ${signs(t.length)}.${better ? " To je najkraće do sada." : " Nije kraće."}` });
      }
      const calls = callsOf(s);
      f.push({ sums: [...sums], best, line: best, done: true, answer: best, hl: ["shortest(&s)"], say: `Odgovor je ${code(best)}. Za to je bilo ${plural(calls, "potreban", "potrebno", "potrebno")} ${fmt(calls)} ${plural(calls, "poziv", "poziva", "poziva")}, iako različitih delova ima samo ${(n * (n + 1)) / 2}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, st = (i) => (f.done ? "found" : f.unit ? (Math.floor(i / f.unit) % 2 ? "compare" : "active") : f.cut ? (i < f.cut ? "active" : "compare") : "idle");
      return [...row("s", s, 40, st), center("line", 116, f.line, { size: 20 }), label("tl", W / 2, 166, n > 1 ? "znakova posle reza iza tog slova" : "rez ne postoji", { anchor: "middle" }),
        ...range(n - 1).map((i) => mark.cell("c" + i, X(n, i) + C / 2, 178, S, 30, f.sums[i + 1] ?? "", { size: 15, state: f.sums[i + 1] == null ? "ghost" : f.cut === i + 1 ? "active" : "seen" })),
        center("best", 260, `najkraće do sada: ${f.best}`, { size: 17 }), label("bn", W / 2, 292, `${signs(f.best.length)}${f.done ? ", gotovo" : ""}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Zapis je ili jedan komad ili više njih. Ako ih je više, između prvog i drugog postoji rez, i obe strane su opet zapisi. Ako je jedan, to je slovo ili ponavljanje celog teksta. ${concept("rekurzija", "Rekurzija")} proba sve te mogućnosti.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi bilo koji najkraći zapis. Ako ima rez, levi i desni deo su i sami najkraći mogući; da nisu, zamenili bi se kraćim i ceo zapis bi se smanjio. Isto važi za sadržaj zagrade. Zato je dovoljno sastavljati samo najkraće zapise delova, a petlje probaju svaki rez i svaku jedinicu.</p>`],
      ["Kako se prepoznaje ponavljanje", `
        <p>Jedinica dužine u postoji tačno onda kad u deli dužinu, a tekst pomeren za u mesta je jednak sebi. Dokaz je u zadatku <a href="../leetcode_0459_repeated_substring_pattern/index.html#zadatak">Repeated Substring Pattern</a>. U kodu je to jedno poređenje dva ${concept("isecak", "isečka")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(3ⁿ).</b> Tekst od n slova traži oba dela za svaki rez, pa je T(n) = 1 + 2 · (T(1) + … + T(n − 1)). Odatle je T(n) = 3 · T(n − 1), to jest 3ⁿ⁻¹ poziva, i još nešto za jedinice. Za 10 slova je to 19.683, a za 20 preko milijardu.</p>
        <p><b>Memorija, O(n²)</b>: najviše n otvorenih poziva, i svaki drži nekoliko tekstova do n znakova.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>String + &amp;str</code> troši levi tekst i dopisuje desni u njegovu memoriju, pa se pravi najviše jedan novi.</li>
        <li>${concept("format", "format!")} ume da ugradi promenljivu po imenu: <code>{inner}</code>.</li></ul>`],
    ],
  };

  // ---------- 2. tabela po dužini, svaka jedinica ----------
  const TW = 38, TH = 21, TY = 78;
  const table = {
    id: "delioci", tab: "2. Svaka jedinica", name: "Tabela i svaka jedinica", file: "divisors", technique: ["Interval DP"], title: "Svaki deo jednom, od kraćih ka dužim", height: 490,
    time: "O(n³ log n)", space: "O(n³)",
    lead: "Različitih delova ima samo n · (n + 1) / 2. Rešavaju se po dužini, pa su za svaki deo svi kraći već gotovi. Jedinica se traži probanjem svih dužina koje dele dužinu dela.",
    pro: "Od eksponencijalnog do milisekundi, bez ijednog novog zapažanja o tekstu", con: "Čuva i lepi tekst za svaki deo, i proba svaki rez",
    why: [["Prednost", "U merenju je od deset slova naviše brže od udvojenog dela, iako ima malo goru složenost."], ["Mana", "Tabela puna tekstova traži mnogo malih komada memorije."]],
    frames({ s }) {
      const n = s.length, E = solve(s), f = [];
      let saidCut = false;
      const cutOnly = (all, by) => { if (!by) return ""; const t = `${by < all ? `, od toga ${by}` : all > 1 ? ", i to svi" : ", i to"} samo <b>rezom</b>${saidCut ? "" : ": jedna strana je već ranije skraćena"}`; saidCut = true; return t; };
      f.push({ len: Math.min(4, n), line: `delovi do ${Math.min(4, n)} slova`, hl: ["let mut shortest = part.to_string();"], say: `Red je prvo slovo dela, kolona poslednje, a u polju je dužina najkraćeg zapisa. Delovi do četiri slova se ne mogu skratiti, pa su odmah upisani kakvi jesu.` });
      for (let len = 5; len <= n; len++) {
        const starts = range(n - len + 1), won = starts.filter((i) => E[i][i + len].length < len), rep = starts.filter((i) => unitsOf(s.slice(i, i + len)).some((u) => `${len / u}[${E[i][i + u]}]`.length === E[i][i + len].length && E[i][i + len].length < len));
        f.push({ len, line: `dužina ${len}`, hl: ["let cut = (from + 1..to).min_by_key(size).unwrap();"], say: `Dužina ${len}, ${starts.length} ${plural(starts.length, "deo", "dela", "delova")}. ${won.length ? `Kraći zapis ${plural(won.length, "dobija", "dobijaju", "dobija")} ${won.length}${cutOnly(won.length, won.length - rep.length)}.` : len === 5 ? "Za svaki se proba svaki rez i svaka jedinica, ali ništa nije kraće od samih slova." : "Nijedan se ne skraćuje."}` });
        if (rep.length) {
          const i = rep[0], j = i + len, u = unitsOf(s.slice(i, j)).find((v) => `${len / v}[${E[i][i + v]}]`.length === E[i][j].length), t = `${len / u}[${E[i][i + u]}]`;
          f.push({ len, at: [i, j], unit: u, line: `${s.slice(i, j)}  →  ${t}`, hl: [`let packed = format!("{}[{inner}]", len / unit);`], say: `Deo od ${i + 1}. do ${j}. slova je ${code(s.slice(i, i + u))} ponovljeno ${len / u} ${plural(len / u, "put", "puta", "puta")}. Zapis jedinice, ${code(E[i][i + u])}, čita se iz tabele, i dobija se ${code(t)}.${rep.length > 1 ? ` Isto uspeva još za ${rep.length - 1} ${plural(rep.length - 1, "deo", "dela", "delova")} ove dužine.` : ""}` });
        }
      }
      f.push({ len: n, done: true, line: `odgovor: ${E[0][n]}`, answer: E[0][n], hl: ["best[0].pop().unwrap()"], say: `Gore desno je ceo tekst: ${code(E[0][n])}, ${signs(E[0][n].length)}. Svaki deo je rešen tačno jednom.` });
      f.forEach((k) => (k.E = E));
      return f;
    },
    draw(f, { s }) {
      const n = s.length, x0 = (W - n * TW) / 2 + 8, m = [center("line", 26, f.line, { size: 17 })];
      [...s].forEach((c, i) => m.push(mark.text("h" + i, x0 + i * TW + (TW - 3) / 2, 62, c, { anchor: "middle", size: 14, cls: "strong" }), mark.text("v" + i, x0 - 14, TY + i * TH + 14, c, { anchor: "middle", size: 14, cls: "strong" })));
      for (let i = 0; i < n; i++) for (let j = i + 1; j <= n; j++) {
        const len = j - i, known = len <= f.len, short = known && f.E[i][j].length < len, on = f.at && f.at[0] === i && f.at[1] === j, source = f.at && f.at[0] === i && j === i + f.unit;
        m.push(mark.cell(`t${i}_${j}`, x0 + (j - 1) * TW, TY + i * TH, TW - 3, TH - 3, known ? f.E[i][j].length : "", { size: 12, state: f.done && len === n ? "found" : on ? "active" : source ? "compare" : !known ? "ghost" : len === f.len && !f.at && !f.done ? "active" : short ? "found" : "seen" }));
      }
      m.push(label("k", W / 2, 474, "zeleno: zapis je kraći od samih slova", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rekurzija uvek pita za neki uzastopni deo teksta, a on je određen početkom i krajem. Za 150 slova je takvih delova 11.325, i svaki se može rešiti jednom. To je ${concept("dp-po-intervalima", "dinamičko programiranje po intervalima")}. Isti oblik ima <a href="../leetcode_0312_burst_balloons/index.html#poslednji">Burst Balloons</a>, samo se tamo bira poslednji balon, a ovde rez.</p>`],
      ["Zašto je redosled po dužini ispravan", `
        <p>I obe strane reza i jedinica su <b>kraći</b> od dela koji se računa. Kad se ide od dužine 1 naviše, sve što zatreba već stoji u tabeli.</p>`],
      ["U zagradu ide zapis, ne sama jedinica", `
        <p>Za ${code("abbbabbbcabbbabbbc")} je jedinica ${code("abbbabbbc")}, i ${code("2[abbbabbbc]")} ima 12 znakova. U tabeli za tu jedinicu već stoji ${code("2[abbb]c")}, pa je odgovor ${code("2[2[abbb]c]")}, 11 znakova. Ko u zagradu stavi slova iz teksta, izgubi sve ugnježđene zagrade.</p>`],
      ["Prvo dužine, pa tekst", `
        <p>Kad bi se za svaki rez stvarno sastavljao tekst, bilo bi to još n puta skuplje. Zato se prvo nađe rez sa najmanjim zbirom dužina, a sastavi se samo on, i to jedino ako štedi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³ log n).</b> Rezova je ukupno oko n³ / 6, što je za 150 slova 562.475. Uz to, za svaki deo dužine len i svaki delilac ide poređenje do len slova. Prosečan broj delilaca raste kao log n, i odatle taj činilac. Poređenje memorije ide po mnogo bajtova odjednom, pa se u merenju skoro ne vidi.</p>
        <p><b>Memorija, O(n³)</b>: oko n² / 2 tekstova, svaki do n znakova. Za 150 slova to je najviše oko 575.000 znakova.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>min_by_key(size)</code> dobija pokazivač na mesto reza, pa zatvorenje prima <code>|&amp;cut: &amp;usize|</code>.</li>
        <li><code>best[0].pop()</code> iznese odgovor iz tabele bez kopiranja: poslednje polje prvog reda je ceo tekst.</li></ul>`],
    ],
  };

  // ---------- 3. udvojen deo ----------
  const D = 20;
  const doubled = {
    id: "udvojen", tab: "3. Udvojen deo", name: "Tabela i udvojen deo", file: "doubled", technique: ["Doubling"], title: "Najmanja jedinica jednom pretragom", height: 330,
    time: "O(n³)", space: "O(n³)",
    lead: "Ista tabela, ali se jedinica ne pogađa. Deo se napiše dvaput, i u tome se potraži on sam, od drugog slova nadalje. Mesto prvog pogotka je najmanja jedinica.",
    pro: "Najkraći put do najmanje jedinice kad postoji gotova pretraga teksta", con: "Za svaki deo pravi nov tekst i pokreće opštu pretragu, pa je u merenju od deset slova naviše sporije od probanja delilaca",
    why: [["Prednost", "Bolja složenost od probanja svake jedinice."], ["Mana", "Priprema pretrage iz biblioteke košta više od nekoliko poređenja kratkih delova."]],
    frames({ s }) {
      const n = s.length, E = solve(s), f = [];
      f.push({ len: Math.min(4, n), line: "delovi do 4 slova ostaju isti", hl: ["let mut shortest = part.to_string();"], say: `Prikazani su samo delovi koji počinju od prvog slova; u programu isto prođu i svi ostali. Broj ispod slova je dužina najkraćeg zapisa od početka do njega.` });
      for (let len = 5; len <= n; len++) {
        const p = s.slice(0, len), hit = (p + p).indexOf(p, 1), t = E[0][len];
        const many = unitsOf(p).filter((u) => u > hit);
        f.push({ len, hit, line: hit < len ? `jedinica: ${p.slice(0, hit)}` : "nema jedinice", hl: [hit < len ? "let least = 1 + twice[1..].find(part).unwrap();" : "let twice = part.repeat(2);"],
          say: hit < len ? `${code(p)} se u udvojenom zapisu ponovo javlja već na mestu ${hit}. Zato je sastavljen od jedinice ${code(p.slice(0, hit))}, ${len / hit} ${plural(len / hit, "put", "puta", "puta")}, i manje jedinice nema.${many.length ? ` Ostale moguće jedinice su samo njeni umnošci: ${many.join(", ")}.` : ""} Najkraći zapis: ${code(t)}.`
            : `${code(p)}: prvi pogodak je tek na mestu ${len}${len === 5 ? ", gde počinje druga kopija. Dakle nije ponavljanje, i ostaju samo rezovi" : ", dakle nije ponavljanje"}. ${t.length < len ? `Najbolji daje ${code(t)}.` : "Nijedan ne štedi."}` });
      }
      f.push({ len: n, done: true, line: `odgovor: ${E[0][n]}`, answer: E[0][n], hl: ["best[0].pop().unwrap()"], say: `Odgovor je ${code(E[0][n])}. Rezovi i tabela su isti kao u prethodnom rešenju; promenio se samo način da se nađe jedinica.` });
      f.forEach((k) => (k.E = E));
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [...row("s", s, 34, (i) => (f.done ? "found" : i < f.len ? "active" : "dim"))];
      m.push(...range(n).map((i) => mark.cell("b" + i, X(n, i), 74, S, 26, i < f.len ? f.E[0][i + 1].length : "", { size: 14, state: i >= f.len ? "ghost" : i === f.len - 1 ? (f.done ? "found" : "active") : "seen" })));
      if (f.hit) {
        const t = s.slice(0, f.len).repeat(2), x = (W - t.length * D) / 2;
        m.push(label("dl", W / 2, 142, "deo napisan dvaput; istaknut je prvi pogodak posle mesta 0", { anchor: "middle" }), ...[...t].map((c, i) => mark.cell("d" + i, x + i * D, 154, D - 2, 28, c, { size: 13, state: i < f.hit || i >= f.hit + f.len ? "dim" : f.hit < f.len ? "found" : "compare" })), label("hp", W / 2, 212, `prvi pogodak: mesto ${f.hit}, a dužina dela je ${f.len}`, { anchor: "middle" }));
      }
      m.push(center("line", 262, f.line, { size: 19 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ako je deo jednak sebi zavrtenom za neki broj mesta manji od dužine, sastavljen je od ponovljene jedinice. Zavrteni oblici su baš ono što se vidi kroz prozor nad udvojenim tekstom. Trik je iz zadatka <a href="../leetcode_0459_repeated_substring_pattern/index.html#udvojen">Repeated Substring Pattern</a>; vidi i ${concept("udvostrucavanje", "Doubling")}.</p>`],
      ["Zašto su sve jedinice umnošci najmanje", `
        <p>Neka su p i q dužine dve jedinice istog dela. Napiši taj deo beskonačno puta zaredom. Obe jedinice dele njegovu dužinu, pa se beskonačni tekst ne menja ni kad se pomeri za p ni kad se pomeri za q. Zato se ne menja ni pomeranjem za njihov ${concept("najveci-zajednicki-delilac", "najveći zajednički delilac")} g, jer se g dobija sabiranjem i oduzimanjem p i q (${concept("bezuova-jednakost", "Bezuova jednakost")}).</p>
        <p>Broj g deli i dužinu dela, pa je i on dužina jedinice. Ako je p najmanja, g ne može da bude manje od p, a deli ga. Dakle je g = p, i <b>p deli q</b>.</p>`],
      ["Da li je dovoljna samo najmanja", `
        <p>Uporedi jedinicu u, ponovljenu K = k · m puta, i veću jedinicu sastavljenu od m komada u, ponovljenu k puta. Kad se veća piše kao ${code("m[u]")}, dobija se ${code("k[m[u]]")} umesto ${code("K[u]")}. To je uvek duže: brojevi k i m zajedno imaju bar onoliko cifara koliko K, a tu su i dve zagrade više. Kad se veća seče na granici između dva komada u, u zagradi piše bar dva puta ono što bi moglo jednom.</p>
        <p>Ostaje slučaj kad najkraći zapis veće jedinice seče <b>usred</b> komada u. Za njega ovde nema dokaza. Na svim tekstovima od dva slova do 14 mesta, i na stotinama dužih sa ugnježđenim ponavljanjima, najmanja jedinica je bila dovoljna. Program se na to ipak ne oslanja, nego proba i umnoške. Njih je malo, svaki košta jedno čitanje tabele, i onda je dokaz iz prethodnog odeljka dovoljan.</p>`],
      ["Zamka: pretraga od mesta 0", `
        <p>Deo se u svom udvojenom zapisu sigurno nalazi na mestu 0. Zato se traži u <code>twice[1..]</code>, a nađenom mestu se doda 1. Pogodak uvek postoji, najkasnije na mestu len, pa <code>unwrap</code> ne može da prekine program.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Pretraga iz biblioteke je linearna, pa jedan deo košta O(len) za jedinicu i O(len) za rezove. <b>Memorija, O(n³)</b>, zbog tekstova u tabeli.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("repeat", "repeat")} pravi udvojen tekst, a ${concept("str-find", "find")} vraća mesto prvog pogotka u bajtovima.</li>
        <li><code>(least..=len / 2).step_by(least)</code> ide samo po umnošcima; vidi ${concept("step-by", "step_by")}. Kad je <code>least</code> jednako dužini, opseg je prazan.</li></ul>`],
    ],
  };

  // ---------- 4. prvi komad ----------
  const bordersOf = (t) => { const b = [0, 0]; for (let len = 2, k = 0; len <= t.length; len++) { while (k && t[k] !== t[len - 1]) k = b[k]; if (t[k] === t[len - 1]) k++; b[len] = k; } return b; };
  const first = {
    id: "prvi_komad", tab: "4. Prvi komad", name: "Prvi komad i tabela prefiksa", file: "first_piece", best: true, technique: ["Interval DP", "Knuth-Morris-Pratt"], title: "Zapis počinje slovom ili ponavljanjem", height: 400,
    time: "O(n³)", space: "O(n²)",
    lead: "Umesto svih rezova gleda se samo prvi komad zapisa. Za svaki početak jedan prolaz kroz tekst nađe sva ponavljanja koja tu počinju, pa se proba svako od njih, i jedno slovo.",
    pro: "Radi samo sa brojevima, i posao zavisi od toga koliko ponavljanja zaista ima", con: "Tekst se sastavlja tek na kraju, i za to treba posebna funkcija",
    why: [["Zašto je izabrano", "Ni sa jednim rešenjem nema goru složenost, a u merenju je od pet slova naviše najbrže od četiri rešenja."], ["Ključ", "Tekst bez ponavljanja ima samo jedan mogući prvi komad, a to je slovo."]],
    frames({ s }) {
      const n = s.length, E = solve(s), f = [], tail = Array(n + 1).fill(null);
      const found = range(n).map((i) => range(n - i + 1).slice(5).flatMap((len) => { const us = unitsOf(s.slice(i, i + len)); if (!us.length) return []; const t = us.map((u) => ({ u, t: `${len / u}[${E[i][i + u]}]` })).sort((a, b) => a.t.length - b.t.length)[0]; return t.t.length < len ? [{ i, len, end: i + len, ...t, least: us[0] }] : []; }));
      const total = found.flat().length;
      tail[n] = 0;
      f.push({ start: n, tail: [...tail], line: "ide se od poslednjeg slova ka prvom", hl: ["let mut best = vec![vec![0_u16; n + 1]; n + 1];"], say: "Računa se samo dužina zapisa. Početak dela ide od kraja teksta ka početku, jer ono što ostane iza prvog komada uvek počinje kasnije." });
      let told = false;
      for (let i = n - 1; i >= 0; i--) {
        // Red pre ijednog ponavljanja: slovo, pa najkraći ostatak.
        const now = range(n + 1).map((j) => (j > i ? 1 + E[i + 1][j].length : null)), border = bordersOf(s.slice(i));
        tail[i] = now[n];
        f.push({ start: i, row: [...now], border, tail: [...tail], line: `${s[i]} + ostatak`, hl: ["*cell = 1 + rest;"], say: i === n - 1 ? `Poslednje slovo, ${code(s[i])}, samo je sebi ceo zapis.` : `Početak je ${i + 1}. slovo. ${i === n - 2 ? `Ako je prvi komad slovo ${code(s[i])}, svaki broj je za jedan veći nego za početak iza njega.` : `Slovo ${code(s[i])}, pa najkraći ostatak.`}${found[i].length ? " Ali odavde počinje i ponavljanje." : !told ? " Tabela prefiksa ne pokazuje nijedno ponavljanje koje odavde vredi, pa je red gotov." : ""}` });
        if (!found[i].length) told = true;
        const steps = total > 12 && found[i].length > 1 ? [found[i].at(-1)] : found[i];
        for (const r of found[i]) {
          for (let j = r.end; j <= n; j++) now[j] = Math.min(now[j], r.t.length + E[r.end][j].length);
          tail[i] = now[n];
          if (!steps.includes(r)) continue;
          f.push({ start: i, row: [...now], border, tail: [...tail], rep: r, line: `prvi komad: ${r.t}`, hl: ["let least = len - same;", "*cell = (*cell).min(cost + rest);"], say: `Prvih ${r.len} slova odavde ima isti početak i kraj dužine ${r.len - r.least}, pa se poklapa sa sobom pomereno za ${r.len} − ${r.len - r.least} = ${r.least}. To deli ${r.len}, i zato je ponavljanje: ${code(r.t)}, ${signs(r.t.length)}. Iza njega se dopisuje najkraći ostatak, za svaki kraj odjednom.${steps.length < found[i].length ? ` Prikazano je samo najduže; kraćih odavde ima još ${found[i].length - 1}.` : ""}` });
        }
      }
      const best = E[0][n], ps = piecesOf(best);
      f.push({ start: 0, tail: [...tail], pieces: ps, line: best, done: true, answer: best, hl: ["write(&s, 0..n, &best, &all)"], say: `Najkraći zapis ima ${signs(best.length)}. Tek sada se piše tekst: od početka se uzima komad koji sa ostatkom daje baš upisanu dužinu, a za sadržaj zagrade isto to ponovo. Izlazi ${code(best)}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, r = f.rep;
      const st = (i) => (f.done ? (f.pieces.find((p) => i >= p.from && i < p.to).times ? "found" : "seen") : i < f.start ? "dim" : r ? (i >= r.end ? "seen" : Math.floor((i - f.start) / r.u) % 2 ? "compare" : "active") : i === f.start ? "active" : "seen");
      return [center("line", 24, f.line, { size: 18 }), ...row("s", s, 44, st),
        label("bl", W / 2, 108, "dužina najdužeg početka koji je i kraj, od istaknutog slova dovde", { anchor: "middle" }),
        ...range(n).map((i) => mark.cell("b" + i, X(n, i), 118, S, 28, f.border && i >= f.start ? f.border[i - f.start + 1] : "", { size: 14, state: !f.border || i < f.start ? "ghost" : r && i === r.end - 1 ? "active" : "seen" })),
        label("rl", W / 2, 182, "najkraći zapis od istaknutog slova dovde", { anchor: "middle" }),
        ...range(n).map((i) => mark.cell("r" + i, X(n, i), 192, S, 28, f.row && i >= f.start ? f.row[i + 1] : "", { size: 14, state: !f.row || i < f.start ? "ghost" : r && i >= r.end - 1 ? "active" : f.row[i + 1] < i + 1 - f.start ? "found" : "seen" })),
        label("tl", W / 2, 266, "najkraći zapis od tog slova do kraja teksta", { anchor: "middle" }),
        ...range(n).map((i) => mark.cell("t" + i, X(n, i), 276, S, 28, f.tail[i] ?? "", { size: 14, state: f.tail[i] == null ? "ghost" : f.done && i === 0 ? "found" : i === f.start ? "active" : r && i === r.end ? "compare" : "seen" })),
        label("k", W / 2, 350, f.done ? `odgovor ima ${signs(f.line.length)}` : r && r.end < n ? "crveno u donjem redu: ostatak posle prvog komada" : " ", { anchor: "middle" })];
    },
    article: [
      ["Ideja: prvi komad umesto reza", `
        <p>Svaki zapis počinje nekim komadom. Ako je to slovo, ostatak je isti zadatak od sledećeg mesta. Ako je ponavljanje, ostatak je isti zadatak od njegovog kraja. Rezovi usred običnih slova zato nisu potrebni: u ${code("abcd")} je „ab i cd“ isto što i „a, pa bcd“.</p>
        <p>Koristi se to što korisnih ponavljanja obično ima malo. U slučajnom tekstu ih skoro nema, pa se za svaki početak uradi samo jedan prolaz kroz red.</p>`],
      ["Sva ponavljanja sa istog početka, jednim prolazom", `
        <p>Tabela prefiksa iz ${concept("kmp", "algoritma Knuth-Morris-Pratt")} za prvih len slova kaže koliki je najduži početak koji je istovremeno i kraj. Ako je dug b, najmanji pomeraj za koji se tih len slova poklapa sa sobom je len − b. Kad on deli len, to je najmanja jedinica.</p>
        <p>Tabela za početak i važi za sve krajeve odjednom. Zato svih n² / 2 najmanjih jedinica košta O(n²), dakle po delu O(1).</p>`],
      ["Zašto je tačno", `
        <p>Uzmi najkraći zapis dela i skini mu prvi komad. Ostatak mora da bude najkraći zapis svog dela, inače bi se zamenio kraćim. Prvi komad je slovo ili ponavljanje, a probaju se oba, i to ponavljanje za svaki kraj i svaku jedinicu: najmanju i njene umnoške. Drugih jedinica nema, što je dokazano u sceni <a href="#udvojen">Udvojen deo</a>.</p>
        <p>Izbacuju se samo ponavljanja čiji zapis nije kraći od samih slova. Umesto njih se mogu uzeti slova, jedno po jedno, bez gubitka.</p>`],
      ["Redosled unutar jednog reda", `
        <p>Zapis jedinice koja počinje na istom mestu je u <b>istom</b> redu tabele, samo ranije. Zato dužine idu od manjih ka većim: kad zatreba <code>row[start + unit]</code>, sva ponavljanja koja se završavaju do tog mesta su već probana.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³)</b> u najgorem slučaju, kad se tekst sastoji od istog slova: svaki deo je ponavljanje, i svako popravlja ostatak reda. Kad korisnih ponavljanja ima R, vreme je O(n² + n · R). <b>Memorija, O(n²)</b>: tabela brojeva i spisak ponavljanja. Tekst zapisa se pravi samo jednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at-mut", "split_at_mut")} deli tabelu na red koji se piše i redove ispod njega, koji se samo čitaju. Bez toga bi se ista promenljiva u isto vreme i menjala i čitala.</li>
        <li>Popravljanje reda je ${concept("zip", "zip")} dva isečka, bez provere granica. Prevodilac takvu petlju može da izvrši po više brojeva odjednom.</li>
        <li><code>ilog10() + 1</code> je broj cifara, bez pravljenja teksta.</li>
        <li><code>resize_with(n, Vec::new)</code> pravi n praznih spiskova, a da <code>Repeat</code> ne mora da ume da se kopira.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 471, title: "Encode String with Shortest Length", difficulty: "Teško", url: "https://leetcode.com/problems/encode-string-with-shortest-length/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: sažimanje teksta u stvarnom programu radi gotova biblioteka (zlib, zstd), koja nađe i ponavljanja koja nisu jedno do drugog; opšti oblik, najbolja podela dela niza, objašnjen je na stranici pojma Interval DP",
      summary: "Zapiši tekst što kraće, uz k[deo] za deo ponovljen k puta zaredom.",
      topics: ["Dynamic programming", "Strings"],
      techniques: ["Brute force", "Doubling", "Dynamic programming", "Interval DP", "Knuth-Morris-Pratt", "Recursion"],
      structures: ["Matrix", "String", "Vec"],
      rust: ["format!", "repeat", "rev", "split_at_mut", "step_by", "str::find", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 24 }],
      presets: [
        { label: "LeetCode 5: zagrada u zagradi", values: { s: "abbbabbbcabbbabbbc" } },
        { label: "LeetCode 4: slovo na kraju", values: { s: "aabcaabcd" } },
        { label: "LeetCode 3: broj od dve cifre", values: { s: "aaaaaaaaaa" } },
        { label: "LeetCode 1: ne isplati se", values: { s: "aaa" } },
        { label: "Ponavljanje usred teksta", values: { s: "xyabababababz" } },
        { label: "Dva ponavljanja", values: { s: "aaaaaabbbbbbb" } },
        { label: "Bez ponavljanja", values: { s: "abcdefgh" } },
      ],
      parse(v) {
        const s = v.s.trim().replace(/^"|"$/g, "");
        if (!/^[a-z]+$/.test(s)) throw new Error("s: bar jedno malo slovo a–z, bez razmaka.");
        if (s.length > MAX) throw new Error(`s: za prikaz najviše ${MAX} slova; zadatak dozvoljava do 150.`);
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k);
        let s = "";
        for (let k = 0; k < 1 + r(3); k++) { for (let i = r(3); i >= 0; i--) s += "abc"[r(3)]; s = s.repeat(1 + r(4)).slice(0, MAX); }
        return { s: s.slice(r(3)) || "a" };
      },
      /** Nezavisno od scena: zapis se razvije nazad, a dužina uporedi sa rekurzijom po prvom komadu. */
      valid({ s }, ans) {
        const known = new Map([["", 0]]);
        const least = (t) => {
          if (known.has(t)) return known.get(t);
          let best = 1 + least(t.slice(1));
          for (let u = 1; u * 2 <= t.length; u++) for (let k = 2; k * u <= t.length && t.startsWith(t.slice(0, u), (k - 1) * u); k++) best = Math.min(best, String(k).length + 2 + least(t.slice(0, u)) + least(t.slice(k * u)));
          known.set(t, best);
          return best;
        };
        return decode(ans) === s && ans.length === least(s);
      },
    },
    scenes: [task, all, table, doubled, first],
    compare: {
      nLabel: "dužina teksta",
      race: [5, 10],
      layouts: [["random", "slučajna slova"], ["nested", "ugnježđena ponavljanja"], ["same", "isto slovo"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi tekst. Slučajna slova su iz cele azbuke. Ugnježđena ponavljanja: jedinica se ponovi dva do pet puta, doda joj se slovo, pa se sve to ponovi. Isto slovo: svaki deo teksta je ponavljanje, i to je najgori slučaj za izabrano. Sve podele su merene do 10 slova. Zadatak dozvoljava do 150.",
      verdictTitle: "Izabrano: prvi komad i tabela prefiksa",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const k = "first_piece", names = { all_splits: "sve podele", divisors: "svaka jedinica", doubled: "udvojen deo" }, kinds = { random: "slučajna slova", nested: "ugnježđena", same: "isto slovo" };
        const r = at("random", 150), e = at("nested", 150), s = at("same", 150), s10 = at("same", 10);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => { const w = Object.keys(names).filter((p) => b[p] != null && b[p] < b[k] * 0.97).sort((p, q) => b[p] - b[q])[0]; return w ? [`${kinds[l]}, n = ${b.n}: ${names[w]} ${t(b[w])} prema ${t(b[k])}`] : []; }));
        return `<p>Najbolja složenost, O(n³) vremena i O(n²) memorije, i jedino koje ne proba rezove tamo gde ponavljanja nema. Za 150 slova traje ${t(r[k])} na slučajnom tekstu, ${t(e[k])} na ugnježđenim ponavljanjima i ${t(s[k])} kad su sva slova ista.</p>
        <ul><li><b>Zašto ne sve podele:</b> za samo 10 istih slova traju ${t(s10.all_splits)}, a izabrano ${t(s10[k])}. Za 150 slova se ne bi završile nikad.</li>
        <li><b>Zašto ne tabela i svaka jedinica:</b> za 150 slova je ${x(r.divisors, r[k])} puta sporija na slučajnom tekstu, ${x(e.divisors, e[k])} na ugnježđenom i ${x(s.divisors, s[k])} na istim slovima.</li>
        <li><b>Zašto ne udvojen deo:</b> ima bolju složenost od probanja svake jedinice, ali za 150 slučajnih slova traje ${t(r.doubled)} prema ${t(r.divisors)}. Probanje odbaci netačnu jedinicu već na prvim slovima, a udvajanje za svaki deo pravi nov tekst.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Tada nema šta da se računa, pa se vidi samo cena tabela.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Odakle dobitak:</b> kad se zadrže tabela prefiksa i brojevi, a za svaki deo ipak proba svaki rez, 150 slučajnih slova traje ${t(r.all_cuts)}, a 150 istih ${t(s.all_cuts)}. Na slučajnom tekstu dakle najviše donosi izostavljanje rezova.</li></ul>`;
      },
      article: [
        ["Dva odvojena pitanja", `
          <table><thead><tr><th>rešenje</th><th>kako nalazi jedinicu dela</th><th>šta proba osim toga</th></tr></thead><tbody>
          <tr><td>sve podele</td><td>svaku dužinu koja deli</td><td>svaki rez, uvek iznova</td></tr>
          <tr><td>svaka jedinica</td><td>svaku dužinu koja deli</td><td>svaki rez, jednom po delu</td></tr>
          <tr><td>udvojen deo</td><td>jednom pretragom</td><td>svaki rez, jednom po delu</td></tr>
          <tr><td>prvi komad</td><td>čita iz tabele prefiksa</td><td>samo kraj svakog ponavljanja</td></tr></tbody></table>
          <p>Najčešće se doteruje prvo pitanje, brže nalaženje jedinice. Ali svaki deo ima do 149 rezova, a prosečno samo nekoliko delilaca, pa više vredi drugo.</p>`],
        ["Zašto pohlepno ne radi", `
          <p>U ${code("aaaaabaaaaab")} je primamljivo prvo skupiti pet slova a: ${code("5[a]b5[a]b")}, deset znakova. Ali ceo tekst je jedinica dvaput, i ${code("2[5[a]b]")} ima osam. Obrnuto, u ${code("abababababc")} najveća celina nije ponavljanje, i dobitak je u delu. Ne zna se unapred na kom nivou je ušteda, pa se gledaju svi delovi.</p>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0394_decode_string/index.html">Decode String</a>: obrnut smer, zapis u tekst. Taj smer nema izbora, pa je dovoljan jedan prolaz.</li>
          <li><a href="../leetcode_0459_repeated_substring_pattern/index.html">Repeated Substring Pattern</a>: isto pitanje o jedinici, ali samo za ceo tekst.</li>
          <li><a href="../leetcode_0312_burst_balloons/index.html">Burst Balloons</a>: tabela po delovima niza u kojoj se podela ne može izbeći.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Isti delovi i isti rezovi kao u tabeli, samo odozgo. Potrebni su skoro svi delovi, pa se ništa ne preskoči. Vidi ${concept("memoizacija", "Memoization")}.</li>
          <li><b>Tabela prefiksa uz sve rezove.</b> Merena je radi poređenja, i brojke su iznad. Ima istu složenost kao izabrano.</li>
          <li><b>Poređenje sa tekstom sastavljenim od jedinica.</b> Često se vidi <code>unit.repeat(k) == part</code>. Radi isto što i poređenje pomerenog dela, uz još jedan nov tekst po probi.</li></ul>`],
      ],
    },
  });
})();
