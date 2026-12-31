// Threads and Arc: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const str = (name, t, cap, to, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const block = (t, o = {}) => ({ id: "s", title: "slova", cells: [...t], ...o });
  const START = "pub fn run(text: &str) -> ", FROM = "let s = String::from(text);", H = 310, draw = (f) => LC.memory(f, H);
  const nit = (...vars) => ({ name: "nit", thread: "other", vars });
  const other = v("other", "ručka niti"), done = v("other", "", { moved: "potrošeno" });
  const begin = { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Za sada radi jedna nit, i ima jedan stack." };
  const moving = {
    id: "predaja", tab: "1. Predaja", name: "move u nit", file: "moving", number: true, title: "Vlasništvo prelazi na drugi stack", height: H,
    lead: "Nova nit dobija sopstveni stack. <code>String</code> pređe na njega, a slova na zajedničkom heap-u ostaju gde jesu.",
    pro: "Nema kopije slova ni čekanja na bravu", con: "Prva nit tekst više ne vidi",
    article: [
      ["Zašto bez move ne može", `<p><code>thread::spawn</code> pušta nit koja može da radi i kad funkcija koja ju je napravila završi. Pogled na njenu promenljivu zato nije dozvoljen, i dobila bi se greška E0373, kao na stranici <a href="../closures/index.html#greska">Closures</a>.</p>`],
      ["Šta se vraća nazad", `<p><code>join</code> sačeka da nit završi i preda ono što je vratila. Vraća <code>Result</code>, jer nit može i da se prekine panikom; <code>unwrap</code> tada panici i ovde.</p>`],
      ["Šta nije nacrtano", `<p>Ručka <code>other</code> i ono što sistem zauzme za samu nit. Stack nove niti je u Rustu podrazumevano 2 MB, pa nit nije besplatna. Za mnogo sitnih poslova se pravi nekoliko niti, koje posao dele.</p>`],
      ["Redosled na slici", `<p>Dve niti rade istovremeno, pa redosled koraka nije uvek isti. Slika pokazuje jedan mogući. Rezultat ne zavisi od njega, jer <code>join</code> čeka.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, s = (o) => str("s", t, n, "s", o), gone = v("s", "", { moved: true });
      return [begin,
        { stack: [run(s(ON))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `${code("s")} je na stack-u prve niti.` },
        { stack: [run(gone, other), nit(s(ON))], heap: [block(t)], count: [1, 0], hl: ["let other = thread::spawn(move || s.len());"], say: `Nastaje <b>drugi stack</b>. Na njega prelaze adresa, dužina i kapacitet, a slova ostaju. Heap je isti za obe niti, pa adresa važi i tamo.` },
        { stack: [run(gone, other), nit(s(), v("rezultat", n, ON))], heap: [block(t, { on: Array(n).fill("active") })], count: [1, 0], hl: ["let other = thread::spawn(move || s.len());"], say: `Druga nit radi svoj deo posla. Prva za to vreme može da radi nešto drugo.` },
        { stack: [run(gone, v("other", "ručka niti", ON))], heap: [block(t, FREED)], count: [1, 1], hl: ["other.join().unwrap()"], say: `Druga nit je gotova, i njen stack nestaje. Slova je oslobodila ona, jer je bila vlasnik. ${code("join")} preuzima rezultat.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: String(n), hl: ["other.join().unwrap()"], say: `Vraća se ${code(n)}. Memoriju je tražila jedna nit, a oslobodila druga, i to je u redu.` },
      ];
    },
    draw,
  };
  const shared = (t, k, o = {}, name = "Arc") => [{ id: "rc", title: `u ${name}`, text: `jakih ${k}, slabih 0; ptr, len ${t.length}`, to: "s", ...o }, block(t, o.freed ? FREED : {})];
  const hold = (name, o) => v(name, "adresa", { to: "rc", ...o });
  const SPAWN = "let other = thread::spawn(move || b.len());";
  const sharing = {
    id: "deljenje", tab: "2. Arc", name: "Arc", file: "sharing", title: "Dva stack-a, jedna vrednost", height: 370,
    lead: "<code>Arc</code> je <code>Rc</code> sa brojačem koji sme da se menja iz više niti. Svaka nit ima svoju ručku, a tekst je jedan.",
    pro: "Obe niti čitaju istu vrednost, bez kopije", con: "Vrednost je samo za čitanje, a brojač je skuplji nego u Rc",
    article: [
      ["Zašto brojač mora da bude poseban", `<p>Uvećanje običnog broja su tri koraka: pročitaj, dodaj, upiši. Ako to dve niti rade odjednom, jedno uvećanje može da se izgubi. <code>Arc</code> koristi atomsku naredbu procesora, koja to uradi kao jedan korak. Ona je sporija, pa <code>Rc</code> i dalje ima smisla u jednoj niti.</p>`],
      ["Kad vrednost treba i menjati", `<p>Tada ide <code>Arc&lt;Mutex&lt;T&gt;&gt;</code>: <code>Arc</code> rešava ko je vlasnik, a <code>Mutex</code> ko sme da menja u datom trenutku. Često je jednostavnije da se vrednosti šalju; o tome je <a href="../../rust_patterns/channels/index.html">Channels</a>.</p>`],
      ["Zašto je na kraju tačno 1", `<p>Ručka <code>b</code> nestaje kad zatvorenje završi, a <code>join</code> čeka da se to desi. Zato je odgovor uvek isti. Test <code>count_after_join_is_one</code> to ponavlja 200 puta.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, gone = v("b", "", { moved: true });
      return [begin,
        { stack: [run(hold("a", ON))], heap: shared(t, 1), count: [2, 0], hl: ["let a = Arc::new(String::from(text));"], say: `Na heap-u su brojači zajedno sa ${code("String")}-om, i posebno slova.` },
        { stack: [run(hold("a"), hold("b", ON))], heap: shared(t, 2), count: [2, 0], hl: ["let b = Arc::clone(&a);"], say: `Druga ručka, za drugu nit. Tekst nije kopiran, samo je brojač sada 2.` },
        { stack: [run(hold("a"), gone, other), nit(hold("b", ON))], heap: shared(t, 2), count: [2, 0], hl: [SPAWN], say: `${code("b")} prelazi na novi stack. Dve niti sada vide istu vrednost, svaka preko svoje ručke.` },
        { stack: [run(hold("a"), gone, other, v("here", n, ON)), nit(hold("b"), v("rezultat", n, ON))], heap: shared(t, 2, { state: "found" }), count: [2, 0], hl: ["let here = a.len();", SPAWN], say: `Obe čitaju u isto vreme, i ne smetaju jedna drugoj, jer niko ne menja.` },
        { stack: [run(hold("a"), gone, done, v("here", n), v("there", n, ON))], heap: shared(t, 1), count: [2, 0], hl: ["let there = other.join().unwrap();"], say: `Druga nit je gotova: njen stack nestaje, i sa njim ${code("b")}, pa je brojač opet 1.` },
        { stack: [], heap: shared(t, 0, FREED), count: [2, 2], answer: `${n} ${n} 1`, hl: ['format!("{here} {there} {}", Arc::strong_count(&a))'], say: `Pročitano je da je vlasnik jedan. Na kraju nestaje i ${code("a")}, brojač pada na 0, i vrednost se oslobađa. Da je druga nit završila poslednja, to bi uradila ona.` },
      ];
    },
    draw: (f) => LC.memory(f, 370),
  };
  const scoped = {
    id: "pozajmica", tab: "3. scope", name: "thread::scope", file: "scoped", title: "Pogled sa jednog stack-a na drugi", height: H,
    lead: "<code>thread::scope</code> čeka svoje niti pre nego što pusti funkciju dalje. Zato one smeju samo da pozajme.",
    pro: "Nema ni predaje ni brojača; vrednost ostaje tvoja", con: "Niti moraju da završe pre kraja bloka",
    article: [
      ["Zašto je ovde pogled dozvoljen", `<p>Opasnost kod <code>spawn</code> je da nit nadživi promenljivu. <code>scope</code> to isključuje: blok se ne završava dok sve niti ne završe. Prevodilac to zna iz tipova, pa pogled prolazi.</p>`],
      ["Kad posao treba podeliti", `<p>Ovo je najjednostavniji način da se veliki niz obradi u nekoliko niti: svaka dobije svoj isečak, pomoću <code>chunks</code>, i niko ništa ne kopira.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, s = (o) => str("s", t, n, "s", o), look = (o) => v("s", "adresa", { to: "run.s", borrow: true, ...o });
      return [begin,
        { stack: [run(s(ON))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `${code("s")} ostaje u prvoj niti do kraja.` },
        { stack: [run(s()), nit(look(ON))], heap: [block(t)], count: [1, 0], hl: ["let other = scope.spawn(|| s.len());"], say: `Nema ${code("move")}. Druga nit pamti samo adresu promenljive ${code("s")}, i pogled ide <b>sa jednog stack-a na drugi</b>.` },
        { stack: [run(s()), nit(look(), v("rezultat", n, ON))], heap: [block(t, { on: Array(n).fill("active") })], count: [1, 0], hl: ["let other = scope.spawn(|| s.len());"], say: `Čita se preko ${code("s")} do slova. Prva nit za to vreme ne može da izađe iz bloka.` },
        { stack: [run(s(), v("there", n, ON))], heap: [block(t)], count: [1, 0], hl: ["other.join().unwrap()"], say: `Nit je završila, i njen pogled je nestao. ${code("s")} je i dalje ovde, i i dalje je vlasnik.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: `${t} ${n}`, hl: ['format!("{s} {there}")'], say: `Slova oslobađa prva nit, na kraju funkcije, kao da druge niti nije ni bilo.` },
      ];
    },
    draw,
  };
  const ERR = "E0277: Rc ne sme u drugu nit";
  const wrong = {
    id: "greska", tab: "4. E0277", name: "Rc u niti", file: "rc_in_thread", fails: "E0277", title: "Običan brojač, a dve niti ga menjaju", height: 400,
    lead: "Isti program kao drugi, samo sa <code>Rc</code>. Brojač u njemu je običan broj, pa bi dve niti mogle da ga pokvare.",
    pro: "Greška se vidi pri prevođenju, a ne kao redak kvar", con: "Poruka je dugačka, a suština je reč <code>Send</code>",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: \`Rc&lt;String&gt;\` cannot be sent between threads safely</code>. <code>Send</code> je oznaka tipova koji smeju u drugu nit. Prevodilac je dodeljuje sam: <code>String</code> i <code>Arc&lt;String&gt;</code> je imaju, a <code>Rc</code> izričito nema.</p>`],
      ["Kako se popravlja", `<p>Zameni <code>Rc</code> sa <code>Arc</code>. Ako je dovoljan jedan vlasnik, predaj vrednost sa <code>move</code>; ako je dovoljno gledati, koristi <code>thread::scope</code>.</p>`],
    ],
    frames({ text: t }) {
      const gone = v("b", "", { moved: true });
      return [begin,
        { stack: [run(hold("a", ON))], heap: shared(t, 1, {}, "Rc"), count: [2, 0], hl: ["let a = Rc::new(String::from(text));"], say: `Na slici je isto kao sa ${code("Arc")}. Razlika je u tome kako se menja brojač.` },
        { stack: [run(hold("a"), hold("b", ON))], heap: shared(t, 2, {}, "Rc"), count: [2, 0], hl: ["let b = Rc::clone(&a);"], say: `U jednoj niti je ovo sasvim ispravno.` },
        { stack: [run(hold("a"), hold("b", BAD))], heap: shared(t, 2, {}, "Rc"), count: [2, 0], error: ERR, hl: [SPAWN], say: `Ručka bi prešla u drugu nit. ${code("Rc")} nema oznaku ${code("Send")}, i prevodilac tu staje.` },
        { stack: [run(hold("a", ON), gone, other), nit(hold("b", { bad: true, ...BAD }))], heap: shared(t, "?", BAD, "Rc"), count: [2, 0], error: ERR, answer: "ne prevodi se: E0277", hl: [SPAWN], say: `Da se prevede, obe niti bi mogle istovremeno da smanje brojač. Ako se jedno smanjenje izgubi, vrednost nikad ne nestane; ako obe pročitaju nulu, oslobodi se dvaput. I to samo ponekad, zavisno od brzine.` },
      ];
    },
    draw: (f) => LC.memory(f, 400),
  };

  LC.start({
    title: "Threads and Arc", group: "Concurrency", home: "memory/index.html", strict: true,
    summary: "Svaka nit ima svoj stack, a heap je jedan za sve. Kako vrednost pređe u drugu nit, i kako je dele dve.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { predaja: String(t.length), deljenje: `${t.length} ${t.length} 1`, pozajmica: `${t} ${t.length}`, greska: "ne prevodi se: E0277" }[id],
    },
    scenes: [moving, sharing, scoped, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Stack je od jedne niti, a heap od svih",
      verdict: () => `<p>Zato je pitanje uvek isto: ko je vlasnik onoga na heap-u, i da li će to postojati dok ga druga nit čita.</p>
        <ul><li><b>Predaj</b> (<code>move</code>) kad prvoj niti vrednost više ne treba. Najjednostavnije je.</li>
        <li><b>Pozajmi</b> (<code>thread::scope</code>) kad čekaš da niti završe.</li>
        <li><b>Podeli</b> (<code>Arc</code>) kad se ne zna koja će nit završiti poslednja.</li></ul>`,
      article: [
        ["Povezane stranice", `<ul><li><a href="../async_futures/index.html"><b>Async functions and futures</b></a>: čekanje bez posebne niti i njenog stack-a.</li>
          <li><a href="../thread_functions/index.html"><b>Thread functions</b></a>: svaka funkcija iz <code>std::thread</code> posebno, i kako se spajaju.</li><li><a href="../shared_state/index.html"><b>Shared state between threads</b></a>: kad niti menjaju istu vrednost, a svaka ima i svoje.</li><li><a href="../rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: isti brojač, u jednoj niti.</li><li><a href="../closures/index.html"><b>Closures</b></a>: šta <code>move</code> tačno premesti.</li><li><a href="../../rust_patterns/channels/index.html"><b>Channels</b></a>: kad se vrednosti šalju umesto da se dele.</li><li><a href="../channels_memory/index.html"><b>Channels in memory</b></a>: predaja vrednosti niti koja već radi.</li><li><a href="../rc_try_unwrap/index.html"><b>Rc::try_unwrap</b></a>: vađenje iz <code>Arc</code>-a, i zašto <code>into_inner</code>, a ne <code>ok()</code>.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads</b></a>: kako blok čeka svoje niti, i šta bude kad telo paniči.</li><li><a href="../../rust_patterns/scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: ista podela posla sa kopijom u <code>Arc</code>-u i sa pozajmicom.</li><li><a href="../thread_stacks/index.html"><b>Thread stacks</b></a>: kolika je granica tog stack-a, i kako se menja.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/thread/index.html" target="_blank" rel="noopener">std::thread</a>, <a href="https://doc.rust-lang.org/std/thread/fn.scope.html" target="_blank" rel="noopener">thread::scope</a>, <a href="https://doc.rust-lang.org/std/sync/struct.Arc.html" target="_blank" rel="noopener">Arc</a>, <a href="https://doc.rust-lang.org/std/marker/trait.Send.html" target="_blank" rel="noopener">Send</a>.</p>`],
      ],
    },
  });
})();
