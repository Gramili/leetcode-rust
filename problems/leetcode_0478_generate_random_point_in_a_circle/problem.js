// Generate Random Point in a Circle: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const points = (n) => `${n} ${plural(n, "tačka", "tačke", "tačaka")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** Broj u rečenici, sa zarezom; `coord` je isti broj kako ga Rust piše. */
  const dec = (v, d = 2) => { const s = v.toFixed(d); return (Number(s) === 0 ? s.replace("-", "") : s).replace("-", "−").replace(".", ","); };
  const coord = (v) => { const s = v.toFixed(2); return Number(s) === 0 ? "0.00" : s; };
  const pair = ([x, y]) => `[${coord(x)}, ${coord(y)}]`;
  const MAX_N = 6, CLOUD = 200, TAU = 2 * Math.PI;

  // ---------- generator: isti postupak kao `unit` u src/*.rs ----------
  const MASK = (1n << 64n) - 1n;
  function generator(seed) {
    let state = BigInt(seed);
    return () => {
      state = (state + 0x9E3779B97F4A7C15n) & MASK;
      let z = state;
      z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
      z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
      z ^= z >> 31n;
      return Number(z >> 11n) / 2 ** 53;
    };
  }

  // ---------- tri preslikavanja u krug poluprečnika 1 ----------
  const polar = (d, a) => [d * Math.cos(a), d * Math.sin(a)];
  const square = (u, v) => [2 * u - 1, 2 * v - 1];
  const byRoot = (u, v) => polar(Math.sqrt(u), TAU * v);
  const noRoot = (u, v) => polar(u, TAU * v);
  const byRing = (u, v) => { const [a, b] = square(u, v); return Math.abs(a) > Math.abs(b) ? polar(a, (Math.PI / 4) * (b / a)) : b !== 0 ? polar(b, Math.PI / 2 - (Math.PI / 4) * (a / b)) : [0, 0]; };
  const size2 = ([x, y]) => x * x + y * y;
  /** Iz jediničnog kruga u krug iz ulaza. */
  const real = ({ r, x, y }, p) => [x + r * p[0], y + r * p[1]];
  /** Dodatne tačke za završnu sliku; `skipped` su odbačeni pokušaji. */
  const cloud = (unit, place) => { const kept = [], skipped = []; while (kept.length < CLOUD) { const p = place(unit(), unit()); (size2(p) <= 1 ? kept : skipped).push(p); } return { kept, skipped }; };
  const nearShare = (list) => list.filter((p) => size2(p) <= 0.25).length;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 16, ...o });
  const CX = 190, CY = 190, R = 150, PX = 390;
  const disc = (key, r, o = {}, [cx, cy, big] = [CX, CY, R]) => mark.cell(key, cx - r * big, cy - r * big, 2 * r * big, 2 * r * big, "", { round: true, ...o });
  const dot = (key, [x, y], state, s = 10, [cx, cy, big] = [CX, CY, R]) => mark.cell(key, cx + x * big - s / 2, cy - y * big - s / 2, s, s, "", { round: true, over: true, state });
  const center = (at = [CX, CY, R]) => dot("center", [0, 0], "idle", 6, at);
  const panel = (lines, x = PX, y = 60) => lines.map((t, i) => (i ? label("p" + i, x, y + i * 26, t, { size: 15 }) : strong("p0", x, y, t)));
  const answers = (list, n, y = 236) => [label("ol", PX, y - 10, "vraćene tačke"), ...range(n).map((i) => mark.cell("o" + i, PX + (i % 2) * 178, y + Math.floor(i / 2) * 42, 170, 34, list[i] ? pair(list[i]) : "", { size: 13, state: i < list.length ? "found" : "ghost" }))];
  const cloudDots = (list, state, s = 6, key = "c") => list.map((p, i) => dot(key + i, p, state, s));

  // ---------- 0. zadatak ----------
  const EQUAL = [1, 0.75, 0.5, 0.25];
  const play = (input) => { const unit = generator(input.seed); return range(input.n).map(() => real(input, byRoot(unit(), unit()))); };
  const quarter = (list) => { const c = [0, 0, 0, 0]; for (const p of list) c[Math.min(3, Math.floor(size2(p) * 4))]++; return c; };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista površina, ista šansa", height: 380,
    lead: "Zadati su poluprečnik i centar kruga. Svaki poziv vraća slučajnu tačku iz njega, i to <b>ravnomerno</b>: dva dela kruga iste površine moraju da imaju istu šansu.",
    frames(input) {
      const unit = generator(input.seed), res = play(input), f = [];
      f.push({ step: 0, lines: ["krug iz ulaza", `poluprečnik ${dec(input.r)}`, `centar (${dec(input.x)}; ${dec(input.y)})`], say: "Tačka u ravni su dva broja, x i y. Generator daje slučajne brojeve od 0 do 1. Pitanje je kako od njih napraviti tačku kruga, a da nijedan deo ne bude povlašćen." });
      f.push({ step: 1, lines: ["krug od pola poluprečnika", "poluprečnik: 1/2", "površina: 1/2 · 1/2 = 1/4"], say: "Označen je krug sa upola manjim poluprečnikom. Površina raste sa <b>kvadratom</b> poluprečnika, pa je on samo četvrtina celog. U njega zato treba da padne svaka četvrta tačka, a ne svaka druga." });
      f.push({ step: 2, lines: ["četiri prstena iste širine", "površine: 1, 3, 5 i 7", "od ukupno 16 delova"], say: "Kad se poluprečnik podeli na četiri jednaka dela, prstenovi nisu jednaki. Spoljni je sedam puta veći od unutrašnjeg kruga, i mora da dobije sedam puta više tačaka." });
      f.push({ step: 3, lines: ["četiri prstena iste površine", "granice: √(1/4), √(2/4), √(3/4), 1", "svakom pripada četvrtina tačaka"], say: "Ovde su prstenovi iste površine. Što su dalje od centra, to su <b>uži</b>. Granice su na korenu od 1/4, 2/4 i 3/4 poluprečnika, i taj koren je srž celog zadatka." });
      const { kept } = cloud(unit, byRoot);
      f.push({ step: 3, kept, lines: [`${CLOUD} ravnomernih tačaka`, `po prstenu, od centra: ${quarter(kept).join(", ")}`, `očekivano: po ${CLOUD / 4}`], done: true, answer: res, say: `Tako izgleda ravnomeran izbor: ${points(CLOUD)}, podjednako gustih svuda. Od centra ka spolja u prstenovima ih je ${quarter(kept).join(", ")}, a očekuje se po ${CLOUD / 4}. Uz zadato seme je jedan ispravan ishod od ${input.n} ${plural(input.n, "poziva", "poziva", "poziva")} upisan desno.` });
      return f;
    },
    draw(f, { n }) {
      const rings = f.step === 1 ? [1, 0.5] : f.step === 2 ? [1, 0.75, 0.5, 0.25] : f.step === 3 ? EQUAL.map(Math.sqrt) : [1];
      return [...rings.map((r, i) => disc("r" + i, r, { state: f.step === 1 && i === 1 ? "active" : f.step === 2 && i === 0 ? "compare" : f.step === 2 && i === 3 ? "active" : i % 2 ? "seen" : "idle" })),
        ...(f.kept ? cloudDots(f.kept, "found") : [center()]), ...panel(f.lines), ...(f.done ? answers(f.answer, n) : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Napravi klasu. Konstruktor dobije poluprečnik i koordinate centra, a ${code("rand_point")} pri svakom pozivu vrati novu tačku ${code("[x, y]")}. I tačke na samoj kružnici pripadaju krugu. Poluprečnik je veći od nule i najviše 10<sup>8</sup>, koordinate centra su od −10<sup>7</sup> do 10<sup>7</sup>, a poziva je najviše 30.000.</p>`],
      ["Šta znači ravnomerno", `
        <p>Tačaka ima beskonačno mnogo, pa „svaka ima istu šansu“ ne znači ništa: šansa za jednu određenu je nula. Umesto toga se gleda <b>deo</b> kruga. Šansa da tačka padne u njega mora da bude njegova površina podeljena površinom kruga, ma kakvog je oblika i gde god da je.</p>`],
      ["Ključno zapažanje", `
        <p>Udeo površine unutar udaljenosti d od centra je (d / r)². Obrnuto, da bi unutra bio udeo u, udaljenost mora da bude r · √u. Ko to previdi, dobije gužvu u sredini; vidi tab Zamka.</p>`],
      ["Centar i poluprečnik ne menjaju ništa", `
        <p>Dovoljno je umeti sa krugom poluprečnika 1 oko nule. Množenje sa r sve površine uveća isto, r² puta, a pomeranje ih ne menja. Zato odnosi među delovima ostaju isti, i ravnomerno ostaje ravnomerno.</p>`],
      ["Odakle slučajnost", `
        <p>Standardna biblioteka Rusta nema generator slučajnih brojeva. Struktura zato čuva svoje stanje, a svaki poziv ga pomeri i od njega napravi broj od 0 do 1 (vidi ${concept("slucajni-brojevi", "Random numbers")}). ${code("rand_point")} po potpisu dobija samo ${code("&self")}, pa je stanje u ${code("Cell")}: ono sme da se zameni i kroz deljenu referencu.</p>`],
    ],
  };

  // ---------- 1. odbacivanje ----------
  const rejection = {
    id: "odbacivanje", tab: "1. Odbacivanje", name: "Odbacivanje iz kvadrata", file: "rejection", best: true, technique: ["Rejection sampling"], title: "Gađaj kvadrat, a promašaj kruga ne računaj", height: 380,
    time: "O(1)", space: "O(1)",
    lead: "Tačka u kvadratu su dva nezavisna slučajna broja, i tu je ravnomernost besplatna. Krug je unutar kvadrata: ako tačka padne u ugao, van kruga, baci se i uzme nova.",
    pro: "Samo množenje i poređenje, bez korena, sinusa i kosinusa; najbrže u merenju", con: "Broj pokušaja nema gornju granicu; u proseku ih je 4/π, oko 1,27",
    why: [["Zašto je izabrano", "Najkraći dokaz i najmanje računa. Ponekad treba još jedan pokušaj, ali je i dva pokušaja jeftinije od jednog sinusa i kosinusa."], ["Kada ne", "Kad svaki poziv mora da potroši tačno dva slučajna broja, ili da traje uvek isto. Tada ugao i koren."]],
    frames(input) {
      const unit = generator(input.seed), out = [], old = [], f = [], told = {};
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const snap = (o) => f.push({ out: [...out], old: [...old], ...o });
      let tries = 0;
      snap({ lines: ["kvadrat oko kruga", "x i y od −1 do 1", "udaljenost² = x² + y²"], hl: ["pub fn rand_point"], say: "Kvadrat dodiruje krug sa sve četiri strane. Računa se u krugu poluprečnika 1 oko nule, a prava veličina i mesto dodaju se na kraju." });
      for (let i = 0; i < input.n; i++) {
        for (let here = 1; ; here++) {
          const p = square(unit(), unit()), d = size2(p); tries++;
          const lines = [`tačka ${i + 1}, pokušaj ${here}`, `x = ${dec(p[0], 3)}, y = ${dec(p[1], 3)}`, `x² + y² = ${dec(d, 3)}`];
          if (d <= 1) {
            out.push(real(input, p));
            snap({ now: p, ok: true, lines: [...lines, "u krugu"], hl: ["return point;", "self.x_center + self.radius * x,", "self.y_center + self.radius * y,"], say: `Pokušaj ${here}: x² + y² je ${dec(d, 3)}, najviše 1, pa je tačka u krugu. ${once("ok", "Za poređenje sa 1 koren ne treba. ")}Pomnoži se poluprečnikom i pomeri u centar: <b>${pair(out.at(-1))}</b>.` });
            old.push({ p, ok: true });
            break;
          }
          snap({ now: p, ok: false, lines: [...lines, "van kruga: ponovo"], hl: ["if x * x + y * y > 1.0 {", "return None;"], say: `Pokušaj ${here}: x² + y² je ${dec(d, 3)}, više od 1. Tačka je u uglu kvadrata i <b>odbacuje se</b>. ${once("no", "Ne pomera se do ivice kruga: tada bi ivica dobijala i svoje i tuđe tačke. Uzimaju se dva sasvim nova broja.", here > 1 ? "I to se dešava: prethodni promašaj ne utiče na sledeći pokušaj." : "Bira se nova.")}` });
          old.push({ p, ok: false });
        }
      }
      const c = cloud(unit, square);
      snap({ cloud: c, done: true, answer: [...out], lines: [`${CLOUD} dodatnih tačaka`, `odbačeno usput: ${c.skipped.length}`, `očekivano: ${Math.round(CLOUD * (4 / Math.PI - 1))}`, `u unutrašnjoj četvrtini: ${nearShare(c.kept)}`], hl: ["loop {"], say: `Gotovo: ${input.n} ${plural(input.n, "tačka", "tačke", "tačaka")} iz ${tries} ${plural(tries, "pokušaja", "pokušaja", "pokušaja")}. Za sliku je dodato još ${CLOUD}, uz ${c.skipped.length} odbačenih. U krug od pola poluprečnika, četvrtinu površine, palo ih je ${nearShare(c.kept)}, a očekuje se ${CLOUD / 4}.` });
      return f;
    },
    draw(f, { n }) {
      return [mark.cell("sq", CX - R, CY - R, 2 * R, 2 * R, "", { state: "seen" }), disc("circle", 1), center(),
        ...(f.cloud ? [...cloudDots(f.cloud.kept, "found"), ...cloudDots(f.cloud.skipped, "compare", 6, "s")] : []),
        ...f.old.map((o, i) => dot("t" + i, o.p, o.ok ? "found" : "dim")), ...(f.now ? [dot("t" + f.old.length, f.now, f.ok ? "active" : "compare", 14)] : []),
        ...panel(f.lines), ...answers(f.out, n)];
    },
    article: [
      ["Ideja", `
        <p>Pravougaonik je lak: x i y se biraju nezavisno, svaki ravnomerno. Krug nije, jer dozvoljeni y zavisi od x. Zato se bira iz kvadrata, a zadrži samo ono što je u krugu. To je ${concept("uzorkovanje-odbacivanjem", "Rejection sampling")}.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi bilo koji deo A kruga. Kvadrat ima površinu 4, pa jedan pokušaj padne u A sa šansom A/4. Ceo krug ima površinu π, i pokušaj uspe sa šansom π/4. Među uspešnim pokušajima u A zato padne udeo</p>
        <p><code>(A/4) / (π/4) = A/π</code></p>
        <p>a to je tačno udeo koji A ima u krugu. Neuspeli pokušaji ne kvare ništa: sledeći kreće pod istim uslovima, kao da ih nije bilo.</p>`],
      ["Koliko pokušaja", `
        <p>Neka je E očekivan broj. Jedan pokušaj se uvek potroši, a sa šansom 1 − π/4 sve se ponavlja: E = 1 + (1 − π/4) · E, dakle <b>E = 4/π</b>, oko 1,273. To je oko 2,55 slučajnih brojeva po tački, prema tačno 2 kod ostala dva rešenja.</p>
        <p>Gornje granice nema, ali se dug niz promašaja praktično ne viđa: deset zaredom ima šansu oko 2 u deset miliona. Primer „Osam promašaja“ je nađen pretragom semena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b> u proseku, za svaki krug: broj pokušaja zavisi samo od generatora, a ne od ulaza. Ne postoji krug na kome je ovo sporo. U istom smislu se kaže da je ${concept("hashmap", "HashMap")} O(1). <b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Popravljanje umesto odbacivanja.</b> Ako se tačka iz ugla pomeri na kružnicu, 21 % svih tačaka završi na samoj ivici.</li>
        <li><b>Zadržan x, a nov samo y.</b> Izgleda kao ušteda, ali tada svaki x dobija istu šansu, a krug je pri ivici uzak. Tačke bi se gomilale levo i desno. Moraju da se odbace <b>oba</b> broja.</li>
        <li><b>Poređenje u pravim koordinatama.</b> Kad je krug mali, a centar daleko, x² izgubi baš one cifre koje odlučuju. Zato se poredi u krugu poluprečnika 1, a skalira tek na kraju.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("place")} vraća ${code("Option")}: ${code("None")} je odbačen pokušaj. Odvojen je od generatora da bi test mogao da mu zada bilo koja dva broja.</li>
        <li>${code("2.0 * u - 1.0")} ide od −1, uključeno, do 1, isključeno. Desna i gornja ivica kvadrata dodiruju krug u po jednoj tački, pa se to ne primeti.</li>
        <li>Rezultat je ${code("Vec<f64>")}, jer tako traži potpis. Svaka tačka zato zauzima memoriju na heap-u, i to je primetan deo vremena. U svom programu vrati ${code("(f64, f64)")} ili ${code("[f64; 2]")}.</li></ul>`],
    ],
  };

  // ---------- 2. ugao i koren ----------
  const root = {
    id: "ugao_i_koren", tab: "2. Ugao i koren", name: "Ugao i koren", file: "angle_root", technique: ["Inverse transform sampling"], title: "Prvi broj bira površinu, drugi pravac", height: 380,
    time: "O(1)", space: "O(1)",
    lead: "Prvi slučajan broj kaže <b>koliki deo površine</b> kruga je bliži centru od tražene tačke. Udaljenost je njegov koren. Drugi broj bira ugao.",
    pro: "Uvek tačno dva slučajna broja i jedan prolaz, bez petlje", con: "Sinus i kosinus koštaju više od ponovljenog pokušaja",
    why: [["Prednost", "Gornja granica postoji, i ista je za svaki poziv."], ["Mana", "Bez korena je pogrešno, a izgleda ispravno. Vidi tab Zamka."]],
    frames(input) {
      const unit = generator(input.seed), out = [], old = [], f = [], told = {};
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const snap = (o) => f.push({ out: [...out], old: [...old], ...o });
      snap({ lines: ["dva broja od 0 do 1", "u: udeo površine", "v: udeo punog kruga"], hl: ["pub fn rand_point"], say: "Umesto x i y biraju se udaljenost od centra i pravac. Pravci su ravnopravni, pa je tu dovoljan ravnomeran ugao. Udaljenosti <b>nisu</b>: što dalje od centra, to više mesta." });
      for (let i = 0; i < input.n; i++) {
        const u = unit(), v = unit(), d = Math.sqrt(u), p = byRoot(u, v), deg = Math.round(v * 360);
        snap({ d, lines: [`tačka ${i + 1}`, `u = ${dec(u, 3)}`, `√u = ${dec(d, 3)}`], hl: ["let distance = self.radius * u.sqrt();"], say: `u je ${dec(u, 3)}: ${once("u", `označeni krug treba da ima toliki deo površine. Površina je kvadrat udaljenosti, pa je udaljenost <b>koren</b>, ${dec(d, 3)} poluprečnika. Za svako u postoji tačno jedan takav krug.`, `krug sa tim delom površine ima poluprečnik ${dec(d, 3)}.${u < 0.1 ? " Iako je u malo, udaljenost nije: blizu centra ima vrlo malo mesta." : u > 0.9 ? " Skoro ceo krug je bliži centru od ove tačke." : ""}`)}` });
        out.push(real(input, p));
        snap({ d, now: p, lines: [`tačka ${i + 1}`, `u = ${dec(u, 3)}`, `√u = ${dec(d, 3)}`, `v = ${dec(v, 3)}, ugao ${deg}°`], hl: ["let (sin, cos) = (TAU * v).sin_cos();", "self.x_center + distance * cos,", "self.y_center + distance * sin,"], say: `v je ${dec(v, 3)}, dakle ugao od ${deg}°. ${once("v", "Ugao se meri od desne strane, suprotno od kazaljke na satu. Kosinus daje pomak po x, sinus po y. ")}Tačka je <b>${pair(out.at(-1))}</b>.` });
        old.push(p);
      }
      const { kept } = cloud(unit, byRoot);
      snap({ cloud: kept, done: true, answer: [...out], lines: [`${CLOUD} dodatnih tačaka`, "odbačenih nema", `u unutrašnjoj četvrtini: ${nearShare(kept)}`, `očekivano: ${CLOUD / 4}`], hl: ["self.place(self.unit(), self.unit())"], say: `Gotovo: ${input.n} ${plural(input.n, "tačka", "tačke", "tačaka")} iz tačno ${2 * input.n} slučajnih brojeva. Od još ${CLOUD} tačaka u krug od pola poluprečnika je palo ${nearShare(kept)}, a očekuje se ${CLOUD / 4}.` });
      return f;
    },
    draw(f, { n }) {
      return [disc("circle", 1), ...(f.d ? [disc("inner", f.d, { state: f.now ? "seen" : "active" })] : []), ...(f.cloud ? cloudDots(f.cloud, "found") : []), center(),
        ...(f.now ? [mark.link("ray", CX, CY, CX + f.now[0] * R, CY - f.now[1] * R, { state: "active" })] : []),
        ...f.old.map((p, i) => dot("t" + i, p, "found")), ...(f.now ? [dot("t" + f.old.length, f.now, "active", 14)] : []),
        ...panel(f.lines), ...answers(f.out, n)];
    },
    article: [
      ["Ideja", `
        <p>Pitaj obrnuto: koliki deo kruga je bliži centru od slučajne tačke? Taj udeo je i sam slučajan broj od 0 do 1, i to <b>ravnomeran</b>. Generator daje baš takav broj, pa se od njega krene i izračuna kojoj udaljenosti pripada. To je ${concept("inverzna-raspodela", "Inverse transform sampling")}.</p>`],
      ["Zašto je koren tačan", `
        <p>Računaj u krugu poluprečnika 1. Udaljenost je D = √U, gde je U ravnomeran. Šansa da tačka bude bliže od d je</p>
        <p><code>P(√U ≤ d) = P(U ≤ d²) = d²</code></p>
        <p>a površina kruga poluprečnika d je upravo d² puta površina celog. Svaki prsten zato dobija šansu srazmernu svojoj površini.</p>
        <p>Ostaje pravac. Ugao je ravnomeran i ne zavisi od udaljenosti, pa se svaki prsten deli na jednake isečke. Komad između dve udaljenosti i dva ugla dobija proizvod dva udela, a to je tačno njegov udeo površine. Svaki deo kruga može da se sklopi od takvih komada, koliko god treba sitnih, pa važi za sve.</p>`],
      ["Bez korena", `
        <p>Sa ${code("distance = radius * u")} polovina tačaka je unutar pola poluprečnika, a tamo je samo četvrtina površine. Sve tačke jesu u krugu, pa se greška ne vidi dok se ne prebroji. Tab Zamka pokazuje iste slučajne brojeve sa korenom i bez njega.</p>`],
      ["Isti rezultat bez korena, ali ispravno", `
        <p>Veći od dva nezavisna ravnomerna broja je bliži jedinici baš koliko treba: oba su najviše d sa šansom d · d = d². Zato ${code("u.max(w)")} ima istu raspodelu kao ${code("u.sqrt()")}. Troši se treći slučajan broj, a koren je na današnjim procesorima jedna naredba, pa dobitka nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>, i to i u najgorem slučaju: dva broja, koren, sinus i kosinus, bez petlje. <b>Memorija, O(1).</b> Skoro sve vreme ode na sinus i kosinus, jer se oni računaju dugačkim nizom množenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sin_cos")} vraća oba odjednom, redom <b>sinus pa kosinus</b>. Zamena mesta ovde ne kvari ravnomernost, samo okrene krug u ogledalu.</li>
        <li>${code("TAU")} je 2π, pun krug, iz ${code("std::f64::consts")}.</li>
        <li>Zbog zaokruživanja tačka sasvim uz ivicu može da ispadne za poslednju cifru ${concept("f64", "f64")} dalja od poluprečnika. Test to dozvoljava, ali ništa više od toga.</li></ul>`],
    ],
  };

  // ---------- 3. kvadrat u krug ----------
  const SQ = [150, 160, 110], DI = [410, 160, 110];
  const squareToDisc = {
    id: "kvadrat_u_krug", tab: "3. Kvadrat u krug", name: "Kvadrat u krug", file: "square_to_disc", technique: [], title: "Kvadratni prsten postaje okrugli, iste površine", height: 400,
    time: "O(1)", space: "O(1)",
    lead: "Kvadrat se može <b>ceo</b> prevesti u krug, bez odbacivanja, ako se svaki kvadratni prsten savije u okrugli. Površine se pritom smanje svuda isto, pa ravnomerno ostaje ravnomerno.",
    pro: "Uvek dva slučajna broja, bez odbacivanja; bliske tačke kvadrata ostaju bliske i u krugu", con: "I dalje traži sinus i kosinus, uz jedno deljenje i grananje",
    why: [["Prednost", "Kad tačke u kvadratu nisu slučajne nego lepo raspoređene, ostaju lepo raspoređene i u krugu."], ["Mana", "Najviše koda, a u merenju je otprilike ravno sa uglom i korenom."]],
    frames(input) {
      const unit = generator(input.seed), out = [], old = [], f = [], told = {};
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const snap = (o) => f.push({ out: [...out], old: [...old], ...o });
      snap({ lines: ["kvadrat i krug", "a i b od −1 do 1"], hl: ["pub fn rand_point"], say: "Levo je kvadrat iz kog se bira, desno krug. Dijagonale dele kvadrat na četiri trougla, a svaki od njih se savije u četvrtinu kruga." });
      for (let i = 0; i < input.n; i++) {
        const u = unit(), v = unit(), [a, b] = square(u, v), side = Math.abs(a) > Math.abs(b), m = Math.max(Math.abs(a), Math.abs(b)), p = byRing(u, v);
        const lines = [`tačka ${i + 1}`, `a = ${dec(a, 3)}`, `b = ${dec(b, 3)}`, `veća po veličini: ${side ? "a" : "b"}`];
        snap({ m, from: [a, b], lines, hl: ["let (a, b) = (2.0 * u - 1.0, 2.0 * v - 1.0);", side ? "if a.abs() > b.abs() {" : "} else if b != 0.0 {"], say: `Tačka u kvadratu je (${dec(a, 3)}; ${dec(b, 3)}). Veća po veličini je ${side ? "a" : "b"}, pa je tačka na ivici manjeg kvadrata, polustranice ${dec(m, 3)}. ${once("m", "Svaka tačka je na ivici tačno jednog takvog kvadrata.")}` });
        out.push(real(input, p));
        snap({ m, from: [a, b], now: p, lines: [...lines, `udaljenost ${dec(m, 3)}`], hl: [side ? "(a, FRAC_PI_4 * (b / a))" : "(b, FRAC_PI_2 - FRAC_PI_4 * (a / b))"], say: `Ta ivica se savije u kružnicu istog poluprečnika, ${dec(m, 3)}. ${once("arc", "Koliko je tačka odmakla po stranici kvadrata, toliko odmakne i po svojoj četvrtini kružnice. ")}Dobije se <b>${pair(out.at(-1))}</b>.` });
        old.push({ from: [a, b], p });
      }
      const more = range(CLOUD).map(() => { const u = unit(), v = unit(); return { from: square(u, v), p: byRing(u, v) }; });
      snap({ more, done: true, answer: [...out], lines: [`još ${points(CLOUD)}`, "svaka ima svoj par", `u četvrtini: ${nearShare(more.map((o) => o.p))}`, `očekivano: ${CLOUD / 4}`], hl: ["self.place(self.unit(), self.unit())"], say: `Gotovo, iz tačno ${2 * input.n} slučajnih brojeva. Od još ${CLOUD} tačaka nijedna nije odbačena, ni iz uglova. U krug od pola poluprečnika je palo ${nearShare(more.map((o) => o.p))}, a očekuje se ${CLOUD / 4}.` });
      return f;
    },
    draw(f, { n }) {
      const [sx, sy, h] = SQ, corner = (i, dx, dy) => mark.link("g" + i, sx, sy, sx + dx * h, sy + dy * h, { state: "dim" });
      return [mark.cell("sq", sx - h, sy - h, 2 * h, 2 * h, ""), disc("circle", 1, {}, DI), label("ls", sx, 34, "kvadrat", { anchor: "middle" }), label("ld", DI[0], 34, "krug", { anchor: "middle" }),
        ...(f.m ? [mark.cell("ring", sx - f.m * h, sy - f.m * h, 2 * f.m * h, 2 * f.m * h, "", { over: true, state: "active" })] : []), ...(f.now ? [disc("inner", f.m, { over: true, state: "active" }, DI)] : []),
        corner(0, 1, 1), corner(1, 1, -1), corner(2, -1, 1), corner(3, -1, -1),
        ...(f.more ?? []).flatMap((o, i) => [dot("m" + i, o.from, "seen", 6, SQ), dot("c" + i, o.p, "found", 6, DI)]),
        ...f.old.flatMap((o, i) => [dot("f" + i, o.from, "found", 10, SQ), dot("t" + i, o.p, "found", 10, DI)]),
        ...(f.from ? [dot("f" + f.old.length, f.from, "compare", 14, SQ)] : []), ...(f.now ? [dot("t" + f.old.length, f.now, "compare", 14, DI)] : []),
        ...panel(f.lines, 545, 80), label("ol", 40, 304, "vraćene tačke"), ...range(n).map((i) => mark.cell("o" + i, 40 + (i % 3) * 230, 314 + Math.floor(i / 3) * 40, 220, 32, f.out[i] ? pair(f.out[i]) : "", { size: 13, state: i < f.out.length ? "found" : "ghost" }))];
    },
    article: [
      ["Ideja", `
        <p>Odbacivanje baca uglove kvadrata. Umesto toga se ceo kvadrat može savijati dok ne postane krug. Kvadrat polustranice m ide u krug poluprečnika m, za svako m od 0 do 1. U grafici se ovo zove koncentrično preslikavanje.</p>`],
      ["Zašto je tačno: prstenovi", `
        <p>Kvadrat polustranice m ima površinu 4m², a krug poluprečnika m ima πm². Odnos je uvek π/4, za svako m. Zato i prsten između dve vrednosti m izgubi isti deo površine, ma gde bio. Koren nije potreban: veća od dve koordinate već ima raspodelu m², kao što krug traži.</p>`],
      ["Zašto je tačno: duž prstena", `
        <p>Unutar jednog prstena odnos manje i veće koordinate ide od −1 do 1, ravnomerno. Množi se sa π/4 i dobije se ugao od −45° do 45° oko svoje ose. Četiri stranice pokriju četiri četvrtine, bez rupa i preklapanja. I prsten i mesto na njemu su ravnomerni po površini, i ne zavise jedno od drugog.</p>`],
      ["Kad ovo zaista vredi", `
        <p>Umesto čistih slučajnih brojeva u grafici se često uzme mreža sa po jednom tačkom u svakom polju, da ne bude ni rupa ni gomila. Ovo preslikavanje takvu mrežu prenese u krug skoro neoštećenu. Odbacivanje bi je pokidalo na ivici, a ugao i koren bi polja pri centru razvukli u tanke isečke.</p>`],
      ["Zamke", `
        <ul><li><b>Obe koordinate nula.</b> Odnos bi bio nula kroz nulu, a to je NaN. Zato poslednja grana vraća centar. Slučajno se gotovo nikad ne desi, ali na mreži sa neparnim brojem polja hoće.</li>
        <li><b>Negativna udaljenost.</b> Kad je a = −0,8, udaljenost je −0,8. Uz ugao oko desne strane to daje tačku levo, pa posebne grane za levo i dole ne trebaju.</li></ul>`],
      ["Složenost i detalji", `
        <p><b>Vreme, O(1)</b> i u najgorem slučaju, <b>memorija, O(1)</b>. Koren je zamenjen deljenjem i jednim grananjem koje procesor ne može da predvidi, a sinus i kosinus su ostali. ${code("FRAC_PI_4")} i ${code("FRAC_PI_2")} su π/4 i π/2 iz ${code("std::f64::consts")}.</p>`],
    ],
  };

  // ---------- zamka ----------
  const BAR = (key, i, v, state) => mark.cell(key + i, PX + i * 88 + 14, 300 - v * 3, 60, Math.max(2, v * 3), "", { state });
  const trap = {
    id: "zamka", tab: "Zamka: bez korena", title: "Isti slučajni brojevi, sa korenom i bez njega", height: 380,
    lead: "Slučajan ugao i slučajna udaljenost, oba ravnomerna: svaka tačka je u krugu, a raspodela je pogrešna. Prebroj tačke u četiri prstena <b>iste površine</b>, i vidi se.",
    frames(input) {
      const unit = generator(input.seed), uv = range(CLOUD).map(() => [unit(), unit()]), wrong = uv.map(([u, v]) => noRoot(u, v)), right = uv.map(([u, v]) => byRoot(u, v)), f = [];
      const share = (list) => quarter(list).map((c) => (100 * c) / CLOUD), exact = [0, 1, 2, 3].map((i) => 100 * (Math.sqrt((i + 1) / 4) - Math.sqrt(i / 4)));
      f.push({ dots: wrong, line: "udaljenost = u", say: `${points(CLOUD)}, udaljenost ravnomerna od 0 do poluprečnika. Nijedna nije van kruga, i na prvi pogled je sve slučajno. Ali sredina je gušća od ivice.` });
      f.push({ dots: wrong, rings: true, bars: share(wrong), line: "udaljenost = u", say: `Četiri prstena su iste površine, pa svaki treba da ima oko 25 % tačaka. Od centra ka spolja ih ima ${share(wrong).map((v) => dec(v, 1)).join(" %, ")} %. Unutrašnji krug je dobio približno duplo.` });
      f.push({ dots: wrong, rings: true, bars: exact, exact: true, line: "udaljenost = u, tačan račun", say: "To nije loša sreća. Unutrašnja četvrtina površine ide do pola poluprečnika, pa dobija tačno 50 % tačaka. Ostali prstenovi su redom uži, i dobijaju 20,7 %, 15,9 % i 13,4 %." });
      f.push({ dots: right, rings: true, bars: share(right), line: "udaljenost = √u", say: `Isti brojevi, a udaljenost je sada njihov koren. Svaka tačka se pomerila <b>od centra</b>, po istom pravcu. U prstenovima ih je ${share(right).map((v) => dec(v, 1)).join(" %, ")} %.` });
      f.push({ dots: right, rings: true, bars: [25, 25, 25, 25], exact: true, good: true, line: "udaljenost = √u, tačan račun", done: true, answer: play(input), say: "Tačan račun daje po 25 %: koren pretvori jednake delove broja u u jednake delove površine. Ostalo odstupanje je bilo samo slučajnost malog uzorka." });
      return f;
    },
    draw(f) {
      const rings = f.rings ? EQUAL.map(Math.sqrt) : [1];
      return [...rings.map((r, i) => disc("r" + i, r, { state: i % 2 ? "seen" : "idle" })), ...f.dots.map((p, i) => dot("c" + i, p, f.line.includes("√") ? "found" : "compare", 6)),
        strong("t", PX, 60, f.line), ...(f.bars ? [label("bt", PX, 90, f.exact ? "očekivani udeo tačaka po prstenu, u %" : `udeo od ${CLOUD} tačaka po prstenu, u %`), mark.link("floor", PX, 302, PX + 352, 302),
          ...f.bars.flatMap((v, i) => [BAR("b", i, v, f.good || Math.abs(v - 25) < 8 ? "found" : "compare"), mark.text("v" + i, PX + i * 88 + 44, 292 - v * 3, dec(v, 1), { anchor: "middle", size: 15 }), label("n" + i, PX + i * 88 + 44, 322, ["unutrašnji", "drugi", "treći", "spoljni"][i], { anchor: "middle" })])] : [label("bt", PX, 90, "ugao = 2π · v, ravnomeran")])];
    },
    article: [
      ["Zašto greška promakne", `
        <p>Provere koje se prve sete prolaze: sve tačke su u krugu, prosek je u centru, svi pravci su jednako česti. Pogrešna je samo gustina po udaljenosti. Prosečna udaljenost je pola poluprečnika, a treba da bude dve trećine.</p>`],
      ["Tačan račun po prstenovima", `
        <table><thead><tr><th>prsten iste površine</th><th>udaljenosti</th><th>bez korena</th><th>sa korenom</th></tr></thead><tbody>
        <tr><td>unutrašnji</td><td>0 do 0,500</td><td>50,0 %</td><td>25 %</td></tr>
        <tr><td>drugi</td><td>0,500 do 0,707</td><td>20,7 %</td><td>25 %</td></tr>
        <tr><td>treći</td><td>0,707 do 0,866</td><td>15,9 %</td><td>25 %</td></tr>
        <tr><td>spoljni</td><td>0,866 do 1</td><td>13,4 %</td><td>25 %</td></tr></tbody></table>
        <p>Bez korena prsten dobija šansu jednaku svojoj <b>širini</b>, a treba <b>površini</b>. Gustina na udaljenosti d je srazmerna sa 1/d, pa u samom centru raste bez granice.</p>`],
      ["Kako to proverava test", `
        <p>Umesto slučajnih brojeva test zadaje 4.000.000 parova sa jedne pravilne mreže, i broji koliko tačaka padne u svako od 80 polja iste površine: deset prstenova puta osam isečaka. Kod ugla i korena svako dobije tačno 50.000. Bez korena prvi od deset prstenova dobije 31,6 % umesto 10 %. Tu nema uzorka, pa nema ni tolerancije za sreću.</p>`],
      ["Još dve prečice koje ne rade", `
        <ul><li><b>Prvo x, pa y iz onoga što je ostalo.</b> x ravnomeran od −1 do 1, a y od −√(1 − x²) do √(1 − x²). Uspravna traka uz levu ivicu dobija isto tačaka kao ona kroz sredinu, iako je mnogo kraća.</li>
        <li><b>Tačka iz ugla se povuče na kružnicu.</b> Oko 21 % tačaka tada leži na samoj ivici, koja nema nikakvu površinu.</li></ul>`],
      ["Ista zamka u tri dimenzije", `
        <p>U kugli zapremina raste sa trećim stepenom udaljenosti, pa ide <b>treći</b> koren. Na površini lopte je ravnomerna visina, a ne geografska širina. Pravilo je isto: prvo se izračuna koliki deo celine je „ispred“ tačke, pa se to obrne.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 478, title: "Generate Random Point in a Circle", difficulty: "Srednje", url: "https://leetcode.com/problems/generate-random-point-in-a-circle/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: ravnomerna tačka u krugu treba u grafici i simulacijama, i tamo su to dva reda koda; u programima nad podacima se ne sreće",
      summary: "Klasa koja za zadat krug vraća slučajne tačke iz njega, tako da delovi iste površine imaju istu šansu.",
      topics: ["Math", "Random numbers"],
      techniques: ["Inverse transform sampling", "Rejection sampling"],
      structures: ["Vec"],
      rust: ["f64", "impl and methods", "wrapping_add"],
    },
    input: {
      fields: [{ id: "r", label: "poluprečnik", size: 6 }, { id: "x", label: "centar x", size: 6 }, { id: "y", label: "centar y", size: 6 }, { id: "n", label: "tačaka", size: 3 }, { id: "seed", label: "seme", size: 7 }],
      presets: [
        { label: "Dva promašaja zaredom", values: { r: "2", x: "1", y: "-1", n: "4", seed: "7031" } },
        { label: "Bez ijednog promašaja", values: { r: "1", x: "0", y: "0", n: "4", seed: "11" } },
        { label: "Osam promašaja", values: { r: "1", x: "0", y: "0", n: "1", seed: "614261" } },
        { label: "Mali krug, dalek centar", values: { r: "0.5", x: "-80", y: "60", n: "3", seed: "24" } },
      ],
      parse(q) {
        const number = (id, name, lo, hi) => { const t = q[id].trim().replace(",", ".").replace("−", "-"), v = Number(t); if (!/^-?\d+(\.\d{1,3})?$/.test(t) || v < lo || v > hi) throw new Error(`${name}: za prikaz broj od ${String(lo).replace("-", "−").replace(".", ",")} do ${hi}, najviše tri decimale.`); return v + 0; };
        const r = number("r", "poluprečnik", 0.1, 100), x = number("x", "centar x", -100, 100), y = number("y", "centar y", -100, 100);
        if (!/^[1-9]$/.test(q.n.trim()) || Number(q.n) > MAX_N) throw new Error(`tačaka: za prikaz od 1 do ${MAX_N}.`);
        if (!/^\d{1,6}$/.test(q.seed.trim())) throw new Error("seme: ceo broj od 0 do 999999.");
        return { r, x, y, n: Number(q.n), seed: Number(q.seed) };
      },
      random: (rnd) => ({ r: (1 + Math.floor(rnd() * 1000)) / 10, x: Math.floor(rnd() * 201) - 100, y: Math.floor(rnd() * 201) - 100, n: 1 + Math.floor(rnd() * MAX_N), seed: Math.floor(rnd() * 1e6) }),
      /** Tačke su slučajne, pa se proverava broj i da li su u krugu; iste vrednosti kao u Rustu čuva test page_example. */
      valid: ({ r, x, y, n }, got) => got.length === n && got.every(([a, b]) => Math.hypot(a - x, b - y) <= r * (1 + 1e-12) + 1e-12),
    },
    scenes: [task, rejection, root, squareToDisc, trap],
    compare: {
      nLabel: "koliko se tačaka traži",
      race: [100, 1000, 10000],
      layouts: [["vec", "Vec po tački"], ["plain", "bez Vec-a"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vreme je za svih n tačaka zajedno, sa SplitMix64 kao izvorom slučajnosti. „Vec po tački“ su rešenja sa stranice, kakva traži LeetCode. „Bez Vec-a“ je isti račun koji vraća dva broja, pa se vidi cena samog izbora.",
      verdictTitle: "Izabrano: odbacivanje iz kvadrata",
      verdict(bench, num) {
        const N = 30000, at = (l) => bench[l].find((r) => r.n === N), v = at("vec"), p = at("plain");
        const per = (x) => `${num(Math.round(x / N))} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const names = { angle_root: "ugao i koren", square_to_disc: "kvadrat u krug" }, kinds = { vec: "Vec po tački", plain: "bez Vec-a" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] < r.rejection * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(r.n)}`)));
        return `<p>Sva tri rešenja su tačno ravnomerna i O(1) po tački, pa odlučuje merenje. Za ${num(N)} tačaka odbacivanje troši ${per(v.rejection)} po tački, ugao i koren ${per(v.angle_root)}, a kvadrat u krug ${per(v.square_to_disc)}.</p>
        <ul><li><b>Bez pravljenja Vec-a</b> razlika je čistija: ${per(p.rejection)}, prema ${per(p.angle_root)} i ${per(p.square_to_disc)}. Ugao i koren traje ${x(p.angle_root, p.rejection)} puta duže.</li>
        <li><b>Zašto ne ugao i koren:</b> sinus i kosinus koštaju više nego povremeni drugi pokušaj. Ali njegov O(1) važi i u najgorem slučaju, a ovde samo u proseku. Ko traži uvek isti broj koraka, treba da uzme njega.</li>
        <li><b>Zašto ne kvadrat u krug:</b> isti sinus i kosinus, uz više koda. Vredi kad treba sačuvati raspored tačaka iz kvadrata.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."} Po broju utrošenih slučajnih brojeva gubi uvek: u proseku 2,55 prema 2.</li></ul>`;
      },
      article: [
        ["Tri rešenja uporedo", `
          <table><thead><tr><th>rešenje</th><th>slučajnih brojeva po tački</th><th>skupe operacije</th><th>najgori slučaj</th></tr></thead><tbody>
          <tr><td>odbacivanje</td><td>8/π ≈ 2,55 u proseku</td><td>nijedna</td><td>bez granice, ali 10 promašaja zaredom ima šansu oko 2 u 10 miliona</td></tr>
          <tr><td>ugao i koren</td><td>2</td><td>koren, sinus, kosinus</td><td>O(1)</td></tr>
          <tr><td>kvadrat u krug</td><td>2</td><td>deljenje, sinus, kosinus</td><td>O(1)</td></tr></tbody></table>`],
        ["Kako je izabrano kad jedno nema granicu", `
          <p>Pravilo zbirke je: prvo najgori slučaj, pa merenje. Ovde nijedan <b>krug</b> nije loš za odbacivanje; raste samo broj pokušaja kad generator ima lošu sreću. To je isto kao kod ${concept("hashmap", "heš mape")}, i računa se u proseku po slučajnim brojevima. Tako je izabrano i u zadatku ${problem("0470", "implement_rand10_using_rand7", "odbacivanje", "Implement Rand10() Using Rand7()")}, gde gornja granica uopšte ne može da postoji. Ovde može, i to je stvarna prednost ugla i korena.</p>`],
        ["Kada je odgovor drugačiji", `
          <ul><li><b>Grafička kartica ili više tačaka odjednom.</b> Petlja sa nepoznatim brojem krugova se teško izvršava uporedo, jer svi čekaju najsporijeg. Tada ugao i koren ili kvadrat u krug.</li>
          <li><b>Spor izvor slučajnosti.</b> Kad jedan slučajan broj košta mnogo više od sinusa, 2 je bolje od 2,55.</li>
          <li><b>Više dimenzija.</b> Kugla zauzima 52 % kocke, a u deset dimenzija lopta samo 0,25 %. Odbacivanje tada potroši oko 400 pokušaja po tački, i ne dolazi u obzir.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0470", "implement_rand10_using_rand7", "odbacivanje", "Implement Rand10() Using Rand7()")} koristi isto odbacivanje, nad 49 polja umesto nad površinom. ${problem("0384", "shuffle_an_array", "fiser_jejts", "Shuffle an Array")} ima sličnu zamku: skoro isti kod, a neki ishodi češći. U ${problem("0398", "random_pick_index", "rezervoar", "Random Pick Index")} i ${problem("0382", "linked_list_random_node", "rezervoar", "Linked List Random Node")} se bira iz konačnog skupa, pa ravnomernost može da se prebroji do kraja.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Veći od dva broja umesto korena.</b> Tačno je, ali je varijanta ugla i korena; opisana je u toj sceni.</li>
          <li><b>Zbir dva broja, presavijen preko jedinice.</b> I to daje istu raspodelu udaljenosti, uz treći slučajan broj.</li>
          <li><b>Odbacivanje samo do kvadrata upisanog u krug</b>, pa dalje bez provere. Ušteda je jedno poređenje, a grananja su dva.</li></ul>`],
      ],
    },
  });
})();
