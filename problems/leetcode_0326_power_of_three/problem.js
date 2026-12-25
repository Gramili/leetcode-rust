// Power of Three: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fmt = (n) => String(n).replace("-", "−").replace(/\B(?=(\d{3})+$)/g, ".");
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MIN = -(2 ** 31), MAX = 2 ** 31 - 1, TOP = 3 ** 19;
  const yes = (b) => `<b>${b}</b>`;

  // ---------- račun ----------
  const POWERS = range(20).map((x) => 3 ** x);
  const isPower = (n) => POWERS.includes(n);
  /** Koliko trojki ima u pozitivnom broju. */
  const threes = (n) => { let t = 0; while (n % 3 === 0) { n /= 3; t++; } return t; };
  /** Cifra na mestu k u zapisu sa osnovom 3. */
  const trit = (n, k) => Math.floor(n / 3 ** k) % 3;
  /** Mesto najviše binarne jedinice pozitivnog broja. */
  const high = (n) => 31 - Math.clz32(n);
  /** Izložilac jedinog stepena trojke čija je najviša jedinica na mestu k, ili -1. */
  const SLOT = range(31).map((k) => POWERS.findIndex((p) => high(p) === k));
  const howMany = (n) => `${n} ${plural(n, "trojka", "trojke", "trojki")}`;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** x polja za cifru na mestu p osnove 3; mesto 0 je krajnje desno. */
  const TX = (p) => 24 + (19 - p) * 36;
  const trits = (key, n, y, look) => range(20).map((p) => mark.cell(key + p, TX(p), y, 32, 32, trit(n, p), { size: 17, state: look(p) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Samo dvadeset brojeva prolazi", height: 300,
    lead: "Dat je ceo broj n. Da li postoji ceo broj x za koji je n = 3<sup>x</sup>? Vraća se samo <code>true</code> ili <code>false</code>.",
    frames({ n }) {
      const f = [], p = isPower(n), below = POWERS.filter((q) => q < n).at(-1), above = POWERS.find((q) => q > n), t = n > 0 ? threes(n) : 0;
      f.push({ shown: 1, say: "Prvi stepen trojke je 3⁰ = 1. Lako se zaboravi, jer 1 nije deljivo sa 3, a ipak mora da prođe." });
      f.push({ shown: 5, say: "Svaki sledeći je tri puta veći: 3, 9, 27, 81. Brzo rastu." });
      f.push({ shown: 20, say: `U tip <code>i32</code> ih staje samo 20. Poslednji je 3¹⁹ = ${fmt(TOP)}, a sledeći bi već bio veći od najvećeg <code>i32</code>. Od više od četiri milijarde mogućih ulaza prolazi dakle samo ovih dvadeset.` });
      f.push({ shown: 20, mark: true, say: p ? `Broj ${fmt(n)} je na spisku.` : n < 1 ? `Broj ${fmt(n)} je manji od najmanjeg na spisku. Nula i negativni brojevi nikad nisu stepeni trojke.` : above ? `Broj ${fmt(n)} pada između ${fmt(below)} i ${fmt(above)}, a između dva susedna stepena nema trećeg.` : `Broj ${fmt(n)} je veći od svih na spisku.` });
      if (n > 0) f.push({ digits: true, say: `U osnovi 3 se to vidi odmah: množenje sa 3 dopiše nulu na kraj, pa je stepen trojke jedna jedinica i iza nje same nule. ${p ? `Broj ${fmt(n)} izgleda baš tako.` : t ? `Broj ${fmt(n)} se završava ${t === 1 ? "nulom" : `sa ${t} ${plural(t, "nulom", "nule", "nula")}`}, pa jeste deljiv sa 3. Ipak, ispred ${t === 1 ? "nje" : "njih"} ne stoji samo jedinica.` : `Broj ${fmt(n)} se ne završava nulom, dakle nije ni deljiv sa 3.`}` });
      f.push({ digits: n > 0, shown: 20, mark: true, done: true, answer: p, say: p ? `Odgovor je ${yes(true)}: ${fmt(n)} = 3<sup>${POWERS.indexOf(n)}</sup>.` : `Odgovor je ${yes(false)}.${t ? " Deljivost sa 3 je potrebna za sve osim jedinice, ali nije dovoljna." : ""}` });
      return f;
    },
    draw(f, { n }) {
      if (f.digits) return [label("a", 24, 40, `n = ${fmt(n)}, u osnovi 3`), ...trits("t", n, 56, (p) => { const any = range(20).some((k) => k > p && trit(n, k)); return trit(n, p) ? (isPower(n) ? "found" : f.done ? "compare" : "active") : any ? "seen" : p < high3(n) ? "seen" : "idle"; }), label("w", 24, 116, "najviša cifra je levo; mesto x vredi 3^x"), ...(f.done ? [center("c", 190, `odgovor: ${f.answer}`, 20)] : [center("c", 190, isPower(n) ? "jedna jedinica, iza nje same nule" : "nije samo jedinica i nule iza nje")])];
      const m = [label("a", 20, 24, f.mark ? `n = ${fmt(n)}` : "stepeni trojke u tipu i32")];
      range(f.shown).forEach((x) => {
        const p = POWERS[x], near = f.mark && !isPower(n) && n > 0 && (p === POWERS.filter((q) => q < n).at(-1) || p === POWERS.find((q) => q > n));
        m.push(mark.cell("p" + x, 20 + (x % 5) * 146, 40 + Math.floor(x / 5) * 58, 134, 34, fmt(p), { size: 16, sub: `3^${x}`, state: f.mark ? (p === n ? "found" : near ? "compare" : "dim") : "seen" }));
      });
      m.push(center("c", 290, f.done ? `odgovor: ${f.answer}` : f.mark ? (isPower(n) ? "n je na spisku" : "n nije na spisku") : `na spisku: ${f.shown}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Stepeni trojke su 1, 3, 9, 27, 81 i tako dalje. Za dati broj treba reći da li je jedan od njih. Za 27 je odgovor da, jer je 27 = 3 · 3 · 3. Za 0 i −1 je ne: nijedan stepen trojke nije nula niti je negativan.</p>`],
      ["Po čemu se razlikuje od stepena dvojke", `
        <p>Kod <a href="../leetcode_0231_power_of_two/index.html">stepena dvojke</a> je dovoljan jedan pogled na ${concept("binarni-zapis", "binarni zapis")}, jer računar brojeve i čuva u osnovi 2. Trojka se u tom zapisu ne vidi: 81 je 1010001, i iz tih bitova se ništa ne može pročitati direktno. Potrebna je druga ideja, a ovde su tri.</p>`],
      ["Tri osobine koje rešenja koriste", `
        <ul><li>kad se deli sa 3 dok može, na kraju ostane 1;</li>
        <li>jedini prost činilac je 3, pa stepen deli svaki veći stepen trojke;</li>
        <li>stepena je malo i daleko su jedan od drugog, pa za svaki broj postoji najviše jedan kandidat iste dužine zapisa.</li></ul>`],
      ["Šta zadatak garantuje", `
        <p>Ništa osim tipa: n je bilo koji <code>i32</code>, od −2.147.483.648 do 2.147.483.647. Uz zadatak stoji i pitanje da li može bez petlje i rekurzije. Drugo i treće rešenje to ispunjavaju.</p>`],
      ["Zamke", `
        <ul><li><b>Nula.</b> Deljiva je sa 3 zauvek, pa petlja bez provere nikad ne stane. A deljenje nulom prekida program.</li>
        <li><b>Jedinica.</b> Nije deljiva sa 3, a jeste stepen trojke.</li>
        <li><b>Deljiv nije isto što i stepen.</b> Broj 108 je deljiv sa 3, 9 i 27, a nije stepen, jer je 108 = 27 · 4.</li>
        <li><b>Logaritam.</b> Provera „da li je log₃ n ceo broj“ zavisi od zaokruživanja. Brojke su u poređenju.</li></ul>`],
    ],
  };
  /** Mesto najviše cifre u osnovi 3. */
  function high3(n) { return POWERS.findLastIndex((p) => p <= n); }

  // ---------- 1. deljenje ----------
  const dividing = {
    id: "deljenje", tab: "1. Deljenje sa 3", name: "Deljenje sa 3", file: "dividing", technique: ["Digit by digit"], title: "Skidaj trojke dok ih ima", height: 270,
    time: "O(log n)", space: "O(1)",
    lead: "Stepen trojke je proizvod samih trojki. Ako se skidaju jedna po jedna, na kraju mora da ostane 1. Sve drugo što ostane je činilac kog stepen trojke nema.",
    pro: "Samo definicija stepena; zamenom trojke radi za svaku osnovu od 2 naviše", con: "Broj krugova zavisi od ulaza, a procesor ih teško predviđa",
    why: [["Prednost", "Najkraći put od definicije do koda."], ["Mana", "Do 19 krugova za nešto što može jednim čitanjem."]],
    frames({ n }) {
      const f = [];
      if (n <= 0) {
        f.push({ t: 0, hl: ["if n <= 0 {"], say: `Prvo znak. ${n === 0 ? "Nula je deljiva sa 3, a nula podeljena sa 3 je opet nula: petlja ispod ne bi nikad stala." : `Broj ${fmt(n)} je negativan, a svi stepeni trojke su bar 1.`}` });
        f.push({ t: 0, done: true, answer: false, hl: ["return false;"], say: `Vraća se ${yes(false)}, bez ijednog deljenja.` });
        return f;
      }
      const z = threes(n), marks = [...new Set([1, 2, 3, 4, 8, 12, 16].filter((t) => t < z).concat(z))].filter(Boolean);
      f.push({ t: 0, hl: ["let mut rest = n;"], say: `Broj je pozitivan, pa postupak ima kraj. Ostatak kreće od ${fmt(n)}, a nijedna trojka još nije skinuta. Na slici je zapis u osnovi 3.` });
      let was = 0;
      for (const t of marks) {
        const rest = n / 3 ** t, step = t - was;
        f.push({ t, was, hl: ["rest /= 3;"], say: step > 1 ? `Još ${step} ${plural(step, "krug", "kruga", "krugova")}, i svaki put je broj bio deljiv sa 3. Ostatak je ${fmt(rest)}.` : t === 1 ? `Poslednja cifra je 0, dakle broj je deljiv: n = 3 · ${fmt(rest)}. Trojka se skida, a sa njom i ta nula sa kraja zapisa.` : `Opet deljiv. Skinutih trojki je ${t}, a ostatak je ${fmt(rest)}.` });
        was = t;
      }
      const left = n / 3 ** z, p = left === 1;
      f.push({ t: z, was: z, stop: true, hl: ["while rest % 3 == 0 {"], say: `Poslednja cifra je ${left % 3}, broj ${fmt(left)} nije deljiv sa 3 i petlja staje. ${z ? "Nijedna trojka u njemu više ne postoji." : "To se desilo odmah, bez ijednog kruga."}` });
      f.push({ t: z, was: z, done: true, answer: p, hl: ["rest == 1"], say: p ? `Ostala je jedinica, dakle n je proizvod samo trojki: ${z ? `njih ${z}` : "nijedne, a to je 3⁰"}. Odgovor je ${yes(true)}.` : `Ostalo je ${fmt(left)}, a ne 1. Broj ima i činilac koji nije trojka, pa je odgovor ${yes(false)}.` });
      return f;
    },
    draw(f, { n }) {
      if (n <= 0) return [label("a", 250, 60, "n"), mark.cell("n", 250, 70, 260, 50, fmt(n), { size: 22, state: f.done ? "dim" : "compare" }), center("c", 176, f.done ? "odgovor: false" : n === 0 ? "0 / 3 = 0, pa opet deljivo" : `${fmt(n)} < 1`, 20)];
      const rest = n / 3 ** f.t;
      const m = [label("a", 24, 28, "rest, u osnovi 3"), label("t", W - 24, 28, `krugova: ${f.t}`, { anchor: "end" })];
      for (let p = 0; p < 20; p++) {
        const k = p + f.t, v = k < 20 ? trit(n, k) : 0;
        m.push(k < 20 ? mark.cell("b" + k, TX(p), 42, 32, 32, v, { size: 17, state: p === 0 ? (f.done && f.answer ? "found" : "active") : v ? (f.done ? "compare" : "seen") : "idle" }) : mark.cell("g" + p, TX(p), 42, 32, 32, 0, { size: 17, state: "ghost" }));
      }
      m.push(label("tw", 24, 106, "skinute trojke"), ...(f.t ? range(f.t).map((i) => mark.cell("w" + i, 24 + i * 36, 118, 32, 32, 3, { size: 17, state: f.done && f.answer ? "found" : i >= (f.was ?? 0) ? "active" : "seen" })) : [label("no", 24, 138, "još nijedna")]));
      m.push(center("c", 200, f.t ? `${fmt(n)} = 3^${f.t} · ${fmt(rest)}` : `rest = ${fmt(rest)}`, 20));
      if (f.done) m.push(center("d", 242, `odgovor: ${f.answer}`, 20));
      else if (f.stop) m.push(center("d", 242, `${fmt(rest)} nije deljivo sa 3`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Svaki pozitivan broj je 3<sup>k</sup> puta neki broj koji nije deljiv sa 3, i to na samo jedan način. Petlja pronađe taj broj. Stepen trojke je baš onaj kod kog je on 1.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi n = 3<sup>t</sup> · rest, gde je t broj krugova. Krug tri puta smanji <code>rest</code>, a poveća t za jedan, pa proizvod ostane isti. Kad petlja stane, <code>rest</code> nije deljiv sa 3. Ako je 1, n je stepen trojke. Ako nije, n ima još neki činilac, a stepen trojke takav nema.</p>`],
      ["Zašto uslov stoji pre petlje", `
        <p>Nula je jedini broj koji je posle svakog deljenja i dalje deljiv, pa se petlja za nju ne završava. Za negativne brojeve bi se završila i bez uslova: −27 posle tri kruga stigne do −1, što nije 1. Uslov je dakle neophodan samo zbog nule, a negativne usput odbije odmah.</p>`],
      ["Veza sa zapisom", `
        <p>Kao što deljenje sa 10 skida poslednju decimalnu cifru, deljenje sa 3 skida poslednju cifru zapisa u osnovi 3. To je ${concept("cifra-po-cifra", "cifra po cifra")}: petlja skida nule sa kraja, a <code>rest == 1</code> pita da li je pre njih stajala samo jedinica.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: najviše 19 krugova, za 3<sup>19</sup>. Dve trećine svih brojeva nisu deljive sa 3, pa se odbiju posle jedne provere. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Nema pravog deljenja, iako piše <code>/ 3</code> i <code>% 3</code>. Pošto je delilac stalan, rustc 1.91.1 oba zameni množenjem pogodnim brojem, i još jednim pomeranjem ili poređenjem.</li>
        <li>I pored toga svaki krug čeka prethodni, jer mu treba njegov <code>rest</code>. Zato vreme raste sa brojem krugova.</li></ul>`],
    ],
  };

  // ---------- 2. deljivost ----------
  const LINE = "n > 0 && LARGEST % n == 0";
  const divides = {
    id: "deljivost", tab: "2. Deljivost", name: "Deljivost sa 3¹⁹", file: "divides", technique: [], title: "Svaki manji stepen deli najveći", height: 280,
    time: "O(1)", space: "O(1)",
    lead: "Najveći stepen trojke u tipu <code>i32</code> je 3<sup>19</sup>, proizvod od devetnaest trojki. Broj ga deli bez ostatka samo ako je i sam sastavljen od tih trojki.",
    pro: "Jedan red, bez petlje i bez tabele", con: "Pravo deljenje je spora naredba; radi samo kad je osnova prost broj",
    why: [["Prednost", "Najkraći kod koji ispunjava zahtev bez petlje."], ["Mana", "Traži deljenje promenljivim brojem, koje prevodilac ne može da ukloni."]],
    frames({ n }) {
      const f = [], r = n === 0 ? null : (TOP % n) || 0;
      if (n <= 0) {
        f.push({ show: 1, hl: [LINE], say: `Leva strana uslova je netačna, jer ${fmt(n)} nije veće od nule. Desna se zato i ne računa.` });
        f.push({ show: 2, hl: [LINE], say: n === 0 ? "Da se računala, program bi se ovde prekinuo: deljenje nulom nije dozvoljeno." : r === 0 ? `Da se računala, odgovor bi bio pogrešan: 3¹⁹ je deljivo i sa ${fmt(n)}, pa je ostatak 0.` : `Da se računala, ostatak bi bio ${fmt(r)}, pa ${fmt(n)} ni tako ne bi prošao. Prošli bi −1, −3, −9 i ostali do −3¹⁹.` });
        f.push({ show: 2, done: true, answer: false, hl: [LINE], say: `Odgovor je ${yes(false)}.` });
        return f;
      }
      const a = threes(n), left = n / 3 ** a, p = left === 1;
      f.push({ row: 1, hl: ["const LARGEST: i32 = 3_i32.pow(19);"], say: "Najveći stepen trojke koji staje u <code>i32</code> je 3¹⁹, dakle proizvod od devetnaest trojki. Izračuna se jednom, pri prevođenju." });
      f.push({ row: 2, hl: [LINE], say: p ? (a ? `I broj ${fmt(n)} se rastavi na proste činioce: ${howMany(a)}, i ništa više.` : "Jedinica nema nijedan prost činilac: proizvod nula trojki.") : `I broj ${fmt(n)} se rastavi: ${a ? `${howMany(a)}, i još činilac ${fmt(left)} u kom trojki nema` : "nijedna trojka, samo ostali činioci"}.` });
      f.push({ row: 2, pair: true, hl: [LINE], say: p ? `Deljenje je precrtavanje parova. ${a ? "Svaka trojka iz n ima svoju gore" : "Ovde nema šta da se precrta"}, ${a === 19 ? "i gore ne ostane nijedna" : `i ostane ${howMany(19 - a)}`}. Količnik je ceo.` : `Deljenje je precrtavanje parova. ${a ? "Trojke nađu svoj par, ali za" : "Za"} ${fmt(left)} gore nema para, jer su tamo same trojke. Količnik ne može da bude ceo.` });
      f.push({ row: 2, pair: true, math: true, hl: [LINE], say: p ? `Isto računa procesor: 3¹⁹ = ${fmt(n)} · ${fmt(TOP / n)}, i ostatak je 0.` : `Isto računa procesor: ${n > TOP ? "n je veće od 3¹⁹, pa je ostatak ceo broj 3¹⁹" : `ostatak je ${fmt(r)}, a ne 0`}. Same činioce ne mora da zna; dovoljan mu je taj jedan broj.` });
      f.push({ row: 2, pair: true, math: true, done: true, answer: p, hl: [LINE], say: `Odgovor je ${yes(p)}, posle jednog poređenja i jednog deljenja.` });
      return f;
    },
    draw(f, { n }) {
      if (f.show) return [label("a", 250, 70, "n"), mark.cell("n", 250, 80, 260, 50, fmt(n), { size: 22, state: "compare" }), ...(f.show > 1 ? [center("c", 176, n === 0 ? "3^19 % 0 → prekid programa" : `3^19 % (${fmt(n)}) = ${fmt((TOP % n) || 0)}`)] : []), ...(f.done ? [center("d", 226, "odgovor: false", 20)] : [])];
      const X = (i) => 24 + i * 36, a = threes(n), left = n / 3 ** a, p = left === 1;
      const m = [label("l1", 24, 30, `3^19 = ${fmt(TOP)}`), ...range(19).map((i) => mark.cell("t" + i, X(i), 42, 32, 32, 3, { size: 17, state: f.pair ? (i < a ? "found" : "seen") : "active" }))];
      if (f.row > 1) {
        m.push(label("l2", 24, 114, `n = ${fmt(n)}`), ...range(a).map((i) => mark.cell("n" + i, X(i), 126, 32, 32, 3, { size: 17, state: f.pair ? "found" : "active" })));
        if (!p || !a) m.push(mark.cell("left", X(a), 126, Math.max(32, fmt(left).length * 11 + 12), 32, fmt(left), { size: 17, state: p ? (f.pair ? "found" : "active") : "compare" }));
        if (f.pair && !p) m.push(label("np", X(a), 176, "nema para"));
      }
      if (f.math) m.push(center("c", 214, `3^19 % ${fmt(n)} = ${fmt(TOP % n)}`));
      if (f.done) m.push(center("d", 254, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rastavljanje na proste činioce je jedinstveno. Broj 3<sup>19</sup> ima devetnaest trojki i ništa drugo, pa su njegovi delioci tačno proizvodi nekoliko od tih trojki: 3<sup>0</sup>, 3<sup>1</sup>, … 3<sup>19</sup>. To su ujedno i svi stepeni trojke koji staju u <code>i32</code>. „Deli 3<sup>19</sup>“ i „stepen je trojke“ zato su isto pitanje.</p>`],
      ["Zašto baš 3¹⁹", `
        <p>Mora da bude bar toliki kao najveći n koji treba da prođe. Sa 3<sup>10</sup> bi svi veći stepeni bili odbijeni. A 3<sup>20</sup> = 3.486.784.401 ne staje u <code>i32</code>. Za drugi tip broj mora da se zameni: u <code>u32</code> staje i 3<sup>20</sup>.</p>`],
      ["Kada ovo radi za druge osnove", `
        <p>Osnova mora da bude <b>prost broj</b>. Za šesticu ne radi: najveći stepen šestice deli i 2, i 3, i 4, a nijedan od njih nije stepen šestice. Treće rešenje to ograničenje nema.</p>`],
      ["Zamka: negativni delioci", `
        <p>Ostatak 3<sup>19</sup> % −9 je 0. Bez uslova <code>n &gt; 0</code> bi prošlo 20 negativnih brojeva, od −1 do −3<sup>19</sup>. Nula je drugačija: ona prekida program, jer Rust deljenje nulom uvek proverava. Uslov stoji ispred, a <code>&amp;&amp;</code> desnu stranu ne računa kad je leva netačna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: jedno poređenje i jedno deljenje. <b>Memorija, O(1).</b> Deljenje ovde mora da bude pravo, jer se delilac ne zna unapred. Kod prvog rešenja se deli stalnom trojkom, pa je tamo dovoljno množenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>3_i32.pow(19)</code> u ${concept("const", "const")} se izračuna pri prevođenju. Da je izložilac prevelik, program se ne bi ni preveo, pa greška u konstanti ne može da prođe neopaženo.</li>
        <li>Uz <code>n &gt; 0</code> prevodilac zna da su oba broja pozitivna, pa koristi deljenje bez znaka i ne proverava nulu još jednom.</li></ul>`],
    ],
  };

  // ---------- 3. jedini kandidat ----------
  const TEST = "n > 0 && POWERS[n.ilog2() as usize] == n", SX = (k) => 8 + (30 - k) * 24;
  const byLength = {
    id: "kandidat", tab: "3. Jedini kandidat", name: "Jedini kandidat po dužini zapisa", file: "by_length", best: true, technique: ["Direct addressing"], title: "Dužina zapisa kaže koji stepen bi to morao da bude", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Stepeni trojke rastu tri puta, a dužina binarnog zapisa se produži već kad se broj udvostruči. Zato dva stepena nikad nemaju istu dužinu. Pročita se jedini kandidat i uporedi sa brojem.",
    pro: "Bez petlje i bez deljenja, isto vreme za svaki broj; radi za svaku osnovu od 2 naviše", con: "Tabela od 124 bajta, i jedna pomoćna činjenica koju treba objasniti",
    why: [["Zašto je izabrano", "Vreme ne zavisi od ulaza, a skupo deljenje je zamenjeno jednim čitanjem iz male tabele."], ["Kada ne", "Ako brzina nije važna, provera deljivosti je kraća i lakša za čitanje."]],
    frames({ n }) {
      const f = [];
      f.push({ table: 6, hl: ["table[power.ilog2() as usize] = power;"], say: "Tabela ima mesto za svaki položaj najviše jedinice, od 0 do 30. Prvi stepeni idu redom: 1 na mesto 0, 3 na mesto 1, 9 na mesto 3, 27 na mesto 4. U polju je izložilac x, a u tabeli stoji sam broj 3<sup>x</sup>." });
      f.push({ table: 31, hl: ["match power.checked_mul(3) {"], say: "Tako se popuni 20 mesta, a 11 ostane prazno. Nijedno mesto nije dobilo dva stepena: brojevi na istom mestu se razlikuju manje od dva puta, a susedni stepeni tri puta. Sve ovo se izračuna pri prevođenju." });
      if (n <= 0) {
        f.push({ table: 31, sign: true, hl: [TEST], say: `Broj ${fmt(n)} nije pozitivan, pa se desna strana uslova ne računa. ${n === 0 ? "Nula nema nijednu jedinicu, i" : "Za negativne brojeve"} <code>ilog2</code> bi prekinuo program.` });
        f.push({ table: 31, sign: true, done: true, answer: false, hl: [TEST], say: `Odgovor je ${yes(false)}.` });
        return f;
      }
      const k = high(n), x = SLOT[k], p = isPower(n);
      f.push({ table: 31, bits: true, hl: [TEST], say: `Gore je ${fmt(n)} u binarnom zapisu. Najviša jedinica je na mestu ${k}: broj je od ${fmt(2 ** k)} do ${fmt(2 ** (k + 1) - 1)}. Procesor to nađe jednom naredbom.` });
      f.push({ table: 31, bits: true, read: true, hl: [TEST], say: x < 0 ? `Na mestu ${k} tabela je prazna: između ${fmt(2 ** k)} i ${fmt(2 ** (k + 1) - 1)} nema nijednog stepena trojke. Pročita se 0.` : `Na mestu ${k} je 3<sup>${x}</sup> = ${fmt(3 ** x)}. To je jedini stepen trojke sa toliko binarnih cifara, pa drugog kandidata nema.` });
      f.push({ table: 31, bits: true, read: true, done: true, answer: p, hl: [TEST], say: p ? `Kandidat i broj su jednaki. Odgovor je ${yes(true)}, posle jednog čitanja i jednog poređenja.` : x < 0 ? `Broj ${fmt(n)} nije 0, pa se ne poklapa. Prazno mesto ne traži poseban uslov. Odgovor je ${yes(false)}.` : `${fmt(n)} nije ${fmt(3 ** x)}. Kako je to bio jedini kandidat, odgovor je ${yes(false)}.` });
      return f;
    },
    draw(f, { n }) {
      const k = n > 0 ? high(n) : -1, x = SLOT[k], m = [];
      if (f.bits) m.push(label("a", 8, 22, `n = ${fmt(n)}, binarno`), ...range(31).map((p) => mark.cell("b" + p, SX(p), 34, 22, 28, (n >>> p) & 1, { size: 15, state: p === k ? "active" : p > k ? "ghost" : (n >>> p) & 1 ? "seen" : "idle" })), mark.link("go", SX(k) + 11, 66, SX(k) + 11, 104, { arrow: true, state: "active" }));
      if (f.sign) m.push(center("s", 60, `n = ${fmt(n)} nije veće od 0`, 20));
      m.push(...range(31).map((p) => mark.cell("t" + p, SX(p), 108, 22, 28, p < f.table && SLOT[p] >= 0 ? SLOT[p] : "", { size: 13, state: f.read && p === k ? (f.done ? (f.answer ? "found" : "compare") : "active") : p < f.table && SLOT[p] >= 0 ? (f.sign ? "dim" : "seen") : "ghost" })));
      m.push(...[30, 25, 20, 15, 10, 5, 0].map((p) => mark.text("i" + p, SX(p) + 11, 152, p, { anchor: "middle", cls: "label", size: 12 })), label("lt", 8, 176, "tabela: ispod je mesto, a u polju izložilac x stepena 3^x"));
      if (f.read) m.push(label("lc", 180, 212, "iz tabele"), mark.cell("c", 180, 220, 170, 44, x < 0 ? 0 : fmt(3 ** x), { size: 18, state: f.done ? (f.answer ? "found" : "compare") : "active" }), label("ln", 410, 212, "n"), mark.cell("n", 410, 220, 170, 44, fmt(n), { size: 18, state: f.done && f.answer ? "found" : "seen" }));
      if (f.read && f.done) m.push(center("e", 249, f.answer ? "=" : "≠", 22));
      if (f.done) m.push(center("d", 306, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dvadeset stepena bi moglo da se isproba redom. Bolje je odmah znati koji uopšte dolazi u obzir. Za to je dovoljna gruba mera veličine: broj binarnih cifara. Ona je ujedno mesto u tabeli, dakle ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Zašto na jedno mesto ne padnu dva stepena", `
        <p>Na mestu k su brojevi od 2<sup>k</sup> do 2<sup>k+1</sup> − 1, pa je najveći manji od dvostrukog najmanjeg. Sledeći stepen je tri puta veći od prethodnog, i zato mora da bude na nekom daljem mestu. Isti dokaz važi za svaku osnovu od 2 naviše, prostu ili složenu.</p>
        <p>Neka mesta ostanu prazna: 27 je na mestu 4, a 81 na mestu 6, pa između 32 i 63 nema nijednog stepena.</p>`],
      ["Zašto prazno mesto ne traži proveru", `
        <p>Na praznom mestu stoji 0. Do tabele stižu samo pozitivni brojevi, a nijedan od njih nije 0, pa poređenje samo odbije. Kad bi uslov <code>n &gt; 0</code> nedostajao, <code>ilog2</code> bi za nulu i za negativne brojeve prekinuo program.</p>`],
      ["Šta procesor zaista radi", `
        <p>Provereno je u mašinskom kodu, sa rustc 1.91.1 i <code>opt-level=3</code>: poređenje sa nulom, naredba koja nađe najvišu jedinicu, i poređenje sa brojem iz tabele. Provere granica niza nema, jer prevodilac zna da je za pozitivan <code>i32</code> rezultat najviše 30.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>, bez petlje. <b>Memorija, O(1)</b>: 31 broj po 4 bajta, upisan u program. U toku rada se ništa ne zauzima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela se pravi u bloku kod ${concept("const", "const")}, običnom petljom <code>loop</code>. Petlja <code>for</code> tu nije dozvoljena, ali <code>loop</code>, <code>while</code> i <code>match</code> jesu.</li>
        <li>${concept("checked-mul", "checked_mul")} vrati <code>None</code> kad sledeći stepen ne staje u tip. To je i kraj petlje, pa broj 19 nigde ne mora da se piše.</li>
        <li>${concept("leading-zeros-i-ilog2", "ilog2")} je mesto najviše jedinice, a vraća <code>u32</code>. Indeks niza mora da bude <code>usize</code>, zato <code>as usize</code>.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 326, title: "Power of Three", difficulty: "Lako", url: "https://leetcode.com/problems/power-of-three/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: da li je broj stepen trojke se u programima ne pita; za dvojku, gde se pita, postoji gotova metoda is_power_of_two",
      summary: "Da li je ceo broj stepen trojke; dozvoljeni su i nula i negativni.",
      topics: ["Math"],
      techniques: ["Digit by digit", "Direct addressing"],
      structures: ["Array"],
      rust: ["checked_mul", "const", "leading_zeros and ilog2"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 16 }],
      presets: [
        { label: "Zamka: deljiv, a nije stepen", values: { n: "108" } },
        { label: "LeetCode 1", values: { n: "27" } },
        { label: "LeetCode 2: nula", values: { n: "0" } },
        { label: "LeetCode 3: negativan", values: { n: "-1" } },
        { label: "Prazno mesto u tabeli", values: { n: "45" } },
        { label: "Jedinica", values: { n: "1" } },
        { label: "Najveći stepen", values: { n: "3^19" } },
        { label: "Najveći i32", values: { n: "2147483647" } },
        { label: "Zamka: negativan delilac", values: { n: "-27" } },
      ],
      parse(v) {
        const t = v.n.replace(/[\s_.]/g, "").replace("−", "-"), pow = /^(-?)3\^(\d{1,2})$/.exec(t);
        if (!pow && !/^-?\d{1,10}$/.test(t)) throw new Error("n: ceo broj, ili stepen u obliku 3^19.");
        const n = pow ? (pow[1] ? -1 : 1) * 3 ** +pow[2] : Number(t) || 0;
        if (n < MIN || n > MAX) throw new Error("n: od −2147483648 do 2147483647.");
        return { n };
      },
      random(rnd) {
        const x = Math.floor(rnd() * 20), kind = rnd();
        if (kind < 0.35) return { n: 3 ** x };
        if (kind < 0.45) return { n: -(3 ** x) };
        if (kind < 0.65) return { n: Math.min(MAX, 3 ** x * (2 + Math.floor(rnd() * 6))) };
        return { n: Math.floor((rnd() - 0.25) * 3 ** x) || 0 };
      },
      /** Nezavisno od scena: množi od 1 naviše dok ne stigne do n. */
      valid({ n }, ans) { let p = 1; while (p < n) p *= 3; return ans === (p === n); },
    },
    scenes: [task, dividing, divides, byLength],
    compare: {
      nLabel: "najviše trojki u broju (kod trećeg rasporeda brojevi do 3ⁿ)",
      race: [1, 4, 8, 18],
      layouts: [["exact", "tačno n trojki"], ["mixed", "od 0 do n trojki, izmešano"], ["random", "bilo koji broj od 1 do 3ⁿ"]],
      benchNote: "Ovde n nije dužina ulaza, nego koliko puta broj može da se podeli sa 3, a vreme je za jedan broj. U prva dva rasporeda je polovina brojeva stepen trojke, a ostali su dvaput stepen. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi broj, čeka odgovor prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva.",
      verdictTitle: "Izabrano: jedini kandidat po dužini zapisa",
      verdict(bench, num) {
        const at = (l, n, k) => bench[l].find((x) => x.n === n)[k], r1 = (v) => num(Math.round(v * 10) / 10), ns = (v) => `${r1(v)} ns`;
        const kinds = { exact: "tačno n trojki", mixed: "izmešano", random: "bilo koji broj" }, names = { dividing: "deljenje", divides: "deljivost" };
        const all = Object.keys(kinds).flatMap((l) => bench[l]), span = (k) => { const v = all.map((r) => r[k]); return [Math.min(...v), Math.max(...v)]; };
        const [lo, hi] = span("by_length"), [dl, dh] = span("divides"), [ll, lh] = span("listed"), [gl, gh] = span("log10");
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.by_length * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${r.n}: ${ns(r[k])} prema ${ns(r.by_length)}`)));
        return `<p>Bez petlje i bez deljenja: ${ns(lo) === ns(hi) ? `oko ${ns(lo)}` : `od ${ns(lo)} do ${ns(hi)}`} po broju na svim merenim ulazima, zajedno sa cenom poziva.</p>
        <ul><li><b>Zašto ne deljivost:</b> ista složenost i kraći kod, ali jedno pravo deljenje. Od ${ns(dl)} do ${ns(dh)}. Merenje je sa starijeg procesora; na novijima je deljenje brže, pa je i razlika manja.</li>
        <li><b>Zašto ne deljenje sa 3:</b> vreme raste sa brojem trojki, do ${ns(at("exact", 18, "dividing"))} za 18 njih, ${r1(at("exact", 18, "dividing") / at("exact", 18, "by_length"))} puta više od izabranog. Za slučajne brojeve do 3¹⁸ je ${ns(at("random", 18, "dividing"))}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Tada svi brojevi izađu iz petlje posle istog, malog broja krugova, pa procesor to predvidi.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Izvan stranice:</b> <code>matches!</code> sa svih 20 brojeva traje od ${ns(ll)} do ${ns(lh)}, a količnik logaritama od ${ns(gl)} do ${ns(gh)}.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje gleda", `
          <table><thead><tr><th>rešenje</th><th>pitanje koje postavlja</th><th>koraka za 108</th><th>koraka za 3<sup>19</sup></th><th>osnova</th></tr></thead><tbody>
          <tr><td>deljenje sa 3</td><td>šta ostane kad se skinu sve trojke</td><td>3 kruga</td><td>19 krugova</td><td>svaka</td></tr>
          <tr><td>deljivost</td><td>da li su svi prosti činioci trojke</td><td>jedno deljenje</td><td>jedno deljenje</td><td>samo prosta</td></tr>
          <tr><td>jedini kandidat</td><td>da li je broj jednak jedinom mogućem stepenu</td><td>jedno čitanje</td><td>jedno čitanje</td><td>svaka</td></tr></tbody></table>`],
        ["Zašto logaritam nije na spisku", `
          <p>Ideja je kratka: izračunaj log n / log 3 i vidi da li je ceo broj. Decimalan račun, međutim, zaokružuje. Sa prirodnim logaritmom se za 243 ne dobije tačno 5, i provera odbije broj koji jeste stepen. Od dvadeset stepena tako padne pet: 243, 59.049, 1.594.323, 14.348.907 i 129.140.163.</p>
          <p>Sa <code>log10</code> je na ovom računaru ispalo tačno za svaki pozitivan <code>i32</code>; provereni su svi. To je ipak srećno zaokruživanje, a ne dokaz. Dokumentacija Rusta za ove funkcije ne garantuje istu poslednju cifru na svakoj platformi. Uz to je i najsporije. Vidi ${concept("f64", "f64")}.</p>`],
        ["Kada uzeti koje", `
          <p>U običnom programu je razlika od nekoliko nanosekundi nebitna, i tada je deljivost najčitljivija: jedan red i jedna činjenica. Kad osnova nije prost broj, deljivost više ne važi, pa ostaju petlja i tabela. Petlja je najbolja kad se osnova sazna tek u toku rada, jer se tabela tada ne može napraviti pri prevođenju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Spisak svih 20 brojeva</b>, kroz <code>matches!</code> ili binarnu pretragu. Isto pitanje kao kod izabranog, samo se kandidat traži poređenjima umesto da se odmah pročita. Izmereno je, i nalazi se u zaključku.</li>
          <li><b>Množenje od 1 naviše</b> dok se ne stigne ili pređe n. Ista petlja kao deljenje, u drugom smeru. Za n veće od 3<sup>19</sup> mora da se pazi da množenje ne izađe iz tipa.</li>
          <li><b>Rekurzija.</b> <code>n % 3 == 0 &amp;&amp; f(n / 3)</code> je prvo rešenje zapisano drugačije.</li>
          <li><b>Pretvaranje u tekst u osnovi 3</b> pa provera oblika „jedinica i nule“. Radi iste deobe, a uz to zauzima memoriju.</li></ul>`],
      ],
    },
  });
})();
