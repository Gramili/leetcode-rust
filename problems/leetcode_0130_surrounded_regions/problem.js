// Surrounded Regions: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 42, P = 46, Y = 40, H = 390, LY = 342;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const spot = ([r, c]) => `(${r}, ${c})`;
  const spots = (a) => a.map(spot).join(", ");
  const AROUND = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];

  // ---------- zajedničko, nezavisno od scena ----------
  const copy = (b) => b.map((r) => [...r]);
  const inside = (b, r, c) => r >= 0 && c >= 0 && r < b.length && c < b[0].length;
  const onEdge = (b, r, c) => r === 0 || c === 0 || r === b.length - 1 || c === b[0].length - 1;
  /** Oblasti O, svaka sa poljima i podatkom da li dodiruje ivicu. */
  function regions(b) {
    const seen = b.map((r) => r.map(() => false)), out = [];
    b.forEach((row, r) => row.forEach((v, c) => {
      if (v !== "O" || seen[r][c]) return;
      const cells = [], todo = [[r, c]]; seen[r][c] = true;
      while (todo.length) {
        const [a, d] = todo.pop(); cells.push([a, d]);
        for (const [x, y] of AROUND(a, d)) if (inside(b, x, y) && b[x][y] === "O" && !seen[x][y]) { seen[x][y] = true; todo.push([x, y]); }
      }
      out.push({ cells: cells.sort((p, q) => p[0] - q[0] || p[1] - q[1]), free: cells.some(([a, d]) => onEdge(b, a, d)) });
    }));
    return out;
  }
  const solved = (b) => { const out = copy(b); for (const g of regions(b)) if (!g.free) for (const [r, c] of g.cells) out[r][c] = "X"; return out.map((r) => r.join("")); };
  const flip = (b) => b.map((r) => r.map((v) => (v === "S" ? "O" : "X")).join(""));

  // ---------- zajedničko crtanje ----------
  const left = (cols) => C - (cols * P - (P - S)) / 2;
  const has = (list, r, c) => list?.some(([a, d]) => a === r && d === c);
  /** Tabla; `state(r, c, v)` daje stanje, `sub` natpis ispod polja. */
  function grid(b, state, sub) {
    const cols = b[0].length, x0 = left(cols), out = [];
    for (let c = 0; c < cols; c++) out.push(mark.text("c" + c, x0 + c * P + S / 2, Y - 9, c, { anchor: "middle", cls: "label", size: 13 }));
    b.forEach((row, r) => {
      out.push(mark.text("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      row.forEach((v, c) => out.push(mark.cell(`g${r}-${c}`, x0 + c * P, Y + r * P, S, S, v, { state: state(r, c, v), size: 18, sub: sub ? sub(r, c) : undefined })));
    });
    return out;
  }
  /** Osnovno stanje polja: X prigušeno, S nađeno, O obično. */
  const base = (v) => (v === "X" ? "dim" : v === "S" ? "found" : "idle");
  const note = (key, y, t, strong) => mark.text(key, C, y, t, { anchor: "middle", cls: strong ? "strong" : "label", size: 15 });
  /** Spisak mesta koja čekaju (stek ili red), u jednom redu ispod table. */
  const SHOW = 8;
  function waiting(name, items, fresh = 0) {
    // Stek: vidi se vrh (desno), a višak levo. Red: vidi se početak (levo), a višak desno.
    const stack = name === "stek", cut = items.length > SHOW, w = 40, more = cut ? 34 : 0;
    const shown = stack ? items.slice(-SHOW) : items.slice(0, SHOW), x0 = C - (more + shown.length * (w + 4) - 4) / 2;
    const out = [mark.text("wl", C, LY - 10, `${name}: ${items.length}${stack ? ", vrh desno" : ", početak levo"}`, { anchor: "middle", cls: "label", size: 14 })];
    if (cut) out.push(mark.text("wmore", stack ? x0 : x0 + shown.length * (w + 4) + 2, LY + 20, `+${items.length - SHOW}`, { cls: "label", size: 13 }));
    const from = stack ? x0 + more : x0, freshAt = items.length - fresh;
    shown.forEach((p, k) => out.push(mark.cell("w" + p.join("-"), from + k * (w + 4), LY, w, 30, `${p[0]},${p[1]}`, { size: 12, state: (stack ? items.length - shown.length + k : k) >= freshAt ? "found" : "idle" })));
    return out;
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta je opkoljeno?", height: 340,
    lead: "Tabla ima polja X i O. Oblast povezanih O (gore, dole, levo, desno) koja nigde ne dodiruje ivicu table je opkoljena, i sva njena polja postaju X. Tabla se menja na mestu.",
    frames({ b }) {
      const g = regions(b), f = [], edge = [];
      b.forEach((row, r) => row.forEach((v, c) => { if (v === "O" && onEdge(b, r, c)) edge.push([r, c]); }));
      f.push({ say: `Tabla ${b.length} × ${b[0].length}. ${g.length ? `Polja O čine ${g.length} ${plural(g.length, "oblast", "oblasti", "oblasti")}.` : "Nema nijednog O, pa se ništa ne menja."}` });
      if (edge.length) f.push({ hot: edge, say: `O na ivici ${edge.length === 1 ? "je" : "su"} ${spots(edge)}. Ono ne može biti opkoljeno, a ni sve što je sa njim povezano.` });
      g.forEach((x, k) => f.push({ hot: x.cells, bad: !x.free, say: `Oblast ${k + 1}: ${spots(x.cells)}. ${x.free ? "Dodiruje ivicu, pa ostaje O." : "Nigde ne dodiruje ivicu: opkoljena je i postaje X."}${!x.free && g.some((y) => y.free && y.cells.some(([a, d]) => x.cells.some(([p, q]) => Math.abs(a - p) === 1 && Math.abs(d - q) === 1))) ? " Dodiruje se sa oblašću na ivici samo uglom, a dijagonala ne spaja." : ""}` }));
      const answer = solved(b);
      f.push({ end: answer, answer, say: `Rezultat. ${g.filter((x) => !x.free).length ? `Opkoljenih polja je bilo ${g.filter((x) => !x.free).reduce((s, x) => s + x.cells.length, 0)}.` : "Nijedna oblast nije opkoljena."} Funkcija ništa ne vraća, nego menja tablu.` });
      return f;
    },
    draw(f, { b }) {
      const shown = f.end ? f.end.map((r) => [...r]) : b;
      return grid(shown, (r, c, v) => (f.end ? (b[r][c] === "O" && v === "X" ? "compare" : v === "O" ? "found" : "dim") : has(f.hot, r, c) ? (f.bad ? "compare" : "found") : base(v)));
    },
    article: [
      ["Šta se traži", `
        <p>Primer sa LeetCode-a:</p>
        <pre>X X X X        X X X X
X O O X   ->   X X X X
X X O X        X X X X
X O X X        X O X X</pre>
        <p>Donje O je na ivici, pa ostaje. Ostala tri su okružena sa X i postaju X.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabla ima od 1 do 200 redova i od 1 do 200 kolona, dakle do 40.000 polja.</li>
        <li>Svako polje je ${code("'X'")} ili ${code("'O'")}.</li>
        <li>Rezultat se ne vraća: tabla se menja na mestu, preko ${code("&mut Vec<Vec<char>>")}.</li></ul>`],
      ["Gde se greši", `
        <ul><li><b>Dijagonala.</b> Polja koja se dodiruju uglom nisu susedna. Početni primer to pokazuje: gornja oblast je uglom uz oblast koja izlazi na ivicu, i ipak pada.</li>
        <li><b>Gledanje samo suseda.</b> O u sredini, okruženo sa četiri O, može biti opkoljeno ili ne; odlučuje cela oblast, a ne susedi.</li>
        <li><b>Rekurzija na velikoj tabli.</b> Jedna vijugava oblast od 20.000 polja znači 20.000 poziva jedan u drugom.</li></ul>`],
      ["Okreni pitanje", `
        <p>Teško je za svaku oblast pitati „dodiruje li negde ivicu“, jer se to zna tek kad se obiđe cela. Lakše je krenuti <b>od ivice</b>: sve što se sa ivice može dostići ostaje O. Sve ostalo je opkoljeno. Tri od četiri rešenja rade baš to, a razlikuju se po tome kako šire oznaku.</p>`],
    ],
  };

  /** Zajedničko za dubinu i širinu: kadrovi širenja od ivice. */
  function spread({ b }, { stack, startHl, popHl, pushHl, name }) {
    const g = copy(b), rows = g.length, cols = g[0].length, list = [], f = [];
    const put = (r, c) => { if (g[r][c] === "O") { g[r][c] = "S"; list.push([r, c]); return true; } return false; };
    const snap = (o) => f.push({ g: copy(g), list: list.map((p) => [...p]), ...o });
    if (stack) { for (let r = 0; r < rows; r++) { put(r, 0); put(r, cols - 1); } for (let c = 0; c < cols; c++) { put(0, c); put(rows - 1, c); } }
    else g.forEach((row, r) => row.forEach((_, c) => { if (onEdge(g, r, c)) put(r, c); }));
    snap({ fresh: list.length, hl: startHl, say: list.length ? `Sva O na ivici (${list.length}) postaju S, „sigurno“, i idu ${name === "stek" ? "na stek" : "u red"}. Polje se označava pri ulasku, pa nijedno ne uđe dvaput.` : `Na ivici nema nijednog O. Ništa nije sigurno, pa će sva O postati X.` });
    let first = true;
    while (list.length) {
      const [r, c] = stack ? list.pop() : list.shift(), added = [];
      for (const [x, y] of AROUND(r, c)) if (inside(g, x, y) && put(x, y)) added.push([x, y]);
      const look = AROUND(r, c).filter(([x, y]) => inside(g, x, y));
      snap({ at: [r, c], look, fresh: added.length, added, hl: [popHl, ...new Set(added.map(([x, y]) => pushHl(x - r, y - c)))], say: `${stack ? "Sa vrha steka" : "Sa početka reda"}: ${spot([r, c])}. ${added.length ? `${added.length === 1 ? "Sused" : "Susedi"} ${spots(added)} ${added.length === 1 ? "je O, postaje S i ulazi" : "su O, postaju S i ulaze"} ${stack ? "na stek" : "u red"}.` : "Nijedan sused nije neoznačeno O."}${first ? ` Polja van table se preskaču${stack ? "" : " jer get vraća None"}.` : ""}` });
      first = false;
    }
    const answer = flip(g);
    snap({ end: answer, answer, hl: ["*cell = if *cell == 'S' { 'O' } else { 'X' };"], say: `${name === "stek" ? "Stek" : "Red"} je prazan, sve dostižno sa ivice je S. Poslednji prolaz vraća S u O, a svako preostalo O pretvara u X.` });
    return f;
  }
  function spreadDraw(f, { b }, name) {
    const shown = f.end ? f.end.map((r) => [...r]) : f.g;
    return [...grid(shown, (r, c, v) => (f.end ? (b[r][c] === "O" && v === "X" ? "compare" : v === "O" ? "found" : "dim") : f.at && f.at[0] === r && f.at[1] === c ? "active" : has(f.added, r, c) ? "found" : has(f.look, r, c) ? "compare" : v === "S" ? "seen" : base(v))),
      ...(f.end ? [] : waiting(name, f.list, f.fresh))];
  }

  // ---------- 1. ponovljeni prolazi ----------
  const sweeps = {
    id: "prolazi", tab: "1. Ponovljeni prolazi", name: "Ponovljeni prolazi", file: "repeated_sweeps", title: "Prelazi tablu dok god se nešto menja", height: H,
    time: "O(m² · n²)", space: "O(1)",
    lead: "Bez steka i reda. Tabla se prelazi napred, pa nazad, i svako O pored sigurnog polja (ili ivice) postaje sigurno. Kad ceo krug ništa ne promeni, gotovo je.",
    pro: "Nikakva dodatna struktura, i najbrže kad je skoro sve O", con: "Svako skretanje vijugave oblasti traži nov krug: na zmiji od 200 × 200 desetine puta sporije",
    why: [["Prednost", "Čita tablu redom, kao i obično prepisivanje."], ["Mana", "Broj krugova zavisi od oblika oblasti, ne od broja polja."]],
    frames({ b }) {
      const g = copy(b), rows = g.length, cols = g[0].length, f = [];
      const safe = (r, c) => AROUND(r, c).some(([x, y]) => !inside(g, x, y) || g[x][y] === "S");
      const snap = (o) => f.push({ g: copy(g), ...o });
      snap({ hl: ["let mut changed = true;"], say: "Polje van table se računa kao sigurno. Zato O na ivici postaje S u prvom prolazu, bez posebnog slučaja." });
      let round = 0, changed = true;
      while (changed) {
        changed = false; round++;
        for (const back of [false, true]) {
          const marked = [];
          for (let k = 0; k < rows * cols; k++) {
            const q = back ? rows * cols - 1 - k : k, r = Math.floor(q / cols), c = q % cols;
            if (g[r][c] === "O" && safe(r, c)) { g[r][c] = "S"; marked.push([r, c]); changed = true; }
          }
          snap({ round, back, marked, hl: marked.length ? ["for back in [false, true] {", "board[r][c] = 'S';"] : ["for back in [false, true] {"], say: `Krug ${round}, prolaz ${back ? "nazad, odozdo nagore i zdesna nalevo" : "napred, odozgo nadole i sleva nadesno"}. ${marked.length ? `Postaju S: ${spots(marked)}.${round === 1 && !back ? " Oznaka se širi samo u smeru prolaza, pa se polje koje je upravo postalo S koristi odmah." : ""}` : "Ništa se nije promenilo."}` });
        }
        if (changed) snap({ round, again: true, hl: ["while changed {"], say: `U krugu ${round} je bilo promena, pa sledi još jedan. Krug bez ijedne promene je jedini dokaz da je gotovo.` });
      }
      snap({ round, hl: ["while changed {"], say: `Krug ${round} nije promenio ništa: sve što je povezano sa ivicom je S. Bilo je ${round} ${plural(round, "krug", "kruga", "krugova")}, dakle ${2 * round} prolaza kroz celu tablu.` });
      const answer = flip(g);
      snap({ end: answer, answer, hl: ["*cell = if *cell == 'S' { 'O' } else { 'X' };"], say: "Poslednji prolaz: S nazad u O, a preostala O u X." });
      return f;
    },
    draw(f, { b }) {
      const shown = f.end ? f.end.map((r) => [...r]) : f.g;
      return [...grid(shown, (r, c, v) => (f.end ? (b[r][c] === "O" && v === "X" ? "compare" : v === "O" ? "found" : "dim") : has(f.marked, r, c) ? "found" : v === "S" ? "seen" : base(v))),
        note("round", LY, f.end ? "" : `krug: ${f.round ?? 0}${f.back == null ? "" : f.back ? ", nazad" : ", napred"}`)];
    },
    article: [
      ["Ideja", `
        <p>Pravilo je lokalno: O je sigurno ako je pored sigurnog polja. Ako se pravilo primenjuje na svako polje dok god nešto menja, na kraju važi svuda. Nije potrebno pamtiti šta čeka na obradu.</p>
        <p>Prolaz napred koristi polje čim postane S, pa oznaka u jednom prolazu stigne daleko <b>nadole i udesno</b>. Nagore i ulevo ne može, za to je prolaz nazad.</p>`],
      ["Zašto je tačno", `
        <p>Polje postaje S samo pored S ili ivice, dakle samo ako je povezano sa ivicom. Obrnuto: ako je povezano, put do ivice postoji, i svaki krug pomeri oznaku po tom putu bar za jedno polje. Kad krug ne promeni ništa, nijedno O nema sigurnog suseda, pa nijedno više nije povezano.</p>`],
      ["Gde puca: zmija", `
        <p>Oblast koja vijuga, desno pa dole pa levo pa dole, traži po jedan prolaz za svaki pravac. Na tabli 200 × 200 takva staza ima oko sto skretanja, pa i oko sto krugova po 80.000 polja. U najgorem slučaju, spirali sa jednim poljem širine, krugova ima srazmerno broju polja.</p>
        <p>Pokreni primer „Zmija“: šest redova i već tri kruga.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m² · n²)</b> u najgorem slučaju: do m · n krugova po m · n polja. Na nasumičnoj tabli 200 × 200 je u merenju oko sto puta sporije od pretrage, jer krivudavih oblasti ima mnogo.</p>
        <p><b>Memorija, O(1).</b> Oznaka je u samoj tabli.</p>`],
      ["Kada je dobro", `
        <p>Kad je skoro cela tabla jedna velika oblast, prvi prolaz napred označi skoro sve, i to redom kojim je tabla u memoriji. Sledeća tri prolaza samo čitaju. Na tabli sve od O je to u merenju brže od pretrage na svakoj veličini, jer pretraga za svako polje radi i stek i četiri provere suseda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Prolaz nazad je isti kod sa okrenutim indeksima, ${code("rows - 1 - i")}. Verzija sa jednim rednim brojem polja i deljenjem (${code("k / cols")}, ${code("k % cols")}) je kraća, ali je u probnom merenju bila nekoliko puta sporija: deljenje je skuplje od celog ostatka koraka.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_none_or")} daje ${code("true")} kad polja nema, dakle van table, pa ivica ne traži poseban kod.</li></ul>`],
    ],
  };

  // ---------- 2. dubina ----------
  const dfs = {
    id: "dubina", tab: "2. Od ivice u dubinu", name: "Od ivice u dubinu", file: "border_dfs", title: "Sva O sa ivice na stek, pa širi", height: H, best: true, technique: ["Depth-first search", "Flood fill"],
    time: "O(m · n)", space: "O(m · n)",
    lead: "Sva O na ivici se označe i stave na sopstveni stek. Dok stek nije prazan, uzima se poslednje polje, a njegovi neoznačeni O susedi se označe i stave na stek.",
    pro: "Svako polje se obradi jednom, bez rekurzije i bez prekoračenja steka", con: "Stek ume da naraste do broja polja",
    why: [["Zašto je izabrano", "Linearno i u najgorem slučaju, i najbrže svuda osim na tabli koja je skoro sva O i na sasvim maloj tabli (5 × 5)."], ["Ključ", "Oznaka pri ulasku na stek, ne pri izlasku."]],
    frames: (input) => spread(input, { stack: true, startHl: ["board[r][c] = 'S';", "stack.push((r as u16, c as u16));"], popHl: "while let Some((r, c)) = stack.pop() {", pushHl: (dr, dc) => `put(board, &mut stack, ${dr ? `r ${dr < 0 ? "-" : "+"} 1, c` : `r, c ${dc < 0 ? "-" : "+"} 1`});`, name: "stek" }),
    draw: (f, input) => spreadDraw(f, input, "stek"),
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("popunjavanje-oblasti", "popunjavanje oblasti")} sa mnogo početaka: sva O na ivici su početna polja. Sve do čega se iz njih stigne je sigurno. Šta ostane O, opkoljeno je.</p>
        <p>Oznaka je privremeno slovo ${code("'S'")}, upisano u samu tablu. Poslednji prolaz ga vraća u ${code("'O'")}, a svako neoznačeno O pretvara u ${code("'X'")}. Tako jedan prolaz radi i jedno i drugo.</p>`],
      ["Zašto sopstveni stek, a ne rekurzija", `
        <p>${concept("pretraga-u-dubinu", "Pretraga u dubinu")} se najkraće piše rekurzijom. Ali zmija od 200 × 200 je oblast od oko 20.000 polja u jednom lancu, i rekurzija ide toliko duboko. Na niti sa stack-om od 2 MB, koliko Rust daje nitima koje sam pravi, to je preko granice. ${concept("stek", "Stek")} u ${code("Vec")} raste na heap-u, bez te granice.</p>`],
      ["Zašto je tačno", `
        <p>Polje ulazi na stek samo kao O koje je sused polja sa steka, dakle samo ako je povezano sa ivicom. A svako polje povezano sa ivicom ima put do nje; idući unazad po tom putu, svako polje na njemu u nekom trenutku bude skinuto sa steka i pogleda sledeće. Redosled obrade ne menja skup označenih polja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako polje uđe na stek najviše jednom i pogleda četiri suseda. Za 200 × 200 to je najviše 40.000 polja i 160.000 pogleda.</p>
        <p><b>Memorija, O(m · n)</b> za stek, u najgorem slučaju kad je sve O. Oznake ne troše ništa, jer su u tabli.</p>`],
      ["Zamke", `
        <ul><li><b>Oznaka pri izlasku.</b> Ako se polje označi tek kad se skine sa steka, isto polje uđe više puta, po jednom od svakog suseda.</li>
        <li><b>Uglovi.</b> Ugao pripada i redu i koloni, pa se pogleda dvaput. Drugi put je već S, i ništa se ne dešava.</li>
        <li><b>Jedan red ili jedna kolona.</b> Tada je ${code("cols - 1")} isto što i 0, i sve je ivica. Kod radi i tada.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Mesto je ${code("usize")}, pa ${code("r - 1")} za nulti red prekida program. Zato četiri suseda imaju četiri provere, ${code("r > 0")}, ${code("r + 1 < rows")} i tako dalje. Verzija sa nizom suseda i jednom proverom u petlji (kao u sceni 3) je kraća, ali je u probnom merenju bila oko 15 % sporija.</li>
        <li>Mesta na steku su dva ${code("u16")}, jer tabla ima najviše 200 redova. Upola manji stek je u probnom merenju na tabli sa samim O bio osetno brži.</li>
        <li>${concept("while-let", "while let")} skida sa steka dok ${code("pop")} ne vrati ${code("None")}.</li>
        <li>Pomoćna funkcija ${code("put")} je unutar ${code("solve")}, i prima tablu kao isečak ${code("&mut [Vec<char>]")}.</li></ul>`],
    ],
  };

  // ---------- 3. širina ----------
  const bfs = {
    id: "sirina", tab: "3. Od ivice u širinu", name: "Od ivice u širinu", file: "border_bfs", title: "Talas od ivice ka sredini", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Isto širenje od ivice, ali sa redom: uzima se najstarije polje, pa se oznaka širi u talasima, prvo susedi ivice, pa njihovi susedi.",
    pro: "Isto vreme kao dubina, a red je na tipičnoj tabli kraći od steka", con: "Sporije od steka u merenju: red je skuplji, a mesta u njemu veća",
    why: [["Prednost", "Daje i udaljenost od ivice, ako zatreba."], ["Mana", "Ovde ta udaljenost ne treba, pa je red samo skuplji stek."]],
    frames: (input) => spread(input, { stack: false, startHl: ["*cell = 'S';", "queue.push_back((r, c));"], popHl: "while let Some((r, c)) = queue.pop_front() {", pushHl: () => "queue.push_back((nr, nc));", name: "red" }),
    draw: (f, input) => spreadDraw(f, input, "red"),
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} sa svim O na ivici kao početkom. Polja se označavaju redom udaljenosti od ivice: prvo ivica, pa sve na jedan korak, pa na dva...</p>`],
      ["Zašto je isti rezultat", `
        <p>Pitanje je samo šta je dostižno, a ne kojim redom. Stek i red označe isti skup polja; razlikuje se samo kad koje polje dođe na red. Uporedi scene 2 i 3 na istoj tabli: krajnja tabla je ista, a put do nje drugačiji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Kao i kod dubine.</p>
        <p><b>Memorija, O(m · n)</b> u najgorem slučaju, ali red čuva samo jedan talas. Kod table pune O talas je jedan „prsten“ od nekoliko stotina polja, dok stek u dubini može da naraste do desetina hiljada.</p>`],
      ["Zašto ipak sporije", `
        <p>${concept("vecdeque", "VecDeque")} je kružni niz: svako uzimanje i dodavanje računa mesto po modulu kapaciteta. Ovde su mesta i ${code("usize")}, četiri puta veća od dva ${code("u16")} u steku, a granice se proveravaju preko ${code("get")} umesto prostim poređenjem. Na nasumičnoj tabli je razlika najveća, jer se red stalno puni i prazni.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("r.wrapping_sub(1)")} za nulti red daje ${code("usize::MAX")}, umesto da prekine program. Isto radi i ${concept("wrapping-add", "wrapping_add")}: preliv je ovde namera, a ne greška.</li>
        <li>${code("board.get(nr).and_then(|row| row.get(nc))")} vraća ${code("None")} i za ${code("usize::MAX")} i za red posle poslednjeg, pa je cela provera granica u jednom izrazu. Vidi ${concept("get", "get")}.</li>
        <li>Prvi prolaz ide kroz ${code("iter_mut().enumerate()")}, pa piše u polje bez ponovnog indeksiranja.</li></ul>`],
    ],
  };

  // ---------- 4. disjunktni skupovi ----------
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const groups = {
    id: "skupovi", tab: "4. Disjunktni skupovi", name: "Disjunktni skupovi", file: "union_find", title: "Spoji susedna O, a ivična i sa „ivicom“", height: H,
    time: "O(m · n · α(m · n))", space: "O(m · n)",
    lead: "Svako polje je čvor, i postoji još jedan, zamišljen čvor „ivica“. Susedna O se spoje, a O na ivici se spoji i sa njim. Opkoljeno je svako O koje nije u skupu ivice.",
    pro: "Jedan prolaz redom kroz tablu, bez steka i reda", con: "Obrađuje svako O i traži korene: na nasumičnoj tabli od 100 × 100 naviše više od deset puta sporije od pretrage",
    why: [["Prednost", "Radi i kad se tabla menja polje po polje, a pitanje postavlja posle svake izmene."], ["Mana", "Ovde se tabla ne menja, pa je to višak."]],
    frames({ b }) {
      const rows = b.length, cols = b[0].length, edge = rows * cols, parent = Array.from({ length: edge + 1 }, (_, i) => i), size = parent.map(() => 1), f = [];
      const root = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
      const join = (a, c) => { a = root(a); c = root(c); if (a === c) return false; const [big, small] = size[a] >= size[c] ? [a, c] : [c, a]; parent[small] = big; size[big] += size[small]; return true; };
      const snap = (o) => f.push({ parent: [...parent], ...o });
      snap({ hl: ["let mut parent: Vec<usize> = (0..=edge).collect();"], say: `Čvorova ima ${rows * cols + 1}: ${fields(rows * cols)} i „ivica“. Na početku je svaki sam svoj skup. Umesto O, u polju piše oznaka njegovog skupa: slovo, ili „iv“ za skup ivice.` });
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (b[r][c] !== "O") continue;
        const node = r * cols + c, hl = [], with_ = [], did = [];
        if (onEdge(b, r, c)) { join(node, edge); hl.push("join(&mut parent, &mut size, node, edge);"); did.push("sa ivicom, jer je na ivici"); }
        if (c + 1 < cols && b[r][c + 1] === "O") { const n = join(node, node + 1); hl.push("join(&mut parent, &mut size, node, node + 1);"); with_.push([r, c + 1]); did.push(`sa desnim susedom${n ? "" : " (već su zajedno)"}`); }
        if (r + 1 < rows && b[r + 1][c] === "O") { const n = join(node, node + cols); hl.push("join(&mut parent, &mut size, node, node + cols);"); with_.push([r + 1, c]); did.push(`sa donjim susedom${n ? "" : " (već su zajedno)"}`); }
        snap({ at: [r, c], with: with_, hl: hl.length ? hl : ["let node = r * cols + c;"], say: `${spot([r, c])}: ${did.length ? `spaja se ${did.join(", ")}.` : "nije na ivici, a desno i dole nema O. Ostaje kakvo je."}${f.length === 1 ? " Gleda se samo desno i dole; gornji i levi sused su to već uradili sa svoje strane." : ""}` });
      }
      const safe = root(edge);
      snap({ check: true, hl: ["let safe = root(&mut parent, edge);"], say: `Skup ivice ima ${fields(size[safe] - 1)} table. To su sigurna O, istaknuta zeleno.` });
      const answer = b.map((row, r) => row.map((v, c) => (v === "O" && root(r * cols + c) !== safe ? "X" : v)).join(""));
      snap({ end: answer, answer, hl: ["if *cell == 'O' && root(&mut parent, r * cols + c) != safe {"], say: "Svako O čiji koren nije koren ivice postaje X. Ovde nema posebne oznake u tabli: skup sam kaže šta je sigurno." });
      return f;
    },
    draw(f, { b }) {
      const rows = b.length, cols = b[0].length, edge = rows * cols;
      const rootOf = (x) => { while (f.parent[x] !== x) x = f.parent[x]; return x; };
      const safe = rootOf(edge), names = new Map();
      const tag = (r, c) => { const k = rootOf(r * cols + c); if (k === safe) return "iv"; if (!names.has(k)) names.set(k, LETTERS[names.size % 26]); return names.get(k); };
      const shown = f.end ? f.end.map((r) => [...r]) : b.map((row, r) => row.map((v, c) => (v === "O" ? tag(r, c) : v)));
      return [...grid(shown, (r, c, v) => (f.end ? (b[r][c] === "O" && v === "X" ? "compare" : v === "O" ? "found" : "dim") : f.at && f.at[0] === r && f.at[1] === c ? "active" : has(f.with, r, c) ? "compare" : b[r][c] === "O" && rootOf(r * cols + c) === safe ? (f.check ? "found" : "seen") : base(b[r][c]))),
        note("edge", LY + 20, f.end ? "" : `skup ivice (iv): ${fields(b.flat().filter((v, k) => v === "O" && rootOf(k) === safe).length)}`)];
    },
    article: [
      ["Ideja", `
        <p>${concept("disjunktni-skupovi", "Disjunktni skupovi")} dele polja u grupe. Dva susedna O idu u istu grupu. Da bi se znalo koja grupa dodiruje ivicu, uvodi se jedan čvor više, „ivica“, i svako O na ivici se spoji sa njim. Na kraju je pitanje za svako O samo: da li ima isti koren kao ivica.</p>`],
      ["Zašto samo desno i dole", `
        <p>Petlja ide red po red, sleva nadesno. Veza sa gornjim susedom je već napravljena kad je on gledao dole, a sa levim kad je on gledao desno. Svaka veza se tako napravi tačno jednom.</p>`],
      ["Zašto je tačno", `
        <p>Spaja se samo po vezi „susedna O“, i svaka takva veza se spoji. Zato su dva O u istoj grupi tačno kad su u istoj oblasti. Grupa u kojoj je čvor „ivica“ sadrži baš one oblasti koje imaju bar jedno polje na ivici.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · α(m · n)).</b> Najviše tri spajanja po polju i jedno traženje korena na kraju. α je za svaku tablu manja od 5.</p>
        <p><b>Memorija, O(m · n).</b> ${code("parent")} i ${code("size")}, po osam bajtova po polju svaki, dakle 640 KB za 200 × 200.</p>`],
      ["Zašto je u merenju sporije", `
        <p>Pretraga od ivice obiđe samo sigurna O, i to jednom. Ovde se obrađuje svako O, i svako spajanje traži dva korena. Kod nasumične table, gde je mnogo malih oblasti, razlika je najveća.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Polje (r, c) je čvor ${code("r * cols + c")}, a ivica je ${code("rows * cols")}, prvi broj posle svih polja. Zato ${code("(0..=edge)")} ima jedan čvor više.</li>
        <li>${code("root")} i ${code("join")} su funkcije unutar ${code("solve")}, i primaju nizove kao isečke.</li></ul>`],
    ],
  };

  LC.start({
    number: 130, title: "Surrounded Regions", difficulty: "Srednje", url: "https://leetcode.com/problems/surrounded-regions/",
    meta: {
      date: "2026-12-17", card: "povezane-oblasti", summary: "Sve oblasti O koje ne dodiruju ivicu table postaju X; tabla se menja na mestu.",
      topics: ["Grid traversal"],
      techniques: ["Union-Find", "In-place modification", "Flood fill", "Depth-first search", "Breadth-first search"],
      structures: ["Union-Find", "Matrix", "Stack", "VecDeque"],
      rust: ["get", "is_some_and and is_none_or", "while let", "wrapping_add"],
    },
    input: {
      fields: [{ id: "board", label: "board", size: 44 }],
      presets: [
        { label: "Dijagonala ne spaja", values: { board: "XXXXXX; XOOXOX; XXOXOO; XOXXXX; XOOXOX; XXOXXX" } },
        { label: "LeetCode 1", values: { board: "XXXX; XOOX; XXOX; XOXX" } },
        { label: "LeetCode 2", values: { board: "X" } },
        { label: "Zmija", values: { board: "XXXXXXXX; OOOOOOOX; XXXXXXOX; XOOOOOOX; XOXXXXXX; XXXXXXXX" } },
        { label: "Sve O", values: { board: "OOOOO; OOOOO; OOOOO; OOOOO" } },
        { label: "Prsten", values: { board: "XXXXXXX; XOOOOOX; XOXXXOX; XOXOXOX; XOOOOOX; XXXXXXX" } },
      ],
      parse(v) {
        const rows = v.board.toUpperCase().replace(/\]\s*,\s*\[/g, ";").replace(/[[\]"',]/g, "").split(/[;\n]/).map((r) => r.replace(/\s+/g, "")).filter(Boolean);
        if (!rows.length) throw new Error("board: potreban je bar jedan red.");
        for (const r of rows) if (!/^[XO]+$/.test(r)) throw new Error(`board: „${r}“ sme da ima samo X i O. Redovi se razdvajaju sa ;`);
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("board: svi redovi moraju da budu iste dužine.");
        if (rows.length > 6 || rows[0].length > 8) throw new Error("board: za prikaz treba najviše 6 redova i 8 kolona.");
        return { b: rows.map((r) => [...r]) };
      },
      random(rnd) { const k = (n) => Math.floor(rnd() * n), rows = 1 + k(6), cols = 1 + k(8), share = 0.3 + rnd() * 0.4; return { b: Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < share ? "O" : "X"))) }; },
      valid: ({ b }, v) => JSON.stringify(v) === JSON.stringify(solved(b)),
    },
    scenes: [task, sweeps, dfs, bfs, groups],
    compare: {
      nLabel: "stranica kvadratne table",
      race: [10, 30, 100, 200],
      layouts: [["random", "nasumična, pola O"], ["all_o", "sve O"], ["snake", "zmija od ivice"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Tabla n × n; svaki poziv dobija drugu tablu iz zalihe od osam, a kopiranje table se ne meri. Zadatak dozvoljava do 200 × 200.",
      verdictTitle: "Izabrano: od ivice u dubinu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const faster = (a, b) => (a / b < 1.2 ? `${num(Math.round((a / b - 1) * 100))} % brže` : `${x(a, b)} puta brže`);
        const r = at("random", 200), a = at("all_o", 200), s = at("snake", 200);
        const NAMES = { random: "nasumična", all_o: "sve O", snake: "zmija" }, OTHER = { repeated_sweeps: "prolazi", border_bfs: "širina", union_find: "skupovi" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((q) => { const b = Object.keys(OTHER).reduce((p, k) => (q[k] < q[p] ? k : p)); return q[b] < q.border_dfs * 0.97 ? [`${NAMES[l]} ${q.n} × ${q.n}: ${OTHER[b]} ${faster(q.border_dfs, q[b])}`] : []; }));
        return `<p>Linearno i u najgorem slučaju, bez rekurzije, i najbrže na svakoj tabli osim one koja je skoro sva O i sasvim male (5 × 5), gde ponovljeni prolazi stignu pre nego što se stek uopšte isplati. Za nasumičnu tablu 200 × 200 traje ${num(Math.round(r.border_dfs / 1000))} µs.</p>
        <ul><li><b>Zašto ne širina:</b> isto vreme u teoriji. U merenju je za nasumičnu tablu 200 × 200 ${x(r.border_bfs, r.border_dfs)} puta sporije: red je skuplji od steka, mesta u njemu su veća, a granice se proveravaju preko <code>get</code>.</li>
        <li><b>Zašto ne disjunktni skupovi:</b> obrađuju svako O, ne samo sigurna, i traže korene. Za nasumičnu tablu ${x(r.union_find, r.border_dfs)} puta sporije, za zmiju ${x(s.union_find, s.border_dfs)} puta.</li>
        <li><b>Zašto ne ponovljeni prolazi:</b> na zmiji 200 × 200 ${x(s.repeated_sweeps, s.border_dfs)} puta sporije, na nasumičnoj ${x(r.repeated_sweeps, r.border_dfs)} puta. Ali na tabli sa samim O su prolazi ${x(a.border_dfs, a.repeated_sweeps)} puta brži: cela tabla je jedna oblast, i prvi prolaz je označi redom kojim je u memoriji. Ostala tri prolaza samo čitaju. Izabrano je ipak dubina, jer prolazi u najgorem slučaju nisu linearni.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde više od 3 %."}</li></ul>`;
      },
      article: [
        ["Četiri načina da se nađe šta je povezano sa ivicom", `
          <table><thead><tr><th>rešenje</th><th>kako širi oznaku</th><th>šta obradi</th></tr></thead><tbody>
          <tr><td>ponovljeni prolazi</td><td>ceo prolaz, dok ima promena</td><td>celu tablu, mnogo puta</td></tr>
          <tr><td>dubina</td><td>stek</td><td>samo sigurna O, jednom</td></tr>
          <tr><td>širina</td><td>red</td><td>samo sigurna O, jednom</td></tr>
          <tr><td>disjunktni skupovi</td><td>spajanje grupa</td><td>svako O, jednom, plus koreni</td></tr></tbody></table>`],
        ["Zašto oblik table toliko menja sliku", `
          <p>Na tabli sa samim O sve je sigurno, i sva rešenja rade isto: obiđu sve. Tada prolazi, koji čitaju tablu redom, prestižu pretragu. Na nasumičnoj tabli sigurnih polja je malo, a krivudavih oblasti mnogo: pretraga obiđe samo sigurna, a prolazi ponavljaju krug za svako skretanje. Prebaci raspored iznad grafikona.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Tabla se ne menja, pitanje je jedno:</b> pretraga od ivice, sa sopstvenim stekom.</li>
          <li><b>Treba i udaljenost od ivice</b> (koliko je polje duboko u oblasti): širina.</li>
          <li><b>Polja se otvaraju jedno po jedno</b>, a posle svakog se pita šta je povezano sa ivicom: disjunktni skupovi. Pretraga bi se ponavljala iz početka.</li>
          <li><b>Nema memorije ni za stek</b>, a oblasti su ravne: prolazi.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0079_word_search/index.html"><b>Word Search (79)</b></a>: pretraga u dubinu po istoj vrsti table, ali sa vraćanjem unazad.</li>
          <li><a href="../leetcode_0128_longest_consecutive/index.html"><b>Longest Consecutive Sequence (128)</b></a>: disjunktni skupovi nad brojevima.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzivna pretraga u dubinu.</b> Isti postupak kao scena 2, ali na zmiji od 200 × 200 ide oko 20.000 poziva duboko, što na niti sa stack-om od 2 MB lako prepuni stack.</li>
          <li><b>Oblast po oblast.</b> Od svakog neobiđenog O obiđi njegovu oblast, zapamti da li dodiruje ivicu, pa je oboji. Isto vreme kao pretraga od ivice, ali pamti celu oblast dok ne zna odgovor.</li>
          <li><b>Niz oznaka umesto slova S.</b> Ne dira tablu do kraja, ali troši još jedno polje po polju, a ništa ne dobija.</li></ul>`],
      ],
    },
  });
})();
