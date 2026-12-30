// Arranging Coins: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, MAX = 2147483647, MOST = 65535, DRAWN = 120;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const num = (n) => n.toLocaleString("sr-Latn");
  const dec = (v, d = 2) => (Number.isInteger(v) ? num(v) : v.toLocaleString("sr-Latn", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const coins = (n) => `${num(n)} ${plural(n, "novčić", "novčića", "novčića")}`;
  const rowsText = (k) => `${num(k)} ${plural(k, "red", "reda", "redova")}`;

  // ---------- račun ----------
  const T = (k) => (k * (k + 1)) / 2;
  /** Broj punih redova, samo celim brojevima: nezavisno od formule koju stranica objašnjava. */
  const full = (n) => { let low = 0, high = 65536; while (high - low > 1) { const m = Math.floor((low + high) / 2); if (T(m) <= n) low = m; else high = m; } return low; };

  // ---------- crtanje ----------
  const STEP = 16, S = 14, TX = 40, TY = 56;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, C, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const goal = (n) => center("goal", 28, `n = ${num(n)}`, 20);
  const box = (key, x, y, w, name, text, state) => [label("t" + key, x + w / 2, y - 9, name, { anchor: "middle", size: 13 }), mark.cell(key, x, y, w, 40, text, { state, size: Math.min(18, Math.floor((w - 12) / (Math.max(1, String(text).length) * 0.6))) })];
  const side = (i, name, text, state) => box("b" + i, 430, 70 + i * 72, 290, name, text, state);
  /** Novčić i u stepenicama: red r ima r novčića. */
  const spot = (i) => { const r = full(i), c = i - T(r); return [r, c]; };
  const coin = (i, state) => { const [r, c] = spot(i); return mark.cell("p" + i, TX + c * STEP, TY + r * STEP, S, S, "", { state }); };
  /** Prvih `count` novčića; look(red od 1) daje stanje. */
  const stairs = (count, look) => range(count).map((i) => coin(i, look(spot(i)[0] + 1)));
  const ghosts = (from, to) => range(to - from).map((i) => coin(from + i, "ghost"));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko punih redova ima u stepenicama", height: 330,
    lead: "Od n novčića se slažu stepenice: u prvom redu jedan, u drugom dva, u trećem tri. Koliko redova može da bude <b>potpuno</b> puno?",
    frames({ n }) {
      const k = full(n), used = T(k), rest = n - used, f = [], small = n <= DRAWN;
      f.push({ stage: 0, say: `Na gomili je ${coins(n)}. Red broj k traži tačno k novčića, i redovi se pune odozgo, bez preskakanja.${small ? "" : " Toliko ne može da se nacrta, pa su ovde samo brojevi."}` });
      f.push({ stage: 1, say: `Punih redova je ${num(k)}, i na njih je otišlo ${num(used)}. ${rest ? `Ostaje ${num(rest)}.` : "Ne ostaje nijedan."}` });
      f.push({ stage: 2, say: `Sledeći red traži ${num(k + 1)}, a ima ih ${num(rest)}: ${rest === k ? "fali <b>samo jedan</b>, i baš tu greši račun koji zaokružuje" : `${plural(k + 1 - rest, "fali", "fale", "fali")} ${num(k + 1 - rest)}`}. Započet red se ne broji.` });
      f.push({ stage: 3, say: `Koliko novčića staje u ${rowsText(k)}? Prisloni uz stepenice još jedne iste, okrenute. Dobije se pravougaonik ${num(k)} × ${num(k + 1)}, dakle dvaput traženi broj: ${num(k)} · ${num(k + 1)} / 2 = ${num(used)}. To je ${concept("gausov-zbir", "zbir od 1 do k")}, bez ijednog sabiranja.` });
      f.push({ stage: 4, answer: k, say: `Odgovor je <b>${num(k)}</b>. Pitanje se svodi na najveće k za koje je k · (k + 1) / 2 najviše n. Četiri rešenja traže isto to k, svako drugačije.` });
      return f;
    },
    draw(f, { n }) {
      const k = full(n), used = T(k), m = [goal(n)];
      if (n <= DRAWN) {
        if (f.stage === 0) m.push(...range(n).map((i) => mark.cell("p" + i, TX + (i % 16) * STEP, TY + Math.floor(i / 16) * STEP, S, S, "", { state: "idle" })));
        else if (f.stage === 3) {
          m.push(...stairs(used, () => "found"));
          // drugi primerak popuni svaki red do k + 1 polja
          for (const r of range(k)) for (let c = r + 1; c <= k; c++) m.push(mark.cell(`m${r}_${c}`, TX + c * STEP, TY + r * STEP, S, S, "", { state: "active" }));
        } else {
          m.push(...stairs(n, (r) => (r > k ? "compare" : "found")));
          if (f.stage === 2 && k < 15) m.push(...ghosts(n, T(k + 1)));
        }
      } else m.push(mark.cell("sq", 80, 90, 190, 150, f.stage ? rowsText(k) : "?", { size: 18, state: f.stage === 3 ? "active" : f.stage ? "found" : "idle" }));
      m.push(...side(0, "u pune redove je otišlo", f.stage ? num(used) : "?", f.stage ? "found" : "idle"));
      m.push(...side(1, "ostalo, a sledeći red traži", f.stage > 1 ? `${num(n - used)} od ${num(k + 1)}` : "?", f.stage === 2 ? "compare" : f.stage > 2 ? "seen" : "idle"));
      m.push(...side(2, "odgovor", f.stage > 3 ? num(k) : "?", f.stage > 3 ? "found" : "idle"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za 5 novčića su puna dva reda: 1 + 2 = 3, a preostala dva ne popunjavaju treći. Za 8 su puna tri, uz dva preostala. Vraća se samo broj punih redova, ne i raspored.</p>`],
      ["Ključno zapažanje", `
        <p>U k redova staje 1 + 2 + … + k = k · (k + 1) / 2 novčića. Slika sa dva primerka to dokazuje: svaki red pravougaonika ima k + 1 polje, a redova je k. Otuda i novo pitanje: koje je najveće k za koje taj broj ne prelazi n? Kako k raste, raste i broj novčića, pa je takvo k samo jedno.</p>`],
      ["Granice", `
        <p>Broj n je od 1 do 2³¹ − 1. Najviše što se dobije je 65.535 punih redova, i za njih treba 2.147.450.880 novčića. Za red više bi trebalo 2.147.516.416, a to je preko granice.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Prekoračenje.</b> Broj k · (k + 1) ne staje u <code>i32</code> već za k = 46.341, iako njegova polovina staje. U razvojnoj verziji program stane, a u završnoj nastavi sa pogrešnim, negativnim brojem.</li>
        <li><b>Zaokruživanje.</b> Kad do punog reda fali jedan novčić, koren iz formule je veoma blizu celom broju. Prekratak decimalni tip ga zaokruži naviše, i pojavi se red kojeg nema.</li>
        <li><b>Započet red.</b> Preostali novčići se ne broje, ma koliko ih bilo.</li></ul>
        <p>Početni primer je 14, jer za pet redova treba 15.</p>`],
      ["Srodni zadaci", `
        <p><a href="../leetcode_0069_sqrt/index.html">Sqrt(x)</a> traži najveće r čiji kvadrat ne prelazi x, a <a href="../leetcode_0367_valid_perfect_square/index.html">Valid Perfect Square</a> pita da li je broj kvadrat. Ovde se umesto kvadrata broje stepenice, a one su otprilike pola kvadrata. Zato rade ista tri oruđa: oduzimanje sloj po sloj, polovljenje i Njutnova metoda. Novo je četvrto, gotova formula.</p>`],
    ],
  };

  // ---------- 1. red po red ----------
  const rows = {
    id: "red_po_red", tab: "1. Red po red", name: "Red po red", file: "rows", technique: ["Simulation"], title: "Slaži dok ima za ceo red", height: 330,
    time: "O(√n)", space: "O(1)",
    lead: "Radi se tačno ono što piše u zadatku: od gomile se uzme 1, pa 2, pa 3, dok preostalo ne postane manje od sledećeg reda.",
    pro: "Samo poređenje, oduzimanje i sabiranje, i ništa ne može da se prelije; za 10 novčića i manje brže od formule", con: "Za najveće n ima preko 65.000 koraka",
    why: [["Prednost", "Tačnost se vidi iz samog koda, pa u testovima služi kao merilo za ostale."], ["Mana", "Broj koraka raste kao koren: sto puta više novčića traži deset puta više koraka."]],
    frames({ n }) {
      const k = full(n), f = [], COND = "while left >= row {", TAKE = "left -= row;", NEXT = "row += 1;", short = k <= 15, show = short ? k : 5;
      f.push({ k: 0, left: n, hl: ["let mut left = n;", "let mut row = 1;"], say: `Svih ${num(n)} je na gomili, a na redu je red broj 1.` });
      let left = n;
      for (let r = 1; r <= show; r++) {
        const had = left; left -= r;
        f.push({ k: r, left, fresh: true, hl: [TAKE, NEXT], say: r === 1 ? `Prvi red traži jedan, a ima ih ${num(had)}. Ostaje ${num(left)}, i sledeći red traži jedan više.` : `Red ${r}: ${num(had)} − ${r} = ${num(left)}.${r === 2 ? " Provera dolazi <b>pre</b> oduzimanja, pa ostatak nikad nije negativan." : ""}` });
      }
      if (!short) {
        left = n - T(k);
        f.push({ k, left, skip: true, hl: [COND], say: `Isto se ponovi još ${num(k - show)} ${plural(k - show, "put", "puta", "puta")}, a slika to preskače. Posle ${num(k)} redova ostaje ${num(left)}.` });
      }
      f.push({ k, left, stop: true, hl: [COND], say: `Red ${num(k + 1)} traži ${num(k + 1)}, a ima ih ${num(left)}. Uslov više ne važi, i petlja staje.` });
      f.push({ k, left, done: true, answer: k, hl: ["row - 1"], say: `Promenljiva ${code("row")} pokazuje na red koji <b>nije</b> uspeo, pa se vraća jedan manje: <b>${num(k)}</b>. Krugova je bilo ${num(k)}.` });
      return f;
    },
    draw(f, { n }) {
      const m = [goal(n)];
      if (n <= DRAWN) {
        m.push(...stairs(T(f.k), (r) => (f.done ? "found" : f.fresh && r === f.k ? "active" : "seen")));
        if (f.stop || f.done) { if (f.k < 15) m.push(...stairs(n, () => "compare").slice(T(f.k)), ...ghosts(n, T(f.k + 1))); }
      } else m.push(mark.cell("sq", 80, 90, 190, 150, rowsText(f.k), { size: 18, state: f.done ? "found" : f.fresh || f.skip ? "active" : "idle" }));
      m.push(...side(0, "left", num(f.left), f.stop ? "compare" : f.fresh ? "active" : "idle"));
      m.push(...side(1, "row: sledeći red traži", num(f.k + 1), f.stop ? "compare" : "idle"));
      m.push(...side(2, "punih redova", num(f.k), f.done ? "found" : "seen"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("simulacija", "simulacija")}: dve promenljive prate šta je ostalo i koji je red na redu. Nema formule, a ni dokaza koji bi trebalo znati.</p>`],
      ["Zašto je tačno", `
        <p>Posle k krugova je oduzeto 1 + 2 + … + k, pa <code>left</code> kaže koliko je ostalo kad su prva k reda puna. Petlja ide dalje samo ako ima za ceo sledeći red. Kad stane, pun je svaki red pre <code>row</code>, a <code>row</code> nije.</p>`],
      ["Zašto nema prekoračenja", `
        <p>Nema nijednog množenja. <code>left</code> samo opada i ne ide ispod nule, a <code>row</code> stigne najviše do 65.536. Oblik <code>while row * (row + 1) / 2 &lt;= n</code> bi radio isto, ali bi se prelio čim n pređe otprilike milijardu.</p>`],
      ["Veza sa neparnim brojevima", `
        <p>U zadatku <a href="../leetcode_0367_valid_perfect_square/index.html#neparni">Valid Perfect Square</a> se oduzima 1, 3, 5, 7: slojevi kvadrata. Ovde se oduzima 1, 2, 3, 4: redovi trougla. Petlja je ista, samo je korak drugi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(√n)</b>: iz k · (k + 1) / 2 ≤ n sledi da je k manje od korena iz 2n. To je 4 kruga za 14, oko 1.400 za milion i 65.535 za najveće n. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uslov je <code>left &gt;= row</code>, a ne <code>&gt;</code>: kad ostane tačno koliko treba, red je pun.</li>
        <li><code>n</code> se kopira u <code>left</code>, jer argument nije označen kao promenljiv. Može i <code>mut n</code> u potpisu, ali bi tada ime govorilo pogrešno.</li></ul>`],
    ],
  };

  // ---------- 2. binarna pretraga ----------
  const A0 = 50, A1 = W - 56;
  const search = {
    id: "polovljenje", tab: "2. Binarna pretraga", name: "Binarna pretraga", file: "binary_search", technique: ["Binary search on the answer"], title: "Staje li ovoliko redova?", height: 280,
    time: "O(log n)", space: "O(1)",
    lead: "Umesto da se redovi slažu, pogađa se koliko ih je. Formula odmah kaže koliko bi novčića trebalo, pa svako pitanje odbaci polovinu mogućnosti.",
    pro: "Najviše 16 pitanja; isti oblik radi i kad za redove nema formule sa korenom", con: "U merenju je od 10 novčića naviše sporija od formule, a za 10, 100 i 1.000 i od običnog ređanja",
    why: [["Prednost", "Dovoljno je umeti da se proveri jedan odgovor, a ne i da se izračuna."], ["Zamka", "Proizvod mora u <code>i64</code>, a sredina mora da se zaokruži naviše."]],
    frames({ n }) {
      const f = [], top = Math.min(MOST, n); let low = 1, high = top, c = 0, first = true;
      f.push({ low, high, c, hl: ["let (mut low, mut high) = (1, MOST.min(n));"], say: `Jedan red uvek staje, a ${n > MOST ? "više od 65.535 ne staje ni za najveći dozvoljen n" : `više od ${num(top)} ne može, jer svaki red traži bar jedan novčić`}. ${low === high ? "Kandidat je samo jedan, pa petlja neće ni početi." : `Kandidata je ${num(top)}.`}` });
      while (low < high) {
        const middle = low + Math.floor((high - low + 1) / 2), need = T(middle), fits = need <= n; c++;
        f.push({ low, high, c, middle, hl: ["let middle = low + (high - low + 1) / 2;", "if coins(middle) <= i64::from(n) {"], say: `Sredina je ${num(middle)}. Za toliko redova treba ${num(middle)} · ${num(middle + 1)} / 2 = ${num(need)}, a ima ih ${num(n)}: ${fits ? "<b>staje</b>" : "<b>ne staje</b>"}.${middle * (middle + 1) > MAX && first ? ` Proizvod pre deljenja je ${num(middle * (middle + 1))}, i u ${code("i32")} ne bi stao.` : ""}` });
        if (middle * (middle + 1) > MAX) first = false;
        if (fits) low = middle; else high = middle - 1;
        f.push({ low, high, c, last: middle, hl: [fits ? "low = middle;" : "high = middle - 1;"], say: fits ? `Možda staje i više, pa sredina <b>ostaje</b> kao najbolji poznat odgovor, a otpada sve ispod nje.` : `Otpada ${num(middle)} i sve iznad.${high === low ? "" : ` Ostaje od ${num(low)} do ${num(high)}.`}` });
      }
      f.push({ low, high, c, done: true, answer: low, hl: ["while low < high {"], say: `Ostao je jedan kandidat, pa je odgovor <b>${num(low)}</b>. Pitanja je bilo ${c}${low > c ? `, umesto ${num(low)} oduzimanja` : ""}.` });
      return f;
    },
    draw(f, { n }) {
      const top = Math.min(MOST, n), y = 84, m = [goal(n), label("cnt", 24, 28, `pitanja: ${f.c}`, { size: 13 })];
      if (top <= 14) {
        const step = 50, at = (v) => (W - top * step) / 2 + (v - 1) * step;
        for (const i of range(top)) { const v = i + 1, inside = v >= f.low && v <= f.high; m.push(mark.cell("k" + v, at(v), y, 44, 44, v, { size: 18, sub: String(T(v)), state: v === f.middle ? "compare" : f.done && v === f.low ? "found" : inside ? "active" : "dim" })); }
        m.push(label("sub", C, y + 86, "ispod: koliko novčića traži toliko redova", { anchor: "middle", size: 13 }));
      } else {
        const at = (v) => A0 + ((v - 1) / (top - 1)) * (A1 - A0);
        m.push(label("one", A0, y - 10, "1", { size: 13 }), label("end", A1 + 6, y - 10, num(top), { anchor: "end", size: 13 }), mark.cell("all", A0, y, A1 - A0 + 6, 28, "", { state: "ghost" }));
        m.push(mark.cell("part", at(f.low), y, at(f.high) - at(f.low) + 6, 28, "", { state: f.done ? "found" : "active" }));
        if (f.middle != null) m.push(mark.pointer("mid", at(f.middle) + 3, y + 34, "middle", { state: "compare" }));
      }
      const s = f.middle ?? f.last;
      m.push(...box("low", 50, 216, 160, "low", num(f.low), f.done ? "found" : "idle"), ...box("sq", 260, 216, 240, s == null ? "coins(middle)" : `coins(${num(s)})`, s == null ? "" : num(T(s)), s == null ? "ghost" : f.middle == null ? "seen" : "compare"), ...box("high", 550, 216, 160, "high", num(f.high), "idle"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Odgovor je broj između 1 i 65.535, a za svaki pojedini broj se lako proverava da li je moguć. Ako k redova staje, staju i svi manji brojevi redova. Ako ne staje, ne staje ni nijedan veći. Niz odgovora je zato „da, da, …, da, ne, …, ne“, i traži se poslednje „da“. To je ${concept("pretraga-po-odgovoru", "binarna pretraga po odgovoru")}.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: <code>low</code> redova staje, a više od <code>high</code> ne staje. Kad sredina staje, ona postaje novi <code>low</code>. Kad ne staje, <code>high</code> ide ispod nje. Raspon se svaki put smanji, a kad ostane jedan broj, on zadovoljava oba uslova.</p>`],
      ["Zašto sredina naviše", `
        <p>Neka su ostali 4 i 5. Sredina zaokružena naniže je 4. Ako 4 staje, <code>low = 4</code> ne menja ništa, i petlja se vrti zauvek. Zaokružena naviše je 5, i svaki ishod smanji raspon. Pravilo: ako se u jednoj grani zadržava sredina kao <code>low</code>, zaokružuje se naviše.</p>`],
      ["Prekoračenje", `
        <p>Funkcija <code>coins</code> računa u <code>i64</code>. U <code>i32</code> bi se prelila od k = 46.341, a ${concept("binarna-pretraga", "binarna pretraga")} za najveće n proverava baš takve brojeve. Dovoljan bi bio i <code>u32</code>, ali jedva: 65.535 · 65.536 = 4.294.901.760, a najveći <code>u32</code> je 4.294.967.295. Za red više ni on ne bi stigao.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: kandidata je najviše 65.535, dakle do 16 pitanja. <b>Memorija, O(1)</b>. Pitanja su jeftina, ali procesor ne može da pogodi njihov ishod, pa svaki promašaj košta više od samog računa.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>coins</code> je zatvorenje, dakle mala funkcija unutar rešenja; ništa ne uzima iz okoline.</li>
        <li><code>${concept("i64-from", "i64::from")}(k + 1)</code>: sabiranje je još u <code>i32</code>, i to je u redu jer je k najviše 65.535. Množenje je već u <code>i64</code>.</li>
        <li><code>MOST.min(n)</code> daje manji početni raspon za male n, a <code>const</code> unutar funkcije ide zajedno sa njom pri kopiranju.</li></ul>`],
    ],
  };

  // ---------- 3. Njutn ----------
  const steps = (n) => { const twice = 2 * n, bits = Math.floor(Math.log2(twice)) + 1, out = []; let r = 2 ** Math.ceil(bits / 2); for (;;) { const next = Math.floor((r * r + twice) / (2 * r + 1)); out.push({ r, next }); if (next >= r) return { bits, twice, out }; r = next; } };
  const newton = {
    id: "njutn", tab: "3. Njutn", name: "Njutnova metoda", file: "newton", technique: ["Newton's method"], title: "Pretpostavka klizi niz tangentu", height: 370,
    time: "O(log log n)", space: "O(1)",
    lead: "Traži se gde k² + k dostiže 2n. Kreće se od pretpostavke koja je sigurno prevelika, i ona se popravlja nagibom krive, samo celim brojevima.",
    pro: "Nekoliko koraka za svaki n, bez ijednog decimalnog broja; isti kod sa širim tipom radi i kad f64 više ne može", con: "Svaki korak ima pravo deljenje, pa je u merenju od 10 novčića naviše sporiji od formule",
    why: [["Prednost", "Tačnost ne zavisi od broja cifara decimalnog tipa."], ["Zamka", "Pretpostavka mora da krene odozgo, inače bi petlja odmah stala."]],
    frames({ n }) {
      const { bits, twice, out } = steps(n), f = [], NEXT = "let next = (rows * rows + twice) / (2 * rows + 1);", STOP = "if next >= rows {", table = [];
      const snap = (o) => f.push({ table: table.map((r) => ({ ...r })), ...o });
      snap({ intro: true, hl: ["let twice = 2 * u64::from(n.unsigned_abs());"], say: `Uslov k · (k + 1) / 2 ≤ n se pomnoži sa 2, da nestane deljenje: k² + k ≤ ${num(twice)}.` });
      snap({ start: out[0].r, hl: ["let mut rows = 1_u64 << (twice.ilog2() + 1).div_ceil(2);"], say: `Broj ${num(twice)} ima ${bits} ${plural(bits, "binarnu cifru", "binarne cifre", "binarnih cifara")}, pa je njegov koren manji od 2 na ${Math.ceil(bits / 2)}, dakle od ${num(out[0].r)}. Od toga se kreće. Previše je, i <b>treba</b> da bude previše.` });
      out.forEach(({ r, next }, i) => {
        const last = i === out.length - 1;
        table.push({ r, next });
        snap({ now: true, last, hl: last ? [NEXT, STOP] : [NEXT], say: `(${num(r)}² + ${num(twice)}) / (2 · ${num(r)} + 1) = ${num(r * r + twice)} / ${num(2 * r + 1)}, naniže ${num(next)}. ${last ? `Nova pretpostavka nije manja od ${num(r)}, pa se više nema kuda.` : i === 0 ? `Tangenta u tački ${num(r)} seče nulu tu negde, i to je mnogo bliže.` : r - next === 1 ? "Pomeraj je samo jedan." : "Opet niže."}` });
      });
      const k = out.at(-1).r;
      snap({ done: true, answer: k, hl: ["return rows as i32;"], say: `Odgovor je <b>${num(k)}</b>: ${num(k)}² + ${num(k)} = ${num(k * k + k)} staje u ${num(twice)}, a za ${num(k + 1)} bi trebalo ${num((k + 1) * (k + 2))}. Deljenja je bilo ${out.length}.` });
      return f;
    },
    draw(f, { n }) {
      const X = [40, 170, 360, 540], w = [110, 170, 160, 110], m = [goal(n), ...box("eq", 230, 62, 300, "k² + k sme da bude najviše", `2n = ${num(2 * n)}`, f.intro ? "active" : "seen")];
      if (!f.intro) ["rows", "rows² + 2n", "2 · rows + 1", "next"].forEach((t, i) => m.push(label("h" + i, X[i] + w[i] / 2, 128, t, { anchor: "middle", size: 13 })));
      if (f.start) m.push(mark.cell("c0_0", X[0], 138, w[0], 32, num(f.start), { size: 15, state: "active" }));
      f.table.forEach(({ r, next }, i) => {
        const now = f.now && i === f.table.length - 1, end = f.done && i === f.table.length - 1;
        [r, r * r + 2 * n, 2 * r + 1, next].forEach((v, c) => m.push(mark.cell(`c${i}_${c}`, X[c], 138 + i * 38, w[c], 32, num(v), { size: 15, state: end && c === 0 ? "found" : now ? (c === 3 ? (f.last ? "compare" : "active") : "idle") : "seen" })));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("njutnova-metoda", "Njutnova metoda")} zameni krivu pravom linijom istog nagiba i pogleda gde ona seče nulu. Kriva je ovde f(k) = k² + k − 2n, a njen nagib je 2k + 1. Nova pretpostavka je k − f(k) / (2k + 1). Kad se to sredi, ostane (k² + 2n) / (2k + 1), i to je jedini red računa u petlji.</p>`],
      ["Poređenje sa korenom", `
        <p>Kod <a href="../leetcode_0069_sqrt/index.html#njutn">Sqrt(x)</a> je nagib 2r, pa se sve sredi u prosek pretpostavke i količnika. Ovde je nagib za jedan veći, jer svaka stepenica dodaje i svoj ugao. Zato nema proseka, ali je ponašanje isto: broj tačnih cifara se u svakom koraku otprilike udvostruči.</p>`],
      ["Zašto stane baš na odgovoru", `
        <p>Kriva je savijena naviše, pa je tangenta uvek ispod nje. Zato presek ne može da padne ispod pravog rešenja, a zaokružen naniže ne može ispod traženog k. Sa druge strane, dok je pretpostavka veća od rešenja, sledeća je strogo manja. Dakle silazi se dok ima kuda, i ne može da se preskoči.</p>`],
      ["Zašto polazak odozgo", `
        <p>Od premale pretpostavke prvi korak skoči naviše. Uslov „nova nije manja od stare“ bi tada odmah važio, i vratila bi se početna, pogrešna vrednost. Stepen dvojke iznad korena iz 2n je siguran izbor, a dobija se iz broja binarnih cifara, jednom instrukcijom (${concept("leading-zeros-i-ilog2", "ilog2")}).</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log log n)</b>. <b>Memorija, O(1)</b>. Za ceo dozvoljen opseg je to samo nekoliko deljenja, ali deljenje celih brojeva je najsporija obična operacija procesora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Račun je u <code>u64</code>: početno k može da bude 65.536, a njegov kvadrat sam po sebi već ne staje u <code>u32</code>.</li>
        <li><code>u64::from(i32)</code> ne postoji, jer bi negativan broj bio problem. <code>unsigned_abs</code> prvo da <code>u32</code>, a on staje uvek.</li>
        <li><code>loop</code> sa <code>return</code> unutra: povratna vrednost je pretpostavka od pre poslednjeg računa.</li></ul>`],
    ],
  };

  // ---------- 4. formula ----------
  const Q = 16, QS = 14;
  /** Polje (x, y) kvadrata stranice 2k + 1: u kom je od osam trouglova; -1 je sredina. */
  const wedge = (x, y) => { if (!x && !y) return -1; let turn = 0; while (!(x >= 1 && y >= 0)) { [x, y] = [y, -x]; turn++; } return turn * 2 + (y >= x ? 0 : 1); };
  const formula = {
    id: "formula", tab: "4. Formula", name: "Formula sa korenom", file: "formula", best: true, technique: ["Arithmetic series"], title: "Osam stepenica i jedan novčić čine kvadrat", height: 350,
    time: "O(1)", space: "O(1)",
    lead: "Osam istih stepenica i još jedan novčić se slože u kvadrat sa neparnom stranom. Zato broj redova može da se pročita iz korena broja 8n + 1.",
    pro: "Jedan koren i jedno množenje, uvek isto vreme, ma koliki bio n", con: "Tačnost zavisi od tipa: f32 greši već oko deset miliona, a za 64-bitne n ni f64 nije dovoljan",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže od četiri rešenja od 1.000 novčića naviše."], ["Uslov", "Da koren ne sme da se zaokruži preko celog broja. Za svaki <code>i32</code> je to provereno na svim granicama."]],
    frames({ n }) {
      const k = full(n), f = [], odd = 8 * n + 1, root = Math.sqrt(odd), half = (root - 1) / 2, sq = 2 * k + 1, exact = T(k) === n, small = k <= 7;
      const SQ = "let odd_square = 8.0 * f64::from(n) + 1.0;", ROOT = "let root = odd_square.sqrt();", CUT = "((root - 1.0) / 2.0) as i32";
      if (small) f.push({ stage: 0, hl: ["pub fn arrange_coins(n: i32) -> i32 {"], say: `Pune stepenice sa ${rowsText(k)} imaju ${coins(T(k))}. Formula treba da iz broja novčića vrati broj redova, dakle da stepenice pročita unazad.` });
      f.push({ stage: 1, hl: [SQ], say: `Uzmi osam istih stepenica i dodaj jedan novčić u sredinu. Dobije se pun kvadrat strane ${num(sq)}: 8 · ${num(T(k))} + 1 = ${num(sq * sq)}. ${small ? "Boje pokazuju osam delova. " : ""}Strana je uvek 2k + 1, dakle neparna.` });
      f.push({ stage: 2, hl: [SQ], say: `Sada isto za pravi n: 8 · ${num(n)} + 1 = <b>${num(odd)}</b>. ${exact ? "Stepenice su tačno pune, pa je to baš taj kvadrat." : `To je između ${num(sq)}² = ${num(sq * sq)} i ${num(sq + 2)}² = ${num((sq + 2) ** 2)}, jer stepenice nisu do kraja pune.`}${n > 268435455 ? ` U ${code("i32")} množenje sa 8 ne bi stalo, zato se prvo prelazi u ${code("f64")}.` : ""}` });
      f.push({ stage: 3, hl: [ROOT], say: `Koren je ${exact ? "" : "oko "}${dec(root, 5)}. ${T(k + 1) - n === 1 ? `Fali samo jedan novčić, pa je do ${num(sq + 2)} ostalo ${dec(sq + 2 - root, 5)}. ` : ""}Za najveći dozvoljen n to rastojanje nikad nije manje od 0,00003, a ${code("f64")} razlikuje mnogo sitnije. Koren se zato ne može zaokružiti preko celog broja.` });
      f.push({ stage: 4, hl: [CUT], say: `Strana je 2k + 1, pa se računa unazad: (${dec(root, 5)} − 1) / 2 = ${dec(half, 5)}.${exact ? " Ceo broj znači da nije ostao nijedan novčić." : " Decimalni deo govori koliko je započet red."}` });
      f.push({ stage: 5, answer: k, hl: [CUT], say: `Pretvaranje u ${code("i32")} odseca decimale: <b>${num(k)}</b>. ${half - k > 0.5 ? `Obično zaokruživanje bi dalo ${num(k + 1)}, red za koji nema dovoljno novčića.` : "Započet red se tako sam izbaci."}` });
      return f;
    },
    draw(f, { n }) {
      const k = full(n), sq = 2 * k + 1, odd = 8 * n + 1, root = Math.sqrt(odd), m = [goal(n)];
      if (k <= 7) {
        // Prve stepenice su deo 0 celog kvadrata, pa pri prelazu ostaju na svom mestu.
        const mid = 40 + 7 * Q, my = 60 + 7 * Q;
        for (let y = -k; y <= k; y++) for (let x = -k; x <= k; x++) {
          const part = wedge(x, y);
          if (f.stage === 0 && part !== 0) continue;
          m.push(mark.cell(`q${x}_${y}`, mid + x * Q, my + y * Q, QS, QS, "", { state: part < 0 ? "compare" : part === 0 ? "found" : part % 2 ? "active" : "seen" }));
        }
      } else m.push(mark.cell("sq", 70, 90, 200, 200, `${num(sq)}²`, { size: 20, state: "seen" }));
      m.push(...side(0, f.stage < 2 ? "8 · stepenice + 1" : "8n + 1", f.stage < 1 ? "?" : f.stage < 2 ? `${num(sq)}² = ${num(sq * sq)}` : num(odd), f.stage < 1 ? "idle" : f.stage < 3 ? "active" : "seen"));
      m.push(...side(1, "root", f.stage < 3 ? "?" : dec(root, 5), f.stage < 3 ? "idle" : f.stage === 3 ? "active" : "seen"));
      m.push(...side(2, "(root − 1) / 2", f.stage < 4 ? "?" : dec((root - 1) / 2, 5), f.stage < 4 ? "idle" : f.stage === 4 ? "active" : "seen"));
      m.push(...side(3, "odgovor", f.stage < 5 ? "?" : num(k), f.stage < 5 ? "idle" : "found"));
      return m;
    },
    article: [
      ["Kako se dolazi do formule", `
        <p>Slika je dokaz. Dva primerka stepenica čine pravougaonik k × (k + 1). Četiri takva pravougaonika se poređaju ukrug oko jednog novčića, i nastane kvadrat strane 2k + 1. Dakle 8 · T + 1 = (2k + 1)², gde je T broj novčića u k punih redova. Odatle je k = (√(8T + 1) − 1) / 2.</p>
        <p>Isto se dobija i kad se reši jednačina k² + k − 2n = 0; drugo rešenje je negativno, i odbacuje se.</p>`],
      ["Zašto radi i kad stepenice nisu pune", `
        <p>Dok n raste od T(k) do poslednjeg broja pre T(k + 1), koren raste od 2k + 1, a do 2k + 3 ne stiže. Izraz (koren − 1) / 2 je zato od k do ispod k + 1, i ceo deo je baš k.</p>`],
      ["Zašto f64 ovde ne greši", `
        <p>Opasan je samo n za jedan manji od punih stepenica. Tada je 8n + 1 = (2k + 3)² − 8, a koren je manji od 2k + 3 za oko 4 / (2k + 3). Najveći takav slučaj ima 2k + 3 = 131.071, i razlika je oko 0,00003. Susedni <code>f64</code> brojevi su tu udaljeni oko 0,00000000001. Uz to je 8n + 1 u ${concept("f64", "f64")} potpuno tačan, a <code>sqrt</code> po standardu vraća najbliži mogući broj.</p>
        <p>Testovi to potvrđuju bez uzoraka: odgovor se menja samo na 65.535 granica, i svaka je proverena, zajedno sa brojem ispred nje. Pošto formula ne opada, time je pokriven svaki dozvoljen n.</p>`],
      ["Kada bi pogrešila", `
        <ul><li><b>Sa f32</b> prva greška je n = 10.619.135: vrati 4.608, a tačno je 4.607.</li>
        <li><b>Sa f64, a za veće n,</b> prva pogrešna granica je oko 9 · 10¹⁵, tamo gde ${code("f64")} više ne pamti svaki ceo broj. Zadatak je mnogo ispod toga.</li></ul>
        <p>Za 64-bitne brojeve je rešenje popravka: izračunaj k, pa ga smanji ako k · (k + 1) / 2 prelazi n, a povećaj ako staje i sledeći. Ili se koristi Njutnova metoda sa prethodnog taba.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: jedno množenje, jedan koren i jedna polovina, bez petlje i bez grananja. <b>Memorija, O(1)</b>. Zato u merenju traje isto za 1 i za dve milijarde, a kod najmanjih n baš zbog toga gubi: cena korena se plaća i kad bi jedno oduzimanje bilo dovoljno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>f64::from(n)</code> postoji zato što svaki <code>i32</code> staje bez gubitka. Za <code>i64</code> takvog pretvaranja nema, i to je upozorenje.</li>
        <li><code>8.0 * f64::from(n)</code>, a ne <code>f64::from(8 * n)</code>: drugi oblik množi u <code>i32</code> i prelije se za n preko 268.435.455.</li>
        <li><code>as i32</code> odseca ka nuli. Rezultat je najviše 65.535, pa ne može da izađe iz opsega.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 441, title: "Arranging Coins", difficulty: "Lako", url: "https://leetcode.com/problems/arranging-coins/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: stepenice od novčića su zagonetka; zamka sa zaokruživanjem korena je na stranici pojma f64, a pretraga po odgovoru već ima karticu prva-promena-odgovora",
      summary: "Koliko punih redova stepenica može da se složi od n novčića, ako k-ti red traži k.",
      topics: ["Binary search", "Math"],
      techniques: ["Arithmetic series", "Binary search on the answer", "Newton's method", "Simulation"],
      structures: ["Array"],
      rust: ["const", "f64", "i64::from", "leading_zeros and ilog2", "unsigned_abs"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 12 }],
      presets: [
        { label: "Fali jedan novčić", values: { n: "14" } },
        { label: "LeetCode 1", values: { n: "5" } },
        { label: "LeetCode 2", values: { n: "8" } },
        { label: "Tačno pune stepenice", values: { n: "15" } },
        { label: "Jedan novčić", values: { n: "1" } },
        { label: "Zamka: f32 ovde greši", values: { n: "10619135" } },
        { label: "Zamka: k · (k + 1) ne staje u i32", values: { n: "1073767311" } },
        { label: "Najveći dozvoljen", values: { n: "2147483647" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s._]/g, "");
        if (!/^\d+$/.test(t) || +t < 1 || +t > MAX) throw new Error(`n: ceo broj od 1 do ${num(MAX)}.`);
        return { n: +t };
      },
      random(rnd) {
        const kind = rnd();
        if (kind < 0.4) return { n: 1 + Math.floor(rnd() * DRAWN) };
        // oko granica: pune stepenice, jedan manje ili jedan više
        if (kind < 0.8) { const k = 2 + Math.floor(rnd() * (MOST - 1)); return { n: T(k) - 1 + Math.floor(rnd() * 3) }; }
        return { n: 1 + Math.floor(rnd() * MAX) };
      },
      /** Nezavisno od scena: toliko redova staje, a red više ne staje. */
      valid: ({ n }, k) => Number.isInteger(k) && k * (k + 1) <= 2 * n && (k + 1) * (k + 2) > 2 * n,
    },
    scenes: [task, rows, search, newton, formula],
    compare: {
      nLabel: "broj novčića n",
      layouts: [["random", "slučajan broj"], ["edge", "pune stepenice ili jedan manje"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ovde n nije dužina ulaza, nego broj novčića: svaki poziv dobija drugi broj, između n / 2 i n. Sat se čita oko celog kruga od najviše 4.096 poziva, jer jedan traje samo nekoliko nanosekundi.",
      verdictTitle: "Izabrano: formula sa korenom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const g = bench.random.at(-1), all = Object.values(bench).flat(), F = all.map((r) => r.formula), names = { rows: "red po red", binary_search: "binarna pretraga", newton: "Njutn" }, kinds = { random: "slučajan", edge: "na granici" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] < r.formula * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[q])} prema ${t(r.formula)}`)));
        return `<p>Jedino ima stalnu složenost, i to se vidi: kroz sve merene veličine traje od ${t(Math.min(...F))} do ${t(Math.max(...F))}.</p>
        <ul><li><b>Zašto ne red po red:</b> za najveće n traje ${t(g.rows)}, ${x(g.rows, g.formula)} puta duže.</li>
        <li><b>Zašto ne binarna pretraga:</b> za najveće n ${t(g.binary_search)}, ${x(g.binary_search, g.formula)} puta duže. Oblik koji uvek kreće od 65.535 redova i računa u ${code("u32")} za najveće n traje ${t(g.bisect_all)}, ali toliko mu otprilike treba i za deset novčića (${t(at("random", 10).bisect_all)}).</li>
        <li><b>Zašto ne Njutn:</b> za najveće n ${t(g.newton)}, ${x(g.newton, g.formula)} puta duže. Ostaje prvi izbor kad n ima 64 bita.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."}</li>
        <li><b>Ista formula sa celobrojnim korenom</b> (${code("isqrt")} iz standardne biblioteke, od Rusta 1.84) traje ${t(at("random", 10).isqrt)} za 10 i ${t(g.isqrt)} za najveće n. Za najmanje brojeve je brža, za velike sporija, a zaokruživanja nema ni za jedan n.</li></ul>`;
      },
      article: [
        ["Od koraka do formule", `
          <table><thead><tr><th>rešenje</th><th>šta sazna u jednom koraku</th><th>koraka za najveće n</th></tr></thead><tbody>
          <tr><td>red po red</td><td>još jedan red staje</td><td>65.535</td></tr>
          <tr><td>binarna pretraga</td><td>u kojoj je polovini odgovor</td><td>najviše 16</td></tr>
          <tr><td>Njutn</td><td>koliko je pretpostavka pogrešila</td><td>nekoliko deljenja</td></tr>
          <tr><td>formula</td><td>odmah odgovor</td><td>1</td></tr></tbody></table>
          <p>Svako sledeće koristi više znanja o zadatku. Ređanje zna samo pravilo. Pretrazi treba i broj novčića u k redova. Njutnu treba nagib te krive, a formuli rešenje cele jednačine.</p>`],
        ["Kada formula nije pravi izbor", `
          <ul><li><b>Brojevi od 64 bita.</b> Koren u ${code("f64")} više nije dovoljno precizan. Celobrojni koren ili Njutn rade i dalje, uz proizvod u ${code("u128")} ako treba.</li>
          <li><b>Pravilo se promeni.</b> Ako redovi rastu kao 1, 2, 4, 8, formula je druga. Ako je u k-tom redu k³ novčića, jednostavna više i ne postoji. Binarnoj pretrazi se tada promeni samo provera.</li>
          <li><b>Nema jedinice za decimalne brojeve.</b> Na malom procesoru je koren skup, i pretraga je bolja.</li></ul>`],
        ["Ista jednačina na drugom mestu", `
          <p>Kad se parovi (i, j) sa j ≤ i ređaju u jedan niz, par dobije redni broj i · (i + 1) / 2 + j. Tako se u memoriji čuva pola simetrične tabele. Obrnuto pitanje, kom redu pripada redni broj, jeste baš ovaj zadatak: formula daje i, a ostatak je j. Tu je zaokruživanje ista opasnost, pa se rezultat proveri još jednim poređenjem.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela svih granica</b> i ${code("partition_point")} nad njom. Račun je dovoljno jeftin da nema šta da se pamti: 65.535 brojeva bi zauzelo 256 KB.</li>
          <li><b>Oblik √(2n + 0,25) − 0,5.</b> Ista formula, podeljena sa 2 pre korena. Za <code>i32</code> daje isto.</li>
          <li><b>Koren bit po bit.</b> Prikazan je u zadatku <a href="../leetcode_0069_sqrt/index.html">Sqrt(x)</a>. Ovde bi pravio redove dodavanjem stepena dvojke, dakle bila bi to binarna pretraga sa drugim redosledom pitanja.</li>
          <li><b>Formula sa popravkom.</b> Za <code>i32</code> bi popravka uvek ostala neiskorišćena, i to je u testovima provereno na svim granicama.</li></ul>`],
      ],
    },
  });
})();
