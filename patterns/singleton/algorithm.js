// Singleton (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const names = (calls) => [...new Set(calls)];
  /** Brojevi kad svaki modul broji za sebe. */
  const own = (calls) => calls.map((c, i) => calls.slice(0, i + 1).filter((x) => x === c).length);
  const one = (calls) => calls.map((_, i) => i + 1);
  /** Redni brojevi dokumenata čiji se broj pojavio više puta. */
  const twins = (ids) => ids.map((v) => ids.filter((x) => x === v).length > 1);
  const plain = (ids) => ids.join(", ");

  // ---------- zajednički delovi crteža ----------
  const MX = (i) => 24 + i * 186, MW = 168;
  const docX = (i) => 24 + i * 118, docAt = (i, y) => ({ x: docX(i), y, w: 108, h: 48 });
  /** Red izdatih dokumenata; `n` je broj popunjenih, `st(i)` stanje i-tog. */
  const docs = (key, y, calls, ids, n, st) => calls.flatMap((c, i) => box(`${key}${i}`, docAt(i, y), i < n ? `br. ${ids[i]}` : "br. ?", { lines: [c], state: i < n ? st(i) : "ghost" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Broj dokumenta ne sme da se ponovi", height: 320,
    lead: "Više modula istog programa izdaje dokumente: prodaja, servis, internet prodavnica. Svaki dokument dobija broj, i nijedan broj ne sme da se pojavi dvaput, ma ko ga izdao.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je redosled kojim moduli izdaju dokumente. Izlaz su brojevi, redom. U istom pokretanju programa brojevi su 1, 2, 3 i tako dalje, bez ponavljanja i bez obzira na modul.</p>`],
      ["Zašto je to pitanje o broju objekata", `
        <p>Brojač je najobičniji: zapamti sledeći broj i uvećaj ga. Ako je jedan, zadatak je rešen. Ako ih je dva, svaki je sam za sebe ispravan, a zajedno greše. Dakle, pitanje nije <i>kako</i> se broji, nego <b>koliko brojača postoji</b> i kako moduli dođu do istog.</p>`],
      ["Zašto se greška kasno vidi", `
        <p>Dok radi jedan modul, sve je u redu. Dva dokumenta sa istim brojem nastanu tek kad proradi drugi modul, a primete se možda tek kad neko traži dokument po broju i dobije pogrešan.</p>`],
    ],
    frames({ calls }) {
      const f = [], ids = own(calls), mods = names(calls).length, bad = twins(ids).some(Boolean);
      f.push({ n: 0, say: `Dokumenata: ${code(calls.length)}, modula koji ih izdaju: ${code(mods)}. Prazna polja čekaju brojeve.` });
      calls.forEach((c, i) => f.push({ n: i + 1, say: i === 0 ? `Prvi dokument izdaje ${code(c)} i dobija broj ${code(1)}.` : c === calls[i - 1] ? `${code(c)} izdaje još jedan: broj ${code(i + 1)}.` : `Sada izdaje ${code(c)}. Broj je ${code(i + 1)}, iako je prethodni izdao drugi modul.${calls.slice(0, i).some((x, j) => j && x !== calls[j - 1]) ? "" : " Nekako mora da zna dokle se stiglo."}` }));
      f.push({ n: calls.length, each: true, say: bad ? `Donji red: šta se dobije ako svaki modul broji <b>za sebe</b>. Isti broj sada nosi više dokumenata.` : `Donji red: šta se dobije ako svaki modul broji za sebe. Ovde je modul samo jedan, pa razlike nema.` });
      f.push({ n: calls.length, each: true, ask: true, answer: plain(one(calls)), say: `Potreban je ${code("1")} izvor za modula: ${code(mods)}. Pitanje je kako do njega dođu svi, i šta se zbog toga plaća u ostatku programa.` });
      return f;
    },
    draw(f, { calls }) {
      const ids = own(calls), bad = twins(ids), m = [mark.text("a", 24, 32, "izdati dokumenti, redom", { cls: "label", size: 14 })];
      m.push(...docs("d", 46, calls, one(calls), f.n, (i) => (i === f.n - 1 && !f.each ? "active" : f.each ? "found" : "seen")));
      if (f.n && !f.each) m.push(mark.text("nx", 24, 140, `sledeći slobodan broj: ${f.n + 1}`, { size: 15 }));
      if (f.each) m.push(mark.text("b", 24, 138, "isto, ali svaki modul broji za sebe", { cls: "label", size: 14 }), ...docs("e", 152, calls, ids, calls.length, (i) => (bad[i] ? "compare" : "seen")));
      if (f.ask) m.push(mark.text("q1", 24, 252, "izvora treba: 1", { size: 16, cls: "strong" }), mark.text("q2", 24, 284, `modula koji ga koriste: ${names(calls).length}`, { size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. svaki modul svoj brojač ----------
  const separate = {
    id: "svoj", tab: "1. Bez obrasca", name: "Svaki modul svoj brojač", file: "separate", title: "Modulu treba brojač, pa ga napravi", height: 320,
    time: "O(k)", space: "O(m)",
    lead: "Najprirodniji kod: modul u svom konstruktoru napravi sve što mu treba, pa i izvor brojeva. Svaki modul je uredan i nezavisan, i baš to je greška.",
    pro: "Moduli ne zavise jedan od drugog; tačno je kad svaki modul sme da ima svoj niz brojeva", con: "Koliko modula, toliko brojača koji svi kreću od 1",
    article: [
      ["Zašto izgleda ispravno", `
        <p><code>Ids</code> je dobar tip: broj raste, polje je privatno. Pravilo „objekat neka sam napravi ono što koristi“ ovde je primenjeno kako treba. Testovi za <code>Ids</code> i za <code>Module</code> prolaze, jer svaki gleda po jedan modul.</p>`],
      ["Gde tačno puca", `
        <p>Red <code>ids: Ids::new()</code> u konstruktoru modula. On ne kaže „dodeli mi izvor“, nego „napravi <i>još jedan</i> izvor“. Zahtev da brojevi budu jedinstveni u celom programu ne postoji nigde u kodu, pa nema šta da se prekrši.</p>`],
      ["Dopune koje ne rešavaju problem", `
        <p>Prefiks po modulu, „P-1“ i „S-1“, rešava ga samo ako je takav broj dozvoljen. Poseban opseg za svaki modul radi dok se neki opseg ne napuni. Slučajan broj pomera problem na verovatnoću. Sve tri su stvarne tehnike, ali menjaju zahtev: brojevi više nisu 1, 2, 3.</p>`],
      ["Složenost", `<p>Za k dokumenata k uvećanja. Za m modula m brojača, umesto jednog.</p>`],
    ],
    frames({ calls }) {
      const ids = own(calls), bad = twins(ids), f = [], ns = names(calls);
      f.push({ n: 0, hl: ["pub fn run(calls: &[&str]) -> Vec<u64> {"], say: "Nijedan modul još ne postoji. Svaki nastaje kad prvi put zatreba." });
      calls.forEach((c, i) => {
        const fresh = calls.indexOf(c) === i, twin = ids.slice(0, i).indexOf(ids[i]);
        if (fresh) f.push({ n: i, made: i + 1, now: c, build: true, hl: ["ids: Ids::new(),"], say: `${code(c)} se prvi put javlja. Konstruktor mu pravi nov ${code("Ids")}, pa postojećih brojača ima: ${code(ns.indexOf(c) + 1)}.` });
        f.push({ n: i + 1, made: i + 1, now: c, hl: ["let id = self.next;"], say: twin >= 0 ? `${code(c)} izdaje broj ${code(ids[i])}. Taj broj već nosi dokument koji je izdao modul ${code(calls[twin])}. Brojači ne znaju jedan za drugog.` : `${code(c)} uzima broj ${code(ids[i])} iz svog brojača.` });
      });
      f.push({ n: calls.length, made: calls.length, end: true, answer: plain(ids), hl: ["issued.push(modules[at].issue());"], say: bad.some(Boolean) ? `Izdato je ${code(plain(ids))}, a treba ${code(plain(one(calls)))}. Svaki brojač je tačan, pogrešan je njihov <b>broj</b>.` : `Izdato je ${code(plain(ids))}. Tačno je jer je modul samo jedan, pa je i brojač jedan.` });
      return f;
    },
    draw(f, { calls }) {
      const ns = names(calls), ids = own(calls), bad = twins(ids), m = [mark.text("a", 24, 32, "moduli, svaki sa svojim brojačem", { cls: "label", size: 14 })];
      ns.forEach((name, i) => {
        const on = f.made && calls.slice(0, f.made).includes(name), now = f.now === name, x = MX(i), used = calls.slice(0, f.n).filter((c) => c === name).length;
        m.push(mark.cell(`m${i}`, x, 46, MW, 110, "", { state: !on ? "ghost" : now ? "active" : "idle" }), mark.text(`t${i}`, x + MW / 2, 74, name, { anchor: "middle", size: 15, cls: "strong" }));
        if (on) m.push(mark.cell(`c${i}`, x + 24, 94, MW - 48, 44, `next: ${used + 1}`, { size: 15, state: now && f.build ? "compare" : f.end ? "compare" : now ? "active" : "seen" }));
      });
      const shown = ids.slice(0, f.n), dup = twins(shown);
      m.push(mark.text("b", 24, 302, "izdati dokumenti", { cls: "label", size: 14 }), ...docs("d", 232, calls, ids, f.n, (i) => (dup[i] ? "compare" : f.end ? "found" : i === f.n - 1 && !f.build ? "active" : "seen")));
      if (f.now && !f.build) { const i = ns.indexOf(f.now); m.push(mark.link("go", MX(i) + MW / 2, 158, docX(f.n - 1) + 54, 229, { arrow: true, state: dup[f.n - 1] ? "compare" : "active" })); }
      if (f.end) m.push(mark.text("w", 24, 190, bad.some(Boolean) ? `brojača: ${ns.length}, a treba 1` : "brojača: 1", { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. singleton ----------
  const IN = { x: 210, y: 148, w: 170, h: 62 }, T2 = { x: 600, y: 46, w: 136, h: 56 };
  const single = {
    id: "globalni", tab: "2. Singleton", name: "Jedan globalni primerak", file: "singleton", title: "Tip koji dozvoljava samo jedan primerak", height: 352,
    time: "O(k)", space: "O(1)",
    lead: "Izvor postoji jednom, kao <code>static</code>, i dohvata se odasvud pozivom <code>Ids::instance()</code>. Drugi ne može da nastane, jer spolja nema čime da se napravi.",
    pro: "Jedinstvenost čuva sam tip; nijedan potpis se ne menja", con: "Zavisnost se ne vidi u potpisu modula; stanje preživi test i prelazi u sledeći; za drugu firmu ili drugu seriju brojeva nema mesta",
    article: [
      ["Ideja", `
        <p>Dve stvari zajedno čine obrazac. <b>Jedan primerak</b>: polje <code>next</code> je privatno i nema javnog konstruktora, pa se van ovog fajla <code>Ids</code> ne može napraviti. <b>Pristup odasvud</b>: <code>instance()</code> ne traži ništa i uvek vraća istu referencu.</p>
        <p>Prva osobina rešava naš zadatak. Druga je udobnost, i od nje dolaze sve mane.</p>`],
      ["Zašto se broj ne može ponoviti", `
        <p>Svi pozivi menjaju isto polje, a <code>fetch_add</code> pročita staru vrednost i uveća je u jednom nedeljivom koraku. Svaka vrednost brojača se zato vrati tačno jednom, i kad poziva ima iz više niti. Da su čitanje i upis odvojeni, dve niti bi mogle da pročitaju isto.</p>
        <p><code>Ordering::Relaxed</code> je dovoljan, jer se traži samo da se brojevi ne ponove, a ne da se kroz brojač usklađuje nešto drugo.</p>`],
      ["Šta se plaća", `
        <ul><li><b>Skrivena veza.</b> <code>Module</code> nema nijedno polje. Da menja zajedničko stanje, vidi se tek kad se pročita telo metode <code>issue</code>.</li>
        <li><b>Testovi nisu nezavisni.</b> Drugi test počinje od broja na kome je prvi stao. U ovoj stranici se to vidi i na sopstvenim testovima: za ovo rešenje proveravaju samo da brojevi rastu, jer tačne vrednosti zavise od toga šta je pre njih radilo.</li>
        <li><b>„Samo jedan“ prestane da važi.</b> Dve firme u istom programu, dva niza brojeva. Tada se menja svaki poziv <code>instance()</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>static</code> mora da bude <code>Sync</code>, jer ga vide sve niti. Zato <code>Cell&lt;u64&gt;</code> ne prolazi (E0277), a <code>static mut</code> traži <code>unsafe</code>. Rust time sam traži odgovor na pitanje koje se u drugim jezicima često preskoči: šta ako dve niti dođu istovremeno.</p>
        <p><code>AtomicU64::new</code> je <code>const</code>, pa je primerak gotov pre <code>main</code>-a. Ako vrednost mora da se izračuna ili pročita, koristi se <code>LazyLock</code> ili <code>OnceLock</code>; o tome je figura u tabu „Dublje“.</p>`],
      ["Složenost", `<p>Za k dokumenata k atomskih uvećanja i jedan brojač od 8 bajtova.</p>`],
    ],
    frames({ calls }) {
      const f = [], k = calls.length, ids = one(calls);
      f.push({ n: 0, hl: ["static INSTANCE: Ids = Ids {"], say: "Brojač postoji i pre prvog modula, jer je deo samog programa. Strelica vodi od svakog modula ka njemu, a u <b>tipu</b> modula se o tome ništa ne vidi." });
      calls.forEach((c, i) => f.push({ n: i + 1, now: c, hl: [i ? "self.next.fetch_add(1, Ordering::Relaxed)" : "Ids::instance().next_id()"], say: i ? `${code(c)} dobija ${code(i + 1)}. ${calls.indexOf(c) === i ? "Nov modul nije doneo nov brojač." : "Isti brojač, bez obzira na to ko pita."}` : `${code(c)} zove ${code("Ids::instance()")}, dobije jedini primerak i uzme broj ${code(1)}.` }));
      f.push({ n: k, end: true, answer: plain(ids), hl: ["pub fn run(calls: &[&str]) -> Vec<u64> {"], say: `Brojevi su ${code(plain(ids))}, bez ponavljanja.${twins(own(calls)).some(Boolean) ? ` Odvojeni brojači su dali ${code(plain(own(calls)))}.` : ""}` });
      f.push({ n: k, end: true, test: 1, answer: plain(ids), hl: ["&INSTANCE"], say: `Sada u istom programu radi i test. Očekuje broj ${code(1)}, a dobija ${code(k + 1)}, jer je brojač ostao gde su ga moduli ostavili. Nijedan potpis nije nagovestio tu vezu.` });
      return f;
    },
    draw(f, { calls }) {
      const ns = names(calls), m = [mark.text("a", 24, 32, "moduli", { cls: "label", size: 14 })], taken = f.n + (f.test ? 1 : 0);
      ns.forEach((name, i) => {
        const r = { x: MX(i), y: 46, w: MW, h: 48 }, now = f.now === name;
        m.push(mark.cell(`m${i}`, r.x, r.y, r.w, r.h, name, { size: 15, state: now ? "active" : calls.slice(0, f.n).includes(name) ? "seen" : "idle" }), ...wire(`w${i}`, r, IN, { state: now ? "active" : "ghost" }));
      });
      m.push(...box("in", IN, "static INSTANCE", { lines: [`next: ${taken + 1}`], state: f.test ? "compare" : f.now ? "active" : f.end ? "found" : "idle" }));
      if (f.test) m.push(...box("t", T2, "test", { lines: [`dobija ${f.n + 1}`], state: "compare" }), mark.link("tw", T2.x + 60, 104, IN.x + IN.w + 3, 172, { arrow: true, state: "compare" }), mark.text("tx", 560, 186, "očekivao je 1", { size: 14, cls: "strong" }));
      m.push(mark.text("b", 24, 338, "izdati dokumenti", { cls: "label", size: 14 }), ...docs("d", 268, calls, one(calls), f.n, (i) => (f.end ? "found" : i === f.n - 1 ? "active" : "seen")));
      if (f.now) m.push(mark.link("go", docX(f.n - 1) + 54 < IN.x + 85 ? IN.x + 60 : IN.x + 110, 212, docX(f.n - 1) + 54, 265, { arrow: true, state: "active" }));
      return m;
    },
  };

  // ---------- 3. prosleđen izvor ----------
  const SRC = { x: 210, y: 46, w: 170, h: 56 }, S2 = { x: 600, y: 46, w: 136, h: 56 }, MY = 150;
  const passed = {
    id: "prosledjen", tab: "3. Prosleđena referenca", name: "Prosleđena referenca", file: "passed", title: "Jedan izvor, napravljen na vrhu i pozajmljen svima", height: 352,
    time: "O(k)", space: "O(1)", best: true,
    lead: "Jedinstven je zato što ga je program napravio jednom, a ne zato što tip zabranjuje drugi. Ko ga koristi, dobija ga kao argument, i to mu piše u potpisu.",
    pro: "Zavisnost se vidi u tipu; svaki test ima svoj izvor; dva niza brojeva su dva objekta", con: "Referenca putuje kroz svaki sloj do onoga kome treba; ništa ne sprečava da neko napravi još jedan izvor",
    article: [
      ["Ideja", `
        <p>„Jedan u programu“ i „dostupan odasvud“ su dve odvojene želje, a zadatak traži samo prvu. Izvor se zato napravi na vrhu, u <code>run</code>, i svakom modulu se da referenca. Moduli ga dele jer su dobili isti, a ne jer drugi ne postoji.</p>`],
      ["Šta pozajmica dokazuje", `
        <p><code>Module&lt;'a&gt;</code> drži <code>&amp;'a Ids</code>. Prevodilac time jamči da izvor živi bar koliko i moduli, pa nijedan ne može da ostane sa izvorom koga više nema. Deljena referenca je dovoljna, jer <code>next_id</code> prima <code>&amp;self</code>, a brojač se menja atomski.</p>`],
      ["Šta se dobija u testu", `
        <p>Test napravi <code>Ids::starting_at(1)</code>, ili <code>starting_at(998)</code> ako ga zanima prelazak preko hiljade, i zna tačan odgovor. Testovi mogu da idu i uporedo, jer nemaju ništa zajedničko.</p>`],
      ["Zamke", `
        <ul><li><b>Drugi izvor greškom.</b> Tip ga ne sprečava. Ali <code>Ids::starting_at</code> se zove na jednom mestu i lako se traži, a modul koji bi napravio svoj morao bi i da izbaci argument.</li>
        <li><b>Argument koji samo prolazi.</b> Ako kroz šest funkcija putuje referenca koja treba samo poslednjoj, obično pomaže da se zajedničke stvari skupe u jednu strukturu, na primer <code>App { ids, config, log }</code>.</li>
        <li><b>Životni vek u tipu.</b> Kad moduli idu u niti koje nadžive <code>run</code>, umesto <code>&amp;Ids</code> koristi se <code>Arc&lt;Ids&gt;</code>.</li></ul>`],
      ["Složenost", `<p>Isti broj uvećanja kao kod singletona. Svaki modul pamti još jednu referencu, 8 bajtova na 64-bitnom sistemu.</p>`],
    ],
    frames({ calls }) {
      const f = [], k = calls.length, ids = one(calls), ns = names(calls), seen = [];
      f.push({ n: 0, mods: 0, hl: ["let ids = Ids::starting_at(1);"], say: `${code("run")} napravi izvor. To je obična promenljiva, i nestaje kad se ${code("run")} završi.` });
      calls.forEach((c, i) => {
        const fresh = !seen.includes(c);
        if (fresh) { seen.push(c); f.push({ n: i, mods: seen.length, now: c, give: true, hl: ["modules.push(Module::new(name, &ids));"], say: seen.length === 1 ? `${code(c)} nastaje i odmah dobija ${code("&ids")}. Bez te reference se ne može ni napraviti.` : `I ${code(c)} dobija istu referencu, pa je izvor i dalje jedan.` }); }
        f.push({ n: i + 1, mods: seen.length, now: c, hl: ["self.ids.next_id()"], say: `${code(c)} uzima broj ${code(i + 1)} iz pozajmljenog izvora.` });
      });
      f.push({ n: k, mods: ns.length, end: true, answer: plain(ids), hl: ["pub fn run(calls: &[&str]) -> Vec<u64> {"], say: `Brojevi su ${code(plain(ids))}, isti kao sa singletonom.` });
      f.push({ n: k, mods: ns.length, end: true, test: true, answer: plain(ids), hl: ["pub fn starting_at(first: u64) -> Ids {"], say: `Test u istom programu napravi <b>svoj</b> izvor i dobije ${code(1)}, kako i očekuje. Moduli i test nemaju ništa zajedničko, a to se vidi i iz koda.` });
      return f;
    },
    draw(f, { calls }) {
      const ns = names(calls), m = [mark.text("a", 24, 32, "run", { cls: "label", size: 14 })];
      m.push(...box("src", SRC, "ids", { lines: [`next: ${f.n + 1}`], state: f.end ? "found" : f.now && !f.give ? "active" : f.n || f.give ? "seen" : "active" }));
      ns.forEach((name, i) => {
        const r = { x: MX(i), y: MY, w: MW, h: 56 }, on = i < f.mods, now = f.now === name;
        m.push(...box(`m${i}`, r, name, { lines: [on ? "ids: &Ids" : "još ne postoji"], state: !on ? "ghost" : now ? "active" : "seen" }));
        if (on) m.push(...wire(`w${i}`, SRC, r, { arrow: now && f.give, state: now ? "active" : "idle" }));
      });
      if (f.test) m.push(...box("s2", S2, "ids testa", { lines: ["next: 2"], state: "found" }), ...box("t", { x: S2.x, y: MY, w: S2.w, h: 56 }, "test", { lines: ["dobija 1"], state: "found" }), ...wire("tw", S2, { x: S2.x, y: MY, w: S2.w, h: 56 }, { arrow: false, state: "active" }));
      m.push(mark.text("b", 24, 338, "izdati dokumenti", { cls: "label", size: 14 }), ...docs("d", 268, calls, one(calls), f.n, (i) => (f.end ? "found" : i === f.n - 1 && !f.give ? "active" : "seen")));
      if (f.now && !f.give) { const i = ns.indexOf(f.now); m.push(mark.link("go", MX(i) + MW - 20, 208, docX(f.n - 1) + 80, 265, { arrow: true, state: "active" })); }
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: prosleđena referenca",
    verdict: () => `<p>Odvojeni brojači otpadaju jer ponavljaju brojeve. Druga dva rešenja daju iste brojeve, pa odlučuje ono što ostane posle: globalni brojač veže svaki modul i svaki test za isto skriveno stanje, a prosleđen se vidi u potpisu i može da se zameni.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je stvar zaista jedna za ceo proces i treba svuda, referenca kroz svaku funkciju je čist teret. Tada je <code>static</code> pravi izbor: dnevnik, brojači za merenje, tabela koja se samo čita.</li>
      <li><b>Pitanje koje odlučuje:</b> da li bi ti ikad zatrebala dva, makar u testu? Ako da, nemoj singleton.</li>
      <li><b>Brzina nije merena.</b> Oba rešenja rade isto atomsko uvećanje.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>svaki modul svoj</th><th>singleton</th><th>prosleđena referenca</th></tr></thead><tbody>
        <tr><td>nov modul koji izdaje dokumente</td><td>još jedan brojač, još ponavljanja</td><td>ništa, samo pozove <code>instance()</code></td><td>dobija <code>&amp;Ids</code> u konstruktoru</td></tr>
        <tr><td>brojevi se nastavljaju od prošle godine</td><td>svaki modul posebno</td><td><code>OnceLock</code>, i neko mora da ga popuni pre prvog poziva</td><td><code>starting_at(5301)</code></td></tr>
        <tr><td>dve firme, dva niza brojeva</td><td>ne može</td><td>menja se svaki poziv <code>instance()</code></td><td>dva objekta</td></tr>
        <tr><td>test koji proverava tačan broj</td><td>može, ali proverava pogrešno ponašanje</td><td>samo ako je jedini test</td><td>može</td></tr>
        <tr><td>broj treba duboko, u pomoćnoj funkciji</td><td>ne može</td><td>pozove se na licu mesta</td><td>referenca se provuče dotle</td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>std::io::stdout()</code> je singleton sa dobrim razlogom: izlaz procesa zaista je jedan. Dokumentacija kaže da je svaka dobijena vrednost referenca na zajednički globalni bafer, kome se pristup usklađuje katancem. A ipak se dobar kod piše tako da prima <code>&amp;mut impl Write</code>, pa u testu upisuje u <code>Vec&lt;u8&gt;</code>: jedan primerak na vrhu, prosleđen dole.</p>
        <p>U paketu <code>log</code> funkcija <code>set_logger</code> sme da se pozove samo jednom u toku programa. Dnevnik treba svakoj funkciji i ne utiče na njen rezultat, pa je tu globalni pristup razuman.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>static mut</code>.</b> Radi samo uz <code>unsafe</code>, i dve niti lako naprave trku. Atomski tip je kraći i bezbedan.</li>
        <li><b><code>Mutex&lt;Ids&gt;</code> u <code>static</code>.</b> Potreban je kad se menja više polja odjednom. Za jedan broj je <code>AtomicU64</code> dovoljan.</li>
        <li><b><code>thread_local!</code>.</b> Jedan primerak po <i>niti</i>. Za jedinstvene brojeve to je ista greška kao prvo rešenje.</li>
        <li><b>Brojač u bazi.</b> Čim program radi u više procesa, nijedno rešenje sa ove stranice nije dovoljno; broj mora da daje zajedničko mesto, na primer sekvenca u bazi.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { a: { x: 24, y: 30, w: 160, h: 52 }, b: { x: 24, y: 106, w: 160, h: 52 }, s: { x: 300, y: 50, w: 210, h: 88 }, st: { x: 590, y: 64, w: 146, h: 60 }, x: { x: 300, y: 190, w: 210, h: 46 } };
  const structure = {
    label: "Uloge u obrascu Singleton i veze među njima", height: 262,
    frames: () => [
      { on: ["s"], say: "<b>Singleton</b> je tip <code>Ids</code>. Uz svoj posao, <code>next_id</code>, čuva i pravilo da je jedan." },
      { on: ["s", "st"], w: "h", say: "Jedini primerak stoji u privatnom <code>static</code>-u. Do njega vodi samo <code>instance()</code>." },
      { on: ["a", "b", "s"], w: "c", say: "<b>Klijenti</b> ga dohvataju odasvud. Te strelice se ne vide u njihovim potpisima, samo u telu metoda." },
      { on: ["x", "s"], w: "x", say: "Pravljenje drugog primerka spolja ne prolazi prevođenje, jer je polje <code>next</code> privatno (E0451)." },
    ],
    draw(f) {
      const on = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k) => (f.w === k ? "active" : "idle");
      return [
        ...box("a", S.a, "prodaja", { lines: ["klijent"], state: on("a") }), ...box("b", S.b, "servis", { lines: ["klijent"], state: on("b") }),
        ...box("s", S.s, "Ids", { lines: ["instance()", "next_id()", "polje next je privatno"], state: on("s") }), ...box("st", S.st, "INSTANCE", { lines: ["static"], state: on("st") }),
        ...box("x", S.x, "Ids { next: … }", { state: f.on.includes("x") ? "compare" : "ghost" }),
        mark.link("wa", 186, 56, 297, 84, { arrow: true, state: w("c") }), mark.link("wb", 186, 132, 297, 104, { arrow: true, state: w("c") }), ...wire("wh", S.s, S.st, { state: w("h") }),
        mark.link("wx", 405, 188, 405, 141, { arrow: true, state: f.w === "x" ? "compare" : "ghost" }), mark.text("xt", 530, 219, f.w === "x" ? "ne prevodi se" : "spolja", { size: 13 }),
      ];
    },
  };
  const TA = { x: 24, y: 60, w: 190, h: 56 }, TB = { x: 24, y: 170, w: 190, h: 56 }, V = (i) => ({ x: 500, y: 60 + i * 110, w: 220, h: 56 }), O = { x: 500, y: 115, w: 220, h: 56 };
  const race = {
    label: "Prvi poziv iz dve niti", height: 276,
    frames: () => [
      { s: 0, t: "ako ga nema, napravi ga", say: "Primerak se često pravi tek na prvi zahtev. Najprostiji kod proveri da li postoji, pa ako ne postoji, napravi. Ovde dve niti pitaju u istom trenutku." },
      { s: 1, t: "ako ga nema, napravi ga", say: "Obe su dobile odgovor „nema“, pre nego što je ijedna stigla da upiše." },
      { s: 2, t: "ako ga nema, napravi ga", say: "Obe naprave svoj. Upis jedne pregazi upis druge, a brojevi su već izdati iz dva brojača. Jedini primerak više nije jedini." },
      { s: 3, t: "OnceLock::get_or_init", say: "<code>OnceLock</code> propusti prvu nit, a drugu <b>zadrži</b> dok prva ne završi. Provera i upis su za ostale jedan korak." },
      { s: 4, t: "OnceLock::get_or_init", say: "Druga nit ne pravi ništa, nego dobija gotov primerak. Ni Rust ne sprečava prvu varijantu: ko proveri pod jednim zaključavanjem, a upiše pod drugim, opet može da napravi dva." },
    ],
    draw(f) {
      const A = ["postoji li?", "odgovor: nema", "napravila svoj", "pravi primerak", "ima primerak"][f.s], B = ["postoji li?", "odgovor: nema", "napravila svoj", "čeka", "ima isti primerak"][f.s];
      const m = [mark.text("t", 24, 34, f.t, { size: 15, cls: "strong" }), ...box("a", TA, "nit A", { lines: [A], state: f.s === 2 ? "compare" : f.s === 4 ? "found" : "active" }), ...box("b", TB, "nit B", { lines: [B], state: f.s === 2 ? "compare" : f.s === 4 ? "found" : f.s === 3 ? "dim" : "active" })];
      if (f.s === 2) [TA, TB].forEach((r, i) => m.push(...box(`v${i}`, V(i), `Ids br. ${i + 1}`, { lines: ["next: 1"], state: "compare" }), ...wire(`w${i}`, r, V(i), { state: "compare" })));
      else {
        m.push(...box("v0", O, f.s < 3 ? "prazno" : "Ids", { lines: [f.s < 3 ? "primerak ne postoji" : f.s === 3 ? "nastaje" : "next: 1"], state: f.s < 3 ? "ghost" : f.s === 3 ? "active" : "found" }));
        m.push(mark.link("w0", 216, 88, 497, 134, { arrow: true, state: "active" }));
        if (f.s === 3) m.push(mark.link("w1", 216, 198, 350, 176, { state: "ghost" }), mark.cell("lock", 352, 156, 84, 34, "katanac", { size: 13, state: "seen" }));
        else m.push(mark.link("w1", 216, 198, 497, 152, { arrow: true, state: "active" }));
      }
      m.push(mark.text("n", 500, 258, `napravljenih primeraka: ${[0, 0, 2, 1, 1][f.s]}`, { size: 14, cls: f.s === 2 ? "strong" : "" }));
      return m;
    },
  };

  const POOL = ["prodaja", "servis", "web"];
  LC.start({
    title: "Singleton", group: "Creational", home: "patterns/index.html", strict: true,
    summary: "Tip koji sam jamči da postoji samo jedan njegov primerak, dostupan iz celog programa.",
    input: {
      fields: [{ id: "calls", label: "ko izdaje, redom", size: 42 }],
      presets: [
        { label: "Tri modula", values: { calls: "prodaja, servis, prodaja, web" } },
        { label: "Naizmenično", values: { calls: "prodaja, servis, prodaja, servis, prodaja" } },
        { label: "Samo jedan modul", values: { calls: "servis, servis, servis" } },
      ],
      parse({ calls }) {
        const list = calls.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
        if (!list.length || list.length > 6) throw new Error("Navedi od 1 do 6 izdavanja.");
        const long = list.find((c) => c.length > 8);
        if (long) throw new Error(`„${long}“ je predugačko, najviše 8 slova.`);
        if (names(list).length > 3) throw new Error("Za prikaz najviše tri različita modula.");
        return { calls: list };
      },
      random: (rnd) => ({ calls: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => POOL[Math.floor(rnd() * 3)]) }),
      // Odvojeni brojači broje po modulu; ostala rešenja moraju da daju 1, 2, 3...
      valid({ calls }, answer, scene) {
        const count = {};
        return answer === calls.map((c, i) => (scene.id === "svoj" ? (count[c] = (count[c] ?? 0) + 1) : i + 1)).join(", ");
      },
    },
    scenes: [task, separate, single, passed],
    compare,
    deep: {
      title: "Singleton, dublje",
      figures: { "Struktura": structure, "Rešenje": race },
      article: [
        ["Problem", `
          <p>Nekih stvari u programu sme da bude samo jedna: izvor jedinstvenih brojeva, veza sa uređajem, dnevnik. Dok svaki deo sam pravi ono što mu treba, niko ne broji koliko ih je nastalo.</p>
          <p>Uz to obično ide i druga želja: da se do te stvari lako dođe. Dve želje se često spoje u jednu, a vrede odvojeno razmatranje.</p>`],
        ["Rešenje", `
          <p>Tip sam čuva svoj jedini primerak, sakrije način pravljenja i ponudi funkciju koja ga vraća. Ko god je pozove, dobije isti objekat.</p>
          <p>Teži deo je trenutak nastanka. Ako primerak nastaje na prvi zahtev, a zahteva ima iz više niti, „napravi ako ne postoji“ može da ga napravi dvaput. Figura pokazuje kako, i šta <code>OnceLock</code> radi drugačije.</p>`],
        ["Analogija", `
          <p>Aparat sa brojevima u čekaonici. Dok je jedan, niko ne može da dobije isti broj kao neko drugi, a ljudi ne moraju da se dogovaraju. Kad bi svaki šalter imao svoj aparat, svaki bi uredno izdao broj 1. A kad aparat stoji u hodniku, pored njega može da prođe bilo ko i da uzme broj, i onaj koga niko ne očekuje. To je cena pristupa odasvud.</p>`],
        ["Struktura", `
          <ul><li><b>Singleton</b>: <code>Ids</code>, sa privatnim poljem i bez javnog konstruktora.</li>
          <li><b>Primerak</b>: <code>static INSTANCE</code>, vidljiv samo u svom fajlu.</li>
          <li><b>Pristup</b>: <code>Ids::instance()</code>, vraća <code>&amp;'static Ids</code>.</li>
          <li><b>Klijenti</b>: <code>Module</code>, koji ga zove iz metode <code>issue</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Stvar je jedna po prirodi, a ne po trenutnoj potrebi: standardni izlaz, dnevnik procesa.</li>
          <li>Treba skoro svuda, a ne menja rezultat funkcija koje je koriste.</li>
          <li>Vrednost se samo čita posle pravljenja: tabela, prevedeni regularni izraz. Tu nema stanja koje bi testovi delili.</li></ul>
          <p>Ne primenjuje se samo zato što je „trenutno jedna“. Baza, podešavanja i korisnik su jedan do prvog testa. Za njih napravi objekat na vrhu i prosledi ga.</p>`],
        ["Kako se implementira", `
          <ol><li>Proveri da li ti treba jedan primerak ili pristup odasvud. Ako je samo prvo, treće rešenje je dovoljno.</li>
          <li>Polja ostavi privatna i nemoj praviti <code>new</code> ni <code>Default</code>.</li>
          <li>Ako vrednost može da se napiše kao <code>const</code>, koristi običan <code>static</code>.</li>
          <li>Ako mora da se izračuna, koristi <code>static X: LazyLock&lt;T&gt;</code>. Ako vrednost stiže iz <code>main</code>-a, koristi <code>OnceLock&lt;T&gt;</code> i popuni ga na početku.</li>
          <li>Promenljivo stanje stavi u atomski tip ili <code>Mutex</code>. Prevodilac drugačije neće ni dozvoliti.</li>
          <li>Posao napiši tako da prima <code>&amp;Ids</code>, a <code>instance()</code> zovi samo na vrhu. Tada testovi ne moraju da znaju za globalni primerak.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> drugi <code>Ids</code> ne može da nastane van svog fajla, pa se broj ne može ponoviti zbog propusta u nekom modulu.</li>
          <li><b>Za:</b> pomoćna funkcija duboko u kodu dolazi do broja bez novog argumenta.</li>
          <li><b>Protiv:</b> <code>Module</code> izgleda kao da ne zavisi ni od čega.</li>
          <li><b>Protiv:</b> test koji očekuje broj 1 prolazi samo ako je prvi.</li>
          <li><b>Protiv:</b> <code>static</code> se ne oslobađa: <code>drop</code> se na kraju programa ne poziva, pa singleton nije mesto za nešto što mora uredno da se zatvori.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../abstract_factory/index.html"><b>Abstract Factory</b></a> često postoji u jednom primerku, pa je iskušenje da postane singleton. Isti savet: napravi je na vrhu i prosledi.</li>
          <li><a href="../facade/index.html"><b>Facade</b></a> je takođe obično jedna, ali nema razloga da to i nameće.</li>
          <li><a href="../flyweight/index.html"><b>Flyweight</b></a> deli primerke da uštedi memoriju. Ima ih više, po jedan za svaki sadržaj, i ne menjaju se.</li>
          <li><a href="../prototype/index.html"><b>Prototype</b></a> je suprotna želja: što lakše napraviti još jedan.</li><li><a href="../../rust_patterns/lazy_lock/index.html"><b>LazyLock instead of static mut</b></a>: kako se globalna vrednost pravi tačno jednom, i zašto ne <code>static mut</code>.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/singleton" target="_blank" rel="noopener">Singleton</a>.</p>`],
      ],
    },
  });
})();
