// Returning large values: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, EMPTY = { state: "ghost" };
  const START = "pub fn run(n: u32) -> u32 {", TAKE = "let board = make(n);";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const at = (stack, hl, say, o = {}) => ({ stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  // Tabla je 64 broja; na slici se vide prvi i poslednji.
  const board = (name, a, z, o) => v(name, `${a}, 0, …, 0, ${z}`, { size: 256, ...o });
  const room = (name, o) => v(name, "mesto za 256 bajtova", { size: 256, ...EMPTY, ...o });
  const where = (to, o) => v("upiši u", "adresa", { to, borrow: true, ...o });
  const NEVER = "Oznaka <code>#[inline(never)]</code> je tu da poziv ostane poziv. Bez nje <code>rustc -O</code> ovako male funkcije ugradi u pozivaoca, pa nema šta da se vraća.";

  // ---------- 1. skrivena adresa ----------
  const direct = {
    id: "adresa", tab: "1. Skrivena adresa", name: "Skrivena adresa", file: "direct", title: "Mesto postoji pre rezultata", ...pic(260),
    lead: "Funkcija vraća 256 bajtova, a iz asemblera se vidi da ih niko ne prenosi. Pozivalac unapred odvoji mesto i preda njegovu adresu, pa funkcija piše pravo tamo.",
    pro: "Nema kopije: tabla se upiše jednom, tamo gde treba", con: "Jezik to ne obećava, pa mora da se proveri",
    article: [
      ["Šta piše u asembleru", `<p>Prevedeno sa <code>rustc -O</code>, izdanje 1.91.1, za x86-64 Linux. Pre poziva ${code("run")} uradi ${code("leaq 8(%rsp), %rdi")}: u registar za prvi argument stavi adresu na svom stack-u. Broj ${code("n")} se zbog toga pomeri u drugi registar, ${code("esi")}. U ${code("make")} su upisi oblika ${code("movl %esi, (%rdi)")}, dakle pravo na tu adresu.</p>`],
      ["Gde je nestao cells", `<p>U izvoru je ${code("cells")} lokalna promenljiva, a ${code("Board { cells }")} nova vrednost napravljena od nje. Prevodilac je video da niz posle toga niko ne koristi, pa mu je mesto odmah dao tamo gde će na kraju biti. Zato ga na slici nema u okviru ${code("make")}.</p>`],
      ["Bez -O kopije postoje", `<p>U običnom <code>cargo build</code> isti ${code("make")} drži dve table u svom okviru i dva puta zove ${code("memcpy")}: iz ${code("cells")} u ${code("Board")}, pa odatle na skrivenu adresu. Skrivena adresa je dakle deo načina na koji se funkcija zove, a izbacivanje kopija je posao optimizacije.</p>`],
      ["Obećava li to jezik", `<p>Ne. Za način pozivanja običnih Rust funkcija dokumentacija kaže da nema obećanja o postojanosti („offers no stability guarantees“). Zato test <code>who_copies_the_board</code> pri svakoj proveri prevede ove programe i prebroji kopije: ako ih novo izdanje promeni, test padne.</p>`],
      ["Zašto #[inline(never)]", `<p>${NEVER}</p>`],
    ],
    frames({ n }) {
      const make = (...more) => ({ name: "make", vars: [v("n", n), where("run.board"), ...more] });
      return [
        at([run()], START, `Tabla ima 64 broja od po 4 bajta: 256 bajtova. Za jedan registar je to previše, pa rezultat mora da stigne preko memorije.`),
        at([run(room("board", ON))], TAKE, `Pre samog poziva se odvaja mesto za rezultat, u okviru ${code("run")}. Koliko treba, piše u tipu ${code("Board")}. Na njemu još nema ničega.`),
        at([run(room("board")), { name: "make", vars: [v("n", n, ON), where("run.board", ON)] }], "fn make(n: u32) -> Board {", `U potpisu je jedan argument, a u registrima dva. Drugi je <b>adresa mesta</b> kod pozivaoca. U programu nema ime; na slici se zove „upiši u“.`),
        at([run(board("board", 0, 0, ON)), make()], "let mut cells = [0; 64];", `Nule se ne upisuju u okvir ${code("make")}, nego odmah kod pozivaoca. Zasebnog mesta za ${code("cells")} nema.`),
        at([run(board("board", n, 0, ON)), make()], "cells[0] = n;", `Isto važi za prvi broj, ${code(n)}.`),
        at([run(board("board", n, 2 * n, ON)), make()], "cells[63] = 2 * n;", `I za poslednji, ${code(2 * n)}. Tabla je gotova pre nego što se funkcija vratila.`),
        at([run(board("board", n, 2 * n)), { name: "make", gone: true, vars: [v("n", n)] }], "Board { cells }", `U izvoru se ovde vraća cela tabla. U prevedenom programu za taj red nema nijedne naredbe: okvir nestaje, a tabla je već na svom mestu.`),
        at([], "board.cells[0] + board.cells[63]", `Zbir je ${code(3 * n)}. Od 256 bajtova nijedan nije prepisan sa jednog mesta na drugo.`, { answer: String(3 * n) }),
      ];
    },
  };

  // ---------- 2. dopunjen rezultat ----------
  const touched = {
    id: "dopuna", tab: "2. Dopunjen rezultat", name: "Dopunjen rezultat", file: "touched", title: "Funkcija u sredini kopira", ...pic(360),
    lead: "Tabla prolazi kroz dve funkcije, a srednja upiše još jedan broj. Zbog tog jednog broja prevedeni program prepiše svih 256 bajtova.",
    pro: "Kod je čitljiv, i svaka funkcija radi samo svoj deo", con: "Jedna kopija cele table, koja se iz izvora ne vidi",
    article: [
      ["Šta piše u asembleru", `<p>${code("make")} odvoji 264 bajta, pozove ${code("start")} sa adresom tog mesta, upiše 5, pa pozove ${code("memcpy")} sa dužinom 256. Tako je sa <code>rustc -O</code> 1.91.1; kopija je u testu <code>who_copies_the_board</code>.</p>`],
      ["Zar nije mogla ista adresa", `<p>Mogla je: ${code("half")} se posle vraćanja ne koristi, pa bi ${code("start")} smeo da piše pravo kod pozivaoca. Ovo izdanje to ovde ne uradi. U prvom programu je uradilo, jer između upisa i povratka nije bilo poziva druge funkcije.</p>`],
      ["Kada kopije nema", `<ul><li>Kad se rezultat samo prosledi. ${code("fn make(n: u32) -> Board { start(n) }")} preda svoju skrivenu adresu dalje, i tabla opet nastane na konačnom mestu.</li>
        <li>Kad se ${code("start")} ugradi u ${code("make")}. Ovde je to namerno sprečeno.</li>
        <li>Kad tablu ima pozivalac, a funkcije je samo dopunjavaju: ${code("fn fill(out: &mut Board, n: u32)")}. To je isto ono što prevodilac radi sa skrivenom adresom, samo napisano rukom.</li></ul>
        <p>Prvi i treći oblik proverava test <code>other_shapes</code>.</p>`],
      ["Vredi li prepravljati", `<p>Ne unapred. Vredi pogledati kad je vrednost velika, a funkcija se zove u petlji, i to tek pošto merenje pokaže da je baš tu vreme. Ovde brzina nije merena.</p>`],
    ],
    frames({ n }) {
      const out = where("run.board"), make = (...more) => ({ name: "make", vars: [out, ...more] }), start = (o) => ({ name: "start", vars: [where("make.half", o)] });
      return [
        at([run()], START, `Isti tip kao malopre. Samo što tablu sada pravi ${code("start")}, a ${code("make")} je dopuni.`),
        at([run(room("board")), { name: "make", vars: [where("run.board", ON)] }], TAKE, `Početak je isti: mesto kod pozivaoca i njegova adresa.`),
        at([run(room("board")), make(room("half", ON))], "let mut half = start(n);", `${code("half")} je promenljiva u koju će se još pisati. Prevodilac joj je dao <b>sopstveno mesto</b>, u okviru ${code("make")}. Sada na stack-u postoje dva mesta za jednu tablu.`),
        at([run(room("board")), make(board("half", n, 0, ON)), start()], "cells[0] = n;", `${code("start")} piše na adresu koju je dobio, a ona vodi u srednji okvir, ne u gornji.`),
        at([run(room("board")), make(board("half", n, 5, ON))], "half.cells[63] = 5;", `Dopuna: jedan broj, četiri bajta. ${code("start")} je gotov i nije ništa kopirao.`),
        at([run(board("board", n, 5, BAD)), make(board("half", n, 5))], "fn make(n: u32) -> Board {", `Povratak. Tabla je u okviru koji nestaje, a treba da bude kod pozivaoca. Zato se svih <b>256 bajtova prepisuje</b>.`),
        at([run(board("board", n, 5)), { name: "make", gone: true, vars: [board("half", n, 5)] }], "fn make(n: u32) -> Board {", `Okvir nestaje, zajedno sa prvim primerkom.`),
        at([], "board.cells[0] + board.cells[63]", `Zbir je ${code(n + 5)}. Izvor kaže „vrati ${code("half")}“ jednako kao u prvom programu, a posao nije isti.`, { answer: String(n + 5) }),
      ];
    },
  };

  // ---------- 3. jedna od dve ----------
  const firsts = (n) => [(3 * n) % 10, (7 * n) % 10];
  const PICK = "if a.cells[0] >= b.cells[0] { a } else { b }";
  const choose = {
    id: "izbor", tab: "3. Jedna od dve", name: "Jedna od dve", file: "choose", title: "Unapred se ne zna koja izlazi", ...pic(400),
    lead: "Funkcija napravi dve table i vrati bolju. Mesto kod pozivaoca je jedno, pa bar jedna mora da nastane drugde.",
    pro: "Nema heap-a", con: "Dve table u okviru, i kopija one koja je pobedila",
    article: [
      ["Zašto je ova kopija drugačija od prethodne", `<p>U drugom programu je tabla mogla da nastane na konačnom mestu. Ovde to važi samo za jednu od dve, a koja će to biti, zavisi od poređenja koje dolazi tek posle obe. Kad pobedi ona druga, mora da se preseli.</p>`],
      ["Šta piše u asembleru", `<p>${code("better")} odvoji 520 bajtova, dovoljno za dve table. Posle poređenja izabere <b>adresu</b> bolje, naredbom ${code("cmovbq")}, i zatim jednom pozove ${code("memcpy")} sa dužinom 256.</p>`],
      ["Kako se izbegava", `<ul><li>Uporedi pre pravljenja. Ako je za odluku dovoljan jedan broj, izračunaj ga, pa napravi samo jednu tablu.</li>
        <li>Neka tabla bude na heap-u, a kroz funkcije neka ide adresa. To je sledeći program.</li></ul>`],
      ["Uslov za izjednačenje", `<p>Znak je ${code(">=")}, pa kod istih prvih brojeva izlazi ${code("a")}. Prvi brojevi su ${code("3 * n % 10")} i ${code("7 * n % 10")}; za ${code("n = 5")} su jednaki.</p>`],
    ],
    frames({ n }) {
      const [x, y] = firsts(n), first = x >= y, best = Math.max(x, y), out = where("run.board"), better = (...more) => ({ name: "better", vars: [out, ...more] });
      const a = (o) => board("a", x, 0, o), b = (o) => board("b", y, 0, o), win = first ? "a" : "b";
      return [
        at([run()], START, `Dve table, a pozivaocu treba jedna.`),
        at([run(room("board")), { name: "better", vars: [where("run.board", ON)] }], "let board = better(n);", `Mesto za rezultat je i ovde spremno. Pitanje je koja će tabla u njega.`),
        at([run(room("board")), better(a(ON))], "let a = make(3 * n % 10);", `Prva nastaje u okviru ${code("better")}. Prvi broj je ${code(x)}.`),
        at([run(room("board")), better(a(), b(ON))], "let b = make(7 * n % 10);", `Druga pored nje, sa prvim brojem ${code(y)}. Okvir sada drži 512 bajtova tabli.`),
        at([run(room("board")), better(a(first ? { state: "found" } : {}), b(first ? {} : { state: "found" }))], PICK, `${code(x)} ${first ? "nije manje od" : "je manje od"} ${code(y)}, pa izlazi ${code(win)}. To se nije moglo znati pre ovog reda.`),
        at([run(board("board", best, 0, BAD)), better(a(), b())], PICK, `Pobednik se prepisuje kod pozivaoca, svih 256 bajtova.`),
        at([run(board("board", best, 0)), { name: "better", gone: true, vars: [a(), b()] }], "fn better(n: u32) -> Board {", `Okvir nestaje, i sa njim obe table. Jedna je bila suvišna, a druga je prepisana.`),
        at([], "board.cells[0]", `Rezultat je ${code(best)}.`, { answer: String(best) }),
      ];
    },
  };

  // ---------- 4. Box ----------
  const boxed = {
    id: "box", tab: "4. Box", name: "Kroz Box", file: "boxed", title: "Izlazi osam bajtova", ...pic(330),
    lead: "Isti izbor, ali su table na heap-u. Kroz funkcije ide samo adresa, pa je svejedno koliko je tabla velika.",
    pro: "Tabla nastane jednom i nikad se ne pomera", con: "Za svaku tablu po jedno traženje i jedno oslobađanje memorije",
    article: [
      ["Šta je dobijeno", `<p>${code("Box<Board>")} je na stack-u 8 bajtova i vraća se u registru, pa skrivene adrese nema. Nijedna funkcija u ovom programu ne zove ${code("memcpy")}, i to proverava isti test. Ali traženja memorije su dva, a u trećem programu ih nije bilo.</p>`],
      ["Kada Box ima smisla", `<ul><li>Vrednost je velika i prelazi iz ruke u ruku mnogo puta: stoji u redu za čekanje, menja mesta pri sortiranju, bira se između više njih.</li>
        <li>Velika je samo jedna varijanta ${code("enum")}-a. Tada je velika svaka vrednost, i ona mala; vidi <a href="../enum_size/index.html">Option and enum size</a>.</li>
        <li>Prevelika je za stack; vidi <a href="../array_vec_slice/index.html">Array, Vec and boxed slice</a>.</li></ul>`],
      ["Kada nema", `<p>Kad se vrednost napravi i vrati jednom, kao u prvom programu. Tamo nema šta da se uštedi, a ${code("Box")} bi dodao traženje memorije. Nije potreban ni oko tipova ${code("Vec")} i ${code("String")}: njihov sadržaj je već na heap-u, a vraćaju se samo 24 bajta.</p>`],
      ["Box na pogrešnom mestu", `<p>${code("Box::new(start(n))")}, gde ${code("start")} vraća ${code("Board")}, ne štedi kopiju nego je pravi: tabla prvo nastane na stack-u, pa se tek onda prepiše na heap. Zato ${code("Box::new")} ovde stoji u ${code("make")}, tamo gde tabla nastaje. Bez <code>-O</code> i ovakav ${code("make")} tablu prvo pravi na stack-u.</p>`],
    ],
    frames({ n }) {
      const [x, y] = firsts(n), first = x >= y, best = Math.max(x, y), win = first ? "a" : "b", lose = first ? "b" : "a";
      const own = (name, to, o) => v(name, "adresa", { to, ...o }), block = (id, value, o) => ({ id, title: `tabla ${id}`, cells: [value, 0, 0, 0], text: "još 60 nula, ukupno 256 bajtova", ...o });
      const A = (o) => block("a", x, o), B = (o) => block("b", y, o), better = (...vars) => ({ name: "better", vars }), gone = (o) => v(win, "", { moved: true, ...o }), out = v(lose, "", { moved: "pušteno" });
      const left = [first ? gone() : out, first ? out : gone()], heap = (o) => [A(first ? {} : o), B(first ? o : {})];
      return [
        at([run()], START, `Isti brojevi, isto pravilo izbora.`),
        at([run(v("board", "mesto za adresu", EMPTY)), better()], "let board = better(n);", `Pozivaocu sada treba mesto za jednu adresu, 8 bajtova. Ona se vraća u registru, pa skrivenog argumenta nema.`),
        at([run(v("board", "mesto za adresu", EMPTY)), better(own("a", "a", ON))], "Box::new(Board { cells })", `${code("make")} traži blok od 256 bajtova i piše pravo u njega. U ${code("better")} stiže samo adresa.`, { heap: [A()], count: [1, 0] }),
        at([run(v("board", "mesto za adresu", EMPTY)), better(own("a", "a"), own("b", "b", ON))], "let b = make(7 * n % 10);", `Druga tabla je drugi blok. Okvir ${code("better")} drži 16 bajtova umesto 512.`, { heap: [A(), B()], count: [2, 0] }),
        at([run(v("board", "mesto za adresu", EMPTY)), better(own("a", "a"), own("b", "b"))], PICK, `Porede se prvi brojevi, ${code(x)} i ${code(y)}. Izlazi ${code(win)}.`, { heap: [A(first ? { state: "found" } : {}), B(first ? {} : { state: "found" })], count: [2, 0] }),
        at([run(own("board", win, ON)), better(...left)], PICK, `Pobednik izlazi kao adresa. Tabla na heap-u se nije pomerila. Ona druga nema više vlasnika, pa se njen blok oslobađa.`, { heap: heap(FREED), count: [2, 1] }),
        at([run(own("board", win))], "fn better(n: u32) -> Box<Board> {", `Okvir nestaje, a sa njim ništa vredno: tabla nikad nije ni bila u njemu.`, { heap: heap(FREED), count: [2, 1] }),
        at([], "board.cells[0]", `Rezultat je opet ${code(best)}. Kopija nema, ali je memorija dva puta tražena i dva puta vraćena.`, { heap: [A(FREED), B(FREED)], count: [2, 2], answer: String(best) }),
      ];
    },
  };

  // ---------- 5. E0277 ----------
  const ERR = "E0277: veličina rezultata nije poznata pri prevođenju";
  const unsized = {
    id: "greska", tab: "5. E0277", name: "Rezultat bez veličine", file: "no_size", fails: "E0277", title: "Koliko mesta da odvoji pozivalac?", ...pic(290),
    lead: "Red polja čija dužina zavisi od <code>n</code> ne može da se vrati kao vrednost. Prvi program pokazuje zašto: mesto se odvaja pre poziva.",
    pro: "Greška je već u potpisu", con: "Umesto vrednosti mora da se vrati vlasnik na heap-u",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: the size for values of type \`[u32]\` cannot be known at compilation time</code>, uz objašnjenje <code>the return type of a function must have a statically known size</code>. Ista greška stoji i kod reda ${code("let row = make(n);")}: ${code("all local variables must have a statically known size")}.</p>`],
      ["Šta je [u32] bez broja", `<p>Niz brojeva neke dužine, a koje, ne piše. ${code("[u32; 64]")} je drugi tip: dužina mu je deo imena, i zato se veličina zna. Kako se ${code("[u32]")} koristi preko adrese i dužine: <a href="../array_vec_slice/index.html">Array, Vec and boxed slice</a>.</p>`],
      ["Kako se popravlja", `<ul><li>Vrati ${code("Vec<u32>")}. Na stack-u je uvek 24 bajta, a dužina bloka na heap-u sme da se sazna i kasnije.</li>
        <li>Vrati ${code("Box<[u32]>")}, ako se dužina posle toga ne menja: 16 bajtova.</li>
        <li>Ako je najveća dužina mala i poznata, vrati ${code("[u32; 9]")} i uz njega broj popunjenih.</li></ul>`],
      ["Isto važi i za dyn Trait", `<p>${code("fn make() -> dyn Fn()")} ne prolazi iz istog razloga, samo uz drugu oznaku, E0746: iza imena traita može da stoji tip bilo koje veličine. Kako se tada koristi ${code("Box<dyn Trait>")}: <a href="../trait_objects/index.html">Box&lt;dyn Trait&gt;</a>.</p>`],
    ],
    frames({ n }) {
      const row = (o) => v("row", "mesto za ? bajtova", { ...BAD, ...o }), block = (o) => ({ id: "h", title: `polja: ${n}`, cells: Array(n).fill(n), ...o }), make = (...more) => ({ name: "make", vars: [v("n", n), ...more] }), cells = (o) => v("cells", `ptr, len ${n}`, { to: "h", ...o });
      return [
        at([run()], START, `Ovog puta treba onoliko polja koliki je ${code("n")}, dakle ${code(n)}.`),
        at([run(row())], "let row = make(n);", `Prvi korak je kao i uvek: odvojiti mesto za rezultat. Ali tip ${code("[u32]")} ne kaže koliko je to bajtova, i prevodilac ovde staje.`, { error: ERR }),
        at([run(row()), make()], "fn make(n: u32) -> [u32] {", `Da se poziv ipak desi, skrivena adresa bi vodila na mesto nepoznate veličine.`, { error: ERR }),
        at([run(row()), make(cells(ON))], "let cells = vec![n; n as usize].into_boxed_slice();", `Tek ovde, dok funkcija već radi, zna se koliko bajtova treba: ${code(4 * n)}. Heap-u to ne smeta: on mesto deli na zahtev.`, { heap: [block()], count: [1, 0], error: ERR }),
        at([run(row()), make(cells(BAD))], "*cells", `Brojeve bi trebalo prepisati u gornji okvir. On je već zauzet do ivice, jer je odmah ispod njega okvir ${code("make")}, pa ne može naknadno da poraste.`, { heap: [block(ON)], count: [1, 0], error: ERR }),
        at([run(v("row", `ptr, len ${n}`, { to: "h", ...ON }))], "let row = make(n);", `Izlaz je da se vrati vlasnik. Adresa i dužina imaju stalnu veličinu, a brojevi ostaju na heap-u.`, { heap: [block()], count: [1, 0], error: ERR, answer: "ne prevodi se: E0277" }),
      ];
    },
  };

  LC.start({
    title: "Returning large values", group: "Stack", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Gde nastane velika vrednost koju funkcija vraća: skrivena adresa kod pozivaoca, kada se 256 bajtova ipak kopira, i kad Box ima smisla.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Osam", values: { n: "8" } }, { label: "Četiri: bolja je druga", values: { n: "4" } }, { label: "Pet: table su jednake", values: { n: "5" } }],
      parse({ n }) {
        if (!/^\s*[1-9]\s*$/.test(n)) throw new Error("Broj od 1 do 9.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 9) }),
      valid: ({ n }, answer, { id }) => answer === { adresa: String(3 * n), dopuna: String(n + 5), izbor: String(Math.max(...firsts(n))), box: String(Math.max(...firsts(n))), greska: "ne prevodi se: E0277" }[id],
    },
    scenes: [direct, touched, choose, boxed, unsized],
    compare: {
      tab: "Pravila", verdictTitle: "Vrati vrednost, a Box uzmi tek sa razlogom",
      verdict: () => `<p>Podrazumevaj običan rezultat, i kad je velik. Skrivena adresa znači da vrednost često nastane pravo kod pozivaoca. ${code("Box")} ima smisla kad ista vrednost mnogo puta menja vlasnika ili kad je prevelika za stack.</p>
        <table><thead><tr><th>rezultat</th><th>bajtova</th><th>kako izlazi iz funkcije</th></tr></thead><tbody>
        <tr><td>${code("u32")}, ${code("Box<T>")}</td><td>4, 8</td><td>u registru</td></tr>
        <tr><td>${code("(u64, u64)")}</td><td>16</td><td>u dva registra</td></tr>
        <tr><td>${code("[u32; 4]")}</td><td>16</td><td>preko skrivene adrese</td></tr>
        <tr><td>${code("Vec<u32>")}</td><td>24</td><td>preko skrivene adrese; brojevi ostaju na heap-u</td></tr>
        <tr><td>${code("Board")}</td><td>256</td><td>preko skrivene adrese</td></tr></tbody></table>
        <p>Pročitano iz asemblera, ${code("rustc -O")} 1.91.1 za x86-64 Linux. Na drugom računaru ili sa drugim izdanjem granica može da bude drugde. Brzina nije merena.</p>`,
      article: [
        ["Kada se kopira", `<table><thead><tr><th>oblik</th><th>poziva memcpy</th></tr></thead><tbody>
          <tr><td>funkcija napravi vrednost i vrati je</td><td>0</td></tr>
          <tr><td>prosledi tuđ rezultat nedirnut</td><td>0</td></tr>
          <tr><td>primi tuđ rezultat, dopuni ga i vrati</td><td>1</td></tr>
          <tr><td>napravi dve i vrati jednu</td><td>1</td></tr>
          <tr><td>${code("Box::new")} oko tuđeg rezultata</td><td>1</td></tr></tbody></table><p>Važi za neugrađene funkcije sa ove stranice. U svom programu proveri, a ne pretpostavljaj.</p>`],
        ["Kako da sam pogledaš", `<p><code>rustc -O --crate-type lib --emit asm program.rs</code> napravi ${code("program.s")}. Potraži ime funkcije, pa u njoj ${code("memcpy")}; broj upisan u ${code("%edx")} pred poziv je dužina. Male kopije se ne zovu tako, nego su nekoliko naredbi ${code("mov")}.</p>`],
        ["Šta je izostavljeno", `<p>Velike vrednosti kao <b>argumenti</b>. I one idu preko adrese, ali se u Rustu obično šalje pogled ${code("&Board")}, pa pitanje kopije ni ne nastaje. Nema ni tuđih funkcija (${code('extern "C"')}): za njih način vraćanja propisuje sistem.</p>`],
        ["Povezane stranice", `<ul><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: okvir, argumenti i mali rezultati.</li>
          <li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: premeštanje po značenju prepiše ono što je na stack-u; ovde se vidi kad se ni to ne desi.</li>
          <li><a href="../array_vec_slice/index.html"><b>Array, Vec and boxed slice</b></a>: niz stalne i promenljive dužine.</li>
          <li><a href="../dangling_references/index.html"><b>Dangling references</b></a>: zašto umesto vrednosti ne može da se vrati pogled na nju.</li>
          <li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: kad jedna velika varijanta poveća sve ostale.</li><li><a href="../large_arrays/index.html"><b>Large arrays and the stack</b></a>: šta se desi kad niz ide kroz funkcije po vrednosti, a primerci zajedno ne stanu na stack.</li><li><a href="../register_arguments/index.html"><b>Arguments in registers</b></a>: suprotan smer: kako stižu argumenti, i kad velika struktura putuje preko adrese.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/items/external-blocks.html#abi", "ABI")} (o načinu pozivanja ${code("Rust")}), ${doc("std/boxed/index.html", "std::boxed")}, ${doc("reference/dynamically-sized-types.html", "Dynamically sized types")} i ${doc("error_codes/E0277.html", "E0277")}.</p>`],
      ],
    },
  });
})();
