// Max Points on a Line: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;

  // ---------- ravan ----------
  // Tačke se crtaju levo (x od X0 do X1), a desno je mesto za mapu ili spisak smerova.
  const X0 = 16, X1 = 452, Y0 = 16, Y1 = 344, PX = 474;
  const view = (points) => {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    const [lx, hx, ly, hy] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const unit = Math.min(46, (X1 - X0 - 70) / Math.max(hx - lx, 1), (Y1 - Y0 - 80) / Math.max(hy - ly, 1));
    const cx = (lx + hx) / 2, cy = (ly + hy) / 2;
    return (p) => ({ x: (X0 + X1) / 2 + (p[0] - cx) * unit, y: (Y0 + Y1) / 2 - 8 - (p[1] - cy) * unit });
  };
  /** Prava kroz dve tačke ekrana, odsečena na ivicama ravni. */
  const clip = (a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    let t0 = -1e9, t1 = 1e9;
    for (const [p, q] of [[-dx, a.x - X0], [dx, X1 - a.x], [-dy, a.y - Y0], [dy, Y1 - a.y]]) {
      if (p === 0) continue;
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    }
    return [a.x + t0 * dx, a.y + t0 * dy, a.x + t1 * dx, a.y + t1 * dy];
  };
  const line = (key, at, i, j, o = {}) => { const [x1, y1, x2, y2] = clip(at(i), at(j)); return mark.link(key, x1, y1, x2, y2, o); };
  /** Tačke kao krugovi sa rednim brojem; ispod su koordinate. */
  const dots = (points, at, state) => points.map((p, i) => {
    const s = at(p);
    return mark.cell("p" + i, s.x - 13, s.y - 13, 26, 26, i, { round: true, size: 13, sub: `${p[0]},${p[1]}`, state: state(i) });
  });
  const pt = (p) => `(${p[0]}, ${p[1]})`;
  const vec = (d) => `(${d[0]}, ${d[1]})`;
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const sub = (p, q) => [q[0] - p[0], q[1] - p[1]];
  const sign = (d) => (d[0] < 0 || (d[0] === 0 && d[1] < 0) ? [-d[0], -d[1]] : d);
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

  /** Nezavisno od scena: za svaki par prebroj tačke na pravoj. Vraća broj i tačke najbolje prave. */
  function bestLine(points) {
    let best = points.length ? [0] : [];
    for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
      const d = sub(points[i], points[j]), on = points.flatMap((p, k) => (cross(d, sub(points[i], p)) === 0 ? [k] : []));
      if (on.length > best.length) best = on;
    }
    return best;
  }
  const counter = (text, y = 30) => mark.text("cnt", W - 16, y, text, { anchor: "end", cls: "strong", size: 15 });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 360,
    lead: "Date su različite tačke sa celim koordinatama. Vrati najveći broj tačaka koje leže na <b>jednoj pravoj</b>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Na papiru sa kvadratićima je nacrtano nekoliko tačaka. Lenjirom treba povući jednu pravu tako da prođe kroz što više njih. Koliko najviše tačaka može da bude na istoj pravoj?</p>
        <p>Funkcija dobija niz parova <code>[x, y]</code> i vraća taj broj. Prava je beskonačna u oba smera, pa nije važno da li je tačka između ostalih ili iza njih.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>1 ≤ n ≤ 300 tačaka.</b> Malo, pa je i O(n³) samo 27 miliona koraka; u merenju gruba sila za 300 tačaka traje desetine milisekundi.</li>
        <li><b>−10<sup>4</sup> ≤ x, y ≤ 10<sup>4</sup>.</b> Razlike su do 2 · 10<sup>4</sup>, a proizvod dve razlike do 4 · 10<sup>8</sup>, pa sve staje u <code>i32</code>.</li>
        <li><b>Sve tačke su različite.</b> Nema posebnog slučaja za ponovljenu tačku, koji je u starijoj verziji zadatka bio glavna zamka.</li></ul>`],
      ["Kako se poredi „ista prava“", `
        <p>Tri tačke A, B i P su na istoj pravoj kad vektori B − A i P − A imaju isti ili suprotan smer. To se proverava <b>vektorskim proizvodom</b>:</p>
        <pre>(B − A) × (P − A) = dx · (Py − Ay) − dy · (Px − Ax) = 0</pre>
        <p>Samo množenje i oduzimanje celih brojeva: nema deljenja, nema razlomaka, nema greške zaokruživanja. Uspravna prava (dx = 0) nije poseban slučaj.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Nagib kao <code>f64</code>.</b> <code>dy / dx</code> za uspravnu pravu daje beskonačno, za vodoravnu ume da da i <code>-0.0</code> i <code>0.0</code>, koji su jednaki, ali imaju različite bitove i u heš mapi su dva ključa. Za koordinate do 10<sup>4</sup> preciznost još i stiže, ali je zamka stalno tu.</li>
        <li><b>Neskraćen smer.</b> (2, 1) i (4, 2) su isti smer. Kao ključ mape moraju da postanu isti par, pa se oba dele najvećim zajedničkim deliocem.</li>
        <li><b>Suprotan smer.</b> (2, 1) i (−2, −1) leže na istoj pravoj kroz sidro. Znak mora da se dogovori: x pozitivan, a kod uspravne prave y.</li>
        <li><b>Jedna tačka.</b> Odgovor je 1, a ne 0: ona je na svakoj pravoj kroz sebe.</li></ul>`],
      ["Tri rešenja", `
        <ol><li>Gruba sila: svaki par određuje pravu, pa se prebroje sve tačke na njoj. O(n³).</li>
        <li>Za svako sidro uredi smerove ka ostalim tačkama po uglu; ista prava je niz uzastopnih smerova. O(n² log n).</li>
        <li>Za svako sidro skrati smer sa NZD i prebroji ga u heš mapi. O(n² log C), gde je C najveća koordinata.</li></ol>`],
    ],
    frames({ points }) {
      const n = points.length, best = bestLine(points), f = [];
      f.push({ say: `Data je ${n} ${n === 1 ? "tačka" : "tačaka"}. U krugu je redni broj tačke, a ispod nje koordinate. Traži se prava kroz što više tačaka.` });
      if (n === 1) { f.push({ best, answer: 1, say: "Jedna tačka je sama na svakoj pravoj kroz nju, pa je odgovor 1, a ne 0." }); return f; }
      const on = (i, j) => points.flatMap((p, k) => (cross(sub(points[i], points[j]), sub(points[i], p)) === 0 ? [k] : []));
      const first = on(0, 1);
      f.push({ pair: [0, 1], on: first, say: `Svake dve tačke određuju jednu pravu. Prava kroz ${pt(points[0])} i ${pt(points[1])} prolazi kroz ${first.length} ${first.length < 5 ? "tačke" : "tačaka"}. Tačka P je na njoj kad je vektorski proizvod <code>(B − A) × (P − A)</code> nula, bez ikakvog deljenja.` });
      // Zamka: suprotan ili neskraćen smer na najboljoj pravoj.
      if (best.length >= 3) {
        const [a, b, c] = best, d1 = sub(points[a], points[b]), d2 = sub(points[a], points[c]);
        f.push({ pair: [a, b], on: best, arrows: [b, c], anchor: a, say: `Iz tačke ${a} smerovi ka ${b} i ${c} su <code>${vec(d1)}</code> i <code>${vec(d2)}</code>. Izgledaju različito, a leže na istoj pravoj. Ko smer koristi kao ključ, mora prvo da ga svede na isti oblik: da skrati sa NZD i da dogovori znak.` });
      }
      f.push({ pair: [best[0], best[1]], on: best, found: true, best, answer: best.length, say: `Najviše tačaka, ${best.length}, ima na pravoj kroz ${best.map((k) => k).join(", ")}. Odgovor je ${best.length}.` });
      return f;
    },
    draw(f, { points }) {
      const at = view(points), A = (i) => at(points[i]), m = [];
      if (f.pair) m.push(line("ln", A, f.pair[0], f.pair[1], { state: f.found ? "found" : "compare" }));
      for (const k of f.arrows || []) { const a = A(f.anchor), b = A(k); m.push(mark.link("ar" + k, a.x, a.y, b.x + (a.x - b.x) * 13 / Math.hypot(a.x - b.x, a.y - b.y), b.y + (a.y - b.y) * 13 / Math.hypot(a.x - b.x, a.y - b.y), { arrow: true, state: "active" })); }
      m.push(...dots(points, at, (i) => (f.best?.includes(i) ? "found" : f.on?.includes(i) ? (f.pair?.includes(i) ? "active" : "compare") : "idle")));
      m.push(mark.text("leg", PX, 40, "tačke: redni broj, ispod x,y", { cls: "label", size: 14 }));
      points.forEach((p, i) => m.push(mark.text("c" + i, PX, 74 + i * 26, `${i}: ${pt(p)}`, { size: 14, cls: f.on?.includes(i) ? "strong" : "" })));
      if (f.on) m.push(counter(`na pravoj: ${f.on.length}`, 300));
      return m;
    },
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svaki par, pa prebroj sve tačke na pravoj", height: 360,
    time: "O(n³)", space: "O(1)",
    lead: "Svaki par tačaka (i, j) određuje pravu. Za nju se prođe kroz sve tačke i prebroje one sa vektorskim proizvodom nula.",
    pro: "Najkraće i očigledno tačno; bez memorije i bez deljenja", con: "Za 300 tačaka oko 20 puta sporije od uređivanja smerova",
    why: [["Prednost", "Samo množenje celih brojeva; nema ključeva, NZD ni znakova."], ["Mana", "Ista prava sa k tačaka se prebroji k·(k − 1)/2 puta, iz svakog svog para."]],
    article: [
      ["Ideja", `
        <p>Prava je određena sa dve tačke. Zato se isprobaju svi parovi, i za svaki se prebroji koliko tačaka leži na pravoj kroz njega. Najveći broj je odgovor.</p>
        <p>Brojanje uključuje i same tačke i i j, jer je i njihov proizvod nula: P = A daje nulti vektor, a P = B daje isti vektor kao smer.</p>`],
      ["Zašto je tačno", `
        <p>Najbolja prava, ako ima bar dve tačke, sadrži neki par (i, j). Kad petlja dođe do tog para, prebrojaće baš sve tačke na toj pravoj. Nijedan par ne može da prebroji više tačaka nego što ih ima na njegovoj pravoj. Za n = 1 parova nema, i početna vrednost <code>n.min(1)</code> daje 1.</p>`],
      ["Zašto vektorski proizvod, a ne nagib", `
        <p>Nagib (Py − Ay) / (Px − Ax) traži deljenje, a uspravna prava deli nulom. Proizvod <code>dx · (Py − Ay) == dy · (Px − Ax)</code> je ista jednakost pomnožena sa oba imenioca: tačna za svaku pravu, i u celim brojevima. Najveći proizvod je 2 · 10<sup>4</sup> · 2 · 10<sup>4</sup> = 4 · 10<sup>8</sup>, pa ne preliva <code>i32</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Ima n·(n − 1)/2 parova, i za svaki se pregleda n tačaka. Za 300 tačaka to je 44.850 parova i oko 13,5 miliona provera. <b>Memorija, O(1).</b></p>`],
      ["Gde se gubi vreme", `
        <p>Prava sa k tačaka se prebrojava iz svakog svog para, k·(k − 1)/2 puta, i svaki put cela. Oba druga rešenja iz jedne tačke, sidra, vide sve prave kroz nju odjednom, pa za sidro treba samo n − 1 smerova umesto n² provera.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>filter(...).count()</code> broji bez pomoćnog brojača; zatvorenje vidi <code>a</code>, <code>dx</code> i <code>dy</code> iz okoline.</li>
        <li><code>let (a, b) = (&amp;points[i], &amp;points[j]);</code> skraćuje dalje redove; to su samo reference, ništa se ne kopira.</li></ul>`],
    ],
    frames({ points }) {
      const n = points.length, f = [{ best: Math.min(n, 1), hl: ["let mut best = n.min(1)"], say: `Najbolje je za početak ${Math.min(n, 1)}: jedna tačka je na svakoj pravoj kroz nju. Sada se redom uzima svaki par (i, j), i &lt; j.` }];
      let best = Math.min(n, 1), first = true;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const d = sub(points[i], points[j]), on = points.flatMap((p, k) => (cross(d, sub(points[i], p)) === 0 ? [k] : []));
        const better = on.length > best;
        best = Math.max(best, on.length);
        f.push({ i, j, on, best, better, hl: ["let on_line", "best = best.max(on_line)"], say: first ? `Par (${i}, ${j}): smer je <code>${vec(d)}</code>. Za svaku tačku P proverava se <code>${d[0]} · (Py − ${points[i][1]}) == ${d[1]} · (Px − ${points[i][0]})</code>. Na pravoj ${on.length === 2 ? "su samo njih dve" : `je ${on.length} tačaka`}.` : `Par (${i}, ${j}), smer <code>${vec(d)}</code>: na pravoj ${on.length === 2 ? "su samo njih dve" : `je ${on.length} tačaka: ${on.join(", ")}`}.${better ? ` Novo najbolje: ${best}.` : on.length > 2 ? " Ova prava je već prebrojana iz ranijeg para; gruba sila to ne zna." : ""}` });
        first = false;
      }
      f.push({ best, answer: best, hl: ["best as i32"], say: `Gotovo: odgovor je ${best}. Pregledano je ${(n * (n - 1)) / 2} parova i za svaki ${n} tačaka, ukupno ${((n * (n - 1)) / 2) * n} provera.` });
      return f;
    },
    draw(f, { points }) {
      const at = view(points), A = (i) => at(points[i]), m = [];
      if (f.i != null) m.push(line("ln", A, f.i, f.j, { state: f.better ? "found" : "compare" }));
      m.push(...dots(points, at, (k) => (k === f.i || k === f.j ? "active" : f.on?.includes(k) ? "found" : f.i != null ? "dim" : "idle")));
      m.push(counter(`najbolje: ${f.best}`, 336));
      if (f.on) m.push(mark.text("on", W - 16, 310, `na ovoj pravoj: ${f.on.length}`, { anchor: "end", size: 15 }));
      return m;
    },
  };

  // ---------- 2. uređivanje smerova ----------
  const sorted = {
    id: "uredjivanje", tab: "2. Uređivanje smerova", name: "Uređivanje smerova po uglu", file: "slope_sort", title: "Iz svakog sidra: uredi smerove po uglu", height: 360, best: true, technique: ["Canonical form", "Sorting"],
    time: "O(n² log n)", space: "O(n)",
    lead: "Iz sidra i ka svakoj kasnijoj tački ide jedan smer, okrenut u istu poluravan. Smerovi se uređuju po uglu, poređenjem vektorskim proizvodom. Tačke na istoj pravoj kroz sidro su tada jedna do druge.",
    pro: "Bez deljenja i NZD; samo množenje i uređivanje niza. U merenju najbrže", con: "Poređenje mora da bude dobar poredak, što važi samo za smerove u istoj poluravni",
    why: [["Prednost", "Uređivanje malog niza parova je brzo, a jednakost je proveriti jedno množenje."], ["Mana", "Bez okretanja u istu poluravan poređenje nije prelazno, pa <code>sort</code> daje besmislen poredak."]],
    article: [
      ["Ideja", `
        <p>Iz jedne tačke, sidra, sve prave kroz nju se razlikuju samo po smeru. Tačke na istoj pravoj kroz sidro imaju smerove istog ugla. Ako se smerovi urede po uglu, takve tačke su susedne u nizu, pa se prava prebroji jednim prolazom: koliko uzastopnih smerova ima proizvod nula.</p>
        <p>Za sidro i dovoljno je gledati samo tačke posle njega: prava kroz neku raniju tačku je već prebrojana kad je ona bila sidro.</p>`],
      ["Poređenje bez ugla", `
        <p>Ugao se ne računa (<code>atan2</code> bi opet doneo <code>f64</code>). Za dva smera a i b, <code>a × b &gt; 0</code> znači da je b okrenut u smeru suprotnom od kazaljke u odnosu na a, dakle da je ugao od a manji. To je poređenje, i <code>sort_unstable_by</code> ga prima direktno.</p>
        <p>Ali to važi samo dok su svi smerovi unutar pola kruga. Zato se smer sa negativnim x (ili sa x = 0 i negativnim y) okrene: (−2, −1) postaje (2, 1). Svi smerovi su tada u uglu od −90° do 90°, i poređenje je pravi poredak.</p>`],
      ["Zašto je tačno", `
        <p>U istoj poluravni dva smera imaju isti ugao tačno kad im je proizvod nula, a tada su tačke na istoj pravoj kroz sidro. Posle uređivanja su takvi smerovi susedni, pa je najduži niz uzastopnih sa proizvodom nula baš najbolja prava kroz sidro; uz sidro to je <code>run + 1</code> tačaka. Najbolja prava ukupno ima neko svoje prvo sidro, i tu se prebroji cela.</p>`],
      ["Rano zaustavljanje", `
        <p>Sidro i vidi samo n − i − 1 kasnijih tačaka, pa ne može da nađe pravu sa više od n − i tačaka. Kad je <code>best</code> već toliki, ostala sidra se preskaču. Kad su sve tačke na jednoj pravoj, posao staje posle prvog sidra.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² log n)</b>: n sidara, za svako uređivanje do n − 1 smerova. <b>Memorija, O(n)</b> za niz smerova, isti za sva sidra.</p>
        <p>Heš rešenje je O(n² log C), jer svaki smer skraćuje sa NZD. Tačke su različite i u kvadratu stranice 2C + 1, pa ih ima najviše (2C + 1)<sup>2</sup>, a log n je najviše oko 2 log C. Zato O(n² log n) nikad nije gore od O(n² log C).</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>0.cmp(&amp;cross(a, b))</code> vraća <code>Ordering::Less</code> kad je proizvod pozitivan, tj. kad a ide pre b.</li>
        <li><code>cross</code> je zatvorenje u funkciji, pa ga koriste i uređivanje i brojanje.</li>
        <li><code>dirs</code> se pravi jednom, a za svako sidro samo prazni sa <code>clear</code>: memorija se zauzme jednom.</li></ul>`],
    ],
    frames({ points }) {
      const n = points.length, f = [{ best: Math.min(n, 1), hl: ["let mut dirs"], say: "Za svako sidro i se pravi niz smerova ka kasnijim tačkama. Niz se zauzme jednom i koristi za sva sidra." }];
      let best = Math.min(n, 1), firstAnchor = true;
      for (let i = 0; i < n; i++) {
        if (best >= n - i) { f.push({ i, best, stop: true, hl: ["if best >= n - i"], say: `Sidro ${i} vidi još samo ${n - i - 1} ${n - i - 1 === 1 ? "tačku" : "tačaka"}, pa ne može da nađe pravu sa više od ${n - i}. Najbolje je već ${best}, i ostala sidra se preskaču.` }); break; }
        const dirs = points.slice(i + 1).map((p, k) => ({ j: i + 1 + k, raw: sub(points[i], p), d: sign(sub(points[i], p)) }));
        const flipped = dirs.filter((e) => e.d !== e.raw);
        f.push({ i, best, dirs, hl: ["for p in &points[i + 1..]", "dirs.push((-dx, -dy))"], say: firstAnchor ? `Sidro ${i}, ${pt(points[i])}. Smerovi ka kasnijim tačkama su desno. ${flipped.length ? `Smer${flipped.length > 1 ? "ovi" : ""} ${flipped.map((e) => `<code>${vec(e.raw)}</code>`).join(", ")} ${flipped.length > 1 ? "su okrenuti" : "je okrenut"}, da bi svi bili u istoj poluravni: x pozitivan, a kod uspravnog y.` : "Nijedan ne treba okretati: svi već imaju pozitivan x."}` : `Sidro ${i}, ${pt(points[i])}: ${dirs.length} ${dirs.length === 1 ? "smer" : "smerova"}${flipped.length ? `, od kojih ${flipped.length} ${flipped.length === 1 ? "okrenut" : "okrenuta"}` : ""}.` });
        const order = [...dirs].sort((a, b) => -Math.sign(cross(a.d, b.d)) || a.j - b.j);
        // Nizovi uzastopnih smerova sa proizvodom nula.
        const runs = [];
        order.forEach((e, k) => { if (k > 0 && cross(order[k - 1].d, e.d) === 0) runs.at(-1).push(e.j); else runs.push([e.j]); });
        f.push({ i, best, dirs: order, hl: ["dirs.sort_unstable_by"], say: firstAnchor ? "Uređeno po uglu, od smera nadole ka smeru nagore. Poređenje je samo znak vektorskog proizvoda, bez ikakvog računanja ugla." : "Uređeno po uglu." });
        const top = runs.reduce((a, b) => (b.length > a.length ? b : a));
        const better = top.length + 1 > best;
        best = Math.max(best, top.length + 1);
        f.push({ i, best, dirs: order, runs, top, better, hl: ["run += 1", "best = best.max(run + 1)"], say: `${firstAnchor ? "Prolaz kroz uređen niz: dok je proizvod sa prethodnim nula, smer je na istoj pravoj, i niz raste. " : ""}Najduži niz ima ${top.length} ${top.length === 1 ? "smer" : "smera"} (tačke ${top.join(", ")}), pa prava kroz sidro ima ${top.length + 1} tačaka.${better ? ` Novo najbolje: ${best}.` : ""}` });
        firstAnchor = false;
      }
      f.push({ best, answer: best, hl: ["best as i32"], say: `Gotovo: odgovor je ${best}. Nijednom nije deljeno, a svaka prava kroz sidro je pronađena jednim prolazom kroz uređen niz.` });
      return f;
    },
    draw(f, { points }) {
      const at = view(points), A = (i) => at(points[i]), m = [];
      const inTop = (j) => f.top?.includes(j);
      if (f.top) m.push(line("ln", A, f.i, f.top[0], { state: f.better ? "found" : "compare" }));
      for (const e of f.dirs || []) {
        const a = A(f.i), b = A(e.j), len = Math.hypot(b.x - a.x, b.y - a.y);
        m.push(mark.link("v" + e.j, a.x, a.y, b.x - ((b.x - a.x) * 14) / len, b.y - ((b.y - a.y) * 14) / len, { arrow: true, state: inTop(e.j) ? "found" : "idle" }));
      }
      m.push(...dots(points, at, (k) => (k === f.i ? "active" : inTop(k) ? "found" : f.i != null && k < f.i ? "dim" : "idle")));
      m.push(counter(`najbolje: ${f.best}`, 336));
      if (f.dirs) {
        m.push(mark.text("dl", PX, 60, f.runs ? "smerovi po uglu, nizovi iste prave" : "smer ka tački j: (dx, dy)", { cls: "label", size: 14 }));
        let y = 72, prev = null;
        const group = new Map((f.runs || []).flatMap((r, g) => r.map((j) => [j, g])));
        f.dirs.forEach((e, k) => {
          if (f.runs && k > 0 && group.get(e.j) !== prev) y += 6;
          prev = group.get(e.j);
          m.push(mark.cell("d" + e.j, PX, y, 168, 26, `${e.j}: ${vec(e.d)}`, { size: 13, state: inTop(e.j) ? "found" : "idle" }));
          y += 30;
        });
        (f.runs || []).forEach((r, g) => { if (r.length > 1) { const k = f.dirs.findIndex((e) => e.j === r[0]); m.push(mark.text("r" + g, PX + 178, 90 + k * 30 + g * 6, `×${r.length}`, { size: 14, cls: "strong" })); } });
      }
      return m;
    },
  };

  // ---------- 3. NZD i heš mapa ----------
  const hashed = {
    id: "nzd_mapa", tab: "3. NZD + HashMap", name: "Skraćen smer u HashMap", file: "slope_hash", title: "Iz svakog sidra: skrati smer sa NZD i prebroj ga u mapi", height: 360,
    time: "O(n² log C)", space: "O(n)",
    lead: "Smer ka svakoj kasnijoj tački se svede na kanonski oblik: podeli se najvećim zajedničkim deliocem, a znak se dogovori. Isti oblik znači istu pravu kroz sidro, pa ga broji <code>HashMap</code>.",
    pro: "Svaki smer se obradi jednom, bez uređivanja; uobičajeno rešenje", con: "NZD i dva deljenja po paru; u merenju oko dva puta sporije od uređivanja",
    why: [["Prednost", "Mapa broji sve prave kroz sidro u jednom prolazu."], ["Mana", "Kanonski oblik košta: NZD je O(log C) koraka, a deljenje je najsporija celobrojna operacija."]],
    article: [
      ["Ideja", `
        <p>Pravu kroz sidro određuje smer, ali jedan smer ima mnogo zapisa: (2, 1), (4, 2), (−6, −3). Da bi mapa mogla da ih broji, svaki se svede na <b>kanonski oblik</b>, jedan dogovoren zapis zajednički za sve:</p>
        <ul><li>oba broja se podele njihovim NZD, pa je par najmanji mogući: (4, 2) → (2, 1);</li>
        <li>znak se dogovori: x pozitivan, a kod uspravne prave (x = 0) y pozitivan: (−2, −1) → (2, 1).</li></ul>
        <p>Posle toga je ista prava isti ključ, i mapa samo broji.</p>`],
      ["Zašto je tačno", `
        <p>Dva smera su na istoj pravoj kroz sidro tačno kad je jedan umnožak drugog, i kada je taj činilac možda negativan. Deljenje sa NZD uklanja pozitivan činilac, a dogovor o znaku negativan, pa ostaje isti par. Različite prave daju različite skraćene parove, jer skraćen par jednoznačno određuje nagib. Najveći brojač plus sidro je najbolja prava kroz sidro.</p>`],
      ["NZD bez deljenja", `
        <p>Euklidov algoritam deli: nzd(a, b) = nzd(b, a mod b). Ovde je upotrebljen binarni (Steinov) postupak: zajednički činioci 2 se izdvoje sa <code>trailing_zeros</code>, a dalje samo oduzima i pomera bitove. Oba su O(log C) koraka, ali je korak bez deljenja jeftiniji.</p>
        <p>Uz to mapa koristi prost heš (množenje jednim neparnim brojem) umesto podrazumevanog SipHash-a, a smer je spakovan u jedan <code>u64</code>. Ključevi dolaze iz same funkcije, pa zaštita od namerno loših ključeva ovde ne treba.</p>`],
      ["Zamke", `
        <ul><li><b>Uspravna i vodoravna prava.</b> (0, 5) se skraćuje na (0, 1), jer je nzd(0, 5) = 5. NZD sa nulom nije greška, ali nzd(0, 0) bi bio nula; to ne može da se desi, jer su tačke različite.</li>
        <li><b>Znak posle deljenja.</b> Deljenje čuva znak, pa redosled koraka nije bitan; bitno je da se znak dogovori uvek.</li>
        <li><b><code>f64</code> nagib umesto para.</b> Radi za ove koordinate, ali <code>-0.0</code> i <code>0.0</code> su dva različita ključa, a uspravna prava daje beskonačno.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n² log C)</b>, gde je C najveća razlika koordinata: n²/2 parova, za svaki NZD od O(log C) koraka i pretraga mape u proseku O(1). <b>Memorija, O(n)</b> za mapu jednog sidra.</p>`],
      ["Gde se gubi vreme", `
        <p>Po paru se radi NZD sa nepredvidivim brojem koraka (svaki korak je grananje koje procesor ne ume da pogodi), dva deljenja i heširanje. Uređivanje smerova umesto toga radi nekoliko množenja po poređenju, nad malim nizom koji je ceo u kešu procesora. Zato je, iako na papiru deluje bolje, u merenju sporije.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>unsigned_abs</code> daje apsolutnu vrednost kao <code>u32</code>, bez prelivanja i za <code>i32::MIN</code>.</li>
        <li><code>count.entry(key).or_insert(0)</code> vraća <code>&amp;mut usize</code>, pa se brojač poveća i odmah pročita, uz jednu pretragu mape.</li>
        <li><code>Mix</code> i <code>gcd</code> su definisani unutar funkcije, pa „Kopiraj za LeetCode“ prenosi sve.</li></ul>`],
    ],
    frames({ points }) {
      const n = points.length, f = [{ best: Math.min(n, 1), map: [], hl: ["let mut best = n.min(1)"], say: "Za svako sidro mapa broji koliko kasnijih tačaka ima u svakom skraćenom smeru." }];
      let best = Math.min(n, 1), first = true;
      for (let i = 0; i < n; i++) {
        if (best >= n - i) { f.push({ i, best, map: [], stop: true, hl: ["if best >= n - i"], say: `Sidro ${i} vidi još samo ${n - i - 1} ${n - i - 1 === 1 ? "tačku" : "tačaka"}, pa ne može da nađe pravu sa više od ${n - i}. Najbolje je već ${best}, i ostala sidra se preskaču.` }); break; }
        let map = [];
        f.push({ i, best, map, hl: ["count.clear()"], say: `Sidro ${i}, ${pt(points[i])}. Mapa se prazni: brojači važe samo za prave kroz ovo sidro.` });
        for (let j = i + 1; j < n; j++) {
          const raw = sub(points[i], points[j]), g = gcd(Math.abs(raw[0]), Math.abs(raw[1])), red = [raw[0] / g, raw[1] / g], key = sign(red), flip = key !== red;
          const name = vec(key), old = map.find((e) => e.name === name);
          map = old ? map.map((e) => (e === old ? { ...e, c: e.c + 1, js: [...e.js, j] } : e)) : [...map, { name, c: 1, js: [j] }];
          const e = map.find((q) => q.name === name), better = e.c + 1 > best;
          best = Math.max(best, e.c + 1);
          const steps = `<code>${vec(raw)}</code>${g > 1 ? `, nzd ${g} → <code>${vec(red)}</code>` : ""}${flip ? `, okrenut → <code>${name}</code>` : ""}`;
          f.push({ i, j, best, map, key: name, better, hl: flip ? ["let g = gcd(", "(dx, dy) = (-dx, -dy)", "let c = count.entry(key)"] : ["let g = gcd(", "let c = count.entry(key)"], say: first ? `Smer ka tački ${j} je ${steps}. ${g > 1 ? "Deljenje sa NZD daje najkraći celobrojni smer. " : "NZD je 1, pa je smer već najkraći. "}${flip ? "Negativan x se okreće, jer suprotan smer leži na istoj pravoj. " : ""}Brojač za ${name} je sada ${e.c}.` : `Ka tački ${j}: ${steps}. Brojač ${name} = ${e.c}${e.c > 1 ? `, prava kroz sidro i tačke ${e.js.join(", ")}` : ""}.${better ? ` Novo najbolje: ${best}.` : ""}` });
          first = false;
        }
      }
      f.push({ best, map: [], answer: best, hl: ["best as i32"], say: `Gotovo: odgovor je ${best}. Svaki par je obrađen jednom, ali je za svaki računat NZD i dva deljenja.` });
      return f;
    },
    draw(f, { points }) {
      const at = view(points), A = (i) => at(points[i]), m = [];
      const cur = f.map.find((e) => e.name === f.key), on = cur ? cur.js : [];
      if (f.j != null) {
        if (on.length > 1) m.push(line("ln", A, f.i, f.j, { state: f.better ? "found" : "compare" }));
        const a = A(f.i), b = A(f.j), len = Math.hypot(b.x - a.x, b.y - a.y);
        m.push(mark.link("v", a.x, a.y, b.x - ((b.x - a.x) * 14) / len, b.y - ((b.y - a.y) * 14) / len, { arrow: true, state: "active" }));
      }
      m.push(...dots(points, at, (k) => (k === f.i ? "active" : k === f.j ? "compare" : on.includes(k) ? "found" : f.i != null && k < f.i ? "dim" : "idle")));
      m.push(counter(`najbolje: ${f.best}`, 336));
      if (f.i != null && !f.stop) {
        m.push(mark.text("ml", PX, 60, `count: smer → broj tačaka, sidro ${f.i}`, { cls: "label", size: 14 }));
        f.map.forEach((e, k) => m.push(mark.cell("m" + e.name, PX, 72 + k * 32, 168, 28, `${e.name} → ${e.c}`, { size: 14, state: e.name === f.key ? (f.better ? "found" : "active") : "idle" })));
      }
      return m;
    },
  };

  LC.start({
    number: 149, title: "Max Points on a Line", difficulty: "Teško", url: "https://leetcode.com/problems/max-points-on-a-line/",
    meta: {
      date: "2026-12-17",
      card: "grupisanje",
      summary: "Najveći broj tačaka u ravni koje leže na jednoj pravoj.",
      topics: ["Hash table", "Math"],
      techniques: ["Brute force", "Canonical form", "Cross product", "Greatest common divisor", "Sorting"],
      structures: ["HashMap", "Vec"],
      rust: ["entry", "Hasher and BuildHasherDefault", "Ordering", "trailing_zeros and count_ones", "unsigned_abs"],
    },
    input: {
      fields: [{ id: "points", label: "points", size: 46 }],
      presets: [
        { label: "LeetCode 2", values: { points: "[[1,1],[3,2],[5,3],[4,1],[2,3],[1,4]]" } },
        { label: "LeetCode 1", values: { points: "[[1,1],[2,2],[3,3]]" } },
        { label: "Uspravna i vodoravna", values: { points: "[[2,0],[2,3],[2,-2],[0,0],[4,0],[-1,0],[1,4]]" } },
        { label: "Skraćivanje i znak", values: { points: "[[0,0],[4,2],[2,1],[-2,-1],[1,3],[3,-1]]" } },
        { label: "Jedna tačka", values: { points: "[[3,-2]]" } },
      ],
      parse({ points }) {
        const nums = points.replace(/−/g, "-").match(/-?\d+/g) || [];
        if (/[^\d\s,[\]-]/.test(points.replace(/−/g, "-"))) throw new Error("points: oblik je [[x,y],[x,y],...].");
        if (nums.length % 2) throw new Error("points: svaka tačka ima dve koordinate.");
        const list = [];
        for (let k = 0; k < nums.length; k += 2) list.push([+nums[k], +nums[k + 1]]);
        if (!list.length || list.length > 8) throw new Error("points: za prikaz od 1 do 8 tačaka.");
        if (list.some((p) => p.some((v) => Math.abs(v) > 9))) throw new Error("points: za prikaz koordinate od −9 do 9.");
        if (new Set(list.map(String)).size !== list.length) throw new Error("points: tačke moraju da budu različite.");
        return { points: list };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 8), r = 2 + Math.floor(rnd() * 3), seen = new Set(), points = [];
        while (points.length < n) { const p = [Math.floor(rnd() * (2 * r + 1)) - r, Math.floor(rnd() * (2 * r + 1)) - r]; if (!seen.has(String(p))) { seen.add(String(p)); points.push(p); } }
        return { points };
      },
      /** Nezavisno od scena: gruba sila nad svim parovima. */
      valid: ({ points }, ans) => ans === Math.max(1, bestLine(points).length),
    },
    scenes: [task, brute, sorted, hashed],
    compare: {
      nLabel: "broj tačaka",
      layouts: [["random", "nasumične tačke"], ["lines", "tačke na pet pravih"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Koordinate su do 10<sup>4</sup>, kao u zadatku; svaki poziv dobija drugi od osam ulaza iste veličine, a kopiranje ulaza se ne meri. Zadatak dozvoljava najviše 300 tačaka; red sa 1.000 pokazuje kako vreme raste, a gruba sila se tu ne meri.",
      verdictTitle: "Izabrano: uređivanje smerova po uglu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ms = (v) => num(Math.round(v / 1e4) / 100);
        const r = at("random", 300), l = at("lines", 300), s = at("random", 3);
        const loses = ["random", "lines"].flatMap((k) => bench[k].flatMap((q) => { const o = Math.min(q.brute_force ?? Infinity, q.slope_hash); return o < q.slope_sort * 0.97 ? [`${k === "random" ? "nasumično" : "pet pravih"}, n = ${q.n} (${Math.round((1 - o / q.slope_sort) * 100)} %)`] : []; }));
        return `<p>Složenost O(n² log n) nije gora od heš rešenja, jer različitih tačaka u kvadratu stranice 2C + 1 ima najviše (2C + 1)², pa je log n najviše oko 2 log C. A u merenju je najbrže: za 300 nasumičnih tačaka ${ms(r.slope_sort)} ms.</p>
        <ul><li><b>Zašto ne gruba sila:</b> O(n³); za 300 tačaka ${x(r.brute_force, r.slope_sort)} puta sporija (${ms(r.brute_force)} ms). Za tri tačke je ipak ${s.brute_force <= s.slope_sort ? "najbrža" : "skoro jednako brza"}: ${num(Math.round(s.brute_force))} prema ${num(Math.round(s.slope_sort))} ns.</li>
        <li><b>Zašto ne NZD i HashMap:</b> uobičajeno rešenje, ali po paru radi NZD i dva deljenja. Za 300 tačaka ${x(r.slope_hash, r.slope_sort)} puta sporije nasumično, a ${x(l.slope_hash, l.slope_sort)} puta kad su tačke na pet pravih, i to sa brzim hešom i NZD bez deljenja.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na: ${loses.join("; ")}.` : "ni na jednom merenom ulazu nije sporije od drugih za više od 3 %."} Mana mu je zamka sa poluravni: bez okretanja smerova poređenje nije poredak.</li></ul>`;
      },
      article: [
        ["Šta deli rešenja", `
          <p>Sva tri koriste isto pitanje, „da li su tri tačke na istoj pravoj“. Gruba sila ga postavlja za svaku trojku. Druga dva fiksiraju sidro i pitaju samo „da li su dva smera ista“, pa iz sidra vide sve prave odjednom. Razlikuju se po tome kako jednake smerove dovode jedan do drugog: uređivanjem, ili kanonskim ključem u mapi.</p>`],
        ["Zašto na papiru deluje obrnuto", `
          <p>Često se piše da je heš rešenje O(n²), a uređivanje O(n² log n). Ali kanonski ključ traži NZD, a NZD nije O(1) nego O(log C). Kad se to uračuna, i kad se zna da n ne može da bude veće od broja celobrojnih tačaka u kvadratu, uređivanje nije sporije ni na papiru. A u merenju jasno pobeđuje: množenje i poređenje nad malim nizom je jeftinije od NZD, deljenja i heširanja.</p>`],
        ["Kada je drugačije bolje", `
          <ul><li><b>Treba spisak tačaka po pravoj, a ne samo broj:</b> mapa smer → spisak tačaka, isti kanonski ključ.</li>
          <li><b>Koordinate nisu celi brojevi:</b> nijedno od ovih ne važi direktno; jednakost u <code>f64</code> traži toleranciju, a tolerancija nije prelazna.</li>
          <li><b>Mnogo tačaka (milioni):</b> ni O(n²) ne prolazi; tada se koriste nasumični parovi (RANSAC) ili Houghova transformacija, koje daju približan odgovor.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Nagib kao <code>f64</code> u mapi.</b> Isto kao rešenje sa mapom, sa drugačijim ključem. Za ove koordinate preciznost je dovoljna, ali traži posebne slučajeve za −0.0 i za uspravnu pravu, a <code>f64</code> nije ni <code>Hash</code> ni <code>Eq</code>, pa se hešira <code>to_bits</code>.</li>
          <li><b>Uređivanje po <code>atan2</code>.</b> Isto kao izabrano, samo sa izračunatim uglom: sporije, i opet sa zaokruživanjem.</li>
          <li><b>Globalna mapa pravih (a, b, c).</b> Svaka prava zapisana kanonski kao ax + by = c i brojanje parova po pravoj. Isti kanonski oblik, ali sa tri broja i NZD od tri; nema prednosti nad sidrom.</li>
          <li><b>Euklidov NZD i SipHash.</b> Prva verzija rešenja sa mapom; u probnom merenju oko 1,8 puta sporija od verzije sa binarnim NZD i prostim hešom, pa je zamenjena.</li></ul>`],
      ],
    },
  });
})();
