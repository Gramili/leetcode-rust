// Largest Rectangle in Histogram: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const STEP = 52, BASE = 214, TOP = 160, H = 330;
  const left = (i, n) => (W - n * STEP) / 2 + 16 + i * STEP;
  const mid = (i, n) => left(i, n) + STEP / 2;
  const code = (v) => `<code>${v}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const bars = (n) => `${n} ${plural(n, "stub", "stuba", "stubova")}`;

  // ---------- zajedničko ----------
  /** Najveći pravougaonik, nezavisno od scena: za svaku visinu najduži neprekidan deo koji je dostiže. */
  function largest(h) {
    let best = { area: 0, from: 0, to: 0, height: 0 };
    for (const v of new Set(h)) for (let i = 0; i < h.length;) {
      if (h[i] < v) { i++; continue; }
      let j = i;
      while (j < h.length && h[j] >= v) j++;
      if (v * (j - i) > best.area) best = { area: v * (j - i), from: i, to: j, height: v };
      i = j;
    }
    return best;
  }
  const unit = (h) => TOP / Math.max(...h, 1);
  const counter = (t) => mark.text("count", 160, 28, t, { cls: "label", size: 15 });
  const right = (t) => mark.text("best", W - 160, 28, t, { anchor: "end", cls: "strong", size: 16 });
  const formula = (t, y = 292) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Stubovi tesno jedan uz drugi; ispod je visina, pa mesto. */
  function histogram(h, look = () => "idle") {
    const n = h.length, u = unit(h), out = [mark.text("lh", left(0, n) - 8, BASE + 20, "heights", { anchor: "end", cls: "label", size: 14 }), mark.text("li", left(0, n) - 8, BASE + 39, "mesto", { anchor: "end", cls: "label", size: 14 })];
    h.forEach((v, i) => {
      const px = Math.max(3, v * u), state = look(i);
      out.push(mark.cell("b" + i, left(i, n), BASE - px, STEP, px, "", { state }));
      out.push(mark.text("h" + i, mid(i, n), BASE + 21, v, { anchor: "middle", cls: "strong", size: 17 }));
      out.push(mark.text("i" + i, mid(i, n), BASE + 39, i, { anchor: "middle", cls: "label", size: 13 }));
    });
    return out;
  }
  /** Pravougaonik preko stubova from..to (bez to), sa površinom u sredini. */
  const rect = (h, r, state, key = "rect") => (r && r.height > 0 ? [mark.cell(key, left(r.from, h.length), BASE - r.height * unit(h), (r.to - r.from) * STEP, r.height * unit(h), r.height * (r.to - r.from), { state, size: 18 })] : []);
  const times = (r) => `${r.height} · ${r.to - r.from} = ${r.height * (r.to - r.from)}`;
  const span = (r) => (r.to - r.from === 1 ? `mesto ${r.from}` : `mesta ${r.from}–${r.to - 1}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: H,
    lead: "Date su visine stubova širine 1, jedan do drugog. Nađi površinu najvećeg pravougaonika koji ceo staje unutar stubova.",
    frames({ h }) {
      const f = [], best = largest(h), top = Math.max(...h), at = h.indexOf(top);
      f.push({ say: `Stubova ima ${h.length}. Stoje tesno jedan uz drugi, pa zajedno čine jednu izlomljenu površ. Pravougaonik stoji na tlu i ne sme nigde da izviri iznad stubova.` });
      if (!top) { f.push({ answer: 0, say: "Svi stubovi su visine 0, pa nema nijednog pravougaonika. Odgovor je 0." }); return f; }
      const tall = { from: at, to: at + 1, height: top }, flat = { from: 0, to: h.length, height: Math.min(...h) };
      f.push({ r: tall, text: times(tall), say: `Prva pomisao: uzmi najviši stub. Na mestu ${at} to daje ${code(top)}. Visok je, ali uzan.` });
      if (flat.height) f.push({ r: flat, text: times(flat), say: `Druga krajnost: uzmi svu širinu. Visinu tada određuje najniži stub, ${flat.height}, pa površina iznosi ${code(flat.height * h.length)}.` });
      else f.push({ say: "Druga krajnost, sva širina, ovde ne daje ništa: među stubovima postoji jedan visine 0, i kroz njega pravougaonik ne može da prođe." });
      f.push({ r: best, good: true, answer: best.area, text: times(best), say: `Najbolje je ${best.area === top ? "ovde baš to" : "nešto između"}: ${span(best)}, visina ${best.height}. Odgovor je ${code(best.area)}. Visina pravougaonika je uvek visina <b>najnižeg</b> stuba koji on pokriva.` });
      return f;
    },
    draw: (f, { h }) => [counter(`stubova: ${h.length}`), ...histogram(h), ...rect(h, f.r, f.good ? "found" : "active"), ...formula(f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli red zgrada iste širine, bez razmaka između njih. Na zajedničku fasadu treba nalepiti jedan pravougaoni plakat. Plakat stoji na tlu, može da pređe preko više zgrada, ali nigde ne sme da viri iznad krova. Pita se koliko najviše može da bude velik.</p>
        <p>Ovakav crtež zove se ${concept("histogram", "histogram")}.</p>`],
      ["Najniži stub određuje sve", `
        <p>Kad se izaberu prvi i poslednji stub, širina je poznata, a visina ne može da bude veća od najnižeg stuba između njih. Zato je</p>
        <pre>površina = (broj stubova) · (najniži među njima)</pre>
        <p>Iz toga sledi pitanje koje stoji iza brzih rešenja. Umesto „koja dva kraja?“ pita se: <b>ako je baš ovaj stub najniži, koliko daleko se može levo i desno?</b> Krajeva ima oko n²/2 parova, a stubova samo n.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Stubova ima od 1 do 100.000.</b> Za toliki niz je O(n²) oko pet milijardi koraka, što je previše.</li>
        <li><b>Visine su od 0 do 10.000.</b> Stub visine 0 je prekid: pravougaonik ne može preko njega.</li>
        <li><b>Najveći mogući odgovor je milijarda</b>, 100.000 · 10.000, i staje u <code>i32</code>.</li></ul>`],
      ["Po čemu se razlikuje od zadataka sa vodom", `
        <p>U zadatku <a href="../leetcode_0011_container_with_most_water/index.html">Container With Most Water</a> važne su samo dve krajnje linije, a ono između ne smeta. Ovde smeta svaki niži stub između. Zato tamošnji trik, pomeranje kraćeg kraja, ovde ne radi.</p>
        <p>Zadatak <a href="../leetcode_0042_trapping_rain_water/index.html">Trapping Rain Water</a> traži prvi <b>viši</b> stub, a ovaj prvi <b>niži</b>. Sredstvo je isto, samo je znak poređenja obrnut.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Stub se proširi samo udesno.</b> U početnom primeru najveći pravougaonik ima visinu 3, a počinje levo od prvog stuba visine 3, preko viših stubova.</li>
        <li><b>Zaboravi se kraj niza.</b> Visine koje nikad nisu dočekale niži stub ostaju neobrađene. Niz <code>[1, 2, 3]</code> ceo prođe, a da se ništa ne izračuna.</li>
        <li><b>Jednaki stubovi.</b> Lako se dobije pola širine, ili petlja koja na jednakima stane prerano.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svaki početak, pa svaki kraj desno od njega", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Izabere se levi kraj, a desni se pomera stub po stub. Najniži stub između njih se usput dopunjava jednim poređenjem.",
    pro: "Nema niza sa strane, i kratko je; za desetak stubova i brzo", con: "Za 100.000 stubova oko pet milijardi koraka",
    why: [["Prednost", "Proverava doslovno svaki pravougaonik, pa je dobra kontrola ostalima."], ["Mana", "Od susednog početka ne nauči ništa."]],
    frames({ h }) {
      const n = h.length, f = []; let best = { area: 0 }, seen = 0;
      f.push({ best: 0, seen, hl: ["let mut best = 0;"], say: "Svaki pravougaonik ima prvi i poslednji stub. Redom se bira prvi, pa se za njega probaju svi poslednji." });
      for (let from = 0; from < n; from++) {
        let low = h[from], mine = { area: -1 };
        for (let to = from; to < n; to++) { low = Math.min(low, h[to]); seen++; const area = low * (to - from + 1); if (area > mine.area) mine = { area, from, to: to + 1, height: low }; }
        const up = mine.area > best.area; if (up) best = mine;
        f.push({ from, r: mine, best: best.area, seen, up, text: times(mine), hl: ["best = best.max(lowest * width);"],
          say: `Početak na mestu ${from}, krajeva ima ${n - from}. ${from === 0 ? `Dok se kraj pomera, visina može samo da pada: od ${h[0]} do ${low}. ` : ""}Najbolji odavde ${mine.height ? `pokriva ${span(mine)}, sa visinom ${mine.height}: ${code(mine.area)}` : "je 0, jer je prvi stub visine 0"}. ${up ? "To je novi najbolji." : `Najbolji ostaje ${best.area}.`}` });
      }
      f.push({ r: best.area ? best : null, best: best.area, seen, done: true, answer: best.area, text: best.area ? times(best) : "", hl: ["for from in 0..heights.len()"], say: `Svi počeci su probani. Odgovor je ${code(best.area)}, posle ${seen} izračunatih površina za ${bars(n)}. Dvostruko duži niz bi ih tražio oko četiri puta više.` });
      return f;
    },
    draw: (f, { h }) => [counter(`izračunato površina: ${f.seen}`), right(`best: ${f.best}`), ...histogram(h, (i) => (i === f.from ? "compare" : f.from != null && i < f.from ? "seen" : "idle")), ...rect(h, f.r, f.done || f.up ? "found" : "active"), ...formula(f.text)],
    article: [
      ["Ideja", `
        <p>Pravougaonik je određen prvim i poslednjim stubom koji pokriva. Dve petlje obiđu sve takve parove. Najniži stub između krajeva se ne traži svaki put iznova: kad se doda jedan stub, novi najniži je manji od dva broja, dotadašnjeg najnižeg i novog stuba.</p>`],
      ["Zašto je tačno", `
        <p>Za svaki par krajeva se izračuna najveći pravougaonik koji ih poštuje. Pošto su isprobani svi parovi, među njima je i najbolji. Nema nikakve pretpostavke koja bi mogla da zakaže, i zato ovakvo rešenje služi da se druga provere.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Parova krajeva ima n(n + 1)/2. Za 1.000 stubova je to pola miliona, a za 100.000 oko pet milijardi.</p>
        <p><b>Memorija, O(1).</b> Pamte se samo najbolja površina i najniži stub.</p>
        <p>Bez usputnog najnižeg bila bi potrebna i treća petlja, i vreme O(n³).</p>`],
      ["Šta se ovde baca", `
        <p>Kad najniži stub padne na neku visinu, svi sledeći pravougaonici su te visine ili niži. A sledeći početak sve to otkriva ponovo. Za visinu nekog stuba je zapravo važno samo jedno: gde je prvi niži levo, i gde prvi niži desno. Na to se oslanjaju poslednja dva rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(1..).zip(&amp;heights[from..])</code> spaja širinu i stub. Raspon <code>1..</code> nema kraja, ali ${concept("zip", "zip")} staje kad nestane stubova. Ovako širina ne mora da se računa iz dva mesta.</li>
        <li>Pošto se <code>width</code> množi sa <code>i32</code>, i sam je <code>i32</code>. Prevodilac to zaključi, pa pretvaranja nema.</li></ul>`],
      ["Može li ranije da stane", `
        <p>Unutrašnja petlja može da stane čim najniži padne na 0, ili kad ni cela preostala širina ne bi dostigla najbolji rezultat. To pomaže na nekim ulazima, ali ne i na nizu jednakih stubova. Najgori slučaj ostaje O(n²).</p>`],
    ],
  };

  // ---------- 2. podeli pa vladaj ----------
  const divide = {
    id: "podeli", tab: "2. Podeli pa vladaj", name: "Podeli pa vladaj", file: "divide_conquer", title: "Kroz srednji stub, ili ceo sa jedne strane", height: H,
    time: "O(n log n)", space: "O(log n)",
    lead: "Najbolji pravougaonik ili sadrži srednji stub, ili je ceo levo od njega, ili ceo desno. Prvi slučaj se reši širenjem iz sredine, a druga dva rekurzijom.",
    pro: "Bez ijednog niza sa strane, a ni u najgorem slučaju nije kvadratno", con: "Svaki stub se čita u više nivoa rekurzije",
    why: [["Prednost", "Delovi su nezavisni, pa mogu da se računaju i uporedo."], ["Zamka", "Širi se ka <b>višem</b> susedu. Ako se ide ka nižem, neki pravougaonici se preskoče."]],
    frames({ h }) {
      const n = h.length, f = []; let best = { area: 0 };
      const solve = (a, b, depth) => {
        if (a === b) return;
        const m = a + Math.floor((b - a) / 2); let from = m, to = m + 1, low = h[m], mine = { area: low, from, to, height: low };
        const base = { a, b, m, depth };
        f.push({ ...base, r: { from, to, height: low }, best: best.area, hl: ["let middle = heights.len() / 2;"], say: `${depth === 0 ? "Ceo niz." : `Isečak koji pokriva ${span({ from: a, to: b })}, dubina ${depth}.`} Srednji stub je na mestu ${m}, visine ${h[m]}. ${depth === 0 ? "Traži se najveći pravougaonik koji ga sadrži, pa se od njega širi po jedan stub." : b - a === 1 ? "Drugih stubova nema." : "Širi se od njega."}` });
        while (from > a || to < b) {
          const l = from > a ? h[from - 1] : null, r = to < b ? h[to] : null, goLeft = r == null || (l != null && l > r), add = goLeft ? l : r, was = low;
          if (goLeft) from--; else to++;
          low = Math.min(low, add);
          const now = { from, to, height: low, area: low * (to - from) }, up = now.area > mine.area; if (up) mine = now;
          if (depth === 0 || (from === a && to === b)) f.push({ ...base, r: now, added: goLeft ? from : to - 1, best: Math.max(best.area, mine.area), text: times(now), hl: [goLeft ? "from -= 1;" : "to += 1;"],
            say: depth === 0 ? `${l == null || r == null ? "Ostala je samo jedna strana" : l === r ? `Susedi su jednaki, ${l}, pa se uzima desni` : `Susedi su ${l} i ${r}, uzima se viši`}: mesto ${goLeft ? from : to - 1}. Visina ${low < was ? `pada sa ${was} na ${low}` : `ostaje ${low}`}, površina je ${code(now.area)}.` : `Posle širenja do ivica isečka najbolji kroz mesto ${m} je ${code(mine.area)}: ${mine.height ? `${span(mine)}, visina ${mine.height}` : "visina je 0"}.` });
        }
        if (mine.area > best.area) best = mine;
        solve(a, m, depth + 1); solve(m + 1, b, depth + 1);
      };
      solve(0, n, 0);
      f.push({ r: best.area ? best : null, done: true, best: best.area, answer: best.area, text: best.area ? times(best) : "", hl: ["best.max(left).max(right)"], say: `Svaki stub je jednom bio srednji. Najveći od svih rezultata je ${code(best.area)}.` });
      return f;
    },
    draw: (f, { h }) => [counter(f.done ? "gotovo" : `dubina ${f.depth}`), right(`best: ${f.best}`), ...histogram(h, (i) => (f.done ? "idle" : i < f.a || i >= f.b ? "dim" : i === f.m ? "compare" : "idle")), ...rect(h, f.r, f.done ? "found" : "active"),
      ...(f.done ? [] : [mark.pointer("middle", mid(f.m, h.length), BASE + 48, "middle", { state: "compare" })]), ...formula(f.text, 318)],
    article: [
      ["Ideja", `
        <p>Uzmi srednji stub. Svaki pravougaonik ga ili sadrži, ili je ceo levo, ili ceo desno. Levi i desni slučaj su isti ovaj zadatak, samo na upola kraćem nizu. To je obrazac ${concept("podeli-pa-vladaj", "podeli pa vladaj")}. Ostaje samo prvi slučaj, i on mora da se reši u jednom prolazu kroz isečak.</p>`],
      ["Zašto je dovoljno ići ka višem susedu", `
        <p>Kreće se od srednjeg stuba i dodaje po jedan, uvek viši od dva suseda. Pitanje je da li se tako može promašiti najbolji.</p>
        <p>Neka najbolji pravougaonik kroz sredinu ima visinu H i krajeve L i R. Svi stubovi između L i R su visoki bar H. Posmatraj trenutak kad širenje prvi put doda stub izvan tog opsega. Do tada su svi dodati stubovi unutra, dakle bar H. Ako unutra još ima nedodatih, sused sa te strane je bar H, a onaj spolja je niži od H, jer bi se inače najbolji mogao proširiti. Viši je unutrašnji, pa bi on bio izabran. Znači da se prvi spoljni stub dodaje tek kad je ceo opseg L–R pokriven. U tom trenutku je izračunata baš njegova površina.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Na svakoj dubini rekurzije svi isečci zajedno imaju najviše n stubova, a dubina je oko log₂ n. Za 100.000 stubova to je 17 nivoa, i oko 1,7 miliona koraka.</p>
        <p><b>Memorija, O(log n).</b> Samo pozivi koji čekaju.</p>`],
      ["Zašto sredina, a ne najniži stub", `
        <p>Poznatija verzija deli niz na mestu <b>najnižeg</b> stuba. Preko cele širine tada ide pravougaonik njegove visine, a levo i desno se nastavlja isto. Dokaz je jednostavniji, ali najniži može da bude na kraju. Kod uređenog niza se tako odseče samo po jedan stub, i vreme postane O(n²), a rekurzija duboka n poziva. Sa sredinom su delovi uvek upola manji.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija prima ${concept("isecak", "isečak")} <code>&amp;[i32]</code>. Levi i desni deo su pogledi na isti niz, pa se ništa ne kopira.</li>
        <li><code>heights[..from].last()</code> i ${concept("get", "<code>heights.get(to)</code>")} vraćaju suseda samo ako postoji. ${concept("match", "<code>match</code>")} nad parom tada jasno razdvaja dva slučaja: oba suseda postoje, pa se porede, ili je ostala jedna strana.</li>
        <li><code>if</code> u Rustu vraća vrednost, pa grana u isto vreme pomeri kraj i vrati dodati stub.</li></ul>`],
      ["Kad ima smisla", `
        <p>Ovo rešenje nigde nije najbrže, ali ima jednu osobinu koju stek nema. Dve polovine se mogu računati na različitim jezgrima, jer ne zavise jedna od druge.</p>`],
    ],
  };

  // ---------- 3. najbliži niži ----------
  const nearest = {
    id: "najblizi", tab: "3. Najbliži niži", name: "Najbliži niži", file: "nearest_smaller", title: "Za svaki stub nađi dokle njegova visina može da ide", height: 410,
    time: "O(n)", space: "O(n)",
    lead: "Svaki stub redom bude najniži u svom pravougaoniku. Krajevi se nalaze skokovima: ono što je sused već prešao, ne prelazi se ponovo.",
    pro: "Odvaja pitanje „dokle“ od računa površine, pa se lako proverava", con: "Dva dodatna niza i dva prolaza",
    why: [["Prednost", "Na kraju se za svaki stub zna ceo opseg, a ne samo najbolji rezultat."], ["Ključ", "Skok preko suseda vodi na mesto koje je on već našao."]],
    frames({ h }) {
      const n = h.length, f = [], L = [], R = Array(n).fill(null); let best = { area: 0 }, jumps = 0;
      f.push({ L: [], R: [...R], best: 0, hl: ["let mut left = vec![0; n];"], say: `Za svaki stub se traže dva mesta. ${code("left")} kaže odakle njegova visina može da počne, a ${code("right")} je prvo mesto desno na kom više ne staje.` });
      for (let i = 0; i < n; i++) {
        let from = i; const path = [];
        while (from > 0 && h[from - 1] >= h[i]) { path.push([from - 1, L[from - 1]]); from = L[from - 1]; jumps++; }
        L.push(from);
        f.push({ i, side: "L", L: [...L], R: [...R], best: 0, stop: from - 1, path, r: { from, to: i + 1, height: h[i] }, hl: [path.length ? "from = left[from - 1];" : "left[i] = from;"],
          say: path.length ? `Stub ${i}, visine ${h[i]}. ${path.map(([a, b], k) => `${k ? "Odmah pre njega je mesto" : "Levi sused je mesto"} ${a}, visine ${h[a]}. Nije niže, pa se skače na njegov početak, ${b}.`).join(" ")} ${from ? `Na mestu ${from - 1} je ${h[from - 1]}, niže od ${h[i]}, i tu se staje.` : "Dalje levo nema ničega."} ${code(`left = ${from}`)}.`
            : i === 0 ? `Stub 0 nema levog suseda, pa počinje od sebe.` : `Stub ${i}, visine ${h[i]}. Sused je ${h[i - 1]}, niži, pa se ulevo ne može. ${code(`left = ${from}`)}.` });
      }
      for (let i = n - 1; i >= 0; i--) {
        let to = i + 1; const path = [];
        while (to < n && h[to] >= h[i]) { path.push([to, R[to]]); to = R[to]; jumps++; }
        R[i] = to;
        const r = { from: L[i], to, height: h[i], area: h[i] * (to - L[i]) }, up = r.area > best.area; if (up) best = r;
        f.push({ i, side: "R", L, R: [...R], best: best.area, stop: to, path, r, up, text: `${h[i]} · (${to} − ${L[i]}) = ${r.area}`, hl: ["best = best.max(heights[i] * (to - left[i]) as i32);"],
          say: `${i === n - 1 ? "Isto zdesna, i odmah se računa površina. " : ""}Stub ${i}, visine ${h[i]}: ${path.length ? `${path.length === 1 ? "jednim skokom" : `sa ${path.length} ${plural(path.length, "skokom", "skoka", "skokova")}`} se stiže do ${to === n ? "kraja" : `mesta ${to}, gde je ${h[to]}`}` : to === n ? "desno nema ničega" : `desni sused je niži, ${h[to]}`}. Pravougaonik pokriva ${span(r)}, površina ${code(r.area)}${up ? ", najbolja do sada" : ""}.` });
      }
      f.push({ L, R, done: true, r: best.area ? best : null, best: best.area, answer: best.area, text: best.area ? times(best) : "", hl: ["let mut best = 0;"], say: `Svaki stub je dobio svoj najširi pravougaonik, i najveći je ${code(best.area)}. Skokova je ukupno bilo ${jumps}.` });
      return f;
    },
    draw(f, { h }) {
      const n = h.length, m = [counter(f.done ? "gotovo" : f.side === "R" ? "zdesna: right i površina" : "sleva: left"), right(`best: ${f.best}`)];
      m.push(...histogram(h, (i) => (i === f.i ? "active" : f.path && i === f.stop ? "compare" : "idle")), ...rect(h, f.r, f.done || f.up ? "found" : "active"));
      for (const [key, y, list] of [["left", 280, f.L], ["right", 318, f.R]]) {
        m.push(mark.text("t" + key, left(0, n) - 8, y + 20, key, { anchor: "end", cls: "label", size: 14 }));
        const mine = f.side === (key === "left" ? "L" : "R");
        for (let i = 0; i < n; i++) m.push(mark.cell(key + i, left(i, n) + 3, y, STEP - 6, 30, list[i] ?? "", { size: 16, state: list[i] == null ? "ghost" : f.done ? "idle" : i === f.i ? "active" : mine && f.path.some(([a]) => a === i) ? "compare" : "idle" }));
      }
      return [...m, ...formula(f.text, 384)];
    },
    article: [
      ["Ideja", `
        <p>Visina najboljeg pravougaonika je visina nekog stuba, onog najnižeg u njemu. Zato je dovoljno za svaki stub izračunati jedan pravougaonik: onaj u kom je baš on najniži, i koji je što širi. Njega zaustavljaju prvi niži stub levo i prvi niži stub desno. Tehnika se zove ${concept("najblizi-manji", "najbliži manji")}.</p>`],
      ["Skok umesto koraka", `
        <p>Doslovno traženje bi išlo stub po stub, i za niz jednakih stubova bi opet bilo O(n²). Ali kad sused nije niži od mene, onda nisu ni svi koje je on prešao: oni su bar visoki koliko i on. Zato se odmah skače na njegov početak, i tek tamo se opet poredi.</p>
        <pre>heights   2  1  4  5  3
left      0  0  2  3  2     ← stub 3 skače preko 5, pa preko 4</pre>`],
      ["Zašto je ukupno O(n)", `
        <p>Jedan stub može da ima mnogo skokova, pa petlja u petlji opet izgleda opasno. Ali kad se mesto jednom preskoči, sledeći stubovi više nikad ne stanu na njega: skaču na početak onoga ko ga je preskočio. Svako mesto je zato odredište poređenja najviše dvaput: jednom kad zaustavi i jednom kad bude preskočeno. Skokova ima manje od n u svakom smeru.</p>
        <p>To je isti račun kao kod steka, samo što je stek ovde sakriven u nizu <code>left</code>.</p>`],
      ["Jednaki stubovi", `
        <p>Uslov je <code>&gt;=</code>, pa se jednaki preskaču. Svaki od jednakih stubova tako dobije isti, pun opseg. Ako se na jednoj strani napiše <code>&gt;</code>, a na drugoj <code>&gt;=</code>, rezultat je i dalje tačan, jer pun opseg nađe bar jedan od njih. Ako se na obe strane stane na jednakom, dobija se pogrešan odgovor za <code>[4, 4, 4]</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva prolaza, i u svakom manje od n skokova.</p>
        <p><b>Memorija, O(n).</b> Dva niza po jedan broj od 8 bajtova. Za 100.000 stubova to je 1,6 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>vec![n; n]</code>: prvi broj je vrednost, a drugi dužina. Ovde su slučajno isti.</li>
        <li>Petlje idu po mestima, a ne po vrednostima, jer se usput čitaju i pišu nizovi na mestima koja nisu i.</li>
        <li>Uslov <code>from &gt; 0</code> mora da stoji <b>pre</b> <code>heights[from - 1]</code>. Operator <code>&amp;&amp;</code> desnu stranu računa samo ako leva važi, pa oduzimanje ispod nule ne može da se desi.</li></ul>`],
    ],
  };

  // ---------- 4. stek ----------
  const stack = {
    id: "stek", tab: "4. Stek u jednom prolazu", name: "Stek u jednom prolazu", file: "one_pass", best: true, technique: ["Monotonic stack", "Nearest smaller element"], title: "Niži stub zatvara sve više od sebe", height: 430,
    time: "O(n)", space: "O(n)",
    lead: "Na steku su pravougaonici koji još mogu da rastu. Kad naiđe niži stub, viši od njega ne mogu dalje, pa im se računa površina. Novi stub nasleđuje njihov početak.",
    pro: "Jedan prolaz; stubovi mogu da stižu jedan po jedan", con: "Zašto se početak nasleđuje nije odmah očigledno",
    why: [["Zašto je izabrano", "Najbolja složenost, a od dva linearna rešenja je brže na svim izmerenim nizovima."], ["Ključ", "U trenutku skidanja se znaju oba kraja: početak piše na steku, a kraj je tekuće mesto."]],
    frames({ h }) {
      const n = h.length, f = [], st = []; let best = { area: 0 }, id = 0, inherited = false;
      const snap = (o) => f.push({ st: st.map((s) => ({ ...s })), best: best.area, ...o });
      snap({ hl: ["let mut open"], say: "Svaki zapis na steku je jedan otvoren pravougaonik: odakle počinje i koliko je visok. Dok stižu sve viši stubovi, nijedan ne mora da se zatvori." });
      [...h, 0].forEach((v, i) => {
        let start = i, closed = 0; const end = i === n;
        while (st.length && st.at(-1).h > v) {
          const s = st.pop(), r = { from: s.from, to: i, height: s.h, area: s.h * (i - s.from) }, up = r.area > best.area; if (up) best = r;
          start = s.from; closed++;
          snap({ i, r, up, gone: s, text: `${s.h} · (${i} − ${s.from}) = ${r.area}`, hl: ["best = best.max(height * (i - from) as i32);"],
            say: `${closed === 1 ? (end ? `Kraj niza. Zamišljen stub visine 0 je niži od svega, pa zatvara redom sve što je ostalo. ` : `Na mestu ${i} je ${v}, niže od vrha steka. `) : ""}Visina ${s.h} ne može dalje: počela je na mestu ${s.from}, a završava pre mesta ${i}. Površina je ${code(r.area)}${up ? ", najbolja do sada" : ""}.` });
        }
        st.push({ from: start, h: v, id: id++ });
        if (end) return;
        const first = closed && !inherited; if (closed) inherited = true;
        snap({ i, r: { from: start, to: i + 1, height: v }, push: true, hl: ["open.push((start, h));"],
          say: closed ? `Visina ${v} ide na stek, ali počinje od mesta ${code(start)}, a ne od ${i}. ${first ? "Svuda gde je bio zatvoreni, viši pravougaonik, staje i niži. Bez ovoga bi se izgubila širina ulevo, i to je najčešća greška." : "Početak je nasleđen od poslednjeg zatvorenog."}`
            : st.length > 1 && st.at(-2).h === v ? `Visina ${v} je ista kao na vrhu. Ništa se ne zatvara. Novi zapis počinje kasnije, pa će biti uži, ali onaj ispod njega i dalje čuva pravi početak.` : `Visina ${v} na mestu ${i}${i ? ` nije niža od vrha steka, pa ništa ne zatvara` : ""}. Otvara se nov pravougaonik koji počinje baš ovde.` });
      });
      snap({ done: true, r: best.area ? best : null, answer: best.area, text: best.area ? times(best) : "", hl: ["for (i, h) in heights.into_iter().chain([0]).enumerate()"], say: `Sve je zatvoreno, i na steku je samo zamišljeni stub. Odgovor je ${code(best.area)}. Svaki stub je jednom stavljen i najviše jednom skinut.` });
      return f;
    },
    draw(f, { h }) {
      const n = h.length, m = [counter(f.done ? "gotovo" : f.i === n ? "kraj niza, h = 0" : f.i == null ? "stubovi sleva nadesno" : `i = ${f.i}, h = ${h[f.i]}`), right(`best: ${f.best}`)];
      m.push(...histogram(h, (i) => (f.done || f.i == null ? "idle" : i === f.i ? "compare" : i > f.i ? "dim" : "seen")), ...rect(h, f.r, f.done || f.up ? "found" : "active"));
      // Stek počinje tamo gde se vidi i na telefonu, a kod dugih nizova se pomera ulevo da stane.
      const from = Math.max(16, Math.min(160, W - 8 - (n + 1) * 56));
      if (f.i != null && !f.done) m.push(mark.pointer("i", mid(Math.min(f.i, n - 1), n) + (f.i === n ? STEP : 0), BASE + 48, "i", { state: "compare" }));
      m.push(mark.text("ls", from, 312, "open: visina i početak (dno je levo)", { cls: "label", size: 14 }));
      const cell = (s, k, state) => mark.cell("s" + s.id, from + k * 56, 324, 48, 34, s.h, { size: 17, sub: `od ${s.from}`, state });
      f.st.forEach((s, k) => m.push(cell(s, k, f.done ? "dim" : f.push && k === f.st.length - 1 ? "active" : "idle")));
      if (f.gone) m.push(cell(f.gone, f.st.length, f.up ? "found" : "active"));
      return [...m, ...formula(f.text, 408)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje za svaki stub posebno traži levi i desni kraj. Ovde se oba saznaju u istom trenutku, bez traženja. Dok se ide sleva, pamte se visine koje bi još mogle da se nastave udesno. Kad stigne niži stub, sve visine veće od njega su gotove: desni kraj im je baš ovde.</p>
        <p>Pošto viši uvek odlaze prvi, visine na steku od dna ka vrhu ne opadaju. To je ${concept("monotoni-stek", "monotoni stek")}.</p>`],
      ["Zašto novi stub nasleđuje početak", `
        <p>Neka su na steku visine 4 i 5, i naiđe 3. Petica i četvorka se zatvaraju. Na njihovim mestima staje i pravougaonik visine 3, jer su ti stubovi viši. Zato trojka ne počinje tamo gde stoji, nego tamo gde je počela poslednja zatvorena visina.</p>
        <p>Ulevo od tog početka ne može: ispod je na steku visina koja nije viša od 3. Ako je niža, taj stub je prepreka. Ako je jednaka, onda baš taj zapis čuva još raniji početak, i njegov pravougaonik će biti širi.</p>`],
      ["Zamišljen stub na kraju", `
        <p>Visine koje nikad nisu dočekale niži stub ostale bi na steku neobrađene. U nizu koji samo raste to su sve. Umesto još jedne petlje posle prolaza, na kraj se doda stub visine 0. On je niži od svakog pravog i sve zatvori istim kodom. Ovakav lažni element zove se čuvar.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Unutrašnja petlja može u jednom krugu da zatvori mnogo zapisa, ali svaki zapis se stavi jednom i skine najviše jednom. Za 100.000 stubova je to najviše 200.000 operacija nad stekom.</p>
        <p><b>Memorija, O(n).</b> Kad visine stalno rastu, na steku su sve. Zapis ima 16 bajtova, pa je to oko 1,6 MB.</p>`],
      ["Drugi oblik istog", `
        <p>Često se na steku čuvaju samo mesta, a početak se čita iz zapisa ispod vrha: levi kraj skinutog je mesto odmah iza njega. Isti broj koraka, ali mora da se obradi i slučaj kad ispod nema ničega. Ovde početak piše u samom zapisu, pa posebnog slučaja nema.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chain", "<code>chain</code>")}<code>([0])</code> dodaje čuvara na kraj prolaza, a da se niz ne menja i ne kopira.</li>
        <li><code>while let Some(&amp;(from, height)) = open.last()</code> odmah razdvaja par. Znak <code>&amp;</code> u šablonu kopira brojeve iz reference, pa posle toga <code>open.pop()</code> sme da menja stek.</li>
        <li>${concept("with-capacity", "<code>with_capacity</code>")} zauzima mesto za najgori slučaj unapred. Bez toga stek raste iz nekoliko puta, što se oseti kod sasvim kratkih nizova.</li></ul>`],
    ],
  };

  const FILES = [["brute_force", "gruba sila"], ["divide_conquer", "podeli pa vladaj"], ["nearest_smaller", "najbliži niži"]];
  LC.start({
    number: 84, title: "Largest Rectangle in Histogram", difficulty: "Teško", url: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Najbliži manji ili veći, i najveći pravougaonik",
      summary: "Nađi površinu najvećeg pravougaonika koji staje unutar stubova.",
      topics: ["Array", "Histogram"],
      techniques: ["Brute force", "Divide and conquer", "Recursion", "Nearest smaller element", "Monotonic stack"],
      structures: ["Stack", "Vec"],
      rust: ["chain", "enumerate", "get", "Slice", "match", "push and pop", "rev", "while let", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "h", label: "heights", size: 30 }],
      presets: [
        { label: "Širi se i ulevo", values: { h: "2, 1, 4, 5, 3, 3, 2" } },
        { label: "LeetCode 1", values: { h: "2, 1, 5, 6, 2, 3" } },
        { label: "LeetCode 2", values: { h: "2, 4" } },
        { label: "Visine samo rastu", values: { h: "1, 2, 3, 4, 5, 6" } },
        { label: "Visine samo padaju", values: { h: "6, 5, 4, 3, 2, 1" } },
        { label: "Jednake visine", values: { h: "3, 3, 3, 1, 3, 3" } },
        { label: "Prekid u sredini", values: { h: "4, 5, 0, 3, 3, 4" } },
      ],
      parse(v) {
        const h = v.h.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`heights: „${t}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!h.length || h.length > 11) throw new Error("heights: za prikaz treba od 1 do 11 stubova.");
        if (h.some((x) => x > 20)) throw new Error("heights: za prikaz je najveća visina 20.");
        return { h };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 11), top = 1 + Math.floor(rnd() * 9);
        return { h: Array.from({ length: n }, () => Math.floor(rnd() * (top + 1))) };
      },
      valid: ({ h }, ans) => ans === largest(h).area,
    },
    scenes: [task, brute, divide, nearest, stack],
    compare: {
      nLabel: "broj stubova",
      race: [10, 100, 1000, 10000],
      layouts: [["random", "nasumične visine"], ["hill", "uzvišenje"], ["low", "mnogo jednakih"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Kod „uzvišenja“ visine rastu do sredine pa padaju, uz male neravnine. Kod „mnogo jednakih“ su sve visine 8, 9 ili 10. Gruba sila nije merena za 100.000 stubova, jer bi jedan poziv trajao sekundama.",
      verdictTitle: "Izabrano: stek u jednom prolazu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(Math.round(v * 10) / 10);
        const time = (ns) => (ns >= 1e6 ? `${num(Math.round(ns / 1e5) / 10)} ms` : ns >= 1e3 ? `${num(Math.round(ns / 100) / 10)} µs` : `${num(Math.round(ns))} ns`);
        const big = at("random", 100000), r = at("random", 10000), WHERE = { random: "nasumičnih", hill: "uzvišenja", low: "jednakih" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((q) => FILES.filter(([k]) => q[k] != null && q.one_pass > q[k] * 1.05).map(([k, name]) => `${name} za ${q.n} stubova kod ${WHERE[l]} (${time(q[k])} prema ${time(q.one_pass)})`)));
        return `<p>Linearno je, prolazi kroz niz jednom, i u merenju je najbrže čim stubova ima bar nekoliko desetina. Za 100.000 nasumičnih visina, najviše dozvoljeno, traje ${time(big.one_pass)}.</p>
        <ul><li><b>Zašto ne najbliži niži:</b> ista složenost, ali ${x(big.nearest_smaller / big.one_pass)} puta sporije za 100.000 stubova: prolazi dvaput i puni dva niza. Vredi ga znati, jer se iz njega najlakše vidi zašto je stek tačan.</li>
        <li><b>Zašto ne podeli pa vladaj:</b> O(n log n), i ${x(big.divide_conquer / big.one_pass)} puta sporije za 100.000 stubova. Prednost su mu stalno mala memorija i delovi koji mogu da se računaju uporedo.</li>
        <li><b>Zašto ne gruba sila:</b> za 10.000 stubova traje ${time(r.brute_force)}, dakle ${num(Math.round(r.brute_force / r.one_pass))} puta duže. Za 100.000 bi bilo još sto puta gore.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Na tako kratkim nizovima zauzimanje memorije za stek košta više od samog računa.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Od parova krajeva do jednog prolaza", `
          <p>Svako rešenje odgovara na nešto uže pitanje od prethodnog:</p>
          <ul><li><b>Gruba sila:</b> koji je par krajeva najbolji? Parova ima oko n²/2.</li>
          <li><b>Podeli pa vladaj:</b> koji je najbolji kroz srednji stub? To je jedan prolaz, ali se ponavlja za log n nivoa.</li>
          <li><b>Najbliži niži:</b> dokle ide visina baš ovog stuba? Pitanja ima n, a odgovori se oslanjaju jedni na druge.</li>
          <li><b>Stek:</b> koje visine se završavaju baš ovde? Odgovor je na vrhu steka.</li></ul>
          <p>Ključan korak je treći. Čim se primeti da visinu određuje neki stub, broj kandidata padne sa n² na n.</p>`],
        ["Stek i niz skokova su isto", `
          <p>Poslednja dva rešenja izgledaju različito, a rade isto poređenje istim redom. Mesta na koja se u nizu <code>left</code> skače su baš ona koja bi u tom trenutku bila na steku. Niz pamti i ono što više nikome ne treba, a stek to odbaci. Na steku je zato obično mnogo manje zapisa nego stubova, i to je brže, mada se mesto unapred zauzima za najgori slučaj. Niz zauzvrat na kraju zna više: ceo opseg za svaki stub.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ovaj zadatak:</b> stek u jednom prolazu.</li>
          <li><b>Treba opseg za svaki stub</b>, na primer za zbir najmanjih svih podnizova: najbliži niži.</li>
          <li><b>Ogroman niz i više jezgara:</b> podeli pa vladaj.</li>
          <li><b>Desetak stubova, ili provera drugog koda:</b> gruba sila.</li></ul>`],
        ["Kako čitati grafikon", `
          <p>Linija grube sile je dvostruko strmija od ostalih: kad n poraste deset puta, vreme poraste sto puta. Tri preostale su skoro paralelne, jer se logaritam u O(n log n) na ovakvom grafikonu jedva vidi. Razlika među njima je u tome koliko puta se svaki stub pročita.</p>`],
        ["Gde se ovo koristi dalje", `
          <p>Zadatak <a href="../leetcode_0085_maximal_rectangle/index.html">Maximal Rectangle</a> traži najveći pravougaonik od jedinica u tabeli. Svaki red tabele je tlo jednog histograma, pa se ovaj postupak samo pozove za svaki red.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Podela na najnižem stubu.</b> Ista ideja kao drugo rešenje, ali za uređen niz postane O(n²). Sa posebnim stablom koje brzo nalazi najniži (segmentno stablo) opet je O(n log n), uz mnogo više koda.</li>
          <li><b>Stek sa mestima umesto parova.</b> Najčešći oblik izabranog rešenja, sa istim brojem koraka. Početak se tada čita iz zapisa ispod vrha.</li>
          <li><b>Rečnik visina.</b> Za svaku visinu od 1 do 10.000 može da se nađe najduži deo koji je dostiže. Vreme zavisi od visina, pa je za najveće ulaze milijarda koraka. Na sličan način stranica proverava odgovore.</li></ul>`],
      ],
    },
  });
})();
