// Struct layout and padding: memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  // Crtež memorije i ispod njega traka bajtova; visina zavisi od broja redova u traci.
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const START = "pub fn run(n: usize) -> usize {";
  const on = { t: "1", size: 1 }, id = { t: "id: 7", size: 8 }, lv = { t: "2", size: 1 }, now = (f) => ({ ...f, ...ON }), row = (...fields) => [{ name: "one: Item", fields }];
  const one = (value, size, o = {}) => v("one", value, { size, ...o }), DONE = "on, id, lv";
  const written = {
    id: "kako_pise", tab: "1. repr(C)", name: "Redom kako piše", file: "as_written", title: "Deset bajtova podataka, 24 bajta mesta", ...pic(170, 1),
    lead: "Polja ostaju redom kojim su napisana. <code>u64</code> sme da počne samo na mestu deljivom sa 8, pa ispred njega ostaje rupa.",
    pro: "Raspored je propisan, pa ga razume i kod u jeziku C", con: "Loš redosled polja se plaća praznim bajtovima",
    article: [
      ["Dva pravila", `<ol><li>Polje počinje na mestu deljivom njegovim poravnanjem. Za <code>u64</code> je to ovde 8, za <code>bool</code> i <code>u8</code> je 1.</li><li>Cela struktura ima poravnanje svog najzahtevnijeg polja, a veličina joj je deljiva tim brojem.</li></ol><p>Iz ta dva pravila izlaze svi prazni bajtovi na slici.</p>`],
      ["Čemu bajtovi na kraju", `<p>U nizu element počinje tamo gde se prethodni završi. Bez popune bi drugi <code>Item</code> počeo na mestu 17, pa bi njegov <code>id</code> bio na 25, što nije deljivo sa 8.</p>`],
      ["Čemu uopšte poravnanje", `<p>Procesor čita memoriju u komadima. Broj koji leži preko granice može da traži dva čitanja, a neki procesori to odbiju. Koliko to košta ovde nije mereno.</p>`],
      ["Prazni bajtovi nisu nule", `<p>Niko ih ne upisuje, pa u njima može da bude bilo šta. Zato se struktura ne sme slati kao niz bajtova ni porediti bajt po bajt bez brige o rupama.</p>`],
    ],
    frames({ n }) {
      const gap = { pad: 7 };
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run(one("on", 24, ON))], heap: [], count: [0, 0], bytes: row(now(on)), hl: ["on: true,"], say: `${code("on")} je prvi i zauzima jedan bajt, na mestu 0. ${code("true")} se čuva kao 1.` },
        { stack: [run(one("on, id", 24, ON))], heap: [], count: [0, 0], bytes: row(on, gap, now(id)), hl: ["id: 7,"], say: `Sledeće slobodno mesto je 1, ali ${code("id")} mora na mesto deljivo sa 8. Zato se preskače sedam bajtova, i on počinje na 8.` },
        { stack: [run(one(DONE, 24, ON))], heap: [], count: [0, 0], bytes: row(on, gap, id, now(lv)), hl: ["lv: 2,"], say: `${code("lv")} može bilo gde, pa staje odmah iza, na mesto 16. Zasad je zauzeto 17 bajtova.` },
        { stack: [run(one(DONE, 24))], heap: [], count: [0, 0], bytes: row(on, gap, id, lv, gap), hl: ["#[repr(C)]"], say: `Veličina mora da bude deljiva sa 8, pa se na kraj dodaje još sedam praznih. Od 24 bajta, 14 ne nosi ništa.` },
        { stack: [run(one(DONE, 24), v("size", 24, ON))], heap: [], count: [0, 0], bytes: row(on, gap, id, lv, gap), hl: ["let size = size_of_val(&one);"], say: `${code("size_of_val")} računa i prazne bajtove: 24.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: String(24 * n), hl: ["size * n"], say: `Za ${n} ovakvih u nizu treba ${code(24 * n)} bajtova.` },
      ];
    },
  };
  const sized = {
    id: "po_velicini", tab: "2. Veće polje prvo", name: "Najveće polje prvo", file: "by_size", title: "Ista polja, 16 bajtova", ...pic(170, 1),
    lead: "I dalje <code>repr(C)</code>, samo je <code>id</code> premešten na početak. Rupe u sredini više nema.",
    pro: "Trećina mesta manje, bez ikakve druge izmene", con: "Redosled se bira rukom i lako se pokvari kad se doda polje",
    article: [
      ["Pravilo iz prakse", `<p>Uz <code>repr(C)</code> ređaj polja od najvećeg poravnanja ka najmanjem. Tada se rupa može javiti samo na kraju.</p>`],
      ["Zašto ne deset", `<p>Podataka je 10 bajtova, ali veličina mora da bude deljiva sa 8. Najmanji takav broj je 16. Zato ovde ima mesta za još šest malih polja, a da struktura ne poraste.</p>`],
    ],
    frames({ n }) {
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run(one("id", 16, ON))], heap: [], count: [0, 0], bytes: row(now(id)), hl: ["id: 7,"], say: `Mesto 0 je deljivo sa 8, pa ${code("id")} staje bez preskakanja.` },
        { stack: [run(one("id, on", 16, ON))], heap: [], count: [0, 0], bytes: row(id, now(on)), hl: ["on: true,"], say: `${code("on")} sme na bilo koje mesto. Dobija prvo slobodno, 8.` },
        { stack: [run(one("id, on, lv", 16, ON))], heap: [], count: [0, 0], bytes: row(id, on, now(lv)), hl: ["lv: 2,"], say: `${code("lv")} odmah do njega, na 9. Između polja nema ničega praznog.` },
        { stack: [run(one("id, on, lv", 16), v("size", 16, ON))], heap: [], count: [0, 0], bytes: row(id, on, lv, { pad: 6 }), hl: ["let size = size_of_val(&one);"], say: `Na kraj ide popuna do broja deljivog sa 8. Ukupno 16, umesto 24.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: String(16 * n), hl: ["size * n"], say: `Za ${n}: ${code(16 * n)} bajtova, umesto ${24 * n}.` },
      ];
    },
  };
  const free = {
    id: "bez_repr", tab: "3. Bez repr", name: "Redosled bira Rust", file: "rust_order", title: "Prevodilac sam premesti polja", ...pic(220, 1),
    lead: "Isti zapis kao u prvom programu, sa <code>id</code> u sredini, ali bez <code>repr(C)</code>. Rust tada sme da promeni redosled polja u memoriji.",
    pro: "Nema razmišljanja o redosledu; polja se pišu kako je čitljivije", con: "Raspored nije obećan i može da se promeni sa novom verzijom prevodioca",
    article: [
      ["Šta je premešteno", `<p>U zapisu je redosled <code>on, id, lv</code>, a u memoriji, sa ovim prevodiocem, <code>id, lv, on</code>. To je izmereno u testu <code>offsets_chosen_by_this_compiler</code>, a ne pretpostavljeno. Zato <code>lv</code> stoji ispred <code>on</code>, iako je napisan posle njega.</p>`],
      ["Kada je repr(C) ipak potreban", `<p>Kad istu memoriju čita neko drugi: biblioteka u jeziku C, uređaj, ili fajl preslikan u memoriju. Za običan Rust kod ga ne stavljaj, jer samo sprečava prevodilac da uštedi.</p>`],
      ["Gde se ušteda vidi", `<p>Na jednoj vrednosti nigde. Na nizu od milion elemenata, 24 bajta po elementu je 24 MB, a 16 je 16 MB, i više elemenata staje u keš procesora.</p>`],
    ],
    frames({ n }) {
      const it = one(DONE, 16), bytes = row(id, lv, on, { pad: 6 }), vec = (o = {}) => v("all", `ptr, len ${n}, cap ${n}`, { to: "h", ...o }), block = (o = {}) => ({ id: "h", title: `${n} × 16 bajtova u nizu`, cells: Array(n).fill("16"), ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run({ ...it, ...ON })], heap: [], count: [0, 0], bytes: row(id), hl: ["id: 7,"], say: `Redosled u zapisu ne mora da bude i redosled u memoriji. Prevodilac je na mesto 0 stavio ${code("id")}, polje koje jedino mora na mesto deljivo sa 8.` },
        { stack: [run({ ...it, ...ON })], heap: [], count: [0, 0], bytes: row(id, now(lv), now(on), { pad: 6 }), hl: ["on: true,", "lv: 2,"], say: `Dva mala polja idu iza njega: ${code("lv")} na 8, ${code("on")} na 9. Dobili smo 16 bajtova bez ikakvog truda.` },
        { stack: [run(it, vec(ON))], heap: [block()], count: [1, 0], bytes, hl: ["let all = vec![one; n];"], say: `Niz od ${n}. Razmak između početaka susednih elemenata je tačno veličina, 16, pa je svaki ${code("id")} ispravno poravnat.` },
        { stack: [], heap: [block(FREED)], count: [1, 1], bytes: [], answer: String(16 * n), hl: ["size_of_val(&all[..])"], say: `Izmereno na samom nizu: ${code(16 * n)} bajtova.` },
      ];
    },
  };
  const ERR = "E0793: pozajmica polja koje nije poravnato";
  const packed = {
    id: "greska", tab: "4. E0793", name: "Bez praznih bajtova", file: "packed", fails: "E0793", title: "Zbijeno na deset bajtova", ...pic(250, 1),
    lead: "<code>repr(C, packed)</code> izbaci svu popunu. Ali <code>id</code> sada počinje na mestu 1, pa na njega ne sme da se napravi pozajmica.",
    pro: "Tačno onoliko bajtova koliko ima podataka", con: "Polja se ne smeju pozajmiti, pa otpada i dosta običnog koda",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0793]: reference to packed field is unaligned</code>. <code>&amp;u64</code> obećava da je adresa deljiva sa 8. Ko ga dobije, na to se oslanja, pa je neporavnata pozajmica neispravna i kad je niko ne pročita.</p>`],
      ["Kako se popravlja", `<p>Pročitaj vrednost umesto da je gledaš: <code>let id = one.id;</code>. Prevodilac zna da je polje zbijeno, pa za kopiju napravi ispravno čitanje.</p>`],
      ["Gde te iznenadi", `<p><code>println!("{}", one.id)</code> takođe pravi pozajmicu, pa daje istu grešku. Pomaže <code>{ one.id }</code> u vitičastim zagradama, koje napravi kopiju.</p>`],
    ],
    frames() {
      const all = one(DONE, 10), bytes = (o = {}) => row(on, { ...id, ...o }, lv);
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run(one("on", 10, ON))], heap: [], count: [0, 0], bytes: row(now(on)), hl: ["on: true,"], say: `Počinje kao u prvom programu: ${code("on")} je na mestu 0.` },
        { stack: [run({ ...all, ...ON })], heap: [], count: [0, 0], bytes: bytes(), hl: ["#[repr(C, packed)]"], say: `Deset bajtova, bez ijedne rupe. Ovo je dozvoljeno, i ${code("size_of")} bi zaista vratio 10.` },
        { stack: [run({ ...all, ...BAD }, v("look", "adresa", { to: "run.one", borrow: true, bad: true, ...BAD }))], heap: [], count: [0, 0], bytes: bytes(BAD), error: ERR, hl: ["let look = &one.id;"], say: `${code("id")} počinje na mestu 1, a ${code("&u64")} mora da pokazuje na mesto deljivo sa 8. Prevodilac staje ovde.` },
        { stack: [run({ ...all, ...BAD }, v("look", "ne sme da postoji", BAD))], heap: [], count: [0, 0], bytes: bytes(BAD), error: ERR, answer: "ne prevodi se: E0793", hl: ["n * (*look as usize)"], say: `Da je dozvoljeno, svaki dalji kod bi verovao da je adresa poravnata. Kopija, ${code("let id = one.id;")}, prolazi.` },
      ];
    },
  };

  LC.start({
    title: "Struct layout and padding", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Gde stoji koje polje, odakle prazni bajtovi između njih, i zašto isti podaci zauzimaju 24, 16 ili 10 bajtova.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "koliko komada", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Jedan", values: { n: "1" } }, { label: "Šest", values: { n: "6" } }],
      parse({ n }) {
        if (!/^[1-8]$/.test(n.trim())) throw new Error("Broj od 1 do 8.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 8) }),
      valid: ({ n }, answer, { id: scene }) => answer === { kako_pise: String(24 * n), po_velicini: String(16 * n), bez_repr: String(16 * n), greska: "ne prevodi se: E0793" }[scene],
    },
    scenes: [written, sized, free, packed],
    compare: {
      tab: "Pravila", verdictTitle: "Ista tri polja, četiri rasporeda",
      verdict: () => `<table><thead><tr><th>oblik</th><th>bajtova</th><th>praznih</th><th>raspored je obećan</th></tr></thead><tbody>
        <tr><td><code>repr(C)</code>, <code>on, id, lv</code></td><td>24</td><td>14</td><td>da</td></tr>
        <tr><td><code>repr(C)</code>, <code>id, on, lv</code></td><td>16</td><td>6</td><td>da</td></tr>
        <tr><td>bez <code>repr</code></td><td>16</td><td>6</td><td>ne</td></tr>
        <tr><td><code>repr(C, packed)</code></td><td>10</td><td>0</td><td>da</td></tr></tbody></table>
        <p>Za običan Rust kod ne piši ništa: prevodilac polja poređa dobro. <code>repr(C)</code> stavi kad memoriju čita neko van Rusta, i tada sam pazi na redosled.</p>`,
      article: [
        ["Kako da proveriš svoj tip", `<p><code>std::mem::size_of::&lt;T&gt;()</code>, <code>align_of::&lt;T&gt;()</code> i <code>offset_of!(T, polje)</code>. Sva mesta sa ovih slika su tako proverena, u <code>src/lib.rs</code>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../zero_sized/index.html"><b>Zero-sized types</b></a>: vrednosti koje ne zauzimaju ni jedan bajt.</li><li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: isto pitanje kad tip ima više varijanti.</li><li><a href="../vec_growth/index.html"><b>Vec growth</b></a>: kako elementi stoje jedan do drugog.</li><li><a href="../generics/index.html"><b>Generics and monomorphization</b></a>: ista struktura za <code>u8</code> i za <code>u64</code> ima dva rasporeda.</li><li><a href="../struct_of_arrays/index.html"><b>Array of structs, struct of arrays</b></a>: kako se izbegne prazno mesto u svakom zapisu niza.</li><li><a href="../alignment/index.html"><b>Alignment</b></a>: zašto polje uopšte mora na mesto deljivo sa 8, i šta se desi kad se to prekrši.</li><li><a href="../packed_transparent/index.html"><b>repr(packed) and repr(transparent)</b></a>: zbijeni zapisi u nizu, pogled koji se ne vidi, i omotač istog rasporeda.</li><li><a href="../false_sharing/index.html"><b>False sharing</b></a>: kad se praznina između polja dodaje namerno.</li><li><a href="../../rust_patterns/const_assert/index.html"><b>Compile-time assertions</b></a>: kako veličinu strukture zaključati, da je nova polja ne promene neprimećeno.</li><li><a href="../bit_flags/index.html"><b>Flags in one byte</b></a>: osam <code>bool</code> polja sabijeno u jedan bajt, i zašto se zapis zbog popune ponekad ne smanji.</li><li><a href="../index_links/index.html"><b>Indices instead of pointers</b></a>: čvor od 24 bajta padne na 12 kad veze više ne traže poravnanje 8.</li><li><a href="../future_size/index.html"><b>Future size</b></a>: struktura čija polja bira prevodilac, iz tela funkcije.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/type-layout.html" target="_blank" rel="noopener">Type layout</a> u Rust Reference i <a href="https://doc.rust-lang.org/std/mem/macro.offset_of.html" target="_blank" rel="noopener">offset_of!</a>.</p>`],
      ],
    },
  });
})();
