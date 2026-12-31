// Brzo stepenovanje po modulu: redom, od najnižeg i od najvišeg bita. Motor je u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const HEIGHT = 340, MAX_E = 127, MAX = 255;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const times = (n) => count(n, "množenje", "množenja", "množenja");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const P50 = (scene, text) => `<a href="../../problems/leetcode_0050_pow/index.html#${scene}">${text}</a>`;
  const P372 = (scene, text) => `<a href="../../problems/leetcode_0372_super_pow/index.html#${scene}">${text}</a>`;
  const sup = (n) => [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("");

  const exact = ({ a, e, m }) => String(BigInt(a) ** BigInt(e) % BigInt(m));
  const bitsOf = (e) => [...e.toString(2)].map(Number);
  /** Kvadriranja iza prvog bita i množenja za svaku jedinicu. */
  const cost = (e) => (e ? bitsOf(e).length - 1 + bitsOf(e).filter(Boolean).length : 0);
  const title = ({ a, e, m }) => strong("t", 24, 24, `${a}${sup(e)} mod ${m}`, { size: 17 });

  /** Izložilac nula: petlja se ne izvrši nijednom. Ista tri kadra, sa redovima svakog rešenja. */
  const zeroFrames = (input, says, hls = []) => ["idle", "compare", "found"].map((state, i) => ({ zero: state, say: says[i], hl: hls[i], ...(i === 2 ? { answer: exact(input) } : {}) }));
  const drawZero = (f, input) => [title(input), mark.cell("z", W / 2 - 110, 120, 220, 60, f.answer ? `1 mod ${input.m} = ${f.answer}` : "nijedan činilac", { size: 18, state: f.zero })];
  const ZERO = ({ m }) => (m === 1 ? `Prazan proizvod je 1, ali po modulu 1 je svaki ostatak <b>nula</b>. Zato na početku piše <code>1 % modulus</code>, a ne samo 1.` : `Prazan proizvod je 1: množenje jedinicom ništa ne menja, pa od nje svako množenje i počinje. Odgovor je 1.`);

  // ---------- 0. zadatak ----------
  const BX = 24, BWIDE = 540, BY = 66, BP = 36, BH = 28;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Polovina proizvoda se ne računa dvaput", height: HEIGHT,
    lead: "Data su tri broja: osnova <code>a</code>, izložilac <code>e</code> i modul <code>m</code>. Nađi ostatak broja <code>a</code> na <code>e</code> pri deljenju sa <code>m</code>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Pomnoži <code>e</code> jednakih činilaca, i od rezultata zadrži samo ostatak. Izložilac može da ima i dvadeset cifara, pa ni sam broj ne može da se zapiše, a kamoli da se množi redom.</p>
        <pre>power_mod(7, 13, 250)                   →  157
power_mod(5, 0, 7)                      →  1
power_mod(2, 1000000006, 1000000007)    →  1</pre>
        <p>Ovo nije vežba bez primene. Na stepenu po modulu počivaju RSA i razmena ključeva Difi-Helman, provera da li je veliki broj prost, i deljenje u računu po prostom modulu.</p>`],
      ["Zapažanje prvo: polovine su iste", `
        <p>Trinaest jednakih činilaca podeli na šest, šest i jedan. Dve šestice su <b>isti proizvod</b>, pa se računa samo jedna i kvadrira. Od šest se tako stiže na tri, od tri na jedan. Umesto 12 množenja dovoljno ih je 5.</p>
        <p>Pročitano odozdo naviše, izložilac raste: 1, 3, 6, 13. Binarno su to <code>1</code>, <code>11</code>, <code>110</code>, <code>1101</code>, dakle <b>počeci binarnog zapisa</b> broja 13. Kvadriranje dopiše nulu, a množenje osnovom je pretvori u jedinicu. Zato postupak ne mora ništa da planira: plan piše u bitovima izložioca.</p>`],
      ["Zapažanje drugo: ostatak sme odmah", `
        <p>Ostatak proizvoda zavisi samo od ostataka činilaca. Ako je <code>x = q · m + r</code>, onda je <code>x · y = (q · y) · m + r · y</code>, a prvi deo je deljiv sa <code>m</code>. Zato se posle <b>svakog</b> množenja uzima ostatak, i broj nikad ne naraste preko <code>m²</code>. Vidi ${concept("modularna-aritmetika", "Modularna aritmetika")}.</p>
        <p>Bez toga bi broj cifara rastao zajedno sa izložiocem. Već <code>7¹⁰⁰⁰⁰⁰⁰</code> ima 845.099 cifara.</p>`],
      ["Šta je već negde objašnjeno", `
        <p>Stepen decimalnog broja, sa negativnim izložiocem i greškom zaokruživanja, je zadatak ${P50("kvadriranje", "Pow(x, n)")}. Izložilac zadat kao niz od 2.000 cifara je ${P372("svodjenje_izlozioca", "Super Pow")}. Ovde su celi brojevi, oba smera čitanja bitova, i prekoračenje koje se lako previdi.</p>`],
    ],
    frames(input) {
      const { a, e, m } = input, answer = exact(input), f = [];
      if (!e) return zeroFrames(input, ["Izložilac je 0: nema nijednog činioca koji bi se množio.", "Šta je proizvod ničega? Mora da bude broj koji kao činilac ništa ne kvari.", ZERO(input)]);
      const rows = [];
      for (let v = e; v; v = Math.floor(v / 2)) rows.push(v);
      const big = (BigInt(a) ** BigInt(e)).toString();
      f.push({ rows: 0, say: `Traži se proizvod ${e === 1 ? "od jednog činioca" : `${e} jednakih činilaca`} ${code(a)}, i od njega samo ostatak pri deljenju sa ${m}.${e > 1 ? ` Redom bi to bilo ${times(e - 1)}.` : ""}` });
      f.push({ rows: 0, big, say: big.length > 3 ? `Sam proizvod ima ${count(big.length, "cifru", "cifre", "cifara")}, a sa izložiocem raste i on. Ostatak sme da se uzme posle svakog množenja, pa se ceo broj <b>nikad ne pravi</b>.` : `Proizvod je ${big}, još uvek mali. Za veće izložioce bi imao na hiljade cifara, pa se ostatak uzima posle svakog množenja.` });
      rows.slice(0, -1).forEach((v, i) => {
        const h = Math.floor(v / 2);
        f.push({ rows: i + 1, big, say: i === 0
          ? `Podelimo ih napola: ${v} = ${h} + ${h}${v % 2 ? " + 1" : ""}. Dve grupe su <b>isti proizvod</b>, pa je dovoljno izračunati jednu i kvadrirati je.${v % 2 ? " Neparan činilac se pomnoži posebno." : ""}`
          : `Isto važi i za ${v}: ${h === 1 ? "polovina je već jedan činilac" : `opet se računa samo polovina, ${h}`}${v % 2 ? ", uz jedan činilac viška" : ""}.` });
      });
      if (e > 1) f.push({ rows: rows.length, up: true, big, say: `Sada odozdo naviše: izložilac raste ${[...rows].reverse().join(", ")}. Binarno su to <b>počeci zapisa</b> ${e.toString(2)}. Kvadriranje dopiše nulu, a množenje sa ${a} je pretvori u jedinicu.` });
      f.push({ rows: rows.length, up: e > 1, done: true, answer, say: `Odgovor je ${code(answer)}. ${e > 2 ? `Umesto ${times(e - 1)} dovoljno je ${cost(e) - 1}: kvadriranje za svaki red i još po jedno za svaki neparan.` : "Za ovako mali izložilac nema šta da se uštedi."}` });
      return f;
    },
    draw(f, input) {
      if (f.zero) return drawZero(f, input);
      const { a, e } = input, u = BWIDE / e, m = [title(input)], gap = u > 12 ? 4 : 1;
      if (f.done) m.push(strong("ans", W - 24, 24, `ostatak: ${f.answer}`, { anchor: "end", size: 17 }));
      else if (f.big) m.push(label("dig", W - 24, 24, `cifara u ${a}${sup(e)}: ${f.big.length}`, { anchor: "end" }));
      if (!f.rows) for (let i = 0; i < e; i++) m.push(mark.cell("u" + i, BX + i * u, BY, u - gap, BH, u >= 34 ? a : "", { size: 14, state: "idle" }));
      for (let r = 0, v = e; r < f.rows; r++, v = Math.floor(v / 2)) {
        const h = Math.floor(v / 2), y = BY + r * BP, now = !f.up && r === f.rows - 1, fit = (n, w) => (w > String(n).length * 9 + 4 ? n : "");
        const state = (s) => (f.done ? "found" : f.up ? "seen" : now ? s : "seen");
        if (h) m.push(mark.cell(`l${r}`, BX, y, h * u - gap, BH, fit(h, h * u - gap), { size: 14, state: state("active") }), mark.cell(`r${r}`, BX + h * u, y, h * u - gap, BH, fit(h, h * u - gap), { size: 14, state: now || f.up ? "ghost" : "dim" }));
        if (v % 2) m.push(mark.cell(`o${r}`, BX + 2 * h * u, y, u - gap, BH, fit(1, u - gap), { size: 14, state: state("compare") }));
        m.push(strong("k" + r, 584, y + 19, f.up ? `${v} = ${v.toString(2)}₂` : v === 1 ? "1" : `${v} = 2 · ${h}${v % 2 ? " + 1" : ""}`, { size: 14 }));
      }
      return m;
    },
  };

  // ---------- 1. redom ----------
  const PER = 16, GX = 30, GW = 44, GY = 72, GP = 31;
  const one = {
    id: "redom", tab: "1. Redom", name: "Množenje redom", file: "one_by_one", title: "Jedan činilac po krugu, ostatak posle svakog", height: HEIGHT,
    time: "O(e)", space: "O(1)",
    lead: "Rezultat kreće od 1 i množi se osnovom onoliko puta koliko kaže izložilac. Ostatak se uzima u svakom krugu.",
    pro: "Kod je doslovno definicija stepena; za izložilac do tri ne zaostaje", con: "Izložilac od 64 bita bi tražio do 18 milijardi milijardi krugova",
    article: [
      ["Ideja", `
        <p>Ovo je definicija stepena, uz jednu dopunu: broj se posle svakog množenja svede na ostatak. Rešenje je tačno, i zato je dobar model za proveru ostalih. Testovi porede sva tri na svim malim ulazima.</p>`],
      ["Zašto je sporo", `
        <p>Krugova ima <code>e</code>, a <code>e</code> je <b>vrednost</b>, ne dužina ulaza. Kad se izložiocu dopiše samo jedna decimalna cifra, posla je deset puta više. Za 20 bitova je to oko milion množenja, i merenje pokazuje desetine milisekundi. Svaki sledeći bit udvostruči vreme.</p>`],
      ["Prekoračenje: zamka koja se ne vidi", `
        <p>Ostatak je manji od <code>m</code>, pa uredno staje u tip. Ali <b>proizvod dva ostatka</b> ume da bude skoro <code>m²</code>, a ostatak se uzima tek od njega. Na slici su brojevi do 255, kao da je tip <code>u8</code>: proizvod tada često traži 16 bita.</p>
        <p>Isto je sa <code>u64</code>. Dok je modul do 2³², proizvod staje. Preko toga ne: za ostatak od šest milijardi kvadrat je 36 · 10¹⁸, a <code>u64</code> prima 18 · 10¹⁸. U razvojnom režimu program stane, a u izdanju tiho vrati pogrešan broj. Zato funkcija <code>multiply</code> računa u <code>u128</code>, i tek ostatak vraća u <code>u64</code>.</p>`],
      ["Krug ostataka", `
        <p>Različitih ostataka ima najviše <code>m</code>, pa niz mora da počne da se ponavlja. Kad se ponovi jedan broj, ponavlja se i sve iza njega. Za mali modul i to može da skrati posao, o čemu je scena ${P372("krug", "Krug ostataka")} u zadatku Super Pow. Za modul od 19 cifara krug je predugačak da bi pomogao.</p>`],
      ["Zašto 1 % modulus", `
        <p>Po modulu 1 je svaki ostatak nula, pa i ostatak praznog proizvoda. Kad bi početna vrednost bila obično 1, za izložilac 0 i modul 1 odgovor bi bio 1, a to nije ispravan ostatak. Modul 0 nema smisla, i <code>%</code> tada prekida program.</p>`],
    ],
    frames(input) {
      const { a, e, m } = input, f = [], base = a % m;
      if (!e) return zeroFrames(input, ["Izložilac je 0.", "Petlja <code>for _ in 0..0</code> se ne izvrši nijednom.", ZERO(input)], [["let base = base % modulus;"], ["for _ in 0..exponent {"], ["let mut result = 1 % modulus;"]]);
      const values = [1 % m];
      let most = 0;
      for (let k = 1; k <= e; k++) { most = Math.max(most, values[k - 1] * base); values.push((values[k - 1] * base) % m); }
      const snap = (o) => f.push({ values, ...o });
      snap({ k: 0, hl: ["let mut result = 1 % modulus;"], say: `Rezultat kreće od ${values[0]}.${a >= m ? ` Osnova ${a} se odmah svede na ostatak ${base}.` : ""} Svako polje će biti ostatak posle jednog množenja sa ${base}.` });
      const single = Math.min(e, e <= 6 ? e : 4), hl = ["result = multiply(result, base, modulus);"];
      const step = (k) => `${values[k - 1]} · ${base} = ${values[k - 1] * base}${values[k - 1] * base >= m ? `, a ostatak je ${values[k]}` : ""}`;
      for (let k = 1; k <= single; k++) snap({ k, op: step(k), hl, say: k === 1 ? `Prvi krug: ${step(k)}. To je ${a}${sup(1)}.` : values[k - 1] * base > MAX && !f.some((x) => x.wide) ? `Krug ${k}: ${step(k)}. Proizvod više ne staje u 8 bita, iako staju i oba činioca i ostatak. <b>Za međurezultat treba dvostruko širi tip.</b>` : `Krug ${k}: ${step(k)}.`, wide: values[k - 1] * base > MAX });
      if (e > single) {
        const seen = new Map();
        let from = -1, len = 0;
        for (let k = 0; k <= e; k++) { if (seen.has(values[k])) { from = seen.get(values[k]); len = k - from; break; } seen.set(values[k], k); }
        snap({ k: e, op: step(e), hl, say: `I tako još ${count(e - single, "krug", "kruga", "krugova")}, do poslednjeg: ${step(e)}. Nijedan korak ne koristi to što su svi činioci <b>isti</b>.` });
        if (len) snap({ k: e, loop: [from, len], op: step(e), hl, say: `Primeti: posle ${from} ${plural(from, "množenja", "množenja", "množenja")} je ostatak ${values[from]}, i posle ${from + len} isto toliko. Odatle se sve ponavlja, sa razmakom ${len}. Ostataka je konačno mnogo, pa do ponavljanja mora da dođe.` });
      }
      snap({ k: e, done: true, answer: String(values[e]), hl: ["for _ in 0..exponent {"], say: `Odgovor je ${code(values[e])}, posle ${count(e, "kruga", "kruga", "krugova")}. Najveći međuproizvod je bio ${most}, a modul ${m}. ${e > 3 ? `Brzo stepenovanje će na istom ulazu stati posle najviše ${times(cost(e))}.` : ""}` });
      return f;
    },
    draw(f, input) {
      if (f.zero) return drawZero(f, input);
      const { e } = input, m = [title(input), label("k", W - 24, 24, `krugova: ${f.k} od ${e}`, { anchor: "end" })];
      for (let k = 1; k <= e; k++) {
        const i = k - 1, on = k <= f.k, loop = f.loop && k >= Math.max(1, f.loop[0]) && (k - f.loop[0]) % f.loop[1] === 0;
        m.push(mark.cell("v" + k, GX + (i % PER) * GW, GY + Math.floor(i / PER) * GP, GW - 6, GP - 6, on ? f.values[k] : "", { size: 13, state: f.done && k === e ? "found" : loop ? "compare" : k === f.k && !f.loop ? "active" : on ? "seen" : "idle" }));
      }
      m.push(label("lg", 24, 52, `ostatak posle svakog množenja, sleva nadesno`));
      if (f.op) m.push(strong("op", W - 24, 52, f.op, { anchor: "end" }));
      return m;
    },
  };

  // ---------- zajedničko za oba smera ----------
  const CX = 118, CP = 91, CW = 68, CH = 38;
  const colX = (i) => CX + i * CP;
  const arrow = (key, x1, y1, x2, y2, state) => mark.link(key, x1, y1, x2, y2, { arrow: true, state });

  // ---------- 2. od najnižeg bita ----------
  const LB = 60, LS = 140, LR = 248;
  const low = {
    id: "najnizi", tab: "2. Od najnižeg bita", name: "Od najnižeg bita", file: "low_bit", title: "Jedna traka pravi kvadrate, druga uzima one koji trebaju", height: HEIGHT, best: true,
    time: "O(log e)", space: "O(1)",
    lead: "Kvadriranjem nastaju stepeni sa izložiocem 1, 2, 4, 8 i tako dalje. Bitovi izložioca kažu koji od njih ulaze u proizvod.",
    pro: "Ne treba znati koliko izložilac ima bitova, i na kratkim izložiocima je najbrže", con: "Množi se kvadratom, koji je velik i kad je osnova mala; dve promenljive umesto jedne",
    article: [
      ["Ideja", `
        <p>Trinaest je <code>8 + 4 + 1</code>, pa je <code>a¹³ = a⁸ · a⁴ · a</code>. Gornja traka na slici pravi redom <code>a, a², a⁴, a⁸</code>, svaki kvadriranjem prethodnog. Donja prolazi ispod nje i uzima samo one ispod kojih je u izložiocu jedinica.</p>`],
      ["Zašto je tačno", `
        <p>U svakom krugu važi: <b>result · square<sup>rest</sup> daje traženi ostatak</b>. Na početku je <code>result</code> jedinica, a <code>rest</code> ceo izložilac. Ako je <code>rest</code> neparan, jedan činilac pređe u <code>result</code>. Zatim se izložilac prepolovi, a osnova kvadrira, i vrednost ostane ista. Kad <code>rest</code> postane nula, ceo odgovor je u <code>result</code>.</p>`],
      ["Dve trake su nezavisne", `
        <p>Strelice na slici pokazuju ko od koga zavisi. Sledeći kvadrat ne čeka donju traku, i donja traka ne čeka sledeći kvadrat. Ko ima dva množača, može oba posla da radi istovremeno. U drugom smeru to ne može: tamo je sve u jednoj traci.</p>
        <p>Na običnom procesoru se to ovde slabo vidi, jer vreme odnosi deljenje, a merenje pokazuje da su dva smera skoro jednaka.</p>`],
      ["Suvišan kvadrat", `
        <p>Provera <code>if rest &gt; 0</code> izostavlja kvadrat posle poslednjeg bita. Bez nje je odgovor isti, a posao malo veći. Kad se računa <b>bez</b> modula, ona je mnogo važnija. Za 3⁴⁰, koje staje u <code>u64</code>, petlja bi na kraju kvadrirala 3³² u 3⁶⁴, i u razvojnom režimu prekinula program zbog broja koji nikom ne treba.</p>`],
      ["Složenost", `
        <p>Krugova je koliko i bitova, a u svakom najviše dva množenja: <b>O(log e)</b>. Za izložilac od 64 bita to je između 64 i 127 množenja, zavisno od broja jedinica. U proseku je polovina bitova jedinica, dakle oko 95.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>rest &amp; 1</code> je poslednji bit, a <code>rest &gt;&gt;= 1</code> ga izbacuje. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</li>
        <li><code>u128::from(a) * u128::from(b)</code> je jedna instrukcija množenja na 64-bitnom procesoru. Skup je ostatak: to radi pomoćna funkcija prevodioca.</li>
        <li>Za stepen <b>bez</b> modula postoje ugrađeni ${concept("pow", "pow i checked_pow")}, i njih treba koristiti. Za modul u standardnoj biblioteci nema gotove funkcije.</li></ul>`],
    ],
    frames(input) {
      const { a, e, m } = input, f = [];
      if (!e) return zeroFrames(input, ["Izložilac je 0, bez ijedne jedinice u zapisu.", "Uslov petlje je odmah netačan, pa se ne izvrši nijedan krug.", ZERO(input)], [["let mut rest = exponent;"], ["while rest > 0 {"], ["let mut result = 1 % modulus;"]]);
      const bits = bitsOf(e).reverse(), sq = [a % m], res = [];
      let r = 1 % m, muls = 0, told = {};
      const snap = (o) => f.push({ sq: [...sq], res: [...res], muls, ...o });
      snap({ at: -1, hl: ["let mut rest = exponent;"], say: `Izložilac ${e} je binarno ${e.toString(2)}, dakle ${bits.map((b, i) => (b ? 2 ** i : 0)).filter(Boolean).reverse().join(" + ")}. Kolone idu od <b>najnižeg</b> bita. Prvi kvadrat je sama osnova, ${sq[0]}.` });
      bits.forEach((b, i) => {
        const before = r;
        if (b) { r = (r * sq[i]) % m; muls++; }
        res.push(r);
        snap({ at: i, take: !!b, hl: b ? ["if rest & 1 == 1 {", "result = multiply(result, square, modulus);"] : ["if rest & 1 == 1 {"], say: b
          ? `Bit vrednosti ${2 ** i} je 1: ${a}${sup(2 ** i)} ulazi u proizvod. ${before} · ${sq[i]} = ${before * sq[i]}, ostatak ${r}.${told.take ? "" : " Donja traka je uzela kvadrat iznad sebe."}`
          : `Bit vrednosti ${2 ** i} je 0: ovaj kvadrat se <b>ne uzima</b>, i rezultat ostaje ${r}.${told.skip ? "" : " Ipak nije uzalud, jer iz njega nastaje sledeći."}` });
        if (b) told.take = true; else told.skip = true;
        if (i + 1 < bits.length) {
          const s = sq[i];
          sq.push((s * s) % m); muls++;
          snap({ at: i, square: true, hl: ["square = multiply(square, square, modulus);"], say: `Gornja traka: ${s}² = ${s * s}, ostatak ${sq[i + 1]}. To je ${a}${sup(2 ** (i + 1))}.${told.sq ? "" : " Izložilac se <b>udvostručio</b> jednim množenjem."}` });
          told.sq = true;
        }
      });
      snap({ at: bits.length, done: true, answer: String(r), hl: ["while rest > 0 {"], say: `Bitova više nema. Odgovor je ${code(r)}, posle ${times(muls)}. ${e > 7 ? `Množenje redom ih je imalo ${e}.` : "Na malom izložiocu je razlika mala."} Još jedan kvadrat ne bi ničemu služio, pa se i ne računa.` });
      return f;
    },
    draw(f, input) {
      if (f.zero) return drawZero(f, input);
      const { a, e } = input, bits = bitsOf(e).reverse(), m = [title(input), label("mu", W - 24, 24, `množenja: ${f.muls}`, { anchor: "end" })];
      m.push(label("l1", 24, LB + 24, "bit"), label("l2", 24, LS + 24, "square"), label("l3", 24, LR + 24, "result"));
      bits.forEach((b, i) => {
        const x = colX(i), now = i === f.at;
        m.push(mark.cell("b" + i, x, LB, CW, CH, b, { size: 17, state: now && !f.square ? (b ? "active" : "compare") : i < f.at || now ? "seen" : "idle" }));
        if (f.sq[i] != null) m.push(mark.cell("s" + i, x, LS, CW, CH, f.sq[i], { size: 17, state: f.square && i === f.at + 1 ? "active" : now && f.take ? "active" : b ? "seen" : f.res[i] != null ? "dim" : "idle" }), label("e" + i, x + CW / 2, LS - 10, `${a}${sup(2 ** i)}`, { anchor: "middle" }));
        if (i && f.sq[i] != null) m.push(arrow("q" + i, x - CP + CW + 2, LS + CH / 2, x - 3, LS + CH / 2, f.square && i === f.at + 1 ? "active" : "seen"));
        if (f.res[i] != null) {
          m.push(mark.cell("r" + i, x, LR, CW, CH, f.res[i], { size: 17, state: f.done && i === bits.length - 1 ? "found" : now && !f.square && b ? "active" : b ? "seen" : "ghost" }));
          if (b) m.push(arrow("d" + i, x + CW / 2, LS + CH + 2, x + CW / 2, LR - 3, now && !f.square ? "active" : "seen"));
          if (i) m.push(arrow("p" + i, x - CP + CW + 2, LR + CH / 2, x - 3, LR + CH / 2, now && !f.square ? "active" : "seen"));
        }
      });
      m.push(label("lg", 24, 326, "strelica: od čega broj zavisi; isprekidano: bit je 0, rezultat samo prepisan"));
      return m;
    },
  };

  // ---------- 3. od najvišeg bita ----------
  const HB = 58, HK = 116, HR = 160, AX = 310;
  const high = {
    id: "najvisi", tab: "3. Od najvišeg bita", name: "Od najvišeg bita", file: "high_bit", title: "Izložilac se gradi cifru po cifru, sleva nadesno", height: HEIGHT,
    time: "O(log e)", space: "O(1)",
    lead: "Rezultat se u svakom koraku kvadrira, pa po potrebi pomnoži osnovom. U svakom trenutku je izložilac onaj početak zapisa koji je do sada pročitan.",
    pro: "Jedna promenljiva koja se menja, a množi se uvek istom osnovom: jeftino kad je ona mala", con: "Mora da se zna gde je najviši bit; svako množenje čeka prethodno",
    article: [
      ["Ideja", `
        <p>To je rekurzija sa polovljenjem iz prve scene, samo bez rekurzije. Umesto da se izložilac deli na polovine, pa vraća, čita se njegov zapis <b>s leva</b>. Svaki nov bit udvostruči pročitani deo i eventualno mu doda 1: baš kao kad se decimalni broj čita naglas, cifru po cifru, samo sa osnovom 2.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog koraka je <code>result</code> ostatak od <code>a</code> na <b>pročitani početak</b> izložioca. Kvadriranje udvostruči izložilac: <code>(aᵏ)² = a²ᵏ</code>. Množenje osnovom ga poveća za 1. Kad se pročita poslednji bit, početak je ceo izložilac.</p>`],
      ["Isti broj množenja", `
        <p>I ovde je po jedno kvadriranje na bit i po jedno množenje na jedinicu. Kod radi jedno kvadriranje više: u prvom krugu kvadrira jedinicu. Primeti da to traje jednako kao i svako drugo množenje, pa je na kratkim izložiocima ovo rešenje malo sporije.</p>`],
      ["Kada baš ovaj smer", `
        <ul><li><b>Osnova je mala, a brojevi ogromni.</b> Kod brojeva od 2.048 bita množenje dvojkom je samo pomeranje. U drugom smeru se množi kvadratom, koji je uvek pune dužine.</li>
        <li><b>Množenje je skupo, a osnova posebna.</b> Isto važi za matrice sa mnogo nula: jednim činiocem se stalno množi ista, retka matrica.</li>
        <li><b>Čitanje više bitova odjednom.</b> Ako se unapred izračunaju <code>a⁰</code> do <code>a¹⁵</code>, može da se kvadrira četiri puta, pa jednom pomnoži. To radi samo sleva nadesno. ${P372("kvadriranje_po_cifri", "Super Pow")} istu stvar radi sa decimalnim ciframa.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Vodeće nule.</b> Petlja koja uvek ide kroz 64 bita je tačna, ali na početku kvadrira jedinicu. Za izložilac 13 bi to bilo 60 suvišnih množenja. ${concept("leading-zeros-i-ilog2", "leading_zeros")} kaže gde je prvi pravi bit.</li>
        <li><b>Redosled.</b> Prvo kvadriranje, pa množenje. Obrnuto, izložilac bi bio <code>2(k + 1)</code> umesto <code>2k + 1</code>.</li>
        <li><b>Izložilac 0.</b> <code>leading_zeros</code> je tada 64, broj bitova 0, i petlja se ne izvrši. Poseban slučaj nije potreban.</li></ul>`],
      ["Složenost", `
        <p><b>O(log e)</b> množenja i O(1) memorije. Rekurzivni oblik radi isto, ali traži O(log e) okvira na stack-u.</p>`],
    ],
    frames(input) {
      const { a, e, m } = input, f = [], base = a % m;
      if (!e) return zeroFrames(input, ["Izložilac je 0.", "<code>leading_zeros</code> je 64, pa bitova za čitanje ima 64 − 64 = 0.", ZERO(input)], [["let base = base % modulus;"], ["let bits = u64::BITS - exponent.leading_zeros();"], ["let mut result = 1 % modulus;"]]);
      const bits = bitsOf(e), done = [], path = [0], told = {};
      let r = 1 % m, k = 0, muls = 0;
      const snap = (o) => f.push({ done: done.map((x) => ({ ...x })), path: [...path], muls, k, r, ...o });
      snap({ at: -1, hl: ["let bits = u64::BITS - exponent.leading_zeros();"], say: `Izložilac ${e} je binarno ${e.toString(2)}: ${count(bits.length, "bit", "bita", "bitova")}, i čitaju se od <b>najvišeg</b>. Rezultat je ${r}, dakle ${a}${sup(0)}. Osa dole pokazuje dokle je stigao izložilac.` });
      bits.forEach((b, i) => {
        const [r0, k0] = [r, k];
        r = (r * r) % m; k *= 2; muls++;
        done.push({ k, r });
        if (k !== k0) path.push(k);
        snap({ at: i, op: "sq", hl: ["result = multiply(result, result, modulus);"], say: i === 0 ? `Prvi krug kvadrira jedinicu: ${r0}² je i dalje ${r}. Ovo množenje ne donosi ništa, ali zbog njega petlja nema poseban početak.` : `Kvadriranje: ${r0}² = ${r0 * r0}, ostatak ${r}. Izložilac skače sa ${k0} na <b>${k}</b>${told.sq ? "" : ", a binarno mu je dopisana nula"}.` });
        if (i) told.sq = true;
        if (b) {
          const r1 = r;
          r = (r * base) % m; k++; muls++;
          done[i] = { k, r };
          path.push(k);
          snap({ at: i, op: "mul", hl: ["if exponent >> place & 1 == 1 {", "result = multiply(result, base, modulus);"], say: `Bit je 1, pa ide još jedan činilac: ${r1} · ${base} = ${r1 * base}, ostatak ${r}. Izložilac je ${k}${told.mul ? "" : `, binarno ${k.toString(2)}: tačno pročitani početak`}.` });
          told.mul = true;
        }
      });
      snap({ at: bits.length, end: true, answer: String(r), hl: ["for place in (0..bits).rev() {"], say: `Svi bitovi su pročitani, i izložilac je ${k}. Odgovor je ${code(r)}, posle ${times(muls)}, računajući i kvadrat jedinice.${e > 7 ? " Skokovi na osi su sve duži: poslednji pređe pola puta." : ""}` });
      return f;
    },
    draw(f, input) {
      if (f.zero) return drawZero(f, input);
      const { e } = input, bits = bitsOf(e), u = 620 / e, ax = (k) => CX + k * u, m = [title(input), label("mu", W - 24, 24, `množenja: ${f.muls}`, { anchor: "end" })];
      m.push(label("l1", 24, HB + 24, "bit"), label("l2", 24, HK + 22, "izložilac"), label("l3", 24, HR + 24, "result"));
      bits.forEach((b, i) => {
        const x = colX(i), now = i === f.at, d = f.done[i];
        m.push(mark.cell("b" + i, x, HB, CW, CH, b, { size: 17, state: now ? (f.op === "sq" ? "idle" : "active") : i < f.at ? "seen" : "idle" }));
        if (d) m.push(strong("k" + i, x + CW / 2, HK + 22, String(d.k), { anchor: "middle", size: 16 }),
          mark.cell("r" + i, x, HR, CW, CH, d.r, { size: 17, state: f.end && i === bits.length - 1 ? "found" : now ? "active" : "seen" }));
        if (d && i) m.push(arrow("p" + i, x - CP + CW + 2, HR + CH / 2, x - 3, HR + CH / 2, now ? "active" : "seen"));
      });
      m.push(label("l4", 24, AX + 4, "od 0 do e"), mark.link("axis", CX, AX, CX + 620, AX, { state: "dim" }));
      // Natpisi na osi: od najvećeg ka manjem, a preskače se onaj koji bi pao na sledeći.
      let last = Infinity;
      [...f.path].reverse().forEach((k) => { if (last - ax(k) >= 26) { m.push(label("t" + k, ax(k), AX + 20, String(k), { anchor: "middle", size: 13 })); last = ax(k); } });
      f.path.slice(1).forEach((k, i) => m.push(mark.arc("j" + k, ax(f.path[i]), ax(k), AX - 2, { lift: Math.min(64, 14 + (ax(k) - ax(f.path[i])) * 0.2), state: i === f.path.length - 2 && !f.end ? "active" : "seen" })));
      return m;
    },
  };

  // ---------- dublje ----------
  const OW = 46;
  const traceFigure = {
    label: "Trag kvadriranja i množenja", height: 250,
    frames(input) {
      const e = input.e || 13, bits = bitsOf(e), ops = bits.flatMap((b, i) => (b ? [["K", i], ["M", i]] : [["K", i]]));
      const n = ops.length;
      return [
        { e, ops, stage: 0, say: `Neko sa strane ne vidi brojeve, ali može da izmeri ukupno trajanje. Ovde je to ${n} jednakih koraka. Izložilac od ${count(bits.length, "bita", "bita", "bitova")} ima ih između ${bits.length + 1} i ${2 * bits.length}, pa se odmah zna <b>koliko</b> ima jedinica: ${n - bits.length}.` },
        { e, ops, stage: 1, say: `Ako uspe da razlikuje kvadriranje od množenja osnovom, zna i <b>gde</b> su: K iza kog odmah ide M je jedinica, a K iza kog ide novo K je nula.` },
        { e, ops, stage: 2, say: `Iz traga se pročita ceo izložilac: ${e.toString(2)}, dakle ${e}. Nijedan broj nije viđen. Ako je izložilac tajni ključ, više nije tajan.` },
        { e, ops, stage: 3, say: `Lestvica za svaki bit uradi <b>i množenje i kvadriranje</b>, kakav god bit bio. Koraka je uvek ${2 * bits.length}, i trag je isti za sve izložioce te dužine.` }];
    },
    draw(f) {
      const bits = bitsOf(f.e), m = [label("l", 24, 34, "obično: kvadriraj, pa po potrebi množi")];
      f.ops.forEach(([op, i], j) => m.push(mark.cell("o" + j, 24 + j * (OW + 4), 48, OW, 40, f.stage ? op : "?", { size: 17, state: !f.stage ? "idle" : op === "M" ? "compare" : "seen" })));
      if (f.stage >= 2) f.ops.forEach(([op, i], j) => { if (op === "K") m.push(strong("b" + i, 24 + j * (OW + 4) + OW / 2, 112, String(bits[i]), { anchor: "middle", size: 17 })); });
      if (f.stage === 3) {
        m.push(label("l2", 24, 156, "lestvica: uvek i jedno i drugo"));
        bits.forEach((_, i) => ["M", "K"].forEach((op, k) => { const j = 2 * i + k; m.push(mark.cell("z" + j, 24 + j * (OW + 4), 170, OW, 40, op, { size: 17, state: op === "M" ? "compare" : "seen" })); }));
      }
      return m;
    },
  };
  const MATS = [
    { k: 1, bit: 1, v: [1, 1, 1, 0], say: `Matrica jednog koraka: od para (b, a) pravi (a + b, b). Izložilac 13 je 1101, i prvi bit daje nju samu.` },
    { k: 2, bit: 1, v: [2, 1, 1, 1], say: `Kvadriranje: matrica <b>dva</b> koraka odjednom. Množe se dve tabele umesto dva broja, a sve ostalo je isto.` },
    { k: 3, bit: 1, v: [3, 2, 2, 1], say: `Drugi bit je 1, pa se pomnoži polaznom matricom: tri koraka. U gornjem desnom polju je F(3) = 2.` },
    { k: 6, bit: 0, v: [13, 8, 8, 5], say: `Treći bit je 0: samo kvadriranje, i odmah smo na šest koraka. F(6) = 8.` },
    { k: 12, bit: 1, v: [233, 144, 144, 89], say: `Opet kvadriranje, dvanaest koraka. F(12) = 144.` },
    { k: 13, bit: 1, v: [377, 233, 233, 144], say: `Poslednji bit je 1, i to je trinaest koraka: F(13) = <b>233</b>. Isti put 1, 3, 6, 13 kao kod brojeva, a za n od milijardu bi bilo dovoljno 30 kvadriranja.` }];
  const matrixFigure = {
    label: "Fibonačijevi brojevi kao stepen matrice", height: 250,
    frames: () => MATS.map((x, i) => ({ i, say: x.say })),
    draw(f) {
      const { k, v } = MATS[f.i], m = [strong("k", 24, 36, `koraka: ${k}`, { size: 18 })], pos = [0, 1, 1, 2, 3, 3][f.i];
      [1, 1, 0, 1].forEach((b, i) => m.push(mark.cell("b" + i, 470 + i * 56, 60, 48, 42, b, { size: 18, state: i === pos ? "active" : i < pos ? "seen" : "idle" })));
      m.push(label("bl", 470, 46, "izložilac 13, od najvišeg bita"));
      v.forEach((x, i) => m.push(mark.cell("m" + i, 60 + (i % 2) * 130, 70 + Math.floor(i / 2) * 78, 118, 66, x, { size: 22, state: i === 1 ? "found" : "idle" })));
      m.push(label("fl", 470, 160, `gore desno je F(${k}) = ${v[1]}`), label("path", 470, 186, `pređeno: ${MATS.slice(0, f.i + 1).map((x) => x.k).join(", ")}`));
      return m;
    },
  };
  const deep = {
    title: "Šta sve može da se stepenuje, i šta odaje vreme",
    article: [
      ["Isti postupak za sve što se množi", `
        <p>Dokaz nigde nije koristio da su u pitanju brojevi. Potrebno je samo da važi <b>(x · y) · z = x · (y · z)</b>, dakle da zagrade nisu važne, i da postoji „jedinica“ koja ništa ne menja. Zato se funkcija može napisati jednom za svagda:</p>
        <pre>fn power&lt;T: Clone&gt;(base: &amp;T, exponent: u64, one: T,
                   multiply: impl Fn(&amp;T, &amp;T) -&gt; T) -&gt; T {
    let mut result = one;
    for place in (0..u64::BITS - exponent.leading_zeros()).rev() {
        result = multiply(&amp;result, &amp;result);
        if exponent &gt;&gt; place &amp; 1 == 1 {
            result = multiply(&amp;result, base);
        }
    }
    result
}</pre>
        <p>Sa matricom daje ${concept("fibonacijevi-brojevi", "Fibonačijeve brojeve")}, i svaki drugi niz u kom je nov član stalna kombinacija prethodnih; kako se do matrice dolazi, piše na stranici ${concept("stepenovanje-matrice", "Stepenovanje matrice")}. Sa spajanjem teksta daje <code>"ab".repeat(5)</code>. Sa sabiranjem daje množenje, i to je ${concept("udvostrucavanje", "udvostručavanje")}.</p>
        <p><b>Kada ne sme:</b> kad zagrade jesu važne. Kod oduzimanja je <code>((0 − 1) − 1) − 1 = −3</code>, a ista funkcija za izložilac 3 vrati −1. Test pokriva oba slučaja.</p>`],
      ["Vreme odaje bitove", `
        <p>Broj množenja zavisi od broja jedinica u izložiocu. U tabu „Poređenje“ se to vidi: izložilac od samih jedinica traje skoro dvostruko duže nego stepen dvojke iste dužine. Za običan račun to nije važno. Ali u šifrovanju je izložilac često <b>tajni ključ</b>, a vreme je nešto što može da izmeri i neko drugi.</p>
        <p>Jedan odgovor je takozvana <b>Montgomerijeva lestvica</b>. Pamti dva susedna stepena, <code>aᵏ</code> i <code>aᵏ⁺¹</code>. Njihov proizvod je <code>a²ᵏ⁺¹</code>, a uz njega se kvadrira jedan od njih, zavisno od bita. Svaki bit tako košta tačno dva množenja.</p>
        <p>Jednak broj množenja je potreban, ali <b>nije dovoljan</b>. Vreme može da zavisi i od grananja, od mesta u memoriji i od samog deljenja. Zato se za šifrovanje nikad ne piše sopstveno stepenovanje, nego se uzima biblioteka koja je na to proveravana.</p>`],
      ["Da li je veliki broj prost", `
        <p>Mala Fermaova teorema kaže: ako je <code>p</code> prost, a ne deli <code>a</code>, onda je <code>aᵖ⁻¹</code> sa ostatkom 1. Obrnuto daje proveru: ako za neko <code>a</code> ostatak <b>nije</b> 1, broj je sigurno složen, iako mu nijedan činilac nije nađen. Za broj od 64 bita to je oko stotinu množenja, a ne četiri milijarde deljenja.</p>
        <p>Zamka je drugi smer. Broj 561 = 3 · 11 · 17 je složen, a prolazi proveru za svaku osnovu bez zajedničkog činioca sa njim. Zato se koristi <b>Miler-Rabinova</b> provera, koja uz to pazi kako se do jedinice stiglo: kod prostog broja koren iz 1 može da bude samo 1 ili −1. Za sve <code>u64</code> dovoljno je dvanaest osnova, prosti brojevi od 2 do 37. Kod je u testovima ove stranice, i slaže se sa probnim deljenjem na svim brojevima do 20.000.</p>
        <p>Kad treba spisak svih prostih do granice, bolje je <a href="../sieve/index.html">sito</a>.</p>`],
      ["Deljenje po prostom modulu", `
        <p>Iz iste teoreme sledi da je <code>aᵖ⁻²</code> obrnuti broj za <code>a</code>: pomnožen sa <code>a</code> daje <code>aᵖ⁻¹</code>, dakle 1. Tako se deli u računu po modulu 1.000.000.007, uz oko 44 množenja. Za modul koji nije prost to ne važi, i tada ide <a href="../euclid/index.html#dublje">prošireni Euklidov algoritam</a>, koji radi za svaki.</p>`],
      ["Može li sa manje množenja", `
        <p>Ponekad. Za izložilac 15 binarni postupak traži 6 množenja: 1, 2, 3, 6, 7, 14, 15. Ali ide i ovako: 1, 2, 3, 6, 12, 15, gde je poslednji korak <code>a¹² · a³</code>. To je 5. Najkraći takav niz je teško naći, pa se to isplati samo kad se isti izložilac koristi mnogo puta.</p>
        <p>Praktičnija je <b>obrada po četiri bita</b>. Unapred se izračuna 16 malih stepena, pa se na svaka četiri kvadriranja množi najviše jednom. Za izložilac od 2.048 bita ostaje oko 500 množenja umesto oko 1.000. Kod 64 bita se priprema tabele ne isplati: uštedi se otprilike onoliko koliko se potroši.</p>`],
    ],
    figures: { "Isti postupak za sve što se množi": matrixFigure, "Vreme odaje bitove": traceFigure },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj bitova izložioca", race: [4, 8, 12, 16],
    layouts: [["slucajan", "slučajan izložilac"], ["jedinice", "same jedinice"], ["dvojka", "stepen dvojke"], ["mali", "modul 1.000.000.007"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta. Nanosekunde važe za ovaj računar; bitni su odnosi. Vreme je po jednom pozivu, a krug prolazi kroz 512 različitih ulaza. U prva tri rasporeda modul ima pun 64 bita. Množenje redom nije mereno preko 20 bitova, jer svaki sledeći bit udvostruči trajanje.",
    verdictTitle: "Izabrano: od najnižeg bita",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ns = (x) => (x == null ? "nije mereno" : x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e4 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const S = bench.slucajan, twenty = at(S, 20), full = at(S, 64), tiny = at(S, 2), ones = at(bench.jedinice, 64), pow2 = at(bench.dvojka, 64), small = at(bench.mali, 64), plain = at(bench.obican, 40);
      const all = compare.layouts.flatMap(([k, name]) => bench[k].map((x) => ({ name, n: x.n, q: x.low_bit / x.high_bit }))), long = all.filter((x) => x.n >= 8), lo = Math.min(...long.map((x) => x.q)), hi = Math.max(...long.map((x) => x.q));
      const lost = all.filter((x) => x.q > 1.1), share = (x) => `${num(Math.round(Math.abs(x - 1) * 100))} %`;
      return `<table><thead><tr><th>izložilac</th><th>redom</th><th>od najnižeg</th><th>od najvišeg</th></tr></thead><tbody>
        ${[2, 8, 16, 20, 64].map((n) => { const x = at(S, n); return `<tr><td>slučajan, ${count(n, "bit", "bita", "bitova")}</td><td>${ns(x.one_by_one)}</td><td>${ns(x.low_bit)}</td><td>${ns(x.high_bit)}</td></tr>`; }).join("")}</tbody></table>
        <p>Množenje redom otpada čim izložilac pređe nekoliko bitova: na 20 je ${r(twenty.one_by_one / twenty.low_bit)} puta sporije. Dva brza smera prave isti broj množenja, ako se ne računa kvadrat početne jedinice, i merenje to potvrđuje: od 8 bitova naviše vreme prvog je između ${num(Math.round(lo * 100))} % i ${num(Math.round(hi * 100))} % vremena drugog. Izabran je smer od najnižeg bita, jer ne kvadrira početnu jedinicu, što se vidi na kratkim izložiocima (${ns(tiny.low_bit)} prema ${ns(tiny.high_bit)} na 2 bita), i ne mora da traži najviši bit.</p>
        <ul><li><b>Gde izabrano gubi:</b> ${lost.length ? lost.map((x) => `${x.name}, ${count(x.n, "bit", "bita", "bitova")}: ${share(x.q)} sporije od drugog smera`).join("; ") : "na ovim merenjima nigde više od 10 %, a razlike manje od toga idu čas na jednu, čas na drugu stranu"}. Izvan ovih merenja, kod brojeva od hiljada bitova sa malom osnovom, prednost ima drugi smer.</li>
        <li><b>Vreme zavisi od izložioca:</b> 64 jedinice traju ${ns(ones.low_bit)}, a jedna jedinica i 63 nule ${ns(pow2.low_bit)}. Odnos je ${r(ones.low_bit / pow2.low_bit)}. Zašto je to nekad opasno, piše u tabu „Dublje“.</li>
        <li><b>Manji modul:</b> sa 1.000.000.007 isti posao traje ${ns(small.low_bit)} umesto ${ns(full.low_bit)}. Broj množenja je isti, ali je ostatak manjih brojeva jeftiniji.</li>
        <li><b>Bez modula piši <code>pow</code>.</b> Za izložioce od 20 do 40 petlja traje ${ns(plain.loop)}, kvadriranje ${ns(plain.squaring)}, a ugrađeni <code>u64::pow</code> ${ns(plain.std)}.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Na vodoravnoj osi je <b>broj bitova</b>, a ne vrednost izložioca. Za brze oblike je zato grafik blag: dvaput više bitova, dvaput više vremena. Množenje redom na istoj osi ide skoro uspravno, jer jedan bit više znači dvaput više krugova.</p>`],
      ["Kuda odlazi vreme", `
        <p>Slučajan izložilac od 64 bita traži oko 95 množenja, pa jedno sa ostatkom košta tridesetak nanosekundi. Samo množenje je jeftino; ostatak 128-bitnog broja je skup, jer ga ne računa jedna instrukcija nego pomoćna funkcija. Ko mora mnogo da stepenuje po istom neparnom modulu, koristi <b>Montgomerijevo množenje</b>: brojevi se jednom prevedu u drugi zapis, u kom se umesto deljenja koriste množenje i pomeranje. Nije mereno ovde.</p>`],
      ["Oba smera, jedno pored drugog", `
        <table><thead><tr><th></th><th>od najnižeg bita</th><th>od najvišeg bita</th></tr></thead><tbody>
        <tr><td>šta se kvadrira</td><td>osnova</td><td>rezultat</td></tr>
        <tr><td>čime se množi</td><td>tekućim kvadratom</td><td>uvek polaznom osnovom</td></tr>
        <tr><td>šta je u rezultatu usput</td><td>završeci zapisa: 1, 01, 101, 1101</td><td>počeci zapisa: 1, 11, 110, 1101</td></tr>
        <tr><td>promenljive</td><td>rezultat, kvadrat, ostatak izložioca</td><td>rezultat</td></tr>
        <tr><td>više bitova odjednom</td><td>nezgodno</td><td>prirodno</td></tr></tbody></table>`],
      ["U stvarnom programu", `
        <p>Za stepen bez modula postoje <code>pow</code>, <code>checked_pow</code> i <code>wrapping_pow</code>. Za modul do 2³² može i običan <code>u64</code>, bez <code>u128</code>. Za šifrovanje i velike brojeve se uzima gotova, proveravana biblioteka.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Rekurzivni oblik.</b> Isto što i čitanje od najvišeg bita, uz okvir na stack-u za svaki bit; animacija je u zadatku ${P50("rekurzija", "Pow(x, n)")}.</li>
        <li><b>Bez grananja.</b> Kod decimalnih brojeva se isplati množiti uvek, makar jedinicom. Ovde je jedno množenje sa ostatkom skuplje od promašenog skoka, pa to nije probano.</li>
        <li><b>Skraćivanje izložioca</b> preko ${concept("ojlerova-teorema", "Ojlerove teoreme")}. Traži da se zna rastavljanje modula, i korisno je tek kad izložilac ne staje u tip.</li></ul>`],
    ],
  };

  LC.start({
    title: "Fast exponentiation", group: "Numbers", strict: true,
    summary: "Stepen po modulu u najviše dva množenja po bitu izložioca, u oba smera čitanja bitova; sa prekoračenjem kao zamkom, i istim postupkom za matrice.",
    input: {
      fields: [{ id: "a", label: "osnova a", size: 5 }, { id: "e", label: "izložilac e", size: 5 }, { id: "m", label: "modul m", size: 5 }],
      presets: [
        { label: "7 na 13, po modulu 250", values: { a: "7", e: "13", m: "250" } },
        { label: "Same jedinice (127)", values: { a: "3", e: "127", m: "251" } },
        { label: "Stepen dvojke (64)", values: { a: "3", e: "64", m: "251" } },
        { label: "Ostaci idu ukrug", values: { a: "2", e: "50", m: "17" } },
        { label: "Fermaova provera: 2 na 100, mod 101", values: { a: "2", e: "100", m: "101" } },
        { label: "Izložilac 0", values: { a: "5", e: "0", m: "7" } },
        { label: "Modul 1", values: { a: "5", e: "6", m: "1" } },
      ],
      parse(values) {
        const read = (k, low, high) => {
          const s = values[k].trim();
          if (!/^\d+$/.test(s) || Number(s) < low || Number(s) > high) throw new Error(`„${s}“: ${k} je za prikaz ceo broj od ${low} do ${high}.`);
          return Number(s);
        };
        return { a: read("a", 0, MAX), e: read("e", 0, MAX_E), m: read("m", 1, MAX) };
      },
      random: (rnd) => ({ a: Math.floor(rnd() * (MAX + 1)), e: rnd() < 0.05 ? 0 : Math.floor(rnd() ** 2 * (MAX_E + 1)), m: 1 + Math.floor(rnd() * (rnd() < 0.2 ? 5 : MAX)) }),
      valid({ a, e, m }, ans) {
        let r = 1 % m;
        for (let i = 0; i < e; i++) r = (r * a) % m;
        return ans === String(r);
      },
    },
    scenes: [task, one, low, high],
    deep,
    compare,
  });
})();
