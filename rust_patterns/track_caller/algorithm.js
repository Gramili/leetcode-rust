// #[track_caller]: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });

  // Brojevi redova u fajlovima iz src/; proverava ih test page_example.
  const LINES = {
    plain: { check: 16, share: 22, calls: [27, 28, 30] },
    one_level: { check: 17, share: 23, calls: [28, 29, 31] },
    whole_chain: { check: 17, share: 24, calls: [29, 30, 32] },
  };
  const CALL = ['row("plaćeno", day.paid, day.orders),', 'row("vraćeno", day.returned, day.paid),', 'row("pohvale", day.praise, day.reviews),'];
  const rowsOf = (d) => [["plaćeno", d.paid, d.orders], ["vraćeno", d.returned, d.paid], ["pohvale", d.praise, d.reviews]];
  const percent = ([name, part, total]) => `${name}: ${Math.floor((part * 100) / total)} %`;
  const first = (d) => rowsOf(d).findIndex((r) => r[2] === 0);
  const NONE = ["nema porudžbina", "ništa nije plaćeno", "nema ocena"];

  // ---------- zajednički crtež ----------
  // Levo tri poziva u report, pa row, pa share. Ispod row i share stoji mesto koje svaka funkcija zna.
  const CY = (i) => 38 + i * 50, ROW = { x: 372, y: 78, w: 150, h: 60 }, SHARE = { x: 594, y: 78, w: 150, h: 60 };
  const board = (f, d) => {
    const m = [label("l1", 16, 24, "report"), label("l2", 372, 24, "ko poziva koga")], rows = rowsOf(d);
    rows.forEach(([name, part, total], i) => {
      const state = f.point === "call" && f.at === i ? "found" : f.blur ? "compare" : f.at === i ? "active" : f.done > i ? "seen" : "idle";
      m.push(mark.cell(`c${i}`, 16, CY(i), 290, 40, `${f.lines ? `${f.lines.calls[i]}  ` : ""}row("${name}", ${part}, ${total})`, { size: 12, state }));
      m.push(mark.link(`w${i}`, 309, CY(i) + 20, 368, 98 + i * 10, { arrow: true, state: f.at === i || f.blur ? "active" : "idle" }));
    });
    const inRow = f.at != null && (f.deep ?? 0) >= 1, inShare = (f.deep ?? 0) >= 2;
    m.push(...box("row", ROW, "row", { lines: [f.marks?.[0] ? "#[track_caller]" : "sastavlja red"], state: f.point === "row" ? "compare" : inRow ? "active" : "idle" }));
    m.push(...box("share", SHARE, "share", { lines: [f.marks?.[1] ? "#[track_caller]" : "total > 0 ?"], state: f.point === "check" ? "compare" : inShare ? "active" : "idle" }));
    m.push(...wire("wrs", ROW, SHARE, { state: inShare ? "active" : "idle" }));
    if (f.lines) {
      m.push(mark.cell("pr", 372, 150, 150, 26, f.knows?.[0] ?? "", { size: 12, round: true, state: f.knows?.[0] ? (f.marks[0] ? "found" : "seen") : "ghost" }));
      m.push(mark.cell("ps", 594, 150, 150, 26, f.knows?.[1] ?? "", { size: 12, round: true, state: f.knows?.[1] ? (f.marks[1] ? "found" : "seen") : "ghost" }));
    }
    m.push(mark.cell("msg", 16, 202, 728, 34, f.msg?.[0] ?? "", { size: 13, state: f.msg?.[1] ?? "idle" }));
    rows.forEach((r, i) => m.push(mark.cell(`o${i}`, 16 + i * 246, 252, 236, 32, f.crash ? "" : f.done > i ? percent(r) : "", { size: 13, state: f.crash ? "ghost" : f.done > i ? "found" : "idle" })));
    return m;
  };
  const H = 300;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Poruka je tačna, a ne kaže ko je pogrešio", height: H,
    lead: "Dnevni izveštaj tri puta računa procenat, istom pomoćnom funkcijom. Ona s pravom odbija da deli nulom. Pitanje je na koji red u programu treba da pokaže.",
    article: [
      ["Šta se tačno traži", `
        <p><code>report</code> ispisuje tri reda: koliko je porudžbina plaćeno, koliko je plaćenog vraćeno i koliko ocena je pohvala. Svaki red pravi <code>row</code>, a procenat računa <code>share(part, total)</code>, koja traži da <code>total</code> ne bude nula.</p>
        <p>Dan bez ijedne ocene je običan dan. Zaboravio je onaj ko je pisao <code>report</code>: tu je trebalo pitati ima li ocena. Poruka o panici treba da odvede pravo na taj red.</p>`],
      ["Zašto panika, a ne Result", `
        <p>Uslov „<code>total</code> nije nula“ proverava onaj ko zove, i piše u dokumentaciji funkcije. Ko ga prekrši, pogrešio je u kodu, a ne u podacima. Gde je ta granica, piše na strani <a href="../panic_or_result/index.html">Panic or Result</a>. Ovde se pretpostavlja da je panika pravi izbor, i gleda se samo <b>šta u njoj piše</b>.</p>`],
      ["Red u kom se pukne i red u kom se pogrešilo", `
        <p>Rust uz svaku paniku ispiše fajl i red. Kad se pogreši na licu mesta, to je isti red. Kod pomoćne funkcije nije: pukne u njoj, a pogrešio je neko drugi. Što je pomoćna funkcija korisnija, to je poziva više mesta, i to je poruka manje korisna.</p>`],
    ],
    frames(d) {
      const bad = first(d), rows = rowsOf(d), f = [{ done: 0, say: `Tri poziva u ${code("report")}, a svi idu kroz iste dve funkcije: ${code("row")} pa ${code("share")}.` }];
      rows.forEach((r, i) => {
        if (bad >= 0 && i > bad) return;
        if (i === bad) f.push({ at: i, deep: 2, done: i, point: "check", say: `Red „${r[0]}“: ${code(`share(${r[1]}, 0)`)}. Drugi broj je nula, jer ${NONE[i]}. Procenat od ničega ne postoji, i ${code("share")} odbija da računa.` });
        else f.push({ at: i, deep: 2, done: i + 1, say: `Red „${r[0]}“: ${r[1]} od ${r[2]}. Ispisuje se ${code(percent(r))}.` });
      });
      if (bad < 0) {
        f.push({ done: 3, msg: ["nijedan ukupan broj nije nula", "found"], answer: rows.map(percent).join(" / "), say: `Izveštaj je gotov i ništa nije puklo. U kodu i dalje nema nijednog pitanja „ima li ocena?“.` });
        return f;
      }
      f.push({ at: bad, deep: 2, done: bad, point: "check", crash: true, msg: ["share: total je 0", "compare"], say: `Program staje, i izveštaja nema. Poruka tačno kaže šta je bilo pogrešno. Ostaje pitanje gde to treba popraviti.` });
      f.push({ done: bad, crash: true, blur: true, msg: ["share: total je 0, a poziva je tri", "compare"], say: `Iz same poruke su sva tri poziva jednako sumnjiva. Ovde ih je tri; pomoćnu funkciju u stvarnom programu poziva mnogo više mesta.` });
      f.push({ at: bad, done: bad, crash: true, point: "call", msg: [`ovaj poziv treba popraviti: „${rows[bad][0]}“`, "found"], answer: `pogrešan poziv: ${rows[bad][0]}`, say: `Popravlja se ovaj red: pre njega treba pitati da li ${["ima porudžbina", "je išta plaćeno", "ima ocena"][bad]}. Traži se da nas poruka dovede pravo ovamo.` });
      return f;
    },
    draw: board,
  };

  // ---------- scene sa kodom ----------
  /** `marks` kaže da li oznaku imaju row i share. Mesto se penje dok god funkcija nosi oznaku. */
  const run = (file, marks, text) => (d) => {
    const lines = LINES[file], bad = first(d), rows = rowsOf(d), stop = !marks[1] ? "check" : !marks[0] ? "row" : "call";
    const base = { lines, marks }, f = [{ ...base, done: 0, ...text.start }];
    const knows = (i) => [marks[0] ? `poziv: ${lines.calls[i]}` : "", marks[1] ? `poziv: ${marks[0] ? lines.calls[i] : lines.share}` : ""];
    rows.forEach((r, i) => {
      if (bad >= 0 && i >= bad) return;
      f.push({ ...base, at: i, deep: 2, done: i + 1, knows: knows(i), hl: [CALL[i]], say: text.good(r, i, lines) });
    });
    if (bad < 0) { f.push({ ...base, done: 3, msg: ["nijedan ukupan broj nije nula", "found"], hl: ["pub fn report(day: &Day) -> Vec<String> {"], answer: rows.map(percent).join(" / "), say: text.fine }); return f; }
    const line = stop === "check" ? lines.check : stop === "row" ? lines.share : lines.calls[bad], at = `${file}.rs:${line}`;
    f.push({ ...base, at: bad, deep: 1, done: bad, knows: [knows(bad)[0], ""], hl: [CALL[bad]], say: text.enter(rows[bad], lines.calls[bad]) });
    f.push({ ...base, at: bad, deep: 2, done: bad, knows: knows(bad), hl: ['format!("{name}: {} %", share(part, total))'], say: text.pass(lines, lines.calls[bad]) });
    f.push({ ...base, at: bad, deep: 2, done: bad, knows: knows(bad), point: stop, crash: true, msg: [`panicked at ${at}: share: total je 0`, stop === "call" ? "found" : "compare"], hl: ['assert!(total > 0, "share: total je 0");', ...(stop === "row" ? ["share(part, total))"] : [])], say: text.panic(line) });
    f.push({ ...base, ...(stop === "call" ? { at: bad, point: "call" } : { blur: true, point: stop }), done: bad, crash: true, msg: [`panicked at ${at}: share: total je 0`, stop === "call" ? "found" : "compare"], hl: stop === "call" ? [CALL[bad]] : [stop === "check" ? "fn share(part: u32, total: u32) -> u32 {" : "fn row(name: &str, part: u32, total: u32) -> String {"], answer: at, say: text.end(line, rows[bad]) });
    return f;
  };

  const plain = {
    id: "bez", tab: "1. Bez oznake", name: "Obična provera", file: "plain", title: "Uvek isti red, ko god da pogreši", height: H,
    lead: "<code>share</code> proverava uslov sa <code>assert!</code>. Mesto u poruci je mesto te provere, i isto je za svaki poziv u programu.",
    pro: "Ništa se ne dodaje, a za funkciju koju poziva jedno mesto je i dovoljno", con: "Poruka pokazuje jedini red koji je sigurno ispravan: samu proveru",
    article: [
      ["Odakle mesto u poruci", `
        <p><code>assert!</code> i <code>panic!</code> uzimaju fajl i red u kom su napisani. To je uvek ista provera, pa poruka za tri različite greške izgleda isto. Test <code>page_example</code> pušta tri dana u kojima je svaki put drugi poziv pogrešan, i sva tri puta dobija <code>plain.rs:16</code>. U pravoj poruci stoje i cela putanja, kolona i ime niti; na slici su izostavljeni.</p>`],
      ["Šta ostaje na raspolaganju", `
        <p>Ponovno pokretanje sa <code>RUST_BACKTRACE=1</code> ispiše ceo niz poziva, i u njemu je i pravi red. To pomaže kad se greška može ponoviti. Kad je stigla iz tuđeg računara, u jednom redu dnevnika, imena funkcija između više nema ko da ispiše.</p>`],
      ["Šta se često uradi umesto toga", `
        <p>U poruku se doda ko zove: <code>share(part, total, "pohvale")</code>. Radi, ali svaki poziv sada nosi tekst koji postoji samo zbog greške, i koji ostane star kad se red premesti ili prepiše.</p>`],
    ],
    frames: run("plain", [false, false], {
      start: { hl: ["fn share(part: u32, total: u32) -> u32 {"], say: `Obične funkcije, bez oznake. Brojevi levo su redovi u fajlu ${code("plain.rs")}.` },
      good: (r, i, l) => `Red ${l.calls[i]}: ${r[1]} od ${r[2]}. Uslov važi, i mesto nikome ne treba.`,
      enter: (r, line) => `Red ${line}: ${code("row")} dobija ${r[1]} i 0. Ovde je greška nastala, a još se ništa ne vidi.`,
      pass: (l) => `${code("row")} u redu ${l.share} samo prosleđuje brojeve. ${code("share")} ne zna ko ju je pozvao, i to nigde nije zapisano.`,
      panic: (line) => `Provera ne prolazi. U poruku ide red u kom ona stoji: ${code(line)}.`,
      end: (line) => `Red ${line} je ispravan i tu nema šta da se popravi. A sva tri poziva daju istu poruku, pa ne znamo koji je pogrešio.`,
      fine: `Uslov je važio sva tri puta. Provera se ne vidi dok neko ne pogreši, pa se tada primeti i da pokazuje pogrešno mesto.`,
    }),
    draw: board,
  };

  const half = {
    id: "pola", tab: "2. Samo na proveri", name: "Oznaka na jednoj funkciji", file: "one_level", title: "Jedan korak naviše, i stane", height: H,
    lead: "<code>share</code> dobija <code>#[track_caller]</code>, pa poruka pokaže red iz kog je pozvana. Ali nju ne poziva <code>report</code>, nego <code>row</code>.",
    pro: "Jedan red, i potpuno rešenje kad pomoćnu funkciju svi pozivaju neposredno", con: "Između je još jedna pomoćna funkcija, i mesto se zaustavi u njoj",
    article: [
      ["Šta oznaka radi", `
        <p>Funkcija sa <code>#[track_caller]</code> uz svoje argumente dobija još jedan, skriven: mesto poziva. Panika u njoj uzima to mesto umesto svog. Isto se može pročitati i rukom, sa <code>Location::caller()</code>.</p>`],
      ["Zašto se zaustavilo", `
        <p>Mesto poziva za <code>share</code> je red u <code>row</code>, i to je tačno: odatle je pozvana. <code>row</code> nema oznaku, pa svoje mesto poziva ne zna i ne može da ga prosledi. Zato tri različite greške opet daju istu poruku, <code>one_level.rs:23</code>.</p>`],
      ["Kako se ovo provuče", `
        <p>Oznaka je dodata, poruka se promenila, i izgleda kao da je posao gotov. Prevodilac ne upozorava da je lanac prekinut, jer ne može da zna dokle treba da ide. Isto se desi i kasnije: neko umetne pomoćnu funkciju između, a testovi i dalje prolaze.</p>`],
    ],
    frames: run("one_level", [false, true], {
      start: { hl: ["#[track_caller]"], say: `Oznaka stoji iznad ${code("share")}. Od sada ta funkcija zna red iz kog je pozvana.` },
      good: (r, i, l) => `Red ${l.calls[i]}: ${r[1]} od ${r[2]}. ${code("share")} je dobila i mesto poziva, red ${l.share}, ali joj nije zatrebalo.`,
      enter: (r, line) => `Red ${line}: ${code("row")} dobija ${r[1]} i 0. Oznake na njoj nema, pa ne pamti odakle je pozvana.`,
      pass: (l) => `${code("row")} zove ${code("share")} iz reda ${l.share}, i uz brojeve ide i to mesto.`,
      panic: (line) => `Provera ne prolazi. Umesto svog reda, ${code("share")} prijavljuje mesto poziva: ${code(line)}.`,
      end: (line) => `Poruka se pomerila za jedan korak, sa provere na red ${line}. Ali kroz taj red prolaze sva tri poziva, pa i dalje ne znamo koji je pogrešio.`,
      fine: `Ništa nije puklo, pa se ne vidi ni da je lanac prekinut na funkciji ${code("row")}.`,
    }),
    draw: board,
  };

  const whole = {
    id: "lanac", tab: "3. Ceo lanac", name: "#[track_caller] na celom lancu", file: "whole_chain", title: "Mesto putuje do prvog reda koji odlučuje", height: H, best: true,
    lead: "Oznaku nose obe funkcije koje samo prosleđuju. Mesto poziva iz <code>report</code> prođe kroz <code>row</code> do <code>share</code>, i poruka pokaže baš taj red.",
    pro: "Poruka vodi pravo na pogrešan poziv, a nijedan potpis nije dobio nov argument", con: "Mora da stoji na svakoj funkciji između, i niko ne javi kad jedna ostane bez nje",
    article: [
      ["Kako mesto putuje", `
        <p>Kad funkcija sa oznakom pozove drugu sa oznakom, ne prosledi svoj red, nego mesto koje je i sama dobila. Tako <code>share</code> vidi red u <code>report</code>, iako je između njih <code>row</code>. Lanac se završava na prvoj funkciji bez oznake: njen red ide u poruku.</p>`],
      ["Gde stati", `
        <p>Oznaku dobijaju funkcije koje uslov <b>samo prenose</b>. <code>report</code> je nema, jer je baš u njoj trebalo proveriti ima li ocena. Da je i ona označena, poruka bi pokazala red iz kog je pozvan ceo izveštaj, i opet se ne bi znalo koji je od tri poziva kriv. Dakle: dokle god pozivalac nema šta da odluči, oznaka; čim ima, bez nje.</p>`],
      ["Zatvorenje prekida lanac", `
        <p>Kod u zatvorenju je posebna funkcija, bez oznake, i kad je napisan usred označene. Zato <code>value.unwrap_or_else(|| panic!("nema broja"))</code> pokaže red u kom piše <code>panic!</code>, a ne pozivaoca. Oznaka na samom zatvorenju u Rustu 1.91 daje E0658, jer još nije stabilna.</p>
        <p>Dva izlaza: <code>let Some(value) = value else { panic!("nema broja") };</code>, gde zatvorenja nema, ili <code>let at = Location::caller();</code> pre njega, pa se u zatvorenju koristi <code>at</code>. Oba proveravaju testovi, a slika je u tabu Dublje.</p>`],
      ["Predata kao vrednost", `
        <p>Kad se označena funkcija pozove preko pokazivača <code>fn()</code>, mesto poziva postaje mesto njene definicije. To piše u referenci i proverava test. A <code>values.map(check)</code> prijavi red negde u standardnoj biblioteci, jer je odatle i pozvana; <code>values.map(|x| check(x))</code> prijavi red u kom je napisano.</p>`],
      ["Šta garantuje", `
        <p>Referenca mesto naziva <i>hint</i>: pomoć pri traženju, koju prevodilac nije obavezan da sačuva. Zato na njemu ne treba graditi ponašanje programa. I ne menja se ništa drugo: isti uslov, ista poruka, isti trenutak pada.</p>`],
    ],
    frames: run("whole_chain", [true, true], {
      start: { hl: ["fn share(part: u32, total: u32) -> u32 {", "fn row(name: &str, part: u32, total: u32) -> String {"], say: `Oznaka stoji iznad obe pomoćne funkcije. Iznad ${code("report")} je namerno nema: tu se odlučuje šta se računa.` },
      good: (r, i, l) => `Red ${l.calls[i]}: ${r[1]} od ${r[2]}. Obe funkcije nose isto mesto, red ${l.calls[i]}, i nijednoj nije zatrebalo.`,
      enter: (r, line) => `Red ${line}: ${code("row")} dobija ${r[1]} i 0, i uz njih mesto poziva.`,
      pass: (l, line) => `${code("row")} zove ${code("share")} iz reda ${l.share}, ali ne šalje taj red, nego mesto koje je i sama dobila: ${line}.`,
      panic: (line) => `Provera ne prolazi. ${code("share")} prijavljuje mesto koje nosi, a to je ${code(line)}.`,
      end: (line, r) => `Red ${line} je baš onaj poziv kome fali pitanje, „${r[0]}“. Poruka je ostala ista, a promenilo se samo kuda vodi.`,
      fine: `Sve je prošlo, i izveštaj je isti kao bez oznake. Ona menja samo poruku o panici.`,
    }),
    draw: board,
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: oznaka na celom lancu",
    verdict: () => `<p>Uslov, poruka i trenutak pada su isti u sva tri rešenja. Razlikuje se samo red na koji poruka šalje: na proveru, na pomoćnu funkciju u sredini, ili na poziv koji treba popraviti.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je pogrešila sama pomoćna funkcija. Ako <code>row</code> loše izračuna <code>total</code>, poruka ipak pokaže na nevinog pozivaoca. Oznaka pripada samo funkcijama kod kojih je uslov zaista na pozivaocu.</li>
      <li><b>I gde još:</b> u održavanju. Nova funkcija između, bez oznake, ili zatvorenje, tiho vrati poruku na pogrešno mesto. Ako je to mesto važno, treba ga proveriti testom.</li>
      <li><b>Kad je suvišno:</b> kad funkciju poziva jedno mesto, i kad se program uvek može ponovo pokrenuti sa <code>RUST_BACKTRACE=1</code>.</li>
      <li><b>Ne zamenjuje popravku.</b> Dan bez ocena je običan dan, i <code>report</code> treba da ga obradi. Oznaka samo skraćuje put do tog reda.</li>
      <li><b>Brzina nije merena.</b> Uz poziv ide još jedan pokazivač, osim kad prevodilac funkciju ugradi na mesto poziva.</li></ul>`,
    article: [
      ["Tri greške, i šta koje rešenje prijavi", `
        <table><thead><tr><th>dan</th><th>bez oznake</th><th>samo na proveri</th><th>ceo lanac</th></tr></thead><tbody>
        <tr><td>nema porudžbina</td><td>plain.rs:16</td><td>one_level.rs:23</td><td><b>whole_chain.rs:29</b></td></tr>
        <tr><td>ništa nije plaćeno</td><td>plain.rs:16</td><td>one_level.rs:23</td><td><b>whole_chain.rs:30</b></td></tr>
        <tr><td>nema ocena</td><td>plain.rs:16</td><td>one_level.rs:23</td><td><b>whole_chain.rs:32</b></td></tr></tbody></table>
        <p>Test <code>page_example</code> čita mesto iz same panike, kroz <code>panic::set_hook</code>, i poredi ga sa ovom tabelom.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez oznake</th><th>samo na proveri</th><th>ceo lanac</th></tr></thead><tbody>
        <tr><td>četvrti red u izveštaju</td><td>još jedan osumnjičeni</td><td>još jedan osumnjičeni</td><td>ništa, novi red se vidi po broju</td></tr>
        <tr><td>nova pomoćna funkcija između <code>report</code> i <code>row</code></td><td>ništa</td><td>ništa</td><td>i ona mora da dobije oznaku</td></tr>
        <tr><td><code>share</code> se poziva i van <code>row</code></td><td>isti red za sve</td><td>novi pozivaoci se vide</td><td>vide se svi</td></tr>
        <tr><td>dan bez ocena postaje dozvoljen</td><td>uslov u <code>report</code></td><td>uslov u <code>report</code></td><td>uslov u <code>report</code></td></tr>
        <tr><td>umesto panike u dnevnik ide upozorenje</td><td>mesto se šalje rukom</td><td><code>Location::caller()</code>, jedan korak naviše</td><td><code>Location::caller()</code>, pravi red</td></tr></tbody></table>`],
      ["U standardnoj biblioteci", `
        <p>Ovo se koristi stalno, a da se i ne primeti. <code>unwrap</code> i <code>expect</code> pucaju duboko u biblioteci, a poruka pokazuje red u kom su napisani. Isto važi i za indeks van opsega nad <code>Vec</code>. Test <code>std_uses_it</code> proverava <code>unwrap</code> i indeks. Oznaka je stabilna od Rusta 1.46, i tu je objavljena baš zbog ovih poruka.</p>
        <p>Zato <code>unwrap</code> u pomoćnoj funkciji <b>bez</b> oznake pokaže red u njoj, a sa oznakom red njenog pozivaoca: lanac se samo nastavlja.</p>`],
      ["Gde se najviše isplati", `
        <ul><li><b>Pomoćne provere u testovima.</b> <code>fn check(input: &amp;str, want: u32)</code> pozvana dvadeset puta: bez oznake svaki pad pokaže isti <code>assert_eq!</code>.</li>
        <li><b>Metode sa odeljkom <code># Panics</code></b> u dokumentaciji. Taj odeljak kaže šta pozivalac mora da obezbedi, pa i poruka treba da pokaže na njega.</li>
        <li><b>Greška koja pamti gde je nastala.</b> <code>Location::caller()</code> u funkciji koja pravi grešku. Radi i u <code>From::from</code>: upitnik tada upiše red u kom stoji, i to proverava test <code>question_mark_gives_its_line_to_from</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Makro umesto funkcije.</b> Makro se raspiše na mestu poziva, pa <code>panic!</code> u njemu već pokazuje pravi red (test <code>macro_points_to_its_use</code>). Za jednu proveru je <code>macro_rules!</code> prevelik alat; vidi <a href="../macro_repetition/index.html">macro_rules! only for repetition</a>.</li>
        <li><b>Vraćanje <code>Option</code> ili <code>Result</code>.</b> <code>share</code> bi mogla da vrati <code>None</code>. Kad je nula očekivana, to je bolje rešenje od sva tri, i tada mesto nije ni potrebno.</li>
        <li><b>Tip koji ne može da bude nula.</b> <code>NonZeroU32</code> kao drugi argument prebaci pitanje na pozivaoca već pri prevođenju. Vredi kad isti broj prolazi kroz više funkcija.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const CHAIN = [["report", 29], ["row", 24], ["share", 17]];
  const hidden = {
    label: "Skriveni argument kroz lanac", height: 268,
    frames: () => [
      { on: 0, say: "<code>report</code> nema oznaku. Kad zove <code>row</code> iz reda 29, prevodilac to mesto stavi kao skriveni argument, jer <code>row</code> oznaku ima." },
      { on: 1, say: "<code>row</code> zove <code>share</code> iz reda 24. Pošto i sama nosi oznaku, prosledi ono što je dobila: i dalje 29." },
      { on: 2, say: "<code>share</code> ne prolazi proveru. <code>panic!</code> pita za mesto i dobija 29. Redovi 24 i 17 se nigde ne pojavljuju." },
      { on: 2, cut: true, say: "Isto to, kad se oznaka iznad <code>row</code> stavi pod komentar: <code>row</code> nema šta da prosledi, pa novi lanac počinje od nje. U poruci je 24." },
    ],
    draw(f) {
      const X = (i) => 16 + i * 264, m = [label("l1", 16, 26, "funkcija"), label("l2", 16, 152, "mesto koje je dobila")], at = f.cut ? 24 : 29;
      CHAIN.forEach(([name, line], i) => {
        const has = i > 0 && !(f.cut && i === 1), b = { x: X(i), y: 38, w: 200, h: 78 };
        m.push(...box(`b${i}`, b, name, { lines: [has ? "#[track_caller]" : "bez oznake", i < 2 ? `poziv u redu ${line}` : `provera u redu ${line}`], state: f.cut && i === 1 ? "compare" : f.on === i ? "active" : i < f.on ? "seen" : "idle" }));
        if (i) m.push(...wire(`w${i}`, { x: X(i - 1), y: 38, w: 200, h: 78 }, b, { state: f.on >= i - 1 ? "active" : "idle" }));
        const got = has && f.on >= i - 1;
        m.push(mark.cell(`g${i}`, X(i), 162, 200, 32, !has ? "nema" : got ? `red ${i === 2 ? at : 29}` : "", { size: 13, round: true, state: !has ? "ghost" : got ? (f.cut ? "compare" : "found") : "idle" }));
      });
      m.push(mark.cell("msg", 16, 218, 728, 34, f.on === 2 ? `panicked at whole_chain.rs:${at}` : "", { size: 14, state: f.on === 2 ? (f.cut ? "compare" : "found") : "idle" }));
      return m;
    },
  };
  // Šta poruka pokaže za svaki zapis proveravaju testovi u lib.rs.
  const WAYS = [
    { t: ['let Some(v) = v else { panic!("nema") };'], got: "red pozivaoca", ok: true, say: "Panika je u samoj označenoj funkciji. Mesto je red pozivaoca, kao i do sada." },
    { t: ['v.unwrap_or_else(|| panic!("nema"))'], got: "red sa panic!", ok: false, say: "Ista provera, u zatvorenju. Ono je posebna funkcija bez oznake, pa poruka pokaže red u pomoćnoj funkciji. Ovo je najčešći način da oznaka „ne radi“." },
    { t: ["let at = Location::caller();", 'v.unwrap_or_else(|| panic!("nema, {at}"))'], got: "oba reda", ok: true, say: "Kad zatvorenje mora da ostane: mesto se uzme pre njega i upiše u tekst poruke. Na početku poruke i dalje stoji red sa <code>panic!</code>." },
    { t: ["let f: fn(u32) = check;", "f(0);"], got: "red definicije", ok: false, say: "Preko pokazivača na funkciju skriveni argument nema kuda da prođe. Mesto postaje red u kom je <code>check</code> definisana." },
    { t: ["values.for_each(check);"], got: "red iz biblioteke", ok: false, say: "Predata po imenu: poziva je standardna biblioteka, pa je i mesto poziva u njoj." },
    { t: ["values.for_each(|v| check(v));"], got: "red sa check(v)", ok: true, say: "Sa zatvorenjem oko poziva se pozivalac opet vidi: to je red u kom je <code>check(v)</code> napisano. Clippy inače traži kraći zapis, ali ne i za označenu funkciju." },
  ];
  const ways = {
    label: "Gde se lanac prekine", height: 300,
    frames: () => WAYS.map((w, i) => ({ on: i, say: w.say })),
    draw(f) {
      const m = [label("l1", 16, 26, "zapis"), label("l2", 556, 26, "poruka pokaže")];
      WAYS.forEach((w, i) => {
        const y = 36 + i * 43, on = i === f.on, seen = i <= f.on, b = { x: 16, y, w: 480, h: 38 };
        if (w.t.length === 1) m.push(mark.cell(`t${i}`, b.x, b.y, b.w, b.h, w.t[0], { size: 13, state: on ? "active" : "idle" }));
        else m.push(mark.cell(`t${i}`, b.x, b.y, b.w, b.h, "", { state: on ? "active" : "idle" }), ...w.t.map((t, k) => mark.text(`t${i}_${k}`, 256, y + 16 + k * 16, t, { size: 12, anchor: "middle" })));
        m.push(mark.cell(`g${i}`, 556, y, 188, 38, seen ? w.got : "", { size: 13, state: seen ? (w.ok ? "found" : "compare") : "idle" }));
        m.push(mark.link(`w${i}`, 499, y + 19, 552, y + 19, { arrow: true, state: on ? "active" : "idle" }));
      });
      return m;
    },
  };

  const FIELDS = ["orders", "paid", "returned", "reviews", "praise"];
  LC.start({
    title: "#[track_caller]", group: "Error handling", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Panika iz pomoćne funkcije pokaže red onoga ko ju je pogrešno pozvao, ako oznaka stoji na svakoj funkciji između.",
    input: {
      fields: [{ id: "orders", label: "porudžbina", size: 5 }, { id: "paid", label: "plaćeno", size: 5 }, { id: "returned", label: "vraćeno", size: 5 }, { id: "reviews", label: "ocena", size: 5 }, { id: "praise", label: "pohvala", size: 5 }],
      presets: [
        { label: "Dan bez ocena", values: { orders: "50", paid: "40", returned: "3", reviews: "0", praise: "0" } },
        { label: "Ništa nije plaćeno", values: { orders: "50", paid: "0", returned: "0", reviews: "5", praise: "4" } },
        { label: "Nema porudžbina", values: { orders: "0", paid: "0", returned: "0", reviews: "5", praise: "4" } },
        { label: "Običan dan", values: { orders: "50", paid: "40", returned: "3", reviews: "8", praise: "6" } },
      ],
      parse(values) {
        const d = {};
        for (const k of FIELDS) {
          const t = String(values[k]).trim();
          if (!/^\d{1,4}$/.test(t)) throw new Error(`„${t}“: treba ceo broj od 0 do 9999.`);
          d[k] = Number(t);
        }
        if (d.paid > d.orders) throw new Error("Plaćenih ne može da bude više od porudžbina.");
        if (d.returned > d.paid) throw new Error("Vraćenih ne može da bude više od plaćenih.");
        if (d.praise > d.reviews) throw new Error("Pohvala ne može da bude više od ocena.");
        return d;
      },
      random(rnd) {
        const upTo = (n) => (rnd() < 0.3 ? 0 : Math.floor(rnd() * (n + 1))), orders = upTo(9999), paid = upTo(orders), reviews = upTo(9999);
        return { orders, paid, returned: upTo(paid), reviews, praise: upTo(reviews) };
      },
      // Napisano bez scena: prvi delilac koji je nula, i red koji svako rešenje prijavi.
      valid({ orders, paid, returned, reviews, praise }, answer, { id }) {
        const which = orders === 0 ? 0 : paid === 0 ? 1 : reviews === 0 ? 2 : -1;
        if (which < 0) return answer === `plaćeno: ${(paid * 100 - ((paid * 100) % orders)) / orders} % / vraćeno: ${(returned * 100 - ((returned * 100) % paid)) / paid} % / pohvale: ${(praise * 100 - ((praise * 100) % reviews)) / reviews} %`;
        return answer === { zadatak: `pogrešan poziv: ${["plaćeno", "vraćeno", "pohvale"][which]}`, bez: "plain.rs:16", pola: "one_level.rs:23", lanac: `whole_chain.rs:${[29, 30, 32][which]}` }[id];
      },
    },
    scenes: [task, plain, half, whole],
    compare,
    deep: {
      figures: { Struktura: hidden, Rešenje: ways },
      article: [
        ["Problem", `
          <p>Izdvajanje provere u funkciju je dobro iz svih razloga sem jednog: provera više ne stoji tamo gde se greši. Poruka o panici prati kod, a ne krivicu. Zato ume da se desi da neko, zbog korisnije poruke, proveru prepiše na svako mesto poziva, i tako poništi ono zbog čega je funkcija i napravljena.</p>`],
        ["Rešenje", `
          <p>Mesto poziva postaje deo poziva. Funkcija ostaje jedna, a poruka je kao da je provera napisana kod pozivaoca. Slika pokazuje gde se mesto usput izgubi.</p>`],
        ["Analogija", `
          <p>Blagajnica vrati nalog za isplatu na kome nema iznosa. Ako na nalogu piše samo „vraćeno na šalteru 4“, svi krivci izgledaju isto. Ako uz nalog stoji ko ga je popunio, vraća se pravo njemu. Kurir koji ga nosi između ne upisuje sebe: prenese ime koje je dobio.</p>`],
        ["Struktura", `
          <ul><li><b>Provera</b>: funkcija koja panikom odbija pogrešan poziv.</li>
          <li><b>Prenosioci</b>: funkcije između, i na svakoj ista oznaka.</li>
          <li><b>Mesto odluke</b>: prva funkcija bez oznake. Njen red ide u poruku.</li>
          <li><b><code>std::panic::Location</code></b>: fajl, red i kolona. Pravi ga prevodilac, a kroz lanac ide pogled <code>&amp;'static</code>, veličine jednog pokazivača.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Funkcija ima uslov koji pozivalac mora da ispuni, i poziva je više mesta.</li>
          <li>Pomoćna provera u testovima.</li>
          <li>Tanak omotač oko <code>unwrap</code>, <code>expect</code> ili indeksa.</li>
          <li><b>Ne:</b> na funkciji koja sama računa i sama može da pogreši. Tada je njen red pravi.</li>
          <li><b>Ne:</b> na <code>main</code>. Prevodilac to odbija, jer nju u programu niko ne poziva.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Nađi funkciju čija panika znači „pozvana sam pogrešno“. Napiši joj odeljak <code># Panics</code>, pa oznaku.</li>
          <li>Idi naviše. Svaka funkcija koja uslov samo prenosi dobija istu oznaku.</li>
          <li>Stani kod prve koja je mogla da proveri. Ona ostaje bez oznake.</li>
          <li>Pogledaj ima li usput zatvorenja sa panikom, <code>unwrap_or_else(|| panic!(…))</code>. Zameni ih sa <a href="../let_else/index.html"><code>let … else</code></a>.</li>
          <li>Izazovi grešku jednom i pročitaj red. To je jedina provera da je lanac ceo.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> jedan red po funkciji, a potpisi i pozivi ostaju isti.</li>
          <li><b>Za:</b> poruka je dovoljna i kad se greška ne može ponoviti.</li>
          <li><b>Za:</b> radi i uz <code>--release</code>, i bez <code>RUST_BACKTRACE</code>.</li>
          <li><b>Protiv:</b> prekinut lanac se ne prijavljuje. Vidi se tek kad poruka zatreba.</li>
          <li><b>Protiv:</b> vidi se samo jedno mesto. Kako se do njega stiglo, i dalje kaže samo ceo niz poziva.</li>
          <li><b>Protiv:</b> greška u samoj pomoćnoj funkciji izgleda kao tuđa.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: treba li uopšte panika; tek posle toga ima smisla pitati na šta ona pokazuje.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: kad je uzrok u podacima, greška ide pozivaocu kao vrednost.</li>
          <li><a href="../error_context/index.html"><b>Error context and source chain</b></a>: isto pitanje „gde se desilo“, za greške koje se vraćaju.</li>
          <li><a href="../let_else/index.html"><b>Let-else and guard clauses</b></a>: provera bez zatvorenja, pa se lanac ne prekida.</li>
          <li><a href="../../memory/panic_unwind/index.html"><b>Panic and unwinding</b></a>: šta se dešava posle poruke.</li><li><a href="../table_tests/index.html"><b>Table-driven tests</b></a>: kad se pomoćna provera iz testa zameni tabelom: broj reda se gubi, pa slučaj mora da ima naziv</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/attributes/codegen.html#the-track_caller-attribute" target="_blank" rel="noopener">The track_caller attribute</a>, <a href="https://doc.rust-lang.org/std/panic/struct.Location.html" target="_blank" rel="noopener">std::panic::Location</a> i objava <a href="https://blog.rust-lang.org/2020/08/27/Rust-1.46.0/" target="_blank" rel="noopener">Rust 1.46</a>.</p>`],
      ],
    },
  });
})();
