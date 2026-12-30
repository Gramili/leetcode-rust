// Unique Substrings in Wraparound String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));
  const q = (w) => `„${LC.esc(w)}“`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const parts = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;
  const ABC = [..."abcdefghijklmnopqrstuvwxyz"];
  const MAX_N = 10;

  // ---------- račun ----------
  const num = (c) => c.charCodeAt(0) - 97;
  const follows = (a, b) => (num(a) + 1) % 26 === num(b);
  /** Za svako mesto: dužina najdužeg ispravnog dela koji se tu završava. */
  const lengths = (s) => { let n = 0; return [...s].map((c, i) => (n = i && follows(s[i - 1], c) ? n + 1 : 1)); };
  const bestEnd = (s, upto = s.length) => { const L = lengths(s), out = Array(26).fill(0); for (let i = 0; i < upto; i++) out[num(s[i])] = Math.max(out[num(s[i])], L[i]); return out; };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const total = (s) => sum(bestEnd(s));
  /** Deonice: najduži komadi u kojima svako slovo prati prethodno. */
  const runsOf = (s) => { const out = []; lengths(s).forEach((l, i) => (l === 1 ? out.push({ from: i, n: 1 }) : out.at(-1).n++)); return out; };

  // ---------- crtanje ----------
  const CW = 56, X = (s, i) => (W - s.length * CW) / 2 + i * CW, mid = (s, i) => X(s, i) + (CW - 6) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const word = (s, look, y, under) => [...s].map((c, i) => mark.cell("a" + i, X(s, i), y, CW - 6, 36, c, { size: 19, state: look(i), ...(under ? { sub: under(i) } : {}) }));
  const TW = 28, TX = (W - 26 * TW) / 2;
  /** Tabela od 26 slova, sa brojem ispod svakog. */
  const table = (values, look, y) => ABC.flatMap((c, x) => [label("k" + c, TX + x * TW + 13, y - 6, c, { anchor: "middle", size: 13 }), mark.cell("v" + c, TX + x * TW, y, TW - 2, 30, values[x] || "", { size: 15, state: look(x) })]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Delovi koji idu azbukom, u krug", height: 400,
    lead: "Beskonačan tekst je …xyzabc…xyzabc…, azbuka u krug. Koliko <b>različitih</b> neprekidnih delova date reči postoji i u njemu?",
    frames({ s }) {
      const L = lengths(s), best = bestEnd(s), ans = total(s), f = [], runs = runsOf(s);
      f.push({ say: `Reč ima ${letters(s.length)}. Deo je ovde uvek <b>neprekidan</b>: počne na nekom mestu i ide redom, bez preskakanja.` });
      f.push({ runs: true, say: `Deo je ispravan ako posle svakog slova dolazi sledeće u azbuci, a posle z opet a. Reč se zato sama raspada na ${runs.length} ${plural(runs.length, "deonicu", "deonice", "deonica")}, i ispravan deo nikad ne prelazi iz jedne u drugu.` });
      // slovo za dokaz: ono sa najdužim delom među slovima koja se ponavljaju, inače najduže uopšte
      const count = (x) => [...s].filter((c) => num(c) === x).length, order = range(26).filter((x) => best[x]).sort((a, b) => (count(b) > 1) - (count(a) > 1) || best[b] - best[a] || a - b), x = order[0], c = ABC[x];
      const places = [...s].flatMap((d, i) => (d === c ? [i] : [])), top = places.find((i) => L[i] === best[x]);
      places.slice(0, 3).forEach((i, k) => f.push({ runs: true, letter: x, at: i, n: L[i], seenN: Math.max(0, ...places.slice(0, k).map((p) => L[p])), say: k === 0 ? `Pogledajmo samo delove koji se završavaju slovom ${code(c)}. Na mestu ${i} se unazad može ${L[i] === 1 ? "samo to jedno slovo" : `najviše ${letters(L[i])}`}, i svaka kraća dužina je takođe ispravna: ${parts(L[i])}.` : `Slovo ${code(c)} stoji i na mestu ${i}, a tu se završavaju delovi dužine do ${L[i]}. ${L[i] <= Math.max(...places.slice(0, k).map((p) => L[p])) ? "Svi su već viđeni: isto poslednje slovo i ista dužina daju <b>isti tekst</b>, jer je azbuka unazad samo jedna." : `Kraći su isti tekstovi kao malopre, a novi su samo duži od ${Math.max(...places.slice(0, k).map((p) => L[p]))}.`}` }));
      f.push({ runs: true, letter: x, at: top, n: best[x], seenN: best[x], all: true, say: `Slovom ${code(c)} se zato završava tačno onoliko različitih delova kolika je <b>najveća dužina</b> na njemu: ${best[x]}. ${best[x] > 1 ? "Ne više, jer svaka dužina daje samo jedan tekst, i ne manje, jer najduži u sebi nosi sve kraće." : "To je samo slovo."}` });
      f.push({ runs: true, done: true, answer: ans, say: `Isto se uradi za svako slovo i sabere: ${range(26).filter((y) => best[y]).map((y) => `${ABC[y]} ${best[y]}`).join(", ")}. Dva dela sa različitim poslednjim slovom nikad nisu ista, pa se ništa ne broji dvaput. Odgovor je <b>${ans}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const L = lengths(s), runs = runsOf(s), of = (i) => runs.findIndex((r) => i >= r.from && i < r.from + r.n), inside = (i) => f.at != null && i <= f.at && i > f.at - f.n;
      const m = word(s, (i) => (f.done ? "found" : inside(i) ? (i === f.at ? "compare" : "active") : f.at != null ? "dim" : f.runs && of(i) % 2 ? "seen" : "idle"), 26, String);
      if (f.letter != null) {
        const h = 24, y0 = 110, end = ABC[f.letter];
        // svaki red je jedan deo koji se završava istim slovom; najkraći je gore
        range(f.n).forEach((k) => {
          const text = range(k + 1).map((j) => ABC[(f.letter - k + j + 260) % 26]).join("");
          m.push(mark.cell("p" + k, W / 2 - 100, y0 + k * h, 200, h - 3, text, { size: 14, state: f.all ? "found" : k < f.seenN ? "seen" : "active" }));
          m.push(label("q" + k, W / 2 + 112, y0 + k * h + 16, f.all ? `dužina ${k + 1}` : k < f.seenN ? "već viđen" : "nov", { size: 13 }));
        });
        m.push(center("n", 380, f.all ? `različitih na ${end}: ${f.n}` : `delovi do mesta ${f.at}, završno slovo ${end}`));
      } else if (f.done) {
        const best = bestEnd(s);
        m.push(label("h", W / 2, 124, "najduži deo koji se završava tim slovom", { anchor: "middle" }), ...table(best, (x) => (best[x] ? "found" : "ghost"), 160), center("d", 250, `odgovor: ${f.answer}`, 22));
      } else m.push(center("n", 140, f.runs ? `deonice: ${runs.map((r) => s.slice(r.from, r.from + r.n)).join(" | ")}` : "… x y z a b c d … x y z a b c …"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli azbuku od a do z ispisanu u krug, bez početka i kraja: posle z uvek dolazi a. Data je reč s. Od svih njenih neprekidnih, nepraznih delova broje se oni koji se mogu pročitati i u tom beskonačnom tekstu. Isti tekst se broji samo jednom, ma koliko se puta u s pojavio.</p>
        <pre>zab  ->  z, a, b, za, ab, zab      6
cac  ->  c, a                      2</pre>
        <p>Reč ima od 1 do 100.000 malih engleskih slova.</p>`],
      ["Podniz ili podniska", `
        <p>Reč „podniz“ se koristi za dve različite stvari. Ovde se traže <b>neprekidni</b> delovi (na engleskom substring), pa se slova ne smeju preskakati. U reči ${q("axb")} zato nema dela ${q("ab")}, iako bi se dobio brisanjem slova x. Razlika je objašnjena na stranici ${concept("podniz", "Subsequence and subarray")}.</p>`],
      ["Ključno zapažanje, sa dokazom", `
        <p>Uzmimo slovo c i neka je D dužina najdužeg ispravnog dela koji se u reči njime završava. Tvrdnja: različitih ispravnih delova koji se završavaju na c ima tačno D.</p>
        <ul><li><b>Najviše D.</b> Ispravan deo je potpuno određen poslednjim slovom i dužinom: pretposlednje slovo mora da bude ono ispred c u azbuci, slovo pre njega ono ispred, i tako do početka. Dva dela iste dužine sa istim krajem su zato isti tekst. A dužina je neki od brojeva 1, 2, … D, jer duži deo ne postoji.</li>
        <li><b>Najmanje D.</b> Najduži deo ima D slova. Kad mu se sa početka skida slovo po slovo, dobiju se delovi dužine D − 1, D − 2, … 1. Svi su ispravni, svi se završavaju na c, i različiti su jer su različite dužine.</li></ul>
        <p>Svaki deo ima tačno jedno poslednje slovo, pa se po svih 26 slova broji bez preklapanja. Odgovor je zbir tih 26 najvećih dužina.</p>`],
      ["Zamke", `
        <ul><li><b>Posle z dolazi a.</b> Par ${code("za")} je ispravan, a ${code("az")} nije.</li>
        <li><b>Broje se tekstovi, a ne mesta.</b> Zbir dužina po svim mestima daje broj svih pojavljivanja. U reči ${q("aaaa")} ih je 4, a različit tekst je samo jedan.</li>
        <li><b>Deo sme da bude duži od azbuke.</b> Reč od 27 slova ${q("abc…za")} je ispravna i nije ista kao ${q("a")}, iako im je poslednje slovo isto.</li></ul>`],
      ["Veličina odgovora", `<p>Najviše je kad cela reč ide azbukom. Najveće dužine za 26 slova su tada 100.000, 99.999, … 99.975, a zbir je 2.599.675. To staje u ${code("i32")}.</p>`],
      ["Srodni zadaci", `<p>„Koliko se završava baš ovde“ je pitanje i u zadatku <a href="../leetcode_0413_arithmetic_slices/index.html">Arithmetic Slices</a>. Tamo se dužine sabiraju, jer se broje mesta, a ovde se za svako slovo uzima najveća, jer se broje tekstovi. Uzastopne vrednosti, ali iz neuređenog niza, su u zadatku <a href="../leetcode_0128_longest_consecutive/index.html">Longest Consecutive Sequence</a>, a najduži neprekidan deo bez ponavljanja u zadatku <a href="../leetcode_0003_longest_substring/index.html">Longest Substring Without Repeating Characters</a>.</p>`],
    ],
  };

  // ---------- 1. skup svih delova ----------
  const all = {
    id: "skup", tab: "1. Skup delova", name: "Skup svih delova", file: "all_substrings", technique: ["Brute force", "Hash table"], title: "Ubaci svaki ispravan deo, skup izbaci ponovljene", height: 440,
    time: "O(n³)", space: "O(n)",
    lead: "Iz svakog mesta se deo produžava dok sledeće slovo nastavlja azbuku. Svaki takav deo ide u skup, a skup isti tekst čuva samo jednom. Na kraju se prebroji.",
    pro: "Radi tačno ono što piše u zadatku, bez ikakvog zapažanja", con: "Dugačka deonica ima oko n²/2 delova, a svaki se pri upisu u skup pročita ceo",
    why: [["Prednost", "Dobar uzor za proveru ostalih rešenja na malim ulazima."], ["Mana", "Za reč od 100.000 slova u jednoj deonici to je pet milijardi upisa."]],
    frames({ s }) {
      const f = [], runs = runsOf(s), found = new Set(), told = {};
      let tries = 0;
      f.push({ found: [], tries, hl: ["let mut found = HashSet::new();"], say: "Skup je prazan. Na slici kolona znači početno slovo dela, a red njegovu dužinu." });
      for (let i = 0; i < s.length; i++) {
        const run = runs.find((r) => i >= r.from && i < r.from + r.n), end = run.from + run.n, fresh = [], old = [];
        for (let e = i + 1; e <= end; e++) { const t = s.slice(i, e); tries++; (found.has(t) ? old : fresh).push(t); found.add(t); }
        const stop = end < s.length ? `Kod ${code(s[end])} se staje, jer ne dolazi posle ${code(s[end - 1])}.${never(told, "stop", " Nijedan duži deo odavde ne može da bude ispravan.")}` : "Staje se na kraju reči.";
        f.push({ at: i, end, fresh, found: [...found], old, tries, hl: end - i > 1 ? ["let mut end = start + 1;", "end += 1;"] : ["let mut end = start + 1;"], say: `Od mesta ${i}: ${parts(end - i)}, od ${q(s[i])}${end - i > 1 ? ` do ${q(s.slice(i, end))}` : ""}. ${!old.length ? `${fresh.length === 1 ? "Nov je" : "Svi su novi"}.` : !fresh.length ? `${old.length === 1 ? "Već je" : "Svi su već"} u skupu, pa se on ne menja.` : `Novih je ${fresh.length}, a ${old.length} ${plural(old.length, "je već", "su već", "je već")} u skupu.`} ${stop}` });
      }
      f.push({ found: [...found], tries, done: true, answer: found.size, hl: ["found.len() as i32"], say: `Bilo je ${tries} ${plural(tries, "upis", "upisa", "upisa")}, a u skupu ${plural(found.size, "je", "su", "je")} <b>${parts(found.size)}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const m = word(s, (i) => (f.done ? "seen" : f.at == null ? "idle" : i === f.at ? "compare" : i > f.at && i < f.end ? "active" : i < f.at ? "dim" : "idle"), 20, String);
      const starts = [...new Set(s)].sort(), rows = Math.max(...lengths(s)), cw = 70, x0 = (W - starts.length * cw) / 2 + 10, y0 = 128;
      m.push(label("h", x0 - 10, 98, "skup", { anchor: "end" }));
      starts.forEach((c, k) => {
        m.push(label("c" + c, x0 + k * cw + 32, y0 - 10, c, { anchor: "middle" }));
        range(rows).forEach((n) => {
          const t = range(n + 1).map((j) => ABC[(num(c) + j) % 26]).join(""), has = f.found.includes(t);
          m.push(mark.cell(`g${c}${n}`, x0 + k * cw, y0 + n * 25, cw - 4, 22, has ? t : "", { size: Math.min(14, Math.floor(60 / (t.length * 0.6))), state: !has ? "ghost" : f.fresh?.includes(t) ? "found" : f.old?.includes(t) ? "compare" : "seen" }));
        });
      });
      m.push(label("t", 60, 418, `upisa: ${f.tries}`), center("d", 418, f.done ? `odgovor: ${f.answer}` : `u skupu: ${f.found.length}`, f.done ? 22 : 17));
      return m;
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("gruba-sila", "gruba sila")}: nabroje se svi ispravni delovi, a ${concept("hashset", "HashSet")} se pobrine za ponovljene.</p>`],
      ["Zašto sme da se stane", `<p>Ako neko slovo ne nastavlja azbuku, svaki duži deo sa istim početkom sadrži isti loš par. Zato se na prvom takvom slovu prelazi na sledeći početak.</p>`],
      ["Koliko toga staje u skup", `<p>Pokušaja ima do n²/2, ali različitih delova mnogo manje. Svaki je određen početnim slovom i dužinom, pa ih je najviše 26 · n. U tom zapažanju je već seme sledeća dva rešenja: ako su dovoljna dva mala broja, tekst ne mora ni da se čuva.</p>`],
      ["Složenost", `<p><b>Vreme, O(n³)</b> u najgorem slučaju: n²/2 upisa, a heš svakog dela čita sva njegova slova. Kad su deonice kratke, posla je mnogo manje, otprilike n puta kvadrat dužine deonice. <b>Memorija, O(n)</b>: najviše 26 · n isečaka.</p>`],
      ["Detalji u Rustu", `<ul><li>Skup čuva ${concept("isecak", "isečke")} ${code("&[u8]")}, a ne kopije teksta. Isečak je pokazivač i dužina, 16 bajtova.</li><li>Dva isečka sa različitih mesta su jednaka kad im je sadržaj isti, i imaju isti heš. Zato skup prepoznaje isti tekst.</li><li>Funkcija ${code("follows")} je napisana unutar glavne, pa se rešenje kopira u jednom komadu.</li></ul>`],
    ],
  };

  // ---------- 2. najduži po završnom slovu ----------
  const byEnd = {
    id: "zavrsno_slovo", tab: "2. Po završnom slovu", name: "Najduži po završnom slovu", file: "longest_by_end", best: true, technique: ["Dynamic programming", "Direct addressing"], title: "Za svako slovo samo najveća dužina", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Za svako mesto se zna koliko je dug najduži ispravan deo koji se tu završava: za jedan duži od prethodnog ako slovo nastavlja azbuku, a inače jedan. Za svako od 26 slova se pamti najveća takva dužina, i zbir je odgovor.",
    pro: "Jedan prolaz, 26 brojača i vreme koje ne zavisi od oblika reči", con: "Zašto je zbir baš odgovor ne vidi se iz koda, nego traži dokaz",
    why: [["Zašto je izabrano", "Najbolja složenost, a na dugačkim rečima približno isto vreme po slovu za svaki oblik. Najgori slučaj mu je bolji nego kod deonica."], ["Kada gubi", "Kad reč ima dugačke deonice: tada je brže brojati deonice, jer se tabela ređe dira."]],
    frames({ s }) {
      const L = lengths(s), f = [], told = {};
      f.push({ upto: 0, hl: ["let mut longest = [0; 26];", "let mut wanted = 26;"], say: "Tabela ima po jedno polje za svako slovo, i svuda je nula. Pre prvog slova nema šta da se nastavi." });
      [...s].forEach((c, i) => {
        const x = num(c), before = bestEnd(s, i)[x], more = L[i] > before, go = L[i] > 1;
        f.push({ upto: i + 1, at: i, more, hl: more ? ["length = if x == wanted { length + 1 } else { 1 };", "longest[x] = length;"] : ["length = if x == wanted { length + 1 } else { 1 };", "if length > longest[x] {"],
          say: `Mesto ${i}, slovo ${code(c)}. ${go ? `Dolazi posle ${code(s[i - 1])}${c === "a" ? ", jer je azbuka u krug" : ""}, pa se svaki deo odatle produži: dužina je ${L[i]}.` : i ? `Ne dolazi posle ${code(s[i - 1])}, pa se kreće iznova: dužina je 1.` : "Prvo slovo je deo dužine 1."} ${more ? (before ? `To je više od dosadašnjih ${before}, pa se upisuje. ${L[i] - before === 1 ? "Nov je samo jedan tekst, onaj najduži." : `Novih tekstova je ${L[i] - before}.`}` : `Slovo ${code(c)} dosad nije bilo, pa se upisuje.`) : `Za ${code(c)} već piše ${before}, pa se ne menja.${never(told, "same", " Svi delovi koji se ovde završavaju su već izbrojani na ranijem mestu.")}`}` });
      });
      const best = bestEnd(s);
      f.push({ upto: s.length, done: true, answer: total(s), hl: ["longest.iter().sum()"], say: `Zbir tabele je ${range(26).filter((x) => best[x]).map((x) => best[x]).join(" + ")} = <b>${total(s)}</b>. Zbir svih dužina po mestima bi bio ${sum(L)}, ${sum(L) === total(s) ? "isto toliko, jer se ovde nijedan deo ne ponavlja" : `a razlika od ${sum(L) - total(s)} su ponovljeni delovi`}.` });
      return f;
    },
    draw(f, { s }) {
      const L = lengths(s), best = bestEnd(s, f.upto), here = f.at == null ? 0 : L[f.at];
      const m = [label("h0", W / 2, 18, "reč, a ispod najduži deo koji se završava na tom mestu", { anchor: "middle" })];
      m.push(...word(s, (i) => (f.done ? "seen" : f.at == null ? "idle" : i === f.at ? "compare" : i < f.at && i > f.at - here ? "active" : i < f.at ? "seen" : "idle"), 34));
      [...s].forEach((_, i) => m.push(mark.cell("l" + i, X(s, i), 80, CW - 6, 30, i < f.upto ? L[i] : "", { size: 16, state: i >= f.upto ? "ghost" : i === f.at ? "compare" : "seen" })));
      m.push(label("h1", W / 2, 154, "longest: najveća dužina za svako završno slovo", { anchor: "middle" }));
      m.push(...table(best, (x) => (f.at != null && num(s[f.at]) === x ? (f.more ? "active" : "compare") : f.done && best[x] ? "found" : best[x] ? "seen" : "ghost"), 190));
      m.push(center("d", 290, f.done ? `odgovor: ${f.answer}` : `zbir tabele: ${sum(best)}`, f.done ? 22 : 17));
      return m;
    },
    article: [
      ["Ideja", `<p>Dva mala koraka. Prvi je ${concept("dinamicko-programiranje", "dinamičko programiranje")} sa jednim zapamćenim brojem: najduži ispravan deo koji se završava ovde sledi iz onog koji se završava mesto ranije. Drugi je tabela najvećih vrednosti po slovu, ${concept("direktno-adresiranje", "direktno adresirana")} rednim brojem slova.</p>`],
      ["Zašto je najveća dužina ujedno i broj", `<p>Deo koji se završava na c je određen samo dužinom, jer se unazad azbuka čita na jedini način. Najduži od njih, sa D slova, na svom kraju sadrži sve kraće. Različitih je zato tačno D: po jedan za svaku dužinu od 1 do D. Ceo dokaz, sa slikom, je na tabu <a href="#zadatak">Zadatak</a>.</p>`],
      ["Zašto najveća, a ne zbir", `<p>Kad se isto slovo pojavi ponovo, sa dužinom L, njegovi delovi su dužina 1 do L. Oni do dosadašnje najveće dužine su već izbrojani. Novi su samo duži od nje. Uzimanje većeg od dva broja dodaje tačno njih.</p>`],
      ["Tačan odgovor u svakom trenutku", `<p>Posle svakog slova je zbir tabele odgovor za dosad pročitani početak reči. Slova zato mogu i da stižu jedno po jedno, a pamti se samo 26 brojeva, tekuća dužina i slovo koje se očekuje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: po slovu dva poređenja i najviše jedan upis. <b>Memorija, O(1)</b>: 26 brojeva, ma koliko reč bila dugačka.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("wanted")} čuva slovo koje bi produžilo deo. Pre početka je 26, a to nije nijedno slovo, pa prvo slovo ne traži posebnu proveru.</li><li>${code("if")} je izraz, i obe grane daju novu vrednost za ${code("length")}.</li><li>Tip brojeva u tabeli nije napisan. Određuje ga ${concept("sum-i-product", "sum")}, čiji rezultat je povratna vrednost ${code("i32")}.</li></ul>`],
    ],
  };

  // ---------- 3. deonice po početnom slovu ----------
  /** Najduža deonica po početnom slovu, posle prvih `upto` deonica. */
  const starts = (s, upto) => { const out = Array(26).fill(0); runsOf(s).slice(0, upto).forEach((r) => { const x = num(s[r.from]); out[x] = Math.max(out[x], r.n); }); return out; };
  const byStart = {
    id: "deonice", tab: "3. Deonice po početku", name: "Deonice po početnom slovu", file: "runs_by_start", technique: ["Grouping consecutive runs", "Repeated passes"], title: "Zapiši samo početke deonica, pa proširi udesno", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Reč se podeli na deonice. Od svake se zapiše samo jedan broj: dužina, uz slovo kojim počinje. Ostala slova dobiju svoje na kraju: deonica od n slova koja počinje sa x sadrži i onu od n − 1 slova koja počinje sledećim.",
    pro: "Tabela se dira jednom po deonici, pa su dugačke deonice jeftine", con: "Traži završno proširivanje u dva kruga, a kad su deonice kratke, gubi",
    why: [["Prednost", "Kad su deonice dugačke, u merenju je najbrže od 1.000 slova naviše."], ["Zamka", "Jedan krug proširivanja nije dovoljan: deonica koja počne kod y prelazi preko z na a i b."]],
    frames({ s }) {
      const runs = runsOf(s), f = [], told = {}, last = runs.length;
      f.push({ upto: 0, hl: ["let mut longest = [0; 26];"], say: "Ovog puta se za svako slovo pamti najduži ispravan deo koji njime <b>počinje</b>." });
      runs.forEach((r, k) => {
        const x = num(s[r.from]), before = starts(s, k)[x], more = r.n > before, t = s.slice(r.from, r.from + r.n);
        f.push({ upto: k + 1, run: k, more, hl: ["for run in s.as_bytes().chunk_by(follows) {", "*best = run.len().max(*best);"], say: `${k + 1}. deonica je ${q(t)}, od ${letters(r.n)}. Počinje sa ${code(s[r.from])}, ${more ? (before ? `gde je pisalo ${before}, pa se upisuje veći broj, ${r.n}.` : `pa se tu upisuje ${r.n}.`) : `a tu već piše ${before}, pa se ništa ne menja.`}${r.n > 1 ? never(told, "rest", " Ostala slova deonice se za sada ne diraju.") : ""}` });
      });
      const v = starts(s, last); let reach = 0;
      for (let k = 0; k < 52; k++) {
        const x = k % 26, was = reach; reach = Math.max(v[x], reach - 1, 0);
        if (reach === v[x]) continue;
        const old = v[x]; v[x] = reach;
        f.push({ upto: last, values: [...v], spread: x, circle: k < 26 ? 1 : 2, hl: ["reach = longest[x].max(reach.saturating_sub(1));", "longest[x] = reach;"], say: `${k < 26 ? "Prvi" : "Drugi"} krug, slovo ${code(ABC[x])}. Najduži deo od ${code(ABC[(x + 25) % 26])} ima ${letters(was)}. Bez prvog slova ostaje deo od ${code(ABC[x])} dužine ${reach}, a ${old ? `pisalo je ${old}` : "nije pisalo ništa"}.${k >= 26 ? never(told, "two", " Ovo se u prvom krugu nije moglo znati, jer se do z tada još nije stiglo.") : ""}` });
      }
      f.push({ upto: last, values: [...v], done: true, answer: sum(v), hl: ["longest.iter().sum::<usize>() as i32"], say: `Posle dva kruga svako slovo ima svoju pravu vrednost. Zbir je ${range(26).filter((x) => v[x]).map((x) => v[x]).join(" + ")} = <b>${sum(v)}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const runs = runsOf(s), v = f.values ?? starts(s, f.upto), of = (i) => runs.findIndex((r) => i >= r.from && i < r.from + r.n);
      const m = [label("h0", W / 2, 18, "reč, a ispod dužina deonice kod njenog prvog slova", { anchor: "middle" })];
      m.push(...word(s, (i) => (of(i) === f.run ? (runs[f.run].from === i ? "compare" : "active") : of(i) < f.upto ? "seen" : "idle"), 34));
      runs.forEach((r, k) => { if (k < f.upto) m.push(mark.cell("l" + k, X(s, r.from), 80, CW - 6, 30, r.n, { size: 16, state: k === f.run ? "compare" : "seen" })); });
      m.push(label("h1", W / 2, 154, "longest: najveća dužina za svako početno slovo", { anchor: "middle" }));
      const now = f.run == null ? null : num(s[runs[f.run].from]);
      m.push(...table(v, (x) => (x === now ? (f.more ? "active" : "compare") : x === f.spread ? "active" : f.spread != null && x === (f.spread + 25) % 26 ? "compare" : f.done && v[x] ? "found" : v[x] ? "seen" : "ghost"), 190));
      m.push(center("n", 262, f.spread != null ? `proširivanje, ${f.circle}. krug` : f.done ? "dva kruga su gotova" : f.upto ? `deonica: ${f.upto} od ${runs.length}` : "pre prve deonice", 16));
      m.push(center("d", 312, f.done ? `odgovor: ${f.answer}` : `zbir tabele: ${sum(v)}`, f.done ? 22 : 17));
      return m;
    },
    article: [
      ["Ideja", `<p>Ista osobina, gledana sa druge strane: ispravan deo je određen i <b>početnim</b> slovom i dužinom. Broj različitih delova koji počinju slovom x je zato najveća dužina takvog dela. A najduži delovi uvek počinju tamo gde počinje deonica, ili negde u njoj.</p>`],
      ["Proširivanje", `<p>Deonica od n slova koja počinje sa x daje n za x, n − 1 za sledeće slovo, n − 2 za ono posle njega. Umesto da se to upisuje za svaku deonicu, zapiše se samo prvi broj. Na kraju jedan prolaz kroz tabelu prenese vrednosti udesno, svaki put za jedan manje, i uzme veću od prenete i zapisane.</p>`],
      ["Zašto dva kruga", `<p>Tabela je kružna: sa z se prelazi na a. Prolaz počinje od a, a tada još ne zna šta dolazi sa kraja azbuke. Na kraju prvog kruga ${code("reach")} je tačan za z, pa drugi krug popravi početak. Treći ne treba. Prenos krene od najveće vrednosti u tabeli, a pun krug od nje je gotov najkasnije do kraja drugog prolaza.</p>`],
      ["Deonica duža od azbuke", `<p>Deonica od 30 slova se obiđe oko cele tabele i vrati na svoje početno slovo sa vrednošću 4. Tamo već piše 30, pa ostaje 30. Zato ni duge deonice ne traže poseban slučaj.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedan prolaz kroz reč i 52 koraka kroz tabelu. Tih 52 koraka se plati i za reč od jednog slova. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("chunk-by", "chunk_by")} deli isečak na najduže komade u kojima svaki susedni par ispunjava uslov. Dostupan je od Rusta 1.77.</li><li>${code("saturating_sub(1)")} od nule daje nulu, pa slova koja ne postoje ne prave negativne brojeve.</li><li>${code("(0..26).chain(0..26)")} daje dva kruga bez računanja ostatka. Vidi ${concept("chain", "chain")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 467, title: "Unique Substrings in Wraparound String", difficulty: "Srednje", url: "https://leetcode.com/problems/unique-substrings-in-wraparound-string/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: broji različite tekstove koji idu azbukom u krug, a to se van zagonetki ne traži; niz uzastopnih vrednosti je već na kartici najduzi-deo",
      summary: "Koliko različitih neprekidnih delova reči ide azbukom, kad posle z opet dolazi a.",
      topics: ["Dynamic programming", "Strings", "Subsequence and subarray"],
      techniques: ["Brute force", "Direct addressing", "Dynamic programming", "Grouping consecutive runs", "Hash table", "Repeated passes"],
      structures: ["Array", "HashSet", "String"],
      rust: ["as_bytes", "chain", "chunk_by", "Slice", "sum and product"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 16 }],
      presets: [
        { label: "Isti krajevi, različite dužine", values: { s: "zabcyzab" } },
        { label: "LeetCode 1", values: { s: "a" } },
        { label: "LeetCode 2", values: { s: "cac" } },
        { label: "LeetCode 3", values: { s: "zab" } },
        { label: "Isto slovo", values: { s: "aaaa" } },
        { label: "Unazad ne važi", values: { s: "dcbaz" } },
        { label: "Deonice koje se preklapaju", values: { s: "bcdabc" } },
        { label: "Jedna deonica", values: { s: "wxyzabcdef" } },
      ],
      parse(v) {
        const s = v.s.trim();
        if (!new RegExp(`^[a-z]{1,${MAX_N}}$`).test(s)) throw new Error(`s: za prikaz treba od 1 do ${MAX_N} malih slova a–z.`);
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), from = Math.floor(rnd() * 26);
        let x = from, s = "";
        while (s.length < n) { s += ABC[x]; x = rnd() < 0.7 ? (x + 1) % 26 : (from + Math.floor(rnd() * 4)) % 26; }
        return { s };
      },
      /** Nezavisno od scena: svaki deo se traži u dovoljno dugoj azbuci. */
      valid({ s }, got) {
        const endless = ABC.join("").repeat(3), set = new Set();
        for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (endless.includes(s.slice(i, j))) set.add(s.slice(i, j));
        return got === set.size;
      },
    },
    scenes: [task, all, byEnd, byStart],
    compare: {
      nLabel: "dužina reči",
      race: [10, 100, 1000],
      layouts: [["random", "slučajna slova"], ["short", "deonice 1–3"], ["runs", "deonice 1–40"], ["one", "jedna deonica"]],
      benchNote: "Medijana 15 merenja, a za skup svih delova pet, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiju reč, a sat se čita oko cele serije. Skup svih delova za jednu deonicu dužu od 1.000 slova nije meren, jer broj delova raste sa kvadratom dužine. U vreme ulazi i oslobađanje reči.",
      verdictTitle: "Izabrano: najduži po završnom slovu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 1e5, kinds = { random: "slučajna slova", short: "deonice 1–3", runs: "deonice 1–40", one: "jedna deonica" }, names = { all_substrings: "skup", runs_by_start: "deonice po početku" };
        const row = (l) => { const r = at(l, N); return `<tr><td>${kinds[l]}</td><td>${r.all_substrings == null ? "nije mereno" : t(r.all_substrings)}</td><td>${t(r.longest_by_end)}</td><td>${t(r.runs_by_start)}</td></tr>`; };
        const worst = (k) => Math.max(...Object.keys(kinds).map((l) => at(l, N)[k]));
        const loses = Object.keys(kinds).map((l) => { const items = bench[l].flatMap((r) => { const best = Object.keys(names).filter((k) => r[k] != null && r[k] < r.longest_by_end * 0.9).sort((a, b) => r[a] - r[b])[0]; return best ? [`n = ${num(r.n)}: ${names[best]} ${t(r[best])} prema ${t(r.longest_by_end)}`] : []; }); return items.length ? `<li>${kinds[l]}: ${items.join("; ")}</li>` : ""; }).join("");
        const o = at("one", 1000);
        return `<p>O(n) vremena i 26 brojeva memorije. Za reč od ${num(N)} slova:</p>
        <table><thead><tr><th>oblik reči</th><th>skup</th><th>po završnom slovu</th><th>deonice po početku</th></tr></thead><tbody>${Object.keys(kinds).map(row).join("")}</tbody></table>
        <ul><li><b>Zašto ne deonice po početku:</b> ista složenost, a nijedno nije brže za svaki oblik. Presuđuje najsporiji slučaj: ${t(worst("longest_by_end"))} za izabrano, prema ${t(worst("runs_by_start"))}. Uz to je kod izabranog kraći i nema završno proširivanje.</li>
        <li><b>Zašto ne skup:</b> za jednu deonicu od 1.000 slova mu treba ${t(o.all_substrings)}, a izabranom ${t(o.longest_by_end)}.</li></ul>
        <p><b>Gde izabrano gubi za više od 10 %</b>:</p><ul>${loses || "<li>ni na jednoj merenoj veličini</li>"}</ul>`;
      },
      article: [
        ["Od teksta do dva broja", `
          <p>Sva tri rešenja broje iste stvari, ali ih drugačije zapisuju:</p>
          <table><thead><tr><th>rešenje</th><th>deo je zapisan kao</th><th>šta se pamti</th></tr></thead><tbody>
          <tr><td>skup</td><td>ceo tekst</td><td>do 26 · n isečaka</td></tr>
          <tr><td>po završnom slovu</td><td>poslednje slovo i dužina</td><td>najveća dužina, 26 brojeva</td></tr>
          <tr><td>deonice po početku</td><td>prvo slovo i dužina</td><td>najveća dužina, 26 brojeva</td></tr></tbody></table>`],
        ["Otkud razlika između dva linearna rešenja", `<p>Izabrano za svako slovo uradi isti mali posao, pa je na dugačkim rečima vreme po slovu skoro isto za svaki oblik. Kod deonica posao dolazi na njihovim krajevima. Kad je deonica jedna, takvog posla skoro i nema. Kad su dugačke jedno do tri slova, on dolazi stalno, a procesor uz to teško pogađa gde će se deonica završiti. Na sasvim kratkim rečima se vidi i cena završnog proširivanja od 52 koraka.</p>`],
        ["Kad znati unapred oblik pomaže", `<p>Ako je poznato da reč ima dugačke deonice, brojanje po početku je bolji izbor. Na merenim rečima sa deonicama do 40 slova je to tačno od 1.000 slova naviše. Zadatak o obliku ne kaže ništa, pa je izabrano ono čiji je najsporiji slučaj brži.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Upis samo za poslednjih 26 mesta deonice.</b> Najveća dužina za slovo je uvek među njima. Izmereno je kao ${code("branching")}. Pomaže kod jedne dugačke deonice, a na dugačkim rečima od slučajnih slova je najsporije od linearnih.</li>
          <li><b>Skup parova (slovo, dužina).</b> Isto što i skup delova, ali bez heširanja teksta. I dalje ima n²/2 upisa za jednu deonicu.</li>
          <li><b>Sufiksni niz ili automat.</b> Broje različite delove bilo kog teksta. Ovde su nepotrebni, jer je ispravan deo određen sa dva broja.</li></ul>`],
      ],
    },
  });
})();
