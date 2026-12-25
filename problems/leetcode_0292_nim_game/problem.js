// Nim Game: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const stones = (n) => `${n} ${plural(n, "kamenčić", "kamenčića", "kamenčića")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 12, DETAIL = 14;

  // ---------- račun ----------
  /** Ishodi za gomile 0..n, po definiciji: bez znanja o broju 4. */
  const outcomes = (n) => { const wins = [false]; for (let k = 1; k <= n; k++) wins.push([1, 2, 3].some((t) => t <= k && !wins[k - t])); return wins; };
  const player = (depth) => (depth % 2 ? "drugi" : "prvi");
  const verdict = (win) => (win ? "pobeda" : "poraz");
  /** Pozivi rekurzije redom kojim se završavaju; `path` su gomile od početne do te. */
  function trace(n) {
    const events = [];
    const go = (path) => {
      const now = path.at(-1);
      let win = false, by = 0;
      for (let t = 1; t <= Math.min(3, now) && !win; t++) if (!go([...path, now - t])) { win = true; by = t; }
      events.push({ path, win, by });
      return win;
    };
    go([n]);
    return events;
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const stone = (key, x, y, size, state, text = "") => mark.cell(key, x, y, size, size, text, { round: true, size: Math.round(size * 0.5), state });
  const pile = (key, x, y, n, size, look = () => "idle") => range(n).map((i) => stone(key + i, x + i * (size + 6), y, size, look(i)));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ostavi protivniku gomilu iz koje nema dobrog poteza", height: 300,
    lead: "Na gomili je n kamenčića. Dva igrača naizmenično uzimaju 1, 2 ili 3. Ko uzme poslednji, pobeđuje. Da li <b>prvi</b> pobeđuje, ako oba igraju najbolje moguće?",
    frames({ n }) {
      const wins = outcomes(n), f = [], greedy = n > 3 && wins[n - 3], good = n % 4;
      f.push({ say: `Na gomili ${plural(n, "je", "su", "je")} ${stones(n)}. Prvi je na potezu i mora da uzme bar jedan, a najviše tri.` });
      f.push({ small: true, say: "Male gomile su lake. Kad su ostala 1, 2 ili 3 kamenčića, ko je na potezu uzme sve i pobeđuje." });
      f.push({ four: true, say: "Sa četiri je obrnuto. Posle svakog poteza ostanu 3, 2 ili 1, a to su baš gomile iz kojih protivnik uzima sve. <b>Ko je na potezu pred 4 kamenčića, gubi</b>, šta god da uradi." });
      if (greedy) f.push({ take: 3, say: `Zamka: uzeti što više. Posle tri uzeta ${plural(n - 3, "ostaje", "ostaju", "ostaje")} ${stones(n - 3)}, a ${n - 3 < 4 ? "to drugi uzme odjednom" : `drugi uzme ${(n - 3) % 4} i ostavi ${n - 3 - ((n - 3) % 4)}, deljivo sa 4`}. Veći potez nije bolji potez.` });
      f.push(good
        ? { take: good, done: true, answer: true, say: `Dobar potez je uzeti ${good}. ${n - good ? `${plural(n - good, "Ostaje", "Ostaju", "Ostaje")} ${n - good}, gomila iz koje drugi ne može da pobedi.` : "To je cela gomila."} Odgovor je <b>true</b>.` }
        : { take: 0, done: true, answer: false, say: `Od ${n} ${plural(n, "kamenčića", "kamenčića", "kamenčića")} svaki potez vodi na gomilu iz koje drugi pobeđuje: ${[1, 2, 3].map((t) => n - t).join(", ")}. Odgovor je <b>false</b>.` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("t", 40, 40, "na gomili"), ...pile("s", 40, 54, n, 36, (i) => (f.take && i >= n - f.take ? (f.done ? "found" : "compare") : f.done && !f.take ? "seen" : "idle"))];
      if (f.small) for (const k of [1, 2, 3]) m.push(...pile(`k${k}_`, 60 + (k - 1) * 220, 170, k, 32, () => "found"), label(`l${k}`, 60 + (k - 1) * 220, 232, `uzme ${k} i pobedi`));
      if (f.four) for (const k of [1, 2, 3]) m.push(...pile(`k${k}_`, 60, 116 + (k - 1) * 56, 4, 32, (i) => (i >= 4 - k ? "compare" : "idle")), label(`l${k}`, 260, 137 + (k - 1) * 56, `prvi uzme ${k}, drugi uzme ${4 - k === 1 ? "poslednji" : `ostala ${4 - k}`}`));
      if (f.take) m.push(label("g", 40, 130, f.done ? `prvi uzima ${f.take}` : `prvi uzima ${f.take}, što više`), center("c", 210, f.done ? (n - f.take ? `drugom ostaje ${n - f.take}, i gubi` : "gomila je prazna") : `drugom ostaje ${n - f.take}, i pobeđuje`));
      if (f.done && !f.take) m.push(center("c", 210, "svaki potez pomaže drugom"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Pitanje nije ko će pobediti u nekoj partiji, nego da li prvi <b>može</b> da pobedi ma šta drugi radio. Za ${code("n = 4")} odgovor je ${code("false")}, a za ${code("n = 1")} i ${code("n = 2")} je ${code("true")}.</p>`],
      ["Ključno zapažanje", `
        <p>Svaka gomila pripada jednoj od dve vrste. Iz <b>pobedničke</b> postoji bar jedan potez posle kog je protivnik u gubitničkoj. Iz <b>gubitničke</b> svaki potez vodi protivnika u pobedničku. Više o tome je na stranici ${concept("teorija-igara", "Game theory")}.</p>
        <p>Kamenčići zato nisu važni sami po sebi. Važno je samo kojoj vrsti pripada broj koji ostane protivniku.</p>`],
      ["Granice iz zadatka", `
        <p>n je od 1 do 2.147.483.647. Rekurzija bi za toliko trajala duže nego što svemir postoji, a običan prolaz od 1 do n traje sekundu do dve. Mora da postoji nešto što ne zavisi od veličine gomile.</p>`],
      ["Zamka: uzeti što više", `
        <p>Pobeđuje onaj ko uzme poslednji kamenčić, pa izgleda kao da treba žuriti. Od 6 kamenčića uzimanje tri ostavlja tri, i protivnik završi partiju. Uzimanje dva ostavlja četiri, i tu protivniku nema spasa.</p>`],
      ["Šta znači „najbolje moguće“", `
        <p>Pretpostavka važi za oba igrača. Prvi iz gubitničke gomile može da pobedi ako drugi pogreši, ali zadatak to ne računa.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursion = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursion", technique: ["Recursion"], title: "Probaj svaki potez, i pitaj isto za protivnika", height: 500,
    time: "O(1,6ⁿ)", space: "O(n)",
    lead: "Potez je dobar ako protivnik posle njega gubi. A da li protivnik gubi, pita se ista funkcija, sa manjom gomilom.",
    pro: "Prepisana definicija igre, bez ijedne pomoćne strukture; radi i za druga pravila uzimanja", con: "Iste gomile se rešavaju iznova, pa je već za 30 kamenčića sporo",
    why: [["Prednost", "Ne traži nikakvo zapažanje, pa služi kao provera za ostala rešenja."], ["Mana", "Broj poziva se na svaka četiri kamenčića poveća oko sedam puta."]],
    frames({ n }) {
      const events = trace(n), f = [], seen = new Map();
      const ALL = "(1..=n.min(3)).any(|taken| !wins(n - taken))";
      f.push({ path: [n], count: 1, hl: ["pub fn can_win_nim(n: i32) -> bool"], say: `Poziv za ${n}: prvi je na potezu. Probaće da uzme 1, pa 2, pa 3, i stati čim nađe dobar potez.` });
      events.forEach((e, i) => {
        const now = e.path.at(-1), depth = e.path.length - 1, who = player(depth), times = (seen.get(now) ?? 0) + 1;
        seen.set(now, times);
        if (i >= DETAIL && depth > 1) return;
        const skipped = i >= DETAIL && depth === 1 && events[i - 1].path.length > 2;
        const other = player(depth + 1);
        let say;
        if (now === 0) say = i === 0 ? `Prvo se ide do kraja, uvek po jedan kamenčić. Gomila je prazna i na potezu je ${who}. Nema šta da uzme, pa <b>gubi</b>: poslednji kamenčić je uzeo protivnik.` : `Prazna gomila, na potezu je ${who}: poraz.`;
        else if (e.win) say = `${skipped ? "Međukoraci su preskočeni. " : ""}Gomila ${now}, na potezu je ${who}: kad uzme ${e.by}, ${other} ostaje sa ${now - e.by} i gubi. Zato je ovo <b>pobeda</b>${e.by < Math.min(3, now) ? ", i veći potezi se ne probaju" : ""}.`;
        else say = `${skipped ? "Međukoraci su preskočeni. " : ""}Gomila ${now}, na potezu je ${who}: ${now === 1 ? "jedini potez vodi" : "sva tri poteza vode"} na pobedu protivnika. <b>Poraz</b>.`;
        if (times === 2 && now) say += ` Gomila ${now} je već bila rešena, ali to nigde ne piše.`;
        if (depth) f.push({ path: e.path, win: e.win, count: i + 1, hl: [ALL], say });
        else f.push({ path: e.path, win: e.win, count: i + 1, done: true, answer: e.win, hl: [ALL], say: `${e.win ? `Kad prvi uzme ${e.by}, drugi ostaje sa ${n - e.by} i gubi.` : "Nijedan potez nije dobar."} Odgovor je <b>${e.win}</b>, posle ${i + 1} ${plural(i + 1, "poziva", "poziva", "poziva")} za samo ${n + 1} ${plural(n + 1, "različitu gomilu", "različite gomile", "različitih gomila")}.` });
      });
      return f;
    },
    draw(f) {
      const m = [label("c", 740, 24, `završeno poziva: ${f.win == null ? 0 : f.count}`, { anchor: "end" }), label("h", 20, 24, "na potezu")];
      f.path.forEach((n, d) => {
        const y = 36 + d * 34, next = f.path[d + 1], last = d === f.path.length - 1;
        m.push(label("p" + d, 20, y + 20, player(d)), mark.text("n" + d, 104, y + 20, n, { size: 16, anchor: "middle" }));
        m.push(...pile(`s${d}_`, 130, y, n, 26, (i) => (next != null && i >= next ? "compare" : last ? "active" : "idle")));
        m.push(mark.text("r" + d, 640, y + 20, last && f.win != null ? verdict(f.win) : "?", { size: 15, anchor: "middle", state: last && f.win != null ? (f.win ? "found" : "compare") : "dim" }));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ista funkcija služi za oba igrača. Ona ne pita „da li pobeđuje prvi“, nego „da li pobeđuje onaj ko je sada na potezu“. Zato se odgovor za protivnika samo okrene, znakom ${code("!")}. Tako rade ${concept("rekurzija", "rekurzivna")} rešenja za skoro sve igre u dvoje.</p>`],
      ["Zašto je tačno", `
        <p>Za praznu gomilu opseg ${code("1..=0")} nema nijedan član, pa ${code("any")} vraća ${code("false")}. To je tačno: ko je na potezu pred praznom gomilom, upravo je izgubio. Za veće gomile odgovor sledi iz manjih, tačno po definiciji.</p>`],
      ["Složenost", `
        <p><b>Vreme.</b> Iz pobedničke gomile se staje na prvom dobrom potezu, a iz gubitničke se probaju sva tri. Kad se to sabere, za četiri kamenčića više poziva je oko sedam puta više: 15 za gomilu 4, 113 za 8, 799 za 12. To je oko 1,63ⁿ, u tabeli zapisano kao O(1,6ⁿ).</p>
        <p><b>Memorija, O(n)</b>: najduži lanac poziva uzima po jedan kamenčić.</p>`],
      ["Šta se radi uzalud", `
        <p>Različitih gomila ima samo n + 1, a poziva eksponencijalno mnogo. Dovoljno bi bilo zapamtiti svaki ishod (${concept("memoizacija", "memoizacija")}), i posao bi pao na O(n). Sledeće rešenje to radi bez rekurzije i bez tabele.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("any-i-all", "any")} staje na prvom <code>true</code>, pa se ostali potezi ne računaju.</li>
        <li><code>n.min(3)</code> čuva da se ne uzme više nego što ima. Bez toga bi se tražio ishod za negativnu gomilu.</li></ul>`],
    ],
  };

  // ---------- 2. poslednje tri ----------
  const LAST = "let next = !(a && b && c);", SHIFT = "(a, b, c) = (b, c, next);";
  const lastThree = {
    id: "poslednje_tri", tab: "2. Tri poslednja ishoda", name: "Tri poslednja ishoda", file: "last_three", technique: ["Dynamic programming", "Rolling array"], title: "Od prazne gomile naviše", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Ishod za gomilu zavisi samo od tri manje gomile. Kad se krene od najmanje, ta tri ishoda su uvek već poznata, i ništa drugo ne mora da se pamti.",
    pro: "Radi za svako pravilo uzimanja, i ne traži da se obrazac pogodi", con: "Za najveću dozvoljenu gomilu prolazi kroz dve milijarde koraka",
    why: [["Prednost", "Iz ispisanih ishoda se obrazac vidi sam."], ["Mana", "Odgovor zavisi samo od ostatka, a petlja ipak ide do n."]],
    frames({ n }) {
      const wins = outcomes(n + 2), f = [], word = (k) => (wins[k] ? "da" : "ne");
      f.push({ at: 0, known: 3, hl: ["let (mut a, mut b, mut c) = (false, true, true);"], say: "Početna tri ishoda se vide odmah. Prazna gomila je poraz onoga ko je na potezu, a iz gomila 1 i 2 se uzme sve." });
      for (let i = 0; i < n; i++) {
        const k = i + 3;
        f.push({ at: i + 1, known: k + 1, fresh: k, hl: [LAST, SHIFT], say: i === 0 ? `Gomila 3: potezi vode na 2, 1 i 0. Jedan od njih je poraz za protivnika, gomila 0, pa je ovo pobeda. Prozor se pomera za jedno mesto.` : wins[k] ? `Gomila ${k}: među ishodima ${word(k - 3)}, ${word(k - 2)}, ${word(k - 1)} postoji „ne“, pa se protivniku može ostaviti gubitnička gomila. Pobeda.` : `Gomila ${k}: sva tri manja ishoda su „da“. Šta god da se uzme, protivnik pobeđuje. <b>Poraz.</b>${k === 8 ? " Opet posle tačno četiri koraka." : ""}` });
      }
      f.push({ at: n, known: n + 3, done: true, answer: wins[n], hl: ["pub fn can_win_nim(n: i32) -> bool"], say: `Posle ${n} ${plural(n, "koraka", "koraka", "koraka")} je ${code("a")} ishod za gomilu ${n}: <b>${wins[n]}</b>. ${n >= 4 ? "Porazi stoje na 0, 4, 8... Svaka tri „da“ zaredom naprave jedno „ne“, a jedno „ne“ napravi sledeća tri „da“." : "Prozor je pritom otišao dva mesta dalje nego što treba, i to ne smeta."}` });
      return f;
    },
    draw(f, { n }) {
      const wins = outcomes(n + 2), k = n + 3, w = 46, x = (i) => (W - k * w) / 2 + i * w;
      const m = [label("t", x(0), 56, "da li pobeđuje onaj ko je na potezu")];
      for (let i = 0; i < k; i++) {
        const inside = i >= f.at && i < f.at + 3, on = i < f.known;
        m.push(mark.cell("w" + i, x(i), 70, w - 4, 44, on ? (wins[i] ? "da" : "ne") : "", { size: 16, state: f.done ? (i === n ? "found" : "seen") : !on ? "ghost" : i === f.fresh ? "active" : inside ? "compare" : "seen" }));
        m.push(label("i" + i, x(i) + (w - 4) / 2, 134, i, { anchor: "middle", size: 12 }));
      }
      ["a", "b", "c"].forEach((v, j) => m.push(mark.text("v" + v, x(f.at + j) + (w - 4) / 2, 164, v, { size: 18, anchor: "middle" })));
      m.push(center("s", 224, f.done ? `gomila ${n}: ${verdict(wins[n])}` : f.fresh == null ? "prazna gomila je poraz" : `gomila ${f.fresh}: ${verdict(wins[f.fresh])}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rekurzija kreće od n i silazi do nule. ${concept("dinamicko-programiranje", "Dinamičko programiranje")} ide obrnuto: prvo najmanja gomila, pa sve veće. Kad na red dođe gomila k, ishodi za k − 1, k − 2 i k − 3 su već poznati.</p>`],
      ["Zašto su dovoljna tri broja", `
        <p>Ne može se uzeti više od tri kamenčića, pa se stariji ishodi nikad više ne čitaju. Umesto niza dužine n ostaju tri promenljive koje klize. To je ${concept("jedan-red-tabele", "kotrljajući niz")} u najmanjem obliku. Pun niz bi za najveće n zauzeo dva gigabajta.</p>`],
      ["Zašto je na kraju odgovor u a", `
        <p>Na početku je <code>a</code> ishod za gomilu 0. Svaki korak ga pomeri za jedan, pa je posle n koraka to ishod za gomilu n. Petlja usput izračuna i dva ishoda više nego što treba, ali zato nema posebnih slučajeva za n = 1 i n = 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedna provera i jedno pomeranje po kamenčiću. <b>Memorija, O(1)</b>.</p>`],
      ["Kad je baš ovo pravo rešenje", `
        <p>Čim pravila nisu „od 1 do k“. Ako sme da se uzme 1, 3 ili 4, obrazac nije očigledan. Petlja ga izračuna, a posle nekoliko desetina ishoda se period vidi i proveri. Kod takvih pravila period uvek postoji, jer ishod zavisi od konačno mnogo prethodnih.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(a, b, c) = (b, c, next)</code> prvo pročita sve tri vrednosti sa desne strane, pa tek onda upisuje. Privremena promenljiva nije potrebna.</li>
        <li><code>!(a &amp;&amp; b &amp;&amp; c)</code> čita se: nije tačno da protivnik svuda pobeđuje.</li></ul>`],
    ],
  };

  // ---------- 3. ostatak ----------
  const FORM = "n % 4 != 0";
  const remainder = {
    id: "ostatak", tab: "3. Ostatak", name: "Ostatak pri deljenju sa 4", file: "remainder", best: true, technique: [], title: "Dopuni protivnikov potez do četiri", height: 260,
    time: "O(1)", space: "O(1)",
    lead: "Ko ostavi gomilu deljivu sa 4, pobeđuje: na svaki protivnikov potez odgovori sa toliko da zajedno uzmu tačno četiri.",
    pro: "Jedno deljenje, bez obzira na veličinu gomile; ostatak je ujedno i dobar potez", con: "Važi samo za ova pravila; za druga pravila obrazac mora ponovo da se nađe i dokaže",
    why: [["Zašto je izabrano", "Jedino čije vreme ne zavisi od n, i ima najkraći dokaz."], ["Ključ", "Protivnik uzima od 1 do 3, pa dopuna do 4 uvek postoji i uvek je dozvoljena."]],
    frames({ n }) {
      const f = [], r = n % 4, groups = (n - r) / 4, taken = [], win = r > 0;
      const leader = win ? "prvi" : "drugi", other = win ? "drugi" : "prvi", L = win ? "1" : "2", O = win ? "2" : "1";
      f.push({ taken: [], hl: ["pub fn can_win_nim(n: i32) -> bool"], say: `Na gomili ${plural(n, "je", "su", "je")} ${stones(n)}, na potezu je prvi. Broj na uzetom kamenčiću kazaće ko ga je uzeo.` });
      f.push({ taken: [], split: true, hl: [FORM], say: `Kamenčići se podele u četvorke: ${groups} ${plural(groups, "cela", "cele", "celih")}, i ostatak ${r}. ${win ? "Ostatak je od 1 do 3, dakle može da se uzme jednim potezom." : "Ostatka nema, pa prvi mora da načne neku četvorku."}` });
      if (win) { for (let i = 0; i < r; i++) taken.push([groups * 4 + i, L]); f.push({ taken: [...taken], split: true, hl: [FORM], say: `Prvi uzme baš ostatak, ${r}. ${groups ? "Sada drugi stoji pred celim četvorkama." : "Gomila je prazna, i partija je gotova."}` }); }
      for (let g = groups - 1; g >= 0; g--) {
        const o = 1 + ((groups - 1 - g) % 3);
        for (let i = 0; i < o; i++) taken.push([g * 4 + 3 - i, O]);
        f.push({ taken: [...taken], split: true, hl: [FORM], say: `${other === "prvi" ? "Prvi" : "Drugi"} uzme, na primer, ${o}. Četvorku ne može da završi, jer bi za to morao da uzme četiri.` });
        for (let i = o; i < 4; i++) taken.push([g * 4 + 3 - i, L]);
        f.push({ taken: [...taken], split: true, hl: [FORM], say: `${leader === "prvi" ? "Prvi" : "Drugi"} dopuni do četiri: uzme ${4 - o}. ${g ? "Ostale su opet cele četvorke, i opet je na potezu isti igrač." : "To je bio poslednji kamenčić."}` });
      }
      f.push({ taken: [...taken], split: true, done: true, answer: win, hl: [FORM], say: `${n} % 4 = ${r}, pa je odgovor <b>${win}</b>. ${win ? "Prvi odlučuje partiju prvim potezom, a posle samo dopunjava." : "Dopunjavanje je na strani drugog igrača od samog početka."}` });
      return f;
    },
    draw(f, { n }) {
      const by = new Map(f.taken), r = n % 4, groups = (n - r) / 4, m = [], size = 34, x = (i) => (f.split ? 40 + i * 40 + Math.floor(i / 4) * 24 : 40 + i * 40);
      m.push(label("t", 40, 60, f.split ? "podeljeno u četvorke" : "gomila"));
      for (let i = 0; i < n; i++) m.push(stone("s" + i, x(i), 80, size, by.has(i) ? (by.get(i) === (r ? "1" : "2") ? "found" : "compare") : "idle", by.get(i) ?? ""));
      if (f.split) { for (let g = 0; g < groups; g++) m.push(label("g" + g, x(g * 4) + 77, 142, "četiri", { anchor: "middle" })); if (r) m.push(label("gr", x(groups * 4), 142, `ostatak ${r}`)); }
      const left = n - by.size;
      m.push(center("c", 210, f.done ? `poslednji uzima ${r ? "prvi" : "drugi"}` : `na gomili: ${left}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ishodi iz prethodnog rešenja idu ne, da, da, da, pa opet ispočetka. Umesto da se taj niz ispisuje do n, dovoljno je znati na kom mestu u krugu od četiri stoji n. To je ostatak pri deljenju, dakle ${concept("modularna-aritmetika", "modularna aritmetika")}.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: ko je na potezu pred brojem deljivim sa 4, gubi. Ako uzme t, gde je t od 1 do 3, protivnik uzme 4 − t. I to je od 1 do 3, pa je dozvoljeno, a gomila je opet deljiva sa 4 i manja. Na kraju ostane 0, i na potezu je isti igrač.</p>
        <p>Ako n nije deljiv sa 4, prvi uzme ostatak i protivnika dovede baš u taj položaj. Zato pobeđuje u svim ostalim slučajevima.</p>`],
      ["Odgovor nosi i potez", `
        <p>Zadatak traži samo da ili ne, ali <code>n % 4</code> je i broj kamenčića koji treba uzeti. To je i jedini dobar potez: posle svakog drugog protivniku ostane broj koji nije deljiv sa 4.</p>`],
      ["Opšti oblik", `
        <p>Ako sme da se uzme od 1 do k, isti dokaz važi sa brojem k + 1. Dopuna do k + 1 uvek postoji. Ako uz to gubi onaj ko uzme poslednji kamenčić, cilj je ostaviti protivniku jedan više od umnoška.</p>`],
      ["Nije isto što i pravi Nim", `
        <p>U igri koja se obično zove Nim ima <b>više gomila</b>, a iz jedne se uzima koliko god se hoće. Tamo odlučuje XOR veličina svih gomila. Ovaj zadatak je igra oduzimanja sa jednom gomilom. Obe se svode na isto pravilo, opisano na stranici ${concept("sprag-grandi", "Sprague-Grundy theorem")}.</p>`],
      ["Detalji u Rustu", `
        <p>Deljenje sa stalnim brojem 4 prevodilac zameni proverom dva najniža bita. Ručno pisanje <code>n &amp; 3 != 0</code> zato ne donosi ništa. U Rustu bi bilo ispravno i bez zagrada, jer <code>&amp;</code> ima prednost nad poređenjem. U jeziku C je obrnuto, i tamo isti izraz znači nešto drugo.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 292, title: "Nim Game", difficulty: "Lako", url: "https://leetcode.com/problems/nim-game/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: igra sa izmišljenim pravilima, a odgovor je jedan ostatak pri deljenju koji važi samo za njih",
      summary: "Dvoje naizmenično uzimaju 1, 2 ili 3 kamenčića, i pobeđuje ko uzme poslednji. Da li prvi igrač sigurno pobeđuje?",
      topics: ["Game theory", "Math", "Modular arithmetic"],
      techniques: ["Dynamic programming", "Recursion", "Rolling array"],
      structures: ["Array"],
      rust: ["any and all"],
    },
    input: {
      fields: [{ id: "n", label: "kamenčića", size: 8 }],
      presets: [
        { label: "Šest: što više nije dobro", values: { n: "6" } },
        { label: "LeetCode 1: četiri", values: { n: "4" } },
        { label: "LeetCode 2: jedan", values: { n: "1" } },
        { label: "LeetCode 3: dva", values: { n: "2" } },
        { label: "Osam: prvi gubi", values: { n: "8" } },
        { label: "Jedanaest", values: { n: "11" } },
      ],
      parse(q) {
        const t = q.n.trim();
        if (!/^\d+$/.test(t) || +t < 1 || +t > MAX_N) throw new Error(`kamenčića: za prikaz treba ceo broj od 1 do ${MAX_N}.`);
        return { n: +t };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: ishodi svih manjih gomila, po definiciji. */
      valid: ({ n }, ans) => ans === outcomes(n)[n],
    },
    scenes: [task, recursion, lastThree, remainder],
    compare: {
      nLabel: "broj kamenčića",
      race: [10, 20, 30],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija slučajan broj od n − 3 do n, pa se smenjuju sva četiri ostatka. Rekurzija je merena do 30 kamenčića. Najveća gomila je za drugo rešenje merena tri puta. Kod ostatka skoro sve izmereno vreme odlazi na sam poziv i petlju merenja.",
      verdictTitle: "Izabrano: ostatak pri deljenju sa 4",
      verdict(bench, num) {
        const at = (n) => bench.any.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 10 ? `${num(Math.round(v * 10) / 10)} ns` : v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const N = 2147483647, small = at(10), mid = at(30), big = at(N);
        const loses = bench.any.filter((r) => r.last_three < r.remainder || (r.recursion != null && r.recursion < r.remainder));
        return `<p>O(1) vremena i memorije. Poziv traje ${t(small.remainder)} za 10 kamenčića i ${t(big.remainder)} za ${num(N)}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> za 30 kamenčića joj treba ${t(mid.recursion)}, a za 10 ${t(small.recursion)}. Svakih deset kamenčića više je oko sto puta duže.</li>
        <li><b>Zašto ne tri poslednja ishoda:</b> za najveću gomilu petlja traje ${t(big.last_three)}. Rezultat je tačan, ali je posao nepotreban.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za ${loses.map((r) => num(r.n)).join(", ")} kamenčića.` : `ni na jednoj merenoj veličini. Već za 10 kamenčića je ${x(small.last_three, small.remainder)} puta brže od petlje.`} Gubi samo po opštosti: za druga pravila uzimanja petlja radi uz jednu izmenu, a formula mora da se traži ponovo.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje zna o igri", `
          <table><thead><tr><th>rešenje</th><th>šta zna</th><th>posao za n kamenčića</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>samo pravila</td><td>oko 7 puta više na svaka 4 kamenčića</td></tr>
          <tr><td>tri poslednja ishoda</td><td>pravila, i da ishod zavisi od tri manje gomile</td><td>n koraka</td></tr>
          <tr><td>ostatak</td><td>da se porazi ponavljaju na svaka 4</td><td>jedno deljenje</td></tr></tbody></table>`],
        ["Kako se do formule dolazi", `
          <p>Retko odmah. Obično se prvo napiše sporo rešenje i ispišu ishodi za prvih dvadesetak gomila. Kad se vidi obrazac, treba ga i <b>dokazati</b>: iz nekoliko prvih članova se ne vidi da li se kasnije kvari. Kod zadatka <i>Flip Game II</i> se brojevi igre ponavljaju na svaka 34 mesta, ali među prvih pedesetak ima izuzetaka.</p>`],
        ["Ista ideja, drugi zadaci", `
          <p>Pobednička i gubitnička mesta postoje u svakoj igri u dvoje koja se sigurno završava, bez slučajnosti i bez skrivenih podataka. Opšti postupak, i kada se od njega odustaje, opisan je na stranici ${concept("teorija-igara", "Game theory")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Isto što i drugo rešenje, samo sa tabelom, i sa n poziva u dubinu. Za velike gomile bi prepunila stack.</li>
          <li><b>Tabela svih ishoda.</b> Isti račun kao drugo rešenje, uz O(n) memorije.</li>
          <li><b>${code("n & 3")}.</b> Ista mašinska naredba kao ostatak pri deljenju sa 4.</li></ul>`],
      ],
    },
  });
})();
