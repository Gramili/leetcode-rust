// 4Sum II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => (v < 0 ? "−" : "") + String(Math.abs(v)).replace(/\B(?=(\d{3})+$)/g, ".");
  const term = (v) => (v < 0 ? `(${show(v)})` : show(v));
  const quads = (n) => `${n} ${plural(n, "četvorka", "četvorke", "četvorki")}`;
  const pairsOf = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const NAMES = ["nums1", "nums2", "nums3", "nums4"], MAX_N = 3, TOP = 2 ** 28;

  // ---------- račun ----------
  const tally = (list) => { const m = new Map(); for (const v of list) m.set(v, (m.get(v) || 0) + 1); return m; };
  const crossed = (x, y) => x.flatMap((a) => y.map((b) => a + b));
  const answerOf = ({ s }) => { const m = tally(crossed(s[0], s[1])); return crossed(s[2], s[3]).reduce((n, v) => n + (m.get(-v) || 0), 0); };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 17, ...o });
  const fit = (t, w, most) => Math.min(most, Math.floor((w / (String(t).length * 0.62)) * 2) / 2);
  const box = (key, x, y, w, h, v, state, most = 16) => mark.cell(key, x, y, w, h, v, { size: fit(v, w - 6, most), state });
  /** Četiri niza u dva stupca; `at[k]` je izabrano mesto u nizu k. */
  const arrays = ({ s }, at = [], state = "active") => s.flatMap((a, k) => {
    const x = k < 2 ? 100 : 450, y = 24 + (k % 2) * 44;
    return [label("n" + k, x - 60, y + 23, NAMES[k]), ...a.map((v, i) => box(`a${k}_${i}`, x + i * 78, y, 72, 34, show(v), at[k] === i ? (Array.isArray(state) ? state[k] : state) : "idle"))];
  });
  const PX = (i) => 104 + i * 70;
  /** Tabela zbir → broj parova, redom kako su upisani. */
  const table = (y, entries, look, names = ["zbir", "parova"]) => [label("t1", 30, y + 22, names[0]), label("t2", 30, y + 58, names[1]), ...entries.flatMap(([v, c], i) => [box("k" + i, PX(i), y, 64, 34, show(v), look(v)), box("c" + i, PX(i), y + 36, 64, 34, c, look(v))])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Po jedan iz svakog niza, zbir nula", height: 300,
    lead: "Data su četiri niza iste dužine. Iz svakog se bira po jedno <b>mesto</b>. Koliko ima izbora čiji je zbir nula?",
    frames(p) {
      const { s } = p, n = s[0].length, f = [], K = answerOf(p), left = crossed(s[0], s[1]), right = crossed(s[2], s[3]), m = tally(left);
      f.push({ say: `Svaki niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Izbora po jednog mesta iz svakog ima ${n} · ${n} · ${n} · ${n} = ${n ** 4}. Traži se samo <b>koliko</b> ih daje nulu, a ne koji su.` });
      const hits = range(n ** 4).filter((q) => left[Math.floor(q / (n * n))] + right[q % (n * n)] === 0);
      if (hits.length) {
        const q = hits[0], L = Math.floor(q / (n * n)), R = q % (n * n), at = [Math.floor(L / n), L % n, Math.floor(R / n), R % n], v = at.map((i, k) => s[k][i]);
        f.push({ at, line: `${term(v[0])} + ${term(v[1])} + ${term(v[2])} + ${term(v[3])} = 0`, say: `Jedan takav izbor: ${v.map(show).join(", ")}. Mesta su nezavisna, svako iz svog niza, pa uslov „različita mesta“ iz zadatka 18 ovde ne postoji.` });
        f.push({ at, halves: [left[L], right[R]], say: `Isti izbor, podeljen na dva para. Prva dva daju ${show(left[L])}, druga dva ${show(right[R])}. Nula je tačno kad su ta dva zbira <b>suprotna</b>. Za desni par nije važno koji su brojevi levo, nego samo njihov zbir.` });
      }
      const best = [...m].map(([v, c]) => [v, c, right.filter((r) => r === -v).length]).sort((a, b) => b[1] * b[2] - a[1] * a[2])[0];
      if (best[1] * best[2] > 1) f.push({ group: best, say: `Zbir ${show(best[0])} levo daje ${pairsOf(best[1])}, a ${show(-best[0])} desno ${pairsOf(best[2])}. Svaki levi ide uz svaki desni, dakle ${best[1]} · ${best[2]} = ${quads(best[1] * best[2])}. <b>Ponavljanja se broje</b>, i kad su brojevi isti, jer su mesta različita.` });
      f.push({ done: true, answer: K, say: `Odgovor je <b>${K}</b>${K ? "" : ": nijedan izbor ne daje nulu"}.` });
      return f;
    },
    draw(f, p) {
      const m = arrays(p, f.at);
      if (f.line) m.push(strong("line", W / 2, 180, f.line, { anchor: "middle" }));
      const two = f.halves ?? (f.group ? [f.group[0], -f.group[0]] : null);
      if (two) m.push(label("l1", 180, 154, "nums1 + nums2"), box("L", 180, 164, 140, 44, show(two[0]), "active", 20), label("l2", 440, 154, "nums3 + nums4"), box("R", 440, 164, 140, 44, show(two[1]), "compare", 20), strong("plus", W / 2, 193, "+", { anchor: "middle", size: 22 }));
      if (f.group) m.push(label("p1", 180, 230, `${pairsOf(f.group[1])}`), label("p2", 440, 230, `${pairsOf(f.group[2])}`), strong("mul", W / 2, 268, `${f.group[1]} · ${f.group[2]} = ${f.group[1] * f.group[2]}`, { anchor: "middle" }));
      if (f.done) m.push(label("al", W / 2, 164, "četvorki sa zbirom nula", { anchor: "middle" }), box("ans", 310, 176, 140, 50, f.answer, "found", 22));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[1, 2]")}, ${code("[-2, -1]")}, ${code("[-1, 2]")} i ${code("[0, 2]")} odgovor je 2: jednom 1 − 2 − 1 + 2, i jednom 2 − 1 − 1 + 0. Za četiri niza sa po jednom nulom odgovor je 1.</p>`],
      ["Broje se mesta, a ne brojevi", `
        <p>Kad bi svaki niz bio ${code("[0, 0]")}, sve četvorke brojeva su iste, a odgovor je 16: po dva izbora četiri puta. Zato nigde ne sme da se koristi skup, koji bi jednake spojio. Mora da se pamti <b>koliko puta</b> se nešto javlja.</p>`],
      ["U čemu je razlika prema zadatku 18", `
        <p><a href="../leetcode_0018_four_sum/index.html">4Sum</a> traži spisak različitih četvorki iz <b>jednog</b> niza, pa mora da pazi da isto mesto ne uzme dvaput i da istu četvorku ne vrati dvaput. Ovde ni jedno ni drugo ne postoji. Zbog toga podela na dva para, koja je tamo nezgodna, ovde radi bez ijednog posebnog slučaja.</p>`],
      ["Granice", `
        <ul><li>Dužina n je od 1 do 200, i ista je za sva četiri niza.</li>
        <li>Brojevi su od −2<sup>28</sup> do 2<sup>28</sup>. Zbir dva je zato do 2<sup>29</sup>, a sva četiri do 2<sup>30</sup>. U ${code("i32")} staje sve ispod 2<sup>31</sup>, pa širi tip nije potreban.</li>
        <li>Odgovor je najviše 200<sup>4</sup> = 1.600.000.000, što takođe staje u ${code("i32")}, ali jedva. Za n = 216 više ne bi.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "cetiri_petlje", tab: "1. Četiri petlje", name: "Četiri petlje", file: "brute_force", technique: ["Brute force"], title: "Svaka četvorka se sabere", height: 340,
    time: "O(n⁴)", space: "O(1)",
    lead: "Četiri petlje, jedna u drugoj, prođu kroz sve izbore. Na slici jedan kadar pokazuje sve parove druga dva niza za izabrana prva dva broja.",
    pro: "Bez dodatne memorije; na nizovima od tri broja brže od pravljenja tabele", con: "Za 200 brojeva je to 1,6 milijardi sabiranja",
    why: [["Prednost", "Najdublja petlja je samo sabiranje i poređenje, pa je prevodilac izvede na više brojeva odjednom."], ["Mana", "Dvostruko duži nizovi znače šesnaest puta više posla."]],
    frames(p) {
      const { s } = p, n = s[0].length, f = [];
      let count = 0;
      f.push({ count, hl: ["let mut count = 0;"], say: `Brojač je na nuli. Biće ${n ** 4} ${plural(n ** 4, "provera", "provere", "provera")}.` });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const two = s[0][i] + s[1][j], hit = s[2].flatMap((c) => s[3].map((d) => two + c + d)).filter((v) => v === 0).length, first = !i && !j;
        count += hit;
        f.push({ i, j, count, hit, hl: ["let three = a + b + c;", "count += i32::from(three + d == 0);"], say: first ? `Prva dva broja su ${show(s[0][0])} i ${show(s[1][0])}, zajedno ${show(two)}. Dve unutrašnje petlje im dodaju svaki broj iz trećeg i svaki iz četvrtog niza. Polje je zbir sva četiri; nula ${hit ? `se javlja ${hit} ${plural(hit, "put", "puta", "puta")}` : "se ne javlja"}.` : `${show(s[0][i])} + ${term(s[1][j])} = ${show(two)}: ${hit ? `još ${quads(hit)}, ukupno ${count}` : "ništa"}.` });
      }
      f.push({ count, done: true, answer: count, hl: ["pub fn four_sum_count"], say: `Odgovor je <b>${count}</b>. ${n > 1 ? "U svakom kadru je tabela bila ista, samo pomerena za zbir prva dva broja. Sabirci iz trećeg i četvrtog niza su sabrani iznova svaki put." : "Provera je bila samo jedna."}` });
      return f;
    },
    draw(f, p) {
      const { s } = p, n = s[0].length, m = arrays(p, f.i == null ? [] : [f.i, f.j]);
      m.push(strong("cnt", 100, 170, `count = ${f.count}`));
      if (f.i == null) return f.done ? [...m, box("ans", 100, 190, 140, 50, f.count, "found", 22)] : m;
      const two = s[0][f.i] + s[1][f.j], gx = 430, gy = 176;
      m.push(label("two", 100, 206, `prva dva zajedno: ${show(two)}`), label("hit", 100, 234, `nula u tabeli: ${f.hit}`));
      s[3].forEach((d, k) => m.push(label("h" + k, gx + k * 86 + 40, gy - 10, show(d), { anchor: "middle", size: fit(show(d), 78, 14) })));
      s[2].forEach((c, r) => { m.push(label("v" + r, gx - 12, gy + r * 46 + 25, show(c), { anchor: "end", size: fit(show(c), 78, 14) })); s[3].forEach((d, k) => m.push(box(`g${r}_${k}`, gx + k * 86, gy + r * 46, 80, 40, show(two + c + d), two + c + d === 0 ? "found" : "idle"))); });
      return m;
    },
    article: [
      ["Ideja", `<p>Zadatak prepisan u kod: četiri petlje i jedno poređenje. To je ${concept("gruba-sila", "gruba sila")}, i služi kao uzor sa kojim se ostala rešenja porede u testovima.</p>`],
      ["Zašto je tačno", `<p>Svaki izbor četiri mesta se pojavi tačno jednom, jer svaka petlja prođe kroz svoj niz nezavisno od ostalih. Jednaki brojevi na različitim mestima su različiti prolazi, pa se i broje posebno.</p>`],
      ["Složenost", `<p><b>Vreme, O(n⁴)</b>: za 100 brojeva sto miliona sabiranja, a za 200 milijardu i šesto miliona. <b>Memorija, O(1)</b>.</p>`],
      ["Mala ušteda", `<p>Zbir prva tri broja se računa van najdublje petlje, pa u njoj ostaje jedno sabiranje i jedno poređenje. Red veličine se time ne menja, ali je petlja dovoljno prosta da je prevodilac izvede po četiri broja odjednom.</p>`],
      ["Detalji u Rustu", `<p>${code("i32::from(three + d == 0)")} pretvara tačno u 1, a netačno u 0. Brojanje bez ${code("if")} nema šta da pogrešno pogodi, i traje isto bez obzira na to koliko ima pogodaka.</p>`],
    ],
  };

  // ---------- 2. tri petlje ----------
  const three = {
    id: "tri_petlje", tab: "2. Tri petlje", name: "Tri petlje i tabela", file: "three_loops", technique: ["Complement lookup"], title: "Četvrti broj je određen, samo ga pročitaj", height: 330,
    time: "O(n³)", space: "O(n)",
    lead: "Kad su izabrana tri broja, četvrti mora da bude suprotan njihovom zbiru. Tabela unapred zna koliko puta se svaki broj javlja u četvrtom nizu.",
    pro: "Jedna petlja manje, uz sasvim malu tabelu", con: "Tabela pokriva samo jedan niz od četiri, pa ostaje n³ pitanja",
    why: [["Prednost", "Prirodan prvi korak: isto traženje dopune kao u zadatku Two Sum."], ["Mana", "Jedno pitanje tabeli je mnogo skuplje od jednog sabiranja, pa se ušteda vidi tek na dužim nizovima."]],
    frames(p) {
      const { s } = p, n = s[0].length, f = [], t = new Map();
      let count = 0;
      f.push({ t: [], count, hl: ["HashMap::with_capacity(nums4.len());"], say: "Tabela je prazna. U nju ide samo četvrti niz: koji broj, i koliko puta." });
      s[3].forEach((d, l) => { const old = t.get(d) || 0; t.set(d, old + 1); f.push({ t: [...t], count, l, key: d, hl: ["*times.entry(d).or_insert(0) += 1;"], say: old ? `${show(d)} se ponavlja, pa mu broj raste na ${old + 1}.` : `${show(d)} je nov, javlja se jednom.` }); });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const two = s[0][i] + s[1][j], needs = s[2].map((c) => -(two + c)), got = needs.map((v) => t.get(v) || 0), before = count;
        const one = !i && !j;
        s[2].forEach((c, k) => {
          count += got[k];
          if (one) f.push({ t: [...t], i, j, k, needs: needs.map((v, q) => (q <= k ? v : null)), got, count, key: needs[k], hl: ["count += times.get(&-(a + b + c)).unwrap_or(&0);"], say: `${show(s[0][i])} + ${term(s[1][j])} + ${term(c)} = ${show(two + c)}, pa treba ${show(needs[k])}. ${got[k] ? `U tabeli je, i to ${got[k]} ${plural(got[k], "put", "puta", "puta")}: toliko novih četvorki.` : "U tabeli ga nema."}` });
        });
        if (!one) f.push({ t: [...t], i, j, needs, got, count, hl: ["count += times.get(&-(a + b + c)).unwrap_or(&0);"], say: `Prva dva: ${show(two)}. Uz svaki broj iz trećeg niza po jedno pitanje: treba ${needs.map(show).join(", ")}. ${count > before ? `Nađeno ${count - before}, ukupno ${count}.` : "Nijedan nije u tabeli."}` });
      }
      f.push({ t: [...t], count, done: true, answer: count, hl: ["pub fn four_sum_count"], say: `Odgovor je <b>${count}</b>, posle ${n ** 3} ${plural(n ** 3, "pitanja", "pitanja", "pitanja")} tabeli.` });
      return f;
    },
    draw(f, p) {
      const m = arrays(p, [f.i, f.j, f.k, f.l]);
      m.push(...table(126, f.t, (v) => (f.key === v ? (f.l != null ? "active" : "found") : f.needs?.includes(v) && f.k == null ? "found" : "seen"), ["nums4", "puta"]));
      if (f.needs) m.push(label("nl", 30, 248, "treba"), ...f.needs.flatMap((v, k) => (v == null ? [] : [box("q" + k, PX(k), 226, 64, 34, show(v), f.got[k] ? "found" : "compare")])));
      m.push(f.done ? box("ans", 310, 226, 140, 50, f.count, "found", 22) : strong("cnt", 104, 300, `count = ${f.count}`));
      return m;
    },
    article: [
      ["Ideja", `<p>Isto ${concept("trazenje-dopune", "traženje dopune")} kao u zadatku <a href="../leetcode_0001_two_sum/index.html">Two Sum</a>. Kad je zbir tri broja t, četvrti mora da bude −t. Umesto pretrage četvrtog niza, pita se tabela.</p>`],
      ["Zašto tabela pamti broj, a ne samo postojanje", `<p>Ako se −t u četvrtom nizu javlja tri puta, to su tri različita mesta i tri četvorke. Skup bi odgovorio „postoji“ i dodao jednu. Greška se na ulazu bez ponavljanja ne vidi.</p>`],
      ["Složenost", `<p><b>Vreme, O(n³)</b> u proseku: za 200 brojeva osam miliona pitanja. <b>Memorija, O(n)</b>: tabela ima najviše 200 redova.</p>`],
      ["Zašto na kratkim nizovima gubi", `<p>Jedno pitanje znači: izračunaj heš, nađi mesto, uporedi ključ. Za to vreme najdublja petlja grube sile sabere i uporedi desetine brojeva. Zato tabela umesto poslednje petlje vredi tek kad je niz dovoljno dugačak; tačne brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("times.get(&key).unwrap_or(&0)")} vraća pozajmicu broja, ili pozajmicu nule. ${code("count += ")} ume da doda i pozajmljen broj, pa zvezdica nije potrebna.</li>
        <li>${concept("entry", "entry")} nađe mesto jednom i za čitanje i za upis.</li></ul>`],
    ],
  };

  // ---------- 3. uređeni zbirovi ----------
  const sorted = {
    id: "uredjeni_zbirovi", tab: "3. Uređeni zbirovi", name: "Uređeni zbirovi", file: "sorted_sums", technique: ["Meet in the middle", "Sorting", "Two pointers"], title: "Dva spiska zbirova, dva kraja, cele grupe", height: 350,
    time: "O(n² log n)", space: "O(n²)",
    lead: "Zbirovi prva dva niza i zbirovi druga dva se zapišu i urede. Levi spisak se čita od najmanjeg, a desni od najvećeg. Jednaki zbirovi se broje kao grupa.",
    pro: "Bez heš tabele i bez njenog najgoreg slučaja; najbrže kad su svi zbirovi jednaki", con: "Dva spiska od po n² brojeva moraju da se urede",
    why: [["Prednost", "Vreme ne zavisi od sreće: nema loše heš funkcije ni zlonamernog ulaza."], ["Mana", "Kad su zbirovi različiti, uređivanje košta više od heširanja jednim množenjem."]],
    frames(p) {
      const { s } = p, L = crossed(s[0], s[1]).sort((a, b) => a - b), R = crossed(s[2], s[3]).sort((a, b) => a - b), f = [], N = L.length;
      let i = 0, j = N, count = 0, told = {};
      f.push({ i, j, L, R, count, start: true, hl: ["let left = sums(&nums1, &nums2);", "let right = sums(&nums3, &nums4);"], say: `Po ${N} ${plural(N, "zbir", "zbira", "zbirova")} sa svake strane, uređeni. Jednaki su ostali posebni, svaki predstavlja svoj par mesta.` });
      while (i < N && j > 0) {
        const low = L[i], high = R[j - 1], sum = low + high;
        if (sum !== 0) {
          const less = sum < 0;
          f.push({ i, j, L, R, count, look: true, hl: [less ? "if sum < 0 {" : "} else if sum > 0 {"], say: `${show(low)} + ${term(high)} = ${show(sum)}. ${told[less] ? (less ? "Premalo, levi ide dalje." : "Previše, desni ide nazad.") : less ? `Premalo. Uz ${show(low)} je probano najveće što je desno ostalo, pa on nikada neće dati nulu. Levi pokazivač ide dalje.` : `Previše. Uz ${show(high)} je levo najmanje što je ostalo, pa on više nema para. Desni pokazivač ide nazad.`}` });
          told[less] = true;
          if (less) i++; else j--;
        } else {
          const a = L.filter((v) => v === low).length, b = R.filter((v) => v === high).length;
          count += a * b;
          f.push({ i, j, L, R, count, take: [low, high], hl: ["count += (i - from_i) * (from_j - j);"], say: `${show(low)} + ${term(high)} = 0. ${a * b > 1 ? `Levo ih je jednakih ${a}, desno ${b}. Cela grupa se uzima odjednom: ${a} · ${b} = ${a * b}.${told.group ? "" : " Kad bi se oba pokazivača pomerila samo za po jedno mesto, neki parovi bi bili preskočeni."}` : "Sa obe strane je po jedan, dakle jedna četvorka."} Ukupno ${count}.` });
          if (a * b > 1) told.group = true;
          i += a; j -= b;
        }
      }
      f.push({ i, j, L, R, count, done: true, answer: count, hl: ["while i < left.len() && j > 0 {"], say: `${i >= N ? "Levi" : "Desni"} spisak je potrošen, pa para više ne može da bude. Odgovor je <b>${count}</b>.` });
      return f;
    },
    draw(f, p) {
      const N = f.L.length, x = (i) => (W - N * 78) / 2 + i * 78 + 3, m = arrays(p);
      const line = (key, y, name, list, ok, now, val) => [label(key + "_", x(0), y - 9, name), ...list.map((v, i) => box(key + i, x(i), y, 72, 36, show(v), f.done ? "dim" : f.take && v === val ? "found" : !f.start && i === now ? "active" : ok(i) ? "idle" : "dim"))];
      m.push(...line("l", 156, "left = nums1 + nums2", f.L, (i) => i >= f.i, f.i, f.take?.[0]), ...line("r", 236, "right = nums3 + nums4", f.R, (i) => i < f.j, f.j - 1, f.take?.[1]));
      m.push(f.done ? box("ans", 310, 290, 140, 44, f.count, "found", 22) : strong("cnt", W / 2, 318, `count = ${f.count}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `<p>${concept("susret-na-sredini", "Susret na sredini")}: četvorka se podeli na dva para, i svaka strana se nabroji posebno. Spajanje je ovde sa ${concept("dva-pokazivaca", "dva pokazivača")}, kao u zadatku <a href="../leetcode_0015_three_sum/index.html">3Sum</a>, samo što idu kroz dva različita spiska.</p>`],
      ["Zašto se ništa ne propušta", `<p>Kad je zbir premali, trenutni levi je proban sa <b>najvećim</b> preostalim desnim. Sa bilo kojim drugim bi bio još manji, pa sme da se odbaci. Isto važi za previsok zbir i trenutni desni. Svaki odbačen član je dakle zaista bez para među preostalima.</p>`],
      ["Zašto grupe", `<p>Ako levo stoje tri jedinice, a desno dve minus jedinice, četvorki je šest. Pomeranjem oba pokazivača za jedno mesto bi se izbrojale dve. Zato se pogođena vrednost pročita do kraja sa obe strane, pa se dužine pomnože.</p>`],
      ["Složenost", `<p><b>Vreme, O(n² log n)</b>: uređivanje dva spiska od n² brojeva. Spajanje posle toga je najviše 2n² koraka. <b>Memorija, O(n²)</b>: za 200 brojeva 80.000 zbirova, 320 KB.</p>`],
      ["Kad je najbrže", `<p>Kad su svi zbirovi jednaki, ili skoro svi. ${code("sort_unstable")} jednake vrednosti odvoji odjednom i više ih ne dira, pa uređivanje postane skoro jedan prolaz. Heš tabela za to vreme stalno povećava isti brojač, a svako povećanje čeka prethodno. Za brojeve od −100 do 100, gde različitih zbirova ima oko četiri stotine, tabela je u merenju već brža.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("j")} je broj preostalih, a ne mesto poslednjeg. Tako može da padne na nulu, a da ${code("usize")} ne ode ispod nje.</li>
        <li>Brojanje ide u ${code("usize")}, a u ${code("i32")} se pretvara tek na kraju; 1,6 milijardi staje.</li></ul>`],
    ],
  };

  // ---------- 4. dve polovine ----------
  const halves = {
    id: "dve_polovine", tab: "4. Dve polovine", name: "Dve polovine i tabela", file: "pair_sums", best: true, technique: ["Meet in the middle", "Complement lookup"], title: "Leva polovina u tabelu, desna pita", height: 330,
    time: "O(n²)", space: "O(n²)",
    lead: "Tabela pamti za svaki zbir prva dva broja koliko parova ga daje. Zatim svaki par iz druga dva niza jednim pitanjem dobije sve svoje četvorke.",
    pro: "Dva puta po n² koraka umesto n⁴, i najbrže od četiri na dužim nizovima različitih brojeva", con: "Tabela do n² zbirova; složenost važi u proseku",
    why: [["Zašto je izabrano", "Jedino ima O(n²) u proseku, i to potvrđuje merenje na dužim nizovima."], ["Ključ", "Par se ne pamti po brojevima nego po zbiru, pa se jednaki spoje u jedan red sa brojačem."]],
    frames(p) {
      const { s } = p, n = s[0].length, t = new Map(), f = [];
      let count = 0, told = false, twice = false;
      f.push({ t: [], count, hl: ["Pairs::with_capacity_and_hasher(most, Default::default());"], say: `Prazna tabela sa mestom za ${n * n} ${plural(n * n, "zbir", "zbira", "zbirova")}, koliko ih najviše može biti.` });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const v = s[0][i] + s[1][j], old = t.get(v) || 0;
        t.set(v, old + 1);
        f.push({ t: [...t], at: [i, j], key: v, put: true, count, hl: ["*pairs.entry(a + b).or_insert(0) += 1;"], say: old ? `${show(s[0][i])} + ${term(s[1][j])} = ${show(v)}, i to već postoji: ${pairsOf(old + 1)}.${told ? "" : " Koji su to brojevi, više se ne vidi, i nije potrebno."}` : `${show(s[0][i])} + ${term(s[1][j])} = ${show(v)}${i || j ? ", nov zbir" : ". Upisuje se zbir, a ne par"}.` });
        if (old) told = true;
      }
      for (let k = 0; k < n; k++) for (let l = 0; l < n; l++) {
        const v = s[2][k] + s[3][l], got = t.get(-v) || 0;
        count += got;
        f.push({ t: [...t], at: [null, null, k, l], key: -v, got, ask: v, count, hl: ["count += pairs.get(&-(c + d)).unwrap_or(&0);"], say: `${show(s[2][k])} + ${term(s[3][l])} = ${show(v)}, treba ${show(-v)}. ${got ? `U tabeli ${plural(got, "je", "su", "je")} ${pairsOf(got)}${got > 1 && !twice ? ", i svaki sa ovim desnim čini svoju četvorku" : ""}. Ukupno ${count}.` : "Nema ga, pa ovaj desni par ne učestvuje ni u jednoj."}` });
        if (got > 1) twice = true;
      }
      f.push({ t: [...t], count, done: true, answer: count, hl: ["pub fn four_sum_count"], say: `Odgovor je <b>${count}</b>. Upisa je bilo ${n * n} i pitanja ${n * n}, ukupno ${2 * n * n}${n > 1 ? `, a četvorki ima ${n ** 4}` : ""}.` });
      return f;
    },
    draw(f, p) {
      const m = arrays(p, f.at ?? [], f.put ? "active" : "compare");
      m.push(...table(130, f.t, (v) => (v === f.key ? (f.put ? "active" : "found") : "seen")));
      if (f.ask != null) m.push(label("al", 104, 238, "nums3 + nums4"), box("ask", 104, 248, 110, 40, show(f.ask), "compare", 18), label("nl", 280, 238, "treba"), box("need", 280, 248, 110, 40, show(-f.ask), f.got ? "found" : "ghost", 18), label("gl", 456, 238, "parova"), box("got", 456, 248, 110, 40, f.got, f.got ? "found" : "ghost", 18));
      m.push(f.done ? box("ans", 310, 236, 140, 50, f.count, "found", 22) : strong("cnt", 104, 318, `count = ${f.count}`));
      return m;
    },
    article: [
      ["Ideja", `<p>Tabela iz prethodnog pokušaja je pokrivala jedan niz, a tri petlje ostala tri. Posao je bio neravnomeran. Kad se podeli po pola, i pravljenje tabele i pitanja koštaju po n². To je ${concept("susret-na-sredini", "susret na sredini")}.</p>
        <table><thead><tr><th>podela</th><th>pravljenje tabele</th><th>pitanja</th><th>ukupno za n = 200</th></tr></thead><tbody>
        <tr><td>0 + 4</td><td>0</td><td>n⁴ sabiranja</td><td>1.600.000.000</td></tr>
        <tr><td>1 + 3</td><td>n</td><td>n³</td><td>8.000.200</td></tr>
        <tr><td>2 + 2</td><td>n²</td><td>n²</td><td>80.000</td></tr></tbody></table>`],
      ["Zašto je tačno", `<p>Četvorka ima zbir nula tačno kad je zbir druga dva broja suprotan zbiru prva dva. Za svaki desni par tabela vrati broj <b>svih</b> levih parova sa tim zbirom. Pošto se svaki desni par obrađuje jednom, i svaka četvorka se izbroji tačno jednom.</p>`],
      ["Zamka: brojač, a ne spisak ni skup", `<p>Skup zbirova bi zaboravio ponavljanja. Spisak parova za svaki zbir bi radio, ali bi prolazak kroz njega vratio posao na n⁴ kad su svi brojevi jednaki. Broj parova je sve što odgovoru treba. Isto pravilo važi i u zadatku <a href="../leetcode_0437_path_sum_3/index.html">Path Sum III</a>, gde se broje isti prefiksni zbirovi.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b> u proseku: za 200 brojeva 40.000 upisa i 40.000 pitanja. <b>Memorija, O(n²)</b>: mesto za 40.000 zbirova je tabela od 65.536 polja, oko 590 KB.</p>`],
      ["Zašto sopstvena heš funkcija", `<p>Podrazumevana u Rustu štiti od ulaza koji neko namerno sastavi tako da svi ključevi padnu na isto mesto. Ta zaštita košta kod svakog upisa i svakog pitanja, a ovde gotovo da nema drugog posla. Zato je uzeto jedno množenje; vidi ${concept("hasher-i-buildhasherdefault", "Hasher and BuildHasherDefault")}. Kad brojevi dolaze od nepoznatih, ostavi podrazumevanu.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("with_capacity_and_hasher")} odmah uzme mesto za sve moguće zbirove. Tabela koja raste morala bi više puta da premesti sve što je u njoj.</li>
        <li>Tip ${code("Mix")} je unutar funkcije, pa se rešenje kopira u jednom komadu.</li>
        <li>${code("-(c + d)")} je bezbedno: zbir je najviše 2<sup>29</sup>, pa ni suprotan broj ne izlazi iz ${code("i32")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 454, title: "4Sum II", difficulty: "Srednje", url: "https://leetcode.com/problems/4sum-ii/",
    meta: {
      date: "2026-12-30",
      card: "izbor-do-zbira",
      summary: "Koliko izbora po jednog mesta iz četiri niza ima zbir nula.",
      topics: ["Array", "Hash table"],
      techniques: ["Brute force", "Complement lookup", "Meet in the middle", "Sorting", "Two pointers"],
      structures: ["HashMap", "Vec"],
      rust: ["entry", "extend", "Hasher and BuildHasherDefault", "with_capacity"],
    },
    input: {
      fields: NAMES.map((n, i) => ({ id: "s" + i, label: n, size: 12 })),
      presets: [
        { label: "Zbirovi se ponavljaju", values: { s0: "1, 2, -1", s1: "-1, 0, 2", s2: "-2, 0, 1", s3: "1, -1, -5" } },
        { label: "LeetCode 1", values: { s0: "1, 2", s1: "-2, -1", s2: "-1, 2", s3: "0, 2" } },
        { label: "LeetCode 2: po jedna nula", values: { s0: "0", s1: "0", s2: "0", s3: "0" } },
        { label: "Zamka: sve nule, 81 četvorka", values: { s0: "0, 0, 0", s1: "0, 0, 0", s2: "0, 0, 0", s3: "0, 0, 0" } },
        { label: "Nijedna", values: { s0: "1, 2", s1: "3, 4", s2: "5, 6", s3: "7, 8" } },
        { label: "Najveći dozvoljeni brojevi", values: { s0: "268435456, -268435456", s1: "268435456, 0", s2: "-268435456, 0", s3: "-268435456, 268435456" } },
      ],
      parse(q) {
        const s = NAMES.map((name, k) => {
          const items = q["s" + k].replace(/−/g, "-").replace(/[[\]]/g, "").split(",").map((v) => v.trim()).filter(Boolean);
          if (!items.length || items.length > MAX_N) throw new Error(`${name}: za prikaz treba od 1 do ${MAX_N} broja, razdvojena zarezom.`);
          if (items.some((v) => !/^-?\d+$/.test(v) || Math.abs(+v) > TOP)) throw new Error(`${name}: brojevi su celi, od −268.435.456 do 268.435.456.`);
          return items.map((v) => Number(v) || 0);
        });
        if (s.some((a) => a.length !== s[0].length)) throw new Error("Sva četiri niza moraju da budu iste dužine.");
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = rnd() < 0.15 ? TOP : 1 + Math.floor(rnd() * 5);
        return { s: NAMES.map(() => Array.from({ length: n }, () => Math.floor(rnd() * (2 * top + 1)) - top)) };
      },
      /** Nezavisno od scena: doslovno sve četvorke mesta. */
      valid({ s }, answer) {
        let count = 0;
        for (const a of s[0]) for (const b of s[1]) for (const c of s[2]) for (const d of s[3]) if (a + b + c + d === 0) count++;
        return count === answer;
      },
    },
    scenes: [task, brute, three, sorted, halves],
    compare: {
      nLabel: "dužina svakog niza", race: [3, 10, 30, 100],
      layouts: [["wide", "ceo opseg"], ["narrow", "od −100 do 100"], ["equal", "sve nule"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge nizove, osim kad su sve nule. U vreme ulazi i oslobađanje ulaza. Najveća veličina, 200, je i granica iz zadatka; četiri petlje za nju nisu merene. Tri petlje koriste podrazumevanu heš funkciju, a dve polovine sopstvenu.",
      verdictTitle: "Izabrano: dve polovine i tabela",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const w = at("wide", 200), r = at("narrow", 200), e = at("equal", 200), h = at("wide", 100), k = at("wide", 10);
        const names = { brute_force: "četiri petlje", three_loops: "tri petlje", sorted_sums: "uređeni zbirovi" }, kinds = { wide: "ceo opseg", narrow: "od −100 do 100", equal: "sve nule" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((q) => { const o = bench[l].filter((b) => b[q] != null && b[q] < b.pair_sums * 0.97); return o.length ? [`${names[q]}, ${kinds[l]}: ${o.map((b) => `n = ${num(b.n)}, ${t(b[q])} prema ${t(b.pair_sums)}`).join("; ")}`] : []; }));
        return `<p>O(n²) u proseku, a za najduže dozvoljene nizove ${t(w.pair_sums)} na celom opsegu.</p>
        <ul><li><b>Zašto ne četiri petlje:</b> za 100 brojeva ${t(h.brute_force)} prema ${t(h.pair_sums)}.</li>
        <li><b>Zašto ne tri petlje:</b> za 200 brojeva ${t(w.three_loops)}. Za 10 brojeva su ${x(k.three_loops, k.brute_force)} puta sporije i od četiri petlje, jer pitanje tabeli košta više od deset sabiranja.</li>
        <li><b>Zašto ne uređeni zbirovi:</b> za 200 brojeva iz celog opsega ${x(w.sorted_sums, w.pair_sums)} puta sporije, a za brojeve od −100 do 100 ${x(r.sorted_sums, r.pair_sums)} puta.</li>
        <li><b>Koliko donosi sopstvena heš funkcija:</b> sa podrazumevanom, isti postupak za 200 brojeva traje ${t(w.std_hash)} na celom opsegu i ${t(r.std_hash)} na malom. Uređeni zbirovi su prema tom obliku ${w.sorted_sums < w.std_hash && r.sorted_sums < r.std_hash ? "brži u oba slučaja" : w.sorted_sums > w.std_hash && r.sorted_sums > r.std_hash ? "sporiji u oba slučaja" : "čas brži, čas sporiji"}: ${t(w.sorted_sums)} i ${t(r.sorted_sums)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `<ul>${loses.map((l) => `<li>${l}</li>`).join("")}</ul>` : "ni na jednoj merenoj veličini nije više od 3 % sporije."}Sa svim nulama je ceo posao povećavanje jednog brojača, a uređivanje jednakih brojeva je skoro besplatno: za 200 nula ${t(e.sorted_sums)} prema ${t(e.pair_sums)}.</li></ul>`;
      },
      article: [
        ["Kad je raspon brojeva mali, tabela ne mora da hešira", `
          <p>Za brojeve od −100 do 100 zbir dva je između −200 i 200, dakle najviše 401 različit. Tada je dovoljan običan niz brojača, a mesto je ${code("zbir − najmanji mogući")}. To je ${concept("direktno-adresiranje", "direktno adresiranje")}. U merenju je na tom rasponu, za nizove od 10 brojeva naviše, bilo bar tri puta brže od heš tabele.</p>
          <p>Zašto to nije izabrano: zadatak dozvoljava brojeve do 2<sup>28</sup>, pa bi niz imao preko milijardu mesta. Mora da postoji i drugi put, sa heš tabelom, i granica kad koji važi. U svom programu, gde se raspon zna, uzmi niz.</p>`],
        ["Koliko nizova, toliko polovina", `
          <p>Isti postupak radi za bilo koliko nizova. Za šest nizova se svaka polovina sastoji od tri, pa je posao n³ umesto n⁶. Za neparan broj jedna strana ima niz više, i ona određuje vreme. Manju stranu upiši u tabelu, a veća neka pita: tada je i memorija manja.</p>`],
        ["Gde se to sreće", `
          <p>Izbor po jedne stavke iz svake grupe, kad se rezultat sabira: po jedan dobavljač za svaki deo, a ukupna cena mora da bude tačno zadata. Umesto nule stoji ciljni iznos, pa se traži ${code("cilj − (c + d)")}. Kad trebaju i same stavke, a ne samo broj, tabela pamti mesta parova; spisak rezultata tada ume da bude ogroman.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje četvrtog niza i binarna pretraga</b> umesto tabele u tri petlje: O(n³ log n), ista ideja sa sporijim pitanjem.</li>
          <li><b>Dva hipa umesto dva uređena spiska.</b> Zbirovi se izvlače redom, bez pamćenja svih, pa je memorija samo O(n), a vreme i dalje O(n² log n). Vredi kad n² zbirova ne staje u memoriju, a za 200 brojeva staje lako.</li>
          <li><b>Prvo prebrojati jednake brojeve u svakom nizu.</b> Kad ima mnogo ponavljanja, petlje idu samo kroz različite vrednosti, a brojevi se množe. Na nasumičnom ulazu iz celog opsega ne donosi ništa.</li></ul>`],
      ],
    },
  });
})();
