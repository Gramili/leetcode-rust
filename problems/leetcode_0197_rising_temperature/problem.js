// Rising Temperature: kadrovi i crtanje. Motor je u shared/lc.js, upite proverava scripts/dev/sql_check.mjs.
(() => {
  const { mark, sql } = LC;
  const schema = { Weather: [["id", "int"], ["recordDate", "text"], ["temperature", "int"]] };
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  const onceOf = () => { const told = {}; return (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; }; };

  // ---------- račun ----------
  const DAY = 864e5, stamp = (d) => Date.parse(`${d}T00:00:00Z`), shift = (d, n) => new Date(stamp(d) + n * DAY).toISOString().slice(0, 10);
  /** Datum za čitanje: 2015-02-01 → 1. 2. */
  const short = (d) => `${Number(d.slice(8))}. ${Number(d.slice(5, 7))}.`;
  // Redosled iz ulaza se čuva: redovi ne moraju da stižu po datumu.
  const rowsOf = (input) => input.tables.Weather.map(([id, date, temp]) => ({ id, date, temp }));
  const byDate = (rows) => [...rows].sort((a, b) => (a.date < b.date ? -1 : 1));
  const asRows = (ids) => ids.map((id) => ({ id }));
  const yesterday = (rows, r) => rows.find((q) => q.date === shift(r.date, -1));

  // ---------- raspored ----------
  const RH = 30, T = 34;
  /** Tabela sa kolonama različite širine; rows je [{ id, v: [...] }]. undefined je još neizračunato polje, null je NULL. */
  const grid = (key, x, title, cols, rows, look = () => "idle") => {
    const left = cols.map((_, k) => x + cols.slice(0, k).reduce((s, c) => s + c[1], 0));
    return [
      mark.text(`${key}t`, x, T, title, { cls: "label", size: 14 }),
      ...cols.map(([name, w], k) => mark.text(`${key}h${k}`, left[k] + (w - 4) / 2, T + 22, name, { anchor: "middle", cls: "label", size: 12 })),
      ...rows.flatMap((r, i) => r.v.map((v, k) => mark.cell(`${key}${r.id}_${k}`, left[k], T + 30 + i * RH, cols[k][1] - 4, RH - 4, v === undefined ? "" : v === null ? "NULL" : String(v), { size: 13, state: v === undefined ? "ghost" : look(r, k, i) }))),
    ];
  };
  const midY = (i) => T + 43 + i * RH;
  const COLS = [["id", 36], ["recordDate", 94], ["temp.", 46]];
  const weather = (key, x, title, rows, look) => grid(key, x, title, COLS, rows.map((r) => ({ id: r.id, r, v: [r.id, r.date, r.temp] })), look);
  const output = (ids, x) => grid("out", x, "izlaz", [["id", 60]], ids.map((id) => ({ id, v: [id] })), () => "found");
  const EMPTY = [
    { blank: true, say: "Tabela je prazna, pa nema nijednog dana koji bi se poredio." },
    { blank: true, out: true, answer: [], say: "Rezultat je tabela bez redova." },
  ];
  const drawEmpty = (f) => [...weather("w", 16, "Weather", []), ...(f.out ? output([], 300) : [])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Juče je datum, a ne red iznad", height: 404,
    lead: "Za svaki dan se zna temperatura. Nađi <code>id</code>-eve dana koji su bili <b>topliji od prethodnog dana</b>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tabela ${code("Weather")} ima ključ ${code("id")}, datum ${code("recordDate")} i celobrojnu temperaturu ${code("temperature")}. Nijedan datum se ne ponavlja. Traže se ${code("id")}-evi onih dana čija je temperatura veća nego jučerašnja. Redosled rezultata nije zadat.</p>`],
      ["Ključno zapažanje", `
        <p>„Prethodni“ može da znači tri stvari, i samo jedna je tražena:</p>
        <ul><li><b>prethodni ${code("id")}:</b> kaže samo kojim su redom redovi upisani;</li>
        <li><b>prethodno merenje:</b> najbliži raniji datum koji postoji u tabeli;</li>
        <li><b>prethodni dan:</b> datum koji je tačno za jedan manji.</li></ul>
        <p>Kad se meri svakog dana i upisuje redom, sve tri su isto. Početni primer namerno kvari oba uslova: redovi nisu upisani po datumu, a 2. februar nedostaje.</p>`],
      ["Dan bez jučerašnjeg merenja", `
        <p>Takav dan se ne ispisuje. Ne zna se da li je bio topliji, pa uslov nije ispunjen. To važi i za najraniji datum u tabeli i za svaki dan posle rupe.</p>`],
      ["Prelaz meseca", `
        <p>Dan pre 1. februara je 31. januar, a dan pre 1. marta zavisi od godine. Zato se datumi ne oduzimaju kao brojevi, niti se poredi samo redni broj dana u mesecu. Taj posao treba prepustiti bazi.</p>`],
      ["Kako se ovde proverava", `
        <p>Oba upita su puštena u MariaDB-u 10.11 u istom obliku u kom stoje na stranici, i u SQLite-u 3.40. SQLite ne zna za ${code("INTERVAL")}, pa se tamo ${code("d - INTERVAL 1 DAY")} pre puštanja zameni sa ${code("date(d, '-1 day')")}; sve ostalo je isto. Pravi MySQL nije bio dostupan. Tekst zadatka je napisan po sećanju, a na LeetCode nije poslato ništa. Vreme nije mereno.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length;
      if (!n) return EMPTY;
      const days = byDate(rows), nums = days.filter((r) => yesterday(rows, r)?.temp < r.temp).map((r) => r.id);
      // Dve pogrešne verzije: prethodni id i prethodno merenje.
      const byId = rows.filter((r) => rows.some((q) => q.id === r.id - 1 && q.temp < r.temp)).map((r) => r.id), byRow = days.filter((r, i) => i && days[i - 1].temp < r.temp).map((r) => r.id);
      const diff = (a, b) => a.filter((x) => !b.includes(x)), gapAt = days.findIndex((r, i) => i && !yesterday(rows, r)), extra = diff(byRow, nums);
      const wrongId = [...diff(byId, nums).map((x) => `prođe i ${x}, a ne treba`), ...diff(nums, byId).map((x) => `ne nađe ${x}`)];
      const base = { rows, days, nums, byId, byRow };
      return [
        { ...base, step: 0, say: `Svaki red je jedan dan. Pitanje je da li je taj dan bio topliji od <b>jučerašnjeg</b>. ${rows.some((r, i) => r !== days[i]) ? "Redovi nisu upisani po datumu." : "Redovi su ovde slučajno poređani po datumu."}` },
        { ...base, step: 1, say: `Prva pomisao: uporedi sa redom čiji je ${code("id")} za jedan manji. ${byId.length ? `Rezultat je ${list(byId)}.` : "Ne dobija se ništa."} ${wrongId.length ? `To je pogrešno: ${wrongId.join("; ")}. Broj ${code("id")} kaže samo kojim redom je upisivano.` : "Ovde se to poklapa sa tačnim odgovorom, ali samo zato što su redovi upisivani redom."}` },
        { ...base, step: 2, say: `Druga pomisao: poređaj po datumu, pa uporedi sa redom iznad. ${extra.length ? `Sada prođe i ${list(extra)}, a ne bi trebalo: merenje iznad nije od juče.` : "Ovde je rezultat tačan, ali se ne vidi uvek da li je red iznad zaista od juče."}` },
        { ...base, step: 3, say: gapAt > 0 ? `Kad se dani nacrtaju kao na kalendaru, vidi se rupa pre ${short(days[gapAt].date)} Za taj dan jučerašnje merenje ne postoji, pa nema sa čim da se uporedi i ne ulazi u odgovor.` : "Na kalendaru nema rupe: svaki dan osim prvog ima svoje juče. Prvi nema sa čim da se uporedi, pa ne ulazi u odgovor." },
        { ...base, step: 4, answer: asRows(nums), say: nums.length ? `Strelica vodi od juče do danas, i to samo kad su oba dana izmerena i kad je toplije. Odgovor: ${list(nums)}.` : "Nijedan dan nije topliji od jučerašnjeg, pa je rezultat prazan." },
      ];
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, days, nums, byId, byRow, step } = f, pick = (set) => ({ r }) => (set.includes(r.id) ? (nums.includes(r.id) ? "found" : "compare") : "idle");
      const m = weather("w", 16, "Weather", rows, step === 1 ? pick(byId) : step ? () => "dim" : undefined);
      if (step === 1) m.push(...grid("b", 250, "po id-u", [["id", 60]], byId.map((id) => ({ id, v: [id] })), (r) => (nums.includes(r.id) ? "found" : "compare")));
      if (step === 2) m.push(...weather("d", 250, "po datumu", days, pick(byRow)), ...grid("b", 480, "topliji od reda iznad", [["id", 60]], byRow.map((id) => ({ id, v: [id] })), (r) => (nums.includes(r.id) ? "found" : "compare")));
      if (step >= 3) {
        // Kalendar: između dva merenja koja nisu uzastopna stoji red bez merenja.
        const slots = days.flatMap((r, i) => (i && !yesterday(rows, r) ? [{ gap: true, id: `g${r.id}`, v: ["", shift(days[i - 1].date, 1) === shift(r.date, -1) ? shift(r.date, -1) : "više dana", "nema"] }, { id: r.id, r, v: [r.id, r.date, r.temp] }] : [{ id: r.id, r, v: [r.id, r.date, r.temp] }]));
        m.push(...grid("d", 250, "kalendar", COLS, slots, (s) => (s.gap ? "ghost" : nums.includes(s.id) ? "found" : step === 4 ? "dim" : yesterday(rows, s.r) ? "idle" : "compare")));
        if (step === 4) {
          slots.forEach((s, i) => { if (!s.gap && nums.includes(s.id)) m.push(mark.link(`up${s.id}`, 438, midY(i - 1), 438, midY(i) + 4, { arrow: true, state: "found" }), mark.text(`ut${s.id}`, 450, midY(i) - 8, `+${s.r.temp - slots[i - 1].r.temp}`, { size: 13, cls: "strong" })); });
          m.push(...output(nums, 580));
        }
      }
      return m;
    },
  };

  // ---------- 1. spoj sa jučerašnjim danom ----------
  const join = {
    id: "spoj", tab: "1. Spoj sa juče", name: "Samospajanje po datumu", file: "day_before", best: true, technique: ["Self join"],
    title: "Izračunaj jučerašnji datum i potraži ga", height: 264, time: "O(n log n)", space: "O(n)",
    lead: "Za svaki dan se izračuna koji je datum bio juče, pa se taj datum traži u istoj tabeli. Ako ga ima, porede se dve temperature.",
    pro: "Uslov kaže tačno ono što je pitano; rupe i neuređen ulaz ne traže ništa dodatno", con: "Bez indeksa nad datumom baza koja nema spajanje preko heš tabele poredi svaki red sa svakim",
    why: [["Prednost", "Dan bez jučerašnjeg merenja nema par, pa sam ispadne iz rezultata."], ["Mana", "Brzina zavisi od toga da li baza ume brzo da nađe datum."]],
    article: [
      ["Ideja", `
        <p>${concept("samospajanje", "Samospajanje")} uzima istu tabelu dvaput: ${code("w1")} je danas, a ${code("w2")} juče. Uslov u ${code("ON")} povezuje dan sa danom pre njega, a ${code("WHERE")} zadrži parove u kojima je danas toplije.</p>`],
      ["Zašto je tačno", `
        <p>Datumi se ne ponavljaju, pa za svaki dan postoji najviše jedan red sa jučerašnjim datumom. Svaki dan zato daje najviše jedan par, i ${code("DISTINCT")} nije potreban. Ako jučerašnjeg merenja nema, para nema, a to je upravo slučaj u kom odgovor nije „da“. ${code("id")} i redosled upisa se nigde ne pominju.</p>`],
      ["Kako se računa juče", `
        <table><thead><tr><th>baza</th><th>jučerašnji datum</th></tr></thead><tbody>
        <tr><td>MySQL, MariaDB (LeetCode)</td><td>${code("recordDate - INTERVAL 1 DAY")}</td></tr>
        <tr><td>SQLite</td><td>${code("date(recordDate, '-1 day')")}</td></tr>
        <tr><td>PostgreSQL (nije pušteno ovde)</td><td>${code("recordDate - 1")}</td></tr></tbody></table>
        <p>Kalendar je posao baze: 1. mart postaje 28. ili 29. februar, a 1. januar 31. decembar prethodne godine.</p>`],
      ["Zašto ne recordDate - 1", `
        <p>U MySQL-u i MariaDB-u datum u računu sa brojem postaje broj GGGGMMDD. Za 1. februar 2015. to je 20150201, i posle oduzimanja 20150200, što nije nijedan dan. Unutar meseca račun slučajno uspe, pa greška izbije tek na prelazu meseca. Iz istog razloga je ${code("w1.recordDate - w2.recordDate = 1")} pogrešno: između 31. januara i 1. februara ta razlika je 70. Obe brojke su proverene u MariaDB-u. U probi sa 2.000 uzastopnih dana spoj preko ${code("recordDate - 1")} nije našao 25 od 707 toplijih dana.</p>`],
      ["Funkcija samo sa jedne strane", `
        <p>Čest odgovor je ${code("DATEDIFF(w1.recordDate, w2.recordDate) = 1")}. Tačan je, ali su obe kolone sakrivene u funkciju, pa baza ne može da <i>potraži</i> datum, nego mora da izračuna razliku za svaki par. Za 2.000 dana to je četiri miliona parova. U SQLite-u isti takav uslov (preko ${code("julianday")}) izvrši 27.740.472 koraka virtuelne mašine, a ovaj 43.970.</p>
        <p>Ovde je ${code("w2.recordDate")} sam sa svoje strane jednakosti, i indeks nad njim može da se koristi. U MariaDB-u plan sa indeksom za ovaj upit piše ${code("eq_ref")}, jedno traženje po redu, a za ${code("DATEDIFF")} ${code("ALL")}, cela tabela.</p>`],
      ["Složenost", `
        <p>Sa indeksom, ili kad baza sama napravi privremeni kao SQLite, svaki dan je jedno traženje: O(n log n). MySQL od verzije 8.0.18 ume i spajanje preko heš tabele. Bez svega toga je O(n²): MariaDB 10.11 bez indeksa pokazuje plan u kom se svaki red poredi sa svakim (${code("BNL join")}). Zato nad ${code("recordDate")} treba da postoji jedinstven indeks, koji uz to i čuva pravilo da se dan ne ponavlja.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length, J = ["ON w2.recordDate = w1.recordDate - INTERVAL 1 DAY"], W = ["WHERE w1.temperature > w2.temperature"];
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "SELECT w1.id" : "FROM Weather AS w1"] }));
      const once = onceOf(), f = [{ rows, hits: [], hl: ["FROM Weather AS w1", "JOIN Weather AS w2"], say: `Ista tabela dvaput: ${code("w1")} je danas, a ${code("w2")} juče. Redovi nikad neće biti uređivani; traži se po datumu.` }], hits = [];
      rows.forEach((r, i) => {
        const want = shift(r.date, -1), y = yesterday(rows, r), warm = y && r.temp > y.temp, month = r.date.slice(0, 7) !== want.slice(0, 7);
        if (warm) hits.push(r.id);
        f.push({ rows, i, want, y, warm, hits: [...hits], hl: y ? [...J, ...W] : J, say: `Red ${r.id}, ${short(r.date)} ${month ? once("month", `Dan ranije je ${short(want)} Baza zna koliko mesec ima dana, pa prelaz meseca ništa ne menja. `, `Juče je ${short(want)} `) : `Juče je ${short(want)} `}${!y ? once("none", `Takvog merenja nema, pa red ne dobija par i ne može u rezultat. Posebna provera nije potrebna.`, "Ni tog merenja nema, pa para nema.")
          : warm ? `Tada je bilo ${y.temp}, a danas ${r.temp}: <b>toplije</b>, pa ${code("id")} ${r.id} ide u rezultat.` : r.temp === y.temp ? `I tada je bilo ${y.temp}. Isto nije toplije.` : `Tada je bilo ${y.temp}, a danas ${r.temp}: nije toplije.`}` });
      });
      const first = rows.find((r) => r.date.endsWith("-01"));
      if (first) f.push({ rows, hits: [...hits], trap: first, hl: J, say: `Zašto ne ${code("recordDate - 1")}? MySQL bi datum pretvorio u broj ${first.date.replaceAll("-", "")} i oduzeo jedan: ${Number(first.date.replaceAll("-", "")) - 1}. Takav dan ne postoji, pa bi red ${first.id} ostao bez para. ${code("INTERVAL 1 DAY")} računa po kalendaru.` });
      f.push({ rows, hits: [...hits], done: true, answer: asRows(hits), hl: ["SELECT w1.id"], say: hits.length ? `Rezultat: ${list(hits)}. Svaki dan ima najviše jedno juče, pa se nijedan ${code("id")} ne ponavlja.` : "Nijedan par nije prošao uslov, pa je rezultat prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, i: at, y, hits } = f, cur = at == null ? null : rows[at], end = y ? (f.warm ? "found" : "compare") : "idle";
      const m = weather("a", 16, "w1 (danas)", rows, ({ r }, _, i) => (f.trap ? (r === f.trap ? "active" : "dim") : f.done ? (hits.includes(r.id) ? "found" : "dim") : i === at ? "active" : at != null && i < at ? "seen" : "idle"));
      m.push(...weather("b", 400, "w2 (juče)", rows, ({ r }) => (!cur ? "dim" : r === y ? end : "dim")));
      if (cur) {
        m.push(mark.text("wt", 226, T, "traži se", { cls: "label", size: 14 }), mark.cell("want", 226, T + 30, 110, 26, f.want, { size: 13, state: y ? "active" : "compare" }));
        if (y) { const j = rows.indexOf(y); m.push(mark.link("to", 338, midY(0), 396, midY(j), { arrow: true, state: end })); } else m.push(mark.text("no", 226, T + 78, "nema merenja", { cls: "label", size: 13 }));
      }
      if (f.trap) { const t = Number(f.trap.date.replaceAll("-", "")); m.push(mark.text("wt", 226, T, "recordDate - 1", { cls: "label", size: 14 }), mark.cell("n1", 226, T + 30, 110, 26, String(t), { size: 13, state: "active" }), mark.cell("n2", 226, T + 60, 110, 26, String(t - 1), { size: 13, state: "compare" }), mark.text("no", 226, T + 108, "nije nijedan dan", { cls: "label", size: 13 })); }
      m.push(...output(hits, 640));
      return m;
    },
  };

  // ---------- 2. LAG ----------
  const lag = {
    id: "lag", tab: "2. LAG", name: "LAG uz proveru datuma", file: "lag_window", technique: ["Window function", "Adjacent rows"],
    title: "Dopiši prethodno merenje, pa proveri da li je od juče", height: 264, time: "O(n log n)", space: "O(n)",
    lead: "Redovi se urede po datumu, i svaki dobije datum i temperaturu iz reda iznad. Pošto red iznad ne mora da bude od juče, i datum mora da se proveri.",
    pro: "Jedno uređivanje i jedan prolaz u svakoj bazi, i bez indeksa; lako se proširi na više dana unazad", con: "Uslov za datum mora da se doda ručno, a bez njega upit radi i greši samo kad postoji rupa",
    why: [["Prednost", "Najgori slučaj je isti bez obzira na indekse i na to kako baza spaja tabele."], ["Mana", "Traži MySQL 8, i u SQLite-u izvrši više koraka nego spoj."]],
    article: [
      ["Ideja", `
        <p>${code("LAG(x)")} donosi vrednost iz prethodnog reda, po redosledu koji se navede u ${code("OVER (ORDER BY recordDate)")}. Posle toga su današnji i prethodni podaci u istom redu, i porede se kao obične kolone. Više o tome: ${concept("susedni-redovi", "susedni redovi")}.</p>`],
      ["Zašto trebaju dve kolone", `
        <p>Sama prethodna temperatura nije dovoljna. ${code("LAG")} vidi redove, a ne kalendar: posle 1. februara sledeći red je 3. februar, i on dobije temperaturu od pre dva dana. Zato se uz nju donosi i datum, pa uslov ${code("prevDate = recordDate - INTERVAL 1 DAY")} odbaci redove iza rupe.</p>`],
      ["Zašto je tačno", `
        <p>Ako jučerašnje merenje postoji, ono je u uređenoj tabeli tačno iznad današnjeg, jer između dva uzastopna datuma nema trećeg. ${code("LAG")} ga zato sigurno nađe. Ako ne postoji, iznad je neki raniji datum, i prvi uslov nije ispunjen. Najraniji dan dobije ${concept("null-u-sql", "NULL")}, a poređenje sa njim nije tačno, pa i on ispadne.</p>`],
      ["Zašto podupit", `
        <p>Prozorske funkcije se računaju posle ${code("WHERE")}, pa ne mogu da stoje u njemu. Unutrašnji ${code("SELECT")} napravi kolone, a spoljni ih filtrira. Iz istog razloga se redovi ne smeju izbaciti ranije: ako se u unutrašnji upit doda ${code("WHERE temperature &gt; 10")}, hladni dani nestanu, i menja se ko je kome prethodni.</p>`],
      ["Složenost", `
        <p>Uređivanje po datumu je O(n log n), a posle toga jedan prolaz. Sa indeksom nad ${code("recordDate")} redovi stižu već uređeni. Za 2.000 dana SQLite izvrši 127.995 koraka bez indeksa i 109.994 sa njim, naspram 43.970 i 21.969 za spoj. Razliku pravi prenošenje svakog reda kroz dva međurezultata.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <p>Kad se traži prethodno <i>merenje</i>, ma kad da je bilo: promena cene, vreme od poslednje prijave, razlika stanja brojača. Tada se uslov za datum izostavi, a spoj po datumu uopšte ne može da pomogne. Uz više gradova u istoj tabeli dodaje se ${code("PARTITION BY city")}.</p>`],
    ],
    frames(input) {
      const rows = rowsOf(input), n = rows.length, L = ["AS prevDate", "AS prevTemp"], D = ["WHERE prevDate = recordDate - INTERVAL 1 DAY"], C = ["AND temperature > prevTemp"];
      if (!n) return EMPTY.map((f, i) => ({ ...f, hl: [i ? "AND temperature > prevTemp" : "FROM Weather"] }));
      const days = byDate(rows), once = onceOf(), f = [
        { rows, upTo: 0, hl: ["FROM Weather"], say: "Redovi stižu onako kako su upisani. „Red iznad“ ovde još ništa ne znači." },
        { rows: days, sorted: true, upTo: 0, hl: L, say: `${code("OVER (ORDER BY recordDate)")} ih posmatra po datumu. Tek sada svaki red ima određen prethodni.` },
      ];
      days.forEach((r, i) => {
        const p = days[i - 1], near = p && p.date === shift(r.date, -1);
        f.push({ rows: days, sorted: true, i, upTo: i + 1, hl: L, say: !p ? `${short(r.date)} je najraniji dan. Iznad njega nema reda, pa su obe kolone ${code("NULL")}.` : near ? once("near", `${short(r.date)} dobija podatke iz reda iznad: datum ${short(p.date)} i temperaturu ${p.temp}.`, `${short(r.date)} dobija ${short(p.date)} i ${p.temp}.`) : once("gap", `${short(r.date)} dobija ${short(p.date)} i ${p.temp}. To je red iznad, ali <b>nije juče</b>: između njih merenja nedostaju. ${code("LAG")} to sam ne primećuje.`, `${short(r.date)} opet dobija dan koji nije juče, ${short(p.date)}`) });
      });
      const near = (r, i) => i > 0 && days[i - 1].date === shift(r.date, -1), warm = (r, i) => i > 0 && r.temp > days[i - 1].temp, fake = days.filter((r, i) => warm(r, i) && !near(r, i)).map((r) => r.id), far = days.filter((r, i) => i > 0 && !near(r, i)).map((r) => r.id);
      f.push({ rows: days, sorted: true, upTo: n, check: 1, hl: D, say: `Prvi uslov: da li je ${code("prevDate")} baš juče? ${far.length ? `${far.length > 1 ? "Ispadaju redovi" : "Ispada red"} ${list(far)}, i najraniji dan zbog ${code("NULL")}-a. ${fake.length ? `Bez ovog uslova bi u rezultat ${fake.length > 1 ? "pogrešno ušli" : "pogrešno ušao"} i ${list(fake)}, jer ${fake.length > 1 ? "su topliji" : "je topliji"} od reda iznad.` : "Ovde nijedan od njih i nije topliji od reda iznad, pa se razlika ne bi videla."}` : `Ispada samo najraniji dan, zbog ${code("NULL")}-a. Rupa u datumima nema.`}` });
      const ids = days.filter((r, i) => near(r, i) && warm(r, i)).map((r) => r.id);
      f.push({ rows: days, sorted: true, upTo: n, check: 2, ids, answer: asRows(ids), hl: C, say: ids.length ? `Drugi uslov: toplije nego tada. Ostaju ${code("id")} ${list(ids)}.` : "Drugi uslov ne ispunjava nijedan preostali red, pa je rezultat prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { rows, i: at, upTo, check, ids } = f, prev = (i) => rows[i - 1], near = (i) => i > 0 && prev(i).date === shift(rows[i].date, -1);
      const m = weather("w", 16, f.sorted ? "po datumu" : "Weather", rows, ({ r }, _, i) => (check === 2 ? (ids.includes(r.id) ? "found" : "dim") : check === 1 ? (near(i) ? "idle" : "dim") : i === at ? "active" : at != null && i === at - 1 ? "compare" : i < upTo ? "seen" : "idle"));
      if (f.sorted) m.push(...grid("l", 250, "dopisano", [["prevDate", 94], ["prevTemp", 70]], rows.map((r, i) => ({ id: r.id, v: i < upTo ? (i ? [prev(i).date, prev(i).temp] : [null, null]) : [undefined, undefined] })), (r, k, i) => (check === 2 ? (ids.includes(r.id) ? "found" : "dim") : check === 1 ? (near(i) ? "found" : k ? "dim" : "compare") : i === at ? (i && !near(i) && !k ? "compare" : "active") : "seen")));
      if (check === 1) rows.forEach((r, i) => m.push(mark.text(`c${r.id}`, 430, midY(i) + 5, near(i) ? "juče" : i ? "nije juče" : "nema ga", { size: 13, cls: near(i) ? "strong" : "label" })));
      if (ids) m.push(...output(ids, 560));
      return m;
    },
  };

  LC.start({
    number: 197, title: "Rising Temperature", difficulty: "Lako", url: "https://leetcode.com/problems/rising-temperature/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "uparivanje-po-kljucu",
      summary: "Koji su dani bili topliji od jučerašnjeg. Juče je datum za jedan manji, a ne prethodni red ni prethodni id.",
      topics: ["Databases"],
      techniques: ["Window function", "Self join", "Adjacent rows"],
      structures: ["Relational table"],
      rust: [],
    },
    input: {
      fields: [{ id: "tabele", label: "tabele", size: 78 }],
      presets: [
        { label: "Rupa i prelaz meseca", values: { tabele: "Weather: 1 2015-02-01 12 | 2 2015-01-30 10 | 3 2015-02-03 15 | 4 2015-01-31 8 | 5 2015-02-04 20" } },
        { label: "Primer iz zadatka", values: { tabele: "Weather: 1 2015-01-01 10 | 2 2015-01-02 25 | 3 2015-01-03 20 | 4 2015-01-04 30" } },
        { label: "Prestupna godina", values: { tabele: "Weather: 1 2024-02-28 3 | 2 2024-03-01 9 | 3 2024-02-29 5 | 4 2023-12-31 -4 | 5 2024-01-01 -2" } },
        { label: "Ista temperatura", values: { tabele: "Weather: 1 2015-01-01 7 | 2 2015-01-02 7 | 3 2015-01-03 7" } },
        { label: "Nijedan uzastopan dan", values: { tabele: "Weather: 1 2015-01-01 1 | 2 2015-01-03 2 | 3 2015-01-05 3 | 4 2015-01-09 4" } },
        { label: "Prazna tabela", values: { tabele: "Weather:" } },
      ],
      parse({ tabele }) {
        const tables = sql.parse(tabele, schema), rows = tables.Weather;
        if (rows.length > 6) throw new Error("Za prikaz najviše 6 redova.");
        for (const [id, date, temp] of rows) {
          if (id === null || date === null || temp === null) throw new Error("Nijedna kolona ovde ne sme da bude null.");
          if (id < 1 || id > 999) throw new Error("id je od 1 do 999.");
          if (!/^(19|20)\d\d-\d\d-\d\d$/.test(date) || Number.isNaN(stamp(date)) || shift(date, 0) !== date) throw new Error(`„${date}“ nije datum oblika 2015-01-31.`);
          if (temp < -99 || temp > 99) throw new Error("Temperatura je od -99 do 99.");
        }
        if (new Set(rows.map((r) => r[0])).size < rows.length) throw new Error("id je ključ tabele, pa ne sme da se ponovi.");
        if (new Set(rows.map((r) => r[1])).size < rows.length) throw new Error("Za jedan datum postoji najviše jedno merenje.");
        return { tables };
      },
      random(rnd) {
        // Desetak dana oko kraja februara ili oko nove godine, bez ponavljanja i van reda.
        const from = ["2024-02-25", "2023-02-25", "2019-12-27"][Math.floor(rnd() * 3)], n = Math.floor(rnd() * 7);
        const days = Array.from({ length: 9 }, (_, i) => shift(from, i)).map((d) => [rnd(), d]).sort((a, b) => a[0] - b[0]).slice(0, n);
        return { tables: { Weather: days.map(([, d], i) => [i + 1, d, Math.floor(rnd() * 8) - 2]) } };
      },
      // Nezavisno od scena: dani kao redni brojevi u mapi.
      valid({ tables }, answer) {
        const day = ([, d]) => Math.round(Date.UTC(...d.split("-").map((x, k) => (k === 1 ? x - 1 : Number(x)))) / 864e5), temps = new Map(tables.Weather.map((r) => [day(r), r[2]]));
        const want = tables.Weather.filter((r) => temps.has(day(r) - 1) && r[2] > temps.get(day(r) - 1)).map((r) => r[0]).sort((a, b) => a - b);
        return want.join() === answer.map((r) => r.id).sort((a, b) => a - b).join();
      },
    },
    sql: { tables: schema, ordered: false, sqlite: (q) => q.replace(/(\S+) - INTERVAL 1 DAY/g, "date($1, '-1 day')") },
    scenes: [task, join, lag],
    compare: {
      verdictTitle: "Izabrano: spoj sa jučerašnjim datumom",
      verdict: () => `<p>Oba upita daju isti rezultat. Spoj je izabran jer mu uslov doslovno kaže „juče“, pa rupa u datumima ne može da se previdi, i jer SQLite za njega izvrši manje koraka.</p>
        <ul><li><b>Prema ${code("LAG")}, bez indeksa:</b> za 2.000 dana 43.970 koraka virtuelne mašine prema 127.995.</li>
        <li><b>Sa indeksom nad datumom:</b> 21.969 prema 109.994. Koraci su količina posla, a ne vreme.</li>
        <li><b>Gde izabrano gubi:</b> bez indeksa, u bazi koja ne pravi ni privremeni indeks ni heš tabelu. MariaDB 10.11 tada poredi svaki red sa svakim, O(n²), a ${code("LAG")} ostaje O(n log n).</li>
        <li><b>I gde još:</b> kad se traži prethodno merenje, ma koliko staro. Spoj po datumu to ne ume.</li>
        <li><b>Vreme nije mereno.</b></li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>spoj sa juče</th><th>LAG</th></tr></thead><tbody>
          <tr><td>sa čim poredi</td><td>sa datumom za jedan manjim</td><td>sa redom iznad</td></tr>
          <tr><td>rupa u datumima</td><td>nema para</td><td>treba dodatni uslov</td></tr>
          <tr><td>neuređen ulaz</td><td>svejedno</td><td>uredi se u ${code("OVER")}</td></tr>
          <tr><td>šta ubrzava</td><td>indeks nad datumom, ili heš tabela</td><td>indeks štedi uređivanje</td></tr>
          <tr><td>„pre sedam dana“</td><td>${code("INTERVAL 7 DAY")}</td><td>${code("LAG(..., 7)")} samo ako rupa nema</td></tr>
          <tr><td>više merenja istog dana</td><td>više parova, pa se ${code("id")} ponavlja</td><td>poredi i sa istim danom</td></tr>
          <tr><td>verzija MySQL-a</td><td>svaka</td><td>8 i novije</td></tr></tbody></table>`],
        ["Koliko posla u SQLite-u", `
          <p>SQLite 3.40, 2.000 uzastopnih dana upisanih nasumičnim redom, koraci virtuelne mašine (${code(".stats vmstep")}).</p>
          <table><thead><tr><th>indeks nad datumom</th><th>spoj</th><th>LAG</th><th>razlika datuma za svaki par</th></tr></thead><tbody>
          <tr><td>ne</td><td>43.970</td><td>127.995</td><td>27.740.472</td></tr>
          <tr><td>da</td><td>21.969</td><td>109.994</td><td>27.740.472</td></tr></tbody></table>
          <p>Poslednja kolona je ista ideja kao prvi upit, sa uslovom oblika ${code("DATEDIFF(...) = 1")}. Indeks joj ne pomaže nimalo. Način na koji je uslov napisan ovde menja više od izbora između dva rešenja.</p>`],
        ["Iz stvarnog sveta", `
          <p>Isto pitanje se javlja kod prodaje u odnosu na prošlu nedelju ili potrošnje u odnosu na prethodni mesec. Pre upita treba odlučiti šta znači dan bez podatka: da li nije mereno, ili je vrednost nula? Ako je nula, rupe se prvo popune iz tabele kalendara, pa se tek onda poredi.</p>`],
        ["Zašto samo dva rešenja", `
          <ul><li><b>${code("DATEDIFF(w1.recordDate, w2.recordDate) = 1")}.</b> Isti spoj, lošije napisan; obrađen je u odeljku prvog rešenja.</li>
          <li><b>Korelisan podupit</b>, ${code("temperature &gt; (SELECT temperature ... juče)")}. Isto traženje jučerašnjeg dana za svaki red, samo napisano na drugom mestu.</li>
          <li><b>Prozor po vrednosti datuma</b>, ${code("RANGE BETWEEN INTERVAL 1 DAY PRECEDING AND INTERVAL 1 DAY PRECEDING")}. Po dokumentaciji MySQL 8 to ume i tada dodatni uslov ne treba, ali MariaDB 10.11 ga odbija, pa ovde nije moglo da se proveri.</li></ul>`],
      ],
    },
  });
})();
