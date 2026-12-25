// Flip Game II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
    const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 11, DETAIL = 14;

  // ---------- račun ----------
  const moves = (s) => range(s.length - 1).filter((i) => s[i] === "+" && s[i + 1] === "+");
  const flip = (s, i) => `${s.slice(0, i)}--${s.slice(i + 2)}`;
  const partsOf = (s) => [...s.matchAll(/\++/g)].map((m) => ({ at: m.index, len: m[0].length }));
  const player = (depth) => (depth % 2 ? "drugi" : "prvi");
  const verdict = (win) => (win ? "pobeda" : "poraz");
  /** Brojevi igre za 0..n pluseva: najmanji koji nijedan potez ne daje. */
  const numbers = (n) => {
    const g = [0, 0];
    for (let len = 2; len <= n; len++) { const got = new Set(range(len - 1).map((l) => g[l] ^ g[len - 2 - l])); let v = 0; while (got.has(v)) v++; g.push(v); }
    return g;
  };
  /**
   * Pozivi rekurzije redom kojim se završavaju. `next(state)` nabraja [potez, novo stanje],
   * a sa `known` se isto stanje rešava samo jednom.
   */
  function trace(start, next, known) {
    const events = [];
    const go = (path) => {
      const now = path.at(-1), key = String(now);
      if (known?.has(key)) { events.push({ path, win: known.get(key), hit: true, size: known.size }); return known.get(key); }
      let win = false, by = null, tried = 0;
      for (const [move, state] of next(now)) { tried++; if (!go([...path, state])) { win = true; by = move; break; } }
      known?.set(key, win);
      events.push({ path, win, by, tried, size: known?.size });
      return win;
    };
    go([start]);
    return events;
  }
  const flips = (s) => moves(s).map((i) => [i, flip(s, i)]);
  const splits = (parts) => parts.flatMap((len, i) => range(Math.floor((len - 2) / 2) + 1).map((left) => {
    const next = [...parts], last = next.pop();
    if (i < next.length) next[i] = last;
    return [[len, left, len - 2 - left], [...next, ...[left, len - 2 - left].filter((x) => x >= 2)].sort((a, b) => a - b)];
  }));
  /** Prvih DETAIL poziva jedan po jedan, a dalje samo potezi prvog igrača. */
  const shown = (events) => events.map((e, i) => ({ ...e, i, depth: e.path.length - 1, jump: i >= DETAIL && events[i - 1].path.length > 2 })).filter((e) => e.i < DETAIL || e.depth <= 1);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const SIGN = { "+": "+", "-": "−" }, BIT = { "+": "1", "-": "0" };
  const cells = (key, x, y, s, size, look, signs = SIGN) => [...s].map((c, i) => mark.cell(key + i, x + i * (size + 4), y, size, size, signs[c], { size: Math.round(size * 0.55), state: look(i, c) }));
  const wide = (s, size) => (W - s.length * (size + 4)) / 2;
  /** Put od početnog stanja do trenutnog, red po red; `line` crta jedno stanje. */
  const stack = (f, line, gap) => {
    const m = [label("h", 20, 24, "na potezu"), label("c", 740, 24, f.info, { anchor: "end" })];
    f.path.forEach((s, d) => {
      const y = 38 + d * gap, last = d === f.path.length - 1, known = last && f.win != null;
      m.push(label("p" + d, 20, y + 21, player(d)), ...line(d, y, s, f.path[d + 1], last), mark.text("r" + d, 650, y + 21, known ? verdict(f.win) + (f.hit ? ", iz mape" : "") : "?", { size: 15, anchor: "middle", state: known ? (f.win ? "found" : "compare") : "dim" }));
    });
    return m;
  };
  const textLine = (signs) => (d, y, s, next, last) => cells(`s${d}_`, 110, y, s, 30, (i, c) => (next && next[i] !== c ? "compare" : c === "-" ? "dim" : last ? "active" : "idle"), signs);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko prvi ostane bez poteza, gubi", height: 290,
    lead: "Tekst je od pluseva i minusa. Dva igrača naizmenično biraju <b>dva susedna plusa</b> i pretvaraju ih u dva minusa. Ko nema potez, gubi. Da li prvi može sigurno da pobedi?",
    frames({ s }) {
      const g = numbers(s.length), parts = partsOf(s), all = parts.reduce((x, p) => x ^ g[p.len], 0), m = moves(s), f = [];
      const pieces = (i) => partsOf(flip(s, i)).length;
      f.push({ s, say: `Prvi je na potezu. ${m.length ? `Može da bira između ${m.length} ${plural(m.length, "mesta", "mesta", "mesta")} gde ${plural(m.length, "stoje", "stoje", "stoje")} dva plusa zaredom.` : "Nigde nema dva plusa zaredom."}` });
      if (m.length) f.push({ s, move: m[0], next: flip(s, m[0]), say: `Jedan potez: plusevi na mestima ${m[0]} i ${m[0] + 1} postaju minusi. Minus se nikad ne vraća u plus, pa se partija sigurno završava, posle najviše ${Math.floor(s.length / 2)} ${plural(Math.floor(s.length / 2), "poteza", "poteza", "poteza")}.` });
      const mid = m.length > 1 ? m.slice(1).reduce((a, b) => (pieces(b) > pieces(a) ? b : a)) : null;
      if (mid != null) f.push({ s, move: mid, next: flip(s, mid), say: `Drugi izbor: mesta ${mid} i ${mid + 1}. ${pieces(mid) > parts.length ? "Ovaj potez usput <b>preseče</b> deo na dva manja." : "Ovaj potez ne seče nijedan deo na dva."} Od toga gde se udari zavisi koliko će poteza ukupno ostati.` });
      f.push({ s, split: true, say: `Potez uvek ostaje unutar jednog dela od samih pluseva, jer preko minusa ne može da pređe. ${parts.length > 1 ? `Ovde ${plural(parts.length, "je", "su", "je")} ${parts.length} takva dela, i svaki je igra za sebe. ${parts.every((p) => g[p.len]) && !all ? "<b>Zamka:</b> svaki od njih posebno dobija prvi, a zajedno ih gubi." : "Igrač na svakom potezu bira u kojoj će igrati."}` : parts.length ? "Ovde je na početku samo jedan deo, ali se tokom igre deli na manje." : "Ovde pluseva uopšte nema."}` });
      f.push({ s, done: true, answer: all !== 0, say: all ? "Odgovor je <b>true</b>: postoji prvi potez posle kog drugi gubi šta god da uradi." : m.length ? "Odgovor je <b>false</b>: na svaki potez prvog drugi ima dobar odgovor." : "Odgovor je <b>false</b>: prvi odmah nema potez." });
      return f;
    },
    draw(f) {
      const { s } = f, x = wide(s, 38), g = numbers(s.length), parts = partsOf(s);
      const m = [label("t", x, 38, "na početku"), ...cells("s", x, 50, s, 38, (i, c) => (f.move != null && (i === f.move || i === f.move + 1) ? "compare" : c === "-" ? "dim" : f.split ? "active" : f.done ? "seen" : "idle"))];
      if (f.next) m.push(label("u", x, 138, "posle poteza prvog"), ...cells("u", x, 150, f.next, 38, (i, c) => (i === f.move || i === f.move + 1 ? "compare" : c === "-" ? "dim" : "idle")));
      if (f.split) parts.forEach((p, i) => { if (p.len > 1) m.push(label("n" + i, x + p.at * 42 + (p.len * 42 - 4) / 2, 112, `sam: ${verdict(g[p.len] > 0)}`, { anchor: "middle", size: p.len < 3 ? 11 : 13 })); });
      if (f.split) m.push(center("c", 190, parts.length ? `delovi: ${parts.map((p) => p.len).join(", ")}` : "nema pluseva"));
      if (f.done) m.push(center("c", 170, f.answer ? "prvi može sigurno da pobedi" : "prvi gubi"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("++++")} je odgovor ${code("true")}: prvi pretvori dva srednja plusa, ostane ${code("+--+")}, i drugi nema potez. Za ${code("+")} je ${code("false")}, jer prvi odmah nema šta da uradi. Pitanje je da li prvi pobeđuje <b>i protiv najbolje igre</b>.</p>`],
      ["Šta se vidi iz pravila", `
        <ul><li>Svaki potez potroši dva plusa, pa je partija kratka: za 60 znakova najviše 30 poteza.</li>
        <li>Oba igrača imaju iste poteze. Ishod zato zavisi samo od stanja, a ne od toga ko je na redu po imenu. Takva igra se zove nepristrasna; vidi ${concept("teorija-igara", "Game theory")}.</li>
        <li>Minus razdvaja. Šta se radi levo od njega ne menja ništa desno.</li></ul>`],
      ["Zamka: delovi se ne sabiraju kao pobede", `
        <p>U početnom primeru su dva dela od po četiri plusa. Svaki od njih sam prvi dobija. Zajedno ih gubi, jer drugi svaki potez ponovi u drugom delu i uvek ima odgovor. Znači da „pobeda“ i „poraz“ po delu nisu dovoljan podatak. Treba broj, i on je tema poslednjeg rešenja.</p>`],
      ["Granice iz zadatka", `
        <p>Tekst ima od 1 do 60 znakova. To je dovoljno malo da izgleda kao poziv na isprobavanje svega, a dovoljno veliko da ono za 60 pluseva ne stigne do kraja. Dodatno pitanje na LeetCode-u traži da se odredi složenost.</p>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  const backtracking = {
    id: "vracanje_unazad", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking"], title: "Odigraj, pitaj za protivnika, vrati", height: 262,
    time: "O(n!!)", space: "O(n)",
    lead: "Za svaki mogući potez: odigraj ga, pitaj istu funkciju da li protivnik iz novog stanja pobeđuje, pa vrati pluseve. Čim se nađe potez posle kog protivnik gubi, gotovo je.",
    pro: "Prepisana pravila igre, bez ijedne pomoćne strukture; najbrže za sasvim kratak tekst", con: "Ista stanja rešava mnogo puta, i već preko dvadesetak pluseva postaje presporo",
    why: [["Prednost", "Nema šta da se pogreši, pa služi kao provera za ostala."], ["Mana", "Dva poteza koja se ne dodiruju daju isto stanje u oba redosleda, a ono se rešava oba puta."]],
    frames({ s }) {
      const events = trace(s, flips), f = [], seen = new Set(), LOOP = "let opponent = wins(cells);", GOOD = "if !opponent {", NONE = "// nijedan potez ne obara protivnika, ili poteza uopšte nema";
      let repeats = 0, told = false;
      f.push({ path: [s], info: "završeno poziva: 0", hl: ["wins(&mut current_state.into_bytes())"], say: "Prvi je na potezu. Funkcija odgovara na pitanje da li pobeđuje <b>onaj ko je sada na redu</b>, pa ista služi za oba igrača." });
      const repeated = events.map((e) => { const k = e.path.at(-1), was = seen.has(k); seen.add(k); if (was) repeats++; return was; });
      for (const e of shown(events)) {
        const now = e.path.at(-1), who = player(e.depth), other = player(e.depth + 1), info = `završeno poziva: ${e.i + 1}`, jump = e.jump ? "Pozivi između su preskočeni. " : "";
        let say = !e.tried ? (e.i === 0 && e.depth ? `Prvi mogući potezi se igraju do kraja. Na redu je ${who}, a dva susedna plusa više nema. Ko nema potez, <b>gubi</b>.` : `Na redu je ${who} i nema potez: poraz.`)
          : e.win ? `${jump}Posle poteza na mestu ${e.by} ${other} gubi, pa ${who} odavde <b>pobeđuje</b>.${e.tried < moves(now).length ? " Ostali potezi se ne probaju." : ""}`
          : `${jump}${who === "prvi" ? "Prvi" : "Drugi"} je ovde probao ${e.tried === 1 ? "jedini potez" : `sva mesta, ukupno ${e.tried}`}, i protivnik svaki put pobeđuje: <b>poraz</b>.`;
        if (repeated[e.i] && !told && e.tried) { told = true; say += " Ovo stanje je već bilo rešeno, drugim redosledom istih poteza."; }
        if (e.depth) f.push({ path: e.path, win: e.win, info, hl: [e.win ? GOOD : !e.tried ? NONE : LOOP], say });
        else f.push({ path: e.path, win: e.win, info, done: true, answer: e.win, hl: ["pub fn can_win(current_state: String) -> bool"], say: `${e.win ? `Potez na mestu ${e.by} pobeđuje.` : e.tried ? "Nijedan početni potez ne pobeđuje." : "Poteza nema."} Odgovor je <b>${e.win}</b>, posle ${e.i + 1} poziva. ${repeats ? `Od toga je ${repeats} puta rešavano nešto već rešeno.` : "Ovde se nijedno stanje nije ponovilo."}` });
      }
      return f;
    },
    draw: (f) => stack(f, textLine(SIGN), 36),
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("vracanje-unazad", "vraćanje unazad")} za dva igrača. Potez se odigra u istom nizu bajtova, pozove se ista funkcija za protivnika, pa se niz vrati u prethodno stanje. Kopiranje teksta za svaki potez nije potrebno.</p>`],
      ["Zašto je tačno", `
        <p>Stanje je pobedničko ako postoji potez posle kog protivnik gubi, a gubitničko ako takvog nema. Kad poteza uopšte nema, petlja se ne izvrši nijednom i vraća se ${code("false")}. To je baš pravilo igre: ko nema potez, gubi.</p>`],
      ["Zamka: vraćanje pre izlaska", `
        <p>Red koji vraća pluseve mora da stoji <b>pre</b> provere ishoda. Kad bi prvo išao <code>return true</code>, pozivalac bi nastavio sa izmenjenim nizom, i njegovi sledeći potezi bi se računali nad pogrešnim stanjem.</p>`],
      ["Složenost", `
        <p><b>Vreme.</b> Iz n pluseva ima najviše n − 1 poteza, posle njih ostaje n − 2 plusa sa najviše n − 3 poteza, i tako dalje. Proizvod (n − 1) · (n − 3) · (n − 5)… je dvostruki faktorijel, O(n!!). To je gornja granica: zbog ranog izlaska je u praksi mnogo manje, ali i dalje raste eksponencijalno.</p>
        <p><b>Memorija, O(n)</b>: najviše n / 2 poziva u dubinu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>into_bytes</code> preuzima bafer teksta, bez kopije, a bajtovi smeju da se menjaju na mestu. Kod <code>String</code> pojedinačni znak ne može tako da se zameni.</li>
        <li><code>cells[i - 1..=i] == *b"++"</code> poredi isečak sa nizom od dva bajta.</li>
        <li>${concept("fill", "fill")} upisuje isti bajt u oba polja.</li></ul>`],
    ],
  };

  // ---------- 2. memoizacija ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje stanja", name: "Pamćenje celog stanja", file: "memo", technique: ["Memoization", "Bitmask"], title: "Isto stanje se rešava jednom", height: 262,
    time: "O(n · 1,6ⁿ)", space: "O(1,6ⁿ)",
    lead: "Ishod zavisi samo od teksta, a ne od toga kako se do njega stiglo. Zato se svaki rešen tekst upiše u mapu. Ceo tekst staje u jedan broj od 64 bita: plus je jedinica, minus nula.",
    pro: "Mala izmena prethodnog rešenja, i ne traži nikakvo znanje o igri", con: "Različitih stanja je i dalje eksponencijalno mnogo; za 60 pluseva ne stiže do kraja",
    why: [["Prednost", "Ponovljena stanja koštaju samo jedno čitanje mape."], ["Mana", "Raspored minusa se pamti iako ne utiče na ishod."]],
    frames({ s }) {
      const known = new Map(), events = trace(s, flips, known), f = [], hits = (i) => events.slice(0, i + 1).filter((e) => e.hit).length;
      const SAVE = "known.insert(pluses, answer);", HIT = "return answer;", bits = [...s].map((c) => BIT[c]).join("");
      const info = (e) => `u mapi: ${e.size}   pogodaka: ${hits(e.i)}`;
      f.push({ path: [s], info: "u mapi: 0   pogodaka: 0", hl: ["let pluses = cells.fold(0, |bits, c| bits << 1 | u64::from(c == b'+'));"], say: `Tekst postaje broj ${code(bits)}. Znak na mestu i je bit i, pa na slici najniži bit stoji levo, obrnuto od uobičajenog pisanja. Dve susedne jedinice su potez, a potezi se probaju istim redom kao malopre.` });
      let first = true, stored = false;
      for (const e of shown(events)) {
        const who = player(e.depth), other = player(e.depth + 1), jump = e.jump ? "Pozivi između su preskočeni. " : "";
        let say;
        if (e.hit) { say = `${jump}${first ? "Ovo stanje je već u mapi. Do njega se stiglo drugim putem, ali su minusi na istim mestima." : "I ovo je već u mapi."} Ko je na redu, ovde ${e.win ? "pobeđuje" : "gubi"}, i nijedan potez ne mora da se proba.`; first = false; }
        else say = `${jump}${!e.tried ? `Na redu je ${who}, i nema potez: poraz.` : e.win ? `Na redu je ${who}. Posle jednog od poteza ${other} gubi, dakle pobeda.` : `Na redu je ${who}, i nijedan potez ne vodi u poraz protivnika: poraz.`}${stored ? "" : " Ishod se upisuje u mapu pre povratka."}`;
        if (!e.hit) stored = true;
        if (e.depth) f.push({ path: e.path, win: e.win, hit: e.hit, info: info(e), hl: [e.hit ? HIT : SAVE], say });
        else f.push({ path: e.path, win: e.win, info: info(e), done: true, answer: e.win, hl: ["wins(pluses, &mut HashMap::new())"], say: `Odgovor je <b>${e.win}</b>. ${plural(events.length, "Bio je", "Bila su", "Bilo je")} ${events.length} ${plural(events.length, "poziv", "poziva", "poziva")}, od toga ${hits(e.i)} ${plural(hits(e.i), "rešen", "rešena", "rešenih")} čitanjem mape, a u mapi ${plural(e.size, "je", "su", "je")} ${e.size} ${plural(e.size, "stanje", "stanja", "stanja")}.` });
      }
      return f;
    },
    draw: (f) => stack(f, textLine(BIT), 36),
    article: [
      ["Ideja", `
        <p>Dva poteza koja se ne dodiruju mogu da se odigraju u oba redosleda, a tekst na kraju je isti. ${concept("memoizacija", "Memoizacija")} to iskoristi: pre računanja pogleda u mapu, a posle računanja u nju upiše.</p>`],
      ["Zašto sme da se pamti", `
        <p>Ishod mora da zavisi samo od ključa. Ovde bi se moglo pomisliti da treba dodati i ko je na redu. Ne treba, jer oba igrača imaju iste poteze, a funkcija uvek odgovara za onoga ko je na potezu.</p>`],
      ["Koliko ima stanja", `
        <p>Svaki minus je nastao u paru sa susedom. Zato su dostupna stanja ona koja se dobiju kad se red od n polja popuni plusevima i parovima minusa. Takvih rasporeda ima onoliko koliko i načina da se n stepenika pređe koracima od 1 i 2, dakle Fibonačijev broj, oko 1,6ⁿ. Za 30 pluseva ih je 1.346.269, a za 60 oko 2,5 biliona.</p>
        <p>Rani izlazak preskoči veliki deo njih, ali rast ostaje eksponencijalan.</p>`],
      ["Zašto broj, a ne tekst, kao ključ", `
        <p>Tekst od 60 znakova bi za svako stanje tražio kopiju na heap-u i heširanje svih znakova. Broj od 64 bita se kopira u jednoj naredbi. Ograničenje od 60 znakova je tu baš povoljno. O takvom zapisu govori ${concept("bitmaska", "bitmaska")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 1,6ⁿ)</b>: broj stanja puta najviše n − 1 poteza. <b>Memorija, O(1,6ⁿ)</b>, za mapu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>pluses &amp; (pluses &gt;&gt; 1)</code> ostavlja jedinicu tačno tamo gde počinje par pluseva.</li>
        <li>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} daje mesto najnižeg takvog bita, a <code>moves &amp;= moves - 1</code> ga gasi.</li>
        <li><code>known.get(&amp;pluses)</code> vraća vezu, pa <code>Some(&amp;answer)</code> odmah izvuče <code>bool</code> iz nje.</li></ul>`],
    ],
  };

  // ---------- 3. dužine delova ----------
  const lengthsOf = (s) => partsOf(s).map((p) => p.len).filter((l) => l >= 2).sort((a, b) => a - b);
  const partLengths = {
    id: "duzine_delova", tab: "3. Dužine delova", name: "Pamćenje dužina delova", file: "part_lengths", technique: ["Canonical form", "Memoization"], title: "Važno je samo koliko su delovi dugački", height: 262,
    time: "O(n² · K)", space: "O(n · K)",
    lead: "Gde stoje minusi i kojim su redom delovi poređani ne menja ništa. Zato se umesto celog teksta pamti samo uređen spisak dužina. Mnogo različitih tekstova tako dobije isti ključ.",
    pro: "Rešava i najveći dozvoljen ulaz, a još uvek samo isprobava poteze", con: "Broj spiskova i dalje brzo raste, a svaki ključ je poseban niz na heap-u",
    why: [["Prednost", "Za 60 pluseva stiže do kraja, što prethodna dva rešenja ne mogu."], ["Mana", "Delove i dalje rešava zajedno, iako jedan na drugi ne utiču."]],
    frames({ s }) {
      const start = lengthsOf(s), known = new Map(), events = trace(start, splits, known), f = [], hits = (i) => events.slice(0, i + 1).filter((e) => e.hit).length;
      const SAVE = "known.insert(parts, answer);", HIT = "return answer;", show = (p) => (p.length ? `[${p.join(", ")}]` : "[]"), info = (e) => `u mapi: ${e.size}   pogodaka: ${hits(e.i)}`;
      f.push({ path: [start], info: "u mapi: 0   pogodaka: 0", hl: ["let mut parts: Vec<usize> = lengths.filter(|&len| len >= 2).collect();"], say: `Od teksta ostaju dužine delova: ${code(show(start))}. Delovi od jednog plusa nemaju potez, pa se ne pišu. Broj u polju je dužina dela.` });
      let first = true;
      for (const e of shown(events)) {
        const now = e.path.at(-1), who = player(e.depth), other = player(e.depth + 1), jump = e.jump ? "Pozivi između su preskočeni. " : "";
        let say;
        if (e.hit) { say = `${jump}Spisak ${code(show(now))} je već u mapi. ${first ? "Tekst iza njega je možda drugačiji, ali su dužine iste, a to je jedino važno." : `Ko je na redu, ${e.win ? "pobeđuje" : "gubi"}.`}`; first = false; }
        else say = `${jump}${!e.tried ? `Spisak je prazan: ${who} nema potez, i gubi.` : e.win ? `Stanje ${code(show(now))}, na redu je ${who}: iz dela od ${e.by[0]} ${plural(e.by[0], "plusa", "plusa", "pluseva")} napravi ${e.by[1]} i ${e.by[2]}, i ${other} gubi. Pobeda.` : `Stanje ${code(show(now))}, na redu je ${who}: svaki potez vodi u pobedu protivnika. Poraz.`}`;
        if (e.depth) f.push({ path: e.path, win: e.win, hit: e.hit, info: info(e), hl: [e.hit ? HIT : SAVE], say });
        else f.push({ path: e.path, win: e.win, info: info(e), done: true, answer: e.win, hl: ["wins(parts, &mut HashMap::new())"], say: `Odgovor je <b>${e.win}</b>. U mapi ${plural(e.size, "je", "su", "je")} ${e.size} ${plural(e.size, "stanje", "stanja", "stanja")}${start.length ? `, a kad se pamti ceo tekst ${(() => { const k = new Map(); trace(s, flips, k); return `${plural(k.size, "bilo je", "bila su", "bilo je")} ${k.size}`; })()}` : ""}.` });
      }
      return f;
    },
    draw: (f) => stack(f, (d, y, parts, next, last) => {
      if (!parts.length) return [label(`e${d}`, 110, y + 21, "nema delova")];
      let x = 110;
      return parts.map((len, i) => { const w = len * 26; const c = mark.cell(`b${d}_${i}`, x, y, w, 30, len, { size: 16, state: last ? "active" : "idle" }); x += w + 12; return c; });
    }, 36),
    article: [
      ["Ideja", `
        <p>Tekstovi ${code("++-+++")} i ${code("+++--++")} su različiti, a igra je ista: jedan deo od dva plusa i jedan od tri. ${concept("kanonski-oblik", "Kanonski oblik")} je zapis u kom iste igre izgledaju isto. Ovde je to uređen spisak dužina.</p>`],
      ["Šta potez radi sa spiskom", `
        <p>Deo dužine L nestane, a na njegovo mesto dođu dva dela, ${code("left")} i ${code("L - 2 - left")}. Delovi kraći od dva se izostave. Pošto potez i njegova slika u ogledalu daju iste dužine, dovoljno je probati polovinu mesta.</p>`],
      ["Koliko ovo skraćuje", `
        <p>K je broj različitih spiskova. Za 60 pluseva zbir dužina je najviše 60, pa je K manji od broja načina da se 60 napiše kao zbir, a takvih je 966.467. Uporedi sa 2,5 biliona tekstova. K i dalje raste brže od svakog stepena broja n, ali sporije od 1,6ⁿ.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² · K)</b>: za svaki spisak najviše oko n / 2 poteza, a svaki pravi i uređuje nov spisak. <b>Memorija, O(n · K)</b>.</p>`],
      ["Šta još nije iskorišćeno", `
        <p>Spisak ${code("[4, 4]")} se rešava iz početka i kad se zna sve o jednoj četvorki. Delovi su nezavisni, ali podatak „pobeda ili poraz“ ne može da se spoji od delova. Sledeće rešenje nalazi podatak koji može.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("swap-remove", "swap_remove")} izbacuje deo bez pomeranja ostalih. Redosled se pritom pokvari, ali se spisak ionako odmah uređuje.</li>
        <li><code>known.get(&amp;parts)</code> ne traži kopiju ključa. Spisak se u mapu premešta tek na kraju, kad više nije potreban.</li>
        <li>Zatvaranja unutar ${concept("any-i-all", "any")} prosleđuju istu <code>&amp;mut</code> mapu dalje u rekurziju. To sme jer se izvršavaju jedno po jedno.</li></ul>`],
    ],
  };

  // ---------- 4. Sprag-Grandi ----------
  const MEX = "grundy[len] = reachable.trailing_ones();", VALUE = "let value = grundy[left] ^ grundy[len - 2 - left];", FINAL = "parts().fold(0, |all, len| all ^ grundy[len]) != 0";
  const sprague = {
    id: "sprag_grandi", tab: "4. Sprag-Grandi", name: "Sprag-Grandi", file: "sprague_grundy", best: true, technique: ["Dynamic programming", "Sprague-Grundy theorem", "XOR"], title: "Svakom delu jedan broj, a zajedno XOR", height: 420,
    time: "O(n²)", space: "O(n)",
    lead: "Svaki deo dobije broj igre: najmanji broj koji nijedan njegov potez ne daje. Broj cele igre je XOR brojeva delova. Nula znači da onaj ko je na potezu gubi.",
    pro: "Delovi se rešavaju nezavisno, pa je i najduži tekst posao od nekoliko mikrosekundi", con: "Traži teoremu koja se ne vidi iz pravila igre; za tekst od nekoliko znakova je sporije od isprobavanja",
    why: [["Zašto je izabrano", "Jedino sa polinomnom složenošću, i ubedljivo najbrže čim tekst ima deset ili više pluseva."], ["Ključ", "Broj nosi više od „pobeda ili poraz“, i baš toliko koliko treba da se delovi spoje."]],
    frames({ s }) {
      const parts = partsOf(s), longest = Math.max(0, ...parts.map((p) => p.len)), g = numbers(longest), f = [], all = parts.reduce((x, p) => x ^ g[p.len], 0);
      f.push({ known: Math.min(2, longest + 1), hl: ["let mut grundy = vec![0_u32; longest + 1];"], say: `Najduži deo ima ${longest} ${plural(longest, "plus", "plusa", "pluseva")}, pa trebaju brojevi igre do te dužine. ${longest ? "Za 0 i 1 plus nema poteza. Ko je na redu gubi, i broj igre je <b>0</b>." : "Bez pluseva nema poteza, i broj igre je <b>0</b>."}` });
      for (let len = 2; len <= longest; len++) {
        const got = [];
        for (let left = 0; left <= len - 2; left++) {
          const v = g[left] ^ g[len - 2 - left];
          got.push(v);
          if (len <= 4) f.push({ known: len, len, left, got: [...got], hl: [VALUE], say: len === 2 ? "Dva plusa: jedini potez uzme oba. Ne ostane ništa, a broj toga je 0 xor 0 = 0." : left === 0 ? `Deo od ${len}: potez na samom početku ostavi 0 pluseva levo i ${len - 2} desno. Brojevi su već u tabeli: ${g[0]} xor ${g[len - 2]} = ${v}.` : `Potez za jedno mesto dalje ostavi ${left} levo i ${len - 2 - left} desno. To su dve nezavisne igre: ${g[left]} xor ${g[len - 2 - left]} = <b>${v}</b>.` });
        }
        const uniq = [...new Set(got)].sort((a, b) => a - b);
        f.push({ known: len + 1, len, got, mex: g[len], hl: [MEX], say: len === 2 ? "Iz ovog dela može da se dođe do broja 0. Najmanji broj do kog <b>ne</b> može je 1, i to je broj ovog dela." : `Dužina ${len}: potezi daju ${uniq.length === 1 ? `samo ${uniq[0]}` : uniq.join(", ")}. Najmanji koji nedostaje je <b>${g[len]}</b>.${g[len] === 0 ? " Nula nije dostupna, dakle nijedan potez ne vodi protivnika u poraz." : ""}` });
      }
      const list = parts.map((p) => g[p.len]);
      f.push({ known: longest + 1, parts: true, hl: [FINAL], say: parts.length > 1 ? `Sada svaki deo teksta dobija svoj broj, a brojevi se spoje: ${list.join(" xor ")} = <b>${all}</b>.` : parts.length ? `Deo je samo jedan, pa je broj cele igre ${all}.` : "Delova nema, i broj cele igre je 0." });
      if (all) {
        const i = moves(s).find((k) => partsOf(flip(s, k)).reduce((x, p) => x ^ g[p.len], 0) === 0), next = flip(s, i), left = partsOf(next).map((p) => g[p.len] ?? 0);
        f.push({ known: longest + 1, parts: true, move: i, done: true, answer: true, hl: [FINAL], say: `Broj nije nula, pa je odgovor <b>true</b>. Dobar potez je na mestu ${i}: posle njega ${left.length > 1 ? `je ${left.join(" xor ")} = 0` : left.length ? "je broj igre 0" : "pluseva više nema"}, i drugi stoji u gubitničkom stanju.` });
      } else f.push({ known: longest + 1, parts: true, done: true, answer: false, hl: [FINAL], say: `Nula: odgovor je <b>false</b>. ${moves(s).length ? `Svaki potez promeni broj jednog dela, pa zbir XOR prestane da bude nula, a drugi uvek može da ga vrati na nulu.${parts.length === 2 && parts[0].len === parts[1].len ? " Ovde je to lako videti: drugi ponovi isti potez u drugom delu." : ""}` : "Poteza nema."}` });
      return f;
    },
    draw(f, { s }) {
      const parts = partsOf(s), longest = Math.max(0, ...parts.map((p) => p.len)), g = numbers(longest), x = wide(s, 34), m = [], w = 50, k = longest + 1, tx = (W - k * w) / 2;
      m.push(label("t", 24, 30, "tekst"), ...cells("s", x, 40, s, 34, (i, c) => (f.move != null && (i === f.move || i === f.move + 1) ? "found" : c === "-" ? "dim" : f.parts ? "active" : "idle")));
      if (f.parts) parts.forEach((p, i) => m.push(mark.text("g" + i, x + p.at * 38 + (p.len * 38 - 4) / 2, 98, g[p.len], { size: 18, anchor: "middle" })));
      m.push(label("gt", 24, 134, "grundy: broj igre za svaku dužinu"));
      const from = f.left == null ? [] : [f.left, f.len - 2 - f.left];
      for (let i = 0; i < k; i++) m.push(mark.cell("v" + i, tx + i * w, 146, w - 6, 38, i < f.known ? g[i] : "", { size: 18, state: i >= f.known ? "ghost" : f.mex != null && i === f.len ? "active" : from.includes(i) ? "compare" : f.parts && parts.some((p) => p.len === i) ? "active" : "seen" }), label("vi" + i, tx + i * w + (w - 6) / 2, 202, i, { anchor: "middle", size: 12 }));
      if (f.len) {
        const lx = (W - f.len * 34) / 2;
        m.push(label("lt", 24, 236, f.left == null ? `deo od ${f.len}, svi potezi` : `deo od ${f.len}, potez na mestu ${f.left}`));
        for (let i = 0; i < f.len; i++) m.push(mark.cell("l" + i, lx + i * 34, 248, 30, 30, f.left != null && (i === f.left || i === f.left + 1) ? "−" : "+", { size: 16, state: f.left != null && (i === f.left || i === f.left + 1) ? "compare" : "idle" }));
        const top = 8, dx = (W - top * 50) / 2;
        m.push(label("rt", 24, 312, "do kojih brojeva potezi dolaze"));
        for (let v = 0; v < top; v++) m.push(mark.cell("r" + v, dx + v * 50, 324, 44, 36, v, { size: 16, state: f.mex === v ? "found" : v === f.got.at(-1) && f.mex == null ? "active" : f.got.includes(v) ? "seen" : "ghost" }));
        if (f.mex != null) m.push(label("rm", W / 2, 392, `najmanji koji nedostaje: ${f.mex}`, { anchor: "middle" }));
      }
      if (f.parts) m.push(center("c", 270, parts.length > 1 ? `${parts.map((p) => g[p.len]).join(" xor ")} = ${parts.reduce((a, p) => a ^ g[p.len], 0)}` : `broj igre: ${parts.length ? g[parts[0].len] : 0}`, 22));
      if (f.done) m.push(center("d", 320, f.answer ? `potez na mestu ${f.move} vraća zbir na nulu` : "prvi gubi"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>„Pobeda ili poraz“ po delu nije dovoljno: dva dobijena dela zajedno mogu da budu izgubljena. ${concept("sprag-grandi", "Teorema Sprague-Grundy")} kaže da je dovoljan jedan broj po delu. On se dobija iz brojeva stanja do kojih vodi jedan potez, i to kao <b>najmanji koji među njima nedostaje</b> (engleski: mex).</p>`],
      ["Zašto XOR", `
        <p>Deo sa brojem g ponaša se kao gomila od g kamenčića iz koje sme da se uzme koliko god. Iz njega se može doći do svakog manjeg broja, jer je g prvi koji nedostaje. Za više gomila je odavno poznato pravilo igre Nim: ko je na potezu gubi tačno kad je XOR veličina nula.</p>
        <p>Dva jednaka dela imaju XOR nula, i to je strategija ponavljanja poteza iz početnog primera. XOR isto pravilo proširuje na nejednake delove.</p>`],
      ["Zašto je tačno", `
        <ul><li><b>Iz nule se ne može u nulu.</b> Potez menja broj tačno jednog dela, jer potez ka istom broju ne postoji. Tada se menja i XOR.</li>
        <li><b>Iz svega drugog se može u nulu.</b> Uzme se deo koji ima najviši bit ukupnog XOR-a. Njegov broj xor ukupan broj je manji od njega samog, a do svakog manjeg postoji potez.</li>
        <li><b>Kraj igre ima broj nula</b>, i ko je na potezu gubi.</li></ul>`],
      ["Zamka: mex nije isto što i broj poteza", `
        <p>Deo od pet pluseva ima četiri poteza, a broj igre mu je 0. Brojevi idu 0, 0, 1, 1, 2, 0, 3, 1, 1, 0… i ne rastu sa dužinom. Zato se ne mogu pogoditi, nego moraju da se izračunaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: za svaku dužinu do n po jedan prolaz kroz poteze, za 60 pluseva 1.770 XOR operacija. <b>Memorija, O(n)</b>: jedan broj po dužini.</p>`],
      ["Može i O(n)", `
        <p>Ovo je poznata igra <i>Dawson's Kayles</i>. Njeni brojevi se od dužine 53 ponavljaju na svaka 34 mesta. Za ograničenje od 60 znakova to ne donosi ništa, a za tekst od milion znakova bi bila dovoljna tabela sa manje od sto brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Skup dostupnih brojeva je jedan ${code("u64")}: bit v je upaljen ako do v postoji potez. <code>trailing_ones()</code> broji upaljene bitove od najnižeg, i to je baš prvi koji nedostaje. Do dužine 60 brojevi ne prelaze 7, pa pomeranje nikad ne izlazi iz 64 bita.</li>
        <li><code>parts</code> je zatvaranje koje svaki put pravi nov iterator, jer se delovi obilaze dvaput: jednom za najduži, a jednom za XOR.</li>
        <li><code>split('-')</code> između dva susedna minusa vraća prazan tekst. Njegova dužina je 0, broj igre 0, i XOR se ne menja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 294, title: "Flip Game II", difficulty: "Srednje", url: "https://leetcode.com/problems/flip-game-ii/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: teorija igara za dva igrača sa istim potezima; u programima se ne sreće, a pamćenje po kanonskom obliku je opšta tehnika, bez gotovog koda koji bi se preneo",
      summary: "Dvoje naizmenično pretvaraju dva susedna plusa u minuse, a ko nema potez, gubi. Da li prvi igrač sigurno pobeđuje?",
      topics: ["Dynamic programming", "Game theory", "Strings"],
      techniques: ["Backtracking", "Bitmask", "Canonical form", "Dynamic programming", "Memoization", "Sprague-Grundy theorem", "XOR"],
      structures: ["Bitmask", "HashMap", "String", "Vec"],
      rust: ["any and all", "Bit shifts", "fill", "fold", "split", "swap_remove", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "s", label: "tekst", size: 18 }],
      presets: [
        { label: "Dve četvorke: svaka sama je pobeda", values: { s: "++++-++++" } },
        { label: "LeetCode 1", values: { s: "++++" } },
        { label: "LeetCode 2", values: { s: "+" } },
        { label: "Pet pluseva: prvi gubi", values: { s: "+++++" } },
        { label: "Dva različita dela", values: { s: "++++-+++" } },
        { label: "Osam pluseva", values: { s: "++++++++" } },
        { label: "Tri dela, prvi gubi", values: { s: "+++++-++-++" } },
      ],
      parse(q) {
        const s = q.s.replace(/[\s"]/g, "").replace(/[−–]/g, "-");
        if (!/^[+-]+$/.test(s) || s.length > MAX_N) throw new Error(`tekst: za prikaz treba od 1 do ${MAX_N} znakova, samo + i -.`);
        return { s };
      },
      random: (rnd) => ({ s: range(1 + Math.floor(rnd() * MAX_N)).map(() => (rnd() < 0.8 ? "+" : "-")).join("") }),
      /** Nezavisno od scena: puna pretraga sa pamćenjem, bez brojeva igre. */
      valid({ s }, ans) {
        const seen = new Map(), wins = (x) => { if (!seen.has(x)) seen.set(x, [...x].some((c, i) => c === "+" && x[i + 1] === "+" && !wins(`${x.slice(0, i)}--${x.slice(i + 2)}`))); return seen.get(x); };
        return ans === wins(s);
      },
    },
    scenes: [task, backtracking, memo, partLengths, sprague],
    compare: {
      nLabel: "dužina teksta",
      race: [10, 15, 20],
      layouts: [["plus", "sami plusevi"], ["parts", "sa minusima"]],
      benchNote: "Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. „Sa minusima“ znači da je svaki znak minus sa verovatnoćom 1/6, i da svaki poziv dobija drugačiji tekst. U vreme ulazi i oslobađanje teksta. Vraćanje unazad je mereno do 20 znakova, a pamćenje celog stanja do 30.",
      verdictTitle: "Izabrano: Sprag-Grandi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const p = at("plus", 60), q = at("plus", 20), r = at("plus", 30), names = { backtracking: "vraćanje unazad", memo: "pamćenje celog stanja", part_lengths: "pamćenje dužina" }, kinds = { plus: "sami plusevi", parts: "sa minusima" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((k) => row[k] != null && row[k] < row.sprague_grundy * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${row.n}: ${t(row[k])} prema ${t(row.sprague_grundy)}`)));
        return `<p>O(n²) vremena i O(n) memorije. Za najduži dozvoljen tekst, 60 pluseva, treba mu ${t(p.sprague_grundy)}.</p>
        <ul><li><b>Zašto ne vraćanje unazad:</b> za 20 pluseva traje ${t(q.backtracking)}, dakle ${x(q.backtracking, q.sprague_grundy)} puta duže. Za 60 ne bi stiglo do kraja.</li>
        <li><b>Zašto ne pamćenje celog stanja:</b> za 30 pluseva traje ${t(r.memo)}. U posebnoj probi mu je za 39 trebalo oko 43 sekunde. Za 60 pluseva zato ne poštuje ograničenje zadatka.</li>
        <li><b>Zašto ne pamćenje dužina:</b> stiže do kraja i za 60, za ${t(p.part_lengths)}, ali je to ${x(p.part_lengths, p.sprague_grundy)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Tako kratak tekst ima samo nekoliko partija, a isprobavanje ne zauzima nikakvu memoriju.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta se pamti o igri", `
          <table><thead><tr><th>rešenje</th><th>šta je jedno stanje</th><th>najviše različitih za 60 pluseva</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>ništa se ne pamti</td><td>—</td></tr>
          <tr><td>pamćenje celog stanja</td><td>tekst, kao broj</td><td>oko 2,5 biliona</td></tr>
          <tr><td>pamćenje dužina</td><td>uređen spisak dužina</td><td>manje od milion</td></tr>
          <tr><td>Sprag-Grandi</td><td>dužina jednog dela</td><td>61</td></tr></tbody></table>
          <p>Svako rešenje izostavi nešto što ne utiče na ishod: redosled poteza, zatim raspored delova, i na kraju to šta se dešava u ostalim delovima.</p>`],
        ["Gde je prava granica", `
          <p>Na LeetCode-u rešenja sa pamćenjem celog stanja prolaze ili ne prolaze u zavisnosti od test primera, a oni ovde nisu poznati. Ograničenje dozvoljava 60 pluseva, i merenje pokazuje da takvo rešenje tada ne stiže. Zato se ovde ne računa kao ispravno za ceo dozvoljeni ulaz.</p>`],
        ["Kad je šta bolje", `
          <ul><li><b>Pravila još nisu ustaljena, ili igrači imaju različite poteze:</b> pamćenje stanja. Brojevi igre važe samo kad oba igrača imaju iste poteze i kad gubi onaj ko nema potez.</li>
          <li><b>Igra se raspada na nezavisne delove:</b> Sprag-Grandi.</li>
          <li><b>Treba samo provera za mali ulaz:</b> vraćanje unazad.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tekst kao ključ mape.</b> Isto što i drugo rešenje, uz kopiju teksta za svako stanje.</li>
          <li><b>Unapred upisana tabela od 61 broja.</b> Preskače ceo račun (nije mereno), ali se iz nje ne vidi odakle brojevi.</li>
          <li><b>Niz stalne dužine umesto ${code("Vec")}.</b> Bez zauzimanja memorije je kratak tekst nešto brži, ali u posebnoj probi za pet znakova sa minusom vraćanje unazad i dalje pobeđuje. A granica od 60 znakova bi bila upisana u kod.</li>
          <li><b>Period od 34 mesta.</b> Vredi tek za tekstove mnogo duže od dozvoljenih.</li>
          <li><b>Strategija ogledala.</b> Za parnu dužinu samih pluseva prvi uzme dva u sredini i posle ponavlja poteze drugog. Tačno, ali ne govori ništa o ostalim tekstovima.</li></ul>`],
      ],
    },
  });
})();
