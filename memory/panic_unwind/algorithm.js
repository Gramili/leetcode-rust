// Panic and unwinding: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const frame = (name) => (...vars) => ({ name, vars }), run = frame("run"), load = frame("load"), check = frame("check"), add = frame("add");
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", TITLE = 'let title = String::from("ulaz");', PANIC = 'panic!("nije broj")', CALL = "let n = check(&first);";
  const str = (name, t, to, o) => v(name, `ptr, len ${t.length}, cap ${t.length}`, { to, ...o });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const NOTE = "poruka panike: &str", note = (o = {}) => ({ id: "p", title: NOTE, text: "„nije broj“", ...o });

  // Ista tri okvira u prva dva programa; svaki ima bar jednog vlasnika.
  const title = (o) => str("title", "ulaz", "t", o), first = (t, o) => str("first", t, "a", o), second = (o) => str("second", "kg", "b", o), clean = (t, o) => str("clean", t, "c", o);
  const letters = (id, who, t, o = {}) => ({ id, title: `slova od ${who}`, cells: [...t], ...o });
  /** Blokovi po redu nastajanja; `n` je koliko ih je nastalo, `gone` koji su pušteni. */
  const heap = (t, n, gone = "") => [["t", "title", "ulaz"], ["a", "first", t], ["b", "second", "kg"], ["c", "clean", t]].slice(0, n).map(([id, who, x]) => letters(id, who, x, gone.includes(id) ? FREED : {}));
  const opening = (t, intro) => [
    begin(intro),
    { stack: [run(title(ON))], heap: heap(t, 1), count: [1, 0], hl: [TITLE], say: `Prvi okvir, prvi vlasnik.` },
    { stack: [run(title()), load(first(t, ON), second(ON))], heap: heap(t, 3), count: [3, 0], hl: ["let first = String::from(text);", 'let second = String::from("kg");'], say: `${code("run")} čeka, a ${code("load")} dobija svoj okvir i dva vlasnika.` },
    { stack: [run(title()), load(first(t), second()), check(clean(t, ON))], heap: heap(t, 4), count: [4, 0], hl: ["let clean = String::from(word.trim());"], say: `Treći okvir. ${code("check")} radi, a dva okvira iznad čekaju svaki na svom redu.` },
  ];

  const P1 = "panika: nije broj", CR = { error: P1, crash: "nije broj" };
  const passing = {
    id: "razmotavanje", tab: "1. Razmotavanje", name: "Panika prolazi kroz sve", file: "passing", crashes: "nije broj", title: "Okviri se zatvaraju jedan po jedan", ...pic(450),
    lead: "Tri funkcije su pozvane jedna iz druge, i u svakoj je neki <code>String</code>. U najdubljoj nastane panika. Nijedna više neće završiti svoj posao, ali će svaka osloboditi svoje.",
    pro: "Ništa ne ostaje za panikom: ni slova, ni otvoren fajl, ni zaključana brava", con: "Ostatak svake funkcije na putu se preskače",
    article: [
      ["Šta je razmotavanje", `<p>Običan povratak iz funkcije vrati se u onu koja ju je pozvala, i ona nastavlja. Kod panike se ide istim putem, ali niko ne nastavlja: u svakom okviru se pozove <code>drop</code> za ono što je u tom trenutku živo, pa se pređe na sledeći. Engleski naziv je <i>unwinding</i>.</p>`],
      ["Red je isti kao inače", `<p>Od najnovijeg okvira ka najstarijem, a u svakom okviru promenljive unazad, kao na stranici <a href="../drop_order/index.html">Drop order</a>. Test <code>owners_leave_in_the_usual_order</code> pušta iste funkcije sa panikom i bez nje. Red nestajanja je isti, samo bez onoga što je trebalo da se uradi između.</p>`],
      ["Šta se pušta, a šta ne", `<p>Pušta se samo ono što postoji. Promenljiva koja još nije nastala nema šta da oslobodi, a premeštena je već nečija tuđa. Zato ni panika usred posla ne oslobađa dvaput. Test: <code>a_moved_value_leaves_once</code>.</p>`],
      ["Poruka stiže pre čišćenja", `<p>Red <code>thread 'main' panicked at …</code> ispisuje se na izlaz za greške pre prvog <code>drop</code>-a. Zato poruke iz <code>drop</code>-ova u terminalu stoje ispod nje.</p>`],
      ["Kako se program završi", `<p>Kad panika izađe i iz <code>main</code>-a, program se gasi sa kodom 101. U drugoj niti gasi se samo ta nit, a za paniku sazna onaj ko pozove <code>join</code>; vidi <a href="../thread_functions/index.html#pokusaj">Thread functions</a>. Prepunjen stack nije panika: tamo se ne pušta ništa. To je <a href="../recursion/index.html#prepunjen">Stack overflow</a>.</p>`],
      ["Šta nije nacrtano", `<p>Memorija koju za sebe uzme sama panika. Poruka koju ona nosi nacrtana je u sledećem programu, jer je tamo neko i dobije.</p>`],
    ],
    frames({ text: t }) {
      return [
        ...opening(t, "Funkcija <code>run</code> zove <code>load</code>, a ona <code>check</code>. Pratićemo šta ostaje kad najdublja stane."),
        { stack: [run(title()), load(first(t), second()), check(clean(t, BAD))], heap: heap(t, 4), count: [4, 0], ...CR, hl: ["let Ok(n) = clean.parse() else {", PANIC], say: `${code(t)} nije broj. Panika nastaje ovde, a sva tri okvira su još na stack-u, sa sva četiri vlasnika.` },
        { stack: [run(title()), load(first(t), second(ON))], heap: heap(t, 4, "c"), count: [4, 1], ...CR, hl: [CALL], say: `${code("check")} pušta ${code("clean")} i njegov okvir nestaje. ${code("load")} je čekao u ovom redu, ali se ne nastavlja: red ispod se preskače.` },
        { stack: [run(title(ON))], heap: heap(t, 4, "cba"), count: [4, 3], ...CR, hl: ["let n = load(text);"], say: `${code("load")} pušta svoje unazad: prvo ${code("second")}, pa ${code("first")}. Panika stiže u ${code("run")}, na red u kome je on čekao.` },
        { stack: [], heap: heap(t, 4, "cbat"), count: [4, 4], ...CR, answer: "pada: nije broj", hl: ["let n = load(text);"], say: `Odlazi i ${code("title")}. Četiri puta traženo, četiri puta oslobođeno, a nijedna funkcija nije vratila rezultat. Isto se dalje dešava u ${code("main")}-u, i program se gasi.` },
      ];
    },
  };

  const CATCH = "let result = catch_unwind(|| load(text));", R = (o) => v("result", "Err, poruka: adresa", { to: "p", size: 16, ...o });
  const caught = {
    id: "hvatanje", tab: "2. catch_unwind", name: "Panika zaustavljena na granici", file: "caught", title: "Razmotavanje stane, a run nastavlja", ...pic(500),
    lead: "Isti pozivi, ali je <code>load</code> pozvan kroz <code>catch_unwind</code>. Razmotavanje stigne do tog mesta i tu stane. Panika postaje obična vrednost, <code>Err</code>.",
    pro: "Jedan posao koji padne ne ruši ceo program", con: "Nije zamena za Result, i ne hvata baš svaku paniku",
    article: [
      ["Šta je u Err", `<p><code>Box&lt;dyn Any + Send&gt;</code>: vrednost koju je panika nosila, bez poznatog tipa. Za <code>panic!("nije broj")</code> je to <code>&amp;str</code>, a za <code>panic!("nije broj: {n}")</code> je <code>String</code>. Čita se sa <code>downcast_ref</code>, i treba probati oba. Test: <code>what_the_error_carries</code>.</p>`],
      ["Šta je stiglo da se očisti", `<p>Sve ispod granice. <code>clean</code>, <code>second</code> i <code>first</code> su pušteni pre nego što <code>run</code> dobije <code>Err</code>. Ono što je iznad, <code>title</code>, nije ni dodirnuto.</p>`],
      ["Kada ga koristiti", `<p>Na granici na kojoj tuđi kod ne sme da obori tvoj: server koji obrađuje mnogo zahteva, radnik koji uzima poslove iz reda, dodatak u većem programu. Primer sa nadzorom i ponovnim pokretanjem je u <a href="../../architecture/actor_model/index.html">Actor model</a>. Dokumentacija izričito kaže da nije za opšte hvatanje grešaka; ono što se očekuje, kao tekst umesto broja, treba da bude <code>Result</code>. Ovde je panika samo da bi slika bila ista kao u prvom programu.</p>`],
      ["Poruka se ipak ispiše", `<p>Tekst o panici ode na izlaz za greške i kad je panika uhvaćena, jer se ispisuje pre razmotavanja. Menja se sa <code>std::panic::set_hook</code>, za ceo program odjednom.</p>`],
      ["Kad se ne hvata", `<p>Uz <code>panic = "abort"</code> razmotavanja nema, pa nema ni šta da se uhvati. Isti ovaj program, preveden sa <code>-C panic=abort</code>, ispiše poruku i prekine se. Više u tabu „Pravila“.</p>`],
    ],
    frames({ text: t }) {
      return [
        ...opening(t, "Ista tri okvira. Razlika je u tome kako <code>run</code> zove <code>load</code>.").map((f, i) => (i === 2 ? { ...f, say: `${code("load")} je pozvan kroz ${code("catch_unwind")}. Za sada se to ne primećuje: okvir i dva vlasnika su isti.` } : f)),
        { stack: [run(title()), load(first(t), second()), check(clean(t, BAD))], heap: [...heap(t, 4), note(ON)], count: [5, 0], error: P1, hl: [PANIC], say: `Panika. Uz nju ide i poruka, u svojoj kutiji na heap-u. Preuzeće je onaj ko paniku uhvati, ako takvog ima.` },
        { stack: [run(title()), load(first(t), second(ON))], heap: [...heap(t, 4, "c"), note()], count: [5, 1], error: P1, hl: [CALL], say: `${code("check")} pušta ${code("clean")}, kao i pre.` },
        { stack: [run(title(), R(ON))], heap: [...heap(t, 4, "cba"), note()], count: [5, 3], hl: [CATCH], say: `${code("load")} pušta ${code("second")} i ${code("first")}, i razmotavanje <b>staje</b>. ${code("catch_unwind")} se vraća kao svaka funkcija, a poruka sada ima vlasnika: ${code("result")}.` },
        { stack: [run(title(ON), R(ON))], heap: [...heap(t, 4, "cba"), note()], count: [5, 3], hl: ['Err(_) => format!("{title}: greška")'], say: `${code("run")} nastavlja u sledećem redu. ${code("title")} je sve vreme bio iznad granice, pa i dalje važi.` },
        { stack: [], heap: [...heap(t, 4, "cbat"), note(FREED)], count: [5, 5], answer: "ulaz: greška", hl: ['Err(_) => format!("{title}: greška")'], say: `Običan kraj funkcije: ${code("result")} pušta poruku, pa ${code("title")} svoja slova. Program ide dalje.` },
      ];
    },
  };

  const E277 = "E0277: &mut Report ne sme preko catch_unwind", GUARDED = "catch_unwind(|| add(&mut report, text))", AVG = "report.sum / report.count";
  const rep = (name, c, s, oc, os) => [v(`${name}.count`, c, oc), v(`${name}.sum`, s, os)];
  const across = {
    id: "greska", tab: "3. E0277", name: "Pola izmene", file: "across", fails: "E0277", title: "Memorija je u redu, a brojevi nisu", ...pic(330),
    lead: "Izveštaj pamti koliko je brojeva sabrano i koliki je zbir. Dodavanje menja oba, u dva koraka. Panika između njih ostavi izveštaj koji ne odgovara nijednom stanju.",
    pro: "Prevodilac upozori baš tamo gde bi pola izmene moglo da se vidi", con: "Greška se javlja i kad je izmena bezopasna",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: the type \`&amp;mut Report\` may not be safely transferred across an unwind boundary</code>, i objašnjenje: <code>\`UnwindSafe\` is implemented for \`&amp;Report\`, but not for \`&amp;mut Report\`</code>.</p>`],
      ["Razmotavanje čisti, ali ne vraća", `<p><code>drop</code> oslobodi ono što nestaje. Vrednost koja ostaje živa niko ne vraća na staro. Dok panika ide do kraja programa, to nikome ne smeta. Tek kad je neko uhvati, ima ko da vidi izveštaj na pola puta.</p>`],
      ["AssertUnwindSafe ne popravlja ništa", `<p><code>catch_unwind(AssertUnwindSafe(|| …))</code> utiša grešku. To je tvoja izjava da je stanje i posle panike ispravno. Ovde bi bila netačna: test <code>asserting_does_not_repair</code> pokazuje da prosek postane 2 umesto 4.</p>`],
      ["Ovo nije pravilo o memoriji", `<p>Pokvaren izveštaj je logička greška, a ne nedozvoljen pristup memoriji. Zato je <code>UnwindSafe</code> podsetnik koji se jednim omotačem zaobiđe, bez <code>unsafe</code>.</p>`],
      ["Zašto Mutex sme", `<p>On sam pamti da je panika prekinula nekoga dok je držao bravu. Sledeći <code>lock()</code> tada vraća <code>Err</code>, i to se zove zatrovana brava. Test: <code>a_mutex_remembers</code>.</p>`],
    ],
    frames({ text: t }) {
      const E = { heap: [], count: [0, 0], error: E277 }, P = (o) => add(v("report", "adresa", { to: "run.report.count", borrow: true, ...o }));
      return [
        begin("Potrebni su samo brojevi, pa na heap-u nema ničega."),
        { stack: [run(...rep("report", 2, 8, ON, ON))], heap: [], count: [0, 0], hl: ["let mut report = Report { count: 2, sum: 8 };"], say: `Do sada su dodata dva broja, sa zbirom ${code(8)}. Prosek je ${code(4)}.` },
        { stack: [run(...rep("report", 2, 8, BAD, BAD))], ...E, hl: [GUARDED], say: `Zatvorenje nosi ${code("&mut report")} preko granice na kojoj se panika hvata. Prevodilac staje ovde. Sledeće slike pokazuju od čega se brani.` },
        { stack: [run(...rep("report", 3, 8, ON)), P(ON)], ...E, hl: ["report.count += 1;"], say: `Prvi korak: broj dodatih je već ${code(3)}. Zbir još nije promenjen, pa se u ovom trenutku dva polja ne slažu.` },
        { stack: [run(...rep("report", 3, 8, BAD, BAD)), P(BAD)], ...E, hl: [PANIC], say: `${code(t)} nije broj, i panika prekida ${code("add")} baš između dva koraka. Do reda koji menja zbir se ne stiže.` },
        { stack: [run(...rep("report", 3, 8, BAD, BAD), v("failed", "true", ON))], ...E, hl: [GUARDED], say: `Okvir od ${code("add")} je nestao, a ${code("report")} je iznad granice i ostao je. Polja kažu: tri broja, zbir ${code(8)}. Toga nikad nije bilo.` },
        { stack: [run(...rep("report", 3, 8, BAD, BAD), v("failed", "true"), v("prosek", 2, BAD))], ...E, answer: "ne prevodi se: E0277", hl: [AVG], say: `Program bi mirno izračunao ${code("8 / 3 = 2")}. Nema pada ni upozorenja, samo pogrešan broj.` },
      ];
    },
  };

  const JOB = "let result = catch_unwind(|| add(old, text));", NOW = "let now = result.unwrap_or(old);";
  const onCopy = {
    id: "kopija", tab: "4. Rad na kopiji", name: "Rad na kopiji", file: "on_a_copy", title: "Ako padne, nestane samo kopija", ...pic(390),
    lead: "Ista greška u sredini posla. <code>add</code> ovog puta dobija svoj izveštaj i vraća nov, pa pokvareno stanje nestaje zajedno sa njegovim okvirom.",
    pro: "Stari izveštaj je ispravan, ma gde da posao stane", con: "Za veliku vrednost kopija može da bude skupa",
    article: [
      ["Zašto se sada prevodi", `<p>Zatvorenje <code>old</code> samo čita, a kopiju pravi sam poziv <code>add(old, text)</code>. Kroz <code>&amp;Report</code> niko ne može da ostavi pola izmene, pa je to <code>UnwindSafe</code>.</p>`],
      ["Posao, pa upis", `<p>Pravilo važi i bez <code>catch_unwind</code>: sve što može da pukne uradi pre prve izmene, ili nad nečim što se baca. Tek gotov rezultat upiši na pravo mesto. U ovom primeru bi pomoglo i obično premeštanje reda: prvo <code>parse</code>, pa tek onda <code>count += 1</code>.</p>`],
      ["Kad kopija nije moguća", `<p>Tada izmenu vraća čuvar: u <code>drop</code>-u proveri da li je posao završen, i ako nije, vrati staro. Radi i za paniku i za raniji izlaz sa <code>?</code>. Oblik je na stranici <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
      ["Šta radi unwrap_or", `<p>Kod <code>Ok</code> vrati nov izveštaj, a kod <code>Err</code> stari. U oba slučaja potroši <code>result</code>, pa se i poruka panike tu oslobodi.</p>`],
    ],
    frames({ text: t }) {
      const O = (o) => rep("old", 2, 8, o, o), F = (o) => v("failed", "true", o);
      return [
        begin("Isti izveštaj i isti loš ulaz."),
        { stack: [run(...O(ON))], heap: [], count: [0, 0], hl: ["let old = Report { count: 2, sum: 8 };"], say: `Dva broja, zbir ${code(8)}. Promenljiva nije ${code("mut")}: niko je neće menjati.` },
        { stack: [run(...O()), add(...rep("report", 2, 8, ON, ON))], heap: [], count: [0, 0], hl: [JOB], say: `${code("Report")} je ${code("Copy")}, pa ${code("add")} u svom okviru dobija sopstvena dva broja.` },
        { stack: [run(...O()), add(...rep("report", 3, 8, ON))], heap: [], count: [0, 0], hl: ["report.count += 1;"], say: `Prvi korak. Polja se opet ne slažu, ali samo u kopiji.` },
        { stack: [run(...O()), add(...rep("report", 3, 8, BAD, BAD))], heap: [note(ON)], count: [1, 0], error: P1, hl: [PANIC], say: `${code(t)} nije broj. Panika nastaje na istom mestu kao malopre.` },
        { stack: [run(...O(ON), R(ON))], heap: [note()], count: [1, 0], hl: [JOB], say: `Okvir od ${code("add")} je nestao, i sa njim jedino mesto na kome je pisalo ${code(3)}. ${code("old")} niko nije dirao.` },
        { stack: [run(...O(), R(), F(ON))], heap: [note()], count: [1, 0], hl: ["let failed = result.is_err();"], say: `Zabeleži se da je posao pao.` },
        { stack: [run(...O(), v("result", "", { moved: true }), F(), ...rep("now", 2, 8, ON, ON))], heap: [note(FREED)], count: [1, 1], hl: [NOW], say: `Novog izveštaja nema, pa važi stari. Poruka panike više nikome ne treba i pušta se.` },
        { stack: [], heap: [note(FREED)], count: [1, 1], answer: "true 4", hl: ['format!("{failed} {}", now.sum / now.count)'], say: `Prosek je ${code("8 / 2 = 4")}. Posao je propao, a podatak je ostao tačan.` },
      ];
    },
  };

  const P2 = "druga panika dok traje prva: proces se prekida", ABORT = { error: P2, crash: "panika u drop-u, prekid" }, BOOM = 'panic!("nije zatvoreno: {}", self.name);';
  const twice = {
    id: "dvaput", tab: "5. Panika u drop-u", name: "Druga panika", file: "twice", crashes: "panic in a destructor during cleanup", title: "Čišćenje koje i samo padne", ...pic(330),
    lead: "Razmotavanje zove <code>drop</code>, a <code>drop</code> je običan kod i može da izazove paniku. Dok prva još traje, drugoj nema gde da ode. Program se tada prekida na mestu.",
    pro: "Program ne nastavlja u stanju koje niko ne ume da opiše", con: "Ništa posle toga se ne čisti, i catch_unwind ne pomaže",
    article: [
      ["Šta se ispiše", `<p>Obe poruke, jedna za drugom, pa <code>panic in a destructor during cleanup</code> i <code>thread caused non-unwinding panic. aborting.</code> Na Linux-u proces završi signalom SIGABRT, a ne kodom 101. Test <code>a_second_panic_aborts</code> pušta program kao poseban proces i proverava signal, i to da ga <code>catch_unwind</code> nije zaustavio.</p>`],
      ["Kad je samo jedna", `<p>Isti <code>drop</code> bez prethodne panike izazove običnu paniku, koja može i da se uhvati. Test: <code>a_single_panic_in_drop_is_caught</code>. Zato se ova greška dugo ne primeti: vidi se tek kad nešto drugo već krene naopako.</p>`],
      ["Šta u drop ne ide", `<p>Ništa što može da padne: <code>unwrap</code>, <code>expect</code>, indeks van niza, <code>borrow_mut</code> na zauzetom <code>RefCell</code>-u. Ako zatvaranje može da ne uspe, daj posebnu metodu <code>close()</code> koja vraća <code>Result</code>, a u <code>drop</code>-u grešku samo zabeleži.</p>`],
      ["Kako da drop zna", `<p><code>std::thread::panicking()</code> u <code>drop</code>-u kaže da li je panika već u toku. Primer je u <a href="../thread_functions/index.html#panicking">Thread functions</a>.</p>`],
    ],
    frames({ text: t }) {
      const G = (o) => v("guard", "Guard, name: ptr", { to: "g", size: 24, ...o }), h = (o = {}) => [letters("t", "title", "ulaz", o), letters("g", "guard.name", t, o)], D = (o) => ({ name: "drop", vars: [v("self", "adresa", { to: "run.guard", borrow: true, ...o })] });
      return [
        begin("Jedan okvir, ali jedan od vlasnika ima sopstveni <code>drop</code>."),
        { stack: [run(title(ON))], heap: h().slice(0, 1), count: [1, 0], hl: [TITLE], say: `Običan tekst, napravljen prvi. Trebalo bi da nestane poslednji.` },
        { stack: [run(title(), G(ON))], heap: h(), count: [2, 0], hl: ["let guard = Guard {"], say: `${code("Guard")} pri nestajanju traži da je sve uredno zatvoreno.` },
        { stack: [run(title(), G(BAD))], heap: h(), count: [2, 0], error: P1, crash: "nije broj", hl: ["let Ok(n) = text.parse::<u32>() else {", 'panic!("nije broj")'], say: `Prva panika. Za sada je sve kao u prvom programu: počinje razmotavanje okvira ${code("run")}, unazad.` },
        { stack: [run(title(), G()), D(ON)], heap: h(), count: [2, 0], error: P1, crash: "nije broj", hl: ["fn drop(&mut self) {"], say: `${code("guard")} je napravljen poslednji, pa je prvi na redu. Za njegov ${code("drop")} se pravi nov okvir: i čišćenje je poziv funkcije.` },
        { stack: [run(title(), G(BAD)), D(BAD)], heap: h(), count: [2, 0], ...ABORT, hl: [BOOM], say: `I tu nastaje panika. Prva još nije završila razmotavanje, a sada bi trebalo da krene drugo. Rust to ne pokušava.` },
        { stack: [run(title(BAD), G(BAD)), D(BAD)], heap: h(BAD), count: [2, 0], ...ABORT, answer: "pada: druga panika", hl: [BOOM], say: `Proces se prekida. ${code("title")} nije došao na red, i nijedan od dva bloka nije oslobođen. Memoriju će uzeti sistem, ali privremen fajl ili nedovršen upis niko neće srediti.` },
      ];
    },
  };

  LC.start({
    title: "Panic and unwinding", group: "Stack", home: "memory/index.html", strict: true,
    summary: "Šta biva sa okvirima kad nastane panika: puštaju se redom, catch_unwind ih zaustavi, izmena može da ostane na pola, a panika u drop-u prekida proces.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst umesto broja", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Jedno slovo", values: { text: "x" } }, { label: "Osam slova", values: { text: "dvanaest" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica. Cifre ne mogu: tada panike ne bi ni bilo.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: (_, answer, { id }) => answer === { razmotavanje: "pada: nije broj", hvatanje: "ulaz: greška", greska: "ne prevodi se: E0277", kopija: "true 4", dvaput: "pada: druga panika" }[id],
    },
    scenes: [passing, caught, across, onCopy, twice],
    compare: {
      tab: "Pravila", verdictTitle: "Panika čisti memoriju, a ne i podatke",
      verdict: () => `<table><thead><tr><th>šta se desilo</th><th>okviri</th><th><code>drop</code></th><th>ko nastavlja</th></tr></thead><tbody>
        <tr><td>panika u glavnoj niti</td><td>zatvaraju se redom</td><td>poziva se</td><td>niko, kod 101</td></tr>
        <tr><td>panika u drugoj niti</td><td>samo te niti</td><td>poziva se</td><td>ostale niti; <code>join</code> daje <code>Err</code></td></tr>
        <tr><td>panika ispod <code>catch_unwind</code></td><td>do te granice</td><td>poziva se</td><td>red posle nje</td></tr>
        <tr><td>panika u <code>drop</code>-u dok traje druga</td><td>ostaju gde su</td><td>staje</td><td>niko, prekid</td></tr>
        <tr><td><code>panic = "abort"</code></td><td>ostaju gde su</td><td>ne poziva se</td><td>niko, prekid</td></tr>
        <tr><td>prepunjen stack</td><td>ostaju gde su</td><td>ne poziva se</td><td>niko, prekid</td></tr></tbody></table>
        <ul><li><b>Vlasnici</b> nestaju istim redom kao pri običnom povratku.</li>
        <li><b>Vrednosti iznad granice</b> ostaju kakve su bile u trenutku panike, pa i na pola izmene.</li>
        <li><b><code>drop</code></b> ne sme da izazove paniku.</li></ul>`,
      article: [
        ["panic = \"abort\"", `<p>U <code>Cargo.toml</code>, pod <code>[profile.release]</code>, može da stoji <code>panic = "abort"</code>. Panika tada ispiše poruku i odmah prekine proces, bez razmotavanja. Drugi program sa ove stranice, preveden tako, ne vrati „ulaz: greška“, nego se ugasi, a <code>drop</code> se ne pozove nijednom.</p><p>Dobitak je što prevodilac ne mora da pravi put za čišćenje, pa program može da bude manji. Cena je što jedna panika u bilo kojoj niti gasi sve. Kod koji se oslanja na <code>catch_unwind</code> ili na <code>join</code> koji vraća <code>Err</code> tada ne radi ono što piše. Biblioteka ne bira: to odlučuje onaj ko pravi konačan program.</p>`],
        ["Panika ili Result", `<p>Panika kaže: program je pogrešan, i nema smisla nastaviti. Loš unos nije takav slučaj, i u stvarnom kodu bi <code>check</code> vratio <code>Result</code>, a <code>?</code> bi zatvorio iste okvire istim redom. Razlika je u tome što se tada u potpisu vidi da posao može da ne uspe. Vidi <a href="../../rust_patterns/question_mark/index.html">Question mark</a>.</p>`],
        ["Šta drop garantuje", `<p>Da se izvrši kad vlasnik nestane, na svakom putu iz funkcije, pa i pri panici. Ne garantuje da će vlasnik nestati: prekid procesa, <code>process::exit</code> i <code>mem::forget</code> ga preskaču. Zato ono što mora da preživi pad, na primer upis na disk, ne sme da zavisi samo od <code>drop</code>-a.</p>`],
        ["Povezane stranice", `<ul><li><a href="../drop_order/index.html"><b>Drop order</b></a>: red nestajanja bez panike.</li>
          <li><a href="../refcell_runtime/index.html#panika"><b>RefCell at runtime</b></a>: čuvar koji pri panici vrati brojač.</li>
          <li><a href="../recursion/index.html"><b>Recursion and stack overflow</b></a>: pad bez ikakvog čišćenja.</li>
          <li><a href="../../rust_patterns/raii_guard/index.html"><b>RAII guard</b></a>: kako se to koristi za brave, veze i fajlove.</li><li><a href="../../rust_patterns/panic_or_result/index.html"><b>Panic or Result</b></a>: kad panika uopšte treba da se desi.</li><li><a href="../rwlock_poison/index.html"><b>RwLock and lock poisoning</b></a>: panika između dva upisa u zajednički podatak, i oznaka koju brava zapamti.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads</b></a>: panika koja čeka da se niti završe.</li><li><a href="../../rust_patterns/exit_code/index.html"><b>ExitCode instead of process::exit</b></a>: pet načina da se program završi: koji izvrše <code>drop</code> i sa kojim kodom.</li><li><a href="../../rust_patterns/track_caller/index.html"><b>#[track_caller]</b></a>: odakle fajl i red u poruci, i kako da pokažu na pozivaoca.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/panic.html" target="_blank" rel="noopener">Panic</a>, <a href="https://doc.rust-lang.org/std/panic/fn.catch_unwind.html" target="_blank" rel="noopener">catch_unwind</a>, <a href="https://doc.rust-lang.org/std/panic/trait.UnwindSafe.html" target="_blank" rel="noopener">UnwindSafe</a>, <a href="https://doc.rust-lang.org/nomicon/exception-safety.html" target="_blank" rel="noopener">Exception Safety</a> i <a href="https://doc.rust-lang.org/std/ops/trait.Drop.html#panics" target="_blank" rel="noopener">Drop, Panics</a>.</p>`],
      ],
    },
  });
})();
