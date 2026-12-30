// Power of Four: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fmt = (n) => String(n).replace("-", "−").replace(/\B(?=(\d{3})+$)/g, ".");
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MIN = -(2 ** 31), MAX = 2 ** 31 - 1, TOP = 4 ** 15;
  const yes = (b) => `<b>${b}</b>`;

  // ---------- račun ----------
  const POWERS = range(16).map((x) => 4 ** x);
  const isPower = (n) => POWERS.includes(n);
  const bit = (v, k) => (v >>> k) & 1;
  const ones = (v) => range(32).filter((k) => bit(v, k));
  const single = (n) => n > 0 && ones(n).length === 1;
  /** Koliko četvorki ima u pozitivnom broju. */
  const fours = (n) => { let t = 0; while (n % 4 === 0) { n /= 4; t++; } return t; };
  /** Cifra na mestu k u zapisu sa osnovom 4. */
  const quat = (n, k) => Math.floor(n / 4 ** k) % 4;
  const ODD = ~0x55555555;
  const howMany = (n) => `${n} ${plural(n, "jedinicu", "jedinice", "jedinica")}`;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** x polja za mesto p; mesto 31 je krajnje levo. Između četvorki je mali razmak. */
  const X = (p) => 20 + (31 - p) * 22 + Math.floor((31 - p) / 4) * 2;
  const places = (y) => [31, 24, 23, 16, 15, 8, 7, 0].map((p) => mark.text("pl" + p, X(p) + 10, y, p, { anchor: "middle", cls: "label", size: 11 }));
  const bits = (key, v, y, look) => range(32).map((p) => mark.cell(key + p, X(p), y, 20, 28, bit(v, p), { size: 15, state: look(p) }));
  /** Red od 31 polja, po jedno za svaki stepen dvojke; mesto 0 je krajnje levo. */
  const SX = (x) => 8 + x * 24;
  const scale = (y) => range(7).map((i) => mark.text("sc" + i, SX(i * 5) + 11, y, i * 5, { anchor: "middle", cls: "label", size: 12 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki drugi stepen dvojke", height: 310,
    lead: "Dat je ceo broj n. Da li postoji ceo broj x za koji je n = 4<sup>x</sup>? Vraća se samo <code>true</code> ili <code>false</code>.",
    frames({ n }) {
      const f = [], p = isPower(n), one = single(n), k = ones(n)[0], below = POWERS.filter((q) => q < n).at(-1), above = POWERS.find((q) => q > n);
      f.push({ shown: 1, say: "Prvi stepen četvorke je 4⁰ = 1. Lako se zaboravi, jer 1 nije deljivo sa 4, a ipak mora da prođe." });
      f.push({ shown: 4, say: "Svaki sledeći je četiri puta veći: 4, 16, 64." });
      f.push({ shown: 16, say: `U tip <code>i32</code> ih staje samo 16. Poslednji je 4¹⁵ = ${fmt(TOP)}. Sledeći bi bio četiri puta veći, a dozvoljeni opseg se završava već pre dvostrukog.` });
      f.push({ shown: 16, mark: true, say: p ? `Broj ${fmt(n)} je na spisku.` : n < 1 ? `Broj ${fmt(n)} je manji od najmanjeg na spisku. Nula i negativni brojevi nikad nisu stepeni četvorke.` : above ? `Broj ${fmt(n)} pada između ${fmt(below)} i ${fmt(above)}, a između dva susedna stepena nema trećeg.` : `Broj ${fmt(n)} je veći od svih na spisku.` });
      f.push({ line: true, say: `Isti brojevi iz drugog ugla. Polje ovde stoji za jedan stepen dvojke, od 2⁰ do 2³⁰. Kako je 4<sup>x</sup> = 2<sup>2x</sup>, stepeni četvorke su tačno oni sa <b>parnim</b> izložiocem: svaki drugi. ${one ? `Broj ${fmt(n)} je 2<sup>${k}</sup>, a ${k} je ${k % 2 ? "neparno. Zato je blizu, ali ne prolazi" : "parno"}.` : `Broj ${fmt(n)} uopšte nije stepen dvojke, pa nije ni u jednom polju.`}` });
      f.push({ line: true, done: true, answer: p, say: p ? `Odgovor je ${yes(true)}: ${fmt(n)} = 4<sup>${POWERS.indexOf(n)}</sup>.` : `Odgovor je ${yes(false)}.${one ? " Biti stepen dvojke je potrebno, ali nije dovoljno." : ""}` });
      return f;
    },
    draw(f, { n }) {
      if (f.line) {
        const k = single(n) ? ones(n)[0] : -1;
        return [label("a", 8, 40, "stepeni dvojke, po izložiocu"), ...range(31).map((x) => mark.cell("e" + x, SX(x), 80, 22, 32, x, { size: 13, state: x === k ? (f.done ? (x % 2 ? "compare" : "found") : "active") : x % 2 ? "idle" : "seen" })), label("b", 8, 144, "istaknuti su parni izložioci: to su stepeni četvorke"), center("n", 204, k < 0 ? `n = ${fmt(n)} nije stepen dvojke` : `n = ${fmt(n)} = 2^${k}`), ...(f.done ? [center("c", 256, `odgovor: ${f.answer}`, 20)] : [])];
      }
      const m = [label("a", 80, 28, f.mark ? `n = ${fmt(n)}` : "stepeni četvorke u tipu i32")];
      range(f.shown).forEach((x) => {
        const p = POWERS[x], near = f.mark && !isPower(n) && n > 0 && (p === POWERS.filter((q) => q < n).at(-1) || p === POWERS.find((q) => q > n));
        m.push(mark.cell("p" + x, 80 + (x % 4) * 152, 42 + Math.floor(x / 4) * 58, 140, 34, fmt(p), { size: 16, sub: `4^${x}`, state: f.mark ? (p === n ? "found" : near ? "compare" : "dim") : "seen" }));
      });
      m.push(center("c", 296, f.mark ? (isPower(n) ? "n je na spisku" : "n nije na spisku") : `na spisku: ${f.shown}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Kreni od 1 i množi sa 4: 1, 4, 16, 64, 256 i tako dalje. Za dati broj treba reći da li se na tom putu pojavljuje. Za 16 je odgovor da, za 5 je ne, a za 1 je da, jer je 4<sup>0</sup> = 1.</p>`],
      ["Između dva ranija zadatka", `
        <p>Kod <a href="../leetcode_0231_power_of_two/index.html">stepena dvojke</a> se odgovor čita iz ${concept("binarni-zapis", "binarnog zapisa")}: tačno jedna jedinica. Kod <a href="../leetcode_0326_power_of_three/index.html">stepena trojke</a> zapis ne pomaže. Četvorka je na strani dvojke, jer je i sama njen stepen. Zapis dakle pomaže, ali jedna jedinica više nije dovoljna: treba znati i <b>gde</b> ona stoji.</p>`],
      ["Dva pitanja umesto jednog", `
        <ul><li><b>Da li je n stepen dvojke?</b> Izraz <code>n &amp; (n - 1)</code> to rešava bez petlje.</li>
        <li><b>Koji po redu?</b> Svaki drugi je stepen četvorke. Drugo i treće rešenje se razlikuju samo po tome kako ovo proveravaju: jedno preko ostatka, drugo preko mesta jedinice.</li></ul>`],
      ["Zašto deljivost ovde ne radi", `
        <p>Kod trojke je bilo dovoljno pitati da li n deli najveći stepen, 3<sup>19</sup>. Ta provera važi samo za proste osnove. Najveći stepen četvorke u opsegu je 4<sup>15</sup> = 2<sup>30</sup>, a njega dele i 2, i 8, i 32. Nijedan od njih nije stepen četvorke.</p>`],
      ["Šta zadatak garantuje", `
        <p>Ništa osim tipa: n je bilo koji <code>i32</code>, od −2.147.483.648 do 2.147.483.647. Uz zadatak stoji i pitanje da li može bez petlje i rekurzije. Drugo i treće rešenje to ispunjavaju.</p>`],
      ["Zamke", `
        <ul><li><b>Stepen dvojke koji nije stepen četvorke.</b> 2, 8, 32, 128… Početni primer je baš takav.</li>
        <li><b>Nula.</b> Deljiva je sa 4 zauvek, pa petlja bez provere nikad ne stane. A i presek nule sa bilo čim je nula.</li>
        <li><b>Jedinica.</b> Nije deljiva sa 4, a jeste stepen.</li>
        <li><b>Najmanji <code>i32</code>.</b> Ima jednu jedinicu, na mestu 31, i od njega ne može da se oduzme 1.</li></ul>`],
    ],
  };

  // ---------- 1. deljenje ----------
  /** x polja za cifru na mestu p osnove 4; mesto 0 je krajnje desno. */
  const QX = (p) => 60 + (15 - p) * 40;
  const dividing = {
    id: "deljenje", tab: "1. Deljenje sa 4", name: "Deljenje sa 4", file: "dividing", technique: ["Digit by digit"], title: "Skidaj četvorke dok ih ima", height: 280,
    time: "O(log n)", space: "O(1)",
    lead: "Stepen četvorke je proizvod samih četvorki. Ako se skidaju jedna po jedna, na kraju mora da ostane 1. Ostane li 2, 3 ili nešto veće, broj nije stepen.",
    pro: "Samo definicija stepena; zamenom četvorke radi za svaku osnovu od 2 naviše", con: "Broj krugova zavisi od ulaza, a procesor ih teško predviđa",
    why: [["Prednost", "Najkraći put od definicije do koda."], ["Mana", "Do 15 krugova za nešto što se iz zapisa vidi odmah."]],
    frames({ n }) {
      const f = [];
      if (n <= 0) {
        f.push({ t: 0, hl: ["if n <= 0 {"], say: `Prvo znak. ${n === 0 ? "Nula je deljiva sa 4, a nula podeljena sa 4 je opet nula: petlja ispod ne bi nikad stala." : `Broj ${fmt(n)} je negativan, a svi stepeni četvorke su bar 1.`}` });
        f.push({ t: 0, done: true, answer: false, hl: ["return false;"], say: `Vraća se ${yes(false)}, bez ijednog deljenja.` });
        return f;
      }
      const z = fours(n), marks = [...new Set([1, 2, 3, 4, 8, 12].filter((t) => t < z).concat(z))].filter(Boolean);
      f.push({ t: 0, hl: ["let mut rest = n;"], say: `Broj je pozitivan, pa postupak ima kraj. Ostatak kreće od ${fmt(n)}, a nijedna četvorka još nije skinuta. Na slici je zapis u osnovi 4: cifre su 0, 1, 2 i 3.` });
      let was = 0;
      for (const t of marks) {
        const rest = n / 4 ** t, step = t - was;
        f.push({ t, was, hl: ["rest /= 4;"], say: step > 1 ? `Još ${step} ${plural(step, "krug", "kruga", "krugova")}, i svaki put je broj bio deljiv sa 4. Ostatak je ${fmt(rest)}.` : t === 1 ? `Poslednja cifra je 0, dakle broj je deljiv: n = 4 · ${fmt(rest)}. Četvorka se skida, a sa njom i ta nula sa kraja zapisa.` : `Opet deljiv. Skinutih četvorki je ${t}, a ostatak je ${fmt(rest)}.` });
        was = t;
      }
      const left = n / 4 ** z, p = left === 1;
      f.push({ t: z, was: z, stop: true, hl: ["while rest % 4 == 0 {"], say: `Poslednja cifra je ${left % 4}, broj ${fmt(left)} nije deljiv sa 4 i petlja staje. ${z ? "Nijedna cela četvorka u njemu više ne postoji." : "To se desilo odmah, bez ijednog kruga."}` });
      f.push({ t: z, was: z, done: true, answer: p, hl: ["rest == 1"], say: p ? `Ostala je jedinica, dakle n je proizvod samo četvorki: ${z ? `njih ${z}` : "nijedne, a to je 4⁰"}. Odgovor je ${yes(true)}.` : left === 2 ? `Ostala je dvojka, pola četvorke. Broj je stepen dvojke, ali ne i četvorke, pa je odgovor ${yes(false)}.` : `Ostalo je ${fmt(left)}, a ne 1. Odgovor je ${yes(false)}.` });
      return f;
    },
    draw(f, { n }) {
      if (n <= 0) return [label("a", 250, 60, "n"), mark.cell("n", 250, 70, 260, 50, fmt(n), { size: 22, state: f.done ? "dim" : "compare" }), center("c", 176, f.done ? "odgovor: false" : n === 0 ? "0 / 4 = 0, pa opet deljivo" : `${fmt(n)} < 1`, 20)];
      const rest = n / 4 ** f.t, good = f.done && f.answer;
      const m = [label("a", 60, 28, "rest, u osnovi 4"), label("t", 696, 28, `krugova: ${f.t}`, { anchor: "end" })];
      for (let p = 0; p < 16; p++) {
        const k = p + f.t, v = k < 16 ? quat(n, k) : 0;
        m.push(k < 16 ? mark.cell("b" + k, QX(p), 42, 36, 36, v, { size: 18, state: p === 0 ? (good ? "found" : f.done ? "compare" : "active") : v ? (f.done ? "compare" : "seen") : "idle" }) : mark.cell("g" + p, QX(p), 42, 36, 36, 0, { size: 18, state: "ghost" }));
      }
      m.push(label("tw", 60, 112, "skinute četvorke"), ...(f.t ? range(f.t).map((i) => mark.cell("w" + i, 60 + i * 40, 124, 36, 36, 4, { size: 18, state: good ? "found" : i >= (f.was ?? 0) ? "active" : "seen" })) : [label("no", 60, 146, "još nijedna")]));
      m.push(center("c", 210, f.t ? `${fmt(n)} = 4^${f.t} · ${fmt(rest)}` : `rest = ${fmt(rest)}`, 20));
      if (f.done) m.push(center("d", 252, `odgovor: ${f.answer}`, 20));
      else if (f.stop) m.push(center("d", 252, `${fmt(rest)} nije deljivo sa 4`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Svaki pozitivan broj je 4<sup>k</sup> puta neki broj koji nije deljiv sa 4, i to na samo jedan način. Petlja pronađe taj broj. Stepen četvorke je baš onaj kod kog je on 1.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi n = 4<sup>t</sup> · rest, gde je t broj krugova. Krug četiri puta smanji <code>rest</code>, a poveća t za jedan, pa proizvod ostane isti. Kad petlja stane, <code>rest</code> nije deljiv sa 4. Ako je 1, n je stepen. Ako nije, n nije stepen: 4<sup>y</sup> bi posle y krugova dalo baš 1.</p>`],
      ["Kako izgleda skoro pogodak", `
        <p>Kod trojke je ono što ostane ili 1, ili broj bez ijedne trojke. Četvorka nije prost broj, pa postoji i treća mogućnost: ostane <b>2</b>, pola četvorke. To se desi tačno za stepene dvojke sa neparnim izložiocem, kao što je 128 = 4 · 4 · 4 · 2. Zato na kraju mora da piše <code>rest == 1</code>, a ne <code>rest &lt; 4</code>.</p>`],
      ["Zašto uslov stoji pre petlje", `
        <p>Nula je jedini broj koji je posle svakog deljenja i dalje deljiv, pa se petlja za nju ne završava. Za negativne brojeve bi se završila i bez uslova: −64 posle tri kruga stigne do −1, što nije 1.</p>`],
      ["Veza sa zapisom", `
        <p>Deljenje sa 4 skida poslednju cifru zapisa u osnovi 4, a u binarnom zapisu dva poslednja bita. To je ${concept("cifra-po-cifra", "cifra po cifra")}: petlja skida nule sa kraja, a <code>rest == 1</code> pita da li je pre njih stajala samo jedinica.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: najviše 15 krugova, za 4<sup>15</sup>. Tri četvrtine svih brojeva nisu deljive sa 4, pa se odbiju posle jedne provere. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p>Pravog deljenja nema. Pošto je znak već proveren, a delilac stalan, rustc 1.91.1 umesto <code>/ 4</code> upiše pomeranje za dva bita, a umesto <code>% 4</code> proveru dva najniža bita. Vreme ipak raste sa brojem krugova, jer svaki čeka prethodni.</p>`],
    ],
  };

  // ---------- 2. ostatak ----------
  const ONE = "let one_bit = n > 0 && n & (n - 1) == 0;", REM = "one_bit && n % 3 == 1";
  const remainder = {
    id: "ostatak", tab: "2. Ostatak sa 3", name: "Ostatak pri deljenju sa 3", file: "remainder", technique: ["Clearing the lowest set bit"], title: "Stepeni dvojke daju ostatke 1, 2, 1, 2…", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Prvo se proveri da li je broj stepen dvojke. Zatim se podeli sa 3: stepen četvorke uvek daje ostatak 1, a stepen dvojke koji nije stepen četvorke uvek 2.",
    pro: "Bez petlje i bez ijedne magične konstante", con: "Bez dokaza se ne vidi kakve veze trojka ima sa četvorkom; ostatak je množenje, a ne običan presek",
    why: [["Prednost", "Kratko, i lako se pamti kad se jednom vidi da je 4 = 3 + 1."], ["Mana", "Za stepene dvojke radi više posla od preseka, i to se vidi u merenju."]],
    frames({ n }) {
      const f = [];
      if (n <= 0) {
        f.push({ hl: [ONE], say: `Broj ${fmt(n)} nije veći od nule, pa je <code>one_bit</code> odmah <code>false</code>. Desna strana uslova se i ne računa.` });
        f.push({ off: true, hl: [REM], say: "I u poslednjem redu se desna strana preskače: <code>&amp;&amp;</code> ne računa ostatak kad je leva strana netačna." });
        f.push({ off: true, done: true, answer: false, hl: [REM], say: `Odgovor je ${yes(false)}.` });
        return f;
      }
      const cut = n & (n - 1), one = cut === 0, k = ones(n)[0], r = n % 3, p = one && r === 1, c = ones(n).length;
      f.push({ hl: [ONE], say: `Gore je ${fmt(n)} u binarnom zapisu. Prvo pitanje: da li je to stepen dvojke, dakle da li ima tačno jednu jedinicu?` });
      f.push({ cut: true, hl: [ONE], say: one ? `Presek sa n − 1 briše najnižu jedinicu. Ostala je nula, pa je ona bila i jedina: n = 2<sup>${k}</sup>.` : `Presek sa n − 1 briše najnižu jedinicu. Ostalo je ${fmt(cut)}, a ne nula: broj ima ${howMany(c)}.` });
      if (!one) {
        f.push({ cut: true, off: true, hl: [REM], say: `Broj nije stepen dvojke, pa ne može biti ni stepen četvorke. Ostatak se ne računa.${r === 1 ? ` Da se gledao samo on, odgovor bi bio pogrešan: ${fmt(n)} pri deljenju sa 3 daje baš 1. Zato prvi uslov mora da postoji.` : ""}` });
        f.push({ cut: true, off: true, done: true, answer: false, hl: [REM], say: `Odgovor je ${yes(false)}.` });
        return f;
      }
      f.push({ cut: true, row: 1, hl: [REM], say: "Kreni od 2⁰ = 1. Podeljeno sa 3 daje ostatak 1." });
      f.push({ cut: true, row: 2, hl: [REM], say: "Množenje sa 2 udvostruči i ostatak: od 1 postane 2." });
      f.push({ cut: true, row: 3, hl: [REM], say: "Još jednom puta 2: ostatak bi bio 4, a to je 3 + 1, pa ostaje 1. Dva množenja sa 2 su jedno množenje sa 4, i ono ostatak ne menja." });
      f.push({ cut: true, row: 31, hl: [REM], say: "Zato se ostaci smenjuju do kraja opsega: 1 kod parnih izložilaca, 2 kod neparnih. Parni izložioci su baš stepeni četvorke." });
      f.push({ cut: true, row: 31, at: k, hl: [REM], say: `Naš broj je 2<sup>${k}</sup>, a ${fmt(n)} pri deljenju sa 3 daje ostatak ${r}. Program zna samo taj ostatak; ${k} ne mora da računa.` });
      f.push({ cut: true, row: 31, at: k, done: true, answer: p, hl: [REM], say: p ? `Ostatak je 1, pa je odgovor ${yes(true)}.` : `Ostatak je 2: u broju je jedna dvojka viška. Odgovor je ${yes(false)}.` });
      return f;
    },
    draw(f, { n }) {
      const cut = n > 0 ? n & (n - 1) : 0, low = ones(n)[0];
      const m = [label("a", 20, 24, `n = ${fmt(n)}`), ...places(50), ...bits("b", n, 58, (p) => (n <= 0 ? (p === 31 && n < 0 ? "compare" : "idle") : f.cut && p === low ? "active" : bit(n, p) ? "seen" : "idle"))];
      if (f.cut) m.push(label("cl", 20, 110, "n & (n − 1)"), ...bits("c", cut, 120, (p) => (bit(cut, p) ? "compare" : p === low ? "active" : "idle")));
      if (f.row) m.push(label("rl", 8, 186, "ostatak pri deljenju sa 3; ispod je izložilac stepena dvojke"), ...range(31).map((x) => mark.cell("r" + x, SX(x), 198, 22, 28, x < f.row ? 1 + (x % 2) : "", { size: 14, state: x >= f.row ? "ghost" : x === f.at ? (f.done ? (f.answer ? "found" : "compare") : "active") : f.row < 31 && x === f.row - 1 ? "active" : x % 2 ? "idle" : "seen" })), ...scale(244));
      if (f.off) m.push(center("o", 220, "one_bit = false, ostatak se ne računa"));
      if (f.at != null) m.push(center("s", 280, `${fmt(n)} % 3 = ${n % 3}`));
      if (f.done) m.push(center("d", 316, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Kad se zna da je broj 2<sup>k</sup>, preostaje samo parnost izložioca k. Umesto da se k traži, koristi se osobina po kojoj se parni i neparni izložioci razlikuju: ostatak pri deljenju sa 3.</p>`],
      ["Zašto je tačno", `
        <p>Ostatak proizvoda zavisi samo od ostataka činilaca; o tome govori ${concept("modularna-aritmetika", "modularna aritmetika")}. Četvorka pri deljenju sa 3 daje 1, pa 4<sup>x</sup> daje 1 · 1 · … · 1 = 1. Stepen dvojke sa neparnim izložiocem je 2 · 4<sup>x</sup>, pa daje 2 · 1 = 2. Ostatak 0 se kod stepena dvojke ne pojavljuje, jer u njemu nema trojke.</p>
        <p>Isto se vidi i bez ostataka: 4<sup>x</sup> − 1 je uvek deljivo sa 3. Na primer 63 = 3 · 21, a 255 = 3 · 85.</p>`],
      ["Zašto sam ostatak nije dovoljan", `
        <p>Ostatak 1 ima svaki treći broj: 1, 4, 7, 10, 13… Do 100 ih je 34, a stepeni četvorke su samo četiri. Ostatak bira <b>između dve vrste stepena dvojke</b>, i ništa više. Zato prvi uslov mora da ostane.</p>`],
      ["Da li je n > 0 potrebno", `
        <p>Za tačan odgovor nije: nula daje ostatak 0, a negativni brojevi u Rustu daju 0, −1 ili −2, nikad 1. Uslov je tu zbog oduzimanja. Za <code>i32::MIN</code> broj <code>n - 1</code> ne staje u tip, pa bi razvojna verzija prekinula program. Druga mogućnost je ${concept("wrapping-add", "wrapping_sub")}, bez uslova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>, bez petlje. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Umesto deljenja sa 3 prevodilac upiše množenje pogodnim brojem, pa sabiranje i poređenje. To je brže od pravog deljenja, ali i dalje više posla od jednog preseka.</li>
        <li>Zato rustc 1.91.1 do ostatka stiže tek posle grananja: kad broj nije stepen dvojke, množenje se preskače. To je dobro kad su svi brojevi slični, a loše kad se vrste mešaju, jer procesor tada promašuje pogađanje.</li></ul>`],
    ],
  };

  // ---------- 3. zabranjena mesta ----------
  const LINE = "n > 0 && n & ((n - 1) | ODD_PLACES) == 0", CONST = "const ODD_PLACES: i32 = !0x5555_5555;";
  const evenPlace = {
    id: "parno_mesto", tab: "3. Zabranjena mesta", name: "Maska zabranjenih mesta", file: "even_place", best: true, technique: ["Bitmask", "Clearing the lowest set bit"], title: "Jedna jedinica, i to na parnom mestu", height: 410,
    time: "O(1)", space: "O(1)",
    lead: "Stepen četvorke ima jednu jedinicu, na mestu 0, 2, 4… Sva mesta na kojima jedinica ne sme da stoji skupe se u jednu masku. Ako presek sa njom ne nađe ništa, broj prolazi.",
    pro: "Jedno oduzimanje, jedna unija i jedan presek, isto vreme za svaki broj", con: "Radi samo za osnove koje su stepeni dvojke, a za čitanje traži objašnjenje",
    why: [["Zašto je izabrano", "Najbolja složenost, a oba uslova staju u jedno poređenje. Prevedeni kod nema grananja, pa procesor nema šta da promaši."], ["U stvarnom programu", "Čitljiviji je oblik od gotovih metoda: <code>is_power_of_two</code> i <code>trailing_zeros</code>. Malo je sporiji."]],
    frames({ n }) {
      const f = [];
      if (n <= 0) {
        f.push({ hl: [LINE], say: `Broj ${fmt(n)} nije veći od nule. Leva strana uslova je netačna, pa se desna ni ne računa.` });
        f.push({ odd: true, minus: true, join: true, cut: true, hl: [LINE], say: n === 0 ? "Zašto je ta provera neophodna: nula nema nijednu jedinicu, pa nema nijednu ni na zabranjenom mestu. Bez provere bi izraz rekao da je i nula stepen četvorke." : `Bez te provere bi ovaj broj ipak bio odbijen, jer mu jedinica za znak stoji na neparnom mestu 31.${n === MIN ? " Ali oduzimanje ne bi uspelo: −2.147.483.649 ne staje u <code>i32</code>, i razvojna verzija bi prekinula program." : " Provera je tu zbog nule."}` });
        f.push({ odd: true, minus: true, join: true, cut: true, done: true, answer: false, hl: [LINE], say: `Odgovor je ${yes(false)}.` });
        return f;
      }
      const low = ones(n)[0], join = (n - 1) | ODD, cut = n & join, bad = ones(cut), p = !bad.length, higher = ones(n).length - 1;
      f.push({ hl: [LINE], say: `Broj ${fmt(n)} je pozitivan. Pitanje je na kojim mestima ima jedinice. Dozvoljena je samo jedna, i to na mestu 0, 2, 4… 30, jer množenje sa 4 pomera zapis za dva mesta.` });
      f.push({ odd: true, hl: [CONST], say: "Prva zabrana su neparna mesta. Petica je 0101, pa <code>0x5555_5555</code> ima jedinice na svim parnim mestima, a uzvičnik ih obrne na neparna. Ova maska je ista za svaki n." });
      f.push({ odd: true, minus: true, hl: [LINE], say: `Druga zabrana dolazi iz samog broja. Najniža jedinica u n je na mestu ${low}. Oduzimanje jedan ${low ? "nju pretvori u nulu, nule desno od nje u jedinice," : "nju pretvori u nulu,"} a levo ne dira ništa. ${higher ? `${plural(higher, "Preostala", "Preostale", "Preostalih")} ${higher} ${plural(higher, "jedinica", "jedinice", "jedinica")} iz n ${plural(higher, "ostaje", "ostaju", "ostaje")} i u n − 1, dakle na zabranjenom mestu.` : "Levo nema nijedne jedinice, pa u n − 1 nema jedinice ni na jednom mestu gde je ima n."}` });
      f.push({ odd: true, minus: true, join: true, hl: [LINE], say: `Unija spoji obe zabrane u jednu masku. Mesto ${low}, na kom je najniža jedinica, u njoj je ${low % 2 ? "zabranjeno samo zato što je neparno" : "slobodno: parno je, a n − 1 tu ima nulu"}.` });
      f.push({ odd: true, minus: true, join: true, cut: true, hl: [LINE], say: p ? "Presek broja i maske je nula: nijedna jedinica ne stoji na zabranjenom mestu." : `Presek nije nula: ${bad.length === 1 ? `jedinica na mestu ${bad[0]} stoji gde ne sme` : `broj ima jedinice na ${bad.length} ${plural(bad.length, "zabranjeno mesto", "zabranjena mesta", "zabranjenih mesta")}`}.` });
      f.push({ odd: true, minus: true, join: true, cut: true, done: true, answer: p, hl: [LINE], say: p ? `Jedna jedinica, i to na parnom mestu ${low}: ${fmt(n)} = 4<sup>${low / 2}</sup>. Odgovor je ${yes(true)}, bez petlje.` : `Odgovor je ${yes(false)}. ${higher ? "Jedinica ima više od jedne." : `Broj jeste stepen dvojke, ali je njegova jedinica na neparnom mestu ${low}.`}` });
      return f;
    },
    draw(f, { n }) {
      const minus = (n - 1) | 0, join = minus | ODD, cut = n & join, low = ones(n)[0];
      const m = [label("a", 20, 24, `n = ${fmt(n)}`), ...places(50), ...bits("b", n, 58, (p) => (bit(n, p) ? (f.done && f.answer ? "found" : f.cut && bit(cut, p) ? "compare" : "active") : "idle"))];
      if (f.odd) m.push(label("ol", 20, 106, "neparna mesta"), ...bits("o", ODD, 114, (p) => (bit(ODD, p) ? "seen" : "idle")));
      if (f.minus) m.push(label("ml", 20, 162, "n − 1"), ...bits("m", minus, 170, (p) => (n > 0 && p === low ? "active" : bit(minus, p) ? "seen" : "idle")));
      if (f.join) m.push(label("jl", 20, 218, "zabranjeno: jedno ili drugo"), ...bits("j", join, 226, (p) => (bit(join, p) ? "seen" : "idle")));
      if (f.cut) m.push(label("cl", 20, 274, "n & zabranjeno"), ...bits("c", cut, 282, (p) => (bit(cut, p) ? "compare" : "dim")), center("r", 344, cut ? "neka jedinica je na zabranjenom mestu" : "nijedna jedinica nije na zabranjenom mestu"));
      if (f.done) m.push(center("d", 384, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dva uslova, „tačno jedna jedinica“ i „na parnom mestu“, mogu da se kažu kao jedan: <b>nijedna jedinica ne sme da stoji na zabranjenom mestu</b>. Zabranjena mesta su ${concept("bitmaska", "bitmaska")} od dva dela. Neparna su zabranjena uvek, a drugi deo je n − 1.</p>`],
      ["Zašto n − 1 zabranjuje višak jedinica", `
        <p>Oduzimanje jedinice menja samo deo od najniže jedinice nadesno; vidi ${concept("brisanje-najnizeg-bita", "Brisanje najnižeg bita")}. Sve više jedinice ostaju i u n − 1, pa ih presek uhvati. Najniža je jedina koje u n − 1 nema. Desno od nje su u n same nule, pa tu nema šta da se uhvati.</p>
        <pre>n          = P 1 0 0 0
n - 1      = P 0 1 1 1
presek     = P 0 0 0 0</pre>
        <p>Presek sa ovim delom je dakle nula tačno kad je P prazno, to jest kad je jedinica samo jedna.</p>`],
      ["Zašto parno mesto znači stepen četvorke", `
        <p>Broj sa jednom jedinicom na mestu k je 2<sup>k</sup>. Za k = 2x to je (2<sup>2</sup>)<sup>x</sup> = 4<sup>x</sup>. Za neparno k ostaje dvojka viška, i stepen četvorke nije.</p>`],
      ["Zašto se dva preseka spajaju", `
        <p>Čitljiviji oblik je <code>n &amp; (n - 1) == 0 &amp;&amp; n &amp; 0x5555_5555 != 0</code>. Tačan je isto toliko. Razlika je u mašinskom kodu: rustc 1.91.1 posle svakog od prva dva uslova stavi grananje, a ono košta kad procesor pogrešno pogodi ishod. Kad se zabrane spoje unijom, ostaje jedno poređenje sa nulom, i u prevedenom kodu nema nijednog grananja. Pravilo koje to dozvoljava: a &amp; b i a &amp; c su oba nula tačno kad je a &amp; (b | c) nula.</p>`],
      ["Kako se pravi maska", `
        <p>Heksadekadna cifra pokriva četiri bita. Petica je 0101, dakle bitovi 0 i 2. Osam petica pokriva svih 32, sa jedinicama na svim parnim mestima. Zbir svih šesnaest stepena četvorke je baš taj broj, 1.431.655.765.</p>
        <p>Neparna maska bi mogla da se napiše i kao <code>0xAAAA_AAAA</code>, ali taj broj ne staje u <code>i32</code> i prevodilac ga odbija. Znak <code>!</code> obrne sve bitove i dobije istu masku bez pretvaranja tipa.</p>`],
      ["Šta radi n > 0", `
        <p>Bez njega bi od svih brojeva pogrešno prošao samo jedan, nula: nema nijednu jedinicu, pa nijedna nije na zabranjenom mestu. Negativni brojevi imaju jedinicu na mestu 31, a ono je neparno. Uslov ih ipak odbije ranije, i time spreči oduzimanje od <code>i32::MIN</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>, i to isto za svaki broj. <b>Memorija, O(1).</b> Maska je upisana u samu naredbu.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 342, title: "Power of Four", difficulty: "Lako", url: "https://leetcode.com/problems/power-of-four/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: da li je broj stepen četvorke se u programima ne pita; za dvojku, gde se pita, postoji gotova metoda is_power_of_two",
      summary: "Da li je ceo broj stepen četvorke; dozvoljeni su i nula i negativni.",
      topics: ["Binary representation", "Bit manipulation", "Math", "Modular arithmetic"],
      techniques: ["Bitmask", "Clearing the lowest set bit", "Digit by digit"],
      structures: ["Binary representation"],
      rust: ["const", "i32::MIN and i32::MAX"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 16 }],
      presets: [
        { label: "Zamka: stepen dvojke, a ne četvorke", values: { n: "128" } },
        { label: "LeetCode 1", values: { n: "16" } },
        { label: "LeetCode 2", values: { n: "5" } },
        { label: "LeetCode 3: jedinica", values: { n: "1" } },
        { label: "Zamka: ostatak 1, a nije stepen", values: { n: "100" } },
        { label: "Dve jedinice na parnim mestima", values: { n: "80" } },
        { label: "Najveći stepen", values: { n: "4^15" } },
        { label: "Zamka: nula", values: { n: "0" } },
        { label: "Zamka: najmanji i32", values: { n: "-2147483648" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s_.]/g, "").replace("−", "-"), pow = /^(-?)4\^(\d{1,2})$/.exec(t);
        if (!pow && !/^-?\d{1,10}$/.test(t)) throw new Error("n: ceo broj, ili stepen u obliku 4^15.");
        const n = pow ? (pow[1] ? -1 : 1) * 4 ** +pow[2] : Number(t) || 0;
        if (n < MIN || n > MAX) throw new Error("n: od −2147483648 do 2147483647.");
        return { n };
      },
      random(rnd) {
        const x = Math.floor(rnd() * 31), kind = rnd();
        if (kind < 0.45) return { n: 2 ** x };
        if (kind < 0.55) return { n: -(2 ** (x + 1)) };
        if (kind < 0.75) return { n: Math.min(MAX, 2 ** x + 2 ** Math.floor(rnd() * 31)) };
        return { n: Math.floor((rnd() - 0.25) * 2 ** (x + 1)) || 0 };
      },
      /** Nezavisno od scena: množi od 1 naviše dok ne stigne do n. */
      valid({ n }, ans) { let p = 1; while (p < n) p *= 4; return ans === (p === n); },
    },
    scenes: [task, dividing, remainder, evenPlace],
    compare: {
      nLabel: "najviše četvorki u broju (kod trećeg rasporeda brojevi do 4ⁿ)",
      race: [1, 4, 8, 14],
      layouts: [["exact", "tačno n četvorki"], ["mixed", "od 0 do n četvorki, izmešano"], ["random", "bilo koji broj od 1 do 4ⁿ"], ["signed", "izmešano, polovina negativnih"]],
      benchNote: "Ovde n nije dužina ulaza, nego koliko puta broj može da se podeli sa 4, a vreme je za jedan broj. U prva dva rasporeda je polovina brojeva stepen četvorke, a ostali su dvaput ili triput stepen. Četvrti raspored je drugi, sa slučajnim znakom. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi broj, čeka odgovor prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva.",
      verdictTitle: "Izabrano: maska zabranjenih mesta",
      verdict(bench, num) {
        const at = (l, n, k) => bench[l].find((x) => x.n === n)[k], r1 = (v) => num(Math.round(v * 10) / 10), ns = (v) => `${r1(v)} ns`;
        const kinds = { exact: "tačno n četvorki", mixed: "izmešano", random: "bilo koji broj", signed: "polovina negativnih" }, names = { dividing: "deljenje", remainder: "ostatak" };
        const all = Object.keys(kinds).flatMap((l) => bench[l]), span = (k) => { const v = all.map((r) => r[k]); return [Math.min(...v), Math.max(...v)]; };
        const between = (k) => { const [a, b] = span(k); return ns(a) === ns(b) ? `oko ${ns(a)}` : `od ${ns(a)} do ${ns(b)}`; };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.even_place * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${r.n}: ${num(r[k])} ns prema ${num(r.even_place)} ns`)));
        return `<p>Bez petlje i sa samo jednim poređenjem posle provere znaka: ${between("even_place")} po broju na svim merenim ulazima, zajedno sa cenom poziva.</p>
        <ul><li><b>Zašto ne ostatak:</b> ista složenost, ali ${between("remainder")}. Kad se mešaju pozitivni i negativni, traje ${ns(at("signed", 14, "remainder"))} prema ${ns(at("signed", 14, "even_place"))}.</li>
        <li><b>Zašto ne deljenje sa 4:</b> vreme raste sa brojem četvorki, do ${ns(at("mixed", 14, "dividing"))} za brojeve sa najviše 14 njih, ${r1(at("mixed", 14, "dividing") / at("mixed", 14, "even_place"))} puta više od izabranog.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Među slučajnim velikim brojevima gotovo da nema stepena dvojke, pa ostatak skoro uvek stane posle prvog uslova. Razlika je manja od pola nanosekunde.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Izvan stranice:</b> dva odvojena preseka traju ${between("two_masks")}, a gotove metode <code>is_power_of_two</code> i <code>trailing_zeros</code> ${between("library")}. U običnom programu treba pisati njih.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje gleda", `
          <table><thead><tr><th>rešenje</th><th>pitanje koje postavlja</th><th>koraka za 128</th><th>koraka za 4<sup>15</sup></th><th>osnova</th></tr></thead><tbody>
          <tr><td>deljenje sa 4</td><td>šta ostane kad se skinu sve četvorke</td><td>3 kruga</td><td>15 krugova</td><td>svaka</td></tr>
          <tr><td>ostatak sa 3</td><td>da li je stepen dvojke, i koje vrste</td><td>presek i ostatak</td><td>presek i ostatak</td><td>samo četvorka</td></tr>
          <tr><td>zabranjena mesta</td><td>da li neka jedinica stoji gde ne sme</td><td>unija i presek</td><td>unija i presek</td><td>4, 8, 16… uz drugu masku</td></tr></tbody></table>`],
        ["Šta kad osnova nije četiri", `
          <p>Za osmicu jedinica mora da stoji na mestu 0, 3, 6…, pa se menja samo maska. Trik sa ostatkom se seli na drugi broj: 8 = 7 + 1, pa stepeni osmice pri deljenju sa 7 daju 1, a ostala dva niza stepena dvojke 2 i 4. Za osnovu koja nije stepen dvojke ne radi nijedno od ta dva, i ostaju načini iz zadatka <a href="../leetcode_0326_power_of_three/index.html">326</a>.</p>`],
        ["Oblik za stvaran program", `
          <pre>n &gt; 0
    &amp;&amp; (n as u32).is_power_of_two()
    &amp;&amp; n.trailing_zeros() % 2 == 0</pre>
          <p>Ovo se čita bez objašnjenja: stepen dvojke, sa parnim brojem nula na kraju. Vidi ${concept("trailing-zeros-i-count-ones", "trailing_zeros i count_ones")}. Pretvaranje u <code>u32</code> je potrebno jer <code>is_power_of_two</code> postoji samo za tipove bez znaka.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva odvojena preseka</b> i <b>gotove metode.</b> Ista dva pitanja kao kod izabranog. Izmereni su, i nalaze se u zaključku.</li>
          <li><b>Jedini kandidat.</b> Od <code>n.ilog2()</code> se napravi najveći stepen četvorke koji nije veći od n, i uporedi sa n. Ista ideja kao izabrano rešenje zadatka 326, samo bez tabele. Izmereno je i ono, i nalazi se u <code>bench.json</code>.</li>
          <li><b>Ceo koren.</b> n je stepen četvorke kad je stepen dvojke i kvadrat celog broja. Tačno je, ali koren traži decimalan račun.</li>
          <li><b>Logaritam.</b> Provera „da li je log₄ n ceo broj“ zavisi od zaokruživanja, i ne donosi ništa. Vidi ${concept("f64", "f64")}.</li>
          <li><b>Spisak svih 16 brojeva.</b> Radi, ali traži poređenje sa više njih.</li></ul>`],
      ],
    },
  });
})();
