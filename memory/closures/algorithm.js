// Closures: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const str = (name, t, cap, to, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const block = (t, o = {}) => ({ id: "h", title: "slova", cells: [...t], ...o });
  const own = (t, o) => str("s", t, t.length, "h", o);
  const START = "pub fn run(text: &str) -> ", FROM = "let s = String::from(text);";
  const H = 310, draw = (f) => LC.memory(f, H);
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const looking = {
    id: "gleda", tab: "1. Gleda", name: "Pamti pogled", file: "looking", title: "Zatvorenje pamti adresu promenljive", height: H,
    lead: "Zatvorenje (closure) je funkcija koja pamti nešto iz okoline. Ako to samo čita, pamti pogled: jednu adresu.",
    pro: "Pamćenje košta jednu adresu, bez kopije", con: "Ne sme da nadživi ono u šta gleda",
    article: [
      ["Od čega se sastoji", `<p>Prevodilac za svako zatvorenje napravi posebnu strukturu, čija su polja ono što je uhvaćeno. Ovde ima jedno polje, pogled na <code>s</code>, dakle 8 bajtova. Test <code>size_is_what_it_remembers</code> to proverava, a pokazuje i da zatvorenje koje ne pamti ništa zauzima 0.</p>`],
      ["Gde je kod zatvorenja", `<p>U samom programu, kao i kod svake funkcije. Na stack-u su samo podaci. Zato poziv ne ide kroz heap ni kroz pokazivač na funkciju.</p>`],
      ["Ko bira šta se pamti", `<p>Prevodilac, prema telu: ako se vrednost samo čita, uzme pogled; ako se menja, pogled za izmenu; ako se troši, preuzme je. Reč <code>move</code> to preskače i uvek preuzima.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, me = v("longer", "zatvorenje, s: adresa", { to: "run.s", borrow: true }), call = (k) => ({ name: "poziv longer", vars: [v("n", k, ON)] }), A = n > 3, B = n > 6;
      return [begin("Prazan okvir."),
        { stack: [run(own(t, ON))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `${code("s")} je vlasnik slova.` },
        { stack: [run(own(t), { ...me, ...ON })], heap: [block(t)], count: [1, 0], hl: ["let longer = |n: usize| s.len() > n;"], say: `Ovaj red ne računa ništa. Pravi samo malu strukturu na stack-u, u kojoj piše gde je ${code("s")}.` },
        { stack: [run(own(t), me), call(3)], heap: [block(t)], count: [1, 0], hl: ["let a = longer(3);"], say: `Tek poziv izvršava telo, u sopstvenom okviru. ${code("n")} stiže kao argument, a ${code("s")} preko zapamćene adrese.` },
        { stack: [run(own(t), me, v("a", A)), call(6)], heap: [block(t)], count: [1, 0], hl: ["let b = longer(6);"], say: `Prvi odgovor je ${code(A)}. Drugi poziv koristi isto zatvorenje, sa drugim brojem.` },
        { stack: [run(own(t, ON), me, v("a", A), v("b", B))], heap: [block(t)], count: [1, 0], hl: ['format!("{s} {a} {b}")'], say: `${code("s")} sme da se čita i dok zatvorenje postoji: to su dva pogleda, i nijedan ne menja.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: `${t} ${A} ${B}`, hl: ['format!("{s} {a} {b}")'], say: `Slova oslobađa ${code("s")}. Zatvorenje je imalo samo adresu, pa nema šta da oslobodi.` },
      ];
    },
    draw,
  };
  const changing = {
    id: "menja", tab: "2. Menja", name: "Pamti pogled za izmenu", file: "changing", number: true, title: "Zatvorenje menja tuđu promenljivu", height: H,
    lead: "Telo menja <code>total</code>, pa zatvorenje pamti <code>&amp;mut total</code>. Dok je u upotrebi, niko drugi ne može da priđe.",
    pro: "Izmena ostaje i posle zatvorenja", con: "Dok se koristi, promenljiva je zaključana",
    article: [
      ["Zašto i add mora da bude mut", `<p>Poziv menja stanje do koga zatvorenje drži pogled, pa Rust traži <code>let mut add</code>. Takvo zatvorenje je <code>FnMut</code>, a ono koje samo čita je <code>Fn</code>.</p>`],
      ["Dokle traje zaključavanje", `<p>Do poslednjeg poziva. Da je red <code>println!("{total}")</code> između dva poziva, dobila bi se greška E0502. Posle drugog poziva <code>total</code> je opet slobodno.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, me = (o) => v("add", "zatvorenje, total: adresa", { to: "run.total", borrow: true, ...o }), total = (k, o = { state: "dim" }) => v("total", k, o), call = (w) => ({ name: "poziv add", vars: [v("w", `„${w}“`, ON)] });
      return [begin("Prazan okvir. Ovde heap nije ni potreban."),
        { stack: [run(total(0, ON))], heap: [], count: [0, 0], hl: ["let mut total = 0;"], say: `Običan broj na stack-u.` },
        { stack: [run(total(0), me(ON))], heap: [], count: [0, 0], hl: ["let mut add = |w: &str| total += w.len();"], say: `Zatvorenje pamti gde je ${code("total")}, sa pravom izmene. Od ovog reda je ${code("total")} zaključano za sve ostale.` },
        { stack: [run(total(n), me()), call(t)], heap: [], count: [0, 0], hl: ["add(text);"], say: `Poziv preko adrese menja broj u okviru funkcije ${code("run")}. Sada je ${code(n)}.` },
        { stack: [run(total(n + 1), me()), call("!")], heap: [], count: [0, 0], hl: ['add("!");'], say: `Još jedan znak, ${code(n + 1)}. Stanje je ostalo između dva poziva, jer nije u zatvorenju nego u ${code("total")}.` },
        { stack: [run(total(n + 1, { state: "found" }))], heap: [], count: [0, 0], hl: ["add(\"!\");"], say: `Ovo je bila poslednja upotreba zatvorenja, pa je ${code("total")} opet slobodno.` },
        { stack: [], heap: [], count: [0, 0], answer: String(n + 1), hl: [START], say: `Vraća se broj. Ništa nije traženo na heap-u, pa nema ni šta da se oslobodi.` },
      ];
    },
    draw,
  };
  const MAKE = "fn make(text: &str) -> impl Fn() -> usize {";
  const owning = {
    id: "poseduje", tab: "3. move", name: "move: preuzima vrednost", file: "owning", number: true, title: "Zatvorenje kao vlasnik", height: 320,
    lead: "Sa <code>move</code> u zatvorenje ulazi ceo <code>String</code>. Zato sme da izađe iz funkcije u kojoj je napravljeno.",
    pro: "Ne zavisi od okvira u kome je nastalo", con: "Promenljiva iz koje je uzeto više ne važi",
    article: [
      ["Koliko je sada veliko", `<p>24 bajta: cela trojka adresa, dužina i kapacitet. Na slici je zbog mesta nacrtana samo adresa. Slova ostaju na heap-u, i nisu prepisana.</p>`],
      ["Kada treba move", `<ul><li>Kad zatvorenje vraćaš iz funkcije, kao ovde.</li><li>Kad ga šalješ u drugu nit; vidi <a href="../threads/index.html">Threads and Arc</a>.</li></ul><p>Kad ga samo prosleđuješ u <code>map</code> ili <code>filter</code> i potrošiš na licu mesta, najčešće ne treba.</p>`],
      ["move ne znači da se vrednost troši pri pozivu", `<p>Vrednost ulazi u zatvorenje kad se ono <b>pravi</b>. Poziv je samo čita, pa može da se pozove više puta, i i dalje je <code>Fn</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, me = (name, o) => v(name, "zatvorenje, s: ptr", { to: "h", ...o }), make = (...vars) => ({ name: "make", vars }), call = { name: "poziv size", vars: [v("rezultat", n, ON)] };
      return [begin("Prazan okvir funkcije <code>run</code>."),
        { stack: [run(), make(own(t, ON))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `Poziv ${code("make")} pravi drugi okvir, i u njemu ${code("s")}.` },
        { stack: [run(), make(v("s", "", { moved: true }), me("rezultat", ON))], heap: [block(t)], count: [1, 0], hl: ["move || s.len()"], say: `Zatvorenje preuzima ${code("s")}. Vlasnik slova je sada ono.` },
        { stack: [run(me("size", ON))], heap: [block(t)], count: [1, 0], hl: ["let size = make(text);"], say: `Okvir ${code("make")} nestaje, a zatvorenje prelazi u ${code("run")}. Slova nisu ni takla: vlasnik ih je poneo sa sobom.` },
        { stack: [run(me("size")), call], heap: [block(t, { on: Array(n).fill("active") })], count: [1, 0], hl: ["let once = size();"], say: `Poziv čita dužinu, ${code(n)}.` },
        { stack: [run(me("size"), v("once", n)), call], heap: [block(t)], count: [1, 0], hl: ["once + size()"], say: `Može i drugi put, jer prvi poziv ništa nije potrošio.` },
        { stack: [], heap: [block(t, FREED)], count: [1, 1], answer: String(2 * n), hl: ["once + size()"], say: `Nestaje ${code("size")}, i kao vlasnik oslobađa slova. Zbir je ${code(2 * n)}.` },
      ];
    },
    draw: (f) => LC.memory(f, 320),
  };
  const ERR = "E0373: zatvorenje bi nadživelo promenljivu s";
  const wrong = {
    id: "greska", tab: "4. E0373", name: "Bez move", file: "escaping", fails: "E0373", title: "Pogled u okvir koji je nestao", height: 350,
    lead: "Ista funkcija kao u trećem programu, samo bez reči <code>move</code>. Zatvorenje tada pamti adresu promenljive koja odmah nestaje.",
    pro: "Greška se vidi pri prevođenju, a poruka predlaže popravku", con: "Telo izgleda isto, pa se razlika lako previdi",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0373]: closure may outlive the current function, but it borrows \`s\`</code>, uz predlog da se ispred doda <code>move</code>.</p>`],
      ["Ista greška bez zatvorenja", `<p>Ovo je isto što i vraćanje <code>&amp;s</code> iz funkcije, samo je pogled sakriven unutar zatvorenja. Taj slučaj je na stranici <a href="../borrowing/index.html#lokalna">Shared and exclusive borrows</a>.</p>`],
    ],
    frames({ text: t }) {
      const me = (name, to, o) => v(name, "zatvorenje, s: adresa", { to, borrow: true, ...o }), make = (...vars) => ({ name: "make", vars });
      return [begin("Prazan okvir funkcije <code>run</code>."),
        { stack: [run(), make(own(t, ON))], heap: [block(t)], count: [1, 0], hl: [FROM], say: `Za sada isto: ${code("s")} je u okviru ${code("make")}.` },
        { stack: [run(), make(own(t), me("rezultat", "make.s", BAD))], heap: [block(t)], count: [1, 0], error: ERR, hl: ["|| s.len()"], say: `Nema ${code("move")}, pa se pamti adresa promenljive ${code("s")}. Ona je u okviru koji upravo nestaje, i prevodilac tu staje.` },
        { stack: [run(me("size", "stari okvir.s", { bad: true, ...BAD })), { name: "stari okvir", gone: true, vars: [v("s", "", { moved: "nestalo" })] }], heap: [block(t, FREED)], count: [1, 1], error: ERR, hl: ["let size = make(text);"], say: `Da se prevede, ${code("size")} bi pokazivao u prazan deo stack-a, a slova bi već bila oslobođena.` },
        { stack: [run(me("size", "poziv size.mesto", { bad: true, ...BAD })), { name: "poziv size", vars: [v("mesto", "nešto drugo", ON)] }], heap: [block(t, FREED)], count: [1, 1], error: ERR, answer: "ne prevodi se: E0373", hl: ["    size()"], say: `Prvi sledeći poziv bi isti deo stack-a koristio za sebe, i dužina bi se čitala iz nasumičnih podataka.` },
      ];
    },
    draw: (f) => LC.memory(f, 350),
  };

  LC.start({
    title: "Closures", group: "Ownership", home: "memory/index.html", strict: true,
    summary: "Zatvorenje je mala struktura na stack-u. Šta pamti, ko je vlasnik toga, i zašto nekad treba move.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { gleda: `${t} ${t.length > 3} ${t.length > 6}`, menja: String(t.length + 1), poseduje: String(2 * t.length), greska: "ne prevodi se: E0373" }[id],
    },
    scenes: [looking, changing, owning, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Zatvorenje je struktura, a polja su ono što je uhvaćeno",
      verdict: () => `<p>Kad to imaš na umu, pravila su ista kao za svaku drugu strukturu: pogled ne sme da nadživi ono u šta gleda, a vlasnik oslobađa.</p>
        <ul><li><b>Bez <code>move</code></b>: pamti najmanje što mu telo dozvoljava, najčešće pogled.</li>
        <li><b>Sa <code>move</code></b>: preuzima sve što pominje, i može da ode bilo kuda.</li>
        <li><b><code>Fn</code>, <code>FnMut</code>, <code>FnOnce</code></b>: ne kažu šta pamti, nego šta radi pri pozivu: čita, menja ili troši.</li></ul>`,
      article: [
        ["Zašto dva ista zatvorenja nemaju isti tip", `<p>Svako dobija svoju strukturu, čak i kad je telo isto. Zato funkcija vraća <code>impl Fn()</code>, a kad ih treba više različitih u jednom nizu, idu u <code>Box&lt;dyn Fn()&gt;</code>. Tek tada zatvorenje završi na heap-u. O toj razlici je <a href="../../rust_patterns/dispatch/index.html">Enum, dyn or generics</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../fn_traits/index.html"><b>Fn, FnMut and FnOnce</b></a>: šta sam poziv radi sa ovom strukturom, i zašto se neko zatvorenje može pozvati samo jednom.</li><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: ista pravila, bez zatvorenja.</li><li><a href="../threads/index.html"><b>Threads and Arc</b></a>: zašto nit skoro uvek traži <code>move</code>.</li><li><a href="../../concepts/impl-fn.html"><b>impl Fn</b></a>: kao pojam.</li><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: zašto običan <code>fn</code> ne vidi tuđ okvir.</li><li><a href="../dangling_references/index.html"><b>Dangling references</b></a>: isti kvar bez zatvorenja, sa popravkama.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads</b></a>: ista greška E0373, kad zatvorenje ode u drugu nit.</li><li><a href="../../rust_patterns/closure_bounds/index.html"><b>Least demanding closure bound</b></a>: šta potpis funkcije dozvoljava zatvorenju koje menja ili predaje zapamćeno.</li><li><a href="../closure_captures/index.html"><b>Closures capture fields</b></a>: koje delove strukture zatvorenje uzme, i kada uzme celu.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch13-01-closures.html" target="_blank" rel="noopener">Closures</a>, <a href="https://doc.rust-lang.org/reference/types/closure.html" target="_blank" rel="noopener">Closure types</a>, <a href="https://doc.rust-lang.org/error_codes/E0373.html" target="_blank" rel="noopener">E0373</a>.</p>`],
      ],
    },
  });
})();
