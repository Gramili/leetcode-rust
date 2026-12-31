// Enum, dyn or generics for dispatch: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const KINDS = ["plus", "puta", "najviše"], TYPE = { plus: "Plus", puta: "Times", "najviše": "AtMost" };
  const BODY = { plus: "x + n", puta: "x * n", "najviše": "x.min(n)" };
  const step = (x, { kind, n }) => (kind === "plus" ? x + n : kind === "puta" ? x * n : Math.min(x, n));
  const walk = (filters, start) => filters.reduce((all, f) => [...all, step(all.at(-1), f)], [start]);
  const grouped = (filters) => KINDS.flatMap((k) => filters.filter((f) => f.kind === k));
  const text = (f) => `${f.kind} ${f.n}`;

  // ---------- zajednički crtež ----------
  const F = (i) => ({ x: 8 + i * 150, y: 44, w: 132, h: 44 });
  /** Red filtera; iznad svakog je vrednost posle njega. */
  const row = (f, filters, start, lines) => {
    const xs = walk(filters, start), m = [mark.text("x", 752, 24, f.at >= 0 || f.end ? `x = ${xs[Math.min(f.at + (f.out ? 1 : 0), filters.length)]}` : `x = ${start}`, { anchor: "end", size: 16, cls: "strong" })];
    filters.forEach((s, i) => m.push(...box(`f${i}`, F(i), text(s), { lines: lines(s), state: f.end ? "seen" : i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
    return m;
  };
  const ROW3 = (i, y, h = 48) => ({ x: 60 + i * 230, y, w: 180, h });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koju funkciju pozvati, a da se zna tek iz fajla", height: 300,
    lead: "Merenje prolazi kroz niz koraka koji pišu u podešavanjima: dodaj, pomnoži, ograniči. Koraci su različiti, redosled je bitan, a oba se saznaju tek kad program pročita fajl.",
    article: [
      ["Šta se tačno traži", `
        <p>Podešavanja kao <code>plus 3, puta 2, najviše 20</code> opisuju korake. Početna vrednost prolazi kroz njih sleva nadesno, a izlaz jednog koraka je ulaz sledećeg. Svaka vrsta koraka računa drugačije, a petlja koja ih pušta treba da bude jedna.</p>`],
      ["Šta prevodilac mora da zna", `
        <p>Na mestu poziva <code>filter.apply(x)</code> procesoru treba adresa funkcije. Postoje tri trenutka kada ona može da se sazna:</p>
        <ul><li><b>Pri prevođenju, iz tipa.</b> Poziv je tada običan, a telo funkcije može i da se umetne na to mesto.</li>
        <li><b>Dok program radi, iz tabele</b> koja putuje uz vrednost.</li>
        <li><b>Dok program radi, iz oznake</b> u samoj vrednosti, po kojoj se grana.</li></ul>
        <p>To su tri rešenja sa ove stranice. Rade isti račun, a razlikuju se po tome šta sme da se stavi u spisak i ko sme da doda novu vrstu.</p>`],
      ["Zašto je redosled deo zadatka", `
        <p>Dodavanje i množenje ne smeju da zamene mesta, a ograničenje još manje. Rešenje koje zbog tipova razvrsta korake po vrsti zato nije samo drugačije napisano, nego daje drugi broj.</p>`],
    ],
    frames({ start, filters }) {
      const xs = walk(filters, start), f = [{ at: -1, say: `Podešavanja imaju koraka: ${code(filters.length)}. Ulazi vrednost ${code(start)}.` }];
      filters.forEach((s, i) => f.push({ at: i, say: `${code(text(s))}: od ${code(xs[i])} postaje ${code(xs[i + 1])}.${i ? "" : " Za ovaj korak je trebala funkcija baš za tu vrstu."}` }));
      const alt = walk(grouped(filters), start).at(-1);
      f.push({ at: filters.length, sorted: true, say: alt === xs.at(-1) ? `Isti koraci razvrstani po vrsti ovde <b>slučajno</b> daju isti broj, ${code(alt)}. Na drugom ulazu ne moraju.` : `Isti koraci razvrstani po vrsti daju ${code(alt)} umesto ${code(xs.at(-1))}. Redosled iz fajla mora da se sačuva.` });
      f.push({ at: filters.length, sorted: true, ask: true, answer: String(xs.at(-1)), say: `Ispravan odgovor je ${code(xs.at(-1))}. Petlja ima jedan red, ${code("filter.apply(x)")}, a taj red svaki put treba da ode u drugu funkciju. Kako da zna u koju?` });
      return f;
    },
    draw(f, { start, filters }) {
      const xs = walk(filters, start), m = [label("h", 8, 24, "redosled iz podešavanja")];
      const line = (key, list, vals, y, upto, st) => list.forEach((s, i) => {
        m.push(mark.cell(`${key}${i}`, 8 + i * 150, y, 112, 38, text(s), { size: 14, state: i === upto ? "active" : i < upto ? st : "idle" }));
        if (i <= upto) m.push(mark.text(`${key}v${i}`, 64 + i * 150, y + 58, vals[i + 1], { anchor: "middle", size: 16, cls: "strong" }));
        if (i) m.push(mark.link(`${key}l${i}`, 8 + i * 150 - 35, y + 19, 8 + i * 150 - 3, y + 19, { arrow: true, state: i <= upto ? "active" : "idle" }));
      });
      line("a", filters, xs, 36, f.at, f.ask ? "found" : "seen");
      if (f.sorted) { const g = grouped(filters); m.push(label("h2", 8, 134, "razvrstano po vrsti")); line("b", g, walk(g, start), 146, filters.length, "compare"); }
      if (f.ask) m.push(mark.text("q", 8, 256, "for filter in filters { x = filter.apply(x); }", { size: 16, cls: "strong" }), label("q2", 8, 282, "koja od tri funkcije apply?"));
      return m;
    },
  };

  // ---------- 1. generička funkcija ----------
  const RUNS = { plus: "let x = run(plus, start);", puta: "let x = run(times, x);", "najviše": "run(at_most, x)" };
  const generic = {
    id: "genericka", tab: "1. Generička", name: "Generička funkcija", file: "generic", title: "Po jedna kopija petlje za svaku vrstu", height: 300,
    lead: "<code>run&lt;F: Filter&gt;</code> se piše jednom, a prevodilac od nje pravi posebnu funkciju za svaki tip. Poziv je direktan, ali u jednom spisku sme da bude samo jedan tip.",
    pro: "Poziv je razrešen pri prevođenju i telo može da se umetne; nema ni pokazivača ni oznake", con: "Mešan spisak ne može da postoji, pa se redosled iz podešavanja gubi",
    article: [
      ["Ideja", `
        <p>Prevodilac za svaki tip sa kojim je <code>run</code> pozvana napravi njenu kopiju i u njoj upiše pravu funkciju. To se zove <i>monomorfizacija</i>; kako se te kopije razlikuju u memoriji, pokazuje <a href="../../memory/generics/index.html">Generics and monomorphization</a>. U kopiji za <code>Plus</code> više nema nikakvog traita: ostaje petlja koja sabira.</p>`],
      ["Gde puca", `
        <p><code>F</code> je <b>jedan</b> tip za ceo spisak. <code>[Plus(3), Times(2)]</code> se ne prevodi (E0308), jer niz mora da ima iste elemente, i tu ne pomaže to što oba tipa imaju isti trait.</p>
        <p>Ono što se tada nameće je po jedan spisak za svaku vrstu, kao u <code>run_grouped</code>. To se prevodi i izgleda uredno, a daje pogrešan broj čim su vrste u podešavanjima izmešane.</p>`],
      ["Ne pomaže ni impl Filter", `
        <p><code>fn make(…) -&gt; impl Filter</code> deluje kao „vraćam nešto što ume <code>apply</code>“. Ali i to je jedan određen tip, samo bez imena. Dve grane sa različitim tipovima su opet E0308. Oba primera su u <code>lib.rs</code>.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad se tip zna dok se program piše: <code>sort_by</code> sa zatvorenjem, <code>HashMap</code> sa svojim ključem, funkcija koja radi nad bilo kojim <code>Read</code>. Većina generičkog koda je takva, i tamo nema razloga za <code>dyn</code>.</p>`],
      ["Cena koja se ne vidi u kodu", `
        <p>Svaka kopija se posebno prevodi i zauzima mesto u programu. Za malu petlju to nije važno. Za veliku funkciju sa mnogo tipova jeste, pa se često pravi tanak generički omotač oko obične funkcije. Figura je u tabu „Dublje“.</p>`],
    ],
    frames({ start, filters }) {
      const g = grouped(filters), xs = walk(g, start), used = KINDS.filter((k) => g.some((s) => s.kind === k)), f = [];
      f.push({ at: -1, made: [], hl: ["pub fn run<F: Filter>(filters: &[F], start: i64) -> i64 {"], say: `${code("F")} je jedan tip za ceo spisak. ${used.length > 1 ? `Ovde ima različitih vrsta: ${code(used.length)}, pa jedan spisak ne može da ih primi.` : "Ovde su svi koraci iste vrste, pa spisak može da postoji."}` });
      f.push({ at: -1, made: KINDS, hl: ["pub fn run_grouped("], say: `Zato svaka vrsta dobija svoj spisak, a prevodilac za svaku pravi svoju kopiju ${code("run")}. Pozivi su direktni, bez ikakvog biranja.` });
      g.forEach((s, i) => f.push({ at: i, out: true, made: KINDS, hl: [RUNS[s.kind]], say: `Kopija za ${code(TYPE[s.kind])}: ${code(text(s))} od ${code(xs[i])} pravi ${code(xs[i + 1])}.${i && g[i - 1].kind !== s.kind ? " Prešlo se na sledeći spisak." : ""}` }));
      const good = walk(filters, start).at(-1);
      f.push({ at: g.length, end: true, made: KINDS, bad: good !== xs.at(-1), answer: String(xs.at(-1)), hl: ["run(at_most, x)"], say: good === xs.at(-1) ? `Dobijeno je ${code(xs.at(-1))}, isto što i po redu. Na ovom ulazu razvrstavanje nije smetalo.` : `Dobijeno je ${code(xs.at(-1))}, a ispravno je ${code(good)}. Sve se prevelo i ništa nije puklo: redosled je izgubljen zbog tipova.` });
      return f;
    },
    draw(f, { start, filters }) {
      const g = grouped(filters), m = [label("h", 8, 24, "spiskovi razvrstani po vrsti"), ...row(f, g, start, (s) => [`&[${TYPE[s.kind]}]`])];
      KINDS.forEach((k, i) => {
        const on = f.at >= 0 && !f.end && g[f.at].kind === k, b = ROW3(i, 180, 66);
        m.push(...box(`k${i}`, b, `run::<${TYPE[k]}>`, { lines: [`x = ${BODY[k]}`, "poziv je umetnut"], state: !f.made.length ? "ghost" : on ? "active" : "idle" }));
        if (on) m.push(...wire("w", F(f.at), b, { state: "active" }));
      });
      m.push(label("h2", 8, 276, f.end ? (f.bad ? "pogrešan broj: redosled iz podešavanja nije sačuvan" : "isti broj kao po redu") : "tri kopije iste petlje u programu"));
      return m;
    },
  };

  // ---------- 2. dyn ----------
  const dynamic = {
    id: "dyn", tab: "2. Box<dyn>", name: "Box<dyn Filter>", file: "dynamic", title: "Adresa funkcije putuje uz vrednost", height: 380,
    lead: "Svi koraci dobijaju isti tip, <code>Box&lt;dyn Filter&gt;</code>. Uz adresu podatka on nosi i adresu tabele u kojoj pišu funkcije za tu vrstu.",
    pro: "Mešan spisak, jedna kopija petlje, i nove vrste bez ijedne izmene u njoj", con: "Svaki korak traži svoju memoriju i poziv preko tabele, koji se ne može umetnuti",
    article: [
      ["Ideja", `
        <p><code>Box&lt;Plus&gt;</code> je jedna adresa, 8 bajtova na 64-bitnom računaru. <code>Box&lt;dyn Filter&gt;</code> su dve, 16 bajtova: prva vodi do podatka, a druga do <b>tabele</b> (vtable) za taj tip. Tabelu pravi prevodilac, a u njoj su veličina, poravnanje, funkcija za oslobađanje i adresa svake metode traita.</p>`],
      ["Kako ide jedan poziv", `
        <ol><li>Iz vrednosti se uzme adresa tabele.</li>
        <li>Iz tabele se pročita adresa funkcije <code>apply</code>.</li>
        <li>Pozove se ta funkcija, sa adresom podatka kao <code>self</code>.</li></ol>
        <p>Petlja pri tome ne zna koja je vrsta. Zato radi i za vrste koje još ne postoje: test <code>dyn_is_open</code> dodaje <code>Negate</code> izvan modula i ne menja nijedan red u njemu.</p>`],
      ["Zašto mora Box", `
        <p>Vrste mogu da budu različite veličine, a niz mora da zna koliko mesta zauzima element. <code>Vec&lt;dyn Filter&gt;</code> se zato ne prevodi (E0277). Pokazivač je uvek isti, pa može. Ako vrednosti već negde žive, dovoljno je i <code>&amp;dyn Filter</code>, bez nove memorije.</p>`],
      ["Šta prevodilac ovde ne može", `
        <p>Adresa se zna tek dok program radi, pa se telo funkcije ne umeće u petlju, i ne može da se optimizuje zajedno sa njom. Za kratko telo, kao što je jedno sabiranje, poziv je skuplji od posla. Za korak koji čita fajl razlika se ne primećuje.</p>`],
      ["Zamke", `
        <ul><li><b>Ne može svaki trait.</b> Metoda koja vraća <code>Self</code> ili je generička nema jednu adresu koja bi stala u tabelu (E0038). Pravila su u tabu „Dublje“.</li>
        <li><b><code>Box&lt;dyn Filter&gt;</code> podrazumeva <code>'static</code>.</b> Filter koji drži pozajmicu traži <code>Box&lt;dyn Filter + 'a&gt;</code>.</li>
        <li><b>Slanje u drugu nit</b> traži da to piše u tipu: <code>Box&lt;dyn Filter + Send&gt;</code>.</li></ul>`],
    ],
    frames({ start, filters }) {
      const xs = walk(filters, start), f = [{ at: -1, hl: ["pub fn run(filters: &[Box<dyn Filter>], start: i64) -> i64 {"], say: `Spisak je mešan i u redosledu iz podešavanja. Svi elementi su isti tip, ${code("Box<dyn Filter>")}, pa stanu u jedan niz.` }];
      filters.forEach((s, i) => {
        const arm = { plus: "Some(Box::new(Plus(amount)))", puta: "Some(Box::new(Times(amount)))", "najviše": "Some(Box::new(AtMost(amount)))" }[s.kind];
        f.push({ at: i, part: 1, hl: ["for filter in filters {"], say: i ? `${code(text(s))}: opet se prvo ide u tabelu, ovog puta za ${code(TYPE[s.kind])}.` : `${code(text(s))}: petlja ne zna vrstu. Uzima drugu adresu iz ${code("Box")}-a, i ona vodi do tabele za ${code(TYPE[s.kind])}.` });
        f.push({ at: i, part: 2, out: true, hl: i ? ["x = filter.apply(x);"] : ["x = filter.apply(x);", arm], say: i ? `Preko tabele se zove njena ${code("apply")}: ${code(xs[i])} postaje ${code(xs[i + 1])}.` : `U tabeli piše gde je ${code("apply")} za tu vrstu. Tek tada se zove: ${code(xs[i])} postaje ${code(xs[i + 1])}. Tabela je izabrana još kad je ${code("parse")} napravio vrednost.` });
      });
      f.push({ at: filters.length, end: true, answer: String(xs.at(-1)), hl: ["pub trait Filter {"], say: `Rezultat je ${code(xs.at(-1))}, u pravom redosledu. Skokova preko tabele: ${code(filters.length)}. Nova vrsta bi dodala svoju tabelu, a petlja bi ostala ista.` });
      return f;
    },
    draw(f, { start, filters }) {
      const m = [label("h", 8, 24, "spisak: podatak i adresa tabele"), ...row(f, filters, start, () => ["Box<dyn Filter>"]), label("h2", 8, 152, "tabele"), label("h3", 8, 278, "funkcije")];
      KINDS.forEach((k, i) => {
        const on = f.at >= 0 && !f.end && filters[f.at].kind === k, t = ROW3(i, 170, 66), b = ROW3(i, 296, 56);
        m.push(...box(`t${i}`, t, `${TYPE[k]}: tabela`, { lines: ["veličina, drop", "apply"], state: on ? (f.part === 1 ? "active" : "seen") : "idle" }), ...box(`b${i}`, b, `${TYPE[k]}::apply`, { lines: [BODY[k]], state: on && f.part === 2 ? "active" : "idle" }),
          ...wire(`v${i}`, t, b, { state: on && f.part === 2 ? "active" : "ghost" }));
        if (on) m.push(...wire("w", F(f.at), t, { state: "active" }));
      });
      return m;
    },
  };

  // ---------- 3. enum ----------
  const ARM = { plus: "Filter::Plus(amount) => x + amount,", puta: "Filter::Times(factor) => x * factor,", "najviše": "Filter::AtMost(limit) => x.min(*limit)," };
  const closed = {
    id: "enum", tab: "3. Enum i match", name: "Enum i match", file: "closed", title: "Vrsta piše u samoj vrednosti", height: 300, best: true,
    lead: "Sve vrste su varijante jednog enuma. Vrednosti stoje jedna do druge u nizu, a <code>match</code> pročita oznaku i ode u pravu granu.",
    pro: "Mešan spisak bez pokazivača i bez nove memorije po koraku; nova vrsta se ne prevodi dok se ne obradi svuda", con: "Spisak vrsta je zatvoren: ko koristi biblioteku, ne može da doda svoju",
    article: [
      ["Ideja", `
        <p>Program poznaje tri vrste koraka i sam ih je sve napisao. Zatvoren skup je baš ono što enum opisuje. <code>Vec&lt;Filter&gt;</code> je mešan spisak, a ipak niz jednakih elemenata, jer je svaka varijanta vrednost istog tipa.</p>`],
      ["Zašto može brže", `
        <p>Sva tri tela su u istoj funkciji, pa prevodilac vidi i petlju i račun i sme da ih uklopi. Podaci su u samom nizu, bez skoka na drugo mesto u memoriji. Ostaje grananje po oznaci: kad procesor pogodi granu, skoro je besplatno, a kad promaši, izgubi se isto ono što i kod <code>dyn</code>. To se vidi u merenju za duge izmešane spiskove.</p>`],
      ["Detalji u Rustu", `
        <p><b>Trait nije potreban.</b> <code>apply</code> je obična metoda enuma.</p>
        <p><b><code>match self</code></b> nad <code>&amp;self</code> daje pozajmice polja, pa je <code>amount</code> tipa <code>&amp;i64</code>. Sabiranje to prihvata, a <code>min</code> traži vrednost, i zato piše <code>*limit</code>.</p>
        <p><b>Veličina</b> je po najvećoj varijanti, plus oznaka. Ovde je 16 bajtova. Ako jedna varijanta nosi 1000 bajtova, toliko zauzimaju i sve ostale; tada se ta jedna stavi u <code>Box</code>. Clippy to prijavljuje kao <code>large_enum_variant</code>.</p>`],
      ["Zamka", `
        <p>Grana <code>_ =&gt; x</code> na kraju bi ućutkala prevodilac, i nova vrsta bi se tiho preskakala. Cela prednost enuma je u tome što te grane nema. O tome je stranica <a href="../match_exhaustive/index.html">Exhaustive match</a>.</p>`],
    ],
    frames({ start, filters }) {
      const xs = walk(filters, start), seen = new Set(), f = [{ at: -1, hl: ["pub fn run(filters: &[Filter], start: i64) -> i64 {"], say: `Svaki element nosi oznaku vrste i svoj broj. Svi su istog tipa i iste veličine, pa stoje jedan do drugog u nizu.` }];
      filters.forEach((s, i) => {
        f.push({ at: i, out: true, hl: [ARM[s.kind]], say: seen.has(s.kind) ? `${code(text(s))}: ista grana kao ranije, od ${code(xs[i])} postaje ${code(xs[i + 1])}.` : `${code(text(s))}: oznaka je ${code(TYPE[s.kind])}, pa ${code("match")} ide u tu granu. Od ${code(xs[i])} postaje ${code(xs[i + 1])}${i ? "" : ", bez čitanja ijedne adrese"}.` });
        seen.add(s.kind);
      });
      f.push({ at: filters.length, fourth: true, hl: ["match self {"], say: `Šta ako se doda četvrta vrsta? ${code("match")} tada nema sve grane i program se <b>ne prevodi</b> (E0004). Spisak mesta za izmenu pravi prevodilac.` });
      f.push({ at: filters.length, end: true, answer: String(xs.at(-1)), hl: ["pub enum Filter {"], say: `Rezultat je ${code(xs.at(-1))}. Isti je kao preko ${code("dyn")}, a ni za jedan korak nije tražena posebna memorija.` });
      return f;
    },
    draw(f, { start, filters }) {
      const m = [label("h", 8, 24, "jedan niz: oznaka i broj"), ...row(f, filters, start, (s) => [`${TYPE[s.kind]} | ${s.n}`]), mark.cell("match", 8, 150, 744, 110, "", { state: f.fourth ? "compare" : "idle" }), mark.text("mt", 20, 172, "match self", { size: 14, cls: "strong" })];
      const w = f.fourth ? 168 : 200, gap = f.fourth ? 180 : 238;
      KINDS.forEach((k, i) => {
        const on = f.at >= 0 && f.at < filters.length && filters[f.at].kind === k, b = { x: 24 + i * gap, y: 186, w, h: 56 };
        m.push(...box(`b${i}`, b, TYPE[k], { lines: [BODY[k]], state: on ? "active" : f.end ? "found" : "idle" }));
      });
      if (f.fourth) m.push(...box("b3", { x: 564, y: 186, w: 168, h: 56 }, "nova vrsta", { lines: ["E0004: nema grane"], state: "compare" }));
      if (f.at >= 0 && f.at < filters.length) m.push(mark.link("w", F(f.at).x + 66, 91, F(f.at).x + 66, 147, { arrow: true, state: "active" }));
      m.push(label("h2", 8, 286, "traženja memorije po koraku: 0"));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj koraka", layouts: [["plus", "svi koraci su plus"], ["granica", "svi koraci su najviše"], ["mesano", "nasumične vrste"]],
    benchNote: "Vreme da jedna vrednost prođe kroz n koraka, bez pravljenja spiska. Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput; svaki poziv dobija drugi od 16 spiskova. Generička funkcija za mešan spisak nije merena, jer ga ne može primiti. Svako množenje je sa 1, da rezultat ne pređe opseg. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: enum i match",
    verdict(bench, num) {
      const N = 1000, p = at(bench.plus, N), g = at(bench.granica, N), s = at(bench.mesano, 100), m = at(bench.mesano, 10000), x = (a, b) => num(Math.round((a / b) * 10) / 10), per = (v, n) => num(Math.round((v / n) * 10) / 10);
      return `<p>Zadatak traži mešan spisak u zadatom redosledu, pa generička funkcija otpada. Od preostala dva, enum je brži u svim merenjima: za 100 izmešanih koraka <b>${x(s.dynamic, s.closed)} puta</b> (${per(s.closed, 100)} prema ${per(s.dynamic, 100)} ns po koraku), a uz to ne traži memoriju za svaki korak. Program sam zna sve vrste, pa mu zatvoren spisak ne smeta.</p>
        <ul><li><b>Prednost se topi</b> na 10.000 izmešanih koraka, na ${x(m.dynamic, m.closed)} puta (${per(m.closed, 10000)} prema ${per(m.dynamic, 10000)} ns). Najverovatnije procesor tada više ne pogađa granu, a promašaj košta oba rešenja.</li>
        <li><b>Gde izabrano gubi:</b> kad su svi koraci <code>plus</code>, generička funkcija je od enuma brža ${x(p.closed, p.generic)} puta, a od <code>dyn</code> ${x(p.dynamic, p.generic)} puta. Prevodilac je tu petlju pretvorio u sabiranje po dva broja odjednom.</li>
        <li><b>Generičko nije uvek najbrže:</b> kad su svi <code>najviše</code>, generička funkcija traje ${per(g.generic, N)} ns po koraku, gotovo kao <code>dyn</code> (${per(g.dynamic, N)}), a enum ${per(g.closed, N)}. U njenom asembleru je niz uslovnih premeštanja, gde svaki korak čeka prethodni.</li>
        <li><b>Kada <code>dyn</code>:</b> kad nove vrste piše neko drugi (dodaci, korisnici biblioteke), kad ih ima mnogo i velike su, ili kad korak radi nešto sporo. Tada par nanosekundi po pozivu ne znači ništa.</li></ul>`;
    },
    article: [
      ["Kako se bira", `
        <ol><li><b>Da li se tip zna dok se piše kod?</b> Ako da, generička funkcija ili <code>impl Trait</code>. Tu je većina slučajeva.</li>
        <li><b>Ako ne: da li ti znaš sve vrste?</b> Ako da, enum.</li>
        <li><b>Ako ne znaš:</b> <code>dyn Trait</code>.</li></ol>
        <p>Brzina je tek četvrto pitanje. Razlika je ovde nekoliko nanosekundi po koraku, i vidi se samo zato što je korak jedno sabiranje.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>generička</th><th>dyn</th><th>enum</th></tr></thead><tbody>
        <tr><td>nova vrsta koraka</td><td>tip i <code>impl</code>, pa još jedan spisak u <code>run_grouped</code></td><td>tip, <code>impl</code> i red u <code>parse</code></td><td>varijanta, grana i red u <code>parse</code></td></tr>
        <tr><td>nova operacija, npr. <code>describe</code></td><td>u svaki <code>impl</code></td><td>u svaki <code>impl</code></td><td>jedna nova metoda sa <code>match</code></td></tr>
        <tr><td>vrstu dodaje korisnik biblioteke</td><td>može</td><td>može</td><td>ne može</td></tr>
        <tr><td>mešan spisak po redu</td><td>ne može</td><td>može</td><td>može</td></tr>
        <tr><td>kopiranje spiska</td><td><code>derive(Clone)</code></td><td>ručno, <code>Clone</code> ne može u <code>dyn</code></td><td><code>derive(Clone)</code></td></tr>
        <tr><td>čuvanje u fajl</td><td>po vrsti</td><td>metoda u traitu, ručno</td><td>jedan <code>match</code></td></tr></tbody></table>
        <p>Prva dva reda su ukrštena: <code>dyn</code> olakšava nove <b>vrste</b>, a enum nove <b>operacije</b>. Pitaj se čega će biti više.</p>`],
      ["Iz standardne biblioteke", `
        <ul><li><b>Generički:</b> <code>Iterator::map</code>, <code>slice::sort_by</code>, <code>HashMap&lt;K, V&gt;</code>.</li>
        <li><b><code>dyn</code>:</b> <code>Box&lt;dyn Error&gt;</code>, jer grešku može da napiše bilo ko, i <code>fmt::Formatter</code>, koji piše u <code>&amp;mut dyn fmt::Write</code>.</li>
        <li><b>Enum:</b> <code>std::net::IpAddr</code> sa <code>V4</code> i <code>V6</code>. Treća vrsta adrese se ne očekuje od korisnika.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pokazivač na funkciju i <code>Box&lt;dyn Fn&gt;</code>.</b> Isti mehanizam kao <code>dyn</code>, zgodan kad korak ima samo jednu metodu. Vidi <a href="../../patterns/strategy/index.html">Strategy</a>.</li>
        <li><b>Ugnežđen tip <code>Chain&lt;Plus, Times&gt;</code>.</b> Tako rade iteratori: mešani koraci i direktni pozivi, ali ceo lanac mora da bude napisan u kodu, pa ne može iz podešavanja.</li>
        <li><b>Paket <code>enum_dispatch</code></b> sam piše <code>match</code> iz traita. Nije proban ovde.</li>
        <li><b><code>Any</code> i <code>downcast_ref</code></b>, pitanje „koji si tip“ nad <code>dyn</code>. Ako ti to treba, verovatno ti treba enum.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const table = (f, heads, rows, xs, ws, good) => {
    const m = heads.map((h, i) => label(`h${i}`, xs[i], 24, h));
    rows.forEach((r, i) => {
      const y = 36 + i * 46, on = i === f.at;
      if (i > f.at) { m.push(mark.cell(`c${i}0`, xs[0], y, ws[0], 34, r[0], { size: 13, state: "idle" })); return; }
      r.forEach((t, k) => m.push(mark.cell(`c${i}${k}`, xs[k], y, ws[k], 34, t, { size: 13, state: k === 0 ? (on ? "active" : "seen") : good(r, k) ? "found" : "compare" })));
    });
    return m;
  };
  const DY = { x: 30, y: 50, w: 190, h: 76 }, DATA = { x: 330, y: 30, w: 150, h: 46 }, VT = { x: 330, y: 120, w: 190, h: 104 }, FN = { x: 600, y: 150, w: 146, h: 46 };
  const fat = {
    label: "Šta je u Box<dyn Filter>", height: 250,
    frames: () => [
      { k: 0, say: "<code>Box&lt;Plus&gt;</code> je jedna adresa. Koja je funkcija <code>apply</code>, zna se iz tipa, pa ne mora nigde da piše." },
      { k: 1, say: "Pretvaranje u <code>Box&lt;dyn Filter&gt;</code> dodaje drugu adresu. Podatak se ne pomera; samo se uz njega pamti čiji je." },
      { k: 2, say: "Druga adresa vodi do tabele za <code>Plus</code>. Svi <code>Plus</code> filteri dele istu: ona opisuje tip, a ne vrednost." },
      { k: 3, say: "Poziv čita adresu iz tabele. A kad <code>Box</code> nestane, iz iste tabele se uzimaju <code>drop</code> i veličina, jer se drugačije ne zna koliko memorije treba vratiti." },
    ],
    draw(f) {
      const m = [...box("d", DY, f.k ? "Box<dyn Filter>" : "Box<Plus>", { lines: f.k ? ["adresa podatka", "adresa tabele"] : ["adresa podatka"], state: f.k < 2 ? "active" : "seen" }), ...box("p", DATA, "Plus(3)", { lines: ["podatak"], state: "found" }), ...wire("w", DY, DATA, { state: "active" })];
      if (f.k >= 1) m.push(...box("v", VT, "tabela za Plus", { lines: ["drop", "veličina 8", "poravnanje 8", "apply"], state: f.k === 1 ? "ghost" : "active" }));
      if (f.k >= 2) m.push(...wire("w2", DY, VT, { state: "active" }));
      if (f.k === 3) m.push(...box("f", FN, "Plus::apply", { lines: ["x + 3"], state: "found" }), ...wire("w3", VT, FN, { state: "active" }));
      return m;
    },
  };
  const copies = {
    label: "Koliko kopija jedne funkcije završi u programu", height: 260,
    frames: () => [
      { n: 1, say: "<code>run::&lt;F&gt;</code> pozvana samo sa <code>Plus</code>: u programu je jedna kopija. Nekorišćena generička funkcija ne zauzima ništa." },
      { n: 3, say: "Pozvana sa tri tipa: tri kopije. Svaka je posebno prevedena i posebno doterana." },
      { n: 3, dyn: true, say: "Sa <code>dyn</code> je kopija jedna, a po vrsti se dodaje tabela i njena <code>apply</code>. Za malu petlju je svejedno; za funkciju od hiljadu redova nije." },
      { n: 3, dyn: true, thin: true, say: "Srednji put: generički je samo tanak omotač, a posao je u običnoj funkciji. Tako rade <code>std::fs::read</code> i slične: prime <code>AsRef&lt;Path&gt;</code>, pa odmah pozovu unutrašnju sa <code>&amp;Path</code>." },
    ],
    draw(f) {
      const m = [label("a", 16, 24, "generička"), label("b", 280, 24, "dyn"), label("c", 530, 24, "tanak omotač")];
      KINDS.slice(0, f.n).forEach((k, i) => m.push(...box(`g${i}`, { x: 16, y: 36 + i * 70, w: 190, h: 60 }, `run::<${TYPE[k]}>`, { lines: ["cela funkcija"], state: f.dyn ? "seen" : "active" })));
      if (f.dyn) { m.push(...box("d", { x: 280, y: 36, w: 190, h: 60 }, "run", { lines: ["cela funkcija"], state: f.thin ? "seen" : "active" })); KINDS.forEach((k, i) => m.push(mark.cell(`t${i}`, 280, 106 + i * 46, 190, 34, `tabela ${TYPE[k]}`, { size: 13, state: "idle" }))); }
      if (f.thin) { m.push(...box("i", { x: 530, y: 36, w: 210, h: 60 }, "inner(&Path)", { lines: ["cela funkcija"], state: "active" })); ["read::<&str>", "read::<String>", "read::<PathBuf>"].forEach((t, i) => m.push(mark.cell(`o${i}`, 530, 106 + i * 46, 210, 34, t, { size: 13, state: "idle" }))); }
      return m;
    },
  };
  const CAN = [["fn apply(&self, x: i64) -> i64", "može", "ista adresa za sve"], ["fn copy(&self) -> Self", "E0038", "nepoznata veličina"], ["fn feed<T>(&self, x: T)", "E0038", "kopija po tipu T"], ["fn new() -> i64", "E0038", "nema self, ni tabele"], ["... where Self: Sized", "može", "metoda ne ide u tabelu"]];
  const compat = {
    label: "Koja metoda sme u tabelu", height: 280,
    frames: () => [
      { at: 0, say: "Obična metoda sa <code>&amp;self</code>. Svaka vrsta ima jednu adresu, i ona stane u tabelu." },
      { at: 1, say: "<code>Self</code> u povratnom tipu: pozivalac ne zna koliko mesta da ostavi za rezultat, jer vrsta nije poznata." },
      { at: 2, say: "Generička metoda nema jednu adresu nego po jednu za svaki <code>T</code>, a tabela mora da bude gotova unapred." },
      { at: 3, say: "Funkcija bez <code>self</code>: nema vrednosti iz koje bi se uzela adresa tabele, pa se ne zna čija se zove." },
      { at: 4, say: "Dodatak <code>where Self: Sized</code> kaže: ova metoda ne važi za <code>dyn</code>. Tada ostatak traita sme u tabelu, a na poznatom tipu metoda i dalje radi." },
    ],
    draw: (f) => table(f, ["metoda u traitu", "dyn", "zašto"], CAN, [16, 330, 460], [296, 112, 284], (r) => r[1] === "može"),
  };
  const OPEN = [["novu vrstu dodaje autor", "nov impl", "grana u svakom match"], ["novu vrstu dodaje korisnik", "nov impl", "ne može"], ["novu operaciju dodaje autor", "metoda u svaki impl", "jedna funkcija"], ["novu operaciju dodaje korisnik", "ne može", "jedna funkcija"]];
  const open = {
    label: "Ko šta sme da doda", height: 240,
    frames: () => [
      { at: 0, say: "Autor dodaje vrstu. Sa <code>dyn</code> je to nov <code>impl</code>. Sa enumom grana u svakom <code>match</code>, ali prevodilac nabroji gde." },
      { at: 1, say: "Korisnik biblioteke dodaje svoju vrstu. Trait je otvoren, enum nije. Ovo je najčešći razlog za <code>dyn</code>." },
      { at: 2, say: "Autor dodaje operaciju. Sada je obrnuto: trait traži izmenu svake vrste, a enum jednu funkciju." },
      { at: 3, say: "Korisnik dodaje operaciju. Nad javnim enumom napiše svoj <code>match</code>; u tuđi trait ne može da doda metodu." },
    ],
    draw: (f) => table(f, ["zahtev", "dyn Trait", "enum"], OPEN, [16, 310, 530], [276, 200, 220], (r, k) => r[k] !== "ne može"),
  };

  LC.start({
    title: "Enum, dyn or generics for dispatch", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Kako se bira funkcija za vrednosti različitih vrsta: pri prevođenju, preko tabele ili kroz match, sa merenjem.",
    input: {
      fields: [{ id: "start", label: "vrednost", size: 5 }, { id: "filters", label: "koraci", size: 46 }],
      presets: [
        { label: "Mešano, redosled je bitan", values: { start: "4", filters: "plus 3, puta 2, najviše 20, plus 1" } },
        { label: "Svi iste vrste", values: { start: "10", filters: "plus 3, plus 5, plus 2" } },
        { label: "Ograničenje na početku", values: { start: "50", filters: "najviše 10, puta 3, plus 4" } },
        { label: "Razvrstavanje slučajno ne smeta", values: { start: "2", filters: "plus 1, puta 4" } },
        { label: "Jedan korak", values: { start: "7", filters: "puta 6" } },
      ],
      parse({ start, filters }) {
        if (!/^\s*\d{1,3}\s*$/.test(start)) throw new Error("Vrednost je ceo broj od 0 do 999.");
        const all = filters.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^(plus|puta|najvi[šs]e)\s+(\d{1,3})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši plus, puta ili najviše i broj do 999, na primer „plus 3“.`);
          const kind = hit[1] === "najvise" ? "najviše" : hit[1], n = Number(hit[2]);
          if (kind === "puta" && n > 9) throw new Error("Za prikaz se množi najviše sa 9.");
          return { kind, n };
        });
        if (!all.length || all.length > 5) throw new Error("Za prikaz: od 1 do 5 koraka.");
        return { start: Number(start), filters: all };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { start: int(100), filters: Array.from({ length: 1 + int(5) }, () => { const kind = KINDS[int(3)]; return { kind, n: kind === "puta" ? int(10) : int(200) }; }) };
      },
      // Generičko rešenje zaista razvrstava korake po vrsti, pa se od njega taj broj i traži.
      valid({ start, filters }, answer, scene) {
        const rank = { plus: 0, puta: 1, "najviše": 2 }, list = scene.id === "genericka" ? [...filters].sort((a, b) => rank[a.kind] - rank[b.kind]) : filters;
        let x = start;
        for (const { kind, n } of list) x = { plus: x + n, puta: x * n, "najviše": x < n ? x : n }[kind];
        return answer === String(x);
      },
    },
    scenes: [task, generic, dynamic, closed],
    compare,
    deep: {
      title: "Enum, dyn or generics for dispatch, dublje",
      figures: { "Struktura": fat, "Koliko koda nastane": copies, "Koji trait sme u dyn": compat, "Otvoreno i zatvoreno": open },
      article: [
        ["Problem", `
          <p>Jedno mesto u kodu treba da radi sa više vrsta vrednosti. U mnogim jezicima za to postoji jedan odgovor, interfejs, i svaki poziv preko njega ide kroz tabelu. Rust traži da izabereš, a pogrešan izbor se obično ne vidi odmah: generički potpisi se rašire kroz ceo program, ili se <code>Box&lt;dyn …&gt;</code> pojavi tamo gde su vrste samo tri.</p>`],
        ["Rešenje", `
          <p>Pitanje nije „šta je brže“, nego <b>kada se vrsta saznaje i ko sme da je doda</b>. Tip poznat dok se piše kod vodi do generičke funkcije. Vrsta iz podataka, a spisak vrsta tvoj, vodi do enuma. Vrsta iz podataka, a spisak otvoren, vodi do <code>dyn</code>.</p>`],
        ["Analogija", `
          <p>Tri načina da majstor zna šta da radi sa delom na traci. Posebna traka za svaku vrstu dela: najbrže, ali delovi ne smeju da se mešaju. Boja na delu, i majstor koji zna tri boje napamet: mešaju se slobodno, a za četvrtu boju treba ga obučiti. Uputstvo zakačeno uz svaki deo: majstor radi i ono što nikad nije video, ali svaki put mora da čita.</p>`],
        ["Struktura", `
          <ul><li><b>Generička funkcija</b>: vrsta je u tipu <code>F</code>, i u prevedenom programu je više nema.</li>
          <li><b><code>dyn Trait</code></b>: vrsta je u adresi tabele, uz svaki pokazivač.</li>
          <li><b>Enum</b>: vrsta je u oznaci, uz svaku vrednost.</li></ul>
          <p>Raspored tabele na slici je pojednostavljen: jezik ga ne propisuje, pa na njega ne sme da se oslanja nijedan program. Da su adrese dve, proverava test <code>sizes</code>.</p>`],
        ["Koliko koda nastane", `
          <p>Svaka kopija generičke funkcije se prevodi posebno, pa utiče i na trajanje prevođenja i na veličinu programa. Tanak omotač izgleda ovako:</p>
          <pre><code>pub fn load&lt;P: AsRef&lt;Path&gt;&gt;(path: P) -&gt; io::Result&lt;Config&gt; {
    fn inner(path: &amp;Path) -&gt; io::Result&lt;Config&gt; {
        …                       // sav posao, jedna kopija
    }
    inner(path.as_ref())        // jedini red koji se umnožava
}</code></pre>`],
        ["Koji trait sme u dyn", `
          <p>Pravila su u <a href="https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility" target="_blank" rel="noopener">referenci jezika</a>, a svode se na jedno: za svaku metodu mora da postoji tačno jedna adresa po vrsti, koja može da se pozove a da se vrsta ne zna. Zato <code>Clone</code> ne može u <code>dyn</code>. Uobičajen izlaz je metoda <code>fn boxed_clone(&amp;self) -&gt; Box&lt;dyn Filter&gt;</code>, kao na stranici <a href="../../patterns/prototype/index.html">Prototype</a>.</p>`],
        ["Otvoreno i zatvoreno", `
          <p>Trait je otvoren za vrste i zatvoren za operacije, a enum obrnuto. Ko napravi pogrešan izbor, oseti ga pri trećoj izmeni: ili se ista metoda dodaje u dvadeset <code>impl</code> blokova, ili se ista grana dodaje u dvadeset <code>match</code> izraza. <a href="../../patterns/visitor/index.html">Visitor</a> je pokušaj da se traitu doda ono što enum ima sam po sebi.</p>`],
        ["Kad se primenjuje", `
          <ul><li><b>Enum:</b> stanja, naredbe, poruke, koraci koje program sam definiše.</li>
          <li><b><code>dyn</code>:</b> dodaci, rukovaoci događajima, zamena prave baze lažnom u testu kad se bira dok program radi.</li>
          <li><b>Generički:</b> strukture podataka, algoritmi, omotači oko <code>Read</code> i <code>Write</code>.</li></ul>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši prvo sa konkretnim tipom. Jedna vrsta ne traži nijedno od tri.</li>
          <li>Kad stigne druga vrsta, pogledaj odakle dolazi: iz koda ili iz podataka.</li>
          <li>Iz podataka: napravi enum, i neka <code>parse</code> vraća njega.</li>
          <li>Ako enum postane smetnja zbog tuđih vrsta, izvuci trait iz njegovih metoda. Pozivi <code>filter.apply(x)</code> ostaju isti, pa je prelaz mehanički.</li>
          <li>Pre zamene „zbog brzine“ izmeri na svojim podacima. Merenje na ovoj stranici pokazuje da redosled zavisi i od toga šta je u spisku.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Enum, za:</b> vrednosti su u samom nizu, a zaboravljena grana se ne prevodi.</li>
          <li><b>Enum, protiv:</b> mala varijanta zauzima koliko i najveća, a sva tela su u jednom fajlu.</li>
          <li><b><code>dyn</code>, za:</b> potpisi ostaju kratki, a petlja ne zna i ne mora da zna za nove vrste.</li>
          <li><b><code>dyn</code>, protiv:</b> dodaci kao <code>+ Send + 'a</code> moraju da se pišu rukom, a <code>Clone</code>, <code>PartialEq</code> i slično otpadaju.</li>
          <li><b>Generički, protiv:</b> parametar <code>F</code> se prenosi na svaku strukturu i funkciju koja drži takvu vrednost.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../patterns/strategy/index.html"><b>Strategy</b></a> i <a href="../../patterns/command/index.html"><b>Command</b></a>: obrasci u kojima se ovaj izbor najčešće pravi.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match</b></a>: zašto enum bez grane <code>_</code>.</li>
          <li><a href="../arena_indices/index.html"><b>Arena indices</b></a>: i tamo podaci stoje u jednom nizu umesto iza pokazivača.</li>
          <li><a href="../../concepts/enum.html"><b>enum</b></a> i <a href="../../concepts/match.html"><b>match</b></a>: osnove.</li><li><a href="../../architecture/microkernel/index.html"><b>Microkernel and plugins</b></a>: dyn kad spisak dodataka nije poznat unapred, enum kad jeste.</li><li><a href="../dyn_compatible/index.html"><b>Dyn-compatible trait</b></a>: šta uraditi kad <code>dyn</code> odbije trait (E0038).</li><li><a href="../return_impl_trait/index.html"><b>impl Trait instead of Box&lt;dyn Iterator&gt;</b></a>: isti izbor kad funkcija vraća lanac iteratora.</li><li><a href="../enum_not_any/index.html"><b>Enum instead of Any</b></a>: treći način za mešan spisak, <code>dyn Any</code>, i zašto novu vrstu tiho preskoči.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/keyword.dyn.html" target="_blank" rel="noopener">dyn</a>, <a href="https://doc.rust-lang.org/reference/types/trait-object.html" target="_blank" rel="noopener">Trait objects</a>, <a href="https://doc.rust-lang.org/book/ch10-01-syntax.html#performance-of-code-using-generics" target="_blank" rel="noopener">Performance of Code Using Generics</a> i <a href="https://doc.rust-lang.org/error_codes/E0038.html" target="_blank" rel="noopener">E0038</a>.</p>`],
      ],
    },
  });
})();
