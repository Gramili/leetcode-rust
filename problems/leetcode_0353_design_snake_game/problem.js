// Design Snake Game: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_W = 7, MAX_H = 5, MAX_FOOD = 6, MAX_MOVES = 14;
  const GO = { U: [-1, 0, "gore"], D: [1, 0, "dole"], L: [0, -1, "levo"], R: [0, 1, "desno"] };
  const spot = (p) => `(${p.join(", ")})`.replace("-", "−");
  const same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
  const has = (list, p) => list.some((q) => same(p, q));

  // ---------- račun ----------
  /** Svi potezi: gde glava staje, da li je tu hrana, ko odlazi i šta se vraća. */
  function play({ w, h, food, moves }) {
    const steps = [];
    let body = [[0, 0]], score = 0;
    for (const dir of moves) {
      const head = [body[0][0] + GO[dir][0], body[0][1] + GO[dir][1]], before = body, had = score;
      const out = head[0] < 0 || head[0] >= h || head[1] < 0 || head[1] >= w;
      const eats = !out && score < food.length && same(food[score], head);
      if (eats) score++;
      const tail = out || eats ? null : body.at(-1), rest = tail ? body.slice(0, -1) : body, hit = !out && has(rest, head);
      if (!out && !hit) body = [head, ...rest];
      steps.push({ dir, head, before, had, out, eats, tail, rest, hit, body, score, res: out || hit ? -1 : score });
      if (out || hit) break;
    }
    return steps;
  }
  /** Hrana ne sme da se pojavi na zmiji; to zadatak garantuje. */
  const badFood = (input) => {
    if (input.food.length && same(input.food[0], [0, 0])) return 0;
    for (const s of play(input)) if (s.eats && !s.hit && s.score < input.food.length && has(s.body, input.food[s.score])) return s.score;
    return -1;
  };

  // ---------- crtanje ----------
  const HEIGHT = 366, BX = 50, BY = 50, P = 48, S = 44, X = 424;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  /** Tabla: broj u polju je redosled od glave, „+1“ je hrana, a „?“ polje na koje glava ide. */
  function board(f, { w, h, food }) {
    const out = [...range(w).map((c) => label("c" + c, BX + c * P + S / 2, BY - 10, c, { anchor: "middle" })), ...range(h).map((r) => label("r" + r, BX - 12, BY + r * P + S / 2 + 5, r, { anchor: "end" }))];
    for (const r of range(h)) for (const c of range(w)) {
      const p = [r, c], at = f.body.findIndex((q) => same(p, q)), goal = f.goal && same(f.goal, p), left = f.leaving && same(f.leaving, p), meal = f.score < food.length && same(food[f.score], p);
      const text = goal ? (left ? "rep?" : meal ? "+1" : "?") : left ? "rep" : at >= 0 ? at + 1 : meal ? "+1" : "";
      const state = goal ? "compare" : left ? "ghost" : at === 0 ? "active" : at > 0 ? "seen" : meal ? "found" : "ghost";
      out.push(mark.cell(`b${r}_${c}`, BX + c * P, BY + r * P, S, S, text, { size: text === "rep" || text === "rep?" ? 13 : 18, state }));
    }
    return out;
  }
  const panel = (f) => [label("p0", X, 26, f.lines[0]), mark.text("p1", X, 54, f.lines[1], { cls: "strong", size: 17 }), mark.text("p2", X, 82, f.lines[2], { size: 15 })];
  const list = (key, y, name, cells, look) => [label(key + "l", X, y, name), ...cells.map((p) => mark.cell(`${key}${p[0]}_${p[1]}`, X + p.at * 44, y + 10, 40, 32, `${p[0]},${p[1]}`, { size: 14, state: look(p) }))];
  const queueRow = (f) => list("q", 118, "body: glava je levo, rep desno", f.body.map((p, i) => Object.assign([...p], { at: i })), (p) => (f.hitAt === p.at ? "compare" : p.at === 0 && !f.goal ? "active" : f.leaving && same(f.leaving, p) ? "ghost" : "seen"));
  const drawTask = (f, input) => [...board(f, input), ...panel(f)];
  const drawQueue = (f, input) => [...drawTask(f, input), ...queueRow(f), label("n", X, 206, f.note ?? "")];

  // ---------- kadrovi zajednički svim rešenjima ----------
  const call = (s) => `make_a_move("${s.dir}")`;
  const nth = (i, input) => `potez ${i + 1} od ${input.moves.length}`;
  /** Prvi deo poteza: kuda ide glava i šta biva sa repom. */
  function going(s, told) {
    const to = `Glava ide ${GO[s.dir][2]}, na ${spot(s.head)}.`;
    if (s.eats) return `${to} Tu je hrana, pa rep ostaje gde jeste, i zmija je duža za jedno polje.${told.eat ? "" : " Rast se ne vidi na glavi, nego na repu: on ovaj put ne odlazi."}`;
    if (same(s.tail, s.head) && s.before.length > 1) return `${to} <b>To je polje na kom je rep.</b> ${told.tail ? "I ovaj put on odlazi, pa je slobodno." : "Ali rep odlazi u istom potezu, pa je polje slobodno pre nego što glava stigne. Zato se rep skida pre provere, a ne posle nje."}`;
    return `${to} Hrane tu nema, pa rep odlazi sa ${spot(s.tail)}.${told.go ? "" : " Ostala polja se ne pomeraju: menjaju se samo dva kraja."}`;
  }
  const remember = (s, told) => { if (s.eats) told.eat = true; else { told.go = true; if (same(s.tail, s.head)) told.tail = true; } };
  const finish = (steps) => { const s = steps.at(-1); return s.out ? "Igra je završena izlaskom sa table." : s.hit ? "Igra je završena sudarom sa telom." : `Potezi su potrošeni, a zmija je i dalje cela, dužine ${s.body.length}.`; };
  const resultList = (steps) => { const t = steps.map((s) => s.res); return t.length > 10 ? `… ${t.slice(-9).join(" ")}` : t.join(" "); };
  /** Kadrovi rešenja: `mine(step)` dodaje stanje pomoćne strukture i tekst drugog dela. */
  function solve(input, { start, after, end }) {
    const steps = play(input), told = {}, f = [];
    f.push({ body: [[0, 0]], score: 0, lines: ["SnakeGame::new", `tabla ${input.w} × ${input.h}`, `hrane: ${input.food.length}`], ...start });
    steps.forEach((s, i) => {
      const lines = [nth(i, input), call(s)];
      if (s.out) { f.push({ body: s.before, score: s.had, lines: [...lines, "→ −1"], hl: ["if row < 0 || row == self.height || col < 0 || col == self.width {"], say: `Glava bi stala na ${spot(s.head)}, a to polje ne postoji. Vraća se −1, pre nego što se bilo šta drugo pogleda.` }); return; }
      f.push({ body: s.before, leaving: s.tail, goal: s.head, score: s.had, taken: s.before, lines: [...lines, "…"], hl: s.eats ? ["self.score += 1;"] : [start.drop], say: going(s, told) });
      remember(s, told);
      f.push({ body: s.hit ? s.rest : s.body, goal: s.hit ? s.head : null, hitAt: s.hit ? s.rest.findIndex((p) => same(p, s.head)) : null, score: s.score, lines: [...lines, `→ ${s.res < 0 ? "−1" : s.res}`], ...after(s, told) });
    });
    const s = steps.at(-1);
    f.push({ body: s.out ? s.before : s.hit ? s.rest : s.body, score: s.out ? s.had : s.score, lines: ["vraćeno redom", resultList(steps).replace("-1", "−1"), "kraj"], answer: steps.map((t) => t.res), hl: ["pub fn make_a_move"], ...end(steps) });
    return f;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Glava ide napred, a rep za njom", height: HEIGHT,
    lead: "Zmija je niz susednih polja na tabli. Svaki potez pomeri glavu za jedno polje, i vraća koliko je hrane do sada pojedeno, ili <code>−1</code> kad je igra gotova.",
    frames(input) {
      const steps = play(input), told = {}, f = [{ body: [[0, 0]], score: 0, lines: ["početak", `tabla ${input.w} × ${input.h}`, "dužina 1"], say: `Zmija kreće iz gornjeg levog ugla i zauzima samo jedno polje. Brojevi na njoj idu od glave, i ona je uvek 1.${input.food.length ? " Polje sa +1 je hrana. Sledeća se pojavi tek kad se ova pojede." : ""}` }];
      steps.forEach((s, i) => {
        const lines = [nth(i, input), call(s), `→ ${s.res < 0 ? "−1" : s.res}`];
        const say = s.out ? `Glava bi izašla sa table. Rezultat je −1, i igra je gotova.`
          : s.hit ? `Glava bi stala na ${spot(s.head)}, a tu je telo, i to deo koji u ovom potezu ne odlazi. Rezultat je −1.`
          : s.eats ? `Na ${spot(s.head)} je hrana. Rezultat je ${s.res}, a dužina ${s.body.length}.${told.eat ? "" : " Glava je otišla dalje, a rep je ostao, i tako zmija poraste."}`
          : same(s.tail, s.head) && s.before.length > 1 ? `Glava staje na ${spot(s.head)}, gde je do malopre bio rep. ${told.tail ? "I to je dozvoljeno." : "<b>To nije sudar</b>, jer rep u istom potezu odlazi."} Rezultat je ${s.res}.`
          : `Glava je na ${spot(s.head)}, a rep je napustio ${spot(s.tail)}. Rezultat je ${s.res}.`;
        remember(s, told);
        f.push({ body: s.out ? s.before : s.hit ? s.rest : s.body, goal: s.hit ? s.head : null, score: s.score, lines, say });
      });
      const s = steps.at(-1);
      f.push({ body: s.out ? s.before : s.hit ? s.rest : s.body, score: s.score, answer: steps.map((t) => t.res), lines: ["vraćeno redom", resultList(steps).replace("-1", "−1"), "kraj"], say: `${finish(steps)} Pri svakom potezu su se menjala najviše dva polja. Teško pitanje je samo jedno: <b>da li je polje ispred glave zauzeto</b>.` });
      return f;
    },
    draw: drawTask,
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa dobija širinu i visinu table i spisak mesta na kojima će se pojavljivati hrana. Zatim prima smerove, jedan po jedan: U gore, D dole, L levo, R desno. Posle svakog odmah odgovara:</p>
        <pre>SnakeGame(3, 2, hrana: (1,2), (0,1))
R -> 0    D -> 0    R -> 1    pojedena prva
U -> 1    L -> 2    U -> -1   izlazak sa table</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabla je do 10.000 × 10.000, dakle do 100 miliona polja.</li>
        <li>Hrane je najviše 50, pa zmija nikad nije duža od 51.</li>
        <li>Poteza je najviše 10.000.</li>
        <li>Hrana se nikad ne pojavi na polju na kom je zmija.</li></ul>
        <p>Odnos ovih brojeva je važan: tabla je ogromna, a zmija kratka. Zato je pitanje da li uopšte vredi praviti tabelu za sva polja.</p>`],
      ["Zašto je zmija red", `
        <p>Kad se zmija pomeri, izgleda kao da su se pomerila sva polja. U stvari su ona u sredini ista kao pre: dodato je jedno na početku i skinuto jedno sa kraja. Dodavanje na jednom kraju i skidanje na drugom je baš ono što radi ${concept("red", "red")}.</p>`],
      ["Zamka: rep odlazi pre provere", `
        <p>Glava sme da stane na polje koje rep napušta u istom potezu. Zmija dužine 4 zato može u nedogled da kruži po kvadratu 2 × 2. Rešenje koje prvo proveri sudar, pa tek onda skine rep, javilo bi kraj igre jedan potez prerano, i to samo u ovom slučaju. Takva greška se lako ne primeti.</p>
        <p>Kad se jede, rep ne odlazi, pa ovog izuzetka nema. Ali tada nije ni potreban: hrana nikad nije na zmiji.</p>`],
      ["Zamka: širina i visina", `<p>Konstruktor prima prvo širinu, pa visinu, a hrana je zapisana kao red, pa kolona. Red se poredi sa visinom, a kolona sa širinom. Na kvadratnoj tabli se zamena ne vidi.</p>`],
      ["Naziv funkcije", `<p>U većini jezika se funkcija zove ${code("move")}. U Rustu je to rezervisana reč, pa je ovde ${code("make_a_move")}, isto kao u zadatku ${problem("0348", "design_tic_tac_toe", "zadatak", "Design Tic-Tac-Toe")}. Šta se vraća posle prvog −1, zadatak ne kaže, pa stranica tu staje.</p>`],
    ],
  };

  // ---------- 1. prolaz kroz red ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz kroz red", name: "Prolaz kroz red", file: "scan_queue", technique: ["Simulation"], title: "Uporedi glavu sa svakim poljem zmije", height: HEIGHT,
    time: "O(k)", space: "O(k)",
    lead: "Pamti se samo red polja. Da li je novo polje zauzeto, saznaje se poređenjem sa svima u redu, a njih je k, kolika je zmija.",
    pro: "Jedna struktura, bez ičega što bi moralo da se slaže sa njom; za kratku zmiju je i brzo", con: "Što je zmija duža, svaki potez traje duže",
    why: [["Prednost", "Dok je zmija kratka, prolaz kroz nekoliko susednih brojeva je brži od heširanja."], ["Mana", "Posao raste sa dužinom, i u svakom potezu se skoro ista polja porede ponovo."]],
    frames(input) {
      let sum = 0;
      return solve(input, {
        start: { hl: ["body: VecDeque::from([(0, 0)]),"], drop: "self.body.pop_back();", note: "", say: "Cela zmija je jedan red. Na početku je u njemu samo polje (0, 0), i ono je i glava i rep." },
        after(s, told) {
          const n = s.hit ? s.rest.findIndex((p) => same(p, s.head)) + 1 : s.rest.length;
          sum += n;
          const say = s.hit ? `Polje ${spot(s.head)} je nađeno u redu, na ${n}. mestu. Rep je već skinut, dakle to je pravi sudar. Vraća se −1.`
            : told.scan ? `${n ? `Poređenja: ${n}. Polje je slobodno` : "Red je prazan, pa je polje slobodno"}, i postaje nova glava.`
            : `${n ? `Novo polje se poredi sa svakim od preostalih, ukupno ${n}.` : "Posle odlaska repa red je prazan, pa nema sa čim da se poredi."} Nema ga, pa ide na početak reda.`;
          told.scan = true;
          return { note: `poređenja: ${n}, ukupno ${sum}`, hl: s.hit ? ["if self.body.contains(&(row, col)) {"] : ["if self.body.contains(&(row, col)) {", "self.body.push_front((row, col));"], say };
        },
        end: (steps) => ({ note: `ukupno poređenja: ${sum}`, say: `${finish(steps)} Ukupno poređenja: ${sum}. Kod zmije od 51 polja bi ih bilo oko 50 u svakom potezu.` }),
      });
    },
    draw: drawQueue,
    article: [
      ["Ideja", `<p>Zmija je ${concept("vecdeque", "VecDeque")} parova (red, kolona). Potez se izvršava onim redom kojim se i priča: izračunaj novo polje, vidi da li je na tabli, skini rep ako se ne jede, proveri sudar, dodaj glavu. To je ${concept("simulacija", "simulacija")} bez ijedne dodatne strukture.</p>`],
      ["Zašto je tačno", `<p>Pre poteza su u redu tačno polja zmije. Posle skidanja repa su to polja koja će i posle poteza biti zauzeta. Ako novo polje nije među njima, sudara nema, a dodavanjem glave red opet opisuje celu zmiju.</p>`],
      ["Gde je u spisku sledeća hrana", `<p>Broj pojedenih je i mesto sledeće hrane: posle tri pojedene, na redu je ona sa indeksom 3. Zato nije potreban poseban brojač. ${code("food.get(score)")} vraća ${code("None")} kad je sva hrana potrošena, i zmija tada samo ide dalje, bez rasta.</p>`],
      ["Složenost", `<p><b>Vreme, O(k)</b> po potezu, gde je k dužina zmije. Uz najviše 50 komada hrane je to do 50 poređenja, a za 10.000 poteza najviše pola miliona. <b>Memorija, O(k)</b>: par od 8 bajtova za svako polje, manje od pola kilobajta.</p>`],
      ["Zašto nije sporije nego što izgleda", `<p>Polja stoje jedno do drugog u memoriji, a poređenje dva para je nekoliko naredbi. Zato kratka zmija ovde prolazi brže nego kroz ${concept("hes-tabela", "heš tabelu")}, koja za svaki potez mora da izračuna dva heša, za rep i za glavu. Od koje dužine se to okreće, vidi se u poređenju.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("contains")} postoji i na ${code("VecDeque")}, a parovi se porede sa ${code("==")} bez ikakvog dodatnog koda.</li><li>${code("is_some_and")} spaja dva pitanja: ima li još hrane, i da li je baš ovde. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and")}.</li><li>Smer stiže kao ${code("String")}, a ${code("match")} radi nad ${code("&str")}, pa ide ${code("direction.as_str()")}.</li></ul>`],
    ],
  };

  // ---------- 2. heš skup ----------
  const mixed = (p) => (p[0] * 5 + p[1] * 3) % 11;
  const setRow = (cells, hot, bad) => list("s", 198, "taken: ista polja, bez redosleda", [...cells].sort((a, b) => mixed(a) - mixed(b) || a[0] - b[0] || a[1] - b[1]).map((p, i) => Object.assign([...p], { at: i })), (p) => (hot && same(p, hot) ? (bad ? "compare" : "active") : "seen"));
  const hashed = {
    id: "hes_skup", tab: "2. Red i heš skup", name: "Red i heš skup", file: "hash_set", best: true, technique: ["Hash table", "Simulation"], title: "Red zna redosled, a skup zna da li je zauzeto", height: HEIGHT,
    time: "O(1)", space: "O(k)",
    lead: "Uz red stoji i skup istih polja. Red kaže ko je rep, a skup u jednom koraku kaže da li je polje zauzeto.",
    pro: "Potez traje isto za svaku dužinu, a memorija zavisi samo od zmije, ne od table", con: "Dve strukture moraju stalno da se slažu; za sasvim kratku zmiju heširanje košta više od prolaza",
    why: [["Zašto ovo", "Jedino ima i O(1) po potezu i memoriju koja ne zavisi od veličine table."], ["Ključ", "Red i skup drže ista polja, a svaki odgovara na svoje pitanje."]],
    frames(input) {
      let changes = 0;
      return solve(input, {
        start: { set: [[0, 0]], hl: ["let taken = HashSet::from_iter([0]);", "body: VecDeque::from([(0, 0)]),"], drop: "self.taken.remove(&self.cell(tail));", say: "Polje (0, 0) je upisano na oba mesta: u red i u skup. Od sada svaka promena mora da ide u oba." },
        after(s, told) {
          changes += s.eats ? 1 : 2;
          const say = s.hit ? `Upis polja ${spot(s.head)} u skup vraća ${code("false")}: ono je već tu. Rep je izbačen pre toga, dakle to je pravi sudar, i vraća se −1.`
            : !s.eats && same(s.tail, s.head) && s.before.length > 1 && !told.order ? `Isto polje je prvo izbačeno, pa ponovo upisano. Obrnutim redom bi upis vratio ${code("false")}, i igra bi se završila bez sudara.`
            : told.set ? `Upis ${spot(s.head)} u skup je uspeo, pa polje ide i na početak reda.`
            : `${code("insert")} radi dva posla odjednom: upiše polje i kaže da li je bilo novo. Ovde jeste, pa je put slobodan, i polje ide i na početak reda.`;
          if (!s.eats && same(s.tail, s.head)) told.order = true;
          told.set = true;
          return { set: s.hit ? s.rest : s.body, fresh: s.head, hit: s.hit, hl: s.hit ? ["if !self.taken.insert(self.cell((row, col))) {"] : ["if !self.taken.insert(self.cell((row, col))) {", "self.body.push_front((row, col));"], say };
        },
        end: (steps) => ({ set: steps.at(-1).out ? steps.at(-1).before : steps.at(-1).hit ? steps.at(-1).rest : steps.at(-1).body, say: `${finish(steps)} Svaki potez je u skupu uradio najviše dve stvari: izbacio rep i upisao glavu. Tako bi bilo i da zmija ima hiljadu polja.` }),
      });
    },
    draw(f, input) { return [...drawTask(f, input), ...queueRow(f), ...setRow(f.set ?? (f.leaving ? f.body.slice(0, -1) : f.body), f.fresh, f.hit)]; },
    article: [
      ["Ideja", `<p>Dva pitanja traže dve strukture. „Ko je sledeći na odlasku?“ je pitanje o redosledu, i na njega odgovara red. „Da li je ovo polje zauzeto?“ je pitanje o pripadnosti, i na njega odgovara ${concept("hashset", "HashSet")}. Isti par se sreće i u kešu ograničene veličine, vidi ${problem("0146", "lru_cache", "lista", "LRU Cache")}.</p>`],
      ["Zašto je tačno", `<p>Posle svakog poteza važi: u skupu su tačno polja iz reda. Rep se skida iz oba, a glava dodaje u oba. Pošto se zmija nikad ne preklapa, nijedno polje nije u redu dvaput, pa izbacivanje repa iz skupa ne može da izbriše polje koje je i dalje zauzeto.</p>`],
      ["Zamka: redosled brisanja i upisa", `<p>Kad glava staje na polje repa, skup za kratko mora da ostane bez njega. Ako se prvo upiše glava, upis kaže da je polje zauzeto. Ako se ta poruka preskoči, pa se zatim izbriše rep, sa njim nestane i upravo upisana glava, i zmija kasnije može da prođe kroz samu sebe.</p>`],
      ["Sopstveni heš", `<p>Podrazumevani heš u Rustu štiti od namerno podmetnutih ključeva, i zato je sporiji. Ovde ključeve pravi sama igra, pa je dovoljno jedno množenje. Polje se zato pamti kao jedan broj, ${code("red · širina + kolona")}, a ne kao par. Vidi ${concept("hasher-i-buildhasherdefault", "Hasher i BuildHasherDefault")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po potezu u proseku: jedno brisanje i jedan upis. <b>Memorija, O(k)</b> za red i skup. Za najdužu dozvoljenu zmiju, 51 polje, to je oko jedan kilobajt, na tabli bilo koje veličine.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("insert")} vraća ${code("bool")}, pa ne treba prvo ${code("contains")}, a onda ${code("insert")}. Heš se tako računa jednom.</li><li>${code("else if let Some(tail)")} skida rep i odmah ga imenuje, bez ${code("unwrap")}.</li><li>Broj polja je najviše 99.999.999, pa staje i u ${code("i32")} i u ${code("u32")}.</li></ul>`],
    ],
  };

  // ---------- 3. tabela ----------
  const bits = {
    id: "tabela", tab: "3. Tabela zauzetosti", name: "Red i tabela bitova", file: "bit_table", technique: ["Direct addressing", "Bit packing", "Simulation"], title: "Po jedan bit za svako polje table", height: HEIGHT,
    time: "O(1)", space: "O(m · n)",
    lead: "Umesto skupa stoji tabela veličine table: 1 je zauzeto, 0 slobodno. Broj polja je odmah i mesto u tabeli, pa heš nije potreban.",
    pro: "Na maloj tabli najbrže čim zmija ima nekoliko polja: čitanje i upis jednog bita, bez heširanja", con: "Na najvećoj tabli 12,5 MB za zmiju od najviše 51 polja, i to se plaća pri svakoj novoj igri",
    why: [["Prednost", "O(1) je ovde stvarno u svakom potezu, a ne samo u proseku."], ["Mana", "Memorija zavisi od table, iako se koristi samo nekoliko polja."]],
    frames(input) {
      const cells = input.w * input.h;
      return solve(input, {
        start: { set: [[0, 0]], hl: ["let mut taken = vec![0; cells.div_ceil(64)];", "taken[0] = 1;"], drop: "self.taken[word] &= !bit;", say: `Tabela ima ${cells} ${plural(cells, "bit", "bita", "bitova")}, po jedan za svako polje, a u kodu ${cells <= 64 ? "svi staju u jedan broj od 64 bita" : "su u brojevima od 64 bita"}. Jedinica je samo na (0, 0).` },
        after(s, told) {
          const at = s.head[0] * input.w + s.head[1];
          const say = s.hit ? `Bit polja ${spot(s.head)} je 1: zauzeto. Rep je već obrisan, pa je to pravi sudar. Vraća se −1.`
            : told.bit ? `Bit ${at} je 0, pa postaje 1.`
            : `Polje ${spot(s.head)} ima broj ${s.head[0]} · ${input.w} + ${s.head[1]} = ${at}. Bit ${at} je 0, dakle slobodno je, i odmah postaje 1. Ništa se ne traži: broj polja je mesto u tabeli.`;
          told.bit = true;
          return { set: s.hit ? s.rest : s.body, fresh: s.head, hit: s.hit, hl: s.hit ? ["if self.taken[word] & bit != 0 {"] : ["self.taken[word] |= bit;", "self.body.push_front((row, col));"], say };
        },
        end: (steps) => ({ set: steps.at(-1).out ? steps.at(-1).before : steps.at(-1).hit ? steps.at(-1).rest : steps.at(-1).body, say: `${finish(steps)} Tabela je sve vreme imala ${cells} ${plural(cells, "bit", "bita", "bitova")}. Na tabli 10.000 × 10.000 bi ih bilo 100 miliona, i kad je zmija dužine 1.` }),
      });
    },
    draw(f, input) {
      const set = f.set ?? (f.leaving ? f.body.slice(0, -1) : f.body);
      return [...drawTask(f, input), ...queueRow(f), label("tl", X, 198, "taken: jedan bit za svako polje"),
        ...range(input.h).flatMap((r) => range(input.w).map((c) => { const on = has(set, [r, c]), hot = f.fresh && same(f.fresh, [r, c]); return mark.cell(`t${r}_${c}`, X + c * 30, 208 + r * 30, 27, 27, on ? 1 : 0, { size: 14, state: hot ? (f.hit ? "compare" : "active") : on ? "seen" : "ghost" }); }))];
    },
    article: [
      ["Ideja", `<p>Polja table su unapred poznata i mogu da se numerišu, red po red. Tada broj polja može da bude mesto u nizu, i to je ${concept("direktno-adresiranje", "direktno adresiranje")}: heš tabela bez heša i bez sudara ključeva. Za odgovor „da ili ne“ dovoljan je jedan bit, vidi ${concept("pakovanje-u-bite", "pakovanje u bite")}.</p>`],
      ["Zašto je tačno", `<p>Bit polja je 1 tačno dok je polje u redu. Rep se briše maskom u kojoj je samo njegov bit nula, a glava se upisuje maskom u kojoj je samo njen bit jedan, pa susedna polja u istom broju ostaju ista.</p>`],
      ["Zamka: granice pre računanja", `<p>Broj polja se računa kao ${code("red · širina + kolona")}. Kolona −1 u redu 2 bi dala poslednje polje reda 1, a to je ispravan broj. Program tada ne bi pao, nego bi pogledao pogrešno polje. Zato provera granica mora da bude prva.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po potezu, bez izuzetka. <b>Memorija, O(m · n)</b>: na najvećoj tabli 100 miliona bitova je 12,5 MB. Sa po jednim bajtom za polje bilo bi 100 MB.</p>`],
      ["Šta se plaća pri pravljenju", `<p>Tabela mora da krene od samih nula. Na velikoj tabli je to posao za sebe, i radi se jednom po igri, ma koliko poteza bilo. U merenju je podeljen na 10.000 poteza, i opet je veći deo vremena. Ko odigra samo nekoliko poteza, platio bi ga skoro ceo za svaki od njih.</p>`],
      ["Kada je ovo dobar izbor", `<p>Kad je tabla mala, ili kad zmija može da je ispuni. Tada skup i tabela pamte sličan broj polja, a tabela je manja i brža. Vidi i stranicu ${`<a href="../../data_structures/bitset/index.html">Bitset</a>`}.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("div_ceil(64)")} zaokružuje naviše, da i poslednjih nekoliko polja dobije svoj broj.</li><li>${code("1 << (cell % 64)")} je maska, a njen tip, ${code("u64")}, dolazi iz povratnog tipa funkcije ${code("spot")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 353, title: "Design Snake Game", difficulty: "Srednje", url: "https://leetcode.com/problems/design-snake-game/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: igra na tabli, a ono što je opšte (red za redosled i skup za pitanje da li je nešto unutra) je običan par gotovih struktura",
      summary: "Zmija se kreće po tabli i raste kad pojede hranu: posle svakog poteza vrati rezultat ili −1 za kraj.",
      topics: ["Array", "Hash table", "Matrix", "Queue"],
      techniques: ["Bit packing", "Direct addressing", "Hash table", "Simulation"],
      structures: ["Bitmask", "HashSet", "Vec", "VecDeque"],
      rust: ["Bit shifts", "Hasher and BuildHasherDefault", "if let", "impl and methods", "is_some_and and is_none_or", "match"],
    },
    input: {
      fields: [{ id: "w", label: "širina", size: 3 }, { id: "h", label: "visina", size: 3 }, { id: "food", label: "hrana (red i kolona)", size: 18 }, { id: "moves", label: "potezi", size: 16 }],
      presets: [
        { label: "Glava staje na polje repa", values: { w: "4", h: "3", food: "01 11 10 02", moves: "RDLURRDLU" } },
        { label: "LeetCode primer", values: { w: "3", h: "2", food: "12 01", moves: "RDRULU" } },
        { label: "Dužina 4 u krug", values: { w: "3", h: "3", food: "01 11 10", moves: "RDLURDLURD" } },
        { label: "Okret u mestu", values: { w: "5", h: "2", food: "01 02", moves: "RLRRL" } },
        { label: "Bez hrane, napred i nazad", values: { w: "5", h: "1", food: "", moves: "RRLLR" } },
        { label: "Duga zmija, bez sudara", values: { w: "6", h: "4", food: "01 02 03 13 23 22", moves: "RRRDDLLUULDD" } },
      ],
      parse(q) {
        const w = Number(q.w), h = Number(q.h), moves = q.moves.toUpperCase().replace(/[\s,"]/g, "");
        if (!Number.isInteger(w) || w < 1 || w > MAX_W) throw new Error(`širina: za prikaz od 1 do ${MAX_W}.`);
        if (!Number.isInteger(h) || h < 1 || h > MAX_H) throw new Error(`visina: za prikaz od 1 do ${MAX_H}.`);
        const food = q.food.split(/[\s;]+/).filter(Boolean).map((t) => {
          const m = /^(\d),?(\d)$/.exec(t);
          if (!m || +m[1] >= h || +m[2] >= w) throw new Error(`hrana: „${LC.esc(t)}“ nije polje ove table. Piše se red pa kolona, na primer 02.`);
          return [+m[1], +m[2]];
        });
        if (food.length > MAX_FOOD) throw new Error(`hrana: za prikaz najviše ${MAX_FOOD}.`);
        if (!/^[UDLR]+$/.test(moves)) throw new Error("potezi: samo slova U, D, L i R.");
        if (moves.length > MAX_MOVES) throw new Error(`potezi: za prikaz najviše ${MAX_MOVES}.`);
        const input = { w, h, food, moves: [...moves] }, bad = badFood(input), played = play(input).length;
        if (bad >= 0) throw new Error(`hrana: ${bad + 1}. komad (${food[bad].join(", ")}) bi se pojavio na samoj zmiji.`);
        if (played < moves.length) throw new Error(`potezi: igra je gotova posle poteza ${played}, pa dalje ne može.`);
        return input;
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), w = 2 + r(MAX_W - 1), h = 1 + r(MAX_H), food = [], moves = [], count = 1 + r(MAX_MOVES);
        const meal = (body) => { const [y, x] = body[0], near = range(h * w).map((i) => [Math.floor(i / w), i % w]).filter((p) => Math.abs(p[0] - y) + Math.abs(p[1] - x) <= 2 && !has(body, p)); if (near.length && food.length < MAX_FOOD) food.push(near[r(near.length)]); };
        meal([[0, 0]]);
        while (moves.length < count) {
          const done = moves.length ? play({ w, h, food, moves }).at(-1) : { body: [[0, 0]], score: 0 };
          if (done.res === -1) break;
          if (done.score === food.length && done.eats) meal(done.body);
          const [y, x] = done.body[0], goal = food[done.score], open = Object.keys(GO).filter((d) => { const a = y + GO[d][0], b = x + GO[d][1]; return a >= 0 && a < h && b >= 0 && b < w; });
          const toward = goal ? open.filter((d) => Math.abs(y + GO[d][0] - goal[0]) + Math.abs(x + GO[d][1] - goal[1]) < Math.abs(y - goal[0]) + Math.abs(x - goal[1])) : [];
          const from = rnd() < 0.6 && toward.length ? toward : rnd() < 0.93 && open.length ? open : Object.keys(GO);
          moves.push(from[r(from.length)]);
        }
        return { w, h, food, moves };
      },
      /** Nezavisno od scena: zmija je uvek poslednjih `rezultat + 1` polja puta koji je glava prešla. */
      valid({ w, h, food, moves }, got) {
        const path = ["0,0"];
        let r = 0, c = 0, score = 0;
        const want = [];
        for (const d of moves) {
          r += (d === "D") - (d === "U"); c += (d === "R") - (d === "L");
          const key = `${r},${c}`;
          if (food[score]?.join() === key) score++;
          if (r < 0 || c < 0 || r >= h || c >= w || (score && path.slice(-score).includes(key))) { want.push(-1); break; }
          path.push(key); want.push(score);
        }
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, scan, hashed, bits],
    compare: {
      nLabel: "dužina zmije", race: [10, 51, 1000],
      layouts: [["small", "tabla 100 × 100"], ["large", "10.000 × 10.000, put vodoravno"], ["down", "10.000 × 10.000, put uspravno"]],
      benchNote: "Vreme je <b>po potezu</b>: 10.000 poteza zajedno sa pravljenjem i odbacivanjem igre. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. Hrana je na samom početku puta, pa zmija brzo dostigne dužinu n. Zadatak dozvoljava dužinu najviše 51; 300 i 1.000 su merene da se vidi kuda koje rešenje ide.",
      verdictTitle: "Izabrano: red i heš skup",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { scan_queue: "prolaz kroz red", bit_table: "tabela bitova" }, kinds = { small: "mala tabla", large: "velika, vodoravno", down: "velika, uspravno" };
        const s = at("small", 51), l = at("large", 51), big = at("large", 1000), one = at("large", 1);
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).flatMap((v) => { const rows = bench[k].filter((o) => o[v] < o.hash_set * 0.95); if (!rows.length) return []; const worst = rows.reduce((a, b) => (b.hash_set / b[v] > a.hash_set / a[v] ? b : a)); return [`${names[v]}, ${kinds[k]}, za ${rows.length === bench[k].length ? "sve merene dužine" : `dužine ${rows.map((o) => num(o.n)).join(", ")}`} (najviše ${x(worst.hash_set, worst[v])} puta, kod dužine ${num(worst.n)}: ${t(worst[v])} prema ${t(worst.hash_set)})`]; }));
        return `<p>Jedino rešenje sa O(1) po potezu i memorijom koja ne zavisi od table. Kod dužine 51, najveće koju zadatak dozvoljava, potez traje ${t(s.hash_set)} na maloj i ${t(l.hash_set)} na najvećoj tabli.</p>
        <ul><li><b>Zašto ne prolaz kroz red:</b> vreme raste sa dužinom. Na najvećoj tabli je sa dužinom 1 potrebno ${t(one.scan_queue)}, sa 51 ${t(l.scan_queue)}, a sa 1.000 ${t(big.scan_queue)}, prema ${t(big.hash_set)} za skup.</li>
        <li><b>Zašto ne tabela bitova:</b> na maloj tabli je najbrža, ${t(s.bit_table)} za dužinu 51. Na najvećoj je ${t(l.bit_table)}, ${x(l.bit_table, l.hash_set)} puta sporije od skupa, jer se za svaku igru sprema 12,5 MB.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>
        <p>Pošto je zmija u ovom zadatku kratka, razlike su male, i sva tri rešenja bi prošla. Izbor se vidi tek kad jedna od dve veličine, zmija ili tabla, postane velika.</p>`;
      },
      article: [
        ["Ko od čega zavisi", `
          <table><thead><tr><th>rešenje</th><th>provera sudara</th><th>memorija</th><th>najveća tabla, zmija 51</th></tr></thead><tbody>
          <tr><td>prolaz kroz red</td><td>k poređenja</td><td>k polja</td><td>oko 0,5 KB</td></tr>
          <tr><td>red i heš skup</td><td>jedan upis u skup</td><td>k polja, dvaput</td><td>oko 1 KB</td></tr>
          <tr><td>red i tabela bitova</td><td>jedan bit</td><td>k polja i m · n bitova</td><td>12,5 MB</td></tr></tbody></table>`],
        ["Isti red u sva tri rešenja", `<p>Red polja postoji svuda, jer bez njega ne može da se sazna ko je rep. Rešenja se razlikuju samo u tome ko odgovara na pitanje o zauzetosti: sam red, skup ili tabela. To je i razlog da se nova struktura doda <b>uz</b> postojeću, a ne umesto nje.</p>`],
        ["Kada bi izbor bio drugačiji", `<p>Kad se zna da je tabla mala, na primer 20 × 20, tabela staje u nekoliko brojeva i najbrža je. Kad se zna da je zmija kratka, prolaz kroz red je najmanje koda. Skup je izabran jer jedini ne traži nijednu od te dve pretpostavke.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela sa bajtom po polju.</b> Isto što i tabela bitova, ali 100 MB na najvećoj tabli.</li>
          <li><b>Vreme ulaska umesto brisanja.</b> Za svako polje se pamti u kom potezu je glava stala na njega. Polje je zauzeto ako je to bilo u poslednjih k poteza, pa red i brisanje repa nisu potrebni. U mapi ostaju i sva ranije posećena polja, pa memorija raste sa brojem poteza.</li>
          <li><b>Običan ${code("Vec")} sa dodavanjem na početak.</b> Svaki potez bi pomerao sva polja; zato ${code("VecDeque")}.</li></ul>`],
      ],
    },
  });
})();
