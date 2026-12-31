// Thread-local storage: stanja memorije red po red, a ispod crteža traka po nitima (LC.lifeline).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const nit = (...vars) => ({ name: "nit", thread: "other", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  // Prostor koji pripada niti crta se kao poseban okvir ispod njenog stack-a, kao na stranici Thread functions.
  const MAIN = "samo za glavnu nit", OTHER = "samo za drugu nit", own = (name, vars, o) => ({ name, vars: [vars].flat(), ...o });
  const START = "pub fn run(n: usize) -> usize {", TEXT = "pub fn run(n: usize) -> String {";
  const H = (o) => v("other", "ručka niti", o);
  // Korak je { who, stack, heap, count, hl, say }, gde je `who` šta radi koja nit. Visina se računa iz najvećeg unosa.
  const st = (who, stack, heap, count, hl, say, o) => ({ who, stack, heap, count, hl: [hl].flat(), say, ...o });
  const scene = (o, steps) => {
    const low = Math.max(...steps({ n: 4 }).flatMap((f) => LC.memory({ ...f, count: null, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))), mem = low + (o.fails ? 92 : 34), names = ["glavna nit", "druga nit"];
    return {
      ...o, height: mem + LC.lifeline.height(names.length),
      frames: (input) => {
        const all = steps(input), rows = names.map((name, i) => ({ name, parts: all.map((f) => f.who[i]) }));
        return all.map(({ who, ...f }, at) => ({ ...f, life: { title: "ko šta radi, po koracima", legend: "jedan mogući redosled", cols: all.map((_, i) => String(i + 1)), rows, at } }));
      },
      draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
    };
  };

  const MARK = "SEEN.with_borrow_mut(|seen| seen.push(x));";
  const firstUse = scene({
    id: "upotreba", tab: "1. Prva upotreba", name: "Nastaje i nestaje sa niti", file: "first_use", number: true, title: "Kad nastaje, i ko je pušta",
    lead: "<code>SEEN</code> izgleda kao <code>static</code>, ali ne postoji dok ga nit prvi put ne pomene. Nestaje kad i nit, i tada pusti sve što je sakupio.",
    pro: "Bez brave, a za nit koja ga ne koristi se ništa ne pravi", con: "Sve što je skupljeno propada sa niti, ako se ne preda pre kraja",
    article: [
      ["Tri mesta za vrednost, sada četiri", `<p>Promenljiva na stack-u živi koliko i poziv, vrednost na heap-u koliko i njen vlasnik, a <code>static</code> koliko i program. <code>thread_local!</code> živi koliko i <b>nit</b>. Na slici je zato u posebnom okviru, ispod stack-a svoje niti. Niz brojeva koji poseduje je i dalje na heap-u.</p>`],
      ["Kad se izraz zdesna izvrši", `<p>Pri prvom pristupu u svakoj niti posebno. Test <code>made_on_first_use_and_dropped_with_the_thread</code> broji: nit koja promenljivu ne pomene ne napravi ništa, a ona koja je pomene dvaput napravi je jednom. Oblik <code>const { ... }</code>, koji ima sledeći program, traži izraz koji prevodilac može da izračuna unapred, pa odloženo pravljenje nije potrebno.</p>`],
      ["Zašto RefCell, a ne Mutex", `<p>Vrednosti pristupa samo jedna nit, pa brava nema od koga da je čuva. Ali ista nit može do nje da stigne sa dva mesta, na primer iz funkcije koju je sama pozvala. Zato <code>with</code> daje samo <code>&amp;T</code>, a za izmenu služe <a href="../cell_types/index.html">Cell</a> ili <a href="../refcell_runtime/index.html">RefCell</a>. <code>with_borrow_mut</code> je kratak zapis za <code>with</code> i <code>borrow_mut</code>.</p>`],
      ["Koliko se sme osloniti na drop", `<p>Za nit koja se redovno završi, vrednost se pušta. Dokumentacija ipak kaže da se to radi „koliko je moguće“, i navodi izuzetke; najvažniji je da se na nekim sistemima ne pušta ono što pripada glavnoj niti. Zato upis u fajl ili slanje podataka ne ostavljaj za <code>drop</code> ovakve promenljive.</p>`],
      ["Šta nije nacrtano", `<p>Brojač pozajmica u <code>RefCell</code>-u, i ono što sistem zauzme za samu nit.</p>`],
    ],
  }, ({ n }) => {
    const h = (k, o) => [{ id: "h", title: "brojevi iz SEEN", cells: Array.from({ length: k }, (_, i) => i + 1), cap: 4, ...o }], T = (k, o) => own(OTHER, v("SEEN", `ptr, len ${k}, cap 4`, { to: "h", ...o }));
    const f = [
      st(["radi", null], [run()], [], [0, 0], "static SEEN: RefCell<Vec<usize>> =", `Promenljiva je opisana, a još ne postoji nigde. Za razliku od ${code("static")}, ne čeka spremna od početka programa.`),
      st(["radi", "radi"], [run(H(ON)), nit()], [], [0, 0], "let other = thread::spawn(move || {", `Nova nit je krenula. Ni sada nema ${code("SEEN")}, jer ga još niko nije pomenuo.`),
      st(["čeka", "radi"], [run(H()), nit(v("x", 1)), T(0, ON)], h(0), [1, 0], ["RefCell::new(Vec::with_capacity(4));", MARK], `Prvi poziv funkcije ${code("mark")}. Tek sada se izvršava izraz zdesna: nastaje prazan niz sa mestom za četiri, i pripada ovoj niti.`)];
    for (let x = 1; x <= n; x++) f.push(st(["čeka", "radi"], [run(H()), nit(v("x", x, ON)), T(x, ON)], h(x, { on: { [x - 1]: "active" } }), [1, 0], MARK, x === 1 ? `Zatim se upisuje 1. Funkcija ${code("mark")} niz nije dobila kao argument; našla ga je po imenu.` : `Upisuje se ${code(x)}. Izraz zdesna se više ne izvršava, jer vrednost već postoji.`));
    f.push(st(["čeka", "radi"], [run(H()), nit(v("rezultat", n, ON)), T(n)], h(n), [1, 0], "SEEN.with_borrow(|seen| seen.len())", `Napolje se nosi samo broj ${code(n)}. Sam niz ne može da izađe kao pogled; zašto, pokazuje četvrti program.`),
      st(["radi", null], [run(v("other", "gotova"), v("rezultat", n, { state: "found" }))], h(0, FREED), [1, 1], "other.join().unwrap()", `Nit se završila. Sa njom je nestao njen ${code("SEEN")}, i niz je oslobođen. Nijedan red programa to ne traži.`),
      st(["radi", null], [], h(0, FREED), [1, 1], "other.join().unwrap()", `Rezultat je ${code(n)}. Glavna nit ${code("SEEN")} nije pomenula nijednom, pa za nju nije ni napravljen.`, { answer: String(n) }));
    return f;
  });

  const HIT = ["ALL.fetch_add(1, Ordering::Relaxed);", "MINE.set(MINE.get() + 1);"];
  const twoCounters = scene({
    id: "brojaci", tab: "2. Naspram static", name: "static i thread_local!", file: "two_counters", title: "Isti red koda, jedno mesto ili dva",
    lead: "Funkcija <code>hit</code> uveća dva brojača. <code>ALL</code> je jedan za ceo program, a <code>MINE</code> ima svaka nit svoj. Posle istih poziva pokazuju različito.",
    pro: "Vidi se koliko je uradila koja nit, i za MINE je dovoljan običan Cell", con: "Ukupan broj se iz MINE ne može dobiti dok ga svaka nit ne preda",
    article: [
      ["Zašto MINE nije atomski", `<p><code>ALL</code> mogu istovremeno da menjaju dve niti, pa čitanje, uvećavanje i upis moraju da budu jedna nedeljiva radnja. <code>MINE</code> vidi samo njegova nit, pa je dovoljan <code>Cell</code> i dva obična koraka. Kad bi <code>Cell</code> stajao u običnom <code>static</code>, program se ne bi preveo: E0277, <code>\`Cell&lt;i32&gt;\` cannot be shared between threads safely</code>. Primer je u <code>lib.rs</code>.</p>`],
      ["Dve adrese pod istim imenom", `<p>Test <code>two_addresses</code> uzima adresu iste promenljive iz dve niti, i one su različite. Ime <code>MINE</code> u kodu dakle nije jedno mesto, nego pravilo: „ono koje pripada niti koja ovo izvršava“.</p>`],
      ["Kad skupiti u jedno", `<p>Čest oblik je da svaka nit broji kod sebe, a na kraju jednom doda u zajedničko. Isto to, sa običnom promenljivom umesto <code>thread_local!</code>, nacrtano je na stranici <a href="../shared_state/index.html#spoj">Shared state between threads</a>. Obična promenljiva je dovoljna uvek kad može da se prosledi kao argument.</p>`],
      ["Drugi poziv iz iste niti", `<p><code>run</code> ne vraća brojače na nulu. Ako se pozove još jednom, <code>ALL</code> i <code>MINE</code> glavne niti nastavljaju od starog, a nova druga nit opet kreće od 0. To proverava <code>page_example</code>.</p>`],
    ],
  }, ({ n }) => {
    const ALL = (k, o) => [{ id: "all", static: true, title: "ALL", text: `AtomicUsize: ${k}`, ...o }], m = (k, o) => own(MAIN, v("MINE", k, o)), t = (k, o) => own(OTHER, v("MINE", k, o)), JOIN = "let there = other.join().unwrap();";
    const f = [
      st(["radi", null], [run(), m(0)], ALL(0), [0, 0], ["static ALL: AtomicUsize = AtomicUsize::new(0);", "static MINE: Cell<usize> = const { Cell::new(0) };"], `${code("ALL")} je u prostoru koji pripada programu, a ${code("MINE")} u prostoru glavne niti. Oba kreću od 0.`),
      st(["radi", null], [run(), m(1, ON)], ALL(1, ON), [0, 0], HIT, `Glavna nit zove ${code("hit")} jednom. Rastu oba brojača, i još se ne vidi razlika.`),
      st(["radi", "radi"], [run(H(ON)), m(1), nit(), t(0, ON)], ALL(1), [0, 0], "let other = thread::spawn(move || {", `Druga nit dobija svoj ${code("MINE")}, od početne vrednosti 0. ${code("ALL")} je isti onaj, i na njemu već piše 1.`)];
    for (let i = 1; i <= n; i++) f.push(st(["čeka", "radi"], [run(H()), m(1), nit(), t(i, ON)], ALL(i + 1, ON), [0, 0], HIT, i === 1 ? `Druga nit zove istu funkciju. ${code("ALL")} je sada 2, a njen ${code("MINE")} 1. ${code("MINE")} glavne niti se nije pomerio.` : `Poziv broj ${i} iz druge niti: ${code("ALL")} je ${code(i + 1)}, njen ${code("MINE")} ${code(i)}.`));
    f.push(st(["čeka", "radi"], [run(H()), m(1), nit(v("rezultat", n, ON)), t(n)], ALL(n + 1), [0, 0], "(0..n).for_each(|_| hit());", `Pre kraja nit vraća svoj broj, ${code(n)}. Posle toga do njega više niko ne bi mogao.`),
      st(["radi", null], [run(v("other", "gotova"), v("there", n, ON)), m(1)], ALL(n + 1), [0, 0], JOIN, `Druga nit je nestala zajedno sa svojim ${code("MINE")}. Ostao je samo broj koji je predala.`),
      st(["radi", null], [run(v("there", n), v("all", n + 1, ON)), m(1)], ALL(n + 1), [0, 0], "let all = ALL.load(Ordering::Relaxed);", `Zajednički brojač je sabirao sve vreme: ${code(n + 1)}.`),
      st(["radi", null], [m(1)], ALL(n + 1), [0, 0], 'format!("{all} = {} + {there}", MINE.get())', `Funkcija je gotova. ${code("ALL")} ostaje do kraja programa, a ${code("MINE")} do kraja glavne niti.`, { answer: `${n + 1} = 1 + ${n}` }));
    return f;
  });

  const reused = scene({
    id: "ostatak", tab: "3. Drugi posao", name: "Ostatak iz prošlog posla", file: "reused_thread", title: "Posao bez prijave vidi tuđeg korisnika",
    lead: "Jedna nit radi dva posla. Prvi se prijavi kao korisnik i završi. Drugi se ne prijavi, pa bi trebalo da vidi 0. Vidi prethodnog korisnika.",
    pro: "Nit se ponovo koristi, i nije pravljena nova", con: "Vrednost pripada niti, a ne poslu, pa prelazi u sledeći",
    article: [
      ["Gde se ovo dešava", `<p>U svakom programu koji ima skup niti: server uzme zahtev, nit ga obradi, pa uzme sledeći. Ako je „trenutni korisnik“ u <code>thread_local!</code>, pogrešna vrednost ne bude prazna, nego tuđa. Na probi sa jednim zahtevom se to ne vidi.</p>`],
      ["Kako se popravlja", `<ul><li>Prosledi korisnika kao argument. Tada zaborav nije moguć, jer se program ne prevodi.</li>
        <li>Postavi vrednost na početku <b>svakog</b> posla, i kad je nema: <code>USER.set(login.unwrap_or(0))</code>.</li>
        <li>Isprazni na kraju, pomoću <code>USER.take()</code>, i to u čuvaru, da važi i kad posao izađe ranije ili panikom. To je <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</li></ul>
        <p>Test: <code>taking_leaves_a_clean_slate</code>.</p>`],
      ["Kad je ostatak baš ono što želiš", `<p>Za bafer. Ako u <code>thread_local!</code> stoji <code>Vec</code> koji se na početku posla isprazni, blok ostaje za sledeći posao iste niti. To je <a href="../vec_reuse/index.html">Reusing a Vec</a>, samo što petlju zamenjuje nit. Zadržan kapacitet je dobitak, a zadržan sadržaj greška.</p>`],
    ],
  }, ({ n }) => {
    const U = (k, o) => own(OTHER, v("USER", k, o)), job = (login, o) => ({ name: "job", vars: [v("login", login, o)] }), W = (o) => v("worker", "ručka niti", o), T = (...vars) => ({ ...nit(...vars), thread: "worker" });
    const A = "let first = job(Some(n));", B = "let second = job(None);", SET = "USER.set(id);", GET = "USER.get()";
    return [
      st(["radi", null], [run()], [], [0, 0], TEXT, `Prazan okvir. Korisnik sa brojem ${code(n)} tek treba da se prijavi.`),
      st(["radi", "radi"], [run(W(ON)), T(), U(0)], [], [0, 0], "let worker = thread::spawn(move || {", `Nit koja će raditi oba posla. Njen ${code("USER")} kreće od 0, što znači „niko nije prijavljen“.`),
      st(["čeka", "radi"], [run(W()), T(), job(`Some(${n})`, ON), U(n, ON)], [], [0, 0], [A, SET], `Prvi posao se prijavljuje. Broj se upisuje u promenljivu koja pripada niti.`),
      st(["čeka", "radi"], [run(W()), T(v("first", n, ON)), U(n)], [], [0, 0], A, `Prvi posao je gotov, i njegov okvir je nestao. ${code("USER")} nije bio u tom okviru, pa je ostao ${code(n)}.`),
      st(["čeka", "radi"], [run(W()), T(v("first", n)), job("None", ON), U(n, BAD)], [], [0, 0], [B, GET], `Drugi posao nema prijavu, pa ništa ne upisuje. Samo pročita, i zatekne broj iz prvog posla.`),
      st(["čeka", "radi"], [run(W()), T(v("first", n), v("second", n, BAD)), U(n)], [], [0, 0], B, `Umesto 0 je dobijeno ${code(n)}. Nema trke, nema ${code("unsafe")}, i svaki red radi tačno ono što piše.`),
      st(["radi", null], [], [], [0, 0], "worker.join().unwrap()", `Rezultat je ${code(`${n} ${n}`)}, a ispravno bi bilo ${code(`${n} 0`)}. Da je za drugi posao napravljena nova nit, greške ne bi bilo. Zato se pojavi tek kad se uvede skup niti.`, { answer: `${n} ${n}` }),
    ];
  });

  const ERR = "E0521: pogled seen ne sme da izađe iz zatvorenja";
  const escapes = scene({
    id: "greska", tab: "4. E0521", name: "Pogled van with", file: "view_escapes", fails: "E0521", title: "'static važi za program, a nit traje kraće",
    lead: "Piše <code>static</code>, pa deluje da pogled sme da važi do kraja programa. Slika pokazuje šta bi ostalo od njega kad nit nestane.",
    pro: "Pogled ne može da nadživi nit", con: "Sav rad sa vrednošću mora da stane u zatvorenje, ili da se iznese kopija",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0521]: borrowed data escapes outside of closure</code>, i uz to <code>\`seen\` is a reference that is only valid in the closure body</code>.</p>`],
      ["Zašto with, a ne obično &", `<p>Prevodilac ne prati trajanje niti kao što prati trajanje bloka, pa nema oznaku kojom bi rekao „dok ova nit živi“. Zato pogled postoji samo u zatvorenju: dok ono radi, sigurno radi i nit. <code>'static</code> bi bilo netačno, a to je jedino što bi inače moglo da piše.</p>`],
      ["Kako se popravlja", `<ul><li>Iznesi vrednost, a ne pogled: <code>get</code> za <code>Copy</code>, <code>with_borrow(|v| v.clone())</code> ili <code>take()</code> za ostalo.</li>
        <li>Unesi posao u zatvorenje, umesto da vrednost iznosiš iz njega.</li>
        <li>Ako vrednost stvarno treba drugim nitima, ovo nije pravo mesto za nju. Uzmi <code>static</code> ili <code>Arc</code>.</li></ul>`],
      ["Zašto je u primeru atomski broj", `<p>Sa <code>Cell</code>-om bi program bio odbijen i iz drugog razloga, jer pogled na <code>Cell</code> ne sme u drugu nit. Ovako ostaje samo jedan.</p>`],
    ],
  }, ({ n }) => {
    const S = (k, o, f) => own(OTHER, v("SEEN", k, o), f), out = (o) => v("out", "Some(adresa)", { to: `${OTHER}.SEEN`, borrow: true, ...o }), OUT = "out = Some(seen);", E = { error: ERR }, peek = (...vars) => ({ name: "peek", vars });
    const lk = (o) => v("look", "adresa", { to: `${OTHER}.SEEN`, borrow: true, ...o });
    return [
      st(["radi", null], [run()], [], [0, 0], START, "Prazan okvir."),
      st(["radi", "radi"], [run(H(ON)), nit(), peek(v("out", "None", ON)), S(0)], [], [0, 0], ["let other = thread::spawn(move || peek(n));", "let mut out = None;"], `Druga nit zove ${code("peek")}. Njen ${code("SEEN")} je napravljen od početne vrednosti.`),
      st(["čeka", "radi"], [run(H()), nit(), peek(v("out", "None")), S(n, ON)], [], [0, 0], "seen.store(n, Ordering::Relaxed);", `U zatvorenju se kroz pogled ${code("seen")} upisuje ${code(n)}. To je ispravno.`),
      st(["čeka", "radi"], [run(H()), nit(), peek(v("out", "None", BAD)), S(n)], [], [0, 0], OUT, `Ovaj red bi pogled zapamtio u promenljivoj <b>izvan</b> zatvorenja. Prevodilac staje ovde.`, E),
      st(["čeka", "radi"], [run(H()), nit(), peek(out(ON)), S(n)], [], [0, 0], OUT, `Da se prevede, ${code("out")} bi držao adresu mesta koje pripada drugoj niti. Dok ona radi, adresa je dobra.`, E),
      st(["radi", null], [run(v("other", "gotova"), lk({ bad: true, borrow: false, ...BAD })), S("?", {}, { gone: true })], [], [0, 0], "let look = other.join().unwrap();", `Nit se završila, i njenog prostora više nema. U glavnoj niti je ostala adresa, a na njoj više nema ničega što bi smelo da se čita.`, { ...E }),
      st(["radi", null], [run(v("other", "gotova"), lk({ bad: true, borrow: false, ...BAD }), v("rezultat", "?", BAD)), S("?", {}, { gone: true })], [], [0, 0], "look.load(Ordering::Relaxed)", `Čitanje bi dalo bilo šta. Reč ${code("static")} u ${code("thread_local!")} zato ne znači „do kraja programa“, nego samo da promenljiva nije ni u jednom pozivu.`, { ...E, answer: "ne prevodi se: E0521" }),
    ];
  });

  LC.start({
    title: "Thread-local storage", group: "Static", home: "memory/index.html", strict: true,
    summary: "thread_local!: jedno ime, a svaka nit ima svoju vrednost, koja nastaje pri prvoj upotrebi i nestaje sa niti.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Jedan", values: { n: "1" } }, { label: "Četiri", values: { n: "4" } }],
      parse({ n }) {
        if (!/^\s*[1-4]\s*$/.test(n)) throw new Error("Broj od 1 do 4.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 4) }),
      valid: ({ n }, answer, { id }) => answer === { upotreba: String(n), brojaci: `${n + 1} = 1 + ${n}`, ostatak: `${n} ${n}`, greska: "ne prevodi se: E0521" }[id],
    },
    scenes: [firstUse, twoCounters, reused, escapes],
    compare: {
      tab: "Pravila", verdictTitle: "Pripada niti: ni pozivu, ni poslu, ni programu",
      verdict: () => `<table><thead><tr><th></th><th>koliko primeraka</th><th>nastaje</th><th>nestaje</th><th>izmena traži</th></tr></thead><tbody>
        <tr><td><code>let</code></td><td>po jedan za svaki poziv</td><td>kad se stigne do reda</td><td>na kraju bloka</td><td><code>mut</code></td></tr>
        <tr><td><code>thread_local!</code></td><td>po jedan za svaku nit koja ga koristi</td><td>pri prvoj upotrebi</td><td>sa niti</td><td><code>Cell</code> ili <code>RefCell</code></td></tr>
        <tr><td><code>static</code></td><td>jedan</td><td>sa programom</td><td>nikad</td><td>atomski tip ili bravu</td></tr></tbody></table>
        <p>Prvo probaj argument. <code>thread_local!</code> uzmi kad vrednost treba duboko u kodu kroz koji ne može da se prosledi, i kad je svejedno koja je nit u pitanju: pomoćni bafer, brojač za merenje, generator slučajnih brojeva.</p>`,
      article: [
        ["Kad ne pomaže", `<ul><li><b>Zbir svih niti.</b> Niko ne može da obiđe tuđe primerke. Svaka nit mora sama da preda svoj.</li>
          <li><b>Podatak o poslu.</b> Posao i nit nisu isto čim se niti ponovo koriste, kao u trećem programu. Kod <a href="../async_futures/index.html">async</a> koda posao može i usred rada da nastavi u drugoj niti, ako ga izvršilac tamo premesti, i tada ne bi zatekao svoju vrednost.</li>
          <li><b>Mnogo niti i velika vrednost.</b> Memorija se množi brojem niti koje je koriste.</li></ul>`],
        ["Primer iz ovog projekta", `<p>Testovi na nekoliko stranica ove celine broje traženja memorije pomoću sopstvenog dodeljivača. Brojač je u <code>thread_local!</code>, jer testovi idu uporedo, svaki u svojoj niti. Sa jednim <code>static</code> brojačem bi jedan test brojao i tuđa traženja.</p>`],
        ["Povezane stranice", `<ul><li><a href="../static_memory/index.html"><b>Static memory</b></a>: jedno mesto za ceo program.</li>
          <li><a href="../thread_functions/index.html#thread_local"><b>Thread functions</b></a>: najkraći primer, uz ostale funkcije iz <code>std::thread</code>.</li>
          <li><a href="../shared_state/index.html"><b>Shared state between threads</b></a>: kad niti stvarno treba da menjaju isto.</li>
          <li><a href="../cell_types/index.html"><b>Cell and OnceCell</b></a>: izmena kroz <code>&amp;</code> u jednoj niti.</li><li><a href="../counting_allocator/index.html"><b>Counting allocator</b></a>: brojač po niti, da uporedni testovi ne smetaju jedan drugom.</li><li><a href="../executable_sections/index.html"><b>What is in the executable</b></a>: ista podela na početnu vrednost i nule, za obične <code>static</code> promenljive.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/macro.thread_local.html" target="_blank" rel="noopener">thread_local!</a>, <a href="https://doc.rust-lang.org/std/thread/struct.LocalKey.html" target="_blank" rel="noopener">LocalKey</a> i <a href="https://doc.rust-lang.org/error_codes/E0521.html" target="_blank" rel="noopener">E0521</a>.</p>`],
      ],
    },
  });
})();
