// Valid Sudoku: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const X0 = 36, Y0 = 36, STEP = 40, CELL = 37, GAP = 5; // tabla
  const PX = 432, PS = 35, PC = 32; // trake desno od table
  const MID = PX + (9 * PS - 3) / 2, H = 432;
  const code = (t) => `<code>${t}</code>`;

  const squareOf = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);
  /** Polja jedne celine: 0 red, 1 kolona, 2 kvadrat. */
  const unitCells = (kind, u) => Array.from({ length: 9 }, (_, i) => (kind === 0 ? u * 9 + i : kind === 1 ? i * 9 + u : (Math.floor(u / 3) * 3 + Math.floor(i / 3)) * 9 + (u % 3) * 3 + (i % 3)));
  const unitsOf = (at) => { const r = Math.floor(at / 9), c = at % 9; return [r, c, squareOf(r, c)]; };
  const NAME = ["red", "kolona", "kvadrat"], IN = ["redu", "koloni", "kvadratu"];
  const FILLED = (b) => [...Array(81).keys()].filter((i) => b[i] !== ".");

  /** Po definiciji, celinu po celinu: prva cifra koja se negde ponavlja. */
  function firstClash(b) {
    for (const kind of [0, 1, 2]) for (let u = 0; u < 9; u++) {
      const cells = unitCells(kind, u).filter((i) => b[i] !== ".");
      for (const a of cells) for (const z of cells) if (a < z && b[a] === b[z]) return { kind, u, a, z };
    }
    return null;
  }
  const RESULT = (ok) => (ok ? "odgovor: true" : "odgovor: false");

  // ---------- zajedničko crtanje ----------
  const px = (c) => X0 + c * STEP + Math.floor(c / 3) * GAP;
  const py = (r) => Y0 + r * STEP + Math.floor(r / 3) * GAP;
  /** Tabla; `state(i)` daje stanje polja ili ništa za obično. */
  function grid(b, state) {
    const m = [];
    for (let i = 0; i < 9; i++) m.push(mark.text("ch" + i, px(i) + CELL / 2, Y0 - 12, i, { anchor: "middle", cls: "label", size: 13 }), mark.text("rh" + i, X0 - 12, py(i) + 24, i, { anchor: "end", cls: "label", size: 13 }));
    for (let i = 0; i < 81; i++) m.push(mark.cell("b" + i, px(i % 9), py(Math.floor(i / 9)), CELL, CELL, b[i] === "." ? "" : b[i], { size: 20, state: state(i) ?? (b[i] === "." ? "ghost" : "idle") }));
    return m;
  }
  const counter = (t) => mark.text("count", PX, 24, t, { cls: "label", size: 15 });
  const formula = (t, y = 412) => (t ? [mark.text("formula", MID, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);
  /** Traka od devet polja sa natpisom iznad. */
  const strip = (key, y, label, items) => [mark.text(key + "l", PX, y - 9, label, { cls: "label", size: 14 }), ...items.map((it, i) => mark.cell(key + i, PX + i * PS, y, PC, PC, it.text, { size: 17, state: it.state, sub: it.sub }))];
  /** Polja čitana pre tekućeg, tekuće i, ako postoji, ono sa kojim se sudara. */
  const reading = (f) => (i) => (i === f.at ? (f.bad ? "compare" : "found") : i === f.clash ? "compare" : f.at != null && f.b[i] !== "." && i < f.at ? "seen" : undefined);
  const others = (b, at) => unitsOf(at).map((u, kind) => unitCells(kind, u).find((i) => i < at && b[i] === b[at]));

  const END = (ok, n) => (ok ? `Pregledane su sve upisane cifre (${n}) i nijedna se ne ponavlja u svom redu, koloni ni kvadratu. Rezultat je <code>true</code>. To ne znači da tabla može i da se reši, jer se to ovde ne pita.` : "");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li je dosad upisano po pravilima", height: H, fromLeft: true,
    lead: "Data je tabla za sudoku, delimično popunjena. Vrati <code>true</code> ako se nijedna cifra ne ponavlja ni u jednom <b>redu</b>, ni u jednoj <b>koloni</b>, ni u jednom <b>kvadratu 3 × 3</b>. Prazna polja su tačke.",
    frames({ b }) {
      const bad = firstClash(b), n = FILLED(b).length, f = [];
      f.push({ say: `Tabla ima 81 polje, a upisanih cifara je ${n}. Redovi i kolone su ovde označeni brojevima od 0 do 8, kao u kodu. Deblji razmaci dele tablu na devet kvadrata 3 × 3.` });
      const why = ["Prvo pravilo: u redu nijedna cifra ne sme dvaput.", "Drugo pravilo: isto važi za kolonu.", "Treće pravilo: isto važi i za svaki od devet kvadrata. Njega je najlakše zaboraviti, jer dve iste cifre u kvadratu ne moraju da budu ni u istom redu ni u istoj koloni."];
      for (const kind of [0, 1, 2]) {
        const hit = bad?.kind === kind;
        const u = hit ? bad.u : [...Array(9).keys()].sort((x, y) => unitCells(kind, y).filter((i) => b[i] !== ".").length - unitCells(kind, x).filter((i) => b[i] !== ".").length || x - y)[0];
        f.push({ kind, u, pair: hit ? [bad.a, bad.z] : [], say: `${why[kind]} ${hit ? `Ovde je prekršeno: cifra ${b[bad.a]} je u ${IN[kind]} ${u} dva puta.` : `Na primer, ${NAME[kind]} ${u} je u redu, jer su sve upisane cifre različite.`}` });
        if (hit) break;
      }
      f.push({ kind: bad?.kind, u: bad?.u, pair: bad ? [bad.a, bad.z] : [], answer: !bad, text: RESULT(!bad), say: bad ? `Dovoljan je jedan prekršaj, pa je rezultat <code>false</code>.` : END(true, n) });
      return f;
    },
    draw(f, { b }) {
      const cells = f.u == null ? [] : unitCells(f.kind, f.u), left = [..."123456789"].filter((d) => !cells.some((i) => b[i] === d)).length;
      const m = [counter(`upisanih cifara: ${FILLED(b).length}`), ...grid(b, (i) => (f.pair?.includes(i) ? "compare" : cells.includes(i) ? "active" : undefined))];
      if (cells.length) m.push(...strip("u", 120, `${NAME[f.kind]} ${f.u}`, cells.map((i) => ({ text: b[i] === "." ? "" : b[i], state: f.pair.includes(i) ? "compare" : b[i] === "." ? "ghost" : "active" }))), mark.text("left", PX, 190, f.pair.length ? `${b[f.pair[0]]} se ponavlja` : `sve različite, nedostaje još ${left}`, { cls: "label", size: 15 }));
      return [...m, ...formula(f.text, 270)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Neko je počeo da rešava sudoku. Treba reći da li je dosad nešto pogrešio, i to samo u najužem smislu: da li je neku cifru upisao tamo gde ista već postoji u istom redu, koloni ili kvadratu.</p>
        <p>Primeri sa LeetCode-a su skoro iste table. U prvoj je sve u redu. U drugoj je prva petica zamenjena osmicom, pa osmice ima dvaput i u koloni 0 i u gornjem levom kvadratu.</p>`],
      ["Šta se ne pita", `
        <p><b>Ne pita se da li tabla može da se reši.</b> Pogledaj primer „Važeća, a nerešiva“. U redu 0 nedostaje samo 9, ali 9 već stoji u poslednjoj koloni. Nijedna cifra se ne ponavlja, pa je odgovor <code>true</code>, iako je tabla beznadežna.</p>
        <p>Rešavanje table je <a href="../leetcode_0037_sudoku_solver/index.html">sledeći zadatak</a>, i mnogo je teže.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tabla je uvek 9 × 9</b>, pa nema ni praznih redova ni drugih veličina.</li>
        <li><b>Znakovi su samo cifre od 1 do 9 i tačka.</b> Nule nema. Ulaz ne mora posebno da se proverava.</li></ul>`],
      ["Koji je ovo kvadrat", `
        <p>Red i kolona polja su poznati. Kvadrat se računa: <code>row / 3</code> kaže u kojoj je traci kvadrata polje po visini, a <code>col / 3</code> po širini. Deljenje je celobrojno, pa redovi 0, 1 i 2 daju 0, redovi 3, 4 i 5 daju 1, i tako dalje.</p>
        <p>Od ta dva broja se pravi jedan, od 0 do 8: <code>row / 3 * 3 + col / 3</code>. Množenje sa 3 nije suvišno, iako liči na poništavanje deljenja. Za red 7 je <code>7 / 3 * 3</code> jednako 6, a ne 7.</p>
        <pre>0 1 2
3 4 5     brojevi kvadrata
6 7 8</pre>`],
      ["Četiri rešenja", `
        <ol><li>Po definiciji: svaku cifru uporedi sa svima koje joj mogu smetati.</li>
        <li>Skup zapisa: pamti „ova cifra je viđena u ovom redu“ u jednom <code>HashSet</code>-u.</li>
        <li>Tabele: isto pamćenje, ali u nizovima, bez heša.</li>
        <li>Bitmaske: ceo skup viđenih cifara staje u jedan broj.</li></ol>`],
    ],
  };

  // ---------- 1. po definiciji ----------
  const definition = {
    id: "po_definiciji", tab: "1. Po definiciji", name: "Po definiciji", file: "by_definition", title: "Svaku cifru uporedi sa svima koje joj smetaju", height: H, fromLeft: true,
    time: "O(1)", space: "O(1)",
    lead: "Za svaku upisanu cifru pogledaj ceo njen red, celu kolonu i ceo kvadrat. Ako se ista cifra nađe još negde, tabla nije ispravna.",
    pro: "Ništa se ne pamti", con: "Isti red se čita iznova za svaku njegovu cifru",
    why: [["Prednost", "Doslovan prevod pravila, bez ijedne pomoćne strukture."], ["Mana", "Svaki par cifara se poredi dvaput, jednom sa svake strane."]],
    frames({ b }) {
      const f = [], cells = FILLED(b);
      let n = 0;
      for (const [k, at] of cells.entries()) {
        const r = Math.floor(at / 9), c = at % 9, top = Math.floor(r / 3) * 3, left = Math.floor(c / 3) * 3;
        let clash = null, kind = null;
        for (let i = 0; i < 9 && clash == null; i++) {
          const sq = (top + Math.floor(i / 3)) * 9 + left + (i % 3);
          for (const [j, o] of [r * 9 + i, i * 9 + c, sq].entries()) {
            if (o === at) continue;
            n++;
            if (b[o] === b[at]) { clash = o; kind = j; break; }
          }
        }
        if (clash != null) {
          f.push({ at, clash, kind, bad: true, n, hl: ["(0..9).any(|i| {"], say: `Cifra ${b[at]} na polju (${r}, ${c}): ista stoji i na polju (${Math.floor(clash / 9)}, ${clash % 9}), u istom ${IN[kind]}. Dalje se ne traži.` });
          f.push({ at, clash, kind, bad: true, n, answer: false, text: RESULT(false), hl: ["board[row][col] != '.'"], say: `Jedan sudar je dovoljan. Spoljašnji <code>any</code> daje <code>true</code>, a uzvičnik ispred njega to okrene u <code>false</code>. Druga cifra iz para nije ni morala da bude pročitana kao tekuća.` });
          return f;
        }
        f.push({ at, n, hl: k ? ["board[row][col] != '.'"] : ["let (top, left)", "(i != col", "(i != row", "(r, c) != (row, col)"], say: k ? `Cifra ${b[at]} na polju (${r}, ${c}): u redu ${r}, koloni ${c} i kvadratu ${squareOf(r, c)} nema druge iste.` : `Prva upisana cifra je ${b[at]}, na polju (${r}, ${c}). Uporedi se sa celim redom, kolonom i kvadratom. Samo sebe mora da preskoči, inače bi svaka cifra „smetala“ sama sebi. Zato svaki deo uslova prvo proverava da li je to drugo polje.` });
      }
      f.push({ n, answer: true, text: RESULT(true), hl: ["!(0..81)"], say: cells.length ? END(true, cells.length) : "Tabla je prazna, pa nema šta da se ponovi. Rezultat je <code>true</code>." });
      return f;
    },
    draw(f, { b }) {
      const u = f.at == null ? null : unitsOf(f.at), zone = u ? new Set(u.flatMap((v, kind) => unitCells(kind, v))) : new Set();
      const m = [counter(`poređenja: ${f.n}`), ...grid(b, (i) => (i === f.at ? (f.bad ? "compare" : "found") : i === f.clash ? "compare" : zone.has(i) ? "active" : undefined))];
      if (u) u.forEach((v, kind) => m.push(...strip("s" + kind, 80 + kind * 84, `${NAME[kind]} ${v}`, unitCells(kind, v).map((i) => ({ text: b[i] === "." ? "" : b[i], state: i === f.at ? (f.bad ? "compare" : "found") : i === f.clash ? "compare" : b[i] === "." ? "ghost" : "active" })))));
      return [...m, ...formula(f.text, 340)];
    },
    article: [
      ["Ideja", `
        <p>Pravilo kaže da se cifra ne ponavlja u redu, koloni ni kvadratu. Najprostije je da se to doslovno proveri. Za svaku cifru se pregledaju sva polja koja sa njom dele neku od te tri celine.</p>
        <p>To je <a href="../../concepts/gruba-sila.html">gruba sila</a>: ništa se ne pamti između dva polja, pa se isti red čita onoliko puta koliko ima cifara.</p>`],
      ["Zašto je tačno", `
        <p>Ako se neka cifra ponavlja, postoje dva polja sa njom u istoj celini. Kad petlja dođe do prvog od njih, pregledom te celine nailazi na drugo. Ništa ne može da promakne.</p>
        <p>Obrnuto, sudar se prijavljuje samo kad su dva <b>različita</b> polja sa istom cifrom u istoj celini, a to je baš prekršaj pravila.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje sa sobom.</b> Bez uslova <code>i != col</code>, <code>i != row</code> i <code>(r, c) != (row, col)</code> svaka tabla sa bar jednom cifrom bi bila neispravna.</li>
        <li><b>Prazna polja.</b> Tačka se ponavlja skoro u svakom redu, i to je dozvoljeno. Zato se polja sa tačkom preskaču pre poređenja.</li>
        <li><b>Kvadrat nije isto što i okolina polja.</b> Ne gleda se osam suseda, nego kvadrat kome polje pripada. Za polje u uglu kvadrata to su sasvim druga polja.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Polja ima najviše 81, a za svako se gleda 8 drugih u redu, 8 u koloni i 8 u kvadratu. To je najviše 81 · 24 = 1944 poređenja. Veličina ulaza se nikad ne menja, pa je i to <b>O(1)</b>.</p>
        <p>O(1) ovde ne govori mnogo, jer isto važi za sva četiri rešenja. Korisnije je zamisliti tablu n × n: tada bi ovo bilo O(n³), jer svako od n² polja gleda oko 3n drugih. Ostala rešenja bi bila O(n²).</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..81).any(...)</code> staje na prvom sudaru. Uzvičnik ispred zagrade pretvara „postoji sudar“ u „tabla je ispravna“.</li>
        <li>Broj polja <code>at</code> se rastavlja na red i kolonu sa <code>(at / 9, at % 9)</code>, pa je dovoljna jedna petlja.</li>
        <li>Parovi se porede odjednom: <code>(r, c) != (row, col)</code> je tačno čim se razlikuje bar jedan od dva broja.</li>
        <li>Funkcija prima tablu u vlasništvo, jer tako traži LeetCode. Pomoćnoj funkciji je dovoljna pozajmica <code>&amp;[Vec&lt;char&gt;]</code>.</li></ul>`],
    ],
  };

  // ---------- kadrovi zajednički za tri rešenja koja pamte ----------
  function remember(b, words) {
    const f = [], cells = FILLED(b), seen = [0, 1, 2].map(() => Array.from({ length: 9 }, () => new Set()));
    const snap = (at) => unitsOf(at).map((u, kind) => [...seen[kind][u]]);
    f.push({ b, at: null, size: 0, ...words.start(cells.length) });
    for (const [k, at] of cells.entries()) {
      const us = unitsOf(at), d = b[at], before = snap(at), kind = us.findIndex((u, j) => seen[j][u].has(d));
      if (kind >= 0) {
        const clash = others(b, at)[kind];
        // Skup upisuje jedan po jedan zapis, pa pre sudara stigne da upiše prethodne.
        const size = 3 * k + kind;
        f.push({ b, at, clash, kind, bad: true, before, size, ...words.clash(at, clash, kind, k) });
        f.push({ b, at, clash, kind, bad: true, before, size, answer: false, text: RESULT(false), hl: ["return false;"], say: `Rezultat je <code>false</code>. ${k + 1 < cells.length ? `Pročitanih cifara je ${k + 1} od ${cells.length}, a ostatak table nije ni pogledan.` : "Ponavljanje je otkriveno tek na poslednjoj cifri."}` });
        return f;
      }
      us.forEach((u, j) => seen[j][u].add(d));
      f.push({ b, at, before, size: 3 * k + 3, ...words.step(at, k) });
    }
    f.push({ b, at: null, size: 3 * cells.length, answer: true, text: RESULT(true), hl: [words.last], say: cells.length ? END(true, cells.length) : "Tabla je prazna, pa nema šta da se ponovi. Rezultat je <code>true</code>." });
    return f;
  }
  const where = (at) => `(${Math.floor(at / 9)}, ${at % 9})`;

  // ---------- 2. skup zapisa ----------
  const SET_NAMES = (at, d) => { const r = Math.floor(at / 9), c = at % 9; return [`Row(${r}, '${d}')`, `Col(${c}, '${d}')`, `Square(${Math.floor(r / 3)}, ${Math.floor(c / 3)}, '${d}')`]; };
  const set = {
    id: "skup", tab: "2. Skup zapisa", name: "Skup zapisa", file: "hash_set", title: "Svaka cifra ostavlja tri zapisa u skupu", height: H, fromLeft: true,
    time: "O(1)", space: "O(1)",
    lead: "Za svaku cifru se u jedan <code>HashSet</code> upišu tri zapisa: u kom je redu, koloni i kvadratu viđena. Ako neki zapis već postoji, cifra se ponavlja.",
    pro: "Najlakše se čita i menja", con: "Daleko najsporije: tri računanja heša po cifri",
    why: [["Prednost", "Jedan prolaz i jedna struktura; novo pravilo je samo još jedan zapis."], ["Mana", "Heš i rast skupa koštaju mnogo više od svega ostalog."]],
    frames({ b }) {
      return remember(b, {
        last: "for (row, line) in board",
        start: () => ({ hl: ["let mut seen = HashSet::new();"], say: "Skup je na početku prazan. Polja se čitaju red po red, a tačke se preskaču." }),
        step: (at, k) => ({ hl: ["Seen::Row(row, digit)", "Seen::Col(col, digit)", "Seen::Square(row / 3"], say: k ? `Cifra ${b[at]} na polju ${where(at)}: sva tri zapisa su nova.` : `Cifra ${b[at]} na polju ${where(at)} ostavlja tri zapisa. Svaki čuva i vrstu celine. Bez toga bi se „red 3, cifra 5“ i „kolona 3, cifra 5“ pomešali, pa bi ispravna tabla delovala neispravno.` }),
        clash: (at, clash, kind) => ({ hl: ["if !fresh {"], say: `Cifra ${b[at]} na polju ${where(at)}: zapis ${code(SET_NAMES(at, b[at])[kind])} već postoji. Ostavilo ga je polje ${where(clash)}. <code>insert</code> zato vraća <code>false</code>${kind < 2 ? ", a <code>&amp;&amp;</code> ostale zapise i ne pokušava" : ""}.${kind === 2 ? " Red i kolona su bili u redu, pa bi bez trećeg pravila greška promakla." : ""}` }),
      });
    },
    draw(f, { b }) {
      const m = [counter(`zapisa u skupu: ${f.size}`), ...grid(b, reading(f))];
      if (f.at != null) SET_NAMES(f.at, b[f.at]).forEach((t, j) => m.push(mark.text("n" + j, PX, 82 + j * 78, `${NAME[j]} ${unitsOf(f.at)[j]}`, { cls: "label", size: 14 }), mark.cell("k" + j, PX, 91 + j * 78, 9 * PS - 3, 38, t, { size: 17, state: f.bad ? (j < f.kind ? "seen" : j === f.kind ? "compare" : "ghost") : "found" })));
      return [...m, ...formula(f.text, 340)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se za svaku cifru ponovo čita ceo red, zapamti se šta je dosad viđeno. Dovoljan je jedan skup ako zapis kaže sve što treba: o kojoj je celini reč i koja je cifra.</p>
        <p>Ovo je isti korak kao u zadatku <a href="../leetcode_0001_two_sum/index.html">Two Sum</a>: pitanje „da li sam ovo već video“ rešava se pamćenjem, a ne ponovnim traženjem.</p>`],
      ["Zašto je tačno", `
        <p>Zapis nastaje tačno onda kad je cifra viđena u toj celini. Drugo polje sa istom cifrom u istoj celini pravi potpuno isti zapis, a skup ne prima duplikate. Zato <code>insert</code> vraća <code>false</code> tačno onda kad je pravilo prekršeno.</p>`],
      ["Zamke", `
        <ul><li><b>Vrsta celine mora da bude deo zapisa.</b> Često se vidi par (broj, cifra) u jednom zajedničkom skupu. Tada se red 3 i kolona 3 mešaju. Ovde to sprečava <code>enum</code>, jer su <code>Row(3, '5')</code> i <code>Col(3, '5')</code> različite vrednosti.</li>
        <li><b>Redosled uslova.</b> <code>&amp;&amp;</code> staje na prvom neuspehu, pa neki zapisi ne budu upisani. To ne smeta, jer se odmah zatim izlazi.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Najviše 81 · 3 = 243 zapisa, dakle najviše 243 upisa u skup. Pošto je tabla uvek iste veličine, i vreme i memorija su <b>O(1)</b>. Za tablu n × n bi oboje bilo O(n²).</p>
        <p>Isti broj koraka imaju i sledeća dva rešenja. Ipak je ovo mnogo sporije, jer je korak skuplji: za svaki zapis se računa heš, a skup nekoliko puta raste i seli sadržaj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>HashSet::insert</code> vraća <code>true</code> ako je vrednost nova. Zato nije potrebno prvo pitati <code>contains</code>, pa onda upisivati. Više o tome je na stranici <a href="../../concepts/hashset.html">HashSet</a>.</li>
        <li><a href="../../concepts/enum.html"><code>enum</code></a> može da bude ključ ako ima <code>PartialEq</code>, <code>Eq</code> i <code>Hash</code>. Sva tri se dobijaju iz <code>#[derive(...)]</code>.</li>
        <li><code>for (col, &amp;digit) in line.iter().enumerate()</code> odmah kopira znak iz reference, pa je <code>digit</code> običan <code>char</code>.</li></ul>`],
    ],
  };

  // ---------- 3. tabele ----------
  const tables = {
    id: "tabele", tab: "3. Tabele", name: "Tabele", file: "seen_tables", title: "Za svaku celinu po devet polja: viđeno ili ne", height: H, fromLeft: true,
    time: "O(1)", space: "O(1)",
    lead: "Celina i cifra su mali brojevi, pa heš nije potreban. Tri tabele 9 × 9 pamte da li je cifra viđena, a njihovo mesto se odmah izračuna.",
    pro: "Brzo i bez ijedne alokacije", con: "Tri tabele od po 81 bajt",
    why: [["Prednost", "Ista ideja kao skup, ali je upit samo čitanje iz niza."], ["Mana", "Za podatak od jednog bita troši se ceo bajt."]],
    frames({ b }) {
      return remember(b, {
        last: "for (row, line) in board",
        start: () => ({ hl: ["let mut rows", "let mut cols", "let mut boxes"], say: "Tri tabele, sve popunjene sa <code>false</code>. U <code>rows</code> prvi broj bira red, a drugi cifru. Isto tako <code>cols</code> za kolone i <code>boxes</code> za kvadrate." }),
        step: (at, k) => ({ hl: ["rows[row][d] = true;", "cols[col][d] = true;", "boxes[square][d] = true;"], say: k ? `Cifra ${b[at]} na polju ${where(at)}: na mestu ${+b[at] - 1} su sve tri trake bile prazne. Sada su označene.` : `Cifra ${b[at]} na polju ${where(at)}. Cifre idu od 1, a mesta u nizu od 0, pa je njeno mesto ${+b[at] - 1}. U sve tri trake je tu bilo prazno, dakle cifra je nova, i mesto se označi. Desno se uvek vide samo trake tekućeg polja.` }),
        clash: (at, clash, kind) => ({ hl: ["if rows[row][d] || cols[col][d]"], say: `Cifra ${b[at]} na polju ${where(at)}: u ${IN[kind]} ${unitsOf(at)[kind]} je mesto ${+b[at] - 1} već označeno. Ista cifra stoji na polju ${where(clash)}.${kind === 2 ? " Red i kolona su čisti. Grešku vidi samo kvadrat." : ""}` }),
      });
    },
    draw(f, { b }) {
      const m = [counter("označeno je ono što je viđeno"), ...grid(b, reading(f))];
      if (f.at != null) unitsOf(f.at).forEach((u, j) => m.push(...strip("t" + j, 80 + j * 92, `${["rows", "cols", "boxes"][j]}[${u}]`, [..."123456789"].map((d, i) => ({ text: d, sub: i, state: d === b[f.at] ? (f.before[j].includes(d) ? "compare" : f.bad ? "idle" : "found") : f.before[j].includes(d) ? "seen" : "ghost" })))));
      return [...m, ...formula(f.text, 366)];
    },
    article: [
      ["Ideja", `
        <p>Skup iz prethodnog rešenja odgovara na pitanje „da li je ova cifra viđena u ovoj celini“. Mogućih pitanja ima samo 3 · 9 · 9 = 243. Toliko malo da svako može da dobije svoje mesto u nizu.</p>
        <p>To je <a href="../../concepts/direktno-adresiranje.html">direktno adresiranje</a>: ključ je odmah i adresa, pa nema ni heša ni traženja.</p>`],
      ["Zašto je tačno", `
        <p>Mesto <code>rows[r][d]</code> je <code>true</code> tačno onda kad je cifra viđena u redu <code>r</code>. Isto važi za druge dve tabele. Pre upisa se proveravaju sva tri mesta, pa drugo pojavljivanje cifre ne može da prođe neprimećeno.</p>`],
      ["Zamke", `
        <ul><li><b>Pomeraj za jedan.</b> Cifre su od 1 do 9, a mesta od 0 do 8. Ako se zaboravi oduzimanje, devetka izlazi iz niza i program puca.</li>
        <li><b>Znak nije broj.</b> <code>'5' as usize</code> je 53, jer je to kod znaka. Zato se oduzima kod znaka <code>'1'</code>.</li>
        <li><b>Redosled.</b> Prvo provera, pa upis. Obrnutim redom bi svaka cifra našla samu sebe.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Najviše 81 polje, za svako tri čitanja i tri upisa. Tabele zauzimaju 3 · 81 = 243 bajta, na steku, bez ijedne alokacije. Sve je <b>O(1)</b>, a za tablu n × n bi bilo O(n²) i vreme i memorija.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>[[false; 9]; 9]</code> je niz od devet nizova po devet. Tri takve tabele su tri nezavisne promenljive.</li>
        <li><code>||</code> staje na prvom <code>true</code>, pa se ostale tabele tada ne čitaju.</li>
        <li><code>bool</code> zauzima ceo bajt. Sledeće rešenje isto stanje čuva u pojedinačnim bitovima.</li></ul>`],
    ],
  };

  // ---------- 4. bitmaske ----------
  const bits = (list) => Array.from({ length: 9 }, (_, i) => (list.includes(String(9 - i)) ? 1 : 0));
  const bin = (list) => { const s = bits(list).join(""); return `0b${s[0]}_${s.slice(1, 5)}_${s.slice(5)}`; };
  const masks = {
    id: "bitmaske", tab: "4. Bitmaske", name: "Bitmaske", file: "bitmask", best: true, technique: ["Bitmask"], title: "Skup viđenih cifara je jedan broj", height: H, fromLeft: true,
    time: "O(1)", space: "O(1)",
    lead: "Za svaki red, kolonu i kvadrat čuva se po jedan broj. Njegov bit <code>d − 1</code> je 1 ako je cifra <code>d</code> viđena. Jednim poređenjem se proveravaju sva tri pravila.",
    pro: "54 bajta i jedno poređenje po cifri", con: "Treba znati operacije nad bitovima",
    why: [["Zašto baš ovo", "Brzo kao tabele, a skupovi staju u mnogo manje memorije."], ["Šta donosi dalje", "Isti zapis je osnova za brzo rešavanje sudokua u sledećem zadatku."]],
    frames({ b }) {
      const bitHl = "let bit = 1 <<", test = "(rows[row] | cols[col] | boxes[square]) & bit != 0";
      return remember(b, {
        last: "for (row, line) in board",
        start: () => ({ hl: ["let mut rows", "let mut cols", "let mut boxes"], say: "Po devet brojeva za redove, kolone i kvadrate. Nula znači da nijedna cifra još nije viđena. Bitovi se čitaju zdesna: krajnji desni pripada cifri 1, a krajnji levi cifri 9." }),
        step: (at, k) => ({ hl: k ? [test, "rows[row] |= bit;", "cols[col] |= bit;", "boxes[square] |= bit;"] : [bitHl, test, "rows[row] |= bit;"], say: k ? `Cifra ${b[at]} na polju ${where(at)}: u uniji na njenom mestu stoji nula, pa je nova. Bit se uključuje u sva tri broja.` : `Cifra ${b[at]} na polju ${where(at)}. Jedinica pomerena ulevo za ${+b[at] - 1} mesta je maska u kojoj je uključen samo njen bit. Operator <code>|</code> spaja tri skupa u uniju: sve cifre koje ovde ne smeju. Na tom mestu je nula, pa je cifra nova. Zatim se bit uključuje u sva tri broja.` }),
        clash: (at, clash, kind) => ({ hl: [bitHl, test], say: `Cifra ${b[at]} na polju ${where(at)}: u uniji je njen bit već uključen, pa <code>&amp;</code> ne daje nulu. Došao je iz ${["reda", "kolone", "kvadrata"][kind]} ${unitsOf(at)[kind]}, gde ista cifra stoji na polju ${where(clash)}. Kod ne mora ni da zna koja je celina kriva.` }),
      });
    },
    draw(f, { b }) {
      const m = [counter("bit je 1 ako je cifra viđena"), ...grid(b, reading(f))];
      if (f.at != null) {
        const now = (j) => (f.bad ? f.before[j] : [...f.before[j], b[f.at]]), cur = 9 - +b[f.at];
        unitsOf(f.at).forEach((u, j) => m.push(...strip("m" + j, 70 + j * 82, `${["rows", "cols", "boxes"][j]}[${u}] = ${bin(now(j))}`, bits(now(j)).map((v, i) => ({ text: v, sub: 9 - i, state: i === cur ? (f.before[j].includes(b[f.at]) ? "compare" : f.bad ? "idle" : "found") : v ? "seen" : "ghost" })))));
        const all = f.before.flat();
        m.push(...strip("m3", 316, "unija pre upisa", bits(all).map((v, i) => ({ text: v, sub: 9 - i, state: i === cur ? (f.bad ? "compare" : "active") : v ? "seen" : "ghost" }))));
      }
      return [...m, ...formula(f.text, f.at == null ? 340 : 400)];
    },
    article: [
      ["Ideja", `
        <p>Tabela za jedan red ima devet polja tipa da ili ne. Toliko staje u devet bitova, dakle u jedan <code>u16</code>. Ceo skup viđenih cifara je tada jedan običan broj, koji se naziva <a href="../../concepts/bitmaska.html">bitmaska</a>.</p>
        <p>Dobitak nije samo u memoriji. Nad celim skupom se radi odjednom: <code>|</code> pravi uniju, <code>&amp;</code> presek. Zato se sva tri pravila proveravaju jednim izrazom.</p>`],
      ["Zašto je tačno", `
        <p>Bit <code>d − 1</code> u <code>rows[r]</code> je uključen tačno onda kad je cifra <code>d</code> viđena u redu <code>r</code>. Unija tri broja ima taj bit ako ga ima bar jedan od njih. Presek sa maskom jedne cifre ostavlja samo taj bit, pa je rezultat različit od nule tačno onda kad je cifra već viđena u redu, koloni ili kvadratu.</p>
        <p>Ovako to izgleda u početnom primeru, kad se naiđe na drugu peticu:</p>
        <pre>rows[7]           0b1_0000_1001     viđene 9, 4, 1
cols[8]           0b0_0000_0101     viđene 3, 1
boxes[8]          0b0_1001_0000     viđene 8, 5
unija             0b1_1001_1101
cifra 5           0b0_0001_0000
unija &amp; cifra     0b0_0001_0000     nije nula: ponavlja se</pre>`],
      ["Zamke", `
        <ul><li><b>Prioritet operatora.</b> U Rustu <code>&amp;</code> ide pre <code>!=</code>, pa je izraz ispravan i bez dodatnih zagrada oko njega. U jezicima C, C++ i Java je obrnuto, i tamo su zagrade obavezne. Zagrade oko <code>|</code> su potrebne svuda.</li>
        <li><b>Širina broja.</b> Devet bitova ne staje u <code>u8</code>. Pomeranje za 8 mesta bi tu izazvalo grešku, pa je najmanji dovoljan tip <code>u16</code>.</li>
        <li><b>Uključivanje sa <code>+=</code>.</b> Sabiranje radi samo ako bit nije već uključen, inače prelazi na sledeći. <code>|=</code> je uvek bezbedno.</li></ul>`],
      ["Složenost sa brojevima", `
        <p>Najviše 81 polje, i za svako jedno poređenje i tri upisa. Memorija je 27 brojeva po dva bajta, ukupno <b>54 bajta</b>, prema 243 bajta kod tabela. Sve je O(1), jer se veličina table ne menja.</p>
        <p>Za tablu n × n vreme bi bilo O(n²). Maske bi ostale jedan broj sve dok cifara nema više od 64, odnosno 128 sa <code>u128</code>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>digit as u32 - '1' as u32</code> je broj mesta za <a href="../../concepts/pomeranje-bitova.html">pomeranje</a>. Tip jedinice u <code>1 &lt;&lt; …</code> Rust zaključuje iz poređenja sa <code>u16</code>.</li>
        <li><code>[0u16; 9]</code> je niz na stack-u, bez alokacije.</li>
        <li>Nije potrebno znati koje je pravilo prekršeno. Kad bi trebalo, tri broja bi se proverila odvojeno.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad je skup mali i poznat unapred, jedan broj može da ga zameni. U zadatku <a href="../leetcode_0037_sudoku_solver/index.html">Sudoku Solver</a> se iz iste unije dobija i više: komplement kaže koje cifre <b>smeju</b>, a broj jedinica koliko ih ima.</p>`],
    ],
  };

  // ---------- slučajne table ----------
  const FULL = "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
  const shuffled = (rnd, a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  LC.start({
    number: 36, title: "Valid Sudoku", difficulty: "Srednje", url: "https://leetcode.com/problems/valid-sudoku/",
    meta: {
      date: "2026-12-13", card: "samo vežba: provera pravila jedne igre, obični skupovi", summary: "Proveri da li se na sudoku tabli neka cifra ponavlja u redu, koloni ili kvadratu.",
      topics: ["Hash table", "Array", "Bit manipulation"],
      techniques: ["Bitmask", "Direct addressing", "Brute force"],
      structures: ["HashSet", "Matrix", "Array"],
      rust: ["any and all", "enum", "enumerate", "Bit shifts"],
    },
    input: {
      fields: [{ id: "board", label: "board", size: 46 }],
      presets: [
        { label: "Ista cifra samo u kvadratu", values: { board: "53..7.... 6..1.5... .98....6. 8...6...3 4..8.3..1 ......... .6....58. ...4.9..5 ....8..79" } },
        { label: "LeetCode 1", values: { board: "53..7.... 6..195... .98....6. 8...6...3 4..8.3..1 7...2...6 .6....28. ...419..5 ....8..79" } },
        { label: "LeetCode 2", values: { board: "83..7.... 6..195... .98....6. 8...6...3 4..8.3..1 7...2...6 .6....28. ...419..5 ....8..79" } },
        { label: "Važeća, a nerešiva", values: { board: "12345678. ........9 ......... ......... ......... ......... ......... ......... ........." } },
        { label: "Ponavljanje u redu", values: { board: "......... .7......2 ......... 4...1...4 ......... ......... ..3...... ......... ........." } },
        { label: "Ponavljanje u koloni", values: { board: "..8...... ......... .5....... ......... ....2.... ......... ......... ..8...... ........." } },
        { label: "Samo ista dijagonala", values: { board: "1........ ......... ......... ...1..... ......... ......... ......1.. ......... ........." } },
        { label: "Prazna tabla", values: { board: "......... ......... ......... ......... ......... ......... ......... ......... ........." } },
      ],
      parse(v) {
        const b = v.board.replace(/[\s,"'[\]]/g, "").replace(/0/g, ".");
        if (!/^[1-9.]*$/.test(b)) throw new Error("board: dozvoljene su samo cifre od 1 do 9 i tačka za prazno polje.");
        if (b.length !== 81) throw new Error(`board: potreban je 81 znak, red po red, a ima ih ${b.length}. Razmaci se ne broje.`);
        return { b };
      },
      random(rnd) {
        const map = shuffled(rnd, "123456789"), keep = 2 + Math.floor(rnd() * 34), cells = shuffled(rnd, Array(81).keys()).slice(0, keep), b = Array(81).fill(".");
        for (const i of cells) b[i] = map[+FULL[i] - 1];
        if (rnd() < 0.5) b[cells[0]] = String(1 + Math.floor(rnd() * 9));
        return { b: b.join("") };
      },
      valid: ({ b }, answer) => answer === [0, 1, 2].every((kind) => Array.from({ length: 9 }, (_, u) => unitCells(kind, u).map((i) => b[i]).filter((c) => c !== ".")).every((d) => new Set(d).size === d.length)),
    },
    scenes: [task, definition, set, tables, masks],
    compare: {
      nLabel: "broj upisanih cifara",
      layouts: [["valid", "ispravna tabla"], ["broken", "jedna cifra se ponavlja"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje prolazi kroz 256 različitih tabli, da procesor ne nauči gde su prazna polja. U vreme ulazi i oslobađanje table, jer je funkcija prima u vlasništvo.",
      verdictTitle: "Izabrano: bitmaske",
      verdict(bench, num) {
        const rows = [...bench.valid, ...bench.broken], one = (v) => num(Math.round(v * 10) / 10);
        const ratios = (f) => rows.map((r) => r[f] / r.bitmask), lo = (f) => Math.min(...ratios(f)), hi = (f) => Math.max(...ratios(f));
        const worst = Math.max(...rows.map((r) => r.bitmask)), t = Math.exp(ratios("seen_tables").reduce((a, v) => a + Math.log(v), 0) / rows.length), pct = Math.round(Math.abs(t - 1) * 100);
        const lose = Math.round((1 / lo("seen_tables") - 1) * 100), win = Math.round((hi("seen_tables") - 1) * 100);
        return `<p>Sva četiri rešenja su O(1), jer je tabla uvek ista. Odlučuje merenje, a ono izdvaja dva: tabele i bitmaske. U proseku se razlikuju ${pct < 1 ? "za manje od jednog procenta" : `za oko ${pct} %`}, pa presuđuje memorija: <b>54 bajta prema 243</b>. Najsporiji slučaj bitmaski ovde traje ${num(Math.round(worst))} ns.</p>
        <ul><li><b>Zašto ne tabele:</b> po brzini su ravnopravne.${lose > 0 ? ` U nekim redovima su brže, najviše za ${lose} %` : " Nigde nisu brže"}${win > 0 ? `${lose > 0 ? ", a u nekim" : ", a ponegde su"} sporije, najviše za ${win} %` : ""}. Ako ti je jasnije <code>rows[row][d]</code> nego pomeranje bitova, uzmi njih bez griže savesti.</li>
        <li><b>Zašto ne skup zapisa:</b> od ${one(lo("hash_set"))} do ${one(hi("hash_set"))} puta je sporiji. Broj koraka je isti, ali svaki računa heš.</li>
        <li><b>Zašto ne po definiciji:</b> od ${one(lo("by_definition"))} do ${one(hi("by_definition"))} puta sporije, jer iste redove čita iznova. Ipak je brže od skupa, iako bi na većoj tabli imalo goru složenost.</li></ul>`;
      },
      article: [
        ["Isti posao, različita cena koraka", `
          <p>Poslednja tri rešenja rade potpuno isto: za svaku cifru pitaju da li je viđena, pa je zapamte. Razlikuju se samo po tome gde pamte. Zato je ovo dobar primer koliko struktura podataka sama utiče na brzinu.</p>
          <table><thead><tr><th>rešenje</th><th>gde pamti</th><th>memorija</th></tr></thead><tbody>
          <tr><td>skup zapisa</td><td>heš tabela, raste po potrebi</td><td>nekoliko kilobajta, sa alokacijama</td></tr>
          <tr><td>tabele</td><td>243 bajta, jedan po mogućem zapisu</td><td>243 bajta na steku</td></tr>
          <tr><td>bitmaske</td><td>27 brojeva, jedan po celini</td><td>54 bajta na steku</td></tr></tbody></table>`],
        ["Kako čitati grafikon", `
          <p>Tabla je uvek 9 × 9, pa osa pokazuje broj upisanih cifara. Linije rastu jer se prazna polja samo preskaču, a cifre obrađuju.</p>
          <p>Kod tabela i bitmaski linija pred kraj može i da padne. Kad je tabla skoro puna, skoro svako polje ide istim putem, pa procesor lako pogađa šta sledi. Najteže mu je kad su cifre i tačke izmešane pola-pola.</p>
          <p>U drugom rasporedu su sva rešenja brža, jer staju na prvom sudaru. Što je cifara više, sudar se u proseku nađe ranije.</p>`],
        ["O(1) i šta ono krije", `
          <p>Kad ulaz ima stalnu veličinu, svako rešenje je O(1), pa oznaka prestaje da razlikuje dobra od loših. Tada pomaže da se zamisli tabla n × n. Po definiciji bi bilo O(n³), a ostala O(n²).</p>
          <p>Za n = 9 ta razlika još ne pobeđuje cenu heša: rešenje po definiciji je brže od skupa. Složenost govori šta će biti na velikim ulazima, a ovde velikih nema.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Uobičajen izbor:</b> bitmaske ili tabele, po ukusu.</li>
          <li><b>Razgovor za posao:</b> skup zapisa se najbrže napiše i najlakše objasni. Zatim pomeni tabele ili bitmaske kao poboljšanje.</li>
          <li><b>Neobična pravila</b>, na primer sudoku sa dijagonalama: skup zapisa, jer je novo pravilo samo još jedna vrsta zapisa.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tri odvojena prolaza</b>, za redove, pa kolone, pa kvadrate. Ista ideja kao tabele, samo se tabla čita tri puta.</li>
          <li><b>Poseban skup za svaku celinu</b>, ukupno 27 skupova. Varijanta drugog rešenja, sa još više alokacija.</li>
          <li><b>Zapis kao tekst</b>, na primer „5 u redu 3“. Poznat trik u Pythonu. U Rustu bi svaki zapis tražio novu alokaciju, a <code>enum</code> kaže isto bez nje.</li>
          <li><b>Sortiranje svake celine</b>, pa poređenje suseda. Radi, ali je sporije od pamćenja i ništa ne pojednostavljuje.</li></ul>`],
      ],
    },
  });
})();
