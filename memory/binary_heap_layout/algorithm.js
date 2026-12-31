// BinaryHeap in memory: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js, a ispod njega je isti niz kao stablo.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const inner = (name, ...vars) => ({ name, vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, GONE = { moved: true };
  const START = "pub fn run(nums: &[i32]) -> String {", MAKE = "BinaryHeap::from(nums.to_vec());";
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const show = (a) => `[${a.join(", ")}]`;

  // ---------- pravila gomile, ista kao u biblioteci ----------
  const up = (i) => (i - 1) >> 1;
  /** Spuštanje broja sa mesta `i` unutar prvih `end`. Vraća nov niz i mesta kroz koja je prošao. */
  const down = (list, i, end = list.length) => {
    const a = [...list], path = [i];
    for (;;) {
      let c = 2 * i + 1;
      if (c >= end) break;
      if (c + 1 < end && a[c + 1] >= a[c]) c++;
      if (a[i] >= a[c]) break;
      [a[i], a[c]] = [a[c], a[i]];
      path.push((i = c));
    }
    return { a, path };
  };
  const steps = (list) => {
    const out = [];
    for (let i = (list.length >> 1) - 1, a = list; i >= 0; i--) { const next = down(a, i); out.push({ i, before: a, ...next }); a = next.a; }
    return out;
  };
  const heaped = (list) => steps(list).at(-1).a;

  // ---------- crtež ----------
  const TREE = 196;
  /** Isti niz kao stablo. Uz svako polje je njegovo mesto u bloku. `end` je broj polja koja su još u gomili. */
  const treeOf = ({ a, on = {}, end = a.length }, top) => {
    const spot = (i) => { const level = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** level; return [(760 * (k + 0.5)) / 2 ** level, top + 26 + level * 56]; };
    const m = [mark.text("tt", 10, top + 16, "isti blok kao stablo", { cls: "label", size: 14 }), mark.text("th", 750, top + 16, "u zagradi: mesto u bloku", { cls: "label", size: 12, anchor: "end" })];
    a.slice(0, end).forEach((x, i) => {
      const [cx, y] = spot(i);
      if (i) { const [px, py] = spot(up(i)); m.push(mark.link(`te${i}`, px, py + 33, cx, y - 2, {})); }
      m.push(mark.cell(`tc${i}`, cx - 21, y, 42, 30, x, { size: 15, state: on[i] ?? "seen" }), mark.text(`ti${i}`, cx + 28, y + 20, `[${i}]`, { size: 13 }));
    });
    return m;
  };
  /** Scena sa stablom ispod memorije. Kadar bez `tree` ima prazno stablo. */
  const pic = (height, tree = TREE) => ({ height: height + tree, draw: (f) => [...LC.memory(f, height), ...(f.tree ? treeOf(f.tree, height) : [])] });
  const lit = (list, state = "active") => Object.fromEntries(list.map((i) => [i, state]));
  const block = (a, o = {}) => ({ id: "h", title: `${a.length} brojeva po 4 bajta`, cells: a, ...o });
  const vec = (name, a, o = {}) => v(name, `ptr, len ${o.len ?? a.length}, cap ${o.cap ?? a.length}`, { to: "h", ...o });
  const slice = (a, o = {}) => v("a", `ptr, len ${a.length}`, { to: "h", borrow: true, ...o });
  /** Kadar sa jednim blokom; ista polja su istaknuta i u bloku i u stablu. */
  const at = (stack, a, on, hl, say, o = {}) => ({ stack, heap: [block(a, { on: Object.fromEntries(a.map((_, i) => [i, on[i] ?? "seen"])), ...o.block })], count: [1, 0], hl: [hl].flat(), say, ...(o.flat ? {} : { tree: { a, on, end: o.end } }) });
  const begin = (say) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const finish = (a, hl, say, answer) => ({ stack: [], heap: [block(a, FREED)], count: [1, 1], hl: [hl], say, answer });

  // ---------- 1. u mestu ----------
  const inPlace = {
    id: "u-mestu", tab: "1. Iz niza", name: "Gomila iz niza", file: "from_vec", title: "Novog bloka nema, samo drugačiji red", ...pic(236),
    lead: "<code>BinaryHeap</code> je <code>Vec</code> kome se brojevi drže u posebnom redu. Kad se napravi od niza, preuzme njegov blok i brojeve ispremešta u njemu.",
    pro: "Nijedna nova alokacija, i nijedna adresa u podacima", con: "Prvobitni red je izgubljen",
    article: [
      ["Koji je to red", `<p>Broj na mestu ${code("i")} je najviše koliko i onaj na mestu ${code("(i - 1) / 2")}. To je ceo uslov. O brojevima koji nisu jedan iznad drugog u stablu ne kaže ništa, pa blok na kraju nije uređen. Ovaj uslov, i zašto je dovoljan, objašnjava <a href="../../data_structures/binary_heap/index.html">Binary heap</a>. Tamo se struktura zove i <b>gomila</b>; tako je i ovde, da se ne pomeša sa delom memorije.</p>`],
      ["Zašto se kreće od sredine", `<p>Mesta u drugoj polovini bloka nemaju decu, pa nemaju ni šta da pokvare. Prvo mesto koje ima dete je ${code("len / 2 - 1")}. Odatle se ide unazad: kad na red dođe neko mesto, ono ispod njega je već sređeno.</p>`],
      ["Isti blok, provereno", `<p>Test ${code("the_block_never_changes")} poredi adresu bloka: ${code("from")}, ${code("into_vec")} i ${code("into_sorted_vec")} je ne menjaju. Od niza <code>[20, 70, 10]</code> preko ${code("BinaryHeap::from([20, 70, 10])")} se, naprotiv, prvo pravi ${code("Vec")}, jer niz stalne dužine nema blok koji bi se preuzeo.</p>`],
      ["Šta je na stack-u", `<p>24 bajta: adresa, dužina i kapacitet, isto kao kod ${code("Vec")}-a. U biblioteci je ${code("BinaryHeap")} struktura sa jednim poljem, ${code("data: Vec<T>")}.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, FROM = "let heap = BinaryHeap::from(list);", moved = v("list", "", GONE), last = heaped(nums);
      return [
        begin(`Prazan okvir. Stižu brojevi ${code(show(nums))}.`),
        at([run(vec("list", nums, ON))], nums, {}, "let list = nums.to_vec();", `Običan niz: vlasnik na stack-u, brojevi u jednom bloku. Ispod je isti blok nacrtan kao stablo. Red gomile još ne važi, i veze za sada samo pokazuju ko bi bio iznad koga.`),
        ...steps(nums).map(({ i, before, a, path }, k) => at([run(moved), inner("from", vec("heap", a), v("n", i, ON))], a, lit(path, path.length > 1 ? "active" : "compare"), FROM,
          `${k ? "" : `Blok je preuzet, i od sada se radi u njemu. Kreće se od poslednjeg mesta koje ima dete. `}Mesto ${code(i)}, broj ${code(before[i])}: ${path.length > 1 ? `${2 * i + 2 < n ? "nije veći od oba deteta, pa menja mesto sa većim" : "jedino dete je veće, pa menjaju mesta"}${path.length > 2 ? ", i tako redom" : ""}. Stiže na mesto ${code(path.at(-1))}.` : `nijedno dete nije veće, pa ostaje gde jeste.`}`)),
        at([run(moved, vec("heap", last, ON))], last, lit([0], "found"), FROM, `Gotovo: na početku bloka je najveći, ${code(last[0])}. Brojač i dalje pokazuje jednu alokaciju, onu od ${code("to_vec")}.`),
        at([run(moved, v("heap", "", GONE), vec("order", last, ON))], last, {}, "let order = heap.into_vec();", `Nazad u ${code("Vec")}, opet isti blok. Ništa nije ispremeštano, pa se vidi red kakav gomila drži.`),
        finish(last, 'format!("{order:?}")', `Rezultat je ${code(show(last))}.`, show(last)),
      ];
    },
  };

  // ---------- 2. deca računom ----------
  const kids = {
    id: "deca", tab: "2. Deca računom", name: "Deca računom", file: "children", title: "Ko je ispod koga ne piše nigde", ...pic(270),
    lead: "Stablo od čvorova pamti adrese dece. Ovde se do deteta stiže računom: od mesta <code>i</code> su to <code>2i + 1</code> i <code>2i + 2</code>.",
    pro: "Ceo prostor bloka zauzimaju sami brojevi", con: "Radi samo dok u nizu nema rupa",
    article: [
      ["Zašto račun izlazi tačno", `<p>Nivoi stoje u bloku jedan za drugim, i svaki je dvostruko širi od prethodnog. Ispred mesta ${code("i")} ima ${code("i")} čvorova, a svaki od njih ima po dvoje dece koja u bloku dolaze pre dece broja sa mesta ${code("i")}. Uz koren, koji nije ničije dete, to je ${code("2i + 1")} zauzetih mesta. Levo dete je zato baš na mestu ${code("2i + 1")}, a desno odmah iza.</p>`],
      ["Koliko se štedi", `<p>Čvor sa brojem i dve adrese, <code>struct Node { value: i32, left: Option&lt;Box&lt;Node&gt;&gt;, right: Option&lt;Box&lt;Node&gt;&gt; }</code>, ima 24 bajta i svoj blok. Ovde broj zauzima četiri. Kako izgleda kad svaki čvor ima svoj blok: <a href="../box_list/index.html">Box and linked nodes</a>.</p>`],
      ["Cena: nema rupa", `<p>Na mestu ${code("2i + 1")} mora da bude baš dete, pa niz mora da bude pun od početka do kraja. Zato ${code("pop")} na vrh stavi <b>poslednji</b> broj: to je jedini koji sme da nestane sa svog mesta. Stablo koje bi raslo samo na jednu stranu ovako ne bi moglo da se čuva bez velikog praznog prostora.</p>`],
      ["Deca su blizu, ali ne zauvek", `<p>Dva deteta istog roditelja su uvek jedno do drugog. Razmak od roditelja do dece raste sa ${code("i")}, pa su u velikoj gomili to udaljena mesta istog bloka. Šta to znači za procesor, vidi <a href="../cache_lines/index.html">Cache lines</a>.</p>`],
      ["as_slice", `<p>${code("BinaryHeap::as_slice")} daje pogled na ceo blok, bez ikakvog posla. Postoji od izdanja 1.80. Pogled za izmenu ne postoji, jer bi kroz njega mogao da se pokvari red.</p>`],
    ],
    frames({ nums }) {
      const a = heaped(nums), n = a.length, H = (o) => vec("heap", a, o), SLICE = "let a = heap.as_slice();";
      const f = [
        begin(`Prazan okvir. Zadatak: od vrha, uvek u veće dete, sići do dna.`),
        at([run(H(ON))], a, {}, MAKE, `Gomila, napravljena kao u prvom programu. U bloku su samo brojevi. Linije na donjoj slici ne postoje u memoriji.`),
        at([run(H(), slice(a, ON), v("i", 0, ON))], a, lit([0]), [SLICE, "let mut i = 0;"], `${code("a")} je pogled na isti blok, a ${code("i")} je mesto na kome smo. Kreće se od vrha.`),
      ];
      let i = 0;
      while (2 * i + 1 < n) {
        const l = 2 * i + 1, r = l + 1, from = i, both = r < n;
        i = both && a[r] > a[l] ? r : l;
        f.push(at([run(H(), slice(a), v("i", i, ON))], a, { [l]: "compare", ...(both ? { [r]: "compare" } : {}), [from]: "active", [i]: "found" }, ["let left = 2 * i + 1;", "i = if go_right { right } else { left };"],
          `Od mesta ${code(from)}: levo dete je na ${code(`2 · ${from} + 1 = ${l}`)}, ${both ? `desno na ${code(r)}. Veće je ${code(a[i])}, pa je novo ${code("i")} jednako ${code(i)}.` : `a mesto ${code(r)} je već iza kraja. Ostaje levo, ${code(a[l])}, pa je novo ${code("i")} jednako ${code(i)}.`} Nijedna adresa nije pročitana.`));
      }
      const p = up(i);
      f.push(at([run(H(), slice(a), v("i", i), v("parent", p, ON))], a, { [i]: "active", [p]: "found" }, "let parent = (i - 1) / 2;", `Mesto ${code(i)} nema dece, jer je ${code(`2 · ${i} + 1`)} iza kraja. I nazad se ide računom: roditelj je na ${code(p)}. Deljenje odseca ostatak, pa isti red važi i za levo i za desno dete.`));
      f.push(finish(a, 'format!("dno {i}, roditelj {parent}")', `Rezultat je ${code(`dno ${i}, roditelj ${p}`)}. Kroz celo stablo se prošlo uz jedan broj, ${code("i")}.`, `dno ${i}, roditelj ${p}`));
      return f;
    },
  };

  // ---------- 3. push u pun blok ----------
  const push = {
    id: "seoba", tab: "3. Nov blok", name: "Nov broj u pun blok", file: "pushing", title: "Blok se preselio, a stablo to nije primetilo", ...pic(250, TREE + 44),
    lead: "Nov broj ide na kraj, a kraja nema: blok je pun. Traži se veći, i svi brojevi prelaze na nove adrese. Mesta u nizu ostaju ista, pa ništa ne treba popravljati.",
    pro: "Selidba ne kvari veze, jer su one račun", con: "Jedan push povremeno prepiše sve brojeve",
    article: [
      ["Šta bi bilo sa adresama", `<p>Da svaki čvor pamti adresu dece unutar istog bloka, posle selidbe bi sve pokazivale na oslobođeno mesto. Indeks preživi, jer se računa od početka bloka, ma gde on bio. Ista ideja, za proizvoljno stablo ili graf: <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>.</p>`],
      ["Rast je isti kao kod Vec-a", `<p>${code("push")} iznutra zove ${code("Vec::push")}, pa se pun blok udvostruči (test ${code("size_and_growth")}). Zašto baš duplo i koliko to košta u proseku: <a href="../vec_growth/index.html">Vec growth and reallocation</a>. Kad je broj elemenata poznat, ${code("BinaryHeap::with_capacity")} traži sve odjednom.</p>`],
      ["Na slici i u stvarnosti", `<p>Nacrtana su dva bloka, stari i novi. Alokator sme i da proširi postojeći blok tamo gde jeste, ako iza njega ima mesta. Program razliku ne vidi.</p>`],
      ["Posle vađenja blok ostaje", `<p>${code("pop")} smanji ${code("len")}, a kapacitet ne dira (test ${code("pop_keeps_the_block")}). Gomila koja je jednom narasla drži taj prostor dok se ne pozove ${code("shrink_to_fit")}. Kod ${code("BTreeMap")} je drugačije: <a href="../btree_map_layout/index.html#spajanje">prazni čvorovi se vraćaju</a>.</p>`],
    ],
    frames({ nums }) {
      const a = heaped(nums), n = a.length, PUSH = "heap.push(99);", old = { id: "old", title: "stari blok", cells: a, ...FREED };
      const big = (b, on) => ({ heap: [old, { id: "h", title: `mesta: ${2 * n}, zauzeto: ${n + 1}`, cells: b, cap: 2 * n, on: Object.fromEntries(b.map((_, i) => [i, on[i] ?? "seen"])) }], count: [2, 1], tree: { a: b, on } });
      const H = (o) => v("heap", `ptr, len ${n + 1}, cap ${2 * n}`, { to: "h", ...o });
      const f = [begin("Prazan okvir."),
        { stack: [run(v("heap", `ptr, len ${n}, cap ${n}`, { to: "old", ...ON }))], heap: [{ id: "old", title: `mesta: ${n}, zauzeto: ${n}`, cells: a }], count: [1, 0], hl: [MAKE], say: `Gomila od ${n} brojeva. Kapacitet je jednak dužini, pa slobodnog mesta nema.`, tree: { a } }];
      let b = [...a, 99], i = n;
      f.push({ stack: [run(H(ON)), inner("push", v("pos", i, ON))], hl: [PUSH], ...big(b, { [i]: "active" }), say: `Traži se dvostruko veći blok, brojevi se prepišu, a stari se vrati. 99 staje na prvo slobodno mesto, ${code(i)}. Svaki broj ima novu adresu, ali isto mesto u nizu, pa stablo izgleda kao i pre.` });
      while (i) {
        const p = up(i), low = b[p];
        b = [...b]; [b[i], b[p]] = [b[p], b[i]];
        f.push({ stack: [run(H()), inner("push", v("pos", p, ON))], hl: [PUSH], ...big(b, { [i]: "compare", [p]: "active" }), say: `Roditelj mesta ${code(i)} je na ${code(p)}, i tamo je ${code(low)}. 99 je veće, pa menjaju mesta${p ? "" : ", i sada je na vrhu"}. ${p ? "" : "Dalje nema kuda."}`.trim() });
        i = p;
      }
      f.push({ stack: [], heap: [old, { id: "h", title: "nov blok", cells: b, cap: 2 * n, ...FREED }], count: [2, 2], hl: ['format!("{:?}", heap.as_slice())'], say: `Rezultat je ${code(show(b))}. Promenili su se samo brojevi na putu od poslednjeg mesta do vrha.`, answer: show(b) });
      return f;
    },
  };

  // ---------- 4. sortiranje u istom bloku ----------
  const sort = {
    id: "redosled", tab: "4. Red u bloku", name: "Obilazak i uređen niz", file: "sorted", title: "iter ne ide od najvećeg ka najmanjem", ...pic(270),
    lead: "Najveći je prvi, pa se lako pomisli da je drugi u nizu drugi po veličini, a treći treći. Nije tako. Uređen red treba posebno napraviti, i to može u istom bloku.",
    pro: "Uređivanje ne traži dodatnu memoriju", con: "Posle njega gomile više nema",
    article: [
      ["Šta je sigurno o mestima", `<p>Na mestu 0 je najveći. Drugi po veličini je na mestu 1 ili 2, jer iznad njega sme da bude samo najveći. Treći već može da bude i na nekom od mesta 3 do 6. Dokumentacija za ${code("iter")} zato kaže da je redosled proizvoljan.</p>`],
      ["Kako radi into_sorted_vec", `<p>Najveći sa vrha zameni mesto sa poslednjim u gomili, i gomila se skrati za jedan. Broj koji je došao na vrh se spusti. Uređeni deo raste sa kraja bloka, a gomila se smanjuje sa iste strane, pa im je jedan blok dovoljan. To je drugi deo algoritma <a href="../../algorithms/heapsort/index.html">Heapsort</a>.</p>`],
      ["Rezultat je uzlazan", `<p>Najveći završi na kraju. Ako treba silazno, ${code("sorted.reverse()")}, ili obiđi sa ${code(".iter().rev()")}. Kad treba samo nekoliko najvećih, ne uređuj sve: toliko puta pozovi ${code("pop")}.</p>`],
      ["Kad gomila nije ni trebala", `<p>Ako svi brojevi stignu odjednom i svi trebaju po redu, ${code("sort_unstable")} nad ${code("Vec")}-om kaže isto to jednim redom. Gomila ima smisla kad se dodavanja i vađenja smenjuju. Brzina ovde nije merena.</p>`],
    ],
    frames({ nums }) {
      const first = heaped(nums), n = nums.length, big = [...nums].sort((x, y) => y - x), third = (o) => v("third", first[2], o), INTO = "let sorted = heap.into_sorted_vec();";
      const f = [begin("Prazan okvir."),
        at([run(vec("heap", first, ON))], first, lit([0], "found"), MAKE, `Gomila. Najveći, ${code(first[0])}, sigurno je na početku.`),
        at([run(vec("heap", first), third(ON))], first, lit([2], "compare"), "let third = heap.iter().nth(2).copied().unwrap_or(0);", `Treći u obilasku je ${code(first[2])}, a treći po veličini je ${code(big[2])}. ${first[2] === big[2] ? "Ovog puta su isti, ali to je slučajno: probaj prvi primer." : `${code("iter")} samo čita blok sleva nadesno.`}`)];
      let a = first;
      for (let end = n - 1; end > 0; end--) {
        const top = a[0], b = [...a];
        [b[0], b[end]] = [b[end], b[0]];
        a = down(b, 0, end).a;
        f.push(at([run(v("heap", "", GONE), third()), inner("into_sorted_vec", vec("self", a), v("end", end, ON))], a, lit(Array.from({ length: n - end }, (_, k) => end + k), "found"), INTO,
          end === n - 1 ? `Najveći, ${code(top)}, odlazi na poslednje mesto i tu ostaje. Gomila se skraćuje na prvih ${end}, a broj koji je došao na vrh se spušta gde mu je mesto.` : end > 1 ? `Sada je na vrhu bio ${code(top)}, i ide na mesto ${code(end)}. Istaknuti deo bloka je uređen, a ispred njega je i dalje gomila.` : `Ostala su dva broja: ${code(top)} ide na mesto 1, a najmanji je već na svom.`, { end }));
      }
      const all = lit(a.map((_, i) => i), "found");
      f.push(at([run(v("heap", "", GONE), third(), vec("sorted", a, ON))], a, all, INTO, `Isti blok, sada uređen od najmanjeg ka najvećem. Traženo je i dalje samo jednom.`, { end: 0, flat: true }));
      f.push(finish(a, 'format!("{third}, {sorted:?}")', `Rezultat su treći u obilasku i uređen niz: ${code(`${first[2]}, ${show(a)}`)}.`, `${first[2]}, ${show(a)}`));
      return f;
    },
  };

  // ---------- 5. izmena vrha ----------
  const change = {
    id: "izmena", tab: "5. Izmena vrha", name: "Izmena kroz peek_mut", file: "change_top", title: "Red se popravi kad pogled nestane", ...pic(270),
    lead: "Kroz <code>peek</code> vrh ne može da se menja. <code>peek_mut</code> to dozvoljava, a zauzvrat vraća poseban tip, koji na kraju svog bloka vrati broj na pravo mesto.",
    pro: "Izmena vrha bez vađenja i vraćanja", con: "Menja se samo vrh; do ostalih mesta nema puta",
    article: [
      ["Zašto ne običan &mut", `<p>Gomila ne bi saznala da se broj promenio. ${code("PeekMut")} je omotač: pušta do broja, a u svom ${code("drop")} pozove spuštanje. Isti oblik, gde kraj bloka obavi posao, opisuje <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>. Kroz ${code("peek")} je izmena greška E0594, primer je u ${code("lib.rs")}.</p>`],
      ["Zašto je len u međuvremenu 1", `<p>Ako neko ${code("top")} zaboravi preko ${code("mem::forget")}, popravka se nikad ne desi. Da gomila ni tada ne bi ostala pokvarena, pri prvoj izmeni se dužina privremeno smanji na jedan, a ${code("drop")} je vrati. Zaboravljen ${code("top")} tako ostavi gomilu sa jednim brojem, i ostale izgubi; test ${code("the_guard_repairs")} proverava oba slučaja. Dokumentacija obećava samo da ono što ostane jeste ispravna gomila.</p>`],
      ["Gde se koristi", `<p>Kad se vrh stalno zamenjuje, na primer pri čuvanju ${code("k")} najmanjih: ako je nov broj manji od vrha, upiši ga preko vrha. To je jedno spuštanje umesto ${code("pop")} pa ${code("push")}. Vrh može i da se izvadi dok ga držiš: ${code("PeekMut::pop(top)")}.</p>`],
      ["A broj u sredini?", `<p>Ne može se ni promeniti ni izbaciti po mestu, jer spolja niko ne zna gde je. Tri izlaza: dodaj nov par i stari preskoči kad dođe na vrh, izbaci sa ${code("retain")}, ili vodi evidenciju mesta, kao <a href="../../data_structures/indexed_heap/index.html">Indexed heap</a>.</p>`],
    ],
    frames({ nums }) {
      const a = heaped(nums), n = a.length, zero = [0, ...a.slice(1)], { a: fixed, path } = down(zero, 0), PEEK = "if let Some(mut top) = heap.peek_mut() {";
      const top = (o) => v("top", "adresa", { to: "run.heap", borrow: true, ...o });
      return [
        begin("Prazan okvir."),
        at([run(vec("heap", a, ON))], a, lit([0], "found"), MAKE, `Gomila, na vrhu je ${code(a[0])}.`),
        at([run(vec("heap", a), top(ON))], a, lit([0]), PEEK, `${code("top")} ne pokazuje pravo na broj, nego na ${code("heap")}. Zato zna koju gomilu treba da popravi, i zato ${code("heap")} do kraja bloka niko drugi ne može da koristi.`),
        at([run(vec("heap", a, { len: 1, cap: n, ...BAD }), top())], zero, lit([0], "compare"), "*top = 0;", `Na vrhu je 0, a ispod su veći: red je pokvaren. ${code("len")} je privremeno 1, pa i kad bi se popravka preskočila, gomila bi važila samo za to jedno mesto.`),
        at([run(vec("heap", fixed, ON))], fixed, lit(path), PEEK, `Kraj bloka. ${code("top")} nestaje, a njegov ${code("drop")} vraća dužinu i spušta 0 sa mesta 0 na mesto ${code(path.at(-1))}. Na svakom koraku je gore otišlo veće dete.`),
        finish(fixed, 'format!("{:?}", heap.as_slice())', `Rezultat je ${code(show(fixed))}. Na vrhu je opet najveći, ${code(fixed[0])}, a nijedan red programa to nije izričito tražio.`, show(fixed)),
      ];
    },
  };

  LC.start({
    title: "BinaryHeap in memory", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Stablo u običnom nizu, bez ijedne adrese: deca se nalaze računom, selidba bloka ne kvari ništa, a ni uređivanje ne traži nov blok.",
    main: { param: "nums", arg: ({ nums }) => ({ name: "nums", kind: "slice", length: nums.length, lit: show(nums), shown: show(nums), value: show(nums) }) },
    input: {
      fields: [{ id: "nums", label: "brojevi", size: 26 }],
      presets: [{ label: "Šest brojeva", values: { nums: "20, 70, 10, 60, 90, 40" } }, { label: "Uzlazno: najveći je na dnu", values: { nums: "1, 2, 3, 4, 5, 6, 7" } }, { label: "Već je gomila", values: { nums: "50, 40, 30, 20, 10" } }],
      parse({ nums }) {
        const list = nums.split(",").map((t) => t.trim()).filter(Boolean);
        if (list.length < 5 || list.length > 7 || !list.every((t) => /^\d{1,2}$/.test(t) && +t >= 1 && +t <= 98)) throw new Error("Od 5 do 7 brojeva, svaki od 1 do 98.");
        if (new Set(list.map(Number)).size !== list.length) throw new Error("Brojevi neka budu različiti.");
        return { nums: list.map(Number) };
      },
      random(rnd) {
        const want = 5 + Math.floor(rnd() * 3), out = new Set();
        while (out.size < want) out.add(1 + Math.floor(rnd() * 98));
        return { nums: [...out] };
      },
      valid({ nums }, answer, { id }) {
        const list = (t) => (/^\[(.*)\]$/.exec(t)?.[1] ?? "").split(", ").map(Number), up1 = (x, y) => x - y;
        const heap = (t, want) => { const a = list(t); return a.every((x, i) => !i || x < a[Math.floor((i - 1) / 2)]) && String([...a].sort(up1)) === String([...want].sort(up1)); };
        const max = Math.max(...nums), sorted = [...nums].sort(up1);
        if (id === "u-mestu") return heap(answer, nums);
        if (id === "seoba") return heap(answer, [...nums, 99]);
        if (id === "izmena") return heap(answer, [0, ...nums.filter((x) => x !== max)]);
        if (id === "redosled") return new RegExp(`^(${nums.join("|")}), `).test(answer) && answer.endsWith(show(sorted));
        const m = /^dno (\d), roditelj (\d)$/.exec(answer);
        return !!m && 2 * m[1] + 1 >= nums.length && [2 * m[2] + 1, 2 * m[2] + 2].includes(+m[1]);
      },
    },
    scenes: [inPlace, kids, push, sort, change],
    compare: {
      tab: "Pravila", verdictTitle: "Veze koje se računaju ne moraju da se čuvaju",
      verdict: () => `<table><thead><tr><th>od mesta ${code("i")}</th><th>račun</th><th>postoji ako je</th></tr></thead><tbody>
        <tr><td>roditelj</td><td>${code("(i - 1) / 2")}</td><td>${code("i > 0")}</td></tr>
        <tr><td>levo dete</td><td>${code("2 * i + 1")}</td><td>manje od ${code("len")}</td></tr>
        <tr><td>desno dete</td><td>${code("2 * i + 2")}</td><td>manje od ${code("len")}</td></tr></tbody></table>
        <table><thead><tr><th>poziv</th><th>blok na heap-u</th></tr></thead><tbody>
        <tr><td>${code("from(vec)")}, ${code("into_vec()")}, ${code("into_sorted_vec()")}</td><td>isti</td></tr>
        <tr><td>${code("push")}</td><td>isti dok ima mesta, inače dvostruko veći</td></tr>
        <tr><td>${code("pop")}</td><td>isti, i kapacitet ostaje</td></tr>
        <tr><td>${code("iter()")}, ${code("as_slice()")}</td><td>samo se čita, redom kojim stoji</td></tr>
        <tr><td>${code("peek_mut()")}</td><td>isti; red se popravi na kraju bloka programa</td></tr></tbody></table>
        <p>${code("BinaryHeap")} uzmi kad stalno treba <b>najveći</b> od onih koji čekaju. Kad treba i najmanji i najveći, ili ceo red, bolji je ${code("BTreeMap")} ili ${code("BTreeSet")}. Brzina ovde nije merena; merenje je na stranici <a href="../../data_structures/binary_heap/index.html">Binary heap</a>.</p>`,
      article: [
        ["Gomila najmanjih", `<p>${code("BinaryHeap<Reverse<i32>>")}: ${code("Reverse")} obrne poređenje, a u bloku i dalje stoje isti brojevi po četiri bajta. Omotač ne zauzima ništa, i nema druge strukture za najmanji.</p>`],
        ["Kad su elementi veliki", `<p>Pri spuštanju i dizanju se pomeraju celi elementi. ${code("String")} je tu 24 bajta, a slova ostaju gde su. Velika struktura se prepisuje cela, pa se u gomilu često stavlja par: prioritet i indeks, a strukture stoje u posebnom ${code("Vec")}-u.</p>`],
        ["Šta je obećano, a šta nije", `<p>Obećano je da je najveći na vrhu, i da pretvaranje od ${code("Vec")}-a i nazad ne traži memoriju. Tačan red ostalih u bloku nije, i na slici je onakav kakav daje biblioteka uz Rust 1.91. Program ne sme da se oslanja na njega.</p>`],
        ["Povezane stranice", `<ul><li><a href="../../data_structures/binary_heap/index.html"><b>Binary heap</b></a>: ista struktura od nule, svako ubacivanje i vađenje korak po korak, i merenje.</li>
          <li><a href="../../algorithms/heapsort/index.html"><b>Heapsort</b></a>: četvrti program kao samostalan algoritam.</li>
          <li><a href="../btree_map_layout/index.html"><b>BTreeMap in memory</b></a>: stablo koje adrese ipak čuva, ali po jednu na ceo čvor.</li>
          <li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: šta se dešava ispod kad blok postane mali.</li>
          <li><a href="../box_list/index.html"><b>Box and linked nodes</b></a>: suprotan izbor, adresa u svakom čvoru.</li>
          <li><a href="../../concepts/binaryheap.html"><b>BinaryHeap</b></a>: kako se koristi, i zadaci u kojima se javlja.</li><li><a href="../index_links/index.html"><b>Indices instead of pointers</b></a>: stablo kome su veze potrebne, ali ne moraju da budu adrese.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/collections/struct.BinaryHeap.html", "BinaryHeap")}, ${doc("std/collections/struct.BinaryHeap.html#method.into_sorted_vec", "into_sorted_vec")}, ${doc("std/collections/binary_heap/struct.PeekMut.html", "PeekMut")}, ${doc("std/collections/struct.BinaryHeap.html#method.as_slice", "as_slice")} i ${doc("error_codes/E0594.html", "E0594")}.</p>`],
      ],
    },
  });
})();
