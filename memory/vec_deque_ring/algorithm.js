// VecDeque in memory: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const NEW = "let mut q = VecDeque::with_capacity(4);", FILL = "q.extend([1, 2, 3, 4]);", START = "pub fn run(k: i32)", LOOP = ["q.pop_front();", "q.push_back(x);"];
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  /** Jedna promenljiva `q` u dva reda: ono što ima i Vec, i mesto prvog elementa. */
  const q = (len, cap, head, o = {}, h = {}) => [v("q", `ptr, len ${len}, cap ${cap}`, { to: "h", size: 24, ...o }), v("q.početak", `mesto ${head}`, { size: 8, ...h })];
  /** Blok u kome slobodno mesto može da bude i ispred elemenata: null je prazno. */
  const block = (slots, on = {}, o = {}) => ({ id: "h", title: `${slots.length} mesta po 4 bajta`, cap: slots.length, state: "idle", cells: slots.map((x) => x ?? "·"), on: Object.fromEntries(slots.map((x, i) => [i, on[i] ?? (x == null ? "ghost" : "seen")])), ...o });
  const all = (at, state) => Object.fromEntries(at.map((i) => [i, state]));
  const list = (xs) => `[${xs.join(", ")}]`, range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Pun blok pošto je i najstarijih izašlo i isto toliko novih ušlo. */
  const slots = (gone, came) => [0, 1, 2, 3].map((i) => (i < came ? 5 + i : i < gone ? null : i + 1));
  const first = (k) => range(k + 1, 5), second = (k) => range(5, 5 + k);
  const view = (name, xs, off, o = {}) => v(name, `ptr, len ${xs.length}`, { to: "h", off, borrow: true, ...o });
  /** Zajednički početak programa 3, 4 i 5: pun red, pa k puta izađe najstariji i uđe nov. */
  const setup = (k, say) => [begin(say),
    { stack: [run(...q(0, 4, 0, ON, ON))], heap: [block([null, null, null, null])], count: [1, 0], hl: [NEW], say: "Prazan red sa četiri mesta." },
    { stack: [run(...q(4, 4, 0, ON))], heap: [block(slots(0, 0), all(range(0, 4), "active"))], count: [1, 0], hl: [FILL], say: "Četiri broja, redom od mesta 0. Slobodnog mesta nema." },
    ...range(1, k + 1).map((i) => ({ stack: [run(...q(4, 4, i % 4, {}, ON), v("x", 4 + i, ON))], heap: [block(slots(i, i), { [i - 1]: "active" })], count: [1, 0], hl: LOOP, say: i === 1 ? `Izlazi ${code(1)}, a ${code(5)} staje na mesto koje je ostalo prazno. Početak reda je sada na mestu ${code(1)}.` : `Izlazi ${code(i)}, ulazi ${code(4 + i)}. Početak je na mestu ${code(i)}.` }))];

  const ring = {
    id: "krug", tab: "1. Dva dela", name: "Dva dela jednog bloka", file: "ring", title: "Red se prelomi preko ivice bloka", ...pic(260),
    lead: "<code>pop_front</code> ne pomera nikoga: pomeri se samo početak. Mesta ostaju prazna na početku bloka, i novi elementi dolaze baš na njih.",
    pro: "I početak i kraj se menjaju bez pomeranja ostalih", con: "Sadržaj više nije jedan isečak, nego dva",
    article: [
      ["Šta je na stack-u", `<p><code>VecDeque</code> je jedna promenljiva od 32 bajta: adresa, dužina i kapacitet kao kod <code>Vec</code>-a, i mesto na kome je prvi element. Na slici su to dva reda. Veličinu proverava test <code>four_words_on_the_stack</code>; redosled polja unutra nije važan i nije prikazan.</p>`],
      ["as_slices", `<p>Vraća dva isečka, redom: prvi je od početka reda, a drugi nastavlja od mesta 0. Ako prelom ne postoji, drugi je prazan. Ništa se ne prepisuje, jer su to samo dva pogleda.</p>`],
      ["Mesto po rednom broju", `<p><code>q[i]</code> radi: <code>VecDeque</code> dodaje <code>i</code> na početak, i kad pređe kraj bloka, nastavi od nule. Zato se u običnom kodu prelom ne vidi.</p>`],
      ["Kako se ovo pravi od nule", `<p>Račun mesta, zašto se pamti dužina i kako se bira veličina kruga su na stranici <a href="../../data_structures/ring_buffer/index.html">Ring buffer</a>. Ovde se gleda samo gotov tip iz <code>std</code>.</p>`],
    ],
    frames({ k }) {
      return [begin("Prazan okvir."),
        { stack: [run(...q(0, 4, 0, ON, ON))], heap: [block([null, null, null, null])], count: [1, 0], hl: [NEW], say: `Blok od četiri mesta. ${code("VecDeque")} uz adresu, dužinu i kapacitet pamti i <b>gde je prvi</b>.` },
        { stack: [run(...q(4, 4, 0, ON))], heap: [block(slots(0, 0), all(range(0, 4), "active"))], count: [1, 0], hl: [FILL], say: `Red je pun. Za sada izgleda isto kao ${code("Vec")}.` },
        ...range(1, k + 1).map((i) => ({ stack: [run(...q(4 - i, 4, i, ON, ON))], heap: [block(slots(i, 0), { [i]: "active" })], count: [1, 0], hl: ["q.pop_front();"], say: i === 1 ? `Izašao je ${code(1)}. Ostali se nisu pomerili; početak je sada mesto ${code(1)}. ${code("Vec")} bi ovde pomerio sve preostale ulevo.` : `Izašao je i ${code(i)}. Početak je mesto ${code(i)}.` })),
        ...range(1, k + 1).map((i) => ({ stack: [run(...q(4 - k + i, 4, k, ON), v("x", 4 + i, ON))], heap: [block(slots(k, i), { [i - 1]: "active" })], count: [1, 0], hl: ["q.push_back(x);"], say: i === 1 ? `${code(5)} ide na kraj reda. Iza mesta 3 nema ničega, pa kraj reda nastavlja od mesta ${code(0)}. Nov blok nije tražen.` : `${code(4 + i)} odmah iza njega, na mesto ${code(i - 1)}.` })),
        { stack: [run(...q(4, 4, k), view("first", first(k), 4 * k, ON), view("second", second(k), 0, ON))], heap: [block(slots(k, k), { ...all(range(k, 4), "active"), ...all(range(0, k), "found") })], count: [1, 0], hl: ["q.as_slices();"], say: `Dva pogleda u isti blok. Prvi počinje na mestu ${code(k)}, drugi na mestu 0. Tek zajedno, tim redom, daju ceo sadržaj.` },
        { stack: [], heap: [block(slots(k, k), {}, FREED)], count: [1, 1], answer: `${list(first(k))} ${list(second(k))}`, hl: ['format!("{first:?} {second:?}")'], say: `Redosled u redu je ${code([...first(k), ...second(k)].join(", "))}, a u memoriji ${code(slots(k, k).join(", "))}. Sve vreme je radio jedan blok.` },
      ];
    },
  };

  const front = {
    id: "samo-prvi", tab: "2. Samo prvi deo", name: "Zaboravljen drugi deo", file: "front", title: "Zbir je manji, a greške nema", ...pic(260),
    lead: "Uzet je samo prvi isečak iz <code>as_slices</code>. Dok se dodaje samo na kraj, to je sve. Čim nešto uđe ispred, deo elemenata nestane iz računa.",
    pro: "as_slices daje obične isečke bez premeštanja, kad se uzmu oba dela", con: "Uzeti samo .0 prolazi testove sve dok se red ne prelomi",
    article: [
      ["Zašto push_front pravi prelom", `<p>Ispred mesta 0 nema ničega, pa element ide na poslednje mesto bloka. Prvi <code>push_front</code> u neprazan red koji počinje na mestu 0 zato uvek napravi dva dela. Mesta proverava test <code>push_front_goes_to_the_end_of_the_block</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Kad je dovoljno proći redom: <code>q.iter()</code>, ili <code>q.range(a..b)</code> za deo. Prelom ne vidiš.</li><li>Kad trebaju isečci: <code>let (a, b) = q.as_slices();</code>, pa obradi oba.</li><li>Kad mora jedan: <code>make_contiguous</code>, sledeći program.</li></ul>`],
      ["Kako se greška otkriva", `<p>Test koji samo dodaje na kraj ne može da je nađe. Treba red iz koga je nešto izašlo i u koji je potom nešto ušlo, ili jedan <code>push_front</code>.</p>`],
    ],
    frames({ k }) {
      const at = (n) => [0, 1, 2, 3].map((i) => (i === 0 ? 5 : i > 3 - n ? 10 * (4 - i) : null)), part = 5 * k * (k + 1), head = (4 - k) % 4;
      return [begin("U redu čeka jedan posao, od 5 minuta. Zatim stižu hitni, i idu ispred njega."),
        { stack: [run(...q(0, 4, 0, ON, ON))], heap: [block([null, null, null, null])], count: [1, 0], hl: [NEW], say: "Prazan red sa četiri mesta." },
        { stack: [run(...q(1, 4, 0, ON))], heap: [block(at(0), { 0: "active" })], count: [1, 0], hl: ["q.push_back(5);"], say: `${code(5)} je na mestu 0. Jedan deo, i ${code("as_slices().0")} je zasad ceo red.` },
        ...range(1, k + 1).map((i) => ({ stack: [run(...q(1 + i, 4, 4 - i, ON, ON), v("x", i, ON))], heap: [block(at(i), { [4 - i]: "active" })], count: [1, 0], hl: ["q.push_front(10 * x);"], say: i === 1 ? `${code(10)} treba da bude prvi. Ispred mesta 0 nema ničega, pa staje na <b>poslednje</b> mesto bloka, i odatle red počinje.` : `${code(10 * i)} ide ispred njega, na mesto ${code(4 - i)}.` })),
        { stack: [run(...q(1 + k, 4, head), v("part", part, BAD))], heap: [block(at(k), { ...all(range(4 - k, 4), "active"), 0: "compare" })], count: [1, 0], hl: ["let part: i32 = q.as_slices().0.iter().sum();"], say: `Prvi isečak ide od mesta ${code(4 - k)} do kraja bloka. ${code(5)} je u drugom isečku, koji niko nije pogledao. Zbir je ${code(part)}.` },
        { stack: [run(...q(1 + k, 4, head), v("part", part, BAD), v("all", part + 5, { state: "found" }))], heap: [block(at(k), all([0, ...range(4 - k, 4)], "found"))], count: [1, 0], hl: ["let all: i32 = q.iter().sum();"], say: `${code("iter")} prođe oba dela, tačnim redom. Zbir je ${code(part + 5)}.` },
        { stack: [], heap: [block(at(k), {}, FREED)], count: [1, 1], answer: `${part} ${part + 5}`, hl: ['format!("{part} {all}")'], say: `Oba reda koda su se prevela i izvršila. Prvi daje pogrešan zbir, i ništa na to ne upozorava.` },
      ];
    },
  };

  const contiguous = {
    id: "jedan-deo", tab: "3. make_contiguous", name: "Spojeno u jedan deo", file: "contiguous", title: "Elementi se premeste, a blok ostaje isti", ...pic(260),
    lead: "Sortiranje traži jedan isečak <code>&amp;mut [T]</code>. <code>make_contiguous</code> premesti elemente unutar bloka tako da prelom nestane, i vrati baš takav isečak.",
    pro: "Posle toga radi sve što radi nad nizom, bez nove memorije", con: "Elementi se premeštaju, i to pri svakom novom prelomu",
    article: [
      ["Šta dokumentacija obećava", `<p>Da se memorija ne traži i da se redosled elemenata ne menja. Zato je <code>make_contiguous().sort()</code> uobičajen način da se red uredi. Test <code>make_contiguous_does_not_allocate</code> broji traženja, i proverava da je početak posle toga na mestu 0; samo mesto nije obećano.</p>`],
      ["Koliko dugo važi", `<p>Do sledećeg preloma. Kad opet nešto izađe sa početka i nešto uđe na kraj punog bloka, delova je ponovo dva. Zato ne pozivaj <code>make_contiguous</code> u svakom koraku petlje, nego kad je red popunjen.</p>`],
      ["Prelaz u Vec", `<p><code>Vec::from(q)</code> uradi isto to i zadrži blok. U suprotnom smeru, <code>VecDeque::from(vec)</code> samo preuzme blok, u O(1). Oba proverava test <code>to_vec_and_back</code>.</p>`],
      ["Kad je bolje bez toga", `<p>Ako se posle sortiranja više ništa ne vadi sa početka, od reda je ostao običan niz: pređi na <code>Vec</code>. Ako stalno treba najmanji, a stalno stižu novi, uzmi <a href="../../concepts/binaryheap.html">BinaryHeap</a>.</p>`],
    ],
    frames({ k }) {
      const now = [...first(k), ...second(k)], down = [...now].reverse(), A = (o) => view("all", now, 0, { borrow: true, ...o });
      return [...setup(k, "Treba urediti red od najvećeg ka najmanjem."),
        { stack: [run(...q(4, 4, 0, {}, ON), A(ON))], heap: [block(now, all(range(0, 4), "active"))], count: [1, 0], hl: ["let all = q.make_contiguous();"], say: `Bilo je ${code(slots(k, k).join(", "))}, a sada je ${code(now.join(", "))}: početak je na mestu 0. Brojač ispod slike se nije promenio, dakle blok je isti.` },
        { stack: [run(...q(4, 4, 0), A())], heap: [block(down, all(range(0, 4), "active"))], count: [1, 0], hl: ["all.sort_by(|a, b| b.cmp(a));"], say: `${code("all")} je običan ${code("&mut [i32]")}, pa radi sve što i kod niza. Redosled je okrenut.` },
        { stack: [], heap: [block(down, {}, FREED)], count: [1, 1], answer: list(down), hl: ['format!("{q:?}")'], say: `Pozajmica ${code("all")} se više ne koristi, pa ${code("q")} opet sme da se čita. I on vidi novi redosled, jer je to isti blok.` },
      ];
    },
  };

  const growing = {
    id: "rast", tab: "4. Rast", name: "Pun red i još jedan", file: "growing", title: "Veći blok, a prelom može da ostane", ...pic(300),
    lead: "Kad su sva mesta zauzeta, traži se dvaput veći blok, kao kod <code>Vec</code>-a. Pošto se novo mesto pojavi na kraju bloka, jedan od dva dela mora da se premesti.",
    pro: "Udvostručavanje: seljenja su sve ređa kako red raste", con: "Ko računa da je posle rasta red u jednom delu, greši",
    article: [
      ["Zašto ne može samo da se produži", `<p>Prvi deo se završavao na ivici starog bloka, a drugi počinjao od 0. U većem bloku ivica je dalje, pa bi se posle prvog dela pojavila rupa. Zato se posle seljenja jedan deo pomeri: ili drugi iza prvog, ili prvi na sam kraj novog bloka.</p>`],
      ["Koji deo se pomera", `<p>Na ovom prevodiocu onaj koji je kraći; kad su jednaki, prvi. Kad je <code>k</code> 1, drugi deo ima jedan broj, on se premesti i prelom nestane. Za 2 i 3 se prvi deo premesti na kraj, i prelom ostane. Mesta su izmerena u testu <code>growth_keeps_two_parts</code>, a dokumentacija ih ne obećava.</p>`],
      ["Poređenje sa prstenom od nule", `<p>Naša <a href="../../data_structures/ring_buffer/index.html">izvedba</a> pri rastu sve zarotira na mesto 0. To je lakše objasniti, ali pomera više elemenata.</p>`],
      ["Kako se rast izbegne", `<p>Ako je najveća dužina poznata, <code>VecDeque::with_capacity(n)</code>. Kapacitet je tu bar <code>n</code>. Red koji naizmenično prima i pušta, a nikad ne pređe kapacitet, radi u istom bloku zauvek.</p>`],
    ],
    frames({ k }) {
      const old = { id: "h", title: "staro mesto", cells: [], ...FREED }, f = first(k), g = [...second(k), 9], moved = k > 1, at = moved ? 4 + k : 1;
      const cells = (last) => { const out = Array(8).fill(null); f.forEach((x, i) => { out[at + i] = x; }); (last ? g : second(k)).forEach((x, i) => { out[moved ? i : 4 + i] = x; }); return out; };
      const big = (last, on, o) => ({ ...block(cells(last), on, o), id: "h2" }), Q = (len, o, h) => q(len, 8, at, { to: "h2", ...o }, h);
      const a = moved ? f : [...f, ...g], b = moved ? g : [], firstAt = range(at, at + f.length), nine = moved ? k : 5;
      const seconds = moved ? range(0, k + 1) : [], firsts = moved ? firstAt : range(1, 6);
      return [...setup(k, "Isti pun red, a potom stiže još jedan broj."),
        { stack: [run(...Q(4, ON, ON))], heap: [old, big(false, all(moved ? firstAt : [4], "active"))], count: [2, 1], hl: ["q.push_back(9);"], say: moved ? `Mesta nema, pa se traži blok od osam. Drugi deo, ${code(second(k).join(", "))}, ostaje na početku, a prvi deo, ${code(f.join(", "))}, ide na <b>kraj</b> novog bloka. Početak je mesto ${code(at)}.` : `Mesta nema, pa se traži blok od osam. Prvi deo ostaje gde je bio, a ${code(5)} se sa mesta 0 premešta <b>iza njega</b>. Prelom je nestao, a mesto 0 je ostalo prazno.` },
        { stack: [run(...Q(5, ON))], heap: [old, big(true, { [nine]: "active" })], count: [2, 1], hl: ["q.push_back(9);"], say: `Tek sada ulazi ${code(9)}, na mesto ${code(nine)}, odmah iza poslednjeg.` },
        { stack: [run(...Q(5), view("first", a, 4 * at, { to: "h2", ...ON }), view("second", b, 0, { to: "h2", ...ON }))], heap: [old, big(true, { ...all(firsts, "active"), ...all(seconds, "found") })], count: [2, 1], hl: ["q.as_slices();"], say: moved ? `Delova je i dalje dva: slobodna mesta su u sredini. Rast nije ispravio red.` : `Ovog puta je sve u prvom delu, a drugi je prazan.` },
        { stack: [], heap: [old, big(true, {}, FREED)], count: [2, 2], answer: `${list(a)} ${list(b)}`, hl: ['format!("{first:?} {second:?}")'], say: moved ? `Dva bloka tražena, dva oslobođena. Probaj sa ${code("k = 1")}: tamo posle rasta ostane jedan deo.` : `Dva bloka tražena, dva oslobođena. Probaj sa ${code("k = 2")}: tamo prelom ostane i posle rasta.` },
      ];
    },
  };

  const ERR = "E0308: umesto opsega se očekuje jedno mesto";
  const wrong = {
    id: "greska", tab: "5. E0308", name: "&q[..]", file: "one_slice", fails: "E0308", title: "Jedan isečak preko dva dela ne postoji", ...pic(290),
    lead: "Funkcija traži <code>&amp;[i32]</code>. Kod <code>Vec</code>-a se napiše <code>&amp;v[..]</code>. Kod <code>VecDeque</code>-a u uglastim zagradama sme da stoji samo jedan broj.",
    pro: "Ne može da se dobije isečak u kome su elementi pogrešnim redom", con: "Funkcija koja prima &[T] ne prima red bez dodatnog koraka",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0308]: mismatched types</code>, a ispod opsega <code>expected \`usize\`, found \`RangeFull\`</code>.</p>`],
      ["Zašto to ne može da se doda", `<p>Isečak je adresa i dužina, pa mora da bude neprekidan. Preko preloma bi jedini način bio da se elementi prvo premeste, a za to treba <code>&amp;mut</code>. Zapis <code>&amp;q[..]</code> ima samo <code>&amp;</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Pozovi funkciju za oba dela i spoji rezultate: <code>let (a, b) = q.as_slices(); total(a) + total(b)</code>. Radi kad se rezultat delova lako spaja, kao kod zbira.</li><li><code>total(q.make_contiguous())</code>, ako sme da se menja.</li><li>Neka funkcija prima <code>impl Iterator&lt;Item = &amp;i32&gt;</code>, pa joj predaj <code>q.iter()</code>.</li></ul>`],
    ],
    frames({ k }) {
      return [...setup(k, "Isti red, a treba ga predati funkciji koja sabira isečak."),
        { stack: [run(...q(4, 4, k, BAD))], heap: [block(slots(k, k))], count: [1, 0], error: ERR, hl: ["total(&q[..])"], say: `Prevodilac staje ovde. Sledeća slika pokazuje šta bi isečak od početka reda obuhvatio.` },
        { stack: [run(...q(4, 4, k)), { name: "total", vars: [v("part", "ptr, len 4", { to: "h", off: 4 * k, bad: true, ...BAD })] }], heap: [block(slots(k, k), { ...all(range(k, 4), "active"), ...all(range(0, k), "compare") })], count: [1, 0], error: ERR, answer: "ne prevodi se: E0308", hl: ["fn total(part: &[i32]) -> i32 {"], say: `Od mesta ${code(k)}, četiri broja zaredom: do kraja bloka mesta ima samo za ${code(4 - k)}, pa bi isečak čitao i <b>preko kraja</b>. Ostali brojevi su na početku, gde isečak ne ume da se vrati.` },
      ];
    },
  };

  LC.start({
    title: "VecDeque in memory", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Red u jednom bloku čiji sadržaj može da bude u dva dela: as_slices, make_contiguous, i šta se premesti kad red poraste.",
    main: { param: "k", number: false, arg: ({ k }) => ({ name: "count", kind: "copy", lit: String(k), shown: String(k), value: k }) },
    input: {
      fields: [{ id: "k", label: "koliko izađe i uđe", size: 4 }],
      presets: [{ label: "Dva", values: { k: "2" } }, { label: "Jedan", values: { k: "1" } }, { label: "Tri", values: { k: "3" } }],
      parse({ k }) {
        if (!/^\s*[1-3]\s*$/.test(k)) throw new Error("Broj od 1 do 3. Kapacitet je 4, a sa 0 ili 4 preloma ne bi bilo.");
        return { k: Number(k) };
      },
      random: (rnd) => ({ k: 1 + Math.floor(rnd() * 3) }),
      valid: ({ k }, answer, { id }) => answer === {
        krug: ["[2, 3, 4] [5]", "[3, 4] [5, 6]", "[4] [5, 6, 7]"], "samo-prvi": ["10 15", "30 35", "60 65"], "jedan-deo": ["[5, 4, 3, 2]", "[6, 5, 4, 3]", "[7, 6, 5, 4]"],
        rast: ["[2, 3, 4, 5, 9] []", "[3, 4] [5, 6, 9]", "[4] [5, 6, 7, 9]"], greska: Array(3).fill("ne prevodi se: E0308"),
      }[id][k - 1],
    },
    scenes: [ring, front, contiguous, growing, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Jedan blok, najviše dva dela",
      verdict: () => `<table><thead><tr><th>treba ti</th><th>uzmi</th><th>premeštanje elemenata</th></tr></thead><tbody>
        <tr><td>dodaj ili skini na bilo kom kraju</td><td><code>push_*</code>, <code>pop_*</code></td><td>nema ga, osim pri rastu</td></tr>
        <tr><td>prođi redom</td><td><code>iter</code>, <code>range</code></td><td>nema ga</td></tr>
        <tr><td>oba dela kao isečci</td><td><code>as_slices</code></td><td>nema ga</td></tr>
        <tr><td>jedan isečak</td><td><code>make_contiguous</code></td><td>ako prelom postoji</td></tr>
        <tr><td>običan niz</td><td><code>Vec::from(q)</code></td><td>ako početak nije na mestu 0</td></tr></tbody></table>
        <p>Dok koristiš samo prve dve vrste, prelom ne moraš ni da znaš. Važan postaje kad neko traži <code>&amp;[T]</code>: tada uzmi <b>oba</b> dela ili ih spoji.</p>`,
      article: [
        ["Kad je Vec bolji", `<p>Ako se dodaje i skida samo na kraju, početak se nikad ne pomera i četvrta reč na stack-u ničemu ne služi. <code>Vec</code> je tada prostiji, i odmah je isečak. Isto važi kad se sve doda, pa samo jednom pročita redom.</p>`],
        ["Šta ovde nije rečeno", `<p>Brzina nije merena na ovoj stranici. Koliko elemenata se premesti vidi se sa slike. Merenje reda na velikom broju operacija je na stranici <a href="../../data_structures/ring_buffer/index.html">Ring buffer</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../../data_structures/ring_buffer/index.html"><b>Ring buffer</b></a>: ista zamisao napravljena od nule.</li><li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: rast kad je početak uvek na mestu 0.</li><li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: isečak kao adresa i dužina.</li><li><a href="../../concepts/vecdeque.html"><b>VecDeque</b></a> i <a href="../../concepts/red.html"><b>Queue</b></a>: kao pojmovi, sa zadacima.</li><li><a href="../vec_reuse/index.html"><b>Reusing a Vec</b></a>: kapacitet koji ostaje posle pražnjenja.</li><li><a href="../mutable_slices/index.html"><b>Mutable sub-slices</b></a>: dva dela istog bloka koja se menjaju odvojeno.</li><li><a href="../vec_insert_remove/index.html"><b>Vec insert and remove</b></a>: zašto <code>remove(0)</code> pomera sve.</li><li><a href="../linked_list_layout/index.html"><b>LinkedList in memory</b></a>: dodavanje na oba kraja uz poseban blok za svaki član.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/collections/struct.VecDeque.html#method.as_slices" target="_blank" rel="noopener">as_slices</a>, <a href="https://doc.rust-lang.org/std/collections/struct.VecDeque.html#method.make_contiguous" target="_blank" rel="noopener">make_contiguous</a>, <a href="https://doc.rust-lang.org/std/collections/struct.VecDeque.html#method.range" target="_blank" rel="noopener">range</a> i <a href="https://doc.rust-lang.org/error_codes/E0308.html" target="_blank" rel="noopener">E0308</a>.</p>`],
      ],
    },
  });
})();
