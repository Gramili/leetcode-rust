// Flags in one byte: stanja memorije red po red (LC.memory), i ispod njih bajtovi zapisa ili bitovi jednog bajta.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, OK = { state: "found" }, FREED = { freed: true };
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const frame = (vars, hl, say, o = {}) => ({ stack: [run(...vars)], heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
  const end = (answer, hl, say, o = {}) => ({ stack: [], heap: [], count: [0, 0], answer, hl: [hl].flat(), say, ...o });
  const RIGHTS = ["read", "write", "delete", "share", "print", "export", "invite", "admin"];
  const WHAT = ["čitanje", "pisanje", "brisanje", "deljenje", "štampanje", "izvoz", "pozivanje", "uprava"];
  const bin = (x) => (x & 255).toString(2).padStart(8, "0");

  /** Redovi od osam bitova ispod crteža: { name, value, on, state }. Iznad svakog bita je pravo koje mu pripada, a `on` je spisak istaknutih bitova. */
  const BX = 128, BW = 62;
  const bitRows = (rows, top) => [mark.text("bt", 10, top + 16, "bitovi jednog bajta, iznad svakog je pravo koje mu pripada", { cls: "label", size: 14 }),
    ...(rows.length ? [] : [mark.text("b0", 10, top + 50, "još nema nijednog bajta", { size: 13 })]),
    ...rows.flatMap((r, i) => {
      const y = top + 44 + i * 58;
      return [mark.text(`bn${i}`, 10, y + 18, r.name, { size: 13, cls: "strong" }), mark.text(`be${i}`, BX + 8 * BW + 8, y + 18, `= ${r.value}`, { size: 14, cls: "strong" }),
        ...Array.from({ length: 8 }, (_, k) => 7 - k).flatMap((b) => [
          mark.text(`bw${i}_${b}`, BX + (7 - b) * BW + BW / 2, y - 5, RIGHTS[b], { cls: "label", size: 12, anchor: "middle" }),
          mark.cell(`b${i}_${b}`, BX + (7 - b) * BW, y, BW - 4, 26, (r.value >> b) & 1, { size: 14, state: r.on?.includes(b) ? r.state ?? "active" : (r.value >> b) & 1 ? "seen" : "idle" })])];
    })];
  // Visina prati najniži okvir u kadrovima, pa red sa brojačem i traku ispod njega.
  const top = (scene) => Math.max(...scene.frames({ n: 3 }).flatMap((f) => LC.memory({ ...f, error: null, count: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))) + (scene.fails ? 78 : 34);
  const withBits = (scene, rows) => { const at = top(scene); return { ...scene, height: at + 36 + rows * 58, draw: (f) => [...LC.memory(f, at), ...bitRows(f.bits, at)] }; };
  const withBytes = (scene) => { const at = top(scene); return { ...scene, height: at + LC.byteRows.height(scene.frames({ n: 3 })), draw: (f) => [...LC.memory(f, at), ...LC.byteRows(f.bytes, at)] }; };

  // ---------- 1. osam polja ----------
  const eight = withBytes({
    id: "osam_polja", tab: "1. Osam bool polja", name: "Svako pravo u svom bajtu", file: "eight_bools", title: "Osam odgovora da ili ne, osam bajtova",
    lead: "Korisnik ima osam prava, a svako je samo da ili ne. Za to bi bio dovoljan jedan bit, ali <code>bool</code> zauzima ceo bajt. Šta se za tih sedam neiskorišćenih bitova dobija?",
    pro: "Svako pravo ima ime i adresu: može da se upiše, pozajmi i ispiše samo za sebe", con: "Osam puta više mesta nego što podatak traži",
    article: [
      ["Zašto bool nije jedan bit", `<p>Adrese u memoriji broje bajtove. Najmanje što može da ima svoju adresu je bajt, a ${code("bool")} mora da je ima, jer sme da se napravi ${code("&bool")}. Zato su mu i veličina i poravnanje 1. Od 256 vrednosti bajta koristi samo dve: 0 je ${code("false")}, a 1 ${code("true")}.</p>`],
      ["Upis ne dira susede", `<p>Prevodilac za ${code("one.write = true")} napravi jedan upis jednog bajta. Šta piše u ostalih sedam polja nije važno, i ne čita se. Na x86-64, uz <code>rustc 1.91.1 -O</code>, to je jedna instrukcija <code>movb</code>.</p>`],
      ["Pozajmica jednog polja", `<p>${code("&mut one.share")} je običan pogled, pa funkcija koja prima ${code("&mut bool")} radi sa bilo kojim pravom i ne zna ništa o ostalima. Dva različita polja mogu da se pozajme u isto vreme, i iz dve niti; test ${code("two_threads_two_fields")}.</p>`],
      ["Nema praznih bajtova između", `<p>Svako polje traži samo mesto deljivo sa 1, pa polja stoje jedno do drugog. Na slici je polje ${code("read")} na mestu 0, a ${code("admin")} na mestu 7. Redosled nije obećan; ovaj je potvrđen u testu ${code("offsets_chosen_by_this_compiler")}.</p>`],
      ["Kada je ovo dovoljno", `<p>Skoro uvek. Osam bajtova po korisniku je za hiljadu korisnika 8 KB. Pitanje dobija smisao tek kad je zapisa mnogo, ili kad oblik podatka zadaje neko drugi: fajl, poruka ili uređaj.</p>`],
    ],
    frames({ n }) {
      const row = (on, hot = []) => [{ name: "one: Rights", fields: RIGHTS.map((_, i) => ({ t: on.includes(i) ? "1" : "0", size: 1, ...(hot.includes(i) ? ON : {}) })) }];
      const one = (t, o) => v("one", t, { size: 8, ...o }), all = (o) => v("all", `ptr, len ${n}, cap ${n}`, { to: "h", ...o }), block = (o = {}) => ({ id: "h", title: `${n} × 8 bajtova`, cells: Array(n).fill("8"), ...o });
      return [
        frame([], "pub fn run(n: usize) -> String {", `Broj korisnika je ${code(n)}, i svaki ima osam prava. Koliko mesta to zauzima kad je svako pravo jedno polje?`, { bytes: [] }),
        frame([one("read", ON)], ["let mut one = Rights {", "read: true,"], `Osam polja, osam bajtova. Uključeno je samo čitanje: prvi bajt je 1, ostali su 0. U svakom bajtu sedam bitova nikad neće zatrebati.`, { bytes: row([0], [0]) }),
        frame([one("read, write", ON)], "one.write = true;", `Upisuje se bajt na mestu 1. Ostala prava se pri tome ni ne čitaju: svako ima svoje mesto.`, { bytes: row([0, 1], [1]) }),
        frame([one("read, write"), v("view", "adresa", { to: "run.one", borrow: true, ...ON })], "let view = &mut one.share;", `Polje ima svoju adresu, pa na njega može da pokazuje ${code("&mut bool")}. Pogled vodi na mesto 3 i zna samo za to jedno pravo.`, { bytes: row([0, 1], [3]) }),
        frame([one("read, write, share", ON), v("view", "adresa", { to: "run.one", borrow: true })], "*view = true;", `Upis kroz pogled. Ko drži ${code("view")}, ne mora da zna ni kojoj strukturi polje pripada.`, { bytes: row([0, 1, 3], [3]) }),
        frame([one("read, write, share"), all(ON)], "let all = vec![one; n];", n > 1 ? `Niz istih prava za svakog korisnika. Elementi stoje jedan do drugog, po 8 bajtova.` : `Niz sa jednim korisnikom, 8 bajtova.`, { bytes: row([0, 1, 3]), heap: [block()], count: [1, 0] }),
        frame([one("read, write, share"), all(), v("size", 8 * n, ON)], "let size = size_of_val(&all[..]);", `Na heap-u je zauzeto bajtova: ${code(`${n} · 8 = ${8 * n}`)}. Samih odgovora da ili ne je ${8 * n}, a toliko bitova staje u ${code(n)} ${n === 1 ? "bajt" : n < 5 ? "bajta" : "bajtova"}.`, { bytes: row([0, 1, 3]), heap: [block()], count: [1, 0] }),
        end(String(8 * n), 'format!("{size}")', `Osam puta više nego što mora. U sledećem programu ista prava staju u jedan bajt, a zatim se vidi šta se time gubi.`, { bytes: [], heap: [block(FREED)], count: [1, 1] }),
      ];
    },
  });

  // ---------- 2. jedan bajt ----------
  const single = withBits({
    id: "jedan_bajt", tab: "2. Osam bitova", name: "Maska i tri operatora", file: "one_byte", title: "Uključi, pitaj, isključi",
    lead: "Osam prava staje u jedan <code>u8</code>. Bit nema svoju adresu, pa se do njega dolazi maskom: brojem u kome je jedinica samo na traženom mestu.",
    pro: "Jedan bajt za sva prava, i jedno poređenje za više prava odjednom", con: "Svaka izmena jednog prava čita i ponovo upisuje svih osam",
    article: [
      ["Tri operatora", `<table><thead><tr><th>šta</th><th>kako</th><th>zašto radi</th></tr></thead><tbody><tr><td>uključi</td><td><code>flags |= mask</code></td><td>„ili“ sa nulom ne menja ništa, a sa jedinicom daje 1</td></tr><tr><td>pitaj</td><td><code>flags &amp; mask != 0</code></td><td>„i“ sa nulom daje 0, pa ostaje samo traženi bit</td></tr><tr><td>isključi</td><td><code>flags &amp;= !mask</code></td><td>obrnuta maska ima nulu samo na traženom mestu</td></tr></tbody></table>`],
      ["Čitanje, pa upis", `<p>Najmanje što može da se upiše je bajt. Da bi se promenio jedan bit, ostalih sedam mora da se upiše nazad onako kako su bili, a za to moraju prvo da se pročitaju. Na x86-64 je to uz <code>rustc 1.91.1 -O</code> jedna instrukcija, <code>orb</code>, ali i ona čita bajt, menja ga i upisuje. Kome to smeta, pokazuje četvrti program.</p>`],
      ["Zamka: = umesto |=", `<p>${code("flags = mask")} se prevede, i ostavi samo novo pravo: čitanje je nestalo. Slično ${code("flags ^= mask")} ne uključuje, nego obrće, pa drugi poziv isključi. Sa ${code("bool")} poljem ovakva greška ne može da obriše tuđe pravo. Test: ${code("wrong_operator")}.</p>`],
      ["Više prava odjednom", `<p>Kad je za radnju potrebno više prava, sva se pitaju jednim poređenjem: ${code("flags & need == need")}. Zamka je ${code("flags & need != 0")}: to pita da li postoji <b>bar jedno</b> od njih, pa pusti i onoga ko ima samo čitanje.</p>`],
      ["Zagrade", `<p>U Rustu ${code("&")} vezuje jače od ${code("!=")}, pa je ${code("flags & mask != 0")} isto što i ${code("(flags & mask) != 0")}. U jeziku C je obrnuto, i tamo su zagrade obavezne. Pri prepisivanju iz jednog jezika u drugi to je lako prevideti.</p>`],
      ["Bit broj 8", `<p>Pomeraj za 8 izlazi iz bajta. ${code("1_u8 << 8")} prevodilac odbije, ali kad je broj u promenljivoj, ne zna ga unapred. U izdanju za razvoj program tada padne. U običnom optimizovanom izdanju se provera ne radi, a pomeraj se računa po ostatku pri deljenju sa 8, pa se uključi bit 0: neko dobije pravo koje niko nije tražio. Kad broj bita dolazi spolja, ${code("1_u8.checked_shl(n)")} vraća ${code("None")}.</p>`],
    ],
    frames({ n }) {
      const m = 1 << n, on = 1 | m, F = (x, o) => v("flags", bin(x), { size: 1, ...o }), M = (o) => v("mask", bin(m), { size: 1, ...o }), C = (o) => v("on", bin(on), { size: 1, ...o }), H = (o) => v("has", "true", { size: 1, ...o });
      const b = (name, value, hot = [], o = {}) => ({ name, value, on: hot, ...o });
      return [
        frame([], "pub fn run(n: u32) -> String {", `Pravo broj ${code(n)} je ${WHAT[n]}, ${code(RIGHTS[n])}. Treba ga uključiti, proveriti i isključiti, a da ostala prava ostanu kakva jesu.`, { bits: [] }),
        frame([F(1, ON)], "let mut flags = 0b0000_0001_u8;", `Jedan bajt za svih osam prava. Bit 0, krajnji desno, je čitanje, i jedino je ono uključeno.`, { bits: [b("flags", 1, [0])] }),
        frame([F(1), M(ON)], "let mask = 1_u8 << n;", `Broj 1 ima jedinicu na mestu 0. Pomerena ulevo za ${code(n)}, dođe tačno iznad prava ${code(RIGHTS[n])}. Vrednost je ${code(m)}.`, { bits: [b("flags", 1), b("mask", m, [n])] }),
        frame([F(on, ON), M()], "flags |= mask;", `Bajt se pročita, svako mesto se spoji sa maskom, i ceo bajt se upiše nazad. Jedinica je sada i na mestu ${code(n)}, a čitanje je sačuvano jer maska tamo ima nulu.`, { bits: [b("flags pre", 1), b("mask", m), b("flags", on, [n], OK)] }),
        frame([F(on), M(), C(ON)], "let on = flags;", `Stanje sa oba prava ostaje zapisano za ispis. Kopija svih osam prava je kopija jednog bajta.`, { bits: [b("flags", on), b("on", on, [0, n])] }),
        frame([F(on), M(), C(), H(ON)], "let has = flags & mask != 0;", `Pitanje: ${code("&")} obriše sve osim traženog mesta. Ostalo je ${code(m)}, što nije nula, pa pravo postoji. Primeti da rezultat nije 1; zato se poredi sa nulom.`, { bits: [b("flags", on), b("mask", m), b("flags & mask", m, [n], OK)] }),
        frame([F(1, ON), M(), C(), H()], "flags &= !mask;", `Isključivanje traži obrnutu masku: jedinice svuda osim na mestu ${code(n)}. Sve ostalo prođe kroz ${code("&")} nepromenjeno, a taj bit postane nula.`, { bits: [b("flags pre", on), b("!mask", ~m & 255, [n], BAD), b("flags", 1, [n])] }),
        end(`${bin(on)} 00000001 true`, 'format!("{on:08b} {flags:08b} {has}")', `Bajt je opet kao na početku. Sva tri posla su dirala jedno pravo, a svaki je čitao svih osam.`, { bits: [b("flags", 1)] }),
      ];
    },
  }, 3);

  // ---------- 3. zapis ----------
  const record = withBytes({
    id: "zapis", tab: "3. U zapisu", name: "Isti bajt pored broja", file: "in_a_record", title: "Sedam ušteđenih bajtova ume da postane sedam praznih",
    lead: "Prava retko stoje sama; obično su pored broja korisnika. Tada o veličini odlučuje i poravnanje tog broja, pa ušteda nekad postoji, a nekad ne.",
    pro: "Uz broj od 4 bajta zapis je za trećinu manji", con: "Uz jedan broj od 8 bajtova ne dobije se ništa",
    article: [
      ["Zašto uz u64 nema uštede", `<p>Veličina zapisa mora da bude deljiva njegovim poravnanjem, a uz ${code("u64")} je to 8. Podataka je 9 bajtova, a prvi veći broj deljiv sa 8 je 16. Osam ${code("bool")} polja u taj isti prostor stane tačno. Pravilo je objašnjeno na stranici <a href="../struct_layout/index.html">Struct layout and padding</a>.</p>`],
      ["Kada se ušteda vidi", `<ul><li>Uz ${code("u32")}: 12 bajtova prema 8.</li><li>Kad u zapisu već postoji prazno mesto od bar jednog bajta. Prava u bajtu tada ne koštaju ništa.</li><li>Kad su prava izdvojena u svoj niz, ${code("Vec<u8>")}: jedan bajt po korisniku, bez popune. O takvom rasporedu: <a href="../struct_of_arrays/index.html">Array of structs, struct of arrays</a>.</li></ul>`],
      ["Redosled na slici", `<p>Polje ${code("id")} je napisano prvo, a kod osam ${code("bool")}-ova stoji iza njih. Redosled bira prevodilac, i nije obećan. Mesta sa slike su izmerena u testu ${code("offsets_chosen_by_this_compiler")}.</p>`],
      ["Option oko prava", `<p>${code("bool")} koristi dve od 256 vrednosti, pa ${code("Option")} oko strukture od osam ${code("bool")}-ova za ${code("None")} uzme neku od slobodnih: i dalje 8 bajtova. Kod ${code("u8")} je svaka vrednost ispravna, pa ${code("Option<u8>")} ima 2 bajta. Kako to radi: <a href="../enum_size/index.html">Option and enum size</a>.</p>`],
      ["Kako da se proveri", `<p>Pre prelaska na bitove izmeri veličinu <b>celog zapisa</b>, sa ${code("size_of::<Row>()")}, a ne samo dela sa pravima. Ako se broj ne promeni, promena donosi samo teži kod.</p>`],
    ],
    frames({ n }) {
      const bools = { t: "8 × bool", size: 8 }, id = (s) => ({ t: "id: 7", size: s }), byte = { t: "p", size: 1 }, now = (f) => ({ ...f, ...ON });
      const A = (h) => ({ name: "a: u64, 8 bool", fields: [h ? now(bools) : bools, id(8)] }), B = (h) => ({ name: "b: u64, u8", fields: [id(8), h ? now(byte) : byte, { pad: 7 }] }), C = (h) => ({ name: "c: u32, 8 bool", fields: [h ? now(bools) : bools, id(4)] }), D = (h) => ({ name: "d: u32, u8", fields: [id(4), h ? now(byte) : byte, { pad: 3 }] });
      const x = (name, size, o) => v(name, `${size} bajtova`, { size, ...o }), E = (o) => v("eight", "8 × false", { size: 8, ...o }), t = (name, k, o) => v(name, k * n, { size: 8, ...o });
      return [
        frame([], "pub fn run(n: usize) -> String {", `Isti podatak u četiri zapisa. Oznaka ${code("p")} na slici je bajt sa svih osam prava, a isprekidana polja su prazna.`, { bytes: [] }),
        frame([E(ON)], "let eight = [false; 8];", `Niz od osam ${code("bool")}-ova ima istu veličinu i poravnanje kao osam polja iz prvog programa.`, { bytes: [{ name: "eight", fields: [now(bools)] }] }),
        frame([E(), x("a", 16, ON)], "let a = Row {", `Osam bajtova prava i osam bajtova broja: ${code("8 + 8 = 16")}. Nijedan nije prazan.`, { bytes: [A(true)] }),
        frame([E(), x("a", 16), x("b", 16, BAD)], "let b = Row {", `Prava sada zauzimaju jedan bajt, a zapis <b>i dalje 16</b>. Sledeći ${code("id")} u nizu mora na mesto deljivo sa 8, pa se iza prava dodaje sedam praznih bajtova.`, { bytes: [A(), B(true)] }),
        frame([E(), x("a", 16), x("b", 16), x("c", 12, ON)], "let c = Row {", `Broj od 4 bajta traži mesto deljivo samo sa 4. Osam ${code("bool")}-ova i on daju 12, opet bez praznog mesta.`, { bytes: [A(), B(), C(true)] }),
        frame([E(), x("a", 16), x("b", 16), x("c", 12), x("d", 8, OK)], "let d = Row {", `Tek ovde se jedan bajt isplati: 4 za broj, 1 za prava i 3 prazna, ukupno 8 umesto 12.`, { bytes: [A(), B(), C(), D(true)] }),
        frame([E(), t("a", 16, ON), t("b", 16, ON), x("c", 12), x("d", 8)], "let (a, b) = (size_of_val(&a) * n, size_of_val(&b) * n);", `Ista imena sada nose zbir za sve korisnike, a njih je ${code(n)}. Uz ${code("u64")} oba zbira su ${code(16 * n)}.`, { bytes: [A(), B()] }),
        frame([E(), t("a", 16), t("b", 16), t("c", 12, ON), t("d", 8, OK)], "let (c, d) = (size_of_val(&c) * n, size_of_val(&d) * n);", `Uz ${code("u32")} je ${code(12 * n)} prema ${code(8 * n)}.`, { bytes: [C(), D()] }),
        end(`${16 * n} ${16 * n} ${12 * n} ${8 * n}`, 'format!("{a} {b} {c} {d}")', `Isti prelaz na bitove, dva ishoda. Za milion korisnika uz ${code("u64")} je oba puta 16 MB, a uz ${code("u32")} 12 MB prema 8 MB.`, { bytes: [] }),
      ];
    },
  });

  // ---------- 4. izgubljen bit ----------
  const lostBit = withBits({
    id: "izgubljen", tab: "4. Dve niti", name: "load i store, pa fetch_or", file: "lost_bit", title: "Svaka nit menja svoj bit, a jedan nestane",
    lead: "Prva nit uključuje čitanje, druga neko drugo pravo. Nijedna ne dira tuđe, ali obe upisuju ceo bajt. Program ispisuje korake redom kojim su se desili, pa se ishod uvek ponovi.",
    pro: "<code>fetch_or</code> menja bit u jednom nedeljivom koraku i čuva ostale", con: "Pogrešna verzija se prevede, a da li greši zavisi od redosleda niti",
    article: [
      ["Odakle greška", `<p>Druga nit je pročitala bajt pre nego što je prva upisala svoj bit. U svoj upis je zato uključila staru nulu na tuđem mestu. Greška je ista kao kod brojača koji dve niti čitaju pa uvećavaju, samo što je ovde teže poverovati u nju: prava su različita. Brojač je na stranici <a href="../../rust_patterns/atomic_updates/index.html">Atomic update instead of load and store</a>.</p>`],
      ["Šta radi fetch_or", `<p>Čitanje, „ili“ i upis su jedan nedeljiv korak, pa između njih druga nit ne može da stane. Isključivanje je ${code("fetch_and(!mask, ...)")}. Oba vraćaju staru vrednost, pa se usput sazna i da li je pravo već bilo uključeno. Test ${code("fetch_or_keeps_every_bit")} pušta osam pravih niti, svaku na svoj bit, dvesta puta.</p>`],
      ["Osam AtomicBool-ova nema ovaj problem", `<p>${code("AtomicBool")} zauzima jedan bajt i u njemu nema tuđih podataka. Zato je za „uključi“ dovoljan ${code("store(true, ...)")}: nema šta da se sačuva. Na x86-64 je to običan <code>movb</code>, a ${code("fetch_or")} je <code>lock orb</code>. Vreme ovde nije mereno.</p>`],
      ["Šta bitovi daju zauzvrat", `<p>Jedno čitanje vidi svih osam prava u istom trenutku, i jedan upis može da promeni više njih zajedno. Sa osam odvojenih atomika druga nit može da zatekne pola promene. Ako više prava mora da se menja zajedno, to je pravi razlog za jedan bajt.</p>`],
      ["Običan u8 ovo ne dozvoljava", `<p>Bez atomika dve niti ne mogu da menjaju isti ${code("u8")}: prevodilac odbije drugu pozajmicu sa ${code("E0499")}, i kad menjaju različite bitove. Osam ${code("bool")} polja može da se podeli, polje po polje. Primeri za oba su u ${code("src/lib.rs")}.</p>`],
      ["Zašto je Relaxed dovoljan", `<p>Ovde je važan samo sam bajt. Kad bi uključen bit značio „podaci pored su spremni“, trebalo bi jače uređenje: <a href="../atomics_ordering/index.html">Atomics and ordering</a>.</p>`],
    ],
    frames({ n }) {
      const m = 1 << n, F = (x, o) => v("flags", bin(x), { size: 1, ...o }), K = v("read, other", `${bin(1)}, ${bin(m)}`, { size: 2 }), P = (o) => v("first", bin(0), { size: 1, ...o }), S = (o) => v("second", bin(0), { size: 1, ...o }), L = (o) => v("lost", bin(m), { size: 1, ...o });
      const b = (name, value, hot = [], o = {}) => ({ name, value, on: hot, ...o });
      return [
        frame([], "pub fn run(n: u32) -> String {", `Dve niti nad istim bajtom: jedna uključuje ${code("read")}, druga ${code(RIGHTS[n])}. Na kraju treba da važe oba.`, { bits: [] }),
        frame([F(0, ON)], "let flags = AtomicU8::new(0);", `Zajednički bajt, bez ijednog prava. ${code("AtomicU8")} sme da se menja iz više niti, i zauzima isto što i ${code("u8")}.`, { bits: [b("flags", 0)] }),
        frame([F(0), { ...K, ...ON }], "let (read, other) = (1_u8, 1_u8 << n);", `Dve maske, svaka sa svojom jedinicom. Nijedno mesto im nije zajedničko.`, { bits: [b("read", 1, [0]), b("other", m, [n])] }),
        frame([F(0), K, P(ON)], "let first = flags.load(Relaxed);", `<b>Prva nit</b> čita bajt: sve nule.`, { bits: [b("flags", 0), b("first", 0)] }),
        frame([F(0), K, P(), S(ON)], "let second = flags.load(Relaxed);", `<b>Druga nit</b> čita pre nego što je prva stigla da upiše. I ona vidi sve nule.`, { bits: [b("flags", 0), b("second", 0)] }),
        frame([F(1, ON), K, P(), S()], "flags.store(first | read, Relaxed);", `Prva upisuje svoj rezultat. Pravo ${code("read")} je uključeno, i u bajtu to piše.`, { bits: [b("flags", 1, [0], OK), b("second", 0)] }),
        frame([F(m, BAD), K, P(), S()], "flags.store(second | other, Relaxed);", `Druga upisuje <b>ceo bajt</b>, izračunat od starih nula. Njen bit je tu, a ${code("read")} je opet 0. Druga nit to pravo nije ni pomenula, a isključila ga je.`, { bits: [b("second", 0), b("flags", m, [0], BAD)] }),
        frame([F(0), K, P(), S(), L(BAD)], "let lost = flags.swap(0, Relaxed);", `Ishod sa izgubljenim bitom ostaje zapisan u ${code("lost")}, a ${code("flags")} se vraća na nulu. Sada isto, na drugi način.`, { bits: [b("lost", m, [0], BAD), b("flags", 0)] }),
        frame([F(1, ON), K, P(), S(), L()], "flags.fetch_or(read, Relaxed);", `Prva nit u jednom koraku i pročita i upiše. Nema vrednosti koja bi u međuvremenu zastarela.`, { bits: [b("flags", 1, [0], OK)] }),
        frame([F(1 | m, ON), K, P(), S(), L()], "flags.fetch_or(other, Relaxed);", `Druga nit polazi od onoga što u tom trenutku piše u bajtu, a tu je već ${code("read")}. Obrnut redosled bi dao isto.`, { bits: [b("flags", 1 | m, [0, n], OK)] }),
        end(`${bin(m)} ${bin(1 | m)}`, 'format!("{lost:08b} {kept:08b}")', `Isti posao, u prvom slučaju jedno pravo manje. Bitovi u istom bajtu su susedi koji se uvek upisuju zajedno.`, { bits: [b("lost", m, [0], BAD), b("kept", 1 | m, [0], OK)] }),
      ];
    },
  }, 2);

  // ---------- 5. E0515 ----------
  const ERR = "E0515: vraća se pogled na lokalnu promenljivu";
  const noRef = withBits({
    id: "greska", tab: "5. E0515", name: "Pogled na bit", file: "no_reference", fails: "E0515", title: "flags[n] traži adresu koju bit nema",
    lead: "Bilo bi zgodno pisati <code>flags[n]</code>, kao kod niza. Ali <code>Index</code> mora da vrati pogled, a pogled je adresa celog bajta sa vrednošću <code>bool</code>. Takvog bajta ovde nigde nema.",
    pro: "Prevodilac zaustavi pogled na nešto što nestaje", con: "Za bitove otpada sve što traži <code>&amp;bool</code> ili <code>&amp;mut bool</code>",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0515]: cannot return reference to local variable \`on\`</code>, i ispod: <code>returns a reference to data owned by the current function</code>. ${code("on")} je izračunat u ovom okviru, pa bi adresa ostala da pokazuje na mesto koje više ne pripada nikome: <a href="../dangling_references/index.html">Dangling references</a>.</p>`],
      ["Popravka: vrati vrednost", `<p>Obična metoda, ${code("fn has(&self, n: u32) -> bool")}, vraća kopiju odgovora i ne treba joj ničija adresa. Za izmenu ide druga, ${code("fn set(&mut self, n: u32, on: bool)")}. Zato tipovi sa bitovima imaju metode, a ne polja.</p>`],
      ["Zaobilaznica koja radi samo za čitanje", `<p>${code("if ... { &true } else { &false }")} se prevede: vrednosti ${code("true")} i ${code("false")} stoje u programu i traju do kraja, kao što piše na stranici <a href="../constant_promotion/index.html">Constant promotion</a>. Test: ${code("index_with_constants")}. Za ${code("IndexMut")} ne pomaže, jer upis u takvo mesto ne bi promenio bit.</p>`],
      ["Zamka: greška koju prevodilac ne javi", `<p>Funkcija ${code("turn_on(right: &mut bool)")} radi sa poljem strukture. Poziv ${code("turn_on(&mut (flags & mask != 0))")} se takođe prevede, ali ${code("&mut")} tada pokazuje na privremeni ${code("bool")}. Upis uspe, privremena vrednost nestane, a u ${code("flags")} se ne promeni ništa. Test: ${code("a_temporary_is_changed_instead")}.</p>`],
      ["Šta još otpada", `<p>Prolaz sa ${code("iter_mut")}, koji radi kad su prava niz ${code("[bool; 8]")}, raščlanjivanje sa ${code("let Rights { read, write, .. } = one")}, i čitljiv ispis: ${code("{:?}")} za ${code("u8")} da broj 9, a za strukturu imena polja. Sve to može da se dopiše, ali tek tada je poređenje sa osam polja pošteno.</p>`],
    ],
    frames({ n }) {
      const F = (o) => v("flags", bin(1), { size: 1, ...o }), IX = "fn index(&self, n: u32) -> &bool {", idx = (vars, o) => ({ name: "index", vars, ...o }), self = v("self", "adresa", { to: "run.flags", borrow: true });
      const two = (a, b, hl, say, o) => ({ stack: [run(...a), b], heap: [], count: [0, 0], hl: [hl].flat(), say, ...o }), b = (name, value, hot = [], o = {}) => ({ name, value, on: hot, ...o });
      return [
        frame([], "pub fn run(n: u32) -> String {", `Cilj je da se pravo broj ${code(n)}, ${code(RIGHTS[n])}, pročita sa ${code("flags[n]")}.`, { bits: [] }),
        frame([F(ON)], "let flags = Flags(0b0000_0001);", `Jedan bajt, uključeno je samo čitanje.`, { bits: [b("flags", 1, [0])] }),
        two([F()], idx([{ ...self, ...ON }]), ["let answer = flags[n];", IX], `Uglaste zagrade pozivaju ${code("index")}. Potpis traži da se vrati ${code("&bool")}: adresa na kojoj stoji ceo bajt 0 ili 1.`, { bits: [b("flags", 1, [n])] }),
        two([F()], idx([self, v("on", "false", { size: 1, ...ON })]), "let on = self.0 & (1 << n) != 0;", `Odgovor je tačan: na mestu ${code(n)} je nula, dakle ${code("false")}. Ali ${code("on")} je nov bajt, u okviru funkcije ${code("index")}. U ${code("flags")} takav bajt ne postoji.`, { bits: [b("flags", 1, [n])] }),
        two([F()], idx([self, v("on", "false", { size: 1, ...BAD })]), "&on", `Vraća se adresa od ${code("on")}, a okvir se upravo završava. Prevodilac staje ovde.`, { bits: [b("flags", 1)], error: ERR }),
        two([F(), v("answer", "adresa", { to: "index.on", borrow: true, bad: true, ...BAD })], idx([v("on", "", { size: 1 })], { gone: true }), "let answer = flags[n];", `Da je dozvoljeno, ${code("answer")} bi pokazivao u okvir koji više ne postoji.`, { bits: [b("flags", 1)], error: ERR }),
        frame([F(), v("answer", "false, kao vrednost", { size: 1, ...OK })], 'format!("{answer}")', `Popravka je metoda koja vraća ${code("bool")} umesto ${code("&bool")}. Kopija jednog bajta ne zavisi ni od čijeg okvira.`, { bits: [b("flags", 1)], error: ERR, answer: "ne prevodi se: E0515" }),
      ];
    },
  }, 1);

  LC.start({
    title: "Flags in one byte", group: "Layout", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Osam bool polja prema osam bitova: koliko se mesta stvarno uštedi, kako se menja jedan bit, i šta se gubi kad pravo nema svoju adresu.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Jedan", values: { n: "1" } }, { label: "Sedam", values: { n: "7" } }],
      parse({ n }) {
        if (!/^\s*[1-7]\s*$/.test(n)) throw new Error("Broj od 1 do 7. U prvom i trećem programu je to broj korisnika, a u ostalim broj prava (bit); pravo 0, čitanje, već je zauzeto.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 7) }),
      // Ispisi pravih programa, za svaki dozvoljen ulaz (test `answers_on_the_page`).
      valid: ({ n }, answer, { id }) => {
        const high = ["0000001", "0000010", "0000100", "0001000", "0010000", "0100000", "1000000"][n - 1];
        return answer === { osam_polja: String(8 * n), jedan_bajt: `${high}1 00000001 true`, zapis: `${16 * n} ${16 * n} ${12 * n} ${8 * n}`, izgubljen: `${high}0 ${high}1`, greska: "ne prevodi se: E0515" }[id];
      },
    },
    scenes: [eight, single, record, lostBit, noRef],
    compare: {
      tab: "Pravila", verdictTitle: "Polja dok ne postoji razlog za bitove",
      verdict: () => `<table><thead><tr><th></th><th>osam <code>bool</code> polja</th><th>osam bitova u <code>u8</code></th></tr></thead><tbody>
        <tr><td>sama prava</td><td>8 bajtova</td><td>1 bajt</td></tr>
        <tr><td>zapis uz jedan <code>u64</code></td><td>16</td><td>16</td></tr>
        <tr><td>zapis uz jedan <code>u32</code></td><td>12</td><td>8</td></tr>
        <tr><td><code>Option</code> oko njih</td><td>8</td><td>2</td></tr>
        <tr><td>izmena jednog</td><td>upis jednog bajta</td><td>čitanje bajta, pa upis</td></tr>
        <tr><td>pogled na jedno</td><td><code>&amp;mut one.share</code></td><td>ne postoji</td></tr>
        <tr><td>pitanje za više odjednom</td><td>polje po polje</td><td><code>flags &amp; need == need</code></td></tr></tbody></table>
        <ul><li><b>Počni od polja.</b> Imaju imena, pozajmljuju se i ispisuju, i pogrešan upis ne može da obriše tuđe pravo.</li>
        <li><b>Pređi na bitove</b> kad je zapisa mnogo i ceo zapis se stvarno smanji, kad oblik zadaje fajl, poruka ili uređaj, ili kad se više prava menja ili proverava zajedno.</li>
        <li><b>Između niti</b> bit se menja sa <code>fetch_or</code> i <code>fetch_and</code>, nikad sa <code>load</code> pa <code>store</code>.</li>
        <li><b>Gde bitovi gube:</b> uz jedan <code>u64</code> u zapisu ne uštede ništa, a kod je teži za čitanje.</li></ul>`,
      article: [
        ["Kako da bitovi dobiju imena", `<p>Običan ${code("u8")} u potpisu ne kaže ništa, i prima svaki broj. Zato ide u svoj tip, ${code("pub struct Rights(u8)")}, sa konstantama kao ${code("const SHARE: Rights = Rights(1 << 3)")} i metodama ${code("has")}, ${code("insert")} i ${code("remove")}. Maska se tada piše na jednom mestu. Kako omotač štiti od zamene: <a href="../../rust_patterns/newtype/index.html">Newtype instead of primitive</a>. Paket ${code("bitflags")} takav tip pravi makroom; ovde nije isproban.</p>`],
        ["Kada nijedno", `<p>Ako se oznake međusobno isključuju, kao „učitava se“ i „gotovo“, ni polja ni bitovi nisu dobri: oba dozvoljavaju da važe obe. Tada treba ${code("enum")}: <a href="../../rust_patterns/enum_state/index.html">Enum state instead of flags</a>. Ako je oznaka više od 128, koliko bitova ima ${code("u128")}, ili im broj nije poznat unapred, treba niz reči, dakle bitset.</p>`],
        ["Bajt koji dolazi spolja", `<p>${code("u8")} iz fajla ili poruke sme da ima svaku vrednost, i to je ovde prednost: nepoznat bit samo stoji. Kod ${code("bool")}-a je drugačije, jer bajt mora da bude 0 ili 1. Zato se strani bajtovi u ${code("bool")} pretvaraju poređenjem, ${code("byte != 0")}, a ne preslikavanjem memorije: <a href="../union_transmute/index.html">Unions and transmute</a>. Odluči i šta sa nepoznatim bitovima: da se sačuvaju, ili da se odbiju.</p>`],
        ["Brojevi bitova su dogovor", `<p>Kad se bajt jednom upiše u fajl ili bazu, broj bita postaje deo zapisa. Novo pravo dobija prvo slobodno mesto, a mesto ukinutog se ne dodeljuje ponovo, jer bi stari zapisi odjednom davali novo pravo. Polja strukture taj problem u memoriji nemaju; imaju ga tek kad se zapišu.</p>`],
        ["O brzini", `<p>Ova stranica ne meri vreme. Manji zapis znači da ih više stane u jednu keš liniju, a za proveru bita treba i maska, dakle bar jedan korak više. Šta preteže zavisi od broja zapisa i od toga šta se sa njima radi, pa izmeri na svom programu. Za velike skupove brojeva merenje postoji na stranici <a href="../../data_structures/bitset/index.html">Bitset</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: otkud sedam praznih bajtova u trećem programu.</li><li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: kako <code>Option</code> iskoristi vrednosti koje <code>bool</code> ne koristi.</li><li><a href="../integer_bytes/index.html"><b>Numbers in bytes</b></a>: šta bitovi znače kad je bajt broj.</li><li><a href="../struct_of_arrays/index.html"><b>Array of structs, struct of arrays</b></a>: prava u svom nizu, bez popune.</li><li><a href="../atomics_ordering/index.html"><b>Atomics and ordering</b></a>: kad uključen bit javlja da su drugi podaci spremni.</li><li><a href="../constant_promotion/index.html"><b>Constant promotion</b></a>: zašto <code>&amp;true</code> sme da se vrati iz funkcije.</li><li><a href="../../data_structures/bitset/index.html"><b>Bitset</b></a>: isti postupak za skup od mnogo brojeva.</li><li><a href="../../rust_patterns/atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: ista greška na brojaču.</li><li><a href="../../rust_patterns/enum_state/index.html"><b>Enum state instead of flags</b></a>: kad oznake nisu nezavisne.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/types/boolean.html", "Boolean type")}, ${doc("reference/memory-model.html", "Memory model")} (bajt kao najmanja jedinica) i ${doc("reference/expressions.html#expression-precedence", "Expression precedence")} u Rust Reference, ${doc("std/sync/atomic/struct.Atomic.html#method.fetch_or", "fetch_or")}, ${doc("std/primitive.u8.html#method.checked_shl", "checked_shl")} i ${doc("error_codes/E0515.html", "E0515")}.</p>`],
      ],
    },
  });
})();
