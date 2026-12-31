// Array, Vec and boxed slice: memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  // Crtež memorije i ispod njega traka bajtova; visina zavisi od broja redova u traci.
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const START = "pub fn run(nums: [i32; 4]) -> ", list = (a) => `[${a.join(", ")}]`, sum = (a) => a.reduce((x, y) => x + y, 0);
  const row = (name, ...fields) => ({ name, fields }), hot = (r) => ({ ...r, fields: r.fields.map((f) => ({ ...f, ...ON })) });
  const four = (name, a) => row(name, ...a.map((x) => ({ t: String(x), size: 4 }))), part = (t) => ({ t, size: 8 });
  // Redosled delova je izmeren u testu parts_in_the_order_of_this_compiler.
  const vecRow = (len, cap) => row("v: Vec<i32>", part(`cap ${cap}`), part("ptr"), part(`len ${len}`)), wide = (name, len, ptr = "ptr") => row(name, part(ptr), part(`len ${len}`));
  const arr = (name, a, o = {}) => v(name, list(a), { size: 16, ...o }), vec = (len, cap, o = {}) => v("v", `ptr, len ${len}, cap ${cap}`, { to: "v", ...o }), box = (len, to, o = {}) => v("b", `ptr, len ${len}`, { to, ...o });
  const block = (id, title, cells, o = {}) => ({ id, title, cells, ...o }), all = (n) => Array(n).fill("active");
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say });

  const array = {
    id: "niz", tab: "1. [T; N]", name: "[i32; 4]", file: "array", title: "Brojevi su u samoj promenljivoj", ...pic(170, 2),
    lead: "Niz <code>[i32; 4]</code> nema ni adresu ni zapisanu dužinu. Na stack-u su četiri broja jedan do drugog, a da ih je četiri zna prevodilac, iz tipa.",
    pro: "Bez heap-a, pa nema ni traženja ni oslobađanja memorije", con: "Dužina mora da se zna pri prevođenju, a dodela prepisuje sve elemente",
    article: [
      ["Dužina je deo tipa", `<p><code>[i32; 3]</code> i <code>[i32; 4]</code> su dva različita tipa, isto kao <code>i32</code> i <code>bool</code>. Zato <code>let a: [i32; 4] = [4, 7, 9];</code> ne prolazi: <code>error[E0308]: mismatched types</code>, uz objašnjenje <code>expected an array with a size of 4, found one with a size of 3</code>. Isto se dobija i kad se umesto niza ponudi <code>Vec</code> sa tačno četiri broja, jer prevodilac ne zna koliko će ih biti dok program radi.</p>`],
      ["Kopija je potpuna", `<p>Elementi su <code>Copy</code>, pa je i ceo niz <code>Copy</code>. Kod broja se prepisuje 4 bajta, a ovde 16. Kod <code>[i32; 1000]</code> to je već 4000 bajtova, pri svakoj dodeli i svakom predavanju funkciji po vrednosti. Funkciji zato predaj pogled, kao u četvrtom programu. U prikazu „Sa main“ isti brojevi stoje na stack-u četiri puta: u <code>main</code>-u, u parametru, u <code>a</code> i u <code>b</code>.</p>`],
      ["Veliki niz ne staje na stack", `<p>Stack je ograničen, a niz ga troši celom svojom dužinom. Ni <code>Box::new([0u8; 20_000_000])</code> ne pomaže uvek: bez optimizacije se niz prvo napravi na stack-u, pa tek onda prepiše na heap, i na ovom računaru program padne uz <code>has overflowed its stack</code>. Kako taj pad izgleda, pokazuje <a href="../recursion/index.html">Recursion and stack overflow</a>. Za velike količine piši <code>vec![0; n]</code>.</p>`],
      ["Kada je niz pravi izbor", `<p>Kad je broj elemenata osobina problema, a ne podataka: tri koordinate, 26 slova, 12 meseci, polje 8 × 8. Tada pogrešna dužina uopšte ne može da se napiše.</p>`],
    ],
    frames({ nums: a }) {
      const b = [0, ...a.slice(1)];
      return [
        begin("Četiri broja treba negde da stoje, i neko mora da zna da ih je četiri. Počinje se od praznog okvira."),
        { stack: [run(arr("a", a, ON))], heap: [], count: [0, 0], bytes: [hot(four("a: [i32; 4]", a))], hl: ["let a = nums;"], say: `Svi brojevi su u okviru, po četiri bajta svaki, ukupno 16. Nema strelice, jer nema ni heap-a. Dužina nije zapisana nigde: ona je u tipu ${code("[i32; 4]")}.` },
        { stack: [run(arr("a", a), arr("b", a, ON))], heap: [], count: [0, 0], bytes: [four("a: [i32; 4]", a), hot(four("b: [i32; 4]", a))], hl: ["let mut b = a;"], say: `Dodela prepisuje svih 16 bajtova. ${code("a")} i dalje važi, jer dva niza ne dele ništa.` },
        { stack: [run(arr("a", a), arr("b", b, ON))], heap: [], count: [0, 0], bytes: [four("a: [i32; 4]", a), { ...four("b: [i32; 4]", b), fields: four("", b).fields.map((f, i) => (i ? f : { ...f, ...ON })) }], hl: ["b[0] = 0;"], say: `Menja se prvi broj u ${code("b")}. U ${code("a")} je i dalje ${code(a[0])}.` },
        { stack: [], heap: [], count: [0, 0], bytes: [], answer: `${list(a)} ${list(b)}`, hl: ['format!("{a:?} {b:?}")'], say: `Kraj funkcije: okvir nestaje, i brojevi sa njim. Na heap-u nema šta da se oslobodi.` },
      ];
    },
  };
  const spare = {
    id: "vec", tab: "2. Vec<T>", name: "Vec<i32>", file: "spare", title: "Dva broja: koliko ima i koliko staje", ...pic(170, 1),
    lead: "<code>Vec</code> brojeve drži na heap-u, a na stack-u tri podatka: adresu, dužinu <code>len</code> i kapacitet <code>cap</code>. Razlika između <code>cap</code> i <code>len</code> je prazno mesto, unapred plaćeno.",
    pro: "Dužina sme da se menja dok program radi", con: "Prazno mesto je zauzeto i kad ga niko nikad ne popuni",
    article: [
      ["Zašto je na stack-u uvek 24 bajta", `<p>Tri broja po 8 bajtova, bilo da je elemenata nula ili milion. Zato je premeštanje <code>Vec</code>-a uvek isto, za razliku od niza iz prvog programa, čija se kopija povećava sa dužinom.</p>`],
      ["Čemu služi prazno mesto", `<p>Da <code>push</code> ne bi svaki put tražio memoriju. Šta se dešava kad ga ponestane, i zašto se tada niz seli, pokazuje <a href="../vec_growth/index.html">Vec growth and reallocation</a>.</p>`],
      ["Prazno mesto nije nula", `<p>U polja između <code>len</code> i <code>cap</code> još ništa nije upisano, pa Rust ne dozvoljava da se pročitaju: <code>v[5]</code> ovde izaziva paniku, iako za taj broj mesto postoji. Granica za čitanje je uvek <code>len</code>.</p>`],
      ["Brojevi na slici", `<p>Kapacitet 6 i redosled delova na traci bajtova su izmereni, u testovima <code>capacities</code> i <code>parts_in_the_order_of_this_compiler</code>. Dokumentacija za <code>with_capacity</code> obećava najmanje toliko mesta, a redosled delova ne obećava uopšte.</p>`],
    ],
    frames({ nums: a }) {
      const more = [...a, 9], h = (cells, o) => block("v", "mesto za 6 brojeva, 24 bajta", cells, { cap: 6, ...o });
      return [
        begin("Isti brojevi, ali sada uz mogućnost da ih kasnije bude više."),
        { stack: [run(vec(0, 6, ON))], heap: [h([])], count: [1, 0], bytes: [hot(vecRow(0, 6))], hl: ["Vec::with_capacity(6);"], say: `Na heap-u se traži mesto za šest brojeva. Na stack-u su adresa, ${code("len")} i ${code("cap")}: koliko ih ima (0) i koliko staje (6).` },
        { stack: [run(vec(4, 6, ON))], heap: [h(a, { on: all(4) })], count: [1, 0], bytes: [vecRow(4, 6)], hl: ["v.extend(nums);"], say: `Četiri broja su upisana. Dva mesta su ostala prazna: zauzeta su, a ne nose ništa.` },
        { stack: [run(vec(5, 6, ON))], heap: [h(more, { on: { 4: "active" } })], count: [1, 0], bytes: [vecRow(5, 6)], hl: ["v.push(9);"], say: `Tu se vidi čemu prazno mesto služi. Peti broj se samo upiše, a na stack-u se promeni ${code("len")}. Memorija se ne traži.` },
        { stack: [run(vec(5, 6))], heap: [h(more)], count: [1, 0], bytes: [hot(vecRow(5, 6))], hl: ["v.len(), v.capacity()"], say: `Oba podatka se čitaju sa stack-a. Nijedan ne može da se izračuna iz drugog, pa moraju da se pamte oba.` },
        { stack: [], heap: [h([], FREED)], count: [1, 1], bytes: [], answer: "5 6", hl: ["v.len(), v.capacity()"], say: `Oslobađa se celo mesto, svih 24 bajta. Zato je ${code("cap")} potreban i na samom kraju: dodeljivaču memorije se javlja koliko se vraća.` },
      ];
    },
  };
  const boxed = {
    id: "boxed", tab: "3. Box<[T]>", name: "Box<[i32]>", file: "boxed", title: "Bez praznog mesta, pa i bez polja cap", ...pic(225, 2),
    lead: "Kad je niz gotov i više neće rasti, <code>into_boxed_slice</code> vrati prazna mesta. Pošto tada svuda važi da je kapacitet jednak dužini, <code>cap</code> više nema šta da kaže.",
    pro: "Osam bajtova manje na stack-u i ništa praznog na heap-u; iz tipa se vidi da dužina ostaje ista", con: "Da bi se dodao element, mora nazad u <code>Vec</code>",
    article: [
      ["Dve uštede, različite veličine", `<p>Na stack-u se uštedi tačno 8 bajtova. Na heap-u se uštedi onoliko koliko je bilo prazno, a to posle dugog niza <code>push</code>-eva ume da bude i skoro polovina. Za jednu promenljivu to ne znači ništa. Vredi kad takvih nizova ima mnogo i dugo žive, na primer po jedan u svakom elementu velikog spiska.</p>`],
      ["Smanjivanje na mestu ili seljenje", `<p>Na slici se mesto skraćuje, a adresa ostaje. Tako je na ovom računaru, i to proverava test <code>shrinks_in_place_here</code>. Dokumentacija dozvoljava i drugo: dodeljivač sme da preseli brojeve na manje mesto. Na istu adresu zato ne računaj.</p>`],
      ["Kad praznog mesta nema", `<p>Tada <code>into_boxed_slice</code> samo izostavi <code>cap</code>, a brojevi se ne diraju. I povratak, <code>into_vec</code>, zadržava isto mesto; <code>cap</code> dobije vrednost dužine. Oba smera proverava test <code>a_full_vec_keeps_its_place</code>.</p>`],
      ["Šta i dalje sme", `<p>Elementi se menjaju, sortiraju i obilaze kao i ranije: <code>b[0] = 1</code> i <code>b.sort()</code> rade. Zaključana je samo dužina. Može i odmah iz iteratora: <code>let b: Box&lt;[i32]&gt; = (1..=3).collect();</code>.</p>`],
      ["Isto za tekst", `<p><code>Box&lt;str&gt;</code> je prema <code>String</code> ono što je <code>Box&lt;[T]&gt;</code> prema <code>Vec&lt;T&gt;</code>: 16 bajtova umesto 24, i bez dopisivanja.</p>`],
    ],
    frames({ nums: a }) {
      const six = (cells, o) => block("v", "mesto za 6 brojeva, 24 bajta", cells, { cap: 6, ...o }), fit = (o) => block("v", "mesto za 4 broja, 16 bajtova", a, { cap: 4, ...o });
      const gone = v("v", "", { moved: true }), before = (o) => v("before", 24, o), bv = vecRow(4, 6), bb = wide("b: Box<[i32]>", 4);
      return [
        begin("Pitanje je koliko <code>Vec</code> košta kad u njega više ništa neće biti dodato."),
        { stack: [run(vec(4, 6, ON))], heap: [six(a)], count: [1, 0], bytes: [bv], hl: ["v.extend(nums);"], say: `Početak je isti kao u drugom programu: četiri broja, a mesto za šest. Osam bajtova na heap-u je prazno.` },
        { stack: [run(vec(4, 6), before(ON))], heap: [six(a)], count: [1, 0], bytes: [hot(bv)], hl: ["let before = size_of_val(&v);"], say: `${code("size_of_val")} meri samo ono što je na stack-u: tri podatka po 8 bajtova, 24.` },
        { stack: [run(gone, before(), box(4, "v", ON))], heap: [fit()], count: [1, 0, "smanjeno 1"], bytes: [bv, hot(bb)], hl: ["let b = v.into_boxed_slice();"], say: `Dva prazna mesta su vraćena, a ${code("v")} je potrošen. Sada je mesta tačno koliko i brojeva, pa je ${code("cap")} suvišan: u ${code("b")} ga nema.` },
        { stack: [run(gone, before(), box(4, "v"), v("after", 16, ON))], heap: [fit()], count: [1, 0, "smanjeno 1"], bytes: [hot(bb)], hl: ["let after = size_of_val(&b);"], say: `Ostali su adresa i dužina, 16 bajtova.` },
        { stack: [], heap: [fit(FREED)], count: [1, 1, "smanjeno 1"], bytes: [], answer: "24 16", hl: ['format!("{before} {after}")'], say: `${code("b")} je vlasnik kao i svaki ${code("Box")}, pa na kraju oslobađa brojeve. Koliko se vraća, zna iz dužine.` },
      ];
    },
  };
  const views = {
    id: "pogled", tab: "4. &[T]", name: "&[i32]", file: "views", title: "Jedna funkcija za sva tri oblika", ...pic(352, 1),
    lead: "<code>&amp;[i32]</code> je adresa i dužina tuđih brojeva. Ko ga dobije ne vidi da li su na stack-u ili na heap-u, niti da li iza njih ima praznog mesta.",
    pro: "Funkcija prima niz, <code>Vec</code>, <code>Box&lt;[T]&gt;</code> i svaki njihov deo, bez kopiranja", con: "Ništa ne poseduje, pa ne sme da nadživi vlasnika",
    article: [
      ["Zašto parametar treba da bude &amp;[T]", `<p>Da funkcija traži <code>&amp;Vec&lt;i32&gt;</code>, niz sa stack-a bi morao da se prepiše na heap samo da bi mogao da joj se preda. Pri tome ne bi dobila ništa zauzvrat, jer kroz <code>&amp;Vec</code> ne može da dodaje. Clippy na to upozorava pravilom <code>ptr_arg</code>.</p>`],
      ["Kako &amp;v postaje &amp;[i32]", `<p>Prevodilac to radi sam, na mestu poziva. Za <code>&amp;a</code> dužinu uzima iz tipa niza, za <code>&amp;v</code> čita <code>len</code>, a za <code>&amp;b</code> uzima oba podatka iz samog <code>Box</code>-a. Elementi se nijednom ne prepisuju.</p>`],
      ["Isečak ne zna gde je početak celine", `<p>Za <code>&amp;v[1..3]</code> adresa je pomerena za jedan element, dakle za 4 bajta, a dužina je 2. Iz takvog pogleda se ne može nazad do prvog broja. Isto to za slova pokazuje <a href="../string_slices/index.html">String, &amp;str and bytes</a>.</p>`],
      ["&amp;[i32; 4] je nešto treće", `<p>Pogled na niz poznate dužine je samo adresa, 8 bajtova, jer dužina i dalje stoji u tipu. Iz <code>&amp;[i32]</code> se niz dobija proverom dok program radi: <code>&lt;[i32; 4]&gt;::try_from(&amp;v[..])</code> vraća <code>Err</code> kad dužina nije 4.</p>`],
    ],
    frames({ nums: a }) {
      const x = sum(a), y = a[1] + a[2], A = arr("a", a), V = vec(4, 4), B = box(4, "b"), call = (len, to, o) => ({ name: "sum", vars: [v("part", `ptr, len ${len}`, { to, borrow: true, ...ON, ...o })] });
      const heap = (on = {}, o = {}) => [block("v", "brojevi od v", a, { on: on.v, ...o }), block("b", "brojevi od b", a, { on: on.b, ...o })], see = (len, ptr) => [wide("part: &[i32]", len, ptr)], vx = v("x", x), vy = v("y", y);
      return [
        begin("Isti brojevi će sada postojati u sva tri oblika, a sabiraće ih ista funkcija."),
        { stack: [run({ ...A, ...ON })], heap: [], count: [0, 0], bytes: [], hl: ["let a = nums;"], say: `Prvi oblik: niz, ceo na stack-u.` },
        { stack: [run(A, { ...V, ...ON }, { ...B, ...ON })], heap: heap(), count: [2, 0], bytes: [], hl: ["let v = nums.to_vec();", "Box::from(nums);"], say: `Druga dva drže brojeve na heap-u. ${code("Vec")} pored adrese i dužine ima i ${code("cap")}, a ${code("Box<[i32]>")} ga nema.` },
        { stack: [run(A, V, B), call(4, "run.a")], heap: heap(), count: [2, 0], bytes: see(4, "ptr: na a"), hl: ["let x = sum(&a);"], say: `${code("part")} pokazuje na stack, u okvir funkcije ${code("run")}. Dužina 4 je došla iz tipa niza, i tek ovde je prvi put zapisana.` },
        { stack: [run(A, V, B, vx), call(2, "v", { off: 4 })], heap: heap({ v: { 1: "active", 2: "active" } }), count: [2, 0], bytes: see(2, "ptr: na v[1]"), hl: ["let y = sum(&v[1..3]);"], say: `Prvi zbir je ${code(x)}. Sada ${code("part")} pokazuje na heap, i to od drugog broja: adresa je pomerena za 4 bajta, a dužina je 2. Funkcija ne primećuje razliku.` },
        { stack: [run(A, V, B, vx, vy), call(4, "b")], heap: heap({ b: all(4) }), count: [2, 0], bytes: see(4, "ptr: na b[0]"), hl: ["let z = sum(&b);"], say: `Drugi zbir je ${code(`${a[1]} + ${a[2]} = ${y}`)}. Za ${code("b")} su i adresa i dužina već spremne, pa se samo prepišu.` },
        { stack: [run(A, V, B, vx, vy, v("z", x, ON))], heap: heap(), count: [2, 0], bytes: [], hl: ['format!("{x} {y} {z}")'], say: `Pogledi su nestali, a sva tri vlasnika su netaknuta.` },
        { stack: [], heap: heap({}, FREED), count: [2, 2], bytes: [], answer: `${x} ${y} ${x}`, hl: ['format!("{x} {y} {z}")'], say: `Heap oslobađaju ${code("b")} i ${code("v")}. Niz ${code("a")} nestaje sa okvirom, bez ikakvog posla.` },
      ];
    },
  };
  const ERR = "E0599: Box<[i32]> nema metodu push";
  const wrong = {
    id: "greska", tab: "5. E0599", name: "push na boxed slice", file: "push_boxed", fails: "E0599", title: "Nema gde, i nema ko da zna", ...pic(240, 1),
    lead: "Dodavanje u <code>Box&lt;[T]&gt;</code> ne prolazi ni kad je promenljiva <code>mut</code>. Metoda ne postoji, jer tip nema podatak koji bi joj trebao.",
    pro: "Da se dužina ne menja, vidi se iz tipa i proverava pri prevođenju", con: "Jedan dodatni element traži put kroz <code>Vec</code>",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0599]: no method named \`push\` found for struct \`Box&lt;[i32]&gt;\` in the current scope</code>. Nije reč o pravu izmene: <code>mut</code> dozvoljava da se elementi menjaju, a ne da ih bude više.</p>`],
      ["Zašto Rust ne traži novo mesto sam", `<p>Mogao bi svaki put da preseli brojeve na mesto veće za jedan. Ali tada bi svako dodavanje prepisivalo sve, i to se u kodu ne bi videlo. Tip koji ume da raste mora da pamti <code>cap</code>, a to je već <code>Vec</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Vrati ga u <code>Vec</code>: <code>let mut v = b.into_vec(); v.push(9);</code>. Prvi korak ne prepisuje ništa, a <code>push</code> odmah traži veće mesto, jer praznog nema.</li><li>Ako se to dešava često, niz još nije gotov. Ostavi ga kao <code>Vec</code>, i pretvori ga tek na kraju.</li></ul>`],
      ["Isto važi za niz", `<p>Ni <code>[i32; 4]</code> nema <code>push</code>, a tu je razlog još stroži: posle dodavanja bi promenljiva morala da promeni tip.</p>`],
    ],
    frames({ nums: a }) {
      const n = v("b", "ptr, len 4", { to: "b" }), h = (o) => block("b", "mesto za 4 broja, 16 bajtova", a, { cap: 4, ...o }), bb = wide("b: Box<[i32]>", 4), next = (cells, o) => ({ id: "t", title: "odmah iza: nije naše mesto", cells, cap: 1, ...o });
      return [
        begin("Brojevi su odmah napravljeni kao <code>Box&lt;[i32]&gt;</code>, a onda stiže još jedan."),
        { stack: [run({ ...n, ...ON })], heap: [h()], count: [1, 0], bytes: [bb], hl: ["Box::from(nums);"], say: `Četiri broja i tačno četiri mesta. Na stack-u su adresa i dužina.` },
        { stack: [run({ ...n, ...BAD })], heap: [h()], count: [1, 0], bytes: [bb], error: ERR, hl: ["b.push(9);"], say: `Da bi dodao broj, ${code("push")} mora da zna ima li slobodnog mesta. Taj podatak je ${code("cap")}, a ovde ga nema. Zato nema ni metode, i prevodilac staje.` },
        { stack: [run({ ...n, ...BAD })], heap: [h(), next(["9"], BAD)], count: [1, 0], bytes: [bb], error: ERR, hl: ["b.push(9);"], say: `Da se broj ipak samo upiše iza četvrtog, završio bi u memoriji koja pripada nekome drugom.` },
        { stack: [run({ ...v("b", "ptr, len 5", { to: "b", bad: true }), ...BAD })], heap: [h(), next(["9"], BAD)], count: [1, 0], bytes: [{ ...wide("b: Box<[i32]>", 5), fields: [part("ptr"), { ...part("len 5"), ...BAD }] }], error: ERR, answer: "ne prevodi se: E0599", hl: ["b.len()"], say: `Dužina bi tada tvrdila da ih je pet, a mesto je traženo za četiri. Na kraju bi i oslobađanje javilo pogrešnu veličinu.` },
      ];
    },
  };

  LC.start({
    title: "Array, Vec and boxed slice", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Isti brojevi kao [T; N], Vec<T> i Box<[T]>: šta je na stack-u, šta na heap-u, i ko pamti dužinu.",
    main: { param: "nums", arg: ({ nums }) => ({ name: "nums", kind: "copy", lit: list(nums), shown: list(nums), value: list(nums) }) },
    input: {
      fields: [{ id: "nums", label: "četiri broja", size: 14 }],
      presets: [{ label: "Mali brojevi", values: { nums: "4, 7, 9, 2" } }, { label: "Dvocifreni", values: { nums: "12, 45, 30, 81" } }, { label: "Svi isti", values: { nums: "5, 5, 5, 5" } }],
      parse({ nums }) {
        const a = nums.split(",").map((t) => t.trim());
        if (a.length !== 4 || !a.every((t) => /^[1-9]\d?$/.test(t))) throw new Error("Tačno četiri broja od 1 do 99, odvojena zarezom. Dužina niza je deo tipa, pa ne može da se menja.");
        return { nums: a.map(Number) };
      },
      random: (rnd) => ({ nums: Array.from({ length: 4 }, () => 1 + Math.floor(rnd() * 99)) }),
      valid: ({ nums: a }, answer, { id }) => answer === { niz: `${list(a)} ${list([0, a[1], a[2], a[3]])}`, vec: "5 6", boxed: "24 16", pogled: `${sum(a)} ${a[1] + a[2]} ${sum(a)}`, greska: "ne prevodi se: E0599" }[id],
    },
    scenes: [array, spare, boxed, views, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Ko pamti dužinu, i sme li da se menja",
      verdict: () => `<table><thead><tr><th>oblik</th><th>na stack-u</th><th>na heap-u, za četiri i32</th><th>dužina je</th><th>vlasnik</th></tr></thead><tbody>
        <tr><td><code>[i32; 4]</code></td><td>16, sami brojevi</td><td>0</td><td>u tipu</td><td>da</td></tr>
        <tr><td><code>Vec&lt;i32&gt;</code></td><td>24</td><td>16 i prazno mesto</td><td>promenljiva</td><td>da</td></tr>
        <tr><td><code>Box&lt;[i32]&gt;</code></td><td>16</td><td>tačno 16</td><td>stalna, poznata tek u radu</td><td>da</td></tr>
        <tr><td><code>&amp;[i32]</code></td><td>16</td><td>ništa svoje</td><td>dužina pogleda</td><td>ne</td></tr>
        <tr><td><code>&amp;[i32; 4]</code></td><td>8</td><td>ništa svoje</td><td>u tipu</td><td>ne</td></tr></tbody></table>
        <ul><li><b>Počni od <code>Vec</code></b>. Dužina se najčešće ne zna unapred.</li>
        <li><b><code>[T; N]</code></b> uzmi kad je N mali i proizilazi iz samog problema.</li>
        <li><b><code>Box&lt;[T]&gt;</code></b> uzmi kad je niz gotov, a takvih ima mnogo ili hoćeš da se iz tipa vidi da ne raste.</li>
        <li><b><code>&amp;[T]</code></b> je oblik za parametar funkcije koja samo čita.</li></ul>`,
      article: [
        ["Gde svaki od njih gubi", `<ul><li><b><code>[T; N]</code></b>: prepisuje se ceo pri svakoj dodeli, a veliki niz može da prepuni stack.</li><li><b><code>Vec</code></b>: nosi prazno mesto i osam bajtova za <code>cap</code>, i kad više nikad neće rasti.</li><li><b><code>Box&lt;[T]&gt;</code></b>: za svako dodavanje mora nazad u <code>Vec</code>, a stvaranje iz <code>Vec</code>-a sa praznim mestom može da znači i seljenje svih elemenata. Za jedan niz u programu ušteda od osam bajtova nije vredna tog pretvaranja.</li><li><b><code>&amp;[T]</code></b>: vezan je za vlasnika, pa ga nije lako čuvati u strukturi.</li></ul><p>Brzina ovde nije merena.</p>`],
        ["Kako se prelazi iz jednog u drugi", `<table><thead><tr><th>iz</th><th>u</th><th>poziv</th><th>da li se elementi prepisuju</th></tr></thead><tbody>
          <tr><td><code>[T; N]</code></td><td><code>Vec</code></td><td><code>a.to_vec()</code></td><td>da, na heap</td></tr>
          <tr><td><code>Vec</code></td><td><code>Box&lt;[T]&gt;</code></td><td><code>v.into_boxed_slice()</code></td><td>samo ako se mesto preseli</td></tr>
          <tr><td><code>Box&lt;[T]&gt;</code></td><td><code>Vec</code></td><td><code>b.into_vec()</code></td><td>ne</td></tr>
          <tr><td>bilo koji</td><td><code>&amp;[T]</code></td><td><code>&amp;x</code></td><td>ne</td></tr>
          <tr><td><code>&amp;[T]</code></td><td><code>[T; N]</code></td><td><code>try_from</code></td><td>da, uz proveru dužine</td></tr></tbody></table>`],
        ["Povezane stranice", `<ul><li><a href="../shared_strings/index.html"><b>Rc&lt;str&gt;, Box&lt;str&gt; and String</b></a>: isto pitanje, za tekst.</li><li><a href="../nested_flat_vec/index.html"><b>Nested and flat Vec</b></a>: tabela kao niz nizova i kao jedan blok.</li>
          <li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: šta biva kad prazno mesto ponestane.</li><li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: isti odnos vlasnika i pogleda, za tekst.</li><li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: zašto se niz kopira, a <code>Vec</code> premešta.</li><li><a href="../../concepts/niz.html"><b>Niz</b></a>, <a href="../../concepts/vec.html"><b>Vec</b></a> i <a href="../../concepts/isecak.html"><b>isečak</b></a>: kao pojmovi.</li><li><a href="../return_values/index.html"><b>Returning large values</b></a>: zašto <code>[u32]</code> ne može da bude rezultat funkcije, a <code>Vec</code> može.</li><li><a href="../large_arrays/index.html"><b>Large arrays and the stack</b></a>: ceo problem sa <code>Box::new([0; N])</code>, i četiri načina da se veliki niz napravi bez njega.</li><li><a href="../vec_shrink/index.html"><b>Shrinking a Vec</b></a>: šta je sa praznim mestom kad se niz skrati, a ostane <code>Vec</code>.</li><li><a href="../dynamically_sized/index.html"><b>Dynamically sized types</b></a>: sopstvena struktura koja se završava sa <code>[T]</code>, u jednom bloku sa podacima.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/primitive.array.html" target="_blank" rel="noopener">array</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html" target="_blank" rel="noopener">slice</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.into_boxed_slice" target="_blank" rel="noopener">into_boxed_slice</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.shrink_to_fit" target="_blank" rel="noopener">shrink_to_fit</a> i <a href="https://doc.rust-lang.org/error_codes/E0599.html" target="_blank" rel="noopener">E0599</a>.</p>`],
      ],
    },
  });
})();
