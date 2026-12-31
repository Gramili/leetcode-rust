// Async functions and futures: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const poll = (...vars) => ({ name: "poll", vars: [v("self", "adresa", { to: "run.pin!.state", borrow: true }), ...vars] });
  const ON = { state: "active" }, BAD = { state: "compare" }, DIM = { state: "ghost" }, GONE = { moved: true };
  const START = "pub fn run(text: &str) -> String {", ASK = "let first = fut.as_mut().poll(&mut cx);", WAIT = "Pause { asked: false }.await;", DONE = "Poll::Ready(done) => done,";
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const still = (stack, hl, say, o = {}) => ({ stack, heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });

  const CALL = "let call = measure(text, &runs);", PIN = "let fut = pin!(call);";
  const lazy = {
    id: "poziv", tab: "1. Poziv", name: "Poziv ne pokreće telo", file: "lazy", title: "measure(…) vrati vrednost, a ne broj", ...pic(420),
    lead: "Poziv <code>async fn</code> ne izvrši nijedan red njenog tela. Vrati vrednost u kojoj su argumenti i oznaka dokle se stiglo. Telo krene tek kad neko nad tom vrednošću pozove <code>poll</code>.",
    pro: "Posao može da se napravi, sačuva i preda dalje pre nego što krene", con: "Zaboravljen <code>.await</code> znači da se ne desi ništa",
    article: [
      ["Šta je ta vrednost", `<p>Tip koji prevodilac sam napravi, kao kod <a href="../closures/index.html">zatvorenja</a>: struktura bez imena, čija su polja argumenti, a kasnije i promenljive iz tela. Uz to pamti mesto na kome je telo stalo. Zna se samo da ispunjava <code>Future&lt;Output = usize&gt;</code>. Reč „future“ znači budući rezultat.</p>`],
      ["Šta radi poll", `<p>Pita: „ima li rezultata?“ Pri tome izvrši telo dokle može. Odgovor je <code>Poll::Ready(vrednost)</code> ili <code>Poll::Pending</code>, još nije gotovo. Ovde u telu nema čekanja, pa je već prvi odgovor <code>Ready</code>.</p>`],
      ["Ko inače zove poll", `<p>Izvršilac (executor), na primer iz paketa <code>tokio</code>. U standardnoj biblioteci ga nema, zato se ovde pita ručno. Unutar druge <code>async</code> funkcije isto radi <code>.await</code>: dok se ona izvršava, pita onu koju čeka.</p>`],
      ["Zaboravljen .await", `<p>Red <code>measure(text, &amp;runs);</code> bez <code>.await</code> se prevede i ne uradi ništa. Prevodilac daje upozorenje: <code>futures do nothing unless you \`.await\` or poll them</code>. Test <code>a_call_alone_does_nothing</code> pokazuje da brojač ostane na nuli.</p>`],
      ["Šta nije nacrtano", `<p>Ulaz <code>text</code>, koji pripada pozivaocu, i <code>cx</code>. U njemu je <code>Waker</code>, način da se izvršiocu javi „pitaj ponovo“. <code>Waker::noop()</code> ne radi ništa, jer ovde niko i ne spava.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, runs = (k, o) => v("runs", k, o), before = (o) => v("before", 0, o);
      const job = (name, state, o) => [v(`${name}.state`, state, { size: 8, ...o }), v(`${name}.text`, "pogled na ulaz", { size: 16, ...o }), v(`${name}.runs`, "adresa", { to: "run.runs", borrow: true, ...o })];
      const call = v("call", "", GONE), fut = (o) => v("fut", "adresa", { to: "run.pin!.state", borrow: true, ...o });
      return [
        begin(`Prazan okvir. ${code("measure")} je ${code("async fn")} koja treba da vrati dužinu teksta, a usput poveća brojač.`),
        still([run(runs(0, ON))], "let runs = Cell::new(0);", `Brojač izvršavanja. ${code("measure")} ga poveća u prvom redu, pa će se po njemu videti kada je telo zaista krenulo.`),
        still([run(runs(0), ...job("call", "nije počelo", ON))], CALL, `Funkcija je pozvana, a okvira za ${code("measure")} nema. Umesto broja, u ${code("call")} je vrednost sa oba argumenta i oznakom da telo <b>nije počelo</b>.`),
        still([run(runs(0, ON), ...job("call", "nije počelo"), before(ON))], "let before = runs.get();", `Brojač je i dalje 0, iako je poziv prošao. To je dokaz da se nijedan red tela nije izvršio.`),
        still([run(runs(0), call, before(), ...job("pin!", "nije počelo", ON), fut(ON))], PIN, `Dok telo nije počelo, vrednost sme da se seli. ${code("pin!")} je preuzme na skriveno mesto u ovom okviru, na slici ${code("pin!")}, a ${code("fut")} je jedini put do nje. Zašto, pokazuju četvrti i peti program.`),
        still([run(runs(1, ON), call, before(), v("pin!.state", "telo radi", { size: 8, ...ON }), ...job("pin!", "").slice(1), fut()), poll()], ["match fut.poll(&mut cx) {", "runs.set(runs.get() + 1);"], `Tek ${code("poll")} dobija okvir i izvršava telo. Do brojača stiže preko adrese koja je sačuvana pri pozivu, i on postaje 1.`),
        still([run(runs(1), call, before(), v("pin!.state", "gotovo", { size: 8, ...ON }), ...job("pin!", "").slice(1), fut(), v("n", n, ON))], "text.len()", `Telo je stiglo do kraja, pa je odgovor ${code(`Ready(${n})`)}. Okvir je nestao, a vrednost pamti da je gotova; još jedno pitanje bi izazvalo paniku.`),
        still([], 'format!("{before} {} {n}", runs.get())', `Pre pitanja 0, posle njega 1, i dužina ${code(n)}. Heap nije bio potreban.`, { answer: `0 1 ${n}` }),
      ];
    },
  };

  const keep = {
    id: "cekanje", tab: "2. Preko .await", name: "Šta preživi čekanje", file: "kept", title: "Okvir nestane, a word i last ostanu", ...pic(370),
    lead: "Kad telo stigne do nečega što još nije gotovo, <code>poll</code> se vrati i njegov okvir nestane. Promenljive koje trebaju posle čekanja zato stoje u samoj vrednosti, a ne na stack-u funkcije.",
    pro: "Dok se čeka, ne drži se ni nit ni okvir, samo ova vrednost", con: "Sve što preživi čekanje povećava vrednost",
    article: [
      ["Ko odlučuje šta se čuva", `<p>Prevodilac, pre pokretanja. Za svaki <code>.await</code> pogleda koje promenljive tu još važe. Za ovo telo sam ispiše spisak (<code>-Zprint-type-sizes</code>): u stanju čekanja su <code>text</code>, <code>word</code>, <code>last</code> i ono što se čeka, <code>Pause</code>. Promenljive <code>all</code> nema.</p>`],
      ["Kako telo zna gde da nastavi", `<p>Vrednost je <code>enum</code> koji pravi prevodilac: nije počelo, čeka kod prvog <code>.await</code>, gotovo. <code>poll</code> prvo pogleda oznaku, pa skoči na pravo mesto. To je obrazac <a href="../../patterns/state/index.html">State</a>, samo ga niko ne piše rukom.</p>`],
      ["Šta radi .await", `<p>Napravi <code>Pause</code> i stavi ga u istu vrednost, pa ga pita. Ako je odgovor <code>Pending</code>, i spoljni <code>poll</code> odmah vraća <code>Pending</code>. Tako čekanje prolazi kroz sve nivoe, a na stack-u ne ostane ništa.</p>`],
      ["Obaveza onoga ko kaže Pending", `<p>Mora da obezbedi da se izvršilac kasnije probudi, preko <code>cx.waker()</code>. <code>Pause</code> to uradi odmah. Bez tog reda bi ovaj program i dalje radio, jer pita sam, ali bi u pravom izvršiocu posao mogao da čeka zauvek. Test <code>a_waiting_future_calls_the_waker</code> broji buđenja.</p>`],
      ["Odustajanje je drop", `<p>Ako se vrednost ispusti dok čeka, ostatak tela se nikad ne izvrši, a <code>word</code> se uredno oslobodi. Test <code>dropping_while_waiting_frees_the_locals</code> to proverava. Zato posao koji mora da se završi ne sme da zavisi samo od redova posle <code>.await</code>.</p>`],
      ["Šta nije nacrtano", `<p>Argument <code>text</code>, koji je takođe u vrednosti, zatim <code>cx</code>, <code>first</code> i tekst rezultata.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, WORD = { size: 24 }, B = (o = {}) => ({ id: "h", title: "slova od word", cells: [...t], ...o });
      const word = (o) => v("pin!.word", `ptr, len ${n}, cap ${n}`, { to: "h", ...WORD, ...o }), last = (o) => v("pin!.last", n - 1, { size: 8, ...o }), state = (s, o) => v("pin!.state", s, { size: 8, ...o });
      const noLast = v("pin!.last", "mesto: 8 bajtova", { size: 8, ...DIM }), pause = (s, o) => v("pin!.Pause", s, { size: 1, ...o }), noPause = pause("mesto: 1 bajt", DIM), fut = v("fut", "adresa", { to: "run.pin!.state", borrow: true });
      const at = (stack, heap, count, hl, say, o = {}) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
      return [
        begin(`Prazan okvir. ${code("label")} ima jedno čekanje u sredini tela.`),
        at([run(state("nije počelo", ON), v("pin!.word", "mesto: 24 bajta", { ...WORD, ...DIM }), noLast, noPause, { ...fut, ...ON })], [], [0, 0], "let mut fut = pin!(label(text));", `Telo nije počelo, ali u vrednosti već ima mesta za ono što će preživeti čekanje: ${code("word")}, ${code("last")} i sam ${code("Pause")}. Za ${code("all")} mesta nema.`),
        at([run(state("telo radi"), word(ON), noLast, noPause, fut), poll()], [B()], [1, 0], [ASK, "let word = String::from(text);"], `Prvo pitanje pokreće telo. ${code("word")} se ne pravi u okviru ${code("poll")}, nego na svom mestu u vrednosti. Slova su na heap-u, kao i uvek.`),
        at([run(state("telo radi"), word(), noLast, noPause, fut), poll(v("all", n, ON))], [B()], [1, 0], "let all = word.len();", `${code("all")} posle čekanja ne treba nikome. Zato je to obična promenljiva u okviru ${code("poll")}.`),
        at([run(state("telo radi"), word(), last(ON), noPause, fut), poll(v("all", n))], [B()], [1, 0], "let last = all - 1;", `${code("last")} se čita tek u poslednjem redu tela, dakle posle čekanja. Zato i broj ide u vrednost.`),
        at([run(state("telo radi"), word(), last(), pause("asked: true", ON), fut), poll(v("all", n))], [B()], [1, 0], [WAIT, "self.asked = true;"], `${code("Pause")} je napravljen na svom mestu, pa odmah upitan. Prvi put zapamti da je pitan i kaže ${code("Pending")}.`),
        at([run(state("čeka Pause", ON), word(), last(), pause("asked: true"), fut), { name: "poll", gone: true, vars: [v("self", "", { moved: "nestalo" }), v("all", "", { moved: "nestalo" })] }], [B()], [1, 0], [ASK, "assert!(first.is_pending());"], `Spoljni ${code("poll")} zato vraća ${code("Pending")}, i <b>njegov okvir nestaje</b>, zajedno sa ${code("all")}. Ostali su samo ${code("word")}, ${code("last")}, ${code("Pause")} i oznaka gde se stalo. Ova nit sada sme da radi nešto drugo.`),
        at([run(state("telo radi", ON), word(), last(), pause("gotov", ON), fut), poll()], [B()], [1, 0], ["match fut.as_mut().poll(&mut cx) {", "return Poll::Ready(());"], `Drugo pitanje dobija <b>nov</b> okvir. Telo ne kreće ispočetka: oznaka kaže da se čekao ${code("Pause")}, a on sada odgovara ${code("Ready")}.`),
        at([run(state("telo radi"), word(ON), last(ON), pause("gotov", DIM), fut), poll()], [B({ on: Array(n).fill("active") })], [1, 0], 'format!("{word}{last}")', `Obe promenljive su tu, iako okvir u kome su izračunate odavno ne postoji. Da se ovde čita i ${code("all")}, i on bi imao mesto u vrednosti.`),
        at([run(state("gotovo", ON), v("pin!.word", "", { moved: "oslobođeno", ...WORD }), v("pin!.last", "", { moved: "ne treba", size: 8 }), pause("gotov", DIM), fut)], [B({ freed: true })], [1, 1], DONE, `Na kraju tela nestaju njegove promenljive, kao u svakoj funkciji, pa se slova oslobađaju. Rezultat je izašao kroz ${code("Ready")}.`),
        at([], [B({ freed: true })], [1, 1], DONE, `Dva poziva ${code("poll")}, dva okvira, a jedna vrednost koja je sve vreme stajala u ${code("run")}.`, { answer: `${t}${n - 1}` }),
      ];
    },
  };

  const sizes = {
    id: "velicina", tab: "3. Veličina", name: "Koliko vrednost zauzima", file: "sizes", title: "Isti rezultat, 96 ili 32 bajta", ...pic(420),
    lead: "Obe funkcije pročitaju 64 bajta, prebroje slova i čekaju. Niz posle čekanja ne treba nijednoj, a ipak ga prva nosi sa sobom.",
    pro: "Veličina je poznata pre pokretanja, bez heap-a", con: "Veliki privremeni niz lako ostane u vrednosti, a u kodu se to ne vidi",
    article: [
      ["Od čega se sastoji 96", `<p>Ovaj prevodilac u stanju čekanja čuva niz <code>buf</code> (64), argument <code>text</code> (16) i broj <code>n</code> (8). Oznaka stanja i <code>ready(())</code> uzmu po bajt, a šest je prazno zbog poravnanja. Druga ima isto to bez niza: 32.</p>`],
      ["Zašto buf ostaje", `<p>Posle brojanja se više ne pominje, ali je bio pozajmljen kroz <code>iter()</code>. Ovaj prevodilac za takvu promenljivu računa da može da se gleda do kraja bloka u kome je napravljena, a taj blok traje i posle <code>.await</code>. Kad se niz nikad ne pozajmi, mesta za njega nema ni bez bloka; test <code>what_takes_room</code> pokazuje oba slučaja.</p>`],
      ["Zašto nije dovoljan drop", `<p>Za <code>String</code> sa <code>drop(word)</code> pre čekanja slova jesu oslobođena, ali njegova 24 bajta ostaju kao prazno mesto u vrednosti. Zatvoren blok uklanja i njih.</p>`],
      ["Raspored nije obećan", `<p>Ni veličina ni redosled polja nisu deo jezika, i nova verzija prevodioca sme da ih promeni. Obećano je samo da se program ponaša isto. Brojevi sa slike su izmereni sa <code>rustc</code> 1.91.1 i imaju test, da se vidi ako se promene.</p>`],
      ["Gde se to oseti", `<p>Vrednost koju čekaš postaje deo tvoje, pa se veličine sabiraju kroz nivoe. Ako jedna funkcija duboko unutra drži 16 KB preko <code>.await</code>, nose ih i sve iznad nje. Popravka je blok kao ovde, ili niz na heap-u (<code>Vec</code>, <code>Box</code>), od kog u vrednosti ostaje samo adresa sa dužinom.</p>`],
    ],
    frames() {
      const p = (name, n, o) => v(name, `${n} ${n === 64 ? "bajta" : "bajtova"}`, { size: n, ...o });
      const a = (o = {}) => [p("a.buf", 64, o.buf), p("a.text", 16, o.text), p("a.n", 8, o.n), p("a.ostalo", 8, o.rest)], b = (o = {}) => [p("b.text", 16, o.text), p("b.n", 8, o.n), p("b.ostalo", 8, o.rest)];
      const all = { buf: ON, text: ON, n: ON, rest: ON }, big = (o) => v("big", 96, o), small = (o) => v("small", 32, o);
      return [
        begin(`Prazan okvir. Ovde se nijedno telo neće ni pokrenuti; gleda se samo koliko mesta zauzme vrednost koju poziv vrati.`),
        still([run(...a(all))], "let a = wide(text);", `Telo nije počelo, a mesto je već zauzeto za sve što će mu trebati dok čeka. „Ostalo“ su oznaka stanja, ${code("ready")} i prazni bajtovi.`),
        still([run(...a({ buf: BAD }))], "let buf = read(text);", `Dve trećine zauzima niz koji posle brojanja više niko ne čita. Ali njegov blok traje i preko ${code(".await")}, pa ga prevodilac čuva.`),
        still([run(...a(), ...b(all))], "let b = slim(text);", `Druga funkcija radi isto, a njena vrednost nema polje za niz.`),
        still([run(...a(), ...b({ n: ON }))], ["let inner = read(text);", "inner.iter().filter(|b| **b != 0).count()"], `Niz je u unutrašnjem bloku, koji se završi pre čekanja. Kad telo krene, ${code("inner")} će stajati u okviru ${code("poll")} i sa njim nestati. Napolje izlazi samo broj.`),
        still([run(...a(all), ...b(), big(ON))], "let big = size_of_val(&a);", `64 + 16 + 8 + 8 = ${code(96)}. Broj je poznat već pri prevođenju, i isti je za svaki tekst.`),
        still([run(...a(), ...b(all), big(), small(ON))], "let small = size_of_val(&b);", `16 + 8 + 8 = ${code(32)}, trećina prve.`),
        still([], 'format!("{big} {small}")', `Obe vrednosti nestaju, a da nijedna nije ni upitana. Razlika je u dve vitičaste zagrade.`, { answer: "96 32" }),
      ];
    },
  };

  const fill = (t) => t.padEnd(8, "."), READ = "String::from_utf8_lossy(view).into_owned()", LOOK = "let view = &letters[..text.len()];", MOVE = "let mut moved = fut;";
  const pinned = {
    id: "box_pin", tab: "4. Box::pin", name: "Stalno mesto na heap-u", file: "pinned", title: "Vrednost gleda u sebe, pa mora da miruje", ...pic(270),
    lead: "Telo napravi pogled na sopstvenu promenljivu i koristi ga posle čekanja. Oboje su u istoj vrednosti, pa ona gleda u sebe. <code>Box::pin</code> je stavi na heap i obeća da se odatle neće pomeriti.",
    pro: "Vlasnik se slobodno seli, vraća iz funkcije i stavlja u <code>Vec</code>", con: "Jedno traženje memorije po vrednosti",
    article: [
      ["Zašto baš ovde nastaje pogled na sebe", `<p>U običnoj funkciji su <code>letters</code> i <code>view</code> dve promenljive u okviru, i okvir se ne seli. Ovde obe prežive čekanje, pa postanu dva polja iste vrednosti. A vrednosti se u Rustu sele prepisivanjem bajtova, pri čemu niko ne popravlja adrese. Taj kvar je tema stranice <a href="../self_reference/index.html">Self-referential struct</a>.</p>`],
      ["Šta je Pin", `<p>Omotač oko pokazivača, ovde oko <code>Box</code>. Ne menja ništa u memoriji: <code>Pin&lt;Box&lt;T&gt;&gt;</code> je i dalje jedna adresa. Za ovakve tipove samo uskraćuje <code>&amp;mut T</code>, jer bi se kroz njega vrednost mogla izneti. <code>poll</code> prima baš <code>Pin&lt;&amp;mut Self&gt;</code>, pa je obećanje dato pre nego što telo krene.</p>`],
      ["pin! ili Box::pin", `<p><code>pin!</code> drži vrednost u okviru funkcije, bez heap-a, ali odatle ne može da izađe. <code>Box::pin</code> traži memoriju, a dobijeni vlasnik sme svuda. Kad se vrednosti različitih tipova čuvaju zajedno, ide <code>Pin&lt;Box&lt;dyn Future&gt;&gt;</code>.</p>`],
      ["U svakodnevnom kodu", `<p>Uz <code>.await</code> <code>Pin</code> ne pišeš. Ono što čekaš je polje spoljne vrednosti, a ona je već na stalnom mestu. Sreće se kad ručno zoveš <code>poll</code>, praviš sopstveni <code>Future</code>, ili istu vrednost čekaš više puta, u petlji.</p>`],
      ["Provera", `<p>Test <code>a_kept_local_lives_inside_the_value</code> uzme adresu slova iz tela i proveri dve stvari: da pada unutar vrednosti na heap-u, i da je posle čekanja i premeštanja vlasnika ista.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, B = (s, o = {}) => ({ id: "f", title: `vrednost od look: ${s}`, cap: 8, cells: [...fill(t)], ...o }), VIEW = { text: `view: adresa, len ${n}`, to: "f", weak: ["f"] };
      const box = (name, o) => v(name, "adresa", { to: "f", ...o }), at = (stack, heap, count, hl, say, o = {}) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
      const inside = (...vars) => ({ name: "poll", vars: [v("self", "adresa", { to: "f", borrow: true }), ...vars] }), some = Object.fromEntries(Array.from({ length: n }, (_, i) => [i, "active"]));
      return [
        begin(`Prazan okvir. ${code("look")} pre čekanja upiše slova u svoj niz, a posle čekanja ih čita preko pogleda.`),
        at([run(box("fut", ON))], [B("nije počelo", { cells: [], text: "view: mesto za pogled" })], [1, 0], "let mut fut = Box::pin(look(text));", `Cela vrednost je na heap-u, sa praznim mestima za ${code("letters")} i ${code("view")}. Na stack-u je samo vlasnik, jedna adresa.`),
        at([run(box("fut")), inside()], [B("slova upisana", { on: some, text: "view: mesto za pogled" })], [1, 0], [ASK, "letters[..text.len()].copy_from_slice(text.as_bytes());"], `Telo radi u okviru ${code("poll")}, ali niz preživljava čekanje, pa se slova upisuju pravo u blok.`),
        at([run(box("fut")), inside()], [B("pogled napravljen", { ...VIEW, ...ON })], [1, 0], LOOK, `${code("view")} je adresa prvog slova. I on treba posle čekanja, pa stoji u istom bloku. Strelica sa strane polazi iz bloka i vraća se u njega: <b>vrednost gleda u sebe</b>.`),
        at([run(box("fut"))], [B("čeka Pause", VIEW)], [1, 0], [WAIT, "assert!(first.is_pending());"], `Čekanje. Okvir je nestao, a oba polja stoje na heap-u. Od ovog trenutka bi premeštanje bloka pokvarilo ${code("view")}.`),
        at([run(v("fut", "", GONE), box("moved", ON))], [B("čeka Pause", VIEW)], [1, 0], MOVE, `Preselio se vlasnik: osam bajtova adrese. Blok nije ni taknut, pa ${code("view")} i dalje vodi na prava slova.`),
        at([run(v("fut", "", GONE), box("moved")), inside()], [B("telo nastavlja", { ...VIEW, on: some })], [1, 0], ["match moved.as_mut().poll(&mut cx) {", READ], `Drugo pitanje nastavlja telo. Čita se preko adrese zapamćene pre čekanja, i ona je tačna.`),
        at([run(v("fut", "", GONE), box("moved"))], [B("gotovo", { cells: [], text: "polja više ne važe" })], [1, 0], DONE, `Rezultat je izašao, a promenljive tela su nestale. Blok ostaje dok postoji ${code("moved")}.`),
        at([], [B("", { title: "vrednost od look", freed: true })], [1, 1], DONE, `Nestaje i vlasnik, pa se blok oslobađa. Od ${code("Box::pin")} do ovog reda bio je na istoj adresi.`, { answer: t }),
      ];
    },
  };

  const ERR = "E0277: Pin::new traži Unpin, a vrednost od look to nije", BADPIN = "let first = Pin::new(&mut fut).poll(&mut cx);";
  const unpinned = {
    id: "greska", tab: "5. E0277", name: "Bez stalnog mesta", file: "unpinned", fails: "E0277", title: "Da sme da se pomeri između dva pitanja", ...pic(350),
    lead: "Isti program, samo je vrednost obična promenljiva. <code>Pin::new</code> prima samo tipove kojima premeštanje ne smeta, a ono što vrati <code>async fn</code> nije takvo.",
    pro: "Kvar se vidi pre prvog pitanja, a poruka predlaže <code>pin!</code> i <code>Box::pin</code>", con: "Odbija se i telo koje uopšte ne gleda u sebe",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: \`{async fn body of look()}\` cannot be unpinned</code>, na oba mesta gde stoji <code>Pin::new</code>. Uz to savetuje: <code>consider using the \`pin!\` macro</code>, ili <code>Box::pin</code> ako vrednost treba i van ovog bloka.</p>`],
      ["Šta je Unpin", `<p>Oznaka „smem da se selim i posle pinovanja“. Imaju je skoro svi obični tipovi, pa i naš <code>Pause</code>, u kome je samo jedan <code>bool</code>. Vrednost <code>async</code> funkcije je nema nikad, čak ni kad u telu nema nijednog pogleda. Tako dodavanje jednog reda u telo ne može nekome spolja da pokvari program.</p>`],
      ["Zašto ne greška na premeštanju", `<p>Kod <a href="../self_reference/index.html#unutra">obične strukture</a> prevodilac vidi pozajmicu, pa zaustavi samo premeštanje, sa E0505. Ovde je pogled sakriven u vrednosti i spolja se ne vidi. Zato se obećanje traži ranije: bez <code>Pin</code>-a nema ni prvog <code>poll</code>.</p>`],
      ["Kako se popravlja", `<p>Ako vrednost ostaje u funkciji: <code>let mut fut = pin!(look(text));</code>. Ako treba da se seli: <code>Box::pin</code>, kao u četvrtom programu.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, full = fill(t), L = { size: 8 };
      const row = (name, state, letters, view, o) => [v(`${name}.state`, state, { ...L, ...o }), v(`${name}.letters`, letters, { ...L, ...o }), view];
      const look = (name, o) => v(`${name}.view`, `ptr, len ${n}`, { to: "run.fut.letters", borrow: true, ...o }), old = (letters, o) => [v("fut.state", "", { ...GONE, ...L }), v("fut.letters", letters, { ...L, ...o }), v("fut.view", "", { ...GONE, size: 16 })];
      return [
        begin(`Isti ${code("look")}, a menja se samo mesto na kome vrednost stoji.`),
        still([run(...row("fut", "nije počelo", "mesto: 8 bajtova", v("fut.view", "mesto: 16 bajtova", { size: 16, ...DIM }), ON))], "let mut fut = look(text);", `Vrednost je pravo na stack-u, u promenljivoj ${code("fut")}. Dovde je sve ispravno.`),
        still([run(...row("fut", "nije počelo", "mesto: 8 bajtova", v("fut.view", "mesto: 16 bajtova", { size: 16, ...DIM }), BAD))], BADPIN, `${code("poll")} traži ${code("Pin")}, a ${code("Pin::new")} traži tip koji sme da se seli. Prevodilac ovde staje, pre nego što telo i krene.`, { error: ERR }),
        still([run(...row("fut", "čeka Pause", full, look("fut", ON)))], LOOK, `Da se prevede, prvo pitanje bi prošlo dobro: slova su u vrednosti, a ${code("view")} pokazuje na njih.`, { error: ERR }),
        still([run(...old("", GONE), ...row("moved", "čeka Pause", full, look("moved", { bad: true, ...BAD })))], MOVE, `Premeštanje prepiše sva polja, pa i adresu u ${code("view")}. Slova su sada u ${code("moved")}, a adresa vodi na <b>staro mesto</b>.`, { error: ERR }),
        still([run(...old("nešto drugo", BAD), ...row("moved", "telo radi", full, look("moved", { bad: true, ...BAD })))], ["match Pin::new(&mut moved).poll(&mut cx) {", READ], `Drugo pitanje bi čitalo preko te adrese. Mesto više ne pripada nikome, pa bi rezultat bio šta god tu zateknemo.`, { error: ERR, answer: "ne prevodi se: E0277" }),
      ];
    },
  };

  LC.start({
    title: "Async functions and futures", group: "Concurrency", home: "memory/index.html", strict: true,
    summary: "Šta vrati poziv async fn, šta u toj vrednosti ostane dok se čeka, koliko ona zauzima, i zašto posle prvog poll ne sme da se pomeri.",
    main: { param: "text", arg: ({ text }) => ({ name: "input", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Jedno slovo", values: { text: "a" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { poziv: `0 1 ${t.length}`, cekanje: `${t}${t.length - 1}`, velicina: "96 32", box_pin: t, greska: "ne prevodi se: E0277" }[id],
    },
    scenes: [lazy, keep, sizes, pinned, unpinned],
    compare: {
      tab: "Pravila", verdictTitle: "async fn vraća strukturu, a poll je pomera korak napred",
      verdict: () => `<p>Kad to imaš na umu, ostalo sledi iz pravila koja važe za svaku strukturu: ima vlasnika, veličinu i mesto, i nestaje kad i vlasnik.</p>
        <table><thead><tr><th>pitanje</th><th>odgovor</th></tr></thead><tbody>
        <tr><td>kada telo kreće</td><td>kod prvog <code>poll</code>, dakle kod <code>.await</code> ili kad ga preuzme izvršilac</td></tr>
        <tr><td>gde je promenljiva koja treba posle <code>.await</code></td><td>u vrednosti koju je poziv vratio</td></tr>
        <tr><td>gde je ona koja ne treba</td><td>u okviru <code>poll</code>, osim ako je pozajmljena, a njen blok još traje</td></tr>
        <tr><td>veliki privremeni niz</td><td>u poseban blok koji se završi pre <code>.await</code></td></tr>
        <tr><td>vrednost ostaje u funkciji</td><td><code>pin!</code></td></tr>
        <tr><td>vrednost se vraća, čuva ili seli</td><td><code>Box::pin</code></td></tr></tbody></table>
        <p>Kad se ne čeka ništa spolja, obična funkcija je bolja: nema stanja, nema <code>Pin</code>-a, i radi bez izvršioca. Računanje <code>async</code> ne prekida: dok telo ne stigne do <code>.await</code> koji nije spreman, <code>poll</code> se ne vraća.</p>`,
      article: [
        ["Rc i brava preko .await", `<p>Izvršilac sa više niti sme da pita istu vrednost čas sa jedne, čas sa druge niti. Zato na primer <code>tokio::spawn</code> traži da bude <code>Send</code>, a to je samo ako je <code>Send</code> sve što u njoj preživi čekanje. Uz <code>Rc</code> prevodilac kaže <code>future cannot be sent between threads safely</code> i pokaže tačno koji <code>.await</code> i koju promenljivu: <code>has type \`Rc&lt;i32&gt;\` which is not \`Send\`</code>. Ova greška nema broj, pa nema ni svoju scenu.</p>
          <p>Isto se dobija za čuvara <code>std::sync::MutexGuard</code>. I kad bi prošlo, brava bi ostala zaključana dok se čeka. Rešenje je isto kao za veliki niz: unutrašnji blok koji se završi pre čekanja. Šire o tome: <a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a> i <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
        ["Koja greška kada", `<p>Svaka je proverena u <code>src/lib.rs</code>.</p>
          <table><thead><tr><th>pokušaj</th><th>greška</th></tr></thead><tbody>
          <tr><td><code>.await</code> u običnoj funkciji</td><td>E0728</td></tr>
          <tr><td><code>Pin::new</code> nad vrednošću <code>async</code> funkcije</td><td>E0277</td></tr>
          <tr><td>koristiti staro ime posle <code>pin!(call)</code></td><td>E0382</td></tr>
          <tr><td>izneti vrednost iz <code>Pin</code>-a, <code>*fut</code></td><td>E0507</td></tr>
          <tr><td>vratiti ono što je napravio <code>pin!</code></td><td>E0515</td></tr>
          <tr><td><code>async fn</code> koja čeka samu sebe bez <code>Box::pin</code></td><td>E0733</td></tr>
          <tr><td><code>Rc</code> ili čuvar brave preko <code>.await</code>, gde se traži <code>Send</code></td><td>bez broja</td></tr></tbody></table>
          <p>E0733 je isto pitanje kao kod povezane liste: vrednost bi u sebi sadržala samu sebe, pa nema konačnu veličinu.</p>`],
        ["Razlika od niti", `<p>Nit koja čeka zadržava ceo svoj stack, sa svim okvirima. Ovde se zadržava samo vrednost, u trećem programu 32 ili 96 bajtova. Zauzvrat, telo mora samo da stane kod <code>.await</code>, dok nit sistem prekida kad hoće.</p>`],
        ["Povezane stranice", `<ul><li><a href="../self_reference/index.html"><b>Self-referential struct</b></a>: isti kvar u strukturi koju pišeš rukom, i zašto je tamo bolji opseg.</li>
          <li><a href="../closures/index.html"><b>Closures</b></a>: druga vrednost koju prevodilac pravi od koda i uhvaćenih promenljivih.</li>
          <li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: zašto je vrednost velika koliko i njeno najveće stanje.</li>
          <li><a href="../threads/index.html"><b>Threads and Arc</b></a>: svaka nit ima svoj stack.</li><li><a href="../future_size/index.html"><b>Future size</b></a>: šta još poveća tu vrednost: <code>drop</code> koji ne vrati mesto, pozivi napravljeni unapred i argument na svakom nivou.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/future/trait.Future.html" target="_blank" rel="noopener">Future</a>, <a href="https://doc.rust-lang.org/std/task/struct.Waker.html#method.noop" target="_blank" rel="noopener">Waker::noop</a>, <a href="https://doc.rust-lang.org/std/pin/macro.pin.html" target="_blank" rel="noopener">pin!</a>, <a href="https://doc.rust-lang.org/std/pin/index.html" target="_blank" rel="noopener">std::pin</a>, <a href="https://doc.rust-lang.org/reference/expressions/await-expr.html" target="_blank" rel="noopener">await</a> u Rust Reference i <a href="https://doc.rust-lang.org/error_codes/E0728.html" target="_blank" rel="noopener">E0728</a>.</p>`],
      ],
    },
  });
})();
