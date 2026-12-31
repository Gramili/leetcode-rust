// Box and linked nodes: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const { mark } = LC;
  const H = 300, draw = (f) => LC.memory(f, H), START = "pub fn run(values: &[i32]) -> i32 {";
  const opt = (name, i, o = {}) => (i < 0 ? v(name, "None", o) : v(name, "Some(adresa)", { to: `n${i}`, ...o }));
  /** Čvor `i` drži prethodno napravljen čvor, `i - 1`. */
  const node = (vals, i, o = {}) => ({ id: `n${i}`, title: "čvor, 16 bajtova", text: `val ${vals[i]}, next ${i && !o.cut ? "Some(adresa)" : "None"}`, ...(i && !o.cut ? { to: `n${i - 1}` } : {}), ...o });
  const nodes = (vals, n, f = () => ({})) => Array.from({ length: n }, (_, i) => node(vals, i, f(i)));
  const building = {
    id: "gradnja", tab: "1. Pravljenje lanca", name: "Pravljenje lanca", file: "building", title: "Nov čvor preuzima ceo stari lanac", height: H,
    lead: "Na stack-u je samo <code>head</code>. Svaki čvor je posebno traženo mesto na heap-u, i vlasnik je sledećeg.",
    pro: "Dodavanje na početak ne pomera nijedan čvor", con: "Svaki čvor je posebno traženje memorije, i skok pri čitanju",
    article: [
      ["Čemu služi take", `<p><code>head</code> je vlasnik lanca, a nov čvor treba da ga preuzme. <code>take()</code> iznese vrednost i ostavi <code>None</code>, pa u svakom trenutku postoji tačno jedan vlasnik. O tom potezu je <a href="../../rust_patterns/take_replace/index.html">Take and replace</a>.</p>`],
      ["Zašto je lanac okrenut", `<p>Čvorovi se dodaju na početak, pa je poslednji dodat prvi u lancu. Zbir od toga ne zavisi.</p>`],
      ["Pojednostavljenje na slici", `<p><code>node</code> je tipa <code>&amp;Box&lt;Node&gt;</code>: pogled na adresu čvora, a ne na sam čvor. Strelica je nacrtana pravo do čvora, jer se polja tako i čitaju. <code>at</code> nije nacrtan.</p>`],
      ["None ne zauzima dodatno mesto", `<p><code>Option&lt;Box&lt;Node&gt;&gt;</code> je 8 bajtova, isto kao i sam <code>Box</code>. Adresa 0 ne može da postoji, pa znači <code>None</code>. Zato je čvor 16 bajtova, što proverava test <code>sizes</code>.</p>`],
    ],
    frames({ values: a }) {
      const n = a.length, f = [{ stack: [run(v("head", "None", { state: "active" }))], heap: [], count: [0, 0], hl: ["let mut head = None;"], say: "Prazan lanac je <code>None</code>: na heap-u nema ničega." }];
      a.forEach((x, i) => {
        if (i) f.push({ stack: [run(v("head", "None"), opt("next", i - 1, { state: "active" }))], heap: nodes(a, i), count: [i, 0], hl: ["let next = head.take();"], say: i === 1 ? `Stari lanac se iznosi iz ${code("head")}, gde ostaje ${code("None")}. Čvorovi se ne pomeraju, menja se samo ko ih drži.` : `Ceo lanac opet prelazi u ${code("next")}, jednom prepisanom adresom.` });
        f.push({ stack: [run(opt("head", i, { state: "active" }))], heap: nodes(a, i + 1, (k) => (k === i ? { state: "active" } : {})), count: [i + 1, 0], hl: ["head = Some(Box::new(Node { val, next }));"], say: i ? `Nov čvor sa ${code(x)} preuzima stari lanac, a ${code("head")} preuzima nov čvor.` : `${code("Box::new")} traži mesto na heap-u za čvor sa ${code(x)}. Na stack-u ostaje adresa.` });
      });
      let sum = 0;
      for (let i = n - 1; i >= 0; i--) { sum += a[i]; f.push({ stack: [run(opt("head", n - 1), v("sum", sum), v("node", "adresa", { to: `n${i}`, borrow: true, state: "active" }))], heap: nodes(a, n, (k) => (k === i ? { state: "found" } : {})), count: [n, 0], hl: ["sum += node.val;"], say: i === n - 1 ? `Čitanje ide preko pogleda, pa lanac ostaje ceo. Prvi je čvor sa ${code(a[i])}.` : `Adresa iz prethodnog čvora vodi do sledećeg: ${code(a[i])}, zbir je ${code(sum)}.` }); }
      f.push({ stack: [], heap: nodes(a, n, () => ({ freed: true, to: null })), count: [n, n], answer: String(sum), hl: [START], say: `${code("head")} nestaje, sa njim prvi čvor, sa prvim drugi, i tako do kraja. To ide <b>rekurzivno</b>, pa veoma dug lanac može da prepuni stack.` });
      return f;
    },
    draw,
  };
  const popping = {
    id: "skidanje", tab: "2. Skidanje čvorova", name: "Skidanje čvorova", file: "popping", title: "Jedan po jedan, bez rekurzije", height: H,
    lead: "Vlasništvo nad čvorom prelazi u petlju, ostatak lanca se vraća u <code>head</code>, a čvor nestaje na kraju prolaza.",
    pro: "Svaki čvor se pušta posebno, pa dužina lanca nije važna", con: "Lanac se pri tome potroši",
    article: [
      ["Zašto ovo ne puni stack", `<p>Kad čvor nestane, njegov <code>next</code> je već <code>None</code>, pa nema dalje čega da se pusti. Isti oblik se piše u sopstvenom <code>Drop</code> za dugačke liste; vidi <a href="../../concepts/drop.html">Drop</a>.</p>`],
      ["Ko je vlasnik u kom trenutku", `<p><code>while let Some(mut node) = head</code> premesti čvor iz <code>head</code> u <code>node</code>. Na trenutak je <code>head</code> prazna promenljiva, i prevodilac traži da se napuni pre sledećeg prolaza. To radi red sa <code>take()</code>.</p>`],
    ],
    frames({ values: a }) {
      const n = a.length, f = [{ stack: [run(opt("head", n - 1, { state: "active" }), v("last", 0))], heap: nodes(a, n), count: [n, 0], hl: ["let mut last = 0;"], say: `Lanac je napravljen kao u prvom programu. Čvorova: ${code(n)}.` }];
      for (let i = n - 1; i >= 0; i--) {
        const gone = (k) => (k > i ? { freed: true, to: null } : {});
        f.push({ stack: [run(v("head", "", { moved: true }), v("last", a[i]), v("node", "adresa", { to: `n${i}`, state: "active" }))], heap: nodes(a, n, (k) => (k === i ? { state: "active" } : gone(k))), count: [n, n - 1 - i], hl: ["last = node.val;"], say: `Čvor sa ${code(a[i])} sada pripada promenljivoj ${code("node")}.` });
        f.push({ stack: [run(opt("head", i - 1, { state: "active" }), v("last", a[i]), v("node", "adresa", { to: `n${i}` }))], heap: nodes(a, n, (k) => (k === i ? { cut: true, to: null, state: "compare" } : gone(k))), count: [n, n - 1 - i], hl: ["head = node.next.take();"], say: i ? `Ostatak lanca se vraća u ${code("head")}. Čvor je sada sam, i pušta se na kraju prolaza.` : `Ostatka nema, pa je ${code("head")} sada ${code("None")}, i petlja se završava.` });
      }
      f.push({ stack: [], heap: nodes(a, n, () => ({ freed: true, to: null })), count: [n, n], answer: String(a[0]), hl: [START], say: `Poslednji skinut je onaj koji je prvi dodat, ${code(a[0])}. Pušteno je čvorova: ${code(n)}, svaki u svom prolazu.` });
      return f;
    },
    draw,
  };
  const ERR = "E0072: tip Node bi bio beskonačno velik";
  const endless = {
    id: "greska", tab: "3. E0072", name: "Čvor bez Box", file: "without_box", fails: "E0072", title: "Kutija u kutiji u kutiji", height: 300,
    lead: "Bez <code>Box</code>-a bi sledeći čvor morao da stane <b>u</b> prethodni. Prevodilac tada ne može da izračuna veličinu.",
    pro: "Greška je na samom tipu, pre prve upotrebe", con: "Veza mora da ide kroz pokazivač",
    article: [
      ["Zašto Box pomaže", `<p>Adresa je uvek 8 bajtova, ma na šta pokazivala. Čvor je tada <code>val</code> i jedna adresa: 16 bajtova sa poravnanjem. Isto rade i <code>Rc</code>, <code>&amp;</code> i <code>Vec</code>.</p>`],
      ["Šta prevodilac kaže", `<p><code>error[E0072]: recursive type \`Node\` has infinite size</code>, i sam predloži <code>Box</code>.</p>`],
    ],
    frames({ values: a }) {
      const f = [1, 2, 3, 4].map((n) => ({ n, hl: n === 1 ? ["pub val: i32,"] : ["pub next: Option<Node>,"], say: n === 1 ? `Koliko mesta treba za čvor? Za ${code("val")} 4 bajta, i još koliko treba za ${code("next")}.` : n === 2 ? `U ${code("next")} treba da stane ceo još jedan čvor, sa svojim ${code("val")} i svojim ${code("next")}.` : n === 3 ? `A u njemu još jedan. Veličina je „4 i još jedan čvor“, i tako na svakom nivou.` : `Nema nivoa na kome se staje. I ako je vrednost uvek ${code("None")}, mesto mora da se predvidi unapred.` }));
      f.push({ n: 4, error: true, answer: "ne prevodi se: E0072", hl: ["pub next: Option<Node>,"], say: `Prevodilac odbija sam tip. Sa ${code("Option<Box<Node>>")} unutra stoji samo adresa, pa je čvor 16 bajtova. Na slici bi bila jedna kutija i strelica. Ulaz ${code(a.join(", "))} nije ni stigao na red.` });
      return f;
    },
    draw(f) {
      const m = [];
      for (let i = 0; i < f.n; i++) m.push(mark.cell(`k${i}`, 20 + i * 130, 20 + i * 24, 720 - i * 140, 200 - i * 48, "", { state: i === f.n - 1 ? (f.error ? "compare" : "active") : "idle" }), mark.text(`t${i}`, 32 + i * 130, 44 + i * 24, `Node: val`, { size: 14, cls: "strong" }), mark.text(`u${i}`, 32 + i * 130, 64 + i * 24, i < f.n - 1 ? "next =" : "next = ?", { size: 14 }));
      if (f.error) m.push(mark.cell("er", 20, 240, 720, 34, ERR, { size: 14, state: "compare" }));
      return m;
    },
  };

  LC.start({
    title: "Box and linked nodes", group: "Smart pointers", home: "memory/index.html", strict: true,
    summary: "Lanac čvorova na heap-u: ko koga drži, kako se skida čvor po čvor, i zašto bez Box-a tip nema veličinu.",
    main: { param: "values", number: true, arg: ({ values }) => ({ name: "values", kind: "slice", length: values.length, lit: `[${values.join(", ")}]`, shown: `[${values.join(", ")}]`, value: `[${values.join(", ")}]` }) },
    input: {
      fields: [{ id: "values", label: "vrednosti", size: 10 }],
      presets: [{ label: "Tri čvora", values: { values: "3, 7, 5" } }, { label: "Dva čvora", values: { values: "1, 2" } }, { label: "Jedan čvor", values: { values: "9" } }],
      parse({ values }) {
        const a = values.split(",").map((t) => t.trim()).filter(Boolean);
        if (!a.length || a.length > 4 || !a.every((t) => /^\d{1,2}$/.test(t))) throw new Error("Od 1 do 4 broja, od 0 do 99, odvojena zarezom.");
        return { values: a.map(Number) };
      },
      random: (rnd) => ({ values: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => Math.floor(rnd() * 100)) }),
      valid: ({ values }, answer, { id }) => answer === { gradnja: String(values.reduce((a, b) => a + b)), skidanje: String(values[0]), greska: "ne prevodi se: E0072" }[id],
    },
    scenes: [building, popping, endless],
    compare: {
      tab: "Pravila", verdictTitle: "Box je vlasnik jedne vrednosti na heap-u",
      verdict: () => `<p>Na stack-u je samo adresa, a kad ona nestane, nestaje i vrednost. Od <code>Vec</code>-a ga razlikuje to što drži tačno jednu vrednost i nikad je ne seli.</p>
        <ul><li><b>Treba ti</b> kad tip sadrži samog sebe, kad veličina nije poznata (<code>Box&lt;dyn Trait&gt;</code>), ili kad je vrednost velika, a često se premešta.</li>
        <li><b>Ne treba ti</b> samo zato što je struktura „veća“. Svaki <code>Box</code> je posebno traženje memorije i skok pri čitanju.</li></ul>`,
      article: [
        ["A u stvarnom programu", `<p>Povezanu listu retko treba praviti: <code>Vec</code> i <code>VecDeque</code> drže elemente zajedno i skoro uvek su bolji. Ovde služi da se vidi vlasništvo. Za stabla i grafove pogledaj <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>, gde je to i izmereno.</p>`],
        ["Povezane stranice", `<ul><li><a href="../raw_pointers/index.html"><b>Raw pointers</b></a>: kako <code>Box</code> preda vlasništvo običnoj adresi, i kako se ono vraća.</li><li><a href="../rc_counts/index.html"><b>Rc, cycles and Weak</b></a>: kad čvor ima više vlasnika.</li><li><a href="../../problems/leetcode_0206_reverse_linked_list/index.html"><b>Zadatak 206</b></a>: obrtanje lanca, sa istim potezima.</li><li><a href="../../concepts/option-box.html"><b>Option&lt;Box&gt;</b></a>: kao pojam.</li><li><a href="../linked_list_layout/index.html"><b>LinkedList in memory</b></a>: gotova lista iz biblioteke, sa vezama na obe strane, i izmereno prema <code>Vec</code>-u.</li><li><a href="../binary_heap_layout/index.html"><b>BinaryHeap in memory</b></a>: stablo bez ijedne adrese: deca se nalaze računom.</li><li><a href="../index_links/index.html"><b>Indices instead of pointers</b></a>: isti čvorovi u jednom nizu, sa vezom od 4 bajta umesto adrese.</li><li><a href="../future_size/index.html"><b>Future size</b></a>: ista beskonačna veličina kod <code>async</code> funkcije koja čeka samu sebe, i isti lek.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/book/ch15-01-box.html" target="_blank" rel="noopener">Using Box&lt;T&gt;</a>, <a href="https://doc.rust-lang.org/std/boxed/index.html" target="_blank" rel="noopener">std::boxed</a> i <a href="https://doc.rust-lang.org/error_codes/E0072.html" target="_blank" rel="noopener">E0072</a>.</p>`],
      ],
    },
  });
})();
