// Scoped threads: pogled sa stack-a jedne niti na stack druge, i ko pazi da taj stack ne nestane. Ispod crteža je traka po nitima.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const thread = (name, ...vars) => ({ name, thread: "other", vars }), inBlock = (name, ...vars) => ({ name, thread: "u bloku scope", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, GOOD = { state: "found" }, FREED = { freed: true };
  const START = "pub fn run(price: u32) -> u32 {", MAKE = "let prices = [price, 2 * price, 3 * price];", EXTRA = "podaci o nitima nisu brojani";
  const list = (a) => `[${a.join(", ")}]`, three = (p) => [p, 2 * p, 3 * p];
  const prices = (a, o) => v("prices", list(a), { size: 12, ...o }), eye = (name, to, o) => v(name, "adresa", { to, borrow: true, ...o });
  // Podaci samog bloka: na heap-u, jer ih drže i niti i funkcija scope.
  const book = (n, o = {}) => ({ id: "sd", title: "podaci bloka scope", text: `niti koje rade: ${n}`, ...o }), scopeFrame = (...x) => ({ name: "scope", vars: [v("data", "adresa", { to: "sd" }), ...x] });
  const st = (who, stack, heap, count, hl, say, o) => ({ who, stack, heap, count: [...count, EXTRA], hl: [hl].flat(), say, ...o });
  // Visina crteža se računa iz kadrova: broj redova ne zavisi od ulaza.
  const scene = (o, names, steps) => {
    const low = Math.max(...steps({ price: 20 }).flatMap((f) => LC.memory({ ...f, count: null, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))), mem = low + (o.fails ? 92 : 34);
    return { ...o, number: true, height: mem + LC.lifeline.height(names.length),
      frames: (input) => {
        const all = steps(input), rows = names.map((name, i) => ({ name, parts: all.map((f) => f.who[i]) }));
        return all.map(({ who, ...f }, at) => ({ ...f, life: { title: "ko šta radi, po koracima", legend: "jedan mogući redosled", cols: all.map((_, i) => String(i + 1)), rows, at } }));
      },
      draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)] };
  };
  const TWO = ["glavna nit", "druga nit"], begin = (n, say) => st(["radi", ...Array(n - 1).fill(null)], [run()], [], [0, 0], START, say);

  const ERR1 = "E0373: nit sme da nadživi run, a gleda u njegov niz";
  const spawned = scene({
    id: "spawn", tab: "1. spawn: E0373", name: "Pogled iz obične niti", file: "spawn_view", fails: "E0373", title: "Stack nestane, a druga nit ga još čita",
    lead: "Tri cene su na stack-u funkcije <code>run</code>. Nit iz <code>thread::spawn</code> bi samo da ih sabere, bez kopiranja. Prevodilac to odbija, iako odmah ispod piše <code>join</code>.",
    pro: "Čitanje nestalog okvira je sprečeno pre pokretanja", con: "Poruka predlaže move, a to nije uvek ono što treba",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0373]: closure may outlive the current function, but it borrows \`prices\`, which is owned by the current function</code>, i uz to <code>function requires argument type to outlive \`'static\`</code>. Drugi deo je razlog: <code>thread::spawn</code> prima samo zatvorenje koje ne zavisi ni od čijeg okvira.</p>`],
      ["Zašto join ne menja ništa", `<p><code>join</code> je običan poziv na ručki. Ručka sme da se baci, pre poziva može da bude <code>return</code>, a može i panika. Potpis funkcije <code>spawn</code> ništa od toga ne vidi, pa ne sme ni da se osloni na čekanje. Zato treba funkcija koja <b>sama</b> čeka, i ne vraća se pre toga.</p>`],
      ["Šta radi predloženi move", `<p>Niz od tri broja je <code>Copy</code>, pa bi <code>move</code> napravio kopiju na stack-u nove niti. Za 12 bajtova je to dobro rešenje. Za veliki <code>Vec</code> bi <code>move</code> premestio vlasništvo, pa ga <code>run</code> posle niti više ne bi imao. Ta tri puta, predaja, <code>Arc</code> i pozajmica, porede se na stranici <a href="../threads/index.html">Threads and Arc</a>.</p>`],
      ["Ista greška bez druge niti", `<p>Kad se zatvorenje sa pogledom vrati iz funkcije, dobija se isti E0373: <a href="../closures/index.html#greska">Closures</a>. Tamo okvir nestaje <b>pre</b> poziva. Ovde je gore: nestaje dok čitanje traje, i to samo u nekim pokretanjima.</p>`],
    ],
  }, TWO, ({ price: p }) => {
    const a = three(p), SP = "let other = thread::spawn(|| prices.iter().sum::<u32>());", E = { error: ERR1 }, H = v("other", "ručka niti");
    return [
      begin(2, `Treba sabrati tri cene u drugoj niti: ${code(list(a))}.`),
      st(["radi", null], [run(prices(a, ON))], [], [0, 0], MAKE, `Niz je ceo u okviru funkcije ${code("run")}, na stack-u glavne niti. Na heap-u nema ničega.`),
      st(["radi", "radi"], [run(prices(a), H), thread("nit", eye("prices", "run.prices", BAD))], [], [0, 0], SP, `Zatvorenje pamti adresu niza, i odlazi u novu nit. Pogled bi išao sa jednog stack-a na drugi. Prevodilac tu staje: ko garantuje da će ${code("run")} još trajati?`, E),
      st(["radi", "radi"], [run(prices(a), H), thread("nit", eye("prices", "run.prices", BAD), v("zbir do sada", p, ON))], [], [0, 0], SP, `Da se prevede, nit bi počela da sabira. Prvu cenu, ${code(p)}, je pročitala.`, E),
      st(["radi", "radi"], [{ ...run(prices(a), H), gone: true }, thread("nit", eye("prices", "run.prices", { bad: true, ...BAD }), v("zbir do sada", p))], [], [0, 0], "other.join().unwrap()", `Ako se ${code("run")} završi pre nego što stigne do ${code("join")}, na primer zbog panike, njegov okvir nestaje. Druga nit to ne zna i drži adresu mesta koje više nije ničije.`, E),
      st(["radi", "radi"], [{ name: "sledeći poziv", vars: [v("nešto drugo", "?", ON)] }, thread("nit", eye("prices", "sledeći poziv.nešto drugo", { bad: true, ...BAD }), v("zbir do sada", "?", BAD))], [], [0, 0], SP, `Sledeća funkcija isti deo stack-a uzima za svoje promenljive. Nit bi sabirala njih, i zbir bi bio sastavljen od cena i tuđih podataka.`, { ...E, answer: "ne prevodi se: E0373" }),
    ];
  });

  const waits = scene({
    id: "cekanje", tab: "2. scope čeka", name: "scope čeka", file: "waits", title: "Brojač niti drži okvir na mestu",
    lead: "Isti pogled, a sada je dozvoljen. <code>thread::scope</code> broji svoje niti i ne vraća se dok broj ne padne na nulu. Zato okvir funkcije <code>run</code> mora da ih nadživi.",
    pro: "Čekanje ne može da se zaboravi, ni uz bačene ručke", con: "Blok traje koliko i najsporija nit",
    article: [
      ["Šta je u podacima bloka", `<p>U izvornom kodu biblioteke (1.91.1, <code>library/std/src/thread/scoped.rs</code>) to su tri stvari: broj niti koje rade, zastavica da li je neka paničila, i ručka niti koja čeka. Broj se smanji kad nestane mesto za rezultat niti, a njega drže nit i njena ručka. Ovde su ručke odmah bačene, pa broj smanjuje sama nit. Ko ga spusti na nulu, probudi onu koja čeka. Dokumentacija obećava samo ishod, a ne ovaj raspored.</p>`],
      ["Zašto su na heap-u, u Arc-u", `<p>Komentar u istom fajlu kaže: da bi niti mogle da dovrše smanjivanje broja i pošto se <code>scope</code> već vratio. Poslednja nit spusti broj na nulu, pa tek onda budi glavnu. Da je broj na stack-u glavne niti, okvir bi mogao da nestane usred tog posla. Ista opasnost kao u prvom programu, samo unutar biblioteke.</p>`],
      ["Šta blok dozvoljava, a šta ne", `<p>Dozvoljava pogled na sve što je postojalo pre bloka. Ostala pravila važe kao i inače: jedan pisac ili više čitalaca. Zato je ovde zbir <code>AtomicU32</code>, a ne običan broj; sa običnim se dobija E0499, na stranici <a href="../thread_functions/index.html#greska">Thread functions</a>. Tip kao <code>Cell</code> ne može da se deli ni u bloku (E0277).</p>`],
      ["Zašto na kraju sme into_inner", `<p><code>into_inner</code> traži celu vrednost, bez ijednog pogleda na nju. Prevodilac to dozvoljava jer su svi pogledi iz niti prestali sa blokom. Nikakvo atomsko čitanje na kraju zato nije potrebno.</p>`],
      ["Ručka u mem::forget", `<p>Zaboravljena ručka ne preskače čekanje, nego ga produži zauvek. Mesto za rezultat tada nikad ne nestane, broj ne padne na nulu, i <code>scope</code> se ne vrati iako je nit gotova (test <code>a_forgotten_handle_blocks_forever</code>). Program stoji, ali niko ne čita nestali okvir. Zašto čekanje ne sme da zavisi od čuvara koji može da se zaboravi: <a href="../../rust_patterns/scoped_access/index.html">Closure scope instead of returned guard</a>.</p>`],
    ],
  }, ["glavna nit", "prva nit", "druga nit"], ({ price: p }) => {
    const a = three(p), R = (t, o) => run(prices(a), v("total", t, { size: 4, ...o })), A = (o) => inBlock("prva", eye("prices", "run.prices", o), eye("total", "run.total", o)), B = (o) => inBlock("druga", eye("prices", "run.prices", o), eye("total", "run.total", o));
    const S1 = "scope.spawn(|| total.fetch_add(prices[0], Ordering::Relaxed));", S2 = "scope.spawn(|| total.fetch_add(prices[2], Ordering::Relaxed));", END = "}); // ovde se čeka", F = scopeFrame();
    return [
      begin(3, `Dve niti sabiraju prvu i treću cenu iz niza ${code(list(a))}, koji ostaje na stack-u glavne.`),
      st(["radi", null, null], [run(prices(a, ON), v("total", 0, { size: 4, ...ON }))], [], [0, 0], [MAKE, "let total = AtomicU32::new(0);"], `I niz i zbir su nastali <b>pre</b> bloka, u okviru funkcije ${code("run")}.`),
      st(["radi", null, null], [R(0), F], [book(0, ON)], [1, 0], "thread::scope(|scope| {", `${code("scope")} je obična funkcija, sa svojim okvirom ispod okvira ${code("run")}. Na heap-u drži mali zapis: koliko njenih niti još radi.`),
      st(["radi", "radi", null], [R(0), F, A(ON)], [book(1, ON)], [1, 0], S1, `Broj raste pre nego što nit krene. Prva nit dobija dva pogleda na stack glavne niti.`),
      st(["radi", "radi", "radi"], [R(0), F, A(), B(ON)], [book(2, ON)], [1, 0], S2, `Druga dobija ista dva. Ručke su obe bačene, pa ${code("join")} niko ne može ni da pozove.`),
      st(["čeka", "radi", "radi"], [R(3 * p, ON), F, A(), B()], [book(2)], [1, 0], [S2, END], `Telo bloka je gotovo, ali ${code("scope")} se <b>ne vraća</b>: broj nije nula, pa se glavna nit parkira. Njen stack stoji ceo, i pogledi važe. Druga nit je dodala ${code(3 * p)}.`),
      st(["čeka", "radi", null], [R(3 * p), F, A()], [book(1, ON)], [1, 0], END, `Druga nit je završila i smanjila broj na 1. Još se čeka.`),
      st(["čeka", "radi", null], [R(4 * p, ON), F, A()], [book(1)], [1, 0], S1, `Prva dodaje ${code(p)}. Spora je, ali okvir u koji piše i dalje postoji.`),
      st(["radi", null, null], [R(4 * p), F], [book(0, ON)], [1, 0], END, `Broj je 0, i poslednja nit je probudila glavnu. Od ovog trenutka nijedan drugi stack ne gleda u ovaj.`),
      st(["radi", null, null], [run(prices(a), v("total", 4 * p, { size: 4, ...GOOD }))], [book(0, FREED)], [1, 1], "total.into_inner()", `Tek sada se ${code("scope")} vratio. ${code("total")} opet pripada samo ovoj niti, pa broj sme da se izvadi bez atomskog čitanja.`),
      st(["radi", null, null], [], [book(0, FREED)], [1, 1], START, `Vraća se ${code(4 * p)}. Okvir ${code("run")} nestaje poslednji, i to je sve što je prevodiocu trebalo.`, { answer: String(4 * p) }),
    ];
  });

  const panics = scene({
    id: "panika", tab: "3. Panika u bloku", name: "Panika u telu bloka", file: "body_panics", title: "I panika mora da sačeka",
    lead: "Panika prekida funkciju na bilo kom redu i ruši okvire jedan za drugim. Ako se to desi usred bloka, nit i dalje gleda u okvir iznad.",
    pro: "Obećanje važi na svakom izlazu iz bloka", con: "Panika stigne do pozivaoca tek kad i poslednja nit završi",
    article: [
      ["Kako se panika zadrži", `<p><code>scope</code> telo bloka poziva kroz <code>catch_unwind</code>. Paniku uhvati, sačeka sve niti kao i inače, pa je pusti dalje sa <code>resume_unwind</code>. Tako piše u izvornom kodu biblioteke (1.91.1).</p>`],
      ["Zašto to nije sitnica", `<p>Da se panika širi odmah, okvir u kome je <code>paid</code> bi nestao dok nit spava, a ona bi potom u njega <b>upisala</b>. Upisala bi u stack neke druge funkcije. To je kvar iz prvog programa, sa upisom umesto čitanja.</p>`],
      ["Kad paniči nit, a ne telo", `<p>Ako je <code>join</code> pozvan, panika je vrednost <code>Err</code> i program ide dalje. Ako nije, <code>scope</code> sačeka i ostale, pa paniči sam, uz poruku <code>a scoped thread panicked</code> (test <code>unjoined_panic_comes_out_at_the_end</code>). Prvobitna poruka je tada samo u ispisu niti; ko je želi kao vrednost, mora da pozove <code>join</code>.</p>`],
      ["Zašto sleep u programu", `<p>Samo da bi redosled bio kao na slici: panika pre upisa. Rezultat od toga ne zavisi. I bez pauze, i sa dužom, u <code>paid</code> je na kraju cena.</p>`],
    ],
  }, TWO, ({ price: p }) => {
    const P = (x, o) => v("paid", x, { size: 4, ...o }), F = (...x) => scopeFrame(...x), T = (...x) => inBlock("nit", eye("paid", "run.paid"), ...x), CATCH = "let result = panic::catch_unwind(|| {", BOOM = 'panic!("prekid u bloku");';
    return [
      begin(2, `Druga nit treba da upiše plaćen iznos, ${code(p)}. Glavna će za to vreme paničiti.`),
      st(["radi", null], [run(P(0, ON))], [], [0, 0], "let paid = AtomicU32::new(0);", `Mesto za iznos je u okviru funkcije ${code("run")}.`),
      st(["radi", "spava"], [run(P(0)), F(), T()], [book(1, ON)], [1, 0], [CATCH, "scope.spawn(|| {", "thread::sleep(Duration::from_millis(20));"], `Nit je dobila pogled na ${code("paid")}, i prvo malo spava. Ceo blok je u ${code("catch_unwind")}, da bi se posle videlo šta se desilo.`),
      st(["panika", "spava"], [run(P(0)), F(v("panika", "prekid u bloku", BAD)), T()], [book(1)], [1, 0], BOOM, `Telo bloka paniči. Panika bi inače odmah rušila okvire, redom naviše, dok je neko ne uhvati.`),
      st(["čeka", "radi"], [run(P(0)), F(v("panika", "zadržana", ON)), T(v("upisuje", p, ON))], [book(1, ON)], [1, 0], BOOM, `Ali ${code("scope")} ju je uhvatio i <b>ostavio za kasnije</b>. Broj niti nije nula, pa prvo čeka. Nit se probudila.`),
      st(["čeka", "radi"], [run(P(p, ON)), F(v("panika", "zadržana")), T()], [book(1)], [1, 0], "paid.store(price, Ordering::Relaxed);", `Nit upisuje ${code(p)}. Okvir je na svom mestu, iako je program već u panici.`),
      st(["panika", null], [run(P(p)), F(v("panika", "ide dalje", BAD))], [book(0, ON)], [1, 0], CATCH, `Niti više nema, i broj je 0. Tek sada panika nastavlja iz ${code("scope")}, tamo gde je stala.`),
      st(["radi", null], [run(P(p, GOOD), v("result", "Err", ON))], [book(0, FREED)], [1, 1], "assert!(result.is_err());", `${code("catch_unwind")} je paniku pretvorio u ${code("Err")}. Posao niti je završen do kraja.`),
      st(["radi", null], [], [book(0, FREED)], [1, 1], "paid.into_inner()", `Vraća se ${code(p)}. Izlaz iz bloka bez čekanja ne postoji, ni kroz paniku.`, { answer: String(p) }),
    ];
  });

  const returned = scene({
    id: "vracen_pogled", tab: "4. Vraćen pogled", name: "Nit vraća pogled", file: "returned_view", title: "Niti više nema, a njen pogled važi",
    lead: "Nit traži najveću cenu i vraća njenu adresu, a ne kopiju. Pogled preživi i nit i blok, jer pokazuje na stack onoga ko je pozvao.",
    pro: "Rezultat ne mora da se kopira, ma koliki bio", con: "Pogled na ono što je nit sama napravila ne može napolje",
    article: [
      ["Dva životna veka", `<p>U potpisu su <code>'scope</code>, dok traje blok, i <code>'env</code>, dok traje ono što je postojalo pre njega. Dokumentacija kaže da <code>'env</code> mora da nadživi poziv <code>scope</code>. Niz <code>prices</code> je iz <code>'env</code>, pa pogled na njega sme da izađe iz bloka.</p>`],
      ["Šta tačno pređe nazad", `<p>Osam bajtova: adresa. Test <code>returned_view_points_at_the_array</code> potvrđuje da je to baš adresa drugog člana, na stack-u glavne niti. Ovde je član <code>u32</code>, pa bi kopija bila jeftinija. Isti oblik vredi kad je član velika struktura ili dug tekst.</p>`],
      ["Šta ne može", `<p>Pogled na promenljivu sa stack-a same niti. Taj stack nestaje pre nego što <code>join</code> vrati vrednost, pa se dobija E0515, isto kao kod obične funkcije. Tada vrati vlasništvo. Slučaj bez niti je na stranici <a href="../dangling_references/index.html">Dangling references</a>.</p>`],
      ["Zašto ovo ne ume spawn", `<p>Nit iz <code>thread::spawn</code> vraća samo ono što ne zavisi ni od čijeg okvira. Pogled na niz sa stack-a u nju ne može ni da uđe, pa ne može ni da se vrati.</p>`],
    ],
  }, TWO, ({ price: p }) => {
    const a = [p, 3 * p, 2 * p], P = (o) => prices(a, o), SP = "let other = scope.spawn(|| prices.iter().max().unwrap());", F = scopeFrame();
    return [
      begin(2, `Koja je od tri cene najveća? Nit treba da pokaže na nju, a ne da je prepiše.`),
      st(["radi", null], [run(P(ON))], [], [0, 0], "let prices = [price, 3 * price, 2 * price];", `Niz ${code(list(a))} je na stack-u glavne niti, napravljen pre bloka.`),
      st(["radi", "radi"], [run(P()), F, inBlock("nit", eye("prices", "run.prices", ON))], [book(1)], [1, 0], SP, `Nit ga samo gleda.`),
      st(["čeka", "radi"], [run(P()), F, inBlock("nit", eye("prices", "run.prices"), eye("rezultat", "run.prices", ON))], [book(1)], [1, 0], SP, `Najveća je ${code(3 * p)}. Nit na svom stack-u ima <b>adresu</b> tog člana, a ne broj. Adresa vodi na tuđ stack.`),
      st(["radi", null], [run(P()), { ...F, vars: [...F.vars, eye("rezultat", "run.prices", ON)] }], [book(0)], [1, 0], "other.join().unwrap()", `Nit je završila, i njenog stack-a više nema. Adresa je pre toga prepisana ovamo, a ono na šta pokazuje nije ni bilo na njenom stack-u.`),
      st(["radi", null], [run(P(), eye("best", "run.prices", GOOD))], [book(0, FREED)], [1, 1], "let best: &u32 = thread::scope(|scope| {", `Ni bloka više nema. ${code("best")} i niz su sada u istom okviru, pa pogled važi do kraja funkcije.`),
      st(["radi", null], [], [book(0, FREED)], [1, 1], "    *best", `Vraća se ${code(3 * p)}, pročitano preko pogleda koji je napravila nit koje više nema.`, { answer: String(3 * p) }),
    ];
  });

  const ERR2 = "E0373: prices nastaje u bloku, i nestaje pre čekanja";
  const inner = scene({
    id: "unutra", tab: "5. Niz iz bloka: E0373", name: "Promenljiva iz samog bloka", file: "inner_local", fails: "E0373", title: "Napravljeno unutra, nestaje prerano",
    lead: "Red sa nizom je samo pomeren sa spoljne strane bloka na unutrašnju. Ista greška se vraća, iako <code>scope</code> i dalje čeka.",
    pro: "Pokazuje tačno gde počinje čekanje", con: "Poruka pominje „current function“, a misli se na telo bloka",
    article: [
      ["Kada se zapravo čeka", `<p>Telo bloka je zatvorenje, dakle funkcija sa svojim okvirom. <code>scope</code> ga pozove, ono se <b>završi</b>, i tek onda počinje čekanje. Promenljive iz tela su tada već nestale. Čekanje štiti ono što je izvan bloka, a ne ono što je u njemu.</p>`],
      ["Šta prevodilac kaže", `<p>Ista rečenica kao u prvom programu: <code>closure may outlive the current function, but it borrows \`prices\`</code>. Razlika je u napomeni. Tamo se traži <code>'static</code>, a ovde ime životnog veka bloka, u poruci zapisano kao <code>'1</code>.</p>`],
      ["Zar join nije tu", `<p>Jeste, i ovde bi zaista sačekao. Ali potpis metode <code>spawn</code> važi za svaki program, i za onaj koji ručku baci. Isti razlog kao kod obične niti.</p>`],
      ["Kako se popravlja", `<ul><li>Napravi promenljivu <b>pre</b> bloka. To je skoro uvek prava popravka.</li><li>Dodaj <code>move</code>, ako nit sme da je preuzme. Tada paziš na drugo: <code>move</code> preuzima sve što zatvorenje pominje, pa se za ono što treba samo gledati unapred napravi pogled, <code>let total = &amp;total;</code>.</li></ul><p>Obe popravke proverava test <code>two_ways_to_fix_the_inner_local</code>.</p>`],
    ],
  }, TWO, ({ price: p }) => {
    const a = three(p), body = (...x) => ({ name: "telo bloka", vars: x }), F = scopeFrame(), SP = "let other = scope.spawn(|| prices.iter().sum::<u32>());", E = { error: ERR2 };
    return [
      begin(2, `Isti zbir tri cene, i nit je u bloku ${code("scope")}. Niz se ovog puta pravi u samom bloku.`),
      st(["radi", null], [run(), F], [book(0, ON)], [1, 0], "thread::scope(|scope| {", `Radi funkcija ${code("scope")}. Zapis je spreman, niti još nema.`),
      st(["radi", null], [run(), F, body(prices(a, ON))], [book(0)], [1, 0], MAKE, `Telo bloka je zatvorenje, i kad ga ${code("scope")} pozove, dobija <b>svoj okvir</b>. Niz je u njemu, a ne u ${code("run")}.`),
      st(["radi", "radi"], [run(), F, body(prices(a)), inBlock("nit", eye("prices", "telo bloka.prices", BAD))], [book(1)], [1, 0], SP, `Nit bi gledala u okvir tela. On nestaje kad se telo završi, a to je pre čekanja. Prevodilac tu staje.`, E),
      st(["čeka", "radi"], [run(), F, { ...body(prices(a)), gone: true }, inBlock("nit", eye("prices", "telo bloka.prices", { bad: true, ...BAD }))], [book(1, ON)], [1, 0], SP, `Da se prevede, i da neko izostavi ${code("join")}: telo je gotovo, njegov okvir je nestao, a ${code("scope")} <b>tek sada</b> počinje da čeka. Sačuvao je ${code("run")}, ali niz nije bio tamo.`, { ...E, answer: "ne prevodi se: E0373" }),
    ];
  });

  LC.start({
    title: "Scoped threads", group: "Concurrency", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Nit sme da gleda tuđ stack samo ako on ne nestane pre nje. Šta thread::scope broji, kada čeka, i zašto obična nit to ne sme.",
    main: { param: "price", number: true, arg: ({ price }) => ({ name: "price", kind: "copy", lit: String(price), shown: String(price), value: price }) },
    input: {
      fields: [{ id: "price", label: "cena", size: 6 }],
      presets: [{ label: "Cena 20", values: { price: "20" } }, { label: "Cena 1", values: { price: "1" } }, { label: "Cena 99", values: { price: "99" } }],
      parse({ price }) {
        if (!/^\s*[1-9]\d?\s*$/.test(price)) throw new Error("Ceo broj od 1 do 99.");
        return { price: Number(price) };
      },
      random: (rnd) => ({ price: 1 + Math.floor(rnd() * 99) }),
      valid: ({ price: p }, answer, { id }) => answer === { spawn: "ne prevodi se: E0373", cekanje: String(p + 3 * p), panika: String(p), vracen_pogled: String(Math.max(p, 3 * p, 2 * p)), unutra: "ne prevodi se: E0373" }[id],
    },
    scenes: [spawned, waits, panics, returned, inner],
    compare: {
      tab: "Pravila", verdictTitle: "Nit sme da gleda ono što je napravljeno pre bloka",
      verdict: () => `<p>Pogled na tuđ stack je bezbedan samo ako taj okvir sigurno traje duže od niti. <code>thread::scope</code> to obezbeđuje tako što se ne vraća dok sve njegove niti ne završe.</p>
        <table><thead><tr><th>gde je vrednost</th><th>nit iz <code>thread::spawn</code></th><th>nit iz bloka <code>scope</code></th></tr></thead><tbody>
        <tr><td>na stack-u, pre bloka</td><td>E0373</td><td>sme da gleda</td></tr>
        <tr><td>na stack-u, u telu bloka</td><td>E0373</td><td>E0373; pomeri je pre bloka, ili <code>move</code></td></tr>
        <tr><td><code>static</code></td><td>sme da gleda</td><td>sme da gleda</td></tr>
        <tr><td>predata sa <code>move</code></td><td>nit je vlasnik</td><td>nit je vlasnik</td></tr></tbody></table>`,
      article: [
        ["Kada scope nije rešenje", `<ul><li>Nit treba da radi i pošto se funkcija vrati: pozadinski posao, server, radnik koji čeka zahteve. Blok bi tu čekao zauvek.</li><li>Poslova je mnogo i stižu jedan za drugim. Svaki <code>spawn</code>, i u bloku, pravi novu nit sistema. Tada se jednom naprave radnici, a poslovi im se šalju kroz <a href="../channels_memory/index.html">kanal</a>.</li><li>Ne sme da se čeka najsporija nit. Blok nema način da odustane od čekanja; nit mora sama da vidi znak za kraj.</li></ul><p>Brzina ovde nije merena.</p>`],
        ["Ko je kada odgovoran", `<table><thead><tr><th></th><th>obična nit</th><th>nit u bloku</th></tr></thead><tbody><tr><td>ko čeka</td><td>onaj ko pozove <code>join</code></td><td><code>scope</code>, uvek</td></tr><tr><td>bačena ručka</td><td>nit nastavlja sama</td><td>nit se ipak sačeka</td></tr><tr><td>panika bez <code>join</code>-a</td><td>glavna je ne primeti</td><td><code>scope</code> paniči na kraju</td></tr></tbody></table>`],
        ["Šta je izostavljeno", `<p>Dve niti koje pišu na dva različita mesta, podela posla na jezgra i greška E0499 su na stranici <a href="../thread_functions/index.html#scope">Thread functions</a>. Podela jednog niza na dva dela za izmenu je na stranici <a href="../mutable_slices/index.html">Mutable sub-slices</a>. Nit iz bloka sme i sama da pokrene još jednu u istom bloku; to pokazuje samo test <code>a_thread_may_start_another</code>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../threads/index.html"><b>Threads and Arc</b></a>: predaja, deljenje i pozajmica, jedno pored drugog.</li><li><a href="../thread_functions/index.html"><b>Thread functions</b></a>: ostale funkcije iz <code>std::thread</code>.</li><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: kako okvir nastane i nestane.</li><li><a href="../lifetimes/index.html"><b>Lifetimes</b></a>: šta znači da pogled traje duže od vlasnika.</li><li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: kojim redom panika ruši okvire.</li><li><a href="../false_sharing/index.html"><b>False sharing</b></a>: kad dve niti iz bloka usporavaju jedna drugu.</li><li><a href="../../rust_patterns/scoped_access/index.html"><b>Closure scope instead of returned guard</b></a>: isti oblik, primenjen na sopstveni tip.</li><li><a href="../../rust_patterns/graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: kraj niti koje žive duže od jednog bloka.</li><li><a href="../../rust_patterns/scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: kada uzeti blok, a kada <code>Arc</code> ipak treba.</li><li><a href="../constant_promotion/index.html"><b>Constant promotion</b></a>: šta <code>spawn</code> prima kad traži <code>'static</code>, i zašto <code>&amp;5</code> prolazi.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/thread/fn.scope.html" target="_blank" rel="noopener">thread::scope</a>, <a href="https://doc.rust-lang.org/std/thread/struct.Scope.html#method.spawn" target="_blank" rel="noopener">Scope::spawn</a>, <a href="https://doc.rust-lang.org/std/thread/fn.spawn.html" target="_blank" rel="noopener">thread::spawn</a> i <a href="https://doc.rust-lang.org/error_codes/E0373.html" target="_blank" rel="noopener">E0373</a>.</p>`],
      ],
    },
  });
})();
