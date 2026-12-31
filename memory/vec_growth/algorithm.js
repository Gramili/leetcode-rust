// Vec growth and reallocation: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const upto = (n) => Array.from({ length: n }, (_, i) => i + 1);
  const vec = (len, cap, to, o = {}) => v("v", `ptr, len ${len}, cap ${cap}`, { to, ...o });
  const block = (id, len, cap, o) => ({ id, title: `mesto za ${cap}`, cells: upto(len), cap, ...o });
  const H = 290, draw = (f) => LC.memory(f, H), PUSH = "v.push(x);", MOVE = "moves += 1;";
  /** Koliko se puta seli, po pravilu 0, 4, 8, 16. */
  const movesFor = (n) => [4, 8].filter((c) => n > c).length;
  const growing = {
    id: "rast", tab: "1. Rast", name: "Vec::new", file: "growing", title: "Pun niz se seli na dvostruko veće mesto", height: H,
    lead: "Kad nema slobodnog mesta, <code>push</code> traži veće, prepiše sve elemente i pusti staro. Adresa se pri tome menja.",
    pro: "Ne mora se unapred znati koliko će elemenata biti", con: "Povremeno prepisivanje svega, i do polovine praznog mesta",
    article: [
      ["Zašto baš dvostruko", `
        <p>Da se svaki put doda samo jedno mesto, svaki <code>push</code> bi prepisivao sve. Dvostruko mesto znači da se posle prepisivanja n elemenata naredno dešava tek posle još n dodavanja. Ukupno prepisanih je zato manje od 2n, i jedan <code>push</code> u proseku košta O(1). Test <code>copied_less_than_twice</code> to broji na 100.000 elemenata.</p>`],
      ["Brojevi na slici", `
        <p>Za <code>i32</code> kapaciteti idu 0, 4, 8, 16. Najmanji prvi kapacitet zavisi od veličine elementa, a pravilo rasta dokumentacija ne obećava; test <code>capacities</code> ga proverava za ovu verziju Rusta.</p>
        <p>Dodeljivač memorije ponekad ume da produži postojeće mesto umesto da seli. Na to program ne može da računa, pa je na slici uvek preseljenje.</p>`],
      ["Prazan Vec ne košta ništa", `<p><code>Vec::new()</code> ne traži memoriju. Prva se traži tek pri prvom <code>push</code>.</p>`],
    ],
    frames({ n }) {
      const f = [{ stack: [run()], heap: [], count: [0, 0], hl: ["pub fn run(n: usize) -> usize {"], say: `Niz će primiti brojeva: ${code(n)}, jedan po jedan.` },
        { stack: [run(v("v", "len 0, cap 0", { state: "active" }), v("moves", 0))], heap: [], count: [0, 0], hl: ["Vec::new();"], say: `Prazan niz nema mesto na heap-u, pa nema ni strelice.` }];
      let cap = 0, moves = 0, asked = 0, freed = 0, old = [];
      for (const x of upto(n)) {
        if (x - 1 === cap) {
          const was = cap;
          cap = Math.max(4, cap * 2); asked++;
          if (was) {
            moves++; freed++;
            old = [...old, { id: `h${was}`, title: `mesto za ${was}`, freed: true }];
            f.push({ stack: [run(vec(x - 1, cap, `h${cap}`, { state: "active" }), v("moves", moves, { state: "active" }), v("x", x))], heap: [...old, block(`h${cap}`, x - 1, cap, { on: Array(x - 1).fill("compare") })], count: [asked, freed], hl: [MOVE], say: `Niz je pun, a treba primiti ${code(x)}. Traži se mesto za ${code(cap)}, prepisuje se elemenata: ${code(x - 1)}, i staro mesto se pušta. Strelica sada vodi drugde.` });
          }
        }
        f.push({ stack: [run(vec(x, cap, `h${cap}`, { state: "active" }), v("moves", moves), v("x", x))], heap: [...old, block(`h${cap}`, x, cap, { on: { [x - 1]: "active" } })], count: [asked, freed], hl: [PUSH], say: x === 1 ? `Prvi ${code("push")} traži mesto, odmah za četiri. Ovo nije preseljenje, jer nema šta da se prepiše.` : `Ima slobodnog mesta, pa se broj samo upiše. Dužina raste, a adresa ostaje ista.` });
      }
      f.push({ stack: [], heap: [...old, { ...block(`h${cap}`, 0, cap), freed: true }], count: [asked, freed + 1], answer: String(moves), hl: ["/// Koliko puta se niz selio dok je primao n brojeva."], say: `Preseljenja: ${code(moves)}. Da je mesto traženo unapred, ne bi bilo nijednog; to je sledeći program.` });
      return f;
    },
    draw,
  };
  const reserved = {
    id: "unapred", tab: "2. with_capacity", name: "with_capacity", file: "reserved", title: "Mesto za sve, odjednom", height: H,
    lead: "Kad se broj elemenata zna, mesto se traži jednom. Posle toga svaki <code>push</code> samo upisuje.",
    pro: "Jedno traženje memorije, bez prepisivanja i bez viška", con: "Broj mora da se zna, ili bar da se proceni",
    article: [
      ["Kapacitet nije dužina", `<p>Posle <code>with_capacity(n)</code> dužina je i dalje 0, pa <code>v[0]</code> izaziva paniku. Mesto postoji, ali u njemu nema vrednosti.</p>`],
      ["Kad se to već radi umesto tebe", `<p><code>collect</code> pita iterator koliko će elemenata dati, i po donjoj granici odmah traži mesto. Za opseg kao <code>1..=n</code> ta granica je tačna, pa ručni <code>with_capacity</code> ne donosi ništa.</p>`],
    ],
    frames({ n }) {
      const f = [{ stack: [run()], heap: [], count: [0, 0], hl: ["pub fn run(n: usize) -> usize {"], say: `Isti posao: brojeva ima ${code(n)}.` },
        { stack: [run(vec(0, n, "h", { state: "active" }), v("moves", 0))], heap: [block("h", 0, n)], count: [1, 0], hl: ["Vec::with_capacity(n);"], say: `Odmah se traži mesto za svih ${code(n)}. Polja su prazna, i dužina je 0.` }];
      for (const x of upto(n)) f.push({ stack: [run(vec(x, n, "h", { state: "active" }), v("moves", 0), v("x", x))], heap: [block("h", x, n, { on: { [x - 1]: "active" } })], count: [1, 0], hl: [PUSH], say: x === n ? `Poslednji broj je popunio poslednje mesto. Nijedan element nije prepisan.` : `Upisuje se ${code(x)}, na isto mesto u memoriji kao i ranije.` });
      f.push({ stack: [], heap: [{ ...block("h", 0, n), freed: true }], count: [1, 1], answer: "0", hl: ["/// Koliko puta se niz selio dok je primao n brojeva."], say: `Jedno traženje, jedno oslobađanje, preseljenja: 0.` });
      return f;
    },
    draw,
  };
  const ERR = "E0502: v se ne može menjati dok first gleda u njega";
  const wrong = {
    id: "greska", tab: "3. E0502", name: "push uz živ pogled", file: "push_while_borrowed", fails: "E0502", title: "Pogled na mesto koje se preselilo", height: 320,
    lead: "Pogled na prvi element, pa <code>push</code>. Deluje bezazleno, jer se prvi element ne dira. Ali se menja mesto na kome je.",
    pro: "Greška koja u drugim jezicima ponekad prođe neprimećeno", con: "Traži drugačiji redosled",
    article: [
      ["Zašto je ovo podmuklo", `<p>Da je u nizu bilo slobodnog mesta, <code>push</code> ne bi ništa preselio i program bi radio. Greška bi zavisila od toga koliko je elemenata, pa bi je test na malom ulazu promašio. Rust zato ne gleda kapacitet, nego samo to da <code>push</code> traži <code>&amp;mut v</code> dok <code>first</code> još živi.</p>`],
      ["Kako se popravlja", `<ul><li>Prepiši vrednost: <code>let first = v[0];</code>. Za <code>i32</code> je to isto toliko jeftino kao pogled.</li><li>Uzmi pogled tek posle <code>push</code>.</li><li>Pamti indeks umesto pogleda; on važi i posle preseljenja. Na toj ideji je <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>.</li></ul>`],
    ],
    frames({ n }) {
      const cap = Math.max(4, 2 * n), first = (o) => v("first", "adresa", { to: "h", borrow: true, ...o }), heap = (o) => [block("h", n, n, o)];
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: ["pub fn run(n: usize) -> i32 {"], say: "Prazan okvir." },
        { stack: [run(vec(n, n, "h", { state: "active" }))], heap: heap(), count: [1, 0], hl: ["collect();"], say: `${code("collect")} traži tačno ${code(n)} mesta, pa je niz odmah pun.` },
        { stack: [run(vec(n, n, "h"), first({ state: "active" }))], heap: heap({ on: { 0: "active" } }), count: [1, 0], hl: ["let first = &v[0];"], say: `${code("first")} je adresa prvog broja, pravo na heap. Ne vodi preko ${code("v")}.` },
        { stack: [run(vec(n, n, "h", { state: "compare" }), first())], heap: heap({ on: { 0: "active" } }), count: [1, 0], error: ERR, hl: ["v.push(0);"], say: `Niz je pun. ${code("push")} bi morao da ga preseli, a ${code("first")} se čita i posle ovog reda.` },
        { stack: [run(vec(n + 1, cap, "n", { state: "active" }), first({ borrow: false, bad: true, state: "compare" }))], heap: [{ ...block("h", n, n), freed: true, state: "compare" }, { ...block("n", n, cap), cells: [...upto(n), 0] }], count: [2, 1], error: ERR, answer: "ne prevodi se: E0502", hl: ["*first"], say: `Da se prevede: ${code("v")} bi bio na novom mestu, a ${code("first")} bi čitao staro, već pušteno. Tu može da stoji bilo šta.` },
      ];
    },
    draw: (f) => LC.memory(f, 320),
  };

  LC.start({
    title: "Vec growth and reallocation", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Kako push seli pun niz na veće mesto, i zašto pogled na element ne sme da to dočeka.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj elemenata", size: 4 }],
      presets: [{ label: "Pet: jedno preseljenje", values: { n: "5" } }, { label: "Devet: dva preseljenja", values: { n: "9" } }, { label: "Tri: staje odmah", values: { n: "3" } }],
      parse({ n }) {
        if (!/^\s*[1-9]\s*$/.test(n)) throw new Error("Za prikaz: od 1 do 9 elemenata.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 9) }),
      valid: ({ n }, answer, { id }) => answer === { rast: String(movesFor(n)), unapred: "0", greska: "ne prevodi se: E0502" }[id],
    },
    scenes: [growing, reserved, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "push sme da promeni adresu",
      verdict: () => `<p>Iz toga slede i cena i pravilo. Cena: povremeno se prepisuje sve, pa mesto traži unapred kad znaš broj. Pravilo: dok neko gleda u niz, <code>push</code> nije dozvoljen.</p>
        <ul><li><b>Dužina</b> je koliko elemenata ima, a <b>kapacitet</b> koliko ih staje bez preseljenja.</li>
        <li><b>Niz se sam ne smanjuje.</b> <code>pop</code> i <code>clear</code> ostavljaju kapacitet; mesto vraća <code>shrink_to_fit</code>.</li></ul>`,
      article: [
        ["Isto važi i za String", `<p><code>String</code> je iznutra <code>Vec&lt;u8&gt;</code>. Koliko preseljenje košta kad se tekst sastavlja deo po deo, izmereno je na stranici <a href="../../rust_patterns/string_capacity/index.html">Reserve String capacity</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: opšte pravilo iza greške E0502.</li><li><a href="../../concepts/vec.html"><b>Vec</b></a> i <a href="../../concepts/with-capacity.html"><b>with_capacity</b></a>: kao pojmovi.</li><li><a href="../vec_reuse/index.html"><b>Reusing a Vec</b></a>: kako se jednom traženo mesto koristi ponovo.</li><li><a href="../vec_deque_ring/index.html"><b>VecDeque in memory</b></a>: red koji raste na obe strane.</li><li><a href="../allocator/index.html"><b>What the allocator does</b></a>: odakle stiže veći blok i gde ode stari.</li><li><a href="../vec_insert_remove/index.html"><b>Vec insert and remove</b></a>: ko se pomera kad blok ostane isti.</li><li><a href="../virtual_memory/index.html"><b>Virtual memory and pages</b></a>: zašto kapacitet koji se ne koristi ne mora da zauzme RAM.</li><li><a href="../string_building/index.html"><b>String building</b></a>: isti rast kad se tekst sastavlja, i kada plus ostane u istom bloku.</li><li><a href="../binary_heap_layout/index.html"><b>BinaryHeap in memory</b></a>: isti rast bloka, a stablo u njemu ostaje ispravno.</li><li><a href="../vec_shrink/index.html"><b>Shrinking a Vec</b></a>: obrnut smer: kako se mesto vraća i zašto sledeći <code>push</code> ume da ga opet traži.</li><li><a href="../borrow_end/index.html"><b>Where a borrow ends</b></a>: kada je <code>push</code> posle pogleda ipak dozvoljen.</li><li><a href="../zeroed_allocation/index.html"><b>Zeroed allocation</b></a>: <code>with_capacity</code> pa punjenje nulama, prema <code>vec![0; n]</code>.</li><li><a href="../peak_memory/index.html"><b>Peak memory</b></a>: dok se niz seli, stari i nov blok postoje zajedno.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#capacity-and-reallocation" target="_blank" rel="noopener">Capacity and reallocation</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#guarantees" target="_blank" rel="noopener">Guarantees</a> i <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>.</p>`],
      ],
    },
  });
})();
