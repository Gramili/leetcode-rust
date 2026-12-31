// Virtual memory and pages: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: usize) -> String {", PAGE = 4096, PAGES = 64, SIZE = (PAGES + 1) * PAGE / 4;
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const upto = (n) => Array.from({ length: n }, (_, i) => i);
  /** „1 stranica“, „2 stranice“, „5 stranica“; do 20. */
  const pagesOf = (n) => `${n} ${n > 1 && n < 5 ? "stranice" : "stranica"}`;

  // ---------- 1. adresa ima dva dela ----------
  const parts = (n) => ({ page: Math.floor((4000 * n) / PAGE), offset: (4000 * n) % PAGE });
  const split = {
    id: "dva_dela", tab: "1. Dva dela adrese", name: "Dva dela adrese", file: "split", title: "Broj stranice, i mesto na njoj", ...pic(260),
    lead: "Memorija programa je podeljena na stranice od po 4096 bajtova. Svaka adresa zato kaže dve stvari: koja je stranica i koji bajt na njoj.",
    pro: "Do stranice i mesta na njoj dolazi se jednim deljenjem", con: "Veličina stranice zavisi od računara, a ovde je upisana u program",
    article: [
      ["Zašto baš 4096", `<p>To je veličina stranice na ovom računaru; ispisuje je <code>getconf PAGESIZE</code>. Rust taj broj ne propisuje, i na drugom procesoru može da bude drugačiji. Uvek je stepen dvojke, pa procesor ne deli, nego samo razdvoji bitove: donjih 12 su mesto na stranici, a ostali su njen broj.</p>`],
      ["Vidi se i golim okom", `<p>4096 je 16 · 16 · 16, u heksadecimalnom zapisu <code>0x1000</code>. Zato su <b>poslednje tri cifre</b> adrese mesto na stranici, a sve ispred njih njen broj. Kod adrese <code>0x…1f40</code> mesto je <code>f40</code>, dakle 3904. Test: <code>three_hex_digits</code>.</p>`],
      ["Čemu repr(align(4096))", `<p>Bez njega bi blok počeo bilo gde na stranici, pa bi rezultat zavisio od toga gde ga je alokator smestio. Ovako je početak uvek na granici, i <code>offset</code> je isti pri svakom pokretanju, iako je adresa svaki put druga.</p>`],
      ["Šta nije nacrtano", `<p>Tekst koji <code>format!</code> napravi za rezultat. Adrese na slici su primer, a tačno je ono što se iz njih računa.</p>`],
    ],
    frames({ n }) {
      const { page, offset } = parts(n), far = 4000 * n, hex = `0x…${far.toString(16).padStart(4, "0")}`;
      const pages = (o) => v("pages", "ptr, len 4, cap 4", { to: "h", ...o }), first = (o) => v("first", "0x…0000", o), at = (o) => v("at", hex, o);
      const block = (hit, o = {}) => ({ id: "h", title: "4 stranice po 4096", cells: ["0", "1", "2", "3"], ...(hit == null ? {} : { on: { [hit]: "active" } }), ...o });
      return [begin(`Zanima nas bajt koji je ${code(`4000 · ${n} = ${far}`)} mesta posle početka bloka. Na kojoj je stranici?`),
        { stack: [run(pages(ON))], heap: [block()], count: [1, 0], hl: ["let pages = vec!"], say: `Blok od četiri cele stranice. Tip ${code("Page")} traži adresu deljivu sa 4096, pa blok počinje tačno na granici.` },
        { stack: [run(pages(), first(ON))], heap: [block(0)], count: [1, 0], hl: ["let first = pages.as_ptr().addr();"], say: `Adresa početka, kao običan broj. Šta god da stoji ispred, <b>poslednje tri cifre su nule</b>, jer je 4096 u heksadecimalnom zapisu ${code("0x1000")}.` },
        { stack: [run(pages(), first(), at(ON))], heap: [block(0)], count: [1, 0], hl: ["let at = first + 4000 * n;"], say: `Dodaje se ${code(far)}, što je heksadecimalno ${code(`0x${far.toString(16)}`)}. Dobija se adresa traženog bajta.` },
        { stack: [run(pages(), first(), at(), v("page", page, ON))], heap: [block(page)], count: [1, 0], hl: ["let page = at / PAGE - first / PAGE;"], say: `Koliko celih stranica staje pre te adrese: ${code(page)}, brojano od početka bloka.${page ? "" : " Dakle, još smo na prvoj."}` },
        { stack: [run(pages(), first(), at(), v("page", page), v("offset", offset, ON))], heap: [block(page)], count: [1, 0], hl: ["let offset = at % PAGE;"], say: `Ostatak je mesto na stranici: ${code(offset)}, a to su poslednje tri cifre, ${code(offset.toString(16))}.` },
        { stack: [], heap: [block(null, FREED)], count: [1, 1], answer: `${page} ${offset}`, hl: ['format!("{page} {offset}")'], say: `Ovu podelu procesor radi pri svakom čitanju i upisu. Šta će mu, pokazuje sledeći program.` },
      ];
    },
  };

  // ---------- 2. tabela stranica ----------
  const translate = {
    id: "tabela", tab: "2. Tabela stranica", name: "Tabela stranica", file: "translate", title: "Ista stranica ima dva broja", ...pic(330),
    lead: "Između adrese u programu i mesta u RAM-u stoji tabela. Ovde je napravljena mala, od nule: pet stranica programa, i RAM koji se deli tek kad zatreba.",
    pro: "Program dobija uredan niz adresa, a RAM se puni redom kojim stignu zahtevi", con: "Svaki pristup mora da prođe kroz tabelu",
    article: [
      ["Šta je ovde pravo, a šta model", `<p>Pravu tabelu vodi operativni sistem, za svaki program posebnu, a procesor je čita sam. Prava ima više nivoa i u zapisu stoji još i šta sme sa stranicom. Model zadržava ono glavno: broj stranice se zameni, a <b>mesto na stranici ostaje isto</b>. Zato je u oba broja na kraju istih 20 bajtova.</p>`],
      ["Šta je page fault", `<p>Kada u tabeli nema mesta za traženu stranicu, procesor prekine program i pozove sistem. Sistem nađe slobodno mesto u RAM-u, upiše ga u tabelu, i program nastavi od iste naredbe, ne znajući da je bio prekinut. To se zove <i>page fault</i>. Ime zvuči kao greška, a kod prvog dodira je uobičajen događaj. U programu je to grana <code>None</code>.</p>`],
      ["Kada je stvarno greška", `<p>Ako adresa nije ni u jednom delu memorije koji je program tražio, sistem nema šta da dodeli i ugasi program. To je poznati <i>segmentation fault</i>. Bezbedan Rust do toga ne dolazi čitanjem kroz pogled ili indeks, jer se granice proveravaju ranije.</p>`],
      ["Šta se time dobija", `<ul><li>Blok koji je u programu neprekidan ne mora da bude neprekidan u RAM-u.</li><li>Dva programa mogu da imaju istu adresu, a različite podatke, jer svaki ima svoju tabelu.</li><li>Mesto u RAM-u može da se dodeli kasnije, ili da se uzme nazad i podaci privremeno sačuvaju na disku.</li></ul>`],
      ["Da se ne bi čitala tabela za svaki broj", `<p>Procesor nedavno korišćene zapise čuva u malom posebnom kešu, TLB. Zato i ovde vredi čitati redom: ko ostaje na istoj stranici, koristi isti zapis. Koliko to vredi ovde nije mereno.</p>`],
    ],
    frames({ n }) {
      const T = (o) => v("table", "ptr, len 5, cap 5", { to: "t", ...o }), R = (k, o) => v("ram", `ptr, len ${k}, cap 5`, { to: "r", ...o });
      const table = Array(5).fill("–"), ram = [];
      const blocks = (a = {}, b = {}) => [{ id: "t", title: "table: mesto u RAM-u", cells: [...table], ...a }, { id: "r", title: "ram: broj stranice", cells: [...ram], cap: 5, ...b }];
      const pair = (last, o) => v("last", `(${last.join(", ")})`, { size: 16, ...o });
      const f = [begin(`Program koristi stranice od ${code(0)} do ${code(n)}. Dodirnuće ih naopako, od poslednje, da se vidi šta tabela radi.`),
        { stack: [run(T(ON), R(0, ON))], heap: blocks(), count: [2, 0], hl: ["= vec![None; 5];", "Vec::with_capacity(5);"], say: `Dva niza: ${code("table")} za svaku stranicu kaže njeno mesto u RAM-u, a ${code("ram")} za svako mesto čija je stranica. Pet stranica postoji, u smislu da program sme da ih koristi. Ali ni jedna nema mesto u RAM-u: u tabeli su same crtice, ${code("None")}.` }];
      let last = [0, 0];
      for (const [i, page] of [...upto(n + 1).reverse(), n].entries()) {
        const address = page * PAGE + 20, base = () => [T(), R(ram.length)], hit = ram.includes(page), A = (o) => v("address", address, o);
        if (!hit) {
          f.push({ stack: [run(...base(), pair(last), A(ON))], heap: blocks({ on: { [page]: "compare" } }), count: [2, 0], hl: ["let address = page * PAGE + 20;", "None => {"], say: i === 0 ? `Adresa ${code(address)} je na stranici ${code(page)}. U tabeli za nju nema ništa. Pravi procesor bi sada stao i pozvao sistem: to je <b>page fault</b>.` : `Stranica ${code(page)}: ni ona još nema mesto.` });
          ram.push(page); table[page] = String(ram.length - 1);
        }
        const place = ram.indexOf(page);
        last = [address, place * PAGE + 20];
        f.push({ stack: [run(...base(), pair(last, ON), A(), v("place", place, ON))], heap: blocks({ on: { [page]: "active" } }, { on: { [place]: "active" } }), count: [2, 0], hl: hit ? ["Some(place) => place,", "let real = place * PAGE + address % PAGE;"] : ["ram.push(page);", "let real = place * PAGE + address % PAGE;"],
          say: hit ? `Opet stranica ${code(page)}. Zapis sada postoji, pa nema nikakvog zastoja. Program kaže ${code(last[0])}, a podatak je u RAM-u na ${code(last[1])}.` : i === 0 ? `Dobija prvo slobodno mesto, ${code(0)}, i to se upiše u tabelu. Bajt 20 na stranici ostaje bajt 20 i u RAM-u: ${code(`${place} · 4096 + 20 = ${last[1]}`)}.` : `Dobija sledeće mesto, ${code(place)}. ${page === place ? "Slučajno je broj isti." : "Redosled u RAM-u je red dodira, a ne red adresa."}` });
      }
      f.push({ stack: [], heap: blocks(FREED, FREED), count: [2, 2], answer: `${last[0]} -> ${last[1]}`, hl: ["last.0, last.1"], say: `Dodira je bilo ${code(n + 2)}, a dodela mesta ${code(n + 1)}: sistem se poziva samo pri prvom dodiru stranice.` });
      return f;
    },
  };

  // ---------- pravi programi ----------
  /** Prvih osam od 64 stranice. `k` prvih je u RAM-u, a `all` znači da su sve. */
  const real = (id, name, k, o = {}) => {
    const all = k === PAGES;
    return { id, title: `${name}: 8 od 64 stranice`, cells: upto(8).map((i) => (all || i < k ? "RAM" : "·")), on: Object.fromEntries(upto(8).map((i) => [i, all || i < k ? "found" : "ghost"])), ...o };
  };
  const HOW = ["Kako program to zna", `<p>Linux svakom programu nudi fajl <code>/proc/self/pagemap</code>, sa po 8 bajtova za svaku njegovu stranicu. Najviši bit kaže da li je stranica u RAM-u. Broj mesta u RAM-u se običnom programu ne pokazuje, iz bezbednosnih razloga. Na drugim sistemima ovog fajla nema, pa program stane na <code>expect</code>.</p>`];
  const FRESH = ["Zašto se prvi poziv razlikuje od sledećih", `<p>Rezultat važi za memoriju koja je tek stigla od sistema. Alokator oslobođen blok sme da zadrži i da ga posle izda ponovo, a tada njegove stranice već imaju mesto. Zato test svaki put pokreće nov proces. O tome šta alokator radi sa oslobođenim: <a href="../allocator/index.html">What the allocator does</a>.</p>`];
  const touch = {
    id: "prvi_dodir", tab: "3. Prvi dodir", name: "Prvi dodir", file: "first_touch", title: "with_capacity dobije adrese, a ne RAM", ...pic(290),
    lead: "Ovaj program više nije model. Traži 65 stranica memorije i pita Linux koliko ih je stvarno u RAM-u, pre i posle upisa.",
    pro: "Preveliki kapacitet ne zauzima RAM dok se ne koristi", con: "Prvi upis na svaku stranicu čeka sistem",
    article: [
      ["Dva pojma za „zauzeto“", `<p>Alat <code>top</code> zato pokazuje dva broja: <code>VIRT</code>, koliko je adresa program dobio, i <code>RES</code>, koliko je toga u RAM-u. <code>with_capacity</code> odmah poveća prvi, a drugi raste tek kako se upisuje.</p>`],
      HOW, FRESH,
      ["Zašto jedna stranica više", `<p>Uz blok alokator vodi evidenciju, pa blok ne počinje na granici. Na ovom računaru je ta evidencija na početku iste stranice, i zato je ona dodirnuta i pre nego što program išta upiše. Broje se samo cele stranice iza nje, a njih je 64. Zato program i počinje od <code>align_offset</code>.</p>`],
      ["Kod većeg bloka ide i po 2 MiB odjednom", `<p>Linux ume da na prvi dodir dodeli celu <i>veliku stranicu</i>, 2 MiB ili 512 običnih, ako blok u sebi ima toliko poravnatog mesta i ako je to uključeno. Na ovom računaru jeste. Isti program sa blokom od 64 MiB posle dva upisa je javljao 513 stranica umesto 2. Blok od 260 KiB je za to premali, pa je ovde račun čist.</p>`],
      ["Upis bez dužine", `<p><code>spare_capacity_mut</code> daje slobodan deo kapaciteta kao <code>&amp;mut [MaybeUninit&lt;u32&gt;]</code>. U njega sme da se upiše bez <code>unsafe</code>, ali <code>len</code> ostaje 0. <code>black_box</code> sprečava prevodilac da izbaci upise koje niko ne čita.</p>`],
    ],
    frames({ n }) {
      const B = (o) => v("block", `ptr, len 0, cap ${SIZE}`, { to: "h", ...o }), size = v("size", SIZE), before = (o) => v("before", 0, o), skip = v("skip", 1020);
      const f = [begin(`Koliko RAM-a zauzme ${code("Vec")} u koji još ništa nije upisano?`),
        { stack: [run(v("size", SIZE, ON), B(ON))], heap: [real("h", "block", 0)], count: [1, 0], hl: ["let size = (PAGES + 1) * EACH;", "Vec::with_capacity(size);"], say: `Traži se mesto za ${code(SIZE)} brojeva od po 4 bajta, dakle 65 stranica. Alokator vraća adresu, kapacitet je pun, i sve izgleda kao da je memorija tu. Na slici je prvih osam.` },
        { stack: [run(size, B(), before(ON))], heap: [real("h", "block", 0)], count: [1, 0], hl: ["let before = in_ram(block.as_ptr());"], say: `A nije. Od 64 cele stranice, u RAM-u ih je ${code(0)}. Dobijen je samo <b>opseg adresa</b> koje program sme da koristi.` },
        { stack: [run(size, B(), before(), { ...skip, ...ON })], heap: [real("h", "block", 0)], count: [1, 0], hl: ["let skip = block.as_ptr().align_offset(PAGE);"], say: `Do prve cele stranice staje ${code(1020)} brojeva, dakle 4080 bajtova: blok ovde počinje 16 bajtova posle granice.` }];
      for (const i of upto(n)) f.push({ stack: [run(size, B(), before(), skip, v("i", i, ON))], heap: [real("h", "block", i + 1)], count: [1, 0], hl: ["free[skip + i * EACH].write(7);"], say: i === 0 ? `Upisuje se <b>jedan broj</b>, 4 bajta. Stranica nema mesto u RAM-u, pa sistem uskače i dodeljuje joj svih 4096 bajtova.` : `Sledeći upis je 4096 bajtova dalje, na sledećoj stranici. Opet prvi dodir, opet cela stranica. U RAM-u ih je sada ${code(i + 1)}.` });
      f.push({ stack: [run(size, B(), before(), skip, v("after", n, ON))], heap: [real("h", "block", n)], count: [1, 0], hl: ["let after = in_ram("], say: `Upisano je bajtova: ${code(4 * n)}, a zauzeto ${pagesOf(n)}, svaka od 4096 bajtova. Ostale su i dalje samo adrese.` });
      f.push({ stack: [], heap: [real("h", "block", n, FREED)], count: [1, 1], answer: `0 ${n}`, hl: ['format!("{before} {after}")'], say: `Kapacitet kaže koliko <i>sme</i> da se upiše bez preseljenja. Koliko je RAM-a otišlo, zavisi od toga šta je dodirnuto.` });
      return f;
    },
  };

  const zeroed = {
    id: "nule", tab: "4. Nule i jedinice", name: "Nule i jedinice", file: "zeroed", title: "vec![0; n] i vec![1; n] nisu ista cena", ...pic(320),
    lead: "Dva niza iste dužine, oba potpuno popunjena. Jedan ne zauzima gotovo ništa RAM-a, a drugi zauzima sve.",
    pro: "Veliki niz nula se dobije bez ijednog upisa", con: "Cena se samo odloži: plaća je prvi upis na svaku stranicu",
    article: [
      ["Odakle nule", `<p>Sistem novu stranicu uvek daje punu nula, jer bi inače program video ono što je ostalo od nekog drugog. Za <code>vec![0; n]</code> se zato traži memorija koja je već nula, i alokator, kad ju je tek dobio od sistema, nema šta da upisuje. Za svaki drugi broj mora da se prođe kroz ceo niz.</p><p>Ovo je osobina današnje biblioteke, alokatora i sistema, a ne pravilo jezika. Ovde je proverena testom <code>every_input_on_the_page</code>.</p>`],
      ["Šta je sa čitanjem", `<p>Kad se nedirnute nule samo <i>čitaju</i>, zapis u tabeli stranica se pojavi, ali RAM ne raste: sve takve stranice vode na istu, zajedničku stranicu nula. Tek upis traži svoju. Test: <code>reading_zeros_takes_no_ram</code>.</p>`],
      ["Zašto merenje ume da prevari", `<p>Ko meri obradu niza koji je upravo napravljen sa <code>vec![0; n]</code>, u prvom krugu meri i dodelu stranica. Zato se prvi prolaz ne računa, ili se niz pre merenja jednom popuni.</p>`],
      ["clear ne vraća RAM", `<p><code>clear</code> menja samo dužinu. Stranice ostaju zauzete, i to je razlog što sledeće punjenje istog niza ne čeka sistem. Test: <code>clear_keeps_the_pages</code>. O ponovnom korišćenju: <a href="../vec_reuse/index.html">Reusing a Vec</a>.</p>`],
      HOW, FRESH,
    ],
    frames({ n }) {
      const vec = (name, to, o) => v(name, `ptr, len ${SIZE}, cap ${SIZE}`, { to, ...o }), size = v("size", SIZE), Z = (o) => vec("zeros", "z", o), O = (o) => vec("ones", "o", o), full = (o) => v("full", PAGES, o), skip = v("skip", 1020);
      const heap = (k, o) => [real("z", "zeros", k, o), real("o", "ones", PAGES, o)];
      const f = [begin(`Dva niza od po ${code(SIZE)} brojeva. U jednom su nule, u drugom jedinice. Troše li isto?`),
        { stack: [run({ ...size, ...ON }, Z(ON))], heap: [real("z", "zeros", 0)], count: [1, 0], hl: ["let mut zeros = vec![0u32; size];"], say: `Dužina je puna, i svaki član sme da se pročita. Ali ništa nije upisano: nove stranice stižu od sistema već pune nula.` },
        { stack: [run(size, Z(), O(ON))], heap: heap(0), count: [2, 0], hl: ["let ones = vec![1u32; size];"], say: `Jedinice niko ne daje unapred. Program mora da ih upiše, i usput dodirne <b>svaku stranicu</b>.` },
        { stack: [run(size, Z(), O(), full(ON))], heap: heap(0), count: [2, 0], hl: ["let full = in_ram("], say: `Od 64 cele stranice niza jedinica, u RAM-u ih je ${code(PAGES)}: sve.` },
        { stack: [run(size, Z(), O(), full(), { ...skip, ...ON })], heap: heap(0), count: [2, 0], hl: ["let skip = zeros.as_ptr().align_offset(PAGE);"], say: `Kod niza nula traži se početak prve cele stranice, pa se upisuje po jedan broj na svaku sledeću.` }];
      for (const i of upto(n)) f.push({ stack: [run(size, Z(), O(), full(), skip, v("i", i, ON))], heap: heap(i + 1), count: [2, 0], hl: ["zeros[skip + i * EACH] = 7;"], say: i === 0 ? `Prva izmena. Tek sada ova stranica dobija svoje mesto u RAM-u, i u njoj su 1023 nule i jedna sedmica.` : `I sledeća stranica dobija mesto. Ukupno: ${code(i + 1)}.` });
      f.push({ stack: [run(size, Z(), O(), full(), skip, v("used", n, ON))], heap: heap(n), count: [2, 0], hl: ["let used = in_ram("], say: `Niz nula zauzima ${pagesOf(n)}, a niz jedinica 64. U programu se ta razlika nigde ne vidi: oba niza imaju istu dužinu i isti kapacitet.` });
      f.push({ stack: [], heap: heap(n, FREED), count: [2, 2], answer: `${n} ${PAGES}`, hl: ['format!("{used} {full}")'], say: `Oba bloka se oslobađaju na isti način.` });
      return f;
    },
  };

  LC.start({
    title: "Virtual memory and pages", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Adresa nije mesto u RAM-u: stranice od 4096 bajtova, tabela koja ih prevodi, i zašto veliki with_capacity ne zauzme RAM dok se ne upiše.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [{ label: "Dva", values: { n: "2" } }, { label: "Jedan", values: { n: "1" } }, { label: "Četiri", values: { n: "4" } }],
      parse({ n }) {
        if (!/^\s*[1-4]\s*$/.test(n)) throw new Error("Broj od 1 do 4. U prva dva programa bira adresu, a u druga dva broj dodirnutih stranica.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 4) }),
      valid: ({ n }, answer, { id }) => answer === { dva_dela: ["0 4000", "1 3904", "2 3808", "3 3712"][n - 1], tabela: `${4096 * n + 20} -> 20`, prvi_dodir: `0 ${n}`, nule: `${n} 64` }[id],
    },
    scenes: [split, translate, touch, zeroed],
    compare: {
      tab: "Pravila", verdictTitle: "Adresa je obećanje, a RAM stiže na prvi dodir",
      verdict: () => `<table><thead><tr><th>red u programu, blok od 65 stranica</th><th>dobijeno adresa</th><th>celih stranica u RAM-u</th></tr></thead><tbody>
        <tr><td><code>Vec::with_capacity(size)</code></td><td>sve</td><td>0</td></tr>
        <tr><td>upis jednog broja</td><td>sve</td><td>1</td></tr>
        <tr><td><code>vec![0u32; size]</code></td><td>sve</td><td>0</td></tr>
        <tr><td><code>vec![1u32; size]</code></td><td>sve</td><td>64 od 64</td></tr></tbody></table>
        <ul><li>Kapacitet po proceni ne mora da bude tesan. Ono što se nikad ne upiše, u svežem bloku ne troši RAM.</li>
        <li>Uspešan <code>with_capacity</code> ne dokazuje da RAM-a ima dovoljno. To se vidi tek pri upisu.</li>
        <li>Prvi prolaz kroz nov, veliki niz radi i posao sistema. Ne meri ga zajedno sa svojim.</li></ul>
        <p>Merenja vremena na ovoj stranici nema. Brojevi stranica važe za Linux na ovom računaru.</p>`,
      article: [
        ["Kada ovo ne važi", `<ul><li><b>Mali blokovi.</b> Alokator ih uzima iz memorije koju već drži, pa su njihove stranice najčešće već dodirnute.</li><li><b>Ponovo izdat blok.</b> Ako je nekad bio pun, stranice su i dalje tu.</li><li><b>Velike stranice.</b> Jedan dodir može da dovede i 2 MiB.</li></ul>`],
        ["Obećanje ima granicu", `<p>Zahtev koji ne može da se ispuni ni kao opseg adresa sistem odbije odmah. <code>Vec::with_capacity</code> tada prekine program, a <code>try_reserve_exact</code> vrati <code>Err</code>, pa može da se nastavi bez tog bloka. Test traži 2⁴⁷ bajtova i dobije odbijanje: <code>too_large_is_refused</code>. Između toga i stvarnog RAM-a ima prostora u kome zahtev prođe, a nevolja stigne tek pri upisu; koliko, zavisi od podešavanja sistema.</p>`],
        ["Stranica i keš linija", `<p>Obe su komad stalne veličine, i obe se dovlače cele kad zatreba makar jedan bajt. Stranicu od 4096 bajtova dodeljuje sistem, i to pri prvom dodiru. Liniju od 64 bajta dovlači procesor, svaki put kad je nema u kešu.</p>`],
        ["Povezane stranice", `<ul><li><a href="../cache_lines/index.html"><b>Cache lines</b></a>: manji komad iste memorije.</li><li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: zašto se kapacitet traži unapred.</li><li><a href="../recursion/index.html"><b>Recursion and stack overflow</b></a>: i stack ima kraj, i prelazak preko njega sistem primeti.</li><li><a href="../allocator/index.html"><b>What the allocator does</b></a>: šta se dešava između <code>Vec</code>-a i sistema.</li><li><a href="../zeroed_allocation/index.html"><b>Zeroed allocation</b></a>: za koje vrednosti <code>vec![x; n]</code> traži gotove nule, i koliko traje kad se posle ipak upiše sve.</li><li><a href="../executable_sections/index.html"><b>What is in the executable</b></a>: niz od 8 MiB nula koji nije ni u fajlu, ni u RAM-u dok se u njega ne upiše.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://docs.kernel.org/admin-guide/mm/pagemap.html" target="_blank" rel="noopener">pagemap</a> i <a href="https://docs.kernel.org/admin-guide/mm/transhuge.html" target="_blank" rel="noopener">Transparent Hugepage Support</a> u dokumentaciji Linux-a, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.spare_capacity_mut" target="_blank" rel="noopener">spare_capacity_mut</a> i <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.try_reserve_exact" target="_blank" rel="noopener">try_reserve_exact</a>.</p>`],
      ],
    },
  });
})();
