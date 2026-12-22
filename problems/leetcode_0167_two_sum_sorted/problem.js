// Two Sum II - Input Array Is Sorted: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 56, GAP = 12;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const show = (v) => (v < 0 ? `−${-v}` : String(v));
  const eq = (a, b, sum) => `${show(a)} + ${b < 0 ? `(${show(b)})` : b} = ${show(sum)}`;
  const minus = (a, b) => `${show(a)} − ${b < 0 ? `(${show(b)})` : b}`;
  const Y = 96;

  /** Niz kao red polja; ispod je mesto brojano od 1, kako ga vraća LeetCode. */
  const row = (nums, state) => nums.map((v, i) => mark.cell("a" + i, left(i, nums.length), Y, S, S, show(v), { sub: i + 1, state: state(i) }));
  // Natpisi stoje uz niz, a ne uz ivice scene, da se vide i na telefonu.
  let N = 8;
  const targetLabel = (target) => mark.text("target", Math.min(W - 24, left(N - 1, N) + S + 10), 34, `target = ${show(target)}`, { anchor: "end", cls: "strong", size: 18 });
  const counter = (text) => mark.text("count", Math.max(24, left(0, N) - 10), 34, text, { cls: "label", size: 15 });
  const formula = (t, y = 300) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 19 })] : []);
  const under = (key, i, n, text, state = "active", y = Y + S + 34) => mark.pointer(key, mid(i, n), y, text, { state });
  const NO_PAIR = "Nijedan par ne daje traženi zbir, pa funkcija vraća prazan niz. Na LeetCode-u se to ne dešava: zadatak garantuje tačno jedno rešenje.";

  /** Nezavisno od scena: prvi par po (i, j), kao gruba sila. Vraća mesta od 1. */
  function firstPair(nums, target) {
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (nums[i] + nums[j] === target) return [i + 1, j + 1];
    return [];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320,
    lead: "Isto što i Two Sum, ali je niz <b>uređen</b>, mesta se broje <b>od 1</b>, a dozvoljena je samo O(1) dodatna memorija.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Dat je niz <code>numbers</code> uređen od najmanjeg ka najvećem i broj <code>target</code>. Treba vratiti mesta dva različita elementa čiji je zbir <code>target</code>, i to <code>[index1, index2]</code> sa <code>index1 &lt; index2</code>, brojano od 1, a ne od 0.</p>
        <p>To je ${`<a href="../leetcode_0001_two_sum/index.html">zadatak 1, Two Sum</a>`} sa jednom razlikom koja menja sve: niz je uređen. Mapa iz Two Sum više nije potrebna, a zadatak je izričito i zabranjuje, jer traži O(1) dodatne memorije.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Od 2 do 3 · 10<sup>4</sup> brojeva</b>, svaki između −1.000 i 1.000, i <code>target</code> u istom opsegu. Zbir dva broja staje u <code>i32</code> bez brige.</li>
        <li><b>Niz je neopadajući:</b> isti broj se može ponoviti.</li>
        <li><b>Postoji tačno jedno rešenje</b>, pa nema dileme koji par vratiti.</li>
        <li><b>Samo O(1) dodatne memorije.</b> Rešenje sa <code>HashMap</code> zato ne ispunjava uslov, iako daje tačan odgovor.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Brojanje od nule.</b> Vraćanje <code>[0, 1]</code> umesto <code>[1, 2]</code> je najčešća greška u ovom zadatku.</li>
        <li><b>Isti element dvaput.</b> Ako je <code>target</code> paran, a njegova polovina u nizu postoji samo jednom, ona ne sme da se upari sama sa sobom. Početni primer ima baš takav broj.</li>
        <li><b>Isti broj na dva mesta je u redu.</b> <code>[3, 3]</code> i <code>target = 6</code> daju <code>[1, 2]</code>.</li></ul>`],
      ["Četiri načina", `
        <ol><li><b>Gruba sila:</b> svi parovi, uređenost se ne koristi. O(n²).</li>
        <li><b>Polovljenje:</b> za svaki broj, dopuna se traži binarnom pretragom desno od njega. O(n log n), O(1) memorije.</li>
        <li><b>HashMap:</b> rešenje iz Two Sum. O(n), ali O(n) memorije, što zadatak ne dozvoljava.</li>
        <li><b>Dva pokazivača:</b> po jedan na svakom kraju, i zbir kaže koji da se pomeri. O(n), O(1).</li></ol>`],
    ],
    frames({ nums, target }) {
      const n = nums.length, pair = firstPair(nums, target), f = [];
      f.push({ say: `Niz od ${n} brojeva, uređen od najmanjeg. Ispod svakog polja je njegovo mesto, brojano <b>od 1</b>, jer tako zadatak traži odgovor. Treba naći dva polja sa zbirom ${show(target)}.` });
      const half = target % 2 === 0 ? nums.indexOf(target / 2) : -1;
      if (half >= 0 && nums.filter((v) => v === target / 2).length === 1) f.push({ a: half, mode: "compare", self: true, say: `Zamka: ${eq(nums[half], nums[half], target)}, ali to je isti element dvaput. Broj ${show(nums[half])} se u nizu javlja samo jednom, pa nije deo rešenja.` });
      if (pair.length) f.push({ a: pair[0] - 1, b: pair[1] - 1, mode: "found", say: `Par je na mestima ${pair[0]} i ${pair[1]}: ${eq(nums[pair[0] - 1], nums[pair[1] - 1], target)}. Odgovor je <code>[${pair}]</code>, ne <code>[${pair.map((p) => p - 1)}]</code>.` });
      else f.push({ say: NO_PAIR });
      f.push({ ...(pair.length ? { a: pair[0] - 1, b: pair[1] - 1 } : {}), mode: "found", sorted: true, answer: pair, say: "Šta uređenost daje: kad je zbir dva broja premali, zna se da treba veći broj, i zna se na kojoj je strani. To je osnova i polovljenja i dva pokazivača." });
      return f;
    },
    draw(f, { nums, target }) {
      N = Math.max(nums.length, 6);
      const n = nums.length, m = [targetLabel(target), mark.text("nums", Math.max(24, left(0, N) - 10), 34, "numbers", { cls: "label" }), ...row(nums, (i) => (i === f.a || i === f.b ? f.mode : "idle"))];
      if (f.b != null) m.push(mark.arc("pair", mid(f.a, n), mid(f.b, n), Y - 6, { state: f.mode }));
      if (f.self) m.push(mark.text("self", mid(f.a, n), Y - 18, "2 × isti", { anchor: "middle", cls: "strong" }));
      if (f.sorted) m.push(mark.link("axis", left(0, n), Y + S + 52, left(n - 1, n) + S, Y + S + 52, { arrow: true }), mark.text("axl", W / 2, Y + S + 80, "sve veći brojevi →", { anchor: "middle", cls: "label", size: 15 }));
      return m;
    },
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Gruba sila: probaj svaki par", height: 330,
    time: "O(n²)", space: "O(1)",
    lead: "Za svako <code>i</code> proveri sve <code>j</code> desno od njega. Uređenost niza se uopšte ne koristi.",
    pro: "Bez dodatne memorije; očigledno tačno", con: "Za 3 · 10<sup>4</sup> brojeva do 450 miliona parova",
    why: [["Prednost", "Ništa ne pretpostavlja o nizu, pa služi kao merilo za ostala rešenja."], ["Mana", "O(n²): ne koristi jedinu korisnu osobinu ulaza, uređenost."]],
    article: [
      ["Ideja", `
        <p>Isto kao u Two Sum: prvi broj se sabira redom sa svima posle njega, pa drugi, i tako dalje, dok se ne nađe zbir. Uređenost niza ovde ne pomaže ni malo.</p>`],
      ["Zašto je tačno", `
        <p>Proverava se svaki par <code>(i, j)</code> sa <code>i &lt; j</code>, tačno jednom. Ako par postoji, naći će se. Pošto <code>j</code> kreće od <code>i + 1</code>, element se nikad ne uparuje sam sa sobom, a odgovor je odmah i uređen: <code>index1 &lt; index2</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²):</b> n·(n − 1)/2 parova, za 3 · 10<sup>4</sup> brojeva skoro 450 miliona. Na LeetCode-u to je na samoj granici vremena.</p>
        <p><b>Memorija, O(1).</b> Ispunjava uslov o memoriji, ali ne i očekivanje o brzini.</p>`],
      ["Gde se gubi vreme", `
        <p>Kad je <code>numbers[i] + numbers[j]</code> veće od cilja, svi brojevi desno od <code>j</code> su još veći, pa nijedan od njih ne može da bude par za <code>i</code>. Gruba sila ih ipak sve proverava. Ova jedna opaska je dovoljna da se dođe do dva pokazivača.</p>`],
      ["Zamke", `
        <ul><li><b>Mesta od 1:</b> <code>i as i32 + 1</code>, i za <code>j</code> isto.</li>
        <li><b>Prazan odgovor</b> se ne očekuje, ali funkcija mora nešto da vrati posle petlji, pa vraća <code>vec![]</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>i + 1..numbers.len()</code> je prazan opseg kad je <code>i</code> poslednji indeks, pa poseban uslov nije potreban.</li>
        <li><code>return</code> iz unutrašnje petlje izlazi iz cele funkcije, i iz obe petlje odjednom.</li></ul>`],
    ],
    frames({ nums, target }) {
      const n = nums.length, f = [{ c: 0, hl: ["for i in"], say: "Spoljna petlja bira prvi broj, a unutrašnja drugi, uvek desno od prvog. Ovo rešenje ne zna da je niz uređen." }];
      let c = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        c++;
        const sum = nums[i] + nums[j], ok = sum === target;
        f.push({ i, j, c, ok, hl: ["numbers[i] + numbers[j] == target"], say: `${eq(nums[i], nums[j], sum)}${ok ? ", to je traženi zbir." : `, a treba ${show(target)}.${sum > target && j + 1 < n ? ` Zbir je već prevelik, a desno su samo veći brojevi, pa ni oni ne mogu da budu par za ${show(nums[i])}. Gruba sila to ne zna i nastavlja.` : ""}`}` });
        if (ok) { f.push({ i, j, c, ok, answer: [i + 1, j + 1], hl: ["return vec![i as i32 + 1"], say: `Vraća se <code>[${i + 1}, ${j + 1}]</code>, mesta od 1, posle ${c} od ${(n * (n - 1)) / 2} parova.` }); return f; }
      }
      f.push({ c, answer: [], hl: ["vec![]"], say: NO_PAIR });
      return f;
    },
    draw(f, { nums, target }) {
      N = Math.max(nums.length, 6);
      const n = nums.length, st = f.ok ? "found" : "compare";
      const m = [targetLabel(target), counter(`provereno parova: ${f.c}`), ...row(nums, (i) => (i === f.i ? (f.ok ? "found" : "active") : i === f.j ? st : f.i != null && i < f.i ? "seen" : "idle"))];
      if (f.i != null) m.push(mark.arc("pair", mid(f.i, n), mid(f.j, n), Y - 6, { state: st }), under("i", f.i, n, "i", f.ok ? "found" : "active"), under("j", f.j, n, "j", st));
      if (f.i != null) m.push(...formula(`${eq(nums[f.i], nums[f.j], nums[f.i] + nums[f.j])} ${f.ok ? "= target" : "≠ " + show(target)}`, 280));
      return m;
    },
  };

  // ---------- 2. polovljenje ----------
  const binary = {
    id: "polovljenje", tab: "2. Polovljenje", name: "Polovljenje za svaki broj", file: "binary_search", title: "Za svaki broj, traži dopunu polovljenjem", height: 340,
    time: "O(n log n)", space: "O(1)",
    lead: "Dopuna broja <code>x</code> je <code>target − x</code>. U uređenom nizu ona se nalazi polovljenjem, u O(log n) koraka, i to samo desno od <code>x</code>.",
    pro: "O(1) memorije; koristi uređenost", con: "log n koraka za svaki broj, a dva pokazivača trebaju jedan",
    why: [["Prednost", "Kad je par blizu početka, staje posle nekoliko pretraga."], ["Mana", "U najgorem slučaju n pretraga po log n koraka."]],
    article: [
      ["Ideja", `
        <p>Iz Two Sum ostaje pitanje „postoji li dopuna?“. Umesto mape, na njega odgovara ${concept("binarna-pretraga", "binarna pretraga")}: niz je uređen, pa se dopuna nalazi polovljenjem.</p>
        <p>Pretraga ide samo desno od trenutnog broja. Ako je par <code>(i, j)</code>, biće nađen kad spoljna petlja dođe do <code>i</code>.</p>`],
      ["Zašto samo desno", `
        <p>Dva razloga. Prvo, broj ne može da nađe samog sebe, pa nema zamke sa polovinom targeta. Drugo, odgovor je odmah uređen: drugo mesto je uvek veće od prvog.</p>
        <p>Parovi gde je dopuna levo već su provereni ranije, kad je spoljna petlja bila na njoj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n):</b> za 3 · 10<sup>4</sup> brojeva najviše 3 · 10<sup>4</sup> pretraga po oko 15 koraka, ukupno oko 450.000 poređenja. Toliko radi i sortiranje, ali ovde je niz već uređen, pa bolje rešenje postoji.</p>
        <p><b>Memorija, O(1):</b> isečak <code>&amp;numbers[i + 1..]</code> je samo pogled na deo niza, bez kopiranja.</p>`],
      ["Zamke", `
        <ul><li><b>Mesto u isečku nije mesto u nizu.</b> <code>binary_search</code> nad <code>rest</code> vraća indeks od početka isečka, pa treba dodati <code>i + 1</code>, pa još 1 za brojanje od 1.</li>
        <li><b>Ponovljene vrednosti.</b> <code>binary_search</code> vraća bilo koje od jednakih mesta. Ovde to ne smeta, jer je par jedinstven po vrednostima.</li></ul>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad se ne traži jedan par, nego mnogo pitanja nad istim nizom („postoji li par za ovaj broj?“), ili kad je jedan od dva broja zadat, a drugi se traži u ogromnom nizu. Tada je jedna pretraga O(log n), a dva pokazivača bi svaki put prošla niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("binary-search", "binary_search")} vraća <code>Result&lt;usize, usize&gt;</code>: <code>Ok(k)</code> kad nađe, a <code>Err(k)</code> sa mestom gde bi broj stajao. Ovde je bitan samo <code>Ok</code>.</li>
        <li><code>if let Ok(k) = ...</code> ignoriše <code>Err</code> bez posebne grane.</li>
        <li><code>&amp;numbers[i + 1..]</code> za poslednji <code>i</code> daje prazan isečak, ne grešku.</li></ul>`],
    ],
    frames({ nums, target }) {
      const n = nums.length, f = [{ c: 0, hl: ["for (i, &x)"], say: "Za svaki broj se računa dopuna i traži polovljenjem u delu desno od njega. Taj deo je uređen, pa polovljenje radi." }];
      let c = 0;
      for (let i = 0; i < n - 1; i++) {
        const need = target - nums[i];
        f.push({ i, lo: i + 1, hi: n, c, need, hl: ["let need"], say: `Broj ${show(nums[i])} traži dopunu ${minus(target, nums[i])} = ${show(need)}, u delu od mesta ${i + 2} do ${n}.${i === 0 ? " Brojevi levo od trenutnog se ne gledaju: njihovi parovi su već provereni." : ""}` });
        let lo = i + 1, hi = n, hit = -1;
        while (lo < hi) {
          const m = lo + Math.floor((hi - lo) / 2);
          c++;
          if (nums[m] === need) { hit = m; f.push({ i, lo, hi, m, c, need, ok: true, hl: ["rest.binary_search(&need)"], say: `Sredina je ${show(nums[m])}, baš dopuna.` }); break; }
          const go = nums[m] < need;
          f.push({ i, lo, hi, m, c, need, hl: ["rest.binary_search(&need)"], say: `Sredina je ${show(nums[m])}, ${go ? "manje" : "više"} od ${show(need)}, pa je dopuna, ako postoji, ${go ? "desno" : "levo"} od nje.` });
          if (go) lo = m + 1; else hi = m;
        }
        if (hit >= 0) {
          f.push({ i, m: hit, c, need, ok: true, done: true, answer: [i + 1, hit + 1], hl: ["return vec![i as i32 + 1, (i + 1 + k)"], say: `Nađeno: ${eq(nums[i], nums[hit], target)}. U isečku je to mesto ${hit - i - 1}, u nizu ${hit}, a brojano od 1 to je mesto ${hit + 1}. Odgovor je <code>[${i + 1}, ${hit + 1}]</code>, posle ${c} koraka polovljenja.` });
          return f;
        }
        f.push({ i, lo, hi: lo, c, need, miss: true, hl: ["rest.binary_search(&need)"], say: `Deo se ispraznio: dopune ${show(need)} nema desno od mesta ${i + 1}.${need === nums[i] ? ` Dopuna je ista kao sam broj, ali on se ne traži sam u sebi, jer pretraga ide samo desno od njega. To je zamka koju ovo rešenje izbegava samo od sebe.` : ""}` });
      }
      f.push({ c, answer: [], hl: ["vec![]"], say: NO_PAIR });
      return f;
    },
    draw(f, { nums, target }) {
      N = Math.max(nums.length, 6);
      const n = nums.length;
      const inside = (k) => f.lo != null && k >= f.lo && k < f.hi;
      const m = [targetLabel(target), counter(`koraka polovljenja: ${f.c}`), ...row(nums, (k) => (k === f.i ? (f.done ? "found" : "active") : k === f.m ? (f.ok ? "found" : "compare") : f.i != null && k < f.i ? "dim" : inside(k) ? "idle" : f.i != null ? "ghost" : "idle"))];
      if (f.i != null) m.push(under("i", f.i, n, "x", f.done ? "found" : "active"));
      if (f.m != null) m.push(under("mid", f.m, n, "sredina", f.ok ? "found" : "compare"));
      if (f.lo != null && f.hi > f.lo) m.push(mark.link("part", left(f.lo, n), Y + S + 8, left(f.hi - 1, n) + S, Y + S + 8, {}));
      if (f.need != null) m.push(...formula(`dopuna = ${minus(target, nums[f.i])} = ${show(f.need)}${f.miss ? ": nema je" : ""}`, 290));
      return m;
    },
  };

  // ---------- 3. HashMap ----------
  const hash = {
    id: "hashmap", tab: "3. HashMap", name: "HashMap viđenih", file: "hash_map", title: "Rešenje iz Two Sum: mapa viđenih brojeva", height: 350,
    time: "O(n)", space: "O(n)",
    lead: "Isto rešenje kao u Two Sum: za svaki broj pitaj mapu da li je dopuna već viđena, pa upiši sebe. Tačno je i O(n), ali troši O(n) memorije, a zadatak dozvoljava samo O(1).",
    pro: "Radi i bez uređenosti; jedan prolaz", con: "O(n) memorije: krši uslov zadatka",
    why: [["Prednost", "Ne zavisi od toga da li je niz uređen."], ["Mana", "Zadatak izričito traži O(1) memorije, pa ovo nije ispravno rešenje ovog zadatka."]],
    article: [
      ["Ideja", `
        <p>Rešenje iz ${`<a href="../leetcode_0001_two_sum/index.html#hash_jedan_prolaz">Two Sum</a>`}, prepisano: ${concept("trazenje-dopune", "traženje dopune")} u mapi brojeva koji su već prošli. Uređenost se ne koristi.</p>`],
      ["Zašto je ovde u poređenju", `
        <p>Da se vidi šta se dobija uređenošću. Mapa je u Two Sum bila potrebna jer u neuređenom nizu nema drugog brzog načina da se nađe dopuna. Ovde postoji, i to bez ijednog bajta dodatne memorije.</p>`],
      ["Zašto je tačno", `
        <p>Kad petlja dođe do desnog člana para, levi je već u mapi, pa se par nađe. Broj se upisuje posle pretrage, pa ne može da nađe samog sebe.</p>
        <p><code>or_insert</code> čuva <b>prvo</b> mesto svake vrednosti. Pošto je par jedinstven, to nije bitno za tačnost, ali odgovor je tako isti kao kod ostalih rešenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku, uz računanje heša za svaki broj.</p>
        <p><b>Memorija, O(n):</b> do 3 · 10<sup>4</sup> zapisa. Zadatak dozvoljava O(1), pa ovo ne prolazi uslov, iako bi LeetCode prihvatio odgovor: on memoriju ne proverava ovako strogo.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad niz <b>nije</b> uređen. Tada je ovo najbolje rešenje (zadatak 1). Ako je uređen, mapa je samo trošak.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>HashMap::with_capacity</code> unapred zauzima mesto za ceo niz, pa nema premeštanja dok mapa raste.</li>
        <li>${concept("entry", "entry")}<code>(x).or_insert(i)</code> upisuje samo ako ključa još nema.</li></ul>`],
    ],
    frames({ nums, target }) {
      const n = nums.length, f = [], seen = [];
      f.push({ seen: [], hl: ["HashMap::with_capacity"], say: "Mapa broj → mesto, na početku prazna. Ovo je rešenje iz Two Sum, bez ikakve izmene: uređenost niza mu ne treba." });
      for (let i = 0; i < n; i++) {
        const need = target - nums[i], e = seen.find((q) => q.v === need);
        if (e) {
          f.push({ i, seen: [...seen], hit: e.i, need, ok: true, hl: ["seen.get(&(target - x))"], say: `Dopuna ${show(need)} je već u mapi, na mestu ${e.i + 1}.` });
          f.push({ i, seen: [...seen], hit: e.i, need, ok: true, answer: [e.i + 1, i + 1], hl: ["return vec![j as i32 + 1"], say: `Vraća se <code>[${e.i + 1}, ${i + 1}]</code>. U mapi je ${seen.length} ${seen.length === 1 ? "zapis" : "zapisa"}: za 3 · 10<sup>4</sup> brojeva to može biti 3 · 10<sup>4</sup> zapisa, a zadatak dozvoljava samo O(1) memorije.` });
          return f;
        }
        if (!seen.some((q) => q.v === nums[i])) seen.push({ v: nums[i], i });
        f.push({ i, seen: [...seen], need, fresh: i, hl: ["seen.entry(x).or_insert(i)"], say: `Dopune ${show(need)} još nema. Upisuje se ${show(nums[i])} → ${i + 1}.` });
      }
      f.push({ seen: [...seen], answer: [], hl: ["vec![]"], say: NO_PAIR });
      return f;
    },
    draw(f, { nums, target }) {
      N = Math.max(nums.length, 6);
      const n = nums.length, g = 6, w = Math.min(74, Math.floor((W - 30) / n) - g), mx = (W - (n * (w + g) - g)) / 2, my = 282;
      const m = [targetLabel(target), counter(`zapisa u mapi: ${f.seen.length}`), ...row(nums, (k) => (k === f.i ? (f.ok ? "found" : "active") : k === f.hit ? "found" : f.i != null && k < f.i ? "seen" : "idle"))];
      if (f.i != null) m.push(under("i", f.i, n, "i", f.ok ? "found" : "active"));
      if (f.need != null) m.push(...formula(`dopuna = ${minus(target, nums[f.i])} = ${show(f.need)}`, 240));
      m.push(mark.text("mapl", mx, my - 12, "seen: broj → mesto", { cls: "label", size: 14 }));
      for (let s = 0; s < n; s++) {
        const e = f.seen[s];
        m.push(e ? mark.cell("m" + e.i, mx + s * (w + g), my, w, 40, `${show(e.v)} → ${e.i + 1}`, { size: w < 70 ? 13 : 15, state: e.i === f.hit ? "found" : e.i === f.fresh ? "active" : "idle" }) : mark.cell("slot" + s, mx + s * (w + g), my, w, 40, "", { state: "ghost" }));
      }
      return m;
    },
  };

  // ---------- 4. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "4. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", best: true, technique: ["Two pointers"], title: "Steži sa oba kraja", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "<code>L</code> na najmanjem, <code>R</code> na najvećem broju. Premali zbir pomera <code>L</code> udesno, preveliki <code>R</code> ulevo. Svaki korak zauvek odbaci jedan broj.",
    pro: "O(n) vreme, O(1) memorije, kratak kod", con: "Radi samo nad uređenim nizom",
    why: [["Prednost", "Najviše n − 1 koraka, bez ikakve dodatne memorije: tačno ono što zadatak traži."], ["Mana", "Kad je par na sredini, prolazi skoro ceo niz; polovljenje bi, kad je par na početku, stalo ranije."]],
    article: [
      ["Ideja", `
        <p>${concept("dva-pokazivaca", "Dva pokazivača")} kreću sa krajeva niza. Zbir krajeva se uporedi sa ciljem. Ako je premali, levi broj se odbacuje i <code>L</code> ide udesno; ako je prevelik, odbacuje se desni i <code>R</code> ide ulevo. Kad je jednak, par je nađen.</p>`],
      ["Zašto se ne preskače rešenje", `
        <p>Neka je zbir <code>numbers[L] + numbers[R]</code> premali. <code>numbers[R]</code> je najveći broj koji je još u igri, pa <code>numbers[L]</code> sa bilo kojim drugim daje isti ili manji zbir. Zato <code>L</code> nije deo rešenja, i odbacivanje je bezbedno. Za prevelik zbir isto važi za <code>R</code>, jer je već uparen sa najmanjim preostalim.</p>
        <p>Rešenje <code>(a, b)</code> je dakle uvek između <code>L</code> i <code>R</code>, a pošto se svakim korakom razmak smanjuje, pokazivači moraju da stignu do njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> svaki korak odbacuje jedan broj, pa ih je najviše n − 1. Za 3 · 10<sup>4</sup> brojeva to je najviše 29.999 sabiranja i poređenja, prema oko 450.000 kod polovljenja i 450 miliona kod grube sile.</p>
        <p><b>Memorija, O(1):</b> dva indeksa.</p>`],
      ["Zamke", `
        <ul><li><b><code>while l &lt; r</code>, ne <code>&lt;=</code>.</b> Pri <code>l == r</code> bi se element sabrao sam sa sobom; to je zamka sa polovinom targeta.</li>
        <li><b>Mesta od 1</b> na kraju: <code>l as i32 + 1</code>.</li>
        <li><b>Neuređen niz</b> daje pogrešan odgovor bez ikakve greške. Ovo rešenje se oslanja na obećanje iz zadatka.</li></ul>`],
      ["Veza sa drugim zadacima", `
        <p>Isti korak je srce zadatka 15 (3Sum), gde se za svaki prvi broj ostatak rešava baš ovako, i zadatka 11 (Container With Most Water), gde se uvek pomera niži zid. U ${`<a href="../leetcode_0001_two_sum/index.html#dva_pokazivaca">Two Sum</a>`} isto rešenje prvo mora da sortira indekse; ovde je to već urađeno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(numbers[l] + numbers[r]).cmp(&amp;target)</code> vraća ${concept("ordering", "Ordering")}, a <code>match</code> mora da pokrije sve tri grane. Zaboravljena grana je greška pri prevođenju, a ne tihi propust.</li>
        <li><code>numbers.len() - 1</code> je bezbedno jer zadatak garantuje bar dva broja.</li></ul>`],
    ],
    frames({ nums, target }) {
      const n = nums.length, f = [];
      let l = 0, r = n - 1, c = 0;
      f.push({ l, r, c, hl: ["let (mut l, mut r)"], say: "<code>L</code> je na najmanjem, <code>R</code> na najvećem broju. Pomeranjem <code>L</code> udesno zbir raste ili ostaje isti, a pomeranjem <code>R</code> ulevo opada ili ostaje isti. Zato zbir uvek kaže koji pokazivač treba pomeriti." });
      while (l < r) {
        c++;
        const sum = nums[l] + nums[r];
        if (sum === target) {
          f.push({ l, r, c, sum, ok: true, hl: ["(numbers[l] + numbers[r]).cmp(&target)"], say: `${eq(nums[l], nums[r], sum)}, to je cilj.` });
          f.push({ l, r, c, sum, ok: true, answer: [l + 1, r + 1], hl: ["Ordering::Equal =>"], say: `Vraća se <code>[${l + 1}, ${r + 1}]</code>, mesta od 1, posle ${c} ${c === 1 ? "poređenja" : "poređenja"}. Dodatna memorija: samo dva indeksa.` });
          return f;
        }
        const low = sum < target;
        f.push({ l, r, c, sum, hl: ["(numbers[l] + numbers[r]).cmp(&target)"], say: `${eq(nums[l], nums[r], sum)}, ${low ? "manje" : "više"} od ${show(target)}.` });
        if (low) { l++; f.push({ l, r, c, sum, gone: l - 1, hl: ["Ordering::Less => l += 1"], say: `Zbir je premali. ${show(nums[l - 1])} je već uparen sa najvećim preostalim brojem, pa ni sa jednim drugim ne stiže do ${show(target)}. Odbacuje se, <code>L</code> ide udesno.` }); }
        else { r--; f.push({ l, r, c, sum, gone: r + 1, hl: ["Ordering::Greater => r -= 1"], say: `Zbir je prevelik. ${show(nums[r + 1])} je već uparen sa najmanjim preostalim, pa ni sa jednim drugim ne pada na ${show(target)}. Odbacuje se, <code>R</code> ide ulevo.` }); }
      }
      f.push({ l, r, c, answer: [], hl: ["vec![]"], say: `<code>L</code> i <code>R</code> su se sreli. ${NO_PAIR}` });
      return f;
    },
    draw(f, { nums, target }) {
      N = Math.max(nums.length, 6);
      const n = nums.length;
      const st = (k) => (k < f.l || k > f.r ? "dim" : k === f.l || k === f.r ? (f.ok ? "found" : k === f.l ? "active" : "compare") : "idle");
      const m = [targetLabel(target), counter(`poređenja: ${f.c}`), ...row(nums, st)];
      const same = f.l === f.r ? 14 : 0;
      m.push(under("L", f.l, n, "L", f.ok ? "found" : "active"), mark.pointer("R", mid(f.r, n) + same, Y + S + 34, "R", { state: f.ok ? "found" : "compare" }));
      if (f.l !== f.r) m[m.length - 2].x -= same;
      // Brojevna osa: gde je zbir u odnosu na target.
      const lo = Math.min(target, 2 * nums[0]), hi = Math.max(target, 2 * nums[n - 1]);
      const x = (v) => 90 + ((v - lo) / (hi - lo || 1)) * (W - 180), ay = 290;
      m.push(mark.link("axis", 60, ay, W - 60, ay), mark.pointer("t", x(target), ay - 3, `target ${show(target)}`, { down: true, state: "found" }));
      if (f.sum != null) m.push(mark.pointer("s", x(f.sum), ay + 3, `zbir ${show(f.sum)}`, { state: f.ok ? "found" : "idle" }));
      m.push(mark.text("lo", 60, ay + 62, "← manji zbir", { cls: "label", size: 14 }), mark.text("hi", W - 60, ay + 62, "veći zbir →", { anchor: "end", cls: "label", size: 14 }));
      return m;
    },
  };

  LC.start({
    number: 167, title: "Two Sum II - Input Array Is Sorted", difficulty: "Srednje", url: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
    meta: {
      date: "2026-12-17",
      card: "uparivanje-po-kljucu",
      summary: "U uređenom nizu nađi mesta (od 1) dva broja čiji je zbir target, uz O(1) dodatne memorije.",
      topics: ["Binary search", "Array"],
      techniques: ["Binary search", "Two pointers", "Brute force", "Complement lookup"],
      structures: ["HashMap", "Vec"],
      rust: ["binary_search", "entry", "Slice", "match", "Ordering"],
    },
    input: {
      fields: [{ id: "nums", label: "numbers", size: 30 }, { id: "target", label: "target", size: 6 }],
      presets: [
        { label: "Polovina targeta jednom", values: { nums: "1, 3, 4, 5, 9, 11", target: "8" } },
        { label: "LeetCode 1", values: { nums: "2, 7, 11, 15", target: "9" } },
        { label: "LeetCode 2", values: { nums: "2, 3, 4", target: "6" } },
        { label: "LeetCode 3", values: { nums: "-1, 0", target: "-1" } },
        { label: "Par u sredini", values: { nums: "-9, -7, -5, -3, 0, 1, 3, 5, 7, 9", target: "1" } },
        { label: "Isti broj dvaput", values: { nums: "1, 2, 5, 5, 8", target: "10" } },
      ],
      parse({ nums, target }) {
        const int = (t) => { if (!/^-?\d+$/.test(t)) throw new Error(`„${t}“ nije ceo broj.`); if (Math.abs(+t) > 99) throw new Error("Za prikaz treba broj između −99 i 99."); return +t || 0; };
        const list = nums.replaceAll("−", "-").split(/[\s,;[\]]+/).filter(Boolean).map(int);
        if (list.length < 2 || list.length > 10) throw new Error("Za prikaz treba od 2 do 10 brojeva.");
        if (list.some((v, i) => i && v < list[i - 1])) throw new Error("Niz mora da bude uređen od najmanjeg ka najvećem.");
        return { nums: list, target: int(target.trim().replace("−", "-")) };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), n = 2 + r(9), nums = Array.from({ length: n }, () => r(31) - 15).sort((a, b) => a - b);
        const a = r(n), b = (a + 1 + r(n - 1)) % n;
        return { nums, target: rnd() < 0.1 ? 99 : nums[a] + nums[b] };
      },
      valid({ nums, target }, ans) {
        if (!firstPair(nums, target).length) return ans.length === 0;
        const [a, b] = ans;
        return ans.length === 2 && 1 <= a && a < b && b <= nums.length && nums[a - 1] + nums[b - 1] === target;
      },
    },
    scenes: [task, brute, binary, hash, pointers],
    compare: {
      nLabel: "broj elemenata niza",
      race: [10, 300, 3000],
      layouts: [["random", "par na nasumičnom mestu"], ["middle", "par u sredini"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz. Pravljenje niza i oslobađanje memorije (i niza i mape) se ne mere. Gruba sila se preko n = 3.000 ne meri. Zadatak dozvoljava do 3 · 10<sup>4</sup> brojeva.",
      verdictTitle: "Izabrano: dva pokazivača",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), ns = (v) => `${num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v))} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const big = at("middle", 30000), rnd = at("random", 30000);
        const lost = ["random", "middle"].flatMap((l) => bench[l].flatMap((r) => ["binary_search", "hash_map", "brute_force"].filter((k) => r[k] != null && r[k] < r.two_pointers * 0.97).map((k) => `${l === "random" ? "nasumično" : "sredina"}, n = ${num(r.n)}: ${k === "binary_search" ? "polovljenje" : k === "hash_map" ? "HashMap" : "gruba sila"} ${ns(r[k])} prema ${ns(r.two_pointers)}`)));
        return `<p>O(n) vreme i O(1) memorije, tačno ono što zadatak traži. Sa parom u sredini niza od 3 · 10<sup>4</sup> brojeva ${ns(big.two_pointers)}: polovljenje ${x(big.binary_search, big.two_pointers)} puta duže, a HashMap ${x(big.hash_map, big.two_pointers)} puta.</p>
        <ul><li><b>Zašto ne HashMap:</b> O(n) memorije, a zadatak dozvoljava O(1). Uz to je sa parom u sredini sporiji: ${ns(big.hash_map)}.</li>
        <li><b>Zašto ne polovljenje:</b> O(n log n) u najgorem slučaju. Sa parom na nasumičnom mestu, za 3 · 10<sup>4</sup> brojeva ${ns(rnd.binary_search)} prema ${ns(rnd.two_pointers)}.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²); za 3.000 brojeva u sredini ${ns(at("middle", 3000).brute_force)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "nigde u ovom merenju."}</li></ul>`;
      },
      article: [
        ["Šta se dobija uređenošću", `
          <p>U Two Sum je mapa bila najbolje rešenje, jer u neuređenom nizu promašaj ne govori ništa o ostalim parovima. U uređenom nizu svaki promašaj kaže na koju stranu treba ići. Zato se mapa zamenjuje sa dva indeksa, a vreme ostaje O(n).</p>
          <table><thead><tr><th>rešenje</th><th>vreme</th><th>memorija</th><th>koristi uređenost</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>O(n²)</td><td>O(1)</td><td>ne</td></tr>
          <tr><td>polovljenje</td><td>O(n log n)</td><td>O(1)</td><td>da, za pretragu</td></tr>
          <tr><td>HashMap</td><td>O(n)</td><td>O(n)</td><td>ne</td></tr>
          <tr><td>dva pokazivača</td><td>O(n)</td><td>O(1)</td><td>da, za smer</td></tr></tbody></table>`],
        ["Kad par nije u sredini", `
          <p>Dva pokazivača staju kad se sretnu sa parom, pa im je posao proporcionalan rastojanju para od krajeva. Polovljenje staje kad spoljna petlja stigne do levog člana para, pa mu je posao proporcionalan mestu levog člana, puta log n. Kad je levi član na samom početku, polovljenje ume da stane ranije; na nasumičnom rasporedu i u sredini dva pokazivača su brža od stotinak brojeva naviše. Za najmanje nizove (10 do 30 brojeva, par u sredini) polovljenje je u merenju malo brže, za desetine nanosekundi.</p>`],
        ["Kada je drugačije bolje", `
          <ul><li><b>Niz nije uređen:</b> HashMap, zadatak 1.</li>
          <li><b>Mnogo pitanja nad istim nizom, svako sa jednim zadatim brojem:</b> polovljenje, O(log n) po pitanju.</li>
          <li><b>Dva različita uređena niza, po broj iz svakog:</b> isti dva pokazivača, jedan na početku prvog, drugi na kraju drugog.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva pokazivača sa skokovima.</b> Umesto pomeranja za jedno mesto, <code>L</code> skače polovljenjem na prvi broj koji sa <code>numbers[R]</code> daje bar cilj. Na nekim ulazima brže, ali u najgorem slučaju O(n log n), a kod je duži.</li>
          <li><b>Sortiranje indeksa, kao u Two Sum.</b> Niz je već uređen.</li>
          <li><b>Niz umesto mape, po vrednosti.</b> Vrednosti su od −1.000 do 1.000, pa bi tabela od 2.001 mesta radila u O(n), ali to je i dalje dodatna memorija koja zavisi od opsega, ne O(1).</li></ul>`],
      ],
    },
  });
})();
