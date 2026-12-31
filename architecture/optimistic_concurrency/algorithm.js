// Optimistic concurrency control: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { anchor: "middle", size: 15, cls: "strong", ...o });
  const UP = { a: "A", b: "B" }, other = (w) => (w === "a" ? "b" : "a");
  const apply = (w, item, input) => (w === "a" ? { ...item, price: input.price } : { ...item, stock: item.stock - input.sold });
  const start = (input) => ({ price: input.old, stock: input.stock });
  const text = (i) => `cena ${i.price}, lager ${i.stock}`;

  // ---------- 0. zadatak ----------
  const ORDERS = ["aabb", "bbaa", "abab", "abba", "baab", "baba"];
  /** Ceo obrazac se upiše preko reda, bez ikakve provere. */
  function overwrite(order, input) {
    let db = start(input);
    const form = {};
    for (const w of order) if (form[w]) db = apply(w, form[w], input); else form[w] = db;
    return db;
  }
  const lost = (db, input) => (db.price !== input.price ? "cena" : db.stock !== input.stock - input.sold ? "prodaja" : null);
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva obrasca, jedan zapis", height: 330,
    lead: "Dva radnika otvore isti artikal. Jedan menja cenu, drugi upisuje prodaju. Oba sačuvaju, i oba dobiju potvrdu. Koliko izmena je u bazi?",
    article: [
      ["Šta se tačno traži", `
        <p>Posle oba upisa u bazi treba da budu <b>obe</b> izmene: nova cena i manji lager. Ako to ne može, onaj čija izmena nije prošla mora to da sazna. Najgori ishod je potvrda za izmenu koje nema.</p>`],
      ["Zašto se gubi izmena drugog polja", `
        <p>Radnici ne diraju isto polje, pa deluje da ne mogu da smetaju jedan drugom. Ali obrazac je <b>slika celog zapisa</b> iz trenutka otvaranja, i čuva se ceo. Uz svoju izmenu svako upiše i staru vrednost tuđeg polja.</p>
        <p>Ovo se zove <i>lost update</i>, izgubljena izmena.</p>`],
      ["Transakcija oko upisa ne pomaže", `
        <p>Otvaranje i čuvanje obrasca su dva odvojena zahteva, sa minutima između njih. Svaki je sam za sebe ispravna transakcija. Baza ne zna da drugi zahtev počiva na onome što je prvi pročitao, dok joj se to ne kaže.</p>`],
    ],
    frames(input) {
      const f = [{ n: 0, say: `Svaki radnik radi dva koraka: otvori zapis, pa ga sačuva. Radnik A menja cenu ${code(input.old)} na ${code(input.price)}, a radnik B prodaje ${code(input.sold)} od ${code(input.stock)}. Koraci mogu da se poređaju na šest načina.` }];
      const why = [
        `A završi pre nego što B otvori. B na ekranu već ima novu cenu, pa je u bazi ispravno.`,
        `Isto i obrnuto. Dok se radi jedno za drugim, sve je u redu, i tako izgleda svaka proba iz ruke.`,
        `Sada B otvori <b>pre</b> nego što A sačuva. Na ekranu ima staru cenu, i njegovo čuvanje je vrati u bazu. Izmena cene je nestala.`,
        `Isto preklapanje, ali poslednji čuva A. On vraća stari lager, pa je nestala <b>prodaja</b>.`,
        `B je otvorio prvi, ali i dalje čuva poslednji. Opet nestaje cena.`,
        `Poslednji čuva A, i opet nestaje prodaja. Uvek strada onaj ko je sačuvao <b>prvi</b>.`,
      ];
      why.forEach((say, i) => f.push({ n: i + 1, now: i, say }));
      f.push({ n: 6, end: true, answer: "izgubljeno u 4 od 6 redosleda", say: `U četiri od šest redosleda jedna izmena nestane, a niko nije dobio grešku. Zajedničko im je da su <b>oba otvaranja pre prvog čuvanja</b>. Baš to neko mora da primeti.` });
      return f;
    },
    draw(f, input) {
      const m = [label("h1", 16, 26, "koraci, sleva nadesno"), label("h2", 500, 26, "na kraju u bazi")];
      ORDERS.forEach((o, i) => {
        const y = 38 + i * 48, on = i < f.n, end = overwrite(o, input), bad = !!lost(end, input), seen = {};
        [...o].forEach((w, k) => {
          const save = seen[w], early = bad && k < 2;
          seen[w] = true;
          m.push(mark.cell(`c${i}_${k}`, 16 + k * 116, y, 110, 36, on ? `${UP[w]} ${save ? "čuva" : "otvara"}` : "", { size: 13, state: !on ? "ghost" : f.end ? (early ? "compare" : "dim") : f.now === i ? "active" : "seen" }));
        });
        m.push(mark.cell(`r${i}`, 500, y, 244, 36, on ? text(end) : "", { size: 14, state: !on ? "ghost" : bad ? "compare" : "found" }));
      });
      return m;
    },
  };

  // ---------- 1. do 4. isti redosled, četiri načina čuvanja ----------
  const CARD = { a: 16, db: 285, b: 554 }, W = 190, TOP = 44;
  function draw(f) {
    const m = [], third = f.extra != null;
    const field = (k, x, i, t, state) => m.push(mark.cell(k, x, TOP + i * 38, W, 34, t, { size: 14, state }));
    m.push(label("ta", CARD.a, 32, "obrazac radnika A"), label("td", CARD.db, 32, "baza"), label("tb", CARD.b, 32, "obrazac radnika B"));
    const dbState = (k) => (f.wrong?.includes(k) ? "compare" : f.end ? "found" : f.wrote ? "active" : "idle");
    field("dp", CARD.db, 0, `cena ${f.db.price}`, dbState("price")); field("ds", CARD.db, 1, `lager ${f.db.stock}`, dbState("stock"));
    if (third) field("dx", CARD.db, 2, f.extra, f.held ? "seen" : f.clash ? "compare" : f.wrote ? "active" : "idle");
    for (const w of ["a", "b"]) {
      const g = f.form[w], x = CARD[w], mine = w === "a" ? "price" : "stock";
      ["price", "stock"].forEach((k, i) => field(`${w}${i}`, x, i, g ? `${k === "price" ? "cena" : "lager"} ${g.item[k]}` : "", !g ? "ghost" : g.done ? "dim" : g.item[k] !== f.db[k] && k !== mine ? "compare" : k === mine && g.edited ? "active" : "idle"));
      if (third) field(`${w}2`, x, 2, g?.version ? `verzija ${g.version}` : f.wait === w ? "čeka" : "", g?.version ? (g.done ? "dim" : f.clash === w ? "compare" : "idle") : f.wait === w ? "compare" : "ghost");
    }
    if (f.arrow) {
      const { w, save, bad } = f.arrow, left = w === "a", y = TOP + 36, from = left ? CARD.a + W + 4 : CARD.b - 4, to = left ? CARD.db - 4 : CARD.db + W + 4;
      m.push(mark.link("ar", save ? from : to, y, save ? to : from, y, { arrow: true, state: bad ? "compare" : "active" }));
    }
    m.push(strong("sum", 380, 190, f.sum));
    m.push(label("ls", 16, 218, "koraci po redu"));
    for (let i = 0; i < 6; i++) { const s = f.steps[i]; m.push(mark.cell(`s${i}`, 16 + i * 122, 230, 116, 36, s?.t ?? "", { size: 12, state: !s ? "ghost" : s.bad ? "compare" : i === f.steps.length - 1 && !f.end ? "active" : "seen" })); }
    return m;
  }
  /** Zajedničko za scene 1 do 3: stanje, koraci i kadrovi. */
  function recorder(input) {
    const s = { db: start(input), form: { a: null, b: null }, steps: [], f: [] };
    s.snap = (o) => s.f.push({ db: { ...s.db }, form: { a: s.form.a && { ...s.form.a }, b: s.form.b && { ...s.form.b } }, steps: s.steps.map((x) => ({ ...x })), sum: `u bazi: ${text(s.db)}`, ...o });
    s.step = (t, o) => { s.steps.push({ t, bad: o.bad }); s.snap(o); };
    return s;
  }
  const does = (w, input) => (w === "a" ? `menja cenu na ${code(input.price)}` : `skida ${code(input.sold)} sa lagera`);

  const last = {
    id: "poslednji", tab: "1. Poslednji upis", name: "Poslednji upis pobeđuje", file: "last_write", title: "Obrazac se upiše preko onoga što zatekne", height: 280,
    lead: "Najkraći put: pročitaj zapis, prikaži ga, sačuvaj sve što je u obrascu. Tačno je dok je radnik sam. Čim ih je dvoje, poslednji upis vrati staru vrednost polja koje nije ni pipnuo.",
    pro: "Jedan upit za čitanje i jedan za upis, bez dodatne kolone", con: "Kad se obrasci preklope, prva izmena nestane, a oba radnika dobiju potvrdu",
    article: [
      ["Gde je tačno greška", `
        <p>U naredbi <code>UPDATE items SET price = ?, stock = ? WHERE id = ?</code>. Ona kaže „neka zapis bude ovakav“, a radnik je mislio „promeni cenu“. Podatak o tome šta je stvarno menjano izgubio se između ekrana i baze.</p>`],
      ["Zašto se ne primeti", `
        <p>Oba upisa uspeju i oba radnika vide potvrdu. Posle nekoliko dana neko pita zašto je cena opet stara, a u bazi nema traga da je ikad bila drugačija. Trag bi ostao samo da se izmene čuvaju kao događaji, što radi <a href="../event_sourcing/index.html">Event sourcing</a>.</p>`],
      ["Brava u programu ne pomaže", `
        <p>Ako se <code>Db</code> stavi iza <code>Mutex</code>-a, svako čitanje i svaki upis su bezbedni, a izmena se i dalje gubi. Brava se pušta dok radnik gleda u ekran. Isti razmak između provere i upisa opisuje <a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a>.</p>`],
      ["Da li je dovoljno upisati samo promenjeno polje", `
        <p>Za ova dva radnika jeste: cena i lager se tada ne dodiruju. To je četvrto rešenje. Ali ako oba menjaju isto polje, ili je jedan odlučio na osnovu polja koje je drugi promenio, preklapanje ostaje neprimećeno.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad zapis ima jednog vlasnika, na primer lična podešavanja, ili kad je poslednja vrednost jedina koja nešto znači, kao trenutna temperatura sa senzora.</p>`],
    ],
    frames(input) {
      const s = recorder(input);
      s.snap({ hl: ["pub struct Item {"], say: `U sredini je zapis u bazi, a sa strane su ekrani dva radnika, još prazni. Radnik A ${does("a", input)}, a radnik B ${does("b", input)}.` });
      let saved = null;
      for (const w of input.order) {
        const g = s.form[w];
        if (!g) {
          s.form[w] = { item: { ...s.db } };
          s.step(`${UP[w]} otvara`, { arrow: { w }, hl: ["pub fn open(&self) -> Item {"], say: `Radnik ${UP[w]} otvara zapis. Na ekranu je kopija: ${code(text(s.db))}.${s.form[other(w)] && !saved ? ` Sada dva ekrana pokazuju isto, i <b>nijedan ne zna za drugi</b>.` : ""}` });
          continue;
        }
        const mine = apply(w, g.item, input), key = w === "a" ? "stock" : "price", bad = mine[key] !== s.db[key], had = s.db[key];
        s.db = mine; s.form[w] = { item: mine, edited: true };
        s.step(`${UP[w]} čuva`, { bad, wrote: true, wrong: bad ? [key] : [], arrow: { w, save: true, bad }, hl: ["self.item = form;"], say: bad ? `Radnik ${UP[w]} ${does(w, input)} i čuva ceo obrazac. Sa njim ide i ${key === "price" ? "stara cena" : "stari lager"}, ${code(mine[key])}, preko vrednosti ${code(had)} koju je drugi upravo upisao. Baza to <b>prihvata bez pitanja</b>.` : `Radnik ${UP[w]} ${does(w, input)} i čuva ceo obrazac.${s.form[other(w)] && !saved ? ` Na drugom ekranu je ${w === "a" ? "cena" : "lager"} od tog trenutka zastareo podatak.` : ""}` });
        saved = w;
      }
      const gone = lost(s.db, input);
      s.snap({ end: true, wrong: gone ? [gone === "cena" ? "price" : "stock"] : [], sum: gone ? `izgubljeno: ${gone}` : "obe izmene su tu", answer: `${text(s.db)}; izgubljeno: ${gone ?? "ništa"}`, hl: ["pub fn save(&mut self, form: Item) {"], say: gone ? `Oba radnika su dobila potvrdu, a ${gone === "cena" ? `nova cena ${code(input.price)} ne postoji` : `prodaja ${code(input.sold)} nije skinuta sa lagera`}. Baza ne može da prijavi grešku, jer joj niko nije rekao na osnovu čega je obrazac nastao.` : `Ovog puta su obe izmene u bazi, jer se obrasci nisu preklopili. Kod nije ništa učinio da tako bude.` });
      return s.f;
    },
    draw,
  };

  const version = {
    id: "verzija", tab: "2. Broj verzije", name: "Broj verzije", file: "version", title: "Upis važi samo ako je zapis još onaj koji je otvoren", height: 280, best: true,
    lead: "Uz zapis stoji broj koji raste pri svakom upisu. Obrazac ga pamti i vraća uz izmenu, a baza upiše samo ako je broj isti. Ako nije, neko je bio brži, i to se sazna.",
    pro: "Izmena se nikad ne izgubi ćutke, a niko ne čeka dok drugi gleda u ekran", con: "Kad se mnogo njih otima o isti zapis, većina upisa se odbije i radi iznova",
    article: [
      ["Ideja", `
        <p>Preklapanje se ne sprečava, nego <b>prepozna</b>. Zove se optimistic jer polazi od toga da sukoba uglavnom nema, pa se niko ne zaključava unapred. Cena se plaća samo kad do sukoba dođe.</p>`],
      ["Zašto je jedna naredba dovoljna", `
        <p>Provera i upis su u istoj naredbi: <code>UPDATE ... WHERE id = ? AND version = ?</code>. Da su dve, između njih bi opet mogao neko da prođe. Baza vrati broj izmenjenih redova: 1 znači da je prošlo, 0 da je verzija druga.</p>
        <p>Šta ako dva takva upisa stignu istovremeno? PostgreSQL u <a href="https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED">dokumentaciji</a> za uobičajeni nivo, Read Committed, kaže da drugi sačeka kraj prvog, pa se uslov <code>WHERE</code> proveri <b>ponovo</b>, nad novim redom. Verzija je tada veća, pa drugi upis ne nađe nijedan red.</p>`],
      ["Nula redova nije greška baze", `
        <p>Naredba je uspela, samo nije našla šta da menja. Program koji ne pogleda broj redova dobio je prvo rešenje sa jednom kolonom više. Zato <code>save</code> u ovom kodu vraća <code>Result</code>: kompajler upozori ako se ishod ne pogleda.</p>`],
      ["Ponovni pokušaj, i kada ga ne raditi", `
        <p><code>edit</code> posle sukoba uzme novo stanje i na njega primeni <b>izmenu</b>, a ne stari obrazac. To radi zato što je izmena zapisana kao podatak: „prodato 2“ ima smisla nad svakim stanjem. Ako komada više nema, to se vidi baš tada (test <code>retry_sees_the_new_stock</code>).</p>
        <p>„Cena je 950“ je drugačija. Ako je neko u međuvremenu stavio 900, samo ponavljanje bi tu odluku pregazilo, i to sada namerno. Tada se ne ponavlja, nego se čoveku pokaže novo stanje. Zato <code>save</code> i postoji odvojeno od <code>edit</code>.</p>`],
      ["Zašto broj, a ne poređenje vrednosti", `
        <p>Može i <code>WHERE price = ? AND stock = ?</code>, sa starim vrednostima. Ali cena koja ode na 900 i vrati se na 1000 tada izgleda kao da se ništa nije desilo. Broj samo raste, pa se nikad ne vrati (test <code>value_may_return_but_version_does_not</code>).</p>
        <p>Vreme poslednje izmene je lošija zamena: dva upisa mogu da dobiju isto vreme, a satovi na dva servera se ne slažu.</p>`],
      ["Detalji u Rustu", `
        <p><code>Mutex</code> u ovom kodu glumi bazu: drži se koliko traje jedna naredba, a ne koliko je obrazac otvoren. Zato <code>open</code> vraća kopiju (<code>Row</code> je <code>Copy</code>), a ne čuvara brave.</p>
        <p>Broj pokušaja je ograničen. Petlja bez granice bi pri velikoj gužvi radila bez kraja, a ovako onaj ko zove dobije <code>TooBusy</code> i odluči. Test <code>threads_lose_nothing</code> pušta četiri prave niti sa po 100 prodaja, i na kraju su svi komadi prebrojani.</p>`],
    ],
    frames(input) {
      const s = recorder(input);
      let v = 1, clashes = 0;
      const x = () => ({ extra: `verzija ${v}` });
      s.snap({ ...x(), hl: ["pub version: u32,"], say: `Zapis ima još jedno polje: <b>verziju</b>. Ona ne govori ništa o artiklu, samo koliko puta je zapis menjan.` });
      const open = (w) => { s.form[w] = { item: { ...s.db }, version: v }; };
      const save = (w) => { s.db = apply(w, s.form[w].item, input); s.form[w] = { item: { ...s.db }, version: s.form[w].version, edited: true, done: true }; v++; };
      for (const w of input.order) {
        const g = s.form[w];
        if (!g) {
          open(w);
          s.step(`${UP[w]} otvara`, { ...x(), arrow: { w }, hl: ["pub fn open(db: &Table) -> Row {"], say: `Radnik ${UP[w]} otvara zapis. Uz cenu i lager, obrazac pamti i da je video verziju ${code(v)}.` });
        } else if (g.version === v) {
          const was = v; save(w);
          s.step(`${UP[w]} čuva`, { ...x(), wrote: true, arrow: { w, save: true }, hl: ["*row = Row { item, version };"], say: `Radnik ${UP[w]} ${does(w, input)} i čuva, uz uslov da je verzija još ${code(was)}. Jeste, pa upis prolazi, a verzija postaje ${code(v)}.` });
        } else {
          clashes++;
          s.form[w] = { ...g, item: apply(w, g.item, input), edited: true };
          s.step(`${UP[w]}: sukob`, { ...x(), bad: true, clash: w, arrow: { w, save: true, bad: true }, sum: "izmenjeno redova: 0", hl: ["return Err(Conflict);"], say: `Radnik ${UP[w]} čuva obrazac nastao iz verzije ${code(g.version)}, a u bazi je ${code(v)}. Nijedan red ne odgovara uslovu, pa se <b>ništa ne upiše</b>. Isti upis je u prvom rešenju pregazio tuđu izmenu.` });
          open(w);
          s.step(`${UP[w]} otvara opet`, { ...x(), arrow: { w }, hl: ["seen = open(db);"], say: `Uzima se novo stanje, ${code(text(s.db))}, verzija ${code(v)}. U njemu je i izmena drugog radnika.` });
          save(w);
          s.step(`${UP[w]} čuva`, { ...x(), wrote: true, arrow: { w, save: true }, hl: ["let form = change.apply(seen.item).ok_or(Refused::SoldOut)?;"], say: `Ista izmena se primeni na <b>novo</b> stanje: ${does(w, input)}. Verzija se sada slaže, i upis prolazi.` });
        }
      }
      s.snap({ ...x(), end: true, answer: `${text(s.db)}, verzija ${v}; sukoba: ${clashes}`, hl: ["pub fn save(db: &Table, seen: u32, item: Item) -> Result<(), Conflict> {"], say: clashes ? `Obe izmene su u bazi. Plaćeno je jednim odbijenim upisom i još jednim čitanjem, i to samo zato što su se obrasci stvarno preklopili.` : `Obe izmene su u bazi, bez ijednog sukoba. Kad se obrasci ne preklope, verzija ne košta ništa osim jednog poređenja.` });
      return s.f;
    },
    draw,
  };

  const lock = {
    id: "brava", tab: "3. Brava", name: "Brava dok je obrazac otvoren", file: "lock", title: "Ko prvi otvori, drži zapis dok ne sačuva", height: 280,
    lead: "Suprotan pristup: sukob se ne prepoznaje, nego ne može ni da nastane. Dok jedan radnik drži zapis, drugi ne može ni da ga otvori za izmenu.",
    pro: "Nijedan posao se ne baca: ko otvori, sigurno će sačuvati", con: "Svi ostali čekaju i dok onaj ko drži ne radi ništa",
    article: [
      ["Kako se zove", `
        <p>Pessimistic locking: polazi se od toga da će sukoba biti. U SQL-u je to <code>SELECT ... FOR UPDATE</code>, i brava traje do kraja transakcije.</p>`],
      ["Kada je bolja od verzije", `
        <p>Prvo, kad je <b>sukoba mnogo</b>. Kod verzije svako ko zakasni baci urađeno i radi ponovo. Kad petoro istovremeno menja isti zapis, to je do 15 pokušaja upisa za pet izmena; slika je u tabu „Dublje“. Sa bravom ih je pet.</p>
        <p>Drugo, kad je <b>posao skup</b> ili ne može da se ponovi. Ako između čitanja i upisa stoji obračun od deset minuta, odbijen upis znači još deset minuta.</p>`],
      ["Zašto nije dobra za ljude", `
        <p>Radnik otvori zapis i ode na ručak. Brava je ostala, a sa njom i otvorena transakcija i veza ka bazi. Zato je ovaj oblik za kratak posao programa, a ne za otvoren obrazac.</p>`],
      ["Brava sa rokom", `
        <p>Prirodan izlaz je da brava istekne sama. Ali onaj ko se vrati posle isteka ne zna da je više nema, i mirno čuva. Zato i ona na kraju traži broj koji baza proverava. To je tema stranice <a href="../lease_fencing/index.html">Lease with fencing token</a>: tamo je pitanje <i>ko sme da radi</i> posle pauze, a ovde <i>da li je izmena izgubljena</i>. Provera na kraju je u oba slučaja uslov nad brojem.</p>`],
      ["Dve brave, dva reda", `
        <p>Ako jedan posao zaključa artikal 7 pa 8, a drugi 8 pa 7, svaki čeka onog drugog. To je <i>deadlock</i>. Izbegava se tako što svi zaključavaju istim redom, na primer po rastućem broju.</p>`],
    ],
    frames(input) {
      const s = recorder(input);
      let held = null, wait = null, waits = 0;
      const x = () => ({ extra: held ? `drži radnik ${UP[held]}` : "slobodno", held: !!held, wait });
      const open = (w) => { held = w; s.form[w] = { item: { ...s.db } }; };
      const save = (w) => { s.db = apply(w, s.form[w].item, input); s.form[w] = { item: { ...s.db }, edited: true, done: true }; held = null; };
      const saved = (w) => { save(w); s.step(`${UP[w]} čuva`, { ...x(), wrote: true, arrow: { w, save: true }, hl: ["self.held = None;"], say: `Radnik ${UP[w]} ${does(w, input)} i čuva. Kraj transakcije <b>pušta bravu</b>.${wait ? ` Radnik ${UP[wait]} je to čekao.` : ""}` }); };
      s.snap({ ...x(), hl: ["pub held: Option<char>,"], say: `Zapis ima bravu. Ko otvara da bi menjao, mora prvo da je uzme, a sada je slobodna.` });
      const opened = (w, late) => { open(w); s.step(`${UP[w]} otvara`, { ...x(), arrow: { w }, hl: ["self.held = Some(who);"], say: late ? `Sada radnik ${UP[w]} uzima bravu i čita zapis. Pošto nije mogao da pročita ranije, na ekranu <b>nema šta da bude zastarelo</b>: ${code(text(s.db))}.` : `Radnik ${UP[w]} otvara zapis i uzima bravu. Pročitano važi sve dok je drži.` }); };
      for (const w of input.order) {
        if (s.form[w]) {
          saved(w);
          if (wait) { const next = wait; wait = null; opened(next, true); }
        } else if (!held) opened(w);
        else if (!wait) {
          wait = w; waits++;
          s.step(`${UP[w]} čeka`, { ...x(), bad: true, arrow: { w, bad: true, save: true }, hl: ["return Err(Busy(other));"], say: `I radnik ${UP[w]} bi da otvori, ali zapis drži radnik ${UP[held]}. Čeka, i ne vidi ni staru vrednost koju bi posle mogao da vrati.` });
        } else s.step(`${UP[w]} još čeka`, { ...x(), bad: true, hl: ["if let Some(other) = self.held {"], say: `U prvom rešenju bi radnik ${UP[w]} u ovom koraku već čuvao. Ovde nema šta, jer nije ni otvorio. Koliko će čekati, zavisi samo od radnika ${UP[held]}.` });
      }
      if (held) saved(held);
      s.snap({ ...x(), end: true, answer: `${text(s.db)}; čekanja: ${waits}`, hl: ["pub fn save(&mut self, who: char, form: Item) -> Result<(), NotHeld> {"], say: waits ? `Obe izmene su u bazi i nijedan upis nije odbijen. Preklapanje se platilo <b>čekanjem</b>, i to dok je drugi gledao u ekran.` : `Obe izmene su u bazi i niko nije čekao, jer se obrasci nisu preklopili. Brava se ipak uzimala oba puta.` });
      return s.f;
    },
    draw,
  };

  const CA = { x: 16, y: 44, w: 200, h: 72 }, CB = { x: 544, y: 44, w: 200, h: 72 };
  const atomic = {
    id: "naredba", tab: "4. Jedna naredba", name: "Jedna atomska naredba", file: "atomic", title: "Bazi se ne šalje rezultat, nego račun", height: 280,
    lead: "Ako je izmena toliko jednostavna da baza ume sama da je izračuna, čitanje pre upisa nije ni potrebno. Bez čitanja nema ni zastarele vrednosti.",
    pro: "Nema ni čekanja, ni sukoba, ni ponavljanja; najmanje koda od svih", con: "Radi samo za izmene koje ne zavise od onoga što je neko video na ekranu",
    article: [
      ["Šta je drugačije", `
        <p>„Neka lager bude 3“ važi samo ako je pre toga bio 5. „Smanji lager za 2“ važi uvek. Prva naredba sadrži rezultat računa nad starom vrednošću, druga sam račun. Baza ga izvrši nad onim što <b>tada</b> piše u redu.</p>`],
      ["Zašto se dve ovakve naredbe ne pregaze", `
        <p>Naredba koja menja red drži ga zaključanog do kraja svoje transakcije. Druga sačeka, pa računa nad novom vrednošću. Brava i dalje postoji, ali se niko ne zadržava dok čovek razmišlja.</p>`],
      ["Uslov ide u istu naredbu", `
        <p><code>UPDATE items SET stock = stock - ? WHERE id = ? AND stock &gt;= ?</code>. Ako se lager prvo pročita i proveri, pa tek onda umanji, dva kupca mogu da prođu istu proveru. Sa uslovom unutra drugi dobije nula izmenjenih redova, i to znači da nema dovoljno. Isto važi za <code>balance = balance - ?</code> na računu.</p>`],
      ["Gde prestaje da radi", `
        <p>Kad odluka zavisi od viđenog. Radnik je spustio cenu jer je video pun lager. Dok je razmišljao, lager je prodat. Naredba <code>SET price = ?</code> prođe, a razlog za nju više ne postoji. Verzija bi to prijavila, jer čuva ceo zapis.</p>
        <p>I dve izmene istog polja oblika „postavi na“ se i ovde pregaze: poslednja važi.</p>`],
      ["Ponovljen zahtev", `
        <p>„Smanji za 2“ poslato dvaput smanji za 4. Ako odgovor može da se izgubi, uz naredbu treba i ključ, kao na stranici <a href="../idempotency/index.html">Idempotency and retries</a>. Upis sa verzijom se tu ponaša bolje: ponovljen isti upis naiđe na veću verziju i bude odbijen.</p>`],
      ["Isto u memoriji", `
        <p>Razlika između drugog i četvrtog rešenja postoji i u standardnoj biblioteci. <a href="https://doc.rust-lang.org/std/sync/atomic/struct.Atomic.html"><code>AtomicU32::fetch_sub</code></a> je „smanji za“, a <code>compare_exchange</code> je „upiši samo ako je još ono što je pročitano“.</p>`],
    ],
    frames(input) {
      const f = [], steps = [], seen = {}, did = {};
      let db = start(input);
      const snap = (o) => f.push({ db: { ...db }, seen: { ...seen }, did: { ...did }, steps: steps.map((x) => ({ ...x })), sql: { a: `cena = ${input.price}`, b: `lager = lager - ${input.sold}` }, ...o });
      snap({ hl: ["pub struct Db {"], say: `Isti radnici i isti redosled. Ali radnik bazi više ne šalje obrazac, nego samo <b>svoju izmenu</b>, napisanu kao naredba.` });
      for (const w of input.order) {
        if (!seen[w]) {
          seen[w] = text(db); steps.push({ t: `${UP[w]} gleda` });
          snap({ who: w, hl: ["pub item: Item,"], say: `Radnik ${UP[w]} gleda zapis: ${code(text(db))}. Ovo je samo za prikaz, i u naredbu <b>ne ulazi</b>.` });
          continue;
        }
        const stale = seen[w] !== text(db), old = db.stock;
        db = apply(w, db, input); did[w] = true; steps.push({ t: `${UP[w]} menja` });
        snap({ who: w, save: true, key: w === "a" ? "price" : "stock", hl: [w === "a" ? "self.item.price = new;" : "self.item.stock = left;"], say: `${w === "a" ? `Naredba menja samo cenu. Lager ne pominje, pa ostaje ${code(db.stock)}, kakav god da je.` : `Baza računa sama: ${code(old)} − ${code(input.sold)} = ${code(db.stock)}. Cenu naredba ne pominje.`}${stale ? ` Na ekranu je zastarelo stanje, a to <b>ne smeta</b>, jer od njega ništa ne zavisi.` : ""}` });
      }
      snap({ end: true, answer: text(db), hl: [`pub fn sell(&mut self, n: u32) -> Result<(), SoldOut> {`], say: `Obe izmene su u bazi, bez čekanja i bez odbijanja, i tako je u svih šest redosleda. Uslov je da izmena može da se kaže bez rečenice „pošto sam video da“.` });
      return f;
    },
    draw(f) {
      const m = [label("ta", CA.x, 32, "radnik A"), label("td", 285, 32, "baza"), label("tb", CB.x, 32, "radnik B")];
      for (const [w, r] of [["a", CA], ["b", CB]]) m.push(...box(w, r, f.sql[w], { lines: [f.seen[w] ? "na ekranu:" : "još nije gledao", ...(f.seen[w] ? [f.seen[w]] : [])], state: f.who === w ? "active" : f.did[w] ? "seen" : "idle" }));
      ["price", "stock"].forEach((k, i) => m.push(mark.cell(`d${i}`, 285, 44 + i * 38, W, 34, `${k === "price" ? "cena" : "lager"} ${f.db[k]}`, { size: 14, state: f.end ? "found" : f.key === k ? "active" : "idle" })));
      if (f.who) { const left = f.who === "a", from = left ? CA.x + CA.w + 4 : CB.x - 4, to = left ? 281 : 285 + W + 4; m.push(mark.link("ar", f.save ? from : to, 80, f.save ? to : from, 80, { arrow: true, state: f.save ? "active" : "idle" })); }
      m.push(strong("sum", 380, 170, `u bazi: ${text(f.db)}`), label("ls", 16, 218, "koraci po redu"));
      for (let i = 0; i < 4; i++) m.push(mark.cell(`s${i}`, 16 + i * 122, 230, 116, 36, f.steps[i]?.t ?? "", { size: 12, state: !f.steps[i] ? "ghost" : i === f.steps.length - 1 && !f.end ? "active" : "seen" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: broj verzije",
    verdict: () => `<p>Zapis otvaraju ljudi, preklapanja su retka, a između otvaranja i čuvanja prođu minuti. Verzija tada ne zadržava nikoga i ne propušta nijednu izgubljenu izmenu, ma koja polja bila menjana.</p>
      <ul><li><b>Gde izabrano gubi od jedne naredbe:</b> za lager, stanje na računu i brojače <code>stock = stock - ?</code> je kraće, i nema ni sukoba ni ponavljanja. Baš prodaju iz ovog primera iskusan programer bi napisao tako. Verzija je za obrazac.</li>
      <li><b>Gde gubi od brave:</b> kad se mnogo njih otima o isti zapis, ili kad je posao između čitanja i upisa skup. Pet istovremenih izmena je do 15 pokušaja upisa, a sa bravom pet.</li>
      <li><b>Šta traži od programa:</b> svaki put kojim se zapis menja mora da poveća verziju. Jedna skripta koja to zaboravi vraća izgubljene izmene.</li>
      <li><b>Brzina nije merena.</b> Brojevi pokušaja su prebrojani u testu, a koliko traje jedan, zavisi od baze i mreže.</li></ul>`,
    article: [
      ["Isti redosled, četiri ishoda", `
        <p>Cena 1000 i lager 5. Radnik A menja cenu na 900, a radnik B prodaje 2.</p>
        <table><thead><tr><th>redosled</th><th>poslednji upis</th><th>verzija</th><th>brava</th><th>jedna naredba</th></tr></thead><tbody>
        <tr><td>a a b b</td><td>900, 3</td><td>900, 3</td><td>900, 3</td><td>900, 3</td></tr>
        <tr><td>a b a b</td><td><b>1000</b>, 3</td><td>900, 3, jedan sukob</td><td>900, 3, jedno čekanje</td><td>900, 3</td></tr>
        <tr><td>a b b a</td><td>900, <b>5</b></td><td>900, 3, jedan sukob</td><td>900, 3, jedno čekanje</td><td>900, 3</td></tr></tbody></table>
        <p>Podebljano je vrednost kojoj nedostaje izmena. Prva tri rešenja kroz svih šest redosleda pušta test <code>every_order</code>, a četvrto <code>atomic_changes_do_not_meet</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>poslednji upis</th><th>verzija</th><th>brava</th><th>jedna naredba</th></tr></thead><tbody>
        <tr><td>dva radnika menjaju istu cenu</td><td>prva se izgubi ćutke</td><td>drugi dobije sukob i vidi prvu</td><td>drugi čeka, pa vidi prvu</td><td>prva se izgubi ćutke</td></tr>
        <tr><td>radnik ode na pauzu</td><td>vrati staro kad se vrati</td><td>dobije sukob</td><td>svi čekaju</td><td>ništa</td></tr>
        <tr><td>rasprodaja, stotine kupaca na istom artiklu</td><td>pogrešan lager</td><td>mnogo odbijenih upisa</td><td>dug red čekanja</td><td>kratak red, bez odbijanja</td></tr>
        <tr><td>novo polje u obrascu</td><td>još jedno koje može da se pregazi</td><td>već je pokriveno</td><td>već je pokriveno</td><td>još jedna naredba</td></tr>
        <tr><td>izmena preko weba, bez stalne veze</td><td>radi, i gubi</td><td>verzija putuje uz obrazac</td><td>nema ko da drži bravu</td><td>radi</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <p>HTTP ima ovo ugrađeno. Server uz stranicu pošalje oznaku <code>ETag</code>, a izmena je vrati u zaglavlju <code>If-Match</code>. Ako se oznaka promenila, odgovor je <code>412 Precondition Failed</code>. <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1">Standard</a> izričito navodi čemu služi: da spreči „lost update“.</p>
        <p>Amazon za DynamoDB opisuje isti postupak pod imenom <a href="https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBMapper.OptimisticLocking.html">optimistic locking</a>: polje sa brojem verzije, upis koji ne prođe ako se broj razlikuje, pa ponovno čitanje i nov pokušaj.</p>`],
      ["Može li baza sama", `
        <p>PostgreSQL na nivou Repeatable Read odbije izmenu reda koji je neko promenio posle početka transakcije, uz poruku <code>could not serialize access due to concurrent update</code>. To je ista ideja, ali važi <b>unutar jedne transakcije</b>. Obrazac otvoren deset minuta je izvan nje, pa verzija i dalje mora da putuje sa njim.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Spajanje izmena.</b> Umesto odbijanja uporedi se početno, moje i tuđe stanje, i spoji ono što se ne sudara. Lepo za korisnika, ali za svako polje treba reći šta je sudar.</li>
        <li><b>Poređenje svih starih vrednosti</b> u <code>WHERE</code>. Radi bez nove kolone, ali ne vidi vrednost koja se promenila i vratila.</li>
        <li><b>Jedan radnik za sve izmene.</b> Izmene stanu u red i izvrše se jedna po jedna. To je <a href="../actor_model/index.html">Actor model</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Put jednog broja", height: 250,
    frames: () => [
      { on: ["o", "e"], w: ["oe"], say: "<b>Čitanje</b> vrati zapis i broj 4. Broj ide uz obrazac, i radnik ga ne vidi." },
      { on: ["e", "u"], w: ["eu"], say: "Uz izmenu se vraća <b>isti broj 4</b>. Obrazac ne sme sam da ga menja niti da pročita novi." },
      { on: ["u", "y"], w: ["uy"], say: "<b>Uslov</b> proverava baza, u istoj naredbi sa upisom. Broj je još 4: jedan red je izmenjen i sada je 5." },
      { on: ["u", "n"], w: ["un"], bad: true, say: "Broj je već 5: nula redova. <b>Program</b> mora to da pogleda, baza ne javlja grešku." },
      { on: ["n", "o"], w: ["no"], say: "Posle sukoba se čita ponovo. Zatim se ili ista izmena primeni na novo stanje, ili se pita čovek." },
    ],
    draw(f) {
      const s = (k) => (f.on.includes(k) ? (f.bad ? "compare" : "active") : "idle"), O = { x: 16, y: 40, w: 150, h: 60 }, E = { x: 226, y: 40, w: 150, h: 60 }, U = { x: 436, y: 40, w: 150, h: 60 }, Y = { x: 634, y: 40, w: 110, h: 60 }, N = { x: 436, y: 170, w: 150, h: 60 }, w = (k, a, b) => wire(k, a, b, { state: f.w.includes(k) ? (f.bad ? "compare" : "active") : "idle" });
      return [...box("o", O, "čitanje", { lines: ["zapis, verzija 4"], state: s("o") }), ...box("e", E, "obrazac", { lines: ["pamti 4"], state: s("e") }), ...box("u", U, "upis", { lines: ["ako je još 4"], state: s("u") }), ...box("y", Y, "1 red", { lines: ["verzija 5"], state: s("y") }), ...box("n", N, "0 redova", { lines: ["sukob"], state: s("n") }),
        ...w("oe", O, E), ...w("eu", E, U), ...w("uy", U, Y), ...w("un", U, N), ...w("no", N, O)];
    },
  };
  const N = 5;
  const crowd = {
    label: "Pet izmena istog zapisa odjednom", height: 290,
    frames: () => [
      { r: 0, say: "Pet radnika istovremeno otvori isti zapis, i svi vide istu verziju." },
      { r: 1, say: "Prvi krug: pet upisa, prođe <b>jedan</b>. Čim on poveća verziju, ostala četiri su zastarela." },
      { r: 2, say: "Četiri čitaju ponovo i pokušaju. Opet prođe jedan. Svaki krug napreduje bar jedan, pa se ne stoji u mestu." },
      { r: 3, say: "Treći krug, tri upisa." },
      { r: 4, say: "Četvrti krug, dva upisa." },
      { r: 5, say: "Poslednji je pokušao pet puta. Ukupno 5 + 4 + 3 + 2 + 1 = <b>15 upisa</b> za pet izmena." },
      { r: 5, lock: true, say: "Sa bravom ih je pet: svako čeka svoj red i upiše jednom. Kod deset radnika je 55 prema 10. Zato se verzija bira kad su sukobi retki, a ne uvek." },
    ],
    draw(f) {
      const m = [], tries = Array.from({ length: f.r }, (_, r) => N - r).reduce((a, b) => a + b, 0);
      for (let r = 0; r < N; r++) m.push(label(`h${r}`, 170 + r * 84, 28, `krug ${r + 1}`, { anchor: "middle" }));
      for (let w = 0; w < N; w++) {
        m.push(label(`w${w}`, 16, 60 + w * 42, `radnik ${w + 1}`));
        for (let r = 0; r < N; r++) { const on = r < f.r && w >= r; m.push(mark.cell(`c${w}_${r}`, 132 + r * 84, 38 + w * 42, 76, 34, on ? (w === r ? "prošao" : "odbijen") : "", { size: 12, state: !on ? "ghost" : w === r ? "found" : "compare" })); }
      }
      m.push(...box("t", { x: 580, y: 60, w: 164, h: 64 }, "verzija", { lines: [`upisa: ${tries}`], small: 14, state: f.lock ? "compare" : "active" }), ...box("l", { x: 580, y: 150, w: 164, h: 64 }, "brava", { lines: [f.lock ? `upisa: ${N}` : "?"], small: 14, state: f.lock ? "found" : "dim" }));
      return m;
    },
  };

  LC.start({
    title: "Optimistic concurrency control", group: "Data", home: "architecture/index.html", strict: true,
    summary: "Uz zapis stoji broj verzije, a upis prolazi samo ako je broj isti kao pri otvaranju, pa drugi radnik ne može tiho da pregazi prvog.",
    input: {
      fields: [{ id: "old", label: "cena", size: 5 }, { id: "stock", label: "lager", size: 4 }, { id: "price", label: "A menja cenu na", size: 5 }, { id: "sold", label: "B prodaje", size: 3 }, { id: "order", label: "redosled (a, b; otvara pa čuva)", size: 6 }],
      presets: [
        { label: "Oba otvore, B čuva poslednji", values: { old: "1000", stock: "5", price: "900", sold: "2", order: "abab" } },
        { label: "A čuva poslednji", values: { old: "1000", stock: "5", price: "900", sold: "2", order: "abba" } },
        { label: "Jedno za drugim", values: { old: "1000", stock: "5", price: "900", sold: "2", order: "aabb" } },
        { label: "Prodaje se sve", values: { old: "450", stock: "3", price: "520", sold: "3", order: "baba" } },
        { label: "B prvi otvori i poslednji čuva", values: { old: "80", stock: "40", price: "75", sold: "12", order: "baab" } },
      ],
      parse({ old, stock, price, sold, order }) {
        const int = (v, lo, hi, what) => { const t = v.trim(); if (!/^\d+$/.test(t) || +t < lo || +t > hi) throw new Error(`${what}: ceo broj od ${lo} do ${hi}.`); return +t; };
        const out = { old: int(old, 1, 9999, "Cena"), stock: int(stock, 1, 999, "Lager"), price: int(price, 1, 9999, "Nova cena") }, list = order.toLowerCase().replace(/[\s,]+/g, "");
        if (out.price === out.old) throw new Error("Nova cena mora da bude drugačija od stare, inače nema šta da se izgubi.");
        out.sold = int(sold, 1, out.stock, "Prodaja");
        if (!ORDERS.includes(list)) throw new Error(`Redosled ima dva slova a i dva b, na primer ${ORDERS.join(", ")}.`);
        return { ...out, order: list };
      },
      random(rnd) {
        const n = (max) => 1 + Math.floor(rnd() * max), old = n(9998), stock = n(999), price = n(9998);
        return { old, stock, price: price === old ? old + 1 : price, sold: n(stock), order: ORDERS[Math.floor(rnd() * 6)] };
      },
      // Prvo rešenje kod preklapanja namerno izgubi izmenu onoga ko je sačuvao prvi; ostala tri moraju da imaju obe.
      valid({ old, stock, price, sold, order }, answer, scene) {
        if (scene.id === "zadatak") return answer === "izgubljeno u 4 od 6 redosleda";
        const overlap = order[0] !== order[1], good = `cena ${price}, lager ${stock - sold}`;
        if (scene.id === "poslednji") return answer === (!overlap ? `${good}; izgubljeno: ništa` : order[3] === "b" ? `cena ${old}, lager ${stock - sold}; izgubljeno: cena` : `cena ${price}, lager ${stock}; izgubljeno: prodaja`);
        return answer === { verzija: `${good}, verzija 3; sukoba: ${+overlap}`, brava: `${good}; čekanja: ${+overlap}`, naredba: good }[scene.id];
      },
    },
    scenes: [task, last, version, lock, atomic],
    compare,
    deep: {
      title: "Optimistic concurrency control, dublje",
      figures: { "Struktura": roles, "Rešenje": crowd },
      article: [
        ["Problem", `
          <p>Svaka izmena oblika „pročitaj, razmisli, upiši“ ima razmak u sredini. Kod programa traje milisekunde, a kod čoveka pred ekranom i po pola sata. Ako u tom razmaku neko drugi upiše, odluka počiva na stanju kog više nema.</p>
          <p>Bez provere se to ne vidi ni u bazi, ni u dnevniku rada, ni na ekranu. Zato je prvi cilj da se preklapanje <b>primeti</b>, a tek drugi da se reši.</p>`],
        ["Rešenje", `
          <p>Upis nosi dokaz o stanju iz kog je nastao, a baza ga prihvati samo ako je to stanje još važeće. Ko zakasni dobije jasan odgovor umesto lažne potvrde.</p>
          <p>Slika pokazuje i granicu: kad se svi otimaju o isti zapis, dokaz zastari skoro uvek, i većina posla se baca.</p>`],
        ["Analogija", `
          <p>Dva lekara uzmu fotokopiju istog kartona i svako na svojoj dopiše terapiju. Na šalteru se karton menja donetom kopijom. Bez pravila, druga kopija izbaci prvu terapiju. Zato na svakoj piše „izdanje 4“, i šalter prima samo kopiju čiji je broj isti kao na kartonu. Drugi lekar dobije nov primerak i dopiše svoje na njega.</p>`],
        ["Struktura", `
          <ul><li><b>Verzija</b>: broj u istom redu sa podacima, menja se pri svakom upisu.</li>
          <li><b>Obrazac</b>: čuva verziju iz trenutka čitanja i vraća je nepromenjenu.</li>
          <li><b>Uslovan upis</b>: provera i izmena u jednoj naredbi.</li>
          <li><b>Reakcija na sukob</b>: ponovi sam, ili pokaži novo stanje čoveku.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Zapis menja više njih, a retko u isto vreme.</li>
          <li>Između čitanja i upisa stoji čovek ili spor poziv, pa brava ne dolazi u obzir.</li>
          <li>Nema stalne veze sa bazom, kao kod weba i telefona.</li></ul>
          <p>Ne primenjuje se na brojače i stanja koja svi stalno menjaju. Tu je jedna atomska naredba prostija. Kad zavisnost obuhvata više zapisa, na primer „bar jedan lekar mora da ostane dežuran“, verzija jednog reda ne pomaže, jer svako menja svoj. Tada se verzija stavi na zajednički zapis, ili se koristi najstroži nivo transakcije.</p>`],
        ["Kako se implementira", `
          <ol><li>Dodaj kolonu <code>version</code>, ceo broj, bez praznih vrednosti.</li>
          <li>Vrati je uz svako čitanje koje može da se završi izmenom, i primi je nazad uz izmenu.</li>
          <li>U <code>UPDATE</code> dodaj <code>version = version + 1</code> i <code>AND version = ?</code>. Isto važi i za <code>DELETE</code>.</li>
          <li>Proveri broj izmenjenih redova. Nula znači sukob ili obrisan zapis; čitanje posle toga ih razlikuje.</li>
          <li>Odluči po vrsti izmene: „prodato 2“ može samo da se ponovi, „cena je 950“ ide čoveku.</li>
          <li>Ograniči broj ponavljanja, i broj sukoba upisuj u merenja. Kad poraste, zapis je verovatno prevelik ili traži atomsku naredbu.</li>
          <li>Napiši test u kom oba prvo otvore, pa oba sačuvaju. Test koji radi jedno za drugim prolazi i bez verzije.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> čitanje ne zaključava ništa, a otvoren obrazac ne smeta nikome.</li>
          <li><b>Za:</b> hvata i preklapanje u različitim poljima, i odluku donetu na osnovu starog stanja.</li>
          <li><b>Protiv:</b> hvata i ono što nije stvaran sukob. Cena i lager nemaju veze, a drugi radnik je ipak odbijen. Ako to smeta, zapis se podeli na dva, svaki sa svojom verzijom.</li>
          <li><b>Protiv:</b> sukob stiže na kraju, kad je posao već urađen.</li>
          <li><b>Protiv:</b> pravednosti nema. Spor radnik može iznova da gubi od brzih.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../lease_fencing/index.html"><b>Lease with fencing token</b></a> takođe proverava broj pri upisu, ali on pripada <b>pravu na rad</b>, a ne zapisu.</li>
          <li><a href="../idempotency/index.html"><b>Idempotency and retries</b></a>: tamo ista izmena stigne dvaput, ovde dve različite stignu zajedno. Često su potrebna oba.</li>
          <li><a href="../event_sourcing/index.html"><b>Event sourcing</b></a> uz odluku šalje broj događaja koje je videla. To je verzija, samo se zove drugačije.</li>
          <li><a href="../cache_aside/index.html"><b>Cache-aside</b></a>: zapis pročitan iz keša ima staru verziju. Upis će tada biti odbijen, umesto da vrati staro stanje.</li>
          <li><a href="../../memory/shared_state/index.html"><b>Shared state between threads</b></a>: ista trka u jednom programu, gde je kratka brava obično dovoljna.</li><li><a href="../quorum/index.html"><b>Quorum reads and writes</b></a>: broj verzije kaže i koja je od više kopija najnovija.</li><li><a href="../../rust_patterns/atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: ista provera „da li je vrednost još ona koju sam pročitao“, u memoriji.</li><li><a href="../../rust_patterns/lock_ordering/index.html"><b>Lock ordering</b></a>: kad se ipak zaključava, i to dve stvari odjednom.</li><li><a href="../../rust_patterns/collect_then_apply/index.html"><b>Collect changes, then apply</b></a>: isto pitanje u jednoj petlji: odluka je doneta nad stanjem koje se u međuvremenu promenilo.</li><li><a href="../../rust_patterns/check_then_act/index.html"><b>Check and act under one lock</b></a>: ista praznina između čitanja i upisa, unutar jednog procesa.</li><li><a href="../../memory/compare_and_swap/index.html"><b>Compare-and-swap and ABA</b></a>: verzija uz vrednost u jednom atomskom broju, i šta se desi kad je prekratka.</li></ul>`],
      ],
    },
  });
})();
