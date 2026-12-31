// Functional core, imperative shell: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const SMALL = 1000, LIMIT = 5000;

  /** Pravilo, isto kao u src/. `reads`: koliko podataka je zaista trebalo. */
  function rule(amount, debt, late) {
    if (amount <= SMALL) return { kind: "odobreno", now: 0, add: amount, reads: 0 };
    if (debt + amount <= LIMIT) return { kind: "odobreno", now: 0, add: amount, reads: 1 };
    if (late > 0) return { kind: "odbijeno", now: 0, add: 0, reads: 2 };
    const now = Math.floor(amount / 2);
    return { kind: "avans", now, add: amount - now, reads: 2 };
  }
  const word = (r) => (r.kind === "avans" ? `avans ${r.now}` : r.kind);
  const total = (w) => `naplaćeno ${w.charged}, dug ${w.debt}, čitanja ${w.reads}`;
  const fresh = (input) => ({ debt: input.debt, charged: 0, reads: 0 });
  const apply = (w, r) => { w.charged += r.now; w.debt += r.add; };

  // ---------- 0. zadatak ----------
  const Q = [{ x: 24, y: 76, w: 190, h: 58 }, { x: 278, y: 76, w: 204, h: 58 }, { x: 546, y: 76, w: 190, h: 58 }];
  const O = [{ x: 44, y: 184, w: 150, h: 40 }, { x: 305, y: 184, w: 150, h: 40 }, { x: 510, y: 184, w: 110, h: 40 }, { x: 632, y: 184, w: 104, h: 40 }];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pravilo koje usput traži još podataka", height: 320,
    lead: "Prodavnica prodaje na odloženo. Korpa prvo prikaže uslove, a tek na potvrdu se nešto naplati i upiše. Sme li se, zavisi od podataka koji se čitaju iz baze i od spore spoljne službe.",
    article: [
      ["Pravilo", `
        <ul><li>Do ${SMALL} se odobrava bez pitanja.</li>
        <li>Preko toga se gleda dug. Ako dug i nova kupovina zajedno ne prelaze ${LIMIT}, odobrava se.</li>
        <li>Ako prelaze, pita se da li je kupac ranije kasnio. Ko nije, plaća pola odmah, kao avans, a pola ide na dug. Ko jeste, biva odbijen.</li></ul>`],
      ["Šta se tačno traži", `
        <p>Svaka kupovina prođe kroz pravilo <b>dvaput</b>: prvo za pregled u korpi, pa za potvrdu. Oba puta mora da kaže isto. Pregled ne sme ništa da promeni.</p>`],
      ["Odakle se nastavlja", `
        <p>Na stranici <a href="../hexagonal/index.html">Hexagonal architecture</a>, u sceni „Čiste funkcije“, pravilo je dobilo sve brojeve odjednom, i tu je bilo najkraće rešenje. Ostalo je otvoreno šta kada se ne zna unapred koji će podaci trebati. Ovde treći podatak treba samo ponekad, a dovlači se sporo. To je taj slučaj.</p>`],
    ],
    frames(input) {
      const w = fresh(input), f = [], add = (o) => f.push({ debt: w.debt, charged: w.charged, i: -1, q: -1, ...o });
      add({ say: `Pravilo ima najviše tri pitanja. Prvo se rešava iz same kupovine, za drugo treba pročitati <b>dug</b>, a za treće pitati službu o <b>kašnjenjima</b>.` });
      input.list.forEach((a, i) => {
        const r = rule(a, w.debt, input.late), was = w.debt;
        for (let q = 0; q <= r.reads; q++) {
          const last = q === r.reads, out = last ? (q < 2 ? q : r.kind === "avans" ? 2 : 3) : -1;
          if (last) apply(w, r);
          const text = [`${code(`${a} ≤ ${SMALL}`)} je ${code(a <= SMALL)}.`, `Dug je ${code(was)}, i ${code(`${was} + ${a} ≤ ${LIMIT}`)} je ${code(was + a <= LIMIT)}.`, `Kašnjenja je bilo: ${code(input.late)}.`][q];
          add({ i, q, out, a, say: `Kupovina od ${code(a)}. ${text} ${last ? `Ishod: <b>${word(r)}</b>. Pročitanih podataka: ${code(r.reads)}.` : q ? "Ni to nije dovoljno, treba pitati i za kašnjenja." : "Bez duga se ne može odlučiti."}` });
        }
      });
      const n = input.list.map((a, i, l) => { const x = fresh(input); l.slice(0, i).forEach((b) => apply(x, rule(b, x.debt, input.late))); return rule(a, x.debt, input.late).reads; });
      add({ end: true, answer: `naplaćeno ${w.charged}, dug ${w.debt}`, say: `Tako treba da se završi dan: naplaćeno ${code(w.charged)}, dug ${code(w.debt)}. Broj potrebnih podataka po kupovini: ${code(n.join(", "))}. Zna se tek <b>usput</b>. A pregled pre svake potvrde ne sme da ostavi nikakav trag.` });
      return f;
    },
    draw(f, input) {
      const st = (q) => (f.q === q ? "active" : f.q > q ? "seen" : "idle"), T = [`iznos ≤ ${SMALL}?`, `dug + iznos ≤ ${LIMIT}?`, "kasnio ranije?"], L = ["ništa se ne čita", "čita se dug", "pita se služba"];
      return [...input.list.map((a, i) => mark.cell(`k${i}`, 24 + i * 130, 16, 118, 32, `kupovina ${a}`, { size: 12, state: i === f.i ? "active" : f.end || i < f.i ? "seen" : "idle" })),
        ...Q.flatMap((b, q) => box(`q${q}`, b, T[q], { lines: [L[q]], state: st(q) })),
        ...[0, 1].flatMap((q) => wire(`n${q}`, Q[q], Q[q + 1], { label: "ne", state: f.q > q ? "active" : "idle" })),
        ...O.flatMap((b, i) => box(`o${i}`, b, ["odobreno", "odobreno", "avans", "odbijeno"][i], { state: f.out === i ? (i === 3 ? "compare" : "found") : "idle" })),
        mark.link("a0", 119, 137, 119, 180, { arrow: true, state: f.out === 0 ? "active" : "idle" }), mark.link("a1", 380, 137, 380, 180, { arrow: true, state: f.out === 1 ? "active" : "idle" }),
        mark.link("a2", 580, 137, 566, 180, { arrow: true, state: f.out === 2 ? "active" : "idle" }), mark.link("a3", 700, 137, 684, 180, { arrow: true, state: f.out === 3 ? "active" : "idle" }),
        mark.text("d0", 130, 164, "da", { size: 12 }), mark.text("d1", 391, 164, "da", { size: 12 }), mark.text("d2", 556, 160, "ne", { size: 12, anchor: "end" }), mark.text("d3", 704, 168, "da", { size: 12 }),
        mark.text("s", 24, 276, `dug: ${f.debt}`, { size: 16, cls: "strong" }), mark.text("c", 200, 276, `naplaćeno sa kartice: ${f.charged}`, { size: 16, cls: "strong" }),
        ...(f.end ? [mark.text("e", 24, 304, "pregled mora da kaže isto što i potvrda, a da ne promeni ništa", { size: 14 })] : [])];
    },
  };

  // ---------- zajednički crtež za rešenja ----------
  const W = [{ x: 566, y: 34, w: 178, h: 56 }, { x: 566, y: 114, w: 178, h: 56 }, { x: 566, y: 194, w: 178, h: 56 }];
  const SH = { x: 286, y: 92, w: 220, h: 70 }, CO = { x: 286, y: 232, w: 220, h: 66 };
  /** Levo: pregled i potvrda svake kupovine, i šta je kupac pročitao. */
  const calls = (input, f) => input.list.flatMap((a, i) => ["pregled", "potvrda"].flatMap((t, k) => {
    const n = i * 2 + k, y = 34 + n * 46 + i * 6, w = f.said[n];
    return [mark.cell(`c${n}`, 16, y, 128, 36, `${t} ${a}`, { size: 13, state: n === f.at ? "active" : w ? "seen" : "idle" }), ...(w ? [mark.text(`w${n}`, 152, y + 23, w, { size: 13, cls: f.bad?.includes(n) ? "strong" : "" })] : [])];
  }));
  const world = (input, f) => [label("lw", 566, 24, "svet"),
    ...box("w0", W[0], "dug", { lines: [String(f.w.debt)], state: f.hit?.includes("debt") ? (f.wrong ? "compare" : "active") : f.end && f.off ? "compare" : "idle" }),
    ...box("w1", W[1], "kašnjenja", { lines: [String(input.late)], state: f.hit?.includes("late") ? "active" : "idle" }),
    ...box("w2", W[2], "kartica", { lines: [`naplaćeno: ${f.w.charged}`], state: f.hit?.includes("card") ? (f.wrong ? "compare" : "active") : f.end && f.off ? "compare" : "idle" }),
    mark.text("rd", 566, 284, `čitanja: ${f.w.reads}`, { size: 15, cls: "strong" })];
  const rays = (from, f) => ["debt", "late", "card"].map((k, i) => mark.link(`r${k}`, from.x + from.w + 3, from.y + from.h / 2, W[i].x - 4, W[i].y + 28, { arrow: true, state: f.hit?.includes(k) ? (f.wrong ? "compare" : "active") : "idle" }));
  const duo = (input, f) => [...calls(input, f), ...world(input, f), ...box("sh", SH, "ljuska", { lines: [f.sh ?? "čita i izvršava"], state: f.sh ? "active" : "idle" }), ...box("co", CO, "decide", { lines: [f.co ?? "samo odlučuje"], state: f.co ? (f.get ? "found" : "active") : "idle" }), ...rays(SH, f),
    mark.link("dn", 306, 165, 306, 228, { arrow: true, state: f.give ? "active" : "idle" }), mark.link("up", 486, 228, 486, 165, { arrow: true, state: f.get ? "found" : "idle" }),
    ...(f.give ? [mark.text("gv", 316, 188, f.give, { size: 12 })] : []), ...(f.get ? [mark.text("gt", 476, 216, f.get, { size: 13, anchor: "end", cls: "strong" })] : [])];
  const DEC = { odobreno: "Approve", avans: "Advance", odbijeno: "Refuse" };
  const steps = (input, fn) => {
    const w = fresh(input), said = [], f = [], add = (o) => f.push({ w: { ...w }, said: [...said], at: -1, ...o });
    fn({ w, said, add });
    return f;
  };
  const effects = (r) => (r.kind === "odbijeno" ? [] : r.kind === "avans" ? ["debt", "card"] : ["debt"]);
  /** Šta bi bilo tačno, za poređenje u poslednjem kadru. */
  const right = (input) => { const w = fresh(input); input.list.forEach((a) => { const r = rule(a, w.debt, input.late); w.reads += 2 * r.reads; apply(w, r); }); return w; };

  // ---------- 1. pomešano ----------
  const mixed = {
    id: "pomesano", tab: "1. Pravilo koje i radi", name: "Pravilo sa čitanjem i upisom", file: "mixed", title: "Odluka i upis su ista funkcija", height: 330,
    lead: "Funkcija <code>order</code> čita kad joj nešto zatreba, i odmah upisuje šta je odlučila. Kratka je i tačna. A onda korpi zatreba da sazna uslove, pre potvrde.",
    pro: "Najkraće, i čita samo ono što joj stvarno treba", con: "Ne može se saznati odluka, a da se ona i ne izvrši",
    article: [
      ["Zašto se ovako počinje", `
        <p>Tekst funkcije je tekst pravila, odozgo nadole. Podatak se dovuče tačno tamo gde se koristi, pa se ništa ne čita uzalud. Dok postoji samo potvrda, ovde nema greške.</p>`],
      ["Gde tačno pukne", `
        <p>Pregled treba da kaže uslove. Pravilo već postoji, a prepisivati ga je loša ideja, pa <code>preview</code> pozove <code>order</code>. Dobije tačan odgovor, i uz njega naplatu i upis. Kupac još nije ništa potvrdio.</p>`],
      ["Drugi kvar iz prvog", `
        <p>Pošto je pregled povećao dug, potvrda gleda drugačije brojeve i može da kaže <b>nešto drugo</b>. Primer „Pregled promeni odgovor“ to pokazuje: korpa kaže „odobreno“, a potvrda „odbijeno“, dok dug ostaje upisan.</p>`],
      ["Može li sa zastavicom", `
        <p>Prvo što padne na pamet je <code>order(amount, world, dry_run: bool)</code>, i <code>if !dry_run</code> ispred svakog upisa. Radi, dok neko ne doda novi upis i ne zaboravi <code>if</code>. Kompajler tu ne pomaže: obe varijante su ispravan kod.</p>`],
      ["Kada je dovoljno", `
        <p>Kad odluku niko ne traži bez izvršenja, i kad je proba sa pravom bazom jeftina. Skripta koja jednom noćno prepiše tabelu nema šta da dobije od podele.</p>`],
    ],
    frames: (input) => steps(input, ({ w, said, add }) => {
      const { list, late } = input, bad = [];
      add({ hl: ["pub fn order(amount: u32, world: &mut World) -> String {"], say: `Jedna funkcija drži i pravilo i pristup svetu: ${code("&mut World")}. Levo su pozivi redom, prvo pregled, pa potvrda.` });
      list.forEach((a, i) => [0, 1].forEach((k) => {
        const at = i * 2 + k, r = rule(a, w.debt, late), who = k ? "Potvrda" : "Pregled";
        if (r.reads > 0) { w.reads++; add({ at, hit: ["debt"], now: "čita dug", hl: ["let debt = world.read_debt();"], say: `${who} za ${code(a)}. Iznos je preko ${code(SMALL)}, pa pravilo samo čita dug: ${code(w.debt)}.` }); }
        if (r.reads > 1) { w.reads++; add({ at, hit: ["late"], now: "pita službu", hl: ["if world.read_late() > 0 {"], say: `${code(`${w.debt} + ${a}`)} prelazi ${code(LIMIT)}, pa pita i za kašnjenja: ${code(late)}.` }); }
        apply(w, r); said.push(word(r));
        const wrote = effects(r).length > 0;
        if (k === 0 && wrote) bad.push(at);
        add({ at, hit: effects(r), wrong: k === 0 && wrote, now: wrote ? "upisuje" : "odbija", bad: [...bad],
          hl: [r.kind === "avans" ? "world.charged += now;" : r.kind === "odbijeno" ? 'return "odbijeno".to_string();' : "world.debt += amount;", ...(k ? [] : ["order(amount, world)"])],
          say: k === 0 ? (wrote ? `Korpa je dobila uslove: „${word(r)}“. Ali funkcija je usput i <b>upisala</b>${r.now ? `, i naplatila ${code(r.now)}` : ""}. Dug je sada ${code(w.debt)}, a ništa nije potvrđeno.` : `Korpa kaže „odbijeno“. Ovde nije bilo šta da se upiše.`) : `Potvrda: „${word(r)}“${said[at] !== said[at - 1] ? `, a korpa je malopre rekla „<b>${said[at - 1]}</b>“` : ""}. Dug je ${code(w.debt)}, a naplaćeno ${code(w.charged)}.` });
      }));
      const ok = right(input), off = ok.debt !== w.debt || ok.charged !== w.charged, split = list.some((_, i) => said[i * 2] !== said[i * 2 + 1]);
      add({ end: true, off, bad, answer: total(w), hl: ["pub fn preview(amount: u32, world: &mut World) -> String {"], say: off ? `Dug je ${code(w.debt)} umesto ${code(ok.debt)}, a naplaćeno ${code(w.charged)} umesto ${code(ok.charged)}. Pravilo je tačno. Pogrešno je što se <b>ne može pitati bez posledica</b>.` : split ? `Zbir je slučajno onaj koji treba, a put do njega nije. Dug je upisan pri <b>pregledu</b>, a potvrda je odbijena: kupac duguje za robu koju nije dobio.` : `Ovog puta je sve odbijeno, pa pregled nije imao šta da pokvari.` });
    }),
    draw(f, input) {
      const B = { x: 286, y: 110, w: 220, h: 90 };
      return [...calls(input, f), ...world(input, f), ...box("b", B, "order", { lines: ["pravilo, čitanje i upis", f.now ?? "čeka poziv"], state: f.wrong ? "compare" : f.now ? "active" : "idle" }), ...rays(B, f)];
    },
  };

  // ---------- 2. sve unapred ----------
  const ahead = {
    id: "unapred", tab: "2. Sve unapred", name: "Čisto pravilo, svi podaci unapred", file: "read_all", title: "Ljuska donese sve, pravilo samo računa", height: 330,
    lead: "Pravilo postaje čista funkcija, i vraća <b>odluku kao podatak</b>. Pregled je prikaže, a potvrda je izvrši. Da pravilo ne bi moralo da pita, ljuska unapred pročita sve što bi moglo da zatreba.",
    pro: "Pravilo je jedna funkcija nad brojevima, i pregled ne može da pokvari ništa", con: "Svaki poziv plaća i podatke koji mu ne trebaju, i zavisi od službe koja mu ne treba",
    article: [
      ["Šta je popravljeno", `
        <p><code>decide</code> ne dobija <code>World</code>, nego tri broja. Ne može da upiše, jer nema gde. Njen rezultat je <code>Decision</code>: opis onoga što <i>treba</i> uraditi. Pregled i potvrda polaze od iste odluke i razilaze se tek posle nje.</p>`],
      ["Šta je cena", `
        <p>Potpis <code>decide(amount, debt, late)</code> kaže da su uvek potrebna sva tri. Ljuska zato i za kupovinu od 800 čita dug i pita spoljnu službu, iako pravilo te brojeve ni ne pogleda.</p>
        <p>Nije samo reč o vremenu. Ako služba za kašnjenja ne radi, staje i mala kupovina, kojoj služba uopšte nije trebala.</p>`],
      ["Lek koji pravi novu nevolju", `
        <p>Ljuska može da kaže: ako je iznos do ${SMALL}, ne čitaj ništa. Tada čita manje, ali je broj ${SMALL} sada na dva mesta, i jedno od njih je u kodu koji ne bi smeo da ima pravila. Kad se granica promeni, ljuska neće dovući podatak koji pravilu treba.</p>`],
      ["Kada je ovo najbolje", `
        <p>Kad je sve što treba već tu: jedan upit vrati ceo zapis, ili su podaci u memoriji. Tada je ovo i najkraće i najjasnije, i sledeće rešenje bi bilo višak.</p>`],
    ],
    frames: (input) => steps(input, ({ w, said, add }) => {
      const { list, late } = input;
      let waste = 0;
      add({ hl: ["pub fn decide(amount: u32, debt: u32, late: u32) -> Decision {"], say: `Funkcija je podeljena. Dole je pravilo: tri broja uđu, odluka izađe. Gore je ljuska, jedina koja dira svet.` });
      list.forEach((a, i) => [0, 1].forEach((k) => {
        const at = i * 2 + k, r = rule(a, w.debt, late), give = `${a}, ${w.debt}, ${late}`, get = DEC[r.kind];
        w.reads += 2; waste += 2 - r.reads;
        if (k === 0) {
          add({ at, sh: "čita sve", hit: ["debt", "late"], hl: ["let debt = world.read_debt();", "let late = world.read_late();"], say: `Pregled za ${code(a)}. Ljuska čita i dug i kašnjenja, jer <b>ne zna</b> šta će pravilu trebati.` });
          said.push(word(r));
          add({ at, sh: "prikazuje", co: `decide(${give})`, give: "iznos, dug, kašnjenja", get, hl: ["decide(amount, debt, late)", "text(ask(amount, world))"], say: `Odluka je ${code(get)}. Ljuska je samo prikaže: „${word(r)}“. ${r.reads < 2 ? `Od dva pročitana podatka pravilo je pogledalo: ${code(r.reads)}.` : "Ovde su oba podatka zaista trebala."}` });
        } else {
          add({ at, sh: "čita sve ponovo", co: `decide(${give})`, give: "iznos, dug, kašnjenja", get, hit: ["debt", "late"], hl: ["let decision = ask(amount, world);"], say: `Potvrda kreće iz početka: opet dva čitanja, i ista odluka.` });
          apply(w, r); said.push(word(r));
          add({ at, sh: r.kind === "odbijeno" ? "nema šta" : "izvršava", hit: effects(r), hl: [{ odobreno: "Decision::Approve { on_debt } => world.debt += on_debt,", avans: "world.charged += now;", odbijeno: "Decision::Refuse => {}" }[r.kind]], say: r.kind === "odbijeno" ? `Odluka je ${code("Refuse")}, pa ljuska ne upisuje ništa.` : `Tek sada se nešto menja: dug je ${code(w.debt)}${r.now ? `, a sa kartice je uzeto ${code(r.now)}` : ""}.` });
        }
      }));
      add({ end: true, answer: total(w), hl: ["fn ask(amount: u32, world: &mut World) -> Decision {"], say: `Ishod je tačan: dug ${code(w.debt)}, naplaćeno ${code(w.charged)}. Čitanja je bilo ${code(w.reads)}, a nepotrebnih među njima ${code(waste)}.` });
    }),
    draw: (f, input) => duo(input, f),
  };

  // ---------- 3. pravilo pita ----------
  const known = (d, l) => `dug ${d ?? "?"}, kasni ${l ?? "?"}`;
  const asking = {
    id: "koraci", tab: "3. Pravilo pita", name: "Pravilo koje vraća pitanje", file: "steps", title: "„Fali mi dug“ je takođe odgovor", height: 330, best: true,
    lead: "Čista funkcija ne sme da čita, ali sme da <b>kaže</b> šta joj fali. Umesto odluke vrati pitanje, ljuska donese podatak, i pozove je ponovo.",
    pro: "Pravilo je čisto, a čita se samo ono što zaista treba; i redosled pitanja može da se proveri", con: "Tri tipa i petlja umesto jednog poziva; pravilo se izvršava više puta od početka",
    article: [
      ["Ideja", `
        <p>Odgovor pravila više nije samo odluka, nego <code>Step</code>: ili <code>Done</code> sa odlukom, ili <code>NeedDebt</code>, ili <code>NeedLate</code>. Pitanje je običan podatak, kao i odluka. Ljuska ne zna <i>zašto</i> dug treba, samo ume da ga donese.</p>`],
      ["Zašto se kreće od početka", `
        <p><code>decide</code> ne pamti dokle je stigla. Svaki put prođe celo pravilo, sa onim što je u <code>Known</code>. Zbog toga nema skrivenog stanja: isti ulaz uvek daje isti odgovor. Ponavlja se samo nekoliko poređenja, a čitanja se ne ponavljaju.</p>`],
      ["Zašto se petlja završava", `
        <p>Pravilo pita za podatak samo ako je njegovo polje <code>None</code>, a ljuska posle svakog pitanja upiše <code>Some</code> baš u to polje. Polja su dva, pa su i pitanja najviše dva. Test <code>never_asks_twice</code> to proverava. Zamka: ljuska koja na pitanje ne upiše ništa vrti se zauvek.</p>`],
      ["Šta sada može da se proveri", `
        <p>Bez ijedne zamene za bazu: <code>decide(800, Known::default())</code> je odmah <code>Done</code>, dakle za malu kupovinu se <b>ne čita ništa</b>. Kod portova se za to pravi lažna baza koja broji pozive.</p>`],
      ["Odluka kao vrednost", `
        <p><code>execute</code> je jedino mesto koje menja svet, i u njemu nema nijednog uslova iz pravila. Odluku je isto tako moguće zapisati, uporediti ili poslati nekom na odobrenje. <code>match</code> nema granu <code>_</code>, pa nova vrsta odluke ne prolazi prevođenje (E0004) dok ljuska ne nauči da je izvrši.</p>
        <p>U odluci piše <b>koliko da se doda</b> na dug, a ne koliki dug treba da bude. Tako se ne gubi izmena koju je u međuvremenu napravio neko drugi. Granica od ${LIMIT} ipak može da se pređe; to je druga slika u tabu „Dublje“.</p>`],
    ],
    frames: (input) => steps(input, ({ w, said, add }) => {
      const { list, late } = input;
      let all = 0;
      add({ hl: ["pub enum Step {"], say: `Pravilo je i dalje čisto, ali ima i treću mogućnost: umesto odluke može da vrati ${code("NeedDebt")} ili ${code("NeedLate")}.` });
      list.forEach((a, i) => {
        const r = rule(a, w.debt, late), get = DEC[r.kind], d = w.debt;
        const doneLine = { 0: "if amount <= 1000 {", 1: "if debt + amount <= 5000 {", 2: r.kind === "avans" ? "on_debt: amount - now," : "return Step::Done(Decision::Refuse);" }[r.reads];
        let at = i * 2;
        if (r.reads > 0) {
          add({ at, sh: "pita pravilo", co: "fali dug", give: known(), get: "NeedDebt", hl: ["return Step::NeedDebt;"], say: `Pregled za ${code(a)}. Zna se samo iznos, i on nije dovoljan. Pravilo <b>ne čita</b> dug, nego kaže da mu treba.` });
          w.reads++; all++;
          add({ at, sh: "donosi dug", hit: ["debt"], hl: ["Step::NeedDebt => known.debt = Some(world.read_debt()),"], say: `Ljuska donosi dug, ${code(d)}, i ponovo zove pravilo.` });
        }
        if (r.reads > 1) {
          add({ at, sh: "pita pravilo", co: "fale kašnjenja", give: known(d), get: "NeedLate", hl: ["return Step::NeedLate;"], say: `Kreće se od početka, ali sa više znanja. ${code(`${d} + ${a}`)} prelazi ${code(LIMIT)}, pa sada fali i podatak o kašnjenjima.` });
          w.reads++; all++;
          add({ at, sh: "pita službu", hit: ["late"], hl: ["Step::NeedLate => known.late = Some(world.read_late()),"], say: `Tek ovde se pita spora služba. Kašnjenja: ${code(late)}.` });
        }
        said.push(word(r));
        const give = known(r.reads > 0 ? d : null, r.reads > 1 ? late : null);
        add({ at, sh: "prikazuje", co: "zna dovoljno", give, get, hl: [doneLine, "text(ask(amount, world))"], say: `${r.reads ? "Sada je dovoljno" : `Pregled za ${code(a)}: dovoljan je sam iznos`}. Odluka je ${code(get)}, i korpa prikazuje „${word(r)}“. ${r.reads ? "Ništa nije upisano." : "<b>Nijedno čitanje</b>, i ništa nije upisano."}` });
        at++;
        w.reads += r.reads; all += r.reads;
        add({ at, sh: "pita ispočetka", co: "ista odluka", give, get, hit: ["debt", "late"].slice(0, r.reads), hl: ["let decision = ask(amount, world);"], say: `Potvrda prolazi isti put${r.reads ? `, uz čitanja: ${code(r.reads)}` : ""}. Između pregleda i potvrde se nešto moglo promeniti, pa se odluka ne prepisuje iz korpe.` });
        apply(w, r); said.push(word(r));
        add({ at, sh: r.kind === "odbijeno" ? "nema šta" : "izvršava", hit: effects(r), hl: [{ odobreno: "Decision::Approve { on_debt } => world.debt += on_debt,", avans: "world.charged += now;", odbijeno: "Decision::Refuse => {}" }[r.kind], "execute(decision, world);"], say: r.kind === "odbijeno" ? `${code("Refuse")} ne menja ništa.` : `${code("execute")} radi ono što u odluci piše: na dug ide ${code(r.add)}${r.now ? `, a sa kartice ${code(r.now)}` : ""}. Dug je sada ${code(w.debt)}.` });
      });
      const max = list.length * 4;
      add({ end: true, answer: total(w), hl: ["fn execute(decision: Decision, world: &mut World) {"], say: `Ishod je tačan: dug ${code(w.debt)}, naplaćeno ${code(w.charged)}. Čitanja je bilo ${code(all)}${all < max ? `, a sa čitanjem unapred bi ih bilo ${code(max)}` : ", koliko i sa čitanjem unapred, jer je sve zaista trebalo"}.` });
    }),
    draw: (f, input) => duo(input, f),
  };

  const compare = {
    verdictTitle: "Izabrano: pravilo koje vraća pitanje",
    verdict: () => `<p>Pregled bez posledica traži da odluka bude podatak, i to daju oba čista rešenja. Razlika je u tome ko zna koji su podaci potrebni. Ovde je jedan od njih kod spore spoljne službe, a treba samo velikim kupovinama, pa to treba da kaže pravilo, a ne ljuska.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad su svi podaci već pri ruci. Tada „sve unapred“ daje isto sa jednim pozivom, bez petlje i bez dva dodatna tipa. Većina pravila je takva, i od toga treba početi.</li>
      <li><b>I gde još:</b> kad koraka ima mnogo, i svaki zavisi od odgovora na prethodni. <code>Known</code> tada naraste, i lakše se čita običan postupak iza portova, kao na stranici <a href="../hexagonal/index.html">Hexagonal architecture</a>.</li>
      <li><b>Šta ne rešava nijedno:</b> između odluke i upisa svet može da se promeni.</li>
      <li><b>Brzina nije merena.</b> Broj čitanja je prebrojan, a koliko jedno traje, zavisi od baze i službe.</li></ul>`,
    article: [
      ["Dug 2500, kupovine 800 i 3000, uz pregled pre svake potvrde", `
        <table><thead><tr><th></th><th>pravilo koje i radi</th><th>sve unapred</th><th>pravilo pita</th></tr></thead><tbody>
        <tr><td>naplaćeno, treba 1500</td><td><b>3000</b></td><td>1500</td><td>1500</td></tr>
        <tr><td>dug, treba 4800</td><td><b>7100</b></td><td>4800</td><td>4800</td></tr>
        <tr><td>čitanja</td><td>4</td><td>8</td><td>4</td></tr></tbody></table>
        <p>Podebljano je pogrešno. Iste brojeve proverava test <code>page_example</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>pravilo koje i radi</th><th>sve unapred</th><th>pravilo pita</th></tr></thead><tbody>
        <tr><td>granica za male je 1500</td><td>jedan broj</td><td>jedan broj</td><td>jedan broj</td></tr>
        <tr><td>zapiši svaku odluku i zašto</td><td>red u svakoj grani</td><td>jedan red posle <code>ask</code></td><td>jedan red posle <code>ask</code></td></tr>
        <tr><td>treba i četvrti podatak, samo ponekad</td><td>čitanje na licu mesta</td><td>nov parametar, i još jedno čitanje za svaku kupovinu</td><td>novo polje u <code>Known</code>, novo pitanje i grana u ljusci</td></tr>
        <tr><td>služba za kašnjenja ne radi</td><td>male kupovine rade</td><td>staje sve</td><td>male kupovine rade</td></tr>
        <tr><td>test: za 800 se ne čita ništa</td><td>lažna baza koja broji</td><td>netačno, čita se</td><td>jedna tvrdnja nad <code>decide</code></td></tr></tbody></table>`],
      ["Iz Rust sveta", `
        <ul><li><b><code>std::process::Command</code></b> je opis programa koji treba pokrenuti. Može da se sastavi, da mu se pročitaju ime i argumenti (<code>get_program</code>, <code>get_args</code>) i da se nikad ne pokrene. Svet se dira tek na <code>status</code>, <code>output</code> ili <code>spawn</code>.</li>
        <li><b>Paket <code>quinn-proto</code></b> je ista podela u velikom: pravila mrežnog protokola QUIC, bez ijednog poziva mreži. Ni trenutno vreme ne uzima sam od sistema, nego ga dobija spolja. Mrežu dodaje paket <code>quinn</code>. Nije korišćen ovde.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pravilo koje dobije funkcije za čitanje.</b> <code>decide(amount, || read_debt(), || read_late())</code> je kraće i takođe ne čita uzalud. Ali tada pravilo samo pokreće čitanje, mora da zna da ono može i da ne uspe, i ne može da se zaustavi između dva pitanja. To je port, samo bez imena.</li>
        <li><b>Zastavica <code>dry_run</code>.</b> Opisana uz prvo rešenje; čuva je samo pažnja.</li>
        <li><b>Transakcija koja se na kraju poništi.</b> Pregled uradi sve, pa vrati bazu. Radi za bazu, a ne i za karticu.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const DV = { x: 24, y: 96, w: 230, h: 66 }, USE = [["prikaži", "text(d) u korpi"], ["izvrši", "execute(d, world)"], ["zapiši", "red u dnevniku"], ["proveri", "assert_eq!(d, ...)"]];
  const value = {
    label: "Ista odluka, četiri upotrebe", height: 260,
    frames: () => [
      { n: 0, say: "<code>decide</code> je završila. Na stolu je vrednost: naplati 1500 odmah, 1500 dodaj na dug. Još se ništa nije desilo." },
      { n: 1, say: "Korpa je pretvori u tekst." },
      { n: 2, say: "Potvrda je izvrši. To je jedina od ove četiri strelice koja menja svet." },
      { n: 3, say: "Može i da se zapiše, pa se kasnije zna <b>šta je odlučeno</b>, čak i ako izvršenje nije uspelo." },
      { n: 4, say: "A test je samo uporedi. Dok su odluka i upis bili jedno, postojala je samo druga strelica." },
    ],
    draw(f) {
      const m = [label("l", 24, 84, "podatak"), ...box("d", DV, "Decision::Advance", { lines: ["now: 1500, on_debt: 1500"], state: f.n ? "found" : "active" })];
      USE.slice(0, f.n).forEach(([t, s], i) => { const b = { x: 480, y: 12 + i * 60, w: 230, h: 50 }; m.push(...box(`u${i}`, b, t, { lines: [s], state: i === f.n - 1 ? "active" : i === 1 ? "compare" : "idle" }), mark.link(`w${i}`, 257, 129, 476, b.y + 25, { arrow: true, state: i === f.n - 1 ? "active" : "idle" })); });
      return m;
    },
  };
  const stale = {
    label: "Svet se promeni između odluke i upisa", height: 260,
    frames: () => [
      { d: 1500, a: "pročitano: 1500", b: "pročitano: 1500", say: "Isti kupac, dva prozora. Oba pročitaju dug 1500, i oba traže još 3000." },
      { d: 1500, a: "Approve 3000", b: "Approve 3000", ok: true, say: "Obe odluke su <b>tačne</b> za ono što je pročitano: 1500 + 3000 ne prelazi 5000." },
      { d: 7500, a: "upisano", b: "upisano", bad: true, say: "Obe se izvrše. Dug je 7500. Pravilo nije pogrešilo, i test pravila ovo ne može da otkrije: greška je u ljusci." },
      { d: 4500, a: "upisano", b: "dug nije 1500", fix: true, say: "Lek je u ljusci: upiši <b>samo ako je dug i dalje 1500</b>. Prvi upis prođe. Drugi vidi 4500 i ne upisuje ništa." },
      { d: 4500, a: "upisano", b: "NeedLate", fix: true, again: true, say: "Drugi onda ponovo pita pravilo, sada sa dugom 4500, i dobije drugačiji odgovor. Pošto pregled ništa ne menja, ponavljanje je bezopasno." },
    ],
    draw(f) {
      const A = { x: 24, y: 30, w: 200, h: 60 }, B = { x: 24, y: 150, w: 200, h: 60 }, D = { x: 500, y: 86, w: 220, h: 68 };
      return [...box("a", A, "prvi prozor", { lines: [f.a], state: f.bad ? "compare" : f.fix ? "found" : "active" }), ...box("b", B, "drugi prozor", { lines: [f.b], state: f.bad || (f.fix && !f.again) ? "compare" : "active" }), ...box("d", D, `dug: ${f.d}`, { lines: ["granica 5000"], state: f.bad ? "compare" : f.fix ? "found" : "idle" }),
        ...wire("wa", A, D, { state: f.bad ? "compare" : f.ok ? "idle" : "active" }), ...wire("wb", B, D, { state: f.bad ? "compare" : f.fix && !f.again ? "ghost" : f.ok ? "idle" : "active" }),
        mark.text("t", 380, 244, f.bad ? "granica je pređena" : f.fix ? "upis samo ako je dug isti kao pri čitanju" : "obe odluke polaze od istog broja", { anchor: "middle", size: 14, cls: "strong" })];
    },
  };

  LC.start({
    title: "Functional core, imperative shell", group: "Layers", home: "architecture/index.html", strict: true,
    summary: "Pravilo samo odlučuje, ili kaže koji mu podatak fali, a ljuska oko njega čita i izvršava.",
    input: {
      fields: [{ id: "debt", label: "dug", size: 5 }, { id: "late", label: "kašnjenja", size: 3 }, { id: "list", label: "kupovine", size: 18 }],
      presets: [
        { label: "Mala pa velika kupovina", values: { debt: "2500", late: "0", list: "800, 3000" } },
        { label: "Pregled promeni odgovor", values: { debt: "1500", late: "1", list: "3000" } },
        { label: "Samo male", values: { debt: "4000", late: "2", list: "500, 900, 1000" } },
        { label: "Odbijeno", values: { debt: "4500", late: "3", list: "2000" } },
        { label: "Tri različita ishoda", values: { debt: "1000", late: "0", list: "700, 2500, 4001" } },
      ],
      parse(v) {
        const int = (t, lo, hi, name) => { if (!/^\d{1,4}$/.test(t) || +t < lo || +t > hi) throw new Error(`${name}: ceo broj od ${lo} do ${hi}.`); return +t; };
        const list = v.list.split(/[\s,]+/).filter(Boolean);
        if (!list.length || list.length > 3) throw new Error("Za prikaz treba od 1 do 3 kupovine.");
        return { debt: int(v.debt.trim(), 0, 9999, "Dug"), late: int(v.late.trim(), 0, 9, "Kašnjenja"), list: list.map((t) => int(t, 1, 9999, "Kupovina")) };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n);
        return { debt: r(6000), late: r(3), list: Array.from({ length: 1 + r(3) }, () => 1 + r(r(2) ? 1200 : 6000)) };
      },
      // Pomešano pravilo izvrši i pregled, pa se od njega traži baš to. Broj čitanja se proverava posebno.
      valid({ debt, late, list }, answer, scene) {
        let paid = 0, owed = debt, reads = 0;
        const all = scene.id === "pomesano" ? list.flatMap((a) => [[a, 1], [a, 1]]) : list.map((a) => [a, 2]);
        for (const [a, times] of all) {
          const small = a < 1001, fits = owed + a < 5001;
          reads += times * (scene.id === "unapred" ? 2 : small ? 0 : fits ? 1 : 2);
          if (small || fits) owed += a;
          else if (!late) { paid += (a - (a % 2)) / 2; owed += (a + (a % 2)) / 2; }
        }
        return answer === `naplaćeno ${paid}, dug ${owed}${scene.id === "zadatak" ? "" : `, čitanja ${reads}`}`;
      },
    },
    scenes: [task, mixed, ahead, asking],
    compare,
    deep: {
      title: "Functional core, imperative shell, dublje",
      figures: { "Struktura": value, "Rešenje": stale },
      article: [
        ["Problem", `
          <p>Funkcija koja odlučuje obično i radi: pročita, uporedi, upiše. Zato se odluka ne može videti pre nego što se desi, a svaka provera pravila traži bazu i službu. Čim odluka zatreba na još jednom mestu, za pregled, za izveštaj ili za objašnjenje kupcu, posledice idu sa njom.</p>`],
        ["Rešenje", `
          <p>Podeli funkciju po pitanju <b>da li dira svet</b>. Sve što samo računa ide u jezgro, i vraća podatke: odluku, ili pitanje. Sve što čita i menja ide u ljusku, koja je kratka i nema šta da odlučuje.</p>
          <p>Time greška iz pravila postaje laka za proveru, ali ne nestaju greške ljuske. Najčešća je na slici: odluka doneta nad podatkom koji više ne važi. Brojeve sa slike proverava test <code>stale_decision_breaks_the_limit</code>.</p>`],
        ["Analogija", `
          <p>Šahista koji igra dopisno. Dobije položaj, i na papir napiše potez. Figure ne dira. Ako mu fali podatak, napiše „pošaljite mi poslednja dva poteza“. Pošta nosi pisma i ne ume da igra šah. Papir sa potezom može da se pokaže treneru pre slanja, i to partiju ne menja.</p>`],
        ["Struktura", `
          <ul><li><b>Jezgro</b>: <code>decide</code>. Ne dobija ni vezu, ni sat, ni slučajne brojeve; ako mu treba vreme, dobije ga kao broj.</li>
          <li><b>Odluka</b>: <code>Decision</code>, šta treba uraditi.</li>
          <li><b>Pitanje</b>: <code>Step::NeedDebt</code> i <code>Step::NeedLate</code>, šta fali.</li>
          <li><b>Znanje</b>: <code>Known</code>, šta je do sada doneto.</li>
          <li><b>Ljuska</b>: <code>ask</code> donosi, <code>execute</code> izvršava.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Odluka treba i bez izvršenja: pregled, objašnjenje, zapis, odobrenje druge osobe.</li>
          <li>Pravilo ima mnogo grana, a okolina je spora ili skupa.</li>
          <li>Isto pravilo treba da radi i nad starim podacima, na primer „šta bi bilo da je granica bila 6000“.</li></ul>
          <p>Ne primenjuje se kad pravila nema. Kod koji pročita fajl i pošalje ga dalje je sav ljuska, i jezgro bi bilo prazno.</p>`],
        ["Kako se implementira", `
          <ol><li>U postojećoj funkciji obeleži svaki red koji čita ili menja nešto spolja.</li>
          <li>Upise zameni jednim povratnim tipom, sa po jednom vrednošću za svaki ishod.</li>
          <li>Čitanja premesti ispred, a pročitano predaj kao parametre. Ovde najčešće može da se stane.</li>
          <li>Ako je neko čitanje skupo a retko potrebno, uvedi pitanje umesto njega.</li>
          <li>Ljusku proveri sa malo testova i pravom bazom, a jezgro sa mnogo njih, bez ičega.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pregled i potvrda ne mogu da se raziđu u pravilu, jer je jedno.</li>
          <li><b>Za:</b> test prođe kroz 756 spojeva dva iznosa, duga i kašnjenja bez ijedne zamene za bazu.</li>
          <li><b>Protiv:</b> put jedne kupovine se čita na dva mesta, u jezgru i u ljusci.</li>
          <li><b>Protiv:</b> ljuska izgleda prejednostavno da bi se proveravala, a baš u njoj ostaju redosled, ponavljanje i zastareli podaci.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../hexagonal/index.html"><b>Hexagonal architecture</b></a>: tamo jezgro <i>zove</i> svet kroz port, ovde ga svet zove i donosi mu podatke. Često stoje zajedno: portovi oko postupka, čiste funkcije u njemu.</li>
          <li><a href="../../patterns/command/index.html"><b>Command</b></a>: i odluka je naredba zapisana kao podatak. Ovde naredbu ne pravi korisnik, nego pravilo.</li>
          <li><a href="../event_sourcing/index.html"><b>Event sourcing</b></a>: odluka se zapiše kao događaj, a stanje se računa iz zapisa.</li>
          <li><a href="../../rust_patterns/match_exhaustive/index.html"><b>Exhaustive match</b></a>: zašto ljuska ne može da preskoči novu vrstu odluke.</li><li><a href="../../rust_patterns/inject_clock/index.html"><b>Inject the clock</b></a>: isto načelo na najmanjem primeru: vreme i slučajan broj kao argumenti.</li><li><a href="../../rust_patterns/lazy_side_effects/index.html"><b>No side effects in map</b></a>: isto razdvajanje računa i izmene, u jednom lancu iteratora.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/process/struct.Command.html" target="_blank" rel="noopener">std::process::Command</a>, <a href="https://docs.rs/quinn-proto/latest/quinn_proto/" target="_blank" rel="noopener">quinn-proto</a>, i snimak <a href="https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell" target="_blank" rel="noopener">Functional Core, Imperative Shell</a> istog imena.</p>`],
      ],
    },
  });
})();
