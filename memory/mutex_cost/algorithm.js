// What a Mutex costs: stanje brave i broj pored njega, korak po korak. Ispod crteža je traka bajtova, a kod dve niti traka po nitima.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: u64) -> u64 {", upto = (n) => Array.from({ length: n }, (_, i) => i);
  const run = (...vars) => ({ name: "run", vars }), main = (...vars) => ({ name: "add", vars }), nit = (...vars) => ({ name: "nit", thread: "u bloku scope", vars });
  const st = (stack, heap, hl, say, o = {}) => ({ stack, heap, hl: [hl].flat(), say, ...o });
  const lowest = (frames) => Math.max(...frames.flatMap((f) => LC.memory({ ...f, count: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))) + 34;

  /** Jedna nit: ispod memorije je traka bajtova same vrednosti. `steps` = 2 atomska koraka po izmeni za bravu, 1 za atomik. */
  const single = (o) => {
    const top = lowest(o.frames({ n: 3 }));
    return { ...o, height: top + LC.byteRows.height(o.frames({ n: 3 })), draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] };
  };
  const atoms = (k) => [0, 0, `atomskih koraka: ${k}`];

  /** Dve niti: koraci nose `who`, šta koja nit tada radi; u traku ulaze samo oni. */
  const TWO = ["glavna nit", "druga nit"];
  const double = ({ steps, legend, ...o }) => {
    const mem = lowest(steps(3));
    return { ...o, height: mem + LC.lifeline.height(2), draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
      frames({ n }) {
        const all = steps(n), turns = all.filter((f) => f.who), rows = TWO.map((name, i) => ({ name, parts: turns.map((f) => f.who[i]) }));
        let at = -1;
        return all.map(({ who, ...f }) => {
          if (who) at++; else if (at >= 0) at = turns.length;
          return { ...f, life: { title: "po koracima", legend, cols: turns.map((_, i) => String(i + 1)), rows, at } };
        });
      } };
  };

  const lockBytes = (state, n, o = {}) => [{ name: "Mutex<u64>", fields: [{ t: `stanje ${state}`, size: 4, ...o.state }, { t: "0", size: 1, ...o.poison }, { pad: 3 }, { t: `broj ${n}`, size: 8, ...o.data }] }];
  const free = single({
    id: "slobodna", tab: "1. Slobodna brava", name: "Mutex, jedna nit", file: "free", title: "Dva atomska koraka oko jednog sabiranja",
    lead: "Bravu ne traži niko drugi, pa se nikad ne čeka. Ipak nije besplatna: svako uzimanje i svako puštanje menja njeno stanje u memoriji.",
    pro: "Štiti bilo koju vrednost, i više polja odjednom", con: "Dva atomska koraka po izmeni, i kad je jedina nit",
    article: [
      ["Šta je u Mutex-u", `<p>Na ovom računaru (Linux, <code>rustc 1.91.1</code>) <code>Mutex&lt;u64&gt;</code> ima 16 bajtova:</p><ul><li><b>stanje</b>, 4 bajta: 0 je slobodna, 1 zaključana, 2 zaključana a neko čeka;</li><li><b>oznaka trovanja</b>, 1 bajt: da li je neka nit pala dok je držala bravu;</li><li>3 prazna bajta, jer broj traži mesto deljivo sa 8;</li><li>sam <b>broj</b>, 8 bajtova.</li></ul><p>Nema liste niti koje čekaju, i nema bloka na heap-u. Raspored nije obećan, nego izmeren u testu <code>parts_in_the_order_of_this_compiler</code>. Na drugim sistemima brava može da bude drugačija.</p>`],
      ["Šta radi lock", `<p>Jednim nedeljivim korakom pita i upisuje: „ako piše 0, stavi 1“. Ako uspe, brava je uzeta. Operativni sistem za to i ne zna. Zatim se pročita oznaka trovanja, i zato <code>lock()</code> vraća <code>Result</code>.</p>`],
      ["Šta radi puštanje", `<p>Kad čuvar <code>sum</code> nestane, u stanje se upiše 0, a u istom koraku se pročita šta je tu pisalo. Ako je pisalo 1, niko ne čeka i posao je gotov. Pre toga se proveri da li nit upravo pada, da bi se eventualno upisala oznaka trovanja. Šta ta oznaka znači: <a href="../rwlock_poison/index.html">RwLock and lock poisoning</a>.</p>`],
      ["Zašto je atomski korak skuplji od običnog", `<p>Obično sabiranje procesor sme da preklopi sa onim oko njega. Na x86-64 atomska izmena nosi oznaku <code>lock</code>, i mora da se završi pre čitanja i upisa koji slede. Koliko to iznosi, piše u tabu „Pravila“.</p>`],
      ["Kad brava nije potrebna", `<p>Ko ima <code>&amp;mut Mutex&lt;T&gt;</code> ili sam <code>Mutex&lt;T&gt;</code>, već je dokazao da je jedini. Zato <code>get_mut()</code> i <code>into_inner()</code> ne diraju stanje. Poslednji red programa to koristi.</p>`],
    ],
    frames({ n }) {
      const T = (state, k, o) => v("total", `stanje ${state}, broj ${k}`, { size: 16, ...o }), G = (o) => v("sum", "adresa", { to: "run.total", borrow: true, size: 16, ...o });
      const LOCK = "let mut sum = total.lock().unwrap();", END = "} // drugi atomski korak: brava se pušta";
      return [
        st([run()], [], START, `Jedna nit povećava broj. Izmena: ${n}. Brojač ispod slike meri <b>atomske korake</b>.`, { count: atoms(0), bytes: [] }),
        st([run(T(0, 0, ON))], [], "let total = Mutex::new(0);", `Brava i broj su jedna vrednost od 16 bajtova, ovde cela na stack-u. Prva četiri bajta su stanje: 0 znači slobodna. Bajt iza njih je oznaka trovanja.`, { count: atoms(0), bytes: lockBytes(0, 0) }),
        ...upto(n).flatMap((i) => [
          st([run(T(1, i, ON), G(ON))], [], LOCK, i ? `Opet ispočetka: 0 postaje 1. To što je ista nit bravu malopre držala, ne pomaže.` : `${code("lock()")} u jednom koraku pročita 0 i upiše 1. Uspelo je iz prve, pa nema čekanja ni poziva operativnom sistemu.`, { count: atoms(2 * i + 1), bytes: lockBytes(1, i, { state: ON }) }),
          st([run(T(1, i + 1, ON), G())], [], "*sum += 1;", i ? `Broj je ${code(i + 1)}.` : `Pravi posao: obično sabiranje, bez ičega atomskog. Dok je stanje 1, niko drugi ne može do broja.`, { count: atoms(2 * i + 1), bytes: lockBytes(1, i + 1, { data: ON }) }),
          st([run(T(0, i + 1, ON))], [], END, i ? `Brava je puštena, uz još jedan atomski korak.` : `Čuvar nestaje i stanje se vraća na 0. Pisalo je 1, a ne 2, pa nema koga da se budi.`, { count: atoms(2 * i + 2), bytes: lockBytes(0, i + 1, { state: ON }) }),
        ]),
        st([], [], "total.into_inner().unwrap()", `Vraća se ${code(n)}. Sabiranja je bilo ${code(n)}, a atomskih koraka ${code(2 * n)}. Poslednje čitanje nije uzelo bravu: ${code("into_inner")} troši ceo ${code("Mutex")}, pa drugog korisnika sigurno nema.`, { count: atoms(2 * n), bytes: [], answer: String(n) }),
      ];
    },
  });

  const atomic = single({
    id: "atomik", tab: "2. Atomik", name: "AtomicU64, jedna nit", file: "atomic", title: "Izmena i zaštita su isti korak",
    lead: "Kad je zajednički samo jedan broj, brava može da izostane. Procesor ume da ga poveća u jednom nedeljivom koraku.",
    pro: "Jedan atomski korak po izmeni, i 8 bajtova", con: "Samo za jedan broj, zastavicu ili pokazivač",
    article: [
      ["Šta je izbačeno", `<p>Stanje, oznaka trovanja i popuna. Ostaje <code>u64</code> od 8 bajtova. Nema trenutka u kome je vrednost „zauzeta“: drugi je vide ili pre izmene ili posle nje.</p>`],
      ["Jedna instrukcija", `<p>Sa <code>rustc 1.91.1 -O</code> na x86-64 je <code>fetch_add(1, ...)</code>, kad se stara vrednost ne koristi, tačno jedna instrukcija: <code>lock incq</code>. Za isti posao sa bravom prevodilac napravi <code>lock cmpxchg</code>, provere oko trovanja, sabiranje i <code>xchg</code>.</p>`],
      ["Zašto je Relaxed dovoljan", `<p>Druga nit iz ovog broja ne zaključuje ništa o drugim podacima. Kad bi zaključivala, trebalo bi jače uređenje; vidi <a href="../atomics_ordering/index.html">Atomics and ordering</a>. Brava to rešava sama: ko je uzme, vidi sve što je prethodni pod njom upisao.</p>`],
      ["Gde atomik ne može da zameni bravu", `<p>Kad dva polja moraju da se promene zajedno, kad je vrednost <code>String</code> ili <code>Vec</code>, i kad izmena zavisi od provere. Za poslednje postoji <code>fetch_update</code>, ali tek uz pažnju: <a href="../../rust_patterns/atomic_updates/index.html">Atomic update instead of load and store</a>.</p>`],
    ],
    frames({ n }) {
      const T = (k, o) => v("total", `broj ${k}`, { size: 8, ...o }), B = (k, o) => [{ name: "AtomicU64", fields: [{ t: `broj ${k}`, size: 8, ...o }] }];
      return [
        st([run()], [], START, `Isti posao, bez brave. Izmena: ${n}.`, { count: atoms(0), bytes: [] }),
        st([run(T(0, ON))], [], "let total = AtomicU64::new(0);", `Samo broj, 8 bajtova. Od običnog ${code("u64")} se razlikuje po tome kako se menja, a ne po tome šta je u memoriji.`, { count: atoms(0), bytes: B(0) }),
        ...upto(n).map((i) => st([run(T(i + 1, ON))], [], "total.fetch_add(1, Ordering::Relaxed);", i ? `${code(i)} postaje ${code(i + 1)}, opet u jednom koraku.` : `Čitanje, sabiranje i upis su nedeljivi. Nema ničega što bi se posle vraćalo na staro.`, { count: atoms(i + 1), bytes: B(i + 1, ON) })),
        st([run(T(n, { state: "found" }))], [], "total.into_inner()", `Broj se čita kao običan, jer drugog korisnika više nema.`, { count: atoms(n), bytes: B(n, { state: "found" }) }),
        st([], [], START, `Vraća se ${code(n)}. Atomskih koraka je bilo ${code(n)}, a sa bravom ${code(2 * n)}.`, { count: atoms(n), bytes: [], answer: String(n) }),
      ];
    },
  });

  const calls = (k) => [0, 0, `poziva sistemu: ${k}`];
  const contended = double({
    id: "zauzeta", tab: "3. Zauzeta brava", name: "Mutex, dve niti", file: "contended", title: "Ko zatekne zauzeto, proverava, pa zaspi",
    legend: "vrti: stalno proverava; spava: čeka da je probude",
    lead: "Dve niti traže istu bravu. Uzimanje slobodne brave ne prolazi kroz operativni sistem, a čekanje na zauzetu može.",
    pro: "Nit koja dugo čeka ne troši procesor", con: "Spavanje i buđenje su pozivi operativnom sistemu, a stanje brave se seli između jezgara",
    article: [
      ["Tri stanja, i čemu služi dvojka", `<p>Ko pušta bravu, mora da zna da li nekoga treba probuditi. Pozivati sistem svaki put bilo bi skupo. Zato nit pre spavanja upiše 2. Ko pri puštanju zatekne 1, ne zove nikoga. Ko zatekne 2, budi jednu nit.</p>`],
      ["Prvo provera, pa spavanje", `<p>Nit koja zatekne zauzeto prvo još kratko čita stanje, najviše stotinak puta. Većina brava se pusti brzo, pa se spavanje često izbegne. To su pojedinosti izvedbe za Linux u <code>std 1.91.1</code> (fajl <code>sys/sync/mutex/futex.rs</code>), a ne obećanje biblioteke.</p>`],
      ["Šta je na slici drugačije nego u stvarnosti", `<p>Raspored je izabran tako da druga nit zaspi u svakom krugu. Kad je iza brave samo jedno sabiranje, to se retko dešava: brava se pusti dok čekanje još traje. Koliko je puta stvarno zaspala, izmereno je u tabu „Pravila“. Zbir je isti u svakom rasporedu.</p>`],
      ["Zašto je skupo i bez spavanja", `<p>Stanje brave je u keš liniji, a nju u jednom trenutku sme da menja samo jedno jezgro. Kad bravu naizmenično uzimaju dve niti, linija se stalno seli. Kako to izgleda, pokazuje <a href="../false_sharing/index.html">False sharing</a>.</p>`],
      ["Poziv koji ne probudi nikoga", `<p>Nit koja je spavala bravu uzima upisom broja 2, a ne 1, jer ne zna da li čeka još neko. Zato i ona pri puštanju zove sistem, makar uzalud. Da je stanje tada zaista 2, proverava test <code>a_waiting_thread_leaves_a_two</code>.</p>`],
    ],
    steps(n) {
      const T = (state, k, o) => v("total", `stanje ${state}, broj ${k}`, { size: 16, ...o }), eye = v("total", "adresa", { to: "run.total", borrow: true }), G = (o) => v("sum", "adresa", { to: "run.total", borrow: true, size: 16, ...o }), W = (t) => v("sum", t, { size: 16, ...BAD });
      const LOCK = "let mut sum = total.lock().unwrap();", ADD = "*sum += 1;", END = "} // brava se pušta, i po potrebi se budi druga nit";
      const at = (who, state, k, a, b, sys, hl, say) => st([run(T(state, k, ON)), main(eye, ...a), nit(eye, ...b)], [], hl, say, { who, count: calls(sys) });
      return [
        st([run()], [], START, `Dve niti povećavaju isti broj. Izmena po niti: ${n}. Brojač ispod slike sada meri <b>pozive operativnom sistemu</b>.`, { count: calls(0) }),
        st([run(T(0, 0, ON))], [], "let total = Mutex::new(0);", `Ista brava kao u prvom programu.`, { count: calls(0) }),
        st([run(T(0, 0)), main(eye), nit(eye)], [], ["scope.spawn(|| add(&total, n));", "add(&total, n);"], `Obe niti gledaju u isti ${code("Mutex")} na stack-u funkcije ${code("run")}.`, { count: calls(0) }),
        at(["brava", "radi"], 1, 0, [G(ON)], [], 0, LOCK, `Glavna nit je brža: 0 postaje 1, kao i kad je sama.`),
        at(["brava", "vrti"], 1, 0, [G()], [W("čeka, vidi 1")], 0, LOCK, `Druga nit pokušava isto, ali stanje je 1. Ne odustaje odmah, nego još malo proverava: možda će se brava brzo pustiti.`),
        at(["brava", "spava"], 2, 0, [G()], [W("spava")], 1, "// Zauzeto: nit kratko proverava, a onda zaspi.", `Nije se pustila. Druga nit upisuje <b>2</b>, „neko čeka“, i poziva operativni sistem da je uspava. Od sada ne troši procesor.`),
        at(["budi", "spava"], 0, 1, [], [W("spava")], 2, [ADD, END], `Glavna je dodala jedan i pušta bravu. Zatekla je 2, pa zna da neko spava. Budi ga još jednim pozivom sistemu.`),
        at(["radi", "brava"], 2, 1, [], [G(ON)], 2, LOCK, `Druga nit je budna i uzima bravu. Upisuje opet <b>2</b>, jer ne može da zna da li čeka još neko.`),
        at([n > 1 ? "radi" : "čeka", "budi"], 0, 2, [], [], 3, END, `Druga dodaje i pušta. Zatekla je svoju dvojku, pa zove sistem, a <b>nema koga da probudi</b>. Za dva sabiranja su bila tri poziva.`),
        ...upto(n - 1).flatMap((i) => {
          const k = 2 * (i + 1), s = 3 * (i + 1);
          return [
            at(["brava", "spava"], 2, k, [G()], [W("spava")], s + 1, LOCK, `${i ? "Još jedan krug" : "Novi krug, isti raspored"}: glavna uzima bravu, druga zatiče zauzeto, upisuje 2 i zaspi.`),
            at(["budi", "brava"], 2, k + 1, [], [G(ON)], s + 2, [ADD, END], `Glavna dodaje i budi drugu, a ona uzima bravu. Broj je ${code(k + 1)}.`),
            at([i === n - 2 ? "čeka" : "radi", "budi"], 0, k + 2, [], [], s + 3, END, `Druga dodaje, i pušta uz poziv koji ne budi nikoga. Broj je ${code(k + 2)}.`),
          ];
        }),
        st([run(T(0, 2 * n, { state: "found" }))], [], "total.into_inner().unwrap()", `Obe niti su gotove. Broj je tačan, ${code(2 * n)}, a brava slobodna.`, { count: calls(3 * n) }),
        st([], [], START, `Vraća se ${code(2 * n)}. U ovom rasporedu je bilo ${code(3 * n)} poziva sistemu; sa slobodnom bravom ih nema nijedan.`, { count: calls(3 * n), answer: String(2 * n) }),
      ];
    },
  });

  const perItem = double({
    id: "po_broju", tab: "4. Brava po broju", name: "Dve brave, dve niti", file: "per_item", title: "Niko ne čeka bravu, a brave su susedi",
    legend: "brava: drži svoju, i niko je drugi ne traži",
    lead: "Svaki broj dobija sopstvenu bravu, pa se niti ne sreću. Čekanja na bravu nema, ali time nije sve rešeno.",
    pro: "Niti koje rade nad različitim podacima ne čekaju jedna drugu", con: "16 bajtova umesto 8 po broju, a susedne brave dele keš liniju",
    article: [
      ["Ideja: manje posla iza jedne brave", `<p>Kad niti uglavnom diraju različite elemente, jedna brava za ceo niz ih bez potrebe zaustavlja. Sa bravom po elementu, ili po grupi elemenata, čeka se samo kad dve niti zaista traže isto.</p>`],
      ["Koliko to košta memorije", `<table><thead><tr><th>tip</th><th>sam</th><th>u Mutex-u</th></tr></thead><tbody><tr><td><code>u8</code></td><td>1</td><td>8</td></tr><tr><td><code>u32</code></td><td>4</td><td>12</td></tr><tr><td><code>u64</code></td><td>8</td><td>16</td></tr><tr><td><code>String</code></td><td>24</td><td>32</td></tr></tbody></table><p>Bajtovi na ovom računaru, iz testa <code>sizes_on_this_platform</code>. Za milion brojeva <code>u64</code> to je 8 MB više.</p>`],
      ["Zašto ipak može da bude sporo", `<p>Dva susedna <code>Mutex&lt;u64&gt;</code> imaju zajedno 32 bajta, a keš linija 64. Kad obe brave padnu u istu liniju, svako uzimanje jedne oduzima liniju jezgru koje radi sa drugom. Niko ne čeka bravu, a čeka se linija. U tabu „Pravila“ su izmerena oba slučaja: susedne brave i razmaknute.</p>`],
      ["Kako se razmakne", `<p>Omotačem sa <code>#[repr(align(64))]</code> oko svakog <code>Mutex</code>-a, ili tako što jedna brava čuva grupu elemenata a ne jedan. Postupak i cena su na stranici <a href="../false_sharing/index.html">False sharing</a>.</p>`],
      ["Zamka: dve brave odjednom", `<p>Čim jedna izmena traži dva elementa, uzimaju se dve brave, i redosled postaje važan. Inače dve niti mogu da čekaju jedna drugu zauvek: <a href="../../rust_patterns/lock_ordering/index.html">Lock ordering</a>.</p>`],
    ],
    steps(n) {
      const h = (s, k, on, o = {}) => ({ id: "h", title: "dve brave, 32 bajta", cells: [k, k], text: `stanja: ${s} i ${s}`, on: on ? { 0: on, 1: on } : {}, ...o });
      const E = (o) => v("each", "ptr, len 2, cap 2", { to: "h", ...o }), eye = v("one", "adresa", { to: "h", borrow: true }), G = (o) => v("sum", "adresa", { to: "h", borrow: true, size: 16, ...o });
      const C = (k) => ({ count: [1, 0, `poziva sistemu: ${k}`] });
      return [
        st([run()], [], START, `Isti posao, ali sada svaka nit ima svoj broj. Izmena po niti: ${n}.`, { count: calls(0) }),
        st([run(E(ON))], [h(0, 0)], "let each: Vec<Mutex<u64>> =", `Niz od dva ${code("Mutex")}-a. U polju je broj, a stanja obe brave su ispisana ispod. Svaki element ima 16 bajtova.`, C(0)),
        st([run(E()), main(eye), nit(eye)], [h(0, 0)], ["scope.spawn(|| add(&each[1], n));", "add(&each[0], n);"], `Glavna nit dobija prvi element, a druga drugi. Strelice vode u isti blok, ali na dve različite brave.`, C(0)),
        ...upto(n).flatMap((i) => [
          st([run(E()), main(eye, G(ON)), nit(eye, G(ON))], [h(1, i, "active")], "let mut sum = one.lock().unwrap();", i ? `Obe opet zatiču svoju bravu slobodnu.` : `<b>Obe brave su zaključane u isto vreme.</b> Svaka nit je zatekla 0 i upisala 1. Sa jednom zajedničkom bravom bi jedna od njih čekala.`, { who: ["brava", "brava"], ...C(0) }),
          st([run(E()), main(eye), nit(eye)], [h(0, i + 1, "found")], ["*sum += 1;", "} // brava se pušta, a nema koga da se budi"], i ? `Oba broja su ${code(i + 1)}.` : `Obe su dodale i pustile. Nijedno stanje nije bilo 2, pa poziva sistemu nema.`, { who: ["pušta", "pušta"], ...C(0) }),
        ]),
        st([run(E())], [h(0, n)], "each.into_iter().map(|one| one.into_inner().unwrap()).sum()", `Na kraju je potreban i zbir. Sa više brojeva to je dodatni prolaz kroz sve njih: ${n} + ${n}.`, C(0)),
        st([], [h(0, n, null, FREED)], START, `Vraća se ${code(2 * n)}, bez ijednog čekanja na bravu. Šta se dešava sa keš linijom, na slici se ne vidi; to pokazuje merenje.`, { count: [1, 1, "poziva sistemu: 0"], answer: String(2 * n) }),
      ];
    },
  });

  LC.start({
    title: "What a Mutex costs", group: "Concurrency", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Šta je u Mutex<T>, šta rade lock i puštanje kad je brava slobodna, a šta kad je zauzeta, i koliko to košta prema atomskom broju: izmereno u jednoj i u više niti.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "izmena po niti", size: 4 }],
      presets: [{ label: "Dve izmene", values: { n: "2" } }, { label: "Jedna izmena", values: { n: "1" } }, { label: "Tri izmene", values: { n: "3" } }],
      parse({ n }) {
        if (!/^\s*[1-3]\s*$/.test(n)) throw new Error("Za prikaz: od 1 do 3 izmene.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 3) }),
      valid: ({ n }, answer, { id }) => answer === String({ slobodna: n, atomik: n, zauzeta: 2 * n, po_broju: 2 * n }[id]),
    },
    scenes: [free, atomic, contended, perItem],
    compare: {
      tab: "Pravila", nLabel: "izmena po niti", layouts: [["niti", "po n izmena u svakoj niti"]], race: [1000, 100000, 1000000],
      benchNote: "Vreme dok sve niti ne urade po n izmena. Prva dva programa imaju jednu nit, a druga dva po dve, pa je u njima i izmena ukupno dvostruko više. Niti su zakucane za različita jezgra i već rade kad merenje počne. „Dve brave, dve niti“ je mereno sa obe brave u istoj keš liniji. Medijana 15 krugova od po najmanje 20 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Nanosekunde važe za ovaj računar; bitni su odnosi.",
      verdictTitle: "Skupa je gužva oko brave, a ne sama brava",
      verdict(bench, num) {
        const T = bench.niti, big = T.at(-1), W = T.filter((x) => x.work).at(-1), r = (x) => num(Math.round(x * 10) / 10), per = (x, t = big) => `${r(x / t.n)} ns`;
        const line = (name, one, two, four) => `<tr><td>${name}</td><td>${one}</td><td>${two}</td><td>${four}</td></tr>`;
        return `<p>Koliko traje jedna izmena, gledano iz jedne niti, kad svaka uradi ${num(big.n)} izmena:</p>
          <table><thead><tr><th>šta se menja</th><th>jedna nit</th><th>dve niti</th><th>četiri niti</th></tr></thead><tbody>
          ${line("običan broj u memoriji", per(big.plain), "nije dozvoljeno", "nije dozvoljeno")}
          ${line("isti <code>AtomicU64</code>", per(big.atomic), per(big.atomic_two), per(big.atomic_four))}
          ${line("isti <code>Mutex&lt;u64&gt;</code>", per(big.free), per(big.contended), per(big.lock_four))}
          ${line("svako svoj <code>Mutex</code>, ista keš linija", "kao gore", per(big.per_item), "nije mereno")}
          ${line("svako svoj <code>Mutex</code>, razmaknuti", "kao gore", per(big.far_items), "nije mereno")}</tbody></table>
          <ul><li><b>Slobodna brava prema atomiku:</b> ${r(big.free / big.atomic)} ×. Dva atomska koraka i provere, umesto jednog.</li>
          <li><b>Zauzeta prema slobodnoj:</b> ${r(big.contended / big.free)} × po izmeni kad se dve niti otimaju bez prestanka. Ni atomik nije pošteđen: sa dve niti je ${r(big.atomic_two / big.atomic)} × skuplji nego sa jednom.</li>
          <li><b>Brava po broju pomaže tek kad su brave razmaknute:</b> u istoj liniji je izmena ${per(big.per_item)}, a razmaknute ${per(big.far_items)}. Poređenja radi, jedna zajednička brava za dve niti daje ${per(big.contended)}, a jedna nit sama ${per(big.free)}.</li>
          <li><b>Spavanje je retko kad je posao kratak:</b> na ukupno ${num(2 * big.n)} izmena, dve niti su zajedno zaspale ${num(big.sleeps)} puta.</li>
          <li><b>Kad niti između izmena rade nešto svoje:</b> jedan krug sa sopstvenim računom traje ${per(W.work, W)}. Sa bravom na kraju kruga ${per(W.work_lock, W)}, a sa atomikom ${per(W.work_atomic, W)}. Razlika između brave i atomika je ${r(Math.abs(W.work_lock - W.work_atomic) / W.work * 100)} % celog posla.</li></ul>
          <p>Zato prvo smanji broj uzimanja brave, a tek onda razmišljaj čime da je zameniš.</p>`;
      },
      article: [
        ["Šta uzeti", `<table><thead><tr><th>situacija</th><th>uzmi</th></tr></thead><tbody>
          <tr><td>svaka nit može sama da izračuna svoj deo</td><td>ništa zajedničko; spoji na kraju</td></tr>
          <tr><td>zajednički je jedan broj ili zastavica</td><td>atomik</td></tr>
          <tr><td>više polja se menja zajedno, ili je vrednost <code>String</code>, <code>Vec</code>, mapa</td><td><code>Mutex</code></td></tr>
          <tr><td>niti uglavnom diraju različite delove</td><td>više brava, razmaknutih, ili po jedna za grupu</td></tr>
          <tr><td>samo jedna nit, a treba izmena kroz <code>&amp;</code></td><td><code>Cell</code> ili <code>RefCell</code>, bez atomskih koraka</td></tr></tbody></table>`],
        ["Gde Mutex gubi", `<ul><li>Za jedan brojač, i kad niko ne smeta: atomik radi isto u jednom koraku i u upola manje memorije.</li><li>Kad se uzima u petlji za svaki sitan korak iz više niti. Tada je program sa dve niti sporiji od programa sa jednom.</li></ul>`],
        ["Gde atomik gubi", `<p>Čim su podaci dva, a moraju da se slažu. Dva atomska broja se menjaju u dva koraka, i druga nit sme da vidi jedan nov a drugi star. Brava pokriva oba, i cena joj ne raste sa brojem polja.</p>`],
        ["Koliko dugo se drži", `<p>Ovde je iza brave jedno sabiranje. U stvarnom programu je čest uzrok čekanja posao koji je tu ostao bez potrebe: ispis, čitanje datoteke, spor račun. Kako se vreme pod bravom skrati, pokazuje <a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a>.</p>`],
        ["Šta slika uprošćava", `<p>Niti se smenjuju korak po korak, a u stvarnosti rade u isto vreme. Jedna nit može da uzme bravu i više puta zaredom pre nego što je druga dobije: dokumentacija za <code>Mutex</code> ne obećava redosled.</p>`],
        ["Povezane stranice", `<ul><li><a href="../shared_state/index.html"><b>Shared state between threads</b></a>: ko kada čeka, i kako se posao podeli da se čeka manje.</li><li><a href="../false_sharing/index.html"><b>False sharing</b></a>: zašto susedne brave smetaju jedna drugoj.</li><li><a href="../atomics_ordering/index.html"><b>Atomics and ordering</b></a>: šta sme da se zaključi iz atomskog broja.</li><li><a href="../rwlock_poison/index.html"><b>RwLock and lock poisoning</b></a>: čemu služi peti bajt.</li><li><a href="../cell_types/index.html"><b>Cell and OnceCell</b></a>: izmena kroz <code>&amp;</code> u jednoj niti.</li><li><a href="../../rust_patterns/local_then_merge/index.html"><b>Local results, then merge</b></a>: kako se brava uopšte izbegne, sa merenjem na mapi.</li><li><a href="../../rust_patterns/condvar/index.html"><b>Condvar instead of a busy loop</b></a>: spavanje dok podatak ne bude spreman, a ne samo dok je brava zauzeta.</li><li><a href="../compare_and_swap/index.html"><b>Compare-and-swap and ABA</b></a>: šta sve mora da se pazi kad se bez brave menja više od običnog zbira.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html" target="_blank" rel="noopener">Mutex</a> i <a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html#method.get_mut" target="_blank" rel="noopener">get_mut</a>, <a href="https://doc.rust-lang.org/std/sync/atomic/index.html" target="_blank" rel="noopener">std::sync::atomic</a>, izvorni kod <a href="https://github.com/rust-lang/rust/blob/1.91.1/library/std/src/sys/sync/mutex/futex.rs" target="_blank" rel="noopener">brave za Linux</a> i <a href="https://man7.org/linux/man-pages/man2/futex.2.html" target="_blank" rel="noopener">futex</a>, poziv kojim nit zaspi i budi se.</p>`],
      ],
    },
  });
})();
