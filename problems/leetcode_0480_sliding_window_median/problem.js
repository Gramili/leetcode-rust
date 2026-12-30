// Sliding Window Median: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nums = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** Broj u rečenici; u spisku rezultata ostaje tačka, kao u Rustu. */
  const show = (v) => String(v).replace("-", "−").replace(".", ",");
  const MAX_N = 10;

  // ---------- račun ----------
  const byValue = (a) => (p, q) => a[p] - a[q] || p - q;
  /** Mesta brojeva prozora [s, s + k), od najmanjeg broja ka najvećem. */
  const sortedPlaces = (a, s, k) => range(k).map((i) => s + i).sort(byValue(a));
  const middle = (k) => [(k - 1) >> 1, k >> 1];
  const medianOf = (a, places) => { const [l, u] = middle(places.length); return (a[places[l]] + a[places[u]]) / 2; };
  const answers = ({ a, k }) => range(a.length - k + 1).map((s) => medianOf(a, sortedPlaces(a, s, k)));
  /** „5“, ili „(5 + 8) / 2 = 6,5“. */
  const howMedian = (lower, upper, k) => (k % 2 ? show(lower) : `(${show(lower)} + ${show(upper)}) / 2 = ${show((lower + upper) / 2)}`);

  // ---------- crtanje ----------
  const CW = 64, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const caption = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const row = (a, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(i, a.length), 44, CW - 4, 38, v, { size: 17, state: look(i) }), label("i" + i, mid(i, a.length), 36, i, { anchor: "middle", size: 11 })]);
  const inside = (s, k, i) => s != null && i >= s && i < s + k;
  /** Odgovori stoje ispod poslednjeg broja svog prozora. */
  const results = (input, count, y, done) => [caption("ol", y - 10, "result: svaka medijana je ispod kraja svog prozora"),
    ...answers(input).slice(0, count).map((v, s) => mark.cell("o" + s, X(s + input.k - 1, input.a.length), y, CW - 4, 34, v, { size: 15, state: done || s === count - 1 ? "found" : "seen" }))];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prozor se pomeri za jedan, a red skoro da se ne promeni", height: 300,
    lead: "Prozor od <b>k</b> brojeva klizi po nizu, mesto po mesto. Za svaki položaj treba <b>medijana</b>: srednji po veličini, a kad je k paran, prosek dva srednja.",
    frames(input) {
      const { a, k } = input, n = a.length, res = answers(input), f = [], first = sortedPlaces(a, 0, k), [l, u] = middle(k);
      f.push({ s: 0, out: 0, say: `Niz ima ${nums(n)}, a prozor ${k}. Brojevi u prozoru stoje kako su stigli, pa se srednji po veličini ne vidi.` });
      f.push({ s: 0, line: first, out: 0, say: `Isti brojevi po veličini. ${first.some((p, i) => i && a[p] === a[first[i - 1]]) ? "Jednaki se <b>ne spajaju</b>: svaki zauzima svoje mesto." : "Tek sada se vidi ko je u sredini."}` });
      f.push({ s: 0, line: first, mids: true, out: 1, say: `${k % 2 ? `k je neparan, pa je u sredini jedan broj, na mestu ${l}. Medijana je ${show(res[0])}.` : `k je paran, pa su u sredini dva, na mestima ${l} i ${u}. Medijana je njihov prosek: ${howMedian(a[first[l]], a[first[u]], k)}.`}` });
      if (n > k) {
        const next = sortedPlaces(a, 1, k), rest = first.filter((p) => p !== 0);
        f.push({ s: 1, line: first, gone: 0, out: 1, say: `Prozor se pomeri: izlazi ${show(a[0])}, ulazi ${show(a[k])}. ${k > 1 ? `${plural(k - 1, "Ostao je", "Ostala su", "Ostalo je")} ${nums(k - 1)} iz prethodnog prozora, a <b>njihov međusobni red se nije promenio</b>. Rešenja se razlikuju po tome koliko to iskoriste.` : "Kad je k = 1, prozor je svaki put sasvim nov."}` });
        f.push({ s: 1, line: next, fresh: k, mids: true, out: 2, say: `Novi red po veličini. ${rest.length ? `Izašlo je jedno polje, ušlo jedno, a ostala su samo popunila rupu. ` : ""}Medijana je ${howMedian(a[next[l]], a[next[u]], k)}.` });
      }
      f.push({ out: res.length, done: true, answer: res, say: `Svi odgovori: <b>[${res.join(", ")}]</b>. Ima ih ${n} − ${k} + 1 = ${res.length}.` });
      if (f.length < 5) f.splice(3, 0, { s: 0, line: first, mids: true, count: true, out: 1, say: `Ispred sredine ${plural(l, "je", "su", "je")} ${nums(l)}, a iza nje isto toliko. Prozor je ceo niz, pa drugog položaja nema.` });
      return f;
    },
    draw(f, input) {
      const { a, k } = input, [l, u] = middle(k);
      return [...row(a, (i) => (f.done ? "idle" : f.count ? "active" : f.gone === i ? "compare" : f.s === 1 && i === k ? "active" : inside(f.s, k, i) ? "seen" : "idle")),
        ...(f.line ? [caption("sl", 122, "brojevi prozora po veličini, ispod je mesto u tom redu"), ...f.line.map((p, i) => mark.cell("s" + p, X(i, k), 134, CW - 4, 36, a[p], { size: 17, sub: i, state: p === f.gone ? "compare" : f.mids && (i === l || i === u) ? "found" : p === f.fresh ? "active" : f.count ? "seen" : "idle" }))] : []),
        ...results(input, f.out, 246, f.done)];
    },
    article: [
      ["Šta se traži", `
        <p>Za niz od n brojeva i prozor dužine k ima n − k + 1 položaja. Za svaki se vraća medijana, kao decimalan broj:</p>
        <pre>[1, 3, -1, -3, 5, 3, 6, 7], k = 3

[1  3  -1] -3  5  3  6  7     1
 1 [3  -1  -3] 5  3  6  7    -1
 1  3 [-1  -3  5] 3  6  7    -1
 1  3  -1 [-3  5  3] 6  7     3
 1  3  -1  -3 [5  3  6] 7     5
 1  3  -1  -3  5 [3  6  7]    6</pre>`],
      ["Zašto je teže od najvećeg", `
        <p>U zadatku ${problem("0239", "sliding_window_maximum", "monotoni", "Sliding Window Maximum")} stari manji broj može odmah da se zaboravi: dok je noviji i veći tu, on nikad neće biti najveći. Kod medijane to ne važi. <b>Svaki</b> broj utiče na nju, i onaj najmanji, jer pomera brojanje. Zato se mora pamtiti svih k.</p>
        <p>Teže je i od zadatka ${problem("0295", "find_median_from_data_stream", "dva_hipa", "Find Median from Data Stream")}: tamo se brojevi samo dodaju, a ovde u svakom koraku jedan i izlazi, i to iz sredine reda.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 100.000 brojeva, a svaki je bilo koji ${code("i32")}.</li>
        <li>k je od 1 do dužine niza, pa bar jedan prozor uvek postoji.</li></ul>`],
      ["Prelivanje kod proseka", `
        <p>Dva srednja mogu da budu ${code("2147483647")} i ${code("2147483647")}. Njihov zbir ne staje u ${code("i32")}: u test izdanju program padne, a u brzom se dobije −1. Zato se prvo pređe u ${concept("i64-from", "i64")}, sabere, pa tek onda pređe u ${concept("f64", "f64")}. Zbir dva i32 ima najviše 33 bita, a f64 tačno čuva do 53, pa se ništa ne gubi ni pri polovljenju.</p>
        <p>Izraz ${code("a + (b - a) / 2")}, poznat iz ${concept("binarna-pretraga", "binarne pretrage")}, ovde ne pomaže: i razlika dva i32 može da se prelije, a celobrojno deljenje bi izgubilo polovinu.</p>`],
      ["Ostale zamke", `
        <ul><li><b>Jednaki brojevi.</b> Izlazi jedan primerak, a ne svi. Skup bez dodatnog podatka bi ih spojio u jedan.</li>
        <li><b>k = 1</b> vraća sam niz, a <b>k = n</b> jedan broj.</li>
        <li><b>Sredina parnog k</b> su mesta k/2 − 1 i k/2. Izrazi ${code("(k - 1) / 2")} i ${code("k / 2")} rade i za neparno: tada su to ista dva mesta.</li></ul>`],
    ],
  };

  // ---------- 1. uredi svaki ----------
  const each = {
    id: "uredi_svaki", tab: "1. Uredi svaki", name: "Uredi svaki prozor", file: "sort_each", title: "Svaki prozor se prepiše i uredi iz početka", height: 300,
    time: "O(k · n log k)", space: "O(k)",
    lead: "Doslovno ono što piše u zadatku: prepiši prozor, uredi ga, pročitaj sredinu. Red od prethodnog prozora se baca.",
    pro: "Nekoliko redova, teško je pogrešiti; za prozor od desetak brojeva sasvim upotrebljivo", con: "Za 100.000 brojeva i k = 50.000 bi, po proceni iz manjih merenja, trajalo oko minut",
    why: [["Prednost", "Služi kao provera svih ostalih rešenja."], ["Mana", "Od k brojeva se promenio jedan, a uređuje se svih k."]],
    frames(input) {
      const { a, k } = input, res = answers(input), f = [{ out: 0, hl: ["let mut sorted = Vec::with_capacity(k);", "let windows = nums.windows(k);"], say: `${res.length === 1 ? "Prozor je samo jedan" : `Prozora ima ${res.length}`}. Jedan pomoćni niz služi za sve kopije, pa se memorija zauzima samo jednom.` }];
      res.forEach((v, s) => {
        const line = sortedPlaces(a, s, k), [l, u] = middle(k);
        if (s === 0) f.push({ s, line: range(k), raw: true, out: 0, hl: ["sorted.extend_from_slice(window);"], say: "Prozor se prepiše. Sam niz ne sme da se uređuje: sledećem prozoru trebaju brojevi na svojim mestima." });
        f.push({ s, line, out: s + 1, hl: ["sorted.sort_unstable();", "let (lower, upper) = (sorted[(k - 1) / 2], sorted[k / 2]);"], say: s === 0 ? `Kopija se uredi, i sredina je ${howMedian(a[line[l]], a[line[u]], k)}.` : `Uđe ${show(a[s + k - 1])}, izađe ${show(a[s - 1])}. ${s === 1 && k > 1 ? "Kopija se pravi ponovo i uređuje od početka, iako je prethodna bila skoro ista. " : ""}Sredina je ${howMedian(a[line[l]], a[line[u]], k)}.` });
      });
      f.push({ out: res.length, done: true, answer: res, hl: [".collect()"], say: `Gotovo: <b>[${res.join(", ")}]</b>. Uređivano je ${res.length} ${plural(res.length, "put", "puta", "puta")} po ${nums(k)}.` });
      if (f.length < 5) f.splice(3, 0, { s: 0, line: sortedPlaces(a, 0, k), sum: true, out: 1, hl: ["(i64::from(lower) + i64::from(upper)) as f64 / 2.0"], say: "Zbir se računa u i64, pa ne može da se prelije." });
      return f;
    },
    draw(f, input) {
      const { a, k } = input, [l, u] = middle(k);
      return [...row(a, (i) => (inside(f.s, k, i) ? (f.sum ? "seen" : "active") : "idle")),
        ...(f.line ? [caption("sl", 122, f.raw ? "sorted: prepisan prozor, još neuređen" : "sorted: isti brojevi, uređeni"), ...f.line.map((p, i) => mark.cell("s" + p, X(i, k), 134, CW - 4, 36, a[p], { size: 17, sub: i, state: !f.raw && (i === l || i === u) ? "found" : f.sum ? "seen" : "idle" }))] : []),
        ...results(input, f.out, 246, f.done)];
    },
    article: [
      ["Ideja", `<p>${concept("windows", "windows")} nabroji prozore. Svaki se prepiše u isti pomoćni niz, uredi, i pročitaju se dva srednja mesta.</p>`],
      ["Zašto je tačno", `<p>Medijana je po definiciji sredina uređenog niza, a ovde se baš on i pravi. Nema šta da se dokazuje.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n log k)</b>, tačnije (n − k + 1) uređivanja po k brojeva. Najgore je kad je k oko pola niza: za 100.000 brojeva to je 50.000 uređivanja od po 50.000 brojeva. Kad je k = n, uređuje se samo jednom.</p>
        <p><b>Memorija, O(k)</b> za kopiju.</p>`],
      ["Može li brže bez uređivanja", `<p>Za sredinu ne treba ceo red: ${concept("izbor-k-tog-elementa", "select_nth_unstable")} je nađe u O(k). Ukupno je tada O(k · n), i dalje sve ispočetka za svaki prozor. Sledeće rešenje ima istu oznaku, ali koristi prethodni prozor, pa po koraku samo pomeri susedne brojeve. Ovaj način ovde nije meren.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("clear")} isprazni niz, ali zadrži zauzetu memoriju. Zato petlja posle prvog kruga ništa ne traži od sistema.</li>
        <li>${code("sort_unstable")} ne čuva red jednakih, a među jednakim brojevima ga niko i ne vidi.</li>
        <li>${code("windows(0)")} bi prekinuo program. Zadatak garantuje da je k bar 1.</li></ul>`],
    ],
  };

  // ---------- 2. uređen prozor ----------
  const sorted = {
    id: "uredjen_prozor", tab: "2. Uređen prozor", name: "Uređen prozor", file: "sorted_window", title: "Zameni jedan broj, pomeri samo ono između", height: 300,
    time: "O(k · n)", space: "O(k)",
    lead: "Prozor je stalno uređen niz. Binarna pretraga nađe mesto onog koji izlazi i mesto onog koji ulazi. Pomeraju se samo brojevi <b>između</b> ta dva mesta, i to jednim prepisivanjem memorije.",
    pro: "Kratko, bez pomoćnih struktura; za k = 10 i niz od 100 brojeva naviše najbrže u merenju", con: "Za širok prozor se u svakom koraku pomera trećina prozora, a kad brojevi rastu, ceo",
    why: [["Prednost", "Pomeranje susednih brojeva procesor radi po mnogo njih odjednom, pa je O(k) za malo k jeftinije od O(log k) sa skokovima po memoriji."], ["Mana", "Raste sa k, a k sme da bude i 50.000."]],
    frames(input) {
      const { a, k } = input, res = answers(input), [l, u] = middle(k), f = []; let line = sortedPlaces(a, 0, k), moves = 0, told = false;
      const med = () => howMedian(a[line[l]], a[line[u]], k);
      f.push({ s: 0, line, out: 0, moves, hl: ["let mut sorted = nums[..k].to_vec();", "sorted.sort_unstable();"], say: "Prvi prozor se uredi. To je jedino uređivanje u celom postupku." });
      f.push({ s: 0, line, mids: true, out: 1, moves, hl: ["let mut result = Vec::with_capacity(nums.len() - k + 1);"], say: `Sredina je na poznatom mestu, bez traženja: ${med()}.` });
      for (let s = 1; s < res.length; s++) {
        const old = a[s - 1], fresh = a[s + k - 1], from = line.findIndex((p) => a[p] >= old), found = line.findIndex((p) => a[p] >= fresh), to = found < 0 ? k : found;
        f.push({ s, line, from, out: s, moves, hl: ["let from = sorted.partition_point(|&x| x < old);", "let to = sorted.partition_point(|&x| x < new);"], say: `Izlazi ${show(old)}, sa mesta ${from}. Ulazi ${show(fresh)}: ${to === k ? "veći je od svih, pa ide na kraj" : `prvi koji nije manji je ${show(a[line[to]])}, na mestu ${to}`}. ${s === 1 ? "Oba mesta se nađu polovljenjem." : ""}` });
        const next = line.filter((_, i) => i !== from), at = from < to ? to - 1 : to, shifted = Math.abs(at - from), between = next.filter((_, i) => (from < to ? i >= from && i < at : i >= to && i < from));
        next.splice(at, 0, s + k - 1); line = next; moves += shifted;
        f.push({ s, line, put: at, between, mids: true, out: s + 1, moves, hl: from < to ? ["sorted.copy_within(from + 1..to, from);", "sorted[to - 1] = new;"] : ["sorted.copy_within(to..from, to + 1);", "sorted[to] = new;"], say: `${shifted ? `${nums(shifted)} između ${plural(shifted, "ide", "idu", "ide")} za jedno mesto ${from < to ? "ulevo" : "udesno"}, a ${show(fresh)} na mesto ${at}.` : `Novi dolazi tačno na mesto starog, pa se ništa ne pomera.`}${shifted && !told ? " Brojevi izvan tog dela se ne diraju." : ""} Sredina je ${med()}.` });
        told ||= shifted > 0;
      }
      f.push({ done: true, line, out: res.length, moves, answer: res, hl: ["pub fn median_sliding_window"], say: `Gotovo: <b>[${res.join(", ")}]</b>. Ukupno ${plural(moves, "je pomeren", "su pomerena", "je pomereno")} ${nums(moves)}.` });
      const last = f.at(-1);
      if (f.length < 5) for (let c = 0; f.length < 5; c++) f.splice(f.length - 1, 0, { ...last, answer: undefined, done: false, look: c, hl: ["let sum = i64::from(sorted[(k - 1) / 2]) + i64::from(sorted[k / 2]);"], say: c ? "Prozor je ceo niz, pa nema ko da uđe." : "Zbir dva srednja se računa u i64, da ne bi mogao da se prelije." });
      return f;
    },
    draw(f, input) {
      const { a, k } = input, [l, u] = middle(k), show2 = (i, p) => (i === f.from ? "compare" : i === f.put && !(i === l || i === u) ? "active" : f.mids && (i === l || i === u) ? "found" : f.between?.includes(p) ? "seen" : "idle");
      return [...row(a, (i) => (f.done || f.look === 0 ? "idle" : f.look === 1 ? "active" : f.s && i === f.s - 1 ? "compare" : f.s && i === f.s + k - 1 ? "active" : inside(f.s, k, i) ? "seen" : "idle")),
        caption("sl", 122, `sorted: uređen prozor, do sada pomereno: ${f.moves}`), ...f.line.map((p, i) => mark.cell("s" + p, X(i, k), 134, CW - 4, 36, a[p], { size: 17, sub: i, state: show2(i, p) })),
        ...results(input, f.out, 246, f.done)];
    },
    article: [
      ["Ideja", `<p>Kad se prozor pomeri, u uređenom nizu nastane jedna rupa, a treba jedno novo mesto. Sve levo od oba i desno od oba ostaje gde je bilo. Pomera se samo deo između, za jedno mesto, ka rupi.</p>`],
      ["Zašto je tačno", `<p>Kad je novi veći od starog, svi između njih su manji od novog i nisu manji od starog, pa posle pomeranja ulevo i dalje stoje pravim redom, a novi je iza njih. Drugi slučaj je isti, samo sa druge strane. Kod jednakih brojeva pretraga vrati prvi primerak. Koji primerak izađe nije važno, jer se ne razlikuju.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n)</b> u najgorem slučaju. Dve pretrage su O(log k), ali pomeranje je do k mesta. Kod nasumičnih brojeva je u proseku oko trećine prozora. Kad niz raste, uvek izlazi prvi, a ulazi poslednji, i pomeri se <b>ceo</b> prozor.</p>
        <p><b>Memorija, O(k)</b>, i to samo jedan niz običnih brojeva: najmanje od svih rešenja koja koriste prethodni prozor.</p>`],
      ["Zašto je za mali prozor teško nadmašiti", `<p>${concept("copy-within", "copy_within")} prepisuje susedne brojeve u komadima od po nekoliko desetina bajtova. Sto brojeva je 400 bajtova, dakle desetak naredbi. Za isto vreme hip stigne da napravi jedva nekoliko poređenja. Tek kad prozor naraste prema hiljadi brojeva, oznaka O(k) počne da se vidi u vremenu.</p>`],
      ["Brisanje pa umetanje, ili jedna zamena", `<p>Najkraći zapis je ${code("remove(from)")}, pa ${code("insert(to, new)")}. Tačan je, ali obe operacije pomeraju sve do <b>kraja</b> niza, pa i ono što se posle vrati na isto mesto. Ovde se pomera samo ono između.</p>`],
      ["Svaki percentil", `<p>Uređen prozor zna sve po redu, a ne samo sredinu. Za p95 se pročita drugo mesto, i ništa drugo se ne menja.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("partition-point", "partition_point")} vraća broj onih koji ispunjavaju uslov. ${code("binary_search")} bi kod jednakih vratio bilo koji od njih, što je ovde dozvoljeno, ali traži i obradu slučaja kad broj nije nađen.</li>
        <li>${code("nums.iter().zip(&nums[k..])")} daje par (izlazi, ulazi). Kraći deo se prvi potroši, pa granice ne treba proveravati.</li></ul>`],
    ],
  };

  // ---------- 3. dva hipa ----------
  const heaps = {
    id: "dva_hipa", tab: "3. Dva hipa", name: "Dva hipa sa lenjim brisanjem", file: "two_heaps", title: "Polovine okrenute ka sredini, a izašli čekaju svoj red", height: 310,
    time: "O(n log n)", space: "O(n)",
    lead: "Manja polovina prozora je u jednom hipu, sa najvećim na vrhu, a veća u drugom, sa najmanjim. Iz sredine hipa ne može da se briše, pa izašli ostaju u njemu dok ne stignu na vrh.",
    pro: "Vreme skoro da ne zavisi od k", con: "U hipovima se skupljaju izašli brojevi, pa memorija raste sa nizom, a ne sa prozorom",
    why: [["Prednost", "Kad je prozor zadat vremenom, a broj elemenata u njemu se menja, i dalje radi."], ["Mana", "Lako se pogreši u brojanju: veličina hipa nije broj važećih."]],
    frames(input) {
      const { a, k } = input, n = a.length, f = [], res = [], told = {}; let low = [], high = [], s = 0;
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const up = byValue(a), sort = () => { low.sort((p, q) => up(q, p)); high.sort(up); };
      const snap = (o) => f.push({ low: [...low], high: [...high], out: res.length, s, ...o });
      const lower = () => a[low[0]], record = () => { const l = lower(), r = k % 2 ? l : a[high[0]]; res.push((l + r) / 2); return howMedian(l, r, k); };
      snap({ hl: ["let mut low: BinaryHeap<(i32, usize)> = BinaryHeap::new();"], say: `Oba hipa su prazna. Uz svaki broj ide njegovo mesto: po njemu se vidi da li je još u prozoru, a i dva jednaka broja postaju različita.` });
      for (let i = 0; i < k; i++) {
        const toLow = low.length === high.length;
        (toLow ? high : low).push(i); sort();
        const moved = (toLow ? high : low).shift(); (toLow ? low : high).push(moved); sort();
        const end = i === k - 1 ? ` Prozor je pun, i medijana je ${record()}.` : "";
        snap({ at: i, hl: toLow ? ["if low.len() == high.len() {"] : ["if i < k {"], say: `Ulazi ${show(a[i])}. ${toLow ? "Raste manja polovina" : "Raste veća polovina"}: ${moved === i ? `${show(a[i])} joj i pripada.` : `${show(a[i])} ostaje sa druge strane, a prelazi ${show(a[moved])}.`}${end}` });
      }
      for (let i = k; i < n; i++) {
        const old = i - k, border = low[0]; s = i - k + 1;
        const leaves = up(old, border) <= 0, enters = up(i, border) < 0;
        (enters ? low : high).push(i); sort();
        let moved = null;
        if (leaves && !enters) { moved = high.shift(); low.push(moved); } else if (enters && !leaves) { moved = low.shift(); high.push(moved); }
        sort();
        const bad = [];
        for (const h of [low, high]) for (const p of h) { if (p >= s) break; bad.push(p); }
        const where = (x) => (x ? "manjoj" : "većoj");
        snap({ at: i, bad, hl: leaves && !enters ? ["if leaves_low && !enters_low {", "let (leaves_low, enters_low) = (old <= border, new < border);"] : enters && !leaves ? ["} else if enters_low && !leaves_low {", "let (leaves_low, enters_low) = (old <= border, new < border);"] : ["let (leaves_low, enters_low) = (old <= border, new < border);"], say: `Izlazi ${show(a[old])} iz ${leaves ? "manje" : "veće"} polovine, ulazi ${show(a[i])} u ${enters ? "manju" : "veću"}. ${moved == null ? "Ista strana, pa je broj važećih ostao isti." : `Da bi polovine ostale jednake, ${show(a[moved])} prelazi u ${leaves ? "manju" : "veću"}.`} ${bad.length ? "" : `${once("stay", `${show(a[old])} ostaje u ${where(leaves)} polovini kao zastareo; ispod vrha ne smeta. `)}Vrhovi su iz prozora, i medijana je ${record()}.`}` });
        if (bad.length) {
          while (low.length && low[0] < s) low.shift();
          while (high.length && high[0] < s) high.shift();
          snap({ hl: ["while low.peek().is_some_and(|x| x.1 + k <= i) {", "while high.peek().is_some_and(|x| x.0.1 + k <= i) {"], say: `Na vrhu ${plural(bad.length, "je bio broj", "su bila", "je bilo")} ${bad.map((p) => show(a[p])).join(", ")}, van prozora${bad.length > 1 ? "" : `, sa mesta ${bad[0]}`}. ${once("bad", "Sada smeta, i tek sada se baca.", "Baca se.")} Medijana je ${record()}.` });
        }
      }
      snap({ done: true, answer: res, hl: ["pub fn median_sliding_window"], say: `Gotovo: <b>[${res.join(", ")}]</b>. U hipovima je na kraju ${nums(low.length + high.length)}, a prozor ima ${k}.` });
      if (f.length < 5) f.splice(1, 0, { ...f[0], tip: true, say: "Manja polovina kod neparnog k ima jedan broj više, pa je medijana tada njen vrh." });
      if (f.length < 5) f.splice(f.length - 1, 0, { ...f.at(-2), at: null, tip: true, say: "Prozor je ceo niz, pa nema ko da uđe ni ko da izađe." });
      return f;
    },
    draw(f, input) {
      const { a, k } = input, n = a.length, total = f.low.length + f.high.length, x0 = (W - total * CW - 24) / 2, cells = [];
      const look = (p, top) => (f.bad?.includes(p) ? "compare" : p < f.s ? "dim" : p === f.at ? "active" : top ? "found" : "idle");
      [...f.low].reverse().forEach((p, i) => cells.push(mark.cell("h" + p, x0 + i * CW, 142, CW - 4, 34, a[p], { size: 16, sub: p, state: look(p, i === f.low.length - 1) })));
      f.high.forEach((p, i) => cells.push(mark.cell("h" + p, x0 + (f.low.length + i) * CW + 24, 142, CW - 4, 34, a[p], { size: 16, sub: p, state: look(p, i === 0) })));
      const bar = x0 + f.low.length * CW + 10;
      return [...row(a, (i) => (f.done ? "idle" : i === f.at ? "active" : f.at != null && i === f.at - k ? "compare" : inside(f.s, k, i) && (f.at == null || i <= f.at || f.s > 0) ? "seen" : "idle")),
        caption("hl", 116, f.tip ? "levo low, desno high; vrhovi su do crte" : "levo low, desno high; vrhovi su do crte, ispod broja je mesto, bledi su izašli"), ...(total ? [mark.link("bar", bar, 132, bar, 186, { state: "compare" })] : []), ...cells,
        ...results(input, f.out, 254, f.done)];
    },
    article: [
      ["Ideja", `<p>${concept("dva-hipa", "Two heaps")} drže podatke podeljene na manju i veću polovinu, sa sredinom na vrhovima. To je rešenje zadatka ${problem("0295", "find_median_from_data_stream", "dva_hipa", "Find Median from Data Stream")}. Ovde brojevi još i izlaze, a ${concept("binaryheap", "BinaryHeap")} ne ume da nađe broj u sredini.</p>
        <p>Zato se izašli ne traži. Ostavi se, a izbaci kad stigne na vrh: ${concept("lenjo-brisanje", "Lazy deletion")}.</p>`],
      ["Kako se zna iz koje polovine je izašao", `<p>Poređenjem sa vrhom manje polovine. Parovi (broj, mesto) su svi različiti, pa svaki važeći koji nije veći od tog vrha mora da bude u manjoj, a svaki veći u većoj. Traženje po hipu nije potrebno. Bez mesta bi kod jednakih brojeva ovaj zaključak bio pogrešan.</p>`],
      ["Zašto je ravnoteža tačna", `<p>Bitan je broj <b>važećih</b>, a ne veličina hipa. Kad izađe i uđe sa iste strane, on se ne menja. Kad su strane različite, jedna je dobila jednog viška, i jedan prelazi. Onaj koji prelazi je sa vrha, a vrh je u tom trenutku uvek važeći: na kraju svakog koraka se zastareli skinu.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: u svakom koraku jedan broj uđe i najviše jedan pređe, a svaki se izbaci najviše jednom.</p>
        <p><b>Memorija, O(n)</b>, a ne O(k). Kad niz raste, izašli su najmanji u manjoj polovini i nikad ne stignu na vrh. Za 100.000 brojeva ih se nakupi skoro toliko.</p>`],
      ["Zašto odluke dolaze pre čišćenja", `<p>Poređenje sa vrhom ima smisla samo ako je vrh važeći. Ako se prvo dodaje, pa čisti, pa tek onda poredi, izašli može već da bude bačen i zaključak o strani se izgubi. Ovde se obe strane odrede na početku koraka, a čisti se na kraju.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("reverse", "Reverse")} okreće poređenje, pa drugi hip na vrhu ima najmanji.</li>
        <li>${code("high.extend(low.pop().map(Reverse))")}: ${code("Option")} se ponaša kao spisak sa najviše jednim članom, pa se premeštanje piše bez ${code("unwrap")}.</li>
        <li>${code("x.1 + k <= i")} umesto oduzimanja, da ${code("usize")} ne ode ispod nule.</li></ul>`],
    ],
  };

  // ---------- 4. dva uređena skupa ----------
  const sets = {
    id: "dva_skupa", tab: "4. Dva skupa", name: "Dva uređena skupa", file: "two_sets", title: "Iste polovine, ali se izašli stvarno briše", height: 310,
    time: "O(n log k)", space: "O(k)",
    lead: "Podela na manju i veću polovinu je ista kao kod hipova. Ali uređen skup ume da obriše bilo koji član, pa u njemu nikad nema zastarelih.",
    pro: "Najbolja složenost, uz memoriju koja prati prozor; radi i kad brojevi stižu jedan po jedan", con: "U merenju za prozor od 100 brojeva naviše sporiji od hipova, i višestruko sporiji od listi po blokovima",
    why: [["Prednost", "Kod je kratak, i ništa ne mora posebno da se broji."], ["Mana", "Svaki korak menja stablo četiri do šest puta, a svaka izmena ga prolazi od korena."]],
    frames(input) {
      const { a, k } = input, n = a.length, up = byValue(a), f = [], res = [], first = sortedPlaces(a, 0, k), half = (k + 1) >> 1;
      let low = first.slice(0, half), high = first.slice(half), s = 0;
      const snap = (o) => f.push({ low: [...low], high: [...high], out: res.length, s, ...o });
      const record = () => { const l = a[low.at(-1)], r = k % 2 ? l : a[high[0]]; res.push((l + r) / 2); return howMedian(l, r, k); };
      snap({ hl: ["first.sort_unstable();", "let upper_half = first.split_off(k.div_ceil(2));"], say: `Prvi prozor se uredi i preseče na pola. ${k % 2 ? "k je neparan, pa manja polovina ima jedan broj više." : "k je paran, pa su polovine jednake."} Ispod svakog broja je njegovo mesto: bez njega bi skup dva jednaka broja spojio u jedan.` });
      { const m = record(); snap({ mids: true, hl: ["let lower = low.last().map_or(0, |x| i64::from(x.0));"], say: `${k % 2 ? "Medijana je najveći iz manje polovine" : "Medijana je između najvećeg iz manje i najmanjeg iz veće polovine"}: ${m}.` }); }
      for (let i = k; i < n; i++) {
        const old = i - k; s = old + 1;
        high.push(i); high.sort(up);
        const moved = high.shift(); low.push(moved); low.sort(up);
        snap({ at: i, old, moved, hl: ["high.insert((nums[i], i));", "low.extend(high.pop_first());"], say: `Ulazi ${show(a[i])} u veću polovinu, a ona odmah da svog najmanjeg manjoj: ${moved === i ? `to je baš ${show(a[i])}` : show(a[moved])}. ${i === k ? "Tako novi ne može da završi na pogrešnoj strani, a poređenje nije ni pisano. " : ""}Manja sada ima jednog viška.` });
        if (low.includes(old)) {
          low = low.filter((p) => p !== old);
          snap({ mids: true, hl: ["if !low.remove(&old) {"], say: `Izlazi ${show(a[old])} sa mesta ${old}. Bio je u manjoj polovini, i time je višak nestao. Medijana je ${record()}.` });
        } else {
          const back = low.pop(); high.push(back); high.sort(up); high = high.filter((p) => p !== old);
          snap({ mids: true, hl: ["high.extend(low.pop_last());", "high.remove(&old);"], say: `Izlazi ${show(a[old])} sa mesta ${old}. ${back === old ? "Upravo je prešao u manju, pa se vraća i briše" : `Nije u manjoj, pa njen najveći, ${show(a[back])}, ide gore, a ${show(a[old])} se briše iz veće`}. Medijana je ${record()}.` });
        }
      }
      snap({ done: true, answer: res, hl: ["pub fn median_sliding_window"], say: `Gotovo: <b>[${res.join(", ")}]</b>. U skupovima je sve vreme najviše ${k + (n > k ? 1 : 0)} ${plural(k + (n > k ? 1 : 0), "broj", "broja", "brojeva")}.` });
      if (f.length < 5) f.splice(2, 0, { ...f[1], tip: 1, say: "Zbir dva srednja se računa u i64, da ne bi mogao da se prelije." }, { ...f[1], tip: 2, mids: false, say: "Prozor je ceo niz, pa nema ko da uđe ni ko da izađe." });
      return f;
    },
    draw(f, input) {
      const { a, k } = input, total = f.low.length + f.high.length, cw = total > 10 ? 60 : CW, x0 = (W - total * cw - 24) / 2;
      const look = (p, top) => (p === f.old ? "compare" : p === f.at ? "active" : f.mids && top ? "found" : p === f.moved ? "seen" : "idle"), cells = [];
      f.low.forEach((p, i) => cells.push(mark.cell("h" + p, x0 + i * cw, 142, cw - 4, 34, a[p], { size: 16, sub: p, state: look(p, i === f.low.length - 1) })));
      f.high.forEach((p, i) => cells.push(mark.cell("h" + p, x0 + (f.low.length + i) * cw + 24, 142, cw - 4, 34, a[p], { size: 16, sub: p, state: look(p, i === 0 && k % 2 === 0) })));
      const bar = x0 + f.low.length * cw + 10;
      return [...row(a, (i) => (f.done ? "idle" : i === f.at ? "active" : i === f.old ? "compare" : inside(f.s, k, i) ? (f.tip === 1 ? "idle" : "seen") : "idle")),
        caption("hl", 116, "levo low, desno high; oba od manjeg ka većem, ispod broja je njegovo mesto"), mark.link("bar", bar, 132, bar, 186, { state: "compare" }), ...cells,
        ...results(input, f.out, 254, f.done)];
    },
    article: [
      ["Ideja", `<p>${concept("btreeset", "BTreeSet")} čuva članove po redu, i sa oba kraja ih daje brzo. Za razliku od hipa, ume i da obriše zadat član u O(log k). Izašli se zato briše odmah, i lenjo brisanje ne treba.</p>`],
      ["Zašto novi uvek ide kroz veću polovinu", `<p>Kad se novi ubaci u veću, pa ona da svog najmanjeg manjoj, sigurno je da u manjoj nema nikoga većeg od onih gore. Nije važno gde novi pripada. Košta nešto više nego da se prvo uporedi sa granicom, ali grananja nema, pa ni slučajeva koji se zaborave.</p>`],
      ["Zašto je brisanje tačno", `<p>Posle ulaska manja polovina ima jednog viška. Ako je izašli u njoj, brisanje sredi oba posla. Ako nije, višak se vrati gore, i tek onda se briše iz veće. I kad je izašli baš onaj koji je upravo prešao, ovaj red radi. U oba slučaja veličine ostaju kakve su bile na početku.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log k)</b>, <b>memorija, O(k)</b>. Po složenosti nijedno rešenje nije bolje od ovog. Ne može ni da bude, bar kad se brojevi samo porede: iz medijana pogodno napravljenog niza može da se pročita uređen redosled, pa bi brže rešenje i uređivalo brže od granice.</p>`],
      ["Zašto je ipak sporo", `<p>Čvor B-stabla drži do 11 članova. Izmena siđe od korena do lista, u svakom čvoru traži mesto, pomeri susede, a ponekad čvor podeli ili spoji. Toga ima četiri do šest puta po koraku, a kod velikog prozora su čvorovi rasuti po memoriji.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("remove")} vraća ${code("true")} ako je član postojao, pa zameni i pitanje „gde je“.</li>
        <li>${code("pop_first")} i ${code("pop_last")} postoje od izdanja 1.66.</li>
        <li>Prvi prozor se uredi odjednom, a skup se napravi iz već uređenog niza. Tako nema k pojedinačnih dodavanja.</li></ul>`],
    ],
  };

  // ---------- 5. liste po blokovima ----------
  /** Isti postupak kao `Block` u src/block_lists.rs; `at[r]` je mesto broja ranga r. */
  function makeBlock(a, start, len, small) {
    const order = range(len).map((i) => start + i).sort(byValue(a)), rank = [];
    order.forEach((p, i) => { rank[p - start] = i + 1; });
    const b = { start, len, at: [null, ...order], rank, prev: range(len + 2).map((r) => Math.max(0, r - 1)), next: range(len + 2).map((r) => r + 1), here: Array(len + 2).fill(true), border: small + 1, small };
    b.value = (r) => (r > len ? Infinity : a[b.at[r]]);
    b.unlink = (r) => { b.next[b.prev[r]] = b.next[r]; b.prev[b.next[r]] = b.prev[r]; b.here[r] = false; };
    b.clear = () => { for (let i = len - 1; i >= 0; i--) b.unlink(rank[i]); b.border = len + 1; b.small = 0; };
    b.remove = (i) => { const r = rank[i]; b.unlink(r); if (r < b.border) { b.small--; return "ispod"; } if (r === b.border) b.border = b.next[r]; if (b.small > 0) { b.border = b.prev[b.border]; b.small--; return "iznad"; } return "bez manjih"; };
    b.restore = (i) => { const r = rank[i]; b.next[b.prev[r]] = r; b.prev[b.next[r]] = r; b.here[r] = true; if (r < b.border) { b.border = b.prev[b.border]; return true; } return false; };
    b.advance = () => { const r = b.border; b.border = b.next[r]; b.small++; return r; };
    b.copy = () => ({ start, len, at: b.at, here: [...b.here], border: b.border });
    return b;
  }
  const lists = {
    id: "liste_po_blokovima", tab: "5. Liste po blokovima", name: "Liste po blokovima", file: "block_lists", best: true, technique: ["Dancing links", "Sorting"], title: "Uredi blok jednom, pa samo prevezuj susede", height: 392,
    time: "O(n log k)", space: "O(k)",
    lead: "Podeli niz na blokove dužine k. Svaki prozor je <b>rep jednog bloka i početak sledećeg</b>. Blok se uredi jednom i poveže u listu po veličini. Izlazak iz prozora izbaci čvor, a ulazak ga <b>vrati</b> tamo odakle je izbačen, bez traženja.",
    pro: "Posle uređivanja svaki prozor je O(1); za k od 1.000 naviše najbrže u merenju, čim prozora ima više od jednog", con: "Ceo niz mora da bude poznat unapred, a za prozor od desetak brojeva uređen prozor je brži",
    why: [["Zašto je izabrano", "Najbolja složenost, a uređivanje, jedini skup deo, radi gotova brza funkcija nad celim blokom."], ["Kada ne", "Kad brojevi stižu jedan po jedan. Tada uređen prozor za manje k, a dva hipa ili dva skupa za veliko."]],
    frames(input) {
      const { a, k } = input, n = a.length, below = (k - 1) >> 1, f = [], res = [], told = {}; let left, right = null, s = 0;
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const snap = (o) => f.push({ left: left?.copy(), right: right?.copy(), out: res.length, s, ...o });
      const infinite = { value: () => Infinity, border: 1, next: [], at: [] };
      const record = () => {
        const r = right ?? infinite, [x, y] = left.value(left.border) <= r.value(r.border) ? [left, r] : [r, left];
        const lower = x.value(x.border), second = x.next[x.border], use = [x.at[x.border]];
        let upper = lower;
        if (k % 2 === 0) { const inX = x.value(second) <= y.value(y.border); upper = inX ? x.value(second) : y.value(y.border); use.push(inX ? x.at[second] : y.at[y.border]); }
        res.push((lower + upper) / 2);
        return { use, how: howMedian(lower, upper, k) };
      };
      const count = Math.ceil(n / k);
      snap({ hl: ["let mut blocks = nums.chunks(k);"], say: `Niz se deli na ${count} ${plural(count, "blok", "bloka", "blokova")} po ${k}${n % k ? `, a poslednji je kraći i ima ${nums(n % k)}` : ""}. Prozor je dugačak kao blok, pa zahvata najviše dva: kraj jednog i početak sledećeg.` });
      left = makeBlock(a, 0, k, below);
      snap({ hl: ["left.fill(first, below);"], say: `Prvi blok se uredi i poveže po veličini. Crta je <b>granica</b>: ispod nje je uvek (k − 1) / 2 = ${below} najmanjih iz prozora.${below ? "" : " Ovde je to nula, pa je granica ispred svih."}` });
      { const m = record(); snap({ use: m.use, hl: ["right.fill(&[], 0);"], say: `Prvi iznad granice je srednji${k % 2 ? "" : ", a sledeći iza njega je drugi srednji"}. Medijana prvog prozora: ${m.how}.` }); }
      for (let start = k; start < n; start += k) {
        const len = Math.min(k, n - start);
        s = start - k;
        right = makeBlock(a, start, len, 0);
        right.border = 0;
        snap({ hl: ["right.fill(block, 0);"], say: `Sledeći blok, od mesta ${start}, takođe se uredi i poveže. Njegovi brojevi još nisu u prozoru, pa moraju da izađu iz liste.` });
        right.clear();
        snap({ hl: ["for i in (0..self.rank.len()).rev() {"], say: `Izbacuju se <b>od poslednjeg ka prvom</b> po nizu. ${once("clear", "Čvor se izbaci tako što se njegovi susedi povežu međusobno, a on sam <b>i dalje pamti</b> ko su mu bili susedi. Zato će se obrnutim redom vraćati bez traženja.", "Vraćaće se obrnutim redom.")}` });
        for (let i = 0; i < len; i++) {
          s = start - k + i + 1;
          const old = start - k + i, before = left.value(left.border), kind = left.remove(i);
          snap({ gone: old, hl: ["left.remove(i);", kind === "ispod" ? "return;" : kind === "iznad" ? "if self.small > 0 {" : "if r == self.border {"], say: `Izlazi ${show(a[old])} sa mesta ${old}. ${kind === "ispod" ? `Bio je ispod granice, pa je tamo sada jedan manje.` : kind === "iznad" ? `Bio je iznad granice. ${once("above", "Uvek treba osloboditi mesto ispod nje, da dalje bude isto, pa najveći od manjih prelazi iznad.", "Granica se pomera za jedan ulevo, da se ispod nje oslobodi mesto.")}` : "U ovom bloku ispod granice nema nikoga, pa nema šta da se oslobodi."}` });
          const pushed = right.restore(i), up = right.border, fresh = start + i, r = right.rank[i], p = right.prev[r], q = right.next[r];
          const near = p === 0 && q === len + 1 ? "sam je u listi" : p === 0 ? `vraća se ispred ${show(right.value(q))}` : q === len + 1 ? `vraća se iza ${show(right.value(p))}` : `vraća se između ${show(right.value(p))} i ${show(right.value(q))}`;
          let adv = "";
          if (left.small + right.small < below) { const inLeft = left.value(left.border) <= right.value(right.border), b = inLeft ? left : right, v = b.value(b.border); b.advance(); adv = ` Ispod granice fali jedan, pa prelazi manji od dva prva, ${show(v)}.`; }
          const m = record();
          snap({ fresh, use: m.use, hl: ["right.restore(i);", ...(adv ? ["if left.small + right.small < below {"] : [])], say: `Ulazi ${show(a[fresh])}: ${near}.${once("near", " Susede je zapamtio, i oni su opet pravi, jer su svi izbačeni posle njega već vraćeni.")}${!pushed || !below ? "" : up === r ? " Veći je od svih ispod granice u ovoj listi, pa staje iznad nje." : ` Pao je ispod granice, pa najveći od manjih u ovoj listi, ${show(right.value(up))}, ide iznad.`}${adv} ${k % 2 ? "Najmanji iznad granice" : "Dva najmanja iznad granice"} iz obe liste: ${m.how}.` });
        }
        if (start + k < n) {
          left = right; right = null; s = start;
          snap({ hl: ["mem::swap(&mut left, &mut right);"], say: `Prozor je sada tačno drugi blok, a od prvog nije ostalo ništa. Desna lista postaje leva, zajedno sa svojom granicom.` });
        }
      }
      snap({ done: true, answer: res, hl: ["pub fn median_sliding_window"], say: `Gotovo: <b>[${res.join(", ")}]</b>. Uređivano je ${count} ${plural(count, "put", "puta", "puta")}, jednom po bloku, umesto ${res.length}, jednom po prozoru.` });
      if (f.length < 5) f.splice(f.length - 1, 0, { ...f.at(-2), tip: true, hl: ["let below = (k - 1) / 2;"], say: "Drugog bloka nema, pa je prvi prozor i jedini." });
      return f;
    },
    draw(f, input) {
      const { a, k } = input, n = a.length, out = row(a, (i) => (f.done ? "idle" : i === f.gone ? "compare" : i === f.fresh ? "active" : inside(f.s, k, i) && !(f.gone != null && i === f.s + k - 1) ? (f.tip ? "idle" : "seen") : "idle"));
      for (let b = k; b < n; b += k) out.push(mark.link("s" + b, X(b, n) - 2, 26, X(b, n) - 2, 88, { state: "compare" }));
      const list = (b, y, name) => {
        if (!b) return;
        out.push(label("n" + y, X(0, Math.max(b.len, 6)), y - 30, name));
        const present = [];
        for (let r = 1; r <= b.len; r++) {
          const p = b.at[r];
          if (b.here[r]) present.push(r);
          out.push(mark.cell("b" + p, X(r - 1, b.len), y, CW - 4, 32, a[p], { size: 16, sub: p, state: p === f.gone ? "compare" : !b.here[r] ? "ghost" : f.use?.includes(p) ? "found" : p === f.fresh ? "active" : r < b.border ? "seen" : "idle" }));
        }
        present.slice(1).forEach((r, i) => { if (r - present[i] > 1) out.push(mark.arc(`k${b.at[present[i]]}_${b.at[r]}`, mid(present[i] - 1, b.len), mid(r - 1, b.len), y - 2, { lift: 18, state: "active" })); });
        if (b.border > 0) out.push(mark.link("g" + y, X(b.border - 1, b.len) - 2, y - 8, X(b.border - 1, b.len) - 2, y + 40, { state: "compare" }));
      };
      list(f.left, 150, "levi blok po veličini, ispod je mesto u nizu"); list(f.right, 250, "desni blok; isprekidani nisu u listi");
      return [...out, ...results(input, f.out, 336, f.done)];
    },
    article: [
      ["Ideja", `<p>Blokovi dužine k daju isto što i u zadatku ${problem("0239", "sliding_window_maximum", "blokovi", "Sliding Window Maximum")}: prozor je rep jednog bloka i početak sledećeg. Tamo je za svaki deo bila dovoljna jedna vrednost. Ovde treba ceo red po veličini, ali blok može da se uredi <b>jednom</b>, unapred.</p>
        <p>Levi blok počinje pun i gubi po jedan broj. Desni počinje prazan i dobija po jedan. Gubljenje je lako: iz ${concept("dvostruko-povezana-lista", "dvostruko povezane liste")} se čvor izbaci u O(1).</p>`],
      ["Kako ulazak postane jeftin", `<p>Umetanje u uređenu listu inače traži mesto. Zato se vreme okrene unazad: krene se od punog desnog bloka, i izbace se svi od poslednjeg do prvog. Ulazak je tada <b>poništavanje</b> izbacivanja. Izbačen čvor još drži brojeve svojih suseda, pa se veže nazad u dve izmene. To je ${concept("plesuci-linkovi", "Dancing links")}.</p>`],
      ["Granica preko dve liste", `<p>U prozoru je ispod granice uvek (k − 1) / 2 najmanjih, raspoređenih u obe liste. Svaki korak radi isto:</p>
        <ol><li>Izlazak oslobodi jedno mesto ispod granice. Ako je izašli bio gore, najveći od manjih iz <b>njegove</b> liste prelazi gore.</li>
        <li>Ulazak ne menja broj ispod granice: ako je novi pao ispod, najveći od manjih iz njegove liste prelazi gore.</li>
        <li>Ako ispod fali jedan, prelazi manji od dva prva iznad granice.</li></ol>
        <p>Pomera se najviše za jedno mesto po koraku, pa nema petlje.</p>`],
      ["Zašto je tačno", `<p>Čuva se jedno pravilo: nijedan broj ispod granice, iz ma koje liste, nije veći od nekog iznad. Izbacivanje ga ne kvari. Prelazak najvećeg od manjih gore ga ne kvari, jer je on bar toliko velik kao ostali koji ostaju dole u njegovoj listi, a oni dole u drugoj listi ne mogu da budu veći od onih gore. Novi koji padne ispod granice je manji od prvog iznad nje u svojoj listi. Pošto odmah zatim najveći od manjih pređe gore, dole ne ostaje niko veći nego što je bio.</p>
        <p>Treći korak spusti najmanji od svih gornjih. Posle njega je ispod tačno (k − 1) / 2 najmanjih, pa je sledeći srednji. Test prolazi svih 3.279 nizova do sedam brojeva sa tri vrednosti, za svako k.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log k)</b>: n / k uređivanja po O(k log k), a sve ostalo je O(1) po prozoru. Bolje ne može, kad se brojevi samo porede.</p>
        <p><b>Memorija, O(k)</b>: dva bloka, svaki sa brojevima, rangovima i dve veze po čvoru. To je oko 28 bajtova po broju u bloku, dakle 56 po mestu prozora, prema 4 kod uređenog prozora.</p>`],
      ["Rang umesto adrese", `<p>Čvor je rang broja u bloku. Tada „da li je ispod granice“ postaje poređenje dva mala cela broja, i jednaki brojevi ne prave nikakvu teškoću: svaki ima svoj rang. Kraj liste ima vrednost veću od svakog i32, pa prazna lista ne traži poseban slučaj.</p>`],
      ["Detalji u Rustu", `<ul><li>Broj i njegovo mesto stanu u jedan ${code("i64")}: broj u gornjoj polovini, mesto u donjoj. Uređivanje tada poredi samo jedan broj. To je ${concept("pakovanje-u-bite", "Bit packing")}. ${code("pair >> 32")} vraća i negativan broj ispravno, jer pomeranje označenog tipa čuva znak.</li>
        <li>Veze su indeksi u nizovima ${code("u32")}, a ne pokazivači. Lista sa vezama u oba smera se u Rustu tako najlakše piše, a i kraća je u memoriji.</li>
        <li>${concept("mem-swap", "mem::swap")} zameni blokove bez prepisivanja, a ${code("fill")} koristi iste nizove ponovo, pa se memorija posle prva dva bloka više ne zauzima.</li>
        <li>${concept("chunks", "chunks")} sam da kraći poslednji blok. Tada se stane pre nego što se levi isprazni.</li></ul>`],
    ],
  };

  LC.start({
    number: 480, title: "Sliding Window Median", difficulty: "Teško", url: "https://leetcode.com/problems/sliding-window-median/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "klizni-percentil",
      summary: "Medijana u svakom položaju prozora od k uzastopnih brojeva.",
      topics: ["Array", "Median", "Sliding window"],
      techniques: ["Binary search", "Bit packing", "Brute force", "Dancing links", "Lazy deletion", "Sliding window", "Sorting", "Two heaps"],
      structures: ["BTreeSet", "BinaryHeap", "Doubly linked list", "Vec"],
      rust: ["BinaryHeap", "Reverse", "chunks", "copy_within", "f64", "i64::from", "is_some_and and is_none_or", "mem::swap", "partition_point", "windows", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "nums", size: 30 }, { id: "k", label: "k", size: 3 }],
      presets: [
        { label: "Paran k i jednaki brojevi", values: { a: "9, 6, 6, 8, 3, 0, 4, 1, 7, 9", k: "4" } },
        { label: "LeetCode primer", values: { a: "1, 3, -1, -3, 5, 3, 6, 7", k: "3" } },
        { label: "Raste: pomera se ceo prozor", values: { a: "1, 2, 3, 4, 5, 6, 7, 8", k: "4" } },
        { label: "Opada", values: { a: "9, 7, 6, 4, 3, 1, 0, -2", k: "3" } },
        { label: "Svi jednaki", values: { a: "5, 5, 5, 5, 5, 5", k: "4" } },
        { label: "k = 1", values: { a: "4, -2, 9, 0", k: "1" } },
        { label: "k = n", values: { a: "4, -2, 9, 0, 9", k: "5" } },
      ],
      parse(q) {
        const items = q.a.replace(/[[\]]/g, "").split(",").map((s) => s.trim()).filter(Boolean), k = q.k.trim();
        if (!items.length || items.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (items.some((s) => !/^-?\d{1,3}$/.test(s))) throw new Error("nums: za prikaz trebaju celi brojevi od −999 do 999, razdvojeni zarezom.");
        if (!/^\d+$/.test(k) || +k < 1 || +k > items.length) throw new Error(`k: treba ceo broj od 1 do ${items.length}, koliko ima brojeva.`);
        return { a: items.map((s) => Number(s) + 0), k: +k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), range = 1 + Math.floor(rnd() * 30);
        return { a: Array.from({ length: n }, () => Math.floor(rnd() * range) - 10), k: 1 + Math.floor(rnd() * n) };
      },
      /** Nezavisno od scena: srednji se nađe prebrojavanjem manjih i jednakih, bez uređivanja. */
      valid({ a, k }, ans) {
        const nth = (w, m) => w.find((x) => w.filter((y) => y < x).length <= m && w.filter((y) => y <= x).length > m);
        return ans.length === a.length - k + 1 && ans.every((v, s) => { const w = a.slice(s, s + k); return v * 2 === nth(w, Math.floor((k - 1) / 2)) + nth(w, Math.floor(k / 2)); });
      },
    },
    scenes: [task, each, sorted, heaps, sets, lists],
    compare: {
      nLabel: "dužina niza",
      race: [100, 1000],
      layouts: [["wide_random", "k = n/2, nasumični"], ["wide_rising", "k = n/2, rastu"], ["k1000_random", "k = 1.000, nasumični"], ["k1000_rising", "k = 1.000, rastu"], ["k100_random", "k = 100, nasumični"], ["k100_rising", "k = 100, rastu"], ["k10_random", "k = 10, nasumični"]],
      benchNote: "Medijana 15 merenja (najmanje tri kad jedan poziv traje dugo), <code>cargo run --release</code>, Intel i7-3930K. Brojevi su bilo koji i32, i svaki poziv dobija drugačiji niz. Kad je niz kraći od zadatog k, prozor je ceo niz. U vreme ulaze i pravljenje rezultata i oslobađanje ulaza. Uređivanje svakog prozora nije mereno tamo gde bi jedan poziv trajao od pola sekunde do oko minut.",
      verdictTitle: "Izabrano: liste po blokovima",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, w = at("wide_random", N), up = at("wide_rising", N), th = at("k1000_random", N), hu = at("k100_random", N), ten = at("k10_random", N);
        const names = { sort_each: "uredi svaki", sorted_window: "uređen prozor", two_heaps: "dva hipa", two_sets: "dva skupa" };
        const size = (l, n) => Math.min(n, { wide: n / 2, k1000: 1000, k100: 100, k10: 10 }[l.split("_")[0]]);
        const rows = Object.keys(bench).flatMap((l) => bench[l].map((r) => ({ l, r })));
        const loses = rows.filter(({ r }) => r.n >= 1000).flatMap(({ l, r }) => { const m = Object.keys(names).filter((q) => r[q] != null).sort((p, q) => r[p] - r[q])[0]; return r[m] < r.block_lists * 0.9 ? [`${names[m]}, n = ${num(r.n)}, k = ${num(size(l, r.n))}${l.endsWith("rising") ? ", rastu" : ""}: ${t(r[m])} prema ${t(r.block_lists)}`] : []; });
        const short = rows.filter(({ r }) => r.n < 1000), won = short.filter(({ r }) => r.sorted_window < r.block_lists).length;
        return `<p>O(n log k) je najbolja složenost, a imaju je dva rešenja: liste po blokovima i dva uređena skupa. Za ${num(N)} nasumičnih brojeva i prozor od pola niza listama treba ${t(w.block_lists)}, a skupovima ${t(w.two_sets)}, dakle ${x(w.two_sets, w.block_lists)} puta duže.</p>
        <ul><li><b>Zašto ne uređen prozor:</b> na istom ulazu mu treba ${t(w.sorted_window)}, a kad brojevi rastu ${t(up.sorted_window)}, prema ${t(up.block_lists)}. Tek se tu vidi O(k · n).</li>
        <li><b>Gde uređen prozor pobeđuje:</b> kad je k malo. Za k = 10 i ${num(N)} brojeva traje ${t(ten.sorted_window)}, a liste ${t(ten.block_lists)}. Za k = 100 su ${t(hu.sorted_window)} i ${t(hu.block_lists)}, a za k = 1.000 već ${t(th.sorted_window)} i ${t(th.block_lists)}.</li>
        <li><b>Zašto ne dva hipa:</b> ${t(w.two_heaps)} za prozor od pola niza i ${t(ten.two_heaps)} za k = 10, uz memoriju koja raste sa celim nizom. Uređen prozor nadmaše ubedljivo tek kad je k u hiljadama. Za k = 1.000 nasumičnih brojeva su blizu, a uređen prozor troši mnogo manje memorije: ${t(th.two_heaps)} prema ${t(th.sorted_window)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 10 %, za n od 1.000 naviše, uz najbrže drugo rešenje: ${loses.length ? `${loses.join("; ")}.` : "nigde."} Kad je k = n, postoji samo jedan prozor, pa je dovoljno jedno uređivanje. Za nizove od 10 i 100 brojeva je uređen prozor brži od listi u ${won} od ${short.length} merenja, jer priprema listi košta više od samog posla.</li></ul>`;
      },
      article: [
        ["Šta se menja kad se prozor pomeri", `
          <table><thead><tr><th>rešenje</th><th>izlazak</th><th>ulazak</th><th>pamti</th></tr></thead><tbody>
          <tr><td>uredi svaki</td><td colspan="2">sve ispočetka, O(k log k)</td><td>ništa</td></tr>
          <tr><td>uređen prozor</td><td>O(log k) traženje</td><td>O(k) pomeranje</td><td>k brojeva</td></tr>
          <tr><td>dva hipa</td><td>odloženo dok ne dođe na vrh</td><td>O(log n)</td><td>do n parova</td></tr>
          <tr><td>dva skupa</td><td>O(log k)</td><td>O(log k)</td><td>k parova</td></tr>
          <tr><td>liste po blokovima</td><td>O(1)</td><td>O(1), posle uređenog bloka</td><td>dva bloka od k</td></tr></tbody></table>`],
        ["Oznaka i merenje se ne slažu uvek", `
          <p>Dva skupa imaju najbolju složenost, a uređen prozor najgoru od četiri koja koriste prethodni prozor. Ipak je za k = 1.000 i 100.000 nasumičnih brojeva uređen prozor brži od skupova. Pomeranje hiljadu susednih brojeva je jedan kratak prolaz kroz memoriju, a izmena stabla niz skokova koje procesor ne može da predvidi.</p>
          <p>To ne važi za svako k: kad je prozor pola od 100.000 brojeva, isto pomeranje je najskuplji deo, i uređen prozor je sporiji od svih osim od uređivanja iz početka.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Ceo niz je u memoriji, prozor od nekoliko stotina naviše:</b> liste po blokovima.</li>
          <li><b>Prozor do stotinak brojeva:</b> uređen prozor. Kraći je, i radi i kad brojevi stižu jedan po jedan.</li>
          <li><b>Brojevi stižu uživo, a prozor je dug:</b> dva hipa, uz povremeno čišćenje zastarelih, ili dva skupa kad je važnija stalna memorija.</li>
          <li><b>Treba više percentila odjednom:</b> uređen prozor ih ima sve. Ostala rešenja znaju samo za jednu granicu.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0239", "sliding_window_maximum", "blokovi", "Sliding Window Maximum")} ima isti prozor i istu podelu na blokove, ali je tamo dovoljno O(n). ${problem("0295", "find_median_from_data_stream", "dva_hipa", "Find Median from Data Stream")} ima istu medijanu, ali bez izlaska. ${problem("0346", "moving_average_from_data_stream", "kruzni_bafer", "Moving Average from Data Stream")} pokazuje koliko je prosek lakši: dodaj ko uđe, oduzmi ko izađe. U ${problem("0220", "contains_duplicate_3", "uredjen_skup", "Contains Duplicate III")} je uređen skup nad prozorom, ali se u njemu traži najbliži, a ne srednji.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${concept("fenvikovo-stablo", "Fenwick tree")} nad rangovima.</b> Svi brojevi se prvo urede i dobiju rang, a stablo broji koliko ih je u prozoru. O(n log n) vremena i O(n) memorije, i takođe traži ceo niz unapred. Lošije je od listi po obe oznake.</li>
          <li><b>Hip koji ume da briše iz sredine</b>, uz tabelu gde je koji broj. O(n log k) i O(k), ali svaki korak kroz hip mora da popravlja i tabelu.</li>
          <li><b>Brojanje po vrednosti.</b> Kad brojevi imaju mali raspon, na primer osvetljenost tačke od 0 do 255, dovoljan je niz brojača. Ovde je raspon ceo i32.</li>
          <li><b>${code("select_nth_unstable")} za svaki prozor.</b> O(k · n), manje posla od uređivanja, ali opet sve ispočetka. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
