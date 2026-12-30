// Can I Win: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 5, DETAIL = 14, LOW = 3;

  // ---------- račun ----------
  const has = (set, i) => (set >> i & 1) === 1;
  const members = (set) => range(MAX_N).filter((i) => has(set, i)).map((i) => i + 1);
  const sumOf = (set) => members(set).reduce((a, b) => a + b, 0);
  const show = (set) => (set ? `{${members(set).join(", ")}}` : "{}");
  const all = (n) => (n * (n + 1)) / 2;
  const player = (depth) => (depth % 2 ? "drugi" : "prvi");
  const Player = (depth) => (depth % 2 ? "Drugi" : "Prvi");
  const verdict = (win) => (win ? "pobeda" : "poraz");
  const outcome = (win) => (win ? "true" : "false");
  /** Kraj bez igre: cilj je već ispunjen, ili je nedostižan. */
  const early = ({ n, t }) => (t <= 0 ? true : all(n) < t ? false : null);
  /** Ishod svakog skupa potrošenih brojeva za onoga ko je na potezu. */
  const table = (n, t) => {
    const wins = Array(1 << n).fill(false);
    for (let set = (1 << n) - 1; set >= 0; set--) wins[set] = sumOf(set) < t && range(n).some((i) => !has(set, i) && !wins[set | (1 << i)]);
    return wins;
  };
  const goodMoves = (n, t) => { const w = table(n, t); return range(n).filter((i) => i + 1 >= t || !w[1 << i]).map((i) => i + 1); };
  /** Pozivi rekurzije redom kojim se završavaju; sa `known` se svaki skup rešava jednom. */
  function trace(n, t, order, known) {
    const events = [];
    const go = (path) => {
      const set = path.at(-1), left = t - sumOf(set);
      if (known?.has(set)) { events.push({ path, win: known.get(set), hit: true, table: new Map(known) }); return known.get(set); }
      let win = false, by = null, ends = false, tried = 0;
      for (const i of order) {
        if (has(set, i)) continue;
        tried++;
        if (i + 1 >= left) { win = true; by = i + 1; ends = true; break; }
        if (!go([...path, set | (1 << i)])) { win = true; by = i + 1; break; }
      }
      known?.set(set, win);
      events.push({ path, win, by, ends, tried, table: known && new Map(known) });
      return win;
    };
    go([0]);
    return events;
  }
  /** Prvih DETAIL poziva jedan po jedan, a dalje samo potezi prvog igrača. */
  const shown = (events) => events.map((e, i) => ({ ...e, i, depth: e.path.length - 1, jump: i >= DETAIL && events[i - 1].path.length > 2 })).filter((e) => e.i < DETAIL || e.depth <= 1);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const numbers = (key, x, y, n, size, look) => range(n).map((i) => mark.cell(key + i, x + i * (size + 6), y, size, size, i + 1, { size: Math.round(size * 0.5), state: look(i) }));
  /** Put od početka partije do trenutnog skupa, red po red. */
  const stack = (f, { n, t }) => {
    const m = [label("h", 20, 24, "na potezu"), label("hn", 110, 24, "brojevi"), label("hl", 380, 24, "još treba"), label("c", 740, 24, f.info, { anchor: "end" })];
    f.path.forEach((set, d) => {
      const y = 38 + d * 38, last = d === f.path.length - 1, done = last && f.win != null, next = f.path[d + 1];
      m.push(label("p" + d, 20, y + 21, player(d)), ...numbers(`s${d}_`, 110, y, n, 30, (i) => (has(set, i) ? "ghost" : next != null && has(next, i) ? "compare" : last && f.by === i + 1 ? "found" : last ? "active" : "idle")),
        mark.text("l" + d, 410, y + 21, t - sumOf(set), { size: 17, anchor: "middle" }),
        mark.text("r" + d, 590, y + 21, done ? verdict(f.win) + (f.hit ? ", iz tabele" : "") : "?", { size: 15, anchor: "middle", state: done ? (f.win ? "found" : "compare") : "dim" }));
    });
    return m;
  };
  const GRID_X = 190, CELL = 62;
  /** Tabela svih skupova: red bira velike brojeve, kolona male. */
  const grid = (key, top, n, value, look, rows = 28) => {
    const low = Math.min(n, LOW), columns = 1 << low, words = 1 << (n - low);
    const m = [label(key + "h", 20, top + 16, "potrošeni")];
    for (let c = 0; c < columns; c++) m.push(label(`${key}c${c}`, GRID_X + c * CELL + (CELL - 6) / 2, top + 16, c ? members(c).join("+") : "ništa", { anchor: "middle", size: 12 }));
    for (let w = 0; w < words; w++) {
      const y = top + 26 + w * (rows + 6);
      m.push(label(`${key}r${w}`, 20, y + rows / 2 + 5, w ? `i još ${members(w << LOW).join(", ")}` : "samo mali", { size: 13 }));
      for (let c = 0; c < columns; c++) { const set = (w << LOW) | c; m.push(mark.cell(`${key}${set}`, GRID_X + c * CELL, y, CELL - 6, rows, value(set), { size: 15, state: look(set) })); }
    }
    return m;
  };

  const ZERO = "return true; // po dogovoru sa LeetCode-a: cilj je već ispunjen", SHORT = "return false; // ni svi brojevi zajedno ne stižu do cilja";
  /** Kadrovi kad partije nema; isti za sva rešenja. */
  const noGame = ({ n, t }) => {
    const answer = early({ n, t });
    return [
      { stop: 1, hl: ["let n = max_choosable_integer"], say: `Pre igre se proverava da li je uopšte ima. Brojevi od 1 do ${n} zajedno daju ${n} · ${n + 1} / 2 = ${all(n)}, a cilj je ${t}.` },
      { stop: 2, answer, hl: [answer ? ZERO : SHORT], say: answer ? "Cilj nije pozitivan, dakle već je ispunjen. Zadatak za to traži <b>true</b>, iako niko nije odigrao nijedan potez." : `Kad se potroše svi brojevi, zbir je ${all(n)}, manji od ${t}. Do cilja ne stiže niko, pa prvi ne može da pobedi: <b>false</b>. Bez ove provere bi se ispitale sve partije, i to uzalud.` },
    ];
  };
  const drawNoGame = (f, { n, t }) => [label("nl", 110, 70, "svi brojevi"), ...numbers("n", 110, 82, n, 44, () => (f.stop === 2 ? "seen" : "active")), center("s", 170, `zbir svih: ${all(n)}   cilj: ${t}`), ...(f.stop === 2 ? [center("a", 210, f.answer ? "cilj je već ispunjen: true" : "cilj je nedostižan: false")] : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko prvi stigne do cilja", height: 310,
    lead: "Dvoje naizmenično uzimaju brojeve od 1 do n, <b>svaki broj samo jednom</b>, i dodaju ih na zajednički zbir. Pobeđuje onaj ko prvi stigne do cilja ili ga pređe. Da li prvi može sigurno da pobedi?",
    frames({ n, t }) {
      const f = [], wins = table(n, t);
      f.push({ sets: [0], names: ["na početku"], say: `Na raspolaganju ${plural(n, "je broj", "su brojevi", "su brojevi")} ${n > 1 ? `od 1 do ${n}` : "1"}, a cilj je ${t}. Zbir je na početku 0.` });
      if (early({ n, t }) != null) {
        const answer = early({ n, t });
        f.push({ sets: [(1 << n) - 1], names: ["sve potrošeno"], done: true, answer, say: answer ? "Cilj nije veći od nule, pa je ispunjen i pre prvog poteza. LeetCode za taj slučaj traži <b>true</b>." : `Svi brojevi zajedno daju samo ${all(n)}. Partija se završava bez pobednika, pa je odgovor <b>false</b>.` });
        return f;
      }
      if (n >= 2 && t > 3) {
        f.push({ sets: [1], names: ["prvi uzme 1"], say: `Prvi, na primer, uzme 1. Zbir je 1, do cilja nedostaje ${t - 1}, a broj 1 više <b>niko ne može da uzme</b>. Zato izbor u jednom potezu menja i sve kasnije poteze.` });
        f.push({ sets: [3, 3], names: ["prvo 1, pa 2", "prvo 2, pa 1"], say: `Dve različite partije: 1 pa 2, i 2 pa 1. Posle njih su potrošeni isti brojevi, zbir je u obe 3, i isti igrač je na potezu. Sve što sledi je isto. <b>Važno je samo koji su brojevi potrošeni</b>, a ne kojim redom.` });
      }
      if (n >= 3 && t > 3) f.push({ sets: [4, 3], names: ["potrošen 3", "potrošeni 1 i 2"], judged: true, say: `<b>Zamka:</b> zbir je u oba slučaja 3, a stanja nisu ista, jer su ostali različiti brojevi. ${wins[4] !== wins[3] ? `Ovde je i ishod različit: u prvom ko je na potezu ${wins[4] ? "pobeđuje" : "gubi"}, a u drugom ${wins[3] ? "pobeđuje" : "gubi"}.` : "Ovde je ishod slučajno isti, ali za drugi cilj ne mora da bude."} Zato zbir nije dovoljan opis stanja, a skup jeste: iz njega se zbir uvek može izračunati.` });
      const good = goodMoves(n, t);
      f.push({ sets: [0], names: [good.length ? "dobri prvi potezi" : "nijedan prvi potez nije dobar"], good, done: true, answer: good.length > 0, say: good.length ? `Odgovor je <b>true</b>: ako prvi uzme ${good.join(" ili ")}, ${good.some((g) => g >= t) ? "odmah je na cilju" : "drugi gubi šta god da uradi"}.` : "Odgovor je <b>false</b>: na svaki prvi potez drugi ima odgovor kojim pobeđuje." });
      return f;
    },
    draw(f, { n, t }) {
      const wins = table(n, t), m = [center("t", 30, `cilj: ${t}`)];
      f.sets.forEach((set, k) => {
        const y = 60 + k * 104;
        m.push(label("n" + k, 110, y + 6, f.names[k]), ...numbers(`s${k}_`, 110, y + 16, n, 44, (i) => (f.good?.includes(i + 1) ? "found" : has(set, i) ? "ghost" : "idle")), label("z" + k, 400, y + 44, `zbir: ${sumOf(set)}`, { size: 16 }));
        if (f.judged) m.push(mark.text("v" + k, 520, y + 44, `na potezu: ${verdict(wins[set])}`, { size: 16, state: wins[set] ? "found" : "compare" }));
      });
      if (f.done) m.push(center("d", 200, f.answer ? "prvi može sigurno da pobedi" : "prvi ne može sigurno da pobedi"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za n = 10 i cilj 11 odgovor je ${code("false")}. Šta god prvi uzme, od 1 do 10, drugom ostaje dopuna do 11, a ona je uvek drugi broj od 1 do 10. Za cilj 0 i za cilj 1 odgovor je ${code("true")}.</p>
        <p>„Može sigurno da pobedi“ znači: postoji prvi potez posle kog, ma šta drugi radio, prvi opet ima dobar odgovor, i tako do kraja. Oba igrača igraju najbolje što mogu.</p>`],
      ["Ključno zapažanje", `
        <p>Stanje igre je skup potrošenih brojeva. Koliko još nedostaje do cilja ne mora da se pamti uz njega, jer je to <b>cilj manje zbir skupa</b>. Cilj je isti tokom cele partije, a zbir skupa je određen skupom. Ko je na potezu takođe ne mora da se pamti: oba igrača imaju iste poteze, pa se pitanje uvek postavlja za onoga ko je na redu.</p>
        <p>Skupova ima 2ⁿ, za n = 20 nešto preko milion. Partija, to jest redosleda, ima n!, a to je za 20 brojeva oko 2,4 · 10¹⁸.</p>`],
      ["Tri ruba", `
        <ul><li><b>Cilj 0 ili manji.</b> Ispunjen je pre prvog poteza, a LeetCode tada očekuje ${code("true")}. Iz samih pravila to ne sledi, pa mora da se zapamti kao dogovor.</li>
        <li><b>Zbir svih brojeva manji od cilja.</b> Ne pobeđuje niko, a pitanje je da li prvi pobeđuje: ${code("false")}. Zbir se dobija formulom n · (n + 1) / 2; vidi ${concept("gausov-zbir", "Arithmetic series")}.</li>
        <li><b>Zbir svih tačno jednak cilju.</b> Moraju da se potroše svi brojevi, pa pobeđuje onaj ko uzme poslednji. To je prvi kad je n neparno, a drugi kad je parno.</li></ul>`],
      ["Zamka: cilj n + 1 je izuzetak, a ne pravilo", `
        <p>Kad se brojevi <b>ne troše</b>, dovoljna je formula: ko je na potezu gubi kad je cilj deljiv sa n + 1. Takva je igra ${problem("0292_nim_game", "Nim Game")}. Ovde se broj posle upotrebe gubi, pa protivnikova dopuna možda više ne postoji.</p>
        <p>Za n = 10 prvi gubi za ciljeve 11, 22, 27, 33, 37, 40, 42, 44 i za sve od 48 do 55. Umnošci broja 11 jesu na spisku, ali nisu jedini. Zato se ishod ovde računa, a ne čita iz formule.</p>`],
      ["Granice iz zadatka", `
        <p>n je od 1 do 20, a cilj od 0 do 300. Pošto svih dvadeset brojeva daje 210, svaki cilj preko toga je odmah ${code("false")}.</p>`],
    ],
  };

  // ---------- 1. bez pamćenja ----------
  const backtracking = {
    id: "vracanje_unazad", tab: "1. Sve partije", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking", "Minimax"], title: "Uzmi broj, pitaj za protivnika", height: 270,
    time: "O(n!)", space: "O(n)",
    lead: "Za svaki slobodan broj: ako završava partiju, to je pobeda. Inače pitaj istu funkciju da li protivnik iz novog stanja pobeđuje. Čim se nađe broj posle kog protivnik gubi, gotovo je.",
    pro: "Prepisana pravila igre; ne zauzima ništa na heap-u", con: "Isti skup brojeva rešava ponovo za svaki redosled kojim je potrošen",
    why: [["Prednost", "Kratko je i očigledno, pa služi kao provera za ostala."], ["Mana", "Za cilj oko polovine zbira je već za n = 12 stotinama puta sporije od izabranog."]],
    frames({ n, t }) {
      if (early({ n, t }) != null) return noGame({ n, t });
      const events = trace(n, t, range(n)), f = [], seen = new Set(), WIN = "if pick >= left || !wins(n, used | 1 << i, left - pick) {", LOSE = "// svaki slobodan broj vodi u protivnikovu pobedu";
      const repeated = events.map((e) => { const set = e.path.at(-1), was = seen.has(set); seen.add(set); return was; }), repeats = repeated.filter(Boolean).length;
      let told = false;
      f.push({ path: [0], info: "završeno poziva: 0", hl: ["wins(n, 0, desired_total)"], say: `Prvi je na potezu, ništa nije potrošeno, i nedostaje ${t}. Funkcija odgovara da li pobeđuje <b>onaj ko je sada na redu</b>, pa ista služi za oba igrača. Brojevi se probaju od najmanjeg.` });
      for (const e of shown(events)) {
        const set = e.path.at(-1), left = t - sumOf(set), info = `završeno poziva: ${e.i + 1}`, jump = e.jump ? "Pozivi između su preskočeni. " : "";
        let say = e.ends ? `${jump}Potrošeno je ${show(set)}, nedostaje još ${left}. ${Player(e.depth)} uzima ${e.by} i stiže do cilja: <b>pobeda</b>.`
          : e.win ? `${jump}Kad ${player(e.depth)} uzme ${e.by}, protivnik gubi. Zato je ${show(set)} za onoga ko je na potezu <b>pobeda</b>.`
          : `${jump}Potrošeno je ${show(set)}. ${Player(e.depth)} je probao ${e.tried === 1 ? "jedini slobodan broj" : `sve slobodne brojeve, ukupno ${e.tried}`}, i protivnik svaki put pobeđuje: <b>poraz</b>.`;
        if (repeated[e.i] && !told) { told = true; say += " Ovaj skup je već bio rešen, drugim redosledom istih brojeva."; }
        if (e.depth) f.push({ path: e.path, win: e.win, by: e.by, info, hl: [e.win ? WIN : LOSE], say });
        else f.push({ path: e.path, win: e.win, by: e.by, info, done: true, answer: e.win, hl: [e.win ? WIN : LOSE], say: `${e.win ? (e.ends ? `Broj ${e.by} odmah stiže do cilja.` : `Posle prvog poteza ${e.by} drugi gubi.`) : "Nijedan prvi potez ne pobeđuje."} Odgovor je <b>${outcome(e.win)}</b>, posle ${e.i + 1} ${plural(e.i + 1, "poziva", "poziva", "poziva")}. ${repeats ? `Od toga je ${repeats} puta rešavan skup koji je već bio rešen.` : "Nijedan skup se ovde nije ponovio."}` });
      }
      return f;
    },
    draw: (f, input) => (f.stop ? drawNoGame(f, input) : stack(f, input)),
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("vracanje-unazad", "vraćanje unazad")} za dva igrača. Ne mora ništa da se vraća rukom: skup potrošenih brojeva je jedan ceo broj i prosleđuje se po vrednosti, pa svaki poziv ima svoj.</p>
        <p>Igra ima samo dva ishoda, pa je pravilo jednostavno: stanje je pobeda ako postoji <b>bar jedan</b> potez posle kog protivnik gubi. To je ${concept("minimaks", "minimax")} u kom su jedine vrednosti „da“ i „ne“.</p>`],
      ["Zašto je tačno", `
        <p>Svaki poziv ima jedan slobodan broj manje, pa se rekurzija završava. Ako broj dostiže cilj, partija se tu završava i igrač je pobedio. U suprotnom ishod posle poteza zavisi samo od protivnika. Petlja proba sve slobodne brojeve, dakle nijedna mogućnost nije izostavljena.</p>`],
      ["Zašto poziv nikad ne ostane bez brojeva", `
        <p>Provera na početku garantuje da svi brojevi zajedno stižu do cilja. Zato igrač na potezu uvek ima bar jedan slobodan broj, a ko uzme poslednji sigurno završava partiju. Bez te provere bi prazna petlja vratila „poraz“ za obojicu, i odgovor bi mogao da bude pogrešan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n!)</b> kao gornja granica: n prvih poteza, pa n − 1 drugih, i tako dalje. Rani izlazak mnogo toga preskoči, ali ne menja to da se isti skup rešava ponovo za svaki redosled. <b>Memorija, O(n)</b>: najviše n poziva jedan u drugom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("used >> i & 1")} čita bit i. Pomeranje ima viši prioritet od ${code("&")}, pa zagrade nisu potrebne; vidi ${concept("pomeranje-bitova", "Bit shifts")}.</li>
        <li>${code("||")} ne računa desnu stranu kad je leva tačna. Zato se protivnik ne pita kad je partija već završena, i ${code("left - pick")} je u pozivu uvek pozitivno.</li>
        <li>Pomoćna funkcija stoji unutar glavne, pa „Kopiraj za LeetCode“ nosi sve što treba.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje skupa", name: "Pamćenje skupa", file: "memo", technique: ["Memoization", "Bitmask", "Bitmask DP"], title: "Isti skup se rešava jednom", height: 440,
    time: "O(n · 2ⁿ)", space: "O(2ⁿ)",
    lead: "Skup potrošenih brojeva je broj između 0 i 2ⁿ − 1, i on je indeks u tabeli. Pre rešavanja se pogleda da li je ishod već upisan. Brojevi se probaju od najvećeg.",
    pro: "Nekoliko redova više od prethodnog; obilazi samo skupove do kojih stvarno stigne", con: "Skupove rešava jedan po jedan, skačući po tabeli od milion bajtova",
    why: [["Prednost", "Kad je cilj mali, obiđe samo delić tabele."], ["Mana", "Kad je cilj oko polovine zbira ili veći, skupova je mnogo, a svaki traži svoj poziv i svoje grananje."]],
    frames({ n, t }) {
      if (early({ n, t }) != null) return noGame({ n, t });
      const events = trace(n, t, range(n).reverse(), new Map()), f = [], SAVE = "known[used] = if answer { WIN } else { LOSS };", HIT = "return known[used] == WIN;";
      const hits = (i) => events.slice(0, i + 1).filter((e) => e.hit).length, info = (e) => `upisano: ${e.table.size}   pročitano: ${hits(e.i)}`;
      f.push({ path: [0], table: new Map(), info: "upisano: 0   pročitano: 0", hl: ["let mut known = vec![0; 1 << n];"], say: `Tabela ima ${1 << n} ${plural(1 << n, "mesto", "mesta", "mesta")}, po jedno za svaki skup. Dole je nacrtana u redovima: kolona kaže koji su od brojeva 1, 2 i 3 potrošeni, a red koji su od većih. Prazno mesto znači „još nepoznato“.` });
      let first = true, stored = false;
      for (const e of shown(events)) {
        const set = e.path.at(-1), left = t - sumOf(set), jump = e.jump ? "Pozivi između su preskočeni. " : "";
        let say;
        if (e.hit) { say = `${jump}Skup ${show(set)} je već u tabeli${first ? ". Do njega se stiglo drugim redosledom, ali su potrošeni isti brojevi, pa je i do cilja ostalo isto" : ""}. Ko je na potezu ${e.win ? "pobeđuje" : "gubi"}.`; first = false; }
        else say = `${jump}Skup ${show(set)}, nedostaje ${left}. ${e.ends ? `${Player(e.depth)} uzima ${e.by} i završava: pobeda.` : e.win ? `Posle broja ${e.by} protivnik gubi: pobeda.` : `Nijedan slobodan broj ne pomaže: poraz.`}${stored ? "" : " Ishod se upisuje pre povratka."}`;
        if (!e.hit) stored = true;
        if (e.depth) f.push({ path: e.path, win: e.win, by: e.by, hit: e.hit, table: e.table, now: set, info: info(e), hl: [e.hit ? HIT : SAVE], say });
        else f.push({ path: e.path, win: e.win, by: e.by, table: e.table, now: set, info: info(e), done: true, answer: e.win, hl: ["wins(n, 0, desired_total, &mut known)"], say: `Odgovor je <b>${outcome(e.win)}</b>. ${plural(e.table.size, "Rešen je", "Rešena su", "Rešeno je")} ${e.table.size} ${plural(e.table.size, "skup", "skupa", "skupova")} od ${1 << n}, a ${hits(e.i)} ${plural(hits(e.i), "poziv je", "poziva su", "poziva je")} samo pročitalo tabelu.`.replace("poziv je samo pročitalo", "poziv je samo pročitao").replace("poziva su samo pročitalo", "poziva su samo pročitala") });
      }
      return f;
    },
    draw(f, input) {
      if (f.stop) return drawNoGame(f, input);
      return [...stack(f, input), ...grid("g", 272, input.n, (s) => (f.table.has(s) ? (f.table.get(s) ? "pob" : "por") : ""), (s) => (!f.table.has(s) ? "ghost" : s === f.now ? "active" : f.table.get(s) ? "found" : "compare"))];
    },
    article: [
      ["Ideja", `
        <p>${concept("memoizacija", "Memoizacija")}: pre računanja pogledaj u tabelu, a posle računanja upiši. Ključ je skup, zapisan kao ${concept("bitmaska", "bitmaska")}: bit i je 1 kad je broj i + 1 potrošen. Takav ključ je odmah i indeks, pa heš tabela nije potrebna.</p>`],
      ["Zašto preostali zbir nije deo ključa", `
        <p>Funkcija prima i ${code("left")}, a pamti se samo po ${code("used")}. To sme samo zato što za isto ${code("used")} vrednost ${code("left")} mora da bude ista: ona je cilj manje zbir brojeva iz skupa. Dva puta do istog skupa ne mogu da se razlikuju u ostatku.</p>
        <p>Obrnuto ne važi. Isti ostatak može da pripada različitim skupovima, i oni mogu da imaju različit ishod. Tabela po ostatku bi bila mnogo manja, ali <b>pogrešna</b>. Primer je u sceni „Zadatak“.</p>`],
      ["Zašto od najvećeg broja", `
        <p>Ako ijedan slobodan broj završava partiju, završava je i najveći. Kad se on proba prvi, takvo stanje se reši jednim poređenjem, bez ijednog poziva. Na ishod redosled ne utiče, jer se traži samo da li dobar potez postoji.</p>`],
      ["Zamka: treba tri vrednosti, a ne dve", `
        <p>Sa tabelom od ${code("bool")} „poraz“ i „nije još rešeno“ izgledaju isto. Program bi i dalje bio tačan, ali bi izgubljena stanja rešavao svaki put iznova. Zato je ovde 0 „nepoznato“, a pobeda i poraz su 1 i 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ)</b>: najviše 2ⁿ skupova, i u svakom najviše n brojeva. <b>Memorija, O(2ⁿ)</b>: za n = 20 jedan megabajt.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&mut [u8]")} prosleđuje istu tabelu kroz sve pozive. Dok unutrašnji poziv traje, spoljni je ne dira, pa prevodilac to prihvata.</li>
        <li>${code("vec![0; 1 << n]")} za velike tabele traži od sistema već obrisanu memoriju, pa se delovi do kojih se nikad ne stigne ni ne popunjavaju.</li>
        <li>${code("(0..n).rev()")} ide od n − 1 do 0; vidi ${concept("rev", "rev")}.</li></ul>`],
    ],
  };

  // ---------- 3. tabela u bitovima ----------
  const packed = {
    id: "tabela_u_bitovima", tab: "3. Tabela u bitovima", name: "Tabela u bitovima", file: "packed_table", best: true, technique: ["Bitmask DP", "Bit packing"], title: "Ceo red tabele jednom naredbom", height: 330,
    time: "O(n · 2ⁿ / 64)", space: "O(2ⁿ / 64)",
    lead: "Tabela se puni odozdo, od skupova sa više potrošenih brojeva. Ishod je jedan bit, pa jedna reč od 64 bita drži 64 skupa. Potez velikim brojem se tada proveri za svih 64 odjednom.",
    pro: "Najbrže u merenjima za svaki cilj čim je n bar 8, i osam puta manja tabela", con: "Najduži kod od tri, i rad sa bitovima koji mora pažljivo da se proveri",
    why: [["Zašto je izabrano", "Ista vrsta složenosti kao pamćenje, ali podeljena sa 64, i to se vidi u merenju."], ["Ključ", "Isti veliki broj u svih 64 stanja jedne reči vodi u istu drugu reč, na isti bit."]],
    frames({ n, t }) {
      if (early({ n, t }) != null) return noGame({ n, t });
      const low = Math.min(n, LOW), columns = 1 << low, f = [], wins = Array(1 << n).fill(null), size = (c) => members(c).length;
      const LAYOUT = "wins: vec![0; 1 << n.saturating_sub(LOW)],", SKIP = "return; // partija je gotova, i ko je na potezu je izgubio", OPEN = "let open = OPEN[left.min(22) as usize];", BIG = "row |= !self.wins[word | 1 << free.trailing_zeros()];", SMALL = "row |= better & SIZED[size] & open;", FULL = "break; // svaki skup u reči je već pobeda", STORE = "self.wins[word] = row;";
      const snap = (more) => f.push({ wins: [...wins], ...more });
      const name = (w) => (w ? `Potrošeno je i ${members(w << LOW).join(" i ")}` : "Od velikih nije potrošen nijedan");
      let told = false, wide = false;
      snap({ hl: [LAYOUT], say: `Svaki red je jedna reč, svako polje jedan bit: 1 je pobeda za onoga ko je na potezu. <b>U programu reč ima 64 bita</b>, i mali brojevi su od 1 do 6. Na slici su mali 1, 2 i 3, pa reč ima ${columns}. ${n > low ? "Veliki brojevi biraju red." : "Velikih brojeva ovde nema, pa je red samo jedan."}` });
      const fill = (next, word, left) => {
        if (left <= 0) {
          const rows = range(1 << Math.max(0, next - LOW)).map((k) => word | k);
          for (const w of rows) for (let c = 0; c < columns; c++) wins[(w << LOW) | c] = false;
          snap({ rows, over: true, hl: [SKIP], say: `Sami veliki brojevi ${members(word << LOW).join(" i ")} već stižu do cilja ${t}. Partija je tu gotova, a ko je na potezu je izgubio. Cela grana ostaje na nuli, bez ijednog računa.` });
          return;
        }
        if (next > LOW) { fill(next - 1, word | (1 << (next - LOW - 1)), left - next); fill(next - 1, word, left); return; }
        const at = (c) => (word << LOW) | c, open = range(columns).filter((c) => sumOf(c) < left);
        for (let c = 0; c < columns; c++) wins[at(c)] = false;
        snap({ rows: [word], open, hl: [OPEN], say: `${name(word)}, pa malim brojevima treba još ${left}. ${open.length === columns ? "Nijedan njihov skup toliko nema, pa partija svuda traje." : `Partija traje samo tamo gde je zbir malih manji od ${left}: ${plural(open.length, "to je", "to su", "to je")} ${open.length} od ${columns} polja. Ostala su gotova, i tu je 0.`}` });
        const free = range(n - low).filter((i) => !has(word, i));
        if (free.length) {
          const from = free.map((i) => word | (1 << i));
          open.forEach((c) => { wins[at(c)] = from.some((w) => !wins[(w << LOW) | c]); });
          const got = open.filter((c) => wins[at(c)]).length;
          snap({ rows: [word], open, from, hl: [BIG], say: `Potez velikim brojem ${free.map((i) => i + 1 + LOW).join(" ili ")} vodi u ${from.length > 1 ? "druge redove" : "drugi red"}, u <b>istu kolonu</b>. Gde tamo stoji 0, protivnik gubi, pa je ovde 1. ${wide ? "" : "To je jedno obrtanje bitova i jedno „ili“ za ceo red. "}${got ? `Tako ${plural(got, "je rešeno", "su rešena", "je rešeno")} ${got} ${plural(got, "polje", "polja", "polja")}.` : "Ovde nijedno polje nije tako dobijeno."}` });
          wide = true;
        }
        for (let k = low - 1; k >= 0; k--) {
          if (open.every((c) => wins[at(c)])) { snap({ rows: [word], open, full: true, hl: [FULL], say: "Svako polje u kom partija traje već je pobeda. Potezi malim brojevima ne mogu ništa da dodaju, pa se preskaču." }); break; }
          const fresh = open.filter((c) => size(c) === k && !wins[at(c)] && range(low).some((i) => !has(c, i) && !wins[at(c | (1 << i))]));
          fresh.forEach((c) => { wins[at(c)] = true; });
          snap({ rows: [word], open, size: k, fresh, hl: [SMALL], say: `${told ? "" : "Potez malim brojem ostaje u istom redu, i vodi u skup sa jednim brojem više. Zato se prvo rešavaju veći skupovi. "}Na redu su skupovi od ${k} ${plural(k, "malog broja", "mala broja", "malih brojeva")}. ${fresh.length ? `${fresh.length === 1 ? "Nova pobeda" : "Nove pobede"}: ${fresh.map((c) => show(c)).join(", ")}. Dodavanjem nekog malog broja odatle se stiže na polje sa nulom.` : "Nema nove pobede."}` });
          told = true;
        }
        snap({ rows: [word], stored: ++count, hl: [STORE], say: `Red je gotov i upisuje se${word ? ". Redovi koji zavise od njega dolaze posle, jer imaju manje potrošenih brojeva" : ". To je poslednji red"}.` });
      };
      let count = 0;
      fill(n, 0, t);
      const answer = wins[0];
      snap({ done: true, answer, hl: ["table.wins[0] & 1 == 1"], say: `Najniži bit prvog reda je prazan skup, dakle početak igre. Tu je ${answer ? 1 : 0}, pa je odgovor <b>${outcome(answer)}</b>. ${answer ? `Dobar prvi potez je ${goodMoves(n, t).join(" ili ")}.` : "Nijedan prvi potez ne ostavlja protivniku nulu."}` });
      return f;
    },
    draw(f, input) {
      if (f.stop) return drawNoGame(f, input);
      const { n, t } = input, low = Math.min(n, LOW);
      const look = (set) => {
        const c = set & 7, w = set >> LOW, v = f.wins[set];
        if (v == null) return "ghost";
        if (f.done) return set === 0 ? "found" : "dim";
        if (f.from?.includes(w)) return v ? "seen" : "compare";
        if (!f.rows?.includes(w) || f.stored) return sumOf(set) >= t ? "dim" : "seen";
        if (f.over || !f.open.includes(c)) return "dim";
        if (f.fresh?.includes(c)) return "found";
        return v ? "found" : f.size === members(c).length ? "active" : f.size == null && !f.full ? "active" : "idle";
      };
      const m = [label("t", 20, 24, `cilj: ${t}`, { size: 16 }), label("w", 740, 24, "1 = pobeda za onoga ko je na potezu", { anchor: "end" }), ...grid("g", 50, n, (s) => (f.wins[s] == null ? "" : f.wins[s] ? "1" : "0"), look, 36)];
      const rows = 1 << (n - low), y = 50 + 26 + rows * 42 + 28;
      if (f.stored) m.push(center("c", y, `gotovih redova: ${f.stored}`));
      else if (f.from) m.push(center("c", y, "nule iz istaknutih redova postaju jedinice"));
      else if (f.size != null) m.push(center("c", y, `skupovi od ${f.size} ${plural(f.size, "malog broja", "mala broja", "malih brojeva")}`));
      else if (f.over) m.push(center("c", y, "cilj je već dostignut"));
      else if (f.full) m.push(center("c", y, "sve je već pobeda"));
      else if (f.open) m.push(center("c", y, `malim brojevima treba još ${t - sumOf(f.rows[0] << LOW)}`));
      else if (f.done) m.push(center("c", y, f.answer ? "početak igre je pobeda" : "početak igre je poraz"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("dp-nad-podskupovima", "dinamičko programiranje nad podskupovima")}, ali bez rekurzije. Potez uvek dodaje broj u skup, pa vodi u skup sa većom maskom. Ako se maske obrađuju od najveće ka najmanjoj, sve od čega ishod zavisi je već izračunato.</p>
        <p>Kada je redosled unapred poznat, ishodi mogu da se računaju u grupama. Ishod je jedan bit, i 64 susedne maske stanu u jedan ${code("u64")}. Vidi ${concept("pakovanje-u-bite", "Bit packing")}.</p>`],
      ["Potez velikim brojem", `
        <p>Maska se deli na dva dela: najnižih šest bitova (brojevi 1–6) bira mesto u reči, a ostali biraju reč. Kad se uzme, recimo, broj 9, mali brojevi ostaju kakvi su bili. Zato svih 64 stanja prelaze u <b>istu</b> drugu reč, svako na svoj bit. Obrnuta reč ${code("!wins[...]")} ima jedinicu tačno tamo gde protivnik gubi, a „ili“ preko svih velikih brojeva daje ko sve može tako da pobedi.</p>`],
      ["Potez malim brojem", `
        <p>Broj i + 1 pomera stanje za 2ⁱ mesta u istoj reči. Pomeranje cele reči udesno za toliko dovodi svaki ishod na mesto stanja iz kog se u njega stiže. Maska ${code("WITHOUT[i]")} ostavi samo stanja u kojima taj broj nije potrošen.</p>
        <p>Ovde ne može sve odjednom, jer stanja iz iste reči zavise jedna od drugih. Zato se ide po veličini: prvo skupovi od pet malih brojeva, pa od četiri, i tako do praznog. Skup sa k brojeva zavisi samo od skupova sa k + 1.</p>`],
      ["Zamka: poraz je konačan tek kad se sve proba", `
        <p>Nula u reči ima dva značenja: „poraz“ i „još nije nađena pobeda“. Kad bi se svi mali potezi uradili odjednom, privremena nula bi bila pročitana kao protivnikov poraz, i nastala bi lažna pobeda. ${code("SIZED[size]")} zato propušta samo skupove čiji su svi nastavci završeni.</p>`],
      ["Ranije zaustavljanje", `
        <ul><li><b>Cela grana.</b> ${code("fill")} odlučuje o velikim brojevima od najvećeg. Ako oni sami dostignu cilj, ispod je sve gotovo, i cela grana ostaje na nuli. Za n = 20 i mali cilj tako otpadne skoro cela tabela.</li>
        <li><b>Jedna reč.</b> Kad su sva stanja u kojima partija traje već pobede, mali potezi se preskaču.</li></ul>
        <p>Nula na završenom stanju nije slučajna: partiju je završio prethodni potez, pa je onaj ko je sada „na redu“ izgubio. Zato završetak ne traži poseban slučaj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ / 64)</b>: za n = 20 najviše 16.384 reči, i za svaku do 14 velikih poteza i do 36 kratkih koraka unutar reči. <b>Memorija, O(2ⁿ / 64)</b> reči: 128 KB umesto jednog megabajta, pa staje u keš drugog nivoa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("OPEN")} i ${code("SIZED")} računa prevodilac. U ${code("const")} bloku ${code("for")} petlja nije dozvoljena, pa su tu ${code("while")} petlje; vidi ${concept("const", "const")}.</li>
        <li>${code("self.wins.len() - 1 - word")} daje velike brojeve kojih u ${code("word")} nema: dužina je stepen dvojke, pa je oduzimanje od svih jedinica isto što i obrtanje bitova.</li>
        <li>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} nalazi sledeći slobodan broj, a ${code("free &= free - 1")} ga skida sa spiska; vidi ${concept("brisanje-najnizeg-bita", "Clearing the lowest set bit")}.</li>
        <li>${code("n.saturating_sub(LOW)")} za n manje od 6 vraća 0, pa tabela ima jednu reč. Skupovi sa brojevima većim od n se tada nikad ne čitaju, jer potez takvim brojem ne postoji.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 464, title: "Can I Win", difficulty: "Srednje", url: "https://leetcode.com/problems/can-i-win/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: igra za dvoje sa potpunom pretragom; u programima se ne sreće, a tabela po skupovima je opšta tehnika bez gotovog koda koji bi se preneo",
      summary: "Dvoje naizmenično uzimaju različite brojeve od 1 do n i sabiraju ih. Da li onaj ko počinje može sigurno prvi da stigne do cilja?",
      topics: ["Bit manipulation", "Dynamic programming", "Game theory"],
      techniques: ["Arithmetic series", "Backtracking", "Bit packing", "Bitmask", "Bitmask DP", "Clearing the lowest set bit", "Memoization", "Minimax", "Pruning"],
      structures: ["Bitmask", "Vec"],
      rust: ["Bit shifts", "const", "enumerate", "impl and methods", "rev", "take", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "n", label: "najveći broj", size: 4 }, { id: "t", label: "cilj", size: 5 }],
      presets: [
        { label: "Pet brojeva, cilj 12", values: { n: "5", t: "12" } },
        { label: "Cilj n + 1: prvi gubi", values: { n: "5", t: "6" } },
        { label: "Prvi gubi, a cilj nije n + 1", values: { n: "5", t: "11" } },
        { label: "Moraju svi brojevi, n je neparno", values: { n: "5", t: "15" } },
        { label: "Moraju svi brojevi, n je parno", values: { n: "4", t: "10" } },
        { label: "Cilj 0", values: { n: "4", t: "0" } },
        { label: "Nedostižan cilj", values: { n: "4", t: "11" } },
      ],
      parse(q) {
        const n = Number(q.n.trim()), t = Number(q.t.trim());
        if (!q.n.trim() || !Number.isInteger(n) || n < 1 || n > MAX_N) throw new Error(`najveći broj: za prikaz treba ceo broj od 1 do ${MAX_N}.`);
        if (!q.t.trim() || !Number.isInteger(t) || t < 0 || t > 300) throw new Error("cilj: treba ceo broj od 0 do 300.");
        return { n, t };
      },
      random: (rnd) => { const n = 1 + Math.floor(rnd() * MAX_N); return { n, t: Math.floor(rnd() * (all(n) + 3)) }; },
      /** Nezavisno od scena: spisak slobodnih brojeva, bez bitova i bez ranog izlaska. */
      valid({ n, t }, ans) {
        const wins = (free, left) => free.map((x) => x >= left || !wins(free.filter((y) => y !== x), left - x)).includes(true);
        const numbers = range(n).map((i) => i + 1), sum = numbers.reduce((a, b) => a + b, 0);
        return ans === (t <= 0 || (sum >= t && wins(numbers, t)));
      },
    },
    scenes: [task, backtracking, memo, packed],
    compare: {
      nLabel: "najveći broj",
      race: [8, 10, 12],
      layouts: [["half", "cilj oko polovine zbira"], ["full", "cilj oko celog zbira"], ["small", "cilj malo preko n"]],
      benchNote: "Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki broj je prosek za četiri uzastopna cilja: od polovine zbira naviše, od celog zbira naniže, ili od n + 1 do n + 4. Isprobavanje svih partija je mereno do n = 12.",
      verdictTitle: "Izabrano: tabela u bitovima",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const h = at("half", 20), g = at("full", 20), s = at("small", 20), b = at("half", 12), kinds = { half: "cilj oko polovine", full: "cilj oko celog zbira", small: "mali cilj" }, names = { backtracking: "sve partije", memo: "pamćenje skupa" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((k) => row[k] != null && row[k] < row.packed_table * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${row.n}: ${t(row[k])} prema ${t(row.packed_table)}`)));
        return `<p>Za najveće dozvoljeno n = 20 i cilj oko polovine zbira treba joj ${t(h.packed_table)}, a tabela ima 128 KB.</p>
        <ul><li><b>Zašto ne sve partije:</b> za n = 12 i cilj oko polovine zbira traju ${t(b.backtracking)}, a izabrano ${t(b.packed_table)}. Za n = 20 ne bi stigle do kraja u razumnom vremenu.</li>
        <li><b>Zašto ne pamćenje skupa:</b> za n = 20 je sporije ${x(h.memo, h.packed_table)} puta kad je cilj oko polovine zbira, ${x(g.memo, g.packed_table)} puta kad je oko celog zbira, i ${x(s.memo, s.packed_table)} puta kad je cilj mali. I ono poštuje sva ograničenja (najviše ${t(Math.max(h.memo, g.memo, s.memo))} u ovim merenjima), a kraće je, pa je sasvim dobar izbor kad brzina nije važna.</li>
        <li><b>Odakle dobitak:</b> ista tabela odozdo, ali po jedan skup u koraku i po jedan bajt, za n = 20 i cilj oko polovine traje ${t(h.byte_table)}, ${x(h.byte_table, h.packed_table)} puta duže od izabranog. Redosled odozdo sam po sebi, dakle, ne pomaže. Pomažu obrada po 64 ishoda i preskakanje grana u kojima je partija gotova.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Tu su partije kratke, a tabela mora da se zauzme i popuni.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta se gde računa", `
          <table><thead><tr><th>rešenje</th><th>šta je jedan korak</th><th>najviše koraka za n = 20</th></tr></thead><tbody>
          <tr><td>sve partije</td><td>jedan redosled brojeva</td><td>oko 2,4 · 10¹⁸</td></tr>
          <tr><td>pamćenje skupa</td><td>jedan skup, jedan broj</td><td>oko 10 miliona</td></tr>
          <tr><td>tabela u bitovima</td><td>64 skupa, jedan broj</td><td>16.384 reči puta nekoliko desetina</td></tr></tbody></table>
          <p>Prvi skok donosi zapažanje o igri: redosled nije važan. Drugi nema veze sa igrom, nego sa zapisom.</p>`],
        ["Pamćenje obilazi manje skupova, a ipak je sporije", `
          <p>Rekurzija preskoči skupove do kojih se ne stiže i prekida čim nađe pobedu, a tabela to radi samo grubo. Ali svaki skup rekurziju košta poziv, grananje koje procesor teško pogađa i skok na udaljeno mesto u megabajtu memorije. U tabeli je to deo jedne naredbe nad celom rečju.</p>`],
        ["Kad je šta bolje", `
          <ul><li><b>Na intervjuu ili u običnom programu:</b> pamćenje skupa. Dvadesetak redova, i lako se objasni.</li>
          <li><b>Mnogo upita, ili veće n:</b> tabela u bitovima. Za n = 26 bi zauzela 8 MB, a tabela od bajtova 64 MB.</li>
          <li><b>Treba i koji potez odigrati:</b> obe tabele to daju. Dobar je svaki broj koji vodi u skup sa porazom.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0292_nim_game", "Nim Game")}: brojevi se ne troše, pa je dovoljna formula.</li>
          <li>${problem("0294_flip_game_2", "Flip Game II")}: igra se raspada na nezavisne delove, pa svaki dobija svoj broj. Ovde se ne raspada, jer svaki potez menja zajednički zbir.</li>
          <li>${problem("0375_guess_number_higher_or_lower_2", "Guess Number Higher or Lower II")}: ${concept("minimaks", "minimax")} u kom ishod nije „da“ ili „ne“, nego iznos.</li>
          <li>${problem("0351_android_unlock_patterns", "Android Unlock Patterns")}: takođe tabela po skupu potrošenih, ali je važno i gde se stalo.</li>
          <li>${problem("0486_predict_the_winner", "Predict the Winner")}: brojevi se uzimaju samo sa krajeva niza, pa je stanje interval, a ne skup.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Obična tabela odozdo, bajt po skup.</b> Ista ideja kao izabrano, bez rada po rečima. Izmerena je, i navedena gore.</li>
          <li><b>Heš mapa umesto niza.</b> Ključ je već mali broj, pa mapa donosi samo heširanje (nije mereno).</li>
          <li><b>Pamćenje sa dva bita po skupu.</b> Smanjuje tabelu četiri puta, ali i dalje rešava skup po skup (nije mereno).</li>
          <li><b>Spisak gubitničkih ciljeva upisan u program.</b> Za n do 20 ih je malo, ali se iz spiska ne vidi zašto su baš ti.</li></ul>`],
      ],
    },
  });
})();
