// Valid Perfect Square: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, MAX = 2147483647, LARGEST = 46340, SMALL = 168, SQUARES = [0, 1, 4, 9];
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const num = (n) => n.toLocaleString("sr-Latn");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const half = (n) => Math.floor(n / 2);
  const isqrt = (x) => { let r = Math.floor(Math.sqrt(x)); while (r * r > x) r--; while ((r + 1) ** 2 <= x) r++; return r; };
  const yes = (v) => (v ? "da" : "ne");

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, C, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const goal = (x) => center("goal", 28, `num = ${num(x)}`, 20);
  const box = (key, x, y, w, name, text, state) => [label("t" + key, x + w / 2, y - 9, name, { anchor: "middle", size: 13 }), mark.cell(key, x, y, w, 42, text, { state, size: Math.min(18, Math.floor((w - 12) / (Math.max(1, String(text).length) * 0.6))) })];
  /** Pločica i u kvadratu: sloj po sloj, tako da prvih r² uvek čini kvadrat r × r. */
  const spot = (i) => { const r = isqrt(i), k = i - r * r; return k <= r ? [k, r] : [r, 2 * r - k]; };
  const SIDE = 13, S = 15, TX = 60, TY = 50;
  const tile = (i, state) => { const [row, col] = spot(i); return mark.cell("p" + i, TX + col * S, TY + row * S, S - 2, S - 2, "", { state }); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li se pločice slažu u pun kvadrat", height: 280,
    lead: "Dat je pozitivan ceo broj <b>num</b>. Da li postoji ceo broj koji pomnožen sam sobom daje baš num? Gotova funkcija za koren nije dozvoljena.",
    frames({ x }) {
      const r = isqrt(x), rest = x - r * r, ok = rest === 0, f = [], s = (o) => f.push(o);
      s({ stage: 0, say: `Zamisli ${num(x)} ${plural(x, "istu pločicu", "iste pločice", "istih pločica")}. Pitanje je može li od <b>svih</b> da se složi pun kvadrat, a da nijedna ne ostane.${x > SMALL ? " Toliko ne može da se nacrta, pa su na slici samo brojevi." : ""}` });
      s({ stage: 1, say: `Kvadrat ${num(r)} × ${num(r)} troši ${num(r * r)}. ${ok ? "To je tačno koliko ih ima." : `Ostaje ${num(rest)}, pa ovaj kvadrat nije dovoljno velik.`}` });
      s({ stage: 2, say: `Sledeći, ${num(r + 1)} × ${num(r + 1)}, traži ${num((r + 1) ** 2)}, a to je ${num((r + 1) ** 2 - x)} više nego što ih ima. ${ok ? "Prethodni je, dakle, jedini koji odgovara." : `Između ${num(r)} i ${num(r + 1)} nema drugog celog broja.`}` });
      const approx = Math.sqrt(x).toFixed(3).replace(".", ",");
      s({ stage: 3, say: ok ? `Koren je tačno ${num(r)}, bez ijedne decimale.` : `Decimalni koren je oko ${approx}. Zaokružen, postaje ${num(Math.round(Math.sqrt(x)))}, i tu se gubi baš ono što se pita. Zato se ne gleda koliko je koren blizu, nego da li je kvadrat celog broja <b>tačno</b> num.` });
      s({ stage: 4, answer: ok, say: `Odgovor je <b>${yes(ok)}</b>. ${ok ? `${num(r)} · ${num(r)} = ${num(x)}.` : `Broj ${num(x)} je između dva susedna kvadrata, ${num(r * r)} i ${num((r + 1) ** 2)}.${(r + 1) ** 2 - x === 1 ? " Do većeg fali samo jedan: baš takvi brojevi otkrivaju grešku u zaokruživanju." : ""}`}` });
      return f;
    },
    draw(f, { x }) {
      const r = isqrt(x), m = [goal(x)], ok = r * r === x;
      if (x <= SMALL) {
        for (const i of range(x)) m.push(tile(i, f.stage === 0 ? "idle" : i < r * r ? "found" : "compare"));
        if (f.stage >= 2) for (let i = x; i < (r + 1) ** 2; i++) m.push(tile(i, "ghost"));
      } else m.push(mark.cell("sq", 80, 80, 150, 150, f.stage ? `${num(r)}²` : "?", { size: 20, state: f.stage ? (ok ? "found" : "compare") : "idle" }));
      m.push(...box("a", 430, 70, 280, "najveći kvadrat koji staje", f.stage ? `${num(r)}² = ${num(r * r)}` : "?", f.stage ? (ok ? "found" : "seen") : "idle"));
      m.push(...box("b", 430, 142, 280, "sledeći", f.stage > 1 ? `${num(r + 1)}² = ${num((r + 1) ** 2)}` : "?", f.stage > 1 ? "seen" : "idle"));
      m.push(...(f.stage === 3 ? box("c", 430, 214, 280, "decimalni koren", ok ? num(r) : `≈ ${Math.sqrt(x).toFixed(3).replace(".", ",")}`, "active") : box("c", 430, 214, 280, "odgovor", f.stage > 3 ? yes(ok) : "?", f.stage > 3 ? (ok ? "found" : "compare") : "idle")));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za 16 je odgovor „da“, jer je 4 · 4 = 16. Za 14 je „ne“: 3 · 3 je premalo, a 4 · 4 previše. Traži se samo da ili ne, a koren se usput sazna.</p>`],
      ["Po čemu se razlikuje od korena", `
        <p>U zadatku <a href="../leetcode_0069_sqrt/index.html">Sqrt(x)</a> se vraća koren zaokružen naniže. Kad se on zna, i ovaj zadatak je gotov: dovoljno je kvadrirati ga i uporediti. Ali pitanje je ovde slabije, i to može da se iskoristi. Za većinu brojeva se „ne“ vidi i bez korena, iz poslednje četiri binarne cifre. Izabrano rešenje počinje baš od toga.</p>`],
      ["Granice", `
        <p>Broj je od 1 do 2³¹ − 1, dakle svaki pozitivan <code>i32</code>. Najveći kvadrat među njima je 46.340² = 2.147.395.600. Sledeći, 46.341², više ne staje u taj tip.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Prekoračenje.</b> Kvadrat prevelike pretpostavke se preliva. U razvojnoj verziji program stane, a u završnoj dobije besmislen broj i nastavi.</li>
        <li><b>Za jedan manje od kvadrata.</b> Koren broja 80 je 8,94. Rešenje koje usput zaokružuje lako stigne do 9 i poveruje da je pogodilo. Zato je 80 početni primer.</li>
        <li><b>Jedinica.</b> Najmanji ulaz je i sam kvadrat, a petlje sa uslovom „manje od polovine“ ga često preskoče.</li></ul>`],
    ],
  };

  // ---------- 1. neparni ----------
  const odd = {
    id: "neparni", tab: "1. Neparni sabirci", name: "Neparni sabirci", file: "odd_numbers", technique: ["Arithmetic series"], title: "Svaki sloj kvadrata je sledeći neparan broj", height: 300,
    time: "O(√n)", space: "O(1)",
    lead: "Kvadrat raste sloj po sloj: 1, pa još 3, pa još 5, pa 7. Od num se oduzimaju redom neparni brojevi. Ako se stigne tačno do nule, num je kvadrat.",
    pro: "Samo oduzimanje i sabiranje, bez množenja i bez opasnosti od prekoračenja; za male brojeve najbrže", con: "Za najveće brojeve ima preko 46.000 koraka",
    why: [["Prednost", "Koren se nigde ne pojavljuje, pa nema ni šta da se zaokruži."], ["Mana", "Broj koraka raste kao koren: sto puta veći broj traži deset puta više."]],
    frames({ x }) {
      const f = [], COND = "while rest > 0 {", SUB = "rest -= layer;", r = isqrt(x), total = r * r === x ? r : r + 1, short = total <= SIDE;
      f.push({ k: 0, rest: x, layer: 1, hl: ["let mut rest = num;", "let mut layer = 1;"], say: `Nijedna pločica još nije složena, i ostalo ih je ${num(x)}. Prvi sloj je jedna pločica: kvadrat 1 × 1.` });
      let rest = x;
      const show = short ? total : 5;
      for (let k = 1; k <= show; k++) {
        const layer = 2 * k - 1; rest -= layer;
        f.push({ k, rest, layer: layer + 2, used: layer, hl: [SUB, "layer += 2;"], say: rest < 0 ? `Sledeći sloj traži ${layer} ${plural(layer, "pločicu", "pločice", "pločica")}, a ima ih ${rest + layer}. ${num(rest + layer)} − ${layer} = <b>−${-rest}</b>: ${plural(-rest, "fali", "fale", "fali")} ${-rest}, i sloj ostaje nedovršen.` : `${k}. sloj ima ${layer} ${plural(layer, "pločicu", "pločice", "pločica")}. ${k === 1 ? "" : `Kvadrat je sada ${k} × ${k}. `}Ostaje ${num(rest)}.${k === 2 ? " Od kvadrata k × k do sledećeg fali po k sa dve strane i jedna u uglu, dakle 2k + 1." : ""}` });
      }
      if (!short) {
        rest = x - (total - 1) ** 2;
        f.push({ k: total - 1, rest, layer: 2 * total - 1, skip: true, hl: [COND], say: `Isto se ponovi još ${num(total - 1 - show)} ${plural(total - 1 - show, "put", "puta", "puta")}, a slika to preskače. Posle ${num(total - 1)} slojeva ostaje ${num(rest)}.` });
        const layer = 2 * total - 1; rest -= layer;
        f.push({ k: total, rest, layer: layer + 2, used: layer, skip: true, hl: [SUB, "layer += 2;"], say: `Poslednji sloj traži ${num(layer)}. ${rest < 0 ? `Toliko ih nema: rezultat je −${num(-rest)}.` : "Tačno toliko ih je i ostalo."}${rest < 0 ? " Negativan broj ovde nije greška, nego znak da sloj nije popunjen. Od nule ne odlazi daleko, pa prekoračenja nema." : ""}` });
      }
      const ok = rest === 0;
      f.push({ k: total, rest, layer: 2 * total + 1, done: true, answer: ok, skip: !short, hl: ["rest == 0"], say: ok ? `Ostatak je tačno nula, svi slojevi su puni: <b>da</b>, ${num(x)} = ${num(total)}². Koraka je bilo ${num(total)}.` : `Ostatak nije nula, nego −${num(-rest)}, pa je odgovor <b>ne</b>. Koraka je bilo ${num(total)}.` });
      return f;
    },
    draw(f, { x }) {
      const m = [goal(x)], ok = f.rest === 0;
      if (x <= SMALL) {
        const full = Math.min(x, f.k * f.k), old = f.k ? (f.k - 1) ** 2 : 0;
        for (let i = 0; i < full; i++) m.push(tile(i, f.done ? (ok ? "found" : "seen") : i >= old ? "active" : "seen"));
        for (let i = full; i < f.k * f.k; i++) m.push(tile(i, "compare"));
      } else {
        const sum = f.k ? `1 + … + ${num(2 * f.k - 1)}` : "0";
        m.push(...box("sum", 40, 90, 300, "oduzeto do sada", sum, "seen"), label("sq", 190, 156, `ukupno ${num(f.k * f.k)}`, { anchor: "middle", size: 15 }));
      }
      m.push(...box("k", 430, 70, 280, "slojeva", num(f.k), "seen"));
      m.push(...box("r", 430, 142, 280, "rest", num(f.rest).replace("-", "−"), f.done ? (ok ? "found" : "compare") : f.used ? "active" : "idle"));
      m.push(...box("l", 430, 214, 280, f.done ? "odgovor" : "sledeći sloj", f.done ? yes(ok) : num(f.layer), f.done ? (ok ? "found" : "compare") : "idle"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Oko kvadrata k × k se dodaje nov sloj u obliku slova L: k pločica sa jedne strane, k sa druge, i jedna u uglu. To je 2k + 1, dakle uvek sledeći neparan broj. Zato je 1 + 3 + 5 + … + (2k − 1) = k². O zbirovima sa stalnim korakom govori stranica ${concept("gausov-zbir", "Zbir aritmetičkog niza")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle k koraka je oduzeto tačno k², pa je <code>rest</code> = num − k². Vrednosti samo opadaju. Ako je num kvadrat broja r, posle r koraka je ostatak nula i petlja stane. Ako nije, nula se nikad ne pojavi: ostatak je jednog trenutka pozitivan, a već u sledećem negativan.</p>`],
      ["Zašto nema prekoračenja", `
        <p>Nema nijednog množenja. Poslednji oduzeti broj je najviše 92.681, pa <code>rest</code> ne pada ispod približno −92.680. Ni jedan ni drugi broj ne prilaze granici tipa <code>i32</code>.</p>`],
      ["Veza sa sabiranjem kvadrata", `
        <p>Isti slojevi pomažu i kad se kvadrati nabrajaju redom, kao u zadatku <a href="../leetcode_0279_perfect_squares/index.html">Perfect Squares</a>: sledeći kvadrat se dobija jednim sabiranjem iz prethodnog.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(√n)</b>: koraka ima koliko iznosi koren. To je 9 za 80, 1.000 za milion i 46.341 za najveći <code>i32</code>. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uslov <code>rest &gt; 0</code> radi samo sa označenim brojem. Sa <code>u32</code> bi poslednje oduzimanje prekinulo program u razvojnoj verziji, a u završnoj bi dalo ogroman broj i petlja bi nastavila.</li>
        <li>Povratna vrednost je samo poređenje, bez <code>if</code>. Izraz <code>rest == 0</code> već je <code>bool</code>.</li></ul>`],
    ],
  };

  // ---------- 2. binarna pretraga ----------
  const A0 = 60, A1 = W - 66;
  const search = {
    id: "polovljenje", tab: "2. Binarna pretraga", name: "Binarna pretraga", file: "binary_search", technique: ["Binary search"], title: "Kvadrat sredine kaže na koju stranu", height: 260,
    time: "O(log n)", space: "O(1)",
    lead: "Koren je negde od 1 do 46.340. Kvadrira se sredina: ako je premalo, otpada donji deo, ako je previše, gornji, a ako je tačno, gotovo je.",
    pro: "Najviše 16 krugova, i svaki put kad se pogodi staje ranije", con: "Ishod poređenja procesor ne može da predvidi, pa krugovi nisu jeftini",
    why: [["Prednost", "Isti oblik radi za bilo koje pitanje čiji odgovor raste zajedno sa pretpostavkom."], ["Mana", "Svaki krug daje samo jedan bit korena."]],
    frames({ x }) {
      const top = Math.min(LARGEST, x), f = [], CMP = "match (middle * middle).cmp(&num) {"; let low = 1, high = top, c = 0, told = false;
      f.push({ low, high, c, hl: ["let (mut low, mut high) = (1, LARGEST.min(num));"], say: `Koren, ako postoji, je od 1 do ${num(top)}. ${x > LARGEST ? "Veći od 46.340 nije nijedan koren iz tipa <code>i32</code>, pa ni kvadrat sredine ne može da se prelije." : "Od samog broja ne može da bude veći."}` });
      while (low <= high) {
        const middle = low + half(high - low), sq = middle * middle; c++;
        f.push({ low, high, c, middle, hl: ["let middle = low + (high - low) / 2;", CMP], say: `Sredina je ${num(middle)}, a ${num(middle)}² = ${num(sq)}. To je ${sq === x ? "<b>tačno num</b>" : sq < x ? "premalo" : "previše"}.` });
        if (sq === x) { f.push({ low, high, c, middle, done: true, answer: true, hl: ["Ordering::Equal => return true,"], say: `Pogodak u ${c}. krugu: odgovor je <b>da</b>. Ostali kandidati se ne gledaju.` }); return f; }
        const less = sq < x;
        if (less) low = middle + 1; else high = middle - 1;
        const left = high - low + 1;
        f.push({ low, high, c, last: middle, hl: [less ? "Ordering::Less => low = middle + 1," : "Ordering::Greater => high = middle - 1,"], say: `Otpada ${num(middle)} i sve ${less ? "ispod" : "iznad"} njega.${told ? "" : " Sredina je već proverena, pa ni ona ne ostaje."} ${left > 0 ? `${plural(left, "Ostaje", "Ostaju", "Ostaje")} ${num(left)} ${plural(left, "kandidat", "kandidata", "kandidata")}.` : "Kandidata više nema."}` });
        told = true;
      }
      f.push({ low, high, c, empty: true, done: true, answer: false, hl: ["while low <= high {"], say: `Granice su se mimoišle: ${code("low")} je ${num(low)}, a ${code("high")} ${num(high)}. Broj ${num(x)} je između ${num(high)}² = ${num(high * high)} i ${num(low)}² = ${num(low * low)}, pa je odgovor <b>ne</b>. Krugova je bilo ${c}.` });
      return f;
    },
    draw(f, { x }) {
      const top = Math.min(LARGEST, x), at = (v) => A0 + (top > 1 ? (v - 1) / (top - 1) : 0.5) * (A1 - A0), y = 92, m = [goal(x), label("cnt", 24, 28, `krugova: ${f.c}`, { size: 13 })];
      m.push(label("one", A0, y - 10, "1", { size: 13 }), label("end", A1 + 6, y - 10, num(top), { anchor: "end", size: 13 }), mark.cell("all", A0, y, A1 - A0 + 6, 28, "", { state: "ghost" }));
      if (f.low <= f.high) m.push(mark.cell("part", at(f.low), y, at(f.high) - at(f.low) + 6, 28, "", { state: f.done ? "found" : "active" }));
      if (f.middle != null) m.push(mark.pointer("mid", at(f.middle) + 3, y + 34, "middle", { state: f.middle ** 2 === x ? "found" : "compare" }));
      const s = f.middle ?? f.last;
      m.push(...box("low", 60, 196, 160, "low", num(f.low), "idle"), ...box("sq", 270, 196, 220, s == null ? "middle²" : `middle², za ${num(s)}`, s == null ? "" : num(s * s), s == null ? "ghost" : s * s === x ? "found" : f.middle == null ? "seen" : "compare"), ...box("high", 540, 196, 160, "high", num(f.high), "idle"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Kvadrati rastu zajedno sa brojem. Zato jedan pogled na sredinu kaže da li je koren levo ili desno, i pola kandidata otpadne. To je ${concept("binarna-pretraga", "binarna pretraga")} po odgovoru: niz se ne pravi, nego se kandidati računaju kad zatrebaju.</p>`],
      ["Zašto je tačno", `
        <p>U svakom krugu važi: ako koren postoji, on je između <code>low</code> i <code>high</code>. Kad je kvadrat sredine premali, premali su i svi ispod nje. Kad je prevelik, preveliki su i svi iznad. Sredina otpada u oba slučaja, pa se raspon uvek smanji. Kad se isprazni, korena nema.</p>`],
      ["Razlika prema zadatku Sqrt(x)", `
        <p>Tamo se traži najveći broj čiji kvadrat nije prevelik, pa premala sredina <b>mora da ostane</b>, i sredina se zaokružuje naviše. Ovde se traži tačan pogodak. Zato obe granice idu preko sredine, petlja radi dok je <code>low &lt;= high</code>, a zaglavljivanja nema ma kako da se sredina zaokruži.</p>`],
      ["Prekoračenje", `
        <p>Sa gornjom granicom num bi prva sredina bila oko milijarde, a njen kvadrat ne staje ni blizu. Dovoljna je jedna konstanta: 46.340 je najveći broj čiji kvadrat staje u <code>i32</code>. Drugi izlazi su računanje u <code>i64</code> ili poređenje <code>middle</code> sa <code>num / middle</code>, ali tada mora da se proveri i ostatak, a deljenje je sporije od množenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: kandidata je najviše 46.340, dakle do 16 krugova. <b>Memorija, O(1)</b>. Krug je kratak, ali procesor unapred pogađa na koju će se stranu ići, i često promaši. Zato 16 krugova traje duže nego tri deljenja u Njutnovoj metodi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>cmp</code> vraća ${concept("ordering", "Ordering")}, a <code>match</code> traži da se obrade sva tri ishoda. Ako se jedan zaboravi, program se ne prevodi.</li>
        <li><code>(middle * middle).cmp(&amp;num)</code>: argument je veza, jer <code>cmp</code> ne preuzima vrednost.</li></ul>`],
    ],
  };

  // ---------- 3. Njutn ----------
  const newton = {
    id: "njutn", tab: "3. Njutn", name: "Ostatak i Njutnova metoda", file: "newton", best: true, technique: ["Newton's method"], title: "Prvo četiri binarne cifre, pa tri deljenja", height: 400, fromLeft: true,
    time: "O(log log n)", space: "O(1)",
    lead: "Kvadrat pri deljenju sa 16 može da da samo četiri ostatka, pa većina brojeva otpadne odmah. Za ostale se koren nađe Njutnovom metodom i proveri množenjem.",
    pro: "Za većinu brojeva dovoljna je jedna provera bitova, a ni u najgorem slučaju nema više od tri deljenja", con: "Za kvadrate do stotinak, i za sve brojeve do desetak, oduzimanje neparnih je brže",
    why: [["Zašto je izabrano", "Najbolja složenost, i vreme koje ne raste sa brojem."], ["Zamka", "Za 80 koren ispadne 9. Bez završnog množenja bi odgovor bio pogrešan."]],
    frames({ x }) {
      const f = [], rows = [], rest = x % 16, HALF = "root = (root + num / root) / 2;", snap = (o) => f.push({ rows: rows.map((r) => ({ ...r })), rest, ...o });
      f.push({ rows: [], hl: ["const SQUARES: i32 = 0b10_0001_0011;"], say: "Kvadrat bilo kog celog broja pri deljenju sa 16 daje ostatak 0, 1, 4 ili 9. Dovoljno je proveriti brojeve od 0 do 15, jer ostatak kvadrata zavisi samo od ostatka broja. Dvanaest ostalih ostataka nema nijedan kvadrat." });
      const pass = SQUARES.includes(rest);
      snap({ hl: ["if (SQUARES >> (num & 15)) & 1 == 0 {"], say: `Ostatak je poslednja četiri bita broja: ${num(x)} mod 16 = <b>${rest}</b>. ${pass ? "Taj ostatak kvadrati mogu da imaju, ali imaju ga i mnogi drugi brojevi. Zato se ide dalje." : "Takav ostatak nema nijedan kvadrat."}` });
      if (!pass) { snap({ done: true, answer: false, hl: ["return false;"], say: `Odgovor je <b>ne</b>, bez ijednog deljenja. Ovako otpadne dvanaest od šesnaest slučajnih brojeva.` }); return f; }
      const digits = Math.floor(Math.log2(x)) + 1, k = Math.ceil(digits / 2), P = 2 ** k, q0 = Math.floor(x / P);
      let root = half(P + q0);
      rows.push({ root: P, q: q0, next: root });
      snap({ hl: ["let k = (num.ilog2() + 1).div_ceil(2);", "let mut root = ((1 << k) + (num >> k)) / 2;"], say: `Broj ima ${digits} ${plural(digits, "binarnu cifru", "binarne cifre", "binarnih cifara")}, a koren najviše ${k}, pa je manji od ${num(P)}. To je prva pretpostavka. Količnik ${num(x)} / ${num(P)} je ${num(q0)}. Koren je između njih, i uzima se prosek, ${num(root)}. Deljenje stepenom dvojke je samo pomeranje.` });
      for (let i = 0; i < 3; i++) {
        const q = Math.floor(x / root), next = half(root + q);
        rows.push({ root, q, next });
        snap({ hl: [HALF], say: `${i + 1}. deljenje: ${num(x)} / ${num(root)} = ${num(q)}${x % root ? ", zaokruženo naniže" : ""}. ${root === q && x % root === 0 ? `Oba su jednaka: ${num(root)} je tačan koren, i tu ostaje.` : `Prosek ${num(root)} i ${num(q)} je ${num(next)}.${next === root ? " Broj se više ne menja." : next > root ? " <b>Pretpostavka je porasla</b>: num je za jedan manji od kvadrata, i zaokruživanje je skače gore-dole." : i === 0 ? " Prevelika pretpostavka i premali količnik su se sreli na pola puta." : ""}`}` });
        root = next;
      }
      const ok = root * root === x;
      snap({ check: root, done: true, answer: ok, hl: ["root * root == num"], say: `Provera množenjem: ${num(root)}² = ${num(root * root)}, a to ${ok ? "<b>jeste</b>" : "<b>nije</b>"} ${num(x)}. Odgovor je <b>${yes(ok)}</b>.${!ok ? " Da je num kvadrat, tri deljenja bi stala tačno na njegovom korenu." : ""}` });
      return f;
    },
    draw(f, { x }) {
      const m = [goal(x), label("rl", 72, 58, "ostatak pri deljenju sa 16; zeleno su ostaci kvadrata", { size: 13 })], X = [70, 230, 390], w = 150;
      for (const i of range(16)) m.push(mark.cell("m" + i, 72 + i * 39, 66, 35, 32, i, { size: 14, state: i === f.rest && !f.rows.length && !SQUARES.includes(i) ? "compare" : i === f.rest && !f.rows.length ? "active" : SQUARES.includes(i) ? "found" : "seen" }));
      if (f.rest != null) m.push(mark.pointer("rest", 72 + f.rest * 39 + 17.5, 104, "num", { state: SQUARES.includes(f.rest) ? "found" : "compare" }));
      if (f.rows.length) {
        ["root", "num / root", "prosek"].forEach((t, i) => m.push(label("h" + i, X[i] + w / 2, 164, t, { anchor: "middle", size: 13 })));
        f.rows.forEach((r, i) => { const now = i === f.rows.length - 1 && f.check == null, y = 174 + i * 42; [r.root, r.q, r.next].forEach((v, c) => m.push(mark.cell(`c${i}_${c}`, X[c], y, w, 34, num(v), { size: 15, state: now ? ["idle", "compare", "active"][c] : "seen" }))); m.push(label("n" + i, 556, y + 22, i ? `${i}. deljenje` : "pomeranje", { size: 13 })); });
      }
      if (f.done) m.push(center("c", 378, f.check == null ? `ostatak ${f.rest}: odgovor je ne` : `${num(f.check)}² = ${num(f.check ** 2)}: odgovor je ${yes(f.answer)}`));
      return m;
    },
    article: [
      ["Zašto baš 0, 1, 4 i 9", `
        <p>Neka je broj 16a + r. Njegov kvadrat je 256a² + 32ar + r², a prva dva sabirka su deljiva sa 16. Ostatak kvadrata je dakle isti kao ostatak od r². Kvadrati brojeva od 0 do 15 daju redom 0, 1, 4, 9, 0, 9, 4, 1, i opet isto. Drugih nema. O ovakvom zaključivanju govori ${concept("modularna-aritmetika", "Modularna aritmetika")}.</p>
        <p>Obrnuto ne važi: 17 daje ostatak 1, a nije kvadrat. Zato je ovo samo sito. Od slučajnih brojeva propusti četvrtinu, i za njih se računa koren.</p>`],
      ["Sito u jednom broju", `
        <p>Četiri dozvoljena ostatka su zapisana kao ${concept("bitmaska", "bitmaska")}: jedinice su na mestima 0, 1, 4 i 9. Pomeranje udesno za ostatak dovede traženi bit na poslednje mesto. Nema ni niza ni pretrage. Ostatak <code>num &amp; 15</code> su poslednja četiri bita, pa nije potrebno ni deljenje.</p>`],
      ["Njutnov korak", `
        <p>Ako je pretpostavka veća od korena, količnik num / pretpostavka je manji od njega. Koren je između, a prosek je mnogo bolja pretpostavka: broj tačnih cifara se otprilike udvostruči. Ceo postupak, sa pravougaonikom koji postaje kvadrat, je u zadatku <a href="../leetcode_0069_sqrt/index.html#njutn">Sqrt(x)</a> i na stranici ${concept("njutnova-metoda", "Njutnova metoda")}.</p>`],
      ["Zašto kvadrat uvek bude pogođen", `
        <p>Prosek dva cela broja, zaokružen naniže, ne pada ispod celog dela korena. Kad pretpostavka jednom stigne na tačan koren r, količnik r² / r je opet r, pa tu i ostaje. Treba još da stigne za tri koraka. Početak je najviše dvaput veći od korena, a jedan od testova je proverio sve brojeve od 1 do 2³¹ − 1.</p>
        <p>Za broj koji nije kvadrat nije ni važno gde se stalo. Nijedan ceo broj pomnožen sam sobom ne daje num, pa završno množenje sigurno kaže „ne“.</p>`],
      ["Prekoračenje", `
        <p>Zbir <code>root + num / root</code> je najviše oko sto hiljada. Opasno je samo množenje, i zato ga ima tek na kraju. Prve pretpostavke su prevelike: za num = 2.147.395.600 je druga po redu 49.151, a njen kvadrat ne staje u <code>i32</code>. Posle trećeg deljenja pretpostavka je najviše 46.340, čiji kvadrat staje. To je provereno za svaki broj od 1 do 2³¹ − 1, a ne samo procenjeno.</p>
        <p>Kome je ta granica pretesna, može da množi u ${concept("i64-from", "<code>i64</code>")}. Cena je zanemarljiva, a dokaz tada nije potreban.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log log n)</b>: broj tačnih cifara se udvostručuje, pa je koraka koliko puta broj cifara može da se prepolovi. Za <code>i32</code> su to tri deljenja, uvek. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("leading-zeros-i-ilog2", "<code>ilog2</code>")} za nulu prekida program. Ovde je dovoljno što zadatak daje brojeve od 1. Uz to, sito bi nulu propustilo, pa bi za širi ulaz trebala posebna provera.</li>
        <li>Podvlake u <code>0b10_0001_0011</code> ne znače ništa prevodiocu. Služe da se grupe od po četiri bita lakše pročitaju.</li>
        <li>Broj koraka je stalan, pa petlja nema uslov koji bi procesor morao da pogađa.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 367, title: "Valid Perfect Square", difficulty: "Lako", url: "https://leetcode.com/problems/valid-perfect-square/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: u programu je to isqrt i jedno množenje; ceo deo korena je u standardnoj biblioteci",
      summary: "Da li je pozitivan ceo broj kvadrat nekog celog broja, bez gotove funkcije za koren.",
      topics: ["Math", "Binary search", "Modular arithmetic"],
      techniques: ["Arithmetic series", "Binary search", "Bitmask", "Newton's method"],
      structures: ["Bitmask"],
      rust: ["Bit shifts", "const", "leading_zeros and ilog2", "match", "Ordering"],
    },
    input: {
      fields: [{ id: "x", label: "num", size: 12 }],
      presets: [
        { label: "Za jedan manje od 81", values: { x: "80" } },
        { label: "LeetCode 1", values: { x: "16" } },
        { label: "LeetCode 2", values: { x: "14" } },
        { label: "Jedan", values: { x: "1" } },
        { label: "Potpun kvadrat", values: { x: "144" } },
        { label: "Najveći kvadrat, 46340²", values: { x: "2147395600" } },
        { label: "Tik ispod granice tipa", values: { x: "2147483632" } },
        { label: "Najveći i32", values: { x: "2147483647" } },
      ],
      parse(q) {
        const s = q.x.trim();
        if (!/^\d+$/.test(s) || Number(s) < 1 || Number(s) > MAX) throw new Error("num: treba ceo broj od 1 do 2147483647.");
        return { x: Number(s) };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), kind = r(4);
        if (kind === 0) return { x: 1 + r(SMALL) };
        if (kind === 1) return { x: Math.max(1, (1 + r(LARGEST)) ** 2 - r(2)) };
        return { x: 1 + (kind === 2 ? Math.floor(2 ** (rnd() * 30.9)) : r(MAX)) };
      },
      /** Nezavisno od scena: svaki prost činilac se javlja paran broj puta. */
      valid({ x }, ans) {
        let rest = x, square = true;
        for (let p = 2; p * p <= rest; p++) { let k = 0; while (rest % p === 0) { rest /= p; k++; } if (k % 2) square = false; }
        return ans === (square && rest === 1);
      },
    },
    scenes: [task, odd, search, newton],
    compare: {
      nLabel: "vrednost broja num",
      layouts: [["random", "slučajan broj"], ["square", "potpun kvadrat"], ["mixed", "kvadrat ili jedan manje"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ovde n nije dužina ulaza, nego veličina broja: svaki poziv dobija drugi, između n / 2 i n. U drugom rasporedu su svi kvadrati, pa sito ne odbije nijedan. U trećem je slučajno kvadrat ili broj za jedan manji.",
      verdictTitle: "Izabrano: ostatak i Njutnova metoda",
      verdict(bench, num) {
        const last = (l) => bench[l].at(-1), at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const g = last("random"), s = last("square"), kinds = { random: "slučajan broj", square: "potpun kvadrat", mixed: "kvadrat ili jedan manje" }, names = { odd_numbers: "neparni sabirci", binary_search: "binarna pretraga" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((k) => { const r = bench[l].filter((r) => r[k] < r.newton * 0.95); return r.length ? [`${names[k]}, ${kinds[l]}, do n = ${num(r.at(-1).n)}: tu ${t(r.at(-1)[k])} prema ${t(r.at(-1).newton)}`] : []; }));
        return `<p>Za najveće brojeve traje ${t(g.newton)} kad je broj slučajan, a ${t(s.newton)} kad je kvadrat, pa sito ne pomaže.</p>
        <ul><li><b>Zašto ne neparni sabirci:</b> za milion traju ${t(at("random", 1e6).odd_numbers)}, a za najveće brojeve ${t(g.odd_numbers)}. Sa kvadratima je to ${x(s.odd_numbers, s.newton)} puta duže od izabranog.</li>
        <li><b>Zašto ne binarna pretraga:</b> za najveće brojeve ${t(g.binary_search)}, ${x(g.binary_search, g.newton)} puta duže, a sa kvadratima ${x(s.binary_search, s.newton)} puta.</li>
        <li><b>Koliko donosi sito:</b> bez njega bi slučajan broj trajao ${t(g.plain_newton)} umesto ${t(g.newton)}. Kad su svi brojevi kvadrati, nikoga ne odbije i ne donosi ništa: ${t(s.newton)} sa njim, ${t(s.plain_newton)} bez njega.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Gotov koren u <code>f64</code></b>, koji zadatak zabranjuje, traje ${t(g.float_sqrt)} za slučajan broj i ${t(s.float_sqrt)} za kvadrat. Koren je tu jedna instrukcija procesora.</li></ul>`;
      },
      article: [
        ["Šta se iz jednog koraka sazna", `
          <table><thead><tr><th>rešenje</th><th>jedan korak kaže</th><th>koraka za najveći i32</th><th>može da se prelije</th></tr></thead><tbody>
          <tr><td>neparni sabirci</td><td>da jedan kandidat nije koren</td><td>46.341</td><td>ne, nema množenja</td></tr>
          <tr><td>binarna pretraga</td><td>u kojoj je polovini koren</td><td>do 16</td><td>ne, uz granicu 46.340</td></tr>
          <tr><td>Njutn</td><td>otprilike gde je koren</td><td>3</td><td>ne, jer se množi tek posle trećeg deljenja</td></tr></tbody></table>`],
        ["Sito ispred skupog računa", `
          <p>Provera ostatka ne može da kaže „da“, ali može jeftino i sigurno da kaže „ne“. Takvo sito ima smisla kad je „ne“ čest odgovor, a pravi račun skup. Isti raspored posla se sreće i drugde: prvo dužina pa sadržaj kod poređenja tekstova, prvo heš pa ceo zapis.</p>
          <p>Kad je „da“ čest odgovor, sito je samo dodatni korak. Zato su izmerena oba krajnja slučaja, i treći u kom su pomešani.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>U stvarnom programu:</b> <code>let r = num.isqrt(); r * r == num</code>. Metoda <code>isqrt</code> je u standardnoj biblioteci, i tačna je za svaki tip.</li>
          <li><b>Kad se pita za treći stepen, ili neku drugu rastuću funkciju:</b> binarna pretraga. Menja se samo jedan red.</li>
          <li><b>Kad se redom ide kroz male brojeve:</b> neparni sabirci. Tada je najbolje držati i sledeći kvadrat, pa ne pitati svaki put ispočetka.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Koren u ${concept("f64", "<code>f64</code>")}.</b> Zadatak ga zabranjuje, a ovde bi bio ispravan: <code>f64</code> ima 53 značajna bita, pa je svaki <code>i32</code> u njemu tačan, i koren tačnog kvadrata ispadne tačan. Za velike <code>i64</code> to više ne važi, jer se već pri pretvaranju broj zaokruži. Izmeren je kao merilo.</li>
          <li><b>Njutn sa uslovom</b>, koji staje kad pretpostavka nije veća od količnika. Tada se odmah vidi da je <code>root * root</code> najviše num, pa provera granice nije potrebna. U merenju je za velike brojeve bio sporiji od stalnog broja koraka: ima deljenje više, i kraj koji procesor mora da pogađa.</li>
          <li><b>Bit po bit.</b> Koren se gradi od najvišeg bita, bez množenja i deljenja. Obrađen je u zadatku <a href="../leetcode_0069_sqrt/index.html#bitovi">Sqrt(x)</a>, a ovde bi se dodalo samo pitanje da li je ostatak nula.</li>
          <li><b>Rastavljanje na proste činioce.</b> Broj je kvadrat kad se svaki prost činilac javlja paran broj puta. Tačno je, i služi kao nezavisna provera na ovoj stranici, ali je sporije od svega ostalog.</li>
          <li><b>Veće sito.</b> Ostaci pri deljenju sa 64, 63 ili 65 propuste još manje brojeva. Svaki dodatni uslov je posao za one koji ga prođu, pa dobitak brzo nestane.</li></ul>`],
      ],
    },
  });
})();
