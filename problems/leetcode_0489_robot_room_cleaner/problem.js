// Robot Room Cleaner: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const turns = (n) => `${n} ${plural(n, "okret", "okreta", "okreta")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;

  // ---------- soba i robot ----------
  const MAX_R = 5, MAX_C = 6, SIZES = [10, 20, 60, 200];
  // 0 gore, 1 desno, 2 dole, 3 levo; okret udesno je sledeći broj.
  const STEP = [[-1, 0], [0, 1], [1, 0], [0, -1]], DIR = ["gore", "desno", "dole", "levo"], ARROW = ["▲", "▶", "▼", "◀"], ORDER = [0, 1, 3, 2];
  const id = (r, c) => `${r},${c}`;
  const free = (g, r, c) => g[r]?.[c] === 1;
  const allCells = (g) => g.flatMap((row, r) => row.flatMap((v, c) => (v ? [[r, c]] : [])));
  /** Sve do čega se stiže; nezavisno od scena. */
  function reach(g, start) {
    const seen = new Set([id(...start)]), list = [start];
    for (const [r, c] of list) for (const [y, x] of STEP) if (free(g, r + y, c + x) && !seen.has(id(r + y, c + x))) { seen.add(id(r + y, c + x)); list.push([r + y, c + x]); }
    return seen;
  }
  /** Isti robot kao `FakeRobot` u src/lib.rs. `known` je ono što je do sada saznao. */
  function robot({ g, start }) {
    const [sr, sc] = start;
    const b = {
      at: [...start], facing: 0, steps: 0, bumps: 0, turns: 0, cleaned: new Set(), walls: new Set(),
      move() {
        const [r, c] = [b.at[0] + STEP[b.facing][0], b.at[1] + STEP[b.facing][1]];
        if (free(g, r, c)) { b.at = [r, c]; b.steps++; return true; }
        b.bumps++; b.walls.add(id(r, c)); return false;
      },
      right() { b.facing = (b.facing + 1) % 4; b.turns++; },
      left() { b.facing = (b.facing + 3) % 4; b.turns++; },
      /** Najkraći okret do smera; vraća koliko je četvrtina kruga. */
      face(to) { const d = (to + 4 - b.facing) % 4; if (d === 3) b.left(); else for (let i = 0; i < d; i++) b.right(); return d === 3 ? 1 : d; },
      clean() { b.cleaned.add(id(...b.at)); },
      ahead: (d, at = b.at) => [at[0] + STEP[d][0], at[1] + STEP[d][1]],
      /** Položaj kako ga vidi robot: u odnosu na polazno polje. */
      own: ([r, c]) => `(${r - sr}, ${c - sc})`.replaceAll("-", "−"),
      look: () => ({ at: [...b.at], facing: b.facing, steps: b.steps, bumps: b.bumps, turns: b.turns, cleaned: new Set(b.cleaned), walls: new Set(b.walls) }),
    };
    return b;
  }

  // ---------- crtanje ----------
  const S = 52, P = 58, X = 62, Y = 50, PX = 470, H = 370;
  /** Soba levo. U očišćenom polju piše njegov položaj kako ga zna robot; `on` su istaknuta polja. */
  function room({ g, start }, f) {
    const out = [];
    g.forEach((row, r) => row.forEach((v, c) => {
      const k = id(r, c), here = f.at[0] === r && f.at[1] === c, done = f.cleaned.has(k);
      out.push(mark.cell(`g${r}_${c}`, X + c * P, Y + r * P, S, S, here ? ARROW[f.facing] : !v ? "#" : done ? `${r - start[0]},${c - start[1]}`.replaceAll("-", "−") : "", {
        size: here ? 24 : v ? 14 : 18,
        state: here ? (f.done && !f.missed ? "found" : "active") : !v ? (f.walls.has(k) ? "compare" : "dim") : f.missed?.has(k) ? "compare" : f.on?.has(k) ? "active" : done ? (f.done ? "found" : "seen") : "idle",
      }));
    }));
    return out;
  }
  const NAMES = [["steps", "koraka"], ["bumps", "udaraca u prepreku"], ["turns", "okreta"]];
  function counters(f, title) {
    const total = f.steps + f.bumps + f.turns;
    return [mark.text("pt", PX, 66, title, { cls: "strong", size: 17 }),
      ...NAMES.flatMap(([k, name], i) => [mark.cell("n" + k, PX, 84 + i * 44, 56, 34, f[k], { size: 17 }), mark.text("t" + k, PX + 68, 106 + i * 44, name, { cls: "label", size: 15 })]),
      mark.cell("ntotal", PX, 226, 56, 38, total, { size: 18, state: f.done ? "found" : "seen" }), mark.text("ttotal", PX + 68, 250, "naredbi ukupno", { cls: "label", size: 15 }),
      mark.text("clean", PX, 296, `očišćeno: ${f.cleaned.size}`, { cls: "label", size: 15 }),
      ...(f.line ? [mark.text("line", PX, 322, f.line, { cls: "label", size: 15 })] : [])];
  }
  const drawRobot = (title) => (f, input) => [...room(input, f), ...counters(f, title)];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Robot čisti sobu koju ne vidi", height: H,
    lead: "Robot stoji negde u sobi. Ne zna kolika je, gde su prepreke, ni gde je on. Ume da krene <b>korak napred</b>, da se <b>okrene</b> ulevo ili udesno, i da <b>očisti</b> polje na kom stoji. Treba očistiti sva polja.",
    frames(input) {
      const { g } = input, f = [], b = robot(input), all = allCells(g), before = new Set();
      const snap = (o) => f.push({ ...b.look(), ...o });
      snap({ line: "sobu vidi samo čitalac", say: `Praznih polja je ${all.length}, a # su prepreke. Tu sliku vidi samo onaj ko gleda stranicu. Robot, strelica, ne dobija ni tabelu, ni njene dimenzije, ni svoj položaj. Jedino je sigurno da na početku gleda nagore.` });
      b.clean();
      snap({ line: "položaj se računa od starta", say: "Zato polazno polje proglasi za (0, 0). Kad uspe korak nagore, robot zna da je na (−1, 0), kad uspe udesno, na (0, 1). Pravi redovi i kolone nisu potrebni: dovoljno je da se isto polje uvek dobije pod <b>istim imenom</b>." });
      // Opipa sva četiri smera, bez pomeranja kad može: ide i vraća se.
      let told = false;
      for (let d = 0; d < 4 && !told; d++) {
        b.face(d);
        if (!b.move()) { snap({ line: "move() je vratio false", say: `Prepreka se saznaje samo pokušajem. Robot gleda ${DIR[d]}, i ${code("move()")} vraća false: korak nije uspeo, robot je ostao gde je bio. Ivica sobe se ponaša isto kao prepreka.` }); told = true; }
        else { b.clean(); snap({ line: "move() je vratio true", say: `Smer ${DIR[d]}: ${code("move()")} vraća true, dakle robot je prešao na polje ${b.own(b.at)}. Pokušaj i korak su ista naredba, pa se ne može samo „pogledati“.` }); }
      }
      for (const [r, c] of all) before.add(id(r, c));
      const n = all.length;
      snap({ line: "cena je broj naredbi", say: "Robot je spor, a računar u njemu brz. Zato se rešenja ovde porede po broju <b>koraka, udaraca i okreta</b>, a tek onda po vremenu računanja." });
      b.cleaned = before;
      snap({ done: true, answer: n, line: "cilj: sva prazna polja", say: `Na kraju mora da bude očišćeno svako prazno polje, a ima ih ${n}. Gde robot tada stoji, zadatak ne propisuje. Teškoća je u tome da robot sam zna kad je gotov.` });
      return f;
    },
    draw: drawRobot("do sada izdato"),
    article: [
      ["Zadatak svojim rečima", `
        <p>Funkcija dobija samo objekat robota, sa četiri naredbe:</p>
        <ul><li>${code("move()")}: korak napred. Ako je ispred prepreka ili ivica, robot ostane i dobije se ${code("false")}.</li>
        <li>${code("turnLeft()")} i ${code("turnRight()")}: okret u mestu za 90 stepeni.</li>
        <li>${code("clean()")}: čisti polje na kom stoji.</li></ul>
        <p>Ništa se ne vraća. LeetCode posle proveri da li je svako prazno polje očišćeno. Tabela i polazno mesto se zadaju samo zato da bi sajt mogao da odigra robota.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Soba ima najviše 100 redova i 200 kolona, dakle do 20.000 polja.</li>
        <li>Robot kreće sa praznog polja i gleda nagore.</li>
        <li>Do svakog praznog polja se odatle može stići.</li></ul>
        <p>Robot sme da pretpostavi i da ga niko ne pomera i da korak uvek uspe ako je ispred prazno. Pravi usisivač to nema, pa stalno proverava gde je.</p>`],
      ["Ključno zapažanje", `
        <p>Obično se pretraga tabele piše kao da se iz jednog polja može skočiti u drugo: polje se skine sa steka i nastavlja se odatle. Ovde to ne može. Robot ima telo, i između dva polja mora da <b>prođe</b>. Zato je najteži deo povratak.</p>
        <p>Druga razlika je što je tabela nepoznata, a ne samo velika. Zidovi se otkrivaju udaranjem, pa svako polje pored prepreke košta bar jedan pokušaj.</p>`],
      ["Koliko je najmanje naredbi", `
        <p>Neka je p broj praznih polja, a w broj prepreka koje dodiruju bar jedno od njih, računajući i ivicu. Svako novo polje traži bar jedan uspešan korak, i to je p − 1. A svaku od w prepreka robot mora bar jednom da opipa: dok to ne uradi, ne zna da tu nema polja. Zato nijedan postupak ne može ispod <b>p − 1 + w</b> poziva ${code("move()")}, i to bez ijednog povratka i okreta.</p>`],
      ["Kako to izgleda u Rustu", `
        <p>LeetCode za ovaj zadatak, koliko je poznato, nema Rust oblik. Ovde je robot trait ${code("Robot")} sa četiri metode, napisan na vrhu svakog rešenja. ${code("move")} je u Rustu rezervisana reč, pa se metoda zove ${code("r#move")}: oznaka ${code("r#")} kaže da je to obično ime.</p>
        <p>Test ima svog robota, ${code("FakeRobot")}, koji zna sobu i broji svaku naredbu. Isto je rešen i ${code("rand7()")} u zadatku ${problem("0470", "implement_rand10_using_rand7", "zadatak", "Implement Rand10() Using Rand7()")}.</p>`],
    ],
  };

  // ---------- 0. uz zid ----------
  const wall = {
    id: "uz_zid", tab: "Zamka: uz zid", title: "Obilazak uz zid ne očisti sve", height: H,
    lead: "Poznato pravilo za izlazak iz lavirinta: drži desnu ruku na zidu i samo idi. Ne treba ni mapa ni pamćenje. Za čišćenje sobe to nije dovoljno.",
    frames(input) {
      const { g } = input, f = [], b = robot(input), all = allCells(g);
      const snap = (o) => f.push({ ...b.look(), ...o });
      b.clean();
      snap({ line: "do prvog zida", say: "Pravilo je kratko: pođi pravo do zida, pa ga stalno drži sa desne strane. Robot pri tom ne pamti nijedno polje." });
      if (all.length > 1) {
        while (b.move()) { b.clean(); snap({ line: "do prvog zida", say: `Korak nagore je uspeo, robot je na ${b.own(b.at)}. Zida još nema.` }); }
        b.left();
        snap({ line: "zid je desno", say: "Ispred je zid. Okret ulevo, i zid je sada sa desne strane. Odavde važi isto pravilo na svakom polju: prvo probaj <b>desno</b>, pa pravo, pa levo, pa nazad." });
        const seen = new Set();
        const key = () => `${id(...b.at)},${b.facing}`;
        for (let k = 0; !seen.has(key()); k++) {
          seen.add(key());
          b.right(); let tries = 0;
          while (!b.move()) { b.left(); tries++; }
          const fresh = !b.cleaned.has(id(...b.at));
          b.clean();
          const way = ["desno", "pravo", "levo", "nazad"][tries];
          snap({ line: "zid je desno", say: `${tries ? `Slobodno je tek ${way}` : "Desno je slobodno, pa se skreće za zidom"}. Robot je na ${b.own(b.at)}, gleda ${DIR[b.facing]}${fresh ? ", i to je novo polje" : ", a tu je već bio"}.` });
        }
      }
      const missed = new Set(all.map((p) => id(...p)).filter((k) => !b.cleaned.has(k)));
      snap({ done: true, answer: all.length, missed: missed.size ? missed : null, line: missed.size ? `propušteno: ${missed.size}` : "ovde je sve očišćeno", say: missed.size
        ? `Robot je opet na istom polju i gleda isto, pa bi se sve ponovilo. Praznih polja ima ${all.length}, a očišćeno je ${b.cleaned.size}. ${missed.size === 1 ? "Preostalo polje ne dodiruje" : "Preostala polja ne dodiruju"} zid uz koji je išao, i ovim pravilom se do ${missed.size === 1 ? "njega" : "njih"} <b>nikad</b> ne stiže.`
        : `${all.length === 1 ? "Soba ima jedno polje, pa nema kuda." : "Robot je opet na istom polju i gleda isto."} Ova soba je dovoljno uska da svako polje bude uz taj zid. Pravilo to ne može da zna, i u široj sobi bi ostavilo sredinu.` });
      return f;
    },
    draw: drawRobot("obilazak uz zid"),
    article: [
      ["Zašto pravilo radi u lavirintu", `
        <p>U lavirintu su hodnici široki jedno polje, pa je svako polje uz neki zid. Ako su svi zidovi međusobno spojeni, ruka na zidu obiđe ceo njihov obim, a time i sve hodnike. Zato se tako nađe izlaz na ivici.</p>`],
      ["Zašto ne očisti sobu", `
        <p>Robot vidi samo polja koja dodiruju <b>jedan</b> niz spojenih zidova, onaj koji je prvi dotakao. Ostaju mu nepoznate dve vrste polja:</p>
        <ul><li><b>Sredina široke sobe.</b> U praznoj sobi n × n očisti se samo prsten uz ivicu, 4n − 4 polja. Za 100 × 100 to je 396 od 10.000, i test ${code("wall_alone_is_not_enough")} to proverava za manje sobe.</li>
        <li><b>Okolina ostrva.</b> Sto na sredini sobe nije spojen sa zidom, pa ruka nikad ne pređe na njega. A ako robot krene od stola, vrti se oko njega i nikad ne stigne do zida.</li></ul>`],
      ["Drugi problem: kad je gotovo", `
        <p>Bez pamćenja se zna samo da se krug zatvorio: isto polje i isti smer. Povratak u isto polje nije dovoljan znak, jer se kroz uzan hodnik prolazi dvaput, u oba smera. Da li je negde ostalo neko prazno polje, ovo pravilo ne može ni da pita.</p>`],
      ["Može li da se popravi", `
        <p>Kad se doda spisak posećenih polja, i pravilo „ako desno ima novog, idi tamo, a kad novog nema, vrati se“, ništa ne ostane propušteno. Ali to više nije obilazak uz zid, nego ${concept("pretraga-u-dubinu", "pretraga u dubinu")} koja prvo proba desno. To su sledeća tri rešenja.</p>`],
    ],
  };

  // ---------- 1. povratak u isto stanje ----------
  const TRY = (list, own) => (list.length ? `Pre toga: ${list.map(([d, hit]) => `${DIR[d]} ${hit ? "je prepreka" : "je već očišćeno"}`).join(", ")}. ` : "");
  const restore = {
    id: "povratak", tab: "1. Vrati sve kako je bilo", name: "Povratak u isto polje i smer", file: "back_and_restore", technique: ["Backtracking", "Depth-first search", "Recursion"], title: "Posle svakog polja robot se vrati tačno kako je stajao", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Sa svakog polja se redom probaju sva četiri smera. Kad se uđe u novo polje, isto se uradi i tamo, a onda robot napravi pola kruga, korak, i još pola kruga. Tako je u istom polju i gleda isto kao pre ulaska.",
    pro: "Najkraći kod, i lako se dokaže", con: "8p − 4 okreta za p polja, i rekurzija duboka do p",
    why: [["Prednost", "Posle povratka je sve kao da se ništa nije desilo, pa petlja preko četiri smera ne mora ništa da pamti."], ["Mana", "U velikoj praznoj sobi su četiri od pet naredbi okreti, a polovina njih samo vraća smer."]],
    frames(input) {
      const f = [], b = robot(input);
      let notes = [], returned = 0;
      const snap = (o) => { f.push({ ...b.look(), ...o }); notes = []; };
      const visit = (depth, first) => {
        const facing = b.facing;
        b.clean();
        if (first === true) snap({ hl: ["visit(robot, &mut HashSet::new(), (0, 0), 0);"], line: "dubina: 1", say: "Polazno polje je (0, 0), i odmah se čisti. Iz svakog polja se pogledaju sva četiri smera, udesno ukrug." });
        else snap({ hl: ["if !seen.contains(&next) && robot.r#move() {", "robot.clean();"], line: `dubina: ${depth}`, say: `${TRY(first)}Smer ${DIR[facing]} je slobodan: robot prelazi na ${b.own(b.at)} i čisti ga.` });
        const list = [];
        for (let t = 0; t < 4; t++) {
          const to = (facing + t) % 4, next = b.ahead(to);
          if (b.cleaned.has(id(...next))) list.push([to, false]);
          else if (!b.move()) list.push([to, true]);
          else {
            const seen = list.splice(0);
            visit(depth + 1, seen);
            const from = b.own(b.at);
            if (!returned++) {
              const pre = TRY(notes);
              b.right(); b.right();
              snap({ hl: ["// Pola kruga, korak, pola kruga: isto polje i smer."], line: `dubina: ${depth + 1}`, say: `${pre}Oko ${from} više nema ničeg novog. Povratak: prvo <b>pola kruga</b>, dva okreta udesno.` });
              b.move();
              snap({ hl: ["// Pola kruga, korak, pola kruga: isto polje i smer."], line: `dubina: ${depth}`, say: `Korak. Robot je opet na ${b.own(b.at)}, ali gleda suprotno od onoga kako je ušao.` });
              b.right(); b.right();
              snap({ hl: ["// Pola kruga, korak, pola kruga: isto polje i smer."], line: `dubina: ${depth}`, say: `Još pola kruga, i robot gleda ${DIR[to]}, <b>isto kao pre ulaska</b>. Četiri okreta za jedan korak. Zauzvrat petlja nastavlja kao da nigde nije ni išao.` });
            } else {
              const pre = TRY(notes);
              b.right(); b.right(); b.move(); b.right(); b.right();
              snap({ hl: ["// Pola kruga, korak, pola kruga: isto polje i smer."], line: `dubina: ${depth}`, say: `${pre}Povratak sa ${from} na ${b.own(b.at)}: korak i četiri okreta. Gleda ${DIR[to]}, kao pre ulaska.` });
            }
          }
          b.right();
        }
        notes = list;
      };
      visit(1, true);
      const p = b.cleaned.size;
      snap({ done: true, answer: p, hl: ["// Četiri ovakva okreta su pun krug."], line: "sve je očišćeno", say: `${TRY(notes)}Robot je na polaznom polju i gleda nagore, tačno kao na početku. Očišćeno: ${fields(p)}. Koraka je ${b.steps}, udaraca ${b.bumps}, a okreta čak ${b.turns}, što je 8 · ${p} − 4.` });
      return f;
    },
    draw: drawRobot("vrati sve kako je bilo"),
    article: [
      ["Ideja", `
        <p>To je obična ${concept("pretraga-u-dubinu", "pretraga u dubinu")} po poljima, sa ${concept("vracanje-unazad", "vraćanjem unazad")}. U zadatku ${problem("0200", "number_of_islands", "poplava", "Number of Islands")} se na susedno polje samo pređe u mislima. Ovde robot mora da ode i da se vrati, pa posle svakog poziva funkcije stoji pet naredbi za povratak.</p>`],
      ["Dokaz: povratak uvek vraća polje i smer", `
        <p>Tvrdnja: kad se ${code("visit")} pozove sa robotom u stanju (polje, smer), završi se u istom stanju.</p>
        <p><b>Poziv bez ulaska u novo polje.</b> Robot se nije pomerio, jer udarac u prepreku ne menja ništa. Okrenuo se četiri puta udesno, a to je pun krug.</p>
        <p><b>Poziv sa ulascima.</b> Neka tvrdnja važi za sve pozive koji su dublji. Robot je iz polja A, gledajući u smeru d, ušao u susedno B. Unutrašnji poziv ga po pretpostavci ostavi u B sa smerom d. Dva okreta daju smer d + 2, korak vodi nazad u A, a još dva okreta daju d + 4, a to je opet d. Dakle A i d, isto kao pre ulaska. Zato petlja uvek završi sa svoja četiri okreta od iste tačke, i cela funkcija se vrati u početno stanje.</p>
        <p>Korak nazad ne može da ne uspe: robot je sa tog polja upravo došao. Zato se njegov rezultat ne proverava.</p>`],
      ["Zašto je sve očišćeno", `
        <p>Pretpostavi da je polje ostalo prljavo. Do njega vodi put od polaznog, pa na tom putu postoji prvo prljavo polje, a pre njega očišćeno. Ali kod svakog očišćenog polja je petlja probala sva četiri smera, pa bi i u to prljavo ušla. To je protivrečnost.</p>`],
      ["Tačan broj naredbi", `
        <p>Neka je p broj praznih polja. U svako osim prvog se jednom uđe i jednom se iz njega vrati:</p>
        <ul><li><b>koraci</b>: 2(p − 1)</li>
        <li><b>okreti</b>: 4 u petlji za svako polje i 4 za svaki povratak, 4p + 4(p − 1) = <b>8p − 4</b></li>
        <li><b>udarci</b>: po jedan za svaku stranu polja iza koje je prepreka, pa istu prepreku robot udari i do četiri puta.</li></ul>
        <p>Testovi to proveravaju na četiri hiljade slučajnih soba. Za praznu sobu 100 × 200 izađe 39.998 koraka, 600 udaraca i 159.996 okreta.</p>`],
      ["Zamka: dubina rekurzije", `
        <p>${concept("rekurzija", "Rekurzija")} ide u dubinu koliko je dug put bez povratka. U praznoj sobi robot ide pravo do zida, pa uz njega u spirali, i <b>nijednom se ne vrati</b> dok ne očisti sve. Dubina je tada p, a to može da bude 20.000.</p>
        <p>Izmereno na ovom računaru: za praznu sobu 100 × 200 treba oko 1,6 MB stack-a u release izdanju, a oko 4,4 MB u debug izdanju. Glavna nit na Linuxu obično ima 8 MB, ali druga nit u Rustu dobija 2 MB, pa bi debug izdanje tu palo. Zato test ovo rešenje pušta u niti sa većim stack-om.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("!seen.contains(&next) && robot.r#move()")}: ${code("&&")} drugu stranu ne računa kad je prva netačna. Ovde to nije samo ušteda, jer je ${code("move")} pokret, a ne pitanje. Obrnut redosled bi robota poslao u već očišćeno polje.</li>
        <li>Koordinate su ${code("i32")}, jer su polja iznad i levo od starta negativna. ${concept("hashset", "HashSet")} prima bilo koje, pa ne treba znati kolika je soba.</li>
        <li>Robot i skup se kroz pozive prenose kao ${code("&mut")}: jedan robot, jedan skup, bez kopija.</li></ul>`],
    ],
  };

  // ---------- 2. manje okreta ----------
  /** Zajednički deo drugog i trećeg rešenja: prvi nepoznat smer oko polja, računato od smera ulaska. */
  const freshAround = (b, at, entry) => ORDER.map((t) => (entry + t) % 4).find((d) => { const k = id(...b.ahead(d, at)); return !b.cleaned.has(k) && !b.walls.has(k); });
  const listed = (xs) => (xs.length < 2 ? xs.join() : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const hitList = (notes) => (notes.length ? `${notes.length === 1 ? "Prepreka je" : "Prepreke su"} ${listed(notes.map((d) => DIR[d]))}, i to se pamti. ` : "");
  const fewer = {
    id: "manje_okreta", tab: "2. Manje okreta", name: "Pamti smer, okreći najkraće", file: "fewer_turns", technique: ["Backtracking", "Depth-first search"], title: "Smer se ne vraća, nego se pamti", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Isti obilazak, bez rekurzije. Robot zna kuda gleda, pa se okreće samo onoliko koliko treba za sledeći korak. I prepreke se pamte, da se svaka udari jednom.",
    pro: "Višestruko manje okreta, nema rekurzije, a računa se samo O(p)", con: "Nazad se ide istim putem kojim se došlo, ma koliko bio dugačak",
    why: [["Prednost", "Koraka je isto kao u prvom rešenju, a okreta u praznoj sobi 100 × 200 oko osamdeset puta manje."], ["Mana", "Put unazad kroz već očišćenu sobu je polovina svih koraka."]],
    frames(input) {
      const f = [], b = robot(input), path = [];
      let notes = [], back = 0;
      const snap = (o) => { f.push({ ...b.look(), line: `put nazad: ${path.length}`, ...o }); notes = []; };
      b.clean();
      snap({ hl: ["let mut known = HashMap::from([((0, 0), true)]);"], say: "U mapi je na početku samo polazno polje, (0, 0), očišćeno. Za svako drugo mesto se tek saznaje da li je polje ili prepreka." });
      for (;;) {
        const entry = path.at(-1) ?? 0, d = freshAround(b, b.at, entry);
        if (d === undefined && !path.length) break;
        const to = d ?? (entry + 2) % 4, from = b.own(b.at), n = b.face(to), pre = hitList(notes);
        const moved = b.move();
        if (d === undefined) {
          path.pop();
          snap({ hl: ["(None, Some(d)) => (d + 2) % 4,", "path.pop();"], say: `${pre}Oko ${from} je sve poznato: nazad na ${b.own(b.at)}, ${n ? `uz ${turns(n)}` : "bez okreta"}.${back++ ? "" : " <b>Smer se ne ispravlja</b>: robot i dalje gleda unazad, i to pamti. Sledeći okret se računa odatle."}` });
        } else if (moved) {
          b.clean(); path.push(to);
          snap({ hl: ["known.insert(next, moved);", "path.push(to);"], say: `${pre}${n ? `${n === 1 ? "Jedan okret" : "Dva okreta"}, pa korak ${DIR[to]}` : `Bez okreta, pravo ${DIR[to]}`}: novo polje ${b.own(b.at)}.` });
        } else notes.push(to);
      }
      const p = b.cleaned.size;
      snap({ done: true, answer: p, hl: ["(None, None) => return,"], line: "sve je očišćeno", say: `${hitList(notes)}Oko polaznog polja nema ničeg nepoznatog, a put nazad je prazan: gotovo. Očišćeno: ${fields(p)}. Koraka je ${b.steps}, udaraca ${b.bumps}, a okreta ${b.turns}. Prvo rešenje bi za istu sobu napravilo ${turns(8 * p - 4)}.` });
      return f;
    },
    draw: drawRobot("pamti smer"),
    article: [
      ["Ideja", `
        <p>U prvom rešenju se smer vraća zato da bi petlja znala kuda robot gleda. Ali to zna i program: dovoljna je jedna promenljiva, ${code("facing")}. Tada nijedan okret ne služi za red, nego samo za sledeći korak.</p>`],
      ["Tri uštede", `
        <ul><li><b>Bez ispravljanja posle povratka.</b> Robot ostane okrenut unazad.</li>
        <li><b>Najkraći okret.</b> Tri puta udesno je isto što i jednom ulevo.</li>
        <li><b>Prepreke se pamte.</b> Prepreka između dva hodnika se u prvom rešenju udari sa obe strane, a ovde samo jednom.</li></ul>`],
      ["Zašto redom pravo, desno, levo", `
        <p>Pravo ne traži okret, pa su dugi delovi puta ravni. Redosled desno pa levo se uklapa sa povratkom: kad se robot vrati iz polja desno od sebe, on gleda ulevo, i to je baš sledeći smer koji treba da proba. Nazad je na kraju, jer je odatle došao. Samo kod polaznog polja i taj smer može da bude nepoznat.</p>`],
      ["Dokaz da se vraća kući", `
        <p>${code("path")} čuva smerove kojima se stiglo od polaznog polja dovde. Korak u novo polje doda jedan smer, a povratak ide suprotno od poslednjeg i skida ga. Zato u svakom trenutku ${code("path")} tačno opisuje put od starta do robota, a prazan znači da je robot na startu. Petlja se završava samo tada, dakle uvek na polaznom polju. Smer na kraju može da bude bilo koji, i to nikom ne smeta.</p>`],
      ["Koliko naredbi", `
        <p>Koraka je opet 2(p − 1), jer se kroz svaku vezu između polja i onog iz kog se u njega ušlo prođe tačno dvaput. Udaraca je tačno koliko i prepreka uz prazna polja, a <b>manje ne može</b>: vidi donju granicu u tabu „Zadatak“. </p>
        <p>Okreta po polju je <b>najviše četiri</b>. Robot ulazi gledajući pravo, pa pravo ne košta ništa. Do desnog je jedan okret, svejedno da li se odbio od prepreke ili vratio. Od desnog do levog su dva ako je desno bila prepreka, a nijedan ako se odande vratio. Od levog do smera nazad je jedan. Kad se neki smer preskoči, zbir je manji. Ukupno je to najviše 4p, a prvo rešenje ima 8p − 4, dakle drugo ni za jednu sobu nema više naredbi od prvog.</p>
        <p>Koliko to vredi: u praznoj sobi 100 × 200 je 1.978 okreta umesto 159.996.</p>`],
      ["Bez rekurzije", `
        <p>Umesto poziva funkcije, put nazad stoji u ${concept("vec", "Vec")}-u na heap-u. Najduži mogući put, 20.000 smerova, tamo zauzima oko 160 kB i ne može da prepuni stack. Uz to se vidi da je „stek“ u ovom zadatku bukvalno uputstvo kako se vratiti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match (fresh, path.last())")} u jednoj tabeli pokrije sva tri slučaja: ima novog, nema novog ali ima kuda nazad, nema ničeg. Prevodilac proverava da nijedan nije izostavljen.</li>
        <li>${concept("hashmap", "HashMap")} sa vrednošću ${code("bool")} razlikuje tri stanja: true je polje, false je prepreka, a kad ključa nema, mesto je nepoznato.</li>
        <li>${code("known.insert(next, moved)")}: rezultat pokreta je baš ono što treba upisati.</li></ul>`],
    ],
  };

  // ---------- 3. najkraći povratak ----------
  /** Najmanje naredbi od (polje, smer) do (polje, smer), samo kroz očišćena polja. Vraća stanja posle svake naredbe. */
  function plan(b, goal) {
    const key = (s) => s.join(), first = [...b.at, b.facing], from = new Map([[key(first), null]]), queue = [first];
    for (const s of queue) {
      if (key(s) === key(goal)) { const out = []; for (let x = s; from.get(key(x)); x = from.get(key(x))) out.unshift(x); return out; }
      const [r, c, d] = s, a = b.ahead(d, [r, c]);
      for (const n of [...(b.cleaned.has(id(...a)) ? [[...a, d]] : []), [r, c, (d + 1) % 4], [r, c, (d + 3) % 4]]) if (!from.has(key(n))) { from.set(key(n), s); queue.push(n); }
    }
    return [];
  }
  const shortest = {
    id: "najkraci_povratak", tab: "3. Najkraći povratak", name: "Najkraći put do nepoznatog", file: "shortest_return", best: true, technique: ["Breadth-first search", "Depth-first search"], title: "Nazad se ide prečicom, a ne istim putem", height: H,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Redosled otkrivanja je isti kao u drugom rešenju. Ali kad oko robota nema ničeg novog, on u svojoj mapi nađe put sa najmanje naredbi do sledećeg nepoznatog polja. Kad nepoznatog nema, staje gde se zatekao.",
    pro: "Nikad više naredbi od prva dva, a u velikoj praznoj sobi skoro upola manje koraka", con: "Računa više, a u lavirintu bez krugova skoro ništa ne dobija",
    why: [["Zašto je izabrano", "Glavna cena su pokreti robota, a ovo ih nikad nema više od drugog rešenja, ni za jednu sobu."], ["Kada ne", "Kad su hodnici uski i bez krugova: put nazad je tada jedini put, pa je drugo rešenje jednako dobro i jednostavnije."]],
    frames(input) {
      const f = [], b = robot(input), trail = [{ at: [...b.at], entry: 0 }];
      let notes = [], jumps = 0, walked = 0;
      const snap = (o) => { f.push({ ...b.look(), line: `preko poznatih polja: ${walked}`, ...o }); notes = []; };
      b.clean();
      snap({ hl: ["let mut near = vec![[UNKNOWN; 4]];"], say: "Robot crta svoju mapu: za svako polje pamti šta je u kom smeru, drugo polje, prepreka ili nepoznato. Na početku je sve nepoznato." });
      while (trail.length) {
        const { at, entry } = trail.at(-1), d = freshAround(b, at, entry);
        if (d === undefined) { trail.pop(); continue; }
        const route = plan(b, [...at, d]), pre = hitList(notes), from = b.own(b.at), was = b.look();
        const moves = route.filter((s, i) => { const p = i ? route[i - 1] : [...b.at]; return s[0] !== p[0] || s[1] !== p[1]; }).length;
        if (moves) {
          const on = new Set(route.map((s) => id(s[0], s[1])));
          const spins = route.length - moves;
          f.push({ ...was, on, line: `plan: ${steps(moves)}`, hl: ["while from[here].1 != round {"], say: `${pre}Oko ${from} nema ničeg novog. Poslednje otkriveno polje oko kog još ima nepoznatog je ${b.own(at)}. ${jumps++ ? "Najkraći plan" : "<b>Pretraga u širinu kroz sopstvenu mapu</b> daje najkraći plan, bez ijednog pokreta"}: ${steps(moves)} i ${turns(spins)}.` });
          notes = [];
          for (const s of route) { const t = (s[2] + 4 - b.facing) % 4; if (!t) b.move(); else if (t === 1) b.right(); else b.left(); }
          walked += moves;
          snap({ hl: ["for &state in &plan {"], say: `Plan je izvršen. Robot je na ${b.own(b.at)} i gleda ${DIR[b.facing]}, baš prema nepoznatom.` });
        } else for (const s of route) { if ((s[2] + 4 - b.facing) % 4 === 1) b.right(); else b.left(); }
        const text = moves ? "" : pre;
        if (b.move()) {
          b.clean(); trail.push({ at: [...b.at], entry: d });
          snap({ hl: ["near.push(around);", "trail.push((id, to));"], say: `${text}${!moves && route.length ? `${route.length === 1 ? "Jedan okret" : "Dva okreta"}, pa korak ${DIR[d]}` : `Korak ${DIR[d]}`}: novo polje ${b.own(b.at)}.${trail.length === 2 ? " Upisuje se u mapu, zajedno sa vezama ka poznatim susedima." : ""}` });
        } else notes.push(d);
      }
      const p = b.cleaned.size, home = b.at[0] === input.start[0] && b.at[1] === input.start[1];
      const best = p - 1;
      snap({ done: true, answer: p, hl: ["while let Some(&(cell, entry)) = trail.last() {"], line: "sve je očišćeno", say: `${hitList(notes)}Ni oko jednog polja više nema nepoznatog, pa robot staje${home ? "" : ` na ${b.own(b.at)}, bez povratka na start`}. Očišćeno: ${fields(p)}. Koraka je ${b.steps}, udaraca ${b.bumps}, a okreta ${b.turns}. ${best ? `Drugo rešenje pravi ${steps(2 * best)}, a ispod ${best} ne može nijedno.` : ""}` });
      return f;
    },
    draw: drawRobot("najkraći povratak"),
    article: [
      ["Ideja", `
        <p>Posle prvih nekoliko polja robot više ne luta po nepoznatom: ima mapu svega što je prošao. Drugo rešenje je ne koristi za povratak. Ide unazad svojim tragom, pa i kad taj trag vijuga kroz celu sobu, a nepoznato polje je dva koraka dalje, preko već očišćenog dela.</p>`],
      ["Pretraga po stanjima", `
        <p>Naredbe su i okreti, pa najkraći put po poljima nije uvek najjeftiniji. Zato je čvor grafa <b>stanje</b>: polje zajedno sa smerom. Iz njega vode tri prelaza, korak napred, okret levo i okret desno, i svaki košta jednu naredbu. Kad svi prelazi koštaju isto, ${concept("pretraga-u-sirinu", "pretraga u širinu")} daje najmanji broj. Stanja ima najviše četiri puta više nego polja.</p>
        <p>Pretraga kreće <b>od cilja unazad</b>. Tada svako stanje zapamti sledeći potez ka cilju, i plan se čita pravim redom, bez obrtanja.</p>`],
      ["Dokaz: nikad više naredbi nego u drugom rešenju", `
        <p>Oba rešenja biraju sledeće nepoznato mesto po istom pravilu: poslednje otkriveno polje oko kog ga ima, pa pravo, desno, levo, nazad. Pravilo gleda samo mapu, a ne i kuda robot trenutno gleda. Zato se mesta otkrivaju istim redom. Posle svakog otkrića su i položaj i smer u oba rešenja isti: robot je prešao u novo polje, ili je ostao pred preprekom, i gleda u smeru u kom je pokušao.</p>
        <p>Između dva otkrića oba dakle idu iz istog stanja u isto stanje, kroz poznata polja. Drugo ide jednim takvim putem, a treće <b>najkraćim</b>. Deo po deo, treće nema više naredbi. A na kraju se i ne vraća na start. Test to proverava na svakoj slučajnoj sobi.</p>`],
      ["Zašto se sme stati", `
        <p>${code("trail")} sadrži svako očišćeno polje, a skida se tek kad su mu poznata sva četiri suseda. Kad je prazan, svaki sused svakog očišćenog polja je i sam očišćen ili je prepreka. Dokaz je isti kao u prvom rešenju: prljavo polje bi moralo da bude sused nekog očišćenog.</p>`],
      ["Složenost: dve različite cene", `
        <p><b>Naredbe</b>: O(p), najviše koliko i u drugom rešenju.</p>
        <p><b>Računanje</b>: za svako otkriće jedna pretraga, a ona u najgorem slučaju pređe sva stanja. To je najviše O(p²), dakle O(m² · n²). U praksi je nepoznato obično tu pored, i pretraga stane posle nekoliko stanja. Izmerena vremena su u poređenju: i za sobu od 20.000 polja računanje za ceo obilazak traje najviše desetak milisekundi.</p>`],
      ["Zašto ne najbliže nepoznato polje", `
        <p>Izgleda kao dalje poboljšanje: ne gledati koje je polje poslednje otkriveno, nego ići do najbližeg nepoznatog. U probi je to nekad bilo bolje, a nekad gore. U jednoj sobi 100 × 200 sa 15 % prepreka je dalo 39.985 umesto 43.073 naredbe, a u jednom lavirintu 63.954 umesto 50.651. Robot koji uvek uzima najbliže ostavlja za sobom male neočišćene džepove, pa se po njih vraća izdaleka. Tada više ne važi ni dokaz iznad.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Polja dobijaju redne brojeve, pa su veze obični nizovi. ${concept("hashmap", "HashMap")} se pita samo pri otkrivanju, da se nađu poznati susedi.</li>
        <li>${code("UNKNOWN")} i ${code("WALL")} su dva najveća ${code("usize")} broja, pa je ${code("behind < WALL")} provera „ovo je pravo polje“.</li>
        <li>${code("from")} uz svako stanje čuva broj pretrage. Stari zapisi se prepoznaju po tom broju, pa niz ne mora da se briše pre svake nove.</li>
        <li>${concept("let-else", "let else")}: ako oko polja nema nepoznatog, skini ga i probaj sledeće.</li></ul>`],
    ],
  };

  // ---------- stranica ----------
  LC.start({
    strict: true,
    number: 489, title: "Robot Room Cleaner", difficulty: "Teško", url: "https://leetcode.com/problems/robot-room-cleaner/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: robot koji pipa sobu polje po polje sreće se samo u upravljanju pravim robotom, a tamo su glavni šum senzora i položaj koji nije tačan; pretraga poznate mreže je već na karticama najmanje-koraka i povezane-oblasti",
      summary: "Robot bez mape i bez znanja o svom položaju treba da očisti sva polja sobe.",
      topics: ["Graph", "Grid traversal", "Recursion"],
      techniques: ["Backtracking", "Breadth-first search", "Depth-first search", "Recursion", "Simulation"],
      structures: ["Graph", "HashMap", "HashSet", "Stack", "Vec"],
      rust: ["const", "enumerate", "extend", "impl and methods", "let else", "match", "push and pop", "while let"],
    },
    input: {
      fields: [{ id: "g", label: "redovi: . prazno, # prepreka, S robot", size: 34 }],
      presets: [
        { label: "Prečica i propuštena sredina", values: { g: "#..S #... .... ##.." } },
        { label: "Prazna soba", values: { g: ".... .S.. ...." } },
        { label: "Sto na sredini", values: { g: "S... .##. ...." } },
        { label: "Uzan hodnik, bez prečica", values: { g: "S... ###. .... .###" } },
        { label: "Tri ćorsokaka", values: { g: "#.#. .... #S#." } },
        { label: "Jedno polje", values: { g: "S" } },
      ],
      parse(q) {
        const rows = q.g.trim().toUpperCase().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("soba: treba bar jedan red.");
        if (rows.some((r) => !/^[.#S]+$/.test(r))) throw new Error("soba: svaki red je niz znakova . (prazno), # (prepreka) i S (robot).");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("soba: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`soba: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        if (rows.join("").split("S").length !== 2) throw new Error("soba: treba tačno jedno S.");
        const g = rows.map((r) => [...r].map((x) => (x === "#" ? 0 : 1))), r = rows.findIndex((x) => x.includes("S")), start = [r, rows[r].indexOf("S")];
        if (reach(g, start).size !== allCells(g).length) throw new Error("soba: do svakog praznog polja mora da se može stići.");
        return { g, start };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), rows = 1 + r(MAX_R), cols = 1 + r(MAX_C), walls = rnd() * 0.5, start = [r(rows), r(cols)];
        const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < walls ? 0 : 1)));
        g[start[0]][start[1]] = 1;
        const ok = reach(g, start);
        return { g: g.map((row, y) => row.map((v, x) => (ok.has(id(y, x)) ? 1 : 0))), start };
      },
      valid: ({ g, start }, ans) => ans === reach(g, start).size,
    },
    scenes: [task, wall, restore, fewer, shortest],
    compare: {
      nLabel: "broj kolona",
      layouts: [["open", "prazna soba"], ["furniture", "15 % prepreka"], ["rooms", "odeljci sa prolazima"], ["maze", "lavirint bez krugova"]],
      race: SIZES,
      benchNote: "Soba ima n kolona i n/2 redova; najveća je 100 × 200, koliko zadatak dozvoljava. Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Osim prazne sobe, svaki broj je prosek za 8 slučajnih soba. <b>Ovo je samo vreme računanja</b>: robot je lažan, pa mu korak ne traje skoro ništa. Broj naredbi, koji je ovde glavno merilo, stoji u tabeli iznad.",
      verdictTitle: "Izabrano: najkraći put do nepoznatog",
      verdict(bench, num) {
        const kinds = { open: "prazna soba", furniture: "15 % prepreka", rooms: "odeljci", maze: "lavirint" }, names = { back_and_restore: "vrati sve kako je bilo", fewer_turns: "manje okreta", shortest_return: "najkraći povratak" };
        const at = (l, n) => bench[l].find((r) => r.n === n), whole = (v) => num(Math.round(v)), all = (row, k) => row[`${k}_moves`] + row[`${k}_turns`];
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const ratio = (a, b) => num(Math.round((a / b) * 10) / 10), pct = (a, b) => num(Math.round((1 - a / b) * 100));
        const rows = Object.keys(kinds).flatMap((l) => Object.keys(names).map((k) => { const r = at(l, 200); return `<tr><td>${kinds[l]}</td><td>${names[k]}</td><td>${whole(r[`${k}_moves`])}</td><td>${whole(r[`${k}_turns`])}</td><td>${whole(all(r, k))}</td><td>${t(r[k])}</td></tr>`; })).join("");
        const o = at("open", 200), z = at("maze", 200), slow = Object.keys(kinds).map((l) => at(l, 200)).sort((a, b) => b.shortest_return - a.shortest_return)[0];
        const times = Object.keys(kinds).flatMap((l) => bench[l].map((r) => r.shortest_return / Math.min(r.back_and_restore, r.fewer_turns)));
        const saved = (all(slow, "fewer_turns") - all(slow, "shortest_return")), extra = slow.shortest_return - slow.fewer_turns;
        return `<p>Merilo je broj naredbi, jer robotu korak ili okret traje neuporedivo duže nego računaru jedno poređenje. Treće rešenje ih <b>nikad nema više</b> od ostala dva, i to je dokazano u tekstovima uz drugo i treće rešenje. Za sobu 100 × 200:</p>
        <table><thead><tr><th>soba</th><th>rešenje</th><th>pokreti</th><th>okreti</th><th>ukupno</th><th>računanje</th></tr></thead><tbody>${rows}</tbody></table>
        <p>Pokreti su koraci i udarci zajedno.</p>
        <ul><li><b>Zašto ne „vrati sve kako je bilo“:</b> u praznoj sobi ima ${ratio(all(o, "back_and_restore"), all(o, "fewer_turns"))} puta više naredbi od drugog rešenja, a ${ratio(all(o, "back_and_restore"), all(o, "shortest_return"))} puta više od izabranog. Najviše je okreta.</li>
        <li><b>Zašto ne „manje okreta“:</b> put nazad. Izabrano u praznoj sobi uštedi još ${pct(all(o, "shortest_return"), all(o, "fewer_turns"))} % naredbi, a sa 15 % prepreka ${pct(all(at("furniture", 200), "shortest_return"), all(at("furniture", 200), "fewer_turns"))} %.</li>
        <li><b>Gde izabrano ne dobija ništa:</b> u lavirintu bez krugova, ${whole(all(z, "shortest_return"))} prema ${whole(all(z, "fewer_turns"))} naredbi. Drugog puta nazad tu nema, i jedina ušteda je što se na kraju ne vraća na start.</li>
        <li><b>Gde izabrano gubi:</b> u vremenu računanja. Traje od ${num(Math.round(Math.min(...times) * 10) / 10)} do ${num(Math.round(Math.max(...times) * 10) / 10)} puta duže od bržeg od ostala dva, zavisno od sobe. Najduže merenje je ${t(slow.shortest_return)} za ceo obilazak (${kinds[Object.keys(kinds).find((l) => at(l, 200) === slow)]}). To je ${t(extra)} više od drugog rešenja, a uštedi ${whole(saved)} naredbi, pa se u toj sobi isplati čim jedna naredba traje duže od ${t(extra / saved)}.</li></ul>`;
      },
      article: [
        ["Tri rešenja u formulama", `
          <p>Oznake: p je broj praznih polja, w broj različitih prepreka uz njih, a s broj strana polja iza kojih je prepreka (s ≥ w).</p>
          <table><thead><tr><th>rešenje</th><th>koraci</th><th>udarci</th><th>okreti</th></tr></thead><tbody>
          <tr><td>vrati sve kako je bilo</td><td>2(p − 1)</td><td>s</td><td>8p − 4</td></tr>
          <tr><td>manje okreta</td><td>2(p − 1)</td><td>w</td><td>najviše 4p</td></tr>
          <tr><td>najkraći povratak</td><td>od p − 1 do 2(p − 1)</td><td>w</td><td>koraci i okreti zajedno ne više nego u drugom</td></tr>
          <tr><td>donja granica za sve</td><td>p − 1</td><td>w</td><td>0</td></tr></tbody></table>
          <p>Sve jednakosti iz tabele, i to da treće nema više naredbi od drugog, ni drugo od prvog, testovi proveravaju na četiri hiljade slučajnih soba.</p>`],
        ["Zašto se bira po naredbama, a ne po vremenu", `
          <p>U drugim zadacima presuđuje vreme računanja. Ovde bi to dalo pogrešan savet: prvo rešenje po pravilu najmanje računa, a robota tera da se vrti u mestu. Zato na stranici stoje oba broja, a izbor ide po naredbama. Na LeetCode-u bi svako od ova tri trebalo da prođe, jer se tamo proverava samo da li je sve očišćeno; nije slato.</p>
          <p>Složenost računanja izabranog je u najgorem slučaju kvadratna po broju polja. To je stvarna mana, ali se vidi tek kod soba mnogo većih od onih u zadatku.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Na razgovoru za posao, na tabli:</b> prvo. Kratko je, a dokaz povratka je baš ono što se tamo pita.</li>
          <li><b>Uzani hodnici, ili računar sa vrlo malo snage:</b> drugo.</li>
          <li><b>Otvoren prostor i spor robot:</b> treće.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Najbliže nepoznato polje.</b> Kod je sličan izabranom, ali nema garanciju: u lavirintu iz probe je imao četvrtinu više naredbi. Brojevi su u tekstu trećeg rešenja.</li>
          <li><b>Prvo rešenje sa stekom umesto rekurzije</b>, a i dalje sa vraćanjem smera. Rešava samo dubinu, a okreta je isto.</li>
          <li><b>Hod u cik-cak</b>, red po red, kako rade pravi usisivači. Odličan je u praznoj sobi, a oko prepreka mora da pređe na neko od ovih rešenja.</li>
          <li><b>Pretraga u širinu kao glavni obilazak.</b> Sledeće polje u redu je često na suprotnom kraju poznatog dela, pa bi robot stalno prelazio celu sobu.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0200", "number_of_islands", "poplava", "Number of Islands")} i ${problem("0130", "surrounded_regions", "dubina", "Surrounded Regions")} obilaze istu vrstu tabele, ali poznate, i bez povratka. U ${problem("0079", "word_search", "oznaka", "Word Search")} se takođe vraća unazad, ali se tamo oznaka <b>briše</b>, jer isto polje sme da se upotrebi u drugom putu. Ovde očišćeno polje ostaje očišćeno, i zato je posao srazmeran broju polja, a ne broju puteva.</p>`],
      ],
    },
  });
})();
