// repr(packed) and repr(transparent): memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true };
  const page = (path, t) => `<a href="../${path}/index.html">${t}</a>`;
  const sum = (a) => a.reduce((x, y) => x + y, 0), START = "pub fn run(nums: &[u32]) -> String {";
  const kind = (o) => ({ t: "1", size: 1, ...o }), amount = (n, o) => ({ t: String(n), size: 4, ...o });
  const f = (stack, heap, count, bytes, hl, say, o) => ({ stack, heap, count, bytes, hl: [hl].flat(), say, ...o });
  // Visina crteža se računa iz kadrova; broj redova ne zavisi od unosa.
  const scene = (o, frames) => {
    const all = frames({ nums: [500, 120, 70] }), low = Math.max(...all.flatMap((x) => LC.memory({ ...x, count: null, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h)));
    const top = Math.max(low, 90) + (o.fails ? 92 : 34);
    return { ...o, frames, height: top + LC.byteRows.height(all), draw: (x) => [...LC.memory(x, top), ...LC.byteRows(x.bytes, top)] };
  };

  const packed = scene({
    id: "zbijeno", tab: "1. packed", name: "repr(C, packed)", file: "packed_copy", title: "Pet bajtova po zapisu, i svaki iznos na drugačijem mestu",
    lead: "Zapis ima vrstu od jednog bajta i iznos od četiri. Uz <code>repr(C)</code> zauzima 8 bajtova, a uz <code>packed</code> tačno 5. Šta se tada desi sa iznosima kad zapisi stoje u nizu?",
    pro: "Nema nijednog praznog bajta, ni unutar zapisa ni između zapisa", con: "Iznos više ne stoji na mestu deljivom sa 4, pa se do njega dolazi samo kopijom",
    article: [
      ["Šta packed promeni", `<p>Poravnanje svakog polja spusti na 1. Polje tada sme da počne bilo gde, pa prazni bajtovi nemaju čemu da služe. I poravnanje celog zapisa postaje 1, i zato nema popune ni na kraju. Kako popuna inače nastaje, piše na stranici ${page("struct_layout", "Struct layout and padding")}.</p>`],
      ["Kako se onda čita", `<p>Red <code>let copy = row.amount;</code> je običan i bezbedan. Prevodilac zna da je polje zbijeno, pa napravi čitanje koje ne računa na poravnanje. Rezultat je kopija na stack-u, na poravnatom mestu, i sa njom se dalje radi kao sa svakim brojem.</p>`],
      ["Šta sve i dalje radi", `<p>Sve što radi sa kopijom: <code>row.amount += 1</code>, <code>row.amount == 500</code>, pa i <code>row.amount.max(900)</code>, jer <code>max</code> prima <code>self</code>, a ne <code>&amp;self</code>. Taj primer se izvršava u <code>lib.rs</code>.</p>`],
      ["Zašto uz packed ide i C", `<p>Sam <code>packed</code> uklanja praznine, ali redosled polja i dalje bira prevodilac. Tek <code>repr(C, packed)</code> obećava i redosled i mesta. Bez toga zapis ne vredi za razmenu sa drugim programom.</p>`],
      ["packed važi za jedan nivo", `<p>Ako je polje i samo struktura sa praznim bajtovima, oni ostaju. Test <code>packed_does_not_reach_inside_a_field</code>: struktura od 8 bajtova, od toga 3 prazna, unutar zbijene i dalje zauzima 8.</p>`],
    ],
  }, ({ nums: a }) => {
    const n = a.length, B = 5 * n, line = (on = -1) => [{ name: `rows: ${n} × 5`, fields: a.flatMap((x, i) => [kind(), amount(x, i === on ? ON : {})]) }];
    const rows = (o) => v("rows", `ptr, len ${n}, cap ${n}`, { to: "h", ...o }), block = (o) => ({ id: "h", title: "zapisi", text: `${n} × 5 bajtova, bez razmaka`, ...o }), bytes = v("bytes", B), total = (x, o) => v("sum", x, o);
    return [
      f([run()], [], [0, 0], [], START, `Zapisa: ${n}. Svaki treba da ima vrstu, jedan bajt, i iznos, četiri bajta.`),
      f([run(rows(ON))], [block(ON)], [1, 0], line(), "let rows: Vec<Row> = nums.iter().map(record).collect();", `Zapisi su u nizu, jedan do drugog. U traci je ceo niz: jedinica je vrsta, a iza nje odmah kreće iznos.`),
      f([run(rows(), { ...bytes, ...ON })], [block()], [1, 0], line(), "let bytes = size_of_val(&rows[..]);", `Zauzeto je ${code(B)} bajtova. Bez ${code("packed")} bi svaki zapis imao još tri prazna, pa bi ih bilo ${8 * n}.`),
      ...a.map((x, i) => f([run(rows(), bytes, total(sum(a.slice(0, i + 1)), ON), v("copy", x, ON))], [block()], [1, 0], line(i), ["let copy = row.amount;", "sum += copy;"],
        [`Iznos prvog zapisa počinje na mestu 1. Za ${code("u32")} se inače traži mesto deljivo sa 4, a ovo nije. Zato se četiri bajta <b>prepišu</b> u ${code("copy")}, na stack, i zbir je ${code(x)}.`,
          `U drugom zapisu isto polje počinje na mestu 6. Pomeraj se menja od zapisa do zapisa, pa poravnanje ne može ni da se pogodi unapred.`,
          `U trećem je na mestu 11. Petlja za to ne zna: isti red koda radi, jer prevodilac ni kod jednog zapisa ne računa na poravnanje.`][i])),
      f([], [block(FREED)], [1, 1], [], 'format!("{sum} {bytes}")', `Zbir je ${code(sum(a))}, iz ${code(B)} bajtova. Dok se polja samo čitaju i upisuju, ${code("packed")} se u kodu ne vidi. Vidi se tek kad neko zatraži pogled, u sledećem programu.`, { answer: `${sum(a)} ${B}` }),
    ];
  });

  const E93 = "E0793: to_string traži &u32, a polje nije poravnato";
  const hidden = scene({
    id: "skriven_pogled", tab: "2. E0793", name: "Pogled koji se ne vidi", file: "hidden_reference", fails: "E0793", title: "Greška o pogledu, a & nigde ne piše",
    lead: "Najčešći susret sa <code>packed</code> greškom: običan poziv metode. <code>row.kind.to_string()</code> prolazi, a <code>row.amount.to_string()</code> ne, iako su redovi isti.",
    pro: "Neporavnat pogled ne može da nastane ni slučajno", con: "Uzrok nije u redu na koji greška pokazuje, nego u opisu strukture",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0793]: reference to packed field is unaligned</code>, i strelica pokazuje na <code>row.amount</code>. U napomeni stoji i razlog: <code>creating a misaligned reference is undefined behavior (even if that reference is never dereferenced)</code>.</p>`],
      ["Odakle pogled", `<p><code>to_string</code> prima <code>&amp;self</code>. Kad se metoda pozove tačkom, prevodilac sam doda <code>&amp;</code>. Isto rade i <code>println!</code> i <code>assert_eq!</code>, i zato <code>assert_eq!(row.amount, 500)</code> ne prolazi, a <code>assert!(row.amount == 500)</code> prolazi.</p>`],
      ["Kako se popravlja", `<p>Kopijom: <code>let amount = row.amount;</code>, pa <code>amount.to_string()</code>. Kraće, u istom redu: <code>{ row.amount }.to_string()</code>. Blok u zagradama vraća vrednost, a ne mesto, pa pogled ide na kopiju.</p>`],
      ["Zašto kind prolazi", `<p>Poravnanje tipa <code>u8</code> je 1, a svako mesto je deljivo sa 1. Isto važi za <code>bool</code>, <code>i8</code> i nizove bajtova. Struktura u kojoj su <b>sva</b> polja takva nema šta da zbija: <code>packed</code> joj ne treba.</p>`],
      ["derive na zbijenoj strukturi", `<p><code>#[derive(Debug)]</code> radi dok su polja <code>Copy</code>, jer tada prvo napravi kopije. Sa poljem <code>String</code> se ne prevodi, i to uz drugu poruku: E0507, <code>cannot move out of a shared reference</code>, sa napomenom da je razlog zbijena struktura. Oba slučaja su u <code>lib.rs</code>.</p>`],
    ],
  }, ({ nums: a }) => {
    const x = a[0], row = (o) => v("row", `Row: 1, ${x}`, { size: 5, ...o }), k = v("kind", "ptr, len 1, cap 1", { to: "k" }), K = { id: "k", title: "slova od kind", cells: ["1"] }, line = (o = {}, p = {}) => [{ name: "row: Row", fields: [kind(o), amount(x, p)] }];
    const call = (o) => ({ name: "to_string", vars: [v("self", "adresa", { to: "run.row", borrow: true, ...o })] }), hl = "let text = row.amount.to_string();";
    return [
      f([run()], [], [0, 0], [], START, "Jedan zapis, i dva broja iz njega treba pretvoriti u tekst."),
      f([run(row(ON))], [], [0, 0], line(ON, ON), ["let row = Row {", "#[repr(C, packed)]"], `Zapis je na stack-u: vrsta na mestu 0, iznos na mestu 1.`),
      f([run(row()), call(ON)], [], [0, 0], line(ON), "let kind = row.kind.to_string();", `Metoda ${code("to_string")} prima ${code("&self")}, pa joj se predaje adresa vrste. To je jedan bajt, i za njega je svako mesto dobro.`),
      f([run(row(), { ...k, ...ON })], [{ ...K, ...ON }], [1, 0], line(), "let kind = row.kind.to_string();", `Prvi broj je postao tekst. Do ovog reda nema nikakve greške.`),
      f([run(row(BAD), k)], [K], [1, 0], line({}, BAD), hl, `Isti poziv za iznos. I njemu treba ${code("&self")}, ali tipa ${code("&u32")}. Takav pogled <b>obećava</b> da je adresa deljiva sa 4.`, { error: E93 }),
      f([run(row(BAD), k), call({ bad: true, ...BAD })], [K], [1, 0], line({}, BAD), hl, `Polje počinje na mestu 1 u zapisu koji i sam može da počne bilo gde. Obećanje ne može da se ispuni, pa prevodilac staje.`, { error: E93 }),
      f([run(row(), k, v("amount", x, FOUND))], [K], [1, 0], line({}, FOUND), hl, `Popravka je kopija: ${code("let amount = row.amount;")}. Broj na stack-u je poravnat, i na njega pogled sme.`, { error: E93, answer: "ne prevodi se: E0793" }),
    ];
  });

  const raw = scene({
    id: "sirov", tab: "3. Adresa bez pogleda", name: "&raw i read_unaligned", file: "raw_pointer", title: "Kad je potrebna baš adresa polja",
    lead: "Kopija ne pomaže kad u polje treba da upiše neko drugi, na primer funkcija iz jezika C. Tada treba adresa, a pogled ne sme da postoji ni na trenutak.",
    pro: "Radi na svakom mestu, i ništa ne obećava prevodiocu", con: "Traži unsafe, i lako se zameni običnim read, koji poravnanje traži",
    article: [
      ["&raw ne prolazi kroz pogled", `<p><code>&amp;raw mut row.amount</code> odmah pravi <code>*mut u32</code>. Stariji zapis, <code>&amp;mut row.amount as *mut u32</code>, prvo napravi pogled, pa daje istu grešku E0793. Sama adresa nije nebezbedna, i zato ovaj red ne traži <code>unsafe</code>.</p>`],
      ["read naspram read_unaligned", `<p>Obična <code>read</code> i zvezdica <code>*at</code> traže poravnatu adresu. Ako nije, ponašanje je nedefinisano, i kad na računaru na kom se program pravi sve izgleda ispravno. <code>read_unaligned</code> i <code>write_unaligned</code> imaju ista ostala pravila, ali poravnanje ne traže.</p>`],
      ["Kada ovo zaista treba", `<p>Kad se struktura deli sa kodom na jeziku C ili sa uređajem, a adresu polja prima neka njihova funkcija. Za sopstveno čitanje i upis dovoljno je <code>row.amount</code>, kao u prvom programu.</p>`],
      ["Druga strana mora da zna", `<p>Tip <code>*mut u32</code> ne kaže da adresa možda nije poravnata. Ko je dobije, to ne vidi, pa mora da piše u opisu funkcije. O pravilima za pokazivače: ${page("raw_pointers", "Raw pointers")}.</p>`],
    ],
  }, ({ nums: a }) => {
    const x = a[0], y = x + 1, row = (n, o) => v("row", `Row: 1, ${n}`, { size: 5, ...o }), at = (o) => v("at", "adresa", { to: "run.row", borrow: true, ...o }), old = (o) => v("old", x, o), line = (n, o) => [{ name: "row: Row", fields: [kind(), amount(n, o)] }];
    return [
      f([run()], [], [0, 0], [], START, "Polje treba pročitati i promeniti samo preko adrese."),
      f([run(row(x, ON))], [], [0, 0], line(x), "let mut row = Row {", `Isti zbijen zapis. Iznos je na mestu 1.`),
      f([run(row(x), at(ON))], [], [0, 0], line(x, ON), "let at = &raw mut row.amount;", `${code("at")} je sirov pokazivač na mesto 1. O poravnanju ne tvrdi ništa, pa prevodilac nema šta da odbije.`),
      f([run(row(x), at(), old(ON))], [], [0, 0], line(x, FOUND), "let old = unsafe { at.read_unaligned() };", `Četiri bajta se prepišu u ${code("old")}. Zvezdica, ${code("*at")}, ovde ne bi smela: i ona računa na poravnanje.`),
      f([run(row(y, ON), at(), old())], [], [0, 0], line(y, ON), "unsafe { at.write_unaligned(old + 1) };", `I upis ide istim putem. U zapisu je sada ${code(y)}, a susedni bajt vrste je netaknut.`),
      f([run(row(y), at(), old(), v("now", y, ON))], [], [0, 0], line(y), "let now = row.amount;", `Provera na običan način: kopija polja vidi novu vrednost.`),
      f([], [], [0, 0], [], 'format!("{old} {now}")', `Pre i posle: ${code(`${x} ${y}`)}. Sve se desilo na stack-u, a pogled na polje nije postojao nijednom.`, { answer: `${x} ${y}` }),
    ];
  });

  const bytesOf = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, n >>> 24];
  const fromBytes = scene({
    id: "iz_bajtova", tab: "4. Zbijen samo fajl", name: "from_le_bytes", file: "from_bytes", title: "Zbijeni su bajtovi, a struktura je obična",
    lead: "Format fajla ili poruke je često zbijen, i to se ne bira. Ali to ne znači da i struktura u programu mora da bude takva: bajtovi se jednom pročitaju u običnu.",
    pro: "Bez unsafe i bez E0793, a redosled bajtova je izričit", con: "Uz bajtove iz fajla postoji i prepisan niz, i to veći",
    article: [
      ["Zašto je ovo obično bolje", `<p>Zbijena struktura štedi mesto, a kvari svaki red koji polje želi da pozajmi. Ovako se nezgodan raspored vidi na jednom mestu, u petlji koja čita, a ostatak programa radi sa običnim poljima.</p>`],
      ["Redosled bajtova", `<p>Broj 500 je u fajlu <code>244, 1, 0, 0</code>, najniži bajt prvi. <code>from_le_bytes</code> to kaže izričito, pa program isto čita na svakom računaru. Zbijena struktura preslikana preko bajtova uzela bi redosled računara na kom radi.</p>`],
      ["Neispravni bajtovi", `<p>Svaka četiri bajta su neki <code>u32</code>. Za <code>bool</code> ili <code>enum</code> to nije tačno, pa preslikavanje strukture preko tuđih bajtova traži i proveru. Kad se polja čitaju jedno po jedno, provera dođe prirodno, uz svako polje.</p>`],
      ["Šta je na slici izmereno", `<p>U običnoj strukturi ovaj prevodilac iznos stavi na mesto 0, a vrstu na 4, iako je u kodu obrnuto. To proverava test <code>order_chosen_by_this_compiler</code>. Nije obećano, i ovde nije ni važno, jer raspored više niko spolja ne gleda.</p>`],
      ["Kad ostaje packed", `<p>Kad drugi program očekuje strukturu baš tog oblika u memoriji, ili kad je zapisa toliko da tri bajta po zapisu odlučuju. Čitanje u običnu strukturu tada nije zamena.</p>`],
    ],
  }, ({ nums: a }) => {
    const n = a.length, file = (o) => v("file", `ptr, len ${5 * n}, cap ${5 * n}`, { to: "f", ...o }), rows = (o) => v("rows", `ptr, len ${n}, cap ${n}`, { to: "r", ...o });
    const F = (o) => ({ id: "f", title: "bajtovi iz fajla", text: `${5 * n} bajtova`, ...o }), Rw = (o) => ({ id: "r", title: "zapisi", text: `${n} × 8 bajtova`, ...o });
    const inFile = (o = {}) => ({ name: "file", fields: a.flatMap((x) => [kind(o), ...bytesOf(x).map((b) => ({ t: String(b), size: 1, ...o }))]) }), inRows = (o = {}) => ({ name: `rows: ${n} × 8`, fields: a.flatMap((x, i) => [amount(x, i ? {} : o), kind(), { pad: 3 }]) });
    return [
      f([run()], [], [0, 0], [], START, "Isti zapisi, ali ovog puta stižu kao niz bajtova."),
      f([run(file(ON))], [F(ON)], [1, 0], [inFile()], ["file.push(1);", "file.extend(amount.to_le_bytes());"], `Fajl je zbijen: jedan bajt vrste, pa četiri bajta iznosa. Broj ${code(a[0])} je zapisan kao ${code(bytesOf(a[0]).join(", "))}, od najnižeg bajta.`),
      f([run(file(), rows(ON))], [F(), Rw({ text: `mesta za ${n} × 8 bajtova`, ...ON })], [2, 0], [inFile()], "Vec::with_capacity(nums.len());", `Mesto za obične zapise. ${code("Row")} ovde nema ${code("repr")}, pa zauzima 8 bajtova.`),
      f([run(file(), rows())], [F(), Rw(ON)], [2, 0], [inFile(), inRows()], ["u32::from_le_bytes([c[1], c[2], c[3], c[4]]);", "rows.push(Row { kind: c[0], amount });"], `Od svakih pet bajtova nastane jedan zapis. Iznos se sastavlja iz četiri bajta i upisuje na mesto deljivo sa 4. Poslednja tri bajta zapisa su prazna.`),
      f([run(file(), rows(), v("look", "adresa", { to: "r", borrow: true, ...FOUND }))], [F(), Rw()], [2, 0], [inFile(), inRows(FOUND)], "let look: &u32 = &rows[0].amount;", `Ono što kod zbijene strukture nije prolazilo, ovde je običan red: pogled na iznos, na poravnatom mestu 0.`),
      f([], [F(FREED), Rw(FREED)], [2, 2], [], 'format!("{look} {} {}", file.len(), size_of_val(&rows[..]))', `U fajlu ${code(5 * n)} bajtova, u memoriji ${code(8 * n)}. Toliko košta da ostatak programa ne mora da zna za zbijenost.`, { answer: `${a[0]} ${5 * n} ${8 * n}` }),
    ];
  });

  const clear = scene({
    id: "omotac", tab: "5. transparent", name: "repr(transparent)", file: "transparent", title: "Drugo ime za iste bajtove",
    lead: "<code>Cents</code> je omotač oko <code>u32</code>, da se iznos ne pomeša sa običnim brojem. Imamo ceo niz brojeva. Mora li da se prepiše da bi postao niz iznosa?",
    pro: "Niz omotača nad istim brojevima, bez ijednog prepisanog bajta", con: "Obećanje važi za tip i pogled na njega, a ne i za Vec oko njega",
    article: [
      ["Šta je obećano", `<p>Struktura uz <code>transparent</code> ima isti raspored i isti način predaje funkciji kao jedino polje koje nešto zauzima. Zato sme da stoji i u potpisu funkcije iz jezika C umesto samog broja. <code>repr(C)</code> to drugo ne obećava: takav tip se predaje kao struktura.</p>`],
      ["A bez oznake?", `<p>Na ovom prevodiocu bi <code>struct Cents(u32)</code> i bez nje imao 4 bajta. Ali to nigde ne piše, pa bi se <code>unsafe</code> red oslanjao na slučaj. Oznaka ne menja bajtove; ona pretvara podudarnost u obećanje.</p>`],
      ["Zašto je unsafe ovde ispravan", `<p>Uslova je više: raspored je isti, svaki <code>u32</code> je ispravan <code>Cents</code>, a pogled ne traje duže od niza. Poslednje čuva potpis: iz <code>&amp;[u32]</code> izlazi <code>&amp;[Cents]</code> sa istim trajanjem. Da <code>Cents</code> dozvoljava samo neke brojeve, <code>wrap</code> bi morao prvo da ih proveri.</p>`],
      ["Vec se ne sme preslikati", `<p>Raspored samog <code>Vec</code>-a nije obećan, ni kad je raspored elemenata isti. Zato <code>transmute</code> iz <code>Vec&lt;u32&gt;</code> u <code>Vec&lt;Cents&gt;</code> nije ispravan. Bez <code>unsafe</code> ide <code>own.into_iter().map(Cents).collect()</code>.</p>`],
      ["Gde se ovo već koristi", `<p><code>Cell::from_mut</code> od <code>&amp;mut T</code> napravi <code>&amp;Cell&lt;T&gt;</code> bez kopije. Moguće je jer <code>Cell&lt;T&gt;</code> ima isti zapis u memoriji kao <code>T</code>, što njegova dokumentacija i obećava.</p>`],
    ],
  }, ({ nums: a }) => {
    const n = a.length, own = (o) => v("own", `ptr, len ${n}, cap ${n}`, { to: "o", ...o }), cents = (o) => v("cents", `ptr, len ${n}`, { to: "o", borrow: true, ...o }), H = (o) => ({ id: "o", title: "brojevi", cells: a.map(String), ...o });
    const A = (o = {}) => ({ name: "[u32]", fields: a.map((x) => amount(x, o)) }), C = (o = {}) => ({ name: "[Cents]", fields: a.map((x) => amount(x, o)) }), all = (state) => ({ on: Object.fromEntries(a.map((_, i) => [i, state])) });
    return [
      f([run()], [], [0, 0], [], START, "Brojevi postoje, a treba ih videti kao iznose u parama."),
      f([run(own(ON))], [H()], [1, 0], [A()], "let own = nums.to_vec();", `Običan niz brojeva, po četiri bajta.`),
      f([run(own()), { name: "wrap", vars: [v("items", `ptr, len ${n}`, { to: "o", borrow: true }), v("start", "adresa", { to: "o", borrow: true, ...ON })] }], [H()], [1, 0], [A()], ["items.as_ptr().cast::<Cents>();", "#[repr(transparent)]"], `${code("cast")} menja samo tip pokazivača: od sada piše da tamo stoje ${code("Cents")}. Bajtovi i adresa su isti.`),
      f([run(own(), cents(ON))], [H()], [1, 0], [A(), C(ON)], ["std::slice::from_raw_parts(start, items.len())", "let cents = wrap(&own);"], `Isti bajtovi, pročitani na dva načina. Svaki ${code("Cents")} počinje tačno gde i njegov ${code("u32")}. To obećava ${code("transparent")}, i bez njega ovaj ${code("unsafe")} ne bi imao na šta da se osloni.`),
      f([run(own(), cents(), v("sum", sum(a), ON))], [H(all("active"))], [1, 0], [A(), C()], "let sum: u32 = cents.iter().map(|c| c.0).sum();", `Čita se kroz omotač: ${code("c.0")} je broj u njemu. Zbir je ${code(sum(a))}.`),
      f([run(own(), cents(), v("sum", sum(a)), v("same", "true", { size: 1, ...FOUND }))], [H()], [1, 0], [A(), C()], "let same = cents.as_ptr().addr() == own.as_ptr().addr();", `Adresa je ista, a memorija je tražena samo jednom, za ${code("own")}. Niz iznosa nikad nije napravljen.`),
      f([], [H(FREED)], [1, 1], [], 'format!("{sum} {same}")', `Nestaje ${code("own")}, jedini vlasnik. Omotač je postojao samo u tipovima.`, { answer: `${sum(a)} true` }),
    ];
  });

  const E90 = "E0690: transparent sme da ima samo jedno pravo polje";
  const two = scene({
    id: "dva_polja", tab: "6. E0690", name: "transparent sa dva polja", file: "two_fields", fails: "E0690", title: "Koje od dva polja bi trebalo oponašati?",
    lead: "Omotaču je dodata i vrsta, jedan bajt. <code>transparent</code> tvrdi „isti sam kao polje u meni“, a sada su polja dva.",
    pro: "Obećanje se proverava pri prevođenju, za svaki tip", con: "Čim zatreba drugi podatak, preslikavanje niza više ne dolazi u obzir",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0690]: transparent struct needs at most one field with non-trivial size or alignment, but has 2</code>, i pokaže oba polja: <code>this field has non-zero size or requires alignment</code>.</p>`],
      ["Šta sme uz pravo polje", `<p>Polja koja ne zauzimaju ništa i imaju poravnanje 1. Najčešće je to <code>PhantomData&lt;T&gt;</code>, kao u <code>struct Id&lt;T&gt;(u32, PhantomData&lt;T&gt;)</code>: oznaka čiji je broj, a raspored je i dalje kao kod <code>u32</code>. To proverava test <code>transparent_allows_a_marker</code>. O takvim poljima: ${page("zero_sized", "Zero-sized types")}.</p>`],
      ["Kako se popravlja", `<p>Ako su potrebna oba podatka, ovo je obična struktura: ukloni oznaku, a niz napravi prepisivanjem. Ako raspored čita neko drugi, tu je <code>repr(C)</code>. Ako je važno samo da se niz brojeva ne kopira, vrsta ide u poseban niz.</p>`],
    ],
  }, ({ nums: a }) => {
    const n = a.length, own = (o) => v("own", `ptr, len ${n}, cap ${n}`, { to: "o", ...o }), H = (o) => ({ id: "o", title: "brojevi", cells: a.map(String), ...o }), one = (o) => v("one", `Cents: ${a[0]}, 1`, { size: 8, ...o });
    const A = (o = {}) => ({ name: "[u32]", fields: a.map((x) => amount(x, o)) }), C = (o = {}, p = {}) => ({ name: "one: Cents", fields: [amount(a[0], o), kind(p), { pad: 3 }] });
    return [
      f([run()], [], [0, 0], [], START, `Omotač kao u prethodnom programu, ali sa još jednim poljem.`),
      f([run(own(ON))], [H()], [1, 0], [A()], "let own = nums.to_vec();", `Brojevi su i dalje po četiri bajta.`),
      f([run(own(), one(ON))], [H()], [1, 0], [A(), C(ON)], ["let one = Cents {", "amount: own[0],"], `Prvo polje je isto kao broj, i dotle je sve kao pre.`),
      f([run(own(), one(BAD))], [H()], [1, 0], [A(), C({}, BAD)], ["pub kind: u8,", "kind: 1,"], `Drugo polje mora negde da stane. Sa njim i popunom ${code("Cents")} bi imao 8 bajtova, a ne 4.`, { error: E90 }),
      f([run(own(), one(BAD))], [H()], [1, 0], [A(BAD), C(BAD, BAD)], "#[repr(transparent)]", `Tvrdnja „isti sam kao ${code("u32")}“ više nije tačna, i prevodilac staje kod same strukture. Da je prođe, ${code("wrap")} bi u nizu od ${code(4 * n)} bajtova tražio zapise po 8 bajtova, njih ${code(n)}, i čitanje bi izašlo iz niza.`, { error: E90, answer: "ne prevodi se: E0690" }),
    ];
  });

  LC.start({
    title: "repr(packed) and repr(transparent)", group: "Layout", date: "2026-12-31", home: "memory/index.html", strict: true,
    summary: "Zapis bez ijednog praznog bajta, i zašto na njegovo polje ne sme pogled. Uz to omotač koji je u memoriji isto što i broj u njemu, pa se ceo niz preimenuje bez kopije.",
    main: { param: "nums", arg: ({ nums }) => ({ name: "nums", kind: "slice", length: nums.length, lit: `[${nums.join(", ")}]`, shown: `[${nums.join(", ")}]`, value: `[${nums.join(", ")}]` }) },
    input: {
      fields: [{ id: "nums", label: "iznosi", size: 14 }],
      presets: [{ label: "Tri iznosa", values: { nums: "500, 120, 70" } }, { label: "Dva iznosa", values: { nums: "9, 256" } }, { label: "Jedan iznos", values: { nums: "999" } }],
      parse({ nums }) {
        const all = nums.split(",").map((x) => x.trim());
        if (all.length > 3 || !all.every((x) => /^(0|[1-9][0-9]{0,2})$/.test(x))) throw new Error("Od 1 do 3 broja od 0 do 999, sa zarezom između.");
        return { nums: all.map(Number) };
      },
      random: (rnd) => ({ nums: Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => Math.floor(rnd() * 1000)) }),
      valid: ({ nums: a }, answer, { id }) => answer === { zbijeno: `${sum(a)} ${5 * a.length}`, skriven_pogled: "ne prevodi se: E0793", sirov: `${a[0]} ${a[0] + 1}`, iz_bajtova: `${a[0]} ${5 * a.length} ${8 * a.length}`, omotac: `${sum(a)} true`, dva_polja: "ne prevodi se: E0690" }[id],
    },
    scenes: [packed, hidden, raw, fromBytes, clear, two],
    compare: {
      tab: "Pravila", verdictTitle: "Oznaka je obećanje o bajtovima",
      verdict: () => `<p>Obe oznake govore kako vrednost leži u memoriji. <code>packed</code> pri tome nešto oduzme, pogled na polja, a <code>transparent</code> ne menja ništa što se vidi.</p>
        <table><thead><tr><th>zapis od <code>u8</code> i <code>u32</code></th><th>bajtova</th><th>poravnanje</th><th>iznos je na</th><th>pogled na iznos</th></tr></thead><tbody>
        <tr><td><code>repr(C)</code></td><td>8</td><td>4</td><td>4</td><td>sme</td></tr>
        <tr><td><code>repr(C, packed(2))</code></td><td>6</td><td>2</td><td>2</td><td>E0793</td></tr>
        <tr><td><code>repr(C, packed)</code></td><td>5</td><td>1</td><td>1</td><td>E0793</td></tr>
        <tr><td><code>repr(transparent)</code>, samo <code>u32</code></td><td>4</td><td>4</td><td>0</td><td>sme</td></tr></tbody></table>
        <ul><li><b>Zbijen format spolja</b>: čitaj bajtove u običnu strukturu. <code>packed</code> tek kad i sama memorija mora da ima taj oblik.</li>
        <li><b>Omotač oko jednog tipa</b>: <code>transparent</code> dodaj kad se na isti raspored oslanja <code>unsafe</code> ili kod na jeziku C.</li>
        <li><b>Običan Rust kod</b>: nijedna oznaka.</li></ul>`,
      article: [
        ["Kad je prostiji oblik bolji", `<ul><li><b>Štedi se mesto na polju, a ne na zapisu.</b> Bez ikakvog <code>repr</code> prevodilac i sam poređa polja tako da praznina bude malo. Zbijanje tada često ne donosi ništa.</li>
          <li><b>Polja se svuda pozajmljuju.</b> Svaki <code>println!</code>, poziv metode i <code>derive</code> postaje mesto za E0793. Kopije u jednoj petlji su manja muka.</li>
          <li><b>Omotač služi samo proveri tipova.</b> Kad nema ni <code>unsafe</code> ni jezika C, <code>struct Cents(u32)</code> bez oznake radi isto. Kada omotač uopšte uzeti: ${page("../rust_patterns/newtype", "Newtype")}.</li></ul>
          <p>Vreme ovde nije mereno. Poruka prevodioca kaže da mnogi procesori neporavnat pristup kažnjavaju, ali koliko, zavisi od procesora.</p>`],
        ["Spojevi koji ne idu", `<p><code>repr(packed, align(8))</code> daje E0587, jer jedno traži manje, a drugo veće poravnanje. Zbijena struktura ne sme ni posredno da sadrži tip sa <code>repr(align)</code>: E0588. A <code>transparent</code> se ne spaja ni sa jednom drugom oznakom.</p>`],
        ["Povezane stranice", `<ul><li>${page("struct_layout", "<b>Struct layout and padding</b>")}: odakle prazni bajtovi, i kako se izbegnu samim redosledom polja.</li>
          <li>${page("alignment", "<b>Alignment</b>")}: zašto se poravnanje uopšte traži, i kako se podigne umesto spusti.</li>
          <li>${page("integer_bytes", "<b>Numbers in bytes</b>")}: redosled bajtova iz četvrtog programa.</li>
          <li>${page("union_transmute", "<b>Unions and transmute</b>")}: isti bajtovi sa drugim značenjem, i kada to nije dozvoljeno.</li>
          <li>${page("raw_pointers", "<b>Raw pointers</b>")}: pravila za <code>*const</code> i <code>*mut</code>.</li>
          <li>${page("../rust_patterns/safe_unsafe", "<b>Safe wrapper around unsafe</b>")}: kako se <code>wrap</code> iz petog programa piše tako da pozivalac ne može da pogreši.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/type-layout.html#the-alignment-modifiers" target="_blank" rel="noopener">The alignment modifiers</a> i <a href="https://doc.rust-lang.org/reference/type-layout.html#the-transparent-representation" target="_blank" rel="noopener">The transparent representation</a> u Rust Reference, <a href="https://doc.rust-lang.org/std/ptr/fn.read_unaligned.html" target="_blank" rel="noopener">read_unaligned</a>, <a href="https://doc.rust-lang.org/error_codes/E0793.html" target="_blank" rel="noopener">E0793</a> i <a href="https://doc.rust-lang.org/error_codes/E0690.html" target="_blank" rel="noopener">E0690</a>.</p>`],
      ],
    },
  });
})();
