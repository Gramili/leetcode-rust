// Cache levels: stanja memorije čitanje po čitanje (LC.memory), a ispod njih traka: u kom je nivou koja linija nađena (LC.lifeline).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, FREED = { freed: true };
  const span = (n) => Array.from({ length: n }, (_, i) => i), add = (xs) => xs.reduce((a, b) => a + b, 0);
  // Model sa slike: L1 prima 2 linije, L2 4, L3 6. Isti model ima test `levels_on_the_picture`.
  const ROOM = [2, 4, 6], NAMES = ["L1", "L2", "L3", "RAM"], RAM = 3, EARLY = 4, START = { usize: "pub fn run(n: usize) -> usize {", u64: "pub fn run(n: usize) -> u64 {" };
  const NOTE = "Na slici L1 prima 2 linije, L2 4, a L3 6. Nivo zavisi od toga koliko je drugih linija čitano u međuvremenu.";

  /** Isti krug kao `build` u Rustu: isto seme i iste zamene. */
  const ring = (n) => {
    const next = span(n);
    for (let i = n - 1, seed = 3; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((seed * i) / 2 ** 32);
      [next[i], next[j]] = [next[j], next[i]];
    }
    return next;
  };
  /** Prati veze od nule: mesta redom, za dva kruga. */
  const follow = (next) => { const out = [0]; while (out.length < 2 * next.length) out.push(next[out.at(-1)]); return out; };

  /**
   * Čitanja { at, line } dobijaju nivo na kome su nađena. `early`: posle dva koraka na susednu liniju procesor sledeću traži
   * unapred, pa se na nju ne čeka.
   */
  const simulate = (reads, early) => {
    let recent = [];
    return reads.map((r, i) => {
      const back = recent.indexOf(r.line), room = ROOM.findIndex((k) => back >= 0 && back < k), row = i > 1 && r.line === reads[i - 1].line + 1 && r.line === reads[i - 2].line + 2;
      recent = [r.line, ...recent.filter((x) => x !== r.line)];
      return { ...r, level: room >= 0 ? room : early && row ? EARLY : RAM, recent };
    });
  };
  const count = (steps, level) => steps.filter((s) => s.level === level).length;

  /** Scena: `reads(n)` su čitanja, `heap(n, step, done)` blok, a `stack(n, step, done)` okvir unutrašnje funkcije. */
  const scene = ({ mem, reads, early, own, heap, inner, hl, tell, begin, made, after, result, sig, build, ...o }) => {
    const names = early ? [...NAMES, "unapred"] : NAMES;
    return {
      ...o, number: true, height: mem + LC.lifeline.height(names.length),
      frames({ n }) {
        const steps = simulate(reads(n), early), life = (at) => ({ life: { title: "gde je nađeno", legend: "kolona je jedno čitanje", cols: steps.map((_, i) => String(i + 1)), at,
          rows: names.map((name, k) => ({ name: k < RAM ? `${name}: ${ROOM[k]} linije`.replace("6 linije", "6 linija") : name, parts: steps.map((s) => (s.level !== k ? null : k === RAM ? "čeka" : "tu")) })) } });
        const run = (o) => ({ name: "run", vars: own(n, o) });
        return [
          { stack: [{ name: "run", vars: [] }], heap: [], count: [0, 0], ...life(-1), hl: [sig], say: begin(n) },
          { stack: [run(ON)], heap: [heap(n, null, [])], count: [1, 0], ...life(-1), hl: [build], say: made(n) },
          ...steps.map((s, i) => ({ stack: [run(), inner(n, s, steps.slice(0, i + 1))], heap: [heap(n, s, steps.slice(0, i + 1))], count: [1, 0], ...life(i), hl, say: tell(s, i, steps, n) })),
          { stack: [run(), inner(n, null, steps)], heap: [heap(n, null, steps)], count: [1, 0], ...life(steps.length), hl, say: after(steps, n) },
          { stack: [], heap: [{ ...heap(n, null, steps), title: `članova: ${n}`, ...FREED }], count: [1, 1], ...life(steps.length), answer: String(result(n)), hl: [sig], say: `Rezultat je ${code(result(n))}. Blok se oslobađa.` },
        ];
      },
      draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
    };
  };
  /** Boja polja: trenutno, u L1, u L2 ili L3, samo u RAM-u. */
  const shade = (n, s, done, line = (i) => i) => { const recent = done.at(-1)?.recent ?? []; return Object.fromEntries(span(n).map((i) => { const at = recent.indexOf(line(i)); return [i, s?.at === i ? "active" : at < 0 || at >= ROOM[2] ? "idle" : at < ROOM[0] ? "found" : "seen"]; })); };
  const slots = (next) => (n, s, done) => ({ id: "h", title: `članovi po 64 bajta: ${n}, u polju je next`, cells: next(n), on: shade(n, s, done) });
  const owner = (n, o) => [v("ring", `ptr, len ${n}, cap ${n}`, { to: "h", ...o })];
  const walker = (n, s, done) => ({ name: "walk", vars: [v("ring", `ptr, len ${n}`, { to: "h", borrow: true }), v("at", (s ?? done.at(-1)).at, s ? ON : {}), v("total", add(done.map((x) => x.at)), s ? ON : {})] });
  const JUMP = ["total += at;", "at = ring[at].next;"], BUILD = "let ring = build(n);", tour = (n) => n * (n - 1);
  const where = (n) => (n <= 2 ? "L1" : n <= 4 ? "L2" : n <= 6 ? "L3" : "RAM");

  const random = scene({
    id: "slucajan_krug", tab: "1. Slučajan krug", name: "Slučajan krug", file: "random_ring", title: "Nivo zavisi od toga koliko podataka ima", mem: 285, sig: START.usize, build: BUILD,
    lead: "Svaki član kaže gde je sledeći, a red je izmešan. Dok svi članovi staju u najbliži keš, skok je kratak. Čim ih je više, isti kod čeka duže.",
    pro: "Najčistiji način da se vidi koliko koji nivo košta", con: "Najgori mogući red čitanja: ništa ne može unapred",
    article: [
      ["Tri keša, pa RAM", `<p>Između procesora i RAM-a stoje tri nivoa. Bliži je manji i brži. Na ovom računaru (<code>getconf -a</code>):</p><table><thead><tr><th>nivo</th><th>veličina</th><th>linija po 64 bajta</th><th>čiji je</th></tr></thead><tbody><tr><td>L1</td><td>32 KiB za podatke</td><td>512</td><td>jednog jezgra</td></tr><tr><td>L2</td><td>256 KiB</td><td>4096</td><td>jednog jezgra</td></tr><tr><td>L3</td><td>12 MiB</td><td>196 608</td><td>svih šest jezgara zajedno</td></tr></tbody></table><p>Drugi procesori imaju drugačije brojeve. Šta je linija, i zašto stiže cela, objašnjava <a href="../cache_lines/index.html">Cache lines</a>.</p>`],
      ["Zašto baš krug sa vezama", `<p>Indeks sledećeg člana se sazna tek kad trenutni stigne. Procesor zato ne može da započne nekoliko čitanja uporedo, i svako čekanje se vidi celo. Kod običnog niza sa poznatim indeksima deo čekanja se preklopi, pa se nivoi slabije razlikuju.</p>`],
      ["Kako mešanje daje tačno jedan krug", `<p>Kreće se od niza u kome svaki član pokazuje na sebe. Zatim se, od poslednjeg ka prvom, svaki zameni sa nekim <b>ispred</b> sebe, nikad sa sobom. Svaka takva zamena spoji dva odvojena kruga u jedan, pa na kraju ostane samo jedan. To je Satolov postupak (Sattolo). Kad bi zamena sa sobom bila dozvoljena, moglo bi da ostane više manjih krugova, i merenje bi obišlo samo jedan od njih. Test: <code>one_ring_through_everyone</code>.</p>`],
      ["Šta je na slici pojednostavljeno", `<ul><li>Nivoi na slici imaju 2, 4 i 6 linija. Pravi su hiljadama puta veći, i odnosi između njih su drugačiji.</li><li>Na slici uvek ispada linija koja najduže nije čitana. Pravi keš bira samo među nekoliko linija koje dele isto mesto, i to približno.</li><li>I promenljive sa stack-a prolaze kroz keš, a ovde se ne broje.</li></ul>`],
      ["Kako ovo izgleda u običnom programu", `<p>Kao obilazak povezane liste, stabla ili grafa čiji su čvorovi rasuti po heap-u. Lista je posebno obrađena na stranici <a href="../linked_list_layout/index.html">LinkedList in memory</a>.</p>`],
    ],
    reads: (n) => follow(ring(n)).map((at) => ({ at, line: at })), own: owner, heap: slots(ring), inner: walker, hl: JUMP, result: tour,
    begin: (n) => `Članova je ${code(n)}, i obilaze se <b>dva puta</b>. U prvom krugu ništa ne može da bude u kešu. Pitanje je gde će se članovi naći u drugom.`,
    made: (n) => `Svaki član ima 64 bajta, dakle tačno jednu keš liniju. U polju je indeks sledećeg. ${NOTE}`,
    tell(s, i, steps, n) {
      if (i === 0) return `Kreće se od nule. Linija nije ni u jednom nivou, pa se čeka na RAM. Usput ostaje i u kešu.`;
      if (i === 1) return `Prethodni član je rekao: idi na ${code(s.at)}. Pre nego što je on stigao, to se nije moglo znati, pa ni potražiti ranije.`;
      if (i < n) return i === n - 1 ? `${code(s.at)} je poslednji koji još nije viđen. Prvi krug je gotov: ${n} čekanja, koliko i članova.` : `Dalje na ${code(s.at)}, opet prvi put, opet RAM.`;
      if (i === n) return n === 8 ? `Drugi krug, opet od nule. U međuvremenu je pročitano 7 drugih linija, a i najveći keš prima samo 6. Nula je <b>ispala iz svih</b>.` : `Drugi krug, opet od nule. U međuvremenu je pročitano drugih linija: ${n - 1}. Zato je nula još u nivou <b>${where(n)}</b>, i na RAM se ne čeka.`;
      return s.level === RAM ? `${code(s.at)} je takođe izbačen, i dovlači se ponovo.` : `${code(s.at)} je u nivou ${NAMES[s.level]}.`;
    },
    after: (steps, n) => (n === 8 ? `Čekanja na RAM: ${count(steps, RAM)} od ${steps.length}. Keš nije pomogao nijednom, iako u njega staje šest od osam članova. Kad se ide ukrug, uvek ispadne baš onaj koji će prvi zatrebati. Probaj 6, 4 i 2 člana.` : `Čekanja na RAM: ${count(steps, RAM)}, sva u prvom krugu. Drugi krug je ceo iz nivoa ${where(n)}. Kod je isti za svaki broj članova; menja se samo cena.`),
  });

  const nextOf = (n) => span(n).map((i) => (i + 1) % n);
  const ordered = scene({
    id: "redom", tab: "2. Redom", name: "Isti krug, redom", file: "in_order", title: "Isti kod, a linija stigne pre nego što zatreba", mem: 285, early: true, sig: START.usize, build: BUILD,
    lead: "Funkcija <code>walk</code> je ista do poslednjeg slova. Drugačiji je samo red članova: svaki vodi na susedni. Procesor to primeti i sledeću liniju traži unapred.",
    pro: "Čekanje na RAM se dobrim delom sakrije i kad podaci ne staju nigde", con: "Važi dok su susedi u obilasku susedi i u memoriji; posle mnogo umetanja više nije tako",
    article: [
      ["Ko traži unapred", `<p>Ne program i ne prevodilac, nego sam procesor. Prati adrese koje se čitaju, i kad vidi pravilan korak, dovlači i sledeće linije. Sadržaj ne razume: ne zna da u članu piše <code>next</code>. Vidi samo da adrese rastu za po 64.</p><p>Na slici je pravilo pojednostavljeno: posle dva koraka na susednu liniju, treća već stiže. Pravi procesor ima složenija pravila, i ne zna se unapred koliko daleko ide.</p>`],
      ["Nije besplatno", `<p>Linije i dalje putuju iz RAM-a, samo ranije. Kad program čita brže nego što one stižu, opet čeka. Zato je i redom sporije kad podaci ne staju u keš, samo mnogo manje; izmereno je u tabu „Pravila“.</p>`],
      ["Odakle ovakav red u stvarnom programu", `<ul><li>Podaci su u <code>Vec</code>-u i čitaju se od početka.</li><li>Čvorovi stabla su u jednom nizu, složeni redom kojim se obilaze.</li><li>Pre dugačkog posla spisak indeksa se uredi po veličini, ako redosled obrade nije bitan.</li></ul>`],
      ["Oprez pri merenju", `<p>Lista napravljena u malom testu često dobije blokove jedan za drugim, pa izgleda brzo kao ovde. U programu koji dugo radi blokovi su izmešani. Meri i jedan i drugi raspored.</p>`],
    ],
    reads: (n) => follow(nextOf(n)).map((at) => ({ at, line: at })), own: owner, heap: slots(nextOf), inner: walker, hl: JUMP, result: tour,
    begin: (n) => `Opet ${code(n)} članova i dva kruga. Obilazak ima isto toliko skokova kao malopre.`,
    made: () => `Veze sada rastu za po jedan, a poslednji član vraća na nulu. Ispod je dodat red „unapred“: tu je linija koju je procesor potražio pre nego što je program do nje stigao.`,
    tell(s, i, steps, n) {
      if (i === 0) return `Prvi član nije nigde, pa se čeka. Tu razlike nema.`;
      if (s.level === EARLY) return steps.findIndex((x) => x.level === EARLY) === i ? `Dva puta zaredom je čitana susedna linija. Procesor zaključi da će zatrebati i ova, i <b>potraži je unapred</b>. Kad program stigne do ${code(s.at)}, linija je već tu.` : `${code(s.at)} je takođe već stigao.`;
      if (s.level < RAM) return i === n ? `Drugi krug. Svi članovi staju u keš, pa je nula u nivou ${NAMES[s.level]}. Traženje unapred ovde više nije ni potrebno.` : `${code(s.at)} je u nivou ${NAMES[s.level]}.`;
      return s.at === 0 ? `Povratak na početak. Skok sa kraja na nulu nije susedan korak, pa ga procesor nije predvideo, a nula je u međuvremenu ispala.` : `Susedna linija, ali je jedan takav korak premalo da bi se video pravilan razmak. Još se čeka.`;
    },
    after: (steps, n) => (n === 2 ? `Čekanja: 2. Sa dva člana se pravilan korak ne može ni videti, a i nema šta da se dobije.` : `Čekanja na RAM: ${count(steps, RAM)}, a u slučajnom krugu iste veličine ${n === 8 ? 16 : n}. Podaci su isti, kod je isti, i broj skokova je isti.`),
  });

  const packed = scene({
    id: "samo_veze", tab: "3. Samo veze", name: "Samo veze", file: "links_only", title: "Manji podaci staju u bliži keš", mem: 285, sig: START.usize, build: BUILD,
    lead: "Red je i dalje slučajan, ali obilazak čita samo vezu. Kad su veze same u nizu, po 4 bajta, osam njih staje u pola jedne linije.",
    pro: "Isti broj članova zauzme šesnaest puta manje keša", con: "Podaci jednog člana su sada na dva mesta; ko čita i naziv, plaća dva skoka",
    article: [
      ["Odakle šesnaest puta", `<p>Član iz prvog programa ima 64 bajta, a obilazak od toga koristi 8. Preostalih 56 je naziv, koji prolazi kroz keš iako ga niko ne čita. Kad naziv ode u drugi niz, a indeks se zapiše kao <code>u32</code>, ostaju 4 bajta.</p>`],
      ["Prelom se ne ukida, nego pomera", `<p>Slučajan red i dalje ne može da se predvidi. Samo je za isti prelom potrebno šesnaest puta više članova. U merenju se to vidi: najveći krug, od oko milion članova, i ovako zauzima 4 MiB, i skok je tu skuplji nego kod malih.</p>`],
      ["Kako se ovo primenjuje", `<ul><li>Polja koja se čitaju u petlji odvoj od onih koja trebaju tek na kraju. Isti postupak za celu tabelu: <a href="../struct_of_arrays/index.html">Array of structs, struct of arrays</a>.</li><li>Indeks <code>u32</code> umesto adrese od 8 bajtova, kad članova ima manje od četiri milijarde.</li><li>Manji tip gde vrednosti to dozvoljavaju. Kako raspored polja utiče na veličinu, pokazuje <a href="../struct_layout/index.html">Struct layout and padding</a>.</li></ul>`],
      ["Jedna linija ili dve", `<p>Niz od osam <code>u32</code> ima 32 bajta, ali sme da počne i pri kraju linije, pa da pređe u sledeću. Na slici je nacrtan povoljniji slučaj. Tada bi bila dva čekanja umesto jednog.</p>`],
    ],
    reads: (n) => follow(ring(n)).map((at) => ({ at, line: 0 })), own: owner, inner: walker, hl: ["total += at;", "at = ring[at] as usize;"], result: tour,
    heap: (n, s, done) => ({ id: "h", title: `veze po 4 bajta: ${n}, ukupno ${4 * n}`, cells: ring(n), on: shade(n, s, done, () => 0) }),
    begin: (n) => `Isti krug od ${code(n)} članova, istim redom. Menja se samo to koliko jedan član zauzima.`,
    made: (n) => `Brojevi su isti kao u prvom programu, ali su sada jedan do drugog, i ukupno imaju bajtova: ${4 * n}. <b>Svi zajedno</b> staju u jednu keš liniju od 64.`,
    tell(s, i, steps, n) {
      if (i === 0) return `Prvo čitanje čeka na RAM. Ali sa nulom stiže cela linija, a u njoj su i svi ostali.`;
      if (i === 1) return `Skok na ${code(s.at)} je i dalje nepredvidiv. Samo više nije bitno: gde god vodio, linija je već u L1.`;
      if (i === n) return `Drugi krug, opet od nule. Prvi put je čekala na RAM, a sada je u L1.`;
      return `${code(s.at)}: ista linija, L1.`;
    },
    after: (steps, n) => `Čekanja na RAM: 1 od ${steps.length}. U prvom programu ih je za isti krug bilo ${n === 8 ? 16 : n}. Redosled nije popravljen, nego su podaci smanjeni.`,
  });

  const size = 2, partReads = (n) => span(n / size).flatMap((p) => span(2).flatMap(() => span(size).map((k) => ({ at: p * size + k, line: p * size + k }))));
  const values = (n, done) => done.reduce((t, s) => t.map((x, i) => (i === s.at ? 3 * x + 1 : x)), span(n));
  const parts = scene({
    id: "po_delovima", tab: "4. Po delovima", name: "Po delovima", file: "in_parts", title: "Svi koraci nad delom, pa tek onda sledeći", mem: 250, sig: START.u64, build: "let mut items = build(n);",
    lead: "Kad podaci ne mogu da se smanje, može da se promeni redosled posla. Umesto da svaki korak prođe kroz ceo niz, svi koraci se urade nad delom koji staje u L1.",
    pro: "Iz RAM-a se svaka linija dovuče jednom, ma koliko koraka bilo", con: "Može samo kad korak nad jednim članom ne zavisi od članova iz drugih delova",
    article: [
      ["Šta bi bilo bez podele", `<p>Prvi korak prođe kroz ceo niz, pa drugi opet od početka. Kad niz ne staje u keš, do tada je početak ispao, i dovlači se ponovo. Osam koraka znači osam dovlačenja istih podataka. Ovde je jedno.</p>`],
      ["Kada je dozvoljeno", `<p>Ovde svaki član ima svoj račun, pa redosled ne menja rezultat. To proverava test <code>parts_do_not_change_the_result</code>, za više veličina dela. Kad drugi korak traži zbir celog prvog, podela ne može tako jednostavno.</p>`],
      ["Kolik da bude deo", `<p>Manji od L1, sa rezervom, jer u kešu stoje i druge stvari. U merenju ima 256 članova, dakle 16 KiB, a L1 ima 32. Premali deo takođe nije dobar: petlja se onda stalno završava i počinje iznova.</p>`],
      ["Gde se sreće", `<p>Obrada slike u nekoliko prolaza, niz pretvaranja nad velikom tabelom, množenje velikih matrica po blokovima. Lanac iteratora to radi sam od sebe, sa delom od jednog člana: svaki član prođe kroz ceo lanac pre sledećeg. Vidi <a href="../iterator_chains/index.html">Iterator chains</a>.</p>`],
    ],
    reads: partReads, own: (n, o) => [v("items", `ptr, len ${n}, cap ${n}`, { to: "h", ...o })], hl: ["item.value = item.value.wrapping_mul(3) + 1;"],
    heap: (n, s, done) => ({ id: "h", title: `članovi po 64 bajta: ${n}, u polju je value`, cells: values(n, done), on: shade(n, s, done) }),
    inner: (n, s, done) => { const at = done.length - 1, p = Math.floor(at / 4); return { name: "process", vars: [v("part", `mesta ${2 * p} i ${2 * p + 1}`, s && at % 4 === 0 ? ON : {}), v("_round", Math.floor((at % 4) / 2), s && at % 2 === 0 ? ON : {})] }; },
    result: (n) => add(span(n).map((i) => 9 * i + 4)),
    begin: (n) => `Nad svakim od ${code(n)} članova treba uraditi dva koraka: pomnoži sa tri i dodaj jedan, pa to još jednom.`,
    made: () => `Članovi su opet po 64 bajta, pa je svaki svoja linija. Obrađuju se u delovima po dva, koliko na slici staje u L1.`,
    tell(s, i) {
      const k = i % 4, was = s.level < RAM;
      if (k === 0) return i === 0 ? `Prvi deo, prvi korak. Član ${code(0)} stiže iz RAM-a.` : `Nov deo, od člana ${code(s.at)}. Iz RAM-a se dovlači prvi put, i to je jedino čekanje na njega.`;
      if (k === 1) return `I član ${code(s.at)} se čeka. Oba su sada u L1.`;
      if (k === 2) return i === 2 ? `Umesto dalje kroz niz, ide se <b>nazad na početak dela</b>, na drugi korak. Član ${code(s.at)} je još u L1.` : `Drugi korak nad istim delom, i opet je sve u L1.`;
      return was ? `Član ${code(s.at)} je takođe gotov. Ovom delu se više ne vraća, pa ne smeta kad ispadne iz keša.` : "";
    },
    after: (steps, n) => `Čekanja: ${count(steps, RAM)} za ${steps.length} obrada. ${n === 8 ? "Da je svaki korak išao kroz ceo niz, bilo bi ih 16, jer osam linija ne staje ni u jedan nivo." : "Ovako mali niz bi i bez podele ostao u kešu. Razlika nastaje tek kad ne staje; probaj 8 članova."}`,
  });

  LC.start({
    title: "Cache levels", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Isti skok kroz memoriju košta različito, prema tome da li podaci staju u L1, L2, L3 ili samo u RAM: slučajan krug na slici i izmereno vreme.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj članova", size: 4 }],
      presets: [{ label: "8: ne staje nigde", values: { n: "8" } }, { label: "6: staje u L3", values: { n: "6" } }, { label: "4: staje u L2", values: { n: "4" } }, { label: "2: staje u L1", values: { n: "2" } }],
      parse({ n }) {
        if (!/^\s*[2468]\s*$/.test(n)) throw new Error("Za prikaz: 2, 4, 6 ili 8 članova.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 2 + 2 * Math.floor(rnd() * 4) }),
      valid: ({ n }, answer, { id }) => answer === String(id === "po_delovima" ? (9 * n * (n - 1)) / 2 + 4 * n : n * n - n),
    },
    scenes: [random, ordered, packed, parts],
    compare: {
      tab: "Pravila", nLabel: "broj članova", layouts: [["krug", "ceo prolaz kroz sve članove"]], race: [512, 16384, 1048576],
      benchNote: "Meri se jedan prolaz kroz svih n članova, posle jednog koji se ne računa. Kod programa „Po delovima“ to je jedan od osam koraka, uz delove po 256 članova; njegov posao je drugačiji (račun i upis, a ne skok), pa ga ne poredi neposredno sa ostala tri. Medijana 15 krugova od po najmanje 20 ms, <code>cargo run --release</code>. Procesor: i7-3930K, L1 32 KiB, L2 256 KiB, L3 12 MiB. Nanosekunde važe za ovaj računar; bitni su odnosi.",
      verdictTitle: "Pitaj koliko bajtova petlja obilazi, i kojim redom",
      verdict(bench, num) {
        const T = bench.krug, r = (x) => num(Math.round(x * 10) / 10), per = (x, f) => x[f] / x.n, at = (n) => T.find((x) => x.n === n), small = at(128), big = at(1048576);
        const mem = (n) => (n * 64 < 1 << 20 ? `${num((n * 64) / 1024)} KiB` : `${num((n * 64) / (1 << 20))} MiB`), fits = (n) => (n <= 512 ? "L1" : n <= 4096 ? "L2" : n <= 196608 ? "L3" : "samo RAM");
        const line = (x) => `<tr><td>${num(x.n)}</td><td>${mem(x.n)}</td><td>${fits(x.n)}</td>${["random_ring", "in_order", "links_only", "in_parts", "whole"].map((f) => `<td>${r(per(x, f))}</td>`).join("")}</tr>`;
        const jump = T.find((x) => per(x, "random_ring") > per(big, "random_ring") / 2);
        return `<p>Nanosekunde <b>po jednom članu</b>:</p><table><thead><tr><th>članova</th><th>po 64 bajta</th><th>po veličini staje u</th><th>slučajan krug</th><th>redom</th><th>samo veze</th><th>po delovima</th><th>isti račun, ceo niz</th></tr></thead><tbody>${T.map(line).join("")}</tbody></table>
          <ul><li><b>Slučajan krug:</b> ${r(per(small, "random_ring"))} ns po skoku dok sve staje u L1, a ${r(per(big, "random_ring"))} ns kad ne staje nigde. Kod se nije promenio.</li>
          <li><b>Isti krug redom:</b> na najvećem ulazu ${r(per(big, "in_order"))} ns. Procesor linije traži unapred.</li>
          <li><b>Samo veze:</b> na 65 536 članova ${r(per(at(65536), "links_only"))} ns, prema ${r(per(at(65536), "random_ring"))} ns sa celim članovima. Na najvećem ulazu ${r(per(big, "links_only"))} ns, jer ni 4 MiB veza ne staje u L2.</li>
          <li><b>Po delovima:</b> na najvećem ulazu ${r(per(big, "in_parts"))} ns po koraku, a isti račun kroz ceo niz ${r(per(big, "whole"))} ns.</li></ul>
          ${jump.n <= 196608 ? `<p><b>Skok dolazi ranije nego što veličina L3 kaže.</b> Cena jednog skoka pređe polovinu najveće već na ${mem(jump.n)}, a L3 ima 12 MiB. Najverovatniji razlog: L3 je zajednički za sva jezgra, pa programu ne pripada ceo dok na računaru rade i drugi. Zato se ne oslanjaj na to da će podaci od nekoliko MiB ostati u kešu.</p>` : `<p>Cena jednog skoka pređe polovinu najveće tek na ${mem(jump.n)}, kad podaci prerastu L3.</p>`}`;
      },
      article: [
        ["Redosled odluka", `<ol><li><b>Koliko bajtova petlja stvarno obilazi?</b> Ako je to nekoliko desetina KiB, stani: raspored ne menja ništa bitno.</li><li><b>Može li redom?</b> To je najjeftinija popravka, i ne traži izmenu podataka.</li><li><b>Mogu li podaci da budu manji?</b> Izbaci iz petlje polja koja ne čita, i smanji indekse.</li><li><b>Može li posao po delovima?</b> Kad ima više prolaza kroz iste podatke.</li></ol>`],
        ["Zašto broj operacija ovde ne pomaže", `<p>Svi krugovi imaju tačno n skokova, dakle istu složenost O(n). Razlika je u ceni jednog koraka, a nju složenost ne vidi. Zato algoritam sa više koraka, ali kroz susedne podatke, ume da bude brži od onoga koji skače.</p>`],
        ["Gde ovo gubi", `<ul><li>Razdvojeni podaci traže dva niza koja moraju da ostanu usklađena.</li><li>Obrada po delovima je teža za čitanje od dve obične petlje. Na malom nizu ne donosi ništa: vidi prva dva reda tabele.</li><li>Uređivanje indeksa pre obilaska košta samo po sebi, i vredi tek kad se obilazi više puta.</li></ul>`],
        ["Šta još ulazi u cenu", `<p>Kod velikih slučajnih skokova plaća se i prevođenje adresa: procesor pamti mesto samo ograničenog broja strana. Merenje ga ne odvaja od čekanja na podatke. Sistem velikim blokovima ume da da i strane od 2 MiB umesto 4 KiB, što je na ovom računaru uključeno; bez toga nije mereno. O stranama: <a href="../virtual_memory/index.html">Virtual memory and pages</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../cache_lines/index.html"><b>Cache lines</b></a>: zašto stiže 64 bajta odjednom, i kako redosled petlji menja broj čekanja.</li><li><a href="../linked_list_layout/index.html"><b>LinkedList in memory</b></a>: obilazak liste, uporedo sa <code>Vec</code>-om.</li><li><a href="../struct_of_arrays/index.html"><b>Array of structs, struct of arrays</b></a>: kako da linija nosi samo ono što se čita.</li><li><a href="../binary_heap_layout/index.html"><b>BinaryHeap in memory</b></a>: stablo u jednom nizu, gde se skače na dvostruki indeks.</li><li><a href="../false_sharing/index.html"><b>False sharing</b></a>: dve niti i jedna linija.</li><li><a href="../index_links/index.html"><b>Indices instead of pointers</b></a>: stablo umesto kruga: <code>u32</code> prema adresi, sa merenjem.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/type-layout.html#the-alignment-modifiers" target="_blank" rel="noopener">repr(align)</a> u Rust Reference i <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.chunks_mut" target="_blank" rel="noopener">chunks_mut</a>.</p>`],
      ],
    },
  });
})();
