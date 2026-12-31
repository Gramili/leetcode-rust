// Opaque error with kind(): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const OTHER = "druga valuta", OLD = "jučerašnji kurs", REPORT = "javi održavanju", BROKEN = "ne prevodi se: E0599";

  /** Šta biblioteka nađe: ok, unknown, empty ili bad. Verzija 1 čita samo cele brojeve, 2 i decimale. */
  const look = (table, currency, v) => {
    const pair = table.find(([name]) => name === currency);
    if (!pair) return { kind: "unknown" };
    if (pair[1] === "") return { kind: "empty", raw: "" };
    const good = v === 1 ? /^\d+$/ : /^(\d+\.?\d*|\.\d+)$/;
    return good.test(pair[1]) ? { kind: "ok", raw: pair[1], value: String(Number(pair[1])) } : { kind: "bad", raw: pair[1] };
  };
  const right = (r) => (r.kind === "ok" ? r.value : { unknown: OTHER, empty: OLD, bad: REPORT }[r.kind]);
  /** Program koji kroz source() traži ParseIntError: uz 1.1 ga nikad ne nađe. */
  const guess = (r, v) => (r.kind === "empty" && v === 2 ? REPORT : right(r));
  const join = (asked, outs) => asked.map((c, i) => `${c}: ${outs[i]}`).join(", ");

  // ---------- zajednički crtež ----------
  // Gore: program, ono što se vidi na granici, i biblioteka. Dole: jedan red po traženoj valuti.
  const P = { x: 16, y: 34, w: 200, h: 60 }, B = { x: 262, y: 34, w: 236, h: 60 }, L = { x: 544, y: 34, w: 200, h: 60 };
  const CAUSE = { 1: "ParseIntError", 2: "ParseFloatError" };
  const board = (f, { table, asked }) => {
    const m = [label("l1", 16, 24, "menjačnica"), label("l2", 262, 24, "vidi se spolja"), label("l3", 544, 24, "biblioteka")];
    m.push(...box("p", P, f.look[0], { lines: [f.look[1]], state: f.pState ?? "idle" }));
    m.push(...box("b", B, f.edge[0], { lines: [f.edge[1]], state: f.bState ?? "idle" }));
    m.push(...box("l", L, `verzija 1.${f.v - 1}`, { lines: [`unutra: ${CAUSE[f.v]}`], state: f.lState ?? "idle" }));
    m.push(...wire("w1", P, B, { state: f.pState === "compare" ? "compare" : "idle" }), ...wire("w2", L, B, {}));
    m.push(mark.cell("note", 16, 108, 728, 30, f.note[0], { size: 13, state: f.note[1] }));
    [["valuta", 16], ["u listi", 106], ["greška", 226], ["odluka menjačnice", 552]].forEach(([t, x], k) => m.push(label(`h${k}`, x, 162, t)));
    asked.forEach((c, i) => {
      const y = 172 + i * 36, row = f.rows[i], pair = table.find(([n]) => n === c), on = f.at === i;
      m.push(mark.cell(`c${i}`, 16, y, 80, 30, c, { size: 14, state: on ? "active" : "idle" }));
      m.push(mark.cell(`v${i}`, 106, y, 110, 30, !pair ? "nema je" : pair[1] || "(prazno)", { size: 13, state: pair ? "idle" : "ghost" }));
      m.push(mark.cell(`e${i}`, 226, y, 316, 30, row?.[0] ?? "", { size: 13, state: row?.[0] ? (on ? "active" : "seen") : "idle" }));
      m.push(mark.cell(`o${i}`, 552, y, 192, 30, f.dead ? "nema programa" : row?.[1] ?? "?", { size: 13, state: f.dead ? "ghost" : row ? row[2] : "idle" }));
    });
    return m;
  };
  const H = 324;

  // ---------- 0. zadatak ----------
  const why = (r, v) => ({ ok: "nema greške", unknown: "valute nema", empty: "kurs još nije objavljen", bad: v === 1 ? "nije ceo broj" : "nije broj" })[r.kind];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Biblioteka promeni nešto kod sebe", height: H,
    lead: "Menjačnica koristi tuđu biblioteku koja iz kursne liste vadi kurs. Kad kursa nema, od razloga zavisi šta se radi. A biblioteka sme da izda novu verziju.",
    article: [
      ["Šta se tačno traži", `
        <p>Lista izgleda ovako: <code>EUR=117, USD=, CHF=125.4</code>. Za svaku traženu valutu menjačnica dobija kurs ili razlog zašto ga nema, i na tri razloga reaguje na tri načina:</p>
        <ul><li><b>valute nema u listi</b>: ponudi se <b>druga valuta</b>;</li>
        <li><b>polje je prazno</b>: današnji kurs još nije objavljen, pa važi <b>jučerašnji kurs</b>;</li>
        <li><b>u polju nije broj</b>: neko je pogrešio u kucanju, i to se <b>javi održavanju</b>.</li></ul>`],
      ["Dva paketa, dva autora", `
        <p>Biblioteku piše jedan tim, a menjačnicu drugi. Verzija 1.0 čita samo cele brojeve. U 1.1 je autor biblioteke zamenio <code>u32</code> sa <code>f64</code>, da prođu i decimale. Potpis funkcije <code>rate</code> je ostao isti, i vraća <code>f64</code> kao i ranije. Za autora je to popravka, pa je i broj verzije takav.</p>`],
      ["Pravo pitanje", `
        <p>Uz <code>u32</code> je menjan i tip greške: umesto <code>ParseIntError</code> unutra sada nastaje <code>ParseFloatError</code>. Da li je i to samo unutrašnja stvar? Zavisi od toga šta je biblioteka pokazala napolje. Tri rešenja pokazuju različito, i zato ista izmena ima tri različite posledice.</p>`],
    ],
    frames({ table, asked }) {
      const base = { look: ["odlučuje", "po razlogu"], edge: ["rate(lista, valuta)", "kurs ili greška"] }, f = [{ ...base, v: 1, rows: [], note: ["tri razloga traže tri različite odluke", "idle"], say: `Menjačnica traži kurs za valute: ${asked.map(code).join(", ")}. Kad kursa nema, nije svejedno zašto.` }], rows = [];
      asked.forEach((c, i) => {
        const r = look(table, c, 1);
        rows.push([why(r, 1), right(r), "found"]);
        f.push({ ...base, v: 1, at: i, rows: [...rows], note: ["uz verziju 1.0", "idle"], say: { ok: `${code(c)}: kurs postoji i ceo je broj. Nema šta da se odlučuje.`, unknown: `${code(c)} ne postoji u listi. Čekanje ne pomaže, pa se klijentu nudi druga valuta.`, empty: `${code(c)} je u listi, ali je polje prazno. To nije kvar: kurs će stići, a do tada važi jučerašnji.`, bad: `Uz ${code(c)} piše ${code(r.raw)}. ${look(table, c, 2).kind === "ok" ? "Verzija 1.0 čita samo cele brojeve, pa je za nju to pogrešan zapis." : "To nije broj, neko je pogrešio u kucanju."} Neko mora da pogleda.` }[r.kind] });
      });
      f.push({ ...base, v: 2, lState: "active", rows: [...rows], note: ["1.1: biblioteka čita i decimale, pa unutra nastaje druga greška", "active"], say: `Stiže verzija 1.1, koja čita i decimale. Potpis funkcije je isti. Promenilo se samo ono unutra: ${code("ParseIntError")} je postao ${code("ParseFloatError")}.` });
      const after = asked.map((c) => { const r = look(table, c, 2); return [why(r, 2), right(r), "found"]; }), moved = asked.filter((_, i) => after[i][1] !== rows[i][1]);
      f.push({ ...base, v: 2, rows: after, note: ["ovako treba da ostane, bez ijedne izmene u menjačnici", "found"], answer: join(asked, after.map((r) => r[1])), say: `${moved.length ? `Sa novom verzijom ${moved.map(code).join(", ")} dobija kurs. Ostale odluke` : "Odluke"} moraju da budu iste kao juče. Hoće li biti, zavisi od toga da li je menjačnica igde videla ono što je unutra.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. javan enum ----------
  const OK_HL = "Ok(value) => value.to_string(),";
  const open = {
    id: "enum", tab: "1. Javan enum", name: "Javan enum sa tuđim tipom", file: "public_enum", title: "Tuđi tip je postao deo tuđeg programa", height: H,
    lead: "Enum sa <code>From</code> i <code>source</code>, onako kako se i preporučuje unutar jednog programa. U varijanti <code>Number</code> stoji greška iz standardne biblioteke, i vidi je svako.",
    pro: "Pozivalac dobija sve: varijantu, uzrok i sve što uzrok ume da kaže", con: "Sve što je unutra je i obećano, pa se ni jedan tip ne može zameniti bez lomljenja tuđeg koda",
    article: [
      ["Odakle E0599", `
        <p>Autor menjačnice nije uradio ništa čudno. Varijanta je bila javna, u njoj <code>ParseIntError</code>, a ovaj ima metodu <code>kind()</code> koja kaže da je tekst bio prazan. Upotrebio je ono što mu je ponuđeno.</p>
<pre><code>error[E0599]: no method named \`kind\` found for reference
              \`&amp;ParseFloatError\` in the current scope
   *e.kind() == IntErrorKind::Empty
      ^^^^ private field, not a method</code></pre>
        <p><code>ParseFloatError</code> svoj razlog krije, pa popravka nije ni samo preimenovanje: prazno polje menjačnica više ne može da razlikuje od pogrešnog.</p>`],
      ["Šta je sve obećano", `
        <p>Tip u javnoj varijanti je isto toliko javan koliko i argument funkcije. Autor je hteo da obeća „kurs nije broj“, a obećao je i „brojeve čitam kao <code>u32</code>“. To drugo je nameravao da menja.</p>`],
      ["Zašto #[non_exhaustive] ne pomaže", `
        <p>Ta oznaka čuva od <b>nove</b> varijante. Ovde nove nema: <code>Number</code> je i dalje tu, a drugačije je ono u njoj. Doktest u <code>lib.rs</code> uz oznaku na enumu dobija E0308 čim varijanta nosi drugi tip.</p>`],
      ["Kada je baš ovo pravo", `
        <p>Unutar jednog programa. Tu su enum i <code>match</code> u istom paketu, menjaju se zajedno, i greška prevodioca je spisak posla, a ne tuđa nevolja. Vidi <a href="../error_enum/index.html">Error enum instead of String errors</a>.</p>`],
    ],
    frames({ table, asked }) {
      const base = { look: ["match", "ParseIntError::kind()"] }, e1 = { v: 1, edge: ["Unknown, Number(…)", "u njoj: ParseIntError"] }, e2 = { v: 2, edge: ["Unknown, Number(…)", "u njoj: ParseFloatError"] }, rows = [];
      const f = [{ ...base, ...e1, rows: [], note: ["menjačnica uz 1.0: prevodi se", "found"], hl: ["pub enum RateError {"], say: `Greška je javan enum. U kodu je već verzija 1.1; u 1.0 je u varijanti ${code("Number")} stajao ${code("ParseIntError")}, i menjačnica je pisana prema njemu.` }];
      asked.forEach((c, i) => {
        const r = look(table, c, 1);
        rows.push([{ ok: "nema greške", unknown: "Unknown", empty: "Number(ParseIntError: Empty)", bad: "Number(ParseIntError: InvalidDigit)" }[r.kind], right(r), "found"]);
        f.push({ ...base, ...e1, at: i, rows: [...rows], note: ["menjačnica uz 1.0: prevodi se", "found"], hl: [{ ok: OK_HL, unknown: 'Err(RateError::Unknown) => "druga valuta".into(),', empty: "if *e.kind() == IntErrorKind::Empty =>", bad: 'Err(RateError::Number(_)) => "javi održavanju".into(),' }[r.kind]], say: { ok: `${code(c)}: kurs je ${code(r.value)}.`, unknown: `${code(c)} ima svoju varijantu, ${code("Unknown")}, i svoju granu.`, empty: `${code(c)}: polje je prazno. Za to biblioteka nema varijantu, ali razlog piše u ${code("ParseIntError")}, pa menjačnica pita njega.`, bad: `${code(c)}: ${code(r.raw)} nije ceo broj. Varijanta je ista kao za prazno polje, a razlikuje ih samo razlog u njoj.` }[r.kind] });
      });
      f.push({ ...base, ...e2, lState: "active", bState: "compare", rows: [...rows], note: ["biblioteka 1.1: kod njenog autora se sve prevodi", "found"], hl: ["    Number(ParseFloatError),", "value.parse::<f64>().map_err(RateError::Number)"], say: `Autor biblioteke menja ${code("u32")} u ${code("f64")}. Tip greške se menja sa njim, a varijanta ga nosi na sebi, pred svima.` });
      f.push({ ...base, ...e2, pState: "compare", bState: "compare", dead: true, rows: [], note: ["error[E0599]: no method named `kind` found for reference `&ParseFloatError`", "compare"], hl: ["if *e.kind() == IntErrorKind::Empty =>"], say: `Menjačnica preuzme 1.1 i više se ne prevodi. ${code("ParseFloatError")} nema ${code("kind()")}. U menjačnici niko nije promenio ni slovo.` });
      f.push({ ...base, ...e2, pState: "compare", dead: true, rows: [], note: ["pošteno bi bilo objaviti 2.0, zbog izmene koju niko ne bi ni primetio", "compare"], hl: ["pub enum RateError {"], answer: BROKEN, say: `Autoru ostaju dva loša izbora: nova glavna verzija zbog jednog reda, ili da decimale nikad ne podrži. Obećao je više nego što je hteo.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. bez vrste ----------
  const blind = {
    id: "bezvrste", tab: "2. Bez vrste", name: "Skriveno sve, i razlog", file: "no_kind", title: "Prevodi se, a odlučuje pogrešno", height: H,
    lead: "Polja su sada skrivena, pa ništa iznutra ne piše u potpisu. Ali pozivalac i dalje mora da odluči, i razlog traži tamo gde ga nalazi: kroz <code>source()</code>.",
    pro: "Biblioteka sme da menja sve unutra, i tuđ kod se uvek prevede", con: "Odluka se donosi po pogođenom tipu uzroka, i tiho postane pogrešna kad se on promeni",
    article: [
      ["Kako se do ovoga dođe", `
        <p>Posle prvog rešenja ovo je prirodan korak: ako je smetalo to što se vidi, sakrij sve. Za program koji grešku samo ispiše, posao je time gotov. Naš mora da izabere između tri stvari, a biblioteka mu za to nije dala ništa sem rečenice i uzroka.</p>`],
      ["Zašto je gore od greške prevodioca", `
        <p><code>downcast_ref::&lt;ParseIntError&gt;()</code> je pitanje koje se postavlja dok program radi. Uz 1.1 odgovor je <code>None</code>, i izvršava se poslednja grana. Nema ni greške, ni upozorenja. Umesto jučerašnjeg kursa, održavanje svakog jutra dobije prijavu o kvaru kojeg nema.</p>`],
      ["Šta source() obećava", `
        <p>Dokumentacija za <code>std::error::Error</code> kaže da se kroz <code>source()</code> otkriva deo izvedbe <i>za otklanjanje grešaka</i>. Uzrok je dakle za dnevnik i za čoveka. Ako biblioteka želi da se neko osloni baš na tip uzroka, to mora da napiše u svojoj dokumentaciji; ćutanje nije obećanje.</p>`],
      ["Kada je dovoljno", `
        <p>Kad niko ništa ne odlučuje. Alat koji na svaku grešku ispiše poruku i stane ne treba vrste. Tada je i ovaj tip suvišan, jer isto daje <code>Box&lt;dyn Error&gt;</code>.</p>`],
    ],
    frames({ table, asked }) {
      const base = { look: ["source()", "traži ParseIntError"], edge: ["RateError", "rečenica i source()"] };
      const err = (r, v) => (r.kind === "ok" ? "nema greške" : r.kind === "unknown" ? "source: None" : `source: ${CAUSE[v]}`);
      const HL = { ok: "let Err(error) = rate(table, currency) else {", unknown: "let Some(cause) = error.source() else {" };
      const rows = [], f = [{ ...base, v: 1, rows: [], note: ["menjačnica uz 1.0: prevodi se", "found"], hl: ["pub struct RateError {"], say: `Greška je struktura sa skrivenim poljima. Menjačnica ne može da grana po njoj, pa zaviruje: ${code("source()")}, i onda pogađa kog je tipa uzrok.` }];
      asked.forEach((c, i) => {
        const r = look(table, c, 1);
        rows.push([err(r, 1), guess(r, 1), "found"]);
        f.push({ ...base, v: 1, at: i, rows: [...rows], note: ["menjačnica uz 1.0: prevodi se", "found"], hl: [HL[r.kind] ?? (r.kind === "empty" ? "Some(e) if *e.kind() == IntErrorKind::Empty => {" : '_ => "javi održavanju",')], say: { ok: `${code(c)}: greške nema, pa nema ni zavirivanja.`, unknown: `${code(c)}: uzroka nema. Menjačnica je isprobavanjem saznala da to znači „nema je u listi“. Nigde ne piše.`, empty: `${code(c)}: uzrok jeste ${code("ParseIntError")}, i kaže da je tekst bio prazan. Pogodak.`, bad: `${code(c)}: uzrok jeste ${code("ParseIntError")}, ali razlog nije prazno polje. Ostaje poslednja grana.` }[r.kind] });
      });
      f.push({ ...base, v: 2, lState: "active", rows: [...rows], note: ["menjačnica uz 1.1: prevodi se, bez upozorenja", "found"], hl: ["    cause: Option<ParseFloatError>,"], say: `Stiže 1.1. Polje je skriveno, pa promena njegovog tipa nikome ne smeta. Tako bar izgleda: menjačnica se prevela.` });
      const next = [...rows];
      let wrong = 0;
      asked.forEach((c, i) => {
        const r = look(table, c, 2), bad = guess(r, 2) !== right(r);
        wrong += bad;
        next[i] = [err(r, 2), guess(r, 2), bad ? "compare" : "found"];
        f.push({ ...base, v: 2, at: i, pState: bad ? "compare" : "idle", rows: [...next], note: [bad ? "downcast_ref::<ParseIntError>() vraća None" : "uz verziju 1.1", bad ? "compare" : "idle"], hl: [HL[r.kind] ?? (bad ? "match cause.downcast_ref::<ParseIntError>() {" : '_ => "javi održavanju",')], say: { ok: `${code(c)}: kurs je ${code(r.value)}.`, unknown: `${code(c)}: uzroka i dalje nema, pa je odluka ista.`, empty: `${code(c)}: polje je prazno kao i juče. Ali uzrok je sada ${code("ParseFloatError")}, pitanje dobija ${code("None")}, i <b>javlja se održavanju</b> umesto da se uzme jučerašnji kurs.`, bad: `${code(c)}: prava odluka, ali slučajno. I ovde je pitanje dobilo ${code("None")}, samo što je poslednja grana baš ta koja treba.` }[r.kind] });
      });
      f.push({ ...base, v: 2, rows: next, note: [wrong ? `pogrešnih odluka: ${wrong}, a niko nije obavešten` : "za ove valute su odluke tačne, ali samo zato što nijedno polje nije prazno", wrong ? "compare" : "seen"], hl: ["pub struct RateError {"], answer: join(asked, next.map((r) => r[1])), say: wrong ? `Prvo rešenje je menjačnicu bar zaustavilo. Ovo radi dalje i greši, a u kodu nema nijednog reda koji izgleda pogrešno.` : `Ovaj put je dobro prošlo. Čim neko polje ostane prazno, odluka će biti pogrešna, i to bez ijedne poruke.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. kind ----------
  const KIND = { unknown: "UnknownCurrency", empty: "NotPublished", bad: "Damaged" };
  const chosen = {
    id: "vrsta", tab: "3. kind()", name: "Neprozirna greška sa kind()", file: "with_kind", title: "Obećana je vrsta, a ne ono što je unutra", height: H, best: true,
    lead: "Polja su skrivena, a na jedino pitanje koje pozivaocu treba biblioteka odgovara sama: <code>kind()</code>. Vrsta ima koliko i odluka, i imenovane su njenim rečima.",
    pro: "Unutra sme sve da se menja, a odluka pozivaoca stoji na onome što je zaista obećano", con: "Više koda, i pozivalac dobija samo ona pitanja kojih se autor setio",
    article: [
      ["Ideja", `
        <p>Greška ima dva čitaoca. Program pita <b>šta da radim</b>, i njemu treba kratak, stalan spisak: to je <code>ErrorKind</code>. Čovek pita <b>šta se desilo</b>, i njemu trebaju svi detalji: to su <code>Display</code> i <code>source()</code>. Prvo rešenje je oba posla dalo istom enumu, drugo je prvi posao preskočilo.</p>`],
      ["Zašto izmena više ne prolazi napolje", `
        <p>U javnim potpisima piše <code>ErrorKind</code>, <code>f64</code> i <code>&amp;str</code>. <code>ParseFloatError</code> se pominje samo u telu funkcije, odakle ga uzima kutija <code>Box&lt;dyn Error + Send + Sync&gt;</code>. Zato zamena <code>u32</code> sa <code>f64</code> ne može da pokvari ničije prevođenje. Ni odluku: vrsta se bira na mestu gde greška nastaje, i bira je onaj ko taj kod menja.</p>`],
      ["Prazno polje je dobilo ime", `
        <p>U prva dva rešenja je „kurs još nije objavljen“ bilo zaključak menjačnice, izveden iz <code>IntErrorKind::Empty</code>. Sada ga izgovara biblioteka, i to pre čitanja broja. To je i najkorisniji deo posla: pitanje „koje vrste?“ natera autora da nabroji šta njegovi korisnici rade.</p>`],
      ["Zamke", `
        <ul><li><b>Javan <code>impl From&lt;ParseFloatError&gt;</code>.</b> Pogodan je za <code>?</code> u biblioteci, ali ga vide i drugi, pa je tuđi tip opet obećan. Ovde stoji <code>map_err</code>. Da takvog <code>From</code> nema, proverava doktest: E0277.</li>
        <li><b>Vrste koje prepisuju unutrašnjost.</b> <code>ErrorKind::ParseFloat</code> je isto curenje, samo pod drugim imenom. Vidi sliku u tabu Dublje.</li>
        <li><b><code>downcast</code> je i dalje moguć.</b> Ko prođe kroz <code>source()</code> može da pogađa tip kao u drugom rešenju. Razlika je u tome što više nema razloga.</li>
        <li><b>Grana <code>_</code></b> je kod korisnika obavezna, jer je <code>ErrorKind</code> označen sa <code>#[non_exhaustive]</code>. Šta u nju napisati: <a href="../non_exhaustive/index.html">#[non_exhaustive]</a>.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>Send + Sync</code> uz <code>dyn Error</code> treba staviti odmah: bez toga greška ne može u drugu nit, a naknadno dodavanje je opet izmena napolju. <code>as_deref()</code> od <code>Option&lt;Box&lt;…&gt;&gt;</code> pravi <code>Option&lt;&amp;…&gt;</code>, a <code>map</code> skida <code>Send + Sync</code>, jer ih potpis <code>source</code> ne pominje.</p>`],
    ],
    frames({ table, asked }) {
      const base = { look: ["match", "error.kind()"], edge: ["RateError", "kind(): ErrorKind"] };
      const err = (r) => (r.kind === "ok" ? "nema greške" : `kind: ${KIND[r.kind]}`);
      const USE = { ok: OK_HL, unknown: 'ErrorKind::UnknownCurrency => "druga valuta",', empty: 'ErrorKind::NotPublished => "jučerašnji kurs",', bad: '_ => "javi održavanju",' };
      const MAKE = { ok: "value.parse::<f64>().map_err(|cause| RateError {", unknown: ".ok_or_else(|| plain(ErrorKind::UnknownCurrency))?;", empty: "return Err(plain(ErrorKind::NotPublished));", bad: "kind: ErrorKind::Damaged," };
      const rows = [], f = [{ ...base, v: 1, bState: "active", rows: [], note: ["menjačnica uz 1.0: prevodi se", "found"], hl: ["pub enum ErrorKind {", "pub fn kind(&self) -> ErrorKind {"], say: `Napolje ide samo vrsta. Spisak ima tri reda, jer menjačnica donosi tri odluke, i nijedan red ne kaže kako se broj čita.` }];
      asked.forEach((c, i) => {
        const r = look(table, c, 1);
        rows.push([err(r), right(r), "found"]);
        f.push({ ...base, v: 1, at: i, rows: [...rows], note: ["menjačnica uz 1.0: prevodi se", "found"], hl: r.kind === "ok" ? [USE.ok] : [MAKE[r.kind], USE[r.kind]], say: { ok: `${code(c)}: kurs je ${code(r.value)}.`, unknown: `${code(c)}: biblioteka zna da valute nema, i to kaže svojom rečju. Uzroka nema, i ne mora ga biti.`, empty: `${code(c)}: prazno polje biblioteka prepozna pre čitanja broja. Menjačnica više ne izvodi zaključak iz tuđeg tipa.`, bad: `${code(c)}: zapis je oštećen. Zašto tačno, ostaje u ${code("cause")}, za dnevnik.` }[r.kind] });
      });
      f.push({ ...base, v: 2, lState: "active", rows: [...rows], note: ["menjačnica uz 1.1: prevodi se, i nema šta da se promeni", "found"], hl: ["cause: Option<Box<dyn Error + Send + Sync>>,"], say: `Stiže 1.1. U kutiju sada ulazi ${code("ParseFloatError")}. U tipu kutije se to ne vidi, a vrsta je ostala ista.` });
      const next = [...rows];
      asked.forEach((c, i) => {
        const r = look(table, c, 2);
        next[i] = [err(r), right(r), "found"];
        f.push({ ...base, v: 2, at: i, rows: [...next], note: ["uz verziju 1.1", "idle"], hl: [r.kind === "ok" ? USE.ok : USE[r.kind]], say: { ok: `${code(c)}: kurs je ${code(r.value)}${look(table, c, 1).kind === "ok" ? "" : ". Zbog ovoga je nova verzija i napravljena"}.`, unknown: `${code(c)}: ista vrsta, ista odluka.`, empty: `${code(c)}: i dalje ${code("NotPublished")}, pa važi jučerašnji kurs. Ovde je drugo rešenje pogrešilo.`, bad: `${code(c)}: i dalje ${code("Damaged")}. Uzrok je drugog tipa, i to se vidi samo u dnevniku.` }[r.kind] });
      });
      f.push({ ...base, v: 2, bState: "found", rows: next, note: ["izmenjenih redova u menjačnici: 0", "found"], hl: ["pub fn kind(&self) -> ErrorKind {"], answer: join(asked, next.map((r) => r[1])), say: `Sve odluke su ispravne, a menjačnica nije dirana. Biblioteka je zadržala pravo da menja ono unutra, jer to nikad nije ni pokazala.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: neprozirna greška sa kind()",
    verdict: () => `<p>Ista izmena, jedan zamenjen tip duboko u biblioteci, u prvom rešenju zaustavi tuđe prevođenje, u drugom tiho promeni odluku, a u trećem je niko ne primeti. Razlika je samo u tome šta je biblioteka pokazala napolje.</p>
      <ul><li><b>Gde izabrano gubi:</b> unutar jednog programa. Kad se greška i njen <code>match</code> menjaju zajedno, običan enum je kraći, nosi podatke u varijantama, a za novu varijantu prevodilac nađe svako mesto.</li>
      <li><b>I gde još:</b> kad se autor ne seti nekog pitanja. Uz enum korisnik do podatka dođe sam, a ovde mora da čeka novu verziju biblioteke.</li>
      <li><b>I u testovima pozivaoca:</b> polja su skrivena, pa menjačnica ne može sama da napravi <code>RateError</code>. Ako korisnicima to treba, biblioteka može da ponudi pravljenje iz same vrste, kao što <code>io::Error</code> ima <code>From&lt;ErrorKind&gt;</code>.</li>
      <li><b>Brzina nije merena.</b> Kutija za uzrok se pravi samo kad je zapis oštećen.</li></ul>`,
    article: [
      ["Ista izmena, tri posledice", `
        <table><thead><tr><th></th><th>javan enum</th><th>bez vrste</th><th>kind()</th></tr></thead><tbody>
        <tr><td>u javnom potpisu</td><td>varijante i <code>ParseIntError</code></td><td>ništa iznutra</td><td><code>ErrorKind</code></td></tr>
        <tr><td>po čemu se odlučuje</td><td>po varijanti i uzroku</td><td>po pogođenom tipu</td><td>po vrsti</td></tr>
        <tr><td>menjačnica uz 1.1</td><td><b>E0599</b></td><td>prevodi se</td><td>prevodi se</td></tr>
        <tr><td>prazno polje uz 1.1</td><td>nema programa</td><td><b>javi održavanju</b></td><td>jučerašnji kurs</td></tr></tbody></table>
        <p>Prevođenje proveravaju doktestovi, koji su posebni paketi, a odluke test <code>page_example</code>: isti izvorni kod menjačnice pušten uz obe verzije.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>javan enum</th><th>bez vrste</th><th>kind()</th></tr></thead><tbody>
        <tr><td>drugi način čitanja broja</td><td>nova glavna verzija</td><td>ništa, a odluke korisnika mogu tiho da se promene</td><td>ništa</td></tr>
        <tr><td>lista stiže preko mreže, pa veza može da pukne</td><td>nova varijanta, E0004 kod korisnika</td><td>nov uzrok, korisnik ga ne prepoznaje</td><td>nova vrsta; kod korisnika pada u <code>_</code></td></tr>
        <tr><td>korisnik hoće da zna koji je znak pogrešan</td><td>pita uzrok u varijanti</td><td>pogađa tip uzroka</td><td>nova metoda na <code>RateError</code></td></tr>
        <tr><td>poruka na drugom jeziku</td><td>po varijanti</td><td>po rečenici, dok je neko ne promeni</td><td>po vrsti</td></tr>
        <tr><td>korisnikov test hoće lažnu grešku</td><td>napravi je sam</td><td>ne može</td><td>ne može, dok biblioteka ne ponudi <code>From&lt;ErrorKind&gt;</code></td></tr></tbody></table>`],
      ["U standardnoj biblioteci i poznatim paketima", `
        <ul><li><b><code>std::io::Error</code></b> je baš ovaj oblik: neprozirna struktura, <code>kind()</code> koji vraća <code>io::ErrorKind</code>, i <code>#[non_exhaustive]</code> na vrsti. Ispod je na svakom sistemu nešto drugo, a <code>ErrorKind::NotFound</code> je svuda isti.</li>
        <li>Jedna sitnica proverena testom: kad <code>io::Error</code> omota tuđu grešku, njen tekst postaje tekst cele greške, pa <code>source()</code> tu grešku preskoči. Dobija se kroz <code>get_ref()</code>. Tako se u ispisu ništa ne pojavi dvaput.</li>
        <li><b><code>ParseIntError</code></b> ima <code>kind()</code>, a <code>ParseFloatError</code> u Rustu 1.91 nema: razlog postoji, ali se ne može pitati. Prvo rešenje je palo tačno na toj razlici.</li>
        <li><b><code>serde_json::Error</code></b> umesto <code>kind()</code> ima <code>classify()</code>, sa četiri vrste: <code>Io</code>, <code>Syntax</code>, <code>Data</code> i <code>Eof</code>. <b><code>reqwest::Error</code></b> ima pitanja: <code>is_timeout()</code>, <code>is_connect()</code>. Provereno u izvornom kodu verzija 1.0.151 i 0.12.28.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pitanja umesto vrste.</b> <code>error.is_not_published()</code>, kao kod <code>reqwest</code>. Korisnik nema <code>match</code>, pa nema ni granu <code>_</code>. Dobro kad je pitanja malo i kad na jednu grešku dva mogu da budu tačna.</li>
        <li><b>Enum bez tuđih tipova.</b> <code>enum RateError { UnknownCurrency, NotPublished, Damaged }</code>, bez polja. Ne otkriva ništa, i kraći je. Ali nema gde da ponese uzrok, pa dnevnik ostane bez njega, a polje se kasnije ne može dodati bez lomljenja. Za malu biblioteku je sasvim dobar izbor.</li>
        <li><b><code>Box&lt;dyn Error&gt;</code> u javnom potpisu.</b> Drugo rešenje bez ijednog reda koda, i sa istom manom.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const READERS = [["program", "šta da radim?"], ["čovek", "šta se desilo?"], ["dnevnik", "zašto tačno?"]];
  const readers = {
    label: "Jedna greška, tri čitaoca", height: 262,
    frames: () => [
      { on: -1, v: 1, say: "Greška iz verzije 1.0, za zapis <code>USD=1O5</code>. Vrsta i uzrok su privatna polja, a rečenica se sastavlja iz vrste. Desno su tri čitaoca." },
      { on: 0, v: 1, say: "Program pita <code>kind()</code>. Odgovor je iz kratkog spiska i na njemu se sme graditi odluka." },
      { on: 1, v: 1, say: "Čovek čita <code>Display</code>: jedna rečenica, bez unutrašnjih imena. Sme da se popravi u svakoj verziji, pa program po njoj ne treba da odlučuje." },
      { on: 2, v: 1, say: "Dnevnik ide kroz <code>source()</code> i zapisuje i tuđu rečenicu. Ovde detalji ne smetaju, nego pomažu." },
      { on: 2, v: 2, say: "Verzija 1.1: uzrok je drugog tipa. Promenio se samo donji red, onaj koji nije obećan. Gornja dva su ista kao pre." },
    ],
    draw(f) {
      const E = [["kind", "Damaged"], ["Display", "kurs nije ispravan broj"], ["source()", f.v === 1 ? "invalid digit found in string" : "invalid float literal"]];
      const m = [label("l1", 16, 28, "RateError"), label("l2", 560, 28, "ko čita")];
      E.forEach(([t, v], i) => {
        const y = 42 + i * 72, a = { x: 16, y, w: 330, h: 56 }, b = { x: 560, y, w: 184, h: 56 }, on = f.on === i;
        m.push(...box(`e${i}`, a, t, { lines: [v], state: on ? (f.v === 2 ? "compare" : "active") : f.on > i ? "seen" : "idle" }));
        m.push(...box(`r${i}`, b, READERS[i][0], { lines: [READERS[i][1]], state: on ? "found" : f.on > i ? "seen" : "idle" }));
        m.push(...wire(`w${i}`, a, b, { label: ["obećano", "za ekran", "nije obećano"][i], state: on ? "active" : "idle" }));
      });
      return m;
    },
  };
  const CAUSES = ["veza je istekla", "server vraća 503", "polje je prazno", "u polju nije broj", "tekst nije UTF-8", "red je prekinut", "lozinka je istekla"];
  const GROUPS = [["Unavailable", "probaj ponovo", [0, 1]], ["NotPublished", OLD, [2]], ["Damaged", REPORT, [3, 4, 5]], ["LoginExpired", "traži novu prijavu", [6]]];
  const COPIES = ["Timeout", "Status503", "EmptyField", "ParseFloat", "Utf8"];
  const kinds = {
    label: "Vrsta ima koliko i odluka", height: 312,
    frames: () => [
      { n: 5, mode: "none", say: "Ista biblioteka, kad listu bude preuzimala preko mreže. Levo je pet stvari koje mogu da pođu naopako." },
      { n: 5, mode: "copy", say: "Najlakše je dati svakoj svoju vrstu. Ali <code>ParseFloat</code> i <code>Utf8</code> su opet ono unutra, a u desnoj koloni se iste odluke ponavljaju." },
      { n: 5, mode: "group", say: "Bolje je krenuti zdesna: <b>šta će pozivalac uraditi?</b> Tri odluke, dakle tri vrste. Uzroka može da bude koliko god." },
      { n: 6, mode: "group", say: "Nov uzrok, a odluka već postoji: ulazi u <code>Damaged</code>. Korisnici ne menjaju ništa, i nemaju šta da saznaju." },
      { n: 7, mode: "group", say: "Nov uzrok koji traži <b>novu odluku</b> je nova vrsta. Kod starih korisnika pada u <code>_</code>. Zato vrsta nosi <code>#[non_exhaustive]</code> od prvog dana." },
    ],
    draw(f) {
      const Y = (i) => 40 + i * 38, m = [label("l1", 16, 28, "šta se desilo"), label("l2", 310, 28, "vrsta"), label("l3", 552, 28, "odluka")];
      for (let i = 0; i < f.n; i++) m.push(mark.cell(`c${i}`, 16, Y(i), 222, 30, CAUSES[i], { size: 13, state: i >= 5 && i === f.n - 1 ? "active" : "idle" }));
      const row = (key, y, name, act, from, state) => {
        m.push(mark.cell(`k_${key}`, 310, y, 172, 30, name, { size: 13, state }), mark.cell(`d_${key}`, 552, y, 192, 30, act, { size: 13, state }), mark.link(`a_${key}`, 485, y + 15, 549, y + 15, { arrow: true, state: "idle" }));
        for (const i of from) m.push(mark.link(`w${i}`, 241, Y(i) + 15, 307, y + 15, { arrow: true, state: "idle" }));
      };
      if (f.mode === "copy") COPIES.forEach((t, i) => row(t, Y(i), t, GROUPS.find((g) => g[2].includes(i))[1], [i], [2].includes(i) ? "idle" : "compare"));
      if (f.mode === "group") for (const [t, act, all] of GROUPS) {
        const from = all.filter((i) => i < f.n);
        if (from.length) row(t, all.reduce((s, i) => s + Y(i), 0) / all.length, t, act, from, t === "LoginExpired" ? "active" : "found");
      }
      return m;
    },
  };

  LC.start({
    title: "Opaque error with kind()", group: "Error handling", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Biblioteka napolje pokazuje vrstu greške, a ne ono što je unutra, pa sme da se menja a da tuđ kod ne pukne.",
    input: {
      fields: [{ id: "table", label: "kursna lista", size: 38 }, { id: "asked", label: "tražene valute", size: 20 }],
      presets: [
        { label: "Četiri ishoda", values: { table: "EUR=117, USD=, CHF=125.4", asked: "EUR, USD, CHF, JPY" } },
        { label: "Slovo O umesto nule", values: { table: "EUR=117, GBP=1O5", asked: "EUR, GBP" } },
        { label: "Ništa još nije objavljeno", values: { table: "EUR=, USD=", asked: "EUR, USD" } },
        { label: "Bez praznih polja", values: { table: "EUR=117.2, USD=101", asked: "USD, EUR, JPY" } },
        { label: "Prazna lista", values: { table: "", asked: "EUR" } },
      ],
      parse({ table, asked }) {
        const pairs = table.trim() ? table.split(",").map((p) => p.trim()) : [], list = asked.split(",").map((c) => c.trim());
        if (pairs.length > 5) throw new Error("Lista za prikaz ima najviše pet valuta.");
        for (const p of pairs) if (!/^[A-Z]{3}=[0-9O.]{0,7}$/.test(p)) throw new Error(`„${p}“: treba oblik EUR=117.2; posle znaka = do sedam cifara i tačaka (i slovo O, za grešku u kucanju), ili ništa.`);
        if (list.length > 4) throw new Error("Za prikaz najviše četiri tražene valute.");
        for (const c of list) if (!/^[A-Z]{3}$/.test(c)) throw new Error(`„${c}“: oznaka valute ima tri velika slova.`);
        const out = pairs.map((p) => p.split("="));
        for (const names of [out.map((p) => p[0]), list]) if (new Set(names).size < names.length) throw new Error("Svaka valuta može da se navede samo jednom.");
        return { table: out, asked: list };
      },
      random(rnd) {
        const all = ["EUR", "USD", "CHF", "GBP", "JPY"], pick = (a) => a[Math.floor(rnd() * a.length)], some = () => all.map((c) => [rnd(), c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
        return { table: some().slice(0, Math.floor(rnd() * 6)).map((c) => [c, pick(["", "117", "125.4", "1O5", ".", "5.", ".5", "1.2.3", "007", "0"])]), asked: some().slice(0, 1 + Math.floor(rnd() * 4)) };
      },
      // Napisano bez scena: čitanje broja je ovde prepušteno samom JavaScript-u.
      valid({ table, asked }, answer, { id }) {
        if (id === "enum") return answer === "ne prevodi se: E0599";
        const known = new Map(table);
        return answer === asked.map((c) => {
          const text = known.get(c), n = Number(text);
          if (text === undefined) return `${c}: druga valuta`;
          if (text === "") return `${c}: ${id === "bezvrste" ? "javi održavanju" : "jučerašnji kurs"}`;
          return `${c}: ${Number.isNaN(n) ? "javi održavanju" : n}`;
        }).join(", ");
      },
    },
    scenes: [task, open, blind, chosen],
    compare,
    deep: {
      figures: { Struktura: readers, Rešenje: kinds },
      article: [
        ["Problem", `
          <p>Greška je deo javnog potpisa kao i svaki drugi povratni tip, ali se tako retko gleda. Autor pažljivo bira šta funkcija prima i vraća, a u varijantu greške stavi šta god mu je pri ruci: tip iz baze, iz biblioteke za mrežu, iz čitača brojeva. Od tog dana svaka od tih biblioteka je deo njegovog obećanja. Zamena jedne drugom je tada izmena koja lomi, čak i kad se spolja ništa drugo ne vidi.</p>`],
        ["Rešenje", `
          <p>Odvojiti ono što je obećano od onoga što je samo korisno znati. Obećana je vrsta; uzrok je tu, ali iza <code>dyn Error</code>, bez imena. Najteže je izabrati vrste, i za to postoji dobro pitanje: koliko različitih stvari pozivalac može da uradi?</p>`],
        ["Analogija", `
          <p>Lampica na kontrolnoj tabli automobila. Crvena znači „stani“, žuta „svrati do servisa“. Vozač po njima odlučuje, i radi isto u svakom modelu. Šifru kvara čita majstor, svojim uređajem, i ona se od modela do modela razlikuje. Proizvođač sme da promeni senzor, ali ne i značenje crvene lampice.</p>`],
        ["Struktura", `
          <ul><li><b><code>RateError</code></b>: javna struktura sa privatnim poljima. Čitanje polja spolja daje E0616.</li>
          <li><b><code>ErrorKind</code></b>: javan, <code>Copy</code>, bez podataka, <code>#[non_exhaustive]</code>.</li>
          <li><b><code>kind()</code></b>: jedini put od greške do odluke.</li>
          <li><b><code>Display</code> i <code>source()</code></b>: za čoveka i za dnevnik.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Biblioteka se objavljuje, ili je koristi drugi tim koji se ne menja u istom trenutku.</li>
          <li>Unutra stoji tuđa biblioteka koja bi jednom mogla da se zameni.</li>
          <li>Uzroka je mnogo, a odluka malo.</li>
          <li><b>Ne:</b> u samom programu, gde se sve menja zajedno. Tu enum daje više, za manje koda.</li>
          <li><b>Ne:</b> kad pozivaocu zaista trebaju podaci iz greške, na primer koji red fajla je loš. Tada uz <code>kind()</code> idu i metode kao <code>line()</code>, ili enum sa <b>sopstvenim</b> poljima.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Nabroj šta pozivalac može da uradi kad ne uspe. Svaka stavka je jedna vrsta, sa imenom iz tvoje oblasti: <code>NotPublished</code>, a ne <code>Empty</code>.</li>
          <li>Napravi strukturu sa privatnim poljima <code>kind</code> i <code>cause</code>, i metodu <code>kind()</code>.</li>
          <li>Označi vrstu sa <code>#[non_exhaustive]</code> pre prve objave. Posle je kasno.</li>
          <li>Vrstu dodeli tamo gde greška nastaje, kroz <code>map_err</code>. Javan <code>From</code> iz tuđe greške ne piši.</li>
          <li>Pre objave pretraži javne potpise: nijedan tuđi tip greške ne sme da se pojavi, ni u varijanti, ni u <code>From</code>, ni u metodi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> biblioteka ispod može da se zameni bez nove glavne verzije.</li>
          <li><b>Za:</b> korisnik odlučuje po imenima iz svoje oblasti, a ne po tome kako je čitanje izvedeno.</li>
          <li><b>Za:</b> uzrok se ne gubi, pa je dnevnik jednako bogat.</li>
          <li><b>Protiv:</b> dva tipa umesto jednog, i ručno pisani <code>Display</code> i <code>source</code>.</li>
          <li><b>Protiv:</b> vrsta ne nosi podatke, pa za svaki podatak treba metoda.</li>
          <li><b>Protiv:</b> zbog obavezne grane <code>_</code> novu vrstu korisnik ne primeti sam.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../error_enum/index.html"><b>Error enum instead of String errors</b></a>: prvi korak, i pravi izbor unutar jednog programa.</li>
          <li><a href="../non_exhaustive/index.html"><b>#[non_exhaustive]</b></a>: čuva od nove varijante, a ova strana od izmene u postojećoj.</li>
          <li><a href="../error_context/index.html"><b>Error context and source chain</b></a>: šta sve ide u lanac koji čita dnevnik.</li>
          <li><a href="../from_errors/index.html"><b>From for errors instead of map_err</b></a>: unutar programa <code>From</code> štedi kod, a na granici biblioteke otkriva tuđi tip.</li>
          <li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: isto sredstvo, tamo da vrednost ostane ispravna.</li>
          <li><a href="../public_api/index.html"><b>Re-export the public API</b></a>: isto pitanje za module, šta korisnik sme da vidi.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/io/struct.Error.html" target="_blank" rel="noopener">std::io::Error</a>, <a href="https://doc.rust-lang.org/std/io/enum.ErrorKind.html" target="_blank" rel="noopener">std::io::ErrorKind</a>, <a href="https://doc.rust-lang.org/std/error/trait.Error.html" target="_blank" rel="noopener">std::error::Error</a>, <a href="https://doc.rust-lang.org/cargo/reference/semver.html" target="_blank" rel="noopener">šta je izmena koja lomi</a> i <a href="https://doc.rust-lang.org/error_codes/E0616.html" target="_blank" rel="noopener">E0616</a>.</p>`],
      ],
    },
  });
})();
