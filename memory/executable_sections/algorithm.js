// What is in the executable: stanja memorije red po red, a ispod njih šta je u fajlu na disku, a šta u memoriji.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, OK = { state: "found" }, FREED = { freed: true };
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const letters = (t) => [...t].map((c) => (c === " " ? "␣" : c));
  const span = (n, from = 0) => Object.fromEntries(Array.from({ length: n }, (_, i) => [from + i, "active"]));
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  /** Ispod memorije je tabela: isti podatak na disku i u memoriji, korak po korak. `rows(input)` daje [ime, vrednosti]. */
  const onDisk = (o, mem, cols, rows, steps) => ({
    ...o, height: mem + LC.lifeline.height(rows({ n: 1 }).length),
    frames: (input) => {
      const life = { title: "fajl i memorija", legend: "kolona je korak programa", cols, rows: rows(input).map(([name, ...parts]) => ({ name, parts: parts.map((x) => (x == null ? null : String(x))) })) };
      return steps(input).map(({ at, ...f }) => ({ count: [0, 0], ...f, life: { ...life, at } }));
    },
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const _ = null, STRING = "pub fn run(n: usize) -> String {";
  const PATH = "let path = std::env::current_exe().unwrap();", LEN = "let file = std::fs::metadata(path).unwrap().len();", CMP = "let fits = file > SIZE as u64;";
  const path = (o) => v("path", "putanja do programa", { size: 24, ...o });

  // ---------- 1. tekst ----------
  const TEXT = "cita samog sebe";
  const literal = {
    id: "tekst", tab: "1. Tekst", name: "Tekst u fajlu", file: "literal", title: "Program otvori sopstveni fajl i nađe svoj tekst", ...pic(300),
    lead: "Slova između navodnika postoje pre prve naredbe. Odakle su stigla? Ovaj program pročita fajl iz koga je pokrenut i u njemu potraži tekst koji i sam koristi.",
    pro: "Tekst je tu od početka, bez traženja memorije", con: "Svako ko ima fajl može da ga pročita",
    article: [
      ["Od čega se fajl sastoji", `<p>Izvršni fajl je podeljen na delove sa imenima, na engleskom <i>sections</i>. Prevedene naredbe su u delu ${code(".text")}, a podaci koji se samo čitaju u ${code(".rodata")} (<i>read-only data</i>). Tu su i slova iz ovog programa. Na Linux-u se delovi vide naredbom <code>readelf -SW program</code>, a tekstovi iz jednog od njih sa <code>readelf -p .rodata program</code>.</p>`],
      ["Kako fajl postane memorija", `<p>Pri pokretanju sistem te delove smesti u memoriju programa, svaki sa pravima koja mu trebaju: ${code(".text")} sme da se izvršava, ${code(".rodata")} samo da se čita, a ${code(".data")} i ${code(".bss")} i da se menjaju. Zato ${code("word")} ne traži ništa. On je pogled u deo koji je već tu. Šta još znači da tekst traje koliko i program, na stranici je <a href="../static_memory/index.html">Static memory</a>.</p>`],
      ["Tajne ne idu u kod", `<p>Lozinka ili ključ napisani u navodnicima ostaju u fajlu, u istom obliku. Da se nađu, dovoljan je alat ${code("strings")}, bez ikakvog znanja o Rustu. Prevođenje sa <code>-O</code> to ne menja; test <code>letters_are_in_the_file</code> proverava oba načina.</p>`],
      ["Šta nije nacrtano", `<p>Putanja je i sama tekst na heap-u, a ${code("read")} pročita ceo fajl, oko 4 miliona bajtova. Nacrtan je samo komad oko traženih slova. Brojač ispod slike zato broji jedno traženje, ono za kopiju fajla.</p>`],
    ],
    frames({ n }) {
      const k = n + 4, word = TEXT.slice(0, k), lit = (o) => ({ id: "lit", static: true, title: ".rodata: tekst iz programa", cells: letters(TEXT), ...o });
      const W = (o) => v("word", `ptr, len ${k}`, { to: "lit", borrow: true, ...o }), copy = (o) => ({ id: "h", title: "file: kopija celog fajla", cells: ["…", ...letters(TEXT), "…"], text: "oko 4 miliona bajtova", ...o });
      const F = (o) => v("file", "ptr do kopije", { to: "h", size: 24, ...o }), at = (stack, heap, count, hl, say, o) => ({ stack, heap, count, hl, say, ...o });
      return [
        at([run()], [lit()], [0, 0], [STRING], `Nijedna naredba iz ${code("run")} još nije izvršena, a slova su već u memoriji, u delu programa koji se zove ${code(".rodata")}.`),
        at([run(W(ON))], [lit({ on: span(k) })], [0, 0], ['let word = &"cita samog sebe"[..n + 4];'], `${code("word")} je pogled na prvih ${code(k)} bajtova. Ništa se ne prepisuje.`),
        at([run(W(), path(ON))], [lit()], [0, 0], [PATH], `Program pita sistem iz kog je fajla pokrenut.`),
        at([run(W(), path(), F(ON))], [lit(), copy()], [1, 0], ["let file = std::fs::read(path).unwrap();"], `Ceo fajl se pročita na heap, kao što bi se pročitala slika ili tabela. Sada su ista slova u memoriji dva puta: jednom kao deo programa, a jednom kao kopija fajla.`),
        at([run(W(), path(), F(), v("found", true, OK))], [lit({ on: span(k) }), copy({ on: span(k, 1) })], [1, 0], ["let found = parts.any(|part| part == word.as_bytes());"], `Traži se isti niz bajtova, i nađe se. Slova dakle nisu nastala pri pokretanju, nego su bila u fajlu.`),
        at([], [lit(), copy(FREED)], [1, 1], ['format!("{word}: {found}")'], `Kopija fajla se oslobađa. Tekst u ${code(".rodata")} ne oslobađa niko: on traje koliko i program.`, { answer: `${word}: true` }),
      ];
    },
  };

  // ---------- 2. početna vrednost ----------
  const RESET = "START.load(Relaxed) - COUNT.load(Relaxed)", ATOM = "pub fn run(n: u32) -> u32 {";
  const initial = onDisk({
    id: "pocetna", tab: "2. Početna vrednost", name: "Početna vrednost", file: "initial", number: true, title: "Sedmica mora u fajl, a nula ne mora",
    lead: "Dva brojača, isti tip, ista upotreba. Jedan počinje od 7, drugi od 0. U memoriji zauzimaju isto, a u fajlu ne.",
    pro: "Za nule se u fajlu pamti samo koliko ih ima", con: "Raspored se iz koda ne vidi, nego se pogleda alatom",
    article: [
      ["Zašto je nula poseban slučaj", `<p>Sistem programu ionako daje memoriju punu nula. Za ${code("COUNT")} zato nema šta da se čita sa diska: dovoljno je zabeležiti koliko bajtova treba. Taj deo se zove ${code(".bss")}, i u ispisu <code>readelf -SW</code> uz njega piše ${code("NOBITS")}. Sedam nije nula, pa ${code("START")} ide u ${code(".data")}, i njegova četiri bajta su u fajlu.</p>`],
      ["Kako se to proverava", `<p>Alat <code>nm -C program</code> uz svako ime ispiše slovo: ${code("d")} za ${code(".data")}, ${code("b")} za ${code(".bss")}, ${code("r")} za ${code(".rodata")}, ${code("t")} za ${code(".text")}. Ovde piše ${code("d")} uz ${code("START")} i ${code("b")} uz ${code("COUNT")}, sa <code>-O</code> i bez njega.</p>`],
      ["Izmena ne stiže do fajla", `<p>Program menja svoju memoriju, a ne fajl iz koga je nastao. Zato svako pokretanje opet počne od 7 i od 0. Test <code>a_first_value_is_stored_and_a_zero_is_not</code> isti program pokrene dvaput. Vrednost koja treba da preživi mora da se upiše u svoj fajl ili bazu.</p>`],
      ["Kad se run pozove dvaput", `<p>Unutar jednog pokretanja se vrednosti ne vraćaju na početak, jer su brojači jedni za ceo program. Zato ${code("run")} vraća <b>razliku</b>: ona ostaje 7 posle ma koliko poziva.</p>`],
    ],
  }, 210, ["pokrenut", "START + n", "COUNT + n", "razlika"], ({ n }) => [
    ["START u fajlu", 7, 7, 7, 7], ["START u memoriji", 7, 7 + n, 7 + n, 7 + n], ["COUNT u fajlu", "samo dužina", "samo dužina", "samo dužina", "samo dužina"], ["COUNT u memoriji", 0, 0, n, n],
  ], ({ n }) => {
    const heap = (a, b, oa, ob) => [{ id: "s", static: true, title: ".data: START", text: `AtomicU32: ${a}`, ...oa }, { id: "c", static: true, title: ".bss: COUNT", text: `AtomicU32: ${b}`, ...ob }];
    return [
      { at: 0, stack: [run()], heap: heap(7, 0, ON), hl: ["static START: AtomicU32 = AtomicU32::new(7);"], say: `Program je pokrenut. ${code("START")} je pri pokretanju stigao iz fajla: tamo zaista piše 7.` },
      { at: 0, stack: [run()], heap: heap(7, 0, {}, ON), hl: ["static COUNT: AtomicU32 = AtomicU32::new(0);"], say: `${code("COUNT")} nije prepisan ni od kuda. U fajlu piše samo koliko bajtova treba, a sistem daje memoriju u kojoj su već nule.` },
      { at: 1, stack: [run()], heap: heap(7 + n, 0, ON), hl: ["START.fetch_add(n, Relaxed);"], say: `Od ovog reda se fajl i memorija razlikuju. U memoriji je ${code(7 + n)}, a na disku i dalje 7.` },
      { at: 2, stack: [run()], heap: heap(7 + n, n, {}, ON), hl: ["COUNT.fetch_add(n, Relaxed);"], say: `Drugi brojač se menja isto kao prvi. Kad program jednom radi, razlike između ${code(".data")} i ${code(".bss")} više nema.` },
      { at: 3, stack: [run()], heap: heap(7 + n, n, OK, OK), hl: [RESET], say: `${code(7 + n)} manje ${code(n)} je ${code(7)}: tačno ono što je pisalo u fajlu.` },
      { at: 3, stack: [], heap: heap(7 + n, n), hl: [ATOM], answer: "7", say: `Funkcija je gotova, a brojači ostaju takvi do kraja programa. Sledeće pokretanje opet čita fajl, i počinje od 7.` },
    ];
  });

  // ---------- 3. i 4. nule ----------
  const COLS = ["pokrenut", "ROOM[n]", "veličina", "poređenje"];
  const room = (title, on, o) => [{ id: "room", static: true, title, cells: [...on.cells, "…"], on: on.lit, ...o }];
  const zeros = onDisk({
    id: "nule", tab: "3. Osam miliona nula", name: "Nule koje se menjaju", file: "zeros", title: "Niz od 8 MiB u programu od 4 MB",
    lead: "Niz <code>ROOM</code> ima 8.388.608 bajtova, i svi postoje čim program počne. Fajl iz koga je program pokrenut manji je od tog niza.",
    pro: "Fajl ostaje mali, ma koliki bio niz", con: "Veličina je zauvek, i ista za svakoga ko pokrene program",
    article: [
      ["Šta kaže alat size", `<p>Za ovaj program, preveden bez <code>-O</code> izdanjem 1.91.1:</p><pre><code>   text    data      bss
 366916   16880  8391800</code></pre><p>Prve dve kolone zauzimaju mesto i u fajlu i u memoriji, a treća samo u memoriji. U njoj je naš niz i još oko 3 KB drugih podataka. Test <code>writable_zeros_take_no_file</code> proverava da je ${code("bss")} veći od 8 MiB, a ceo fajl manji.</p>`],
      ["Da li je 8 MiB odmah zauzeto", `<p>Adrese jesu, a RAM ne: stranica se dodeli tek kad se u nju upiše (test <code>writable_zeros_take_no_ram_until_written</code>). Isto kao kod ${code("vec![0; n]")}, o čemu su <a href="../virtual_memory/index.html">Virtual memory and pages</a> i <a href="../zeroed_allocation/index.html">Zeroed allocation</a>.</p>`],
      ["Zašto AtomicU8, a ne u8", `<p>Da bi niz smeo da se menja. ${code("static")} vide sve niti, pa se menja samo kroz tip koji to podnosi. Ispostaviće se da je ovde važno i zbog fajla: sledeći program ima običan ${code("u8")}.</p>`],
      ["Da li je ovo bolje od heap-a", `<p>Retko. Niz u ${code("static")} ima veličinu zadatu pri prevođenju, i ne može da se vrati. ${code("vec![0; n]")} je isto tako pun nula, a pravi se kad zatreba, tolike dužine kolika treba. ${code("static")} ima smisla tamo gde heap-a nema, na primer u malim uređajima.</p>`],
    ],
  }, 230, COLS, () => [["ROOM u fajlu", "samo dužina", "samo dužina", "samo dužina", "samo dužina"], ["ROOM u memoriji", "8 MiB", "8 MiB", "8 MiB", "8 MiB"], ["ceo fajl", _, _, "oko 4 MB", "oko 4 MB"]], ({ n }) => {
    const r = (one, lit, o) => room(".bss: ROOM, 8.388.608 bajtova", { cells: Array.from({ length: 8 }, (_x, i) => (one && i === n ? 1 : 0)), lit }, o), before = (o) => v("before", 0, o), file = (o) => v("file", "oko 4 MB", { size: 8, ...o });
    return [
      { at: 0, stack: [run()], heap: r(0, {}, ON), hl: ["static ROOM: [AtomicU8; SIZE] = [const { AtomicU8::new(0) }; SIZE];"], say: `Program je pokrenut, i niz postoji ceo. Niko ga nije pravio: u fajlu je pisalo da treba 8.388.608 bajtova nula, i toliko adresa je odvojeno.` },
      { at: 1, stack: [run(before(ON))], heap: r(1, { [n]: "active" }), hl: ["let before = ROOM[n].swap(1, Relaxed);"], say: `Na mesto ${code(n)} se upisuje 1, a vraća se ono što je tu bilo: 0. Niz je običan deo memorije i sme da se menja.` },
      { at: 1, stack: [run(before(), path(ON))], heap: r(1), hl: [PATH], say: `Sada pitanje za fajl. Prvo gde je.` },
      { at: 2, stack: [run(before(), file(ON))], heap: r(1), hl: [LEN], say: `Pa koliko je dugačak: oko 4 miliona bajtova. Skoro sve to je standardna biblioteka i podaci za traženje grešaka.` },
      { at: 3, stack: [run(before(), file(), v("fits", false, OK))], heap: r(1), hl: [CMP], say: `Niz od 8 MiB u fajl od 4 MB ne može da stane, dakle nije ni unutra.` },
      { at: 3, stack: [], heap: r(1), hl: [STRING], answer: "0, ROOM u fajlu: false", say: `Program se kopira i preuzima kao da niza nema. Mesto za njega se pojavi tek pri pokretanju.` },
    ];
  });
  const readOnly = onDisk({
    id: "samo-citanje", tab: "4. Nule bez izmene", name: "Nule samo za čitanje", file: "read_only", title: "Iste nule, a fajl je tri puta veći",
    lead: "Jedina razlika u nizu je tip: <code>u8</code> umesto <code>AtomicU8</code>. Niz je opet pun nula, a ovog puta svih osam miliona ide u fajl.",
    pro: "Niko ne može da promeni niz, ni greškom iz unsafe koda", con: "Fajl nosi osam miliona nula",
    article: [
      ["Zašto ne u .bss", `<p>Deo ${code(".bss")} sme da se menja. Običan ${code("static")} niz brojeva sme samo da se čita, pa ga prevodilac stavi u ${code(".rodata")}, zajedno sa tekstovima, i sistem svaki upis odbije. Taj deo se čita iz fajla, i zato u fajlu mora da postoji, i kad su u njemu same nule. Pravilo „nule ne zauzimaju mesto u fajlu“ dakle važi za ono što sme da se menja. Ovo je ponašanje izdanja 1.91.1 na Linux-u, a ne obećanje jezika.</p>`],
      ["Šta kaže alat size", `<pre><code>            text    data      bss
zeros     366916   16880  8391800
read_only 8755396   16880     3320</code></pre><p>Osam miliona je prešlo iz treće kolone u prvu. Kolona ${code("text")} uz naredbe broji i ${code(".rodata")}. Test: <code>read_only_zeros_take_all_of_it</code>.</p>`],
      ["Čemu black_box", `<p>Prevodilac zna da su u nizu same nule. Sa <code>-O</code> bi ${code("ROOM[n]")} zamenio nulom, pa niz niko ne bi čitao i nestao bi iz programa. ${code("black_box")} mu to znanje sakrije. Isti test proverava i oblik bez njega: tada je fajl opet mali.</p>`],
      ["Jedan bajt koji nije nula", `<p>I niz koji sme da se menja ode ceo u fajl čim mu bilo koji bajt na početku nije nula: tada je u ${code(".data")}, svih 8 MiB. Fajl ne ume da zapiše „jedna jedinica i ostalo nule“. Test: <code>one_byte_brings_the_whole_array</code>. Lek je da se početna vrednost upiše kad program krene, a niz ostane pun nula.</p>`],
      ["Gde se ovo stvarno sretne", `<p>Kod velikih tabela izračunatih pri prevođenju i kod ${code("include_bytes!")}: šta god da se tako ugradi, fajl poraste za toliko. To je i cilj, kad program treba da radi bez dodatnih fajlova.</p>`],
    ],
  }, 230, COLS, () => [["ROOM u fajlu", "8 MiB", "8 MiB", "8 MiB", "8 MiB"], ["ROOM u memoriji", "8 MiB", "8 MiB", "8 MiB", "8 MiB"], ["ceo fajl", _, _, "oko 12 MB", "oko 12 MB"]], ({ n }) => {
    const r = (lit, o) => room(".rodata: ROOM, 8.388.608 bajtova", { cells: Array(8).fill(0), lit }, o), value = (o) => v("value", 0, o), file = (o) => v("file", "oko 12 MB", { size: 8, ...o });
    return [
      { at: 0, stack: [run()], heap: r({}, ON), hl: ["static ROOM: [u8; SIZE] = [0; SIZE];"], say: `Na slici se u odnosu na prethodni program promenilo samo ime dela: umesto ${code(".bss")} piše ${code(".rodata")}. Tip ${code("u8")} ne dozvoljava izmenu kroz ${code("static")}.` },
      { at: 1, stack: [run(value(ON))], heap: r({ [n]: "active" }), hl: ["let value = black_box(&ROOM)[n];"], say: `Čita se mesto ${code(n)}. Nula je, kao i sve ostale, ali ova je stigla sa diska.` },
      { at: 1, stack: [run(value(), path(ON))], heap: r(), hl: [PATH], say: `Isto pitanje kao malopre: gde je fajl.` },
      { at: 2, stack: [run(value(), file(ON))], heap: r(), hl: [LEN], say: `Fajl sada ima oko 12 miliona bajtova: ona 4 od ranije, i 8 miliona nula.` },
      { at: 3, stack: [run(value(), file(), v("fits", true, OK))], heap: r(), hl: [CMP], say: `Veći je od niza, pa niz može da bude unutra. Da zaista jeste, potvrđuju ${code("nm")} i ${code("size")}.` },
      { at: 3, stack: [], heap: r(), hl: [STRING], answer: "0, ROOM u fajlu: true", say: `U memoriji su dva programa ista. Na disku, i pri svakom preuzimanju, ovaj nosi osam miliona bajtova u kojima ne piše ništa.` },
    ];
  });

  // ---------- 5. neupotrebljeno ----------
  const USED = "ovo neko cita";
  const unused = onDisk({
    id: "visak", tab: "5. Šta ostane napolju", name: "Šta ostane napolju", file: "unused", number: true, title: "Dva teksta u kodu, a jedan u fajlu",
    lead: "<code>USED</code> i <code>SPARE</code> su napisani na isti način, jedan ispod drugog. Samo se prvi negde koristi. Program u svom fajlu potraži oba.",
    pro: "Ono što se ne koristi ne povećava program", con: "Iz izvora se ne vidi šta je na kraju ostalo",
    article: [
      ["Zašto SPARE nije u fajlu", `<p>${code("const")} nije mesto u memoriji, nego vrednost koja se upiše tamo gde je pomenuta. ${code("SPARE")} niko ne pominje, pa nema gde da se upiše. Isto važi i za funkcije: test <code>what_nobody_uses_is_left_out</code> doda funkciju ${code("never_called")} i proveri da je ${code("nm")} ne nalazi.</p>`],
      ["Zašto se traži unazad", `<p>Kad bi u programu pisalo <code>"ovo niko ne cita"</code> kao ono što se traži, taj tekst bi zbog toga i bio u fajlu, i uvek bi bio nađen. Zato je u kodu napisan otpozadi, a okrene se tek dok program radi.</p>`],
      ["Zašto i ovde black_box", `<p>Bez njega sa <code>-O</code> oba odgovora mogu da se promene. Prevodilac je jednom okretanje teksta uradio unapred, pa je ${code("SPARE")} ipak završio u fajlu. Drugi put je umesto celog teksta ${code("USED")} upisao samo slovo koje treba, i tekst je nestao. Oba slučaja su se desila dok je ova stranica pravljena.</p>`],
      ["Od čega je onda mali program velik", `<p>${code('println!("Hello, world!")')} daje fajl od 3,9 miliona bajtova. Najviše zauzimaju podaci za traženje grešaka, delovi čija imena počinju sa ${code(".debug")}. Sa <code>-C strip=symbols</code> ostane 364 hiljade. U ${code("Cargo.toml")} je to <code>strip = true</code> u odeljku <code>[profile.release]</code>. Test: <code>most_of_the_file_is_not_the_program</code>.</p>`],
      ["Šta nije nacrtano", `<p>Kopija fajla na heap-u i dva okrenuta teksta. Prva je ista kao u prvom programu, a drugi nestanu čim se pretraga završi.</p>`],
    ],
  }, 250, ["pokrenut", "letter", "file", "USED", "SPARE", "zbir"], () => [["USED u fajlu", _, _, _, "nađen", "nađen", "nađen"], ["SPARE u fajlu", _, _, _, _, "nije tu", "nije tu"]], ({ n }) => {
    const heap = (o, w) => [{ id: "u", static: true, title: ".rodata: USED", cells: letters(USED), ...o }, { id: "w", static: true, title: ".rodata: traži se, napisano unazad", text: "atic oken ovo, atic en okin ovo", ...w }];
    const letter = (o) => v("letter", `${USED.charCodeAt(n)}`, { size: 1, ...o }), file = (o) => v("file", "kopija fajla", { size: 24, ...o }), wanted = (o) => v("wanted", "dva pogleda", { size: 32, ...o }), found = (o, t) => v("found", t, { size: 2, ...o });
    return [
      { at: 0, stack: [run()], heap: heap(), hl: ['pub const SPARE: &str = "ovo niko ne cita";'], say: `U izvoru su dve konstante, a na slici je samo jedna. ${code("SPARE")} nije zaboravljen na crtežu: nema ga ni u memoriji.` },
      { at: 1, stack: [run(letter(ON))], heap: heap({ on: { [n]: "active" } }), hl: ["let letter = black_box(USED).as_bytes()[n];"], say: `Zbog ovog reda ${code("USED")} mora da postoji. Bajt na mestu ${code(n)} je ${code(USED.charCodeAt(n))}${USED[n] === " " ? ", razmak" : `, slovo ${code(USED[n])}`}.` },
      { at: 2, stack: [run(letter(), file(ON))], heap: heap(), hl: ["let file = std::fs::read(path).unwrap();"], say: `Program opet pročita sam sebe.` },
      { at: 2, stack: [run(letter(), file(), wanted(ON))], heap: heap({}, ON), hl: ['let wanted = black_box(["atic oken ovo", "atic en okin ovo"]);'], say: `Oba teksta su ovde napisana otpozadi. Inače bi baš ovaj red uneo ${code("SPARE")} u fajl, i pretraga bi našla samu sebe.` },
      { at: 3, stack: [run(letter(), file(), wanted(), found(ON, "true, …"))], heap: heap({ on: span(USED.length) }), hl: ["let found = wanted.map(|text| is_in(&file, text));"], say: `Prvi se okrene i potraži. Nađen je, u delu ${code(".rodata")}.` },
      { at: 4, stack: [run(letter(), file(), wanted(), found(ON, "true, false"))], heap: heap(), hl: ["file.windows(text.len()).any(|part| part == text)"], say: `Drugi se traži od početka do kraja fajla, i nema ga. Prevodilac nije upisao ono što niko ne koristi.` },
      { at: 5, stack: [], heap: heap(), hl: ["found.iter().filter(|x| **x).count()"], answer: "1", say: `Od dva teksta iz izvora, u programu je jedan.` },
    ];
  });

  LC.start({
    title: "What is in the executable", group: "Static", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Šta od koda, tekstova i static promenljivih stoji u izvršnom fajlu, a šta se pojavi tek u memoriji; i zašto osam miliona nula nekad ne zauzima ništa.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Šest", values: { n: "6" } }, { label: "Jedan", values: { n: "1" } }],
      parse({ n }) {
        if (!/^\s*[1-6]\s*$/.test(n)) throw new Error("Broj od 1 do 6.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 6) }),
      valid: ({ n }, answer, { id }) => answer === { tekst: `${TEXT.slice(0, n + 4)}: true`, pocetna: "7", nule: "0, ROOM u fajlu: false", "samo-citanje": "0, ROOM u fajlu: true", visak: "1" }[id],
    },
    scenes: [literal, initial, zeros, readOnly, unused],
    compare: {
      tab: "Pravila", verdictTitle: "U fajlu je ono što se ne može napraviti pri pokretanju",
      verdict: () => `<p>Naredbe, tekstovi i početne vrednosti moraju da stignu sa diska. Nule koje smeju da se menjaju ne moraju: dovoljno je zapisati koliko ih je.</p>
        <table><thead><tr><th>deo</th><th>šta je u njemu</th><th>u fajlu</th><th>sme da se menja</th></tr></thead><tbody>
        <tr><td>${code(".text")}</td><td>prevedene funkcije</td><td>da</td><td>ne</td></tr>
        <tr><td>${code(".rodata")}</td><td>slova iz navodnika, ${code("static LIMIT: u32 = 5")}, i niz nula koji se samo čita</td><td>da</td><td>ne</td></tr>
        <tr><td>${code(".data")}</td><td>${code("AtomicU32::new(7)")}, ${code("static mut")} koji ne počinje od nule</td><td>da</td><td>da</td></tr>
        <tr><td>${code(".bss")}</td><td>${code("AtomicU32::new(0)")}, ${code("static mut")} pun nula</td><td><b>samo dužina</b></td><td>da</td></tr></tbody></table>
        <p>Pogledano alatima ${code("nm")}, ${code("size")} i ${code("readelf")}, ${code("rustc")} 1.91.1 na x86-64 Linux-u. Drugi sistemi imaju drugačiji oblik fajla i druga imena delova.</p>`,
      article: [
        ["Dva reda koja iznenade", `<table><thead><tr><th>u kodu</th><th>slovo iz nm</th><th>zašto</th></tr></thead><tbody>
          <tr><td>${code('static WORD: &str = "hvala";')}</td><td>${code("d")}</td><td>Slova su u ${code(".rodata")}, ali ${code("WORD")} je adresa i dužina. Prava adresa se zna tek kad se program smesti u memoriju, pa se tada i upiše. Zato je u posebnom delu, ${code(".data.rel.ro")}, koji se posle toga zaključa.</td></tr>
          <tr><td>${code("static LIST: Mutex<Vec<u32>> = Mutex::new(Vec::new());")}</td><td>${code("d")}</td><td>Vektor je prazan, a ipak nije sav od nula: umesto adrese bloka u njemu stoji broj koji nije nula, jer Rust pokazivač u ${code("Vec")}-u nikad ne sme da bude nula.</td></tr></tbody></table>
          <p>Test: <code>where_each_kind_goes</code>.</p>`],
        ["Šta sme da bude početna vrednost", `<p>Samo ono što prevodilac može da izračuna. Prazan ${code("Vec")} sme, jer ne traži memoriju. ${code("static LIST: Vec<u32> = vec![5];")} ne sme: E0010, jer heap-a pri prevođenju nema. Za takve vrednosti postoji <a href="../../rust_patterns/lazy_lock/index.html">LazyLock</a>, koji ih napravi pri prvoj upotrebi.</p>`],
        ["Kada na ovo treba misliti", `<ul><li>Kad je fajl neočekivano velik: <code>size program</code> kaže da li su krivi podaci ili naredbe, a <code>nm -S --size-sort program</code> ispiše imena po veličini.</li>
          <li>Kad se u program ugrađuje velika tabela: ide cela u fajl, i kad je skoro prazna.</li>
          <li>Kad je u kodu nešto što ne sme svako da pročita.</li></ul>
          <p>Za nekoliko brojača i tekstova razlika između delova nije važna, i ne treba zbog nje menjati kod.</p>`],
        ["const ili static", `<p>${code("static")} je jedno mesto, i zato ga ${code("nm")} nalazi po imenu. ${code("const")} nema mesto: ako je tekst ili niz, njegovi bajtovi se pojave u ${code(".rodata")} tamo gde se koristi, ali bez imena. Zato i izmena kroz ${code("const VALUE: AtomicU32")} menja samo prolaznu kopiju; primer je u ${code("lib.rs")}. Kada vrednost sama dobije stalno mesto, i bez reči ${code("static")}: <a href="../constant_promotion/index.html">Constant promotion</a>.</p>`],
        ["Šta je izostavljeno", `<p>Vrednosti iz ${code("thread_local!")} imaju svoja dva dela, ${code(".tdata")} i ${code(".tbss")}, sa istom podelom na početnu vrednost i nule; vidi <a href="../thread_local_storage/index.html">Thread-local storage</a>. Fajl ima i mnogo delova koji služe učitavanju i traženju grešaka. Koliko pokretanje traje, ovde nije mereno.</p>`],
        ["Povezane stranice", `<ul><li><a href="../static_memory/index.html"><b>Static memory</b></a>: isti prostor iz ugla programa: ko sme da gleda i ko da menja.</li>
          <li><a href="../virtual_memory/index.html"><b>Virtual memory and pages</b></a>: zašto nule ne zauzimaju ni RAM dok se u njih ne upiše.</li>
          <li><a href="../constant_promotion/index.html"><b>Constant promotion</b></a>: kad i ${code("&5")} dobije mesto u programu.</li>
          <li><a href="../large_arrays/index.html"><b>Large arrays and the stack</b></a>: isti niz od više miliona bajtova kao lokalna promenljiva.</li>
          <li><a href="../../concepts/const.html"><b>const</b></a>: kao pojam, sa računanjem pri prevođenju.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/items/static-items.html", "Static items")}, ${doc("reference/items/constant-items.html", "Constant items")}, ${doc("std/hint/fn.black_box.html", "black_box")}, ${doc("std/macro.include_bytes.html", "include_bytes!")}, ${doc("rustc/codegen-options/index.html#strip", "rustc: strip")} i ${doc("error_codes/E0010.html", "E0010")}. Za alate: <code>man nm</code>, <code>man size</code> i <code>man readelf</code>.</p>`],
      ],
    },
  });
})();
