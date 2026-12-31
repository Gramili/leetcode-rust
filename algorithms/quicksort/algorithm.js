// Quicksort: pivot sa ivice, medijana od tri, nasumičan pivot sa tri dela. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 44, P = 54, AREA = 110, Y = 76, BARS = 178, STEP = 20;
  const left = (i, n) => AREA + (W - 24 - AREA - (n * P - (P - S))) / 2 + i * P;
  const sorted = (nums) => [...nums].sort((a, b) => a - b);
  const sortedText = (nums) => sorted(nums).join(", ");
  const list = (a) => `[${a.join(", ")}]`;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const elements = (n) => `${n} ${plural(n, "element", "elementa", "elemenata")}`;
  const pairs = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  // Jednaki brojevi dobijaju slova a, b, c po redosledu na ulazu, da se vidi da li ga zadržavaju.
  const items = (nums) => nums.map((v, id) => {
    const same = nums.filter((x) => x === v).length > 1;
    return { v, id, t: same ? `${v}${"abcdefghij"[nums.slice(0, id).filter((x) => x === v).length]}` : String(v) };
  });
  const worst = (n) => (n * (n - 1)) / 2;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const P215 = "../../problems/leetcode_0215_kth_largest_element_in_an_array/index.html#izbor";
  const P75 = "../../problems/leetcode_0075_sort_colors/index.html#zastava";

  // ---------- 0. zadatak ----------
  /** Podele kad pivot svaki put padne na zadato mesto: { lo, len, d }. */
  function splits(n, place) {
    const out = [];
    const go = (lo, len, d) => {
      if (len < 2) return;
      out.push({ lo, len, d });
      const l = place(len);
      go(lo, l, d + 1);
      go(lo + l + 1, len - 1 - l, d + 1);
    };
    go(0, n, 0);
    return out;
  }
  const cost = (parts) => parts.reduce((s, p) => s + p.len - 1, 0);

  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedna podela: jedan broj je na svom mestu, a dve strane se više ne mešaju", height: 372,
    lead: "Dat je niz brojeva. Poređaj ih od najmanjeg do najvećeg, u istom nizu i <b>bez pomoćnog niza</b>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Posao je isti kao na stranici <a href="../merge_sort/index.html">Merge sort</a>: isti brojevi, rastućim redom, u istom nizu. Razlika je u zabrani. Spajanju treba pomoćni niz iste dužine, a ovde ga nema.</p>
        <p>Zato se ideja okreće. Spajanje prvo reši polovine, pa ceo posao uradi na kraju. Quicksort ceo posao uradi na početku, dok deli, pa na kraju nema šta da se spaja.</p>`],
      ["Ključno zapažanje", `
        <p>Izaberi bilo koji broj i nazovi ga <b>pivot</b>. Sve manje prebaci levo od njega, a ostale desno. Niz još nije uređen, ali dve stvari su zauvek rešene:</p>
        <ul><li><b>Pivot je na konačnom mestu.</b> Levo od njega su tačno oni koji su manji, i u uređenom nizu bi ih bilo isto toliko.</li>
        <li><b>Levi i desni se nikad više ne porede.</b> Svaki levi je manji od pivota, a nijedan desni nije. Odnos između njih se zna, a da ih niko nije uporedio.</li></ul>
        <p>Drugo je razlog što je algoritam brz. Ako je levo 5.000 brojeva i desno 5.000, jednim prolazom od 10.000 poređenja rešeno je 25 miliona parova.</p>`],
      ["Šta odlučuje o brzini", `
        <p>Ušteda je proizvod dužina dve strane, pa zavisi od toga gde pivot padne. Na slici su oba kraja. Kad je pivot u sredini, podele prave nisko, uravnoteženo drvo. Kad je na ivici, jedna strana je prazna i ništa nije ušteđeno. Podele se tada slažu u stepenice, svaka kraća samo za jedan, i uporedi se svaki par: <code>n · (n − 1) / 2</code>.</p>
        <p>Za 1.000 brojeva to je oko 8.000 poređenja prema 499.500. Zato cela stranica zapravo govori o dve odluke: kako izabrati pivot i šta raditi sa brojevima koji su mu jednaki.</p>`],
      ["Šta se ovde ne obećava", `
        <p>Stabilnost. Zamene bacaju brojeve preko pola niza, pa jednaki mogu da zamene redosled. U animacijama oni nose slova <code>a</code>, <code>b</code>, <code>c</code>, i na kraju se vidi kako su se izmešali. Šta je stabilnost i kome treba, piše na stranici <a href="../merge_sort/index.html">Merge sort</a>.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, a = items(nums), f = [];
      const pivot = [...a].sort((x, y) => x.v - y.v || x.id - y.id)[Math.floor(n / 2)];
      const L = a.filter((x) => x.v < pivot.v), R = a.filter((x) => x.v >= pivot.v && x !== pivot), k = L.length;
      const split = [...L, pivot, ...R], final = [...L].sort((x, y) => x.v - y.v || x.id - y.id).concat(pivot, [...R].sort((x, y) => x.v - y.v || x.id - y.id));
      const good = splits(n, (len) => Math.floor((len - 1) / 2)), bad = splits(n, (len) => len - 1);
      f.push({ row: a, pivot, say: `Izaberimo jedan broj iz niza, na primer ${code(pivot.t)}. Zove se <b>pivot</b>, i svi ostali se porede samo sa njim.${a.some((x) => x.t !== String(x.v)) ? " Jednaki brojevi nose slova, da bi mogli da se razlikuju." : ""}` });
      f.push({ row: split, pivot, k, say: `Manji od ${code(pivot.v)} idu levo, a ostali desno. Nijedna strana nije uređena, brojevi su samo <b>razvrstani</b>. Za to je trebalo ${n - 1} ${plural(n - 1, "poređenje", "poređenja", "poređenja")}.` });
      f.push({ row: split, pivot, k, below: final, say: `Ispod je isti niz kad bude potpuno uređen. Manjih od pivota ima ${k}, pa je pred njim i tamo ${k} ${plural(k, "broj", "broja", "brojeva")}. <b>Pivot je već na konačnom mestu</b> i više se ne dira.` });
      f.push({ row: split, pivot, k, below: final, cut: true, say: k * R.length
        ? `Svaki levi je manji od pivota, a nijedan desni nije. Zato se levi i desni <b>nikad više ne porede</b>: ${pairs(k * R.length)} rešeno je bez ijednog poređenja. Svaka strana se dalje uređuje sama za sebe.`
        : `Ovde je jedna strana prazna, pa nijedan par nije ušteđen. Pivot je na mestu, ali ostatak je kraći samo za jedan broj.` });
      f.push({ row: final, good, say: `Ako pivot svaki put padne u sredinu, delovi se prepolovljavaju. Svaka traka je jedna podela, a broj na njoj je dužina dela. Nivoa je malo, i sve podele zajedno traže ${cost(good)} ${plural(cost(good), "poređenje", "poređenja", "poređenja")}.` });
      f.push({ row: final, good, bad, say: `Ako pivot svaki put bude najveći, levo su svi ostali, a desno niko. Svaka podela otkine samo jedan broj i nastaju <b>stepenice</b>: ${cost(bad)} ${plural(cost(bad), "poređenje", "poređenja", "poređenja")}. To je svaki par u nizu.` });
      f.push({ row: final, good, bad, done: true, answer: sortedText(nums), say: `Oba puta daju isti uređen niz, ${code(list(sorted(nums)))}. Razlika je samo u ceni, i brzo raste: za 1.000 brojeva oko 8.000 prema 499.500. Ostaje pitanje kako doći do dobrog pivota.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [], y = f.good ? 24 : 56;
      m.push(label("rl", 24, y + 27, f.good ? "uređen niz" : "niz"));
      f.row.forEach((x, i) => {
        const state = f.done ? "found" : f.good ? "seen" : x === f.pivot ? (f.below ? "found" : "active") : f.k == null ? "idle" : i < f.k ? "seen" : "compare";
        m.push(mark.cell("e" + x.id, left(i, n), y, S, S, x.t, { state, size: 17 }));
      });
      const mid = (from, to) => (left(from, n) + left(to - 1, n) + S) / 2;
      if (f.k != null) {
        if (f.k > 0) m.push(label("gl", mid(0, f.k), y + 66, "manji", { anchor: "middle" }));
        m.push(label("gp", mid(f.k, f.k + 1), y + 66, "pivot", { anchor: "middle" }));
        if (f.k < n - 1) m.push(label("gr", mid(f.k + 1, n), y + 66, "ostali", { anchor: "middle" }));
      }
      if (f.below) {
        m.push(label("bl", 24, 197, "uređen niz"));
        f.below.forEach((x, i) => m.push(mark.cell("z" + x.id, left(i, n), 170, S, S, x.t, { size: 17, state: x === f.pivot ? "found" : i < f.k ? "seen" : "compare" })));
      }
      if (f.cut) {
        const R = n - 1 - f.k;
        m.push(mark.text("sum", W / 2, 270, f.k * R ? `${f.k} levih × ${R} desnih = ${f.k * R}, sve ušteđeno` : "jedna strana je prazna, ništa nije ušteđeno", { anchor: "middle", cls: "strong", size: 17 }));
      }
      const tree = (key, x0, parts, title, state) => {
        const u = 33;
        m.push(label(key + "t", x0, 106, title));
        parts.forEach((p) => m.push(mark.cell(`${key}${p.lo}_${p.len}`, x0 + p.lo * u, 120 + p.d * 23, p.len * u - 5, 18, p.len, { size: 12, state })));
        m.push(mark.text(key + "s", x0, 350, `ukupno poređenja: ${cost(parts)}`, { cls: "strong", size: 15 }));
      };
      if (f.good) tree("g", 40, f.good, "pivot uvek u sredini", "found");
      if (f.bad) tree("b", 410, f.bad, "pivot uvek na ivici", "compare");
      return m;
    },
  };

  // ---------- zajedničko crtanje za tri rešenja ----------
  /** Niz sa pokazivačima, a ispod njega trake: po jedna za svaku podelu, u redu prema dubini. */
  function stage(f, n) {
    const m = [label("calls", 24, 22, `dubina poziva: ${f.depth}`), mark.text("seen", W - 24, 22, `pregledano: ${f.looked}`, { anchor: "end", cls: "strong", size: 15 })];
    m.push(label("rl", 24, Y + 27, "niz"), label("bl", 24, BARS + 13, "podele"));
    f.a.forEach((x, i) => {
      const state = f.done || f.fixed.includes(i) ? "found" : !f.part || i < f.part[0] || i >= f.part[1] ? "dim" : f.look?.(i, x) ?? "idle";
      m.push(mark.cell("e" + x.id, left(i, n), Y, S, S, x.t, { state, size: 17 }));
    });
    f.bars.forEach((b, k) => m.push(mark.cell("b" + k, left(b.lo, n), BARS + b.d * STEP, b.len * P - (P - S), 16, b.len, { size: 12, state: f.done ? (b.len > 2 ? "seen" : "idle") : k === f.bars.length - 1 ? "active" : "seen" })));
    const mid = (i) => left(i, n) + S / 2;
    for (const [key, i, text, o] of f.at ?? []) m.push(mark.pointer(key, mid(i), o.down ? Y - 8 : Y + S + 8, text, o));
    for (const [key, from, to, text] of f.groups ?? []) if (to > from) m.push(label("g" + key, (mid(from) + mid(to - 1)) / 2, Y + S + 22, text, { anchor: "middle" }));
    return m;
  }

  /** Jedna animacija: podele ide redom kojim ih Rust kod pravi. */
  function recorder(nums, seen) {
    const f = [], st = { a: items(nums), fixed: [], bars: [], looked: 0, depth: 1 };
    return { f, st, snap: (o) => f.push({ ...st, a: [...st.a], fixed: [...st.fixed], bars: [...st.bars], ...o }) };
  }
  const swap = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  const words = (a, lo, hi) => list(a.slice(lo, hi).map((x) => x.t));

  /** Podela na dva dela, zajednička za prva dva rešenja. Vraća mesto pivota. */
  function twoWay(r, lo, hi, d, detailed, told) {
    const { st, snap } = r, last = hi - 1, pivot = st.a[last], part = [lo, hi];
    let border = lo;
    const look = (b, i) => (k) => (k === last ? "active" : k < b ? "seen" : k < i ? "compare" : "idle");
    for (let i = lo; i < last; i++) {
      const x = st.a[i], less = x.v < pivot.v, moved = less && border !== i, met = st.a[border];
      if (less) { swap(st.a, border, i); border++; }
      st.looked++;
      if (!detailed) continue;
      const b = border, at = [["border", b, "border", { down: true, state: "compare" }], ["i", i, "i", { state: "active" }]];
      let say;
      if (less) say = moved ? `${code(x.t)} &lt; ${code(pivot.v)}: menja mesto sa ${code(met.t)} i postaje poslednji među manjima.${told.swap ? "" : " Broj sa granice odlazi desno, a smeo je, jer nije manji od pivota."}` : `${code(x.t)} &lt; ${code(pivot.v)}: manji je, i već stoji odmah iza ostalih manjih. Pomera se samo granica.`;
      else say = x.v === pivot.v && !told.equal ? `${code(x.t)} je <b>jednak</b> pivotu. Uslov traži strogo manje, pa ostaje desno, i biće pregledan ponovo u sledećoj podeli.` : `${code(x.t)} nije manji od ${code(pivot.v)}: ostaje gde jeste, a granica čeka.`;
      if (moved) told.swap = true;
      if (!less && x.v === pivot.v) told.equal = true;
      snap({ part, at, look: look(b, i + 1), hl: less ? ["if v[i] < pivot {", "v.swap(border, i);"] : ["if v[i] < pivot {"], say });
    }
    swap(st.a, border, last);
    st.fixed.push(border);
    if (border - lo === 1) st.fixed.push(lo);
    if (hi - border - 1 === 1) st.fixed.push(border + 1);
    return border;
  }
  const twoGroups = (lo, border, hi) => [["l", lo, border, "manji"], ["p", border, border + 1, "pivot"], ["r", border + 1, hi, "ostali"]];
  const twoLook = (border) => (k) => (k < border ? "seen" : "compare");

  // ---------- 1. poslednji kao pivot ----------
  const last = {
    id: "ivica", tab: "1. Poslednji kao pivot", name: "Poslednji kao pivot", file: "last_pivot", title: "Najkraći oblik: pivot je onaj koji je pri ruci", height: 372,
    time: "O(n²)", space: "O(n)",
    lead: "Poslednji element je pivot. Jedan prolaz prebaci manje levo, pivot sedne na granicu, i isto se ponovi za obe strane.",
    pro: "Dvadesetak redova, bez pomoćnog niza; na izmešanom nizu bez ponavljanja nema mana", con: "Uređen, obrnut ili jednoličan niz daju O(n²), a duboka rekurzija može da prepuni stack",
    article: [
      ["Ideja podele", `
        <p>Niz se drži podeljen na tri dela: levo od ${code("border")} su manji, između ${code("border")} i ${code("i")} oni koji nisu manji, a desno od ${code("i")} nepregledani. Kad naiđe manji, menja mesto sa prvim od onih koji nisu manji, i granica se pomeri za jedan.</p>
        <p>Ovaj oblik se zove po Niku Lomutu (Nico Lomuto). Stariji, Horov, ide pokazivačima sa oba kraja jednog prema drugom. Pravi manje zamena, ali su mu granice mnogo lakše za grešku.</p>`],
      ["Zašto je tačno", `
        <p>Petlja u svakom koraku čuva ona tri dela, pa na kraju prolaza nepregledanih nema. Zamena pivota sa elementom na granici je bezbedna: taj element nije manji, pa sme na poslednje mesto.</p>
        <p>Posle podele pivot je na konačnom mestu. Pozivi dobijaju ${code("v[..border]")} i ${code("v[border + 1..]")}, oba kraća od celog niza, pa se rekurzija sigurno završava.</p>`],
      ["Zamka 1: pivot na ivici", `
        <p>U uređenom nizu je poslednji ujedno i najveći. Levo odu svi, desno niko, i svaka podela skine samo jedan broj. Ni obrnut niz nije bolji: tada je poslednji najmanji.</p>
        <p>Za 100.000 brojeva to je skoro <b>5 milijardi</b> poređenja umesto oko dva miliona. A uređeni podaci nisu retkost: dnevnik po vremenu, spisak koji je neko već jednom sortirao, niz kom je na kraj dodato nekoliko novih.</p>`],
      ["Zamka 2: dubina rekurzije", `
        <p>U istom slučaju je i rekurzija duboka n poziva. Svaki drži svoje mesto na steku, i na dovoljno dugačkom nizu program se <b>sruši</b>, umesto da samo bude spor. Na računaru na kom je stranica pravljena, sa uobičajenih 8 MB steka, to se desilo na 300.000 uređenih brojeva. Zato je memorija ovde O(n), iako nema nijednog pomoćnog niza.</p>
        <p>U ${code("examples/bench.rs")} je zbog ovoga merenje pušteno u niti sa stack-om od 1 GB.</p>`],
      ["Zamka 3: granice", `
        <ul><li><b>Pivot mora da ispadne iz oba poziva.</b> Ko napiše ${code("v[border..]")}, na nizu gde je pivot najmanji dobije isti niz ponovo, i rekurzija se ne završava.</li>
        <li><b>Petlja ide do ${code("last")}, a ne do kraja.</b> Pivot se ne poredi sam sa sobom.</li>
        <li><b>Prazan niz.</b> Bez provere na početku, ${code("v.len() - 1")} bi za dužinu 0 otišlo ispod nule.</li></ul>`],
      ["Složenost", `
        <p><b>Najgore O(n²), u proseku O(n log n).</b> Kad je raspored slučajan, pivot retko padne baš na ivicu. Očekivan broj poređenja je najviše oko <code>1,39 · n · log₂ n</code>, dakle do 39 % više nego kad bi pivot uvek bio tačno u sredini.</p>
        <p><b>Memorija O(n)</b> u najgorem slučaju, zbog rekurzije; u proseku O(log n).</p>`],
      ["Detalji u Rustu", `
        <p>${code("v[..border]")} i ${code("v[border + 1..]")} su ${concept("isecak", "isečci")} istog niza. Prvi poziv se završi pre nego što drugi počne, pa dve pozajmice nikad ne postoje istovremeno.</p>
        <p>${code("T: Ord + Copy")} dozvoljava da pivot bude obična kopija. Za ${code("String")} to ne bi prošlo; tada pivot ostaje u nizu, a poredi se preko ${concept("split-at-mut", "split_at_mut")}, koji pivot i ostatak pozajmi odvojeno.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, r = recorder(nums), { st, snap, f } = r, told = {};
      let parts = 0;
      const rec = (lo, hi, d) => {
        st.depth = Math.max(st.depth, d + 1);
        if (hi - lo <= 1) return;
        const pivot = st.a[hi - 1], rest = st.a.slice(lo, hi - 1), small = rest.filter((x) => x.v < pivot.v).length;
        // Podrobno ide prva podela koja zaista nešto podeli; kod praznih strana nema šta da se prati.
        const detailed = !told.shown && small > 0 && small < rest.length;
        if (detailed) told.shown = true;
        parts++;
        st.bars.push({ lo, len: hi - lo, d });
        snap({ part: [lo, hi], look: (k) => (k === hi - 1 ? "active" : "idle"), hl: ["let pivot = v[last];"], say: parts === 1
          ? `Pivot je poslednji, ${code(pivot.t)}. Traka ispod niza je prva podela: ${elements(hi - lo)}. Prolaz sa ${code("i")} skuplja manje levo od granice ${code("border")}.`
          : `Deo ${code(words(st.a, lo, hi))}: pivot je opet poslednji, ${code(pivot.t)}.${parts === 2 ? " Traka je red niže, jer je ovo sledeći nivo podele." : ""}` });
        if (parts === 1 && !detailed && hi - lo > 2) {
          const end = small ? hi - 1 : lo;
          snap({ part: [lo, hi], looked: st.looked + hi - lo - 1, at: [["border", end, "border", { down: true, state: "compare" }]], look: (k) => (k === hi - 1 ? "active" : small ? "seen" : "compare"), hl: ["if v[i] < pivot {", "border += 1;"], say: small
            ? `Ceo prolaz: svih ${hi - lo - 1} je manje od ${code(pivot.v)}, pa je granica posle svakog koraka išla za jedno mesto dalje. Nijedan broj nije promenio mesto, a desno nema nikog.`
            : `Ceo prolaz: nijedan od ${hi - lo - 1} nije manji od ${code(pivot.v)}, pa se granica nije ni pomerila. Levo nema nikog.` });
        }
        const b = twoWay(r, lo, hi, d, detailed, told), l = b - lo, g = hi - b - 1;
        const edge = !l || !g;
        const why = rest.every((x) => x.v === pivot.v) ? "svi su jednaki pivotu" : !g ? "pivot je bio najveći" : "nijedan nije manji od pivota";
        const say = edge && hi - lo > 2
          ? `${code(pivot.t)} je na konačnom mestu, ali ${why}: jedna strana je prazna. ${told.edge ? "Opet je otpao samo jedan broj." : `Ceo prolaz je skinuo <b>samo jedan</b> broj, i ostatak od ${hi - lo - 1} čeka istu obradu.`}`
          : `${code(pivot.t)} seda na granicu, na svoje konačno mesto. ${l && g ? `Levo ostaje ${l}, desno ${g}${told.split ? "" : ", i te dve strane se više ne porede"}.` : "Preostali broj je sam, pa je i on gotov."}`;
        if (edge && hi - lo > 2) told.edge = true;
        if (l && g) told.split = true;
        snap({ part: [lo, hi], look: twoLook(b), groups: twoGroups(lo, b, hi), hl: ["v.swap(border, last);"], say });
        rec(lo, b, d + 1);
        rec(b + 1, hi, d + 1);
      };
      rec(0, n, 0);
      snap({ done: true, answer: st.a.map((x) => x.v).join(", "), hl: ["if v.len() <= 1 {"], say: `Svi delovi imaju najviše jedan element, pa je niz uređen. Pregledano je ${st.looked} od najviše mogućih ${worst(n)}, a pozivi su išli do dubine ${st.depth}. ${st.looked === worst(n) && n > 3 ? "Ovo je <b>najgori mogući slučaj</b>: trake čine stepenice." : "Gde god je traka kraća samo za jedan od one iznad, podela nije vredela."}` });
      return f;
    },
    draw: (f, { nums }) => stage(f, nums.length),
  };

  // ---------- 2. medijana od tri ----------
  const medianAt = (a, lo, hi) => {
    const [x, y, z] = [lo, lo + Math.floor((hi - lo) / 2), hi - 1], [low, high] = a[y].v < a[x].v ? [y, x] : [x, y];
    return { three: [x, y, z], at: a[z].v < a[low].v ? low : a[z].v < a[high].v ? z : high };
  };
  const median = {
    id: "medijana", tab: "2. Medijana od tri", name: "Medijana od tri", file: "median_pivot", title: "Pogledaj tri broja, pa uzmi srednji", height: 372,
    time: "O(n²)", space: "O(log n)",
    lead: "Pivot je srednji po veličini među prvim, srednjim i poslednjim. Posle podele kraći deo ide u rekurziju, a duži se obrađuje u istoj petlji.",
    pro: "Uređen i obrnut niz su sada laki; dubina rekurzije je najviše log n za svaki ulaz", con: "Jednake vrednosti i dalje daju O(n²), a postoje i rasporedi koji prevare sva tri uzorka",
    article: [
      ["Ideja", `
        <p>Pravu medijanu bi bilo skupo tražiti. Ali već tri uzorka mnogo znače: srednji od njih ne može da bude najveći ni najmanji u delu, osim kad ima jednakih. Na uređenom nizu je srednji uzorak tačno sredina, pa najgori slučaj prvog rešenja postaje najbolji.</p>`],
      ["Prvo kraći deo", `
        <p>Drugo poboljšanje ne štedi vreme nego stek. Deo koji ide u rekurziju je onaj <b>kraći</b>, dakle najviše polovina trenutnog. Posle log₂ n takvih poziva nema više šta da se deli, pa je dubina za 100.000 elemenata najviše 17.</p>
        <p>Duži deo ne traži novi poziv. Promenljiva ${code("v")} počne da pokazuje na njega, i petlja nastavi. Zato ovo rešenje na jednakim vrednostima jeste sporo, ali se ne ruši. Test ${code("small_stack_is_enough")} ga pušta sa stekom od svega 64 KB.</p>`],
      ["Zamka koja ostaje: jednake vrednosti", `
        <p>Kad su svi brojevi jednaki, svaki pivot je savršena medijana, a podela je ipak najgora moguća. Nijedan broj nije <b>strogo</b> manji, levo ne ode niko, i desno ostaje n − 1.</p>
        <p>Greška nije u izboru pivota nego u podeli: za „jednak“ nema svoje mesto. Isto važi i kad vrednosti ima malo. Ako ih je osam, posle najviše osam podela u nekom delu ostanu samo jednaki, a odatle je cena kvadratna. Vrednosti kao što su ocena, grad ili stanje porudžbine baš su takve.</p>`],
      ["Zamka koju je lako prevideti: niz koji raste pa opada", `
        <p>Neka je najveći u sredini, a najmanji na krajevima, kao 1, 3, 5, 7, 6, 4, 2. Uzorci su tada dva najmanja i najveći, a srednji od njih je drugi najmanji. Svaka podela skine tek nekoliko brojeva. U testu sa 10.000 elemenata ovaj raspored traži preko 5 miliona poređenja, više od dvadeset puta više od nasumičnog pivota.</p>
        <p>Niz koji raste pa opada nije zlonameran ulaz: tako izgleda temperatura tokom dana, ili rastući i opadajući spisak nalepljeni jedan na drugi. Ko zna pravilo za izbor pivota, uvek može da sastavi loš raspored.</p>`],
      ["Složenost", `
        <p><b>Vreme: u proseku O(n log n), najgore O(n²).</b> Na slučajnom nizu su podele nešto ravnomernije nego u prvom rešenju.</p>
        <p><b>Memorija O(log n)</b>, i to za svaki ulaz, zahvaljujući redosledu obrade.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at-mut", "split_at_mut")} daje dva odvojena promenljiva isečka. Bez njega ne bi moglo da se napiše „jedan sada, drugi u sledećem krugu“, jer ${code("&amp;mut v[..border]")} zauzima ceo ${code("v")}.</li>
        <li>Parametar je ${code("mut v: &amp;mut [T]")}: prvi ${code("mut")} dozvoljava da ${code("v")} pokaže na drugi isečak, a drugi da se elementi menjaju.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, r = recorder(nums), { st, snap, f } = r, told = {};
      let parts = 0;
      const rec = (lo, hi, depth, d) => {
        st.depth = Math.max(st.depth, depth);
        while (hi - lo > 1) {
          const { three, at } = medianAt(st.a, lo, hi), pivot = st.a[at], detailed = parts < 1, shown = [...new Set(three)].map((k) => st.a[k].t);
          parts++;
          st.bars.push({ lo, len: hi - lo, d });
          const part = [lo, hi];
          if (detailed || parts === 1) snap({ part, look: (k) => (three.includes(k) ? "compare" : "idle"), hl: ["let (a, b, c) = (0, v.len() / 2, v.len() - 1);"], say: `Gledamo tri broja: prvi, srednji i poslednji, dakle ${shown.map(code).join(", ")}.${hi - lo === 2 ? " U delu od dva broja srednji i poslednji su isti." : ""}` });
          swap(st.a, at, hi - 1);
          snap({ part, look: (k) => (k === hi - 1 ? "active" : detailed || !three.includes(k) ? "idle" : "compare"), hl: ["v.swap(median_of_three(v), last);"], say: detailed
            ? `Srednji po veličini je ${code(pivot.t)}. ${at === hi - 1 ? "Već je na kraju, pa odmah kreće ista podela kao ranije." : "Ide na kraj, i odatle je podela ista kao u prvom rešenju."}`
            : `Deo ${code(words(st.a, lo, hi))}: od ${shown.map(code).join(", ")} srednji je ${code(pivot.t)}${at === hi - 1 ? "" : ", i prebačen je na kraj"}.` });
          const equal = st.a.slice(lo, hi).every((x) => x.v === pivot.v);
          const b = twoWay(r, lo, hi, d, detailed, told), l = b - lo, g = hi - b - 1, leftFirst = l < g;
          snap({ part, look: twoLook(b), groups: twoGroups(lo, b, hi), hl: leftFirst ? ["v.swap(border, last);", "if left.len() < right.len() {"] : ["v.swap(border, last);"], say: equal && hi - lo > 2
            ? `Svi su jednaki, pa je pivot savršena medijana, a podela ipak najgora: otpao je samo jedan broj. <b>Dobar pivot ovde ne pomaže.</b>`
            : `Levo ${l}, desno ${g}. ${l > 1 || g > 1 ? (told.short ? `${leftFirst ? "Levi" : "Desni"} je kraći ili jednak, pa je on prvi na redu.` : `U rekurziju ide ${leftFirst ? "levi" : "desni"} deo, jer nije duži. Drugi ostaje za sledeći krug petlje, bez novog poziva.`) : "Nema dela sa više od jednog elementa, pa je i ovaj komad gotov."}` });
          if (l > 1 || g > 1) told.short = true;
          d++;
          if (leftFirst) { rec(lo, b, depth + 1, d); lo = b + 1; } else { rec(b + 1, hi, depth + 1, d); hi = b; }
        }
      };
      rec(0, n, 1, 0);
      const same = nums.some((x) => nums.filter((y) => y === x).length > 2);
      snap({ done: true, answer: st.a.map((x) => x.v).join(", "), hl: ["while v.len() > 1 {"], say: `Niz je uređen. U podelama je pregledano ${st.looked} od najviše mogućih ${worst(n)}.${same ? " Jednake brojeve ova podela skida jedan po jedan, a to može da se uštedi." : ""}` });
      return f;
    },
    draw: (f, { nums }) => stage(f, nums.length),
  };

  // ---------- 3. nasumičan pivot, tri dela ----------
  const three = {
    id: "tri_dela", tab: "3. Tri dela", name: "Nasumičan pivot i tri dela", file: "three_way", title: "Jednaki pivotu dobijaju svoje mesto: sredinu", height: 372, best: true,
    time: "O(n²)", space: "O(log n)",
    lead: "Pivot se bira nasumično, a podela pravi tri dela: manje, jednake i veće. Svi jednaki su gotovi odjednom, pa se dalje uređuju samo krajevi.",
    pro: "Nijedan raspored nije unapred loš, a ponavljanja ga ubrzavaju: kad su svi jednaki, dovoljan je jedan prolaz", con: "Na izmešanom nizu bez ponavljanja radi više zamena nego prva dva; O(n²) je i dalje moguće, samo krajnje neverovatno",
    article: [
      ["Ideja", `
        <p>Podela je ${concept("holandska-zastava", "holandska zastava")}: umesto tri boje, tri odnosa prema pivotu. Korak po korak je objašnjena u zadatku <a href="${P75}">Sort Colors</a>. Ista funkcija stoji i u zadatku <a href="${P215}">Kth Largest Element</a>, gde se posle podele nastavlja samo u <b>jednom</b> delu. Ovde se nastavlja u oba kraja.</p>
        <p>Razlika prema podeli na dva dela je sredina. Svi jednaki pivotu su na konačnim mestima posle jedne podele, koliko god da ih ima.</p>`],
      ["Zašto ponavljanja sada pomažu", `
        <p>Svaka podela trajno skloni sve primerke jedne vrednosti. Ako različitih vrednosti ima <code>d</code>, nijedan element ne može da prođe kroz više od <code>d</code> podela. Za 8 različitih vrednosti posao je zato O(n), a za sve jednake tačno n poređenja: jedan prolaz i kraj.</p>`],
      ["Zašto nasumičan pivot", `
        <p>Medijana od tri deluje kao sigurniji izbor, ali uz ovu podelu nije. Zamene sa desnim krajem ispreturaju deo koji je bio uređen, i to pravilno, pa uzorci sa stalnih mesta počnu da promašuju. Probano je: sa medijanom od tri ova podela na <b>uređenom</b> nizu od 100.000 brojeva napravi oko devet puta više poređenja nego na slučajnom.</p>
        <p>Sa nasumičnim pivotom raspored ulaza više nije važan. Loš ishod zavisi samo od sreće, a očekivan broj poređenja je najviše oko <code>1,39 · n · log₂ n</code> za <b>svaki</b> ulaz bez ponavljanja.</p>`],
      ["Zašto je to toliko malo", `
        <p>Posmatraj dva broja koji u uređenom nizu stoje na mestima <code>i</code> i <code>j</code>. Porede se samo ako je jedan od njih izabran za pivot pre svih koji su između njih. Takvih kandidata je <code>j − i + 1</code>, a dva su povoljna, pa je verovatnoća <code>2 / (j − i + 1)</code>. Susedi se uvek uporede, a par na suprotnim krajevima niza od 1.000 brojeva u dva slučaja od hiljadu. Zbir po svim parovima daje oko <code>2 · n · ln n</code>.</p>`],
      ["Zamke", `
        <ul><li><b>${code("i")} ne sme dalje posle zamene sa desnim krajem.</b> Broj koji je odande stigao još nije pregledan.</li>
        <li><b>Seme je ovde stalno</b>, da bi se animacija i merenje ponavljali. Ko ga zna, može da sastavi loš niz. Za podatke iz nepoznatog izvora treba seme iz sistema, ili gotovo sortiranje sa zaštitom.</li>
        <li><b>Nestabilno je.</b> Slova na kraju animacije pokazuju da su jednaki promenili redosled.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme O(n log n) u proseku, O(n²) u najgorem slučaju.</b> Garancije i dalje nema, ali je za najgori slučaj potrebno da nasumičan izbor skoro svaki put promaši. Pravu garanciju daje prelazak na <a href="../heapsort/index.html">Heapsort</a> kad podele krenu loše, i to je postupak koji koristi biblioteka.</p>
        <p><b>Memorija O(log n)</b>, zbog rekurzije u kraći deo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match v[i].cmp(&pivot)")} jednim poređenjem daje sva tri ishoda. Vidi ${concept("ordering", "Ordering")}.</li>
        <li>Standardna biblioteka nema generator slučajnih brojeva. Dovoljni su množenje i sabiranje sa ${concept("wrapping-add", "prelivanjem")}. Mesto se dobija množenjem dužinom i uzimanjem gornja 32 bita.</li>
        <li>${code("seed: &amp;mut u32")} se prosleđuje kroz pozive, pa svaka podela dobija nov broj. Kad bi svaki poziv krenuo od istog semena, uvek bi birao isto mesto, i od nasumičnosti ne bi ostalo ništa.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, r = recorder(nums), { st, snap, f } = r, told = {};
      let seed = 5, parts = 0;
      const rec = (lo, hi, depth, d) => {
        st.depth = Math.max(st.depth, depth);
        while (hi - lo > 1) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const at = lo + Math.floor((seed * (hi - lo)) / 2 ** 32), pivot = st.a[at], detailed = parts < 1, part = [lo, hi];
          parts++;
          st.bars.push({ lo, len: hi - lo, d });
          snap({ part, look: (k) => (k === at ? "active" : "idle"), hl: ["let pivot = v[pick as usize];"], say: detailed ? `Nasumično je izabrano mesto ${at - lo}, i pivot je ${code(pivot.t)}. Na kraj ga ne premeštamo: važna je samo njegova vrednost, ${code(pivot.v)}.` : `Deo ${code(words(st.a, lo, hi))}: nasumičan pivot je ${code(pivot.t)}.` });
          let less = lo, i = lo, more = hi;
          while (i < more) {
            const x = st.a[i];
            let say, hl;
            st.looked++;
            if (x.v < pivot.v) {
              const met = st.a[less], moved = less !== i;
              swap(st.a, less, i); less++; i++;
              hl = ["v.swap(less, i);"];
              say = `${code(x.t)} &lt; ${code(pivot.v)}: ide levo${moved ? `, u zamenu sa ${code(met.t)}, prvim među jednakima` : ", a već je na dobrom mestu"}.`;
            } else if (x.v === pivot.v) {
              i++;
              hl = ["Ordering::Equal => i += 1,"];
              say = told.equal ? `${code(x.t)} je jednak: i on ostaje u sredini.` : `${code(x.t)} je jednak pivotu: ostaje u sredini, bez ikakve zamene. Ovo je grupa koje ranije nije bilo.`;
              told.equal = true;
            } else {
              more--;
              const met = st.a[more];
              swap(st.a, i, more);
              hl = ["v.swap(i, more);"];
              say = `${code(x.t)} &gt; ${code(pivot.v)}: ide na desni kraj. ${met === x ? "Već je tamo." : told.back ? `Na njegovo mesto stiže ${code(met.t)}, i sledeći je na redu.` : `Odande stiže ${code(met.t)}, a njega još niko nije pogledao. Zato ${code("i")} <b>ostaje u mestu</b>.`}`;
              if (met !== x) told.back = true;
            }
            const [a, b, c] = [less, i, more];
            if (detailed) snap({ part, at: [["less", a, "less", { down: true, state: "compare" }], ...(b === c ? [] : [["i", b, "i", { state: "active" }]]), ...(c < n ? [["more", c, b === c ? "i = more" : "more", { state: "compare" }]] : [])], look: (k) => (k < a ? "seen" : k < b ? "active" : k >= c ? "compare" : "idle"), hl, say });
          }
          for (let k = less; k < more; k++) st.fixed.push(k);
          const l = less - lo, e = more - less, g = hi - more, leftFirst = l < g;
          if (l === 1) st.fixed.push(lo);
          if (g === 1) st.fixed.push(more);
          snap({ part, look: (k) => (k < less ? "seen" : "compare"), groups: [["l", lo, less, "manji"], ["p", less, more, e === 1 ? "pivot" : "jednaki"], ["r", more, hi, "veći"]], hl: ["let (left, rest) = v.split_at_mut(less);"], say: e > 1
            ? `Sredina ima ${elements(e)}, i <b>svi su gotovi odjednom</b>. ${l + g ? `Dalje se uređuju samo krajevi: levo ${l}, desno ${g}.` : "Krajeva nema, pa je ceo deo rešen jednim prolazom."}`
            : `${code(pivot.t)} je na konačnom mestu. Levo ${l}, desno ${g}${l > 1 || g > 1 ? "" : ", i nijedan deo ne mora dalje da se deli"}.` });
          d++;
          if (leftFirst) { rec(lo, less, depth + 1, d); lo = more; } else { rec(more, hi, depth + 1, d); hi = less; }
        }
      };
      rec(0, n, 1, 0);
      const v = nums.find((x) => nums.filter((y) => y === x).length > 1), order = st.a.filter((x) => x.v === v).map((x) => x.t), mixed = order.join() !== [...order].sort().join();
      snap({ done: true, answer: st.a.map((x) => x.v).join(", "), hl: ["while v.len() > 1 {"], say: `Niz je uređen posle ${parts} ${plural(parts, "podele", "podele", "podela")}; pregledano je ${st.looked}, a najviše moguće bi bilo ${(n * (n + 1)) / 2}.${v == null ? "" : mixed ? ` Redosled jednakih je sada ${order.map(code).join(", ")}, a na ulazu je bio po slovima. Quicksort <b>nije stabilan</b>.` : " Jednaki su ovde slučajno zadržali redosled; garancije za to nema."}` });
      return f;
    },
    draw: (f, { nums }) => stage(f, nums.length),
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata niza",
    layouts: [["slucajan", "slučajan"], ["sortiran", "već sortiran"], ["obrnut", "obrnut"], ["planina", "raste pa opada"], ["malo", "8 različitih vrednosti"], ["jednaki", "svi jednaki"]],
    race: [10, 100, 1000, 10000, 100000],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta, a duži od sekunde jednom. Nanosekunde važe za ovaj računar; bitni su odnosi. Svaki krug sortira više različitih nizova, a vreme kopiranja ulaza je odbijeno.",
    verdictTitle: "Izabrano: nasumičan pivot i tri dela",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), ms = (x) => (x >= 1e9 ? `${r(x / 1e9)} s` : x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const N = 100000, rows = compare.layouts.map(([k, t]) => [t, at(bench[k], N)]), big = at(bench.slucajan, N), tiny = at(bench.slucajan, 10), sorted = at(bench.sortiran, N), equal = at(bench.jednaki, N), peak = at(bench.planina, N);
      const fastest = Math.min(big.last_pivot, big.median_pivot);
      return `<p>Na 100.000 brojeva, po rasporedu ulaza:</p>
        <table><thead><tr><th>raspored</th><th>poslednji</th><th>medijana od tri</th><th>tri dela</th><th><code>sort_unstable</code></th></tr></thead><tbody>
        ${rows.map(([t, b]) => `<tr><td>${t}</td><td>${ms(b.last_pivot)}</td><td>${ms(b.median_pivot)}</td><td>${ms(b.three_way)}</td><td>${ms(b.std)}</td></tr>`).join("")}</tbody></table>
        <p>Izabrano je rešenje sa tri dela jer je jedino bez rasporeda koji ga koči. Pivot sa ivice na uređenom nizu traje ${ms(sorted.last_pivot)} prema ${ms(sorted.three_way)}. Medijana od tri to popravi, ali na jednakim vrednostima traje ${ms(equal.median_pivot)} prema ${ms(equal.three_way)}, a na nizu koji raste pa opada ${ms(peak.median_pivot)} prema ${ms(peak.three_way)}.</p>
        <ul><li><b>Gde gubi, izmešan niz bez ponavljanja:</b> tamo je najbrže od prva dva rešenja ${ms(fastest)}, a izabrano ${ms(big.three_way)}, odnosno ${r(big.three_way / fastest)} puta više. Toliko košta zaštita od loših ulaza.</li>
        <li><b>Gde gubi, uređen niz:</b> medijana od tri tu pogađa tačnu sredinu i završi za ${ms(sorted.median_pivot)}, a izabrano za ${ms(sorted.three_way)}.</li>
        <li><b>Gde gubi, kratak niz:</b> na 10 brojeva prvo rešenje traje ${r(tiny.last_pivot)} ns, a izabrano ${r(tiny.three_way)} ns.</li>
        <li><b>U stvarnom programu piši <code>v.sort_unstable()</code>:</b> na slučajnom nizu je ${r(big.three_way / big.std)} puta brže od izabranog, i ima garanciju O(n log n).</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Menjaj raspored ulaza i prati nagib linija. Na slučajnom nizu sve tri idu skoro uporedo: deset puta duži niz, nešto više od deset puta više vremena. Kad raspored pogodi slabost nekog rešenja, njegova linija postane duplo strmija, i deset puta duži niz traži sto puta više vremena. To su stepenice iz prve scene, izmerene.</p>`],
      ["Šta je koje rešenje popravilo", `
        <table><thead><tr><th>ulaz</th><th>poslednji</th><th>medijana od tri</th><th>tri dela</th></tr></thead><tbody>
        <tr><td>slučajan</td><td>n log n</td><td>n log n</td><td>n log n</td></tr>
        <tr><td>sortiran, obrnut</td><td><b>n²</b></td><td>n log n</td><td>n log n</td></tr>
        <tr><td>raste pa opada</td><td><b>n²</b></td><td><b>n²</b></td><td>n log n</td></tr>
        <tr><td>svi jednaki</td><td><b>n²</b></td><td><b>n²</b></td><td>n</td></tr>
        <tr><td>dubina rekurzije</td><td>do n</td><td>do log n</td><td>do log n</td></tr></tbody></table>
        <p>Dve slabosti traže dva različita leka. Loš raspored se leči izborom pivota, a jednake vrednosti podelom. Nijedan ne zamenjuje drugi.</p>`],
      ["Šta radi biblioteka", `
        <p><code>sort_unstable</code> u Rustu je quicksort sa više osigurača; zove se <i>ipnsort</i>, a naslednik je postupka <i>pattern-defeating quicksort</i>. U izvornom kodu za Rust 1.91 vidi se ovo:</p>
        <ul><li>do 20 elemenata radi samo umetanje, a delove do 32 broja uređuje posebnim postupkom za kratke nizove;</li>
        <li>ako je ceo niz već uređen ili obrnut, to primeti u jednom prolazu i ne deli ništa;</li>
        <li>pivot bira iz uzorka koji raste sa dužinom: medijana od tri, pa medijana takvih medijana;</li>
        <li>ako je pivot jednak onom iz prethodne podele, sve njemu jednake odvoji odjednom. To je treći deo, ali samo kad zatreba;</li>
        <li>ako isti deo prođe kroz <code>2 · log₂ n</code> podela, a još nije kratak, odustaje i prelazi na <a href="../heapsort/index.html">heapsort</a>. Zato O(n²) nije moguće.</li></ul>
        <p>Podelu kratkih tipova, kao što su brojevi, radi bez grananja, pa procesor nema šta da promaši.</p>`],
      ["Quicksort ili merge sort", `
        <p>Quicksort ne traži pomoćni niz, ali nije stabilan i nema garanciju. <a href="../merge_sort/index.html">Merge sort</a> ima oboje, a plaća memorijom. Sva tri sortiranja, zajedno sa heapsortom, izmerena su na istim ulazima u <a href="../heapsort/index.html#poredjenje">poređenju na stranici Heapsort</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Horova podela.</b> Dva pokazivača jedan prema drugom. Pravi manje zamena, a na jednakima staje sa obe strane, pa ih deli napola i ostaje O(n log n). Ista ideja, ali granice su teže za objašnjenje.</li>
        <li><b>Samo jedan element po redu.</b> Kad treba medijana ili k-ti najmanji, posle podele se nastavlja samo na jednoj strani: <a href="../quickselect/index.html"><b>Quickselect</b></a>.</li>
        <li><b>Umetanje za kratke delove.</b> Uobičajeno ubrzanje, koriste ga i biblioteke: deo ispod dvadesetak elemenata ne deliti dalje. Ideja je objašnjena na stranici <a href="../merge_sort/index.html#poredjenje">Merge sort</a>.</li>
        <li><b>Prava medijana u O(n).</b> Postoji postupak koji garantuje dobar pivot, ali pre svake podele radi još nekoliko prolaza kroz deo.</li>
        <li><b>Podela sa dva pivota.</b> Tri dela prema dva različita broja; koristi je Java za nizove brojeva.</li></ul>`],
    ],
  };

  LC.start({
    title: "Quicksort", group: "Sorting", strict: true,
    summary: "Podeli niz oko pivota, pa uredi svaku stranu za sebe: bez pomoćnog niza, u proseku O(n log n), a izbor pivota i jednake vrednosti odlučuju da li je O(n²).",
    input: {
      fields: [{ id: "nums", label: "nums", size: 34 }],
      presets: [
        { label: "Izmešan, sa četiri šestice", values: { nums: "6, 3, 6, 8, 1, 6, 9, 2, 6, 10" } },
        { label: "Već uređen", values: { nums: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10" } },
        { label: "Obrnut redosled", values: { nums: "9, 8, 7, 6, 5, 4, 3, 2, 1" } },
        { label: "Svi jednaki", values: { nums: "5, 5, 5, 5, 5, 5, 5" } },
        { label: "Raste pa opada (loše za medijanu od tri)", values: { nums: "1, 3, 5, 7, 9, 10, 8, 6, 4, 2" } },
        { label: "Isti niz kao kod Merge sort", values: { nums: "7, 4, 9, 4, 8, 2, 6, 1" } },
      ],
      parse({ nums }) {
        const a = nums.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^[-−]?\d{1,2}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od najviše 2 cifre.`); return parseInt(s.replace("−", "-"), 10); });
        if (a.length < 2 || a.length > 10) throw new Error("Za prikaz treba između 2 i 10 brojeva.");
        return { nums: a };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni nizovi, često sa ponavljanjima.
      random(rnd) {
        const spread = rnd() < 0.5 ? 4 : 60;
        return { nums: Array.from({ length: 2 + Math.floor(rnd() * 9) }, () => Math.floor(rnd() * spread) - 2) };
      },
      valid: ({ nums }, ans) => ans === sortedText(nums),
    },
    scenes: [task, last, median, three],
    compare,
  });
})();
