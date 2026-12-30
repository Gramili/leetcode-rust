// Design Tic-Tac-Toe: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sign = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
  const spot = (m) => `(${m.r}, ${m.c})`;
  const XO = { 1: "X", 2: "O" };
  const MAX_N = 5;

  // ---------- račun ----------
  const id = (r, c) => `${r}_${c}`;
  /** Linije kroz polje: ime, polja i da li su dijagonala. */
  const through = (n, r, c) => [
    { kind: "row", name: `red ${r}`, cells: range(n).map((j) => [r, j]) },
    { kind: "col", name: `kolona ${c}`, cells: range(n).map((i) => [i, c]) },
    ...(r === c ? [{ kind: "main", name: "glavna dijagonala", cells: range(n).map((i) => [i, i]) }] : []),
    ...(r + c === n - 1 ? [{ kind: "anti", name: "sporedna dijagonala", cells: range(n).map((i) => [i, n - 1 - i]) }] : []),
  ];
  const everyLine = (n) => [...range(n).map((r) => ({ group: "red", name: `red ${r}`, cells: range(n).map((c) => [r, c]) })), ...range(n).map((c) => ({ group: "kolona", name: `kolona ${c}`, cells: range(n).map((r) => [r, c]) })),
    { group: "main", name: "glavna dijagonala", cells: range(n).map((i) => [i, i]) }, { group: "anti", name: "sporedna dijagonala", cells: range(n).map((i) => [i, n - 1 - i]) }];
  /** Polja koja `all` pročita: do prvog tuđeg ili praznog, zajedno sa njim. */
  const looked = (board, cells, p) => { const k = cells.findIndex(([r, c]) => board[id(r, c)] !== p); return k < 0 ? cells : cells.slice(0, k + 1); };
  const isFull = (board, cells, p) => cells.every(([r, c]) => board[id(r, c)] === p);
  /** Tok partije: za svaki potez tabla posle njega i pobedničke linije. */
  function play({ n, moves }) {
    const board = {}, out = [];
    return moves.map((m) => { board[id(m.r, m.c)] = m.p; const won = through(n, m.r, m.c).filter((l) => isFull(board, l.cells, m.p)); out.push(won.length ? m.p : 0); return { m, board: { ...board }, won, out: [...out] }; });
  }

  // ---------- crtanje ----------
  const S = 44, P = 50, BX = 92, BY = 50, PANEL = 575, HEIGHT = 390;
  /** Tabla; `read` su pročitana polja, `win` pobednička, `last` poslednji potez. */
  function table(f, n) {
    const out = range(n).flatMap((i) => [mark.text("c" + i, BX + i * P + S / 2, BY - 10, i, { anchor: "middle", cls: "label", size: 13 }), mark.text("r" + i, BX - 12, BY + i * P + S / 2 + 5, i, { anchor: "end", cls: "label", size: 13 })]);
    const has = (list, r, c) => list?.some((q) => q[0] === r && q[1] === c);
    for (const r of range(n)) for (const c of range(n)) {
      const p = f.board[id(r, c)], last = f.last && f.last.r === r && f.last.c === c;
      out.push(mark.cell(`b${r}_${c}`, BX + c * P, BY + r * P, S, S, p ? XO[p] : "", { size: 20, state: has(f.win, r, c) ? "found" : last ? "active" : has(f.read, r, c) ? "compare" : p ? "idle" : "ghost" }));
    }
    return out;
  }
  const panel = (lines) => lines.map((t, i) => mark.text("p" + i, PANEL, 90 + i * 30, t, { anchor: "middle", cls: i === 1 ? "strong" : i ? "label" : "", size: i === 1 ? 19 : 15 }));
  const drawBoard = (f, { n }) => [...table(f, n), ...panel(f.lines)];
  const call = (m) => `make_a_move(${m.r}, ${m.c}, ${m.p})`;
  const cellsOf = (won) => won.flatMap((l) => l.cells);
  const names = (won) => won.map((l) => l.name).join(" i ");
  const start = (n, say, o = {}) => ({ board: {}, lines: [`TicTacToe::new(${n})`, "…", "tabla je prazna"], say, ...o });
  const ending = (last, input) => { const w = last.out.at(-1); return w ? `Pobednik je igrač ${w}, u potezu ${last.out.length}.` : last.out.length === input.n * input.n ? "Tabla je puna, a pobednika nema." : "Potezi su potrošeni, a pobednika još nema."; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li je baš ovaj potez doneo pobedu?", height: HEIGHT,
    lead: "Dva igrača naizmenično popunjavaju tablu <code>n × n</code>. Pobeđuje ko prvi popuni ceo red, kolonu ili dijagonalu. Funkcija posle svakog poteza vraća broj pobednika, ili 0 ako ga još nema.",
    frames(input) {
      const { n } = input, steps = play(input), f = [start(n, `Tabla ima ${n * n} polja, a linija koje donose pobedu je ${2 * n + 2}: po ${n} za redove i kolone, i dve dijagonale. Igrač 1 piše X, a igrač 2 piše O.`)];
      let told = false;
      for (const { m, board, won, out } of steps) {
        const mixed = through(n, m.r, m.c).find((l) => l.cells.every(([r, c]) => board[id(r, c)]) && !isFull(board, l.cells, m.p));
        const say = won.length ? `${XO[m.p]} na ${spot(m)}: sva polja istog znaka sada ima ${names(won)}. Funkcija vraća ${m.p}.`
          : mixed && !told ? `${XO[m.p]} na ${spot(m)}. Popunjena je linija „${mixed.name}“, ali u njoj su <b>oba znaka</b>. To nije pobeda, i niko je više ne može dobiti.`
          : `${XO[m.p]} na ${spot(m)}. Pobednika nema, dakle 0.`;
        if (mixed && !won.length) told = true;
        f.push({ board, last: m, win: cellsOf(won), out, lines: [call(m), `→ ${out.at(-1)}`, `potez ${out.length} od ${input.moves.length}`], say });
      }
      const last = steps.at(-1);
      f.push({ board: last.board, win: cellsOf(last.won), read: last.won.length ? [] : [[last.m.r, last.m.c]], answer: last.out, lines: ["vraćeno redom", last.out.length > 12 ? `${last.out.length} poteza` : last.out.join(" "), "kraj"], say: `${ending(last, input)} Nova puna linija može da nastane <b>samo kroz polje na kom je upravo igrano</b>. Rešenja se razlikuju po tome koliko to koriste.` });
      return f;
    },
    draw: drawBoard,
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa se napravi sa veličinom table, a zatim dobija poteze jedan po jedan. Posle svakog odmah mora da kaže da li je partija završena:</p>
        <pre>TicTacToe(3)
(0,0) igrač 1 -> 0    (0,2) igrač 2 -> 0    (2,2) igrač 1 -> 0
(1,1) igrač 2 -> 0    (2,0) igrač 1 -> 0    (1,0) igrač 2 -> 0
(2,1) igrač 1 -> 1    ceo red 2 je njegov</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabla je od 2 × 2 do 100 × 100.</li>
        <li>Svaki potez je na prazno polje, igrači se smenjuju, i posle pobede se više ne igra.</li>
        <li>Poteza je najviše n².</li></ul>
        <p>Dodatno se pita: može li potez da se obradi brže od O(n²)?</p>`],
      ["Tri zapažanja", `
        <ol><li>Potez menja samo jedno polje, pa može da dopuni samo linije <b>kroz to polje</b>: red, kolonu i najviše dve dijagonale.</li>
        <li>Pobediti može samo onaj ko je upravo igrao. Protivnikove linije su iste kao pre poteza.</li>
        <li>Za jednu liniju nije važno koja su polja popunjena, nego <b>koliko</b> ih je i da li su sva istog igrača.</li></ol>`],
      ["Zamke", `
        <ul><li><b>Puna linija nije isto što i pobednička.</b> Red X O X je popunjen, a nije ničiji.</li>
        <li><b>Dijagonale.</b> Polje je na glavnoj kad je ${code("row == col")}, a na sporednoj kad je ${code("row + col == n - 1")}. Sredina neparne table je na obe.</li>
        <li><b>Dve linije odjednom.</b> Jedan potez sme da dopuni i red i kolonu. Rezultat je i dalje samo broj igrača.</li></ul>`],
      ["Naziv funkcije", `<p>Na LeetCode-u se u većini jezika zove ${code("move")}. U Rustu je to rezervisana reč, pa je ovde ${code("make_a_move")}. Stranica podrazumeva da potezi idu naizmenično, a u kodu igrač stiže kao treći parametar.</p>`],
    ],
  };

  // ---------- 1. cela tabla ----------
  const fullScan = {
    id: "cela_tabla", tab: "1. Cela tabla", name: "Provera cele table", file: "full_scan", technique: ["Brute force"], title: "Posle svakog poteza pregledaj sve linije", height: HEIGHT,
    time: "O(n²)", space: "O(n²)",
    lead: "Upiši znak, pa za svaku od 2n + 2 linije proveri da li su sva polja od igrača koji je igrao.",
    pro: "Pravilo igre prepisano u kod, bez ijednog zapažanja", con: "Skoro sve što pregleda nije se promenilo od prošlog poteza",
    why: [["Prednost", "Teško je pogrešiti, pa je dobar uzor za testove."], ["Mana", "Na velikoj tabli isti redovi se čitaju hiljadama puta."]],
    frames(input) {
      const { n } = input, steps = play(input), f = [start(n, `Pamti se cela tabla, ${fields(n * n)}, i ništa više.`, { hl: ["board: vec![vec![0; n]; n],"] })];
      let sum = 0, told = false;
      for (const { m, board, won, out } of steps) {
        f.push({ board, last: m, lines: [call(m), "…", "upis"], hl: ["self.board[row as usize][col as usize] = player;"], say: `${XO[m.p]} na ${spot(m)}.` });
        const read = [], stopped = {};
        for (const l of everyLine(n)) { if (stopped[l.group]) continue; read.push(...looked(board, l.cells, m.p)); if (isFull(board, l.cells, m.p)) stopped[l.group] = true; }
        sum += read.length;
        f.push({ board, last: m, read, win: cellsOf(won), lines: [call(m), `→ ${out.at(-1)}`, `pročitano ${fields(read.length)}`], hl: won.length ? ["if full_row || full_col || main || anti {"] : ["let full_row = (0..n).any(|r| (0..n).all(|c| board[r][c] == player));", "let full_col = (0..n).any(|c| (0..n).all(|r| board[r][c] == player));"],
          say: won.length ? `Nađena je cela linija znaka ${XO[m.p]}: ${names(won)}. Vraća se ${m.p}.` : told ? `Opet sve linije: ${read.length} čitanja, bez pune linije.` : `Svaka linija se čita dok ne naiđe polje koje nije ${XO[m.p]}. Istaknuta su sva pročitana polja, a neka su čitana i više puta. <b>Kroz polje ${spot(m)} prolazi samo ${through(n, m.r, m.c).length} od ${2 * n + 2} linija.</b>` });
        told = true;
      }
      const last = steps.at(-1);
      f.push({ board: last.board, win: cellsOf(last.won), read: [], answer: last.out, lines: ["ukupno pročitano", `${sum}`, `za ${last.out.length} ${plural(last.out.length, "potez", "poteza", "poteza")}`], hl: ["pub fn make_a_move"], say: `${ending(last, input)} Za to je pročitano ${fields(sum)}, a tabla ih ima ${n * n}.` });
      return f;
    },
    draw: drawBoard,
    article: [
      ["Ideja", `<p>Ovo je ${concept("gruba-sila", "gruba sila")}: pravilo kaže „ceo red, kolona ili dijagonala“, i baš to se proverava. Kod ne koristi to što zna koje polje je upravo promenjeno.</p>`],
      ["Zašto je dovoljan jedan igrač", `<p>Pre ovog poteza pobednika nije bilo, inače bi partija bila gotova. Potez dodaje samo znak igrača koji igra, pa nova puna linija može da bude samo njegova. Drugog igrača ne treba ni proveravati.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b> po potezu u najgorem slučaju: 2n + 2 linije sa po n polja. Za n = 100 to je oko 20.000 čitanja, a za celu partiju do 200 miliona. <b>Memorija, O(n²)</b> za tablu.</p>`],
      ["Koliko stvarno radi", `<p>Provera linije staje na prvom pogrešnom polju, a na pomešanoj tabli je ono blizu početka. Slučajna partija je zato mnogo bliža O(n) nego O(n²). Najgore je kad igrač ima mnogo skoro punih linija; takve su partije „po blokovima“ u merenju.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("any-i-all", "any i all")} zajedno znače „postoji red u kom su sva polja njegova“, i oba staju čim se odgovor zna.</li><li>Zatvorene funkcije hvataju ${code("board")} i ${code("player")}, pa im ne treba nijedan parametar osim indeksa.</li></ul>`],
    ],
  };

  // ---------- 2. linije kroz polje ----------
  const lastLines = {
    id: "linije_kroz_polje", tab: "2. Linije kroz polje", name: "Linije kroz poslednje polje", file: "last_lines", technique: ["Simulation"], title: "Proveri samo ono što je potez mogao da promeni", height: HEIGHT,
    time: "O(n)", space: "O(n²)",
    lead: "Tabla ostaje, ali se gledaju samo red i kolona poslednjeg poteza, i dijagonala ako je polje na njoj.",
    pro: "Najviše četiri linije, a tabla ostaje dostupna za prikaz ili proveru poteza", con: "Istu liniju ponovo broji pri svakom potezu u njoj",
    why: [["Prednost", "Jedno zapažanje, i sa O(n²) se stiže na O(n)."], ["Mana", "Dugačka skoro puna linija se čita iznova sa svakim novim znakom."]],
    frames(input) {
      const { n } = input, steps = play(input), f = [start(n, "I ovde se pamti cela tabla. Razlika je samo u tome šta se posle poteza čita.", { hl: ["board: vec![vec![0; n]; n],"] })];
      const HL = { row: "let full_row = (0..n).all(|c| board[row][c] == player);", col: "let full_col = (0..n).all(|r| board[r][col] == player);", main: "let main = row == col && (0..n).all(|i| board[i][i] == player);", anti: "let anti = row + col == n - 1 && (0..n).all(|i| board[i][n - 1 - i] == player);" };
      let sum = 0, told = false;
      for (const { m, board, won, out } of steps) {
        const lines = through(n, m.r, m.c), diagonal = lines.length > 2;
        f.push({ board, last: m, lines: [call(m), "…", "upis"], hl: ["self.board[row][col] = player;"], say: `${XO[m.p]} na ${spot(m)}. ${diagonal ? "Polje je na dijagonali, pa se gleda i ona." : told ? "Gledaju se red i kolona." : "Polje nije na dijagonali, pa ostaju samo red i kolona."}` });
        const read = lines.flatMap((l) => looked(board, l.cells, m.p));
        sum += read.length;
        f.push({ board, last: m, read, win: cellsOf(won), lines: [call(m), `→ ${out.at(-1)}`, `pročitano ${fields(read.length)}`], hl: lines.map((l) => HL[l.kind]),
          say: won.length ? `Do kraja je pročitana linija: ${names(won)}. Sva polja su ${XO[m.p]}, pa se vraća ${m.p}.` : told ? `Nijedna linija nije cela od ${XO[m.p]}.` : `Svaka linija se čita dok ne naiđe polje koje nije ${XO[m.p]}. Ostatak table je isti kao pre poteza, i tamo nema šta novo da se nađe.` });
        told = true;
      }
      const last = steps.at(-1);
      f.push({ board: last.board, win: cellsOf(last.won), read: [], answer: last.out, lines: ["ukupno pročitano", `${sum}`, `za ${last.out.length} ${plural(last.out.length, "potez", "poteza", "poteza")}`], hl: ["pub fn make_a_move"], say: `${ending(last, input)} Pročitano je ${fields(sum)}. Ista polja su i ovde čitana više puta, jer se između poteza ne pamti dokle je koja linija stigla.` });
      return f;
    },
    draw: drawBoard,
    article: [
      ["Ideja", `<p>Pre poteza nijedna linija nije bila puna. Linija koja ne prolazi kroz novo polje ostala je ista, dakle ni sada nije puna. Zato je provera ostalih suvišna.</p>`],
      ["Kada je polje na dijagonali", `<p>Glavna dijagonala su polja sa ${code("row == col")}, a sporedna ona sa ${code("row + col == n - 1")}. Uslov stoji ispred ${code("&&")}, pa se dijagonala i ne čita kad potez nije na njoj.</p><p>Bez tog uslova rezultat bi i dalje bio tačan, jer puna dijagonala ne može da postoji od ranije. Uslov samo štedi čitanje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> po potezu: najviše četiri linije, dakle 4n čitanja. <b>Memorija, O(n²)</b>. Za tablu 100 × 100 to je 10.000 brojeva od po 4 bajta, u sto odvojenih redova.</p>`],
      ["Kada je dobar izbor", `<p>Kad je tabla ionako potrebna: da se nacrta, da se odbije potez na zauzeto polje, ili da se potez vrati. Tada je ovo i najmanje koda, a na maloj tabli razlika u vremenu nije važna.</p>`],
      ["Kad treba samo k zaredom", `<p>Za igre kao što je pet u nizu na velikoj tabli linija nije ceo red. Tada se od poslednjeg polja broji u oba smera dok je znak isti. To je ovaj pristup, a brojači iz sledećeg rešenja tu ne pomažu, jer ne znaju gde su znaci.</p>`],
      ["Detalji u Rustu", `<ul><li>Red se čita iz jednog niza, a kolona skače kroz n različitih, jer je svaki red zaseban ${code("Vec")}.</li><li>${code("if")} je izraz, pa funkcija vraća njegovu vrednost bez reči ${code("return")}.</li></ul>`],
    ],
  };

  // ---------- 3. brojači ----------
  const SX = (n) => BX + n * P + 12, SY = (n) => BY + n * P + 12, LEFT = BX - 66;
  const counters = {
    id: "zbirovi", tab: "3. Zbir po liniji", name: "Zbir po liniji", file: "counters", best: true, technique: ["Counting"], title: "Umesto table, jedan broj za svaku liniju", height: HEIGHT,
    time: "O(1)", space: "O(n)",
    lead: "Znak igrača 1 vredi +1, a igrača 2 vredi −1. Za svaki red, kolonu i dijagonalu pamti se samo zbir. Linija je osvojena kad njen zbir stigne do <code>n</code> ili <code>−n</code>.",
    pro: "Isti mali posao za svaki potez, ma kolika bila tabla, i bez table u memoriji", con: "Ne zna gde su znaci, pa ne može da odbije potez na zauzeto polje",
    why: [["Zašto ovo", "Jedino je O(1) po potezu, i u merenju je najbrže na svakoj veličini."], ["Ključ", "Zbir n je moguć samo ako je na svih n polja isti znak."]],
    frames(input) {
      const { n } = input, steps = play(input), rows = Array(n).fill(0), cols = Array(n).fill(0), d = { main: 0, anti: 0 };
      const sums = () => ({ rows: [...rows], cols: [...cols], ...d });
      const f = [start(n, `Pamti se ${2 * n + 2} zbirova: desno od reda je njegov, ispod kolone njen, a u donjim uglovima su dijagonale. Tabla je nacrtana samo radi praćenja, <b>u kodu je nema</b>.`, { sums: sums(), hl: ["rows: vec![0; n as usize],", "cols: vec![0; n as usize],"] })], told = {};
      for (const { m, board, won, out } of steps) {
        const step = m.p === 1 ? 1 : -1, lines = through(n, m.r, m.c), kinds = lines.map((l) => l.kind);
        rows[m.r] += step; cols[m.c] += step; if (kinds.includes("main")) d.main += step; if (kinds.includes("anti")) d.anti += step;
        const vals = lines.map((l) => ({ row: rows[m.r], col: cols[m.c], main: d.main, anti: d.anti })[l.kind]);
        f.push({ board, last: m, sums: sums(), touched: { m, kinds }, lines: [call(m), "…", `dodaje se ${sign(step)}`], hl: ["self.rows[r] += step;", "self.cols[c] += step;", ...(kinds.includes("main") ? ["self.main += step;"] : []), ...(kinds.includes("anti") ? ["self.anti += step;"] : [])],
          say: `${XO[m.p]} na ${spot(m)}: ${told[m.p] ? "" : `igrač ${m.p} vredi ${sign(step)}, i to se dodaje na `}${told[m.p] ? "menjaju se " : ""}${lines.map((l) => l.name.replace("kolona", told[m.p] ? "kolona" : "kolonu").replace("glavna dijagonala", told[m.p] ? "glavna dijagonala" : "glavnu dijagonalu").replace("sporedna dijagonala", told[m.p] ? "sporedna dijagonala" : "sporednu dijagonalu")).join(", ")}.${told.none ? "" : " Ostali zbirovi se ne diraju."}` });
        told[m.p] = true; told.none = true;
        const mixed = lines.find((l) => l.cells.every(([r, c]) => board[id(r, c)]) && !isFull(board, l.cells, m.p));
        f.push({ board, last: m, sums: sums(), touched: { m, kinds }, checked: true, win: cellsOf(won), won: won.map((l) => l.kind), lines: [call(m), `→ ${out.at(-1)}`, `traži se ${sign(n * step)}`], hl: ["let full = n * step;", "if lines.contains(&full) { player } else { 0 }"],
          say: won.length ? `Zbir je ${sign(n * step)}, a to je moguće samo ako je na svih ${n} polja ${XO[m.p]}: ${names(won)}. Vraća se ${m.p}.` : mixed && !told.mixed ? `Linija „${mixed.name}“ je popunjena, a zbir joj je ${sign(vals[lines.indexOf(mixed)])}, jer su se <b>različiti znaci poništili</b>. Do ${sign(n * step)} ne može da stigne.` : `Zbirovi kroz polje su ${vals.map(sign).join(", ")}. ${told.check ? `Nijedan nije ${sign(n * step)}.` : `Za pobedu bi neki morao da bude ${sign(n * step)}.`}` });
        if (mixed && !won.length) told.mixed = true;
        told.check = true;
      }
      const last = steps.at(-1);
      f.push({ board: last.board, sums: sums(), win: cellsOf(last.won), won: last.won.map((l) => l.kind), wonAt: last.m, answer: last.out, lines: ["po potezu", "O(1)", "bez čitanja table"], hl: ["pub fn make_a_move"], say: `${ending(last, input)} Svaki potez je promenio najviše četiri broja, a nijedno polje nije ponovo čitano.` });
      return f;
    },
    draw(f, { n }) {
      const at = f.touched?.m ?? f.wonAt, s = f.sums, look = (kind, mine) => (mine && f.won?.includes(kind) ? "found" : mine && f.touched?.kinds.includes(kind) ? (f.checked ? "compare" : "active") : "idle");
      const box = (key, x, y, v, kind, mine, sub) => mark.cell(key, x, y, 48, 36, sign(v), { size: 16, sub, state: look(kind, mine) });
      return [...table(f, n), ...range(n).map((i) => box("sr" + i, SX(n), BY + i * P + 4, s.rows[i], "row", at?.r === i)), ...range(n).map((i) => box("sc" + i, BX + i * P - 2, SY(n), s.cols[i], "col", at?.c === i)),
        box("sm", SX(n), SY(n), s.main, "main", true, "main"), box("sa", LEFT, SY(n), s.anti, "anti", true, "anti"), ...panel(f.lines)];
    },
    article: [
      ["Ideja", `<p>Provera linije postavlja samo jedno pitanje: da li je na svih n polja isti znak. Za to nije potrebno znati koja su polja popunjena, dovoljno je ${concept("prebrojavanje", "prebrojati")} ih. Brojač se pri potezu poveća za jedan, umesto da se linija iznova čita.</p>`],
      ["Zašto je dovoljan jedan zbir", `<p>Linija ima n polja, i svako doprinosi +1, −1 ili 0. Zbir n se dobija samo kad su svi doprinosi +1: jedno prazno ili tuđe polje ga već smanji. Isto važi za −n. Zbir nikad ne može da zavara, pa dva odvojena brojača, po jedan za svakog igrača, nisu potrebna.</p>`],
      ["Zašto se gledaju samo četiri broja", `<p>Potez menja zbir svog reda, svoje kolone i najviše dve dijagonale. Kod uvek pogleda i obe dijagonale, i kad ih potez nije dirao. To ne smeta: da je neka od njih već bila puna, partija bi bila završena ranije.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po potezu: najviše četiri sabiranja i četiri poređenja. <b>Memorija, O(n)</b>: 2n + 2 broja. Za n = 100 to su 202 broja, manje od 1 KB, umesto 10.000 polja.</p>`],
      ["Zamka: šta je izgubljeno", `<p>Zbirovi ne pamte gde su znaci. Dvaput odigrano isto polje bi se dvaput računalo, i igrač bi pobedio sa manje od n polja. Zadatak garantuje da su potezi ispravni. U stvarnoj igri tabla ipak mora da postoji, pa zbirovi idu <b>uz nju</b>, a ne umesto nje.</p>`],
      ["Vraćanje poteza", `<p>Potez se poništi tako što se isti broj oduzme. Zato se ovakvi zbirovi rado koriste i u programima koji isprobavaju mnogo partija unapred. Isti trik, oznaka po redu, koloni i dijagonali umesto cele table, rešava ${problem("0051", "n_queens", "zadatak", "N-Queens")}.</p>`],
      ["Detalji u Rustu", `<ul><li>Broj redova se ne pamti posebno: ${code("self.rows.len()")} ga već zna.</li><li>${code("contains")} radi i nad nizom na ${code("stack")}-u, pa se četiri zbira provere bez zauzimanja memorije.</li><li>Zbirovi su ${code("i32")}, jer idu i ispod nule, a indeksi moraju da budu ${code("usize")}. Zato se ${code("row")} i ${code("col")} pretvaraju jednom, na početku.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 348, title: "Design Tic-Tac-Toe", difficulty: "Srednje", url: "https://leetcode.com/problems/design-tic-tac-toe/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: igra na tabli, a ono što je opšte (uz svaku grupu vodi broj, umesto da je posle svake izmene prebrojavaš) je običan brojač po ključu",
      summary: "Igra iks-oks na tabli n × n: posle svakog poteza odmah reci da li je doneo pobedu.",
      topics: ["Array", "Matrix"],
      techniques: ["Brute force", "Counting", "Simulation"],
      structures: ["Matrix", "Vec"],
      rust: ["any and all", "impl and methods"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 3 }, { id: "m", label: "potezi (red i kolona), X pa O", size: 40 }],
      presets: [
        { label: "Dva puna reda bez pobednika", values: { n: "3", m: "00 01 02 11 12 10 22" } },
        { label: "LeetCode primer", values: { n: "3", m: "00 02 22 11 20 10 21" } },
        { label: "Dve linije odjednom", values: { n: "3", m: "01 11 02 22 10 12 20 21 00" } },
        { label: "Pobeda na sporednoj dijagonali", values: { n: "3", m: "00 02 01 11 22 20" } },
        { label: "Nerešeno", values: { n: "3", m: "00 11 22 01 21 20 02 12 10" } },
        { label: "Najmanja tabla", values: { n: "2", m: "00 01 11" } },
        { label: "Tabla 4 × 4", values: { n: "4", m: "00 10 01 11 02 12 33 13" } },
      ],
      parse(q) {
        const n = Number(q.n), parts = q.m.split(/[\s;]+/).filter(Boolean);
        if (!Number.isInteger(n) || n < 2 || n > MAX_N) throw new Error(`n: za prikaz od 2 do ${MAX_N}.`);
        if (!parts.length) throw new Error("potezi: treba bar jedan.");
        const seen = new Set();
        const moves = parts.map((t, i) => {
          const m = /^(\d),?(\d)$/.exec(t);
          if (!m || +m[1] >= n || +m[2] >= n) throw new Error(`potezi: „${LC.esc(t)}“ nije polje ove table. Piše se red pa kolona, na primer 02.`);
          if (seen.has(m[1] + m[2])) throw new Error(`potezi: polje ${m[1]}${m[2]} je već zauzeto.`);
          seen.add(m[1] + m[2]);
          return { r: +m[1], c: +m[2], p: 1 + (i % 2) };
        });
        const end = play({ n, moves }).findIndex((s) => s.won.length);
        if (end >= 0 && end < moves.length - 1) throw new Error(`potezi: partija je završena posle poteza ${end + 1}, pa dalje ne može da se igra.`);
        return { n, moves };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 2 + r(MAX_N - 1), free = range(n * n), moves = [], count = 1 + r(n * n);
        while (moves.length < count) { const k = free.splice(r(free.length), 1)[0]; moves.push({ r: Math.floor(k / n), c: k % n, p: 1 + (moves.length % 2) }); }
        const end = play({ n, moves }).findIndex((s) => s.won.length);
        return { n, moves: end < 0 ? moves : moves.slice(0, end + 1) };
      },
      /** Nezavisno od scena: tabla kao tekst, a sve linije se porede sa n istih znakova. */
      valid({ n, moves }, got) {
        const b = range(n).map(() => Array(n).fill(".")), want = moves.map(({ r, c, p }) => {
          b[r][c] = XO[p];
          const lines = [...b.map((x) => x.join("")), ...range(n).map((k) => b.map((x) => x[k]).join("")), b.map((x, i) => x[i]).join(""), b.map((x, i) => x[n - 1 - i]).join("")];
          return lines.includes("X".repeat(n)) ? 1 : lines.includes("O".repeat(n)) ? 2 : 0;
        });
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, fullScan, lastLines, counters],
    compare: {
      nLabel: "stranica table", race: [3, 10, 30, 100],
      layouts: [["random", "slučajna partija"], ["blocks", "po blokovima, skoro pune linije"], ["short", "samo prvih 2n poteza"]],
      benchNote: "Vreme je <b>po potezu</b>: cela partija, zajedno sa pravljenjem table, podeljena brojem poteza. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaka partija je drugačija, i završava se pobedom ili punom tablom. Po blokovima: svaki igrač puni svoju polovinu table red po red, a poslednja kolona ostaje prazna do poslednjeg poteza.",
      verdictTitle: "Izabrano: zbir po liniji",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v * 10) / 10)} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { full_scan: "cela tabla", last_lines: "linije kroz polje" }, kinds = { random: "slučajna", blocks: "po blokovima", short: "prvih 2n" };
        const r = at("random", 100), b = at("blocks", 100), s = at("random", 3), q = at("short", 100);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((o) => Object.keys(names).filter((v) => o[v] < o.counters * 0.95).map((v) => `${names[v]}, ${kinds[k]}, n = ${num(o.n)}: ${t(o[v])} prema ${t(o.counters)}`)));
        return `<p>Zbir po liniji je jedini O(1) po potezu, i jedini ne pamti tablu. Na tabli 100 × 100 potez traje ${t(r.counters)} u slučajnoj partiji i ${t(b.counters)} kad su linije skoro pune.</p>
        <ul><li><b>Zašto ne cela tabla:</b> na istim partijama joj treba ${t(r.full_scan)}, odnosno ${t(b.full_scan)}, dakle ${x(r.full_scan, r.counters)} i ${x(b.full_scan, b.counters)} puta više.</li>
        <li><b>Zašto ne linije kroz polje:</b> u slučajnoj partiji čitanje brzo naiđe na tuđ znak, pa je razlika ${x(r.last_lines, r.counters)} puta. Kad su linije skoro pune, čita se mnogo dalje, i razlika je ${x(b.last_lines, b.counters)} puta.</li>
        <li><b>Mala tabla:</b> za 3 × 3 je ${t(s.counters)} prema ${t(s.last_lines)} i ${t(s.full_scan)}. Partija je kratka, pa pravljenje table ili zbirova čini velik deo vremena.</li>
        <li><b>Kratka partija na velikoj tabli:</b> kad se na 100 × 100 odigra samo 200 poteza, zauzimanje table se podeli na manje poteza, pa linijama kroz polje treba ${t(q.last_lines)}, a zbirovima ${t(q.counters)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj partiji. Gubi samo u mogućnostima: bez table ne ume da prikaže stanje ni da odbije zauzeto polje"}.</li></ul>`;
      },
      article: [
        ["Od čega zavisi posao po potezu", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>po potezu čita</th><th>ume da odbije zauzeto polje</th></tr></thead><tbody>
          <tr><td>cela tabla</td><td>n² polja</td><td>do (2n + 2) · n polja</td><td>da</td></tr>
          <tr><td>linije kroz polje</td><td>n² polja</td><td>do 4n polja</td><td>da</td></tr>
          <tr><td>zbir po liniji</td><td>2n + 2 zbira</td><td>4 zbira</td><td>ne</td></tr></tbody></table>`],
        ["Isti korak dvaput", `
          <p>Prvo ubrzanje dolazi od pitanja „šta se promenilo“, a drugo od „šta od toga stvarno moram da znam“. Isti put važi za mnoge podatke koji se menjaju malo po malo: umesto da se posle svake izmene sve prebroji, uz svaku grupu se vodi broj i menja zajedno sa podatkom. Cena je što brojevi i podaci moraju stalno da se slažu.</p>`],
        ["Šta bi trebalo stvarnoj igri", `
          <p>Tabla za prikaz i proveru poteza, a uz nju zbirovi za pobednika. Broj odigranih poteza usput kaže i kad je nerešeno: n² poteza bez pobednika. Memorija je tada O(n²) zbog table, a provera ostaje O(1).</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poseban brojač za svakog igrača.</b> Dvaput više brojeva, a isto znanje. Potreban je tek kad igrača ima više od dva.</li>
          <li><b>Bitmaska po liniji.</b> Za svaki red i igrača jedan ${code("u128")}, i poređenje sa punom maskom. Takođe O(1) po potezu, a uz to pamti i gde su znaci. Radi samo dok tabla nije šira od broja bitova; do 100 staje.</li>
          <li><b>Spisak pobedničkih maski za 3 × 3.</b> Cela tabla stane u 9 bitova, a linija je samo osam. Za tu jednu veličinu odlično, ali zadatak traži proizvoljno n.</li></ul>`],
      ],
    },
  });
})();
