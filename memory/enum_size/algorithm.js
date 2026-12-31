// Option and enum size: memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  // Crtež memorije i ispod njega traka bajtova; visina zavisi od broja redova u traci.
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const START = "pub fn run(n: u64) -> usize {";
  const row = (name, ...fields) => ({ name, fields }), tag = (t, size, o = {}) => ({ t, size, ...o });
  const number = {
    id: "broj", tab: "1. Option<u64>", name: "Option<u64>", file: "number", title: "Dvaput veći od samog broja", ...pic(170, 3),
    lead: "Za <code>None</code> treba nešto što se razlikuje od svakog broja. Pošto je svaki raspored bita u <code>u64</code> već neki broj, mora da se doda oznaka.",
    pro: "Nula i „nema vrednosti“ se ne mogu pomešati", con: "Oznaka od jednog bita zauzme još osam bajtova",
    article: [
      ["Zašto oznaka nije jedan bajt", `<p>Dovoljan bi bio jedan bit. Ali <code>u64</code> mora da počne na mestu deljivom sa 8, pa između njih ostaje sedam bajtova; vidi <a href="../struct_layout/index.html">Struct layout and padding</a>. Prevodilac je zato oznaku ovde raširio na celih osam.</p>`],
      ["Kada ovo smeta", `<p>U velikom nizu. <code>Vec&lt;Option&lt;u64&gt;&gt;</code> zauzima dvaput više od <code>Vec&lt;u64&gt;</code>. Ako nula nema smisla kao vrednost, <code>Option&lt;NonZeroU64&gt;</code> ima 8 bajtova, što proverava test <code>sizes_from_the_page</code>.</p>`],
      ["Zašto ne dogovoreni broj", `<p>Može i <code>u64::MAX</code> da znači „nema“, ali onda to niko ne proverava, pa se lako sabere kao običan broj. <code>Option</code> primorava da se oba slučaja obrade.</p>`],
    ],
    frames({ n }) {
      const plain = row("običan u64", tag(n, 8)), some = row(`Some(${n})`, tag("oznaka 1", 8), tag(n, 8)), none = row("None", tag("oznaka 0", 8), { pad: 8 }), pair = (o = {}) => v("pair", `[Some(${n}), None]`, { size: 32, ...o }), L = "let pair = [Some(n), None];";
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run()], heap: [], count: [0, 0], bytes: [plain], hl: ["n: u64"], say: `Sam broj zauzima osam bajtova. U njemu nema nijednog slobodnog bita kojim bi se reklo „ovde nema ničega“: čak je i nula ispravan broj.` },
        { stack: [run(pair(ON))], heap: [], count: [0, 0], bytes: [plain, { ...some, fields: [{ ...some.fields[0], ...ON }, some.fields[1]] }], hl: [L], say: `Zato ${code("Some")} ispred broja dobija oznaku. Broj mora na mesto deljivo sa 8, pa oznaka zauzme sve do njega.` },
        { stack: [run(pair())], heap: [], count: [0, 0], bytes: [plain, some, { ...none, fields: [{ ...none.fields[0], ...ON }, none.fields[1]] }], hl: [L], say: `${code("None")} ima istu veličinu, jer oba stoje u istom nizu. Mesto za broj ostaje, samo se ne koristi.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: "32", hl: ["size_of_val(&pair)"], say: `Dva puta po 16, dakle 32 bajta. Dva obična ${code("u64")} bi zauzela 16.` },
      ];
    },
  };
  const boxed = {
    id: "kutija", tab: "2. Option<Box<T>>", name: "Option<Box<u64>>", file: "boxed", title: "Iste veličine kao sam Box", ...pic(170, 3),
    lead: "<code>Box</code> nikad ne sadrži adresu nula. Ta neiskorišćena vrednost postaje <code>None</code>, pa dodatna oznaka nije potrebna.",
    pro: "Provera postoji, a mesta ne troši", con: "Važi samo za tipove koji imaju zabranjenu vrednost",
    article: [
      ["Ovo je obećano", `<p>Za <code>Option&lt;Box&lt;T&gt;&gt;</code>, <code>Option&lt;&amp;T&gt;</code> i <code>Option&lt;NonZeroU64&gt;</code> dokumentacija garantuje istu veličinu, za tip <code>T</code> poznate veličine. Za većinu drugih tipova ušteda postoji, ali nije obećana.</p>`],
      ["Umesto praznog pokazivača", `<p>U jezicima sa <code>null</code> svaki pokazivač može da bude prazan, i to se lako zaboravi. Ovde je u memoriji isto, adresa ili nula, ali se iz tipa vidi da može da nedostaje.</p>`],
      ["Gde se koristi", `<p>Svaka povezana lista i svako stablo u ovoj zbirci: <code>Option&lt;Box&lt;ListNode&gt;&gt;</code>. Vidi <a href="../box_list/index.html">Box and linked nodes</a>.</p>`],
    ],
    frames({ n }) {
      const plain = row("običan Box", tag("adresa", 8)), some = row("Some(Box)", tag("adresa", 8)), none = row("None", tag("nula", 8)), pair = (o = {}) => v("pair", "[Some(adresa), None]", { size: 16, to: "h", ...o }), h = { id: "h", title: "u64", cells: [String(n)] }, L = "let pair = [Some(Box::new(n)), None];", hot = (r) => ({ ...r, fields: r.fields.map((f) => ({ ...f, ...ON })) });
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run(v("privremeno", "adresa", { to: "h", ...ON }))], heap: [h], count: [1, 0], bytes: [plain], hl: ["Box::new(n)"], say: `Broj ide na heap, a ${code("Box")} je njegova adresa. Adresa nula ne pripada nijednoj vrednosti, i ${code("Box")} je nikad nema.` },
        { stack: [run(pair(ON))], heap: [h], count: [1, 0], bytes: [plain, hot(some)], hl: [L], say: `${code("Some")} je u memoriji potpuno isti kao sam ${code("Box")}. Ništa nije dodato.` },
        { stack: [run(pair())], heap: [h], count: [1, 0], bytes: [plain, some, hot(none)], hl: [L], say: `${code("None")} je ona vrednost koja se ne koristi: nula. Provera ${code("is_some()")} je poređenje adrese sa nulom.` },
        { stack: [], heap: [{ ...h, ...FREED }], count: [1, 1], bytes: [], answer: "16", hl: ["size_of_val(&pair)"], say: `Dva puta po 8, dakle 16 bajtova. Na kraju se oslobađa samo ono na šta pokazuje ${code("Some")}.` },
      ];
    },
  };
  const niche = {
    id: "rupa", tab: "3. Option<bool>", name: "Option<bool>", file: "niche", title: "Tri stanja u jednom bajtu", ...pic(170, 3),
    lead: "Isto kao kod <code>Box</code>-a, samo na manjem tipu: <code>bool</code> sme da bude samo 0 ili 1, pa ostaju 254 slobodne vrednosti.",
    pro: "Ni Option<Option<bool>> ne mora da bude veći", con: "Broj kojim se piše None nije obećan",
    article: [
      ["Kako se zove", `<p>Neiskorišćena vrednost se zove <code>niche</code>. Nemaju je samo pokazivači i <code>bool</code>: <code>char</code> ide samo do <code>0x10FFFF</code>, a <code>String</code> i <code>Vec</code> ograničavaju kapacitet. Zato je <code>Option&lt;char&gt;</code> 4 bajta, a <code>Option&lt;String&gt;</code> 24.</p>`],
      ["Ko je nema", `<p><code>u8</code>, <code>u64</code>, <code>i32</code> i ostali obični brojevi. Zato <code>Option&lt;u8&gt;</code> ima dva bajta.</p>`],
      ["Otkud znamo da je None dvojka", `<p>Test <code>none_takes_an_unused_value</code> pročita sam bajt. To važi za prevodilac na ovom računaru. U svom kodu se na to ne oslanjaj, nego koristi <code>match</code>.</p>`],
    ],
    frames({ n }) {
      const yes = n > 0, a = row("Some(false)", tag("0", 1)), b = row(`Some(${yes})`, tag(yes ? "1" : "0", 1)), c = row("None", tag("2", 1)), three = (o = {}) => v("three", `tri, ${yes ? "0 1 2" : "0 0 2"}`, { size: 3, ...o }), L = "let three = [Some(false), Some(n > 0), None];", hot = (r) => ({ ...r, fields: r.fields.map((f) => ({ ...f, ...ON })) });
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run()], heap: [], count: [0, 0], bytes: [hot(a)], hl: ["Some(false)"], say: `${code("false")} se čuva kao 0. ${code("Some(false)")} isto tako, u jednom bajtu.` },
        { stack: [run()], heap: [], count: [0, 0], bytes: [a, hot(b)], hl: ["Some(n > 0)"], say: yes ? `${code("true")} je 1. Time su iskorišćene sve vrednosti koje ${code("bool")} sme da ima.` : `${code("n")} je nula, pa je i ovo ${code("false")}. Za ${code("true")} bi pisalo 1, i to je sve što ${code("bool")} sme da ima.` },
        { stack: [run(three(ON))], heap: [], count: [0, 0], bytes: [a, b, hot(c)], hl: [L], say: `Za ${code("None")} je uzeta prva slobodna vrednost, 2. Ceo niz je na stack-u, tri bajta jedan do drugog.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: "3", hl: ["size_of_val(&three)"], say: `Tri puta po jedan bajt.` },
      ];
    },
  };
  const largest = {
    id: "najveca", tab: "4. Najveća varijanta", name: "enum sa velikom varijantom", file: "largest", title: "Svi plaćaju koliko i najveći", ...pic(170, 3),
    lead: "Promenljiva tipa <code>Msg</code> može da bude bilo koja od tri varijante, pa mora da ima mesta za najveću.",
    pro: "Sve stoji na jednom mestu, bez heap-a", con: "Jedna retka velika varijanta uveća i sve male",
    article: [
      ["Odakle 24", `<p><code>Big</code> nosi 16 bajtova, koji moraju da počnu na mestu deljivom sa 8. Oznaka je ispred njih, pa je ukupno 8 + 16. <code>Step</code> svoj bajt stavlja odmah iza oznake, na mesto 1.</p>`],
      ["Kako se smanjuje", `<p>Velika varijanta ide iza pokazivača: <code>Big(Box&lt;[u64; 2]&gt;)</code>. Enum tada ima 16 bajtova, a alokacija se plaća samo za <code>Big</code>; to proverava test <code>a_boxed_variant_shrinks_the_enum</code>. Clippy na velike razlike upozorava pravilom <code>large_enum_variant</code>.</p>`],
      ["Kada to ne raditi", `<p>Kad je velika varijanta česta. Tada bi skoro svaka vrednost imala i pokazivač i alokaciju, pa bi potrošnja porasla.</p>`],
    ],
    frames({ n }) {
      const T = (t) => tag(t, 1), a = row("Stop", T("0"), { pad: 23 }), b = row(`Step(${n})`, T("1"), tag(n, 1), { pad: 22 }), c = row(`Big([${n}, ${n}])`, T("2"), { pad: 7 }, tag(n, 8), tag(n, 8)), three = (value, o = {}) => v("three", value, { size: 72, ...o }), hot = (r) => ({ ...r, fields: r.fields.map((f) => (f.pad ? f : { ...f, ...ON })) });
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: "Prazan okvir." },
        { stack: [run(three("1 od 3", ON))], heap: [], count: [0, 0], bytes: [hot(a)], hl: ["Msg::Stop"], say: `${code("Stop")} ne nosi nikakav podatak. Upisana je samo oznaka, 0, a preostala 23 bajta stoje prazna.` },
        { stack: [run(three("2 od 3", ON))], heap: [], count: [0, 0], bytes: [a, hot(b)], hl: ["Msg::Step(n as u8)"], say: `${code("Step")} uz oznaku ima još jedan bajt. Može odmah iza nje, jer ${code("u8")} sme na bilo koje mesto.` },
        { stack: [run(three("3 od 3", ON))], heap: [], count: [0, 0], bytes: [a, b, hot(c)], hl: ["Msg::Big([n, n])"], say: `${code("Big")} je razlog za 24 bajta: oznaka, sedam praznih do mesta 8, pa dva broja.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: "72", hl: ["size_of_val(&three)"], say: `Tri puta po 24. Od 72 bajta, podatak ili oznaku nosi samo 20.` },
      ];
    },
  };
  const ERR = "E0512: tipovi nisu iste veličine, 128 i 64 bita";
  const transmute = {
    id: "greska", tab: "5. E0512", name: "Pogrešna pretpostavka", file: "transmute", fails: "E0512", title: "Option<u64> nije u64", ...pic(230, 2),
    lead: "<code>transmute</code> uzima iste bajtove i proglašava ih drugim tipom. Ko misli da <code>Option</code> ne troši ništa, ovde dobije odgovor.",
    pro: "Veličine se porede i unutar unsafe", con: "Proverava se samo veličina, a ne i smisao bajtova",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0512]: cannot transmute between types of different sizes</code>, i ispod toga obe veličine: 128 i 64 bita.</p>`],
      ["Zašto ovo nikad ne treba", `<p>Za vrednost iz <code>Option</code>-a služe <code>match</code>, <code>unwrap_or</code> i <code>?</code>. <code>transmute</code> je ovde samo merač: ne prevodi se ako veličine nisu iste.</p>`],
      ["Kad bi prošlo, a bilo pogrešno", `<p>Iz <code>u8</code> u <code>bool</code> veličine se slažu, pa se prevodi. Ali ako u bajtu piše 2, nastao je <code>bool</code> koji ne sme da postoji, i dalje ponašanje programa nije određeno.</p>`],
    ],
    frames({ n }) {
      const some = v("some", `Some(${n})`, { size: 16 }), from = (o = {}) => row("Option<u64>", tag("oznaka 1", 8, o), tag(n, 8)), to = row("u64", tag("?", 8, BAD)), L = "std::mem::transmute::<Option<u64>, u64>(some)";
      return [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: ["pub fn run(n: u64) -> u64 {"], say: "Prazan okvir." },
        { stack: [run({ ...some, ...ON })], heap: [], count: [0, 0], bytes: [from()], hl: ["let some = Some(n);"], say: `Oznaka i broj, ukupno 16 bajtova.` },
        { stack: [run(some)], heap: [], count: [0, 0], bytes: [from(), row("u64", tag("osam bajtova", 8, ON))], hl: ["fn run(n: u64) -> u64"], say: `Funkcija treba da vrati običan ${code("u64")}. Za njega je predviđeno osam bajtova.` },
        { stack: [run({ ...some, ...BAD })], heap: [], count: [0, 0], bytes: [from(), to], error: ERR, hl: [L], say: `Šesnaest bajtova treba da postane osam. Prevodilac zna obe veličine i staje ovde, iako je kod u ${code("unsafe")} bloku.` },
        { stack: [run({ ...some, ...BAD })], heap: [], count: [0, 0], bytes: [from(BAD), to], error: ERR, answer: "ne prevodi se: E0512", hl: [L], say: `Da je uzeo prvih osam bajtova, dobio bi oznaku, a ne broj ${code(n)}.` },
      ];
    },
  };

  LC.start({
    title: "Option and enum size", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Gde stoji oznaka varijante: zašto je Option<u64> dvaput veći od broja, a Option<Box<T>> isti kao Box.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Sedam", values: { n: "7" } }, { label: "Nula", values: { n: "0" } }],
      parse({ n }) {
        if (!/^[0-9]$/.test(n.trim())) throw new Error("Broj od 0 do 9.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * 10) }),
      valid: (_, answer, { id }) => answer === { broj: "32", kutija: "16", rupa: "3", najveca: "72", greska: "ne prevodi se: E0512" }[id],
    },
    scenes: [number, boxed, niche, largest, transmute],
    compare: {
      tab: "Pravila", verdictTitle: "Da li tip ima vrednost koju ne koristi",
      verdict: () => `<table><thead><tr><th>tip</th><th>sam</th><th>u Option-u</th><th>zašto</th></tr></thead><tbody>
        <tr><td><code>u64</code></td><td>8</td><td>16</td><td>svaka vrednost je zauzeta</td></tr>
        <tr><td><code>u8</code></td><td>1</td><td>2</td><td>svaka vrednost je zauzeta</td></tr>
        <tr><td><code>Box&lt;T&gt;</code>, <code>&amp;T</code></td><td>8</td><td>8</td><td>adresa nije nula</td></tr>
        <tr><td><code>NonZeroU64</code></td><td>8</td><td>8</td><td>nula je zabranjena</td></tr>
        <tr><td><code>bool</code></td><td>1</td><td>1</td><td>samo 0 i 1</td></tr>
        <tr><td><code>char</code></td><td>4</td><td>4</td><td>ide do 0x10FFFF</td></tr></tbody></table>
        <p>Enum je velik koliko njegova najveća varijanta, i još oznaka ako za nju nema slobodne vrednosti.</p>`,
      article: [
        ["Kada o ovome misliti", `<p>Retko. Za jednu promenljivu osam bajtova ne znači ništa. Značajno je za tip kog u memoriji ima mnogo: element velikog niza, čvor stabla, poruka u redu.</p>`],
        ["Povezane stranice", `<ul><li><a href="../zero_sized/index.html"><b>Zero-sized types</b></a>: vrednosti koje ne zauzimaju ni jedan bajt.</li><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: otkud prazni bajtovi.</li><li><a href="../../concepts/option-box.html"><b>Option&lt;Box&gt;</b></a>: kako se sa njim radi u listama.</li><li><a href="../../concepts/enum.html"><b>enum</b></a>: kao deo jezika.</li><li><a href="../cow_memory/index.html"><b>Cow in memory</b></a>: oznaka na mestu kapaciteta.</li><li><a href="../small_string/index.html"><b>Small string optimization</b></a>: oznaka na mestu kapaciteta, iskorišćena za sopstveni tip.</li><li><a href="../uninitialized_memory/index.html"><b>Uninitialized memory</b></a>: niz od <code>Option</code> umesto praznih mesta, i kada to ne zauzima ništa više.</li><li><a href="../return_values/index.html"><b>Returning large values</b></a>: kada veliku vrednost vredi staviti u <code>Box</code>.</li><li><a href="../union_transmute/index.html"><b>Unions and transmute</b></a>: šta se desi kad u enum stigne bajt koji nije nijedna varijanta.</li><li><a href="../box_dyn_error/index.html"><b>Box&lt;dyn Error&gt;</b></a>: <code>Result</code> sa <code>Box</code>-om u grešci nema posebnu oznaku.</li><li><a href="../bit_flags/index.html"><b>Flags in one byte</b></a>: osam <code>bool</code> polja ima mesta za <code>None</code>, a isti podaci u <code>u8</code> nemaju.</li><li><a href="../index_links/index.html"><b>Indices instead of pointers</b></a>: zašto <code>Option&lt;u32&gt;</code> kao veza košta 4 bajta više, a <code>Option&lt;NonZeroU32&gt;</code> ništa.</li><li><a href="../future_size/index.html"><b>Future size</b></a>: isto pravilo o najvećem stanju, u vrednosti koju pravi <code>async fn</code>.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/option/index.html#representation" target="_blank" rel="noopener">std::option, Representation</a> i <a href="https://doc.rust-lang.org/std/num/struct.NonZero.html" target="_blank" rel="noopener">NonZero</a>.</p>`],
      ],
    },
  });
})();
