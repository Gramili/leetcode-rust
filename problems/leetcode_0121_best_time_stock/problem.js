// Best Time to Buy and Sell Stock: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const STEP = 58, TOP = 62, LOW = 172, ROW = 196, S = 44, H = 318;
  const origin = (n) => (W - n * STEP) / 2;
  const mid = (i, n) => origin(n) + i * STEP + STEP / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const days = (n) => `${n} ${plural(n, "dan", "dana", "dana")}`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: svi parovi (kupovina, kasnija prodaja). */
  function bestPair(p) {
    let best = { profit: 0, buy: null, sell: null };
    for (let a = 0; a < p.length; a++) for (let b = a + 1; b < p.length; b++) if (p[b] - p[a] > best.profit) best = { profit: p[b] - p[a], buy: a, sell: b };
    return best;
  }
  const yOf = (v, p) => { const lo = Math.min(...p), hi = Math.max(...p); return hi === lo ? (TOP + LOW) / 2 : LOW - ((v - lo) / (hi - lo)) * (LOW - TOP); };
  const counter = (t) => mark.text("count", 24, 28, t, { cls: "label", size: 15 });
  const right = (t) => mark.text("best", W - 24, 28, t, { anchor: "end", cls: "strong", size: 16 });
  const formula = (t) => (t ? [mark.text("formula", W / 2, H - 16, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Kriva cena gore i polja sa cenama dole; look(i) daje stanje dana. */
  function chart(p, look = () => "idle") {
    const n = p.length, out = [];
    for (let i = 1; i < n; i++) out.push(mark.link("l" + i, mid(i - 1, n), yOf(p[i - 1], p), mid(i, n), yOf(p[i], p), { state: "seen" }));
    p.forEach((v, i) => {
      const state = look(i);
      out.push(mark.cell("p" + i, mid(i, n) - 7, yOf(v, p) - 7, 14, 14, "", { round: true, state }));
      out.push(mark.cell("c" + i, mid(i, n) - S / 2, ROW, S, S, v, { sub: i, size: v > 999 ? 13 : 18, state }));
    });
    return out;
  }
  /** Strelica od tačke dana a do tačke dana b, malo skraćena da ne pokrije tačke. */
  function trade(key, a, b, p, state = "found") {
    if (a == null || b == null || a === b) return [];
    const n = p.length, x1 = mid(a, n), y1 = yOf(p[a], p), x2 = mid(b, n), y2 = yOf(p[b], p), d = Math.hypot(x2 - x1, y2 - y1), k = 10 / d;
    return [mark.link(key, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, x2 - (x2 - x1) * k, y2 - (y2 - y1) * k, { arrow: true, state })];
  }
  const pairText = (p, a, b) => `${p[b]} − ${p[a]} = ${p[b] - p[a]}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: H,
    lead: "Za svaki dan je poznata cena akcije. Kupi se jednog dana, a proda nekog <b>kasnijeg</b>. Kolika je najveća moguća zarada?",
    frames({ prices: p }) {
      const n = p.length, f = [], best = bestPair(p), lo = p.indexOf(Math.min(...p)), hi = p.lastIndexOf(Math.max(...p));
      f.push({ say: `Cene za ${days(n)}. Gore je kriva cene, a dole iste cene po danima. Bira se jedan dan kupovine i jedan kasniji dan prodaje.` });
      if (n > 1 && lo !== hi) f.push({ a: lo, b: hi, bad: lo > hi, text: pairText(p, lo, hi), say: lo > hi ? `Prva pomisao: kupi po najnižoj ceni, ${p[lo]}, a prodaj po najvišoj, ${p[hi]}. Ali najniža je tek dana ${lo}, posle najviše, dana ${hi}. Prodaja pre kupovine nije dozvoljena.` : `Ovde najniža cena, ${p[lo]}, dolazi pre najviše, ${p[hi]}, pa je taj par dozvoljen. Tako je samo kad se posreći.` });
      if (best.profit) f.push({ a: best.buy, b: best.sell, good: true, answer: best.profit, text: pairText(p, best.buy, best.sell), say: `Najbolje je kupiti dana ${best.buy} po ${p[best.buy]} i prodati dana ${best.sell} po ${p[best.sell]}. Odgovor je ${code(best.profit)}. Vraća se samo zarada, ne i dani.` });
      else f.push({ answer: 0, text: "0", say: `Cena nijednog dana ne poraste posle nekog ranijeg dana. Tada se ne kupuje ništa, i odgovor je ${code(0)}, a ne negativan broj.` });
      return f;
    },
    draw: (f, { prices: p }) => [counter(`dana: ${p.length}`), ...chart(p, (i) => (i === f.a || i === f.b ? (f.bad ? "compare" : f.good ? "found" : "active") : "idle")), ...trade("t", f.a, f.b, p, f.bad ? "compare" : f.good ? "found" : "active"), ...formula(f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Unapred je poznato kako će se cena kretati. Sme da se obavi samo jedna kupovina i, posle nje, jedna prodaja. Traži se najveća razlika <b>kasnija cena minus ranija cena</b>. Ako je cena samo padala, najbolje je ne raditi ništa, i odgovor je 0.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dana ima od 1 do 100.000.</b> Parova dana je tada oko pet milijardi, pa svi parovi ne dolaze u obzir.</li>
        <li><b>Cene su od 0 do 10.000.</b> Zarada staje u <code>i32</code> bez ikakve opasnosti.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Najviša minus najniža cena.</b> To je tačno samo ako najniža dolazi prva. U početnom primeru je najniža cena posle najviše.</li>
        <li><b>Negativan odgovor.</b> Kad cena stalno pada, ne treba vratiti „najmanji gubitak“, nego 0.</li>
        <li><b>Najbolja prodaja posle najniže cene.</b> Kasnija niža cena ne mora da donese najbolji par: u početnom primeru se posle cene 1 može zaraditi samo 4.</li></ul>`],
      ["Porodica zadataka", `
        <p>Ovo je prvi od nekoliko zadataka o istoj berzi. U <a href="../leetcode_0122_best_time_stock_2/index.html">drugom</a> je dozvoljeno trgovati koliko god puta, a u <a href="../leetcode_0123_best_time_stock_3/index.html">trećem</a> najviše dva puta. Rešenje koje se pokaže najopštijim, ${concept("dp-sa-stanjima", "DP sa stanjima")}, radi u svim varijantama.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svaki dan kupovine sa svakim kasnijim danom", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki dan kupovine se probaju svi kasniji dani prodaje, i pamti se najveća razlika.",
    pro: "Očigledno tačno, bez ikakve ideje", con: "Za 100.000 dana oko pet milijardi parova",
    why: [["Prednost", "Služi kao provera za sva ostala rešenja."], ["Mana", "Za svaki dan kupovine iznova čita sve kasnije cene."]],
    frames({ prices: p }) {
      const n = p.length, f = [], pairs = (n * (n - 1)) / 2, each = pairs <= 36; let best = { profit: 0 }, seen = 0;
      f.push({ best, seen, hl: ["let mut best = 0;"], say: `Za ${days(n)} ima ${pairs} ${plural(pairs, "par", "para", "parova")} (kupovina, kasnija prodaja). Svaki će biti proban.` });
      for (let a = 0; a < n - 1; a++) {
        let mine = { profit: -Infinity };
        for (let b = a + 1; b < n; b++) {
          seen++; const d = p[b] - p[a], up = d > best.profit; if (up) best = { profit: d, buy: a, sell: b }; if (d > mine.profit) mine = { profit: d, buy: a, sell: b };
          if (each) f.push({ a, b, best, seen, up, text: pairText(p, a, b), hl: ["best = best.max(sold - paid);"], say: up ? `Kupovina dana ${a} po ${p[a]}, prodaja dana ${b} po ${p[b]}: zarada ${d}. To je novi najbolji rezultat.` : d < 0 ? `Dana ${b} je cena ${p[b]}, niža od ${p[a]}. Gubitak ${-d} ne menja ništa, jer najbolje ne pada ispod 0.` : `Zarada ${d} nije veća od ${best.profit}.` });
        }
        if (!each) f.push({ a, b: mine.sell, best, seen, up: mine.profit === best.profit && mine.buy === best.buy, text: pairText(p, a, mine.sell), hl: ["for &sold in &prices[buy + 1..] {"], say: `Kupovina dana ${a} po ${p[a]}. Od ${n - a - 1} kasnijih dana najbolji je dan ${mine.sell}, sa zaradom ${mine.profit}. Najbolje do sada: ${best.profit}.` });
      }
      f.push({ a: best.buy, b: best.sell, best, seen, done: true, answer: best.profit, text: best.profit ? pairText(p, best.buy, best.sell) : "0", hl: ["for (buy, &paid) in prices.iter().enumerate() {"], say: `Probano je svih ${seen} ${plural(seen, "par", "para", "parova")}. Odgovor je ${code(best.profit)}. Dvostruko više dana bi tražilo oko četiri puta više parova.` });
      return f;
    },
    draw: (f, { prices: p }) => [counter(`probano parova: ${f.seen}`), right(`best: ${f.best.profit}`), ...chart(p, (i) => (i === f.a ? "compare" : i === f.b ? (f.done || f.up ? "found" : "active") : f.a != null && i < f.a ? "dim" : "idle")), ...trade("t", f.a, f.b, p, f.done || f.up ? "found" : p[f.b] < p[f.a] ? "compare" : "active"), ...formula(f.text)],
    article: [
      ["Ideja", `
        <p>Zarada je određena sa dva dana: kupovine i prodaje. Dve petlje obiđu sve takve parove, a druga počinje tek posle dana kupovine, pa se prodaja pre kupovine nikad ne proba.</p>`],
      ["Zašto je tačno", `
        <p>Isprobani su svi dozvoljeni parovi, pa je među njima i najbolji. Početna vrednost 0 pokriva slučaj kad se ne trguje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Parova ima n(n − 1)/2. Za 1.000 dana je to oko pola miliona, a za 100.000 oko pet milijardi.</p>
        <p><b>Memorija, O(1).</b> Pamti se samo najbolja zarada.</p>`],
      ["Gde je višak posla", `
        <p>Za fiksan dan prodaje najbolji dan kupovine je uvek onaj sa najnižom ranijom cenom. Gruba sila to ne pamti, nego za svaku kupovinu iznova čita sve kasnije cene. Rešenje „Najniža cena do sada“ pamti baš taj jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>prices.iter().enumerate()</code> daje i redni broj dana i cenu; vidi ${concept("enumerate", "enumerate")}.</li>
        <li><code>&amp;prices[buy + 1..]</code> je ${concept("isecak", "isečak")} kasnijih dana. Za poslednji dan je prazan, pa unutrašnja petlja ne radi ništa i nema provere granica.</li></ul>`],
    ],
  };

  // ---------- 2. podeli pa vladaj ----------
  const divide = {
    id: "podeli", tab: "2. Podeli pa vladaj", name: "Podeli pa vladaj", file: "divide_conquer", title: "Levo, desno, ili preko sredine", height: H,
    time: "O(n)", space: "O(log n)",
    lead: "Niz se podeli na dve polovine. Najbolja trgovina je cela u levoj, cela u desnoj, ili kupuje levo a prodaje desno. Za treći slučaj su dovoljni najniža cena levo i najviša desno.",
    pro: "Polovine su nezavisne, pa mogu da se računaju uporedo", con: "Rekurzija i tri broja po pozivu, za ono što jedan prolaz radi bez njih",
    why: [["Prednost", "Isti obrazac rešava i složenije upite nad delovima niza."], ["Mana", "Mnogo poziva funkcije, svaki za samo nekoliko poređenja."]],
    frames({ prices: p }) {
      const n = p.length, f = []; let calls = 0;
      const solve = (a, b) => {
        calls++;
        if (b - a === 1) return { low: a, high: a, best: { profit: 0 } };
        const m = a + Math.floor((b - a) / 2), L = solve(a, m), R = solve(m, b), across = p[R.high] - p[L.low];
        const inside = L.best.profit >= R.best.profit ? L.best : R.best, best = across > inside.profit ? { profit: across, buy: L.low, sell: R.high } : inside;
        f.push({ a, b, m, L, R, across, best, calls, text: `${p[R.high]} − ${p[L.low]} = ${across}`, hl: ["let across = right_high - left_low;"],
          say: `Deo od dana ${a} do ${b - 1}, granica pre dana ${m}. Preko granice: najniža cena levo je ${p[L.low]}, najviša desno ${p[R.high]}, dakle ${across}. ${across > inside.profit ? `To je bolje od ${inside.profit}, najboljeg unutar polovina.` : `Unutar polovina je bilo ${inside.profit}${across < 0 ? ", a gubitak se ne uzima" : ", pa ostaje to"}.`}` });
        return { low: p[R.low] < p[L.low] ? R.low : L.low, high: p[R.high] > p[L.high] ? R.high : L.high, best };
      };
      f.push({ calls: 0, hl: ["if let [price] = *part {"], say: "Rekurzija se spušta do pojedinačnih dana. Za jedan dan je najniža i najviša cena ta ista, a zarada 0. Sabiranje počinje kad se dva dela vrate." });
      const top = solve(0, n);
      f.push({ a: 0, b: n, best: top.best, calls, done: true, answer: top.best.profit, text: top.best.profit ? pairText(p, top.best.buy, top.best.sell) : "0", hl: ["solve(&prices).2"], say: `Ceo niz je obrađen u ${calls} ${plural(calls, "poziv", "poziva", "poziva")}, po jedan za svaki deo. Odgovor je ${code(top.best.profit)}.` });
      return f;
    },
    draw(f, { prices: p }) {
      const n = p.length, inside = (i) => f.a == null || (i >= f.a && i < f.b), m = [counter(`poziva: ${f.calls}`)];
      if (f.best) m.push(right(`best: ${f.best.profit}`));
      m.push(...chart(p, (i) => (!inside(i) ? "dim" : f.done ? (i === f.best.buy || i === f.best.sell ? "found" : "idle") : i === f.L?.low || i === f.R?.high ? "compare" : i < f.m ? "seen" : "idle")));
      if (f.m != null) { const x = origin(n) + f.m * STEP; m.push(mark.link("split", x, TOP - 14, x, ROW + S + 4, { state: "active" })); }
      if (f.L) m.push(...trade("across", f.L.low, f.R.high, p, f.across > 0 && f.best.buy === f.L.low && f.best.sell === f.R.high ? "found" : "compare"));
      if (f.best?.profit) m.push(...trade("t", f.best.buy, f.best.sell, p, "found"));
      return [...m, ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}. Svaka trgovina ili ne prelazi granicu između polovina, pa je cela u jednoj od njih, ili kupuje levo i prodaje desno. Prva dva slučaja reši rekurzija. Za treći ne treba pretraga: najbolje je kupiti po najnižoj ceni leve polovine i prodati po najvišoj desne.</p>`],
      ["Zašto funkcija vraća tri broja", `
        <p>Za spajanje su potrebni najniža i najviša cena svakog dela, a ne samo njegova najbolja zarada. Zato svaki poziv vraća trojku (najniža, najviša, najbolja). Najniža cena celine je manja od dve najniže, i slično za najvišu, pa se ništa ne čita ponovo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Spajanje traje stalno vreme, a delova ima 2n − 1. Uobičajeni oblik ovog postupka traži najnižu i najvišu cenu prolazom kroz polovine i ima O(n log n); vraćanje trojke to izbegava.</p>
        <p><b>Memorija, O(log n).</b> Toliko je duboka rekurzija: za 100.000 dana oko 17 nivoa.</p>`],
      ["Zamke", `
        <ul><li><b>Prodaja pre kupovine.</b> Preko granice se uzima najniža <b>leva</b> i najviša <b>desna</b> cena, nikad obrnuto.</li>
        <li><b>Gubitak preko granice.</b> Ako je razlika negativna, ne sme da pobedi. Pošto je zarada polovina najmanje 0, ona to sama sprečava.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>if let [price] = *part</code> je ${concept("sabloni-isecaka", "šablon isečka")} koji prepoznaje deo sa tačno jednim danom i odmah daje cenu.</li>
        <li>${concept("split-at", "split_at")} deli isečak na dva bez kopiranja.</li>
        <li>Pomoćna funkcija je unutar glavne, pa „Kopiraj za LeetCode“ prenosi sve odjednom.</li></ul>`],
    ],
  };

  // ---------- 3. Kadane ----------
  const kadane = {
    id: "kadane", tab: "3. Kadane nad promenama", name: "Kadane nad promenama", file: "kadane", title: "Zarada je zbir dnevnih promena", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Zarada od kupovine dana a do prodaje dana b je zbir promena cene između njih. Traži se dakle najveći zbir uzastopnih promena, što je zadatak Maximum Subarray.",
    pro: "Svodi zadatak na poznat postupak", con: "Računa promene, koje sam zadatak ne traži",
    why: [["Prednost", "Pokazuje da su ova dva zadatka isti problem."], ["Mana", "Jedno oduzimanje više po danu nego najjednostavniji zapis."]],
    frames({ prices: p }) {
      const n = p.length, f = []; let ending = 0, start = 0, best = { profit: 0 };
      f.push({ ending, best, hl: ["let mut ending = 0;"], say: `${code("ending")} je najveća zarada ako se prodaje baš danas. Prvog dana je 0: kupiti i prodati isti dan.` });
      for (let d = 1; d < n; d++) {
        const diff = p[d] - p[d - 1], old = ending; ending = Math.max(0, old + diff); if (!ending) start = d;
        const up = ending > best.profit; if (up) best = { profit: ending, buy: start, sell: d };
        f.push({ d, start: ending ? start : null, ending, best, up, text: `max(0, ${old} ${diff < 0 ? "−" : "+"} ${Math.abs(diff)}) = ${ending}`, hl: ["ending = (ending + day[1] - day[0]).max(0);"],
          say: `Promena od dana ${d - 1} do dana ${d} je ${diff > 0 ? "+" : ""}${diff}. ${ending ? `Držanje od dana ${start} daje ${ending}.${up ? " To je novi najbolji rezultat." : ""}` : `Zbir bi pao ${old + diff < 0 ? "ispod nule" : "na nulu"}, pa se zaboravlja: bolje je kupiti tek danas, po ${p[d]}.`}` });
      }
      f.push({ best, ending, done: true, answer: best.profit, text: best.profit ? pairText(p, best.buy, best.sell) : "0", hl: ["best = best.max(ending);"], say: `Najveći zbir uzastopnih promena je ${best.profit}${best.profit ? `, od dana ${best.buy} do dana ${best.sell}` : ""}. Odgovor je ${code(best.profit)}.` });
      return f;
    },
    draw: (f, { prices: p }) => [counter(`ending: ${f.ending}`), right(`best: ${f.best.profit}`), ...chart(p, (i) => (f.done ? (i === f.best.buy || i === f.best.sell ? "found" : "idle") : i === f.d ? (f.ending ? "active" : "compare") : f.start != null && i >= f.start && i < f.d ? "seen" : f.d != null && i < f.d ? "dim" : "idle")), ...(f.done ? [] : trade("try", f.start, f.d, p, f.up ? "found" : "active")), ...(f.best.profit ? trade("t", f.best.buy, f.best.sell, p, f.done ? "found" : "seen") : []), ...formula(f.text)],
    article: [
      ["Ideja", `
        <p>Neka je <code>dᵢ = prices[i] − prices[i − 1]</code> promena cene dana i. Tada je</p>
        <pre>prices[b] − prices[a] = dₐ₊₁ + dₐ₊₂ + … + d_b</pre>
        <p>jer se sve cene između skrate. Zarada je dakle zbir neprekidnog dela niza promena, a najveća zarada je najveći takav zbir. To rešava ${concept("kadaneov-algoritam", "Kadaneov algoritam")}, isto kao u zadatku <a href="../leetcode_0053_maximum_subarray/index.html">Maximum Subarray</a>.</p>`],
      ["Zašto se negativan zbir zaboravlja", `
        <p>Ako bi držanje od nekog ranijeg dana do danas donelo gubitak, svaka buduća prodaja bi bila bolja kad bi se kupilo tek danas. Zato <code>ending</code> nikad ne pada ispod 0, a 0 znači „kupi danas“.</p>`],
      ["Veza sa najnižom cenom", `
        <p>Vrednost <code>ending</code> je uvek jednaka današnjoj ceni minus najniža cena do sada. Ovo rešenje i sledeće računaju isti broj, samo na drugi način: ovde sabiranjem promena, a tamo oduzimanjem od zapamćenog minimuma.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz, n − 1 promena.</p>
        <p><b>Memorija, O(1).</b> Promene se ne čuvaju u nizu, nego se računaju iz dva susedna dana.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(2)")} daje svaki par susednih dana kao isečak dužine 2, bez kopiranja. Za jedan dan parova nema, pa je odgovor 0.</li>
        <li><code>.max(0)</code> je skraćeni zapis odluke „nastavi ili kreni iznova“.</li></ul>`],
    ],
  };

  // ---------- 4. najniža cena ----------
  const low = {
    id: "najniza", tab: "4. Najniža cena", name: "Najniža cena do sada", file: "min_price", best: true, technique: ["Prefix maxima"], title: "Za svaki dan prodaje, najjeftiniji raniji dan", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Ako se prodaje danas, najbolje je da se kupilo po najnižoj ceni pre toga. Pamti se ta cena i najbolja zarada.",
    pro: "Jedan prolaz, dva broja, dva poređenja po danu", con: "Ne prenosi se direktno na više trgovina",
    why: [["Zašto je izabrano", "Najbolja složenost, najkraći kod, i najbrže na kratkim nizovima."], ["Ključ", "Za svaki dan prodaje postoji samo jedan kandidat za kupovinu."]],
    frames({ prices: p }) {
      const n = p.length, f = []; let cheap = null, best = { profit: 0 };
      f.push({ best, hl: ["let mut cheapest = i32::MAX;"], say: `Pre prvog dana nema cene, pa je ${code("cheapest")} najveći mogući broj. Prvi dan ga sigurno spusti.` });
      for (let d = 0; d < n; d++) {
        const was = cheap, gain = cheap == null ? null : p[d] - p[cheap], up = gain > best.profit; if (up) best = { profit: gain, buy: cheap, sell: d };
        const drop = cheap == null || p[d] < p[cheap]; if (drop) cheap = d;
        f.push({ d, cheap, was, best, up, drop, text: was == null ? `cheapest = ${p[d]}` : `${p[d]} − ${p[was]} = ${gain}${drop ? `,  cheapest = ${p[d]}` : ""}`, hl: [drop ? "cheapest = cheapest.min(price);" : "best = best.max(price - cheapest);"],
          say: was == null ? `Prvi dan. Prodaja bi donela ${p[d]} − i32::MAX, ogroman gubitak, pa ${code("best")} ostaje 0. Zatim cena ${p[d]} postaje najniža do sada.` : drop ? `Prodaja danas bi donela ${gain}, gubitak. Ali cena ${p[d]} je niža od ${p[was]}, pa je ovo novi najbolji dan za kupovinu svih <b>kasnijih</b> prodaja.` : up ? `Prodaja danas po ${p[d]}, uz kupovinu dana ${was} po ${p[was]}, donosi ${gain}. To je novi najbolji rezultat.` : `Prodaja danas bi donela ${gain}, a najbolje do sada je ${best.profit}.` });
      }
      f.push({ cheap, best, done: true, answer: best.profit, text: best.profit ? pairText(p, best.buy, best.sell) : "0", hl: ["best = best.max(price - cheapest);"], say: `Posle ${days(n)} i ${2 * n} poređenja odgovor je ${code(best.profit)}.${best.profit && cheap !== best.buy ? ` Primeti: najniža cena je na kraju dana ${cheap}, a ne dana ${best.buy}. Kasnija niža cena nije pokvarila već nađen rezultat.` : ""}` });
      return f;
    },
    draw: (f, { prices: p }) => [counter(`cheapest: ${f.cheap == null ? "MAX" : p[f.cheap]}`), right(`best: ${f.best.profit}`), ...chart(p, (i) => (f.done ? (i === f.best.buy || i === f.best.sell ? "found" : i === f.cheap ? "compare" : "idle") : i === f.d ? (f.drop ? "compare" : f.up ? "found" : "active") : i === f.was ? "compare" : f.d != null && i < f.d ? "dim" : "idle")), ...(!f.done && f.was != null ? trade("try", f.was, f.d, p, f.up ? "found" : p[f.d] < p[f.was] ? "compare" : "active") : []), ...(f.best.profit ? trade("t", f.best.buy, f.best.sell, p, f.done ? "found" : "seen") : []), ...formula(f.text)],
    article: [
      ["Ideja", `
        <p>Zamisli da je dan prodaje već izabran. Tada od svih ranijih dana kupovine treba samo onaj sa najnižom cenom. Zato se ide kroz dane redom i pamte dva broja: najniža cena do sada i najbolja zarada do sada.</p>`],
      ["Zašto je tačno", `
        <p>Najbolja trgovina ima neki dan prodaje b. Kad petlja stigne do b, <code>cheapest</code> je najniža cena među danima 0 do b, pa je <code>prices[b] − cheapest</code> najbolja zarada sa prodajom baš tog dana. Pošto se to proveri za svaki dan, najbolja trgovina nije preskočena.</p>
        <p>Zarada se računa <b>pre</b> nego što današnja cena uđe u <code>cheapest</code>, pa se upoređuje samo sa ranijim danima. Kupovina i prodaja istog dana bi donela 0, a to je već početna vrednost <code>best</code>.</p>`],
      ["Koji je to postupak", `
        <p>Ovo su ${concept("prefiksni-maksimumi", "prefiksni minimumi")} koji se ne čuvaju u nizu, nego se troše odmah. Može se videti i kao ${concept("dp-sa-stanjima", "DP sa stanjima")}: „drži akciju“ ima vrednost −cheapest, a „ne drži“ vrednost best. Taj pogled vodi do rešenja zadataka 122 i 123.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz, dva poređenja po danu.</p>
        <p><b>Memorija, O(1).</b> Dva broja.</p>`],
      ["Zamke", `
        <ul><li><b>Ne pamti se najviša cena posle najniže.</b> Nova najniža cena ne briše najbolju zaradu, a stara najniža može i dalje da bude deo najboljeg para.</li>
        <li><b>Početna vrednost <code>cheapest</code></b> mora biti veća od svake cene. ${code("i32::MAX")} to garantuje; vidi ${concept("min-max", "i32::MIN i i32::MAX")}. Prvog dana se računa <code>price − i32::MAX</code>; pošto cena nije negativna, to je najmanje <code>−i32::MAX</code> i ne prelazi opseg.</li>
        <li><b>Redosled dve naredbe.</b> Obrnut redosled je takođe tačan. U probnom merenju je bio do oko 40 % sporiji na nizovima do 1.000 dana, a na 100.000 dana oko 10 % brži. Verovatan razlog: kad se zarada računa od novog minimuma, mora da sačeka da on bude izračunat, a ovako dva lanca računa idu uporedo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>for &amp;price in &amp;prices</code> čita cene bez kopiranja niza; <code>&amp;price</code> u šablonu odmah daje broj.</li>
        <li><code>min</code> i <code>max</code> nad celim brojevima se obično prevode bez grananja. U merenju vreme izabranog rešenja skoro ne zavisi od rasporeda cena, što se sa tim slaže.</li></ul>`],
    ],
  };

  LC.start({
    number: 121, title: "Best Time to Buy and Sell Stock", difficulty: "Lako", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    meta: {
      date: "2026-12-17",
      card: "najveci-rast",
      summary: "Najveća razlika kasnije i ranije cene: jedna kupovina, pa jedna prodaja.",
      topics: ["Array"],
      techniques: ["Dynamic programming", "Brute force", "Kadane's algorithm", "Divide and conquer", "Prefix maxima"],
      structures: ["Vec"],
      rust: ["enumerate", "i32::MIN and i32::MAX", "Slice", "split_at", "Slice patterns", "windows"],
    },
    input: {
      fields: [{ id: "prices", label: "prices", size: 32 }],
      presets: [
        { label: "Najniža cena posle najviše", values: { prices: "4, 2, 7, 3, 9, 1, 5, 2" } },
        { label: "LeetCode 1", values: { prices: "7, 1, 5, 3, 6, 4" } },
        { label: "LeetCode 2: samo pad", values: { prices: "7, 6, 4, 3, 1" } },
        { label: "Dva rasta", values: { prices: "3, 8, 1, 6, 2, 7, 5" } },
        { label: "Jedan dan", values: { prices: "5" } },
      ],
      parse(v) {
        const prices = v.prices.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`prices: „${LC.esc(t)}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!prices.length || prices.length > 12) throw new Error("prices: za prikaz treba od 1 do 12 dana.");
        if (prices.some((x) => x > 10000)) throw new Error("prices: cena sme da bude najviše 10.000.");
        return { prices };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 12), top = [5, 20, 10000][Math.floor(rnd() * 3)];
        return { prices: Array.from({ length: n }, () => Math.floor(rnd() * (top + 1))) };
      },
      valid: ({ prices }, ans) => ans === bestPair(prices).profit,
    },
    scenes: [task, brute, divide, kadane, low],
    compare: {
      nLabel: "broj dana",
      layouts: [["random", "slučajne cene"], ["walk", "slučajan hod, ±100 dnevno"], ["falling", "cena uglavnom pada"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena do 3.000 dana.",
      verdictTitle: "Izabrano: najniža cena do sada",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10);
        const big = at("walk", 100000), mid3 = at("walk", 3000), r10 = at("random", 10), rbig = at("random", 100000), fbig = at("falling", 100000);
        const small = Object.values(bench).flat().filter((r) => r.n <= 300), lose = Math.max(...small.map((r) => r.min_price / r.kadane));
        return `<p>Jedan prolaz sa dva broja. Za 100.000 dana, najviše što zadatak dozvoljava, traje ${us(big.min_price)} µs.</p>
        <ul><li><b>Prema Kadaneu nad promenama:</b> ista složenost i isti broj u svakom koraku, pa odlučuje merenje, a ono je podeljeno. Na kratkim nizovima je izabrano brže: za 10 slučajnih cena ${x(r10.min_price)} prema ${x(r10.kadane)} ns${lose > 1 ? `, a do 300 dana nigde nije sporije više od ${x(lose)} puta` : ""}. Kad cena uglavnom pada, brže je i na 100.000 dana, ${us(fbig.min_price)} prema ${us(fbig.kadane)} µs.</li>
        <li><b>Gde izabrano gubi:</b> na dugim nizovima slučajnih cena i slučajnog hoda. Za 100.000 slučajnih cena ${us(rbig.min_price)} prema ${us(rbig.kadane)} µs, ${x(rbig.min_price / rbig.kadane)} puta sporije. Probane su još dve varijante zapisa (obrnut redosled naredbi i <code>fold</code>); nijedna nije bila bolja na svim veličinama.</li>
        <li><b>Zašto ne podeli pa vladaj:</b> takođe O(n), ali sa rekurzijom. Za 100.000 dana traje ${us(big.divide_conquer)} µs, ${x(big.divide_conquer / big.min_price)} puta duže.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²). Već za 3.000 dana traje ${us(mid3.brute_force)} µs, prema ${x(mid3.min_price)} ns.</li></ul>`;
      },
      article: [
        ["Isti broj, tri puta", `
          <p>Tri linearna rešenja računaju istu vrednost na tri načina: kao razliku od najniže cene, kao zbir uzastopnih promena i kao spoj polovina. Razlika nije u ideji nego u tome koliko posla obavljaju oko nje.</p>`],
        ["Kako čitati grafikon", `
          <p>Linije dva najbrža rešenja se na grafikonu skoro poklapaju; razlike se vide tek u tabeli sa merenjima. Raspored „cena uglavnom pada“ menja najnižu cenu skoro svakog dana, pa pokazuje da li vreme rešenja zavisi od podataka. Izabrano rešenje ima na sva tri rasporeda skoro isto vreme.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Niz najnižih cena sleva ili najviših zdesna.</b> Isto kao izabrano, samo sa nizom od n brojeva umesto jednog.</li>
          <li><b>Dva stanja (drži, ne drži).</b> To je izabrano rešenje drugim imenima: „drži“ je −cheapest, a „ne drži“ je best. Kao posebna scena je prikazano u <a href="../leetcode_0122_best_time_stock_2/index.html">zadatku 122</a>.</li>
          <li><b>Monotoni stek.</b> Radi, ali čuva cene koje izabrano rešenje odmah odbaci.</li>
          <li><b>Sortiranje dana po ceni.</b> Gubi redosled dana, koji je ovde suština.</li></ul>`],
      ],
    },
  });
})();
