// Aliasing rules: stanja stack-a red po red, a ispod njih šta radi izvor i šta stvarno rade naredbe (LC.lifeline iz shared/lc.js).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, OK = { state: "found" }, BAD = { state: "compare" };
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const link = (page, t) => `<a href="../${page}">${t}</a>`;
  const run = (...vars) => ({ name: "run", vars }), sum = (...vars) => ({ name: "sum", vars }), fill = (...vars) => ({ name: "fill", vars });
  const to = (name, place, o) => v(name, "adresa", { to: `run.${place}`, borrow: true, ...o });
  const START = "pub fn run(n: u32) -> u32 {", LEGEND = "kolona: korak u izvoru, prazno: tu nema naredbe";
  /**
   * Scena sa dva reda ispod crteža: korak u izvoru, i šta u tom trenutku rade naredbe. `at` je kolona, -1 pre poziva.
   * `own`: program se ne pokreće, pa scena nema prikaz „Sa main“.
   */
  const scene = (o, cols, rows, steps, own) => {
    const low = Math.max(...steps({ n: 20 }).flatMap((f) => LC.memory({ heap: [], ...f, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))), mem = low + (o.fails ? 92 : 34);
    const frames = (input) => steps(input).map(({ at, hl, ...f }) => ({ heap: [], count: [0, 0], ...f, hl: [hl].flat(), ...(cols ? { life: { title: "isti korak dvaput", legend: LEGEND, cols, rows: rows(input).map(([name, ...parts]) => ({ name, parts })), at } } : {}) }));
    const draw = (f) => [...LC.memory(f, mem), ...(cols ? LC.lifeline(f.life, mem) : [])];
    return { ...o, height: mem + (cols ? LC.lifeline.height(2) : 0),
      frames: own ? (input) => frames(input).map(({ hl, say, answer, ...m }) => ({ hl, say, answer, mem: m })) : frames, draw: own ? (f) => draw(f.mem) : draw };
  };
  const SRC = "u izvoru", ASM = "prevedeno (-O)", _ = null;
  const FIRST = "let first = *a;", WRITE = "*b += 1;", SECOND = "let second = *a;", TOTAL = "first + second";

  // ---------- 1. jedno čitanje ----------
  const oneRead = scene({
    id: "jedno", tab: "1. Jedno čitanje", name: "Dva &mut", file: "one_read", title: "U izvoru piše dvaput, a čita se jednom",
    lead: "Funkcija pročita <code>*a</code>, upiše nešto u <code>*b</code>, pa opet pročita <code>*a</code>. Prevodilac drugo čitanje izbaci. Sme, jer mu potpis kaže da upis u <code>b</code> nije mogao da promeni <code>a</code>.",
    pro: "Jedan pristup memoriji manje, a rezultat je isti", con: "Oslanja se na obećanje iz potpisa, i ne proverava ga",
    article: [
      ["Šta potpis obećava", `<p>${code("a: &mut u32")} ne znači samo „ovde sme da se piše“. Znači i: dok ovaj pogled traje, do tog broja se dolazi <b>samo</b> preko njega. Dva pogleda na isto mesto se na engleskom zovu <i>aliasing</i>, pa otuda ime. Kad su ${code("a")} i ${code("b")} oba ${code("&mut")}, mesta su sigurno različita.</p>`],
      ["Šta piše u asembleru", `<p>Prevedeno sa <code>rustc -O</code>, izdanje 1.91.1, za x86-64 Linux, cela funkcija ${code("sum")}:</p><pre><code>incl (%rsi)          // *b += 1
movl (%rdi), %eax    // jedino čitanje *a
addl %eax, %eax      // first + second
retq</code></pre><p>Test <code>exclusive_borrows_are_read_once</code> pri svakoj proveri prevede program i poredi baš ove redove.</p>`],
      ["Čitanje je i premešteno", `<p>Prvo čitanje u izvoru stoji pre upisa, a u programu je posle njega. Iz istog razloga: ako upis u ${code("b")} ne može da dodirne ${code("a")}, svejedno je da li se ${code("a")} čita pre ili posle. Od dva čitanja je ostalo jedno, i to tamo gde je prevodiocu odgovaralo.</p>`],
      ["Bez -O su tu oba čitanja", `<p>Program bez optimizacije čita dvaput, i to redom iz izvora (test <code>without_optimization_nothing_is_merged</code>). Zato se pogrešno obećanje, o kome je peti tab, u takvom programu često i ne primeti.</p>`],
      ["Zašto #[inline(never)]", `<p>Da bi se funkcija videla sama. Kad se ugradi u ${code("run")}, prevodilac vidi i obe promenljive, pa mu potpis nije ni potreban. Obećanje vredi najviše tamo gde se pozivalac ne vidi.</p>`],
    ],
  }, ["1. čitanje", "*b += 1", "2. čitanje", "zbir"], ({ n }) => [[SRC, `čita ${n}`, "piše 6", `čita ${n}`, `zbir ${2 * n}`], [ASM, _, "piše 6", `čita ${n}`, `zbir ${2 * n}`]], ({ n }) => {
    const price = (o) => v("price", n, o), stock = (k, o) => v("stock", k, o), A = to("a", "price"), B = to("b", "stock"), f1 = v("first", n), SIG = "pub fn sum(a: &mut u32, b: &mut u32) -> u32 {";
    return [
      { at: -1, stack: [run()], hl: START, say: `Cena i zaliha su dva broja. Funkcija ${code("sum")} će cenu pročitati dvaput, a između ta dva čitanja promeniti zalihu.` },
      { at: -1, stack: [run(price(ON))], hl: "let mut price = n;", say: `Cena je ${code(n)}.` },
      { at: -1, stack: [run(price(), stock(5, ON))], hl: "let mut stock = 5;", say: `Zaliha je na svom, drugom mestu.` },
      { at: -1, stack: [run(price(), stock(5)), sum({ ...A, ...ON }, { ...B, ...ON })], hl: SIG, say: `Dva pogleda za izmenu, na dva različita broja. Funkcija ne vidi odakle su došli. Zna samo ono što piše u potpisu, a tu piše ${code("&mut")} dvaput.` },
      { at: 0, stack: [run(price(), stock(5)), sum(A, B, v("first", n, ON))], hl: FIRST, say: `Po izvoru se ovde čita cena. U drugom redu tabele je prazno: u prevedenom programu ova naredba <b>ne postoji</b>.` },
      { at: 1, stack: [run(price(), stock(6, ON)), sum(A, B, f1)], hl: WRITE, say: `Zaliha postaje 6. Ovaj upis postoji i u izvoru i u programu. Pitanje je samo: da li je time mogla da se promeni cena?` },
      { at: 2, stack: [run(price(), stock(6)), sum(A, B, f1, v("second", n, ON))], hl: SECOND, say: `Nije mogla, kaže potpis. Zato se cena čita jednom, tek sada, i taj broj važi i za ${code("first")} i za ${code("second")}.` },
      { at: 3, stack: [run(price(OK), stock(6)), sum(A, B, f1, v("second", n))], hl: TOTAL, say: `Zbir dva jednaka broja je udvajanje jednog. Izvor i program daju isto: ${code(2 * n)}.` },
      { at: 3, stack: [], hl: START, answer: String(2 * n), say: `Rezultat je ${code(2 * n)}. Uštedi se jedno čitanje, a razlika se spolja ne vidi. Tako mora i da bude, dok god je obećanje tačno.` },
    ];
  });

  // ---------- 2. izgubljen upis ----------
  const lostWrite = scene({
    id: "upis", tab: "2. Upis koji nestane", name: "&mut i &", file: "lost_write", title: "Nula se nikad ne upiše",
    lead: "Zbir se prvo postavi na nulu, pa mu se doda stavka. Između ta dva reda se čita <code>*item</code>. Ako to nije isto mesto, nulu niko nije mogao da vidi, pa ne mora ni da se upiše.",
    pro: "Kod sme da se piše čitljivo, a suvišan upis nestane sam", con: "Ko bi gledao sa strane, nulu ne bi video ni u jednom trenutku",
    article: [
      ["Šta piše u asembleru", `<pre><code>movl (%rsi), %eax    // čita *item
movl %eax, (%rdi)    // piše *sum
retq</code></pre><p>Ni nule ni sabiranja. Test <code>the_first_write_is_gone</code> prevede i isti posao napisan sa ${code("*mut u32")} i ${code("*const u32")}: tamo je prva naredba upis nule, jer bi ${code("item")} mogao da bude baš to mesto.</p>`],
      ["Dva obećanja, jedno pored drugog", `<p>${code("sum: &mut u32")} kaže da ga niko drugi ne gleda. ${code("item: &u32")} kaže da se taj broj ne menja dok funkcija traje. Za ovu izmenu je dovoljno i jedno od njih, jer isti broj ne može da bude i jedno i drugo.</p>`],
      ["Kad bi mesto bilo isto", `<p>Poziv ${code("fill(&mut price, &price)")} bi po izvoru dao 0: cena se prvo obriše, pa se obrisana doda na nulu. Prevedena funkcija bi cenu ostavila kakva je bila. Dva različita odgovora, i zato takav poziv ne postoji: ${code("E0502")}. To je primer u <code>lib.rs</code>.</p>`],
      ["Primer iz Rustonomicon-a", `<p>Isti zaključak, na malo dužoj funkciji sa dva uslova, objašnjava poglavlje ${doc("nomicon/aliasing.html", "Aliasing")}. Tu je i razlog u jednoj rečenici: jedino što sprečava da se čitanje premesti jeste upis u isto mesto.</p>`],
    ],
  }, ["*sum = 0", "čita *item", "sabira", "upis"], ({ n }) => [[SRC, "piše 0", `čita ${n}`, `0 + ${n}`, `piše ${n}`], [ASM, _, `čita ${n}`, _, `piše ${n}`]], ({ n }) => {
    const price = (o) => v("price", n, o), total = (k, o) => v("total", k, o), S = to("sum", "total"), I = to("item", "price"), ADD = "*sum += *item;";
    return [
      { at: -1, stack: [run()], hl: START, say: `Ovog puta je jedan pogled za izmenu, a drugi samo za čitanje.` },
      { at: -1, stack: [run(price(ON), total(99, ON))], hl: ["let price = n;", "let mut total = 99;"], say: `U zbiru je ostalo 99 od nekog ranijeg posla. Zato funkcija prvo upisuje nulu.` },
      { at: -1, stack: [run(price(), total(99)), fill({ ...S, ...ON }, { ...I, ...ON })], hl: "pub fn fill(sum: &mut u32, item: &u32) {", say: `${code("sum")} sme da se menja, a ${code("item")} ne. Ako prevodilac veruje potpisu, to su dva različita mesta.` },
      { at: 0, stack: [run(price(), total(0, ON)), fill(S, I)], hl: "*sum = 0;", say: `Po izvoru je zbir sada 0, i tako je nacrtano. Prevedeni program u ovom trenutku ne radi <b>ništa</b>: u memoriji bi još stajalo 99.` },
      { at: 1, stack: [run(price(ON), total(0)), fill(S, I)], hl: ADD, say: `Čita se stavka, ${code(n)}. Ovo je jedino mesto na kome bi neko mogao da pročita nulu, a potpis kaže da se ovde čita nešto drugo.` },
      { at: 2, stack: [run(price(), total(0)), fill(S, I)], hl: ADD, say: `Nula plus ${code(n)} je ${code(n)}, bez obzira na to koliki je ${code("n")}. Ni sabiranje ne mora da se uradi.` },
      { at: 3, stack: [run(price(), total(n, OK)), fill(S, I)], hl: ADD, say: `Upis je jedan. Ono 99 je prepisano pravo konačnim brojem.` },
      { at: 3, stack: [], hl: START, answer: String(n), say: `Rezultat je ${code(n)}. Izvor je imao dva upisa u zbir, a program jedan, i niko ne može da primeti razliku.` },
    ];
  });

  // ---------- 3. sirove adrese ----------
  const RAW1 = "let first = unsafe { *a };", RAW2 = "unsafe { *b += 1 };", RAW3 = "let second = unsafe { *a };";
  const twice = (n) => [[SRC, `čita ${n}`, `piše ${n + 1}`, `čita ${n + 1}`, `zbir ${2 * n + 1}`], [ASM, `čita ${n}`, `piše ${n + 1}`, `čita ${n + 1}`, `zbir ${2 * n + 1}`]];
  const raw = scene({
    id: "sirove", tab: "3. Sirove adrese", name: "Dva *mut", file: "raw", title: "Bez obećanja nema ni prečice",
    lead: "Ista funkcija, sa <code>*mut u32</code> umesto <code>&amp;mut u32</code>. Obe adrese vode do iste cene. To je ovde dozvoljeno, i prevodilac zato čita dvaput.",
    pro: "Ispravno i kad obe adrese vode na isto mesto", con: "Prevodilac ne sme ništa da izbaci, a za ispravnost adresa odgovara programer",
    article: [
      ["Šta piše u asembleru", `<pre><code>movl (%rdi), %eax    // prvo čitanje
incl (%rsi)          // upis
addl (%rdi), %eax    // drugo čitanje, i sabiranje
retq</code></pre><p>Sve je ostalo, i to redom iz izvora (test <code>raw_and_cell_are_read_twice</code>). Kad se predaju dve <b>različite</b> adrese, rezultat je kao u prvom programu; i to je u testu.</p>`],
      ["Zašto je ovaj unsafe ispravan", `<p>Obe adrese su nastale iz jednog ${code("&raw mut price")}, promenljiva živi do kraja funkcije, i dok ${code("sum")} radi, ne postoji nijedan pogled na nju. Nema koga da slaže. Šta sve ${code("unsafe")} ovde traži, piše iznad funkcije, u odeljku ${code("# Safety")}.</p>`],
      ["Tip na koji adresa pokazuje ne menja ništa", `<p>U jeziku C prevodilac sme da računa da ${code("int*")} i ${code("float*")} ne vode na isto mesto. Ovde to nije slučaj: i funkcija koja prima ${code("*mut u32")} i ${code("*mut f32")} čita ${code("a")} dvaput (test <code>the_table_of_kinds</code>). Obećanje nosi ${code("&mut")}, a ne tip broja.</p>`],
      ["Cena", `<p>Jedno čitanje više. Koliko to vredi u stvarnom programu, ovde nije mereno. Sirove adrese se ionako ne biraju zbog brzine, nego kad se veza među podacima ne može izraziti pozajmicama. O njima: ${link("raw_pointers/index.html", "Raw pointers")}.</p>`],
    ],
  }, ["1. čitanje", "*b += 1", "2. čitanje", "zbir"], ({ n }) => twice(n), ({ n }) => {
    const price = (k, o) => v("price", k, o), P = to("p", "price"), A = to("a", "price"), B = to("b", "price"), f1 = v("first", n);
    return [
      { at: -1, stack: [run()], hl: START, say: `Sada namerno: oba argumenta će voditi do <b>istog</b> broja.` },
      { at: -1, stack: [run(price(n, ON))], hl: "let mut price = n;", say: `Cena je ${code(n)}, i drugog broja nema.` },
      { at: -1, stack: [run(price(n), { ...P, ...ON })], hl: "let p = &raw mut price;", say: `${code("&raw mut")} daje samo adresu. Pogled usput ne nastaje, pa nikome ništa nije obećano.` },
      { at: -1, stack: [run(price(n), P), sum({ ...A, ...ON }, { ...B, ...ON })], hl: "pub unsafe fn sum(a: *mut u32, b: *mut u32) -> u32 {", say: `Ista adresa je predata dvaput. Prevodilac u potpisu vidi ${code("*mut")}, i zna da ovako nešto sme da se desi.` },
      { at: 0, stack: [run(price(n), P), sum(A, B, v("first", n, ON))], hl: RAW1, say: `Prvo čitanje: ${code(n)}. Ovog puta postoji i u programu, i ne sme da se pomeri iza upisa.` },
      { at: 1, stack: [run(price(n + 1, ON), P), sum(A, B, f1)], hl: RAW2, say: `Upis kroz ${code("b")} je promenio cenu, dakle i ono na šta gleda ${code("a")}.` },
      { at: 2, stack: [run(price(n + 1), P), sum(A, B, f1, v("second", n + 1, ON))], hl: RAW3, say: `Cena se čita ponovo, i dobija se novi broj, ${code(n + 1)}. Da je drugo čitanje izbačeno, ovo bi se propustilo.` },
      { at: 3, stack: [run(price(n + 1), P), sum(A, B, f1, v("second", n + 1))], hl: TOTAL, say: `${code(n)} i ${code(n + 1)} zajedno su ${code(2 * n + 1)}.` },
      { at: 3, stack: [], hl: START, answer: String(2 * n + 1), say: `Rezultat je ${code(2 * n + 1)}, isto što se čita iz izvora. Dve adrese istog mesta same po sebi nisu problem. Problem je kad neko obeća da ih nema.` },
    ];
  });

  // ---------- 4. E0499 ----------
  const ERR = "E0499: drugi &mut na price, a prvi još traje";
  const refused = scene({
    id: "greska", tab: "4. E0499", name: "Isti &mut dvaput", file: "same_twice", fails: "E0499", title: "Obećanje se proverava na mestu poziva",
    lead: "Funkcija iz prvog programa, pozvana sa istom cenom dvaput. Sama funkcija je ispravna. Greška je kod onoga ko je zove, i tu je prevodilac i prijavi.",
    pro: "Funkcija sme da veruje potpisu, jer svaki poziv prolazi proveru", con: "Odbija se i poziv koji bi, bez optimizacije, dao očekivan broj",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`price\` as mutable more than once at a time</code>. Pokaže prvi pogled, drugi, i sam poziv: <code>first borrow later used by call</code>. Prvi dakle mora da traje bar dok se drugi ne napravi, jer oba ulaze u istu funkciju.</p>`],
      ["Dve strane istog pravila", `<p>Ovo pravilo se obično uči kao zabrana: ne može dva ${code("&mut")}. Iz funkcije se vidi čemu služi. Pozivaocu je zabranjeno da napravi dva, i <b>zato</b> funkcija sme da izbaci čitanje. Zabrana na jednoj strani je sloboda na drugoj.</p>`],
      ["Isto važi za & i &mut", `<p>${code("fill(&mut price, &price)")} iz drugog programa daje ${code("E0502")}. Dva ${code("&")} su u redu: kroz njih niko ne piše, pa nema ni čitanja koje bi zastarelo.</p>`],
      ["Šta umesto toga", `<ul><li><b>Predaj vrednost</b> tamo gde se samo čita: ${code("price")} je ${code("Copy")}, pa kopija ne traži pogled.</li>
        <li><b>Napiši jedan parametar</b>, ako funkcija ionako radi sa jednim brojem.</li>
        <li><b>Podeli na delove</b>, kad su mesta stvarno različita, a prevodilac to ne vidi: ${link("mutable_slices/index.html", "Mutable sub-slices")}.</li>
        <li><b>Dozvoli deljenje u tipu</b>: ${code("Cell")}, u šestom tabu.</li></ul>`],
    ],
  }, null, null, ({ n }) => {
    const price = (k, o) => v("price", k, o), one = (o) => to("prvi &mut", "price", o), two = (o) => to("drugi &mut", "price", { bad: true, ...o }), CALL = "sum(&mut price, &mut price)";
    const A = to("a", "price"), B = to("b", "price", { bad: true });
    return [
      { stack: [run()], hl: START, say: `Ista funkcija kao u prvom programu, a drugog broja sada nema.` },
      { stack: [run(price(n, ON))], hl: "let mut price = n;", say: `Cena je ${code(n)}.` },
      { stack: [run(price(n), one(ON))], hl: CALL, say: `Argumenti se prave redom. Prvi pogled je u redu: ${code("price")} do sada niko nije gledao.` },
      { stack: [run(price(n), one(), two(BAD))], error: ERR, hl: CALL, say: `Kod drugog prevodilac staje. Prvi pogled je potreban za poziv, dakle još traje, a on obećava da drugog nema.` },
      { stack: [run(price(n)), sum(A, B)], error: ERR, hl: "pub fn sum(a: &mut u32, b: &mut u32) -> u32 {", say: `Da se prevede, funkcija bi dobila dva pogleda na isto mesto, a njeno telo se prevodi pod pretpostavkom da su mesta različita.` },
      { stack: [run(price(n + 1, BAD)), sum(A, B, v("first", n))], error: ERR, answer: "ne prevodi se: E0499", hl: WRITE, say: `Ovaj upis bi promenio i ono što ${code("a")} čita. Funkcija to ne bi primetila, i zato greška mora da se nađe pre nje, kod poziva.` },
    ];
  });

  // ---------- 5. prevara ----------
  const tricked = scene({
    id: "prevara", tab: "5. Prevara", name: "Dva &mut iz adrese", file: "tricked", title: "unsafe utiša proveru, a pretpostavka ostane",
    lead: "Isti poziv, ali su oba pogleda napravljena od sirove adrese. Prevodi se bez ijedne reči. Program ima <b>nedefinisano ponašanje</b>, pa se ovde ne pokreće: pročitane su samo njegove naredbe.",
    pro: "Pokazuje šta tačno provera pozajmica čuva", con: "Nema ispravnog odgovora, a nema ni poruke",
    article: [
      ["Funkcija je ista kao u prvom programu", `<p>Slovo po slovo, pa su i naredbe iste: upis, <b>jedno</b> čitanje, udvajanje (test <code>the_tricked_function_is_the_same</code>). Funkcija ne zna ko je zove, i ne može da se prilagodi lažnom obećanju.</p>`],
      ["Odakle dva različita zbira", `<p>Kad se naredbe rukom prate sa istom adresom u oba registra, cena se prvo uveća, pa se uvećana pročita i udvoji. Za cenu 20 to je 42. Iz izvora se čita 20 i 21, dakle 41. Nijedno nije „pravi“ odgovor: jezik za ovaj program ne propisuje nikakav, i drugo izdanje prevodioca sme da napravi nešto treće.</p>`],
      ["Šta kaže dokumentacija", `<p>Rust Reference u spisku nedefinisanog ponašanja traži da mesto na koje vodi ${code("&mut T")}, dok je pogled živ, ne čita i ne piše nijedan pokazivač koji nije nastao od njega, i da na njega ne pokazuje nijedan drugi pogled. Pogled predat funkciji je živ bar dok ona traje. Isti odeljak kaže i da tačna pravila <b>još nisu utvrđena</b> („The exact aliasing rules are not determined yet“), pa ono što je sporno treba izbegavati, a ne tumačiti u svoju korist: ${doc("reference/behavior-considered-undefined.html#r-undefined.alias", "Behavior considered undefined")}.</p>`],
      ["Zašto proba ovo ne nađe", `<p>Bez <code>-O</code> su u programu oba čitanja, redom iz izvora. Greška se zato krije u izdanju koje se probaju, a pojavi u onom koje se isporučuje. I obrnuto: kad se funkcija ugradi u pozivaoca, ishod može opet da bude drugačiji.</p>`],
      ["Kako to napisati ispravno", `<p>Kad mesta <b>smeju</b> da budu ista, neka to piše u potpisu: ${code("*mut")} kao u trećem programu, ili ${code("&Cell")} kao u sledećem. Kad <b>ne smeju</b>, a pogledi se prave od adresa, to mora da se proveri pre nego što nastanu. Gde ta provera stoji: <a href="../../rust_patterns/safe_unsafe/index.html">Safe wrapper around unsafe</a>.</p>`],
    ],
  }, ["1. čitanje", "*b += 1", "2. čitanje", "zbir"], ({ n }) => [[SRC, `čita ${n}`, `piše ${n + 1}`, `čita ${n + 1}`, `zbir ${2 * n + 1}`], [ASM, _, `piše ${n + 1}`, `čita ${n + 1}`, `zbir ${2 * n + 2}`]], ({ n }) => {
    const price = (k, o) => v("price", k, o), P = to("p", "price"), A = to("a", "price", { bad: true }), B = to("b", "price", { bad: true }), f1 = v("first", n);
    return [
      { at: -1, stack: [run(price(n, ON))], hl: "let mut price = n;", say: `Opet samo jedna cena, ${code(n)}. Slika ispod prati izvor, a šta rade naredbe, piše u drugom redu tabele.` },
      { at: -1, stack: [run(price(n), { ...P, ...ON })], hl: "let p = &raw mut price;", say: `Sirova adresa, kao u trećem programu. Do ovde je sve ispravno.` },
      { at: -1, stack: [run(price(n), P), sum({ ...A, ...BAD }, { ...B, ...BAD })], hl: "unsafe { sum(&mut *p, &mut *p) }", say: `Ovde nastaje šteta, <b>pre</b> ijednog čitanja. Od iste adrese su napravljena dva pogleda ${code("&mut")}. Oba tvrde da su jedina. Prevodilac ne prati odakle je adresa, pa ćuti.` },
      { at: 0, stack: [run(price(n), P), sum(A, B, v("first", n, ON))], hl: FIRST, say: `Po izvoru je ${code("first")} sada ${code(n)}. Naredbe za to nema: i ovde je čitanje odloženo, jer potpis kaže da sme.` },
      { at: 1, stack: [run(price(n + 1, BAD), P), sum(A, B, f1)], hl: WRITE, say: `Upis kroz ${code("b")} menja cenu na ${code(n + 1)}. U memoriji stare vrednosti više nema, a program je nije ni pročitao.` },
      { at: 2, stack: [run(price(n + 1), P), sum(A, B, f1, v("second", n + 1, ON))], hl: SECOND, say: `Jedino čitanje. Dobija se ${code(n + 1)}, i taj broj se koristi i kao ${code("first")} i kao ${code("second")}.` },
      { at: 3, stack: [run(price(n + 1), P), sum(A, B, f1, v("second", n + 1))], hl: TOTAL, answer: "nije određeno", say: `Iz izvora se čita ${code(2 * n + 1)}, a iz naredbi ${code(2 * n + 2)}. Nijedan broj nije greška prevodioca. Obećanje je prekršeno, pa rezultat <b>nije određen</b>.` },
    ];
  }, true);

  // ---------- 6. Cell ----------
  const cells = scene({
    id: "cell", tab: "6. Cell", name: "Dva &Cell", file: "cells", title: "Deljenje piše u tipu, pa prevodilac pita ponovo",
    lead: "Ista cena dvaput, bez <code>unsafe</code>. <code>&amp;Cell&lt;u32&gt;</code> kaže: gledam broj koji i drugi smeju da promene. Naredbe su iste kao kod sirovih adresa, a poziv prolazi proveru.",
    pro: "Isto mesto sme da se preda dvaput, i to bez unsafe", con: "Prevodilac gubi pretpostavku i kad su mesta u stvari različita",
    article: [
      ["Kako Cell skida obećanje", `<p>Unutra je ${code("UnsafeCell")}, jedini tip za koji ${code("&")} ne znači „ovo se ne menja“. Dokumentacija kaže da on izlazi iz tog jemstva („opts-out of the immutability guarantee“). Na njemu počivaju i ${code("RefCell")}, ${code("Mutex")} i atomski brojevi.</p>`],
      ["Šta piše u asembleru", `<p>Iste četiri naredbe kao u trećem programu: čitanje, upis, čitanje sa sabiranjem, povratak. ${code("get")} i ${code("set")} su nestali, ugrađeni su. Test: <code>raw_and_cell_are_read_twice</code>.</p>`],
      ["Šta Cell ne daje", `<p>Ne daje pogled na broj iznutra, nego samo kopiju ili zamenu. Da daje ${code("&mut u32")}, opet bi moglo da ih bude dva. Kako rade ${code("get")}, ${code("set")} i ${code("take")}, i zašto je tako: ${link("cell_types/index.html", "Cell and OnceCell")}.</p>`],
      ["Važi samo za &Cell", `<p>${code("&mut Cell<u32>")} je i dalje običan ${code("&mut")}, sa punim obećanjem da je jedini. Dokumentacija to posebno naglašava: dva ${code("&mut UnsafeCell")} na isto mesto su nedefinisano ponašanje kao i svaka druga dva ${code("&mut")}.</p>`],
    ],
  }, ["1. čitanje", "*b += 1", "2. čitanje", "zbir"], ({ n }) => twice(n), ({ n }) => {
    const price = (k, o) => v("price", k, { type: "Cell", ...o }), A = to("a", "price"), B = to("b", "price"), f1 = v("first", n);
    return [
      { at: -1, stack: [run()], hl: START, say: `Isti zahtev kao u četvrtom programu: jedan broj, predat dvaput.` },
      { at: -1, stack: [run(price(n, ON))], hl: "let price = Cell::new(n);", say: `Cena je u ${code("Cell")}. U memoriji je i dalje običan broj; razlika je samo u tipu.` },
      { at: -1, stack: [run(price(n)), sum({ ...A, ...ON }, { ...B, ...ON })], hl: "sum(&price, &price)", say: `Dva obična deljena pogleda na isto mesto. To je dozvoljeno, pa nema ni greške ni ${code("unsafe")}.` },
      { at: 0, stack: [run(price(n)), sum(A, B, v("first", n, ON))], hl: "let first = a.get();", say: `${code("get")} prepiše broj: ${code(n)}. Čitanje postoji i u programu.` },
      { at: 1, stack: [run(price(n + 1, ON)), sum(A, B, f1)], hl: "b.set(b.get() + 1);", say: `Kroz ${code("b")} se upisuje ${code(n + 1)}. Prevodilac zna da ${code("a")} možda gleda isto mesto, jer to piše u njegovom tipu.` },
      { at: 2, stack: [run(price(n + 1)), sum(A, B, f1, v("second", n + 1, ON))], hl: "let second = a.get();", say: `Zato čita ponovo, i dobija novi broj.` },
      { at: 3, stack: [run(price(n + 1)), sum(A, B, f1, v("second", n + 1))], hl: TOTAL, say: `Izvor i naredbe se slažu: ${code(2 * n + 1)}.` },
      { at: 3, stack: [], hl: START, answer: String(2 * n + 1), say: `Rezultat je ${code(2 * n + 1)}, u svakom izdanju i na svakom računaru. Od petog programa se razlikuje samo po tome što je deljenje priznato.` },
    ];
  });

  LC.start({
    title: "Aliasing rules", group: "Borrowing", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Šta prevodilac sme da pretpostavi o &mut: dva čitanja postanu jedno, upis nestane. I šta se desi kad unsafe to obećanje prekrši.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "cena, od 1 do 99", size: 4 }],
      presets: [{ label: "Dvadeset", values: { n: "20" } }, { label: "Sedam", values: { n: "7" } }, { label: "Najveća", values: { n: "99" } }],
      parse({ n }) {
        if (!/^\s*[1-9]\d?\s*$/.test(n)) throw new Error("Broj od 1 do 99.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 99) }),
      valid: ({ n }, answer, { id }) => answer === { jedno: String(2 * n), upis: String(n), sirove: String(2 * n + 1), greska: "ne prevodi se: E0499", prevara: "nije određeno", cell: String(2 * n + 1) }[id],
    },
    scenes: [oneRead, lostWrite, raw, refused, tricked, cells],
    compare: {
      tab: "Pravila", verdictTitle: "Tip pogleda je obećanje, a prevodilac ga uzima zdravo za gotovo",
      verdict: () => `<p>Pozajmice nisu samo provera. Ono što one dokažu, prevodilac posle koristi da izbaci i premesti čitanja i upise. Zato je važno šta koji tip obećava:</p>
        <table><thead><tr><th>parametar</th><th>obećava</th><th>isto mesto dvaput</th><th>ko proverava</th></tr></thead><tbody>
        <tr><td>${code("&mut T")}</td><td>dok traje, niko drugi ne čita i ne piše</td><td>ne sme</td><td>prevodilac</td></tr>
        <tr><td>${code("&T")}</td><td>dok traje, vrednost se ne menja</td><td>sme, dok niko ne piše</td><td>prevodilac</td></tr>
        <tr><td>${code("&Cell<T>")}</td><td>da postoji, a drugi smeju da je menjaju</td><td>sme</td><td>prevodilac</td></tr>
        <tr><td>${code("*mut T")}, ${code("*const T")}</td><td>ništa</td><td>sme</td><td>niko</td></tr></tbody></table>
        <p>${code("unsafe")} ne ukida nijedan od prva dva reda. On samo dozvoljava da se napravi pogled koji ih krši, i tada za to odgovara onaj ko ga je napisao.</p>`,
      article: [
        ["Koliko se puta stvarno čita", `<p>Ista funkcija: pročitaj ${code("a")}, uradi nešto, pročitaj ${code("a")}. Brojano u asembleru, <code>rustc -O</code> 1.91.1 za x86-64 Linux; test <code>the_table_of_kinds</code> i ostali.</p>
          <table><thead><tr><th>kako stiže a</th><th>šta je između</th><th>čitanja</th></tr></thead><tbody>
          <tr><td>${code("&mut u32")} ili ${code("&u32")}</td><td>upis kroz ${code("b: &mut u32")}</td><td>1</td></tr>
          <tr><td>${code("&u32")}</td><td>poziv nepoznate funkcije</td><td>1</td></tr>
          <tr><td>${code("Box<u32>")}, po vrednosti</td><td>upis u drugi ${code("Box")}</td><td>1</td></tr>
          <tr><td>${code("&mut Box<u32>")}</td><td>upis kroz ${code("&mut Box<u32>")}</td><td>2</td></tr>
          <tr><td>${code("&Cell<u32>")}</td><td>upis kroz ${code("&Cell")}, ili poziv</td><td>2</td></tr>
          <tr><td>${code("*mut u32")}</td><td>upis kroz ${code("*mut u32")} ili ${code("*mut f32")}</td><td>2</td></tr></tbody></table>
          <p>Četvrti red pokazuje granicu: obećanje važi za ono na šta pogled pokazuje <b>neposredno</b>. Broj iza još jedne adrese ovde se čita ponovo.</p>`],
        ["Šta je pravilo, a šta običaj prevodioca", `<p>Pravilo je da dva živa ${code("&mut")} na isto mesto ne smeju da postoje. Koje će čitanje prevodilac zbog toga izbaciti, nije obećano nigde, i menja se sa izdanjem. Zato se iz asemblera ne može zaključiti da je neki prekršaj bezopasan. Ako danas ne smeta, to znači samo da prečica još nije iskorišćena.</p>`],
        ["Kad se piše unsafe", `<ol><li>Adresu uzmi sa ${code("&raw mut x")}, a ne preko ${code("&mut x as *mut _")}: tako usput ne nastaje pogled.</li>
          <li>Dok radiš kroz sirovu adresu, ne koristi vlasnika ni druge poglede na isto mesto.</li>
          <li>Pogled od adrese pravi kasno, neka traje kratko, i neka ga bude samo jedan.</li>
          <li>Ne pravi pogled ni „samo na trenutak“. I pozivanje metode ga ume da napravi: za ${code("(*p).len()")} nad sirovim isečkom ugrađena provera ${code("dangerous_implicit_autorefs")} javi da takav pogled „imposes aliasing requirements“.</li></ol>`],
        ["Jedan prekršaj prevodilac ipak hvata", `<p>Adresa napravljena od ${code("&T")}, pa upis kroz nju: <code>assigning to \`&T\` is undefined behavior, consider using an \`UnsafeCell\`</code>. To je ugrađena provera ${code("invalid_reference_casting")}, i podrazumevano obara prevođenje. Vidi samo pretvaranje i upis koji su blizu jedan drugog. Peti program prođe bez ijednog upozorenja.</p>`],
        ["Šta je izostavljeno", `<ul><li><b>Miri</b>, alat koji izvršava program korak po korak i prijavljuje ovakve prekršaje. Ovde nije korišćen, pa stranica ne navodi njegove poruke.</li>
          <li><b>Predlozi tačnih pravila</b>, po kojima bi se za svaki pokazivač znalo do kada važi. Pošto nijedan nije usvojen kao deo jezika, ovde stoji samo ono što piše u zvaničnoj dokumentaciji.</li>
          <li><b>Više niti.</b> Tamo isto pravilo sprečava i trku: ${link("shared_state/index.html", "Shared state between threads")}.</li></ul>`],
        ["Povezane stranice", `<ul><li>${link("borrowing/index.html", "<b>Shared and exclusive borrows</b>")}: ista pravila, sa strane onoga ko pozajmljuje.</li>
          <li>${link("reborrowing/index.html", "<b>Reborrowing</b>")}: kako od jednog ${code("&mut")} nastane drugi, a da nikad nisu dva u upotrebi.</li>
          <li>${link("borrow_end/index.html", "<b>Where a borrow ends</b>")}: do kog reda obećanje traje.</li>
          <li>${link("use_after_free/index.html", "<b>Use after free</b>")}: druga velika grupa nedefinisanog ponašanja, kad vrednosti više nema.</li>
          <li>${link("register_arguments/index.html", "<b>Arguments in registers</b>")}: kako se čita asembler kao na ovoj stranici.</li>
          <li><a href="../../rust_patterns/split_borrows/index.html"><b>Split borrows instead of borrowing all of self</b></a>: dva ${code("&mut")} na različita polja, bez ${code("unsafe")}.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/behavior-considered-undefined.html#r-undefined.alias", "Behavior considered undefined")}, ${doc("nomicon/aliasing.html", "Aliasing")} iz Rustonomicon-a, ${doc("std/cell/struct.UnsafeCell.html#aliasing-rules", "UnsafeCell, Aliasing rules")}, ${doc("std/ptr/macro.addr_of_mut.html", "addr_of_mut")} (stariji zapis za ${code("&raw mut")}) i ${doc("error_codes/E0499.html", "E0499")}.</p>`],
      ],
    },
  });
})();
