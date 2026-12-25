// Flip Game: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const movesText = (n) => `${n} ${plural(n, "potez", "poteza", "poteza")}`;
  const MAX_N = 8;

  // ---------- račun ----------
  const starts = (row) => range(0, row.length - 1).filter((i) => row[i] === "+" && row[i + 1] === "+");
  const flipped = (row, i) => row.slice(0, i) + "--" + row.slice(i + 2);
  /** Traženje bez preklapanja, kao gotova funkcija za tekst: posle nađenog para nastavlja iza njega. */
  const apart = (row) => { const out = []; for (let i = row.indexOf("++"); i >= 0; i = row.indexOf("++", i + 2)) out.push(i); return out; };

  // ---------- crtanje ----------
  const CW = 44, X = (i) => 190 + i * 52, Y = 44, MY = (j) => 128 + j * 31;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  /** Kadar: { t, row, at (levo mesto para), hit, moves: [{ i, text, on }] }; `text` može da bude i nedovršen. */
  const draw = (f, row) => {
    const now = f.row ?? row, m = [counter(f.t), mark.text("nr", 14, Y + 26, "red", { cls: "label", size: 14 })];
    [...now].forEach((c, i) => m.push(mark.cell("c" + i, X(i), Y, CW, 40, c, { size: 22, sub: String(i), state: f.at != null && (i === f.at || i === f.at + 1) ? (f.hit ? "found" : "compare") : f.done ? "seen" : "idle" })));
    if (f.moves.length) m.push(mark.text("nm", 14, 112, "odgovor", { cls: "label", size: 14 }));
    f.moves.forEach(({ i, text, on }, j) => {
      m.push(mark.text("l" + j, 14, MY(j) + 18, `potez na ${i} i ${i + 1}`, { size: 13, state: f.lost?.includes(i) ? "compare" : undefined }));
      range(0, row.length).forEach((k) => m.push(mark.cell(`m${j}_${k}`, X(k), MY(j), CW, 25, text[k] ?? "", { size: 16, state: text[k] == null ? "ghost" : f.lost?.includes(i) ? "compare" : k === i || k === i + 1 ? "found" : on ? "active" : "seen" })));
    });
    return m;
  };
  const last = (moves, hl) => ({ done: true, moves: moves.map(({ i, text }) => ({ i, text })), answer: moves.map((m) => m.text), t: `odgovor: ${movesText(moves.length)}`, ...(hl ? { hl } : {}),
    say: moves.length ? `Svi susedni parovi su pregledani. Odgovor je ${movesText(moves.length)}, redom sleva nadesno: ${moves.map((m) => code(m.text)).join(", ")}.` : "Nijedan par nije bio dva plusa, pa poteza nema. Odgovor je prazan spisak, a ne greška." });
  const HEIGHT = MY(MAX_N - 1) + 8;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki par pluseva je jedan potez", height: HEIGHT,
    lead: `Red ima samo pluseve i minuse. Potez okrene <b>dva susedna plusa</b> u dva minusa. Koji sve redovi mogu da nastanu jednim potezom?`,
    frames(row) {
      const f = [], moves = [], all = starts(row), far = apart(row);
      f.push({ t: `${row.length} ${plural(row.length, "znak", "znaka", "znakova")}`, moves: [], say: `Početni red je ${code(row)}. Svaki mogući potez kreće od istog, početnog reda. Potezi se ne nadovezuju jedan na drugi.` });
      for (const i of range(0, row.length - 1)) {
        const hit = all.includes(i);
        if (hit) moves.push({ i, text: flipped(row, i) });
        f.push({ at: i, hit, moves: moves.map((m, j) => ({ ...m, on: hit && j === moves.length - 1 })), t: `mesta ${i} i ${i + 1}`, say: hit ? `Na mestima ${i} i ${i + 1} su dva plusa. To je potez, i daje red ${code(flipped(row, i))}.${all.includes(i - 1) ? ` Plus na mestu ${i} je već bio u prethodnom potezu, ali to ne smeta: ovo je drugi potez iz istog početnog reda.` : ""}` : `Mesta ${i} i ${i + 1}: ${code(row.slice(i, i + 2))}. Nisu oba plusa, pa ovde nema poteza.` });
      }
      const lost = all.filter((i) => !far.includes(i));
      if (lost.length) f.push({ moves: [...moves], lost, t: "zamka: parovi se preklapaju", say: `Zamka: obično traženje teksta ${code("++")} posle nađenog para nastavlja <b>iza</b> njega. Našlo bi samo ${far.length} od ${all.length}, a ${lost.length === 1 ? "obeleženi potez bi izostao" : "obeleženi potezi bi izostali"}. Zato se pomera za po jedno mesto.` });
      f.push(last(moves));
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>currentState = "++++"  ->  ["--++", "+--+", "++--"]
currentState = "+"     ->  []</pre>
        <p>Redosled odgovora je slobodan. Ovde ide sleva nadesno, jer tako i nastaje.</p>`],
      ["Ključno zapažanje", `
        <p>Potez je potpuno određen mestom levog plusa. Zato se ne traže kombinacije, nego se jednom prođe kroz n − 1 susednih parova. Svaki par ili daje tačno jedan red, ili ne daje ništa.</p>
        <p>Dva različita para uvek daju dva različita reda, jer su minusi na drugim mestima. Duplikata nema, pa ih ne treba ni tražiti.</p>`],
      ["Koliko poteza može da bude", `
        <p>Najviše n − 1, kad su svi znakovi plusevi. Za 500 znakova to je 499 redova po 500 znakova, dakle oko 250 KB teksta. Sam odgovor je kvadratan, pa nijedno rešenje ne može da bude brže od O(n²) u najgorem slučaju: toliko znakova mora da se ispiše.</p>`],
      ["Zamka: preklapanje", `
        <p>U ${code("+++")} postoje dva poteza, na mestu 0 i na mestu 1, i dele srednji plus. Funkcije za traženje teksta, kao ${code("match_indices")} u Rustu, vraćaju samo pogotke koji se <b>ne</b> preklapaju, pa bi našle jedan. Isto važi za regularne izraze.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Red ima od 1 do 500 znakova.</li><li>Svaki znak je ${code("+")} ili ${code("-")}.</li>
        <li>Red od jednog znaka nema nijedan par, pa je odgovor prazan spisak.</li></ul>`],
    ],
  };

  // ---------- 1. znak po znak ----------
  const chars = {
    id: "znak_po_znak", tab: "1. Znak po znak", name: "Znak po znak", file: "char_by_char", technique: ["Brute force"], title: "Ceo red se piše ispočetka", height: HEIGHT,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki potez se prođe ceo red. Svaki znak se pita da li je baš on jedan od dva okrenuta: ako jeste, piše se minus, inače isti znak. n je dužina reda.",
    pro: "Pravilo se čita direktno iz koda, i lako se menja u drugačije", con: "Isto pitanje za svaki od n znakova, a odgovor se menja samo na dva mesta",
    why: [["Prednost", "Najbliže opisu zadatka; nema isečaka ni računanja granica."], ["Mana", "Znakovi se prepisuju pojedinačno, a skoro svi ostaju isti."]],
    frames(row) {
      const f = [], moves = [], all = starts(row), IF = "if signs[left] == b'+' && signs[right] == b'+' {", MAP = "if turned(k) { '-' } else { sign }";
      f.push({ t: "početni red", moves: [], hl: ["let signs = current_state.as_bytes();"], say: `Red ${code(row)} se posmatra kao niz bajtova, da bi se do znaka na nekom mestu došlo odmah.` });
      for (const i of range(0, row.length - 1)) {
        const hit = all.includes(i);
        f.push({ at: i, hit, moves: [...moves], t: `mesta ${i} i ${i + 1}`, hl: [IF], say: hit ? `Mesta ${i} i ${i + 1}: dva plusa. Sada sledi nov red.` : `Mesta ${i} i ${i + 1}: ${code(row.slice(i, i + 2))}, nema poteza.` });
        if (!hit) continue;
        const text = flipped(row, i);
        if (!moves.length) for (const k of range(0, row.length - 1)) f.push({ at: i, hit, moves: [{ i, text: text.slice(0, k + 1), on: true }], t: `piše se znak ${k}`, hl: [MAP], say: k === i || k === i + 1 ? `Mesto ${k} je jedno od dva okrenuta, pa se piše ${code("-")}.` : `Mesto ${k} nije ni ${i} ni ${i + 1}, pa ostaje ${code(row[k])}.${k ? "" : " Oba poređenja su urađena i za znak koji se ne menja."}` });
        moves.push({ i, text });
        f.push({ at: i, hit, moves: moves.map((m, j) => ({ ...m, on: j === moves.length - 1 })), t: "red je gotov", hl: ["moves.push(next.collect());"], say: moves.length === 1 ? `Poslednji znak, i red ${code(text)} je gotov: ${row.length} ${plural(row.length, "znak", "znaka", "znakova")}, svaki sa svojim pitanjem.` : `Opet svih ${row.length} znakova, redom. Nastaje ${code(text)}.` });
      }
      f.push(last(moves, ["for right in 1..signs.len() {"]));
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Novi red je stari red, uz jedno pravilo: na mestima ${code("left")} i ${code("right")} stoji minus. ${concept("enumerate", "<code>enumerate</code>")} svakom znaku doda njegovo mesto, pravilo se primeni, a ${code("collect")} od znakova napravi tekst.</p>`],
      ["Zašto je tačno", `<p>Svaki susedni par se gleda tačno jednom, a novi red se razlikuje od starog samo na dva mesta. Nijedan potez ne menja početni red, pa sledeći uvek kreće od istog stanja.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: do n − 1 poteza, a za svaki n znakova. Za 500 pluseva je to 499 · 500, oko 250 hiljada znakova, svaki sa dva poređenja mesta i jednim dodavanjem u tekst. <b>Dodatna memorija, O(1)</b>, ako se ne broji sam odgovor.</p>`],
      ["Zašto je sporo iako je složenost ista", `<p>${code("collect")} u ${code("String")} dodaje znak po znak. Ne zna unapred koliko bajtova dolazi, jer znak u Rustu može da zauzme od jednog do četiri, pa tekst usput raste i seli se. Ostala dva rešenja prepisuju cele komade odjednom.</p>`],
      ["Detalji u Rustu", `<ul><li>Petlja kreće od jedan, pa ${code("right - 1")} nikad nije ispod nule. Granica ${code("0..n - 1")} bi za prazan red pukla, jer je ${code("usize")} bez znaka.</li>
        <li>${code("map")} ništa ne računa dok ${code("collect")} ne zatraži znakove. Do tada je ${code("next")} samo opis posla, i pozajmljuje početni red.</li></ul>`],
    ],
  };

  // ---------- 2. tri dela ----------
  const pieces = {
    id: "tri_dela", tab: "2. Tri dela", name: "Tri dela", file: "three_pieces", best: true, technique: [], title: "Pre para, dva minusa, posle para", height: HEIGHT,
    time: "O(n²)", space: "O(1)",
    lead: "Novi red ima tri dela, i dva su gotova: sve pre para i sve posle para se prepiše u komadu, a između idu dva minusa.",
    pro: "Memorija se traži jednom po potezu, i to tačno koliko treba", con: "Mora da se pazi na granice isečaka",
    why: [["Zašto je izabrano", "Ista složenost kao ostala dva, a u merenju najmanje vremena po potezu."], ["Zamka", `Drugi isečak počinje od ${code("i + 2")}. Sa ${code("i + 1")} bi red porastao za jedan znak.`]],
    frames(row) {
      const f = [], moves = [], all = starts(row), n = row.length;
      f.push({ t: "početni red", moves: [], hl: ["let mut moves = Vec::new();"], say: `Kroz red ${code(row)} klizi prozor od dva znaka. Spisak poteza je prazan.` });
      for (const i of range(0, n - 1)) {
        const hit = all.includes(i), before = [...moves], step = (text, t, hl, say) => f.push({ at: i, hit, moves: [...before, { i, text, on: true }], t, hl: [hl], say });
        f.push({ at: i, hit, moves: before, t: `prozor na ${i}`, hl: ['if pair == b"++" {'], say: hit ? `Prozor ${code("++")} na mestu ${i} je potez.${all.includes(i - 1) ? " Sa prethodnim prozorom deli jedan plus; prozori se preklapaju, pa ništa nije preskočeno." : ""}` : `Prozor ${code(row.slice(i, i + 2))} nije potez.` });
        if (!hit) continue;
        const first = !moves.length;
        step("", "mesto za nov red", "let mut next = String::with_capacity(current_state.len());", first ? `Potez ne menja dužinu, pa se zna tačno koliko mesta treba: ${n}. Memorija se traži jednom, i tekst više ne mora da se seli.` : `Opet mesto za ${n} znakova.`);
        if (i) step(row.slice(0, i), "deo pre para", "next.push_str(&current_state[..i]);", `Sve pre mesta ${i}, dakle ${code(row.slice(0, i))}, prepiše se u komadu.`);
        step(row.slice(0, i) + "--", "dva minusa", 'next.push_str("--");', `Dodaju se dva minusa.${i ? "" : " Par je na samom početku, pa pre njega nema šta da se prepiše. Isečak je prazan, i to je ispravno."}`);
        if (i + 2 < n) step(flipped(row, i), "deo posle para", "next.push_str(&current_state[i + 2..]);", `Sve od mesta ${i + 2} do kraja: ${code(row.slice(i + 2))}. Red je gotov.`);
        moves.push({ i, text: flipped(row, i) });
      }
      f.push(last(moves, ["for (i, pair) in current_state.as_bytes().windows(2).enumerate() {"]));
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Od n znakova se menjaju dva. Ostali stoje u najviše dva neprekidna komada, a neprekidan komad memorije se prepisuje jednom naredbom, po više bajtova odjednom. Tako se posao po znaku skoro izgubi.</p>`],
      ["Zašto je tačno", `<p>Isečci ${code("[..i]")} i ${code("[i + 2..]")} zajedno pokrivaju sve osim mesta i i i + 1. Tačno na ta dva mesta dolaze minusi, pa je dužina ista, a svaki drugi znak je na svom mestu.</p>
        <p>Krajevi nisu poseban slučaj. Za i = 0 je prvi isečak prazan, a za poslednji par je prazan drugi: ${code("[n..]")} je u Rustu dozvoljen prazan isečak, a ne greška.</p>`],
      ["Zašto se mesto traži unapred", `<p>${concept("with-capacity", "<code>with_capacity</code>")} odmah traži mesto za svih n bajtova. ${code('format!("{}--{}", …)')} bi dao isti tekst u jednom redu, ali kreće od procene, pa ume da se širi. Brojke za oba su u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b> u najgorem slučaju, jer je toliki i odgovor. Traženje parova je samo O(n), pa red bez poteza ne košta skoro ništa. <b>Dodatna memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("windows", "<code>windows(2)</code>")} daje sve susedne parove, i preklopljene. Za red kraći od dva ne daje nijedan, pa provera dužine nije potrebna.</li>
        <li>Prozori idu nad bajtovima, a isecanje nad tekstom. To je bezbedno zato što su plus i minus po jedan bajt. Kod teksta sa našim slovima bi mesto bajta moglo da padne usred slova, i program bi stao.</li>
        <li>${code('b"++"')} je niz od dva bajta, i poredi se sa isečkom direktno.</li></ul>`],
    ],
  };

  // ---------- 3. okreni, prepiši, vrati ----------
  const undo = {
    id: "okreni_vrati", tab: "3. Okreni i vrati", name: "Okreni i vrati", file: "flip_and_undo", technique: ["Backtracking"], title: "Potez se odigra, prepiše i poništi", height: HEIGHT,
    time: "O(n²)", space: "O(1)",
    lead: "Potez se odigra na samom redu. Red se tada prepiše u odgovor, a zatim se potez vrati, da sledeći krene od početnog stanja.",
    pro: "Isti oblik radi i kad posle poteza treba nastaviti dublje, kao u pretrazi igre", con: "Dve izmene po potezu, i vraćanje ne sme da se zaboravi",
    why: [["Prednost", "Kad odgovor nije spisak redova nego nešto što se računa iz njih, kopija nije ni potrebna."], ["Mana", "Ovde kopija mora da postoji, pa izmena i vraćanje dolaze povrh nje."]],
    frames(row) {
      const f = [], moves = [], all = starts(row);
      f.push({ t: "početni red", moves: [], hl: ["let mut row = current_state;"], say: `Red ${code(row)} je dobijen u vlasništvo, pa sme da se menja. Nijedna kopija za rad nije potrebna.` });
      for (const i of range(0, row.length - 1)) {
        const hit = all.includes(i), first = !moves.length;
        f.push({ at: i, hit, moves: [...moves], t: `mesta ${i} i ${i + 1}`, hl: ['if row[pair.clone()] == *"++" {'], say: hit ? `Na mestima ${i} i ${i + 1} su dva plusa.` : `Mesta ${i} i ${i + 1}: ${code(row.slice(i, i + 2))}, nema poteza.` });
        if (!hit) continue;
        const now = flipped(row, i);
        f.push({ at: i, hit, row: now, moves: [...moves], t: "potez se odigra", hl: ['row.replace_range(pair.clone(), "--");'], say: `Dva plusa postaju minusi, na samom redu: ${code(now)}.${first ? " Početni red u ovom času više ne postoji nigde u memoriji." : ""}` });
        moves.push({ i, text: now });
        f.push({ at: i, hit, row: now, moves: moves.map((m, j) => ({ ...m, on: j === moves.length - 1 })), t: "red se prepiše u odgovor", hl: ["moves.push(row.clone());"], say: `Trenutno stanje se prepiše u odgovor.${first ? " Kopija je nezavisna, pa je kasnije izmene ne diraju." : ""}` });
        f.push({ at: i, hit, moves: moves.map((m) => ({ ...m })), t: "potez se vraća", hl: ['row.replace_range(pair, "++");'], say: first ? `Potez se poništava, i red je opet ${code(row)}. Bez ovoga bi sledeći potez krenuo od već izmenjenog reda, pa bi nedostajali potezi koji dele plus sa ovim.` : `Potez se poništava, i red je opet ${code(row)}.` });
      }
      f.push(last(moves, ["for right in 1..row.len() {"]));
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Ovo je ${concept("vracanje-unazad", "vraćanje unazad")} u najmanjem mogućem obliku: odigraj, iskoristi stanje, poništi. Dubina je samo jedan potez, pa rekurzije nema.</p>`],
      ["Zašto je tačno", `<p>Na početku svakog kruga petlje red je jednak početnom. Krug ga promeni samo ako je našao dva plusa, i tada na ista dva mesta vrati pluseve. Pošto se zna da su tu bili plusevi, nije potrebno pamtiti staro stanje.</p>`],
      ["Kada je ovo pravi izbor", `<p>Kad program igra dalje: posle poteza dolazi protivnikov, pa opet naš. Tada bi kopija reda na svakom koraku bila čist gubitak, a ovde se na svakoj dubini menjaju samo dva znaka. U ovom zadatku se traži baš spisak kopija, pa ta prednost nestaje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: do n − 1 kopija od po n znakova, a izmena i vraćanje su O(1). <b>Dodatna memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("replace_range")} menja deo teksta drugim tekstom. Pošto može da promeni i dužinu, radi opštiji posao od dva upisa u niz, i to se u merenju vidi.</li>
        <li>Opseg ${code("pair")} nije ${code("Copy")}, pa se pre poslednje upotrebe klonira. Kopija opsega su dva broja.</li>
        <li>Isto može i nad bajtovima, ali tada svaki red mora kroz ${concept("from-utf8", "<code>String::from_utf8</code>")}, koji proverava da li su bajtovi ispravan tekst.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 293, title: "Flip Game", difficulty: "Lako", url: "https://leetcode.com/problems/flip-game/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: spisak poteza jedne igre; spajanje isečaka teksta je jedan red gotovih naredbi",
      summary: "Nađi sve redove koji nastaju kad se dva susedna plusa okrenu u minuse.",
      topics: ["Strings"],
      techniques: ["Backtracking", "Brute force"],
      structures: ["String", "Vec"],
      rust: ["as_bytes", "clone", "enumerate", "windows", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "currentState", size: 14 }],
      presets: [
        { label: "Parovi koji dele plus", values: { s: "+++-++" } },
        { label: "LeetCode 1", values: { s: "++++" } },
        { label: "LeetCode 2", values: { s: "+" } },
        { label: "Nijedan potez", values: { s: "+-+-+" } },
        { label: "Par na kraju", values: { s: "--+-++" } },
        { label: "Osam pluseva", values: { s: "++++++++" } },
      ],
      parse(q) {
        const s = q.s.trim();
        if (!/^[+-]+$/.test(s)) throw new Error("currentState: bar jedan znak, samo + i -.");
        if (s.length > MAX_N) throw new Error(`currentState: za prikaz najviše ${MAX_N} znakova.`);
        return s;
      },
      random: (rnd) => Array.from({ length: 1 + Math.floor(rnd() * MAX_N) }, () => (rnd() < 0.68 ? "+" : "-")).join(""),
      /** Svaki red ima dva minusa više, na susednim mestima; svi su različiti, a ima ih koliko i pluseva iza plusa. */
      valid(row, ans) {
        const differs = (t) => range(0, row.length).filter((k) => t[k] !== row[k]);
        const count = [...row].filter((c, k) => c === "+" && k > 0 && row[k - 1] === "+").length;
        return ans.length === count && new Set(ans).size === count && ans.every((t) => { const d = differs(t); return t.length === row.length && d.length === 2 && d[1] === d[0] + 1 && d.every((k) => row[k] === "+" && t[k] === "-"); });
      },
    },
    scenes: [task, chars, pieces, undo],
    compare: {
      nLabel: "dužina reda", race: [10, 50, 100, 500],
      layouts: [["plus", "sami plusevi"], ["mixed", "slučajan red"], ["none", "nijedan potez"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. „Sami plusevi“ daju n − 1 potez, slučajan red oko n / 4, a naizmenični plus i minus nijedan. Oslobađanje odgovora ulazi u merenje, jer je zauzimanje memorije za svaki red deo cene.",
      verdictTitle: "Izabrano: tri dela",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => `${num(Math.round(v / 100) / 10)} µs`;
        const a = at("plus", 500), m = at("mixed", 500), z = at("none", 500), kinds = { plus: "sami plusevi", mixed: "slučajan red", none: "nijedan potez" };
        const lost = Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.three_pieces > Math.min(r.char_by_char, r.flip_and_undo) * 1.03).map((r) => `${kinds[l]}, n = ${r.n} (${num(Math.round(r.three_pieces))} prema ${num(Math.round(Math.min(r.char_by_char, r.flip_and_undo)))} ns)`));
        return `<p>Sva tri rešenja su O(n²), jer je toliki i odgovor. Odlučuje koliko košta jedan prepisan red. Za 500 pluseva, dakle 499 redova, tri dela traju ${us(a.three_pieces)}.</p>
        <ul><li><b>Zašto ne znak po znak:</b> isti ulaz ${us(a.char_by_char)}, ${x(a.char_by_char, a.three_pieces)} puta duže. Broj znakova je isti, samo se ne prepisuju u komadu.</li>
        <li><b>Zašto ne okreni i vrati:</b> ${us(a.flip_and_undo)}, ${x(a.flip_and_undo, a.three_pieces)} puta duže. Uz kopiju ima i dve izmene kroz ${code("replace_range")}. Isto nad bajtovima traje ${us(a.flip_bytes)}, a na slučajnom redu ${us(m.flip_bytes)} prema ${us(m.three_pieces)} za izabrano.</li>
        <li><b>Kad poteza nema:</b> ostaje samo prolaz kroz red, ${us(z.three_pieces)} za 500 znakova.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "od druga dva rešenja ni na jednom merenom ulazu."} Kad poteza nema, izmena posle kopiranja (vidi „Šta je izostavljeno“) prolazi kroz red za ${us(z.copy_then_patch)}, iako je petlja ista: prevodilac je drugačije složi.</li></ul>`;
      },
      article: [
        ["Šta se menja, a šta ostaje", `
          <table><thead><tr><th>rešenje</th><th>kako nastaje novi red</th><th>početni red</th></tr></thead><tbody>
          <tr><td>znak po znak</td><td>n pojedinačnih znakova</td><td>ne menja se</td></tr>
          <tr><td>tri dela</td><td>do dva komada i dva minusa</td><td>ne menja se</td></tr>
          <tr><td>okreni i vrati</td><td>jedan komad, posle izmene na mestu</td><td>menja se, pa se vraća</td></tr></tbody></table>`],
        ["Šta se odavde nosi dalje", `
          <p>Kad je izlaz kvadratan, bolja složenost ne postoji, i vredi gledati samo cenu jednog koraka. Dve navike je smanje: prepisuj u komadu umesto po znaku, i traži memoriju jednom kad je dužina poznata.</p>
          <p>Druga pouka je preklapanje. Pre upotrebe gotovog traženja pitaj da li pogoci smeju da dele znakove. Ako smeju, ${code("matches")} i ${code("match_indices")} nisu pravi alat.</p>`],
        ["Kada izabrati drugačije", `
          <p>Ako posle poteza treba igrati dalje, okreni i vrati je bolji oblik: nijedna kopija nije potrebna. Ako je red kratak, do 32 ili 64 znaka, može da stane u jedan ceo broj; potez je tada brisanje dva susedna bita, bez ijednog teksta. Test ovog zadatka baš tako pravi očekivani odgovor.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code('format!("{}--{}", …)')}</b> i <b>${code("[a, b, c].concat()")}.</b> Ista tri dela u jednom redu koda. Za čitanje su lepši. ${code("format!")} je u merenju osetno sporiji, a ${code("concat")} mnogo bliži; brojke su u ${code("bench.json")}.</li>
          <li><b>Kopija, pa izmena dva znaka.</b> ${code("clone")} i ${code("replace_range")}. Između drugog i trećeg rešenja: nema vraćanja, ali ima jednu opštu izmenu po potezu.</li>
          <li><b>Regularni izraz.</b> Gotovi izrazi ne vraćaju preklopljene pogotke, pa bi morao da se pušta od svakog mesta.</li></ul>`],
      ],
    },
  });
})();
