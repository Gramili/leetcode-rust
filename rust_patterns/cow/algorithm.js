// Cow instead of always cloning: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const SPECIAL = { "&": "&amp;", "<": "&lt;" };
  const clean = (t) => [...t].map((c) => SPECIAL[c] ?? c).join("");
  const firstBad = (t) => [...t].findIndex((c) => c in SPECIAL);
  const result = (texts, fresh) => `${texts.map(clean).join(" | ")}; novih tekstova: ${fresh}`;
  const changed = (texts) => texts.filter((t) => clean(t) !== t).length;

  // ---------- zajednički crtež ----------
  const STRIP = { x: 16, y: 34, w: 32 }, rowY = (i) => 126 + i * 46, L = { x: 16, w: 190 }, R = { x: 424, w: 318 };
  /** Gore znakovi tekućeg komentara, levo komentari na ulazu, desno ono što je vraćeno. */
  const frame = (f, input) => {
    const m = [label("ls", 16, 22, "tekući komentar, znak po znak"), label("ll", L.x, 114, "ulaz"), label("lr", R.x, 114, f.right ?? "vraćeno"),
      mark.text("cnt", 742, 56, `novih tekstova: ${f.fresh}`, { anchor: "end", size: 16, cls: "strong" })];
    if (f.cur != null) [...input.texts[f.cur]].forEach((c, i) => {
      const bad = c in SPECIAL;
      m.push(mark.cell(`c${i}`, STRIP.x + i * (STRIP.w + 1), STRIP.y, STRIP.w, 34, c, { size: 16, state: i < f.copied ? "seen" : i < f.read ? (bad ? "compare" : "active") : "idle" }));
    });
    input.texts.forEach((t, i) => m.push(mark.cell(`l${i}`, L.x, rowY(i), L.w, 32, t, { size: 14, state: i === f.cur ? "active" : f.done ? "seen" : "idle" })));
    return m;
  };
  const fresh = (m, i, text, state) => m.push(mark.cell(`r${i}`, R.x, rowY(i), R.w, 32, text, { size: 14, state }), mark.link(`a${i}`, L.x + L.w + 3, rowY(i) + 16, R.x - 4, rowY(i) + 16, { arrow: true, state: state === "active" ? "active" : "idle" }),
    mark.text(`t${i}`, 315, rowY(i) + 8, "nov tekst", { anchor: "middle", size: 12 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Komentari koji smeju na stranu", height: 320,
    lead: "Komentare pišu posetioci, a prikazuju se na HTML strani. Znakovi <code>&amp;</code> i <code>&lt;</code> tamo imaju posebno značenje, pa moraju da se zamene. Većina komentara ih i nema.",
    article: [
      ["Šta se tačno traži", `
        <p>Funkcija dobija komentar i vraća tekst koji sme na stranu: <code>&amp;</code> postaje <code>&amp;amp;</code>, a <code>&lt;</code> postaje <code>&amp;lt;</code>. Svi ostali znakovi ostaju. Komentari na ulazu se ne diraju, jer ih program čuva onakve kakvi su stigli.</p>
        <p>Vraćaju se <b>pojedinačni</b> tekstovi, po jedan za svaki komentar, jer ih šablon posle ugrađuje na različita mesta.</p>`],
      ["Zašto je ovo zanimljivo", `
        <p>Izmena je retka, a potpis funkcije mora da važi i za nju. Ako funkcija <i>može</i> da vrati izmenjen tekst, ne može da obeća samo pogled na ulaz. Ako uvek vraća nov tekst, plaća se i onda kad je ulaz bio dobar.</p>
        <p>Isti oblik ima mnogo funkcija: sređivanje putanje, izbacivanje razmaka, prevod u mala slova, popravka neispravnog UTF-8. Svaka kaže „evo rezultata, a on je najčešće ono što si mi dao“.</p>`],
      ["Šta nije obuhvaćeno", `
        <p>Primer menja samo dva znaka, da se ideja vidi. Za pravu stranu to <b>nije dovoljno</b>: unutar atributa moraju da se zamene i navodnici, a u programu se za to uzima gotov šablon ili paket koji to radi svuda.</p>`],
    ],
    frames(input) {
      const { texts } = input, k = changed(texts), f = [];
      f.push({ rows: 0, say: `Na strani treba prikazati komentara: ${code(texts.length)}. Ko god ih je pisao, mogao je da unese bilo šta, i deo HTML-a.` });
      texts.forEach((t, i) => f.push({ rows: i + 1, say: clean(t) === t ? `U ${code(t)} nema nijednog posebnog znaka. Na stranu sme <b>baš ovakav</b>.` : `U ${code(t)} postoji poseban znak. Na stranu mora ${code(clean(t))}, a takav tekst još nigde u memoriji ne postoji.` }));
      f.push({ rows: texts.length, sum: true, say: `Od ${code(texts.length)} komentara menja se ${code(k)}. Za njih nov tekst <b>mora</b> da se napravi, i tu nijedno rešenje ne može da uštedi.` });
      f.push({ rows: texts.length, sum: true, ask: true, answer: result(texts, k), say: `Za ostale odgovor već stoji u memoriji. Pitanje je kako da <b>jedna</b> funkcija nekad vrati pogled, a nekad nov tekst. Najmanji mogući broj novih tekstova je ${code(k)}.` });
      return f;
    },
    draw(f, { texts }) {
      const m = [label("h", 16, 24, "komentar, znak po znak"), label("g", 500, 24, "na strani")];
      texts.forEach((t, i) => {
        const y = 36 + i * 52, on = i === f.rows - 1 && !f.sum, same = clean(t) === t;
        [...t].forEach((c, j) => m.push(mark.cell(`c${i}_${j}`, 16 + j * 29, y, 28, 34, c, { size: 16, state: i < f.rows && c in SPECIAL ? "compare" : on ? "active" : i < f.rows ? "seen" : "idle" })));
        if (i < f.rows) m.push(mark.cell(`v${i}`, 470, y, 276, 34, same ? "isti tekst" : clean(t), { size: 14, state: same ? (f.ask ? "active" : "found") : "compare" }));
      });
      if (f.sum) m.push(mark.text("s", 16, 270, `menja se: ${changed(texts)} od ${texts.length}`, { size: 16, cls: "strong" }));
      if (f.ask) m.push(mark.text("q", 16, 300, "fn escape(text: &str) -> ???", { size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. uvek String ----------
  const always = {
    id: "uvek", tab: "1. Uvek String", name: "Uvek nov String", file: "always", title: "Nov tekst za svaki komentar", height: 320,
    lead: "Funkcija vraća <code>String</code>, pa mora da ga napravi i kad je ulaz već dobar. Rezultat je ispravan, a potpis jednostavan.",
    pro: "Najjednostavniji potpis; rezultat ne zavisi od ulaza i sme da živi koliko hoće", con: "Traži memoriju i prepisuje svako slovo i kad nema šta da se promeni",
    article: [
      ["Zašto se ovako počinje", `
        <p>Povratni tip mora da pokrije sve slučajeve. Izmenjen tekst nema vlasnika sem same funkcije, pa ne može da se vrati kao <code>&amp;str</code>. <code>String</code> pokriva oba slučaja i ne traži razmišljanje o životnom veku. Za funkciju koja se zove retko ovo je dobar izbor.</p>`],
      ["Gde odlazi rad", `
        <p>Za svaki komentar se traži memorija, prepisuju se svi znakovi, i kasnije se memorija vraća. Kod čistog komentara je krajnji rezultat <b>kopija onoga što pozivalac već drži</b>. Niko ne greši i ništa ne puca, pa se to vidi tek u merenju.</p>`],
      ["Kraći zapis, isti problem", `
        <p><code>text.replace('&amp;', "&amp;amp;").replace('&lt;', "&amp;lt;")</code> staje u jedan red, ali svaki <code>replace</code> pravi svoj nov <code>String</code>, pa su to dva nova teksta po komentaru. Uz to je bitan redosled: ako se prvo zameni <code>&lt;</code>, drugi prolaz pokvari već ubačeno <code>&amp;lt;</code>. Test <code>replace_order_matters</code> to pokazuje.</p>`],
      ["Složenost", `
        <p>Vreme je O(n) po broju znakova, i isto toliko nove memorije, bez obzira na to koliko komentara se stvarno menja.</p>`],
    ],
    frames(input) {
      const { texts } = input, f = [{ cur: null, done: [], fresh: 0, hl: ["pub fn escape(text: &str) -> String {"], say: `Povratni tip je ${code("String")}. Time je već odlučeno: svaki poziv mora da napravi nov tekst.` }];
      texts.forEach((t, i) => {
        const same = clean(t) === t, done = texts.slice(0, i);
        f.push({ cur: i, read: t.length, copied: 0, done, fresh: i + 1, hl: ["let mut out = String::with_capacity(text.len());"], say: i ? `Za ${code(t)} se opet prvo traži memorija, pre nego što se pogleda ijedan znak.` : `Za ${code(t)} se odmah traži nova memorija. Funkcija još ne zna da li će joj trebati.` });
        f.push({ cur: i, read: t.length, copied: t.length, done: texts.slice(0, i + 1), fresh: i + 1, hl: [same ? "_ => out.push(c)," : t.includes("<") ? "'<' => out.push_str(\"&lt;\")," : "'&' => out.push_str(\"&amp;\"),"], say: same ? `Prepisano je znakova: ${code(t.length)}, i dobijen je <b>isti tekst</b> na drugom mestu. Ovaj posao je bio suvišan.` : `Ovde je bilo potrebno: ${code(clean(t))} nije postojao pre poziva.` });
      });
      const extra = texts.length - changed(texts);
      f.push({ cur: null, end: true, done: texts, fresh: texts.length, answer: result(texts, texts.length), hl: ["texts.iter().map(|text| escape(text)).collect()"], say: extra ? `Novih tekstova: ${code(texts.length)}, a suvišnih među njima: ${code(extra)}. Odgovor je tačan, samo je plaćen više nego što treba.` : `Svi su morali da se menjaju, pa ovde nijedan nov tekst nije suvišan. Na ovakvom ulazu nema šta da se uštedi.` });
      return f;
    },
    draw(f, input) {
      const m = frame({ ...f, done: f.end }, input);
      f.done.forEach((t, i) => fresh(m, i, clean(t), i === f.cur ? "active" : clean(t) === t ? "compare" : "found"));
      return m;
    },
  };

  // ---------- 2. Cow ----------
  const FIND = "text.bytes().position(special)", BORROW = "return Cow::Borrowed(text);", OWN = "Cow::Owned(out)";
  const cow = {
    id: "cow", tab: "2. Cow", name: "Cow", file: "cow", title: "Pogled ako može, nov tekst ako mora", height: 320, best: true,
    lead: "<code>Cow&lt;str&gt;</code> je enum sa dve mogućnosti: <code>Borrowed</code> drži pogled na ulaz, a <code>Owned</code> sopstveni <code>String</code>. Pozivalac ga čita kao običan tekst, ma koja da je.",
    pro: "Nov tekst nastaje samo kad se sadržaj stvarno menja, a pozivalac ne mora da pita koji je slučaj", con: "Rezultat je vezan za ulaz dok se ne pozove into_owned; potpis je teži za čitanje",
    article: [
      ["Ideja", `
        <p>Ime je skraćeno od <i>clone on write</i>: kopiraj tek kad pišeš. Odluka „pogled ili vlasništvo“ se ne donosi pri pisanju potpisa, nego <b>za svaki poziv posebno</b>, dok program radi. Tip nosi oznaku koja kaže šta je ispalo.</p>`],
      ["Zašto je tačno", `
        <p>Prvo se traži prvi poseban znak. Ako ga nema, izlaz bi bio znak po znak jednak ulazu, pa je pogled na ulaz ispravan odgovor. Ako ga ima, sve pre njega je čisto i prepisuje se odjednom, a od njega nadalje radi ista petlja kao u prvom rešenju.</p>
        <p>Test <code>all_agree</code> prolazi kroz sve tekstove do pet znakova nad slovima <code>a š &lt; &amp;</code> i proverava dve stvari: da je rezultat isti kao iz <code>String</code> oblika, i da je <code>Borrowed</code> <b>tačno onda</b> kad se ništa nije promenilo.</p>`],
      ["Kako ga pozivalac koristi", `
        <p><code>Cow&lt;str&gt;</code> ima <code>Deref&lt;Target = str&gt;</code>, pa <code>clean.len()</code>, <code>println!("{clean}")</code> i predaja u funkciju koja traži <code>&amp;str</code> rade bez ijednog <code>match</code>. Razlika se vidi samo ako pozivalac pita za nju.</p>`],
      ["Detalji u Rustu", `
        <p><b>Bajtovi umesto znakova.</b> Pretraga ide kroz <code>bytes()</code>. To je bezbedno jer se <code>&amp;</code> i <code>&lt;</code> u UTF-8 nikad ne javljaju kao deo dužeg znaka, pa je nađeno mesto uvek granica znaka i <code>split_at</code> ne puca ni kod slova š.</p>
        <p><b>Skraćen životni vek.</b> <code>Cow&lt;'_, str&gt;</code> znači: pozajmljeno iz argumenta <code>text</code>. Pun zapis je <code>fn escape&lt;'a&gt;(text: &amp;'a str) -&gt; Cow&lt;'a, str&gt;</code>.</p>
        <p><b>Veličina.</b> Na 64-bitnom računaru <code>Cow&lt;str&gt;</code> zauzima isto koliko i <code>String</code>, 24 bajta; oznaka je smeštena u vrednosti koje kapacitet ne može da ima. Proverava ga test <code>same_size_as_string</code>.</p>`],
      ["Zamke", `
        <ul><li><b><code>into_owned()</code> na kraju svake upotrebe.</b> Ako rezultat uvek ide u strukturu koja traži <code>String</code>, kopija se samo pomerila u pozivaoca. Figura je u tabu „Dublje“.</li>
        <li><b>Oba slučaja se zovu isto.</b> Iz <code>Owned</code> se ne vidi da li je sadržaj <i>različit</i>, samo da je nov. Ne koristi ga kao odgovor na pitanje „da li je menjano“, osim ako funkcija to obeća.</li>
        <li><b>Dvostruko sređivanje.</b> Tip ne pamti da je tekst već prošao kroz <code>escape</code>. Drugi poziv pretvara <code>&amp;lt;</code> u <code>&amp;amp;lt;</code>. To rešava <a href="../newtype/index.html">Newtype</a>, a ne <code>Cow</code>.</li></ul>`],
      ["Složenost", `
        <p>Vreme je i dalje O(n), jer svaki znak mora da se pogleda. Nova memorija je O(dužina komentara koji se menjaju), umesto O(svih).</p>`],
    ],
    frames(input) {
      const { texts } = input, f = [{ cur: null, done: [], fresh: 0, hl: ["pub fn escape(text: &str) -> Cow<'_, str> {"], say: `Povratni tip dozvoljava oba ishoda. Funkcija će tek kad pročita tekst odlučiti da li vraća pogled ili nov ${code("String")}.` }];
      let n = 0, seenSame = false, seenNew = false;
      texts.forEach((t, i) => {
        const at = firstBad(t), done = texts.slice(0, i);
        if (at < 0) {
          f.push({ cur: i, read: t.length, copied: 0, done, fresh: n, hl: [FIND], say: `${code(t)}: znakovi se samo <b>čitaju</b>. Ništa se ne prepisuje dok se ne nađe razlog za to.` });
          f.push({ cur: i, read: t.length, copied: 0, done: texts.slice(0, i + 1), fresh: n, hl: [BORROW], say: seenSame ? `Opet nema posebnih znakova. Vraća se pogled na ulaz.` : `Kraj teksta, a razlog nije nađen. Vraća se ${code("Borrowed")}: strelica vodi nazad na ulaz, a broj novih tekstova se ne menja.` });
          seenSame = true;
        } else {
          n++;
          f.push({ cur: i, read: at + 1, copied: 0, done, fresh: n - 1, hl: [FIND], say: `${code(t)}: na mestu ${code(at)} stoji ${code(t[at])}. Tek sada je jasno da nov tekst mora da postoji.` });
          f.push({ cur: i, read: t.length, copied: at, done, part: t.slice(0, at), fresh: n, hl: ["out.push_str(clean);"], say: at ? `Pravi se nov ${code("String")}. Sve pre nađenog mesta je sigurno čisto, pa se prepisuje odjednom.` : `Pravi se nov ${code("String")}. Poseban znak je na samom početku, pa pre njega nema šta da se prepiše.` });
          f.push({ cur: i, read: t.length, copied: t.length, done: texts.slice(0, i + 1), fresh: n, hl: [OWN], say: seenNew ? `Ostatak ide znak po znak, i vraća se ${code("Owned")}.` : `Ostatak ide znak po znak, uz zamene. Vraća se ${code("Owned")}, i taj tekst sada pripada pozivaocu.` });
          seenNew = true;
        }
      });
      f.push({ cur: null, end: true, done: texts, fresh: n, answer: result(texts, n), hl: ["texts.iter().map(|text| escape(text)).collect()"], say: `Novih tekstova: ${code(n)}, koliko je i najmanje moguće. Uvek nov ${code("String")} bi ih napravio ${code(texts.length)}.` });
      return f;
    },
    draw(f, input) {
      const m = frame({ ...f, done: f.end }, input);
      f.done.forEach((t, i) => {
        const on = i === f.cur;
        if (clean(t) !== t) { fresh(m, i, clean(t), on ? "active" : "found"); return; }
        m.push(mark.cell(`r${i}`, R.x, rowY(i), R.w, 32, "Borrowed", { size: 14, state: on ? "active" : "seen" }), mark.link(`a${i}`, R.x - 3, rowY(i) + 16, L.x + L.w + 4, rowY(i) + 16, { arrow: true, state: on ? "active" : "ghost" }),
          mark.text(`t${i}`, 315, rowY(i) + 8, "pogled", { anchor: "middle", size: 12 }));
      });
      if (f.part != null) fresh(m, f.cur, f.part, "active");
      return m;
    },
  };

  // ---------- 3. bafer ----------
  const buffer = {
    id: "bafer", tab: "3. Tuđi bafer", name: "Dopisivanje u bafer", file: "buffer", title: "Jedan tekst za celu stranu", height: 330,
    lead: "Funkcija ne vraća ništa, nego dopisuje na kraj teksta koji je pozivalac već napravio. Pitanje „pogled ili kopija“ tada i ne postoji.",
    pro: "Jedan nov tekst za sve komentare zajedno, i kad se svi menjaju", con: "Prepisuje i čiste komentare, a pojedinačnih rezultata posle nema",
    article: [
      ["Ideja", `
        <p>Ako se komentari ionako spajaju u jednu stranu, pojedinačni tekstovi su samo međukorak. Pozivalac napravi jedan <code>String</code>, a svaka funkcija dopiše svoj deo. Isti oblik imaju <code>write!</code> i trait <code>std::fmt::Write</code>.</p>`],
      ["Zašto ovo nije isto rešenje", `
        <p>Promenio se <b>zadatak</b>: umesto spiska tekstova dobija se jedna strana. Za ovaj zadatak, gde šablon traži pojedinačne tekstove, to nije zamena. Ali kad je strana ono što ti zaista treba, ovo je bolje pitanje od „da li da koristim Cow“.</p>`],
      ["Složenost", `
        <p>Prepisuje se svaki znak, kao u prvom rešenju. Ušteda je u traženju memorije: jednom, umesto jednom po komentaru. Kapacitet se računa unapred iz zbira dužina, pa tekst raste samo ako zamene prevaziđu tu meru. O tome govori <a href="../string_capacity/index.html">Reserve String capacity</a>.</p>`],
    ],
    frames(input) {
      const { texts } = input, f = [{ cur: null, done: [], fresh: 0, hl: ["pub fn page(texts: &[String]) -> String {"], say: `Pozivalac pravi celu stranu. Komentari će biti samo njeni delovi.` }];
      f.push({ cur: null, done: [], open: true, fresh: 1, hl: ["let mut out = String::with_capacity(size);"], say: `Memorija se traži <b>jednom</b>, za zbir svih dužina. Ovo je jedini nov tekst do kraja.` });
      texts.forEach((t, i) => f.push({ cur: i, open: true, read: t.length, copied: t.length, done: texts.slice(0, i + 1), fresh: 1, hl: ["escape_into(&mut out, text);"], say: clean(t) === t ? `${code(t)} je čist, a ipak se prepisuje, jer mora da stoji na strani. Novog teksta nema.` : `${code(t)} se dopisuje sa zamenama: ${code(clean(t))}. Ni za ovo nije potreban nov tekst.` }));
      f.push({ cur: null, end: true, open: true, done: texts, fresh: 1, answer: result(texts, 1), hl: ["out.push('\\n');"], say: `Cela strana je jedan tekst. Ali trećeg komentara kao posebne vrednosti više nema; ko ga traži, mora ponovo da ga iseče iz strane.` });
      return f;
    },
    draw(f, input) {
      const m = frame({ ...f, right: "out, jedan tekst", done: f.end }, input);
      if (f.open) m.push(mark.cell("out", R.x - 8, 120, R.w + 16, input.texts.length * 46 - 2, "", { state: f.end ? "found" : "active" }));
      f.done.forEach((t, i) => m.push(mark.cell(`r${i}`, R.x, rowY(i), R.w, 32, clean(t), { size: 14, state: i === f.cur ? "active" : "seen" }), mark.link(`a${i}`, L.x + L.w + 3, rowY(i) + 16, R.x - 12, rowY(i) + 16, { arrow: true, state: i === f.cur ? "active" : "idle" })));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj komentara", layouts: [["cisti", "nijedan se ne menja"], ["retko", "menja se oko 5 %"], ["svi", "menja se svaki"]],
    benchNote: "Vreme za sređivanje n komentara od 30 do 49 slova, uključujući i oslobađanje rezultata. Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput; svaki poziv dobija drugi od 16 spiskova. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Cow",
    verdict(bench, num) {
      const N = 1000, c = at(bench.cisti, N), r = at(bench.retko, N), s = at(bench.svi, N), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 1000));
      return `<p>Kad se menja oko 5 % komentara, hiljadu njih kroz <code>Cow</code> traje ${us(r.cow)} µs, a sa uvek novim <code>String</code>-om ${us(r.always)} µs, dakle <b>${x(r.always, r.cow)} puta</b> više. Kad se ne menja nijedan, odnos je ${x(c.always, c.cow)} puta.</p>
        <ul><li><b>Gde izabrano gubi:</b> kad se menja svaki komentar. Tada je sa običnim <code>String</code>-om skoro izjednačeno (${us(s.cow)} prema ${us(s.always)} µs), a dopisivanje u bafer je od <code>Cow</code>-a brže ${x(s.cow, s.buffer)} puta.</li>
        <li><b>Ako ti na kraju treba jedna strana,</b> uzmi bafer. Na čistim komentarima je sam za sebe sporiji od <code>Cow</code>-a (${us(c.buffer)} prema ${us(c.cow)} µs), ali posle <code>Cow</code>-a spajanje tek predstoji i nije uračunato.</li>
        <li><b>Ako se rezultat uvek čuva kao <code>String</code>,</b> vrati <code>String</code>. Kopija je tada neizbežna, a potpis je jednostavniji.</li>
        <li><b>Složenost vremena je svuda O(n).</b> Razlika je u broju traženja memorije i u prepisivanju.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>uvek String</th><th>Cow</th><th>bafer</th></tr></thead><tbody>
        <tr><td>zameni i navodnike</td><td>još jedna grana</td><td>još jedna grana, i znak u uslovu <code>special</code></td><td>još jedna grana</td></tr>
        <tr><td>sačuvaj rezultat u strukturi</td><td>ništa</td><td><code>into_owned()</code>, ili životni vek u strukturi</td><td>nema pojedinačnog rezultata</td></tr>
        <tr><td>pošalji rezultat u drugu nit</td><td>ništa</td><td><code>into_owned()</code>, ili <code>thread::scope</code></td><td>šalje se cela strana</td></tr>
        <tr><td>obriši ulaz odmah posle poziva</td><td>ništa</td><td>ne prevodi se (E0505) dok rezultat živi</td><td>ništa</td></tr>
        <tr><td>izbroj koliko ih je menjano</td><td>poredi tekstove</td><td><code>matches!(t, Cow::Owned(_))</code></td><td>poredi dužine pre i posle</td></tr></tbody></table>
        <p>Pogledaj prvi red: u <code>Cow</code> rešenju znak se dodaje na <b>dva</b> mesta. Ako se zaboravi uslov, komentar sa samim navodnikom prođe nepromenjen, a prevodilac ćuti. To je cena pretrage unapred.</p>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>String::from_utf8_lossy</code></b> vraća <code>Cow&lt;str&gt;</code>: ispravni bajtovi se samo pogledaju, a neispravni traže nov tekst sa znakom �. Test <code>from_the_standard_library</code> proverava oba.</li>
        <li><b><code>Path::to_string_lossy</code></b> radi isto za putanje.</li>
        <li><b><code>From</code></b>: i <code>&amp;str</code> i <code>String</code> se pretvaraju u <code>Cow&lt;str&gt;</code> sa <code>.into()</code>, pa funkcija koja <i>prima</i> <code>impl Into&lt;Cow&lt;'a, str&gt;&gt;</code> prihvata oba.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Option&lt;String&gt;</code></b>, gde <code>None</code> znači „nije menjano“. Štedi isto, ali svaki pozivalac mora da napiše <code>unwrap_or(original)</code>. Ko napiše samo <code>if let Some</code>, izgubi sve čiste komentare. <code>Cow</code> je isti podatak sa već ugrađenim „u suprotnom original“.</li>
        <li><b>Dva <code>replace</code> u nizu.</b> Varijanta prvog rešenja sa dva nova teksta po komentaru.</li>
        <li><b>Izmena u mestu.</b> Zamena je duža od originala, pa bi se ostatak teksta pomerao, a original ionako mora da ostane.</li>
        <li><b><code>Rc&lt;str&gt;</code>.</b> Jeftino deljenje gotovog teksta, ali pravljenje iz <code>&amp;str</code> opet kopira.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const COWB = { x: 40, y: 40, w: 250, h: 70 }, STRB = { x: 470, y: 24, w: 250, h: 46 }, HEAP = { x: 470, y: 120, w: 250, h: 46 };
  const two = {
    label: "Jedan tip, dva vlasnika", height: 200,
    frames: () => [
      { k: 0, say: "Komentar <code>hvala</code> drži pozivalac. <code>escape</code> još nije pozvan." },
      { k: 1, say: "<code>Borrowed</code>: u rezultatu su samo adresa i dužina. Vlasnik teksta je i dalje pozivalac, pa kad rezultat nestane, ništa se ne oslobađa." },
      { k: 2, say: "<code>Owned</code>: rezultat drži svoj <code>String</code>. Original je netaknut, a novi tekst nestaje zajedno sa rezultatom." },
      { k: 3, say: "Čitanje je u oba slučaja isto. <code>Deref</code> pogleda oznaku i da <code>&amp;str</code>, pa <code>len()</code> i ostale metode rade bez <code>match</code>." },
    ],
    draw(f) {
      const own = f.k >= 2, m = [...box("s", STRB, own ? '"a < b"' : '"hvala"', { lines: ["vlasnik: pozivalac"], state: f.k === 1 ? "active" : "idle" })];
      m.push(...box("c", COWB, f.k === 0 ? "rezultat" : own ? "Cow::Owned" : "Cow::Borrowed", { lines: [f.k === 0 ? "još ne postoji" : own ? "adresa, dužina, kapacitet" : "adresa i dužina"], state: f.k === 0 ? "ghost" : f.k === 3 ? "found" : "active" }));
      if (own) m.push(...box("h", HEAP, '"a &lt; b"', { lines: ["vlasnik: rezultat"], state: f.k === 3 ? "found" : "active" }));
      if (f.k) m.push(...wire("w", COWB, own ? HEAP : STRB, { state: "active" }));
      if (f.k === 3) m.push(mark.text("d", 165, 170, "clean.len() == 8", { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };
  const STEPS = [["let mut t = Cow::Borrowed(s)", "Borrowed", 0], ["t.len()", "Borrowed", 0], ["t.to_mut().push('!')", "Owned", 1], ["t.to_mut().push('?')", "Owned", 1]];
  const toMut = {
    label: "Kopija pri prvom pisanju, i nikad više", height: 240,
    frames: () => [
      { at: 0, say: "Počinje se od pogleda. Kopije: 0." },
      { at: 1, say: "Čitanje ne menja ništa. Koliko god puta da se čita, ostaje pogled." },
      { at: 2, say: "<code>to_mut</code> traži pravo izmene. Tuđi tekst ne sme da se menja, pa se sada pravi kopija i vrednost prelazi iz <code>Borrowed</code> u <code>Owned</code>." },
      { at: 3, say: "Drugi <code>to_mut</code> zatiče <code>Owned</code> i radi nad istim tekstom. Zato je ovo jeftino u petlji: kopija je najviše jedna." },
    ],
    draw(f) {
      const m = [label("a", 24, 24, "red koda"), label("b", 360, 24, "t je"), label("c", 560, 24, "kopija do sada")];
      STEPS.forEach(([t, kind, n], i) => {
        const y = 38 + i * 48, st = i === f.at ? "active" : i < f.at ? "seen" : "idle";
        m.push(mark.cell(`r${i}`, 24, y, 300, 36, t, { size: 14, state: st }));
        if (i <= f.at) m.push(mark.cell(`k${i}`, 360, y, 160, 36, kind, { size: 14, state: kind === "Owned" ? "found" : st }), mark.cell(`n${i}`, 560, y, 80, 36, n, { size: 14, state: i === 2 ? "compare" : st }));
      });
      return m;
    },
  };
  const USES = [["println!(\"{t}\")", "čita se", "0", "0"], ["f(&t)", "čita se", "0", "0"], ["t.into_owned()", "čuva se", "1", "0"], ["t.to_string()", "čuva se", "1", "1"]];
  const uses = {
    label: "Koliko kopija košta upotreba rezultata", height: 240,
    frames: () => [
      { at: 0, say: "Rezultat se ispiše. Ni za pogled ni za vlasništvo nema kopije. Ovo je upotreba zbog koje <code>Cow</code> i postoji." },
      { at: 1, say: "Funkcija koja traži <code>&amp;str</code> dobija ga iz oba slučaja, opet bez kopije." },
      { at: 2, say: "<code>into_owned</code> od pogleda pravi kopiju, a postojeći <code>String</code> samo preda. Ako ovo stoji iza <b>svakog</b> poziva, ušteda za čiste komentare je nestala." },
      { at: 3, say: "<code>to_string</code> uzima samo <code>&amp;self</code>, pa kopira i tekst koji je već nov. Kad ti vrednost više ne treba, uvek biraj <code>into_owned</code>." },
    ],
    draw(f) {
      const m = [label("a", 24, 24, "upotreba"), label("b", 270, 24, "šta se traži"), label("c", 440, 24, "iz Borrowed"), label("d", 600, 24, "iz Owned")];
      USES.forEach(([t, what, b, o], i) => {
        const y = 38 + i * 48, on = i === f.at, st = on ? "active" : i < f.at ? "seen" : "idle";
        m.push(mark.cell(`r${i}`, 24, y, 220, 36, t, { size: 14, state: st }));
        if (i > f.at) return;
        m.push(mark.text(`w${i}`, 270, y + 23, what, { size: 14 }));
        [b, o].forEach((v, k) => m.push(mark.cell(`v${i}${k}`, 440 + k * 160, y, 110, 36, `kopija: ${v}`, { size: 13, state: v === "1" ? "compare" : "found" })));
      });
      return m;
    },
  };
  const life = {
    label: "Pogled drži ulaz zaključanim", height: 230,
    frames: () => [
      { at: 0, say: "<code>text</code> postoji. <code>clean</code> još ne." },
      { at: 1, say: "Rezultat pozajmljuje <code>text</code>. Tip je isti i kad je ispao <code>Owned</code>, pa prevodilac <b>uvek</b> računa kao da je pogled." },
      { at: 2, say: "<code>drop(text)</code> bi ostavio pogled bez teksta. Pošto se <code>clean</code> čita i posle, red se ne prevodi: greška E0505." },
      { at: 3, fix: true, say: "Sa <code>into_owned</code> dobija se <code>String</code> koji ne zavisi od ulaza. Tada <code>text</code> sme da nestane, a kopija je plaćena." },
    ],
    draw(f) {
      const rows = ["let text = String::from(\"hvala\");", f.fix ? "let clean = escape(&text).into_owned();" : "let clean = escape(&text);", "drop(text);", "println!(\"{clean}\");"], m = [label("a", 24, 24, "kod"), label("b", 440, 24, "text"), label("c", 600, 24, "clean")];
      const now = f.fix ? 3 : f.at;
      rows.forEach((t, i) => m.push(mark.cell(`r${i}`, 24, 34 + i * 46, 372, 36, t, { size: 14, state: i === now ? (f.at === 2 ? "compare" : "active") : i < now ? "seen" : "idle" })));
      m.push(mark.cell("t", 440, 34, 120, 36 + Math.min(now, 2) * 46, f.fix ? "pušten" : now === 2 ? "E0505" : "živ", { size: 14, state: f.fix ? "seen" : now === 2 ? "compare" : "active" }));
      if (now >= 1) m.push(mark.cell("c", 600, 80, 130, 36 + (now - 1) * 46, f.fix ? "String" : "pogled", { size: 14, state: f.fix ? "found" : "active" }));
      return m;
    },
  };

  LC.start({
    title: "Cow instead of always cloning", group: "Strings and memory", home: "rust_patterns/index.html", strict: true,
    summary: "Funkcija vraća pogled na ulaz kad nema šta da se promeni, a nov tekst samo kad mora.",
    input: {
      fields: [{ id: "texts", label: "komentari", size: 48 }],
      presets: [
        { label: "Menjaju se dva od četiri", values: { texts: "radi super, a < b, hvala, R&D tim" } },
        { label: "Svi su čisti", values: { texts: "hvala, odlično, može i bolje" } },
        { label: "Svi se menjaju", values: { texts: "<b>, a&b, x<y<z" } },
        { label: "Već sređeno, pa opet", values: { texts: "&lt;b>, hvala" } },
        { label: "Jedan komentar", values: { texts: "hvala & zdravo" } },
      ],
      parse({ texts }) {
        const all = texts.split(",").map((t) => t.trim()).filter(Boolean);
        if (!all.length || all.length > 4) throw new Error("Za prikaz: od 1 do 4 komentara, odvojena zarezom.");
        for (const t of all) {
          if (!/^[A-Za-zčćšđžČĆŠĐŽ0-9 <>&;.!?]{1,14}$/.test(t)) throw new Error(`„${t}“: do 14 znakova; slova, cifre, razmak i < > & ; . ! ?`);
          if ([...t].filter((c) => c in SPECIAL).length > 4) throw new Error(`„${t}“: za prikaz najviše četiri znaka < i &.`);
        }
        return { texts: all };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), abc = "abcčšxyz01";
        return { texts: Array.from({ length: 1 + int(4) }, () => { let left = 4; return Array.from({ length: 1 + int(14) }, () => (left && rnd() < 0.12 ? (left--, "<&"[int(2)]) : abc[int(abc.length)])).join(""); }) };
      },
      // Odgovor je tekst i broj novih tekstova, a taj broj zavisi od rešenja.
      valid({ texts }, answer, scene) {
        const want = texts.map((t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
        const n = { uvek: texts.length, bafer: 1 }[scene.id] ?? texts.filter((t) => /[&<]/.test(t)).length;
        return answer === `${want.join(" | ")}; novih tekstova: ${n}`;
      },
    },
    scenes: [task, always, cow, buffer],
    compare,
    deep: {
      title: "Cow instead of always cloning, dublje",
      figures: { "Struktura": two, "Kopija pri prvom pisanju": toMut, "Kad ušteda nestane": uses, "Rezultat drži ulaz": life },
      article: [
        ["Problem", `
          <p>Funkcija vraća ili ono što je dobila ili nešto novo, a koje od ta dva, zna se tek kad pogleda podatke. Potpis sa <code>&amp;str</code> ne može da vrati novo. Potpis sa <code>String</code> kopira i staro.</p>`],
        ["Rešenje", `
          <p>Tip koji nosi oba ishoda i oznaku koji je. U standardnoj biblioteci je to <code>Cow</code>, i nije čarolija nego običan enum:</p>
          <pre><code>enum Cow&lt;'a, B: ToOwned + ?Sized&gt; {
    Borrowed(&amp;'a B),
    Owned(&lt;B as ToOwned&gt;::Owned),
}</code></pre>
          <p>Za <code>B = str</code> vlasnički oblik je <code>String</code>, za <code>[T]</code> je <code>Vec&lt;T&gt;</code>, a za <code>Path</code> je <code>PathBuf</code>. Zato isti obrazac radi i za nizove i za putanje.</p>`],
        ["Analogija", `
          <p>Lektor dobije rukopis. Ako nema grešaka, kaže „može ovakav“ i pokaže na isti papir. Ako ih ima, vrati prekucan primerak. Onaj ko čeka tekst u oba slučaja dobije nešto za čitanje. Lektor koji svaki rukopis prekucava, i kad je besprekoran, daje isti rezultat, ali troši papir.</p>`],
        ["Struktura", `
          <ul><li><b><code>Borrowed(&amp;'a str)</code></b>: pogled na ulaz.</li>
          <li><b><code>Owned(String)</code></b>: nov tekst, vlasnik je rezultat.</li>
          <li><b><code>Deref</code></b>: oba se čitaju kao <code>&amp;str</code>.</li>
          <li><b><code>to_mut</code></b>: pravo izmene, uz kopiju ako je potrebna.</li>
          <li><b><code>into_owned</code></b>: <code>String</code> u svakom slučaju, uz kopiju ako je potrebna.</li></ul>`],
        ["Kopija pri prvom pisanju", `
          <p><code>escape</code> sam bira oznaku, a <code>to_mut</code> je drugi način: počni od <code>Borrowed</code> i traži pravo izmene tek kad zatreba. Koristan je kad o izmeni odlučuje nekoliko koraka, od kojih svaki može i da ne uradi ništa:</p>
          <pre><code>let mut name = Cow::Borrowed(input);
if name.contains('\\t') {
    name = name.replace('\\t', " ").into();
}
if name.len() &gt; 20 {
    name.to_mut().truncate(20);   // za tekst sa našim slovima pazi na granicu znaka
}</code></pre>
          <p>Test <code>to_mut_copies_once</code> poredi adrese: posle prvog poziva je nova, posle drugog ista.</p>`],
        ["Kad ušteda nestane", `
          <p><code>Cow</code> ne uklanja kopiju, nego je odlaže i ponekad izbegne. Ako je krajnja potreba uvek <code>String</code>, samo je premeštena. Zato pre uvođenja pogledaj pozivaoce, a ne funkciju.</p>`],
        ["Rezultat drži ulaz", `
          <p>Prevodilac gleda tip, a ne vrednost. <code>Cow&lt;'a, str&gt;</code> je pozajmica života <code>'a</code> i kad je u njemu <code>Owned</code>. Primer u <code>lib.rs</code> označen sa <code>compile_fail,E0505</code> to potvrđuje. Isto tako, tekst napravljen u funkciji ne može da izađe kao <code>Borrowed</code> (E0515); za njega postoji <code>Owned</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Funkcija najčešće vrati ulaz nepromenjen, a ponekad ne.</li>
          <li>Rezultat se uglavnom čita, a ne čuva.</li>
          <li>Polje strukture je nekad stalan tekst iz programa, a nekad sastavljen: <code>Cow&lt;'static, str&gt;</code> prima oba, bez kopije stalnog.</li></ul>
          <p>Ne treba ti kad funkcija uvek menja, kad se zove nekoliko puta u životu programa, ili kad svi pozivaoci traže <code>String</code>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi funkciju koja vraća <code>String</code>, a u nekim granama završi sa <code>text.to_string()</code>. Ta grana je kandidat.</li>
          <li>Proveri pozivaoce: da li bar neki samo čita.</li>
          <li>Povratni tip promeni u <code>Cow&lt;'_, str&gt;</code>, tu granu u <code>Cow::Borrowed(text)</code>, a ostale u <code>Cow::Owned(out)</code>.</li>
          <li>Gde se sada buni tip, dodaj <code>&amp;</code> ili <code>into_owned()</code>. Broj ovih drugih ti kaže koliko si zaista dobio.</li>
          <li>U testu proveri i oznaku, a ne samo sadržaj: <code>matches!(t, Cow::Borrowed(_))</code>. Inače izmena koja uvek kopira prođe neprimećeno.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> čist komentar ne traži memoriju, a pozivalac ne piše poseban slučaj za njega.</li>
          <li><b>Za:</b> iz potpisa se vidi da funkcija možda vraća baš ono što je dobila.</li>
          <li><b>Protiv:</b> životni vek ulaza prelazi na rezultat, i dalje na svaku strukturu koja ga čuva.</li>
          <li><b>Protiv:</b> uslov „ima li šta da se menja“ i sama izmena su dva mesta koja moraju da se slažu.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: prvo pitanje. Ako se nikad ne menja, dovoljan je <code>&amp;str</code>.</li>
          <li><a href="../string_capacity/index.html"><b>Reserve String capacity</b></a>: za tekst koji se zaista pravi.</li>
          <li><a href="../../patterns/flyweight/index.html"><b>Flyweight</b></a>: i on izbegava kopije, ali deljenjem istog primerka među mnogima.</li>
          <li><a href="../../concepts/zivotni-vek.html"><b>Životni vek</b></a> i <a href="../../concepts/clone.html"><b>clone</b></a>: dve stvari između kojih <code>Cow</code> bira.</li><li><a href="../../memory/cow_memory/index.html"><b>Cow in memory</b></a>: šta je na stack-u i heap-u, i zašto <code>to_mut</code> pa <code>push</code> traži dva bloka.</li><li><a href="../owned_struct/index.html"><b>Owned struct instead of a lifetime parameter</b></a>: kad oznaku trajanja uopšte ne treba nositi u polju.</li><li><a href="../conversion_names/index.html"><b>as_, to_ and into_ conversions</b></a>: kad je unapred jasno da li se kopira, dovoljan je prefiks <code>as_</code> ili <code>to_</code>.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/borrow/enum.Cow.html" target="_blank" rel="noopener">std::borrow::Cow</a>, <a href="https://doc.rust-lang.org/std/borrow/trait.ToOwned.html" target="_blank" rel="noopener">ToOwned</a>, <a href="https://doc.rust-lang.org/std/string/struct.String.html#method.from_utf8_lossy" target="_blank" rel="noopener">String::from_utf8_lossy</a> i <a href="https://doc.rust-lang.org/std/path/struct.Path.html#method.to_string_lossy" target="_blank" rel="noopener">Path::to_string_lossy</a>.</p>`],
      ],
    },
  });
})();
