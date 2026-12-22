// Power of Two: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fmt = (n) => String(n).replace("-", "−").replace(/\B(?=(\d{3})+$)/g, ".");
  const MIN = -(2 ** 31), MAX = 2 ** 31 - 1, TOP = 2 ** 30;
  const yes = (b) => `<b>${b}</b>`;

  // ---------- račun ----------
  const bin = (v, w = 32) => (v >>> 0).toString(2).padStart(w, "0");
  const bit = (v, k) => Number(bin(v)[31 - k]);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const ones = (v) => range(32).filter((k) => bit(v, k));
  const isPower = (n) => n > 0 && ones(n).length === 1;
  /** Mesto najniže jedinice; za nulu -1. */
  const lowest = (v) => ones(v)[0] ?? -1;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** x polja za mesto p; mesto 31 je krajnje levo. Između četvorki je mali razmak. */
  const X = (p) => 20 + (31 - p) * 22 + Math.floor((31 - p) / 4) * 2;
  const bitCell = (key, p, y, v, state) => mark.cell(key, X(p), y, 20, 28, v, { size: 15, state });
  const places = (y) => [31, 24, 23, 16, 15, 8, 7, 0].map((p) => mark.text("pl" + p, X(p) + 10, y, p, { anchor: "middle", cls: "label", size: 11 }));
  const bits = (key, v, y, look) => range(32).map((p) => bitCell(key + p, p, y, bit(v, p), look(p)));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedna jedinica koja klizi ulevo", height: 290,
    lead: "Dat je ceo broj n. Da li postoji ceo broj x za koji je n = 2<sup>x</sup>? Vraća se samo <code>true</code> ili <code>false</code>.",
    frames({ n }) {
      const f = [], k = ones(n).length, p = isPower(n);
      f.push({ near: true, say: n < 1 ? `Najmanji stepen dvojke je 2⁰ = 1. Broj ${fmt(n)} je ispod njega, pa odgovor mora da bude ne.` : p ? `Broj ${fmt(n)} je baš jedan od stepena dvojke. Njih je u opsegu <code>i32</code> samo 31, od 1 do ${fmt(TOP)}.` : `Broj ${fmt(n)} stoji između dva susedna stepena dvojke, pa sam nije nijedan od njih. ${n % 2 ? "Neparan stepen dvojke je samo 1." : "To što je paran nije dovoljno."}` });
      f.push({ slide: 1, say: "Kako stepeni izgledaju u binarnom zapisu? Prvi je 1, jedna jedinica na mestu 0." });
      f.push({ slide: 5, say: "Množenje sa 2 dopiše nulu na kraj, kao što množenje sa 10 dopiše nulu u dekadnom zapisu. Jedinica se pomeri za jedno mesto ulevo i ostaje <b>jedina</b>. Nova nikad ne nastane." });
      f.push({ trap: true, say: `Zamka: obrnuto ne važi uvek. Zapis sa ove slike ima tačno jednu jedinicu, ali na mestu 31. Kod tipa <code>i32</code> ono vredi <b>minus</b> 2³¹, pa je to broj ${fmt(MIN)}. Zato uz „jedna jedinica“ mora i „broj je pozitivan“.` });
      f.push({ done: true, answer: p, say: p ? `${fmt(n)} je pozitivan i ima jednu jedinicu. Odgovor je ${yes(true)}.` : n < 1 ? `Broj ${fmt(n)} ${k ? `ima ${k} ${plural(k, "jedinicu", "jedinice", "jedinica")}, ali ` : "nema nijednu jedinicu, i "}nije pozitivan. Odgovor je ${yes(false)}.` : `${fmt(n)} je pozitivan, ali ima ${k} ${plural(k, "jedinicu", "jedinice", "jedinica")}. Odgovor je ${yes(false)}.` });
      return f;
    },
    draw(f, { n }) {
      if (f.near) {
        const box = (key, x, v, sub, state) => mark.cell(key, x, 100, 170, 54, fmt(v), { size: 20, sub, state });
        if (n < 1) return [label("a", 110, 80, "n"), box("n", 110, n, "", "active"), label("b", 480, 80, "najmanji stepen dvojke"), box("hi", 480, 1, "2^0", "seen"), center("c", 133, "<", 24)];
        const x = Math.floor(Math.log2(n) + 1e-12), e = 2 ** x > n ? x - 1 : x;
        if (isPower(n)) return [label("a", 295, 80, "n"), box("n", 295, n, `2^${e}`, "found"), ...(e ? [box("lo", 40, 2 ** (e - 1), `2^${e - 1}`, "seen")] : []), box("hi", 550, 2 ** (e + 1), `2^${e + 1}`, "seen")];
        return [label("a", 295, 80, "n"), box("n", 295, n, "", "active"), box("lo", 40, 2 ** e, `2^${e}`, "seen"), box("hi", 550, 2 ** (e + 1), `2^${e + 1}`, "seen"), mark.text("l1", 252, 135, "<", { anchor: "middle", size: 24 }), mark.text("l2", 508, 135, "<", { anchor: "middle", size: 24 })];
      }
      if (f.slide) return range(f.slide).flatMap((x) => [label("l" + x, 210, 46 + x * 48, `${2 ** x} =`, { anchor: "end", size: 18 }), ...range(8).map((i) => mark.cell(`s${x}_${i}`, 230 + i * 42, 20 + x * 48, 38, 38, 7 - i === x ? 1 : 0, { size: 18, state: 7 - i === x ? "found" : i > 7 - x ? "active" : "idle" }))]);
      const v = f.trap ? MIN : n, good = ones(v).length === 1;
      const m = [label("a", 20, 24, f.trap ? `i32::MIN = ${fmt(MIN)}` : `n = ${fmt(n)}`), ...places(50), ...bits("b", v, 58, (p) => (bit(v, p) ? (p === 31 ? "compare" : f.done && good ? "found" : "active") : "idle"))];
      if (f.trap) m.push(label("w", 20, 124, "ovo mesto vredi −2^31"), center("c", 200, "jedna jedinica, a nije stepen dvojke"));
      else m.push(label("w", 20, 124, "mesto 31 je znak"), center("c1", 180, `jedinica: ${ones(n).length}`), center("c2", 212, n > 0 ? "pozitivan: da" : "pozitivan: ne"), center("c", 258, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Stepeni dvojke su 1, 2, 4, 8, 16 i tako dalje. Za dati broj treba reći da li je jedan od njih. Za 16 je odgovor da, jer je 16 = 2<sup>4</sup>. Za 1 je takođe da, jer je 2<sup>0</sup> = 1. Za 3 je ne.</p>`],
      ["Tri načina da se kaže isto", `
        <p>Za pozitivan broj su ove tri rečenice jednake, i svako rešenje koristi jednu:</p>
        <ul><li>kad se deli sa 2 dok može, na kraju ostane 1;</li>
        <li>jedini prost činilac mu je 2, pa deli svaki veći stepen dvojke;</li>
        <li>u ${concept("binarni-zapis", "binarnom zapisu")} ima tačno jednu jedinicu.</li></ul>`],
      ["Šta zadatak garantuje", `
        <p>Ništa osim tipa: n je bilo koji <code>i32</code>, od −2.147.483.648 do 2.147.483.647. Nula i negativni brojevi su dakle dozvoljeni, i odgovor za njih je uvek ne. Stepen dvojke sa negativnim izložiocem, kao 2<sup>−1</sup>, nije ceo broj.</p>
        <p>Uz zadatak stoji i pitanje da li može bez petlje i rekurzije. Drugo i treće rešenje to ispunjavaju.</p>`],
      ["Zamke", `
        <ul><li><b>Nula.</b> Paran je broj, deli se sa 2 zauvek, a deljenje njome prekida program. Svako rešenje na njoj pada drugačije, pa je zato izdvojena u tabeli ispod.</li>
        <li><b>Najmanji <code>i32</code>.</b> Jedini je negativan broj sa samo jednom jedinicom.</li>
        <li><b>Jedinica.</b> Neparna je, a jeste stepen dvojke. Provera „mora da bude paran“ je pogrešna.</li></ul>`],
      ["Šta bi rekla svaka provera bez uslova n > 0", `
        <table><thead><tr><th>provera</th><th>za 0</th><th>za −2<sup>31</sup></th><th>za ostale negativne</th></tr></thead><tbody>
        <tr><td>deljenje dok je paran</td><td>petlja ne staje</td><td>ne, tačno</td><td>ne, tačno</td></tr>
        <tr><td>2<sup>30</sup> % n == 0</td><td>prekid, deljenje nulom</td><td>ne, tačno</td><td><b>da</b> za −1, −2, −4 … −2<sup>30</sup></td></tr>
        <tr><td>n &amp; (n − 1) == 0</td><td><b>da</b></td><td><b>da</b>, ili prekid pri oduzimanju</td><td>ne, tačno</td></tr>
        <tr><td>tačno jedna jedinica</td><td>ne, tačno</td><td><b>da</b></td><td>ne, tačno</td></tr></tbody></table>
        <p>Nijedna nije ispravna bez njega, a sa njim su sve. Uslov mora da stoji <b>ispred</b>: <code>&amp;&amp;</code> desnu stranu ne računa kad je leva netačna.</p>`],
    ],
  };

  // ---------- 1. deljenje ----------
  const twos = (n) => lowest(n);
  const halving = {
    id: "deljenje", tab: "1. Deljenje sa 2", name: "Deljenje sa 2", file: "halving", technique: ["Digit by digit"], title: "Skidaj dvojke dok ih ima", height: 270,
    time: "O(log n)", space: "O(1)",
    lead: "Stepen dvojke je proizvod samih dvojki. Ako se skidaju jedna po jedna, na kraju mora da ostane 1. Sve drugo što ostane je činilac kog stepen dvojke nema.",
    pro: "Samo definicija stepena, bez ijedne osobine zapisa; isto radi za stepen trojke ili petice", con: "Broj krugova zavisi od ulaza, a procesor ih teško predviđa",
    why: [["Prednost", "Zamenom dvojke drugim brojem dobija se provera za drugu osnovu."], ["Mana", "Do 30 krugova za nešto što se iz zapisa vidi odmah."]],
    frames({ n }) {
      const f = [];
      if (n <= 0) {
        f.push({ t: 0, hl: ["if n <= 0 {"], say: `Prvo znak. ${n === 0 ? "Nula je parna, a nula podeljena sa 2 je opet nula: petlja ispod ne bi nikad stala." : `Broj ${fmt(n)} je negativan, a svi stepeni dvojke su bar 1.`}` });
        f.push({ t: 0, done: true, answer: false, hl: ["return false;"], say: `Vraća se ${yes(false)}, bez ijednog deljenja.` });
        return f;
      }
      const z = twos(n), marks = [...new Set([1, 2, 3, 4, 8, 12, 16, 20, 24, 28].filter((t) => t < z).concat(z))].filter(Boolean);
      f.push({ t: 0, hl: ["let mut rest = n;"], say: `Broj je pozitivan, pa postupak ima kraj. Ostatak kreće od ${fmt(n)}, a nijedna dvojka još nije skinuta.` });
      let was = 0;
      for (const t of marks) {
        const rest = n / 2 ** t, step = t - was;
        f.push({ t, was, hl: ["rest /= 2;"], say: step > 1 ? `Još ${step} ${plural(step, "krug", "kruga", "krugova")}, i svaki put je broj bio paran. Ostatak je ${fmt(rest)}.` : t === 1 ? `Poslednji bit je 0, dakle broj je paran: n = 2 · ${fmt(rest)}. Dvojka se skida, a sa njom i ta nula sa kraja zapisa.` : `Opet paran. Skinutih dvojki je ${t}, a ostatak je ${fmt(rest)}.` });
        was = t;
      }
      const odd = n / 2 ** z, p = odd === 1;
      f.push({ t: z, was: z, stop: true, hl: ["while rest % 2 == 0 {"], say: `Poslednji bit je 1, broj ${fmt(odd)} je neparan i petlja staje. ${z ? "Nijedna dvojka u njemu više ne postoji." : "To se desilo odmah, bez ijednog kruga."}` });
      f.push({ t: z, was: z, done: true, answer: p, hl: ["rest == 1"], say: p ? `Ostala je jedinica, dakle n je proizvod samo dvojki: ${z ? `njih ${z}` : "nijedne, a to je 2⁰"}. Odgovor je ${yes(true)}.` : `Ostalo je ${fmt(odd)}, a ne 1. Broj ima i činilac koji nije dvojka, pa je odgovor ${yes(false)}.` });
      return f;
    },
    draw(f, { n }) {
      const rest = f.done && n <= 0 ? n : n > 0 ? n / 2 ** f.t : n, pos = n > 0;
      const m = [label("a", 20, 24, "rest, binarno"), ...places(50), label("t", W - 20, 24, `krugova: ${f.t}`, { anchor: "end" })];
      for (let p = 0; p < 32; p++) {
        const k = p + f.t;
        m.push(k < 32 ? bitCell("b" + k, p, 58, bit(n, k), !pos ? (f.done ? "dim" : p === 31 && n < 0 ? "compare" : "idle") : p === 0 ? (f.done ? (f.answer ? "found" : "active") : "active") : f.done && bit(n, k) ? "compare" : bit(n, k) ? "seen" : "idle") : bitCell("g" + p, p, 58, 0, "ghost"));
      }
      if (!pos) return [...m, center("c", 170, f.done ? "odgovor: false" : n === 0 ? "0 / 2 = 0, pa opet paran" : `${fmt(n)} < 1`, 20)];
      m.push(label("tw", 20, 124, "skinute dvojke"), ...(f.t ? range(f.t).map((i) => mark.cell("w" + i, 20 + i * 24, 134, 22, 28, 2, { size: 15, state: f.done && f.answer ? "found" : i >= (f.was ?? 0) ? "active" : "seen" })) : [label("no", 20, 152, "još nijedna")]));
      m.push(center("c", 208, f.t ? `${fmt(n)} = 2^${f.t} · ${fmt(rest)}` : `rest = ${fmt(rest)}`, 20));
      if (f.done) m.push(center("d", 246, `odgovor: ${f.answer}`, 20));
      else if (f.stop) m.push(center("d", 246, `${fmt(rest)} je neparan`, 18));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Svaki pozitivan broj je 2<sup>k</sup> puta neki neparan broj, i to na samo jedan način. Petlja pronađe taj neparan broj. Stepen dvojke je baš onaj kod kog je on 1.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi n = 2<sup>t</sup> · rest, gde je t broj krugova. Na početku je t nula. Krug upola smanji <code>rest</code>, a poveća t za jedan, pa proizvod ostane isti. Kad petlja stane, <code>rest</code> je neparan. Ako je 1, n je stepen dvojke. Ako nije, n ima neparan činilac veći od 1, a stepen dvojke takav nema.</p>`],
      ["Zašto uslov stoji pre petlje", `
        <p>Nula je jedini broj koji je posle svakog polovljenja i dalje paran, pa se petlja za nju ne završava. Za negativne brojeve bi se završila i bez uslova, jer deljenje u Rustu zaokružuje ka nuli i dođe se do neparnog negativnog broja. Najmanji <code>i32</code> tako posle 31 kruga stigne do −1, što nije 1.</p>`],
      ["Veza sa zapisom", `
        <p>Deljenje sa 2 je pomeranje zapisa za jedno mesto udesno, a <code>rest % 2</code> je poslednji bit. Petlja zato skida nule sa kraja dok ne naiđe na jedinicu: ${concept("cifra-po-cifra", "cifra po cifra")}, samo u osnovi 2. Na kraju <code>rest == 1</code> pita da li levo od te jedinice ima još nešto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: najviše 30 krugova, za 2<sup>30</sup>. Neparan broj se odbije posle jedne provere, a to je svaki drugi. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Nema skupog deljenja: pošto je delilac stalan, a znak već proveren, rustc 1.91.1 umesto <code>/ 2</code> upiše jedno pomeranje, a umesto <code>% 2</code> proveru najnižeg bita.</li>
        <li>Petlja može da se preskoči: <code>n &gt;&gt; n.trailing_zeros()</code> skine sve nule odjednom. Vidi ${concept("trailing-zeros-i-count-ones", "trailing_zeros i count_ones")}.</li></ul>`],
    ],
  };

  // ---------- 2. deljivost ----------
  const TX = (i) => 20 + i * 24;
  const divides = {
    id: "deljivost", tab: "2. Deljivost", name: "Deljivost sa 2³⁰", file: "divides", technique: [], title: "Svaki manji stepen deli najveći", height: 280,
    time: "O(1)", space: "O(1)",
    lead: "Najveći stepen dvojke u tipu <code>i32</code> je 2<sup>30</sup>, proizvod od trideset dvojki. Broj ga deli bez ostatka samo ako je i sam sastavljen od tih dvojki.",
    pro: "Bez petlje, i radi za svaku prostu osnovu: za stepen trojke je to 3<sup>19</sup>", con: "Pravo deljenje je jedna od najsporijih naredbi procesora",
    why: [["Prednost", "Ne zavisi od binarnog zapisa, samo od prostih činilaca."], ["Mana", "Traži deljenje promenljivim brojem, koje prevodilac ne može da ukloni."]],
    frames({ n }) {
      const f = [], r = n === 0 ? null : TOP % n;
      if (n <= 0) {
        f.push({ show: 1, hl: ["n > 0 && LARGEST % n == 0"], say: `Leva strana uslova je netačna, jer ${fmt(n)} nije veće od nule. Desna se zato i ne računa.` });
        f.push({ show: 2, hl: ["n > 0 && LARGEST % n == 0"], say: n === 0 ? "Da se računala, program bi se ovde prekinuo: deljenje nulom nije dozvoljeno." : r === 0 ? `Da se računala, odgovor bi bio pogrešan: 2³⁰ je deljivo i sa ${fmt(n)}, pa je ostatak 0.` : `Da se računala, ostatak bi bio ${fmt(r)}, pa ${fmt(n)} ni tako ne bi prošao. Prošli bi −1, −2, −4 i ostali do −2³⁰.` });
        f.push({ show: 2, done: true, answer: false, hl: ["n > 0 && LARGEST % n == 0"], say: `Odgovor je ${yes(false)}.` });
        return f;
      }
      const a = twos(n), odd = n / 2 ** a, p = odd === 1;
      f.push({ row: 1, hl: ["const LARGEST: i32 = 1 << 30;"], say: "Najveći stepen dvojke koji staje u <code>i32</code> je 2³⁰, dakle proizvod od trideset dvojki. Sledeći, 2³¹, za jedan je veći od najvećeg <code>i32</code>." });
      f.push({ row: 2, hl: ["n > 0 && LARGEST % n == 0"], say: p ? (a ? `I broj ${fmt(n)} se rastavi na proste činioce: ${a} ${plural(a, "dvojka", "dvojke", "dvojki")}, i ništa više.` : "Jedinica nema nijedan prost činilac: proizvod nula dvojki.") : `I broj ${fmt(n)} se rastavi: ${a ? `${a} ${plural(a, "dvojka", "dvojke", "dvojki")}, i još neparan činilac ${fmt(odd)}` : "nijedna dvojka, samo neparan činilac"}.` });
      f.push({ row: 2, pair: true, hl: ["n > 0 && LARGEST % n == 0"], say: p ? `Deljenje je precrtavanje parova. ${a ? "Svaka dvojka iz n ima svoju gore" : "Ovde nema šta da se precrta"}, ${a === 30 ? "i gore ne ostane nijedna" : `i ostane ${30 - a} ${plural(30 - a, "dvojka", "dvojke", "dvojki")}`}. Količnik je ceo.` : `Deljenje je precrtavanje parova. ${a ? "Dvojke nađu svoj par, ali za" : "Za"} ${fmt(odd)} gore nema para, jer su tamo same dvojke. Količnik ne može da bude ceo.` });
      f.push({ row: 2, pair: true, math: true, hl: ["n > 0 && LARGEST % n == 0"], say: p ? `Isto računa procesor: 2³⁰ = ${fmt(n)} · ${fmt(TOP / n)}, i ostatak je 0.` : `Isto računa procesor: ${n > TOP ? "n je veće od 2³⁰, pa je ostatak ceo broj 2³⁰" : `ostatak je ${fmt(r)}, a ne 0`}. Same činioce ne mora da zna; dovoljan mu je taj jedan broj.` });
      f.push({ row: 2, pair: true, math: true, done: true, answer: p, hl: ["n > 0 && LARGEST % n == 0"], say: `Odgovor je ${yes(p)}, posle jednog poređenja i jednog deljenja.` });
      return f;
    },
    draw(f, { n }) {
      if (f.show) return [label("a", 250, 70, "n"), mark.cell("n", 250, 80, 260, 50, fmt(n), { size: 22, state: "compare" }), ...(f.show > 1 ? [center("c", 176, n === 0 ? "2^30 % 0 → prekid programa" : `2^30 % (${fmt(n)}) = ${fmt(TOP % n)}`)] : []), ...(f.done ? [center("d", 226, "odgovor: false", 20)] : [])];
      const a = twos(n), odd = n / 2 ** a, p = odd === 1;
      const m = [label("l1", 20, 30, "2^30 = 1.073.741.824"), ...range(30).map((i) => mark.cell("t" + i, TX(i), 42, 22, 30, 2, { size: 15, state: f.pair ? (i < a ? "found" : "seen") : "active" }))];
      if (f.row > 1) {
        m.push(label("l2", 20, 112, `n = ${fmt(n)}`), ...range(a).map((i) => mark.cell("n" + i, TX(i), 124, 22, 30, 2, { size: 15, state: f.pair ? "found" : "active" })));
        if (!p || !a) m.push(mark.cell("odd", TX(a), 124, Math.max(22, fmt(odd).length * 9 + 12), 30, fmt(odd), { size: 15, state: p ? (f.pair ? "found" : "active") : "compare" }));
        if (f.pair && !p) m.push(label("np", TX(a), 172, "nema para"));
      }
      if (f.math) m.push(center("c", 212, `2^30 % ${fmt(n)} = ${fmt(TOP % n)}`));
      if (f.done) m.push(center("d", 252, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rastavljanje na proste činioce je jedinstveno. Broj 2<sup>30</sup> ima trideset dvojki i ništa drugo, pa su njegovi delioci tačno proizvodi nekoliko od tih dvojki: 2<sup>0</sup>, 2<sup>1</sup>, … 2<sup>30</sup>. To su ujedno i svi stepeni dvojke koji staju u <code>i32</code>. „Deli 2<sup>30</sup>“ i „stepen je dvojke“ zato su isto pitanje.</p>`],
      ["Zašto baš 2³⁰", `
        <p>Mora da bude bar toliki kao najveći n koji treba da prođe. Sa 2<sup>20</sup> bi brojevi od 2<sup>21</sup> naviše bili odbijeni, iako jesu stepeni. A 2<sup>31</sup> ne staje: <code>1_i32 &lt;&lt; 31</code> je negativan broj, baš <code>i32::MIN</code>. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</p>`],
      ["Kada ovo radi za druge osnove", `
        <p>Osnova mora da bude <b>prost broj</b>. Za trojku se uzme 3<sup>19</sup> = 1.162.261.467. Za četvorku ne radi: najveći stepen četvorke u opsegu je 4<sup>15</sup>, a to je opet 2<sup>30</sup>. Deli ga i dvojka, koja nije stepen četvorke.</p>`],
      ["Zamka: negativni delioci", `
        <p>Ostatak 2<sup>30</sup> % −8 je 0. Bez uslova <code>n &gt; 0</code> bi prošao 31 negativan broj, od −1 do −2<sup>30</sup>. Nula je drugačija: ona prekida program, i u razvojnoj i u konačnoj verziji, jer Rust deljenje nulom uvek proverava.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: jedno poređenje i jedno deljenje. <b>Memorija, O(1).</b> Deljenje ovde mora da bude pravo, jer se delilac ne zna unapred. U mašinskom kodu je to jedna naredba, <code>div</code>, ali ona traje više puta duže od oduzimanja i preseka zajedno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>const</code> unutar funkcije se izračuna pri prevođenju, i vidi se samo u njoj.</li>
        <li>Za <code>i32::MIN % -1</code> bi Rust prekinuo program, jer ni količnik ne staje. Ovde do toga ne može da dođe: deljenik je stalno 2<sup>30</sup>.</li></ul>`],
    ],
  };

  // ---------- 3. brisanje najnižeg bita ----------
  const LINE = "n > 0 && n & (n - 1) == 0";
  const clear = {
    id: "bit", tab: "3. Brisanje najnižeg bita", name: "Brisanje najnižeg bita", file: "clear_lowest", best: true, technique: ["Clearing the lowest set bit"], title: "Obriši jednu jedinicu i pogledaj šta je ostalo", height: 310,
    time: "O(1)", space: "O(1)",
    lead: "Presek broja sa brojem za jedan manjim briše najnižu jedinicu i ne dira ostale. Ako posle toga ne ostane ništa, bila je jedina.",
    pro: "Jedno oduzimanje, jedan presek i dva poređenja, isto vreme za svaki broj; najbrže u merenju", con: "Ne vidi se iz koda šta radi, a nula i najmanji <code>i32</code> bez prve provere prolaze pogrešno",
    why: [["Zašto je izabrano", "Najbolja složenost, i najmanje vreme na svakom rasporedu."], ["U stvarnom programu", "Piši gotovu metodu <code>is_power_of_two</code>. Postoji samo za tipove bez znaka, pa uz nju i dalje ide <code>n &gt; 0</code>."]],
    frames({ n }) {
      const f = [], low = lowest(n), minus = (n - 1) | 0, cut = (n & minus) | 0;
      if (n <= 0) {
        f.push({ hl: [LINE], say: `${n === 0 ? "Nula nije pozitivna" : `Broj ${fmt(n)} nije pozitivan: na mestu 31 stoji jedinica, a to je znak`}. Leva strana uslova je netačna, pa se desna i ne računa.` });
        f.push({ minus, cut, hl: [LINE], say: n === 0 ? "Zašto je ta provera neophodna: presek nule sa bilo čim je nula. Bez nje bi izraz rekao da je i nula stepen dvojke." : n === MIN ? `Zašto je ta provera neophodna: ovo je jedini negativan broj sa samo jednom jedinicom. Presek bi dao nulu, i odgovor bi bio da. A u razvojnoj verziji bi već oduzimanje prekinulo program, jer ${fmt(n)} − 1 ne staje u <code>i32</code>.` : `Ovaj broj bi bio odbijen i bez nje, jer posle brisanja ostaje bar jedinica na mestu znaka. Provera je tu zbog nule i najmanjeg <code>i32</code>.` });
        f.push({ minus, cut, done: true, answer: false, hl: [LINE], say: `Odgovor je ${yes(false)}.` });
        return f;
      }
      const p = cut === 0, rest = ones(cut).length;
      f.push({ hl: [LINE], say: `Broj ${fmt(n)} je pozitivan, pa se ide dalje. Pitanje je da li ima još neka jedinica osim najniže.` });
      f.push({ low, hl: [LINE], say: `Najniža jedinica je na mestu ${low}. ${low ? "Desno od nje su same nule." : "Desno od nje nema ničega."} Levo od nje je početak zapisa, i samo on odlučuje.` });
      f.push({ low, minus, hl: [LINE], say: low ? `Oduzmi 1. Pozajmljuje se od najniže jedinice: ona postane 0, a nule desno od nje postanu jedinice. Početak levo od nje se nije promenio.` : "Oduzmi 1. Najniža jedinica je na samom kraju, pa samo ona postane 0. Početak levo od nje se nije promenio." });
      f.push({ low, minus, cut, hl: [LINE], say: `Presek ostavi jedinicu samo gde je imaju oba reda. U istaknutom delu je nigde nema. ${p ? "A početak je prazan, pa ni levo nema ničega." : `Iz početka ${rest === 1 ? "je prošla jedna" : `${plural(rest, "je prošla", "su prošle", "je prošlo")} ${rest}`}, jer je on u oba reda isti.`}` });
      f.push({ low, minus, cut, done: true, answer: p, hl: [LINE], say: p ? `Ostala je nula: obrisana jedinica je bila jedina. Odgovor je ${yes(true)}, bez ijedne petlje.` : `Ostalo je ${fmt(cut)}, a ne nula: obrisana jedinica nije bila jedina. Odgovor je ${yes(false)}. ${low > 1 ? `Deljenje je za isto trebalo ${low} ${plural(low, "krug", "kruga", "krugova")}.` : ""}` });
      return f;
    },
    draw(f, { n }) {
      const part = (p) => f.low != null && p <= f.low;
      const m = [label("a", 20, 24, `n = ${fmt(n)}`), ...places(50), ...bits("b", n, 58, (p) => (part(p) ? (p === f.low ? "active" : "compare") : n <= 0 && p === 31 && n < 0 ? "compare" : bit(n, p) ? "seen" : "idle"))];
      if (f.minus != null) m.push(label("m", 20, 114, "n − 1"), ...bits("m", f.minus, 124, (p) => (part(p) ? "compare" : bit(f.minus, p) ? "seen" : "idle")));
      if (f.cut != null) m.push(label("n", 20, 180, "n & (n − 1)"), ...bits("c", f.cut, 190, (p) => (part(p) ? "dim" : bit(f.cut, p) ? "active" : "idle")), center("r", 250, f.cut === 0 ? "ostala je nula" : `ostalo je ${fmt(f.cut)}`));
      if (f.done) m.push(center("d", 288, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pitanje „da li je jedinica tačno jedna“ ne traži da se jedinice prebroje. Dovoljno je da se jedna obriše i pogleda da li je ostala neka. Brisanje najniže je jedno oduzimanje i jedan presek: ${concept("brisanje-najnizeg-bita", "Brisanje najnižeg bita")}.</p>`],
      ["Zašto je tačno", `
        <p>Zapis pozitivnog broja je: početak P, zatim najniža jedinica, zatim nule. Broj n − 1 ima isti početak P, pa nulu, pa same jedinice. U preseku ostaje samo P, a sve desno od njega je nula.</p>
        <pre>n       = P 1 0 0 0
n - 1   = P 0 1 1 1
presek  = P 0 0 0 0</pre>
        <p>Presek je nula tačno kad je P prazan, dakle kad je najniža jedinica i jedina. Pozitivan broj sa jednom jedinicom na mestu x je 2<sup>x</sup>.</p>`],
      ["Dva broja zbog kojih postoji n > 0", `
        <ul><li><b>0:</b> nema šta da se obriše, a presek je svejedno nula.</li>
        <li><b>−2.147.483.648:</b> u dvojnom komplementu je to jedinica na mestu 31 i sve nule. Ima jednu jedinicu, a nije stepen dvojke. Uz to je jedini <code>i32</code> od kog ne može da se oduzme 1, pa bi razvojna verzija tu prekinula rad.</li></ul>
        <p>Svi ostali negativni brojevi imaju bar još jednu jedinicu osim znaka, pa bi bili odbijeni i bez uslova.</p>`],
      ["Odnos prema gotovoj metodi", `
        <p><code>is_power_of_two</code> postoji samo za tipove bez znaka, jer je za njih pitanje uvek smisleno. Za ovaj potpis se piše:</p>
        <pre>n &gt; 0 &amp;&amp; (n as u32).is_power_of_two()</pre>
        <p>Pretvaranje samo, bez <code>n &gt; 0</code>, nije dovoljno: <code>i32::MIN as u32</code> je 2<sup>31</sup>, a to <b>jeste</b> stepen dvojke.</p>
        <p>Provereno je u mašinskom kodu, sa rustc 1.91.1 i <code>opt-level=3</code>: taj red, oblik <code>n &gt; 0 &amp;&amp; n.count_ones() == 1</code> i izabrano rešenje prevode se u <b>iste naredbe</b>. Zato u programu treba pisati gotovu metodu, a ovde je razrađeno šta ona radi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>, bez petlje. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Poređenje ide posle preseka, pa <code>n &amp; (n - 1) == 0</code> znači ono što izgleda. U jeziku C bi se isti red čitao kao <code>n &amp; ((n - 1) == 0)</code>, i bio pogrešan.</li>
        <li><code>&amp;&amp;</code> i <code>&amp;</code> su ovde dve različite stvari: prvi spaja uslove i desni preskače kad ne treba, drugi radi nad bitovima.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 231, title: "Power of Two", difficulty: "Lako", url: "https://leetcode.com/problems/power-of-two/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: u programu se zove gotova metoda is_power_of_two, a ona se prevede u iste naredbe",
      summary: "Da li je ceo broj stepen dvojke; dozvoljeni su i nula i negativni.",
      topics: ["Binary representation", "Math", "Bit manipulation"],
      techniques: ["Clearing the lowest set bit", "Digit by digit"],
      structures: ["Binary representation"],
      rust: ["const", "i32::MIN and i32::MAX", "Bit shifts"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 16 }],
      presets: [
        { label: "Dve jedinice: 96", values: { n: "96" } },
        { label: "LeetCode 1: jedinica", values: { n: "1" } },
        { label: "LeetCode 2", values: { n: "16" } },
        { label: "LeetCode 3", values: { n: "3" } },
        { label: "Najveći stepen", values: { n: "2^30" } },
        { label: "Zamka: nula", values: { n: "0" } },
        { label: "Zamka: najmanji i32", values: { n: "-2^31" } },
        { label: "Zamka: negativan delilac", values: { n: "-8" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s_.]/g, "").replace("−", "-"), pow = /^(-?)2\^(\d{1,2})$/.exec(t);
        if (!pow && !/^-?\d{1,10}$/.test(t)) throw new Error("n: ceo broj, ili stepen u obliku 2^30.");
        const n = pow ? (pow[1] ? -1 : 1) * 2 ** +pow[2] : Number(t) || 0;
        if (n < MIN || n > MAX) throw new Error("n: od −2147483648 do 2147483647.");
        return { n };
      },
      random(rnd) {
        const x = Math.floor(rnd() * 31), kind = rnd();
        if (kind < 0.35) return { n: 2 ** x };
        if (kind < 0.45) return { n: -(2 ** (x + 1)) };
        if (kind < 0.65) return { n: Math.min(MAX, 2 ** x + 2 ** Math.floor(rnd() * 31)) };
        return { n: Math.floor((rnd() - 0.25) * 2 ** (x + 1)) || 0 };
      },
      /** Nezavisno od scena: broj je u spisku svih 31 stepena. */
      valid: ({ n }, ans) => ans === Array.from({ length: 31 }, (_, x) => 2 ** x).includes(n),
    },
    scenes: [task, halving, divides, clear],
    compare: {
      nLabel: "broj nula na kraju zapisa (kod trećeg rasporeda broj bitova)",
      race: [1, 8, 16, 28],
      layouts: [["exact", "tačno n nula na kraju"], ["mixed", "od 0 do n nula, izmešano"], ["random", "bilo koji broj od 1 do 2ⁿ"]],
      benchNote: "Ovde n nije dužina ulaza, nego koliko puta broj može da se podeli sa 2, a vreme je za jedan broj. U prva dva rasporeda je polovina brojeva stepen dvojke. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi broj, čeka odgovor prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva.",
      verdictTitle: "Izabrano: brisanje najnižeg bita",
      verdict(bench, num) {
        const at = (l, n, k) => bench[l].find((x) => x.n === n)[k], r1 = (v) => num(Math.round(v * 10) / 10), ns = (v) => `${r1(v)} ns`;
        const all = ["exact", "mixed", "random"].flatMap((l) => bench[l]), span = (k) => { const v = all.map((r) => r[k]); return [Math.min(...v), Math.max(...v)]; };
        const [lo, hi] = span("clear_lowest"), [dl, dh] = span("divides"), lost = all.filter((r) => Math.min(r.halving, r.divides) < r.clear_lowest * 0.97).length;
        return `<p>Bez petlje i bez deljenja: ${ns(lo) === ns(hi) ? `oko ${ns(lo)}` : `od ${ns(lo)} do ${ns(hi)}`} po broju na svim merenim ulazima, zajedno sa cenom poziva.</p>
        <ul><li><b>Gotova metoda:</b> <code>is_power_of_two</code> uz <code>n &gt; 0</code> traje ${ns(at("mixed", 16, "library"))}, a <code>count_ones() == 1</code> ${ns(at("mixed", 16, "count_ones"))}, prema ${ns(at("mixed", 16, "clear_lowest"))}. Prevode se u iste naredbe, pa su razlike samo netačnost merenja. <b>U stvarnom programu treba pisati gotovu metodu.</b></li>
        <li><b>Zašto ne deljenje sa 2:</b> vreme raste sa brojem nula, do ${ns(at("exact", 28, "halving"))} za 28 njih, ${r1(at("exact", 28, "halving") / at("exact", 28, "clear_lowest"))} puta više. Ni za slučajne brojeve nije dobro (${ns(at("random", 28, "halving"))}), iako je tada u proseku samo jedan krug: procesor ne može da pogodi gde je kraj petlje.</li>
        <li><b>Zašto ne deljivost:</b> ista složenost, ali jedno pravo deljenje. Ukupno od ${ns(dl)} do ${ns(dh)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost ? `na ${lost} od ${all.length} merenih tačaka je neko drugo rešenje brže; vidi tabelu.` : "ni na jednom merenom ulazu."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje gleda", `
          <table><thead><tr><th>rešenje</th><th>pitanje koje postavlja</th><th>koraka za 96</th><th>koraka za 2<sup>30</sup></th></tr></thead><tbody>
          <tr><td>deljenje sa 2</td><td>šta ostane kad se skinu sve dvojke</td><td>5 krugova</td><td>30 krugova</td></tr>
          <tr><td>deljivost</td><td>da li su svi prosti činioci dvojke</td><td>jedno deljenje</td><td>jedno deljenje</td></tr>
          <tr><td>brisanje najnižeg bita</td><td>da li ima još neka jedinica</td><td>oduzimanje i presek</td><td>oduzimanje i presek</td></tr></tbody></table>`],
        ["Kad osnova nije dva", `
          <p>Izabrano rešenje vredi samo za dvojku, jer se oslanja na zapis u osnovi 2. Za stepen trojke ostaju druga dva: deljenje sa 3 dok može, ili ostatak 3<sup>19</sup> % n. Za stepen četvorke se koristi oboje: broj je stepen dvojke, i njegova jedinica je na parnom mestu, što se vidi iz <code>n.trailing_zeros() % 2 == 0</code>.</p>`],
        ["Gde se provera sreće", `
          <ul><li><b>Veličina tabele ili bafera.</b> Kad je dužina stepen dvojke, ostatak <code>i % len</code> može da se zameni presekom <code>i &amp; (len - 1)</code>. Program zato na početku proveri ili zaokruži dužinu; za zaokruživanje postoji <code>next_power_of_two</code>.</li>
          <li><b>Poravnanje u memoriji.</b> Mora da bude stepen dvojke. <code>Layout::from_size_align</code> u Rustu to i proverava, i inače vraća grešku.</li>
          <li><b>Tačno jedan izabran član.</b> Kad je broj ${concept("bitmaska", "bitmaska")}, isto pitanje znači „da li je uključena samo jedna opcija“.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>is_power_of_two</code>.</b> Ceo zadatak u jednom redu, pa bi scena bila prazna. Izmereno je, i nalazi se u zaključku. Isto je urađeno u zadacima <a href="../leetcode_0190_reverse_bits/index.html">190</a> i <a href="../leetcode_0191_number_of_1_bits/index.html">191</a>.</li>
          <li><b><code>count_ones() == 1</code>.</b> Pita isto što i izabrano rešenje, samo prebrojavanjem. Kako se jedinice broje, prikazuje zadatak 191. I ono mora da ima <code>n &gt; 0</code>, zbog <code>i32::MIN</code>.</li>
          <li><b><code>n &amp; -n == n</code>.</b> Ostavi samo najnižu jedinicu i uporedi sa celim brojem. Ista ideja, iste dve zamke.</li>
          <li><b>Množenje od 1 naviše</b> dok se ne stigne ili pređe n. Ista petlja kao deljenje, samo u drugom smeru. Za n veće od 2<sup>30</sup> mora da se pazi da množenje ne izađe iz tipa.</li>
          <li><b>Logaritam.</b> <code>(n as f64).log2().fract() == 0.0</code> zavisi od zaokruživanja decimalnog računa, a nema nijednu prednost. Vidi ${concept("f64", "f64")}.</li></ul>`],
      ],
    },
  });
})();
