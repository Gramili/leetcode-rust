// Container With Most Water: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const BASE = 270, TOP = 190, BAR = 26, STEP = 70;
  const code = (v) => `<code>${v}</code>`;
  const mid = (i, n) => (W - (n - 1) * STEP) / 2 + i * STEP;
  const area = (h, l, r) => (r - l) * Math.min(h[l], h[r]);
  const calc = (h, l, r) => `(${r} − ${l}) · min(${h[l]}, ${h[r]}) = ${r - l} · ${Math.min(h[l], h[r])} = ${area(h, l, r)}`;
  const units = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "jedinica" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? "jedinice" : "jedinica"}`;
  /** Najbolji par, računat nezavisno od scena: po nivoima vode. */
  const bestOf = (h) => {
    let out = [0, 0, h.length - 1];
    for (let level = 1; level <= Math.max(...h); level++) {
      const l = h.findIndex((v) => v >= level), r = h.findLastIndex((v) => v >= level);
      if ((r - l) * level > out[0]) out = [(r - l) * level, l, r];
    }
    return out;
  };

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const bestMark = (best) => mark.text("best", W - 24, 30, `najviše do sada: ${best}`, { anchor: "end", cls: "strong", size: 16 });
  const formula = (text, y = 372) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Linije kao stubovi, a iza njih voda između l i r. state(i) daje stanje stuba. */
  function bars(h, water, state) {
    const n = h.length, u = TOP / Math.max(...h, 1), m = [];
    if (water) {
      const [l, r, st] = water, level = Math.min(h[l], h[r]) * u;
      if (level) m.push(mark.cell("water", mid(l, n), BASE - level, mid(r, n) - mid(l, n), level, "", { state: st ?? "active" }));
    }
    h.forEach((v, i) => {
      const px = Math.max(3, v * u);
      m.push(mark.cell("b" + i, mid(i, n) - BAR / 2, BASE - px, BAR, px, "", { state: state(i), sub: i }));
      m.push(mark.text("v" + i, mid(i, n), BASE - px - 8, v, { anchor: "middle", cls: state(i) === "dim" ? "label" : "strong", size: 15 }));
    });
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 400,
    lead: "Date su visine uspravnih linija na položajima 0, 1, 2… Izaberi dve koje sa tlom čine posudu u koju staje najviše vode.",
    frames({ h }) {
      const n = h.length, [most, bl, br] = bestOf(h), f = [];
      const order = [...h.keys()].sort((a, b) => h[b] - h[a] || a - b), [p, q] = order.slice(0, 2).sort((a, b) => a - b);
      f.push({ say: `Svaki broj je visina jedne linije, a ispod nje je njen položaj. Linije su razmaknute za po jedan. Ovde ih ima ${n}.` });
      f.push({ w: [0, n - 1], text: calc(h, 0, n - 1), say: `Prva i poslednja linija čine najširu posudu. Širina je razlika položaja, ${n - 1}. Visina vode je visina <b>niže</b> linije, ${Math.min(h[0], h[n - 1])}, jer bi se preko nje sve iznad toga prelilo. Posuda ne može da se nagne.` });
      if (area(h, p, q) < most && !(p === 0 && q === n - 1)) f.push({ w: [p, q], text: calc(h, p, q), say: `Zamka: dve najviše linije, ${h[p]} i ${h[q]}, ne moraju da budu odgovor. Ovde su na razmaku ${q - p}, pa između njih staje samo ${area(h, p, q)}. Bitan je proizvod širine i visine, a ne jedno od to dvoje.` });
      f.push({ w: [bl, br], good: true, text: calc(h, bl, br), say: most ? `Najviše vode staje između položaja ${bl} i ${br}: ${units(most)}. Linije između njih ne smetaju. Voda prolazi kroz njih kao da ne postoje, jer se posmatraju samo dve izabrane.` : "Koje god dve linije da se izaberu, niža ima visinu 0. Voda nema za šta da se drži, pa je odgovor 0." });
      f.push({ w: [bl, br], good: true, answer: most, text: `odgovor: ${most}`, say: `Vraća se samo količina, ${code(most)}, a ne položaji linija. Ako više parova daje istu količinu, svejedno je koji je nađen.` });
      return f;
    },
    draw(f, { h }) {
      return [counter(`linija: ${h.length}`), ...bars(h, f.w && [...f.w, f.good ? "found" : "active"], (i) => (f.w?.includes(i) ? (f.good ? "found" : "active") : "idle")), ...formula(f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli red uspravnih dasaka različite visine, na jednakom razmaku. Izabereš dve, a ostale skloniš. Između te dve može da stoji voda. Koliko je najviše staje?</p>
        <pre>količina = (r − l) · min(height[l], height[r])</pre>
        <p>Za primer sa LeetCode-a, <code>[1, 8, 6, 2, 5, 4, 8, 3, 7]</code>, najbolje su linije na položajima 1 i 8. Širina je 7, niža linija je visoka 7, pa je odgovor 49.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Linija ima od 2 do 100.000.</b> Bar jedan par uvek postoji, pa prazan niz ne treba obrađivati.</li>
        <li><b>Visine su od 0 do 10.000.</b> Linija visine 0 ne zadržava vodu.</li>
        <li><b>Najveći mogući rezultat je 999.990.000.</b> To je 99.999 · 10.000, i staje u <code>i32</code>, čija je granica nešto preko dve milijarde.</li></ul>`],
      ["Širina i visina vuku na različite strane", `
        <p>Kad bi se tražile dve najviše linije, bilo bi lako. Kad bi se tražile dve najudaljenije, odgovor bi uvek bio prva i poslednja. Ovde se traži najveći <b>proizvod</b>. Širi par može da bude nizak, a visok par uzak.</p>
        <p>Zato nijedna od te dve osobine sama ne vodi do odgovora. Brza rešenja jednu od njih drže pod kontrolom, a drugu popravljaju.</p>`],
      ["Slični zadaci koje ne treba mešati", `
        <ul><li><b><a href="../leetcode_0042_trapping_rain_water/index.html">Trapping Rain Water (42)</a>.</b> Tamo sve linije ostaju, i voda se skuplja iznad svake od njih. Ovde se gledaju samo dve.</li>
        <li><b>Largest Rectangle in Histogram (84).</b> Tamo pravougaonik ne sme da pređe ni preko jedne niže linije. Ovde linije između izabranih nemaju nikakav uticaj.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Uzima se viša umesto niže linije.</b> Visinu vode određuje <code>min</code>, a ne <code>max</code>.</li>
        <li><b>Širina se računa kao broj linija.</b> Između položaja 1 i 8 je širina 7, a ne 8.</li>
        <li><b>Pomera se viša linija.</b> U rešenju sa dva pokazivača mora da se pomeri niža. Zašto, objašnjeno je uz tu scenu.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Isprobaj svaki par linija", height: 400,
    time: "O(n²)", space: "O(1)",
    lead: "Dve petlje biraju levu i desnu liniju. Za svaki par se izračuna količina vode i zapamti najveća.",
    pro: "Doslovno prati tekst zadatka, pa je teško pogrešiti", con: "Za 100.000 linija ima skoro pet milijardi parova",
    why: [["Prednost", "Nema nikakve pretpostavke koju bi trebalo dokazivati."], ["Mana", "Računa i parove za koje se unapred zna da ne mogu da budu najbolji."]],
    frames({ h }) {
      const n = h.length, f = [];
      let best = 0, pairs = 0;
      f.push({ best, pairs, hl: ["for left in 0..height.len()"], say: `Leva linija se bira redom, a desna je uvek iza nje. Tako se svaki par pogleda tačno jednom. Za ${n} linija parova ima ${n} · ${n - 1} / 2 = ${n * (n - 1) / 2}.` });
      for (let l = 0; l < n; l++) for (let r = l + 1; r < n; r++) {
        const now = area(h, l, r), better = now > best;
        pairs++;
        if (better) best = now;
        const short = h[l] < h[r] ? `leva, ${h[l]}` : h[l] > h[r] ? `desna, ${h[r]}` : `svejedno koja, obe su ${h[l]}`;
        f.push({ l, r, best, pairs, better, text: calc(h, l, r), hl: ["let level = height[left].min(height[right])", "best = best.max(width * level)"],
          say: `${r === l + 1 ? `Leva linija je na položaju ${l}. ` : ""}Par ${l} i ${r}: širina je ${r - l}, a niža je ${short}. ${better ? `To je ${now}, najviše do sada.` : `To je ${now}, pa najveće ostaje ${best}.`}${pairs === 1 ? " Posle ovoga se desna linija pomera dalje, a leva ostaje." : l === 1 && r === 2 ? ` Primeti da linija ${l} sada sve desne linije obilazi iznova, iako su već jednom pročitane.` : ""}` });
      }
      f.push({ best, pairs, done: true, answer: best, w: bestOf(h).slice(1), text: `odgovor: ${best}`, hl: ["let mut best = 0"], say: `Pregledani su svi parovi, ukupno ${pairs}. Najviše vode je ${code(best)}. Za 100.000 linija isti postupak bi imao 4.999.950.000 parova.` });
      return f;
    },
    draw(f, { h }) {
      const w = f.done ? [...f.w, "found"] : f.l != null ? [f.l, f.r, f.better ? "found" : "active"] : null;
      return [counter(`parova: ${f.pairs}`), bestMark(f.best), ...bars(h, w, (i) => (f.done ? (f.w.includes(i) ? "found" : "dim") : i === f.l || i === f.r ? (f.better ? "found" : "active") : f.l != null && i < f.l ? "dim" : "idle")), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Par linija je određen sa dva položaja. Ako se isprobaju svi parovi, najbolji mora da bude među njima. Spoljna petlja bira levu liniju, a unutrašnja sve koje su desno od nje.</p>`],
      ["Šta se ovde baca", `
        <p>Pogledaj levu liniju visine 1 na početku primera. Sa poslednjom linijom daje širinu 8 i visinu 1, dakle 8. Sa svakom drugom je širina manja, a voda i dalje ne može da bude viša od 1. Svi ti parovi su unapred izgubljeni, a ipak se računaju.</p>
        <p>To zapažanje je dovoljno za linearno rešenje: ako je linija niža od one na suprotnom kraju, posle jednog računanja može da se odbaci zauvek.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Parova ima n · (n − 1) / 2. Za 1.000 linija to je 499.500, a za 100.000 skoro pet milijardi.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for right in left + 1..height.len()</code>: sabiranje ima prednost nad <code>..</code>, pa zagrade nisu potrebne. Za poslednju levu liniju opseg je prazan i petlja se preskače.</li>
        <li><code>(right - left) as i32</code>: položaji su tipa <code>usize</code>, a visine <code>i32</code>. Rust ih ne meša sam, pa se širina mora pretvoriti. Najveća širina je 99.999, i pri pretvaranju se ništa ne gubi.</li>
        <li><code>a.min(b)</code> je metoda brojeva. Radi isto što i <code>std::cmp::min(a, b)</code>, a ne mora da se uvozi.</li></ul>`],
    ],
  };

  // ---------- 2. od najviše ----------
  const tallest = {
    id: "od_najvise", tab: "2. Od najviše linije", name: "Od najviše linije", file: "tallest_first", title: "Obrađuj linije po visini i pamti krajnje", height: 450,
    time: "O(n log n)", space: "O(n)",
    lead: "Ako se linije uzimaju od najviše ka najnižoj, sve ranije obrađene su bar toliko visoke. Trenutna tada sigurno ograničava vodu, pa ostaje samo pitanje koja je od ranijih najdalja.",
    pro: "Za svaku liniju je dovoljno pogledati dva položaja", con: "Sortiranje i pomoćni niz položaja",
    why: [["Prednost", "Dokaz je kratak: visina je poznata, pa se traži samo najveća širina."], ["Mana", "Sortira se da bi se dobio red koji, kako se ispostavi, nije ni potreban."]],
    frames({ h }) {
      const n = h.length, order = [...h.keys()].sort((a, b) => h[b] - h[a] || a - b), f = [];
      let best = 0, first = order[0], last = order[0], bw = null;
      f.push({ order, k: -1, best, hl: ["order.sort_unstable_by_key(|&i| Reverse(height[i]))"], say: `Sortiraju se <b>položaji</b>, po visini linije na njima, od najviše. Same linije ostaju gde jesu, jer je za širinu potrebno znati gde koja stoji.` });
      order.forEach((i, k) => {
        const pf = first, pl = last;
        first = Math.min(first, i); last = Math.max(last, i);
        const toFirst = i - first, toLast = last - i, width = Math.max(toFirst, toLast), other = toFirst >= toLast ? first : last, now = width * h[i], better = now > best;
        if (better) { best = now; bw = [Math.min(i, other), Math.max(i, other)]; }
        f.push({ order, k, i, other: k ? other : null, first, last, best, better, text: k ? `max(${i} − ${first}, ${last} − ${i}) · ${h[i]} = ${width} · ${h[i]} = ${now}` : `first = last = ${i}`,
          hl: k ? ["let width = (i - first).max(last - i)", "best = best.max(width * height[i])"] : ["let (mut first, mut last)"],
          say: k === 0 ? `Najviša linija je na položaju ${i}. Još nema sa kim da se upari, pa je širina 0. Ona je za sada i prva i poslednja obrađena.`
            : `${k === 1 ? `Sledeća po visini je na položaju ${i}, visine ${h[i]}. Sve obrađene su bar toliko visoke, pa je ona ta koja određuje nivo vode. ` : `Linija ${i}, visine ${h[i]}. `}Najdalja obrađena je na položaju ${other}, na razmaku ${width}. ${better ? `Dobija se ${now}, najviše do sada.` : `Dobija se ${now}, što nije više od ${best}.`}${i < pf ? ` Ujedno je ovo novi levi kraj.` : i > pl ? ` Ujedno je ovo novi desni kraj.` : ""}` });
      });
      f.push({ order, k: n, done: true, w: bw ?? [0, n - 1], first, last, best, answer: best, text: `odgovor: ${best}`, hl: ["for i in order"], say: `Sve linije su obrađene. Najviše vode je ${code(best)}. Za svaku liniju je bila dovoljna jedna provera, a najskuplji deo je bilo sortiranje na početku.` });
      return f;
    },
    draw(f, { h }) {
      const n = h.length, done = (i) => f.order.indexOf(i) < f.k;
      const w = f.done ? [...f.w, "found"] : f.other != null && f.other !== f.i ? [Math.min(f.i, f.other), Math.max(f.i, f.other), f.better ? "found" : "active"] : null;
      const m = [counter(f.k < 0 ? "sortiranje" : f.done ? "gotovo" : `obrađeno linija: ${f.k + 1} od ${n}`), bestMark(f.best),
        ...bars(h, w, (i) => (f.done ? (f.w.includes(i) ? "found" : "dim") : i === f.i ? "active" : i === f.other ? "compare" : done(i) ? "seen" : "idle"))];
      if (f.k >= 0 && !f.done) {
        if (f.first === f.last) m.push(mark.pointer("first", mid(f.first, n), BASE + 26, "first = last", { state: "seen" }));
        else m.push(mark.pointer("first", mid(f.first, n), BASE + 26, "first", { state: "seen" }), mark.pointer("last", mid(f.last, n), BASE + 26, "last", { state: "seen" }));
      }
      const x = (k) => (W - n * 50) / 2 + 30 + k * 50;
      m.push(mark.text("lo", x(0) - 14, 363, "order", { anchor: "end", cls: "label", size: 15 }));
      f.order.forEach((i, k) => m.push(mark.cell("o" + i, x(k), 342, 42, 32, i, { size: 16, state: f.done ? "dim" : k === f.k ? "active" : k < f.k ? "seen" : "idle" })));
      return [...m, ...formula(f.text, 424)];
    },
    article: [
      ["Ideja", `
        <p>Količina vode zavisi od dve stvari, širine i niže visine. Ako se jedna od njih učvrsti, druga se lako nalazi. Ovde se učvršćuje visina: za svaku liniju se pita koliko vode može da stane ako je baš <b>ona niža</b> u paru.</p>
        <p>Tada partner mora da bude bar toliko visok, a od svih takvih je najbolji najdalji. Kad se linije obrađuju od najviše ka najnižoj, „bar toliko visoke“ su tačno one koje su već obrađene. Zato ne treba ništa proveravati.</p>`],
      ["Zašto su dovoljna dva broja", `
        <p>Najdalja linija od nekog mesta je uvek na jednom od krajeva: ili prva ili poslednja među obrađenima. Zato se od celog skupa pamte samo <code>first</code> i <code>last</code>, i dopune se u svakom koraku.</p>`],
      ["Zašto je tačno", `
        <p>Posmatraj najbolji par. Jedna od njegove dve linije je niža, ili su jednake, i ona se obrađuje kasnije. U tom trenutku je druga već među obrađenima, pa je nađena širina bar tolika. Količina koja se tada izračuna nije manja od najbolje, a ne može ni da bude veća. Zato se najbolja sigurno pronađe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Toliko košta sortiranje. Prolaz posle njega je linearan: za 100.000 linija je to 100.000 kratkih koraka.</p>
        <p><b>Memorija, O(n)</b> za niz položaja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..height.len()).collect()</code> pravi niz 0, 1, 2… Sortiranje položaja umesto vrednosti je uobičajen način da se sačuva odakle je koji element došao.</li>
        <li><a href="../../concepts/reverse.html"><code>Reverse</code></a> obrće poređenje, pa se dobija opadajući redosled. Može i <code>-height[i]</code>, ali to ne radi za svaki tip ni za svaku vrednost.</li>
        <li><code>order[0]</code> je bezbedno jer linija ima bar dve.</li>
        <li><code>i - first</code> i <code>last - i</code> ne idu ispod nule: granice su pre toga dopunjene baš sa <code>i</code>.</li></ul>`],
      ["Šta se odavde uči", `
        <p>„Obradi po veličini, pa će uslov važiti sam od sebe“ je koristan potez i kad ovde nije najbrži. Isto tako se rešavaju zadaci sa intervalima i sa spajanjem grupa. Sledeće rešenje pokazuje da ovde sortiranje može i da se izbegne.</p>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", best: true, technique: ["Two pointers"], title: "Kreni od najšireg para i odbacuj nižu liniju", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Prva i poslednja linija daju najveću širinu. Svaki sledeći par je uži, pa ima smisla samo ako je viši. Zato se uvek pomera niža od dve linije.",
    pro: "Jedan prolaz i dva indeksa, bez sortiranja", con: "Kod je kratak, ali bez dokaza deluje kao pogađanje",
    why: [["Prednost", "Svaki korak zauvek odbacuje jednu liniju, pa koraka ima n − 1."], ["Cena", "Mora da se razume zašto odbačena linija nije mogla da da više."]],
    frames({ h }) {
      const n = h.length, f = [];
      let l = 0, r = n - 1, best = 0, bw = [0, n - 1], step = 0, tie = false, dropL = false, dropR = false;
      f.push({ l, r, best, hl: ["let (mut left, mut right) = (0, height.len() - 1)"], say: `Pokazivači kreću sa krajeva, sa položaja 0 i ${n - 1}. Nijedan drugi par nije širi. Odavde se širina samo smanjuje, pa bolji par mora da bude viši.` });
      while (l < r) {
        const now = area(h, l, r), better = now > best;
        if (better) { best = now; bw = [l, r]; }
        f.push({ l, r, best, better, text: calc(h, l, r), hl: ["best = best.max(width * a.min(b))"], say: `Između ${l} i ${r} staje ${r - l} · ${Math.min(h[l], h[r])} = ${now}. ${better ? "To je najviše do sada." : `Najviše ostaje ${best}.`}` });
        const left = h[l] < h[r], i = left ? l : r, same = h[l] === h[r], rest = r - l - 1;
        let say;
        if (same) { say = `Obe linije su visoke ${h[l]}, pa je svejedno koja se odbacuje. ${tie ? "Kod pomera desnu." : `Kod pomera desnu. Par sa nekom unutrašnjom linijom bi bio uži, a voda ni tada ne bi bila viša od ${h[l]}. Da bi se dobilo više, moraju da se zamene obe.`}`; tie = true; }
        else {
          const seen = left ? dropL : dropR;
          say = `Niža je ${left ? "leva" : "desna"} linija, visine ${h[i]}. ${step === 0 || !seen ? `${rest ? `Sa bilo kojom od preostalih bi činila uži par, a voda ne bi mogla da bude viša od ${h[i]}. Zato nijedan njen par ne može da da više od ${now}, i` : "Ona"} se odbacuje bez provere ostalih.` : "Svi njeni preostali parovi su uži, pa se odbacuje."}`;
          if (left) dropL = true; else dropR = true;
        }
        f.push({ l, r, best, drop: i, text: same ? `${h[l]} = ${h[r]}` : `${h[l]} ${h[l] < h[r] ? "<" : ">"} ${h[r]}`, hl: left ? ["if a < b", "left += 1"] : ["if a < b", "right -= 1"], say });
        if (left) l++; else r--;
        step++;
      }
      f.push({ l, r, best, w: bw, done: true, answer: best, text: `odgovor: ${best}`, hl: ["while left < right"], say: `Pokazivači su se sreli na položaju ${l}, pa parova više nema. Najviše vode je ${code(best)}. Izračunatih parova je bilo ${step}, a gruba sila bi ih imala ${n * (n - 1) / 2}.` });
      return f;
    },
    draw(f, { h }) {
      const n = h.length, at = (i) => mid(i, n);
      const w = f.done ? [...f.w, "found"] : [f.l, f.r, f.better ? "found" : f.drop != null ? "seen" : "active"];
      const m = [counter(f.done ? "gotovo" : `preostalo linija: ${f.r - f.l + 1}`), bestMark(f.best),
        ...bars(h, w, (i) => (f.done ? (f.w.includes(i) ? "found" : "dim") : i < f.l || i > f.r ? "dim" : i === f.drop ? "compare" : i === f.l || i === f.r ? (f.better ? "found" : "active") : "idle"))];
      if (f.l === f.r) m.push(mark.pointer("l", at(f.l), BASE + 26, "left = right", { state: "active" }));
      else m.push(mark.pointer("l", at(f.l), BASE + 26, "left", { state: f.drop === f.l ? "compare" : "active" }), mark.pointer("r", at(f.r), BASE + 26, "right", { state: f.drop === f.r ? "compare" : "active" }));
      return [...m, ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Kreni od najšireg para. Pošto svaki drugi ima manju širinu, može da bude bolji samo ako ima viši nivo vode. A nivo određuje niža linija. Dok je ona u paru, voda ne može da poraste. Zato se pomera baš ona.</p>`],
      ["Zašto se ništa dobro ne odbaci", `
        <p>Recimo da je leva linija niža, visine a, i da je desna na položaju r. Upravo je izračunato (r − left) · a. Šta bi leva linija mogla da da sa nekom drugom, na položaju k između njih?</p>
        <ul><li>Širina bi bila k − left, manja nego sada.</li>
        <li>Visina bi bila najviše a, jer leva linija i dalje ograničava vodu.</li></ul>
        <p>Proizvod je zato sigurno manji ili jednak onome što je već zapisano. Leva linija je dala svoj najbolji rezultat i može da se odbaci zajedno sa <b>svim</b> svojim preostalim parovima. Odbaciti višu liniju ne bi smelo: ona možda čeka partnera koji je i sam visok.</p>`],
      ["Šta kad su jednake", `
        <p>Tada isto obrazloženje važi za obe. Bilo koji par u kom ostane jedna od njih je uži, a nije viši. Da bi se dobilo više, obe moraju da budu zamenjene. Kod zato sme da pomeri bilo koju, a ostala će se odbaciti ubrzo posle nje, čim se uporedi sa višom, ili će se pokazivači sresti.</p>`],
      ["Pohlepan izbor koji je dokazan", `
        <p>U svakom koraku se bez vraćanja donosi odluka: ova linija više ne igra. To je <a href="../../concepts/pohlepni-izbor.html">pohlepni izbor</a>. On je ispravan samo zato što je dokazano da odbačeno ne može da bude deo boljeg rešenja. Bez tog dokaza bi ovo bio samo pokušaj koji slučajno prolazi primere.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Razmak između pokazivača se u svakom koraku smanji za jedan, pa je koraka tačno n − 1. Za 100.000 linija to je 99.999 koraka, umesto skoro pet milijardi.</p>
        <p><b>Memorija, O(1).</b> Dva indeksa i najbolji rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let (a, b) = (height[left], height[right]);</code> daje visinama kratka imena. Brojevi se kopiraju, pa pozajmljivanja nema.</li>
        <li><code>height.len() - 1</code> bi za prazan niz prekinulo program, ali zadatak garantuje bar dve linije.</li>
        <li><code>right -= 1</code> ne može da ode ispod nule: petlja radi samo dok je <code>left < right</code>, pa je <code>right</code> bar 1.</li></ul>`],
      ["Moguće ubrzanje", `
        <p>Posle pomeranja može odmah da se preskoče i sve linije koje nisu više od odbačene, jer sigurno ne daju više. Broj pročitanih linija ostaje isti, samo se štedi množenje. Kod je duži, a složenost ista, pa ovde nije dodato.</p>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Dva pokazivača ne traže uvek sortiran niz. Dovoljno je da u svakom koraku može da se dokaže da jedan od krajeva više nije potreban. Isto razmišljanje rešava i zadatak 42, Trapping Rain Water. Više primera je na stranici <a href="../../concepts/dva-pokazivaca.html">Dva pokazivača</a>.</p>`],
    ],
  };

  LC.start({
    number: 11, title: "Container With Most Water", difficulty: "Srednje", url: "https://leetcode.com/problems/container-with-most-water/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: oblik zadatka se ne sreće van vežbanja",
      summary: "Izaberi dve linije između kojih staje najviše vode.",
      topics: ["Array"],
      techniques: ["Brute force", "Sorting", "Two pointers", "Greedy"],
      structures: ["Vec"],
      rust: ["Reverse", "sort_unstable_by_key"],
    },
    input: {
      fields: [{ id: "h", label: "height", size: 26 }],
      presets: [
        { label: "LeetCode 1", values: { h: "1, 8, 6, 2, 5, 4, 8, 3, 7" } },
        { label: "LeetCode 2: dve linije", values: { h: "1, 1" } },
        { label: "Najviše su jedna do druge", values: { h: "3, 2, 9, 10, 1, 4" } },
        { label: "Visine rastu", values: { h: "1, 2, 3, 4, 5, 6" } },
        { label: "Sve iste", values: { h: "4, 4, 4, 4, 4" } },
        { label: "Nule na krajevima", values: { h: "0, 5, 2, 6, 0" } },
      ],
      parse(v) {
        const h = v.h.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`height: „${t}“ nije ceo broj od 0 naviše.`); return +t; });
        if (h.length < 2 || h.length > 10) throw new Error("height: za prikaz treba od 2 do 10 linija.");
        if (h.some((x) => x > 99)) throw new Error("height: za prikaz je najveća visina 99.");
        return { h };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 8), top = 1 + Math.floor(rnd() * 14);
        return { h: Array.from({ length: n }, () => Math.floor(rnd() * (top + 1))) };
      },
      valid: ({ h }, ans) => ans === bestOf(h)[0],
    },
    scenes: [task, brute, tallest, pointers],
    compare: {
      nLabel: "broj linija",
      layouts: [["random", "nasumične visine"], ["rising", "visine rastu"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Zadatak dozvoljava najviše 100.000 linija. Gruba sila nije merena iznad 10.000, jer bi trajala predugo.",
      verdictTitle: "Izabrano: dva pokazivača",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f) => round(at(layout, n)[f] / at(layout, n).two_pointers);
        return `<p>Jedan prolaz i nikakva dodatna memorija. Za 10.000 linija nasumične visine izmereno je ${x("random", 10000, "brute_force")} puta brže od grube sile i ${x("random", 10000, "tallest_first")} puta brže od obrade po visini. Najveći dozvoljen ulaz, 100.000 linija, završava za ${round(at("random", 100000).two_pointers / 1000)} µs.</p>
        <ul><li><b>Zašto ne gruba sila:</b> već za 10.000 linija joj treba ${round(at("random", 10000).brute_force / 1e6)} ms, a za deset puta više linija oko sto puta duže.</li>
        <li><b>Zašto ne od najviše linije:</b> tačno je i dosta brže od grube sile, ali plaća sortiranje. Red po visini na kraju nije ni potreban.</li>
        <li><b>Gde izbor nije bitan:</b> za desetak linija gruba sila je sporija samo ${x("random", 10, "brute_force")} puta, i razlika je nekoliko desetina nanosekundi.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje drži učvršćeno", `
          <p>Količina vode je proizvod dve veličine, pa je korisno pratiti šta svako rešenje zna unapred. Gruba sila ne zna ništa i računa sve. Obrada po visini zna da je trenutna linija niža od svih ranijih, pa traži samo najveću širinu. Dva pokazivača kreću od najveće širine, pa čekaju samo na veću visinu.</p>
          <p>Poslednja dva su kao slika u ogledalu. Razlika je u tome što red po <b>širini</b> već postoji, jer su linije poređane po položaju. Red po <b>visini</b> mora prvo da se napravi.</p>`],
        ["Kako se to vidi na grafikonu", `
          <p>Linija grube sile ima dvostruko veći nagib: deset puta više linija znači oko sto puta duže vreme. Druga dva rešenja rastu skoro istim nagibom, jer logaritam raste sporo. Razlika između njih je cena sortiranja.</p>`],
        ["Da li raspored visina utiče", `
          <p>Uporedi dva rasporeda. Broj koraka kod grube sile i kod dva pokazivača ne zavisi od visina, nego samo od broja linija. Zato se njihova vremena između rasporeda malo razlikuju.</p>
          <p>U rasporedu „visine rastu“ niža je stalno leva linija, pa se pomera samo levi pokazivač. I to je tačno n − 1 koraka.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ovaj zadatak, bilo koja veličina:</b> dva pokazivača. Kod nije duži od grube sile.</li>
          <li><b>Položaji linija nisu u redu, nego stižu pomešani:</b> obrada po visini, jer joj redosled položaja nije potreban. Dva pokazivača bi prvo tražila sortiranje po položaju.</li>
          <li><b>Provera drugog rešenja u testovima:</b> gruba sila.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Najdalja viša linija pomoću binarne pretrage.</b> Za svaku liniju se među rekordnim visinama sleva i zdesna polovljenjem traži najdalja koja nije niža. Tačno je, u O(n log n), dakle isto kao obrada po visini, a kod je duži.</li>
          <li><b>Prolaz po nivoima vode.</b> Za svaku visinu od 1 do najveće se nađu prva i poslednja linija koje je dostižu. Vreme zavisi od visina, a ne samo od broja linija. U testovima služi kao nezavisna provera.</li>
          <li><b>Preskakanje nižih linija u jednom potezu.</b> Varijanta izabranog rešenja, bez nove ideje.</li></ul>`],
      ],
    },
  });
})();
