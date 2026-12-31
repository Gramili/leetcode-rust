// Enum instead of Any: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const MAX = 5;
  const KINDS = ["received", "shipped", "counted"];
  const TYPE = { received: "Received", shipped: "Shipped", counted: "Counted" };
  const RULE = { received: "stanje + n", shipped: "stanje - n", counted: "n" };
  const STEP = { received: (s, n) => s + n, shipped: (s, n) => s - n, counted: (s, n) => n };
  /** Račun rečima, na primer „25 - 5 = 20“. */
  const sum = (e, was, now) => (e.kind === "counted" ? `${now}` : `${was} ${e.kind === "received" ? "+" : "-"} ${e.n} = ${now}`);
  const run = (events, skip = []) => events.reduce((s, e) => (skip.includes(e.kind) ? s : STEP[e.kind](s, e.n)), 0);
  const value = (e) => `${TYPE[e.kind]}(${e.n})`;
  const final = (n) => `na stanju: ${n}`;

  const at = (i) => ({ x: 16 + i * 148, y: 42, w: 136, h: 46 });
  const mid = (i) => ({ x: 16 + i * 250, y: 142, w: 228, h: 62 });
  /** Gore događaji redom, dole stanje posle svakog. Sredinu crta svaka scena za sebe. */
  const frame = (f, input, { boxed = null, title = "događaji, redom" } = {}) => {
    const m = [label("le", 16, 30, title), label("ls", 16, 246, "stanje posle događaja")];
    input.events.forEach((e, i) => {
      const b = at(i), state = i === f.at ? "active" : i < f.at ? (f.miss?.includes(i) ? "compare" : "seen") : "idle";
      m.push(...box(`e${i}`, b, value(e), { size: 14, lines: boxed ? [boxed] : [], state }));
      if (i < f.res.length) m.push(mark.cell(`s${i}`, b.x, 256, b.w, 36, f.res[i], { size: 16, state: f.miss?.includes(i) ? "compare" : i === f.res.length - 1 ? "found" : "seen" }));
    });
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko robe je na polici", height: 304,
    lead: "Magacin beleži šta se desilo sa robom, pa stanje računa iz tih događaja. Do juče su postojale dve vrste, a danas je stigla treća.",
    article: [
      ["Šta se tačno traži", `
        <p>Događaji stižu redom, i svaki nosi broj komada. <code>received</code> je roba koja je stigla, i dodaje se. <code>shipped</code> je izdata roba, i oduzima se. Danas je dodat <code>counted</code>, popis: neko je prebrojao policu, i taj broj je tačan bez obzira na račun do tada.</p>
        <p>Traži se stanje posle poslednjeg događaja, računato od nule.</p>`],
      ["Zašto je popis drugačiji", `
        <p>Prve dve vrste menjaju stanje za neki broj, a popis ga <b>zamenjuje</b>. Komadi se lome i zagube, pa se račun i polica vremenom raziđu. Popis tu razliku ispravi, i svi kasniji događaji kreću od ispravnog broja. Ako se popis preskoči, greška se ne vidi odmah i ne nestaje sama.</p>`],
      ["Šta je ovde zaista teško", `
        <p>Nije račun, nego <b>mešan spisak</b> čije vrste rastu. U istom nizu treba držati različite stvari, i na svakom mestu koje ih čita znati koja je koja. Kad se pojavi nova vrsta, pitanje je da li će to mesto na nju neko podsetiti, ili će je samo preskočiti.</p>`],
    ],
    frames(input) {
      const { events } = input, f = [], res = [], old = run(events, ["counted"]), good = run(events), has = events.some((e) => e.kind === "counted");
      f.push({ at: -1, res: [], kinds: 2, say: `Do juče su postojale dve vrste događaja: roba stigne ili bude izdata. Stanje je bilo prost zbir i razlika.` });
      f.push({ at: -1, res: [], kinds: 3, fresh: true, say: `Danas je uveden popis, ${code("Counted")}. On ne kaže koliko se promenilo, nego koliko komada je zaista na polici.` });
      let s = 0;
      events.forEach((e, i) => {
        const was = s;
        s = STEP[e.kind](s, e.n); res.push(s);
        f.push({ at: i, res: [...res], kinds: 3, kind: e.kind, say: e.kind === "counted" ? `Popis kaže ${code(e.n)}. Po računu je bilo ${code(was)}${was === e.n ? ", dakle isto." : `, i taj broj se odbacuje.`}` : `${e.kind === "received" ? "Stiglo" : "Izdato"} komada: ${code(e.n)}. ${code(sum(e, was, s))}.` });
      });
      f.push({ at: events.length, res, kinds: 3, old, say: has ? `Program koji za popis ne zna dobio bi ${code(old)} umesto ${code(good)}. ${old === good ? "Ovde se slučajno poklapaju." : "Nijedan broj usput ne bi izgledao sumnjivo."}` : `Ovde popisa nema, pa bi i program koji za njega ne zna dobio ${code(old)}. Tako izgledaju svi testovi pisani do juče.` });
      f.push({ at: events.length, res, kinds: 3, old, done: true, answer: final(good), say: `Ispravno stanje je ${code(good)}. Događaji su različitih vrsta, a treba da stoje u jednom nizu. Kog tipa je taj niz, i ko će primetiti novu vrstu?` });
      return f;
    },
    draw(f, input) {
      const m = frame(f, input);
      KINDS.slice(0, f.kinds).forEach((k, i) => m.push(...box(`k${i}`, mid(i), TYPE[k], { lines: [`novo stanje: ${RULE[k]}`], size: 15, small: 13, state: f.kind === k || (f.fresh && i === 2) ? "active" : f.done ? "found" : "idle" })));
      if (f.old != null) m.push(mark.text("old", 744, 246, `bez popisa: ${f.old}`, { anchor: "end", size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. Any ----------
  const any = {
    id: "any", tab: "1. dyn Any", name: "Box<dyn Any>", file: "any", title: "U kutiju može sve, a pita se tip po tip", height: 304,
    lead: "<code>Any</code> prima vrednost bilo kog tipa. Ko je čita, mora da pogađa šta je unutra, a promašaj je običan <code>None</code>.",
    pro: "Nova vrsta se doda bez ijedne izmene ostalog koda", con: "Čitalac koji za nju ne zna preskoči je, bez greške i bez upozorenja",
    article: [
      ["Kako radi", `
        <p><code>Box&lt;dyn Any&gt;</code> uz vrednost čuva i put do oznake njenog tipa. <code>downcast_ref::&lt;Shipped&gt;()</code> tu oznaku uporedi sa oznakom traženog tipa i vrati <code>Some(&amp;Shipped)</code> ili <code>None</code>. Nema nagađanja ni opasnog čitanja memorije: ako odgovor kaže <code>Some</code>, tip je baš taj.</p>`],
      ["Zašto se ovako počne", `
        <p>Niz u Rustu ima jedan tip člana, a ovde su potrebne različite strukture. Ko dolazi iz jezika gde niz prima svaki objekat, traži isto to, i <code>Any</code> je najbliži odgovor. Program se prevede, radi za obe vrste, i ništa ne ukazuje na to da nešto fali.</p>`],
      ["Gde se greška sakrije", `
        <p><code>None</code> ovde ima dva značenja. Prvo je „nije ovo, probaj sledeći tip“, i to je redovan deo posla. Drugo je „ovo ne poznaje niko“. Kad se lanac pitanja završi, program ih ne razlikuje, pa novi tip prođe kao da nije ni stigao.</p>
        <p>Prevodilac tu ne može da pomogne. On ne zna koji sve tipovi mogu da budu u kutiji, jer mogu svi.</p>`],
      ["Da li pomaže else", `
        <p>Grana <code>else</code> koja prijavi nepoznat tip je mnogo bolja od ćutanja, i treba je napisati svuda gde <code>Any</code> mora da ostane. Ipak, javi se tek kad takav događaj stigne, dakle u radu, a ne pri prevođenju. Uz to ne može da kaže koji je tip u kutiji: <code>type_id()</code> daje oznaku, a ne ime.</p>`],
      ["Zamke", `
        <ul><li><b>Tip mora da bude potpuno isti.</b> Upisan <code>i64</code> se ne nalazi pitanjem za <code>i32</code>, ni <code>&amp;str</code> pitanjem za <code>String</code>. Slika je u tabu „Dublje“.</li>
        <li><b>Samo tipovi bez pozajmica.</b> <code>Any</code> traži <code>'static</code>, pa struktura koja drži <code>&amp;str</code> iz ulaza ne može u kutiju.</li>
        <li><b>Preimenovanje tipa je bezbedno, zamena nije.</b> Ako se <code>Shipped</code> podeli na dva nova tipa, a stari ostane, stara pitanja se prevode i dalje, samo više nikad ne pogode.</li></ul>`],
    ],
    frames(input) {
      const { events } = input, f = [], res = [], miss = [];
      let s = 0, none = 0;
      f.push({ at: -1, res: [], hl: ["pub fn stock(events: &[Box<dyn Any>]) -> i32 {"], say: `Tip niza kaže samo „nešto“. Šta je u kutiji, zna onaj ko ju je napunio, a ${code("stock")} mora da pita.` });
      f.push({ at: -1, res: [], fresh: true, hl: ["pub struct Counted(pub i32);"], say: `Dodat je ${code("Counted")}. Može u isti niz od prvog trenutka, i program se prevodi. Funkciju ${code("stock")} niko nije otvorio.` });
      events.forEach((e, i) => {
        const was = s, base = { at: i, miss: [...miss] };
        const first = e.kind === "received";
        if (first) { s += e.n; res.push(s); }
        f.push({ ...base, res: [...res], q: [first ? "Some" : "None"], hl: [first ? "stock += e.0;" : "event.downcast_ref::<Received>()"], say: first ? `Da li je ${code("Received")}? Jeste. ${code(sum(e, was, s))}.` : `Da li je ${code("Received")}? ${code("None")}${none++ ? ", pa se proba sledeći tip." : ". To još nije greška, samo znači da treba probati sledeći tip."}` });
        if (first) return;
        const second = e.kind === "shipped";
        if (second) { s -= e.n; res.push(s); }
        f.push({ ...base, res: [...res], q: ["None", second ? "Some" : "None"], hl: [second ? "stock -= e.0;" : "event.downcast_ref::<Shipped>()"], say: second ? `Da li je ${code("Shipped")}? Jeste. ${code(sum(e, was, s))}.` : `Da li je ${code("Shipped")}? Opet ${code("None")}, a to je bilo poslednje pitanje.` });
        if (second) return;
        res.push(s); miss.push(i);
        f.push({ at: i, res: [...res], miss: [...miss], q: ["None", "None"], lost: true, hl: ["for event in events {"], say: `Petlja ide dalje. Popis je rekao ${code(e.n)}, a stanje je ostalo ${code(s)}. ${was === e.n ? "Broj je ovde slučajno isti." : "Niko nije odlučio da se popis preskoči, to se samo desilo."}` });
      });
      const good = run(events);
      f.push({ at: events.length, res, miss, answer: final(s), hl: ["pub fn stock(events: &[Box<dyn Any>]) -> i32 {"], say: !miss.length ? `Na stanju je ${code(s)}, i to je tačno. Popisa nije bilo, pa se rupa u ovom pokretanju nije videla.` : s === good ? `Na stanju je ${code(s)}. Broj je tačan, iako popis niko nije pročitao.` : `Na stanju je ${code(s)}, a treba ${code(good)}. Preskočenih događaja: ${code(miss.length)}, a program to nigde ne beleži.` });
      return f;
    },
    draw(f, input) {
      const m = frame(f, input, { boxed: "dyn Any" }), q = f.q ?? [];
      ["Received", "Shipped"].forEach((t, i) => m.push(...box(`q${i}`, mid(i), `da li je ${t}?`, { size: 14, lines: [q[i] ?? "čeka pitanje"], small: 13, state: q[i] === "Some" ? "found" : q[i] ? "seen" : "idle" })));
      m.push(...box("out", mid(2), f.fresh ? "Counted" : "kraj pitanja", { size: 14, lines: [f.fresh ? "za njega nema pitanja" : f.lost ? "preskočeno, bez poruke" : "ostalo se preskače"], small: 13, state: f.fresh || f.lost ? "compare" : "ghost" }));
      m.push(...wire("w0", mid(0), mid(1), { state: q[0] === "None" ? "active" : "idle" }), ...wire("w1", mid(1), mid(2), { state: q[1] === "None" ? "compare" : "idle" }));
      return m;
    },
  };

  /** Sredina sa jednim mestom za svaku vrstu i strelicom od događaja do njega. */
  const targets = (f, input, titles, lines) => {
    const m = [], e = input.events[f.at];
    KINDS.forEach((k, i) => {
      const missing = k === "counted" && f.stage < 2, on = e?.kind === k;
      m.push(...box(`t${i}`, mid(i), missing && f.stage === 1 ? f.error : titles[k], { size: 14, small: 13, lines: [missing ? (f.stage === 1 ? f.reason : "još nije napisano") : lines[k]], state: missing ? (f.stage === 1 ? "compare" : "ghost") : on ? "active" : f.stage === 2 && f.at < 0 && k === "counted" ? "found" : "idle" }));
      if (on) m.push(mark.link("go", at(f.at).x + 68, 90, mid(i).x + 114, 139, { arrow: true, state: "active" }));
    });
    return m;
  };

  // ---------- 2. trait ----------
  const methods = {
    id: "trait", tab: "2. Trait", name: "Trait sa metodom", file: "methods", title: "Događaj sam kaže šta radi sa stanjem", height: 304,
    lead: "Umesto da se pita kog je tipa, od događaja se traži posao. Ko taj posao ne ume, ne može ni da uđe u niz.",
    pro: "Nova vrsta može da stigne i iz drugog paketa, a zaboravljena metoda je greška", con: "Pravilo o stanju je rasuto po tipovima; nova operacija menja trait i sve vrste",
    article: [
      ["Ideja", `
        <p>Pitanje „šta si ti?“ postavlja se samo zato da bi se odlučilo šta dalje. Trait preskoči pitanje i odmah traži odgovor: <code>event.apply(stock)</code>. Kutija je i dalje mešana, ali se za svaki tip u njoj zna da ume bar to jedno.</p>`],
      ["Zašto nova vrsta ne može da promakne", `
        <p>Sa <code>Vec&lt;Box&lt;dyn Any&gt;&gt;</code> u niz može sve. Sa <code>Vec&lt;Box&lt;dyn Event&gt;&gt;</code> može samo ono što ima <code>impl Event</code>, i pokušaj bez njega staje na <code>error[E0277]</code>. A <code>impl</code> bez metode staje na <code>error[E0046]</code>. Oba slučaja su u <code>lib.rs</code> kao kod koji ne sme da se prevede.</p>`],
      ["Šta se plaća", `
        <ul><li><b>Pravilo se čita na tri mesta.</b> Da bi se video ceo račun stanja, treba otvoriti tri <code>impl</code> bloka.</li>
        <li><b>Svaka nova operacija</b>, na primer red za izveštaj, ulazi u trait, pa i u svaku vrstu.</li>
        <li><b>Vrednost je u posebnom bloku na heap-u,</b> po jedan <code>Box</code> za svaki događaj.</li></ul>`],
      ["Podrazumevana metoda vraća staru rupu", `
        <p>Ako trait dobije <code>fn apply(&amp;self, stock: i32) -&gt; i32 { stock }</code>, prazan <code>impl Event for Counted {}</code> se prevodi i popis opet ne radi ništa. Metoda čiji je izostanak greška treba da ostane bez podrazumevanog tela.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad je operacija malo i zna se unapred, a vrste donose drugi: dodaci, korisnici biblioteke. O ceni poziva preko tabele i o mešanom nizu više piše na strani <a href="../dispatch/index.html">Enum, dyn or generics for dispatch</a>.</p>`],
    ],
    frames(input) {
      const { events } = input, f = [], res = [];
      let s = 0;
      f.push({ at: -1, res: [], stage: 0, hl: ["pub trait Event {"], say: `Trait kaže šta svaki događaj mora da ume: od starog stanja da napravi novo. Popis je tek dodat, i svoj ${code("impl")} još nema.` });
      f.push({ at: -1, res: [], stage: 1, error: "error[E0277]", reason: "nema impl Event", hl: ["pub fn stock(events: &[Box<dyn Event>]) -> i32 {"], say: `Pokušaj da se ${code("Counted")} stavi u niz se <b>ne prevodi</b>. U ${code("Any")} je ušao bez pitanja, a ovde ga zaustavi tip niza.` });
      f.push({ at: -1, res: [], stage: 2, hl: ["impl Event for Counted {"], say: `Sada popis ima svoje pravilo: staro stanje ne gleda, nego vrati svoj broj. Funkcija ${code("stock")} se nije menjala.` });
      events.forEach((e, i) => {
        const was = s;
        s = STEP[e.kind](s, e.n); res.push(s);
        f.push({ at: i, res: [...res], stage: 2, hl: [e.kind === "received" ? "stock + self.0" : e.kind === "shipped" ? "stock - self.0" : "fn apply(&self, _stock: i32) -> i32 {"], say: `${code("event.apply(" + was + ")")} odlazi pravo u ${code(TYPE[e.kind])}: ${e.kind === "counted" ? `novo stanje je ${code(s)}, a staro se i ne gleda` : code(sum(e, was, s))}.${i ? "" : " Petlja ne zna koja je vrsta u kutiji, i ne mora."}` });
      });
      f.push({ at: events.length, res, stage: 2, answer: final(s), hl: ["stock = event.apply(stock);"], say: `Na stanju je ${code(s)}. Nijedan tip nije pogađan. Cena je što pravilo za stanje sada piše na tri mesta, a svaki događaj ima svoj blok na heap-u.` });
      return f;
    },
    draw: (f, input) => [...frame(f, input, { boxed: "dyn Event" }), ...targets(f, input, { received: "impl za Received", shipped: "impl za Shipped", counted: "impl za Counted" }, { received: "stock + self.0", shipped: "stock - self.0", counted: "self.0" })],
  };

  // ---------- 3. enum ----------
  const ARM = { received: "Event::Received(n) => stock + n,", shipped: "Event::Shipped(n) => stock - n,", counted: "Event::Counted(n) => n," };
  const closed = {
    id: "enum", tab: "3. Enum", name: "Enum i match", file: "closed", title: "Spisak vrsta je tip, pa ga prevodilac zna", height: 304, best: true,
    lead: "Sve vrste su varijante jednog tipa. Niz je običan <code>Vec&lt;Event&gt;</code>, a <code>match</code> bez <code>_</code> mora da odgovori za svaku.",
    pro: "Nova vrsta je greška pri prevođenju na svakom mestu koje je ne pominje", con: "Vrstu može da doda samo onaj ko menja sam enum",
    article: [
      ["Ideja", `
        <p>Program je sve vremena <b>znao</b> koje vrste postoje, samo to nigde nije zapisao u tipu. <code>Any</code> taj podatak izbriše, pa ga funkcija posle vraća pogađanjem. Enum ga zadrži: vrednost nosi oznaku varijante, a spisak mogućih oznaka zna i prevodilac.</p>`],
      ["Šta se dobije od potpunosti", `
        <p>Kad se doda <code>Counted</code>, svaki <code>match</code> bez njega staje na <code>error[E0004]</code>, sa imenom varijante i brojem reda. Mesta za izmenu ne traži čovek. Važi samo dok nema grane <code>_</code>; o tome je strana <a href="../match_exhaustive/index.html">Exhaustive match instead of wildcard</a>.</p>`],
      ["Pravilo na jednom mestu", `
        <p>Tri grane su jedna ispod druge, pa se vidi da prve dve računaju, a treća zamenjuje. Kod trait-a isto to piše u tri odvojena bloka. Za pravilo koje se menja kao celina, kao što je račun stanja, to je važnija razlika od broja redova.</p>`],
      ["U memoriji", `
        <p>Vrednost <code>Event</code> je oznaka i broj, ukupno 8 bajtova, i stoji u samom nizu. <code>Box&lt;dyn Any&gt;</code> je na 64-bitnom sistemu 16 bajtova samo za pokazivač, a broj je u posebnom bloku na heap-u. Obe veličine proverava test <code>sizes</code>. Koliko to utiče na brzinu, ovde nije mereno.</p>`],
      ["Zamke", `
        <ul><li><b><code>if let</code> ne proverava potpunost.</b> Niz <code>if let Event::Received(n) = …</code> i <code>else</code> bez odgovora ima istu rupu kao <code>Any</code>.</li>
        <li><b>Varijanta <code>Other(Box&lt;dyn Any&gt;)</code></b> vraća ceo problem na mala vrata.</li>
        <li><b>Javni enum biblioteke:</b> nova varijanta lomi tuđe <code>match</code>-eve. Za to služi <a href="../non_exhaustive/index.html"><code>#[non_exhaustive]</code></a>.</li></ul>`],
    ],
    frames(input) {
      const { events } = input, f = [], res = [];
      let s = 0;
      f.push({ at: -1, res: [], stage: 0, hl: ["Counted(i32),"], say: `U enum se dodaje ${code("Counted")}. Funkcija ${code("stock")} za tu varijantu još nema granu.` });
      f.push({ at: -1, res: [], stage: 1, error: "error[E0004]", reason: "Counted(_) not covered", hl: ["stock = match event {"], say: `Program se <b>ne prevodi</b>. Tamo gde je ${code("downcast_ref")} vratio ${code("None")} i nastavio, ${code("match")} traži odgovor.` });
      f.push({ at: -1, res: [], stage: 2, hl: [ARM.counted], say: `Neko sada mora da odluči šta popis znači: ne dodaje i ne oduzima, nego zamenjuje stanje. Tek tada se program prevodi.` });
      events.forEach((e, i) => {
        const was = s;
        s = STEP[e.kind](s, e.n); res.push(s);
        f.push({ at: i, res: [...res], stage: 2, hl: [ARM[e.kind]], say: `Oznaka je ${code(TYPE[e.kind])}, pa ide pravo u tu granu. ${e.kind === "counted" ? `Popis kaže ${code(s)}, a po računu je bilo ${code(was)}. Važi popis.` : `${code(sum(e, was, s))}.`}` });
      });
      const old = run(events, ["counted"]);
      f.push({ at: events.length, res, stage: 2, answer: final(s), hl: ["pub fn stock(events: &[Event]) -> i32 {"], say: `Na stanju je ${code(s)}${old === s ? "" : `, a sa ${code("Any")} je bilo ${code(old)}`}. Ceo račun je u jednom ${code("match")}, a događaji stoje u samom nizu, bez posebnih blokova.` });
      return f;
    },
    draw: (f, input) => [...frame(f, input, { title: "Vec<Event>" }), ...targets(f, input, { received: "Received(n)", shipped: "Shipped(n)", counted: "Counted(n)" }, { received: "=> stock + n", shipped: "=> stock - n", counted: "=> n" })],
  };

  const compare = {
    verdictTitle: "Izabrano: enum i match",
    verdict: () => `<p>Sve vrste događaja piše isti program, pa nema razloga da ih tip krije. <code>Any</code> daje pogrešno stanje i o tome ćuti. Trait i enum su oba tačni i oba novu vrstu zaustave pri prevođenju. Enum je izabran jer ceo račun stanja drži na jednom mestu, a nova operacija je nova funkcija, bez diranja vrsta.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad vrste donosi neko drugi. Dodatak ili korisnik biblioteke ne može da dopiše varijantu u tuđ enum, a <code>impl Event</code> za svoj tip može.</li>
      <li><b>I gde još:</b> kad vrsta ima mnogo, a operacija jedna. Tada se jedan dugačak <code>match</code> čita teže od <code>impl</code> bloka pored svakog tipa.</li>
      <li><b>Kad <code>Any</code> ipak treba:</b> kad kod koji čuva vrednost ne sme ni da zna šta ona ume. To je ostava, a ne obrada: ko je vrednost ostavio, po njenom tipu je i uzima.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>dyn Any</th><th>trait</th><th>enum</th></tr></thead><tbody>
        <tr><td>nova vrsta: premeštaj u drugi magacin</td><td>radi i bez izmene, a premeštaj se preskače</td><td>nov <code>impl</code>, inače se ne prevodi</td><td>nova grana, inače se ne prevodi</td></tr>
        <tr><td>nova operacija: red za izveštaj</td><td>nov lanac pitanja, sa istom rupom</td><td>nova metoda u trait-u i u svakoj vrsti</td><td>nova funkcija sa jednim <code>match</code></td></tr>
        <tr><td><code>Shipped</code> umesto broja nosi i kupca</td><td>prevodilac nađe čitanje polja</td><td>menja se tip i njegov <code>impl</code></td><td>prevodilac nađe svaku granu</td></tr>
        <tr><td>dodatak donosi svoju vrstu</td><td>uđe, ali je niko ne čita</td><td>uđe i radi</td><td>ne može bez izmene enuma</td></tr>
        <tr><td>poređenje dva događaja u testu</td><td>nema ga</td><td>nema ga bez dodatnog posla</td><td><code>derive(PartialEq)</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p>Kad nit padne, <code>join()</code> vrati <code>Err(Box&lt;dyn Any + Send&gt;)</code>. Tu enum nije moguć: <code>std::panic::panic_any</code> prima vrednost bilo kog tipa, a biblioteka je samo prenese.</p>
        <p>I tu se vidi ista zamka. Za <code>panic!("prazna polica")</code> teret je <code>&amp;str</code>, a za poruku sa umetnutom vrednošću, poznatom tek u radu, <code>String</code>. Ko pita samo za jedan od ta dva tipa, za drugu poruku dobije <code>None</code>. Potvrđuje test <code>panic_payload_is_any</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Any</code> sa granom <code>else</code> koja prijavi nepoznato.</b> Ista ideja kao prvo rešenje, samo sa boljim krajem. Greška se i dalje vidi tek u radu.</li>
        <li><b>Tekstualna oznaka vrste.</b> Struktura sa poljem <code>kind: String</code> ima istu rupu, a uz nju i greške u kucanju.</li>
        <li><b>Posetilac.</b> Trait sa po jednom metodom za svaku vrstu takođe traži odgovor za svaku. U Rustu ga <code>match</code> najčešće zameni; vidi <a href="../../patterns/visitor/index.html">Visitor</a>.</li>
        <li><b>Poseban niz za svaku vrstu.</b> Ovde ne može, jer je redosled bitan: popis važi samo za događaje pre sebe.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const exact = {
    label: "Pitanje pogađa samo potpuno isti tip", height: 236,
    frames: () => [
      { put: "40_i64", kind: "i64", ask: "i64", hit: true, got: "Some(40)", say: "U kutiju je stavljen <code>i64</code>. Pitanje za <code>i64</code> uspe, jer su oznake tipova iste." },
      { put: "40_i64", kind: "i64", ask: "i32", got: "None", say: "Pitanje za <code>i32</code> ne uspe, iako bi broj 40 u njega stao. <code>Any</code> ništa ne pretvara, samo poredi oznake." },
      { put: "\"disk\"", kind: "&str", ask: "String", got: "None", say: "Isto je sa tekstom. Napisan u programu, <code>\"disk\"</code> je <code>&amp;str</code>, a ne <code>String</code>." },
      { put: "&kutija", kind: "Box<dyn Any>", ask: "i64", got: "None", say: "Kad se <code>&amp;kutija</code> prosledi tamo gde se traži <code>&amp;dyn Any</code>, tip je sama kutija, a ne broj u njoj. Pitanje za <code>i64</code> promaši." },
      { put: "&*kutija", kind: "i64", ask: "i64", hit: true, got: "Some(40)", say: "Sa <code>&amp;*kutija</code> se pogled usmeri na ono unutra, i isto pitanje uspe. Prevodilac nijedan od ovih promašaja ne prijavljuje." },
    ],
    draw(f) {
      const A = { x: 16, y: 60, w: 210, h: 74 }, B = { x: 290, y: 60, w: 220, h: 74 }, C = { x: 574, y: 60, w: 170, h: 74 };
      return [
        label("la", 16, 44, "prosleđeno"), label("lb", 290, 44, "pitanje"), label("lc", 574, 44, "odgovor"),
        ...box("a", A, f.put, { lines: [`oznaka: ${f.kind}`], size: 16, small: 13, state: "active" }), ...box("b", B, "downcast_ref", { lines: [`tražena: ${f.ask}`], size: 16, small: 13, state: "idle" }), ...box("c", C, f.got, { size: 16, state: f.hit ? "found" : "compare" }),
        ...wire("ab", A, B, { state: "active" }), ...wire("bc", B, C, { state: f.hit ? "active" : "compare" }),
        mark.text("t", 380, 188, f.hit ? "iste oznake" : "različite oznake", { anchor: "middle", size: 16, cls: "strong" }),
      ];
    },
  };
  const store = {
    label: "Ostava u kojoj je ključ sam tip", height: 268,
    frames: () => [
      { n: 0, who: 0, act: "set(PdfMargins(12))", say: "Program nudi dodacima mesto za njihova podešavanja. Tipove tih podešavanja ne zna, jer su u tuđem kodu. Dodatak za PDF ostavlja svoje." },
      { n: 1, who: 1, act: "get::<MailSender>()", got: "None", say: "Dodatak za poštu traži svoje, a još ga nije ostavio. <code>None</code> ovde ima samo jedno značenje: nema ga." },
      { n: 1, who: 1, act: "set(MailSender(..))", say: "Sada ostavlja i on. Ključ u mapi je oznaka tipa, <code>TypeId</code>, pa dva dodatka ne mogu da se sudare oko imena." },
      { n: 2, who: 0, act: "get::<PdfMargins>()", got: "Some(12)", say: "Svako uzima svoj tip, a pod ključem <code>PdfMargins</code> uvek je <code>PdfMargins</code>. Pogađanja nema: <code>downcast_ref</code> posle takvog ključa uvek uspe." },
    ],
    draw(f) {
      const D = [{ x: 16, y: 44, w: 200, h: 60 }, { x: 16, y: 166, w: 200, h: 60 }], M = [{ x: 500, y: 58, w: 236, h: 56 }, { x: 500, y: 152, w: 236, h: 56 }], S = { x: 484, y: 40, w: 266, h: 186 };
      const m = [label("ls", 484, 28, "ostava u programu"), mark.cell("s", S.x, S.y, S.w, S.h, "", { state: "idle" })];
      ["dodatak za PDF", "dodatak za poštu"].forEach((t, i) => m.push(...box(`d${i}`, D[i], t, { size: 14, state: f.who === i ? "active" : "idle" })));
      [["PdfMargins", "12"], ["MailSender", "magacin"]].forEach(([t, v], i) => { if (i < f.n) m.push(...box(`m${i}`, M[i], t, { lines: [`Box<dyn Any>: ${v}`], size: 14, small: 13, state: f.got && f.got !== "None" && i === f.who ? "found" : "seen" })); });
      const from = D[f.who], y = from.y + 30;
      m.push(mark.link("go", 220, y, 479, y, { arrow: true, state: "active" }), mark.text("act", 350, y - 12, f.act, { anchor: "middle", size: 14 }));
      if (f.got) m.push(mark.text("got", 350, y + 26, f.got, { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Enum instead of Any", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "downcast_ref za nov tip tiho vrati None, a match nad enumom ga traži još pri prevođenju. Any ostaje za tipove koje program ne zna.",
    input: {
      fields: [{ id: "events", label: "događaji", size: 46 }],
      presets: [
        { label: "Popis usred niza", values: { events: "received 40, shipped 15, counted 22, shipped 5" } },
        { label: "Bez popisa", values: { events: "received 30, shipped 12, received 8" } },
        { label: "Popis na kraju", values: { events: "received 50, shipped 20, counted 28" } },
        { label: "Dva popisa", values: { events: "counted 10, received 5, counted 14, shipped 4" } },
        { label: "Popis potvrdi račun", values: { events: "received 20, shipped 5, counted 15" } },
      ],
      parse({ events }) {
        const list = events.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^(received|shipped|counted)\s+(\d{1,3})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši received, shipped ili counted i broj do 999, na primer „received 40“.`);
          return { kind: hit[1], n: Number(hit[2]) };
        });
        if (!list.length || list.length > MAX) throw new Error(`Za prikaz: od 1 do ${MAX} događaja, odvojenih zarezom.`);
        return { events: list };
      },
      random: (rnd) => ({ events: Array.from({ length: 1 + Math.floor(rnd() * MAX) }, () => ({ kind: KINDS[Math.floor(rnd() * 3)], n: Math.floor(rnd() * 100) })) }),
      // Nezavisno od scena: sve pre poslednjeg popisa ne utiče na stanje. Any popis ne vidi, pa se od njega traži zbir bez njega.
      valid({ events }, answer, scene) {
        const last = scene.id === "any" ? -1 : events.findLastIndex((e) => e.kind === "counted");
        const total = (kind) => events.slice(last + 1).filter((e) => e.kind === kind).map((e) => e.n).reduce((a, b) => a + b, 0);
        return answer === `na stanju: ${(events[last]?.n ?? 0) + total("received") - total("shipped")}`;
      },
    },
    scenes: [task, any, methods, closed],
    compare,
    deep: {
      title: "Enum instead of Any, dublje",
      figures: { "Struktura": exact, "Kad se primenjuje": store },
      article: [
        ["Problem", `
          <p>Mešan niz traži jedan tip za sve članove. <code>Any</code> to reši tako što podatak o vrsti izbaci iz tipa, pa svako mesto koje čita mora da ga vraća pitanjima. Spisak tih pitanja je prepisan spisak vrsta, na onoliko mesta koliko ima čitalaca, i niko ne proverava da li je potpun.</p>`],
        ["Rešenje", `
          <p>Ako sve vrste piše isti program, neka spisak bude tip: enum sa po jednom varijantom, i <code>match</code> bez <code>_</code> na svakom mestu koje grana. Ako vrste stižu spolja, neka zajednički bude posao: trait sa metodom bez podrazumevanog tela. <code>Any</code> ostaje za treći slučaj, kad program vrednost samo čuva.</p>`],
        ["Analogija", `
          <p>Prijemno odeljenje sa kutijama bez natpisa. Radnik otvara svaku i pita: je li knjiga, je li odeća? Ako nije ni jedno ni drugo, vrati je na policu i nastavi. Prvog dana kad stignu lekovi, i oni završe na polici. Kad svaka kutija mora da ima oznaku sa utvrđenog spiska, nova vrsta robe ne može da stigne pre nego što se zna gde ide.</p>`],
        ["Struktura", `
          <ul><li><b><code>TypeId</code></b>: oznaka tipa. Dva različita tipa imaju različite oznake.</li>
          <li><b><code>dyn Any</code></b>: vrednost za koju se zna samo kako se dobija njena oznaka.</li>
          <li><b><code>downcast_ref::&lt;T&gt;()</code></b>: poredi oznaku sa oznakom tipa <code>T</code>, i vraća <code>Option&lt;&amp;T&gt;</code>.</li>
          <li><b>Enum</b>: oznaka i vrednost zajedno, uz spisak oznaka koji prevodilac zna.</li></ul>
          <p>Slika pokazuje koliko je poređenje oznaka strogo. Svih pet slučajeva je u testu <code>any_compares_exact_types</code>.</p>`],
        ["Kad se primenjuje", `
          <p>Enum: događaji, poruke, komande, delovi dokumenta, sve što nastaje i čita se u istom programu.</p>
          <p><code>Any</code>: ostava za tuđe tipove. Na slici je mapa u kojoj je ključ <code>TypeId</code>. Razlika prema prvom rešenju nije u alatu, nego u pitanju: ovde niko ne ispituje nepoznatu vrednost, nego svako traži svoju. Tako radi i <code>Extensions</code> u paketu <code>http</code>, gde uz zahtev mogu da se dodaju podaci tipova za koje paket ne zna.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>dyn Any</code> i <code>downcast</code> u projektu. Za svako mesto ispiši tipove za koje se pita.</li>
          <li>Ako su svi iz istog projekta, napravi enum sa tim varijantama. Postojeće strukture mogu da ostanu unutra: <code>Event::Shipped(Shipped)</code>.</li>
          <li>Promeni tip niza u <code>Vec&lt;Event&gt;</code> i pusti prevodioca da pokaže gde se kutije prave i gde se čitaju.</li>
          <li>Lanac <code>downcast_ref</code> zameni jednim <code>match</code>, bez <code>_</code>. Tu obično ispliva vrsta koju je neko mesto preskakalo.</li>
          <li>Tamo gde <code>Any</code> mora da ostane, zatvori ga iza metoda <code>set</code> i <code>get</code>, da se pitanje postavlja na jednom mestu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> popis nije mogao da bude preskočen, jer bez odgovora za njega nema programa.</li>
          <li><b>Za:</b> enum može da se ispiše, uporedi i kopira običnim <code>derive</code>. Kutija <code>dyn Any</code> to ne može.</li>
          <li><b>Za:</b> događaj sme da drži i pozajmicu, <code>Event&lt;'a&gt;</code>, što <code>Any</code> ne dozvoljava.</li>
          <li><b>Protiv:</b> dodavanje vrste menja jedan zajednički fajl i svaki <code>match</code> nad njim.</li>
          <li><b>Protiv:</b> svaka vrednost zauzima mesta koliko i najveća varijanta. Jedna velika varijanta zato poveća ceo niz.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../dispatch/index.html"><b>Enum, dyn or generics for dispatch</b></a>: izbor između preostala dva rešenja, sa merenjem.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: kako se ista provera izgubi granom <code>_</code>.</li>
          <li><a href="../../patterns/visitor/index.html"><b>Visitor</b></a>: kad iste vrste čita mnogo operacija.</li>
          <li><a href="../error_enum/index.html"><b>Error enum instead of String errors</b></a>: isto pitanje kod grešaka, <code>downcast_ref</code> nad <code>Box&lt;dyn Error&gt;</code>.</li>
          <li><a href="../../memory/enum_size/index.html"><b>Option and enum size</b></a>: koliko mesta zauzima vrednost sa različitim varijantama.</li>
          <li><a href="../../concepts/enum.html"><b>Enum</b></a>: osnove na kojima ovo stoji.</li><li><a href="../../memory/trait_upcasting/index.html"><b>Trait upcasting</b></a>: put od svog traita do <code>dyn Any</code> bez metode <code>as_any</code>.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/any/index.html" target="_blank" rel="noopener">Modul std::any</a>, <a href="https://doc.rust-lang.org/std/any/index.html#smart-pointers-and-dyn-any" target="_blank" rel="noopener">Smart pointers and dyn Any</a>, <a href="https://doc.rust-lang.org/std/thread/type.Result.html" target="_blank" rel="noopener">std::thread::Result</a> i opis greške <a href="https://doc.rust-lang.org/error_codes/E0004.html" target="_blank" rel="noopener">E0004</a>.</p>`],
      ],
    },
  });
})();
