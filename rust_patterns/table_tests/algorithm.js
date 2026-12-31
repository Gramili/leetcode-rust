// Table-driven tests: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });

  // Isti slučajevi kao CASES u src/. `got` iz unosa je broj, null (None) ili "panika".
  const CASES = [
    { name: "samo minuti", fn: "minutes_only", text: "45m", want: 45 },
    { name: "sati i minuti", fn: "hours_and_minutes", text: "1h30m", want: 90 },
    { name: "prazan tekst", fn: "empty_text", text: "", want: null },
    { name: "bez jedinice", fn: "no_unit", text: "90", want: null },
    { name: "obrnut red", fn: "wrong_order", text: "30m1h", want: null },
    { name: "samo sati", fn: "hours_only", text: "2h", want: 120 },
  ];
  const N = CASES.length, PANIC = "panika";
  const opt = (v) => (v === PANIC ? PANIC : v === null ? "None" : `Some(${v})`);
  const quoted = (t) => `"${t}"`;
  const wrong = (got, i) => got[i] !== CASES[i].want;
  const badOf = (got) => CASES.map((_, i) => i).filter((i) => wrong(got, i));
  const passed = `prolazi: ${N} od ${N}`;
  /** Zašto se jedan slučaj ne slaže, rečima. */
  const why = (got, i) => {
    const c = CASES[i], t = code(quoted(c.text));
    if (got[i] === PANIC) return `za ${t} funkcija nije ni vratila odgovor, nego je pala`;
    if (c.want === null) return `${t} treba odbiti, a stiglo je ${code(opt(got[i]))}`;
    if (got[i] === null) return `${t} je ispravan tekst, a odbijen je`;
    return `za ${t} je stiglo ${code(opt(got[i]))}, a treba ${code(opt(c.want))}`;
  };

  // ---------- zajednički crtež ----------
  const H = 360, RX = 432, RW = 312, rowY = (i) => 42 + i * 40;
  /** Levo slučajevi sa dobijenom vrednošću; desnu stranu crta svaka scena sama. `done`: koliko ih je probano. */
  const rows = (f, { got }, first, head) => {
    const m = [label("h0", 16, 28, head), label("h1", 160, 28, "tekst"), label("h2", 232, 28, "treba"), label("h3", 326, 28, "vraćeno")];
    CASES.forEach((c, i) => {
      const y = rowY(i), on = f.at === i, seen = i < f.done, off = f.stopped && !seen;
      const base = f.maybe?.includes(i) ? "compare" : on ? "active" : off ? "ghost" : seen ? "seen" : "idle";
      m.push(mark.cell(`n${i}`, 16, y, 138, 32, first(c, i), { size: 12, state: base }), mark.cell(`t${i}`, 160, y, 66, 32, quoted(c.text), { size: 12, state: base }), mark.cell(`w${i}`, 232, y, 88, 32, opt(c.want), { size: 12, state: base }));
      m.push(mark.cell(`g${i}`, 326, y, 82, 32, seen ? opt(got[i]) : "", { size: 12, state: seen ? (wrong(got, i) ? "compare" : "found") : off ? "ghost" : "idle" }));
    });
    return m;
  };
  const bottom = (o) => (o ? box("out", { x: 16, y: 292, w: 728, h: 56 }, o[0], { size: 15, lines: [o[1]], state: o[2] }) : []);

  // ---------- 0. zadatak ----------
  const QUESTIONS = ["Koji je slučaj?", "Šta je vraćeno, a šta treba?", "Da li je to jedini?"];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šest primera za jednu funkciju", height: H,
    lead: "Funkcija <code>minutes</code> čita trajanje: <code>1h30m</code> je 90 minuta, a tekst koji ne razume odbija sa <code>None</code>. Proverava se na šest primera. U poljima iznad piše šta je ovo izdanje funkcije vratilo za svaki od njih: broj, crtica za <code>None</code>, ili <code>panika</code>.",
    article: [
      ["Šta se tačno traži", `
        <p>Tri teksta su ispravna i imaju tačan broj minuta. Tri treba odbiti: prazan, broj bez jedinice i obrnut red. Test treba da prođe samo ako se svih šest slaže.</p>
        <p>To zna svako od rešenja koja slede. Razlikuju se po tome šta pročita onaj kome test <b>padne</b>.</p>`],
      ["Odakle vrednosti u početnom primeru", `
        <p>Izdanje deli tekst na slovu <code>h</code>, a sa ostatka skida <code>m</code> ako ga ima:</p>
        <pre><code>let (hours, rest) = text.split_once('h').unwrap_or(("0", text));
let rest = rest.trim_end_matches('m');
Some(hours.parse::&lt;u32&gt;().ok()? * 60 + rest.parse::&lt;u32&gt;().ok()?)</code></pre>
        <p>Tu su dva nezavisna kvara. <code>trim_end_matches</code> ne traži da <code>m</code> postoji, pa <code>90</code> prođe. A kod <code>2h</code> je ostatak prazan i ne čita se kao broj, pa se odbije ispravan tekst. I ostali primeri iz spiska su stvarna izdanja iste funkcije; test <code>versions</code> ih pušta i poredi sa slikom.</p>`],
      ["Tri pitanja", `
        <p>Ko popravlja funkciju, od testa traži: koji ulaz, šta je dobijeno naspram očekivanog, i ima li još neslaganja. Treće se često zaboravi, a menja način na koji se kvar traži: jedan pogrešan primer liči na izuzetak, a dva pokazuju u kom delu funkcije treba gledati.</p>`],
    ],
    frames({ got }) {
      const bad = badOf(got), f = [{ done: 0, say: `Šest primera, i za svaki se unapred zna šta treba da se vrati.` }];
      let first = true;
      CASES.forEach((c, i) => {
        let say = `${code(quoted(c.text))}: ${c.want === null ? "odbijeno, kako i treba" : `${c.want} minuta, tačno`}.`;
        if (wrong(got, i)) { say = `Ne slaže se: ${why(got, i)}.${first ? " Ovo test mora da prijavi." : ""}`; first = false; }
        f.push({ done: i + 1, at: i, say });
      });
      if (!bad.length) {
        f.push({ done: N, answer: passed, out: [passed, "test koji prolazi ne mora ništa da objašnjava", "found"], say: `Sve se slaže. Dok je tako, svejedno je kako je test napisan. Razlika se vidi tek na izdanju sa kvarom.` });
        return f;
      }
      const b = bad[0], c = CASES[b], answer = `ne slaže se: ${bad.length}`;
      const q = [`${quoted(c.text)}, ${c.name}`, `${opt(got[b])}, a treba ${opt(c.want)}`, bad.length > 1 ? `ne, ima ih ${bad.length}` : "jeste, ostali se slažu"];
      f.push({ done: N, maybe: [b], q: q.slice(0, 2), say: `Prvo što treba pročitati iz pada: <b>koji</b> je slučaj, i šta je vraćeno. Bez toga se test pušta ponovo, sa dodatim ispisom.` });
      f.push({ done: N, maybe: bad, q, answer, out: [answer, "izveštaj treba da odgovori na sva tri pitanja", "compare"], say: bad.length > 1 ? `Treće pitanje je ima li još. Ovde se ne slaže slučajeva: ${code(bad.length)}, i svi su potrebni da se vidi gde je kvar.` : `Treće pitanje je ima li još. Ovde nema, ali i to je podatak: ostalih pet primera radi.` });
      return f;
    },
    draw(f, input) {
      const m = [...rows(f, input, (c) => c.name, "slučaj"), label("r", RX, 28, "šta treba saznati")];
      QUESTIONS.forEach((t, i) => m.push(...box(`q${i}`, { x: RX, y: 42 + i * 80, w: RW, h: 72 }, t, { lines: [f.q?.[i] ?? "…"], state: f.q?.[i] ? "active" : "idle" })));
      return [...m, ...bottom(f.out)];
    },
  };

  // ---------- 1. gola petlja ----------
  const ROW = (c) => `(${quoted(c.text)}, ${opt(c.want)}),`;
  const ASSERT = "assert_eq!(minutes(text), want);", AB = { x: RX, y: 42, w: RW, h: 56 };
  const bare = {
    id: "petlja", tab: "1. Gola petlja", name: "Petlja sa assert_eq!", file: "bare_loop", title: "Jedan red u poruci za šest slučajeva", height: H,
    lead: "Slučajevi su u spisku, a petlja svaki proveri istim <code>assert_eq!</code>. Novi slučaj je jedan red. Kad se neki ne slaže, test stane na njemu, a poruka ne kaže na kome.",
    pro: "Najmanje koda, i novi slučaj je jedan red", con: "Staje na prvom neslaganju, a poruka ne kaže koji je slučaj",
    article: [
      ["Kako se do ovoga stigne", `
        <p>Prvi test obično ima šest <code>assert_eq!</code> jedan ispod drugog. To se ponavlja, pa ih neko skupi u petlju. Usput se nešto izgubi, i to se lako previdi. Šest provera je stajalo u šest redova, i broj reda u poruci je govorio koja je pala. Petlja ima jednu proveru, pa je broj reda uvek isti: 18.</p>`],
      ["Šta poruka ipak kaže", `
        <pre><code>panicked at bare_loop.rs:18:9:
assertion \`left == right\` failed
  left: Some(90)
 right: None</code></pre>
        <p>Dobijena i očekivana vrednost su tu, a ulaza nema. Kad je očekivano <code>Some(90)</code>, slučaj može da se pogodi, jer je takav samo jedan. Kad je očekivano <code>None</code>, dolaze u obzir tri. Što više primera proverava odbijanje, to je poruka manje korisna.</p>`],
      ["Zašto se staje na prvom", `
        <p><code>assert_eq!</code> pri neslaganju podiže paniku, a panika napušta celu funkciju, pa i petlju. Slučajevi ispod se ne probaju. Drugi kvar se vidi tek pošto je prvi popravljen i test pušten ponovo.</p>`],
      ["Najmanja popravka", `
        <p><code>assert_eq!(minutes(text), want, "{text:?}")</code>. Tekst iza vrednosti se ispiše uz poruku, i prvo pitanje je rešeno jednim dodatkom. Za kratku tabelu je to često dovoljno. Zaustavljanje na prvom ostaje.</p>`],
    ],
    frames({ got }) {
      const f = [{ done: 0, hl: ["for &(text, want) in CASES {"], say: `Petlja uzima slučaj po slučaj. Desno je jedini ${code("assert_eq!")} u testu, i kroz njega prolaze svi.` }], bad = badOf(got);
      for (let i = 0; i < N; i++) {
        if (!wrong(got, i)) { f.push({ done: i + 1, at: i, hl: [ROW(CASES[i])], say: `Krug ${i + 1}: ${code(opt(got[i]))}, slaže se.` }); continue; }
        const panic = got[i] === PANIC, same = panic ? CASES.map((_, k) => k) : CASES.flatMap((c, k) => (c.want === CASES[i].want ? [k] : []));
        const msg = panic ? ["poruka iz same funkcije", "o slučaju ne kaže ništa"] : ["assertion `left == right` failed", `left: ${opt(got[i])}`, `right: ${opt(CASES[i].want)}`];
        const answer = `prijavljeno: 1 od ${bad.length}`, rest = N - i - 1;
        f.push({ done: i + 1, at: i, msg, hl: [panic ? "minutes(text)" : ASSERT], say: panic ? `Krug ${i + 1}: funkcija je pala pre nego što je ${code("assert_eq!")} dobio šta da poredi. Test pada sa njenom porukom.` : `Krug ${i + 1}: vrednosti se ne slažu, i ${code("assert_eq!")} podiže paniku. U poruci su obe vrednosti, a teksta nema.` });
        f.push({ done: i + 1, stopped: true, msg, maybe: same, hl: ["for &(text, want) in CASES {"], say: panic ? `Ko čita poruku ne zna do kog se kruga stiglo. Mogućih slučajeva: ${code(N)}.` : same.length > 1 ? `Broj reda je isti za sve krugove. A ${code(opt(CASES[i].want))} treba da vrati više slučajeva, ukupno ${code(same.length)}. Iz poruke se ne vidi koji je od njih pao.` : `Broj reda je isti za sve krugove. Ovaj put se slučaj može pogoditi, jer jedini očekuje ${code(opt(CASES[i].want))}.` });
        f.push({ done: i + 1, stopped: true, msg, answer, hl: [ASSERT], out: [answer, rest ? `neprobanih slučajeva: ${rest}` : "poslednji krug, pa su probani svi", "compare"], say: rest ? `Panika je prekinula petlju. Neprobanih slučajeva: ${code(rest)}. ${bad.length > 1 ? "Među njima ima još neslaganja, i za njih se saznaje tek posle prve popravke." : "Ostali bi prošli, ali se iz ovog ispisa to ne može znati."}` : `Petlja je stigla do kraja, pa je ovo jedino neslaganje. Iz poruke se to ne vidi: ona izgleda isto i kad ispod ima još slučajeva.` });
        return f;
      }
      f.push({ done: N, answer: passed, hl: [ASSERT], out: [passed, "test result: ok", "found"], say: `Svih šest krugova je prošlo. Za ispravnu funkciju ovaj test nema nijednu manu.` });
      return f;
    },
    draw(f, input) {
      const m = [...rows(f, input, (c, i) => `krug ${i + 1}`, "bez naziva"), label("r", RX, 28, "jedina provera u testu")], failed = !!f.msg;
      m.push(...box("a", AB, ASSERT, { size: 13, lines: ["red 18, u svakom krugu"], state: failed ? "compare" : f.at != null ? "active" : "idle" }));
      if (f.at != null) m.push(mark.link("in", 410, rowY(f.at) + 16, 429, 70, { arrow: true, state: "active" }));
      m.push(...(f.msg ? box("msg", { x: RX, y: 138, w: RW, h: 96 }, f.msg[0], { size: 13, lines: f.msg.slice(1), state: "compare" }) : [mark.cell("msg", RX, 138, RW, 96, "poruke nema", { size: 13, state: "ghost" })]));
      return [...m, ...bottom(f.out)];
    },
  };

  // ---------- 2. poseban test po slučaju ----------
  const each = {
    id: "posebni", tab: "2. Test po slučaju", name: "Poseban test za svaki slučaj", file: "one_each", title: "Svaki slučaj ima svoje ime i svoj ishod", height: H,
    lead: "Šest funkcija sa <code>#[test]</code>, po jedna za svaki primer. Ime funkcije je naziv slučaja, a okvir za testove pusti sve i ispiše ishod svake.",
    pro: "Svi ishodi se vide, i panika u jednom ne dira ostale", con: "Pet redova za svaki nov slučaj, a razlikuju se samo tekst i broj",
    article: [
      ["Šta se dobija bez ijednog reda", `
        <p>Pokretanje svih, ime uz svaki ishod i zbir na kraju: sve to radi <code>cargo test</code>. Panika u jednom testu se uhvati, pa ostali idu dalje. I jedan slučaj može da se pusti sam: <code>cargo test no_unit</code>. Test <code>real_test_programs</code> prevodi ovaj fajl sa <code>rustc --test</code> i proverava zbir <code>4 passed; 2 failed</code> i filtriranje po imenu.</p>`],
      ["Šta košta", `
        <p>Za jedan slučaj treba <code>#[test]</code>, potpis, provera, zagrada i prazan red. Od toga su samo tekst i očekivana vrednost novi. Kad se <code>minutes</code> promeni, na primer da vraća <code>Result</code>, menja se svih šest provera.</p>
        <p>Teže od kucanja je čitanje: da li je pokriven slučaj „sati bez minuta“? U tabeli se to vidi jednim pogledom niz kolonu. Ovde se čitaju imena funkcija raštrkana po ekranu.</p>`],
      ["Kad je ovo pravi izbor", `
        <p>Kad slučajevi nisu istog oblika: jedan traži fajl, drugi zaustavljen sat, treći proverava tekst greške. Tada zajedničkog tela nema, i svaki test treba da priča svoju priču. O tome je odeljak „Kad su posebni testovi bolji“ u tabu Dublje.</p>`],
      ["Redosled u ispisu", `
        <p>Testovi se podrazumevano izvršavaju na više niti, pa pravi ispis ne mora da ide redom iz fajla. Na slici je redosled iz fajla, zbog poređenja sa ostalim rešenjima. Zato ni testovi ne smeju da računaju na to koji je pre kog završen.</p>`],
    ],
    frames({ got }) {
      const bad = badOf(got), f = [{ done: 0, hl: ["type Minutes = fn(&str) -> Option<u32>;"], say: `Petlje nema. Šest funkcija, i svaka zna samo za svoj primer.` }];
      let first = true;
      CASES.forEach((c, i) => {
        let say = `${code(c.fn)}: prošao.`;
        if (wrong(got, i)) { say = `${code(c.fn)}: pao, jer ${why(got, i)}.${first ? " Pala je samo ova funkcija. Sledeća počinje kao da se ništa nije desilo." : ""}`; first = false; }
        f.push({ done: i + 1, at: i, hl: [`pub fn ${c.fn}(`, `assert_eq!(minutes(${quoted(c.text)}), ${opt(c.want)});`], say });
      });
      const answer = bad.length ? `prijavljeno: ${bad.length} od ${bad.length}` : passed;
      f.push({ done: N, answer, hl: [`pub fn ${CASES[bad[0] ?? 0].fn}(`], out: [answer, `${N - bad.length} passed; ${bad.length} failed`, bad.length ? "compare" : "found"],
        say: bad.length ? `Vidi se svako neslaganje, po imenu, i svaki slučaj koji radi. Cena je u kodu: šest puta isti potpis i ista provera.` : `Sve je prošlo. Ispis ima šest redova umesto jednog, a u fajlu je šest puta isti potpis.` });
      return f;
    },
    draw(f, input) {
      const m = [...rows(f, input, (c) => c.fn, "funkcija"), label("r", RX, 28, "ispis")];
      CASES.forEach((c, i) => { const seen = i < f.done, w = wrong(input.got, i); m.push(mark.cell(`o${i}`, RX, rowY(i), RW, 32, seen ? `test ${c.fn} ... ${w ? "FAILED" : "ok"}` : "", { size: 12, state: seen ? (w ? "compare" : "found") : "idle" })); });
      return [...m, ...bottom(f.out)];
    },
  };

  // ---------- 3. tabela ----------
  const PUSH = 'failed.push(format!("{name}: {why}"));', FINAL = 'assert!(failed.is_empty(), "palo: {}\\n{list}", failed.len());';
  const table = {
    id: "tabela", tab: "3. Tabela sa nazivom", name: "Tabela sa nazivom i spiskom neslaganja", file: "named_table", title: "Prođi sve, pa padni jednom", height: H, best: true,
    lead: "Svaki red tabele ima i naziv. Neslaganje se zapiše u spisak, a petlja ide dalje. Test pada tek na kraju, sa svim zapisanim slučajevima u jednoj poruci.",
    pro: "Nov slučaj je jedan red, a poruka nabroji svako neslaganje sa nazivom", con: "Panika u proverenoj funkciji prekine tabelu i odnese spisak",
    article: [
      ["Ideja", `
        <p>Tabela kaže <b>šta</b> se proverava, a petlja <b>kako</b>. Zato se u petlju isplati uložiti malo više truda: dobra poruka se napiše jednom, a važi za svaki red, i za one koji će tek biti dodati.</p>
        <p>Poruka za početni primer, kakvu proverava test <code>page_example</code>:</p>
        <pre><code>palo: 2
bez jedinice: "90" je Some(90), treba None
samo sati: "2h" je None, treba Some(120)</code></pre>`],
      ["Zašto spisak, a ne assert u petlji", `
        <p><code>assert!</code> prekida, a <code>push</code> ne. Neslaganje je ovde podatak kao i svaki drugi, i odluka da test padne donosi se jednom, kad su svi podaci tu. Isti prelaz sa prve greške na sve greške, za obrazac koji popunjava čovek, je na strani <a href="../collect_errors/index.html">Collect all errors</a>.</p>`],
      ["Čemu naziv kad postoji ulaz", `
        <p>Ulaz kaže šta je poslato, a naziv <b>zašto</b> je taj red tu. <code>"90"</code> samo po sebi ne govori da treba da bude odbijeno, i neko bi mogao da „popravi“ test tako što promeni očekivanu vrednost. „bez jedinice“ to objašnjava. Naziv koji ponavlja ulaz, na primer „devedeset“, ne pomaže.</p>`],
      ["Zašto torka, a ne struct", `
        <p><code>Case</code> je ovde drugo ime za torku. Struktura sa imenovanim poljima se čita lakše, ali <code>rustfmt</code> njen literal raspiše u pet redova, pa šest slučajeva zauzme trideset i ne vidi se više kao tabela. Za tri polja torka je dovoljna. Od četvrtog polja, ili kad su dva polja istog tipa jedno do drugog, struktura vredi tog prostora.</p>`],
      ["Zamka: panika", `
        <p>Ako <code>minutes</code> ne vrati pogrešnu vrednost nego padne, petlja se prekida kao i kod prvog rešenja, a spisak nestane zajedno sa njom. U primeru „Panika na praznom“ se tako izgubi neslaganje koje je već bilo zapisano. To je jedino mesto gde su posebni testovi jasno bolji za ovu funkciju. Dva izlaza su u tabu Dublje.</p>`],
      ["Zamka: prazna tabela", `
        <p>Petlja nad praznim spiskom ne nađe nijedno neslaganje, i test prođe. Kad je tabela upisana u kod, to se teško desi. Kad se slučajevi čitaju iz fajla ili filtriraju, dodaj i <code>assert!(!cases.is_empty())</code>.</p>`],
    ],
    frames({ got }) {
      const bad = badOf(got), list = [], f = [{ done: 0, list: [], hl: ["let mut failed = Vec::new();"], say: `Spisak neslaganja je prazan. Dok petlja traje, u njega se samo dodaje.` }];
      for (let i = 0; i < N; i++) {
        const c = CASES[i], row = `(${quoted(c.name)}, ${quoted(c.text)}, ${opt(c.want)}),`;
        if (got[i] === PANIC) {
          const answer = `prijavljeno: 1 od ${bad.length}`, lost = list.length;
          f.push({ done: i + 1, at: i, list: [...list], hl: ["let got = minutes(text);"], say: `${c.name}: funkcija je pala. Do poređenja se nije ni stiglo, i panika sada napušta i petlju i test.` });
          f.push({ done: i + 1, stopped: true, lost: true, list: [...list], answer, hl: [FINAL], out: [answer, "u poruci je samo panika, bez naziva slučaja", "compare"],
            say: `Do poslednjeg reda se nije stiglo, pa spisak niko ne ispiše. ${lost ? `Zapisanih neslaganja koja su nestala: ${code(lost)}. ` : ""}Poruka je ona iz same funkcije. Posebni testovi bi ovde prijavili sve.` });
          return f;
        }
        if (!wrong(got, i)) { f.push({ done: i + 1, at: i, list: [...list], hl: [row], say: `${c.name}: ${code(opt(got[i]))}, slaže se. Ništa se ne zapisuje.` }); continue; }
        list.push(i);
        f.push({ done: i + 1, at: i, list: [...list], hl: ["if got != want {", PUSH], say: `${c.name}: ${why(got, i)}. ${list.length === 1 ? "Ide u spisak sa nazivom, tekstom i obe vrednosti, a petlja <b>ne staje</b>." : "I to ide u spisak."}` });
      }
      const answer = list.length ? `prijavljeno: ${list.length} od ${list.length}` : passed;
      f.push({ done: N, list: [...list], answer, hl: [FINAL], out: [answer, list.length ? "jedan test pada, sa celim spiskom u poruci" : "spisak je prazan", list.length ? "compare" : "found"],
        say: list.length ? `Tek sada test pada, i u poruci je ceo spisak. ${list.length > 1 ? "Gola petlja bi stala na prvom i ne bi ga imenovala." : "I kad je neslaganje jedno, zna se da su ostali probani i da se slažu."}` : `Spisak je prazan, i ${code("assert!")} prolazi. Naziv i poruka su napisani za dan kada neće proći.` });
      return f;
    },
    draw(f, { got }) {
      const m = [...rows(f, { got }, (c) => c.name, "naziv"), label("r", RX, 28, f.lost ? "failed: nestaje sa panikom" : "failed")];
      if (!f.list.length) m.push(mark.cell("empty", RX, rowY(0), RW, 34, "prazan", { size: 12, state: "ghost" }));
      f.list.forEach((i, k) => {
        const c = CASES[i], y = rowY(k);
        m.push(mark.cell(`f${i}`, RX, y, RW, 36, "", { state: f.lost ? "ghost" : f.at === i ? "active" : "compare" }), mark.text(`f${i}a`, RX + 10, y + 15, c.name, { size: 12 }), mark.text(`f${i}b`, RX + 10, y + 30, `${quoted(c.text)} je ${opt(got[i])}, treba ${opt(c.want)}`, { size: 12 }));
      });
      return [...m, ...bottom(f.out)];
    },
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: tabela sa nazivom i spiskom neslaganja",
    verdict: () => `<p>Svih šest slučajeva ima isti oblik: tekst uđe, <code>Option&lt;u32&gt;</code> izađe. Zato imaju jedno telo i jednu tabelu. Od gole petlje se izabrano razlikuje za nekoliko redova, a oni se pišu jednom: naziv u svakom redu, i spisak umesto prekida.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad proverena funkcija padne. Panika prekine petlju, a sa njom nestane i ono što je već zapisano. Posebni testovi tada prijave sve.</li>
      <li><b>I gde još:</b> kad treba pustiti samo jedan slučaj. <code>cargo test no_unit</code> radi za posebnu funkciju. Tabela je za <code>cargo test</code> jedan test, pa se ostali redovi privremeno stave pod komentar.</li>
      <li><b>Kad slučajevi nisu istog oblika,</b> posebni testovi su bolji i bez ijedne panike. Čim petlja dobije prvi <code>if</code> zbog jednog reda, taj red treba da izađe iz tabele.</li>
      <li><b>Za dva ili tri slučaja</b> tabela je višak. Dva <code>assert_eq!</code> jedan ispod drugog su kraća, i broj reda kaže koji je pao.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Ista izdanja funkcije, tri izveštaja", `
        <table><thead><tr><th>izdanje</th><th>gola petlja</th><th>test po slučaju</th><th>tabela sa nazivom</th></tr></thead><tbody>
        <tr><td>dva kvara (<code>90</code> i <code>2h</code>)</td><td>1 od 2, a mogla su biti tri slučaja</td><td>2 od 2</td><td>2 od 2</td></tr>
        <tr><td>samo <code>90</code></td><td>1 od 1, i opet tri moguća slučaja</td><td>1 od 1</td><td>1 od 1</td></tr>
        <tr><td>panika na praznom tekstu, uz jedno neslaganje pre nje</td><td>1 od 2: neslaganje</td><td>2 od 2</td><td>1 od 2: samo panika</td></tr>
        <tr><td>ispravno</td><td>prolazi</td><td>prolazi</td><td>prolazi</td></tr></tbody></table>
        <p>Treći red je zanimljiv: gola petlja stane <b>pre</b> panike i prijavi neslaganje, a tabela ga zapiše, pa izgubi. Test <code>all_outcomes</code> prolazi kroz svih 729 rasporeda tačnog, pogrešnog i panike, i potvrđuje pravilo za svako rešenje.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>gola petlja</th><th>test po slučaju</th><th>tabela sa nazivom</th></tr></thead><tbody>
        <tr><td>nov slučaj</td><td>1 red</td><td>5 redova, sa <code>#[test]</code> i praznim</td><td>1 red</td></tr>
        <tr><td><code>minutes</code> vraća <code>Result</code></td><td>tabela i jedna provera</td><td>svih šest provera</td><td>tabela i jedna provera</td></tr>
        <tr><td>poruka treba da pokaže i dužinu teksta</td><td>jedno mesto</td><td>šest mesta, ili zajednička pomoćna funkcija</td><td>jedno mesto</td></tr>
        <tr><td>jedan slučaj traži pripremljen fajl</td><td>ne ide u tabelu</td><td>samo ta funkcija</td><td>ne ide u tabelu</td></tr>
        <tr><td>pustiti samo jedan slučaj</td><td>komentar na ostalima</td><td><code>cargo test no_unit</code></td><td>komentar na ostalima</td></tr></tbody></table>`],
      ["Odakle naziv", `
        <p>Pod imenom <i>table driven tests</i> ovaj način je najpoznatiji iz jezika Go, i na njegovom wikiju ima svoju stranicu. Tamo <code>t.Errorf</code> zabeleži neslaganje i test ide dalje. Rust u standardnoj biblioteci nema takav poziv: <code>assert!</code> uvek prekida, pa spisak <code>failed</code> radi ono što tamo radi <code>t.Errorf</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Makro koji od reda pravi test.</b> <code>no_unit: "90" =&gt; None;</code> se raspiše u posebnu funkciju sa <code>#[test]</code>. Tako se dobije i jedan red po slučaju, i filtriranje, i zaštita od panike. Cena je makro koji treba pročitati i nazivi koji moraju da budu ispravna imena funkcija. U <code>lib.rs</code> ove stranice je <code>cases!</code> sa tri takva testa. Kad je makro opravdan, piše na strani <a href="../macro_repetition/index.html">macro_rules! only for repetition</a>.</li>
        <li><b>Paket <code>rstest</code>.</b> <code>#[case::no_unit("90", None)]</code> iznad jedne funkcije; po njegovoj dokumentaciji svaki takav red je nezavisan test. Ovde nije isproban, jer je stranica bez spoljnih paketa.</li>
        <li><b>Šest <code>assert_eq!</code> u jednoj funkciji.</b> Broj reda kaže koji je pao, ali se i dalje staje na prvom.</li>
        <li><b>Slučajni ulazi.</b> Tabela proverava samo ono čega se neko setio. Kad postoji sporija, a očigledno tačna verzija, vidi <a href="../model_tests/index.html">Test against a simple model</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  // Izdanje last_letter; ishode proveravaju testovi panic_loses_the_list, caught_panic_keeps_the_list i printed_name_survives_panic.
  const WAYS = [["spisak na kraju", 160], ["ispis odmah", 362], ["catch_unwind", 564]];
  const GRID = [
    ["u redu", "naziv", "u redu"], ["u spisku", "naziv, neslaganje", "u spisku"], ["panika", "naziv, pa panika", "u spisku: panika"],
    ["nije probano", "nije probano", "u redu"], ["nije probano", "nije probano", "u redu"], ["nije probano", "nije probano", "u redu"],
  ];
  const ENDS = [["samo panika", "bez naziva slučaja"], ["panika i ispis", "zna se koji je pao"], ["palo: 2", "probano svih šest"]];
  const panics = {
    label: "Izdanje koje padne na praznom tekstu, i tri načina da se tabela napiše", height: 316,
    frames: () => [
      { n: 1, say: "Prvi slučaj se slaže. Srednji način ispiše naziv <b>pre</b> poziva, <code>println!</code>, i kad je sve u redu. Dok test prolazi, taj ispis se ne prikazuje." },
      { n: 2, say: "Tekst <code>1h30m</code> je odbijen, a ne treba. Levo i desno se zapisuje u spisak, a u sredini se ispiše odmah." },
      { n: 3, say: "Prazan tekst: funkcija uzme poslednje slovo sa <code>unwrap()</code>, a slova nema. Levo i u sredini panika izlazi iz petlje. Desno je uhvati <code>catch_unwind</code>, i ona postaje još jedan red u spisku." },
      { n: 6, say: "Desno se nastavlja do kraja. Levo spisak nikad nije ispisan, pa je nestalo i neslaganje iz drugog reda." },
      { n: 6, end: true, say: "Ispis odmah je najjeftinija zaštita: uz test koji padne prikaže se sve što je do tada ispisano, a poslednji naziv je slučaj koji je pao. <code>catch_unwind</code> daje potpun izveštaj, uz nekoliko redova više." },
    ],
    draw(f) {
      const m = [label("h", 16, 28, "slučaj"), ...WAYS.map(([t, x], k) => label(`h${k}`, x, 28, t))];
      CASES.forEach((c, i) => {
        const y = 40 + i * 34, on = i === f.n - 1 && f.n < 6;
        m.push(mark.cell(`n${i}`, 16, y, 130, 28, c.name, { size: 12, state: on ? "active" : i < f.n ? "seen" : "idle" }));
        GRID[i].forEach((t, k) => {
          const cut = k < 2 && i > 2, seen = i < f.n || (cut && f.n >= 3), lost = k === 0 && i === 1 && f.n >= 3;
          m.push(mark.cell(`g${i}_${k}`, WAYS[k][1], y, 180, 28, !seen ? "" : lost ? "izgubljeno" : t, { size: 12, state: !seen ? "idle" : cut || lost ? "ghost" : i === 2 || i === 1 ? "compare" : "seen" }));
        });
      });
      m.push(label("e", 16, 282, "u izveštaju"));
      ENDS.forEach(([t, l], k) => m.push(...box(`e${k}`, { x: WAYS[k][1], y: 254, w: 180, h: 52 }, f.end ? t : "…", { size: 13, lines: [f.end ? l : "test još traje"], state: f.end ? (k ? "found" : "compare") : "ghost" })));
      return m;
    },
  };
  const GROW = [["samo minuti", '"45m"', "Some(45)", "false", "None"], ["samo sati", '"2h"', "Some(120)", "false", "None"], ["sekunde", '"90s"', "Some(2)", "true", "None"], ["bez jedinice", '"90"', "None", "false", '"fali m"']];
  const COLS = [["naziv", 16, 124], ["tekst", 146, 62], ["treba", 214, 88], ["round", 308, 70], ["message", 384, 92]];
  const grows = {
    label: "Tabela kojoj se dodaju kolone", height: 262,
    frames: () => [
      { cols: 3, n: 2, body: ["pozovi", "uporedi"], say: "Tabela kakva treba da bude: svi redovi istog oblika, a petlja bez ijednog pitanja." },
      { cols: 4, n: 3, body: ["pozovi", "if round: zaokruži", "uporedi"], say: "Stiže slučaj sa sekundama, koji treba zaokružiti. Dodaje se kolona <code>round</code>, i svaki stari red mora da dobije <code>false</code>." },
      { cols: 5, n: 4, body: ["pozovi", "if round: zaokruži", "uporedi", "if message: i tekst"], say: "Zatim slučaj koji proverava i tekst greške. Još jedna kolona i još jedan <code>if</code>." },
      { cols: 5, n: 4, mark: true, body: ["pozovi", "if round: zaokruži", "uporedi", "if message: i tekst"], say: "Od osam novih polja nešto govore dva. A petlja sada ima grane koje niko ne proverava: ako je <code>if</code> pogrešan, slučaj prođe a da ništa nije proverio." },
      { cols: 3, n: 2, body: ["pozovi", "uporedi"], out: true, say: "Dva posebna slučaja izlaze u dve funkcije, svaka sa svojom pripremom i svojim imenom. Tabela ostaje za ono što je zaista isto." },
    ],
    draw(f) {
      const m = COLS.slice(0, f.cols).map(([t, x], k) => label(`h${k}`, x, 28, t));
      GROW.slice(0, f.n).forEach((r, i) => COLS.slice(0, f.cols).forEach(([, x, w], k) => {
        const says = r[k] !== "false" && r[k] !== "None";
        m.push(mark.cell(`c${i}_${k}`, x, 40 + i * 40, w, 32, r[k], { size: 12, state: k > 2 ? (f.mark ? (says ? "active" : "ghost") : "compare") : "idle" }));
      }));
      m.push(label("hb", 520, 28, "telo petlje"));
      f.body.forEach((t, i) => m.push(mark.cell(`b${i}`, 520, 40 + i * 40, 224, 32, t, { size: 13, state: t.startsWith("if") ? "compare" : "seen" })));
      if (f.out) m.push(...box("o0", { x: 16, y: 146, w: 286, h: 52 }, "fn rounds_seconds", { size: 13, lines: ["poseban test"], state: "found" }), ...box("o1", { x: 384, y: 146, w: 360, h: 52 }, "fn explains_missing_unit", { size: 13, lines: ["poseban test"], state: "found" }));
      m.push(mark.text("s", 380, 240, f.out ? "tabela: 1, posebnih testova: 2" : `kolona: ${f.cols}, grana u petlji: ${f.cols - 3}`, { size: 14, anchor: "middle" }));
      return m;
    },
  };

  const LABELS = ["45m", "1h30m", "prazno", "90", "30m1h", "2h"];
  const preset = (name, ...v) => ({ label: name, values: Object.fromEntries(v.map((t, i) => [`r${i}`, t])) });
  LC.start({
    title: "Table-driven tests", group: "Modules and testing", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Slučajevi stoje u tabeli sa nazivom, petlja prođe sve, a test padne jednom, sa spiskom svega što se ne slaže.",
    input: {
      fields: LABELS.map((t, i) => ({ id: `r${i}`, label: t, size: 6 })),
      presets: [
        preset("Dva kvara", "45", "90", "-", "90", "-", "-"),
        preset("Jedan kvar", "45", "90", "-", "90", "-", "120"),
        preset("Panika na praznom", "45", "-", "panika", "-", "-", "120"),
        preset("Prvo izdanje", "45", "-", "-", "90", "-", "2"),
        preset("Ispravno izdanje", "45", "90", "-", "-", "-", "120"),
      ],
      parse(values) {
        return { got: LABELS.map((l, i) => {
          const t = String(values[`r${i}`]).trim().toLowerCase();
          if (t === "" || t === "-") return null;
          if (t === PANIC) return PANIC;
          if (!/^\d{1,4}$/.test(t)) throw new Error(`${l}: upiši broj do 9999, crticu za None, ili „panika“.`);
          return Number(t);
        }) };
      },
      random(rnd) {
        return { got: CASES.map((c) => { const x = rnd(); return x < 0.55 ? c.want : x < 0.7 ? null : x < 0.9 ? Math.floor(rnd() * 10000) : PANIC; }) };
      },
      // Napisano bez scena: koliko ishoda odstupa od očekivanih, i koliko ih svako rešenje stigne da kaže.
      valid({ got }, answer, { id }) {
        const want = [45, 90, null, null, null, 120], bad = got.filter((g, i) => g !== want[i]).length;
        if (!bad) return answer === "prolazi: 6 od 6";
        if (id === "zadatak") return answer === `ne slaže se: ${bad}`;
        const told = id === "petlja" || (id === "tabela" && got.includes("panika")) ? 1 : bad;
        return answer === `prijavljeno: ${told} od ${bad}`;
      },
    },
    scenes: [task, bare, each, table],
    compare,
    deep: {
      title: "Table-driven tests, dublje",
      figures: { "Kad proverena funkcija padne": panics, "Kad su posebni testovi bolji": grows },
      article: [
        ["Problem", `
          <p>Test ima dva čitaoca. Prvi je <code>cargo test</code>, kome je dovoljno da li je prošlo. Drugi je čovek, i on test čita tek kad padne, često mesecima kasnije i bez sećanja na to zašto je koji primer dodat. Kod koji zadovoljava prvog lako zanemari drugog, jer se dok test prolazi ništa ne vidi.</p>`],
        ["Rešenje", `
          <p>Odvojiti podatke od provere, i u podatke uključiti ono što će drugom čitaocu trebati: naziv. Provera prolazi kroz sve podatke, a zaključak donosi na kraju.</p>`],
        ["Analogija", `
          <p>Pismeni ispit se pregleda do kraja, i uz svaki pogrešan zadatak se napiše broj i šta je trebalo. Nastavnik koji vrati rad čim naiđe na prvu grešku, sa rečima „negde piše 90, a ne treba ništa“, tehnički je u pravu.</p>`],
        ["Struktura", `
          <ul><li><b>Red</b>: naziv, ulaz i očekivana vrednost. Svi redovi su istog tipa, inače se ne prevodi (<code>E0308</code>).</li>
          <li><b>Tabela</b>: <code>const</code> iznad testa. <code>&amp;[Case]</code>, a ne <code>[Case; 6]</code>, da nov red ne bi tražio i izmenu broja.</li>
          <li><b>Telo</b>: poziv, poređenje i zapis. Bez grananja po slučaju.</li>
          <li><b>Zaključak</b>: jedan <code>assert!</code> posle petlje, sa spiskom u poruci.</li></ul>`],
        ["Kad proverena funkcija padne", `
          <p>Tabela je jedan test, pa je jedna panika prekida celu. Ako je panika moguća, a to se kod čitanja teksta ne može isključiti, postoje dva izlaza:</p>
          <ul><li><b>Ispis pre poziva</b>, <code>println!("{name}")</code>. Ono što test ispiše prikazuje se samo ako padne, pa dok prolazi nikome ne smeta. Poslednji ispisan naziv je slučaj koji je pao.</li>
          <li><b><code>catch_unwind</code> oko poziva.</b> <code>Err</code> postaje red u spisku, i petlja ide dalje. Zatvorenje ne treba da menja ništa što bi posle panike ostalo na pola; za čistu funkciju kao <code>minutes</code> to nije prepreka.</li></ul>
          <p>Izabrano rešenje ostaje bez toga, jer je za većinu funkcija kraći oblik dovoljan. Zaštita se dodaje kad panika prvi put zasmeta.</p>`],
        ["Kad su posebni testovi bolji", `
          <p>Tabela je dobra dok su redovi isti. Slika pokazuje kako se to kvari, uvek po jednu kolonu. Znaci da red treba da izađe iz tabele:</p>
          <ul><li>kolona koja je kod svih redova osim jednog <code>false</code> ili <code>None</code>;</li>
          <li><code>if</code> u petlji koji važi za jedan slučaj;</li>
          <li>priprema koja treba samo nekima: fajl, sat, veza;</li>
          <li>naziv koji ne može da stane u nekoliko reči, jer slučaj priča celu priču.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Čista funkcija sa mnogo kratkih primera: čitanje teksta, oblikovanje, računanje cene, pravila.</li>
          <li>Više izvedbi istog posla: ista tabela se pusti kroz svaku.</li>
          <li>Prijavljena greška iz rada: postane red sa nazivom, i ostane zauvek.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Napiši prva dva slučaja kao obične <code>assert_eq!</code>. Kod trećeg istog oblika prebaci ih u tabelu.</li>
          <li>Svakom redu daj naziv koji kaže zašto postoji.</li>
          <li>U petlji pozovi jednom, uporedi, i neslaganje zapiši sa nazivom, ulazom i obe vrednosti.</li>
          <li>Posle petlje jedan <code>assert!</code> sa spiskom.</li>
          <li>Pokvari funkciju namerno i pročitaj poruku. Ako iz nje ne znaš šta da popraviš, poruka još nije gotova.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nov slučaj je jedan red, pa se zaista i doda.</li>
          <li><b>Za:</b> iz početnog primera se dva kvara vide odjednom, a ne posle dva pokretanja.</li>
          <li><b>Za:</b> u koloni se vidi i šta nedostaje: ovde, na primer, nijedan slučaj nema razmak.</li>
          <li><b>Protiv:</b> panika prekida sve redove odjednom.</li>
          <li><b>Protiv:</b> pojedinačan red ne može da se pusti po imenu, niti da se označi sa <code>#[ignore]</code>.</li>
          <li><b>Protiv:</b> broj reda u poruci uvek vodi na kraj testa. Do reda u tabeli se stiže pretragom po nazivu.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../collect_errors/index.html"><b>Collect all errors</b></a>: isti prelaz sa prve greške na sve, ali u programu, gde ih čita korisnik.</li>
          <li><a href="../track_caller/index.html"><b>#[track_caller]</b></a>: kad je umesto petlje pomoćna funkcija <code>check(text, want)</code>. Oznaka vraća broj reda koji je petlja izgubila.</li>
          <li><a href="../model_tests/index.html"><b>Test against a simple model</b></a>: kad očekivane vrednosti ne piše čovek, nego ih računa sporija verzija.</li>
          <li><a href="../inject_clock/index.html"><b>Inject the clock</b></a>: kako vreme postane kolona u tabeli.</li>
          <li><a href="../macro_repetition/index.html"><b>macro_rules! only for repetition</b></a>: kad svaki red treba da bude poseban test.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch11-02-running-tests.html" target="_blank" rel="noopener">Controlling How Tests Are Run</a> (ispis, niti i filtriranje po imenu), <a href="https://doc.rust-lang.org/std/macro.assert.html" target="_blank" rel="noopener">assert!</a>, <a href="https://doc.rust-lang.org/std/panic/fn.catch_unwind.html" target="_blank" rel="noopener">std::panic::catch_unwind</a>, <a href="https://go.dev/wiki/TableDrivenTests" target="_blank" rel="noopener">Go: TableDrivenTests</a> i <a href="https://docs.rs/rstest/latest/rstest/attr.rstest.html" target="_blank" rel="noopener">rstest</a>.</p>`],
      ],
    },
  });
})();
