// Thread stacks: stanja memorije red po red (LC.memory), a ispod njih koliko je stack-a zauzela koja nit (LC.lifeline, redovi sa `parts`).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(mib: usize) -> usize {", FULL = "pada: stack overflow", BUF = "let buf = [1u8; 1024];", DOWN = "let below = descend(level - 1);", END = "if level == 0 {", UP = "below + usize::from(buf[level % 1024])";
  const upto = (n) => Array.from({ length: n }, (_, i) => i + 1);
  /** Traka zauzeća: `rows` je spisak [ime, koliko celih MiB]. Svi delovi se vide odmah, pa `at` stoji iza poslednje kolone. */
  const gauge = (cols, ...rows) => ({ life: { title: "zauzeto na stack-u, u MiB", legend: "uz ime niti piše njena granica", cols: upto(cols).map(String), at: cols, rows: rows.map(([name, used]) => ({ name, parts: upto(cols).map((i) => (i <= used ? "zauzeto" : null)) })) } });
  const pic = (H, rows) => ({ height: H + LC.lifeline.height(rows), draw: (f) => [...LC.memory(f, H), ...LC.lifeline(f.life, H)] });
  /** Okviri silaska: prvi, koliko ih je između, i najdublji. `thread` je ime ručke, kad silazi druga nit. */
  const down = (top, now, thread, look = ON) => {
    const lvl = (k, o) => ({ name: `descend(${k})`, vars: [v("level", k, o), v("buf", "1 KiB", o)] }), first = { ...lvl(top, now === top ? look : {}), ...(thread ? { thread } : {}) };
    if (now === top) return [first];
    return [first, { name: "između njih", vars: [v("okvira", top - now - 1)] }, lvl(now, look)];
  };

  const mainThread = {
    id: "glavna", tab: "1. Glavna nit", name: "Glavna nit", file: "main_thread", title: "Silazak koji ovde prolazi", ...pic(405, 1),
    lead: "Funkcija silazi nivo po nivo, kao kroz ugnežđene foldere, i na svakom drži bafer od 1 KiB. Za 1024 nivoa to je bar 1 MiB stack-a.",
    pro: "Glavna nit ovde ima 8 MiB, pa silazak staje", con: "Tu granicu zadaje sistem, a ne program",
    article: [
      ["Ko određuje 8 MiB", `<p>Na ovom računaru (Linux) glavna nit dobija onoliko koliko kaže <code>ulimit -s</code>: 8192 KiB. Dokumentacija za <code>std::thread</code> to izričito kaže: veličinu stack-a glavne niti ne određuje Rust. Na drugom sistemu ili sa drugim podešavanjem broj je drugačiji.</p>`],
      ["Zašto bafer ostaje do povratka", `<p>Red <code>${UP}</code> čita bafer <b>posle</b> dubljeg poziva. Zato svaki okvir mora da ga čuva dok se svi ispod ne završe, i zauzeće raste sa dubinom. Isto je i kad se bafer napuni pre poziva, a do kraja obradi posle njega.</p>`],
      ["Koliko stvarno troši jedan nivo", `<p>Više od 1024 bajta: uz bafer su <code>level</code>, <code>below</code>, adresa povratka i pomoćna mesta. Test <code>one_level_is_a_bit_over_a_kib</code> proverava da je bez optimizacije između 1024 i 1280. Na slici se zato broji „bar toliko“ celih MiB.</p>`],
      ["Šta optimizacija promeni", `<p>Sa <code>rustc -O</code> sledeći program na ovom računaru ne padne ni za 51200 nivoa, jer prevodilac izbaci bafere koji ne utiču na rezultat. Na to se ne može računati: bafer u koji se stvarno učitava ostaje. Granicu proveravaj u onom obliku u kome je stack potreban najviše, a to je po pravilu neoptimizovan.</p>`],
    ],
    frames({ mib: n }) {
      const N = n * 1024, g = (used) => gauge(8, ["glavna, 8 MiB", used]);
      return [
        { stack: [run()], heap: [], count: [0, 0], ...g(0), hl: [START], say: `Traži se silazak od ${code(N)} nivoa. Heap se neće koristiti. Pitanje je samo da li će svi okviri stati.` },
        { stack: [run(), ...down(N, N)], heap: [], count: [0, 0], ...g(0), hl: [BUF], say: `Prvi nivo: u okviru su broj i bafer od 1024 bajta. Bafer će trebati i posle povratka, pa mora da sačeka.` },
        ...upto(n).map((k) => ({ stack: [run(), ...down(N, N - 1024 * k)], heap: [], count: [0, 0], ...g(k), hl: [k === n ? END : DOWN],
          say: k === n ? `Dno. Čeka ${code(N)} okvira sa baferom, dakle zauzeto je bar ${n} MiB. Granica glavne niti je 8, i <b>silazak je stao</b>.` : k === 1 ? `Posle 1024 nivoa zauzet je prvi MiB. Nijedan okvir nije oslobođen, jer svaki čeka onaj ispod sebe.` : `Još 1024 nivoa, i još jedan MiB. Ukupno bar ${k}.` })),
        { stack: [run()], heap: [], count: [0, 0], ...g(0), answer: String(N), hl: [UP], say: `U povratku svaki nivo dodaje jedan, i njegov okvir nestaje. Rezultat je ${code(N)}. Zapamti program: u sledećem je <code>descend</code> isti do poslednjeg slova.` },
      ];
    },
  };

  const spawned = {
    id: "druga", tab: "2. Druga nit", name: "Obična druga nit", file: "spawned", crashes: "has overflowed its stack", title: "Ista funkcija, ista dubina, a pada", ...pic(490, 2),
    lead: "Isti poziv je premešten u <code>thread::spawn</code>. Nova nit dobija svoj stack, a on ima 2 MiB, bez obzira na to koliko ima glavna.",
    pro: "Dovoljno za većinu poslova, pa se o tome obično ne misli", con: "Kod koji radi u main-u ume da padne u niti, i sruši ceo program",
    article: [
      ["Odakle 2 MiB", `<p>To je podrazumevana veličina za niti iz <code>std</code>. Dokumentacija kaže da zavisi od platforme i da sme da se promeni, a da je trenutno 2 MiB na svim platformama prvog reda (Tier 1).</p>`],
      ["Zašto join ne vrati Err", `<p>Kad nit paniči, panika ostane u njoj i <code>join</code> vrati <code>Err</code>. Prepunjen stack nije panika: ceo proces se prekine, i sa njim sve ostale niti. Ispis na ovom računaru:</p><pre>thread '&lt;unknown&gt;' (3304457) has overflowed its stack
fatal runtime error: stack overflow, aborting</pre><p>Test <code>two_mib_are_not_enough</code> proverava i da se red posle <code>join</code>-a ne izvrši. Razlika prema panici je na stranici <a href="../panic_unwind/index.html">Panic and unwinding</a>.</p>`],
      ["Daj niti ime", `<p>Uz <code>Builder::name</code> u poruci stoji ime niti umesto <code>&lt;unknown&gt;</code>. Kad program ima desetak niti, to je često jedini trag o tome koja je pala.</p>`],
      ["Isto se dešava u testovima", `<p><code>cargo test</code> svaki test pušta u posebnoj niti. Zato funkcija koja u programu radi iz <code>main</code>-a ume da padne u svom testu. To nije greška testa: na isti način bi pala i u svakoj drugoj niti.</p>`],
    ],
    frames({ mib: n }) {
      const N = n * 1024, H = v("other", "ručka niti"), g = (used) => gauge(8, ["glavna, 8 MiB", 0], ["druga, 2 MiB", used]), SPAWN = "let other = thread::spawn(move || descend(mib * 1024));", C = [0, 0, "podaci o niti nisu brojani"];
      return [
        { stack: [run()], heap: [], count: [0, 0], ...g(0), hl: [START], say: `Isti posao: ${code(N)} nivoa, bar ${n} MiB. Ovaj put ga neće raditi glavna nit.` },
        { stack: [run({ ...H, ...ON }), ...down(N, N, "other")], heap: [], count: C, ...g(0), hl: [SPAWN], say: `Nastaje druga nit, a sa njom i <b>nov stack</b>. Granica mu je 2 MiB. To što na stack-u glavne niti ima skoro 8 MiB praznog mesta, drugoj ne pomaže.` },
        { stack: [run(H), ...down(N, N - 1024, "other")], heap: [], count: C, ...g(1), hl: [DOWN], say: `Glavna čeka na ${code("join")}, a druga silazi. Posle 1024 nivoa zauzeta je bar polovina.` },
        { stack: [run(H), ...down(N, N - 1800, "other", BAD)], heap: [], count: C, ...g(2), hl: [DOWN], say: `Mesta je skoro nestalo, a ispod je još oko ${code(N - 1800)} nivoa. U glavnoj niti je na ovoj dubini sve bilo u redu.` },
        { stack: [run(H), ...down(N, N - 1800, "other", BAD)], heap: [], count: C, ...g(2), error: "stack overflow u drugoj niti: prekida se ceo program", crash: "stack overflow", answer: FULL, hl: [DOWN], say: `Za sledeći okvir nema mesta. Ne pada samo druga nit, nego <b>ceo program</b>: ${code("join")} se nikad ne vrati, i glavna nit nema priliku da obradi grešku.` },
      ];
    },
  };

  const bigger = {
    id: "stack_size", tab: "3. stack_size", name: "Builder::stack_size", file: "bigger_stack", title: "Granica se bira kad se nit pravi", ...pic(440, 2),
    lead: "<code>thread::Builder</code> prima veličinu stack-a. Tako program sam kaže koliko mu treba, umesto da zavisi od sistema.",
    pro: "Poznata granica, ista na svakom računaru", con: "Mora da se zna najveća dubina; za podatke bez granice nijedan broj nije dovoljan",
    article: [
      ["Zašto dvaput više", `<p>Baferi sami zauzmu <code>mib</code> MiB, a okvir ima i svoj dodatak. Veličina zato ne sme da bude tesna. Ovde je dvostruka, što pokriva i razliku između dva prevoda. Broj se bira merenjem, a ne nagađanjem.</p>`],
      ["Obećano nije potrošeno", `<p>Sistem za stack niti odvoji adrese, a RAM daje tek kad se strana prvi put dodirne. Test <code>a_big_stack_is_only_reserved</code> pravi nit sa 256 MiB i proverava, na Linux-u, da se zauzeti RAM ne poveća za toliko. Kako to radi, pokazuje <a href="../virtual_memory/index.html">Virtual memory and pages</a>.</p>`],
      ["Kad mesta nema", `<p><code>Builder::spawn</code> vraća <code>io::Result</code>. Za zahtev od 2<sup>46</sup> bajtova na ovom računaru vrati <code>Err</code> (test <code>too_big_is_an_error</code>), a <code>thread::spawn</code> bi u istoj prilici izazvao paniku. Ovde je <code>unwrap</code> zbog kraćeg primera; u programu grešku vrati dalje.</p>`],
      ["Koristan trik: main u drugoj niti", `<p>Kad ceo program treba dublji stack, sve što je bilo u <code>main</code>-u premesti u funkciju, a <code>main</code> neka je pusti u niti sa zadatom veličinom i sačeka. Tako se granica zapisuje u kodu, i ne zavisi od <code>ulimit</code>-a.</p>`],
      ["Spolja: RUST_MIN_STACK", `<p>Promenljiva okruženja <code>RUST_MIN_STACK=8388608</code> menja podrazumevanu veličinu za niti koje je nisu tražile (test <code>the_environment_changes_the_default</code>). Zgodna je za testove. Na glavnu nit ne utiče, a <code>stack_size</code> ima prednost nad njom.</p>`],
    ],
    frames({ mib: n }) {
      const N = n * 1024, H = v("other", "ručka niti"), g = (used) => gauge(10, ["glavna, 8 MiB", 0], [`druga, ${2 * n} MiB`, used]), SIZE = ".stack_size(2 * mib * 1024 * 1024);", B = (o) => v("builder", `stack ${2 * n} MiB`, o), G = v("builder", "", { moved: true }), C = [0, 0, "podaci o niti nisu brojani"];
      return [
        { stack: [run()], heap: [], count: [0, 0], ...g(0), hl: [START], say: `Dubina je i dalje ${code(N)}. Menja se samo nit koja silazi.` },
        { stack: [run(B(ON))], heap: [], count: C, ...g(0), hl: [SIZE], say: `${code("Builder")} još ništa ne pokreće. Pamti želje: ime niti i stack od ${2 * n} MiB. To je dvaput više od samih bafera, da ostane mesta i za ostatak okvira.` },
        { stack: [run(G, { ...H, ...ON }), ...down(N, N, "other")], heap: [], count: C, ...g(0), hl: ["let other = builder.spawn(move || descend(mib * 1024)).unwrap();"], say: `${code("spawn")} potroši ${code("builder")} i pravi nit sa traženim stack-om. Granica je ${2 * n} MiB, a za sada je zauzet tek jedan okvir.` },
        { stack: [run(G, H), ...down(N, N - 2048, "other")], heap: [], count: C, ...g(2), hl: [DOWN], say: `Ovde je prethodni program pao: 2048 nivoa, bar 2 MiB. Sada se samo nastavlja.` },
        { stack: [run(G, H), ...down(N, 0, "other")], heap: [], count: C, ...g(n), hl: [END], say: `Dno, uz bar ${n} MiB zauzetog. Ostalo je dovoljno.` },
        { stack: [], heap: [], count: C, ...g(0), answer: String(N), hl: ["other.join().unwrap()"], say: `${code("join")} vraća ${code(N)}. Stack druge niti je nestao zajedno sa njom, ceo, jer je pripadao samo njoj.` },
      ];
    },
  };

  const split = {
    id: "podela", tab: "4. Podeljen silazak", name: "Podeljen posao", file: "split_work", title: "Svakoj niti svoj deo dubine", ...pic(400, 6),
    lead: "Isti ukupan broj nivoa, ali svaka nit silazi samo 1024. Granica važi za svaku nit posebno, pa niko ne prelazi svoja 2 MiB.",
    pro: "Radi sa podrazumevanim stack-om", con: "Može samo kad se posao deli na nezavisne plitke delove",
    article: [
      ["Granica nije zajednička", `<p>Zbir svih niti prelazi 2 MiB, i to ne smeta. Svaka ima svoj stack, svoju granicu i svoj trenutni kraj. Isto tako jedna nit ne može da pozajmi prazno mesto druge.</p>`],
      ["Kada ovo ne može", `<p>Kad je dubina jedan nedeljiv lanac: folder u folderu u folderu. Drugi nivo ne može da počne dok se ne otvori prvi. Tada ostaju <code>stack_size</code> ili sopstveni stek na heap-u, koji pokazuje <a href="../recursion/index.html#svoj_stek">Recursion and stack overflow</a>.</p>`],
      ["Mnogo niti, mnogo stack-ova", `<p>Hiljadu niti traži 2000 MiB adresa. RAM se troši samo koliko je dodirnuto, ali i broj niti ima granicu u sistemu. Za mnogo kratkih poslova zato uzmi nekoliko niti i red poslova, a ne nit po poslu.</p>`],
      ["Podeli dubinu, a ne samo posao", `<p>Dve niti koje obe silaze ${"5120"} nivoa ne rešavaju ništa: svaka će pasti za sebe. Pomaže samo ono što smanjuje najveću dubinu u jednoj niti.</p>`],
    ],
    frames({ mib: n }) {
      const N = n * 1024, C = [1, 0, "podaci o niti nisu brojani"], g = (used) => gauge(8, ["glavna, 8 MiB", 0], ...upto(n).map((k) => [`nit ${k}, 2 MiB`, used])), MAKE = "let workers: Vec<_> = (0..mib).map(start).collect();";
      const W = (o) => v("workers", `ptr, len ${n}, cap ${n}`, { to: "h", ...o }), S = (o) => v("start", "zatvorenje", o), block = (o = {}) => ({ id: "h", title: "ručke niti", cells: upto(n).map((k) => `#${k}`), ...o });
      const two = (level, bufs, o) => [[1, "u prvoj niti"], [n, "u poslednjoj niti"]].map(([k, name]) => ({ name: `descend ${name}`, thread: `#${k}`, vars: [v("level", level, o), v("buf", bufs, o)] }));
      return [
        { stack: [run()], heap: [], count: [0, 0], ...g(0), hl: [START], say: `Ukupno opet ${code(N)} nivoa. U jednoj običnoj niti to ne staje, pa se dubina deli.` },
        { stack: [run(S(ON))], heap: [], count: [0, 0], ...g(0), hl: ["let start = |_| thread::spawn(|| descend(1024));"], say: `${code("start")} zna da pokrene jednu nit koja silazi 1024 nivoa. Još nijedna ne radi.` },
        { stack: [run(S(), W(ON)), ...two(1024, "1 KiB", ON)], heap: [block()], count: C, ...g(0), hl: [MAKE], say: `Pokrenuto je niti: ${n}. Svaka ima <b>svoj</b> stack; nacrtane su prva i poslednja. Njihove ručke su u nizu na heap-u.` },
        { stack: [run(S(), W()), ...two(0, "1024 × 1 KiB", ON)], heap: [block()], count: C, ...g(1), hl: [END], say: `Trenutak kad su sve na dnu, ako se tako poklopi. Svaka drži bar 1 MiB, sve zajedno bar ${n}. Nijedna nije prešla svoju granicu od 2.` },
        { stack: [run(S(), v("workers", "", { moved: true }))], heap: [block()], count: C, ...g(0), hl: ["workers.into_iter().map(|w| w.join().unwrap()).sum()"], say: `Glavna redom čeka ručke i sabira rezultate, svaki po 1024. Kad nit završi, nestane i njen stack.` },
        { stack: [], heap: [block(FREED)], count: [1, 1, "podaci o niti nisu brojani"], ...g(0), answer: String(N), hl: [START], say: `Zbir je ${n} · 1024 = ${code(N)}, isto kao u glavnoj niti, a niko nije tražio veći stack.` },
      ];
    },
  };

  LC.start({
    title: "Thread stacks", group: "Stack", home: "memory/index.html", strict: true,
    summary: "Svaka nit ima svoj stack i svoju granicu: ista rekurzija prođe u glavnoj niti, a u drugoj sruši program; kako se granica zadaje.",
    main: { param: "mib", number: true, arg: ({ mib: n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "mib", label: "dubina, u MiB bafera", size: 4 }],
      presets: [{ label: "3 MiB", values: { mib: "3" } }, { label: "4 MiB", values: { mib: "4" } }, { label: "5 MiB", values: { mib: "5" } }],
      parse({ mib }) {
        if (!/^\s*[3-5]\s*$/.test(mib)) throw new Error("Od 3 do 5: više od stack-a obične niti, a manje od glavne.");
        return { mib: Number(mib) };
      },
      random: (rnd) => ({ mib: 3 + Math.floor(rnd() * 3) }),
      valid: ({ mib: n }, answer, { id }) => answer === (id === "druga" ? FULL : String(n << 10)),
    },
    scenes: [mainThread, spawned, bigger, split],
    compare: {
      tab: "Pravila", verdictTitle: "Dubina se računa prema niti u kojoj kod radi",
      verdict: () => `<table><thead><tr><th>nit</th><th>veličina stack-a</th><th>ko je određuje</th></tr></thead><tbody>
        <tr><td>glavna</td><td>ovde 8 MiB</td><td>sistem (<code>ulimit -s</code> na Linux-u)</td></tr>
        <tr><td><code>thread::spawn</code>, <code>thread::scope</code>, test</td><td>trenutno 2 MiB</td><td><code>std</code>, ili <code>RUST_MIN_STACK</code></td></tr>
        <tr><td><code>Builder::stack_size(n)</code></td><td>bar <code>n</code> bajtova</td><td>program</td></tr></tbody></table>
        <ul><li><b>Dubina je mala i poznata:</b> ne diraj ništa.</li>
        <li><b>Dubina je velika, ali ima gornju granicu:</b> nit sa <code>stack_size</code>, uz rezervu, i test na najvećoj dubini.</li>
        <li><b>Dubinu bira onaj ko šalje podatke:</b> nijedna veličina nije dovoljna. Ograniči dubinu i vrati grešku, ili drži sopstveni stek u <code>Vec</code>-u.</li>
        <li><b>Smeta jedan veliki niz, a ne dubina:</b> premesti niz na heap, a stack ostavi kakav jeste.</li></ul>`,
      article: [
        ["Kada je veći stack pogrešan lek", `<p>Kad se ne zna zašto je stack prepunjen. Rekurzija bez kraja će potrošiti i 1 GiB, samo malo kasnije. Prvo proveri da li dubina odgovara podacima, pa tek onda menjaj granicu.</p>`],
        ["Zašto sve niti nemaju velik stack", `<p>Adrese se odvajaju unapred, za svaku nit. Na 64-bitnom sistemu ih ima mnogo, a na 32-bitnom bi nekoliko stotina velikih stack-ova potrošilo sve. I gde adresa ima dovoljno, mala granica ranije otkrije rekurziju koja se otela.</p>`],
        ["Šta ovde nije provereno", `<p>Pad i veličine su provereni na Linux-u, x86-64, rustc 1.91.1. Za druge sisteme važi samo ono što kaže dokumentacija. Biblioteke koje same prave niti imaju svoje podrazumevane veličine; pogledaj njihovu dokumentaciju. Vreme pravljenja niti nije mereno.</p>`],
        ["Povezane stranice", `<ul><li><a href="../recursion/index.html"><b>Recursion and stack overflow</b></a>: od čega se stack puni, i kako rekurzija postaje petlja.</li><li><a href="../large_arrays/index.html"><b>Large arrays and the stack</b></a>: isti pad zbog jednog velikog okvira.</li><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: šta je u okviru.</li><li><a href="../threads/index.html"><b>Threads and Arc</b></a>: kako vrednost pređe sa jednog stack-a na drugi.</li><li><a href="../thread_functions/index.html#builder"><b>thread::Builder</b></a>: ime niti i ostale funkcije iz <code>std::thread</code>.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/thread/index.html#stack-size" target="_blank" rel="noopener">std::thread, Stack size</a>, <a href="https://doc.rust-lang.org/std/thread/struct.Builder.html#method.stack_size" target="_blank" rel="noopener">Builder::stack_size</a> i <a href="https://doc.rust-lang.org/std/thread/struct.Builder.html#method.spawn" target="_blank" rel="noopener">Builder::spawn</a>.</p>`],
      ],
    },
  });
})();
