// Box<dyn Trait>: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: u64) -> u64 {";
  const SQ = (o = {}) => ({ id: "vt_sq", static: true, title: "tabela metoda za Square", text: "veličina 8, Square::area", ...o });
  const RC = (o = {}) => ({ id: "vt_rc", static: true, title: "tabela metoda za Rect", text: "veličina 16, Rect::area", ...o });
  const fat = (name, to, vt, o = {}) => v(name, "adresa, metode", { to, vt, size: 16, ...o });
  const square = (n, o = {}) => ({ id: "sq", title: "Square", text: `side: ${n}`, ...o }), rect = (n, o = {}) => ({ id: "rc", title: "Rect", text: `a: ${n}, b: 2`, ...o });
  const call = (name, to) => ({ name, vars: [v("self", "adresa", { to, borrow: true, ...ON })] });
  const boxed = {
    id: "kutija", tab: "1. Box<dyn Area>", name: "Jedan Box", file: "boxed", title: "Pokazivač od dva dela", height: 270,
    lead: "Običan <code>Box&lt;Square&gt;</code> je jedna adresa. Kad tip postane <code>Box&lt;dyn Area&gt;</code>, uz nju ide i druga: adresa tabele sa metodama.",
    pro: "Promenljiva može da drži bilo koji tip koji ima Area", con: "Poziv ide kroz tabelu, pa prevodilac najčešće ne zna koju funkciju da ugradi",
    article: [
      ["Šta piše u tabeli", `<p>Za svaki par „tip i trait“ prevodilac napravi jednu tabelu: kako se vrednost uništava, kolika je, kako je poravnata, i adresa svake metode. Na slici su samo veličina i <code>area</code>. Tabela je deo programa, pa ne traži memoriju na heap-u.</p>`],
      ["Zašto tabela nije uz podatak", `<p>U jeziku C++ adresa tabele stoji u samom objektu. U Rustu je u pokazivaču, pa <code>Square</code> ostaje običnih 8 bajtova i kad ga niko ne koristi kroz <code>dyn</code>. Cena je pokazivač od 16 bajtova umesto 8; to proverava test <code>a_trait_object_is_two_addresses</code>.</p>`],
      ["Kada pretvaranje nastaje", `<p>Samo od sebe, kad se od <code>Box&lt;Square&gt;</code> traži <code>Box&lt;dyn Area&gt;</code>. Ništa se ne kopira niti premešta na heap-u; pokazivaču se samo doda drugi deo. Nazad ne može tako lako, jer tip više nije poznat.</p>`],
    ],
    frames({ n }) {
      return [
        { stack: [run()], heap: [SQ()], count: [0, 0], hl: [START], say: `Prazan okvir. Tabela metoda već postoji: napravio ju je prevodilac, i stoji u programu dok god on radi.` },
        { stack: [run(v("shape", "adresa", { to: "sq", ...ON }))], heap: [SQ(), square(n, ON)], count: [1, 0], hl: ["Box::new(Square { side: n })"], say: `${code("Square")} ide na heap. Dok je tip poznat, dovoljna je jedna adresa: prevodilac i sam zna koja je ${code("area")} njegova.` },
        { stack: [run(fat("shape", "sq", "vt_sq", ON))], heap: [SQ(ON), square(n)], count: [1, 0], hl: ["let shape: Box<dyn Area> ="], say: `Traženi tip je ${code("Box<dyn Area>")}. Ime ${code("Square")} se iz tipa gubi, pa pokazivač dobija drugi deo, adresu tabele. Podatak na heap-u je isti.` },
        { stack: [run(fat("shape", "sq", "vt_sq"))], heap: [SQ(ON), square(n)], count: [1, 0], hl: ["shape.area()"], say: `Poziv metode. Prvo se iz tabele pročita adresa funkcije ${code("area")}.` },
        { stack: [run(fat("shape", "sq", "vt_sq")), call("Square::area", "sq")], heap: [SQ(), square(n, ON)], count: [1, 0], hl: ["self.side * self.side"], say: `Tek onda se funkcija pozove, a prvi deo pokazivača joj se preda kao ${code("self")}. Unutra je tip opet poznat: ${n} · ${n} = ${n * n}.` },
        { stack: [], heap: [SQ(), square(n, FREED)], count: [1, 1], answer: String(n * n), hl: [START], say: `${code("shape")} nestaje. Koliko bajtova da oslobodi, takođe je pročitano iz tabele. Tabela ostaje.` },
      ];
    },
    draw: (f) => LC.memory(f, 270),
  };
  const mixed = {
    id: "razni", tab: "2. Različiti u istom Vec-u", name: "Vec različitih oblika", file: "mixed", title: "Isti red, svaki put druga funkcija", height: 400,
    lead: "U <code>Vec</code> staju samo vrednosti iste veličine. <code>Square</code> ima 8 bajtova a <code>Rect</code> 16, ali su njihovi <code>Box&lt;dyn Area&gt;</code> jednaki.",
    pro: "Jedan spisak za tipove koji se razlikuju", con: "Svaki element je posebna alokacija",
    article: [
      ["Zašto ne Vec&lt;dyn Area&gt;", `<p>Element na mestu <code>i</code> se nalazi množenjem: <code>i</code> puta veličina elementa. Ako veličina nije ista, računa nema. Zato u nizu stoje pokazivači, svaki po 16 bajtova.</p>`],
      ["Dve tabele, ma koliko elemenata", `<p>Sto kvadrata deli istu tabelu. Broj tabela zavisi od broja tipova, a ne od broja vrednosti.</p>`],
      ["Druga mogućnost", `<p>Kad su svi oblici poznati unapred, <code>enum Shape { Square, Rect }</code> radi isto bez pokazivača i bez heap-a. Poređenje sva tri pristupa je na stranici <a href="../../rust_patterns/dispatch/index.html">Enum, dyn and generics</a>.</p>`],
    ],
    frames({ n }) {
      const arr = (at, o = {}) => ({ id: "arr", title: "elementi: 2 × 16 bajtova", cells: ["●", "●", "●", "●"], text: "adresa i metode, pa opet isto", to: ["sq", "rc", "vt_sq", "vt_rc"], weak: ["vt_sq", "vt_rc"], on: at === undefined ? {} : { [2 * at]: "active", [2 * at + 1]: "active" }, ...o });
      const shapes = v("shapes", "ptr, len 2, cap 2", { to: "arr" }), total = (t, o = {}) => v("total", t, o), s = v("s", "adresa", { to: "arr", borrow: true }), all = [square(n), rect(n)];
      return [
        { stack: [run()], heap: [SQ(), RC()], count: [0, 0], hl: [START], say: `Prazan okvir. Dva tipa imaju ${code("Area")}, pa u programu stoje dve tabele.` },
        { stack: [run({ ...shapes, ...ON })], heap: [SQ(), RC(), arr(), ...all], count: [3, 0], hl: ["let shapes: Vec<Box<dyn Area>> ="], say: `Tri alokacije: niz pokazivača i po jedna za svaki oblik. Puna strelica iz niza vodi do podatka, isprekidana do njegove tabele.` },
        { stack: [run(shapes, total(0), s), call("Square::area", "sq")], heap: [SQ(ON), RC(), arr(0), ...all], count: [3, 0], hl: ["total += s.area();", "self.side * self.side"], say: `Prvi element. Drugi deo njegovog pokazivača vodi do tabele za ${code("Square")}, pa se poziva ta funkcija.` },
        { stack: [run(shapes, total(n * n, ON), s)], heap: [SQ(), RC(), arr(0), ...all], count: [3, 0], hl: ["total += s.area();"], say: `Zbir je ${code(n * n)}.` },
        { stack: [run(shapes, total(n * n), s), call("Rect::area", "rc")], heap: [SQ(), RC(ON), arr(1), ...all], count: [3, 0], hl: ["total += s.area();", "self.a * self.b"], say: `Isti red koda, ali tabela drugog elementa vodi do ${code("Rect::area")}. Odluka je pala sada, dok program radi.` },
        { stack: [run(shapes, total(n * n + 2 * n, ON), s)], heap: [SQ(), RC(), arr(1), ...all], count: [3, 0], hl: ["total += s.area();"], say: `${n} · 2 = ${2 * n}, pa je zbir ${code(n * n + 2 * n)}.` },
        { stack: [], heap: [SQ(), RC(), arr(undefined, FREED), square(n, FREED), rect(n, FREED)], count: [3, 3], answer: String(n * n + 2 * n), hl: [START], say: `${code("shapes")} nestaje, i sa njim sve tri alokacije. Koliko zauzima svaki oblik, piše u njegovoj tabeli.` },
      ];
    },
    draw: (f) => LC.memory(f, 400),
  };
  const viewed = {
    id: "pogled", tab: "3. &dyn Area", name: "Pogled", file: "viewed", title: "Dva dela, bez heap-a", height: 270,
    lead: "Drugi deo pokazivača nema veze sa <code>Box</code>-om. I obična pozajmica <code>&amp;dyn Area</code> ga ima, a podatak može da ostane na stack-u.",
    pro: "Nema alokacije", con: "Važi samo dok vlasnik postoji",
    article: [
      ["Kada uzeti koji", `<p>Funkcija koja samo koristi vrednost prima <code>&amp;dyn Area</code>. <code>Box&lt;dyn Area&gt;</code> treba kad vrednost mora da se čuva ili vrati, a tip se bira dok program radi.</p>`],
      ["Još jedan pokazivač od dva dela", `<p><code>&amp;str</code> i <code>&amp;[T]</code> su takođe 16 bajtova, ali je kod njih drugi deo dužina, a ne tabela. Vidi <a href="../string_slices/index.html">String slices</a>.</p>`],
    ],
    frames({ n }) {
      const own = v("square", `side: ${n}`);
      return [
        { stack: [run()], heap: [SQ()], count: [0, 0], hl: [START], say: "Prazan okvir i ista tabela kao u prvom programu." },
        { stack: [run({ ...own, ...ON })], heap: [SQ()], count: [0, 0], hl: ["let square = Square { side: n };"], say: `Ovaj put je ${code("Square")} na stack-u. U njemu je samo ${code("side")}; o tabeli ne zna ništa.` },
        { stack: [run(own, fat("shape", "run.square", "vt_sq", { borrow: true, ...ON }))], heap: [SQ()], count: [0, 0], hl: ["let shape: &dyn Area = &square;"], say: `Pozajmica od dva dela: gde je podatak i gde su njegove metode.` },
        { stack: [run(own, fat("shape", "run.square", "vt_sq", { borrow: true })), call("Square::area", "run.square")], heap: [SQ(ON)], count: [0, 0], hl: ["shape.area()", "self.side * self.side"], say: `Poziv je potpuno isti kao kroz ${code("Box")}. Za njega je svejedno gde je podatak.` },
        { stack: [], heap: [SQ()], count: [0, 0], answer: String(n * n), hl: [START], say: `Rezultat je ${code(n * n)}, a na heap-u nije traženo ništa.` },
      ];
    },
    draw: (f) => LC.memory(f, 270),
  };
  const ERR = "E0277: veličina za dyn Area nije poznata pri prevođenju";
  const byValue = {
    id: "greska", tab: "4. E0277", name: "dyn bez pokazivača", file: "by_value", fails: "E0277", title: "Koliko mesta da se ostavi?", height: 350,
    lead: "Parametar tipa <code>dyn Area</code>, bez <code>&amp;</code> i bez <code>Box</code>-a. Okvir funkcije mora da ima poznatu veličinu, a ovde je nema.",
    pro: "Nesporazum se otkrije pre pokretanja", con: "Poruka govori o Sized, a uzrok je pokazivač koji nedostaje",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0277]: the size for values of type \`(dyn Area + 'static)\` cannot be known at compilation time</code>. <code>dyn Area</code> je jedan tip, a vrednosti iza njega imaju 8, 16 ili koliko god bajtova.</p>`],
      ["Kako se popravlja", `<ul><li><code>shape: &amp;dyn Area</code>, kad je funkciji dovoljan pogled.</li><li><code>shape: Box&lt;dyn Area&gt;</code>, kad treba da je preuzme.</li><li><code>shape: impl Area</code>, kad je tip na mestu poziva poznat. Tada prevodilac pravi posebnu funkciju za svaki tip, i tabele nema. Ovde to ne pomaže, jer se oblik bira tek dok program radi.</li></ul>`],
    ],
    frames({ n }) {
      const big = n > 3, data = big ? rect : square, vt = big ? RC : SQ, name = big ? "Rect" : "Square", id = big ? "rc" : "sq", vid = big ? "vt_rc" : "vt_sq";
      return [
        { stack: [run()], heap: [SQ(), RC()], count: [0, 0], hl: [START], say: "Prazan okvir i dve tabele." },
        { stack: [run(fat("shape", id, vid, ON))], heap: [big ? SQ() : SQ(ON), big ? RC(ON) : RC(), data(n)], count: [1, 0], hl: ["let shape: Box<dyn Area> = if n > 3 {"], say: `${code("n")} je ${n}, pa je izabran ${code(name)}. Ovaj red je ispravan: pokazivač je isti za oba.` },
        { stack: [run(fat("shape", id, vid))], heap: [SQ(), RC(), data(n, ON)], count: [1, 0], hl: ["twice(*shape)"], say: `Zvezdica znači: ne pokazivač, nego ono na šta on pokazuje. Ovog puta je to ${big ? 16 : 8} bajtova.` },
        { stack: [run(fat("shape", id, vid)), { name: "twice", vars: [v("shape", "8 ili 16 bajtova?", BAD)] }], heap: [SQ(), RC(), data(n)], count: [1, 0], error: ERR, hl: ["fn twice(shape: dyn Area) -> u64 {"], say: `Poziv traži da sama vrednost pređe u okvir funkcije ${code("twice")}. Jedan prevod funkcije mora da odgovara svim oblicima, a mesto za parametar ne može da bude i 8 i 16 bajtova. Prevodilac staje ovde.` },
        { stack: [run(fat("shape", id, vid)), { name: "twice", vars: [v("shape", "nema veličinu", BAD)] }], heap: [SQ(BAD), RC(BAD), data(n)], count: [1, 0], error: ERR, answer: "ne prevodi se: E0277", hl: ["fn twice(shape: dyn Area) -> u64 {"], say: `Veličina piše u tabeli, ali se tabela čita tek dok program radi. Zato ${code("dyn")} uvek stoji iza pokazivača: ${code("&dyn Area")} ili ${code("Box<dyn Area>")}.` },
      ];
    },
    draw: (f) => LC.memory(f, 350),
  };

  const ok = ({ n }) => ({ kutija: n * n, razni: n * n + 2 * n, pogled: n * n });
  LC.start({
    title: "Box<dyn Trait>", group: "Smart pointers", home: "memory/index.html", strict: true,
    summary: "Pokazivač od dva dela: adresa podatka i adresa tabele metoda. Kako se nalazi prava funkcija kad tip nije poznat.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Pet", values: { n: "5" } }],
      parse({ n }) {
        if (!/^[1-9]$/.test(n.trim())) throw new Error("Broj od 1 do 9.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 9) }),
      valid: (input, answer, { id }) => answer === (id === "greska" ? "ne prevodi se: E0277" : String(ok(input)[id])),
    },
    scenes: [boxed, mixed, viewed, byValue],
    compare: {
      tab: "Pravila", verdictTitle: "Šta je u pokazivaču",
      verdict: () => `<table><thead><tr><th>tip</th><th>bajtova</th><th>delovi</th></tr></thead><tbody>
        <tr><td><code>Box&lt;Square&gt;</code>, <code>&amp;Square</code></td><td>8</td><td>adresa</td></tr>
        <tr><td><code>Box&lt;dyn Area&gt;</code>, <code>&amp;dyn Area</code></td><td>16</td><td>adresa i tabela metoda</td></tr>
        <tr><td><code>&amp;str</code>, <code>&amp;[T]</code></td><td>16</td><td>adresa i dužina</td></tr></tbody></table>
        <p>Veličine su za 64-bitni računar. <code>dyn</code> uzmi kad se tip zaista bira dok program radi. Kad je poznat pri prevođenju, dovoljno je <code>impl Area</code>.</p>`,
      article: [
        ["Koje metode mogu u tabelu", `<p>Samo one za koje jedan zapis važi za sve tipove. Metoda sa sopstvenim generičkim tipom, ili ona koja vraća <code>Self</code>, ne može; takav trait uz <code>dyn</code> daje E0038. Metoda se može izuzeti sa <code>where Self: Sized</code>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../../rust_patterns/dispatch/index.html"><b>Enum, dyn and generics</b></a>: koji pristup kada.</li><li><a href="../../patterns/strategy/index.html"><b>Strategy</b></a>: obrazac koji se često piše sa <code>dyn</code>.</li><li><a href="../closures/index.html"><b>Closures</b></a>: <code>Box&lt;dyn Fn&gt;</code> ima istu građu.</li><li><a href="../generics/index.html"><b>Generics and monomorphization</b></a>: posebna funkcija za svaki tip, bez tabele.</li><li><a href="../box_dyn_error/index.html"><b>Box&lt;dyn Error&gt;</b></a>: isti pokazivač od dva dela, napravljen upitnikom, i put nazad do tipa.</li><li><a href="../../rust_patterns/dyn_compatible/index.html"><b>Dyn-compatible trait</b></a>: koje metode ne mogu da dobiju red u tabeli, i kako trait da ipak ostane upotrebljiv.</li><li><a href="../../rust_patterns/return_impl_trait/index.html"><b>impl Trait instead of Box&lt;dyn Iterator&gt;</b></a>: kada kutija oko iteratora nije potrebna.</li><li><a href="../borrow_end/index.html"><b>Where a borrow ends</b></a>: zašto <code>Box&lt;dyn Trait&gt;</code> drži pogled do kraja bloka.</li><li><a href="../dynamically_sized/index.html"><b>Dynamically sized types</b></a>: <code>dyn Trait</code>, <code>[T]</code> i <code>str</code> kao ista vrsta tipa, i šta radi <code>?Sized</code>.</li><li><a href="../trait_upcasting/index.html"><b>Trait upcasting</b></a>: od <code>Box&lt;dyn Device&gt;</code> do <code>Box&lt;dyn Named&gt;</code>: isti blok, druga tabela.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/types/trait-object.html" target="_blank" rel="noopener">Trait objects</a> u Rust Reference, i <a href="https://doc.rust-lang.org/book/ch18-02-trait-objects.html" target="_blank" rel="noopener">poglavlje u knjizi</a>.</p>`],
      ],
    },
  });
})();
