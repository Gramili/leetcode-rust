// Sqrt(x): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, MAX = 2147483647, LARGEST = 46340;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const num = (n) => n.toLocaleString("sr-Latn");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const half = (n) => Math.floor(n / 2), log2 = (n) => Math.floor(Math.log2(n));
  function isqrt(x) { let r = Math.floor(Math.sqrt(x)); while (r * r > x) r--; while ((r + 1) ** 2 <= x) r++; return r; }
  const sign = (a, b) => (a < b ? "&lt;" : a > b ? "&gt;" : "=");

  const goal = (x) => mark.text("goal", C, 28, `x = ${num(x)}`, { anchor: "middle", size: 20, cls: "strong" });
  const counter = (t) => mark.text("count", 24, 28, t, { cls: "label", size: 13 });
  /** Polje sa natpisom iznad. */
  const box = (key, x, y, w, label, text, state, size = 18) => [mark.text("t" + key, x + w / 2, y - 9, label, { anchor: "middle", cls: "label", size: 13 }), mark.cell(key, x, y, w, 42, text, { state, size })];
  const row = (y, items, w = 150, gap = 22) => items.flatMap(([key, label, text, state], i) => box(key, C - (items.length * (w + gap) - gap) / 2 + i * (w + gap), y, w, label, text, state));

  // ---------- zadatak ----------
  /** Pločice složene u najveći pun kvadrat; preostale idu u sledeći sloj. */
  function tiles(x, r, stage) {
    const side = r + 1, S = Math.min(22, Math.floor(196 / side)), x0 = 200 - (side * S) / 2, y0 = 154 - (side * S) / 2, out = [];
    let rest = x - r * r;
    for (let a = 0; a < side; a++) for (let b = 0; b < side; b++) {
      const inside = a < r && b < r, extra = !inside && rest > 0;
      if (extra) rest--;
      if (!inside && !extra && stage < 2) continue;
      out.push(mark.cell(`p${a}_${b}`, x0 + b * S, y0 + a * S, S - 2, S - 2, "", { state: stage === 0 ? "idle" : inside ? "found" : extra ? "compare" : "ghost" }));
    }
    return out;
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koren, ali samo ceo deo", height: 280,
    lead: "Dat je nenegativan ceo broj <b>x</b>. Vrati njegov kvadratni koren <b>zaokružen naniže</b>. Gotove funkcije za koren i stepen nisu dozvoljene.",
    frames({ x }) {
      const r = isqrt(x), rest = x - r * r, small = x <= 168;
      return [
        { x, r, small, stage: 0, say: small ? `Zamisli ${num(x)} ${plural(x, "pločicu", "pločice", "pločica")} iste veličine. Pitanje je koliki je <b>najveći kvadrat</b> koji od njih može da se složi.` : `Zamisli ${num(x)} pločica iste veličine. Toliko ne može da se nacrta, ali pitanje je isto: koliki je <b>najveći kvadrat</b> koji od njih može da se složi?` },
        { x, r, small, stage: 1, say: `Kvadrat sa stranicom ${num(r)} troši ${num(r * r)} ${plural(r * r, "pločicu", "pločice", "pločica")}. ${rest ? `Ostaje ${num(rest)}.` : "Ne ostaje nijedna: x je potpun kvadrat."}` },
        { x, r, small, stage: 2, say: `Za stranicu ${num(r + 1)} bi trebalo ${num((r + 1) ** 2)} pločica, a ${(r + 1) ** 2 - x === 1 ? "fali tačno <b>jedna</b>. Koren je decimalno skoro ceo veći broj, ali se i tada vraća manji" : `fali ${num((r + 1) ** 2 - x)}`}.` },
        { x, r, small, stage: 2, ok: true, answer: r, say: `Odgovor je <b>${num(r)}</b>: najveći ceo broj čiji kvadrat nije veći od ${num(x)}.` },
      ];
    },
    draw(f) {
      const m = [goal(f.x)], { x, r } = f;
      if (f.small) m.push(...tiles(x, r, f.stage));
      else {
        m.push(mark.cell("small", 110, 64, 180, 180, f.stage ? `${num(r)}²` : "?", { state: f.stage ? "found" : "idle", size: 22 }));
        if (f.stage > 1) m.push(mark.cell("big", 100, 54, 200, 200, "", { state: "ghost" }), mark.text("bigt", 200, 272, `${num(r + 1)}² je prevelik`, { anchor: "middle", cls: "label", size: 13 }));
      }
      m.push(...box("a", 430, 80, 260, "pun kvadrat", f.stage ? `${num(r)}² = ${num(r * r)} ≤ x` : "?", f.stage ? "found" : "idle", r > 999 ? 14 : 16));
      m.push(...box("b", 430, 150, 260, "sledeći", f.stage > 1 ? `${num(r + 1)}² = ${num((r + 1) ** 2)} > x` : "?", f.stage > 1 ? "compare" : "idle", r > 999 ? 14 : 16));
      m.push(...box("c", 430, 220, 260, "rezultat", f.ok ? num(r) : "?", f.ok ? "found" : "idle"));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Kvadratni koren od 99 je 9,9498…, a odgovor je <b>9</b>. Decimale se odbacuju, ma koliko bile blizu jedinici. Isto pitanje bez ijedne decimale glasi: koji je najveći ceo broj r za koji važi r · r ≤ x?</p>
        <p>Ta druga rečenica je bolja polazna tačka. U njoj nema ničeg osim množenja i poređenja celih brojeva, pa nema ni zaokruživanja.</p>`],
      ["Ograničenja", `
        <p>Broj x je između 0 i 2³¹ − 1, dakle bilo koji nenegativan <code>i32</code>. Koren je najviše <b>46.340</b>, jer je 46.341² već veće od najvećeg <code>i32</code>.</p>
        <p>Gotove funkcije kao što su <code>sqrt</code>, <code>isqrt</code>, <code>powf</code> i operator <code>**</code> u drugim jezicima nisu dozvoljene. Vežba je upravo u tome da se napiše ono što one rade.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Prekoračenje.</b> Izraz <code>r * r</code> za r = 46.341 ne staje u <code>i32</code>. Rust u razvojnoj verziji tada prekida program, a u drugim jezicima se neprimetno dobije negativan broj, pa poređenje kaže „nije veće“.</li>
        <li><b>Za jedan manje od kvadrata.</b> Za x = 99 je koren skoro 10. Svako rešenje koje zaokružuje usput ovde lako pogreši za jedan. Zato je to početni primer.</li>
        <li><b>Nula i jedan.</b> Deljenje nulom, prazna pretraga i najviši bit broja koji nema nijedan bit: sve se to pojavi baš kod najmanjih brojeva.</li></ul>`],
      ["Odgovor raste zajedno sa x", `
        <p>Kad r raste, raste i r². Zato se svi brojevi dele na dva dela: do korena je kvadrat dovoljno mali, posle njega je prevelik, i nigde se to ne meša. Zbog te jedne osobine može da se traži ${concept("binarna-pretraga", "polovljenjem")}, umesto redom.</p>
        <p>Tri od četiri rešenja na ovoj stranici koriste nešto više od toga: kako se kvadrat menja kad se koren poveća, odnosno šta znači podeliti x pretpostavkom.</p>`],
    ],
  };

  // ---------- 1. redom ----------
  const linear = {
    id: "redom", tab: "1. Redom", name: "Redom", file: "linear", title: "Probaj 1, 2, 3 i tako dalje", height: 250,
    time: "O(√n)", space: "O(1)",
    lead: "Povećavaj koren za jedan dok kvadrat sledećeg broja ne pređe x.",
    pro: "Nema šta da se pogreši, a za sasvim male brojeve je i najbrže", con: "Za najveće brojeve 46.340 koraka",
    why: [["Prednost", "Direktan prevod definicije u kod."], ["Mana", "Svaki korak odbaci samo jednu mogućnost."]],
    frames({ x }) {
      const r = isqrt(x), f = [], COND = "while (root + 1) * (root + 1) <= x {", ADD = "root += 1;", all = r + 1 <= 12;
      const list = all ? Array.from({ length: r + 1 }, (_, i) => i + 1) : [1, 2, 3, 4, 5, null, r - 1, r, r + 1];
      const snap = (o) => f.push({ x, list, ...o });
      snap({ root: 0, c: 0, hl: ["let mut root = 0;", "let x = i64::from(x);"], say: "Koren kreće od nule, jer je 0² = 0 sigurno dovoljno malo. Broj x se prepisuje u <code>i64</code>, da kvadrat ne bi izašao iz opsega." });
      const steps = all ? r : 5;
      for (let i = 1; i <= steps; i++) snap({ root: i, now: i, c: i, hl: [COND, ADD], say: `${i}² = ${i * i}, a to ${i * i === x ? "je tačno" : "je manje od"} ${num(x)}. Koren je bar ${i}.${i === 1 ? " Pita se uvek za <b>sledeći</b> broj, pa je u <code>root</code> samo ono što je već potvrđeno." : ""}` });
      if (!all) snap({ root: r, now: r, c: r, hl: [COND, ADD], say: `Isto se ponovi još ${num(r - 5)} ${plural(r - 5, "put", "puta", "puta")}, i animacija to preskače. Program mora da prođe kroz sve, do ${num(r)}² = ${num(r * r)}.` });
      snap({ root: r, bad: r + 1, c: r + 1, hl: [COND], say: `${num(r + 1)}² = ${num((r + 1) ** 2)}, a to je više od ${num(x)}. Petlja staje, i <code>root</code> ostaje nepromenjen.${r + 1 > LARGEST ? " Baš ovaj kvadrat ne staje u <code>i32</code>: bez <code>i64</code> bi se program ovde prekinuo." : ""}` });
      snap({ root: r, bad: r + 1, ok: true, c: r + 1, answer: r, hl: ["root as i32"], say: `Vraća se <b>${num(r)}</b>, posle ${num(r + 1)} ${plural(r + 1, "poređenja", "poređenja", "poređenja")}.` });
      return f;
    },
    draw(f) {
      const n = f.list.length, long = f.list.includes(null), P = long ? 82 : 62, S = P - 6, x0 = C - (n * P - 6) / 2, m = [goal(f.x), counter(`poređenja: ${num(f.c)}`)];
      m.push(mark.text("sq", C, 160, f.list.at(-1) > 3162 ? "ispod broja je njegov kvadrat; najveći ne staju" : "ispod svakog broja je njegov kvadrat", { anchor: "middle", cls: "label", size: 13 }));
      f.list.forEach((v, i) => m.push(mark.cell("k" + i, x0 + i * P, 78, S, 40, v === null ? "…" : num(v), { size: v > 999 ? 14 : 17, sub: v === null ? "" : v * v > 9999999 ? "" : num(v * v), state: v === null ? "idle" : v === f.bad ? "compare" : f.ok && v === f.root ? "found" : v === f.now ? "active" : v <= f.root ? "seen" : "idle" })));
      return [...m, ...box("root", C - 90, 198, 180, "root", num(f.root), f.ok ? "found" : "active")];
    },
    article: [
      ["Ideja", `<p>Traži se najveći r za koji je r · r ≤ x. Najprostije je da se krene od nule i da se r povećava dok god može. Prvi broj koji ne prođe zaustavlja petlju, a onaj pre njega je odgovor.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga važi: kvadrat broja <code>root</code> nije veći od x. Za nulu je to očigledno, a povećava se samo kad je isto već provereno za sledeći broj. Kad petlja stane, sledeći broj ne prolazi. Pošto kvadrati samo rastu, ne prolazi ni nijedan posle njega.</p>`],
      ["Zašto se pita za sledeći", `
        <p>Druga moguća petlja je <code>while root * root &lt;= x { root += 1; }</code>. Ona stane na prvom koji je prevelik, pa na kraju mora da se oduzme jedan. I to je ispravno, ali se to oduzimanje lako zaboravi. Kad se pita za <code>root + 1</code>, promenljiva nikad nije pogrešna, pa nema ni popravke.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(√n).</b> Koraka ima koliko iznosi i sam koren: 9 za x = 99, 1.000 za milion, a 46.340 za najveći <code>i32</code>. To nije strašno i LeetCode ovo rešenje prihvata. Ali sa <code>i64</code> bi koraka bilo do tri milijarde.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Može i bez množenja", `
        <p>Razlike između susednih kvadrata su redom neparni brojevi: 1, 3, 5, 7… Zato koren može da se nađe i tako što se od x oduzimaju neparni brojevi dok ide, pa se prebroji koliko ih je bilo. Za 99: posle 1 + 3 + … + 17 = 81 ostaje 18, a sledeći neparni je 19. Oduzeto ih je devet, i to je odgovor.</p>
        <p>Koraka je isto toliko, pa je to varijanta ovog rešenja. Ali ista razlika kvadrata, uzeta u većim skokovima, vodi do ${concept("cifra-po-cifra", "rešenja bit po bit")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("i64-from", "<code>i64::from(x)</code>")} umesto <code>x as i64</code>: radi samo kad ne može ništa da se izgubi, pa greška u tipovima ne može da prođe neprimećeno.</li>
        <li>Nazad u <code>i32</code> ide <code>as</code>, jer se unapred zna da je koren najviše 46.340.</li></ul>`],
    ],
  };

  // ---------- 2. binarna pretraga ----------
  const A0 = 60, A1 = W - 60;
  const search = {
    id: "polovljenje", tab: "2. Binarna pretraga", name: "Binarna pretraga", file: "binary_search", title: "Prepolovi moguće odgovore", height: 270,
    time: "O(log n)", space: "O(1)",
    lead: "Ako je kvadrat sredine prevelik, otpada ceo gornji deo. Ako nije, otpada ceo donji.",
    pro: "Opšti postupak: radi za svako pitanje na koje je odgovor prvo „da“, pa „ne“", con: "Ishod poređenja je nepredvidiv, i procesor ga često pogrešno pogodi",
    why: [["Prednost", "Najviše 16 krugova za svaki <code>i32</code>."], ["Zamka", "Sredina mora da se zaokruži naviše, inače se petlja zaglavi."]],
    frames({ x }) {
      const top = Math.min(LARGEST, x), f = [];
      let low = 0, high = top, c = 0;
      const snap = (o) => f.push({ x, top, low, high, c, ...o });
      snap({ hl: ["let (mut low, mut high) = (0, LARGEST.min(x));"], say: `Odgovor je negde od 0 do ${num(top)}. ${x > LARGEST ? "Veći od 46.340 ne može da bude ni za jedan <code>i32</code>, pa kvadrat sredine sigurno staje u isti tip." : "Koren nikad nije veći od samog broja."}` });
      while (low < high) {
        const middle = high - half(high - low), ok = middle * middle <= x; c++;
        const from = high - low + 1;
        snap({ middle, hl: ["let middle = high - (high - low) / 2;", "if middle * middle <= x {"], say: `Sredina je ${num(middle)}${from === 2 ? ", veći od dva preostala broja" : ""}. Njen kvadrat je ${num(middle * middle)}, a to je ${middle * middle === x ? "tačno x" : ok ? "manje od x" : "više od x"}.` });
        if (ok) low = middle; else high = middle - 1;
        const left = high - low + 1;
        snap({ last: middle, good: ok, hl: [ok ? "low = middle;" : "high = middle - 1;"], say: ok
          ? `Svi brojevi ispod ${num(middle)} otpadaju, jer je on bolji od njih. Ali <b>on sam ostaje</b>: možda je baš on odgovor. Preostalo ih je ${num(left)}.`
          : `Otpada ${num(middle)} i sve iznad njega. Ovde sredina <b>ne</b> ostaje, jer je sigurno prevelika. ${left === 1 ? "Preostao je jedan." : `Preostalo ih je ${num(left)}.`}` });
      }
      snap({ ok: true, answer: low, hl: ["while low < high {"], say: `Ostao je samo jedan kandidat: <b>${num(low)}</b>. ${c ? `Krugova je bilo ${c}, umesto ${num(low + 1)} kod traženja redom.` : "Petlja se nije izvršila nijednom."}` });
      return f;
    },
    draw(f) {
      const at = (v) => A0 + (f.top ? v / f.top : 0.5) * (A1 - A0), a = at(f.low), b = Math.max(at(f.high) + 6, a + 6), y = 92;
      const m = [goal(f.x), counter(`krugova: ${f.c}`), mark.cell("all", A0, y, A1 - A0 + 6, 28, "", { state: "ghost" }), mark.cell("part", a, y, b - a, 28, "", { state: f.ok ? "found" : "active" })];
      m.push(mark.text("zero", A0, y - 10, "0", { anchor: "middle", cls: "label", size: 13 }), mark.text("end", A1, y - 10, num(f.top), { anchor: "middle", cls: "label", size: 13 }));
      if (f.middle != null) m.push(mark.pointer("mid", at(f.middle) + 3, y + 34, "middle", { state: f.middle ** 2 <= f.x ? "found" : "compare" }));
      const s = f.middle ?? f.last;
      return [...m, ...row(204, [["low", "low", num(f.low), f.ok ? "found" : f.good === true ? "active" : "idle"], ["sq", "middle²", s == null ? "" : num(s * s), s == null ? "ghost" : f.middle == null ? "seen" : s * s <= f.x ? "found" : "compare"], ["high", "high", num(f.high), f.ok ? "found" : f.good === false ? "active" : "idle"]], 180)];
    },
    article: [
      ["Ideja", `
        <p>Niz u kom se traži ne postoji, ali postoji uređen spisak mogućih odgovora: 0, 1, 2 i dalje. Na svaki se može odgovoriti sa „nije prevelik“ ili „prevelik je“, i prvo idu svi koji nisu, pa svi koji jesu. Traži se poslednji koji nije.</p>
        <p>To je ${concept("binarna-pretraga", "binarna pretraga")} <b>po odgovoru</b>. Isti oblik imaju i pitanja poput „koliko najmanje dana treba“ ili „koliki najveći komad može da se iseče“.</p>`],
      ["Zašto je tačno", `
        <p>U svakom krugu važi ista rečenica: odgovor je između <code>low</code> i <code>high</code>, i oba su uključena.</p>
        <ul><li>Ako je kvadrat sredine najviše x, odgovor je sredina ili nešto veće. Zato <code>low = middle</code>.</li>
        <li>Ako je kvadrat veći od x, odgovor je sigurno manji. Zato <code>high = middle - 1</code>.</li></ul>
        <p>Deo se u svakom krugu smanji bar za jedan broj, pa petlja mora da stane, a tada je ostao samo jedan kandidat.</p>`],
      ["Zašto sredina ide naviše", `
        <p>Neka su ostali 9 i 10, a x je 100. Uobičajena sredina <code>low + (high - low) / 2</code> je 9. Kvadrat je u redu, pa se upiše <code>low = 9</code>, a to je isto stanje kao malopre. Petlja se vrti zauvek.</p>
        <p>Pravilo se lako pamti: ako se u nekoj grani piše <code>low = middle</code>, bez + 1, sredina se zaokružuje naviše. Ako se piše <code>high = middle</code>, zaokružuje se naniže.</p>`],
      ["Prekoračenje", `
        <p>Da je gornja granica sam x, prva sredina bi bila oko milijarde, a njen kvadrat ne staje ni blizu u <code>i32</code>. Tada bi trebao <code>i64</code> ili poređenje <code>middle &lt;= x / middle</code>, sa sporim deljenjem. Ovde je dovoljna jedna konstanta: koren nijednog <code>i32</code> nije veći od 46.340, a 46.340² staje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Mogućih odgovora je najviše 46.341, a to je 16 polovljenja. Za x = 99 ih je do 7.</p>
        <p><b>Memorija, O(1).</b></p>
        <p>Samo množenje je jeftino. Skupo je grananje: da li je sredina prevelika zavisi od x i ne liči ni na kakav obrazac, pa procesor u proseku pogreši u svakom drugom krugu. Promašaj košta više od celog ostatka kruga. O tome govori stranica ${concept("pretraga-bez-grananja", "Pretraga bez grananja")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("const", "<code>const</code>")} unutar funkcije je vidljiv samo u njoj, pa ostaje zajedno sa kodom i kad se on prekopira.</li>
        <li><code>LARGEST.min(x)</code> je isto što i <code>x.min(LARGEST)</code>. Za x = 0 daje prazan raspon, i petlja se odmah završi.</li></ul>`],
    ],
  };

  // ---------- 3. bit po bit ----------
  const BP = 44;
  const bits = {
    id: "bitovi", tab: "3. Bit po bit", name: "Bit po bit", file: "bit_by_bit", title: "Za svaki bit korena: staje ili ne", height: 290,
    time: "O(log n)", space: "O(1)",
    lead: "Koren se gradi od najvišeg bita. Bit se uključuje ako se za njega u ostatku nađe dovoljno mesta, a za to nije potrebno nijedno množenje.",
    pro: "Samo sabiranje, oduzimanje i pomeranje, i uvek isto vreme", con: "Za male brojeve obilazi i bitove koji sigurno nisu potrebni",
    why: [["Prednost", "Radi i na procesoru bez množenja i deljenja."], ["Ključ", "(r + b)² − r² = 2rb + b², pa kvadrat ne mora da se računa iz početka."]],
    frames({ x }) {
      const f = [], FIT = "let fits = rest >= growth;", GROW = "let growth = root + bit;";
      const TAKE = "rest -= if fits { growth } else { 0 };", NEXT = "root = (root >> 1) + if fits { bit } else { 0 };";
      let rest = x, r = 0;
      const chosen = Array(16).fill(null), snap = (o) => f.push({ x, rest, r, bits: [...chosen], ...o });
      snap({ hl: ["let mut rest = x;", "let mut root = 0;"], say: "Koren staje u 16 bita. Kreće se od najvišeg, koji vredi 32.768, a ceo broj x je na početku nepokriven ostatak." });
      let p = 15;
      const first = x ? half(log2(x)) : -1;
      if (first < 15) {
        for (; p > first && p > 0; p--) chosen[p] = 0;
        if (first < 0) { chosen[0] = 0; p = -1; }
        const n = chosen.filter((b) => b === 0).length;
        snap({ hl: [FIT], say: `${first < 0 ? "Ostatak je nula, pa ne staje nijedan od šesnaest bitova." : `Kvadrati prvih ${n} ${plural(n, "bita", "bita", "bitova")} su veći od ${num(x)}, pa su svi nule. Program ih obilazi jedan po jedan, a animacija ih preskače.`}` });
      }
      for (; p >= 0; p--) {
        const b = 2 ** p, growth = 2 * r * b + b * b, fits = rest >= growth;
        snap({ now: p, growth, fits, hl: [GROW, FIT], say: r === 0
          ? `Bit ${num(b)}: koren je do sada 0, pa bi kvadrat porastao za ${num(b)}² = ${num(growth)}. Ostatak je ${num(rest)}, i to ${fits ? "staje" : "ne staje"}.`
          : `Bit ${num(b)}: kvadrat bi sa ${num(r)}² porastao na ${num(r + b)}², dakle za 2 · ${num(r)} · ${num(b)} + ${num(b)}² = ${num(growth)}. Ostatak je ${num(rest)}, pa ${fits ? "staje" : "<b>ne staje</b>"}.${!fits && growth - rest === 1 ? " Fali samo jedan." : ""}` });
        chosen[p] = fits ? 1 : 0;
        if (fits) { rest -= growth; r += b; }
        snap({ last: p, hl: [TAKE, NEXT], say: fits ? `Bit je uključen: koren je sada ${num(r)}, a od ostatka je oduzeto ${num(growth)}. Novi ostatak, ${num(rest)}, je tačno x − ${num(r)}².` : `Bit ostaje nula, i ni koren ni ostatak se ne menjaju. Od broja se oduzima 0, da bi se radilo isto i kad staje i kad ne staje.` });
      }
      snap({ ok: true, answer: r, hl: ["pub fn my_sqrt"], say: `Svi bitovi su rešeni. Koren je <b>${num(r)}</b>, a ostatak ${num(rest)} je ono što fali do tačnog: ${num(r)}² + ${num(rest)} = ${num(x)}.` });
      return f;
    },
    draw(f) {
      const x0 = C - (16 * BP - 6) / 2, m = [goal(f.x)];
      for (let i = 0; i < 16; i++) {
        const p = 15 - i, v = f.bits[p];
        m.push(mark.text("w" + p, x0 + i * BP + 19, 72, 2 ** p, { anchor: "middle", cls: "label", size: 11 }));
        m.push(mark.cell("b" + p, x0 + i * BP, 80, BP - 6, 40, v ?? "", { state: p === f.now ? "active" : v === 1 ? "found" : v === 0 ? "seen" : "idle", size: 18 }));
      }
      m.push(...row(172, [["r", "koren do sada", num(f.r), f.ok ? "found" : "idle"], ["rest", "rest", num(f.rest), f.last != null && f.bits[f.last] ? "active" : "idle"], ["grow", "growth", f.growth == null ? "" : num(f.growth), f.growth == null ? "ghost" : f.fits ? "found" : "compare"]], 180));
      if (f.growth != null) m.push(mark.text("cmp", C, 254, f.fits ? "rest ≥ growth: staje" : "rest < growth: ne staje", { anchor: "middle", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Koren od najvećeg <code>i32</code> ima 16 binarnih cifara. Kreće se od najviše i za svaku se pita: ako je uključim, da li je kvadrat i dalje najviše x? Ako jeste, cifra je 1, inače je 0. To je ${concept("cifra-po-cifra", "cifra po cifra")}, samo u binarnom zapisu.</p>
        <p>Isti postupak se nekada učio u školi za decimalne brojeve, sa parovima cifara potpisanim jedan ispod drugog. U binarnom je lakši, jer cifra može da bude samo 0 ili 1, pa se ne pogađa.</p>`],
      ["Kako se izbegne množenje", `
        <p>Neka je do sada nađeno r, a ispituje se bit vrednosti b. Kvadrat raste za</p>
        <pre>(r + b)² − r² = 2rb + b²</pre>
        <p>U <code>rest</code> se čuva x − r², pa je dovoljno uporediti ga sa tim porastom. Pošto je b stepen dvojke, množenje sa b je pomeranje. Kod ide i korak dalje: promenljiva <code>root</code> ne čuva r, nego već pripremljeno 2rb, pa je porast samo <code>root + bit</code>.</p>`],
      ["Zašto je root >> 1 tačno", `
        <p>Sledeći bit vredi upola manje. Ako je u <code>root</code> bilo 2rb, za novo b' = b / 2 treba 2rb' = rb, dakle pola od starog.</p>
        <p>Ako je bit uključen, novo r je r + b, pa treba 2(r + b)b' = rb + b². Zato se u tom slučaju dodaje <code>bit</code>, koji u kodu ima vrednost b². Posle poslednjeg kruga je pomeranja bilo tačno toliko da u <code>root</code> ostane sam koren.</p>`],
      ["Zašto sme da se kreće od najvišeg", `
        <p>Uključen bit se više nikad ne isključuje. To sme zato što bit vrednosti b vredi više od svih nižih zajedno: njihov zbir je b − 1. Ako b staje, rešenje bez njega bi bilo manje od r + b, pa ne bi bilo najveće. Pohlepni izbor je ovde tačan izbor.</p>`],
      ["Bez grananja", `
        <p>Da li bit staje zavisi od x i ne može da se predvidi. Zato se ne piše <code>if fits { rest -= growth; … }</code>, nego se oduzima ili <code>growth</code> ili nula. Prevodilac od toga obično napravi izbor bez skoka, pa nema ni promašaja. Posledica je vreme koje je isto za svaki broj. Vidi ${concept("pretraga-bez-grananja", "Pretraga bez grananja")}.</p>
        <p>Petlja zato i nema raniji izlaz. Da kreće od najvišeg bita broja x, za male brojeve bi imala manje krugova, ali bi njihov broj bio svaki put drugačiji. U probi je to za velike brojeve bilo sporije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Uvek 16 krugova, po jedan za svaki bit korena, sa nekoliko sabiranja i pomeranja.</p>
        <p><b>Memorija, O(1).</b></p>
        <p>Prednost ovog postupka je što traži samo najprostije operacije. Zato se koristi na malim procesorima koji nemaju deljenje, i u samom hardveru.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..16).rev()</code> ide od 15 do 0. Vidi ${concept("rev", "rev")}.</li>
        <li><code>if</code> je izraz koji ima vrednost, pa može da stoji usred računa: <code>rest -= if fits { growth } else { 0 };</code></li>
        <li><code>1 &lt;&lt; (2 * place)</code> je najviše 2³⁰. Zbir <code>root + bit</code> zato uvek staje u <code>i32</code>.</li></ul>`],
    ],
  };

  // ---------- 4. Njutn ----------
  const newton = {
    id: "njutn", tab: "4. Njutn", name: "Njutnova metoda", file: "newton", title: "Pravougaonik koji postaje kvadrat", height: 350, best: true, technique: ["Newton's method"], fromLeft: true,
    time: "O(log log n)", space: "O(1)",
    lead: "Ako je pretpostavka prevelika, x podeljeno njome je premalo. Prosek ta dva broja je mnogo bolja pretpostavka.",
    pro: "Broj tačnih cifara se u svakom koraku udvostruči, pa su dovoljna tri deljenja", con: "Zaokruživanje ume da ostavi broj za jedan veći, pa treba završna provera",
    why: [["Zašto je izabrano", "Najmanje koraka, a njihov broj ne zavisi od x."], ["Zamka", "Za x = 99 poslednji korak daje 10. Bez provere na kraju je odgovor pogrešan."]],
    frames({ x }) {
      const f = [], rows = [], HALF = "root = (root + x / root) / 2;", START = "let mut root = ((1 << k) + (x >> k)) / 2;", LAST = "root - i32::from(wide * wide > i64::from(x))";
      const snap = (o) => f.push({ x, rows: rows.map((r) => ({ ...r })), ...o });
      if (x === 0) {
        snap({ root: 0, ok: true, answer: 0, hl: ["if x == 0 {"], say: "Nula nema nijednu jedinicu u binarnom zapisu, pa ni najviši bit. Njen koren je <b>0</b>, i to se vraća odmah." });
        return f;
      }
      const digits = log2(x) + 1, k = Math.ceil(digits / 2);
      const q0 = Math.floor(x / 2 ** k);
      rows.push({ root: 2 ** k });
      snap({ hl: ["let k = (x.ilog2() + 1).div_ceil(2);"], say: `Broj ${num(x)} ima ${digits} ${plural(digits, "binarnu cifru", "binarne cifre", "binarnih cifara")}, a koren ih ima upola manje, dakle najviše ${k}. Zato je koren manji od 2 na ${k}, što je <b>${num(2 ** k)}</b>. To je prva pretpostavka: prevelika, ali ni dvaput.` });
      let root = half(2 ** k + q0);
      Object.assign(rows[0], { q: q0, next: root, free: true });
      snap({ hl: [START], say: `Kad bi ${num(2 ** k)} bio koren, i x / ${num(2 ** k)} bi bilo isto toliko. A nije: dobije se ${num(q0)}. Pravi koren je između ta dva, pa se uzima prosek, ${num(root)}. Deljenje stepenom dvojke je samo pomeranje bitova, pa je ovaj korak skoro besplatan.` });
      for (let i = 0; i < 3; i++) {
        const q = Math.floor(x / root), next = half(root + q), up = next > root, same = next === root, big = root * root > x;
        rows.push({ root, q });
        snap({ hl: [HALF], say: `${i + 1}. korak: ${num(x)} / ${num(root)} = ${num(q)}${x % root ? " (zaokruženo naniže)" : ""}. ${root === q ? "Stranice su jednake, i na cele brojeve se to više ne može popraviti." : big ? `Pretpostavka je ${num(root - q)} veća od količnika, pa je još prevelika.` : "Sada je količnik veći, dakle pretpostavka nije prevelika."}` });
        Object.assign(rows.at(-1), { next });
        snap({ hl: [HALF], say: `Prosek je (${num(root)} + ${num(q)}) / 2 = ${num(next)}${(root + q) % 2 ? ", opet zaokruženo naniže" : ""}. ${up ? `<b>Pretpostavka je porasla</b>, sa ${num(root)} na ${num(next)}. To se dešava samo kad je koren već nađen, a x je za jedan manji od sledećeg kvadrata.` : same ? "Ništa se ne menja: broj se ustalio." : i === 0 ? "Pravougaonik je sada mnogo bliži kvadratu." : "Razlika se opet naglo smanjila."}` });
        root = next;
      }
      const over = root * root > x, v = over ? root - 1 : root;
      snap({ check: root, over, hl: ["let wide = i64::from(root);", LAST], say: `Završna provera: ${num(root)}² = ${num(root * root)}, a to je ${over ? `<b>više</b> od ${num(x)}. Zaokruživanje je ostavilo broj za jedan veći` : `${sign(root * root, x) === "=" ? "tačno" : "manje od"} ${num(x)}, pa popravka nije potrebna`}.${root > LARGEST ? " Taj kvadrat ne staje u <code>i32</code>, i zato se računa u <code>i64</code>." : ""}` });
      snap({ check: root, over, v, ok: true, answer: v, hl: [LAST], say: `${over ? `Oduzima se jedan. ` : ""}Odgovor je <b>${num(v)}</b>, posle tri deljenja. Toliko ih je za svako x, i za 5 i za dve milijarde.` });
      return f;
    },
    draw(f) {
      const m = [goal(f.x)], X = [24, 170, 316], WID = 124, Y = (i) => 74 + i * 48;
      ["root", "x / root", "prosek"].forEach((t, i) => m.push(mark.text("h" + i, X[i] + WID / 2, 62, t, { anchor: "middle", cls: "label", size: 13 })));
      f.rows.forEach((r, i) => {
        const now = i === f.rows.length - 1 && f.check == null;
        m.push(mark.cell("r" + i, X[0], Y(i), WID, 36, num(r.root), { state: now && r.next == null ? "active" : "seen", size: 16 }));
        if (r.q != null) m.push(mark.cell("q" + i, X[1], Y(i), WID, 36, num(r.q), { state: now && r.next == null ? "compare" : "seen", size: 16 }));
        if (r.next != null) m.push(mark.cell("n" + i, X[2], Y(i), WID, 36, num(r.next), { state: now ? "active" : "seen", size: 16 }));
      });
      const last = f.rows.at(-1);
      if (last) {
        // Površina je stalno x; jedinica je takva da gotov kvadrat ima stranicu 110.
        const s = Math.sqrt(f.x), a = f.v ?? f.check ?? last.next ?? last.root, b = f.check != null ? (f.v ?? f.check) : last.next == null ? (last.q ?? Math.floor(f.x / last.root)) : Math.floor(f.x / last.next);
        const w = Math.max(8, Math.min(236, (a / s) * 110)), h = Math.max(8, Math.min(190, (b / s) * 110));
        m.push(mark.cell("rect", 606 - w / 2, 158 - h / 2, w, h, "", { state: f.ok ? "found" : f.over ? "compare" : "active" }));
        m.push(mark.text("rt", 606, 250, f.check != null ? `${num(a)} × ${num(a)}` : `${num(a)} × ${num(b)}`, { anchor: "middle", size: 15 }));
      }
      if (f.check != null) m.push(...box("chk", 24, 294, 270, "provera", `${num(f.check)}² ${f.over ? ">" : "≤"} x`, f.over ? "compare" : "found", 16));
      if (f.ok) m.push(...box("res", 316, 294, 124, "rezultat", num(f.answer), "found"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zamisli pravougaonik površine x čija je jedna stranica <code>root</code>. Druga mora da bude x / root. Ako su stranice jednake, to je kvadrat, i <code>root</code> je koren. Ako nisu, jedna je duža od korena, a druga kraća. Nova stranica je njihov prosek, pa je pravougaonik sve bliži kvadratu.</p>
        <p>Ovaj postupak je star oko dve hiljade godina i pripisuje se Heronu. Danas se vidi kao poseban slučaj opšte ${concept("njutnova-metoda", "Njutnove metode")} za traženje nule funkcije r² − x.</p>`],
      ["Zašto je tako brzo", `
        <p>Neka je pretpostavka veća od korena za mali deo e. Posle jednog koraka je greška otprilike e² / 2. Dakle, greška od 2 % postane 0,02 %, a zatim dva stomilionita dela. Broj tačnih cifara se svaki put <b>udvostruči</b>.</p>
        <pre>početak        najviše 100 % iznad korena
posle 1 (pomeranje)      25 %
posle 2                   2,5 %
posle 3                   0,03 %
posle 4                   0,000005 %</pre>
        <p>Koren je najviše 46.340, pa je poslednja greška mnogo manja od jedan. Zato su posle besplatnog koraka dovoljna tri deljenja, za svaki <code>i32</code>.</p>`],
      ["Dobar početak vredi više od koraka", `
        <p>Često se vidi verzija koja kreće od samog x. Dok je pretpostavka daleko od korena, jedan korak je samo prepolovi, pa se za velike brojeve potroši petnaestak deljenja pre nego što nastupi ubrzanje. Tada je složenost O(log n).</p>
        <p>Ovde početak dolazi iz ${concept("leading-zeros-i-ilog2", "broja binarnih cifara")}: koren ima upola manje cifara od x. Pretpostavka 2<sup>k</sup> je zato najviše duplo veća. Uz to je deljenje sa 2<sup>k</sup> obično ${concept("pomeranje-bitova", "pomeranje")}, pa se prvi korak dobija skoro za ništa.</p>`],
      ["Zaokruživanje i završna provera", `
        <p>Sa celim brojevima se i količnik i prosek zaokružuju naniže. Prosek dva pozitivna broja nikad nije manji od korena njihovog proizvoda, i odatle sledi da pretpostavka ni zaokružena ne može da padne ispod traženog celog dela. Greška je dakle moguća samo naviše.</p>
        <p>I stvarno se dešava. Za x = 99 se stigne do tačnog 9, ali je 99 / 9 = 11, pa je prosek 10. Kad god je x za jedan manji od potpunog kvadrata, pretpostavka naizmenično ide gore pa dole. Zato je na kraju jedna provera i, po potrebi, oduzimanje jedinice.</p>
        <p>Da su tri koraka uvek dovoljna nije ostavljeno proceni: test <code>every_number</code> prolazi kroz <b>svih</b> 2.147.483.648 dozvoljenih brojeva.</p>`],
      ["Uobičajena petlja sa uslovom", `
        <p>Češće se piše petlja koja staje kad nova pretpostavka više nije manja od stare. Ona je tačna za svaku širinu broja i ne traži završnu proveru. Ali troši bar jedno deljenje više, samo da bi videla da je gotova, a broj krugova joj zavisi od x, pa procesor na izlazu često promaši. U probnom merenju je na velikim brojevima bila skoro dvaput sporija.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log log n).</b> Broj tačnih cifara se udvostručava, a treba ih log n, pa je koraka log log n. U ovom kodu je to upisano kao stalan broj: tri deljenja za 31 bit. Za 64 bita bi trebalo jedno više.</p>
        <p><b>Memorija, O(1).</b></p>
        <p>Deljenje je najsporija od osnovnih operacija nad celim brojevima, na ovom procesoru više od dvadeset taktova. Zato je važno da ih ima malo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("leading-zeros-i-ilog2", "<code>ilog2</code>")} je položaj najvišeg bita. Za nulu prekida program, pa je ona obrađena ranije.</li>
        <li><code>div_ceil(2)</code> je deljenje zaokruženo naviše. Postoji za tipove bez znaka, a <code>ilog2</code> vraća baš <code>u32</code>.</li>
        <li><code>i32::from(uslov)</code> od <code>bool</code> pravi 0 ili 1, pa se oduzima bez grananja.</li>
        <li><code>root</code> nikad nije nula: najmanje je (2 + 0) / 2 = 1. Zato deljenje u petlji ne može da prekine program.</li></ul>`],
    ],
  };

  LC.start({
    number: 69, title: "Sqrt(x)", difficulty: "Lako", url: "https://leetcode.com/problems/sqrtx/",
    meta: {
      date: "2026-12-13", card: "samo vežba: to je ugrađeni isqrt", summary: "Nađi ceo deo kvadratnog korena, bez gotovih funkcija za koren i stepen.",
      topics: ["Math", "Bit manipulation"],
      techniques: ["Binary search", "Digit by digit", "Brute force", "Newton's method", "Branchless search"],
      structures: ["Array"],
      rust: ["const", "i64::from", "leading_zeros and ilog2", "Bit shifts", "rev"],
    },
    input: {
      fields: [{ id: "x", label: "x", size: 12 }],
      presets: [
        { label: "Za jedan manje od 100", values: { x: "99" } },
        { label: "LeetCode 1", values: { x: "4" } },
        { label: "LeetCode 2", values: { x: "8" } },
        { label: "Potpun kvadrat", values: { x: "144" } },
        { label: "Milion", values: { x: "1000000" } },
        { label: "Najveći i32", values: { x: "2147483647" } },
        { label: "Za jedan manje od 46340²", values: { x: "2147395599" } },
        { label: "Jedan", values: { x: "1" } },
        { label: "Nula", values: { x: "0" } },
      ],
      parse(v) {
        const s = v.x.trim();
        if (!/^\d+$/.test(s)) throw new Error("x: potreban je nenegativan ceo broj.");
        const x = Number(s);
        if (x > MAX) throw new Error("x mora da stane u i32, dakle najviše 2147483647.");
        return { x };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), kind = r(4);
        if (kind === 0) return { x: r(170) };
        if (kind === 1) return { x: Math.max(0, r(LARGEST + 1) ** 2 - r(2)) };
        return { x: kind === 2 ? Math.floor(2 ** (rnd() * 31)) : r(MAX) };
      },
      valid: ({ x }, v) => Number.isInteger(v) && v >= 0 && v * v <= x && (v + 1) * (v + 1) > x,
    },
    scenes: [task, linear, search, bits, newton],
    compare: {
      nLabel: "vrednost broja x",
      layouts: [["random", "nasumičan broj"], ["square", "za jedan manje od kvadrata"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ovde n nije dužina ulaza, nego veličina broja: u svakom pozivu je x drugi, između n / 2 i n. U drugom rasporedu je x zaokružen na broj za jedan manji od potpunog kvadrata.",
      verdictTitle: "Izabrano: Njutnova metoda",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ratio = (a, b) => num(Math.round((a / b) * 10) / 10);
        const g = bench.random.at(-1), m = at("random", 1e6), lost = bench.random.filter((r) => r.linear < r.newton), h = lost.at(-1);
        const slow = Math.max(...bench.random.map((r) => r.newton), ...bench.square.map((r) => r.newton));
        return `<p>Za najveće brojeve traje ${round(g.newton)} ns, a najsporiji izmeren slučaj je ${round(slow)} ns. Ima i najbolju složenost: posle prvog koraka, koji je samo pomeranje, dovoljna su tri deljenja za svaki <code>i32</code>.</p>
        <ul><li><b>Zašto ne redom:</b> za milion traje ${round(m.linear)} ns, a za najveće brojeve ${round(g.linear / 1000)} µs. To je ${num(Math.round(g.linear / g.newton / 100) * 100)} puta duže.</li>
        <li><b>Zašto ne binarna pretraga:</b> ima 16 krugova, a ishod svakog je nepredvidiv. Za najveće brojeve traje ${round(g.binary_search)} ns, ${ratio(g.binary_search, g.newton)} puta duže.</li>
        <li><b>Zašto ne bit po bit:</b> najbliže je, sa ${round(g.bit_by_bit)} ns, što je ${ratio(g.bit_by_bit, g.newton)} puta duže. Bilo bi bolji izbor na procesoru bez brzog deljenja.</li>
        <li><b>Gde izabrano gubi:</b> ${h ? `na malim brojevima. Za x do ${num(h.n)} je najbrže brojanje redom: ${round(h.linear)} prema ${round(h.newton)} ns. Razlika je nekoliko nanosekundi, a već za hiljadu se odnos obrne.` : "nigde na izmerenim veličinama."}</li></ul>`;
      },
      article: [
        ["Od istog pitanja do četiri odgovora", `
          <p>Sva rešenja traže najveći r sa r² ≤ x, a razlikuju se po tome šta iz jednog koraka saznaju.</p>
          <ul><li><b>Redom</b> saznaje da jedan broj nije prevelik.</li>
          <li><b>Binarna pretraga</b> saznaje u kojoj je polovini odgovor. To je jedan bit korena po krugu.</li>
          <li><b>Bit po bit</b> saznaje isto toliko, ali bez množenja i bez grananja.</li>
          <li><b>Njutn</b> ne pita samo „da li je preveliko“, nego i „koliko“. Deljenje mu kaže gde otprilike koren jeste, pa broj poznatih bitova u svakom koraku udvostruči.</li></ul>`],
        ["Ista složenost, različito vreme", `
          <p>Binarna pretraga i bit po bit su oba O(log n), sa po 16 krugova. Razlika u vremenu dolazi od procesora: on pogađa ishod svakog grananja i unapred radi dalje, a kad pogreši, taj posao baca. U binarnoj pretrazi je svaki ishod novina. Bit po bit radi isto i kad bit staje i kad ne staje, pa nema šta da se pogađa.</p>
          <p>To se vidi i na grafikonu: dva rešenja bez grananja imaju skoro vodoravne linije.</p>`],
        ["Da li je O(log log n) nešto stvarno", `
          <p>Za 31 bit je log n oko 31, a log log n oko 5. Sa tako malim brojevima složenost sama ne odlučuje, jer je jedno deljenje skupo kao desetak sabiranja. Zato je presudilo merenje. Kod brojeva od hiljadu cifara bi razlika bila ogromna, i tamo se zaista koristi Njutn.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>U stvarnom programu:</b> <code>x.isqrt()</code>, gotova metoda za cele brojeve. Zadatak je zabranjuje, a program ne.</li>
          <li><b>Kad se pitanje promeni:</b> binarna pretraga. Treći koren, najmanji kapacitet, najveća dužina: menja se samo uslov.</li>
          <li><b>Na malom procesoru bez deljenja:</b> bit po bit.</li>
          <li><b>Za ogromne brojeve:</b> Njutn, jer se preciznost po koraku udvostručava.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>(x as f64).sqrt() as i32</code>.</b> Za <code>i32</code> je uvek tačno, jer ${concept("f64", "f64")} ima 53 značajna bita. Ali to je baš ono što zadatak zabranjuje. Za <code>u64</code> više ne bi bilo tačno: veliki brojevi se pri pretvaranju zaokruže.</li>
          <li><b><code>x.isqrt()</code>.</b> Zabranjeno iz istog razloga.</li>
          <li><b>Njutn od x i Njutn sa uslovom.</b> Ista ideja sa slabijim početkom, odnosno sa jednim deljenjem više. Razlika je objašnjena uz izabrano rešenje.</li>
          <li><b>Binarna pretraga koja dodaje stepene dvojke.</b> Proba 32.768, pa 16.384 i tako dalje, i pamti ono što staje. To je bit po bit, samo što se kvadrat svaki put množi ispočetka.</li>
          <li><b>Zbir neparnih brojeva.</b> Pomenut je uz prvo rešenje: isti broj koraka, samo bez množenja.</li>
          <li><b>Preko logaritma,</b> kao e na (ln x / 2). Zaokruživanje bi za potpune kvadrate umelo da da broj za jedan manji, pa bi opet trebala provera.</li></ul>`],
      ],
    },
  });
})();
