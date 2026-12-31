// Shared state between threads: stanja memorije korak po korak, i ispod njih traka po nitima (LC.lifeline, red sa `parts`).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(orders: &[u32]) -> u32 {", PARTS = "let parts = [[orders[0], orders[1]], [orders[2], orders[3]]];";
  const pair = (a) => `[${a.join(", ")}]`, add = (a) => a.reduce((x, y) => x + y, 0);
  const run = (a, ...vars) => ({ name: "run", vars: [v("parts", `[${pair(a.slice(0, 2))}, ${pair(a.slice(2))}]`), ...vars] });
  // Isti posao u dve niti: okvir `work` na stack-u glavne, i okvir `work` na stack-u druge niti.
  const here = (...vars) => ({ name: "work", vars }), there = (...vars) => ({ name: "work, druga", thread: "other", vars });
  const hold = (name, o) => v(name, "adresa", { to: "sum", ...o });
  const shared = (strong, sum, lock, o = {}) => [{ id: "sum", title: "u Arc: Mutex i broj", text: `jakih ${strong}, broj ${sum}`, lock, ...o }];
  const scene = (o, mem, names, steps) => ({
    ...o, height: mem + LC.lifeline.height(names.length),
    frames: ({ orders }) => {
      const all = steps(orders), rows = names.map((name, i) => ({ name, parts: all.map((f) => f.who[i]) }));
      return all.map(({ who, ...f }, at) => ({ ...f, life: { title: "ko šta radi, po koracima", legend: "jedan mogući redosled; sledeći put može drugačije", cols: all.map((_, i) => String(i + 1)), rows, at } }));
    },
    draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
  });
  const TWO = ["glavna nit", "druga nit"];
  const begin = (n, a) => [
    { who: ["radi", ...Array(n - 1).fill(null)], stack: [{ name: "run", vars: [] }], heap: [], count: [0, 0], hl: [START], say: `Posao su četiri porudžbine, a traži se zbir njihovih iznosa. Ispod slike je <b>traka po nitima</b>: šta koja radi u kom koraku. Puni se usput, jer se redosled ne zna unapred.` },
    { who: ["radi", ...Array(n - 1).fill(null)], stack: [run(a)], heap: [], count: [0, 0], hl: [PARTS], say: `Posao se deli na dva dela. To su obični brojevi, pa svaka nit kasnije dobija <b>svoju kopiju</b> svog dela.` },
  ];

  const own = scene({
    id: "svoje", tab: "1. Svako svoje", name: "Bez deljenja", file: "own", title: "Svaka nit ima svoj zbir",
    lead: "Najbolje deljenje je ono koje ne postoji. Svaka nit sabira kod sebe, a zbirovi se spoje tek kad obe završe.",
    pro: "Nema brave, nema čekanja usput", con: "Rezultat se zna tek na kraju",
    article: [
      ["Ista funkcija, dva okvira", `<p>Obe niti izvršavaju istu funkciju <code>work</code>, i u njoj istu promenljivu <code>own</code>. Ali svaki poziv pravi svoj okvir, a svaka nit ima svoj stack. Zato su to dva različita mesta u memoriji. Ništa posebno ne treba da se napiše da bi promenljiva bila „svoja“: dovoljno je da je lokalna.</p>`],
      ["Šta prelazi između niti", `<p>Samo početak i kraj: <code>move</code> unese deo posla, a <code>join</code> vrati rezultat. Između toga niti ne znaju jedna za drugu.</p>`],
      ["Šta nije nacrtano", `<p>Ručka <code>other</code> je skraćena na jedan red, a memorija koju biblioteka i sistem zauzmu za samu nit nije uračunata u brojač ispod slike.</p>`],
    ],
  }, 390, TWO, (a) => {
    const [l, r] = [a.slice(0, 2), a.slice(2)], H = v("other", "ručka niti"), A = (n, o) => here(v("mine", pair(l)), v("own", n, o)), B = (n, o) => there(v("mine", pair(r)), v("own", n, o)), WORK = ["own += price;"];
    const at = (who, stack, hl, say) => ({ who, stack, heap: [], count: [0, 0], hl, say });
    return [...begin(2, a),
      at(["radi", "radi"], [run(a, H), B(0, ON)], ["let other = thread::spawn(move || work(parts[1]));"], `Nastaje druga nit, sa svojim stack-om. Na njemu su ${code("mine")} i ${code("own")}.`),
      at(["radi", "radi"], [run(a, H), A(0, ON), B(0)], ["let here = work(parts[0]);"], `Glavna nit ne čeka, nego radi svoj deo. Dva okvira funkcije ${code("work")}, i dve promenljive ${code("own")} koje nemaju ništa zajedničko osim imena.`),
      at(["radi", "radi"], [run(a, H), A(l[0], ON), B(r[0], ON)], WORK, `Obe sabiraju u isto vreme. Nijedna ne mora da pita drugu.`),
      at(["radi", "radi"], [run(a, H), A(add(l), ON), B(add(r), ON)], WORK, `Svaka ima svoj zbir: ${code(add(l))} i ${code(add(r))}.`),
      at(["čeka", "radi"], [run(a, H, v("here", add(l), ON)), B(add(r))], ["here + other.join().unwrap()"], `Glavna nit je gotova i ${code("join")} čeka drugu. To je jedino čekanje u programu.`),
      { who: ["radi", null], stack: [], heap: [], count: [0, 0], answer: String(add(a)), hl: ["here + other.join().unwrap()"], say: `Stack druge niti je nestao, a njen rezultat je vraćen. Zbir je ${code(add(l))} + ${code(add(r))} = ${code(add(a))}.` },
    ];
  });

  const SPAWN = "let other = thread::spawn(move || work(parts[1], shared));", CALL = "work(parts[0], Arc::clone(&total));";
  // Zajednički početak i kraj programa sa bravom; razlikuje se samo šta rade dve niti u sredini.
  const withLock = (a, middle) => {
    const H = v("other", "ručka niti"), G = v("shared", "", { moved: true }), T = (o) => hold("total", o), sum = add(a);
    return [...begin(2, a),
      { who: ["radi", null], stack: [run(a, T(ON))], heap: shared(1, 0, "slobodna"), count: [1, 0], hl: ["let total = Arc::new(Mutex::new(0));"], say: `Zajednički broj ide na heap, jer ga tamo vide sve niti. ${code("Mutex")} mu dodaje bravu, a ${code("Arc")} brojač vlasnika.` },
      { who: ["radi", "radi"], stack: [run(a, T(), G, H), there(v("mine", pair(a.slice(2)), ON), hold("total", ON))], heap: shared(2, 0, "slobodna"), count: [1, 0], hl: ["let shared = Arc::clone(&total);", SPAWN], say: `Druga nit dobija svoju kopiju posla i svoju ručku ka zajedničkom broju. ${code("mine")} je <b>njeno</b>, a na heap-u je <b>zajedničko</b>.` },
      ...middle((...vars) => run(a, T(), G, ...vars), H),
      { who: ["radi", null], stack: [run(a, T(), G, v("sum", "adresa", { to: "sum", borrow: true, ...ON }))], heap: shared(1, sum, "glavna nit"), count: [1, 0], hl: ["let sum = total.lock().unwrap();"], say: `Obe niti su završile, pa je ostao jedan vlasnik. I za čitanje se uzima brava: tip ne dozvoljava da se zaboravi.` },
      { who: ["radi", null], stack: [], heap: shared(0, sum, undefined, FREED), count: [1, 1], answer: String(sum), hl: [START], say: `Vraća se ${code(sum)}. Nestaje poslednja ručka, i sa njom zajednički broj.` },
    ];
  };
  const guard = (o) => v("sum", "adresa", { to: "sum", borrow: true, ...o }), waits = v("sum", "čeka bravu", BAD);
  const locked = scene({
    id: "brava", tab: "2. Arc<Mutex>", name: "Brava oko svake izmene", file: "locked", title: "Zajednički broj, jedna nit u jednom trenutku",
    lead: "Obe niti menjaju isti broj. <code>Mutex</code> pušta jednu po jednu: dok jedna drži bravu, druga čeka.",
    pro: "Zbir je tačan u svakom trenutku, a ne tek na kraju", con: "Brava se uzima za svaku porudžbinu, pa niti čekaju jedna drugu",
    article: [
      ["Ko šta rešava", `<p><code>Arc</code> odgovara na pitanje <b>ko je vlasnik</b>: vrednost postoji dok je drži bar jedna nit. <code>Mutex</code> odgovara na pitanje <b>ko sme sada</b>: samo onaj ko drži bravu. Zato idu zajedno, a <code>Arc</code> je spolja.</p>`],
      ["Šta je sum", `<p><code>lock()</code> ne vraća broj, nego čuvara brave, <code>MutexGuard</code>. Preko njega se broj čita i menja. Kad čuvar nestane, brava se otpušta, pa ne postoji <code>unlock</code> koji se može zaboraviti. To je obrazac <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>.</p>`],
      ["Broj je unutar brave", `<p>U mnogim jezicima brava stoji pored podatka, pa je na programeru da je uzme. Ovde je podatak <b>u</b> <code>Mutex</code>-u, i do njega se ne može doći drugačije.</p>`],
      ["Zašto unwrap posle lock", `<p>Ako nit panici dok drži bravu, podatak je možda ostao napola izmenjen. Brava se tada označi kao „zatrovana“, i <code>lock()</code> vraća grešku. Test <code>panic_while_locked_poisons</code> to pokazuje.</p>`],
    ],
  }, 530, TWO, (a) => withLock(a, (R, H) => {
    const [l1, l2, r1, r2] = a, A = (...x) => here(v("mine", pair([l1, l2])), hold("total"), ...x), B = (...x) => there(v("mine", pair([r1, r2])), hold("total"), ...x), LOCK = "let mut sum = total.lock().unwrap();", ADD = "*sum += price;";
    const st = (who, stack, strong, n, lock, hl, say) => ({ who, stack, heap: shared(strong, n, lock), count: [1, 0], hl, say });
    return [
      st(["radi", "brava"], [R(H), A(), B(guard(ON))], 3, 0, "druga nit", [CALL, LOCK], `I glavna nit ulazi u ${code("work")}, sa svojom ručkom. Druga je bila brža i uzela je bravu.`),
      st(["čeka", "brava"], [R(H), A(waits), B(guard(ON))], 3, r1, "druga nit", [LOCK, ADD], `Druga dodaje ${code(r1)}. Glavna je stigla do ${code("lock()")} i stoji: njen stack je tu, ali ništa ne radi.`),
      st(["brava", "čeka"], [R(H), A(guard(ON)), B(waits)], 3, r1 + l1, "glavna nit", ["} // kraj prolaza otpušta bravu", ADD], `Kraj prolaza je otpustio bravu, i sada je uzima glavna. Dodaje ${code(l1)} na ono što je zatekla: ${code(r1 + l1)}. Druga čeka.`),
      st(["čeka", "brava"], [R(H), A(waits), B(guard(ON))], 3, r1 + l1 + r2, "druga nit", [LOCK, ADD], `Opet zamena: druga dodaje ${code(r2)}.`),
      st(["brava", null], [R(H), A(guard(ON))], 2, add(a), "glavna nit", [LOCK, ADD], `Druga nit je gotova, pa njena ručka nestaje i vlasnika je manje. Glavna dodaje poslednje, ${code(l2)}. Brava je uzeta <b>četiri</b> puta, po jednom za svaku porudžbinu.`),
    ];
  }));

  const batched = scene({
    id: "spoj", tab: "3. Svoje, pa zajedničko", name: "Jedna brava po niti", file: "batched", title: "Radi kod sebe, bravu uzmi samo za upis",
    lead: "Spoj prva dva programa: nit sabira na svom stack-u, a zajednički broj dira jednom, na kraju.",
    pro: "Brava se uzima jednom po niti, i drži kratko", con: "Dok nit ne upiše svoje, zajednički broj kasni za stvarnim stanjem",
    article: [
      ["Šta se promenilo", `<p>Umesto četiri uzimanja brave, dva. Sa hiljadu porudžbina po niti bilo bi hiljadu prema jedan. Razlika u vremenu ovde nije merena, a zavisi od toga koliki je posao između dva uzimanja brave.</p>`],
      ["Najčešća greška sa bravom", `<p>Nije da se zaboravi, nego da se drži predugo. Sporo računanje, čitanje fajla ili poziv preko mreže <b>ne idu</b> između <code>lock()</code> i kraja čuvara, jer za to vreme sve ostale niti stoje. Uzmi šta ti treba, otpusti, pa radi.</p>`],
      ["Dokle traje brava u jednom redu", `<p>U <code>*total.lock().unwrap() += own;</code> čuvar nema ime, pa nestaje na kraju tog reda. Kad čuvar ima ime, kao <code>sum</code> u drugom programu, traje do kraja bloka. Ranije se otpušta sa <code>drop(sum)</code>.</p>`],
    ],
  }, 530, TWO, (a) => withLock(a, (R, H) => {
    const [l, r] = [a.slice(0, 2), a.slice(2)], A = (...x) => here(v("mine", pair(l)), hold("total"), ...x), B = (...x) => there(v("mine", pair(r)), hold("total"), ...x), ADD = "*total.lock().unwrap() += own;", OWN = "let own: u32 = mine.iter().sum();";
    const st = (who, stack, strong, n, lock, hl, say) => ({ who, stack, heap: shared(strong, n, lock), count: [1, 0], hl, say });
    return [
      st(["radi", "radi"], [R(H), A(), B()], 3, 0, "slobodna", [CALL], `I glavna nit ulazi u ${code("work")}. Sada svaka ima svoj deo posla i svoju ručku.`),
      st(["radi", "radi"], [R(H), A(v("own", add(l), ON)), B(v("own", add(r), ON))], 3, 0, "slobodna", [OWN], `Obe računaju u isto vreme, svaka na svom stack-u. Brava je slobodna, jer zajednički broj nikom još ne treba.`),
      st(["čeka", "brava"], [R(H), A(v("own", add(l))), B(v("own", add(r), ON))], 3, add(r), "druga nit", [ADD], `Druga prva stiže do brave i dodaje ceo svoj zbir, ${code(add(r))}. Ako glavna stigne baš tada, čeka samo koliko traje jedno sabiranje.`),
      st(["brava", null], [R(H), A(v("own", add(l), ON))], 2, add(a), "glavna nit", [ADD], `Druga je gotova. Glavna dodaje ${code(add(l))}, i tu je kraj. Brava je uzeta <b>dva</b> puta, po jednom za svaku nit.`),
    ];
  }));

  const channel = scene({
    id: "kanal", tab: "4. Kanal", name: "mpsc::channel", file: "channel", title: "Ne dele broj, nego šalju rezultate",
    lead: "Zbir ima jednog vlasnika, glavnu nit. Ostale joj samo šalju ono što su izračunale, pa brava u programu ne postoji.",
    pro: "Zajedničko stanje menja samo jedna nit", con: "Nit koja prima može da postane usko grlo",
    article: [
      ["Šta je zajedničko", `<p>Samo kanal: red u koji više niti stavlja, a jedna uzima. Otuda i ime <code>mpsc</code>, više pošiljalaca i jedan primalac. Unutra se i on štiti od istovremenog pristupa, ali to radi biblioteka.</p>`],
      ["Kad petlja staje", `<p>Kad nestanu svi koji šalju, a red je prazan. Zato <code>tx</code> mora da pređe u nit. Da je glavna zadržala jedan primerak, petlja bi čekala zauvek. To je najčešća greška sa kanalom, i prevodilac je ne vidi.</p>`],
      ["Kako je kanal nacrtan", `<p>Kao jedno mesto na heap-u. U stvarnosti biblioteka traži memoriju u više delova, po potrebi. Više o upotrebi je na stranici <a href="../../rust_patterns/channels/index.html">Channels</a>.</p>`],
    ],
  }, 600, ["glavna nit", "prva nit", "druga nit"], (a) => {
    const [l, r] = [a.slice(0, 2), a.slice(2)], ONE = "kanal je jedno mesto", end = (name, o) => v(name, "adresa", { to: "red", ...o }), GT = v("tx", "", { moved: true }), GF = v("first", "", { moved: true }), rx = (o) => end("rx", o), tot = (n, o) => v("total", n, o);
    const red = (n, q, o = {}) => [{ id: "red", title: "kanal", text: `pošiljalaca ${n}, u redu: ${q.length ? q.join(", ") : "ništa"}`, ...o }];
    const P = (...x) => ({ name: "work, prva", thread: "bez imena", vars: [v("mine", pair(l)), end("tx"), ...x] }), D = (...x) => ({ name: "work, druga", thread: "bez imena", vars: [v("mine", pair(r)), end("tx"), ...x] });
    const st = (who, stack, heap, hl, say, o) => ({ who, stack, heap, count: [1, 0, ONE], hl, say, ...o }), LOOP = "for own in &rx {", OWN = "let own: u32 = mine.iter().sum();", SEND = "tx.send(own).unwrap();";
    return [...begin(3, a),
      st(["radi", null, null], [run(a, end("tx", ON), rx(ON))], red(1, []), ["let (tx, rx) = mpsc::channel();"], `Kanal ima dva kraja: ${code("tx")} šalje, a ${code("rx")} prima.`),
      st(["radi", "radi", null], [run(a, end("tx"), rx(), GF), P()], red(2, []), ["let first = tx.clone();", "thread::spawn(move || work(parts[0], first));"], `Za prvu nit se pravi još jedan kraj za slanje, i prelazi na njen stack.`),
      st(["radi", "radi", "radi"], [run(a, GT, rx(), GF, tot(0, ON)), P(v("own", add(l), ON)), D()], red(2, []), ["thread::spawn(move || work(parts[1], tx));", "let mut total = 0;", OWN], `Drugoj niti odlazi sam ${code("tx")}, pa ga glavna više nema. ${code("total")} je običan broj na stack-u glavne niti: ni ${code("Arc")}, ni ${code("Mutex")}. Prva je već izračunala svoje.`),
      st(["čeka", "šalje", "radi"], [run(a, GT, rx(ON), GF, tot(0)), P(v("own", add(l))), D(v("own", add(r), ON))], red(2, [add(l)]), [LOOP, SEND, OWN], `Petlja u glavnoj niti čeka prvu poruku. Prva nit šalje ${code(add(l))}, i vrednost stoji u redu.`),
      st(["prima", null, "šalje"], [run(a, GT, rx(), GF, tot(add(l), ON)), D(v("own", add(r)))], red(1, [add(r)]), ["total += own;", SEND], `Glavna uzima ${code(add(l))} i dodaje. Prva nit je gotova, pa je pošiljalac ostao jedan. Za to vreme u red stiže ${code(add(r))}.`),
      st(["prima", null, null], [run(a, GT, rx(), GF, tot(add(a), ON))], red(0, []), ["total += own;"], `Stigla je i druga poruka. Više nema nikoga ko bi mogao da pošalje, pa petlja staje sama.`),
      st(["radi", null, null], [], red(0, [], FREED), [START], `Vraća se ${code(add(a))}, a kanal nestaje. Redosled poruka je mogao biti i obrnut; zbir bi bio isti.`, { count: [1, 1, ONE], answer: String(add(a)) }),
    ];
  });

  const ERR = "E0596: vrednost u Arc-u ne može da se pozajmi za izmenu";
  const wrong = scene({
    id: "greska", tab: "5. E0596", name: "Arc bez brave", file: "no_lock", fails: "E0596", title: "Dve niti menjaju, a niko ne čuva red",
    lead: "Isti program kao drugi, ali bez <code>Mutex</code>-a. <code>Arc</code> daje samo čitanje, baš zato što vlasnika može biti više.",
    pro: "Izgubljena izmena je sprečena pre pokretanja", con: "Za izmenu mora da se izabere način čuvanja",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0596]: cannot borrow data in an \`Arc\` as mutable</code>.</p>`],
      ["Zašto je ova greška dragocena", `<p>Ovakav program bi u jeziku bez te provere najčešće radio ispravno. Pogrešan zbir bi se pojavio ponekad, pod opterećenjem, i ne bi mogao da se ponovi po želji.</p>`],
      ["Kako se popravlja", `<ul><li><code>Arc&lt;Mutex&lt;u32&gt;&gt;</code>, kao u drugom programu.</li><li><code>AtomicU32</code> i <code>fetch_add</code>, kad je zajednički samo jedan broj.</li><li>Bez deljenja, kao u prvom ili četvrtom programu. To probaj prvo.</li></ul>`],
      ["Šta je sa Arc::get_mut", `<p>Daje pravo izmene samo ako je vlasnik trenutno jedan. Dok dve niti drže ručke, vraća <code>None</code>.</p>`],
    ],
  }, 564, TWO, (a) => {
    const [l1, l2, r1, r2] = a, H = v("other", "ručka niti"), G = v("shared", "", { moved: true }), R = run(a, hold("total"), G, H), plain = (k, n, o = {}) => [{ id: "sum", title: "u Arc: samo broj", text: `jakih ${k}, broj ${n}`, ...o }];
    const A = (...x) => here(v("mine", pair([l1, l2])), hold("total"), ...x), B = (...x) => there(v("mine", pair([r1, r2])), hold("total"), ...x), READ = "let sum = &mut *total;", ADD = "*sum += price;";
    const st = (who, stack, heap, hl, say, o = {}) => ({ who, stack, heap, count: [1, 0], hl, say, ...o }), E = { error: ERR };
    return [...begin(2, a),
      st(["radi", null], [run(a, hold("total", ON))], plain(1, 0), ["let total = Arc::new(0);"], `Zajednički broj je na heap-u, ali oko njega nema brave.`),
      st(["radi", "radi"], [R, A(), B()], plain(3, 0), [SPAWN, CALL], `Obe niti imaju ručku ka istom broju. Da ga samo čitaju, ovo bi bilo ispravno.`),
      st(["radi", "radi"], [R, A(), B(v("sum", "adresa", { to: "sum", bad: true, ...BAD }))], plain(3, 0), [READ], `Ovde se traži pravo izmene. Vlasnika je tri, pa niko ne može da tvrdi da je jedini. Prevodilac tu staje.`, E),
      st(["radi", "radi"], [R, A(v("pročitano", 0, ON)), B(v("pročitano", 0, ON))], plain(3, 0), [ADD], `Da se prevede: sabiranje su tri koraka, pročitaj, dodaj, upiši. Obe niti mogu da pročitaju 0 pre nego što ijedna upiše.`, E),
      st(["radi", "radi"], [R, A(v("pročitano", 0)), B(v("upisuje", r1, ON))], plain(3, r1), [ADD], `Druga upisuje ${code(r1)}.`, E),
      st(["radi", "radi"], [R, A(v("upisuje", l1, BAD)), B(v("upisuje", r1))], plain(3, l1, BAD), [ADD], `Glavna je računala od stare nule, pa upisuje ${code(l1)} preko toga. Trebalo je da piše ${code(l1 + r1)}. Porudžbina od ${code(r1)} je nestala, bez ikakve poruke.`, { ...E, answer: "ne prevodi se: E0596" }),
    ];
  });

  LC.start({
    title: "Shared state between threads", group: "Concurrency", home: "memory/index.html", strict: true,
    summary: "Više niti i jedan zajednički broj: šta neka bude svoje, šta zajedničko, i ko kada čeka na bravu.",
    main: { param: "orders", number: true, arg: ({ orders }) => ({ name: "orders", kind: "slice", length: 4, lit: pair(orders), shown: pair(orders), value: pair(orders) }) },
    input: {
      fields: [{ id: "orders", label: "iznosi porudžbina", size: 14 }],
      presets: [{ label: "Četiri porudžbine", values: { orders: "3, 5, 2, 4" } }, { label: "Sve iste", values: { orders: "1, 1, 1, 1" } }, { label: "Najveće", values: { orders: "9, 9, 9, 9" } }],
      parse({ orders }) {
        const a = orders.split(",").map((t) => t.trim());
        if (a.length !== 4 || !a.every((t) => /^[1-9]$/.test(t))) throw new Error("Tačno četiri broja od 1 do 9, odvojena zarezom.");
        return { orders: a.map(Number) };
      },
      random: (rnd) => ({ orders: Array.from({ length: 4 }, () => 1 + Math.floor(rnd() * 9)) }),
      valid: ({ orders }, answer, { id }) => answer === (id === "greska" ? "ne prevodi se: E0596" : String(add(orders))),
    },
    scenes: [own, locked, batched, channel, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Prvo svoje, pa tek onda zajedničko",
      verdict: () => `<p>Za svaku vrednost u programu sa više niti pitaj dvoje: <b>kome treba</b> i <b>ko je menja</b>. Idi ovim redom i stani kod prvog što odgovara.</p>
        <table><thead><tr><th>situacija</th><th>uzmi</th><th>ko koga čeka</th></tr></thead><tbody>
        <tr><td>vrednost treba samo jednoj niti</td><td>lokalna promenljiva, ili <code>move</code></td><td>niko</td></tr>
        <tr><td>svaka može da izračuna svoj deo</td><td>svoj deo, pa <code>join</code></td><td>samo na kraju</td></tr>
        <tr><td>svi čitaju, niko ne menja</td><td><code>Arc&lt;T&gt;</code>, ili <code>&amp;T</code> uz <code>thread::scope</code></td><td>niko</td></tr>
        <tr><td>jedna nit je prirodan vlasnik</td><td>kanal</td><td>primalac čeka poruke</td></tr>
        <tr><td>zajednički je samo broj ili oznaka</td><td><code>AtomicU64</code>, <code>AtomicBool</code></td><td>niko ne čeka na bravu</td></tr>
        <tr><td>svi menjaju isto</td><td><code>Arc&lt;Mutex&lt;T&gt;&gt;</code></td><td>svi koji dođu dok je zauzeta</td></tr>
        <tr><td>mnogo čitanja, retke izmene</td><td><code>Arc&lt;RwLock&lt;T&gt;&gt;</code></td><td>čitaoci samo onoga ko piše</td></tr></tbody></table>`,
      article: [
        ["Kako to izgleda u stvarnoj aplikaciji", `<p>Zamisli server koji obrađuje zahteve u više niti:</p><ul>
          <li><b>Svoje</b>: sam zahtev, rezultat koji se gradi, brojači u petlji. To je velika većina promenljivih.</li>
          <li><b>Zajedničko, samo za čitanje</b>: podešavanja učitana na početku. Dovoljan je <code>Arc&lt;Config&gt;</code>.</li>
          <li><b>Zajedničko, menja se</b>: keš ili spisak prijavljenih. Tu ide <code>Mutex</code> ili <code>RwLock</code>.</li>
          <li><b>Šalje se</b>: redovi za dnevnik. Jedna nit piše u fajl, a ostale joj šalju kanalom.</li></ul>`],
        ["Mutex ili RwLock", `<p><code>RwLock</code> pušta više čitalaca odjednom, a onoga ko piše samog. Isplati se kad se čita mnogo češće nego što se piše, i kad čitanje traje. Za kratko čitanje je <code>Mutex</code> često dovoljan. Ovde nisu poređeni merenjem.</p>`],
        ["Dve brave i uzajamno čekanje", `<p>Ako prva nit drži bravu A i čeka B, a druga drži B i čeka A, obe čekaju zauvek (<i>deadlock</i>). Rust to <b>ne sprečava</b>: program se prevodi, pa stane. Pravilo koje pomaže: sve niti uzimaju brave istim redom, ili drže samo jednu u isto vreme.</p>`],
        ["Arc ili thread::scope", `<p>Kad niti sigurno završe pre kraja funkcije, <code>thread::scope</code> im dozvoljava da <code>Mutex</code> samo pozajme, pa <code>Arc</code> ne treba. <code>Arc</code> treba kad se ne zna koja će nit trajati najduže.</p>`],
        ["Povezane stranice", `<ul><li><a href="../thread_functions/index.html"><b>Thread functions</b></a>: svaka funkcija iz <code>std::thread</code> posebno, i kako se spajaju.</li><li><a href="../threads/index.html"><b>Threads and Arc</b></a>: kako vrednost uopšte pređe u drugu nit.</li><li><a href="../static_memory/index.html"><b>Static memory</b></a>: atomski brojač koji vidi ceo program.</li><li><a href="../../rust_patterns/interior_mutability/index.html"><b>Interior mutability</b></a>: <code>Cell</code>, <code>RefCell</code> i <code>Mutex</code> kao ista ideja.</li><li><a href="../../rust_patterns/channels/index.html"><b>Channels</b></a>: kanali opširnije.</li><li><a href="../thread_local_storage/index.html"><b>Thread-local storage</b></a>: kad svakoj niti treba svoja vrednost, a ne zajednička.</li><li><a href="../../rust_patterns/atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: kad je atomski brojač dovoljan, i kako se izgubi izmena.</li><li><a href="../atomics_ordering/index.html"><b>Atomics and ordering</b></a>: šta druga nit sme da vidi kad je zajednički samo broj ili zastavica.</li><li><a href="../channels_memory/index.html"><b>Channels in memory</b></a>: ko je vlasnik poruke dok čeka u redu.</li><li><a href="../rwlock_poison/index.html"><b>RwLock and lock poisoning</b></a>: više čitalaca odjednom, i šta ostane kad nit padne dok drži bravu.</li><li><a href="../false_sharing/index.html"><b>False sharing</b></a>: kad niti ništa ne dele, a ipak smetaju jedna drugoj.</li><li><a href="../../rust_patterns/condvar/index.html"><b>Condvar instead of a busy loop</b></a>: kako nit spava dok podatak iza brave ne bude spreman.</li><li><a href="../../rust_patterns/lock_ordering/index.html"><b>Lock ordering</b></a>: dve brave i krug čekanja, korak po korak.</li><li><a href="../mutex_cost/index.html"><b>What a Mutex costs</b></a>: šta je u bravi, i koliko košta kad je slobodna, a koliko kad je zauzeta.</li><li><a href="../compare_and_swap/index.html"><b>Compare-and-swap and ABA</b></a>: šta se dobija i šta gubi kad se brava zameni jednim atomskim brojem.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch16-03-shared-state.html" target="_blank" rel="noopener">Shared-State Concurrency</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html" target="_blank" rel="noopener">Mutex</a>, <a href="https://doc.rust-lang.org/std/sync/struct.RwLock.html" target="_blank" rel="noopener">RwLock</a>, <a href="https://doc.rust-lang.org/std/sync/mpsc/index.html" target="_blank" rel="noopener">mpsc</a> i <a href="https://doc.rust-lang.org/error_codes/E0596.html" target="_blank" rel="noopener">E0596</a>.</p>`],
      ],
    },
  });
})();
