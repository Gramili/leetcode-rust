// Atomics and ordering: dva mesta u memoriji, dve niti, i šta druga sme da pročita. Ispod crteža je traka po nitima.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const nit = (...vars) => ({ name: "nit", thread: "other", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, GOOD = { state: "found" };
  const START = "pub fn run(price: u32) -> u32 {", TWO = ["glavna nit", "druga nit"], H = v("other", "ručka niti");
  const look = (name, o) => v(name, "adresa", { to: `run.${name}`, borrow: true, ...o });
  // Mesto koje vide obe niti: šta je upisano, i šta čitanje u drugoj niti još sme da vrati.
  const place = (name, size) => (now, seen, o) => v(name, now === seen ? String(now) : `${now}, druga vidi ${seen}`, { size, ...o });
  const data = place("data", 4), ready = place("ready", 1);
  const st = (who, stack, hl, say, o) => ({ who, stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
  // Visina crteža se računa iz kadrova: broj redova ne zavisi od ulaza.
  const scene = (o, steps, own) => {
    const low = Math.max(...steps({ price: 42, first: "zastavica" }).flatMap((f) => LC.memory({ ...f, count: null, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))), mem = low + (o.fails ? 92 : 34);
    const flat = (input) => {
      const all = steps(input), rows = TWO.map((name, i) => ({ name, parts: all.map((f) => f.who[i]) }));
      return all.map(({ who, ...f }, at) => ({ ...f, life: { title: "ko šta radi, po koracima", legend: "jedan mogući redosled", cols: all.map((_, i) => String(i + 1)), rows, at } }));
    };
    const draw = (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)];
    // `own`: ishod koji pravila dozvoljavaju, a pravo pokretanje ne mora da ga pokaže. Takva scena nema prikaz „Sa main“.
    return { ...o, height: mem + LC.lifeline.height(TWO.length),
      frames: own ? (input) => flat(input).map(({ hl, say, answer, ...mem }) => ({ hl, say, answer, mem })) : flat, draw: own ? (f) => draw(f.mem) : draw };
  };
  const begin = (say) => st(["radi", null], [run()], START, say);
  const DATA = "let data = AtomicU32::new(0);", READY = "let ready = AtomicBool::new(false);", SPAWN = "let other = scope.spawn(|| {";
  const PUT = "data.store(price, Ordering::Relaxed);", GET = "data.load(Ordering::Relaxed)", JOIN = "other.join().unwrap()";
  const eyes = [look("data"), look("ready")];

  const relaxed = scene({
    id: "relaxed", tab: "1. Relaxed", name: "Zastavica sa Relaxed", file: "relaxed", title: "Zastavica stigne, a broj još ne",
    lead: "Glavna nit upiše broj, pa podigne zastavicu. Druga vidi zastavicu, pa pročita broj. Red upisa je ispravan, a druga nit ipak sme da dobije staru nulu.",
    pro: "Svaki upis i svako čitanje su celi i bez trke", con: "Redosled dva upisa druga nit ne mora da vidi",
    article: [
      ["Šta znači „druga vidi“", `<p>U memoriji nema dva primerka broja. <code>42, druga vidi 0</code> znači da je 42 upisano, ali čitanje u drugoj niti <b>još sme da vrati</b> 0. To je dozvola iz pravila jezika, a ne opis onoga što radi neki određen procesor.</p>`],
      ["Odakle to dolazi", `<p>Iz dva izvora, po <a href="https://doc.rust-lang.org/nomicon/atomics.html" target="_blank" rel="noopener">Rustonomicon-u</a>. Prevodilac sme da premesti upise ako jedna nit sama ne bi primetila razliku. Procesor radi sa kešom, i ne obećava da će druga nit upise videti istim redom kojim su urađeni.</p>`],
      ["Šta Relaxed ipak obećava", `<p>Dokumentacija kaže: „No ordering constraints, only atomic operations“. Pojedinačan upis je ceo i nedeljiv, i nema nedefinisanog ponašanja. Pročitano je uvek ili 0 ili cena, nikad nešto treće. Obećanja nema samo za odnos <b>dva različita mesta</b>.</p>`],
      ["Zašto se ovo skoro nikad ne vidi", `<p>Raspored je ovde ulaz: izaberi „podatak“ i isti program vrati tačan broj. Procesori x86-64 daju jača obećanja nego što <code>Relaxed</code> traži, pa program na njima lako prolazi svaku probu. ARM daje slabija. Greška tako ode iz ruku na tuđem računaru. Zato ova scena nema prikaz „Sa main“: pravo pokretanje ne mora da pokaže ono što je na slici.</p>`],
      ["Kako je slika proverena", `<p>Test <code>both_sides_are_needed</code> ima mali model napisan po pravilima iz dokumentacije, i u njemu obilazi sve rasporede. Ishod „zastavica podignuta, broj 0“ postoji kad je bar jedna strana <code>Relaxed</code>.</p>`],
    ],
  }, ({ price: p, first }) => {
    const early = first === "podatak", SET = "ready.store(true, Ordering::Relaxed);", ASK = "while !ready.load(Ordering::Relaxed) {";
    const got = early ? p : 0;
    return [
      begin(`Glavna nit treba drugoj da preda jedan broj, ${code(p)}. Dogovor je: prvo broj, pa zastavica „spremno je“.`),
      st(["radi", null], [run(data(0, 0, ON), ready("false", "false", ON))], [DATA, READY], `Broj i zastavica su dva odvojena mesta na stack-u glavne niti. To što su atomski ne menja im veličinu: 4 bajta i 1 bajt.`),
      st(["radi", "radi"], [run(data(0, 0), ready("false", "false"), H), nit(look("data", ON), look("ready", ON))], SPAWN, `Druga nit dobija pogled na oba mesta.`),
      st(["radi", "čeka"], [run(data(0, 0), ready("false", "false"), H), nit(...eyes, v("zastavica", "false", BAD))], ASK, `Zastavica je ${code("false")}, pa druga nit vrti petlju i pita ponovo.`),
      st(["radi", "čeka"], [run(data(p, 0, ON), ready("false", "false"), H), nit(...eyes, v("zastavica", "false"))], PUT, `Broj je upisan. Druga nit to još ne mora da vidi: njeno čitanje sada sme da vrati i ${code(0)} i ${code(p)}.`),
      st(["radi", "čeka"], [run(data(p, 0), ready("true", "false", ON), H), nit(...eyes, v("zastavica", "false"))], SET, `Podignuta je i zastavica, tačno po dogovoru. Od sada su na putu <b>dva</b> upisa. Koji će druga nit videti prvi, ${code("Relaxed")} ne kaže.`),
      ...(early ? [st(["čeka", "čeka"], [run(data(p, p, ON), ready("true", "false"), H), nit(...eyes, v("zastavica", "false"))], PUT, `Ovog puta je prvo stigao broj. Raspored je sreća, a ne obećanje.`)] : []),
      st(["čeka", "radi"], [run(data(p, got), ready("true", "true", ON), H), nit(...eyes, v("zastavica", "true", ON))], ASK, early ? `Stigla je i zastavica, i petlja je gotova.` : `Prvo je stigla zastavica. Petlja je gotova, a broj je za drugu nit i dalje ${code(0)}.`),
      st(["čeka", "radi"], [run(data(p, got), ready("true", "true"), H), nit(...eyes, v("zastavica", "true"), v("rezultat", got, early ? GOOD : BAD))], GET, early ? `Pročitano je ${code(p)}. Isti program, drugi raspored, i ništa ne odaje da je pogrešan.` : `Pročitana je <b>stara nula</b>, iako zastavica kaže da je spremno. Oba čitanja su sama za sebe ispravna.`),
      st(["radi", null], [], JOIN, early ? `Vraća se ${code(p)}. Izaberi raspored „zastavica“ i isti kod vrati 0.` : `Vraća se ${code(0)} umesto ${code(p)}. Nema ni panike ni poruke.`, { answer: String(got) }),
    ];
  }, true);

  const paired = scene({
    id: "par", tab: "2. Release i Acquire", name: "Release i Acquire", file: "paired", title: "Uz zastavicu stižu i svi raniji upisi",
    lead: "Isti program, a promenjene su samo dve reči: zastavica se upisuje sa <code>Release</code> i čita sa <code>Acquire</code>. Ko vidi zastavicu, vidi i broj.",
    pro: "Jedan par na zastavici uredi sve što je upisano pre nje", con: "Važi samo ako su oba kraja na istom mestu, i oba napisana",
    article: [
      ["Dogovor od dva dela", `<p><code>Release</code> stoji uz upis: svi raniji upisi ove niti idu sa njim. <code>Acquire</code> stoji uz čitanje: ako je pročitana vrednost upisana sa <code>Release</code>, sve posle tog čitanja vidi i te ranije upise. Dokumentacija to zove <i>happens-before</i>.</p>`],
      ["Broj ostaje Relaxed", `<p>I upis i čitanje broja su i dalje <code>Relaxed</code>. Red im daje zastavica. Tako jedan par pokrije i sto upisa pre njega.</p>`],
      ["Jedna strana nije dovoljna", `<p><code>Release</code> bez <code>Acquire</code>, i obrnuto, daje isto što i dva <code>Relaxed</code>. Test <code>both_sides_are_needed</code> proverava sve četiri kombinacije. Isto važi kad su upis i čitanje na <b>dva različita</b> mesta: tada veze nema.</p>`],
      ["Šta ne obećava", `<p>Ne obećava <b>kada</b> će zastavica stići, nego samo šta stiže uz nju. Zato petlja i dalje postoji. Takva petlja troši procesor dok čeka; za duže čekanje postoje kanal i <code>OnceLock</code>.</p>`],
      ["Koliko košta na x86-64", `<p>Pojedinačan upis sa <code>Release</code> i sa <code>Relaxed</code> ovde se prevedu u istu naredbu, <code>mov</code>, a isto važi i za čitanja (rustc 1.91.1, <code>-O</code>, <code>--emit asm</code>). Razlika je u tome šta prevodilac sme da premesti. Upis sa <code>SeqCst</code> postaje <code>xchg</code>.</p>`],
    ],
  }, ({ price: p, first }) => {
    const early = first === "podatak", SET = "ready.store(true, Ordering::Release);", ASK = "while !ready.load(Ordering::Acquire) {", mid = early ? p : 0;
    return [
      begin(`Isti posao: predati ${code(p)} drugoj niti, uz zastavicu.`),
      st(["radi", null], [run(data(0, 0, ON), ready("false", "false", ON))], [DATA, READY], `Ista dva mesta. Red se ne zadaje kad se pravi promenljiva, nego kod svakog upisa i čitanja posebno.`),
      st(["radi", "čeka"], [run(data(0, 0), ready("false", "false"), H), nit(...eyes, v("zastavica", "false", BAD))], [SPAWN, ASK], `Druga nit čeka zastavicu, sada sa ${code("Acquire")}.`),
      st(["radi", "čeka"], [run(data(p, 0, ON), ready("false", "false"), H), nit(...eyes, v("zastavica", "false"))], PUT, `Broj je upisan, i dalje ${code("Relaxed")}. Druga nit još sme da vidi staru nulu, ali je i ne čita: zastavica je spuštena.`),
      st(["radi", "čeka"], [run(data(p, mid), ready("true", "false", ON), H), nit(...eyes, v("zastavica", "false"))], SET, `${code("Release")}: uz ovo ${code("true")} ide i sve što je glavna nit do sada upisala, dakle i ${code(p)}.${early ? " Broj je u ovom rasporedu već stigao, ali se na to niko ne oslanja." : ""}`),
      st(["čeka", "radi"], [run(data(p, p, ON), ready("true", "true", ON), H), nit(...eyes, v("zastavica", "true", ON))], ASK, early ? `Zastavica je viđena, pa petlja staje. Broj bi sada bio tu i da je do malopre kasnio.` : `Zastavica je viđena, i <b>u istom koraku</b> je i broj postao vidljiv. Raspored iz prvog programa, zastavica bez broja, ovde ne postoji.`),
      st(["čeka", "radi"], [run(data(p, p), ready("true", "true"), H), nit(...eyes, v("zastavica", "true"), v("rezultat", p, GOOD))], GET, `Čitanje broja je posle ${code("Acquire")}, pa mora da vrati ${code(p)}.`),
      st(["radi", null], [], JOIN, `Vraća se ${code(p)}, u svakom rasporedu.`, { answer: String(p) }),
    ];
  });

  const counter = scene({
    id: "brojac", tab: "3. Kad je Relaxed dovoljan", name: "Brojač sa Relaxed", file: "counter", title: "Jedno mesto, pa nema šta da se uredi",
    lead: "Dve niti dodaju na isti broj. Niko na osnovu tog broja ne zaključuje da je nešto drugo spremno, pa je <code>Relaxed</code> ispravan izbor.",
    pro: "Nijedno sabiranje se ne izgubi, u bilo kom rasporedu", con: "Broj ne sme da služi kao znak da je nešto drugo gotovo",
    article: [
      ["Zašto se ništa ne gubi", `<p><code>fetch_add</code> je jedan nedeljiv korak: pročita, sabere i upiše. To važi i sa <code>Relaxed</code>, jer <code>Ordering</code> ne odlučuje da li je korak nedeljiv, nego šta se vidi <b>oko</b> njega. Šta bude kad se isti posao napiše kao <code>load</code> pa <code>store</code>, pokazuje <a href="../../rust_patterns/atomic_updates/index.html">Atomic update instead of load and store</a>.</p>`],
      ["Ko uređuje poslednje čitanje", `<p><code>join</code>. Dokumentacija kaže da se sve što je nit uradila desilo pre svega što dolazi posle <code>join</code>-a. Zato je poslednje čitanje tačno i sa <code>Relaxed</code>. Pre <code>join</code>-a bi moglo da vrati i manji zbir.</p>`],
      ["Tipična upotreba", `<p>Koliko je zahteva obrađeno, koliko bajtova poslato, sledeći slobodan redni broj. Čim neko napiše „ako je brojač stigao do 10, rezultati su spremni“, brojač je postao zastavica, i treba mu par iz drugog programa.</p>`],
    ],
  }, ({ price: p }) => {
    const total = (n, o) => v("total", n, { size: 4, ...o }), eye = look("total"), ADD = "            total.fetch_add(price, Ordering::Relaxed);", MAKE = "let total = AtomicU32::new(0);";
    return [
      begin(`Dve niti treba da dodaju po ${code(p)} na zajednički zbir.`),
      st(["radi", null], [run(total(0, ON))], MAKE, `Ovog puta je zajedničko mesto samo jedno, i nema zastavice.`),
      st(["radi", "radi"], [run(total(0), H), nit(look("total", ON))], SPAWN, `Druga nit gleda isti broj.`),
      st(["radi", "radi"], [run(total(p, ON), H), nit(eye, v("dodato", p, ON))], ADD, `Druga je bila brža. ${code("fetch_add")} je pročitao 0 i upisao ${code(p)} kao jedan korak.`),
      st(["radi", "radi"], [run(total(2 * p, ON), H), nit(eye, v("dodato", p))], "// glavna nit", `Glavna dodaje svoje na ${code(p)}. Između njenog čitanja i upisa niko ne može da se umetne, pa stara nula ovde nije moguća.`),
      st(["radi", null], [run(total(2 * p), v("other", "", { moved: "potrošeno" }))], "other.join().unwrap();", `${code("join")} je sačekao drugu nit. Posle njega se vidi sve što je ona uradila, i bez ${code("Acquire")}.`),
      st(["radi", null], [], "total.load(Ordering::Relaxed)", `Vraća se ${code(2 * p)}. Da su niti došle obrnutim redom, zbir bi bio isti.`, { answer: String(2 * p) }),
    ];
  });

  const seqCst = scene({
    id: "seqcst", tab: "4. SeqCst", name: "SeqCst", file: "seq_cst", title: "Jedan redosled oko koga se slažu svi",
    lead: "Svaka nit upiše svoju cenu, pa pogleda tuđu. Traži se da bar jedna vidi drugu. Za to <code>Release</code> i <code>Acquire</code> nisu dovoljni.",
    pro: "Sve niti vide iste operacije istim redom", con: "Najjače obećanje, a retko je potrebno; upis je na x86-64 druga, jača naredba",
    article: [
      ["Zašto par ovde ne pomaže", `<p>Par <code>Release</code> i <code>Acquire</code> kaže: <b>ako</b> si video upis, vidiš i sve pre njega. Ovde je pitanje da li ćeš tuđi upis uopšte videti. Sa <code>Release</code> i <code>Acquire</code> je dozvoljeno da obe niti pročitaju 0, i to potvrđuje test <code>only_seq_cst_has_one_order</code>.</p>`],
      ["Šta dodaje SeqCst", `<p>Dokumentacija: isto što i <code>Release</code>, <code>Acquire</code> i <code>AcqRel</code>, a uz to sve niti vide sve <code>SeqCst</code> operacije istim redom. Tada se ova četiri koraka mogu poređati u jedan red. Šta god da je poslednje čitanje u tom redu, oba upisa su pre njega.</p>`],
      ["Gde se ovo sreće", `<p>Kad svaka strana objavi svoju nameru, pa proveri tuđu: „ja ulazim, da li je neko već unutra“. Za to skoro uvek već postoji <code>Mutex</code>, i njega treba uzeti prvo.</p>`],
      ["Da li da se svuda piše SeqCst", `<p>Rustonomicon savetuje <code>SeqCst</code> kad nisi siguran u slabiji red, jer je bolje malo sporije nego pogrešno. Ali on ne popravlja lošu zamisao: provera, pa izmena u dva koraka je pogrešna i sa njim.</p>`],
    ],
  }, ({ price: p }) => {
    const cell = (name) => (x, o) => v(name, x, { size: 4, ...o }), mine = cell("mine"), yours = cell("yours"), eyes = [look("mine"), look("yours")];
    return [
      begin(`Dve niti objavljuju istu cenu, ${code(p)}, svaka na svom mestu, i svaka proverava onu drugu.`),
      st(["radi", null], [run(mine(0, ON), yours(0, ON))], ["let mine = AtomicU32::new(0);", "let yours = AtomicU32::new(0);"], `Glavna nit piše u ${code("mine")}, a druga u ${code("yours")}. Čita svaka ono drugo.`),
      st(["radi", "radi"], [run(mine(0), yours(0)), nit(look("mine", ON), look("yours", ON))], SPAWN, `Druga nit dobija pogled na oba mesta.`),
      st(["radi", "radi"], [run(mine(p, ON), yours(0)), nit(...eyes)], "mine.store(price, Ordering::SeqCst);", `Prvi u zajedničkom redu je upis glavne niti.`),
      st(["radi", "radi"], [run(mine(p), yours(0), v("here", 0, BAD)), nit(...eyes)], "let here = yours.load(Ordering::SeqCst);", `Drugo je njeno čitanje. Druga nit još nije ništa upisala, pa je ${code("here")} nula. To je u redu: dovoljna je jedna koja vidi.`),
      st(["čeka", "radi"], [run(mine(p), yours(p, ON), v("here", 0)), nit(...eyes)], "yours.store(price, Ordering::SeqCst);", `Treći je upis druge niti. Glavna ga je već propustila.`),
      st(["čeka", "radi"], [run(mine(p), yours(p), v("here", 0)), nit(...eyes, v("rezultat", p, GOOD))], "mine.load(Ordering::SeqCst)", `Četvrto čitanje dolazi posle upisa glavne niti u <b>zajedničkom</b> redu, pa mora da vrati ${code(p)}. Sa ${code("Release")} i ${code("Acquire")} bi i ovde smela da izađe nula.`),
      st(["radi", null], [run(mine(p), yours(p), v("here", 0), v("there", p, ON))], "(here, other.join().unwrap())", `Glavna nije videla drugu, ali druga je videla nju.`),
      st(["radi", null], [], "here.max(there)", `Veći od dva broja je ${code(p)}, u svakom rasporedu.`, { answer: String(p) }),
    ];
  });

  const ERR = "E0506: data se menja, a druga nit ga gleda";
  const wrong = scene({
    id: "greska", tab: "5. E0506", name: "Običan broj uz zastavicu", file: "plain_data", fails: "E0506", title: "Prevodilac ne zna šta zastavica znači",
    lead: "Red je sada ispravan, <code>Release</code> i <code>Acquire</code>, pa deluje da <code>data</code> može da bude običan <code>u32</code>. Prevodilac to odbija.",
    pro: "Trka nad običnim brojem ne može da nastane slučajno", con: "Odbija se i raspored koji bi bio ispravan",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0506]: cannot assign to \`data\` because it is borrowed</code>. Pokaže zatvorenje koje je pozajmilo <code>data</code>, i <code>join</code>, do koga ta pozajmica traje.</p>`],
      ["Da li bi ovo bilo pogrešno", `<p>Sa ovim parom baš i ne bi: upis bi uvek bio pre čitanja. Ali to sledi iz dogovora o zastavici, a pozajmice se proveravaju bez njega. Bez para bi dva neusklađena pristupa običnom broju, od kojih je jedan upis, bila <i>data race</i>, a to je nedefinisano ponašanje. Dva takva pristupa <b>atomskom</b> broju to nisu.</p>`],
      ["Kako se popravlja", `<ul><li><code>OnceLock&lt;T&gt;</code>: vrednost i zastavica u jednom, za bilo koji tip. Jedna nit zove <code>set</code>, a druga <code>wait</code>. Test je <code>once_lock_hands_over</code>.</li>
        <li><a href="../channels_memory/index.html">Kanal</a>: kad se vrednosti šalju više puta.</li>
        <li><code>Mutex</code>: kad obe niti i čitaju i pišu.</li>
        <li><code>AtomicU32</code>: kad je podatak samo jedan broj, kao u drugom programu.</li></ul>`],
      ["Kako to rade biblioteke", `<p>Pomoću <code>UnsafeCell</code> i malo <code>unsafe</code> koda, uz isti par <code>Release</code> i <code>Acquire</code>. Ceo takav primer, red između dve niti, rastavljen je na stranici <a href="../../data_structures/spsc_queue/index.html">SPSC queue</a>.</p>`],
    ],
  }, ({ price: p }) => {
    const READY2 = "let ready = AtomicBool::new(false);", ASK = "while !ready.load(Ordering::Acquire) {", E = { error: ERR };
    return [
      begin(`Zastavica čuva broj, pa zašto bi i broj morao da bude atomski?`),
      st(["radi", null], [run(data(0, 0, ON), ready("false", "false", ON))], ["let mut data = 0;", READY2], `${code("data")} je sada običan ${code("u32")}. Na stack-u izgleda isto.`),
      st(["radi", "čeka"], [run(data(0, 0), ready("false", "false"), H), nit(look("data", ON), look("ready", ON))], [SPAWN, ASK], `Druga nit pozajmljuje ${code("data")}, i drži pozajmicu dok ne završi.`),
      st(["radi", "čeka"], [run(data(0, 0, BAD), ready("false", "false"), H), nit(look("data", { bad: true, ...BAD }), look("ready"))], "data = price;", `Glavna nit hoće da upiše. Broj koji neko gleda ne sme da se menja, i prevodilac tu staje.`, E),
      st(["radi", "čeka"], [run(data(p, 0, BAD), ready("false", "false"), H), nit(look("data", { bad: true, ...BAD }), look("ready"))], "data = price;", `Da se prevede, ${code(p)} bi bilo upisano u mesto na koje druga nit već ima pogled ${code("&u32")}. Takav pogled obećava da se vrednost ne menja.`, E),
      st(["čeka", "radi"], [run(data(p, p), ready("true", "true", ON), H), nit(look("data", { bad: true }), look("ready"), v("rezultat", p, BAD))], "ready.store(true, Ordering::Release);", `U ovom programu bi zastavica stigla na vreme. Ali zamena ${code("Release")} sa ${code("Relaxed")} bi od njega napravila trku, a pozajmice tu razliku ne vide. Zato se odbija oba.`, { ...E, answer: "ne prevodi se: E0506" }),
    ];
  });

  LC.start({
    title: "Atomics and ordering", group: "Concurrency", home: "memory/index.html", strict: true, date: "2026-12-30",
    summary: "Šta druga nit sme da vidi, i kojim redom: zastavica sa Relaxed, par Release i Acquire, i kada treba SeqCst.",
    main: { param: "price", number: true, arg: ({ price }) => ({ name: "price", kind: "copy", lit: String(price), shown: String(price), value: price }) },
    input: {
      fields: [{ id: "price", label: "broj koji se predaje", size: 4 }, { id: "first", label: "prvo stiže", size: 10 }],
      presets: [{ label: "Prvo zastavica", values: { price: "42", first: "zastavica" } }, { label: "Prvo podatak", values: { price: "42", first: "podatak" } }, { label: "Najveći broj", values: { price: "99", first: "zastavica" } }],
      parse({ price, first }) {
        if (!/^[1-9]\d?$/.test(price.trim())) throw new Error("Broj od 1 do 99.");
        if (!["zastavica", "podatak"].includes(first.trim())) throw new Error("Prvo stiže „zastavica“ ili „podatak“. Važi za prva dva programa.");
        return { price: Number(price), first: first.trim() };
      },
      random: (rnd) => ({ price: 1 + Math.floor(rnd() * 99), first: rnd() < 0.5 ? "zastavica" : "podatak" }),
      valid: ({ price: p, first }, answer, { id }) => answer === { relaxed: String(first === "podatak" ? p : 0), par: String(p), brojac: String(2 * p), seqcst: String(p), greska: "ne prevodi se: E0506" }[id],
    },
    scenes: [relaxed, paired, counter, seqCst, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Pitaj šta čitalac zaključuje iz broja",
      verdict: () => `<p>Atomski broj je uvek ceo i nedeljiv. <code>Ordering</code> odlučuje samo o jednom: šta nit sme da zaključi o <b>ostatku</b> memorije kad taj broj pročita.</p>
        <table><thead><tr><th>šta čitalac zaključuje</th><th>upis</th><th>čitanje</th></tr></thead><tbody>
        <tr><td>samo koliki je broj</td><td><code>Relaxed</code></td><td><code>Relaxed</code></td></tr>
        <tr><td>„ono što je upisano pre ovoga je spremno“</td><td><code>Release</code></td><td><code>Acquire</code></td></tr>
        <tr><td>isto, a korak i čita i piše (<code>fetch_sub</code>, <code>swap</code>)</td><td colspan="2"><code>AcqRel</code></td></tr>
        <tr><td>„ako ja nisam video tebe, ti si video mene“</td><td><code>SeqCst</code></td><td><code>SeqCst</code></td></tr></tbody></table>
        <p>U običnom programu sve ovo već stoji u <code>Mutex</code>-u, kanalu, <code>OnceLock</code>-u i <code>join</code>-u. Sopstveni par piši tek kad nijedan od njih ne odgovara.</p>`,
      article: [
        ["Kako se traži pogrešan Ordering", `<p>Ne ponavljanjem programa. Prvi program ovde sme da vrati 0, a na x86-64 može svaki put da vrati tačan broj. Pomaže obrazloženje (koji upis nosi šta, i ko ga čita), i provera svih rasporeda na malom modelu, kao u testovima ove stranice. Rustonomicon savetuje i probu na procesoru sa slabijim obećanjima.</p>`],
        ["Šta model u testu ne dokazuje", `<p>Model ima dva mesta i dve niti, i pokriva samo upise i čitanja. Dovoljan je za ova dva pitanja, a nije zamena za alat koji proverava pravi kod.</p>`],
        ["Šta je izostavljeno", `<ul><li><code>fence</code>: isti red, ali kao poseban korak, bez upisa.</li><li><code>compare_exchange</code>, koji prima dva reda: za uspeh i za neuspeh. Vidi <a href="../../rust_patterns/atomic_updates/index.html">Atomic update instead of load and store</a>.</li></ul>`],
        ["Povezane stranice", `<ul><li><a href="../shared_state/index.html"><b>Shared state between threads</b></a>: kad je bolja brava, a kad kanal.</li>
          <li><a href="../channels_memory/index.html"><b>Channels in memory</b></a>: predaja vrednosti bez sopstvene zastavice.</li>
          <li><a href="../../data_structures/spsc_queue/index.html"><b>SPSC queue</b></a>: isti par u stvarnoj strukturi, dva puta.</li>
          <li><a href="../../rust_patterns/atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: zašto provera i izmena moraju da budu jedan korak.</li>
          <li><a href="../thread_functions/index.html#yield_now"><b>Thread functions</b></a>: šta raditi dok zastavica još nije podignuta.</li>
          <li><a href="../static_memory/index.html"><b>Static memory</b></a>: atomski broj koji vidi ceo program.</li><li><a href="../false_sharing/index.html"><b>False sharing</b></a>: zašto su dva nezavisna atomska brojača spora kad stoje jedan do drugog.</li><li><a href="../../rust_patterns/cancellation/index.html"><b>Cooperative cancellation</b></a>: oznaka za prekid, kojoj je <code>Relaxed</code> dovoljan.</li><li><a href="../mutex_cost/index.html"><b>What a Mutex costs</b></a>: atomski broj prema bravi, izmereno u jednoj i u više niti.</li><li><a href="../compare_and_swap/index.html"><b>Compare-and-swap and ABA</b></a>: greška koju ni <code>SeqCst</code> ne sprečava: broj je isti, a spisak iza njega nije.</li><li><a href="../bit_flags/index.html"><b>Flags in one byte</b></a>: dve niti menjaju različite bitove istog bajta, i zašto <code>load</code> pa <code>store</code> izgubi jedan.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/sync/atomic/enum.Ordering.html" target="_blank" rel="noopener">Ordering</a>, <a href="https://doc.rust-lang.org/std/sync/atomic/index.html" target="_blank" rel="noopener">std::sync::atomic</a>, <a href="https://doc.rust-lang.org/nomicon/atomics.html" target="_blank" rel="noopener">Atomics</a> iz Rustonomicon-a, <a href="https://doc.rust-lang.org/std/sync/struct.OnceLock.html" target="_blank" rel="noopener">OnceLock</a> i <a href="https://doc.rust-lang.org/error_codes/E0506.html" target="_blank" rel="noopener">E0506</a>.</p>`],
      ],
    },
  });
})();
