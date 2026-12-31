// #[must_use]: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const num = (n) => String(n).replace("-", "−");
  const NAME = { take: "uzmi", put: "vrati" };

  /** Dan, radnju po radnju. `reads` kaže za koju funkciju pozivalac koristi ono što je vraćeno. */
  const trace = ({ count, limit, moves }, reads) => {
    let shelf = count, book = count;
    return moves.map(({ kind, n }) => {
      const before = book, done = Math.min(n, kind === "take" ? shelf : limit - shelf), sign = kind === "take" ? -1 : 1;
      shelf += sign * done;
      book += sign * (reads.includes(kind) ? done : n);
      return { kind, n, done, shelf, before, book, used: reads.includes(kind), text: `${NAME[kind]} ${n}` };
    });
  };
  const ending = (t) => `knjiga ${num(t.at(-1).book)}, polica ${t.at(-1).shelf}`;

  // ---------- 0. zadatak ----------
  const COL = [["radnja", 16, 150], ["traženo", 180, 100], ["urađeno", 294, 100], ["na polici", 430, 130], ["u knjizi", 580, 130]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Knjiga i polica se uveče ne slažu", height: 330,
    lead: "Sa police se uzima i na nju se vraća, a svaka radnja se upisuje u knjigu. Polica ne može uvek da uradi sve što se traži, i to uredno kaže. Pitanje je ko to čuje.",
    article: [
      ["Šta se tačno traži", `
        <p>Polica ima broj komada i najviše mesta. <code>take(5)</code> uzme pet komada, ili onoliko koliko ih ima. <code>put(9)</code> vrati devet, ili onoliko koliko staje. Obe funkcije vraćaju <b>koliko je zaista urađeno</b>. Na kraju dana broj u knjizi mora da bude isti kao broj na polici.</p>`],
      ["Zašto ovo nije greška u smislu Result-a", `
        <p>Uzeti tri komada kad se traži pet nije neuspeh: tri komada su prešla, i polica se promenila. Zato funkcija vraća broj, a ne <code>Err</code>. Time je izgubljeno nešto što se kod <code>Result</code>-a podrazumeva: prevodilac više ne pita da li je iko pogledao odgovor.</p>`],
      ["Gde se greška vidi, a gde nastaje", `
        <p>Nastaje na prvoj radnji koja nije urađena do kraja, a vidi se uveče, pri prebrojavanju. Između su sve ostale radnje. Usput razlike mogu i da se ponište, pa se dan sa dve greške završi kao ispravan; to je primer „Dve greške se ponište“.</p>`],
    ],
    frames(input) {
      const t = trace(input, []), f = [{ n: 0, say: `Na polici je komada: ${code(input.count)}, a mesta ima za ${code(input.limit)}. U knjizi piše isto, ${code(input.count)}.` }];
      t.forEach((o, i) => f.push({ n: i + 1, say: `${code(o.text)}: ${o.done === o.n ? `urađeno je sve, ${code(o.done)}.` : o.kind === "take" ? `na polici nema toliko, pa je uzeto samo ${code(o.done)}.` : `nema mesta za sve, pa je stalo samo ${code(o.done)}.`} U knjigu je upisano traženo: sada tamo piše ${code(num(o.book))}, a na polici je ${code(o.shelf)}.` }));
      const end = t.at(-1), bad = t.filter((o) => o.done !== o.n).length, same = end.book === end.shelf;
      f.push({ n: t.length, diff: true, say: same ? `Knjiga i polica pokazuju isto, ${code(end.shelf)}. ${bad ? `Ali nepotpunih radnji je bilo: ${code(bad)}. Razlike su se slučajno poništile.` : "Danas je svaka radnja urađena do kraja, pa je svejedno šta je upisano."}` : `Uveče u knjizi piše ${code(num(end.book))}, a na polici je ${code(end.shelf)}. Iz ova dva broja se ne vidi na kojoj radnji je nastala razlika.` });
      f.push({ n: t.length, diff: true, known: true, answer: `polica ${end.shelf}`, say: `Tačan podatak je postojao sve vreme: to je kolona „urađeno“. Funkcija ga je svaki put vratila, a ko ju je zvao nije ga pogledao. Program se ipak preveo bez ijedne reči.` });
      return f;
    },
    draw(f, input) {
      const t = trace(input, []), m = COL.map(([h, x], i) => label(`h${i}`, x, 26, h)), last = f.n === t.length && f.diff;
      const rows = [{ text: "ujutru", n: "", done: "", shelf: input.count, book: input.count }, ...t];
      rows.slice(0, f.n + 1).forEach((o, i) => {
        const y = 38 + i * 46, on = i === f.n && !f.diff, partial = i && o.done !== o.n;
        const cell = (k, v, state) => m.push(mark.cell(`c${k}_${i}`, COL[k][1], y, COL[k][2], 36, v, { size: 14, state }));
        cell(0, o.text, on ? "active" : "seen");
        if (i) { cell(1, o.n, on ? "active" : "idle"); cell(2, o.done, f.known ? "found" : partial ? "compare" : on ? "active" : "idle"); }
        const end = last && i === rows.length - 1 ? (o.shelf === o.book ? "found" : "compare") : null;
        cell(3, o.shelf, end ?? (on ? "active" : "idle")); cell(4, num(o.book), end ?? (on ? "active" : "idle"));
      });
      if (f.diff) m.push(mark.text("r", 380, 300, f.known ? "vraćeno je, a nije pročitano" : `razlika: ${num(t.at(-1).book - t.at(-1).shelf)}`, { size: 16, cls: "strong", anchor: "middle" }));
      return m;
    },
  };

  // ---------- zajednički crtež za tri rešenja ----------
  const S = { x: 16, y: 98, w: 200, h: 62 }, R = { x: 280, y: 98, w: 200, h: 62 }, Q = { x: 280, y: 184, w: 200, h: 44 }, B = { x: 544, y: 98, w: 200, h: 62 }, C = { x: 16, y: 256, w: 728, h: 60 };
  const draw = (side) => (f, input) => {
    const t = trace(input, side.reads), o = t[f.at], m = [label("l", 16, 24, "radnje")];
    t.forEach((x, i) => m.push(mark.cell(`m${i}`, 16 + i * 132, 34, 122, 34, x.text, { size: 14, state: i === f.at ? "active" : f.end || i < f.at ? "seen" : "idle" })));
    const same = t.at(-1).book === t.at(-1).shelf, fin = f.end ? (same ? "found" : "compare") : null;
    const shelf = f.end ? t.at(-1).shelf : o ? o.shelf : input.count, book = f.end ? t.at(-1).book : o ? (f.phase === 2 ? o.book : o.before) : input.count;
    m.push(...box("s", S, "polica", { lines: [`komada: ${shelf} od ${input.limit}`], state: fin ?? (f.phase === 1 ? "active" : "idle") }));
    m.push(...box("b", B, "knjiga", { lines: [`komada: ${num(book)}`], state: fin ?? (f.phase === 2 ? "active" : "idle") }));
    if (o) {
      const lost = f.phase === 2 && !o.used;
      m.push(...box("r", R, side.type(o.done), { lines: [`iz ${o.kind}(${o.n})`], state: lost ? (o.done === o.n ? "ghost" : "compare") : f.phase === 2 ? "found" : "active" }));
      m.push(mark.cell("q", Q.x, Q.y, Q.w, Q.h, `traženo: ${o.n}`, { size: 14, state: lost ? "active" : "idle" }));
      m.push(...wire("w1", S, R, { state: f.phase === 1 ? "active" : "idle" }));
      if (f.phase === 2) m.push(o.used ? wire("w2", R, B, { state: "active" })[0] : mark.link("w3", 483, 206, 620, 164, { arrow: true, state: o.done === o.n ? "active" : "compare" }));
      if (lost) m.push(mark.text("lt", 268, 210, "vraćeno niko ne čita", { size: 13, anchor: "end" }));
    }
    m.push(...box("c", C, side.panel[0], { lines: [side.panel[1]], state: f.rustc ? side.panel[2] : "dim" }));
    return m;
  };
  const flow = (input, side) => {
    const t = trace(input, side.reads), f = side.intro.map((x) => ({ ...x })), known = new Set();
    t.forEach((o, at) => {
      const first = !known.has(o.kind); known.add(o.kind);
      f.push({ at, phase: 1, hl: [side.call[o.kind]], say: `${code(`${o.kind}(${o.n})`)} ${o.kind === "take" ? "uzima" : "vraća na policu"} ${code(o.done)}${o.done === o.n ? "" : o.kind === "take" ? ", jer više nema" : ", jer više ne staje"}. Na polici je sada ${code(o.shelf)}.${first ? ` ${side.returns}` : ""}` });
      const off = !o.used && o.done !== o.n;
      f.push({ at, phase: 2, hl: [side.write[o.kind]], say: o.used ? `U knjigu ide ono što je vraćeno, ${code(o.done)}. U njoj piše ${code(num(o.book))}${o.book === o.shelf ? ", isto kao na polici" : `, a na polici je ${code(o.shelf)}, zbog ranije greške`}.`
        : off ? `${first ? side.ignored : "Opet se vraćeno ne čita."} U knjigu ide traženo, ${code(o.n)}, umesto ${code(o.done)}: tamo sada piše ${code(num(o.book))}.` : `U knjigu ide traženo, ${code(o.n)}. Ovog puta je to isto što i urađeno, pa se greška u kodu ne vidi.` });
    });
    f.push({ end: true, answer: ending(t), ...side.end(t, t.filter((o) => !o.used && o.done !== o.n).length) });
    return f;
  };
  const plain = (n) => `vraćeno: ${n}`;

  // ---------- 1. bez oznake ----------
  const SILENT = {
    reads: [], type: plain, panel: ["rustc: nijedno upozorenje", "u32 je običan broj i sme da se zanemari", "compare"],
    call: { take: "shelf.take(n);", put: "shelf.put(n);" }, write: { take: "book -= i64::from(n);", put: "book += i64::from(n);" },
    returns: `Broj je vraćen pozivaocu.`, ignored: "Vraćeni broj se ne čuva nigde.",
    intro: [
      { hl: ["pub fn take(&mut self, n: u32) -> u32 {", "/// Uzima najviše koliko ima. Vraća koliko je zaista uzeto."], say: `U komentaru lepo piše šta funkcija vraća. Komentar čita ko hoće, a ${code("u32")} u potpisu ne traži ništa.` },
      { rustc: true, hl: ["shelf.take(n);", "shelf.put(n);"], say: `Pozivalac na oba mesta stavi tačku-zarez i ide dalje. ${code("rustc")} ne kaže ništa: izraz čija se vrednost baci potpuno je običan, isto kao ${code("list.pop();")}.` },
    ],
    end: (t, off) => ({ hl: ["pub fn day(shelf: &mut Shelf, moves: &[Move]) -> i64 {"], say: off ? `Radnji kod kojih je upisan pogrešan broj ima: ${code(off)}. ${t.at(-1).book === t.at(-1).shelf ? "Knjiga je na kraju ipak tačna, samo zato što su se greške poništile. Test sa ovim danom bi prošao." : `Razlika na kraju dana: ${code(num(t.at(-1).book - t.at(-1).shelf))}.`}` : `Danas je svaka radnja urađena do kraja, pa je i knjiga tačna. Ovako izgleda i test koji grešku ne otkrije.` }),
  };
  const silent = {
    id: "bez", tab: "1. Bez oznake", name: "Vraćen broj, bez oznake", file: "silent", title: "Funkcija kaže, a niko ne mora da sluša", height: 330,
    lead: "<code>take</code> i <code>put</code> vraćaju koliko je urađeno. Pozivalac to ne pročita i u knjigu upiše koliko je tražio.",
    pro: "Ništa se ne dodaje; ispravno kad zanemarivanje zaista nije greška", con: "Izgubljen odgovor izgleda isto kao red koji ništa ne vraća",
    article: [
      ["Zašto se ovo stalno dešava", `<p>Funkcija koja menja stanje čita se kao naredba: „uzmi pet“. Da uz to i odgovara, vidi se tek u potpisu. Ko piše poziv često gleda samo ime, i <code>shelf.take(n);</code> izgleda dovršeno.</p>`],
      ["Šta prevodilac smatra običnim", `<p>Tačka-zarez posle izraza znači „vrednost mi ne treba“. Mnogo korisnih poziva radi baš to: <code>list.pop();</code> i <code>map.insert(k, v);</code> vraćaju vrednost koja često ne treba. Zato jezik ćuti dok mu autor funkcije ne kaže da je kod nje drugačije.</p>`],
      ["Zašto test ne pomaže mnogo", `<p>Test sa punom policom i malim brojevima prolazi, jer su traženo i urađeno isti. Prolazi i dan u kome se razlike ponište, što dokazuje <code>errors_can_cancel</code>. Treba se setiti baš granice, a ko je zaboravio povratnu vrednost obično je zaboravio i nju.</p>`],
      ["Kada je ovo u redu", `<p>Kad vraćena vrednost samo dopunjuje posao koji je sigurno urađen, kao stari unos iz <code>HashMap::insert</code>. Oznaka bi tada terala svakoga da piše <code>let _ =</code>, i na nju bi se svi navikli.</p>`],
    ],
    frames: (input) => flow(input, SILENT), draw: draw(SILENT),
  };

  // ---------- 2. oznaka na funkciji ----------
  const FUNC = {
    reads: ["take"], type: plain, panel: ["warning: unused return value of `Shelf::take` that must be used", "note: može da uzme manje nego što je traženo", "active"],
    call: { take: "let done = shelf.take(n);", put: "shelf.put(n);" }, write: { take: "book -= i64::from(done);", put: "book += i64::from(n);" },
    returns: `Broj je vraćen pozivaocu.`, ignored: `Funkcija ${code("put")} nema oznaku, pa upozorenja nije bilo, i red je ostao kakav je.`,
    intro: [
      { hl: ['#[must_use = "može da uzme manje nego što je traženo"]'], say: `Autor police je stavio oznaku iznad ${code("take")}. Tekst posle znaka jednakosti je njegova poruka onome ko zove.` },
      { rustc: true, hl: ["let done = shelf.take(n);"], say: `Na starom redu ${code("shelf.take(n);")} prevodilac sada upozorava, i ispisuje baš tu poruku. Zato je red ispravljen: broj se čuva i koristi.` },
    ],
    end: (t, off) => ({ hl: ["// Dodata kasnije. Oznaku niko nije stavio, i ništa to ne javlja."], say: off ? `Uzimanje je tačno, a kod vraćanja je pogrešnih upisa: ${code(off)}. Oznaka čuva samo funkciju iznad koje stoji, a funkcija ${code("put")} isti takav odgovor vraća bez nje.` : `Knjiga je tačna, jer je svako vraćanje stalo na policu. Red ${code("shelf.put(n);")} i dalje čeka dan kad neće stati.` }),
  };
  const func = {
    id: "funkcija", tab: "2. Na funkciji", name: "#[must_use] na funkciji", file: "by_function", title: "Čuva se jedna funkcija, i to samo ona", height: 330,
    lead: "Oznaka iznad <code>take</code> pretvara zanemaren broj u upozorenje sa porukom. Funkcija <code>put</code> je napisana kasnije, i na oznaku se niko nije setio.",
    pro: "Radi i kad je povratni tip običan broj ili tekst; poruka može da bude o baš toj funkciji", con: "Mora da se ponovi na svakoj funkciji; zaboravljenu ništa ne prijavi, a upitnik je potroši",
    article: [
      ["Šta oznaka tačno radi", `<p>Kad poziv stoji kao cela naredba i vrednost se baci, javi se provera <code>unused_must_use</code>. Ona je podrazumevano <b>upozorenje</b>: program se prevede i radi. Ponašanje i mašinski kod se ne menjaju, menja se samo šta prevodilac kaže.</p>`],
      ["Kakvu poruku napisati", `<p>Upozorenje već kaže <i>da</i> je vrednost zanemarena. Poruka treba da kaže <b>zašto to boli</b> ili <b>šta umesto toga</b>. Biblioteka to radi dobro kod <code>Vec::split_off</code>: <i>use <code>.truncate()</code> if you don't need the other half</i>.</p>`],
      ["Gde tačno pukne", `<p>Kod <code>put</code>. Vraća isti podatak, sa istim rizikom, ali bez oznake. Prevodilac ne može da zna da je zaboravljena, jer za njega su to dva nezavisna <code>u32</code>.</p>`],
      ["Upitnik je potroši", `<p>Ako <code>take</code> sutra postane <code>Result&lt;u32, String&gt;</code>, red <code>shelf.take(5)?;</code> više ne javlja ništa. Oznaka se odnosila na vrednost koju funkcija vraća, a to je sada <code>Result</code>, i njega je upitnik iskoristio. Broj unutra je opet izgubljen. Oba slučaja su doktestovi.</p>`],
      ["Kada je baš ovo pravo mesto", `<p>Kod funkcije koja <b>ništa ne menja</b>, nego samo računa. <code>text.trim();</code> bez upotrebe rezultata nema nikakvog efekta, a tip je običan <code>&amp;str</code> koji ne sme da nosi oznaku. Zato je u biblioteci ona na funkciji: <i>this returns the trimmed string as a slice, without modifying the original</i>.</p>`],
    ],
    frames: (input) => flow(input, FUNC), draw: draw(FUNC),
  };

  // ---------- 3. oznaka na tipu ----------
  const TYPE = {
    reads: ["take", "put"], type: (n) => `Moved { done: ${n} }`, panel: ["warning: unused `Moved` that must be used", "note: može da pređe manje nego što je traženo", "active"],
    call: { take: "let moved = shelf.take(n);", put: "let moved = shelf.put(n);" }, write: { take: "book -= i64::from(moved.done);", put: "book += i64::from(moved.done);" },
    returns: `Vraćen je ${code("Moved")}, a ne goli broj.`, ignored: "",
    intro: [
      { hl: ['#[must_use = "može da pređe manje nego što je traženo"]', "pub struct Moved {"], say: `Odgovor police dobija svoj tip, ${code("Moved")}, i oznaka stoji na njemu. Iznad funkcija nema nijedne.` },
      { rustc: true, hl: ["let moved = shelf.take(n);", "let moved = shelf.put(n);"], say: `Ovo upozorenje stiže dva puta, za <b>oba</b> stara reda, i ${code("take")} i ${code("put")}. Za drugi se niko nije morao setiti: dovoljno je što vraća ${code("Moved")}.` },
    ],
    end: (t) => { const lost = t.filter((o) => o.done !== o.n).length; return { hl: ["pub struct Moved {"], say: `Knjiga i polica pokazuju isto, ${code(t.at(-1).shelf)}. ${lost ? `Nepotpunih radnji je bilo: ${code(lost)}, i svaka je upisana onoliko koliko je urađeno.` : "Danas su sve radnje potpune, ali kod više od toga ne zavisi."} Nova funkcija koja vrati ${code("Moved")} biće pokrivena čim se napiše.` }; },
  };
  const byType = {
    id: "tip", tab: "3. Na tipu", name: "#[must_use] na tipu", file: "by_type", title: "Odgovor koji sam traži da bude pročitan", height: 330, best: true,
    lead: "„Koliko je zaista prešlo“ više nije običan broj, nego tip <code>Moved</code>. Oznaka na njemu važi za svaku funkciju koja ga vrati, i za one koje još nisu napisane.",
    pro: "Napisana jednom, važi svuda gde se tip vrati; preživi i upitnik", con: "Traži sopstveni tip i .done na svakom mestu gde se broj koristi",
    article: [
      ["Ideja", `<p>Pravilo „ovo mora da se pogleda“ nije osobina funkcije <code>take</code>, nego osobina <b>odgovora</b>. Kad odgovor dobije ime, pravilo ima gde da stoji. Isto je urađeno u biblioteci: funkcije koje vraćaju <code>Result</code> nemaju svaka svoju oznaku, ima je sam <code>Result</code>.</p>`],
      ["Zašto preživi upitnik", `<p>U <code>shelf.take(5)?;</code> upitnik otvori <code>Result&lt;Moved, String&gt;</code> i ostavi <code>Moved</code>. Ta vrednost se baca, a njen tip nosi oznaku, pa upozorenje stiže. Isto važi posle <code>.await</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Oznaka ne prolazi kroz omotače.</b> Funkcija koja vrati <code>Option&lt;Moved&gt;</code>, <code>Vec&lt;Moved&gt;</code> ili svoju strukturu sa poljem <code>Moved</code> ne javlja ništa. Izuzeci su <code>Box</code>, par i niz stalne dužine: u njih prevodilac pogleda.</li>
        <li><b>Traži se upotreba, a ne ispravna upotreba.</b> <code>let moved = shelf.take(n);</code> pa <code>book -= n</code> daje samo upozorenje da promenljiva <code>moved</code> nije korišćena. Čim se ispiše u dnevnik, nema ni njega.</li>
        <li><b><code>let _ =</code> gasi upozorenje.</b> To je namerno: ostaje vidljiv trag da je neko odlučio da odgovor ne treba. Uz njega ide komentar zašto.</li>
        <li><b>Dve oznake odjednom.</b> Kad je i tip označen, prazna oznaka na funkciji ne dodaje ništa, i <code>clippy</code> to javlja kao <code>double_must_use</code>. Oznaka sa porukom sme.</li></ul>`],
      ["Detalji u Rustu", `<p>Oznaka sme na <code>struct</code>, <code>enum</code>, <code>union</code>, funkciju i <code>trait</code>. Na metodi unutar <code>impl Trait for ...</code> nema dejstva, i prevodilac to kaže: mesto joj je u samom trait-u. Tamo pokriva sve koji ga implementiraju.</p>`],
      ["Cena", `<p><code>Moved</code> ima jedno polje i zauzima koliko i <code>u32</code>. Plaća se samo pisanjem: tip od pet redova i <code>.done</code> pri upotrebi.</p>`],
    ],
    frames: (input) => flow(input, TYPE), draw: draw(TYPE),
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: oznaka na tipu",
    verdict: () => `<p>Dve funkcije vraćaju isti odgovor sa istim rizikom. Bez oznake su oba poziva pogrešna i niko ne kaže ništa. Oznaka na funkciji popravi onaj koga se neko setio. Oznaka na tipu popravi oba, i svaki sledeći.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad funkcija samo računa i vraća običan <code>String</code> ili broj. Novi tip bi tu smetao svima; stavi oznaku na funkciju, kao <code>str::trim</code>.</li>
      <li><b>I gde još:</b> kad postoji jedna jedina takva funkcija. Tip od pet redova i <code>.done</code> na svakom mestu je više koda nego jedan red iznad nje.</li>
      <li><b>Kad je ishod uspeh ili neuspeh,</b> ne treba nijedno: vrati <code>Result</code>, koji oznaku već ima.</li>
      <li><b>Brzina nije merena.</b> Oznaka deluje samo dok se program prevodi.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez oznake</th><th>na funkciji</th><th>na tipu</th></tr></thead><tbody>
        <tr><td>nova funkcija <code>scrap(n)</code>, isti odgovor</td><td>sme da se zanemari</td><td>treba se setiti oznake</td><td>pokrivena</td></tr>
        <tr><td>polica može da bude zaključana, pa vraća <code>Result</code></td><td><code>take(5)?;</code> gubi broj</td><td><code>take(5)?;</code> gubi broj</td><td><code>take(5)?;</code> upozorava</td></tr>
        <tr><td>odgovor kaže i zašto nije sve prešlo</td><td>drugi povratni tip, svi pozivi</td><td>drugi povratni tip, svi pozivi</td><td>novo polje u <code>Moved</code></td></tr>
        <tr><td>na jednom mestu odgovor zaista ne treba</td><td>ništa</td><td><code>let _ =</code></td><td><code>let _ =</code></td></tr>
        <tr><td>vrati spisak odgovora za više polica</td><td>sme da se zanemari</td><td>oznaka na novoj funkciji</td><td>i ovde oznaka na funkciji</td></tr></tbody></table>
        <p>U poslednjem redu tip ne pomaže: <code>Vec&lt;Moved&gt;</code> je za prevodioca samo <code>Vec</code>.</p>`],
      ["Gde je oznaka u standardnoj biblioteci", `
        <ul><li><b>Na tipu:</b> <code>Result</code> (<i>this <code>Result</code> may be an <code>Err</code> variant, which should be handled</i>), <code>MutexGuard</code> (<i>if unused the Mutex will immediately unlock</i>), adapteri kao <code>Map</code> (<i>iterators are lazy and do nothing unless consumed</i>).</li>
        <li><b>Na funkciji:</b> <code>str::trim</code>, <code>u32::pow</code>, <code>mem::replace</code>, <code>Vec::split_off</code>.</li>
        <li><b>Na trait-u:</b> <code>Future</code> (<i>futures do nothing unless you <code>.await</code> or poll them</i>), pa zaboravljen <code>.await</code> ne prolazi ćutke.</li>
        <li><b>Nigde:</b> <code>Vec::pop</code> i <code>HashMap::insert</code>, jer se zovu i samo zbog izmene.</li></ul>
        <p>Poruke su prepisane iz izlaza <code>rustc</code> 1.91.</p>`],
      ["Ista rupa, u biblioteci", `<p><code>Write::write</code> sme da upiše manje bajtova nego što je dobio, i vraća koliko je upisao. Red <code>out.write(bytes)?;</code> to baci: <code>Result</code> je upotrebljen, a unutra je običan <code>usize</code>. <code>rustc</code> ćuti, a <code>clippy</code> ima posebnu proveru, <code>unused_io_amount</code>: <i>written amount is not handled</i>. Rešenje je <code>write_all</code>, koji nastavlja dok ne upiše sve; razliku pokazuje test <code>write_may_be_partial</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Vratiti <code>Result</code>.</b> Pravo rešenje kad se posao uradi ceo ili nikako. Ovde bi <code>Err</code> značio da ništa nije prešlo, a tri komada jesu.</li>
        <li><b>Sve ili ništa.</b> <code>take_exactly</code> koji odbije kad nema dovoljno. Drugo ponašanje, i često bolje, ali to odlučuje magacin, a ne oblik koda.</li>
        <li><b>Upis u knjigu unutar same police.</b> Tada pozivalac nema šta da zaboravi, ali polica mora da zna za knjigu.</li>
        <li><b><code>clippy::must_use_candidate</code>.</b> Predlaže oznaku za svaku javnu funkciju koja samo vraća vrednost. Podrazumevano je isključena; uz nju bi oznaka bila skoro svuda.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const PLACES = [["funkcija", "fn take(..) -> u32", "taj jedan poziv"], ["tip", "struct Moved", "svaka funkcija koja ga vrati"], ["metoda u trait-u", "trait Store { fn take }", "poziv kod svakog ko ga ima"], ["ceo trait", "trait Future", "svaki impl Future"]];
  const places = {
    label: "Gde oznaka stoji i šta sve pokriva", height: 262,
    frames: () => [
      { on: 0, say: "Na funkciji pokriva samo njene pozive. Povratni tip može da bude bilo šta, i <code>u32</code>." },
      { on: 1, say: "Na tipu pokriva sve funkcije koje ga vraćaju, i u tuđem kodu koji tvoj tip vraća dalje." },
      { on: 2, say: "Na metodi u trait-u pokriva pozive nad svakim tipom koji ga implementira. Ista oznaka u <code>impl</code> bloku ne bi radila ništa." },
      { on: 3, say: "Na trait-u pokriva funkcije koje vraćaju <code>impl Trait</code> ili <code>Box&lt;dyn Trait&gt;</code>. Tako <code>async fn</code> javlja zaboravljen <code>.await</code>." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "mesto"), label("h1", 212, 26, "primer"), label("h2", 490, 26, "pokriva")];
      PLACES.forEach((row, i) => {
        const y = 40 + i * 54, s = i === f.on ? "active" : i < f.on ? "seen" : "idle";
        m.push(mark.cell(`a${i}`, 12, y, 176, 40, row[0], { size: 14, state: s }), mark.cell(`b${i}`, 212, y, 254, 40, row[1], { size: 14, state: s }));
        if (i <= f.on) m.push(mark.cell(`c${i}`, 490, y, 256, 40, row[2], { size: 13, state: i === f.on ? "found" : "seen" }));
      });
      return m;
    },
  };
  const LINES = [["shelf.take(5);", "upozorenje", 1], ["shelf.take(5)?;", "upozorenje", 1], ["let _ = shelf.take(5);", "ćuti, namerno", 0], ["Some(shelf.take(5));", "ćuti", 0], ["shelf.take(5).done;", "ćuti", 0]];
  const reach = {
    label: "Pet redova i odgovor prevodioca, kad je označen tip", height: 300,
    frames: () => [
      { on: 0, say: "Vrednost tipa <code>Moved</code> se pravi i odmah baca. To je slučaj zbog kog oznaka postoji." },
      { on: 1, say: "Ako <code>take</code> vraća <code>Result&lt;Moved, _&gt;</code>, upitnik skine <code>Result</code>. Ostane <code>Moved</code>, i on se baca: opet upozorenje." },
      { on: 2, say: "<code>let _ =</code> izričito kaže da odgovor ne treba. Vrednost se baca u istom trenutku, ali sada to piše u kodu." },
      { on: 3, say: "<code>Option</code> nema oznaku, a u njega prevodilac ne gleda. Isto je sa <code>Vec</code>-om i sopstvenom strukturom." },
      { on: 4, say: "Polje je pročitano i bačeno. Prevodilac vidi samo <code>u32</code>. Oznaka traži da se odgovor dotakne, a ne da se dobro upotrebi." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "red u programu"), label("h1", 450, 26, "unused_must_use")];
      LINES.forEach(([t, v, warn], i) => {
        const y = 40 + i * 50, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 360, 38, t, { size: 14, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.link(`w${i}`, 375, y + 19, 446, y + 19, { arrow: true, state: on ? "active" : "idle" }), mark.cell(`v${i}`, 450, y, 240, 38, v, { size: 14, state: warn ? "found" : i === 2 ? "seen" : "compare" }));
      });
      return m;
    },
  };

  const whole = (text, name, lo, hi) => { if (!/^\s*\d{1,2}\s*$/.test(text) || +text < lo || +text > hi) throw new Error(`${name}: ceo broj od ${lo} do ${hi}.`); return +text; };
  LC.start({
    title: "#[must_use]", group: "Error handling", home: "rust_patterns/index.html", strict: true,
    summary: "Vraćena vrednost koju pozivalac ne sme da previdi dobija oznaku, pa zanemaren odgovor postane upozorenje prevodioca.",
    input: {
      fields: [{ id: "count", label: "na polici", size: 4 }, { id: "limit", label: "mesta", size: 4 }, { id: "moves", label: "radnje", size: 32 }],
      presets: [
        { label: "Malo robe, malo mesta", values: { count: "3", limit: "8", moves: "uzmi 5, vrati 9, uzmi 2" } },
        { label: "Dve greške se ponište", values: { count: "3", limit: "8", moves: "uzmi 5, vrati 10" } },
        { label: "Samo uzimanje", values: { count: "4", limit: "10", moves: "uzmi 3, uzmi 3" } },
        { label: "Sve prođe do kraja", values: { count: "6", limit: "10", moves: "uzmi 2, vrati 5, uzmi 4" } },
        { label: "Četiri radnje", values: { count: "1", limit: "5", moves: "vrati 6, uzmi 2, vrati 4, uzmi 9" } },
      ],
      parse(v) {
        const limit = whole(v.limit, "Mesta", 1, 99), count = whole(v.count, "Na polici", 0, limit);
        const moves = v.moves.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^(uzmi|vrati)\s+(\d{1,2})$/.exec(t);
          if (!hit || +hit[2] < 1) throw new Error(`„${t}“ nije radnja: piše se „uzmi 5“ ili „vrati 5“, od 1 do 99.`);
          return { kind: hit[1] === "uzmi" ? "take" : "put", n: +hit[2] };
        });
        if (!moves.length || moves.length > 4) throw new Error("Za prikaz od jedne do četiri radnje.");
        return { count, limit, moves };
      },
      random(rnd) {
        const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), limit = int(1, 20);
        return { limit, count: int(0, limit), moves: Array.from({ length: int(1, 4) }, () => ({ kind: rnd() < 0.5 ? "take" : "put", n: int(1, 15) })) };
      },
      // Prva dva rešenja zaista pogreše knjigu, svako na svoj način: od njih se to i traži.
      valid({ count, limit, moves }, answer, { id }) {
        let shelf = count, asked = 0;
        for (const { kind, n } of moves) {
          const after = kind === "take" ? Math.max(0, shelf - n) : Math.min(limit, shelf + n), lost = n - Math.abs(after - shelf);
          if (id === "bez") asked += kind === "take" ? -lost : lost;
          if (id === "funkcija" && kind === "put") asked += lost;
          shelf = after;
        }
        return answer === (id === "zadatak" ? `polica ${shelf}` : `knjiga ${num(shelf + asked)}, polica ${shelf}`);
      },
    },
    scenes: [task, silent, func, byType],
    compare,
    deep: {
      title: "#[must_use], dublje",
      figures: { "Struktura": places, "Rešenje": reach },
      article: [
        ["Problem", `<p>Povratna vrednost je jedini kanal kojim funkcija nešto javi, a pozivalac ga zatvori jednom tačkom-zarezom. Kad je u njemu bilo „uradio sam samo deo“, program nastavi sa pogrešnom pretpostavkom, i pukne ili pogreši tek mnogo kasnije.</p>`],
        ["Rešenje", `<p>Autor funkcije najbolje zna da li se njen odgovor sme prevideti. Oznaka to znanje prenosi prevodiocu, a on ga ponovi svakom pozivaocu, na tačnom mestu i pre pokretanja. Slika pokazuje dokle to znanje dopire.</p>`],
        ["Analogija", `<p>Preporučeno pismo. Obično pismo ostane u sandučetu, i pošiljalac ne zna da li ga je iko otvorio. Preporučeno mora neko da potpiše. Potpis ne dokazuje da je pismo pročitano, ali više niko ne može da kaže da ga nije ni video.</p>`],
        ["Struktura", `
          <ul><li><b>Oznaka</b> <code>#[must_use]</code> ili <code>#[must_use = "poruka"]</code>.</li>
          <li><b>Nosilac</b>: funkcija, tip, metoda u trait-u ili ceo trait.</li>
          <li><b>Provera</b> <code>unused_must_use</code>, podrazumevano upozorenje.</li>
          <li><b>Izlaz</b> <code>let _ = ...</code>, za pozivaoca kome odgovor stvarno ne treba.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Odgovor govori da posao nije urađen do kraja, kao ovde.</li>
          <li>Funkcija samo računa, pa je poziv bez upotrebe rezultata sigurno greška.</li>
          <li>Vrednost radi nešto samo dok postoji ili tek kad se upotrebi: <a href="../raii_guard/index.html">čuvar</a>, graditelj, lenj iterator.</li></ul>
          <p>Ne primenjuje se kad se funkcija često i opravdano zove samo zbog izmene. Upozorenje koje se stalno gasi prestane da se čita.</p>`],
        ["Kako se implementira", `
          <ol><li>Pitaj: ako neko ovo zanemari, da li je to skoro uvek greška? Ako nije, stani.</li>
          <li>Ako je ishod uspeh ili neuspeh, vrati <code>Result</code> i gotovo je.</li>
          <li>Ako isti odgovor vraća više funkcija, daj mu <a href="../newtype/index.html">svoj tip</a> i označi njega. Inače označi funkciju.</li>
          <li>U poruku napiši šta se gubi ili šta umesto toga pozvati.</li>
          <li>U <code>Cargo.toml</code> programa može da se upozorenje pretvori u grešku, pa ne može ni da se previdi:</li></ol>
          <pre><code>[lints.rust]
unused_must_use = "deny"</code></pre>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> greška se javi na redu gde je nastala, a ne pri prebrojavanju police.</li>
          <li><b>Za:</b> ništa ne košta dok program radi, a dodaje se i u već objavljenu biblioteku: stari pozivi se i dalje prevode, uz upozorenje.</li>
          <li><b>Protiv:</b> ko prevodi sa <code>-D warnings</code>, dobiće grešku na mestu koje je juče prolazilo.</li>
          <li><b>Protiv:</b> dovoljno je da se vrednost dotakne. Da li je knjiga dobro računata, i dalje proverava test.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: šta sa <code>Result</code>-om kad se već ne sme zanemariti.</li>
          <li><a href="../return_input_on_error/index.html"><b>Return the input on failure</b></a>: još jedan odgovor koji ne sme da se previdi, jer nosi samu vrednost.</li>
          <li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: <code>Drop</code> nema kome da vrati grešku, pa se zatvaranje piše kao poziv čiji <code>Result</code> mora da se pogleda.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: vrednost koja radi samo dok postoji, i šta joj se desi sa <code>let _</code>.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: kako broj dobije ime, pa i mesto za oznaku.</li>
          <li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: lenji lanac koji bez potrošača ne uradi ništa.</li><li><a href="../lazy_side_effects/index.html"><b>No side effects in map</b></a>: lanac koji je delimično potrošen, pa upozorenja nema, a pola izmena se nije desilo.</li><li><a href="../expect_lint/index.html"><b>#[expect] instead of #[allow]</b></a>: suprotan smer: upozorenje koje se privremeno utišava, i koje se samo javi kad razlog prođe.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/attributes/diagnostics.html#the-must_use-attribute" target="_blank" rel="noopener">The must_use attribute</a>, <a href="https://doc.rust-lang.org/rustc/lints/listing/warn-by-default.html#unused-must-use" target="_blank" rel="noopener">unused_must_use</a> i <a href="https://doc.rust-lang.org/std/io/trait.Write.html#tymethod.write" target="_blank" rel="noopener">Write::write</a>.</p>`],
      ],
    },
  });
})();
