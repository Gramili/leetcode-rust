// Closure scope instead of returned guard: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const WORD = { potvrdi: "ok", zaboravi: "forget", "zadrži": "keep" };
  const list = (amounts) => amounts.join(" ").replaceAll("-", "−");
  const summary = (total, done, all) => `zbir: ${total}, upisano: ${done} od ${all}`;
  const total = (rows) => rows.reduce((a, b) => a + b, 0);
  /** Prvi iznos koji bi oborio stanje ispod nule, ili null. */
  const below = (sum, amounts) => { for (const a of amounts) if ((sum += a) < 0) return a; return null; };

  // ---------- 0. zadatak ----------
  /** Kako bi izgledalo da svaka izmena počne i završi se kako treba. */
  const ideal = (jobs) => { let sum = 0; const ok = jobs.map((j) => { const bad = below(sum, j.amounts) != null; if (!bad) sum += total(j.amounts); return !bad; }); return { sum, ok }; };
  const BX = 222, BW = 130;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Izmena koja mora da se završi", height: 292,
    lead: "U knjigu blagajne se upisuje u celini: ili svi redovi jedne prodaje, ili nijedan. Dok je jedna izmena otvorena, druga ne može da počne. Zato svaka mora i da se završi.",
    article: [
      ["Šta se tačno traži", `
        <p>Svaka prodaja ima jedan ili više iznosa. Pozitivan je uplata, a negativan kusur ili povraćaj. Izmena se otvori, iznosi se dodaju u nacrt, i na kraju se nacrt upiše ili odbaci. Zbir knjige nikad ne sme ispod nule, pa se prodaja koja bi to izazvala odbacuje cela.</p>
        <p>U polju „prodaje“ je ime i iznosi. Reč na kraju kaže šta je kod koji upisuje uradio sa otvorenom izmenom: <code>zaboravi</code>, izašao je bez potvrde; <code>zadrži</code>, sačuvao ju je za kasnije i krenuo dalje. Bez reči je sve urađeno kako treba.</p>`],
      ["Zašto kraj nije sitnica", `
        <p>Početak izmene se ne može preskočiti, jer bez njega nema u šta da se piše. Kraj može. Program bez njega radi dalje, i izgleda kao da je sve u redu, sve dok neko ne uporedi knjigu sa novcem u fioci.</p>`],
      ["Šta je već rečeno drugde", `
        <p>Da čuvar sa <code>Drop</code> zatvori izmenu i kad funkcija izađe ranije, pokazuje strana <a href="../raii_guard/index.html">RAII guard</a>. Ovde se od toga polazi. Pitanje je šta biva kad čuvar <b>dobije pozivalac</b>, i radi s njim šta hoće.</p>`],
    ],
    frames({ jobs }) {
      const { sum, ok } = ideal(jobs), f = [], marked = jobs.map((j, i) => (ok[i] ? j.word : "ok"));
      f.push({ shown: 0, now: {}, say: `Knjiga je prazna. Prodaja ima ${code(jobs.length)}, i svaka mora da otvori izmenu, doda iznose i završi je.` });
      jobs.forEach((j, i) => f.push({ shown: i + 1, now: {}, say: ok[i] ? `${cap(j.name)}: ${code(list(j.amounts))}. ${i ? "Počinje tek kad je prethodna završena." : "Traka je vreme od otvaranja do kraja izmene."}` : `${cap(j.name)}: ${code(list(j.amounts))} bi oborilo zbir ispod nule, pa se odbacuje cela prodaja. I odbačena izmena je završena.` }));
      const now = {};
      jobs.forEach((j, i) => {
        // Iza zadržane izmene ništa ne počinje, pa se tu nema šta ni zaboraviti.
        if (Object.values(now).includes("keep")) return;
        if (marked[i] === "forget") { now[i] = "forget"; f.push({ shown: jobs.length, now: { ...now }, say: `Ali kod za prodaju ${code(j.name)} izađe bez potvrde. Izmena jeste završena, samo što je nacrt odbačen, i to niko nije tražio.` }); }
        if (marked[i] === "keep") { now[i] = "keep"; f.push({ shown: jobs.length, now: { ...now }, say: `Kod za prodaju ${code(j.name)} sačuva otvorenu izmenu za kasnije. Traka nema kraj${i < jobs.length - 1 ? ", pa prodaje ispod nje ne mogu ni da počnu" : ". Sledeća prodaja ne bi mogla da počne"}.` }); }
      });
      const n = ok.filter(Boolean).length, answer = summary(sum, n, jobs.length);
      f.push({ shown: jobs.length, now, answer, say: Object.keys(now).length ? `U knjizi bi trebalo da bude ${code(sum)}. Traži se oblik u kome kod koji upisuje <b>ne može</b> da preskoči kraj, ma šta radio.` : `Ovde je sve završeno kako treba, i u knjizi je ${code(sum)}. Pitanje je ko garantuje da će tako biti i sledeći put.` });
      return f;
    },
    draw(f, { jobs }) {
      const { ok } = ideal(jobs), m = [label("h0", 16, 24, "prodaja"), label("h1", BX, 24, "vreme, sleva nadesno")];
      const stuck = Number(Object.keys(f.now).find((i) => f.now[i] === "keep") ?? 99);
      jobs.forEach((j, i) => {
        const y = 36 + i * 48, on = i < f.shown, x = BX + i * BW;
        m.push(mark.cell(`j${i}`, 16, y, 190, 38, `${j.name}: ${list(j.amounts)}`, { size: 12, state: on ? "seen" : "idle" }));
        if (!on) return;
        const [w, t, state] = i > stuck ? [BW - 8, "ne počinje", "ghost"] : f.now[i] === "keep" ? [744 - x, i === 3 ? "bez kraja" : "otvorena, bez kraja", "compare"] : f.now[i] === "forget" ? [BW - 8, "bez potvrde", "compare"] : ok[i] ? [BW - 8, "završena", i === f.shown - 1 ? "active" : "found"] : [BW - 8, "odbačena", "seen"];
        m.push(mark.cell(`b${i}`, x, y, w, 38, t, { size: 13, state }));
      });
      if (f.answer) m.push(mark.cell("out", 16, 240, 728, 38, `treba da bude ${f.answer}`, { size: 15, state: "found" }));
      return m;
    },
  };

  // ---------- zajednički crtež ----------
  const SX = (i) => 150 + i * 150, ZY = [104, 190];
  /** Gore prodaje, ispod dva pojasa: šta odlučuje pozivalac, a šta knjiga. `steps[i]` je [pojas, naslov, red]. */
  const board = (f, { jobs }, steps) => {
    const m = [label("l1", 16, 22, "prodaje")];
    jobs.forEach((j, i) => { const [t, state] = f.said[i] ?? ["čeka", "idle"]; m.push(...box(`j${i}`, { x: 16 + i * 185, y: 32, w: 176, h: 52 }, `${j.name}: ${list(j.amounts)}`, { size: 12, lines: [t], state: i === f.cur && !f.said[i] ? "active" : state })); });
    ["pozivalac", "knjiga"].forEach((t, z) => m.push(mark.cell(`z${z}`, 16, ZY[z], 728, 70, "", { state: "idle" }), label(`zo${z}`, 28, ZY[z] + 32, "odlučuje"), mark.text(`zt${z}`, 28, ZY[z] + 50, t, { size: 14, cls: "strong" })));
    const at = (i) => ({ x: SX(i), y: ZY[steps[i][0]] + 11, w: 132, h: 48 });
    steps.forEach(([, t, sub], i) => m.push(...box(`s${i}`, at(i), t, { size: 13, lines: [f.note?.[i] ?? sub], state: f.step === i ? (f.bad ? "compare" : "active") : f.skip?.includes(i) ? "ghost" : f.step > i ? "seen" : "idle" })));
    for (let i = 1; i < steps.length; i++) m.push(...wire(`w${i}`, at(i - 1), at(i), { state: f.step === i ? (f.bad ? "compare" : "active") : f.skip?.includes(i) ? "ghost" : "idle" }));
    m.push(mark.cell("sum", 16, 276, 176, 34, `zbir: ${f.sum}`, { size: 14, state: f.wrote ? "active" : "idle" }));
    if (f.open !== undefined) m.push(mark.cell("open", 206, 276, 260, 34, f.open ? `otvorena, drži je ${f.open}` : "nije otvorena", { size: 13, state: f.open ? (f.stuck ? "compare" : "active") : "idle" }));
    if (f.held?.length) m.push(mark.cell("held", 206, 276, 538, 34, `spisak još nije predat: ${f.held.join(", ")}`, { size: 13, state: "compare" }));
    if (f.out) m.push(mark.cell("out", 16, 322, 728, 38, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };
  /** Snimanje: `each(job, ctx)` dodaje kadrove za jednu prodaju, a stanje (zbir, ishodi) se pamti u ctx. */
  const play = ({ jobs }, start, intro, each, end) => {
    const f = [], c = { ...start, sum: 0, said: [], done: 0, first: new Set() };
    c.snap = (o) => f.push({ cur: c.cur, sum: c.sum, said: c.said.map((s) => s && [...s]), open: c.open, stuck: c.stuck, held: c.held && [...c.held], ...o });
    c.fresh = (k) => !c.first.has(k) && !!c.first.add(k);
    c.snap({ step: -1, ...intro });
    jobs.forEach((j, i) => { c.cur = i; each(j, c, (t, s) => (c.said[i] = [t, s])); });
    c.cur = null;
    const answer = summary(c.sum, c.done, jobs.length), good = ideal(jobs), fine = good.sum === c.sum && good.ok.filter(Boolean).length === c.done;
    c.snap({ step: -1, answer, out: [answer, fine ? "found" : "compare"], ...end({ c, fine, good }) });
    return f;
  };

  // ---------- 1. čuvar ----------
  const guard = {
    id: "cuvar", tab: "1. Vraćen čuvar", name: "Čuvar u rukama pozivaoca", file: "guard", title: "Otvorenu izmenu dobija pozivalac", height: 370,
    lead: "<code>begin()</code> vrati čuvara <code>Tx</code>. Kad čuvar nestane, izmena se zatvori. Ali kada će nestati i da li će pre toga biti potvrđena, odlučuje onaj ko ga drži.",
    pro: "Obično telo funkcije: ?, return i break rade kao inače, a izmena može da se preda i drugoj funkciji", con: "Potvrda može da se zaboravi, a čuvar da se zadrži, i oba se prevode bez reči",
    article: [
      ["Šta čuvar rešava", `
        <p>Izlaz usred posla. Ako <code>add</code> vrati <code>Err</code>, upitnik izlazi, <code>tx</code> nestaje, a <code>Drop</code> zatvori knjigu. Nepotvrđen nacrt nestane sa njim, pa se ništa ne upiše dopola.</p>`],
      ["Zaboravljena potvrda", `
        <p>Red <code>tx.commit();</code> mora da napiše svako ko otvori izmenu. Bez njega se kod prevede i radi, a prodaja se odbaci. Odbacivanje je bolja od dve moguće podrazumevane vrednosti, jer pola prodaje nikad ne ostane u knjizi. Ali se spolja vidi isto što i uspeh: funkcija je vratila <code>Ok(())</code>.</p>`],
      ["Zadržan čuvar", `
        <p>Čuvar je obična vrednost, pa može u polje strukture, u <code>Vec</code>, ili u promenljivu koja živi do kraja dana. Dok postoji, knjiga je otvorena. Greška se tada ne pojavi tamo gde je napravljena, nego kod prvog sledećeg ko pozove <code>begin</code>.</p>
        <p>Krajnji slučaj je <code>mem::forget</code>, i sve što se svodi na njega, kao krug od <code>Rc</code>: <code>Drop</code> se nikad ne izvrši i knjiga ostaje zauzeta. Test <code>forgotten_guard_blocks_forever</code>.</p>`],
      ["A da begin traži &mut?", `
        <p>Tada zadržan čuvar zaustavi prevodilac: drugi <code>begin</code> daje E0499, <code>cannot borrow &#96;book&#96; as mutable more than once at a time</code>. To je dobro rešenje kad knjiga ima jednog vlasnika. Paket <code>rusqlite</code> radi baš tako, i u dokumentaciji piše da je razlog sprečavanje ugnežđenih transakcija. Kad knjigu deli više delova programa, <code>&amp;mut</code> nije dostupan. A zaboravljenu potvrdu ne hvata ni to.</p>`],
      ["Kada je čuvar bolji", `
        <p>Kad početak i kraj zaista ne mogu da stoje na istom mestu: izmena počne u jednoj funkciji, a potvrdi je druga. Zatvorenje to ne ume.</p>`],
    ],
    frames: (input) => play(input, { open: null, stuck: false }, { hl: ["pub fn begin(&self) -> Result<Tx<'_>, Error> {"], say: `Sva četiri koraka su u gornjem pojasu. Knjiga zna kako se izmena zatvara, ali <b>kada</b> će se to desiti ne zavisi od nje.` }, (j, c, tell) => {
      const n = `Prodaja ${code(j.name)}`;
      if (c.open) { tell("knjiga zauzeta", "compare"); c.stuck = true; c.snap({ step: 0, bad: true, skip: [1, 2, 3], note: { 0: "Err(Busy)" }, hl: ["return Err(Error::Busy);"], say: `${n} zove ${code("begin")}, a otvorenu izmenu još drži ${code(c.open)}. Dobija ${code("Busy")}, iako sa njom nema ništa.` }); return; }
      c.open = j.name;
      const bad = below(c.sum, j.amounts);
      if (bad != null) {
        c.snap({ step: 1, bad: true, note: { 1: "Err(Below)" }, hl: ["tx.add(amount)?;"], say: `${n}: ${code(list([bad]))} bi oborilo zbir ispod nule. Upitnik izlazi iz funkcije pre potvrde.` });
        c.open = null; tell("odbijeno", "seen");
        c.snap({ step: 3, skip: [2], hl: ["self.book.open.set(false);"], say: `Na izlazu čuvar nestaje i zatvara knjigu. Nacrt je nestao sa njim, pa u knjizi nema pola prodaje.` });
        return;
      }
      c.snap({ step: 1, note: { 1: list(j.amounts) }, hl: ["let mut tx = book.begin()?;", "tx.add(amount)?;"], say: c.fresh("open") ? `${n} otvara izmenu i dodaje ${code(list(j.amounts))}. Iznosi su za sada samo u nacrtu, u čuvaru, a zbir je i dalje ${code(c.sum)}.` : `${n} otvara izmenu i dodaje ${code(list(j.amounts))} u nacrt.` });
      if (j.word === "ok") {
        c.sum += total(j.amounts); c.done++;
        c.snap({ step: 2, wrote: true, hl: ["tx.commit();"], say: `Pozivalac potvrđuje. Nacrt prelazi u knjigu, i zbir je ${code(c.sum)}.` });
        c.open = null; tell("upisano", "found");
        if (c.fresh("drop")) c.snap({ step: 3, hl: ["self.book.open.set(false);"], say: `${code("commit")} uzima čuvara za sebe, pa on na kraju te funkcije nestaje i zatvara knjigu.` });
      } else if (j.word === "forget") {
        c.open = null; tell("nije upisano", "compare");
        c.snap({ step: 3, bad: true, skip: [2], hl: ["impl Drop for Tx<'_> {"], say: `${n} se završi, a potvrde nema. Čuvar uredno zatvori knjigu, i nacrt nestane. <b>Niko nije dobio grešku.</b>` });
      } else {
        tell("i dalje otvorena", "compare"); c.stuck = true;
        c.snap({ step: 1, bad: true, skip: [2, 3], note: { 1: "čuvar sačuvan" }, hl: ["pub struct Tx<'a> {"], say: `${n} ostavi čuvara u promenljivoj koja živi do kraja dana. To je obična vrednost, pa sme. Knjiga ostaje otvorena.` });
      }
    }, ({ c, fine, good }) => ({ hl: ["pub fn record(book: &Book, amounts: &[i32]) -> Result<(), Error> {"], say: fine ? `Zbir je tačan, jer je svaki pozivalac napisao sve što treba. Čuvar to ne može da mu nametne.` : `U knjizi je ${code(c.sum)}, a trebalo je ${code(good.sum)}. Čuvar je svaki put radio tačno ono što mu je rečeno; pogrešno je bilo ono što mu <b>nije</b> rečeno.` })),
    draw: (f, input) => board(f, input, [[0, "begin()", "otvori"], [0, "add(...)", "u nacrt"], [0, "commit()", "potvrdi"], [0, "drop", "zatvori"]]),
  };

  // ---------- 2. zatvorenje ----------
  const LAST = "self.rows.borrow_mut().append(&mut tx.draft);";
  const closure = {
    id: "zatvorenje", tab: "2. Zatvorenje", name: "Posao kao zatvorenje", file: "closure", title: "Knjiga otvori, pusti posao i sama završi", height: 370, best: true,
    lead: "<code>transaction</code> prima posao. Izmenu otvara i zatvara knjiga, a posao je dobija samo na pozajmicu. Da li se upisuje, odlučuje ono što posao vrati: <code>Ok</code> ili <code>Err</code>.",
    pro: "Nema potvrde koja se zaboravlja ni čuvara koji se zadržava; oba kraja su na jednom mestu", con: "break i return ne prolaze kroz zatvorenje, a tip greške ponekad mora da se napiše",
    article: [
      ["Ideja", `
        <p>Od četiri koraka pozivalac piše jedan. Ostala tri su u funkciji <code>transaction</code>, napisana jednom. Nema objekta koji znači „otvoreno je“ i koji bi neko mogao da zaboravi.</p>`],
      ["Zašto se izmena ne može izneti", `
        <p>Posao dobija <code>&amp;mut Tx</code> koji važi samo dok on traje. Pokušaj da se sačuva spolja, <code>kept = Some(tx)</code>, daje E0521: <code>borrowed data escapes outside of closure</code>. Isti pokušaj sa čuvarom se prevodi. Oba primera su u <code>lib.rs</code>.</p>`],
      ["Zašto se potvrda ne može zaboraviti", `
        <p>Zato što je nema. Zatvorenje mora da vrati <code>Result</code>, inače se ne prevodi. <code>Ok</code> znači upiši, <code>Err</code> odbaci. Jedini red posle posla koji pozivalac može da izostavi je pogled na rezultat, a <code>Result</code> koji niko ne pogleda je upozorenje.</p>`],
      ["Čuvar nije nestao", `
        <p>Unutra i dalje postoji <code>Close</code>, čuvar koji zatvara knjigu. Potreban je zbog panike: bez njega bi panika u poslu preskočila red koji zatvara. Razlika je u tome što njega drži funkcija, na svom stack-u, i niko spolja ne može da ga dobije. Test <code>panic_closes_the_book</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Knjiga se i dalje vidi iz posla.</b> Ako posao pozove <code>book.transaction</code> ponovo, dobije <code>Busy</code> dok program radi. Prevodilac to ne hvata, jer je knjiga deljena preko <code>&amp;</code>. Test <code>nested_is_busy</code>.</li>
        <li><b>Spor posao drži knjigu.</b> Zatvorenje garantuje da će se izmena završiti, ali ne i da će to biti brzo. Mreža i čekanje korisnika ostaju ispred poziva.</li>
        <li><b>Ok uz neispravan ishod.</b> Ako posao proguta grešku i vrati <code>Ok</code>, upisaće se ono što je do tada u nacrtu.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>E: From&lt;Error&gt;</code> dozvoljava pozivaocu da vrati svoju grešku, a upitnik nad <code>add</code> je sam pretvori. Cena je što prevodilac ponekad ne zna koji je <code>E</code>, i traži da se napiše: <code>Ok::&lt;_, Error&gt;(())</code>. U <code>record</code> to nije potrebno, jer tip piše u potpisu.</p>`],
    ],
    frames: (input) => play(input, { open: null, stuck: false }, { hl: ["pub fn transaction<R, E: From<Error>>("], say: `Tri koraka su prešla u donji pojas. Pozivaocu je ostao samo posao.` }, (j, c, tell) => {
      const n = `Prodaja ${code(j.name)}`, bad = below(c.sum, j.amounts), first = c.fresh("open");
      c.open = j.name;
      if (first) c.snap({ step: 0, hl: ["if self.open.replace(true) {"], say: `${n} predaje posao, a knjiga prvo sama otvori izmenu. Pozivalac je ne dobija kao povratnu vrednost.` });
      if (bad != null) {
        c.snap({ step: 1, bad: true, note: { 1: "Err(Below)" }, hl: ["return Err(Error::Below);"], say: `${n}: ${code(list([bad]))} bi oborilo zbir ispod nule, pa posao vraća ${code("Err")}. Izlazi samo iz zatvorenja, u ruke knjizi.` });
        c.open = null; tell("odbijeno", "seen");
        c.snap({ step: 3, skip: [2], note: { 2: "odbačeno" }, hl: ["let result = work(&mut tx)?;"], say: `Knjiga vidi ${code("Err")}, ne upisuje ništa i zatvara izmenu. Grešku prosleđuje dalje.` });
        return;
      }
      c.snap({ step: 1, note: { 1: list(j.amounts) }, hl: ["amounts.iter().try_for_each(|&amount| tx.add(amount))"], say: j.word === "keep" ? `${n} pokušava da sačuva izmenu za kasnije, ali ${code("kept = Some(tx)")} se ne prevodi: ${code("E0521")}. Ostaje samo da se posao uradi do kraja, dakle ${code(list(j.amounts))}.` : j.word === "forget" ? `${n} dodaje ${code(list(j.amounts))} i završava. Ovde nema reda koji bi mogao da se zaboravi: ishod je povratna vrednost.` : `${n} dodaje ${code(list(j.amounts))} u nacrt i vraća ${code("Ok")}.` });
      c.sum += total(j.amounts); c.done++; c.open = null; tell("upisano", "found");
      c.snap({ step: 3, wrote: true, note: { 2: "upisano" }, hl: [LAST], say: c.done === 1 ? `Posao je vratio ${code("Ok")}, pa knjiga upisuje nacrt i zatvara. Ta dva reda postoje samo ovde, za sve pozivaoce.` : `${code("Ok")}, pa se upisuje i zatvara. Zbir je ${code(c.sum)}.` });
    }, ({ c, good }) => ({ hl: ["book.transaction(|tx| {"], say: good.ok.includes(true) ? `U knjizi je ${code(c.sum)}, koliko i treba, i knjiga je zatvorena. Pozivaoci nisu bili pažljiviji, samo im je ostalo manje toga što mogu da pogreše.` : `Nijedna prodaja nije mogla da prođe, pa je knjiga ostala na ${code(c.sum)}. I odbijene izmene su zatvorene.` })),
    draw: (f, input) => board(f, input, [[1, "otvori", "sama knjiga"], [0, "work(&mut tx)", "samo posao"], [1, "po ishodu", "upiši, odbaci"], [1, "zatvori", "uvek"]]),
  };

  // ---------- 3. spisak ----------
  const batch = {
    id: "spisak", tab: "3. Spisak izmena", name: "Spisak u jednom pozivu", file: "batch", title: "Ništa se i ne otvara", height: 370,
    lead: "Pozivalac prvo sastavi spisak, kao običan <code>Vec</code>, pa ga preda u jednom pozivu. Otvorena izmena ne postoji, pa nema ni šta da ostane otvoreno.",
    pro: "Niko nikoga ne čeka dok se spisak sastavlja, a u petlji rade break, return i ?", con: "Posao ne može usput da pita knjigu, a spisak može i da se ne preda",
    article: [
      ["Ideja", `
        <p>Knjiga je bila otvorena samo zato što se pisalo red po red. Ako su svi redovi poznati pre upisa, dovoljan je jedan poziv, <code>apply</code>. Provera i upis su u istoj funkciji, bez ijednog tuđeg reda između njih.</p>`],
      ["Šta se desi sa zadržanim spiskom", `
        <p>Ništa, i to je dobro. <code>Vec</code> u nečijoj promenljivoj ne zaključava knjigu, pa ostali rade. Prodaja doduše nije upisana dok se spisak ne preda, ali šteta ostaje kod onoga ko ga je zadržao.</p>`],
      ["Šta ostaje otvoreno", `
        <p>Spisak može da se sastavi i baci. To je isti propust kao zaboravljena potvrda. Za sopstveni tip <code>Batch</code> pomaže <code>#[must_use]</code>, ali on samo upozorava kad se vrednost odmah odbaci, a ne i kad se dodeli promenljivoj.</p>`],
      ["Gde prestaje da važi", `
        <p>Kad sledeći red zavisi od onoga što u knjizi piše. „Ako posle uplate ima bar 100, podigni 20“ traži pogled usred izmene. Sa spiskom bi taj pogled morao pre sastavljanja, i do predaje može da zastari. Tada treba prethodno rešenje.</p>`],
      ["Zašto se proverava ceo spisak pa upisuje", `
        <p>Da se u petlji upisuje red po red, greška u trećem bi ostavila prva dva. Ovako do <code>extend_from_slice</code> ništa nije promenjeno, pa <code>return Err</code> nema šta da vraća nazad.</p>`],
    ],
    frames: (input) => play(input, { held: [] }, { hl: ["pub fn apply(&self, batch: &[i32]) -> Result<(), Error> {"], say: `Pozivalac sastavlja, a knjiga proverava i upisuje. Između njih prolazi samo gotov spisak.` }, (j, c, tell) => {
      const n = `Prodaja ${code(j.name)}`, bad = below(c.sum, j.amounts);
      if (j.word === "ok" || bad == null) c.snap({ step: 0, note: { 0: list(j.amounts) }, hl: ["let batch = amounts.to_vec();"], say: c.fresh("list") ? `${n} pravi spisak ${code(list(j.amounts))}. Knjiga za njega još ne zna i ništa ne čeka.` : `${n} pravi spisak ${code(list(j.amounts))}.` });
      if (bad != null) {
        tell("odbijeno", "seen");
        c.snap({ step: 2, bad: true, skip: [3], note: { 2: "Err(Below)" }, hl: ["return Err(Error::Below);"], say: `${n}: spisak je predat, ali ${code(list([bad]))} bi oborilo zbir ispod nule. Do sada ništa nije upisano, pa se nema šta ni poništiti.` });
      } else if (j.word === "ok") {
        c.sum += total(j.amounts); c.done++; tell("upisano", "found");
        c.snap({ step: 3, wrote: true, hl: ["self.rows.borrow_mut().extend_from_slice(batch);"], say: c.done === 1 ? `Jedan poziv: ceo spisak je proveren, pa ceo upisan. Zbir je ${code(c.sum)}.` : `Proveren i upisan u jednom pozivu. Zbir je ${code(c.sum)}.${c.held.length ? ` Tuđi zadržan spisak ovome nije smetao.` : ""}` });
      } else if (j.word === "forget") {
        tell("nije upisano", "compare");
        c.snap({ step: 0, bad: true, skip: [1, 2, 3], note: { 0: "bačen" }, hl: ["book.apply(&batch)"], say: `${n} se završi bez ovog reda. Spisak nestane, i prodaja sa njim. <b>Ovo ni treće rešenje ne sprečava.</b>` });
      } else {
        c.held.push(j.name); tell("nije predato", "compare");
        c.snap({ step: 0, bad: true, skip: [1, 2, 3], note: { 0: "sačuvan" }, hl: ["pub struct Book {"], say: `${n} zadrži spisak za kasnije. Nije upisana, ali knjiga nije ni zauzeta: ona i nema polje koje bi to pamtilo.` });
      }
    }, ({ c, fine, good }) => ({ hl: ["pub fn record(book: &Book, amounts: &[i32]) -> Result<(), Error> {"], say: fine ? `Zbir je tačan, a knjiga nijednog trenutka nije bila otvorena. Kad su iznosi poznati unapred, ovo je najkraći put.` : `U knjizi je ${code(c.sum)}, a trebalo je ${code(good.sum)}. Nepredati spiskovi nedostaju, ali nijedan nije zaustavio druge.` })),
    draw: (f, input) => board(f, input, [[0, "sastavi", "običan Vec"], [0, "predaj", "apply(&batch)"], [1, "proveri", "ceo spisak"], [1, "upiši", "odjednom"]]),
  };

  const compare = {
    verdictTitle: "Izabrano: posao predat kao zatvorenje",
    verdict: () => `<p>Čuvar garantuje da će se izmena zatvoriti <i>kad on nestane</i>. Ne garantuje da će nestati, ni da će pre toga biti potvrđena. Zatvorenje garantuje oboje, jer pozivalac ne dobija ništa čime bi to mogao da pokvari.</p>
      <ul><li><b>Gde izabrano gubi od čuvara:</b> kad je izmena u petlji koja treba da se prekine, ili u funkciji koja iz sredine vraća svoj rezultat. <code>break</code> iz zatvorenja je greška E0267, a <code>return</code> izlazi samo iz njega. Odluka mora da se iznese kao vrednost, i kod je duži.</li>
      <li><b>I gde još:</b> kad se izmena otvara na jednom mestu, a završava na drugom. To može samo čuvar.</li>
      <li><b>Gde gubi od spiska:</b> kad su svi redovi poznati unapred. Tada otvorene izmene ne treba ni da bude, i spisak ne zadržava nikoga.</li>
      <li><b>Nije zamena za čuvara uopšte.</b> Za bravu, fajl ili vezu, gde nema potvrde i gde je zadržavanje vidljivo, čuvar je i dalje prvi izbor.</li>
      <li><b>Brzina nije merena.</b> Sva tri pišu iste redove, a razlika je u tome ko sme da ih prekine.</li></ul>`,
    article: [
      ["Koju grešku koji oblik dozvoljava", `
        <table><thead><tr><th>propust pozivaoca</th><th>vraćen čuvar</th><th>zatvorenje</th><th>spisak</th></tr></thead><tbody>
        <tr><td>izađe sa <code>?</code> usred posla</td><td>odbačeno, zatvoreno</td><td>odbačeno, zatvoreno</td><td>ništa nije ni počelo</td></tr>
        <tr><td>zaboravi potvrdu</td><td><b>tiho odbačeno</b></td><td>nema šta da se zaboravi</td><td><b>spisak bačen</b></td></tr>
        <tr><td>zadrži za kasnije</td><td><b>svi ostali čekaju</b></td><td>ne prevodi se</td><td>čeka samo ta prodaja</td></tr>
        <tr><td><code>mem::forget</code></td><td><b>zauzeto zauvek</b></td><td>nema šta da se preda</td><td>izgubljen samo spisak</td></tr>
        <tr><td>radi nešto sporo usred izmene</td><td><b>ostali čekaju</b></td><td><b>ostali čekaju</b></td><td>niko ne čeka</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>vraćen čuvar</th><th>zatvorenje</th><th>spisak</th></tr></thead><tbody>
        <tr><td>zapiši koliko je izmena trajala</td><td>merenje u <code>begin</code> i u <code>Drop</code></td><td>dva reda u <code>transaction</code></td><td>dva reda u <code>apply</code></td></tr>
        <tr><td>ponovi izmenu ako je knjiga zauzeta</td><td>petlja kod svakog pozivaoca</td><td>petlja u <code>transaction</code>, uz <code>FnMut</code> umesto <code>FnOnce</code></td><td>ne može da bude zauzeta</td></tr>
        <tr><td>potvrda sme da ne uspe</td><td><code>commit</code> vraća <code>Result</code>, i može da se previdi</td><td>ista povratna vrednost</td><td>ista povratna vrednost</td></tr>
        <tr><td>sledeći iznos zavisi od zbira</td><td>može</td><td>može</td><td>ne može</td></tr>
        <tr><td>dve knjige u istoj izmeni</td><td>dva čuvara</td><td>zatvorenje u zatvorenju</td><td>dva poziva, i drugi može da ne uspe</td></tr></tbody></table>`],
      ["Oba oblika u poznatim paketima", `
        <p><code>diesel</code> ima <code>conn.transaction(|conn| { … })</code>: potvrdi se ako zatvorenje vrati <code>Ok</code>, poništi ako vrati <code>Err</code>, a greška pozivaoca mora da ima <code>From</code>, kao ovde. Ugnežđen poziv tamo nije odbijen, nego pravi tačku povratka.</p>
        <p><code>rusqlite</code> vraća čuvara <code>Transaction</code>, koji se podrazumevano poništava kad nestane, i ima izričit <code>commit()</code>. Oba izbora su iz dokumentacije tih paketa; ovde nisu pokretani.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Čuvar koji se pri nestajanju sam potvrdi.</b> Rešava zaboravljen <code>commit</code>, ali tada <code>?</code> usred posla upiše pola prodaje. Gore od onoga što popravlja.</li>
        <li><b>Čuvar koji izaziva paniku ako nije potvrđen.</b> Hvata zaborav dok program radi, ali ako se to desi tokom druge panike, proces se prekida.</li>
        <li><b>Stanja kao tipovi.</b> <code>Open</code> i <code>Committed</code>, kao na strani <a href="../typestate/index.html">Typestate</a>, sprečavaju pogrešan redosled, ali ne i odustajanje na pola puta.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const CA = { x: 16, y: 84, w: 170, h: 64 }, TR = { x: 292, y: 20, w: 200, h: 64 }, WK = { x: 292, y: 148, w: 200, h: 64 }, BK = { x: 584, y: 20, w: 160, h: 64 }, TX = { x: 584, y: 148, w: 160, h: 64 };
  const roles = {
    label: "Ko koga zove, i ko šta vidi", height: 232,
    frames: () => [
      { on: ["c", "t"], w: ["a"], say: "Pozivalac zove jednu funkciju i predaje joj posao. Nazad dobija samo rezultat posla." },
      { on: ["t", "b"], w: ["b"], say: "<code>transaction</code> označi knjigu kao otvorenu i napravi nacrt. Čuvar koji će je zatvoriti ostaje u njoj." },
      { on: ["t", "w"], w: ["c"], say: "Tek onda poziva posao. Ovo je obrnuto od običnog: pozivalac je napisao kod, a poziva ga knjiga." },
      { on: ["w", "x"], w: ["d"], say: "Posao vidi <code>Tx</code> samo kroz <code>&amp;mut</code>, i samo dok traje. Ne poseduje je, pa ne može ni da je zadrži ni da je zaboravi." },
      { on: ["t", "b"], w: ["b"], back: true, say: "Posao je gotov. Po njegovom ishodu <code>transaction</code> upiše nacrt ili ga odbaci, i zatvori knjigu." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), wi = (k) => (f.w.includes(k) ? "active" : "ghost");
      return [...box("c", CA, "pozivalac", { lines: ["piše samo posao"], state: st("c") }), ...box("t", TR, "transaction", { lines: ["početak i kraj"], state: st("t") }), ...box("w", WK, "posao", { lines: ["|tx| { ... }"], state: st("w") }),
        ...box("b", BK, "Book", { lines: [f.back ? "upisano, zatvoreno" : "open, rows"], state: f.back ? "found" : st("b") }), ...box("x", TX, "Tx", { lines: ["na pozajmicu"], state: st("x") }),
        ...wire("a", CA, TR, { state: wi("a") }), ...wire("b", TR, BK, { state: wi("b") }), ...wire("c", TR, WK, { state: wi("c") }), ...wire("d", WK, TX, { state: wi("d") })];
    },
  };
  const CASES = [["čuvar nestane na kraju bloka", 300, 300, "nit se sačeka"], ["čuvar predat u mem::forget", 300, 160, "podataka više nema"], ["thread::scope", 300, 300, "čeka funkcija, ne čuvar"]];
  const forgotten = {
    label: "Podaci na stack-u i nit koja ih čita", height: 242,
    frames: () => [
      { n: 1, say: "Stara zamisao u biblioteci: nit sme da čita tuđe podatke, jer će je čuvar u <code>drop</code>-u sačekati pre nego što podaci nestanu. Dok <code>drop</code> radi, sve je u redu." },
      { n: 2, say: "Ali čuvara je dozvoljeno zaboraviti, i to bez <code>unsafe</code>. Niko ne čeka, podaci nestaju, a nit ih i dalje čita. Zato je ta funkcija uklonjena iz biblioteke." },
      { n: 3, say: "<code>thread::scope</code> ne daje čuvara od koga zavisi čekanje. Sama funkcija <code>scope</code> se ne vraća dok sve niti ne završe, a podaci žive duže od njenog poziva." },
    ],
    draw: (f) => [label("h0", 16, 22, "ko garantuje čekanje"), label("h1", 290, 22, "vreme"), ...CASES.flatMap(([t, thread, data, end], r) => {
      const y = 34 + r * 68, on = r < f.n, bad = r === 1, now = r === f.n - 1;
      return [mark.cell(`t${r}`, 16, y + 8, 256, 40, t, { size: 12, state: now ? "active" : on ? "seen" : "idle" }),
        ...(on ? [mark.cell(`d${r}`, 290, y, data, 26, "podaci", { size: 12, state: "seen" }), mark.cell(`n${r}`, 290, y + 30, thread - 20, 26, "nit čita", { size: 12, state: bad ? "compare" : "found" }), mark.text(`e${r}`, 602, y + 32, end, { size: 11 })] : [])];
    })],
  };
  const loop = {
    label: "Petlja preko 50, 0, 30, u kojoj nula znači kraj", height: 218,
    frames: () => [
      { i: 0, t: "Continue", say: "Zatvorenje za 50 vraća <code>Ok(Continue)</code>. Knjiga upiše i zatvori, a petlja ide dalje." },
      { i: 1, t: "break", bad: true, say: "Za 0 treba stati. <code>break</code> u zatvorenju se ne prevodi: <code>error[E0267]: &#96;break&#96; inside of a closure</code>. Petlja je u drugoj funkciji." },
      { i: 1, t: "Break", say: "Umesto toga odluka se iznese kao vrednost: <code>Ok(ControlFlow::Break(()))</code>. Izmena se uredno završi, prazna." },
      { i: 1, t: "Break", stop: true, say: "Petlja spolja pogleda vrednost i tek tada kaže <code>break</code>. Iznos 30 se ne dira. Radi, ali su to dva grananja umesto jednog." },
    ],
    draw: (f) => [label("h", 16, 24, "petlja kod pozivaoca"), ...[50, 0, 30].flatMap((v, i) => {
      const a = { x: 100 + i * 200, y: 38, w: 150, h: 44 }, b = { x: 100 + i * 200, y: 136, w: 150, h: 56 }, here = i === f.i;
      return [mark.cell(`v${i}`, a.x, a.y, a.w, a.h, v, { size: 16, state: here ? (f.stop ? "found" : "active") : i < f.i ? "seen" : f.stop ? "ghost" : "idle" }),
        ...box(`c${i}`, b, "zatvorenje", { lines: [here ? f.t : i < f.i ? "Continue" : "još nije"], state: here ? (f.bad ? "compare" : "active") : i < f.i ? "seen" : "ghost" }),
        ...wire(`d${i}`, a, b, { shift: 16, state: here && !f.stop ? "active" : "ghost" }), ...wire(`u${i}`, b, a, { shift: 16, state: here ? (f.bad ? "compare" : f.stop ? "found" : "active") : "ghost" })];
    })],
  };

  LC.start({
    title: "Closure scope instead of returned guard", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Kad izmena mora da se završi, ne daj pozivaocu čuvara: primi posao kao zatvorenje, pa sam otvori, upiši ili odbaci, i zatvori.",
    input: {
      fields: [{ id: "jobs", label: "prodaje", size: 52 }],
      presets: [
        { label: "Jedan zaboravi, drugi zadrži", values: { jobs: "ana 50 -20, boban 30 zaboravi, vera 20 zadrži, goran 40" } },
        { label: "Svi pažljivi", values: { jobs: "ana 50 -20, boban 30, vera 20" } },
        { label: "Greška usred prodaje", values: { jobs: "ana 50, boban 30 -90 70, vera 20" } },
        { label: "Samo zaboravljena potvrda", values: { jobs: "ana 50 zaboravi, boban 30" } },
        { label: "Prva zadržana, ostali čekaju", values: { jobs: "ana 50 zadrži, boban 30, vera 20, goran 40" } },
      ],
      parse({ jobs }) {
        const parts = jobs.toLowerCase().split(",").map((p) => p.trim().replaceAll("−", "-")).filter(Boolean);
        if (!parts.length || parts.length > 4) throw new Error("Za prikaz od jedne do četiri prodaje, odvojene zarezom.");
        return { jobs: parts.map((p) => {
          const hit = /^([a-zčćžšđ]{1,6})((?:\s+-?[1-9]\d{0,2}){1,3})(?:\s+(potvrdi|zaboravi|zadrži))?$/.exec(p);
          if (!hit) throw new Error(`„${p}“: treba ime do šest slova, jedan do tri iznosa do 999, i po želji „zaboravi“ ili „zadrži“.`);
          return { name: hit[1], amounts: hit[2].trim().split(/\s+/).map(Number), word: WORD[hit[3] ?? "potvrdi"] };
        }) };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { jobs: ["ana", "boban", "vera", "goran"].slice(0, 1 + Math.floor(rnd() * 4)).map((name) => ({ name, amounts: Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => pick([50, 30, 20, -20, -40, 5])), word: pick(["ok", "ok", "ok", "forget", "keep"]) })) };
      },
      // Čuvar i spisak namerno gube prodaje kod kojih je pozivalac pogrešio; zatvorenje ne sme nijednu.
      valid({ jobs }, answer, scene) {
        let sum = 0, done = 0;
        for (const { amounts, word } of jobs) {
          let next = sum, fine = true;
          for (const a of amounts) { next += a; if (next < 0) { fine = false; break; } }
          if (!fine) continue;
          if (scene.id === "cuvar" && word === "keep") break;
          if ((scene.id === "cuvar" || scene.id === "spisak") && word !== "ok") continue;
          sum = next; done++;
        }
        return answer === `zbir: ${sum}, upisano: ${done} od ${jobs.length}`;
      },
    },
    scenes: [task, guard, closure, batch],
    compare,
    deep: {
      title: "Closure scope instead of returned guard, dublje",
      figures: { "Struktura": roles, "Čuvar koji sme da se zaboravi": forgotten, "Izlaz iz petlje": loop },
      article: [
        ["Problem", `
          <p>Neke stvari imaju početak i kraj koji moraju da idu u paru: izmena u bazi, privremeno isključeno pravilo, niti koje gledaju tuđe podatke. Čuvar taj par veže za život jedne vrednosti. Ali tu vrednost onda dobije neko drugi, i kraj zavisi od toga šta će sa njom uraditi.</p>`],
        ["Rešenje", `
          <p>Okreni ko koga zove. Umesto da vratiš nešto otvoreno i nadaš se da će biti zatvoreno, primi posao i pozovi ga <b>između</b> svog početka i svog kraja. Kraj je tada sledeći red u tvojoj funkciji, a ne obaveza u tuđoj.</p>`],
        ["Analogija", `
          <p>Sef u banci. Može da ti daju ključ i zamole te da zaključaš i vratiš ga. Većina vrati. A može službenik da otključa, stoji pored dok uzimaš šta ti treba, i sam zaključa. Ključ nikad nije kod tebe, pa ne može ni da se odnese ni da se zagubi. Zauzvrat, ne možeš da ostaviš sef otvoren dok skokneš do kuće po papire.</p>`],
        ["Struktura", `
          <ul><li><b>Vlasnik stanja</b>, <code>Book</code>: jedini otvara i zatvara.</li>
          <li><b>Funkcija opsega</b>, <code>transaction</code>: početak, poziv posla, kraj.</li>
          <li><b>Posao</b>: <code>FnOnce(&amp;mut Tx) -&gt; Result&lt;R, E&gt;</code>. Ishod je povratna vrednost, a ne poseban poziv.</li>
          <li><b>Pogled na izmenu</b>, <code>Tx</code>: postoji samo na pozajmicu, i samo tokom posla.</li>
          <li><b>Unutrašnji čuvar</b>, <code>Close</code>: za slučaj panike, i nevidljiv spolja.</li></ul>`],
        ["Čuvar koji sme da se zaboravi", `
          <p>Rust ne obećava da će se <code>drop</code> izvršiti. Za knjigu blagajne to znači zauzetu knjigu. Za niti koje čitaju tuđ stack znači čitanje memorije koje više nema, a to u bezbednom kodu ne sme da bude moguće. Slučaj funkcije <code>thread::scoped</code> opisan je u <a href="https://doc.rust-lang.org/nomicon/leaking.html" target="_blank" rel="noopener">Rustonomicon-u</a>.</p>
          <p>Pravilo koje iz toga sledi: na <code>Drop</code> sme da se osloni <b>urednost</b>, a <b>ispravnost</b> ne sme. Kad od kraja zavisi ispravnost, kraj mora da bude u funkciji koju pozivalac ne može da preskoči. <code>thread::scope</code> uz to sačeka i niti koje niko nije izričito sačekao, i to piše u njenoj dokumentaciji.</p>
          <p>Kako opseg izgleda u memoriji, crta strana <a href="../../memory/thread_functions/index.html">Thread functions</a>.</p>`],
        ["Izlaz iz petlje", `
          <p>Najveća neugodnost ovog oblika. <code>?</code>, <code>return</code> i <code>break</code> su izlazi iz <i>funkcije</i> ili petlje u kojoj su napisani, a zatvorenje je posebna funkcija. Upitnik je najmanji problem, jer grešku prosledi <code>transaction</code>, pa je dovoljan još jedan <code>?</code> iza poziva. Za prekid petlje postoji <code>ControlFlow</code> iz standardne biblioteke:</p>
          <pre><code>let next = book.transaction(|tx| {
    if amount == 0 {
        return Ok(ControlFlow::Break(()));
    }
    tx.add(amount)?;
    Ok::&lt;_, Error&gt;(ControlFlow::Continue(()))
});
if next == Ok(ControlFlow::Break(())) {
    break;
}</code></pre>
          <p>To je test <code>break_goes_out_as_a_value</code>. Kad se ovakav kod pojavi na više mesta, vredi obrnuti ugnežđenje: cela petlja u <b>jednu</b> izmenu, pa <code>break</code> opet radi. Ali tada je sve jedna celina, i greška u poslednjem redu odbacuje sve.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Postoji korak pre kraja koji pozivalac mora da uradi, kao <code>commit</code>, i njegov izostanak ne prijavljuje niko.</li>
          <li>Otvoreno stanje smeta svima ostalima, pa ne sme da potraje duže od posla.</li>
          <li>Od kraja zavisi ispravnost, a ne samo urednost.</li></ul>
          <p>Ne primenjuje se kad čuvar treba da putuje: u strukturu, kroz povratnu vrednost, iz jedne funkcije u drugu.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi funkciju koja vraća nešto „otvoreno“ i komentar koji kaže šta posle treba pozvati.</li>
          <li>Napravi funkciju koja prima <code>FnOnce(&amp;mut Tx) -&gt; Result&lt;R, E&gt;</code>. Početak preseli ispred poziva, a kraj iza.</li>
          <li>Kraj zaštiti malim čuvarom unutra, zbog panike.</li>
          <li>Odluku upiši ili odbaci veži za <code>Ok</code> i <code>Err</code>, i ukloni <code>commit</code> iz javnog dela.</li>
          <li>Dodaj <code>E: From&lt;Error&gt;</code>, da pozivalac može da vrati svoju grešku.</li>
          <li>Proveri da pogled ne može napolje: primer sa <code>compile_fail,E0521</code>.</li>
          <li>Ako nekome ipak treba čuvar, ponudi oba, a zatvorenje stavi prvo u opis.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> početak i kraj su u istoj funkciji, jedan ispod drugog, i proveravaju se jednom.</li>
          <li><b>Za:</b> ponavljanje, merenje i zapis u dnevnik dodaju se na jednom mestu za sve pozivaoce.</li>
          <li><b>Protiv:</b> svaka dodatna stvar koju treba otvoriti je još jedan nivo uvlačenja.</li>
          <li><b>Protiv:</b> <code>async</code> posao traži drugačiji potpis, jer obično zatvorenje ne može da sačeka.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../raii_guard/index.html"><b>RAII guard</b></a>: čuvar kao prvi izbor, i zatvorenje kad veza mora da se vrati u skup.</li>
          <li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: koliko dugo sme nešto da stoji otvoreno.</li>
          <li><a href="../interior_mutability/index.html"><b>Interior mutability</b></a>: zašto <code>Book</code> menja <code>open</code> preko <code>&amp;self</code>.</li>
          <li><a href="../typestate/index.html"><b>Typestate</b></a>: redosled koraka koji proverava prevodilac.</li>
          <li><a href="../../memory/closures/index.html"><b>Closures</b></a>: šta zatvorenje nosi sa sobom.</li>
          <li><a href="../../architecture/outbox/index.html"><b>Outbox</b></a>: šta sve treba da stane u jednu transakciju.</li><li><a href="../../memory/memory_leaks/index.html"><b>Memory leaks</b></a>: šta se desi kad se čuvar zaboravi.</li><li><a href="../../memory/panic_unwind/index.html"><b>Panic and unwinding</b></a>: šta se izvrši kad closure pukne na pola posla.</li><li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: završetak koji javlja grešku, a zatvorenje ga čuva od zaborava.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: isti oblik u standardnoj biblioteci, primenjen na niti.</li><li><a href="../must_use/index.html"><b>#[must_use]</b></a>: šta oznaka na tipu javlja, a šta joj promakne.</li><li><a href="../check_then_act/index.html"><b>Check and act under one lock</b></a>: provera i izmena u jednoj metodi, kad pravilo pripada samom tipu.</li><li><a href="../closure_bounds/index.html"><b>Least demanding closure bound</b></a>: kako izabrati uslov za posao koji funkcija prima.</li><li><a href="../control_flow/index.html"><b>ControlFlow for early exit</b></a>: <code>ControlFlow</code> kao izbor zatvorenja da li se obilazak nastavlja.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/thread/fn.scope.html" target="_blank" rel="noopener">std::thread::scope</a>, <a href="https://doc.rust-lang.org/std/ops/enum.ControlFlow.html" target="_blank" rel="noopener">ControlFlow</a>, <a href="https://doc.rust-lang.org/std/mem/fn.forget.html" target="_blank" rel="noopener">mem::forget</a>, <a href="https://docs.rs/diesel/latest/diesel/connection/trait.Connection.html#method.transaction" target="_blank" rel="noopener">diesel: Connection::transaction</a> i <a href="https://docs.rs/rusqlite/latest/rusqlite/struct.Transaction.html" target="_blank" rel="noopener">rusqlite: Transaction</a>.</p>`],
      ],
    },
  });
})();
