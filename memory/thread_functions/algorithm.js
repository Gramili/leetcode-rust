// Thread functions: po jedna scena za svaku funkciju iz std::thread, pa kombinovani primeri. Ispod crteža je traka po nitima.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const nit = (...vars) => ({ name: "nit", thread: "other", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const str = (name, t, cap, to, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  const START = "pub fn run(text: &str) -> String {", NUM = "pub fn run(text: &str) -> usize {", FROM = "let s = String::from(text);";
  const H = v("other", "ručka niti"), TWO = ["glavna nit", "druga nit"];
  const info = (text, o = {}) => ({ id: "th", title: "podaci o niti", text, ...o }), HANDLE = (o) => v("other", "adresa", { to: "th", ...o }), EXTRA = "podaci o niti nisu brojani";
  const flag = (strong, value, o = {}) => ({ id: "flag", title: "u Arc: AtomicBool", text: `jakih ${strong}, ${value}`, ...o }), ARC = (name, o) => v(name, "adresa", { to: "flag", ...o }), GONE = (name) => v(name, "", { moved: true });
  // Korak je { who, stack, heap, count, hl, say }. Visina crteža se računa iz kadrova: broj redova ne zavisi od ulaza.
  const st = (who, stack, heap, count, hl, say, o) => ({ who, stack, heap, count, hl: [hl].flat(), say, ...o });
  const scene = (o, names, steps) => {
    const low = Math.max(...steps({ text: "hvala" }).flatMap((f) => LC.memory({ ...f, count: null, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))), mem = low + (o.fails ? 92 : 34);
    return {
      ...o, height: mem + LC.lifeline.height(names.length),
      frames: (input) => {
        const all = steps(input), rows = names.map((name, i) => ({ name, parts: all.map((f) => f.who[i]) }));
        return all.map(({ who, ...f }, at) => ({ ...f, life: { title: "ko šta radi, po koracima", legend: "jedan mogući redosled", cols: all.map((_, i) => String(i + 1)), rows, at } }));
      },
      draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
    };
  };
  const begin = (n, say, hl = START) => st(["radi", ...Array(n - 1).fill(null)], [run()], [], [0, 0], hl, say);

  const spawn = scene({
    id: "spawn", tab: "spawn", name: "thread::spawn", file: "spawn", title: "thread::spawn: nova nit",
    lead: "Pokreće zatvorenje u novoj niti i odmah se vraća. Nova nit dobija svoj stack, a ti dobijaš ručku.",
    pro: "Najkraći put do druge niti", con: "Nit ne sme da pozajmi ništa lokalno",
    article: [
      ["Potpis", `<p><code>spawn(f) -&gt; JoinHandle&lt;T&gt;</code>. <code>f</code> je zatvorenje koje se izvrši jednom, a <code>T</code> je ono što vrati. I <code>f</code> i <code>T</code> moraju da budu <code>Send</code>, jer prelaze u drugu nit, i <code>'static</code>, jer nit sme da nadživi funkciju koja ju je pokrenula.</p>`],
      ["Šta je JoinHandle", `<ul><li><code>join()</code>: sačeka kraj i vrati <code>Ok(rezultat)</code>, ili <code>Err</code> ako je nit paničila.</li><li><code>is_finished()</code>: pita da li je gotova, bez čekanja.</li><li><code>thread()</code>: daje <code>Thread</code>, preko koga se čita ime i šalje <code>unpark</code>.</li></ul>`],
      ["Ako ručku baciš", `<p>Nit nastavlja sama, i više ne možeš da je sačekaš. Kad se <code>main</code> završi, program se gasi i prekida sve niti koje još rade, usred posla. Zato <code>join</code> skoro uvek treba.</p>`],
      ["Česta greška", `<p><code>thread::spawn(move || text.len())</code>, gde je <code>text: &amp;str</code> parametar, daje E0521: pogled pripada pozivaocu, a nit može da traje duže. Uzmi vlasništvo, kao ovde, ili <code>thread::scope</code>. Više o predaji je na stranici <a href="../threads/index.html">Threads and Arc</a>.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const n = t.length, cap = Math.max(8, 2 * n), w = `${t}!`, h = { id: "h", title: "slova od s", cells: [...t] }, h2 = { id: "h2", title: "slova, novo mesto", cells: [...w], cap }, SP = "let other = thread::spawn(move || {";
    return [begin(2, "Za sada radi samo glavna nit. Ispod slike je traka: šta koja nit radi u kom koraku."),
      st(["radi", null], [run(str("s", t, n, "h", ON))], [h], [1, 0], "let mut s = String::from(text);", `${code("s")} je na stack-u glavne niti.`),
      st(["radi", "radi"], [run(GONE("s"), H), nit(str("s", t, n, "h", ON))], [h], [1, 0], SP, `${code("spawn")} se vraća odmah. ${code("s")} je prešao na stack nove niti, a glavna sme da nastavi svoj posao.`),
      st(["čeka", "radi"], [run(GONE("s"), H), nit(str("s", w, cap, "h2", ON))], [{ ...h, ...FREED }, h2], [2, 1], ["s.push('!');", "other.join().unwrap()"], `Druga nit menja tekst, i pri tom ga seli na veće mesto. Glavna je stigla do ${code("join")}, i stoji dok druga ne završi.`),
      st(["radi", null], [{ name: "pozivalac", vars: [str("rezultat", w, cap, "h2", { state: "found" })] }], [{ ...h, ...FREED }, h2], [2, 1], "other.join().unwrap()", `${code("join")} predaje ono što je nit vratila. Tekst se vratio kao vlasništvo, bez kopiranja slova.`, { answer: w }),
    ];
  });

  const scoped = scene({
    id: "scope", tab: "scope", name: "thread::scope", file: "scope", title: "thread::scope: niti koje smeju da pozajme",
    lead: "Sve niti pokrenute unutar bloka završe pre nego što se blok završi. Zato smeju da gledaju, pa i da menjaju tvoje promenljive.",
    pro: "Nema ni move ni Arc-a, a join je automatski", con: "Niti ne mogu da prežive blok",
    article: [
      ["Potpis", `<p><code>scope(|scope| { ... })</code>. Unutra se niti prave sa <code>scope.spawn(...)</code>. Ono što blok vrati, vrati i <code>scope</code>.</p>`],
      ["Kako dve niti smeju da pišu", `<p>Jedna menja samo <code>len</code>, a druga samo <code>vowels</code>. To su dve odvojene pozajmice za izmenu, pa nema sukoba. Kad obe hoće istu, dobija se E0499; to je poslednji primer na ovoj stranici.</p>`],
      ["Ako neka nit paniči", `<p>Ako nisi sam pozvao <code>join</code> na njenoj ručki, ceo <code>scope</code> paniči kad sve niti završe. Ako jesi, dobiješ <code>Err</code> i odlučuješ sam, kao u primeru „Ponovni pokušaj“.</p>`],
    ],
  }, ["glavna nit", "prva nit", "druga nit"], ({ text: t }) => {
    const n = t.length, k = (t.match(/[aeiou]/g) ?? []).length, h = { id: "h", title: "slova", cells: [...t] }, s = (o) => str("s", t, n, "h", o), look = (name, to, o) => v(name, "adresa", { to: `run.${to}`, borrow: true, ...o });
    const A = (o) => ({ name: "prva", thread: "u bloku scope", vars: [look("s", "s"), look("len", "len", o)] }), B = (o) => ({ name: "druga", thread: "u bloku scope", vars: [look("s", "s"), look("vowels", "vowels", o)] }), R = (a, b, o) => run(s(), v("len", a, o), v("vowels", b, o));
    return [begin(3, "Prazan okvir."),
      st(["radi", null, null], [R(0, 0, ON)], [h], [1, 0], [FROM, "let (mut len, mut vowels) = (0, 0);"], `Tekst i dva broja, sve u glavnoj niti.`),
      st(["radi", "radi", null], [R(0, 0), A(ON)], [h], [1, 0], "scope.spawn(|| len = s.len());", `Prva nit ne dobija ništa u vlasništvo. Ima samo dve adrese na stack-u glavne niti: jednu za čitanje, jednu za upis.`),
      st(["radi", "radi", "radi"], [R(n, 0), A(), B(ON)], [h], [1, 0], "scope.spawn(|| vowels", `Druga gleda isti tekst, a piše na drugo mesto. Prva je za to vreme već upisala ${code(n)}.`),
      st(["čeka", null, "radi"], [R(n, k), B()], [h], [1, 0], "}); // ovde se čekaju obe niti", `Na kraju bloka glavna nit čeka sve koje su u njemu pokrenute. Nema nijednog napisanog ${code("join")}-a.`),
      st(["radi", null, null], [R(n, k, ON)], [h], [1, 0], 'format!("{s} {len} {vowels}")', `Niti više nema, ni njihovih pogleda, pa se promenljive opet slobodno koriste.`),
      st(["radi", null, null], [], [{ ...h, ...FREED }], [1, 1], 'format!("{s} {len} {vowels}")', `Tekst oslobađa glavna nit, koja mu je sve vreme bila vlasnik.`, { answer: `${t} ${n} ${k}` }),
    ];
  });

  const sleep = scene({
    id: "sleep", tab: "sleep", name: "thread::sleep", file: "sleep", title: "thread::sleep: stani bar toliko",
    lead: "Zaustavlja nit koja ga pozove, i nijednu drugu. Za to vreme ne troši procesor.",
    pro: "Jednostavna pauza", con: "Ne može da se prekine pre vremena",
    article: [
      ["Bar toliko, a ne tačno toliko", `<p>Sistem sme da probudi nit i kasnije, ako je zauzet ili mu je sat grub. Zato program proverava <code>&gt;=</code>, a ne <code>==</code>.</p>`],
      ["Kad treba, a kad ne", `<ul><li>Dobro: razmak između dva pokušaja, ili posao koji se ponavlja na nekoliko sekundi.</li><li>Loše: „sačekaj 100 ms, dotle će druga nit valjda završiti“. To je nagađanje. Za čekanje niti služi <code>join</code>, a za čekanje događaja <code>park</code>, kanal ili <code>Condvar</code>.</li></ul>`],
      ["U async kodu", `<p>Zaustavi celu nit, pa i sve druge zadatke koji na njoj rade. Tamo se koristi pauza iz same async biblioteke, na primer <code>tokio::time::sleep</code>.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const n = t.length, P = v("pause", "20 ms"), I = v("start", "trenutak"), J = "other.join().unwrap();";
    return [begin(2, "Prazan okvir. Heap ovde nije potreban."),
      st(["radi", null], [run({ ...P, ...ON }, { ...I, ...ON })], [], [0, 0], ["let pause = Duration::from_millis(20);", "let start = Instant::now();"], `Dužina pauze i trenutak početka su obične vrednosti na stack-u.`),
      st(["radi", "spava"], [run(P, I, H), nit({ ...P, ...ON })], [], [0, 0], "thread::sleep(pause)", `Druga nit odmah zaspi. Njen stack postoji, ali se na njemu ništa ne dešava.`),
      st(["radi", "spava"], [run(P, I, H, v("n", n, ON)), nit(P)], [], [0, 0], "let n = text.len();", `Glavna nit radi dalje kao da se ništa nije desilo.`),
      st(["čeka", "spava"], [run(P, I, H, v("n", n)), nit(P)], [], [0, 0], J, `Sada i glavna stoji, ali iz drugog razloga: čeka kraj druge niti, a ne istek vremena.`),
      st(["radi", null], [run(P, I, v("n", n), v("enough", "true", ON))], [], [0, 0], "let enough = start.elapsed() >= pause;", `Prošlo je bar 20 ms. Koliko tačno, razlikuje se od pokretanja do pokretanja.`),
      st(["radi", null], [], [], [0, 0], 'format!("{n} {enough}")', `Kraj.`, { answer: `${n} true` }),
    ];
  });

  const yielding = scene({
    id: "yield_now", tab: "yield_now", name: "thread::yield_now", file: "yield_now", title: "thread::yield_now: pusti druge, pa ja",
    lead: "Kaže sistemu: trenutno nemam šta da radim, daj jezgro nekom drugom. Nit ostaje spremna i nastavlja čim opet dođe na red.",
    pro: "Kratko čekanje bez uspavljivanja", con: "Ako čekanje potraje, i dalje troši procesor",
    article: [
      ["Ovo je samo molba", `<p>Sistem sme i da odmah vrati istu nit, ako nema druge spremne. Zato program mora da bude ispravan i kad <code>yield_now</code> ne uradi ništa. Petlja to obezbeđuje: proverava uslov svaki put.</p>`],
      ["Kada ga koristiti", `<p>Retko. Ima smisla kad se zna da je čekanje izuzetno kratko. Za sve ostalo je <code>park</code>, kanal ili <code>Condvar</code>: tamo nit stvarno spava dok je neko ne probudi.</p>`],
      ["Šta znače Release i Acquire", `<p>Ko pročita <code>true</code> sa <code>Acquire</code>, vidi i sve što je druga nit upisala pre <code>store</code> sa <code>Release</code>. Ovde nema drugih podataka, ali je to uobičajen par kad zastavica znači „spremno je“.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const R = (...x) => run(ARC("ready"), GONE("flag"), ...x), LOOP = "while !ready.load(Ordering::Acquire) {", STORE = "thread::spawn(move || flag.store(true, Ordering::Release));";
    return [begin(2, "Prazan okvir."),
      st(["radi", null], [run(ARC("ready", ON), ARC("flag", ON))], [flag(2, "false")], [1, 0], ["let ready = Arc::new(AtomicBool::new(false));", "let flag = Arc::clone(&ready);"], `Zastavica je na heap-u, jer je vide obe niti. Ručke su dve.`),
      st(["radi", "radi"], [R(H), nit(ARC("flag", ON))], [flag(2, "false")], [1, 0], STORE, `Druga nit kreće, ali još nije stigla da upiše.`),
      st(["prepušta", "radi"], [R(H), nit(ARC("flag"))], [flag(2, "false")], [1, 0], [LOOP, "thread::yield_now();"], `Glavna pročita ${code("false")} i prepusti jezgro. Ovo može da se ponovi više puta, ili nijednom.`),
      st(["prepušta", "radi"], [R(H), nit(ARC("flag"))], [flag(2, "true", ON)], [1, 0], STORE, `Druga nit je došla na red i upisala ${code("true")}.`),
      st(["radi", null], [R(H)], [flag(1, "true")], [1, 0], LOOP, `Glavna opet proverava, vidi ${code("true")} i izlazi iz petlje. Druga nit je gotova, i njena ručka je nestala.`),
      st(["radi", null], [], [flag(0, "true", FREED)], [1, 1], 'format!("{text}: spremno")', `Kraj.`, { answer: `${t}: spremno` }),
    ];
  });

  const current = scene({
    id: "current", tab: "current", name: "thread::current", file: "current", title: "thread::current: ko sam ja",
    lead: "Vraća ručku <code>Thread</code> niti koja ga je pozvala. Preko nje se čitaju oznaka i ime, i šalje <code>unpark</code>.",
    pro: "Svaka nit može da sazna ko je", con: "Iz njega se ne vidi šta druge niti rade",
    article: [
      ["Šta ima u Thread", `<ul><li><code>id()</code>: <code>ThreadId</code>, jedinstven dok program traje. Služi za poređenje, a ne za čitanje; broj sa slike je izmišljen.</li><li><code>name()</code>: ime, ako postoji. Glavna nit se zove „main“, a nit iz <code>spawn</code> nema ime.</li><li><code>unpark()</code>: budi tu nit.</li></ul>`],
      ["Thread nije JoinHandle", `<p><code>Thread</code> može da se kopira sa <code>clone</code> i da ga ima više niti, ali preko njega ne može da se čeka kraj. To sme samo <code>JoinHandle</code>, i postoji jedan.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const here = (o) => v("here", "ThreadId(1)", o), C = [0, 0, EXTRA], ME = "let me = thread::current();", JOIN = "let (there, unnamed) = other.join().unwrap();";
    return [begin(2, "Prazan okvir."),
      st(["radi", null], [run(here(ON))], [], C, "let here = thread::current().id();", `Glavna nit pita za svoju oznaku.`),
      st(["radi", "radi"], [run(here(), HANDLE(ON)), nit()], [info("ThreadId(2), bez imena")], C, "let other = thread::spawn(|| {", `Uz svaku nit idu i podaci o njoj. Ručka ${code("other")} vodi do njih.`),
      st(["radi", "radi"], [run(here(), HANDLE()), nit(v("me", "adresa", { to: "th", ...ON }))], [info("ThreadId(2), bez imena")], C, ME, `Isti poziv kao maločas, ali iz druge niti, pa je i odgovor drugi. Obe ručke vode na iste podatke.`),
      st(["čeka", "radi"], [run(here(), HANDLE()), nit(v("me", "adresa", { to: "th" }), v("rezultat", "ThreadId(2), true", ON))], [info("ThreadId(2), bez imena")], C, ["(me.id(), me.name().is_none())", JOIN], `Vraćaju se oznaka i odgovor na pitanje „nemaš ime?“.`),
      st(["radi", null], [run(here(), v("there", "ThreadId(2)", ON), v("unnamed", "true", ON))], [info("", FREED)], C, JOIN, `Nit je završila, a njena oznaka ostaje kao običan broj.`),
      st(["radi", null], [], [info("", FREED)], C, 'format!("{text} {} {unnamed}", here != there)', `Oznake su različite, i nit nije imala ime.`, { answer: `${t} true true` }),
    ];
  });

  const builder = scene({
    id: "builder", tab: "Builder", name: "thread::Builder", file: "builder", title: "thread::Builder: nit sa imenom i veličinom stack-a",
    lead: "Isto što i <code>spawn</code>, ali se prethodno podesi ime i veličina stack-a, a neuspeh se dobije kao <code>Err</code>.",
    pro: "Ime se vidi u poruci o panici", con: "Duže za pisanje, i vraća Result",
    article: [
      ["Zašto nitima davati ime", `<p>Poruka o panici počinje imenom: <code>thread 'hvala' panicked at ...</code>. Bez imena piše da je nit bez naziva, a kad ih ima dvadeset, to ne pomaže. Ime se često vidi i u alatima sistema, ponekad skraćeno.</p>`],
      ["Veličina stack-a", `<p>Podrazumevano je 2 MB. Povećava se za duboku rekurziju, a smanjuje kad niti ima mnogo. <code>stack_size</code> je najmanja veličina: sistem sme da da i više. Za glavnu nit ovo ne važi, njen stack određuje sistem.</p>`],
      ["spawn koji ne uspe", `<p><code>thread::spawn</code> paniči ako sistem ne može da napravi nit. <code>Builder::spawn</code> vraća <code>io::Result</code>, pa server može da odbije zahtev umesto da padne.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const n = t.length, inf = info(`ime „${t}“, stack 256 KB`), name = { id: "h", title: "slova od name", cells: [...t] }, ASK = ".spawn(|| thread::current().name().map(String::from))", JOIN = "let name = other.join().unwrap().unwrap_or_default();";
    return [begin(2, "Prazan okvir."),
      st(["radi", null], [run(v("(Builder)", "ime, 256 KB", ON))], [], [0, 0, EXTRA], ["let other = thread::Builder::new()", ".stack_size(256 * 1024)"], `Za sada su to samo podešavanja. Nijedna nit još nije nastala.`),
      st(["radi", "radi"], [run(HANDLE(ON)), nit()], [inf], [0, 0, EXTRA], ASK, `${code("spawn")} pravi nit po tim podešavanjima. Ime je uz nit, a ne na njenom stack-u.`),
      st(["čeka", "radi"], [run(HANDLE()), nit(str("rezultat", t, n, "h", ON))], [inf, name], [1, 0, EXTRA], [ASK, JOIN], `Nit pročita svoje ime i napravi kopiju. Samo ime pripada podacima o niti, pa pogled na njega ne bi smeo da se vrati.`),
      st(["radi", null], [run(str("name", t, n, "h", ON))], [info("", FREED), name], [1, 0, EXTRA], JOIN, `Kopija je stigla u glavnu nit.`),
      st(["radi", null], [], [info("", FREED), { ...name, ...FREED }], [1, 1, EXTRA], 'format!("nit {name}")', `Kraj.`, { answer: `nit ${t}` }),
    ];
  });

  const token = (has, o) => info(`dozvola: ${has ? "ima" : "nema"}`, o);
  const park = scene({
    id: "park", tab: "park", name: "thread::park", file: "park", title: "thread::park i unpark: spavaj dok te ne pozovem",
    lead: "Nit stane dok joj neko ne pošalje <code>unpark</code>. Ne troši procesor, i ne zna se unapred koliko će čekati.",
    pro: "Buđenje tačno kad treba", con: "Uz njega mora da ide i uslov, jer buđenje sme da bude lažno",
    article: [
      ["Dozvola", `<p>Uz svaku nit stoji jedna dozvola, koje ima ili nema. <code>unpark</code> je postavi, a <code>park</code> je potroši i prođe. Ako je nema, čeka. Zato redosled nije važan: <code>unpark</code> poslat pre <code>park</code>-a se pamti. To proverava test <code>unpark_before_park_is_remembered</code>.</p>`],
      ["Ne sabira se", `<p>Deset poziva <code>unpark</code> daje jednu dozvolu, a ne deset. Zato se njime javlja „pogledaj ponovo“, a ne „stiglo je još jedno“. Za brojanje poruka služi kanal.</p>`],
      ["Zašto petlja", `<p><code>park</code> sme da se vrati i bez <code>unpark</code>-a. Istinu govori zastavica, a <code>park</code> samo štedi procesor između dve provere. Redosled u glavnoj niti je zato: prvo zastavica, pa <code>unpark</code>.</p>`],
      ["Šta koristiti u aplikaciji", `<p>Najčešće kanal ili <code>Mutex</code> sa <code>Condvar</code>-om, koji su građeni od ovakvih delova. <code>park</code> je dobar kad tačno znaš koju jednu nit budiš.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const C = [1, 0, EXTRA], R = (...x) => run(ARC("ready"), GONE("flag"), ...x), LOOP = "while !flag.load(Ordering::Acquire) {", P = "thread::park();";
    return [begin(2, "Prazan okvir."),
      st(["radi", null], [run(ARC("ready", ON), ARC("flag", ON))], [flag(2, "false")], C, ["let ready = Arc::new(AtomicBool::new(false));", "let flag = Arc::clone(&ready);"], `Zastavica govori da li je spremno.`),
      st(["radi", "parkirana"], [R(HANDLE()), nit(ARC("flag", ON))], [flag(2, "false"), token(false)], C, [LOOP, P], `Druga nit pročita ${code("false")} i pozove ${code("park")}. Dozvole nema, pa staje.`),
      st(["radi", "parkirana"], [R(HANDLE()), nit(ARC("flag"))], [flag(2, "true", ON), token(false)], C, "ready.store(true, Ordering::Release);", `Glavna postavlja zastavicu. Druga nit to <b>ne vidi</b>, jer spava.`),
      st(["radi", "parkirana"], [R(HANDLE(ON)), nit(ARC("flag"))], [flag(2, "true"), token(true, ON)], C, "other.thread().unpark();", `${code("unpark")} daje dozvolu baš toj niti, preko njene ručke.`),
      st(["čeka", "radi"], [R(HANDLE()), nit(ARC("flag", ON))], [flag(2, "true"), token(false)], C, [LOOP, "let state = other.join().unwrap();"], `Dozvola je potrošena i nit se budi. Opet proverava zastavicu, sada vidi ${code("true")} i izlazi iz petlje.`),
      st(["radi", null], [R(v("state", "„budna“", ON))], [flag(1, "true"), token(false, FREED)], C, "let state = other.join().unwrap();", `Stigao je rezultat.`),
      st(["radi", null], [], [flag(0, "true", FREED), token(false, FREED)], [1, 1, EXTRA], 'format!("{text}: {state}")', `Kraj.`, { answer: `${t}: budna` }),
    ];
  });

  const parkTimeout = scene({
    id: "park_timeout", tab: "park_timeout", name: "thread::park_timeout", file: "park_timeout", title: "thread::park_timeout: čekaj, ali ne zauvek",
    lead: "Kao <code>park</code>, ali se vraća i kad istekne zadato vreme. Od <code>sleep</code>-a se razlikuje po tome što može da se prekine.",
    pro: "Čekanje sa rokom", con: "Povratna vrednost ne kaže zašto se nit probudila",
    article: [
      ["Tri razloga za buđenje", `<p>Stigao je <code>unpark</code>, isteklo je vreme, ili je buđenje lažno. Funkcija ne kaže koji je. Zato se posle nje uvek proveravaju i zastavica i sat.</p>`],
      ["Zašto se ostatak računa ponovo", `<p>Ako se nit probudi ranije, treba da čeka još samo <b>preostalo</b> vreme. Da se svaki put čeka punih 20 ms, svako lažno buđenje bi pomerilo rok.</p>`],
      ["Zašto saturating_sub", `<p>Ako je rok već prošao, obično oduzimanje trajanja paniči, jer <code>Duration</code> ne može da bude negativan. <code>saturating_sub</code> tada daje nulu.</p>`],
    ],
  }, ["glavna nit"], ({ text: t }) => {
    const R = (...x) => run(v("ready", "false"), v("limit", "20 ms"), v("start", "trenutak"), ...x), LEFT = "let left = limit.saturating_sub(start.elapsed());";
    return [begin(1, "Ovde je dovoljna jedna nit. Trebalo bi da joj se neko javi, ali niko neće."),
      st(["radi"], [R()], [], [0, 0], ["let ready = AtomicBool::new(false);", "let limit = Duration::from_millis(20);"], `Zastavica, rok i trenutak početka.`),
      st(["radi"], [R(v("left", "oko 20 ms", ON))], [], [0, 0], [LEFT, "while !ready.load(Ordering::Acquire) {"], `Zastavica je ${code("false")}, a do roka je ostalo skoro sve vreme.`),
      st(["parkirana"], [R(v("left", "oko 20 ms"))], [], [0, 0], "thread::park_timeout(left);", `Nit spava. Budi je ili ${code("unpark")}, ili istek vremena, šta god bude pre.`),
      st(["radi"], [R(v("left", "0 ms", ON))], [], [0, 0], [LEFT, "if left.is_zero() {"], `Niko se nije javio. Ostatak je nula, pa se ne čeka ponovo.`),
      st(["radi"], [], [], [0, 0], 'return format!("{text}: isteklo");', `Funkcija se vraća sa porukom da je rok istekao.`, { answer: `${t}: isteklo` }),
    ];
  });

  const panicking = scene({
    id: "panicking", tab: "panicking", name: "thread::panicking", file: "panicking", title: "thread::panicking: da li se ruši nit u kojoj sam",
    lead: "Vraća <code>true</code> samo dok se zbog panike čisti stack te niti. Smisla ima jedino unutar <code>drop</code>.",
    pro: "drop može da razlikuje običan kraj od panike", con: "Skoro nikad ne treba van drop-a",
    article: [
      ["Panika ne preskače drop", `<p>Kad nit paniči, njene promenljive nestaju redom, kao i inače, i za svaku se pozove <code>drop</code>. Zato se brave otpuste i fajlovi zatvore. Vidi <a href="../drop_order/index.html">Drop order</a>.</p>`],
      ["Ko ovo koristi", `<p>Najpoznatiji primer je <code>Mutex</code>: njegov čuvar u <code>drop</code> pita da li je nit u panici, i ako jeste, označi bravu kao zatrovanu. Još jedna upotreba je transakcija koja se pri panici poništi, a inače potvrdi.</p>`],
      ["Panika ostaje u svojoj niti", `<p>Ostale niti rade dalje. Za paniku saznaje onaj ko pozove <code>join</code>, jer dobije <code>Err</code>. Poruka se pri tom ispiše na izlaz za greške, pa je u terminalu „Sa main“ nema. Ako je u <code>Cargo.toml</code> podešeno <code>panic = "abort"</code>, gasi se ceo program i ništa od ovoga ne važi.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const N = (name, o) => v(name, "Note, 0: ptr", { to: "flag", ...o }), R = (...x) => run(ARC("seen"), GONE("note"), ...x), DROP = "self.0.store(thread::panicking(), Ordering::Release);";
    return [begin(2, "Prazan okvir."),
      st(["radi", null], [run(ARC("seen", ON), N("note", ON))], [flag(2, "false")], [1, 0], ["let seen = Arc::new(AtomicBool::new(false));", "let note = Note(Arc::clone(&seen));"], `${code("Note")} je struktura sa jednom ručkom. Kad nestane, upisaće da li se to desilo zbog panike.`),
      st(["radi", "radi"], [R(H), nit(N("_note", ON))], [flag(2, "false")], [1, 0], "let _note = note;", `${code("Note")} je sada na stack-u druge niti.`),
      st(["čeka", "panika"], [R(H), nit(N("_note"))], [flag(2, "false")], [1, 0], 'panic!("namerno");', `Nit paniči. Ne nestaje odmah: prvo se čisti njen stack.`),
      st(["čeka", "panika"], [R(H), nit(N("_note"), v("panicking()", "true", ON))], [flag(2, "true", ON)], [1, 0], DROP, `Na red dolazi ${code("_note")}, i njegov ${code("drop")} pita. Odgovor je ${code("true")}, i on se upisuje.`),
      st(["radi", null], [R(v("failed", "true", ON))], [flag(1, "true")], [1, 0], "let failed = other.join().is_err();", `Glavna nit nije ni pala ni prekinuta. Dobila je ${code("Err")}.`),
      st(["radi", null], [], [flag(0, "true", FREED)], [1, 1], 'format!("{text} {failed} {}", seen.load(Ordering::Acquire))', `Oba odgovora su ${code("true")}. I posle panike je sve oslobođeno.`, { answer: `${t} true true` }),
    ];
  });

  const CORES = 8;
  const parallelism = scene({
    id: "available_parallelism", tab: "available_parallelism", name: "thread::available_parallelism", file: "parallelism", title: "thread::available_parallelism: koliko niti ima smisla",
    lead: "Procena koliko niti može stvarno da radi u isto vreme. Obično je to broj jezgara koja program sme da koristi.",
    pro: "Broj niti se prilagodi računaru", con: "Samo procena, i može da se promeni dok program radi",
    article: [
      ["Zašto Result i zašto NonZero", `<p>Sistem možda ne ume da odgovori, pa je rezultat <code>io::Result&lt;NonZero&lt;usize&gt;&gt;</code>. Kad odgovori, nikad nije nula, pa deljenje tim brojem ne može da padne. Uobičajena zamena za grešku je 1.</p>`],
      ["Za kakav posao", `<p>Za računanje: više niti od jezgara ga ne ubrzava, jer se smenjuju. Ako niti uglavnom čekaju mrežu ili disk, može ih biti i mnogo više, a tada je često bolji async.</p>`],
      ["Ograničenja", `<p>Uzima u obzir i neka ograničenja, na primer za kontejner na Linuxu, ali ne zna da li i drugi programi zauzimaju ista jezgra. Ne pozivaj ga u petlji: pročitaj jednom na početku.</p>`],
    ],
  }, ["glavna nit"], ({ text: t }) => {
    const w = Math.min(CORES, t.length), C = (o) => v("cores", CORES, o), W = (o) => v("workers", w, o);
    return [begin(1, "Nijedna nova nit se ovde ne pravi; samo se pita koliko bi ih imalo smisla."),
      st(["radi"], [run(C(ON))], [], [0, 0], "let cores = thread::available_parallelism()", `Na slici je odgovor ${code(CORES)}. Kod tebe je možda drugačiji, i zato ga program ne ispisuje.`),
      st(["radi"], [run(C(), W(ON))], [], [0, 0], "let workers = cores.min(text.len());", `Posla ima za najviše ${code(t.length)} niti, po slovo za svaku. Uzima se manji broj, ${code(w)}.`),
      st(["radi"], [run(C(), W(), v("fits", "true", ON))], [], [0, 0], "let fits = (1..=text.len()).contains(&workers);", `Ovo važi na svakom računaru: bar jedna nit, i nijedna bez posla.`),
      st(["radi"], [], [], [0, 0], 'format!("{text} {fits}")', `Kraj. Kako se ovaj broj koristi vidi se u tabu „Podela posla“.`, { answer: `${t} true` }),
    ];
  });

  const local = scene({
    id: "thread_local", tab: "thread_local!", name: "thread_local!", file: "local", title: "thread_local!: static, ali svakoj niti svoj",
    lead: "Izgleda kao jedna globalna promenljiva, a svaka nit ima svoj primerak. Niti se zato ne sudaraju.",
    pro: "Bez brave, i dostupno iz svake funkcije", con: "Druge niti ne vide tvoju vrednost, pa je lako zaboraviti da ih je više",
    article: [
      ["Razlika prema static", `<p><code>static</code> je jedno mesto za ceo program, i za izmenu traži atomski tip ili bravu. <code>thread_local!</code> je po jedno mesto za svaku nit, pa je dovoljan <code>Cell</code> ili <code>RefCell</code>. Uporedi sa <a href="../static_memory/index.html#brojac">brojačem na stranici Static memory</a>.</p>`],
      ["Kako se koristi", `<p>Tip je <code>LocalKey</code>. Za <code>Cell</code> postoje <code>get</code>, <code>set</code> i <code>take</code>, a opšti oblik je <code>COUNT.with(|c| ...)</code>. Vrednost se napravi kad je nit prvi put zatraži, i nestane sa njom.</p>`],
      ["Za šta služi", `<p>Pomoćni bafer koji se koristi iznova, generator slučajnih brojeva, trenutni zahtev u dnevniku. Kad može, prosledi vrednost kao argument: tada se veza vidi.</p>`],
      ["Zamka sa skupom niti", `<p>Ako iste niti obrađuju više zahteva, vrednost iz prethodnog zahteva ostaje. Na početku svakog posla je postavi iznova, kao što ovde radi prvi red.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const n = t.length, mine = (k, o) => ({ name: "samo za glavnu nit", vars: [v("COUNT", k, o)] }), its = (o) => ({ name: "samo za drugu nit", vars: [v("COUNT", 0, o)] }), GET = "thread::spawn(|| COUNT.get());";
    return [st(["radi", null], [run(), mine(0)], [], [0, 0], "static COUNT: Cell<usize> = const { Cell::new(0) };", `${code("COUNT")} nije u okviru funkcije ${code("run")}, nego u prostoru koji pripada niti. Počinje od 0.`),
      st(["radi", null], [run(), mine(n, ON)], [], [0, 0], "COUNT.set(text.len());", `Glavna nit upisuje ${code(n)}, u svoj primerak.`),
      st(["radi", "radi"], [run(H), mine(n), nit(), its(ON)], [], [0, 0], GET, `Druga nit ima svoj ${code("COUNT")}, koji opet počinje od 0. Upis iz glavne niti ovde se ne vidi.`),
      st(["čeka", "radi"], [run(H), mine(n), nit(v("rezultat", 0, ON)), its()], [], [0, 0], [GET, "let there = other.join().unwrap();"], `Isti red, isto ime, a pročitana je 0.`),
      st(["radi", null], [run(v("there", 0), v("here", n, ON)), mine(n)], [], [0, 0], "let here = COUNT.get();", `Druga nit je nestala zajedno sa svojim primerkom. U glavnoj je i dalje ${code(n)}.`),
      st(["radi", null], [mine(n)], [], [0, 0], 'format!("{here} {there}")', `Funkcija je gotova, a ${code("COUNT")} ostaje: pripada niti, a ne funkciji.`, { answer: `${n} 0` }),
    ];
  });

  const splitWork = scene({
    id: "podela", tab: "Primer: podela posla", name: "available_parallelism + scope + join", file: "split_work", number: true, title: "Kombinovano: podela posla na jezgra",
    lead: "Najčešći oblik u praksi: pitaj koliko niti ima smisla, isečci na delove, jedna nit po delu, pa saberi. Broji se slovo „a“.",
    pro: "Nijedan bajt teksta nije kopiran", con: "Za kratak posao pravljenje niti košta više nego što uštedi",
    article: [
      ["Ko šta radi", `<ul><li><code>available_parallelism</code>: koliko delova.</li><li><code>chunks</code>: isečci koji se ne preklapaju, pa nema ni brave.</li><li><code>scope</code>: dozvoljava da niti samo gledaju tekst.</li><li><code>join</code>: donosi rezultat svake niti.</li></ul>`],
      ["Zašto collect pre join-a", `<p>Iteratori su lenji. Da nema <code>collect</code>-a, prva nit bi se pokrenula i odmah sačekala, pa tek onda druga. Radile bi jedna za drugom, a rezultat bi bio tačan, pa se greška ne primeti.</p>`],
      ["Kad se isplati", `<p>Kad svaka nit ima posla bar za nekoliko stotina mikrosekundi; to je gruba mera, i ovde nije merena. Za pet slova je ovo samo prikaz. U stvarnom programu isti oblik daje paket <code>rayon</code> (nije meren ovde), sa <code>par_iter</code>.</p>`],
      ["Šta nije nacrtano", `<p>Spisak ručki <code>all</code>, koji je takođe na heap-u. Na računaru sa jednim jezgrom program napravi samo jednu nit; slika pokazuje slučaj sa više.</p>`],
    ],
  }, ["glavna nit", "prva nit", "druga nit"], ({ text: t }) => {
    const n = t.length, size = Math.ceil(n / 2), parts = [t.slice(0, size), t.slice(size)].filter(Boolean), two = parts.length > 1, EX = "spisak ručki nije brojan", C = [1, 0, EX], a = (p) => [...p].filter((c) => c === "a").length, h = (o) => ({ id: "h", title: "slova od s", cells: [...t], ...o }), R = (...x) => run(str("s", t, n, "h"), v("cores", CORES), v("size", size), ...x);
    const T = (i, r) => ({ name: ["prva", "druga"][i], thread: "u bloku scope", vars: [v("part", `ptr, len ${parts[i].length}`, { to: "h", off: i * size, borrow: true, ...(r ? {} : ON) }), ...(r ? [v("rezultat", a(parts[i]), ON)] : [])] }), both = (r) => parts.map((_, i) => T(i, r)), W = (x) => [x, two ? x : null];
    const SP = "parts.map(|p| scope.spawn(|| count(p))).collect();", SUM = "all.into_iter().map(|one| one.join().unwrap()).sum()";
    return [begin(3, "Prazan okvir.", NUM),
      st(["radi", null, null], [run(str("s", t, n, "h", ON))], [h()], C, FROM, `Tekst ostaje u glavnoj niti do kraja.`),
      st(["radi", null, null], [R()], [h()], C, "let size = s.len().div_ceil(cores.min(2));", `Jezgara je dovoljno, pa se prave najviše dve niti. Deo je ${code(size)} ${size === 1 ? "slovo" : "slova"}; deljenje ide naviše, da ništa ne ostane.`),
      st(["radi", ...W("radi")], [R(), ...both(false)], [h()], C, SP, two ? `Svaka nit dobija pogled na svoj deo: ${code(parts[0])} i ${code(parts[1])}. Delovi se ne preklapaju.` : `Tekst ima jedno slovo, pa postoji samo jedan deo i jedna nit.`),
      st(["čeka", ...W("radi")], [R(), ...both(true)], [h({ on: Object.fromEntries([...t].flatMap((c, i) => (c === "a" ? [[i, "found"]] : []))) })], C, ["part.iter().filter(|c| **c == b'a').count()", SUM], `${two ? "Obe broje u isto vreme" : "Nit broji"}, a glavna čeka. Rezultat je svakoj na sopstvenom stack-u.`),
      st(["radi", null, null], [R(v("zbir", a(t), ON))], [h()], C, SUM, `Rezultati se saberu: ${parts.map(a).join(" + ")} = ${code(a(t))}.`),
      st(["radi", null, null], [], [h(FREED)], [1, 1, EX], SUM, `Kraj. Tekst je sve vreme bio jedan.`, { answer: String(a(t)) }),
    ];
  });

  const worker = scene({
    id: "radnik", tab: "Primer: radnik u pozadini", name: "Builder + park_timeout + unpark + join", file: "worker", title: "Kombinovano: radnik koji se gasi odmah",
    lead: "Nit radi nešto svakih minut. Kad program treba da se ugasi, ne čeka se taj minut: radnik se probudi i završi uredno.",
    pro: "Gašenje bez čekanja, i bez prekidanja usred posla", con: "Zastavica, buđenje i join moraju da idu tim redom",
    article: [
      ["Tri koraka gašenja", `<ol><li><code>stop.store(true)</code>: kaži <b>šta</b> želiš.</li><li><code>unpark()</code>: probudi radnika da to vidi.</li><li><code>join()</code>: sačekaj da uredno završi.</li></ol><p>Bez drugog koraka bi gašenje trajalo do minut. Bez trećeg bi se program možda ugasio dok radnik piše u fajl.</p>`],
      ["Zašto ne sleep", `<p><code>sleep</code> ne može da se prekine. <code>park_timeout</code> je pauza koja sluša.</p>`],
      ["Šta ako unpark stigne pre park-a", `<p>Dozvola se pamti, pa sledeći <code>park_timeout</code> prođe odmah. Test <code>no_wake_up_is_lost</code> to ponavlja 500 puta: jedno izgubljeno buđenje bi ga zaustavilo na ceo minut.</p>`],
      ["Nit se ne može ugasiti spolja", `<p>Rust nema funkciju koja prekida tuđu nit, jer bi njene brave i fajlovi ostali u neredu. Nit se gasi samo tako što je zamoliš, i ona se vrati.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const C = [1, 0, EXTRA], R = (...x) => run(ARC("stop"), GONE("flag"), ...x), LOOP = "while !flag.load(Ordering::Acquire) {", D = (has, o) => info(`„${t}“, dozvola: ${has ? "ima" : "nema"}`, o);
    return [begin(2, "Prazan okvir."),
      st(["radi", null], [run(ARC("stop", ON), ARC("flag", ON))], [flag(2, "false")], C, ["let stop = Arc::new(AtomicBool::new(false));", "let flag = Arc::clone(&stop);"], `Zastavica za gašenje. Jedna ručka ostaje ovde, a druga ide radniku.`),
      st(["radi", "parkirana"], [R(HANDLE(ON)), nit(ARC("flag"))], [flag(2, "false"), D(false)], C, [".name(String::from(text))", "thread::park_timeout(Duration::from_secs(60));"], `Radnik ima ime. Uradi svoje, pa se parkira do minut. Glavna nit za to vreme radi šta hoće.`),
      st(["radi", "parkirana"], [R(HANDLE()), nit(ARC("flag"))], [flag(2, "true", ON), D(false)], C, "stop.store(true, Ordering::Release);", `Program se gasi. Prvo se postavlja zastavica; radnik je još ne vidi.`),
      st(["radi", "parkirana"], [R(HANDLE(ON)), nit(ARC("flag"))], [flag(2, "true"), D(true, ON)], C, "other.thread().unpark();", `Buđenje. Pauza se prekida, iako minut nije prošao.`),
      st(["čeka", "radi"], [R(HANDLE()), nit(ARC("flag"), v("rezultat", `„${t} je stala“`, ON))], [flag(2, "true"), D(false)], C, [LOOP, 'format!("{} je stala", me.name().unwrap_or("nit"))', "other.join().unwrap()"], `Radnik vidi ${code("true")}, izlazi iz petlje i ostavlja poruku sa svojim imenom. Glavna ga čeka.`),
      st(["radi", null], [], [flag(0, "true", FREED), D(false, FREED)], [1, 1, EXTRA], "other.join().unwrap()", `Sve je uredno završeno, i tek sada program sme da se ugasi.`, { answer: `${t} je stala` }),
    ];
  });

  const retry = scene({
    id: "pokusaj", tab: "Primer: ponovni pokušaj", name: "scope + join + sleep", file: "retry", title: "Kombinovano: posao koji padne, pa proba opet",
    lead: "Posao se pušta u posebnoj niti. Ako paniči, glavna nit to sazna kroz <code>join</code>, sačeka malo duže i pokuša ponovo.",
    pro: "Panika u poslu ne ruši ceo program", con: "Za očekivane greške je Result bolji od panike",
    article: [
      ["Kako panika postaje vrednost", `<p><code>join</code> vraća <code>Result</code>. <code>Err</code> nosi ono što je dato panici. Pošto je <code>join</code> pozvan unutar bloka, <code>scope</code> tu paniku ne prenosi dalje.</p>`],
      ["Pauza koja raste", `<p>10 ms, pa 20 ms. Ako je problem u preopterećenom serveru, sve gušći pokušaji bi ga samo pogoršali. U stvarnom programu pauze su duže, ograničene, i malo nasumične, da svi klijenti ne pokušaju u istom trenutku.</p>`],
      ["Kada ovako, a kada Result", `<p>Ako posao može da ne uspe iz običnih razloga, na primer zbog mreže, neka vrati <code>Result</code>; nit tada nije potrebna. Ovaj oblik je za kod koji nije tvoj i može da paniči.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const A = (k, o) => v("attempt", k, o), JOB = (k, ...x) => ({ name: "job", thread: `pokušaj ${k}`, vars: [v("attempt", k), ...x] }), TRY = "thread::scope(|scope| scope.spawn(try_once).join());", ASSERT = 'assert!(attempt == 3, "pokušaj {attempt} nije uspeo");', SLEEP = "thread::sleep(Duration::from_millis(10 * attempt as u64));";
    const fail = (k, more) => [
      st(["čeka", "panika"], [run(A(k, ON)), JOB(k)], [], [0, 0], [TRY, ASSERT], `Pokušaj ${k}: nova nit, sa svojim stack-om, i panika u njoj.${more}`),
      st(["spava", null], [run(A(k), v("done", "Err", BAD), v("pauza", `${10 * k} ms`, ON))], [], [0, 0], [SLEEP, "if let Ok(answer) = done {"], `Nit je nestala, a glavna je dobila ${code("Err")}. Čeka ${code(`${10 * k} ms`)} pre sledećeg pokušaja.`)];
    return [begin(2, "Prazan okvir."), ...fail(1, " Glavna nit samo čeka ishod."), ...fail(2, ""),
      st(["čeka", "radi"], [run(A(3, ON)), JOB(3, v("rezultat", `„${t} 3“`, ON))], [], [0, 0], [TRY, 'format!("{text} {attempt}")'], `Treći pokušaj uspeva i vraća tekst.`),
      st(["radi", null], [run(A(3), v("done", `Ok(„${t} 3“)`, ON))], [], [0, 0], "if let Ok(answer) = done {", `${code("Ok")}, pa petlja nema više šta da radi.`),
      st(["radi", null], [], [], [0, 0], "return answer;", `Program je preživeo dve panike i vratio rezultat.`, { answer: `${t} 3` }),
    ];
  });

  const ERR = "E0499: total je već pozajmljen za izmenu";
  const wrong = scene({
    id: "greska", tab: "E0499", name: "Dve niti pišu na isto mesto", file: "two_writers", fails: "E0499", title: "scope ne dozvoljava dva pisca",
    lead: "<code>scope</code> dozvoljava da nit menja tvoju promenljivu, ali i tu važi staro pravilo: najviše jedna pozajmica za izmenu.",
    pro: "Trka se otkrije pri prevođenju", con: "Zbir mora da se vodi drugačije",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`total\` as mutable more than once at a time</code>. Isto pravilo kao bez niti, sa stranice <a href="../borrowing/index.html">Shared and exclusive borrows</a>; ovde sprečava trku.</p>`],
      ["Kako se popravlja", `<ul><li>Svaka nit vrati svoj deo, a zbir napravi glavna, kao u tabu „Primer: podela posla“. To je najčešće najbolje.</li><li>Svaka piše na svoje mesto, kao u tabu <code>scope</code>.</li><li><code>AtomicUsize</code> ili <code>Mutex</code>, kad zbir mora da se vidi usput; vidi <a href="../shared_state/index.html">Shared state between threads</a>.</li></ul>`],
    ],
  }, ["glavna nit", "prva nit", "druga nit"], ({ text: t }) => {
    const n = t.length, T = (name, ...x) => ({ name, thread: "u bloku scope", vars: [v("total", "adresa", { to: "run.total", borrow: true }), ...x] }), B = (...x) => ({ name: "druga", thread: "u bloku scope", vars: [v("total", "adresa", { to: "run.total", bad: true, ...BAD }), ...x] }), R = (k, o) => run(v("total", k, o)), E = { error: ERR }, S1 = "scope.spawn(|| total += text.len());", S2 = "scope.spawn(|| total += 1);";
    return [begin(3, "Prazan okvir.", NUM),
      st(["radi", null, null], [R(0, ON)], [], [0, 0], "let mut total = 0;", `Zbir je u glavnoj niti.`),
      st(["radi", "radi", null], [R(0), T("prva")], [], [0, 0], S1, `Prva nit dobija pravo izmene. Samo ovo bi bilo ispravno.`),
      st(["radi", "radi", "radi"], [R(0), T("prva"), B()], [], [0, 0], S2, `Druga traži isto pravo dok ga prva još ima. Prevodilac tu staje.`, E),
      st(["čeka", "radi", "radi"], [R(0), T("prva", v("pročitano", 0, ON)), B(v("pročitano", 0, ON))], [], [0, 0], [S1, S2], `Da se prevede, obe bi mogle da pročitaju 0 pre nego što ijedna upiše.`, E),
      st(["čeka", null, "radi"], [R(1, BAD), B(v("upisuje", 1, ON))], [], [0, 0], S2, `Prva je upisala ${code(n)}, a druga preko toga 1. Trebalo je ${code(n + 1)}.`, { ...E, answer: "ne prevodi se: E0499" }),
    ];
  });

  LC.start({
    title: "Thread functions", group: "Concurrency", home: "memory/index.html", strict: true,
    summary: "Svaka funkcija iz std::thread u svom tabu: šta radi, ko za to vreme čeka, i tri primera gde rade zajedno.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Jedno slovo", values: { text: "a" } }, { label: "Osam slova", values: { text: "banadada" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === {
        spawn: `${t}!`, scope: `${t} ${t.length} ${t.replace(/[^aeiou]/g, "").length}`, sleep: `${t.length} true`, yield_now: `${t}: spremno`, current: `${t} true true`, builder: `nit ${t}`, park: `${t}: budna`,
        park_timeout: `${t}: isteklo`, panicking: `${t} true true`, available_parallelism: `${t} true`, thread_local: `${t.length} 0`, podela: String(t.split("a").length - 1), radnik: `${t} je stala`, pokusaj: `${t} 3`, greska: "ne prevodi se: E0499",
      }[id],
    },
    scenes: [spawn, scoped, sleep, yielding, current, builder, park, parkTimeout, panicking, parallelism, local, splitWork, worker, retry, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Prvo scope i join, pa tek onda ostalo",
      verdict: () => `<p>Za većinu programa su dovoljni <code>scope</code> ili <code>spawn</code>, i <code>join</code>. Ostale funkcije rešavaju jedan određen problem, i tada ih treba znati.</p>
        <table><thead><tr><th>funkcija</th><th>šta radi</th><th>ko čeka</th></tr></thead><tbody>
        <tr><td><code>spawn</code></td><td>nova nit, koja sme da traje koliko hoće</td><td>niko, do <code>join</code>-a</td></tr>
        <tr><td><code>scope</code></td><td>niti koje smeju da pozajme</td><td>ko ga pozove, do kraja bloka</td></tr>
        <tr><td><code>sleep</code></td><td>pauza od bar toliko</td><td>ko ga pozove, i ne može da se prekine</td></tr>
        <tr><td><code>yield_now</code></td><td>prepusti jezgro</td><td>niko, samo menja red</td></tr>
        <tr><td><code>current</code></td><td>ručka ka sebi: oznaka, ime</td><td>niko</td></tr>
        <tr><td><code>park</code></td><td>stani do <code>unpark</code>-a</td><td>ko ga pozove</td></tr>
        <tr><td><code>park_timeout</code></td><td>isto, ali najviše toliko</td><td>ko ga pozove</td></tr>
        <tr><td><code>panicking</code></td><td>da li se ova nit ruši</td><td>niko</td></tr>
        <tr><td><code>available_parallelism</code></td><td>koliko niti ima smisla</td><td>niko</td></tr></tbody></table>`,
      article: [
        ["Kako se bira čekanje", `<table><thead><tr><th>čekaš</th><th>uzmi</th></tr></thead><tbody>
          <tr><td>da nit završi</td><td><code>join</code> ili kraj <code>scope</code>-a</td></tr>
          <tr><td>podatak iz druge niti</td><td>kanal</td></tr>
          <tr><td>da prođe vreme</td><td><code>sleep</code></td></tr>
          <tr><td>da prođe vreme, ili da te neko pozove</td><td><code>park_timeout</code>, ili <code>recv_timeout</code> na kanalu</td></tr>
          <tr><td>da se promeni nešto pod bravom</td><td><code>Condvar</code></td></tr></tbody></table>`],
        ["Šta nije dobilo svoj tab", `<ul><li><code>sleep_ms</code> i <code>park_timeout_ms</code>: zastareli, zamenjeni oblicima sa <code>Duration</code>.</li><li><code>add_spawn_hook</code>, <code>current_id</code> i <code>sleep_until</code>: još eksperimentalni, pa ih običan Rust ne prihvata.</li><li><code>Builder</code> i <code>thread_local!</code> nisu funkcije, ali su iz istog modula i često trebaju, pa svoj tab imaju.</li></ul><p>Spisak je iz dokumentacije, pročitan 20. 12. 2026.</p>`],
        ["Povezane stranice", `<ul><li><a href="../threads/index.html"><b>Threads and Arc</b></a>: kako vrednost pređe u drugu nit.</li><li><a href="../shared_state/index.html"><b>Shared state between threads</b></a>: šta je svoje, a šta zajedničko.</li><li><a href="../../rust_patterns/channels/index.html"><b>Channels</b></a>: slanje umesto deljenja.</li><li><a href="../thread_local_storage/index.html"><b>Thread-local storage</b></a>: kad vrednost niti nastaje i kad nestaje.</li><li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: kako panika prođe kroz okvire jedne niti.</li><li><a href="../../rust_patterns/scoped_access/index.html"><b>Closure scope instead of returned guard</b></a>: isti oblik kao thread::scope, za svoj posao.</li><li><a href="../atomics_ordering/index.html"><b>Atomics and ordering</b></a>: zašto uz zastavicu idu Release i Acquire.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads</b></a>: šta <code>scope</code> broji, i zašto niz iz samog bloka ne prolazi.</li><li><a href="../../rust_patterns/condvar/index.html"><b>Condvar instead of a busy loop</b></a>: čekanje na uslov pod bravom, umesto petlje sa <code>sleep</code>.</li><li><a href="../../rust_patterns/scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: zašto uz podelu posla ide <code>collect</code> pre <code>join</code>-a.</li><li><a href="../thread_stacks/index.html"><b>Thread stacks</b></a>: <code>stack_size</code> na delu: ista funkcija bez njega pada.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/thread/index.html" target="_blank" rel="noopener">std::thread</a>, ${["spawn", "scope", "sleep", "yield_now", "current", "park", "park_timeout", "panicking", "available_parallelism"].map((f) => `<a href="https://doc.rust-lang.org/std/thread/fn.${f}.html" target="_blank" rel="noopener">${f}</a>`).join(", ")}, <a href="https://doc.rust-lang.org/std/thread/struct.Builder.html" target="_blank" rel="noopener">Builder</a>, <a href="https://doc.rust-lang.org/std/macro.thread_local.html" target="_blank" rel="noopener">thread_local!</a> i <a href="https://doc.rust-lang.org/error_codes/E0499.html" target="_blank" rel="noopener">E0499</a>.</p>`],
      ],
    },
  });
})();
