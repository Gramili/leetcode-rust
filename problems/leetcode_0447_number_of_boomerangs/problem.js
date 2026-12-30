// Number of Boomerangs: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const triplesWord = (n) => `${n} ${plural(n, "bumerang", "bumeranga", "bumeranga")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MX = 4, MY = 3, MAX = 8, NAME = "ABCDEFGH";
  const sg = (v) => String(v).replace("-", "−");
  const pt = (p) => `(${sg(p[0])}, ${sg(p[1])})`;

  // ---------- račun ----------
  const dist = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
  /** Grupe jednakih rastojanja od tačke t, bez nje same: [{ d, who }], po rastojanju. */
  const groups = (a, t) => {
    const m = new Map();
    a.forEach((p, i) => { if (i !== t) m.set(dist(a[t], p), [...(m.get(dist(a[t], p)) ?? []), i]); });
    return [...m].map(([d, who]) => ({ d, who })).sort((x, y) => x.d - y.d);
  };
  const gain = (g) => g.reduce((s, x) => s + x.who.length * (x.who.length - 1), 0);
  const total = (a) => a.reduce((s, _, t) => s + gain(groups(a, t)), 0);
  const names = (who) => who.map((i) => NAME[i]).join(", ");
  /** „3 · 2 = 6“ za svaku grupu sa bar dve tačke. */
  const products = (g) => g.filter((x) => x.who.length > 1).map((x) => `${x.who.length} · ${x.who.length - 1}`).join(" + ");

  // ---------- crtanje ----------
  // Mreža celih brojeva levo; u krugu piše ime ili kvadrat rastojanja od vrha, a ime je tada ispod.
  const R = 15, PX = 480, PW = 264, X = (x) => 40 + (x + MX) * 48, Y = (y) => 26 + (MY - y) * 50;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t, size = 16) => mark.text(key, PX, y, t, { cls: "strong", size });
  function plane(a, { tip, look = () => "idle", know = () => true }) {
    const m = [];
    for (let x = -MX; x <= MX; x++) for (let y = -MY; y <= MY; y++) if (!a.some((p) => p[0] === x && p[1] === y)) m.push(mark.cell(`g${x},${y}`, X(x) - 2, Y(y) - 2, 4, 4, "", { state: x && y ? "dim" : "seen" }));
    a.forEach((p, i) => {
      const named = tip == null;
      m.push(mark.cell("p" + i, X(p[0]) - R, Y(p[1]) - R, 2 * R, 2 * R, named || i === tip ? NAME[i] : know(i) ? dist(a[tip], p) : "", { round: true, size: 14, state: i === tip ? "active" : look(i), sub: named || i === tip ? "" : NAME[i] }));
    });
    return m;
  }
  const answerLine = (y, v) => strong("ans", y, `answer = ${v}`, 18);
  const palette = ["found", "compare"];
  /** Boja po grupi: grupe sa bar dve tačke se smenjuju, a usamljene su sive. */
  const byGroup = (a, t) => { const g = groups(a, t).filter((x) => x.who.length > 1); return (i) => { const k = g.findIndex((x) => x.who.includes(i)); return k < 0 ? "seen" : palette[k % 2]; }; };
  const HEIGHT = 370;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Vrh, i dva kraja jednako daleko", height: HEIGHT,
    lead: "Bumerang je trojka različitih tačaka (i, j, k) u kojoj je i jednako udaljena od j i od k. Redosled se računa, pa su (i, j, k) i (i, k, j) dva. Koliko ih ima?",
    frames({ a }) {
      const f = [], n = a.length, sum = total(a), order = range(n).sort((x, y) => gain(groups(a, y)) - gain(groups(a, x)) || x - y), t = order[0], g = groups(a, t), big = [...g].sort((x, y) => y.who.length - x.who.length)[0];
      f.push({ say: `${n} ${plural(n, "tačka", "tačke", "tačaka")} na celobrojnoj mreži: ${a.map((p, i) => `${NAME[i]} ${pt(p)}`).join(", ")}.` });
      f.push({ tip: t, say: `Neka je vrh ${NAME[t]}. U svakoj drugoj tački sada piše <b>kvadrat</b> njenog rastojanja od vrha. ${n > 1 ? `Koren nije potreban, jer su dva rastojanja jednaka tačno kad su im jednaki kvadrati.` : "Ovde drugih tačaka nema."}` });
      if (big?.who.length > 1) {
        const m = big.who.length;
        f.push({ tip: t, group: big, list: 1, say: `Na kvadratu rastojanja ${big.d} ${plural(m, "je", "su", "je")} ${m} ${plural(m, "tačka", "tačke", "tačaka")}: ${names(big.who)}. Od njih se biraju prvi i drugi kraj, na primer (${NAME[t]}, ${NAME[big.who[0]]}, ${NAME[big.who[1]]}) i (${NAME[t]}, ${NAME[big.who[1]]}, ${NAME[big.who[0]]}).` });
        f.push({ tip: t, group: big, list: 2, say: `Za prvi kraj ima ${m} ${plural(m, "izbor", "izbora", "izbora")}, a za drugi ${m - 1}, jer krajevi moraju da budu različiti. Grupa od m tačaka zato daje m · (m − 1), ovde <b>${m * (m - 1)}</b>.` });
      }
      f.push({ done: true, answer: sum, say: `Isto se uradi za svaku tačku kao vrh i sabere: <b>${sum}</b>.${sum ? "" : " Nijedna tačka nema dve druge na istom rastojanju."}` });
      return f;
    },
    draw(f, { a }) {
      const m = plane(a, { tip: f.tip, look: (i) => (f.group ? (f.group.who.includes(i) ? "found" : "dim") : f.done ? "seen" : "idle") });
      if (f.tip != null) m.push(strong("t", 40, `vrh ${NAME[f.tip]} ${pt(a[f.tip])}`));
      if (f.list) {
        const w = f.group.who, pairs = w.flatMap((x) => w.filter((y) => y !== x).map((y) => `(${NAME[f.tip]}, ${NAME[x]}, ${NAME[y]})`));
        m.push(label("d", PX, 70, `rastojanje² = ${f.group.d}`), ...pairs.slice(0, 12).map((t, i) => label("q" + i, PX + (i % 2) * 120, 104 + Math.floor(i / 2) * 26, t, { size: 15 })));
        if (pairs.length > 12) m.push(label("more", PX, 260, `i još ${pairs.length - 12}`));
        if (f.list === 2) m.push(strong("p", 300, `${w.length} · ${w.length - 1} = ${w.length * (w.length - 1)}`, 20));
      }
      if (f.done) m.push(label("h", PX, 40, "vrh: broj bumeranga"), ...a.map((p, i) => label("r" + i, PX, 70 + i * 26, `${NAME[i]}: ${gain(groups(a, i))}`, { size: 15 })), strong("s", 310, `ukupno ${total(a)}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Jedna tačka je vrh, a druge dve su krajevi, jednako daleko od vrha. Treba izbrojati sve takve trojke, i to uređene.</p>
        <pre>(0,0) (1,0) (2,0)   ->  2    vrh je srednja, a krajevi mogu da zamene mesta
(1,1) (2,2) (3,3)   ->  2
(1,1)               ->  0    nema tri tačke</pre>
        <p>Tri tačke smeju da budu i na istoj pravoj. „Bumerang“ ovde ne traži savijen oblik.</p>`],
      ["Ključno zapažanje", `
        <p>Vrh je jedina tačka koja učestvuje u oba rastojanja. Kad se on izabere, ostale tačke se podele u grupe po rastojanju, i krajevi moraju da budu iz iste grupe. Treba dakle znati samo <b>koliko tačaka ima svaka grupa</b>, a ne i koje su.</p>`],
      ["Zašto grupa od m tačaka daje m(m − 1)", `
        <p>Uređen par krajeva se bira u dva koraka. Prvi kraj može da bude bilo koja od m tačaka. Drugi mora da bude druga tačka iz iste grupe, i za njega ostaje m − 1 izbor, koji god da je bio prvi. To je m · (m − 1) parova, svaki tačno jednom.</p>
        <p>Neuređenih parova je dvaput manje, m(m − 1)/2; vidi ${concept("kombinacije", "kombinacije")}. Pošto se traže oba redosleda, dvojka se skrati. Za m = 1 formula daje 0, pa usamljena tačka nije poseban slučaj.</p>`],
      ["Zašto kvadrat, a ne koren", `
        <p>Rastojanja nisu negativna, pa su jednaka tačno onda kad su im jednaki kvadrati. Kvadrat je ceo broj i računa se tačno. Koren je većinom beskonačan decimalan broj koji mora da se zaokruži, i poređenje tada zavisi od preciznosti.</p>
        <p>Najveći kvadrati u ovom zadatku su oko 800 miliona, pa bi tip ${code("f64")} susedne korene još razlikovao, ali ${code("f32")} ne bi: za tačke (9999, 0) i (9999, 1) su kvadrati 99.980.001 i 99.980.002, a koreni se razlikuju tek na petoj decimali. Celi brojevi to pitanje uklanjaju, i uz to su brži.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tačaka je od 1 do 500, i sve su različite.</li>
        <li>Koordinate su od −10.000 do 10.000. Najveći kvadrat rastojanja je 20.000² + 20.000² = 800.000.000, i staje u ${code("i32")}.</li>
        <li>Trojki je najviše 500 · 499 · 498, oko 124 miliona, pa i odgovor staje.</li></ul>`],
    ],
  };

  // ---------- 1. sve trojke ----------
  const triples = {
    id: "sve_trojke", tab: "1. Sve trojke", name: "Sve trojke", file: "triples", technique: ["Brute force"], title: "Svaki vrh sa svakim parom krajeva", height: HEIGHT,
    time: "O(n³)", space: "O(1)",
    lead: "Za svaki vrh se prođu svi parovi ostalih tačaka i uporede dva rastojanja. Par se nađe jednom, a vredi dvaput.",
    pro: "Ništa se ne pamti, i za tri tačke je najbrže", con: "Za 500 tačaka je to preko 60 miliona poređenja",
    why: [["Prednost", "Piše tačno ono što zadatak traži."], ["Mana", "Isto rastojanje se računa iznova za svaki par."]],
    frames({ a }) {
      const f = [], n = a.length;
      let answer = 0, checks = 0;
      f.push({ answer, checks, hl: ["let mut answer = 0;"], say: "Spoljna petlja bira vrh, a dve unutrašnje par krajeva. Drugi kraj je uvek iza prvog u nizu, pa se svaki par gleda jednom. Parovi u kojima je i sam vrh nikad ne odgovaraju, i ovde nisu prikazani ni brojani." });
      range(n).forEach((t) => {
        const others = range(n).filter((i) => i !== t), pairs = others.flatMap((x, k) => others.slice(k + 1).map((y) => [x, y]));
        if (t === 0 && pairs.length) {
          pairs.slice(0, 10).forEach(([x, y], k) => {
            const same = dist(a[t], a[x]) === dist(a[t], a[y]);
            checks++; if (same) answer += 2;
            f.push({ tip: t, x, y, same, answer, checks, hl: same ? ["answer += 2;"] : ["if distance(tip, second) == wanted {"], say: `${k === 0 ? `Vrh je ${NAME[t]}. Prvi par krajeva je ${NAME[x]} i ${NAME[y]}` : `Krajevi ${NAME[x]} i ${NAME[y]}`}: ${dist(a[t], a[x])} ${same ? "=" : "≠"} ${dist(a[t], a[y])}${same ? `, pa ovo ${k === 0 ? "" : "opet "}daje <b>dva</b> bumeranga, po jedan za svaki redosled` : ""}.` });
          });
          const rest = pairs.slice(10), more = rest.filter(([x, y]) => dist(a[t], a[x]) === dist(a[t], a[y])).length;
          if (rest.length) { checks += rest.length; answer += 2 * more; f.push({ tip: t, answer, checks, whole: true, hl: ["for second in &points[j + 1..] {"], say: `Isto i za preostalih ${rest.length} parova sa vrhom ${NAME[t]}. ${more ? `Još ${more} ${plural(more, "daje", "daju", "daje")} po dva.` : "Nijedan ne odgovara."}` }); }
        } else {
          const hits = pairs.filter(([x, y]) => dist(a[t], a[x]) === dist(a[t], a[y]));
          checks += pairs.length; answer += 2 * hits.length;
          f.push({ tip: t, answer, checks, whole: true, hl: ["for tip in &points {"], say: `Vrh ${NAME[t]}: ${pairs.length === 1 ? "jedan par" : `${pairs.length} ${plural(pairs.length, "par", "para", "parova")}`}, ${hits.length ? `a jednaka rastojanja ${plural(hits.length, "ima", "imaju", "ima")} ${hits.length}: ${hits.slice(0, 4).map(([x, y]) => `${NAME[x]} i ${NAME[y]}`).join("; ")}${hits.length > 4 ? "; i drugi" : ""}` : pairs.length ? "i nijedan nema jednaka rastojanja" : "jer nema dovoljno tačaka"}.` });
        }
      });
      f.push({ answer: answer, checks, done: true, hl: ["pub fn number_of_boomerangs"], say: `Odgovor je <b>${answer}</b>, posle ${checks} ${plural(checks, "poređenja", "poređenja", "poređenja")}. Za 500 tačaka bi ih bilo oko 62 miliona.` });
      return f;
    },
    draw(f, { a }) {
      const g = f.tip == null ? null : byGroup(a, f.tip), m = plane(a, { tip: f.tip, look: (i) => (f.tip == null ? (f.done ? "seen" : "idle") : f.whole ? g(i) : i === f.x || i === f.y ? (f.same ? "found" : "compare") : "seen") });
      if (f.tip != null) m.push(strong("t", 40, `vrh ${NAME[f.tip]}`));
      if (f.x != null) m.push(strong("c", 110, `${NAME[f.x]}: ${dist(a[f.tip], a[f.x])}`), strong("c2", 140, `${NAME[f.y]}: ${dist(a[f.tip], a[f.y])}`), label("e", PX, 175, f.same ? "jednako, +2" : "različito"));
      return [...m, label("k", PX, 290, `poređenja: ${f.checks}`), answerLine(325, f.answer)];
    },
    article: [
      ["Ideja", `
        <p>Tri petlje: vrh, prvi kraj i drugi kraj. Pošto (i, j, k) i (i, k, j) uvek dolaze zajedno, drugi kraj ide samo kroz tačke iza prvog, a za pogodak se dodaju dva.</p>`],
      ["Zašto se vrh ne preskače posebno", `
        <p>Petlja za krajeve prolazi i kroz sam vrh. On je na rastojanju 0 od sebe, a sve druge tačke su na rastojanju većem od nule, jer u ulazu nema ponavljanja. Zato vrh nikad nije jednak ni sa jednim drugim krajem, i provera ${code("i != j")} nije potrebna. Kad bi ulaz smeo da ima iste tačke, ovo više ne bi važilo.</p>`],
      ["Zašto je tačno", `
        <p>Za svaki vrh se svaki par različitih krajeva pojavi tačno jednom, sa manjim mestom kao prvim. Uslov je baš definicija bumeranga, a dvojka pokriva oba redosleda.</p>`],
      ["Šta se radi uzalud", `
        <p>Rastojanje od vrha do iste tačke se računa za svaki par u kom ona učestvuje, dakle oko n puta. I kad se nađe da su tri tačke jednako daleko, to se otkrije u tri odvojena poređenja. Sledeća rešenja rastojanje računaju jednom, a jednake tačke skupe u grupu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³)</b>: n vrhova, i za svaki n(n − 1)/2 parova. Za 500 tačaka je to oko 62 miliona. <b>Memorija, O(1)</b>.</p>`],
    ],
  };

  // ---------- 2. uređivanje ----------
  const sorted = {
    id: "uredjivanje", tab: "2. Uređena rastojanja", name: "Uređivanje rastojanja", file: "sorted", technique: ["Grouping consecutive runs", "Sorting"], title: "Kad se urede, jednaka stoje zajedno", height: HEIGHT,
    time: "O(n² log n)", space: "O(n)",
    lead: "Za svaki vrh se rastojanja do svih tačaka upišu u niz i urede. Jednaka su tada jedno do drugog, pa se grupe čitaju redom.",
    pro: "Bez heš funkcije: vreme je zagarantovano za svaki raspored tačaka", con: "Logaritam više, a redosled rastojanja nikome ne treba",
    why: [["Prednost", "Jedan niz i gotove metode; nema lošeg ulaza."], ["Mana", "Uređivanje sazna više nego što se pita."]],
    frames({ a }) {
      const f = [], n = a.length;
      let answer = 0;
      f.push({ answer, row: [], hl: ["let mut distances = Vec::with_capacity(points.len());"], say: "Jedan niz za rastojanja služi svim vrhovima. Posle svakog se isprazni, a memorija ostaje zauzeta." });
      range(n).forEach((t) => {
        const raw = a.map((p, i) => ({ i, d: dist(a[t], p) })), row = [...raw].sort((x, y) => x.d - y.d || x.i - y.i), g = groups(a, t), add = gain(g);
        if (t < 2) f.push({ tip: t, answer, row: raw, hl: ["distances.extend(points.iter().map(|&(a, b)| {"], say: t === 0 ? `Vrh je ${NAME[t]}. U niz idu rastojanja redom kojim su tačke zadate, uključujući i 0 do samog vrha.` : `Vrh je sada ${NAME[t]}, pa se sva rastojanja računaju iznova.` });
        if (t < 2) f.push({ tip: t, answer, row, tidy: true, hl: ["distances.sort_unstable();"], say: t === 0 ? "Posle uređivanja su jednaka rastojanja jedno do drugog. Koja je tačka gde bila, više se ne zna, i ne treba." : "Uređeno." });
        answer += add;
        f.push({ tip: t, answer, row, tidy: true, colored: true, hl: ["for group in distances.chunk_by(|a, b| a == b) {", "answer += group.len() * (group.len() - 1);"], say: `${t < 2 ? "" : `Vrh ${NAME[t]}: `}${add ? `${t < 2 ? "Grupe" : "grupe"} od bar dve tačke daju ${products(g)} = ${add}.` : `${t < 2 ? "Sve" : "sve"} grupe imaju po jednu tačku, a 1 · 0 = 0.`}${t === 0 ? " Ni nula do samog vrha ne smeta, jer je i ona sama u svojoj grupi." : ""}` });
      });
      f.push({ answer, row: [], done: true, hl: ["answer as i32"], say: `Odgovor je <b>${answer}</b>. Uređivano je ${n} ${plural(n, "put", "puta", "puta")}, po ${n} ${plural(n, "broj", "broja", "brojeva")}.` });
      return f;
    },
    draw(f, { a }) {
      const g = f.tip == null ? null : byGroup(a, f.tip), m = plane(a, { tip: f.tip, look: (i) => (g ? (f.colored ? g(i) : "idle") : f.done ? "seen" : "idle") });
      if (f.tip != null) m.push(strong("t", 40, `vrh ${NAME[f.tip]}`), label("h", PX, 72, f.tidy ? "uređeno" : "redom iz ulaza"));
      f.row.forEach(({ i, d }, k) => m.push(mark.cell("d" + i, PX + (k % 4) * 62, 86 + Math.floor(k / 4) * 46, 56, 38, d, { size: 17, state: i === f.tip ? "ghost" : f.colored ? g(i) : "idle" })));
      if (!f.row.length) m.push(mark.cell("none", PX, 86, 100, 38, "prazan", { size: 14, state: "ghost" }));
      if (f.colored) { const s = products(groups(a, f.tip)); m.push(strong("s", 220, s ? `+ ${s}` : "+ 0")); }
      return [...m, answerLine(325, f.answer)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „koliko ih je jednakih“ na uređenom nizu postaje „koliko ih je zaredom“. To je isti potez kao kod ${problem("0149", "max_points_on_line", "", "Max Points on a Line")}, gde se za svaku tačku uređuju smerovi, a ovde rastojanja.</p>`],
      ["Zašto je tačno", `
        <p>Posle ${concept("sortiranje", "uređivanja")} su svi jednaki brojevi susedni, pa je svaka grupa iz ${concept("chunk-by", "chunk_by")} cela grupa tačaka na jednom rastojanju. Od m njih ima m(m − 1) uređenih parova krajeva. Zbir po svim grupama i svim vrhovima je traženi broj, jer svaki bumerang ima tačno jedan vrh i jedno rastojanje.</p>`],
      ["Vrh je i sam u nizu", `
        <p>Rastojanje 0 pripada samo vrhu, jer su sve tačke različite. Ta grupa ima jedan član i dodaje 1 · 0. Izbacivanje vrha bi tražilo uslov u petlji, a rezultat bi bio isti.</p>`],
      ["Kad je ovo bolje od heš tabele", `
        <p>Vreme ne zavisi od rasporeda tačaka na način koji bi neko mogao da zloupotrebi. Heš tabela je u proseku brža po složenosti, ali se uz nju uvek pita šta ako se ključevi sudaraju. Ovo rešenje je i dalje dovoljno brzo za 500 tačaka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² log n)</b>: n uređivanja po n brojeva. Za 500 tačaka je to 250.000 rastojanja, i svako učestvuje u oko devet koraka uređivanja. <b>Memorija, O(n)</b>: tačke i jedan niz rastojanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tačke se na početku prepišu iz ${code("Vec<Vec<i32>>")} u niz parova. U ulazu je svaka tačka poseban komad memorije, a petlja kroz njih prolazi n puta.</li>
        <li>${code("sort_unstable")} ne čuva redosled jednakih, i ne mora, jer su jednaki brojevi ovde potpuno isti.</li>
        <li>${code("group.len() - 1")} ne može da ode ispod nule, jer ${code("chunk_by")} ne vraća prazne grupe.</li></ul>`],
    ],
  };

  // ---------- 3. heš mapa ----------
  const hash = {
    id: "hes_mapa", tab: "3. HashMap", name: "HashMap za svaki vrh", file: "hash_count", technique: ["Counting", "Hash table"], title: "Svaka tačka se upari sa ranijima", height: HEIGHT,
    time: "O(n²)", space: "O(n)",
    lead: "Za svaki vrh se broji koliko je tačaka na kom rastojanju. Nova tačka na rastojanju na kom ih već ima c pravi 2 · c novih bumeranga.",
    pro: "Najbolja složenost, i jedan prolaz bez uređivanja", con: "Ugrađena heš funkcija i pražnjenje mape za svaki vrh koštaju više od samog brojanja",
    why: [["Prednost", "Najčešće rešenje: brojač po ključu, kao u svakom izveštaju."], ["Mana", "U merenju je iza uređivanja, iako mu je složenost bolja."]],
    frames({ a }) {
      const f = [], n = a.length;
      let answer = 0;
      f.push({ answer, map: [], hl: ["HashMap::with_capacity(points.len());"], say: "Mapa vodi od kvadrata rastojanja do broja tačaka na njemu. Mesto za najviše n ključeva se zauzme odmah." });
      range(n).forEach((t) => {
        const map = new Map(), rows = () => [...map].map(([d, c]) => ({ d, c }));
        if (t === 0) {
          a.forEach((p, i) => {
            const d = dist(a[t], p), c = map.get(d) ?? 0;
            map.set(d, c + 1); answer += 2 * c;
            f.push({ tip: t, upto: i, now: d, answer, map: rows(), add: 2 * c, hl: ["answer += 2 * *same;", "*same += 1;"], say: i === t ? `Vrh je ${NAME[t]}. Prva na redu je baš ona, na rastojanju 0. Ne preskače se, jer niko drugi nije na nuli, pa ni sa kim ne pravi par.` : c ? `${NAME[i]} je na ${d}, a tamo ${plural(c, "je", "su", "je")} već ${c}. Sa ${c === 1 ? "njom" : "svakom od njih"} pravi dva redosleda, pa se dodaje 2 · ${c} = ${2 * c}.` : `${NAME[i]} je na ${d}, prva na tom rastojanju. Par još nema, a brojač postaje 1.` });
          });
        } else {
          const before = answer; a.forEach((p) => { const d = dist(a[t], p), c = map.get(d) ?? 0; map.set(d, c + 1); answer += 2 * c; });
          const add = answer - before, s = products(groups(a, t));
          f.push({ tip: t, upto: n - 1, answer, map: rows(), add, whole: true, hl: ["count.clear();"], say: `${t === 1 ? `Mapa se isprazni, jer rastojanja od ${NAME[0]} ne važe za ${NAME[1]}. ` : ""}Vrh ${NAME[t]}: ${add ? `dodaje se ${add}, isto što i ${s}` : "nema dva ista rastojanja, pa se ne dodaje ništa"}.` });
        }
      });
      f.push({ answer, map: [], done: true, hl: ["pub fn number_of_boomerangs"], say: `Odgovor je <b>${answer}</b>. Za svaki vrh se jednom prođe kroz sve tačke. To je ukupno ${n * n} ${plural(n * n, "upis", "upisa", "upisa")} u mapu.` });
      return f;
    },
    draw(f, { a }) {
      const g = f.tip == null ? null : byGroup(a, f.tip), m = plane(a, { tip: f.tip, know: (i) => i <= f.upto, look: (i) => (!g ? (f.done ? "seen" : "idle") : f.whole ? g(i) : i === f.upto ? "active" : i < f.upto ? (dist(a[f.tip], a[i]) === f.now ? "found" : "seen") : "idle") });
      if (f.tip != null) m.push(strong("t", 40, `vrh ${NAME[f.tip]}`));
      m.push(label("h", PX, 72, "rastojanje² → tačaka"));
      f.map.forEach(({ d, c }, k) => m.push(mark.cell("m" + d, PX + (k % 2) * 124, 84 + Math.floor(k / 2) * 40, 116, 34, `${d} → ${c}`, { size: 15, state: !f.whole && d === f.now ? "active" : c > 1 ? "found" : "seen" })));
      if (!f.map.length) m.push(mark.cell("none", PX, 84, 116, 34, "prazna", { size: 14, state: "ghost" }));
      if (f.add != null) m.push(strong("s", 280, `+ ${f.add}`));
      return [...m, answerLine(325, f.answer)];
    },
    article: [
      ["Ideja", `
        <p>Za ${concept("prebrojavanje", "prebrojavanje")} po ključu redosled nije bitan, pa uređivanje nije potrebno. ${concept("hashmap", "HashMap")} za svako rastojanje čuva koliko ih je do sada bilo.</p>`],
      ["Zašto se dodaje dok se broji", `
        <p>Može prvo da se izbroji, pa da se za svaku grupu doda m(m − 1). Ovde se dodaje odmah: prva tačka grupe 0, druga 2, treća 4, i tako do 2(m − 1). Zbir 0 + 2 + 4 + … + 2(m − 1) je baš m(m − 1), pa je rezultat isti, a drugi prolaz kroz mapu nije potreban.</p>`],
      ["Zašto mapa mora da se isprazni", `
        <p>Ključ je samo rastojanje, bez vrha. Kad bi brojevi ostali od prethodnog vrha, parovi bi se pravili između tačaka koje nemaju zajednički vrh. ${code("clear()")} briše sadržaj, a zauzeta memorija ostaje, pa se za ceo zadatak zauzima jednom.</p>`],
      ["Zašto je sporija nego što složenost obećava", `
        <p>Rust podrazumevano koristi SipHash, heš funkciju otpornu na namerno izabrane ključeve. Ona za jedan ceo broj radi mnogo više nego jedno poređenje. Uređivanje niza od 500 celih brojeva je za to vreme vrlo brzo. Razlika O(n²) prema O(n² log n) bi se pokazala tek na mnogo većem n, a zadatak staje na 500.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u proseku: po jedan upis u mapu za svaki par vrh i tačka, za 500 tačaka 250.000. <b>Memorija, O(n)</b>: najviše n različitih rastojanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("entry", "entry")} jednom potraži ključ, i vrati mesto brojača, novo ili staro. Sa ${code("get")} pa ${code("insert")} bi se tražilo dvaput.</li>
        <li>${code("2 * *same")} je dvaput vrednost na koju ${code("same")} pokazuje: prva zvezdica je množenje, a druga čitanje kroz vezu.</li></ul>`],
    ],
  };

  // ---------- 4. tabela sa pečatom ----------
  const slotsFor = (n) => { let s = 1; while (s < 2 * n) s *= 2; return s; };
  const place = (d, size) => (size === 1 ? 0 : Math.imul(d, 0x9e3779b1) >>> (32 - Math.log2(size)));
  const stamped = {
    id: "pecat", tab: "4. Tabela sa pečatom", name: "Jedna tabela sa pečatom", file: "stamped", best: true, technique: ["Counting", "Hash table"], title: "Tabela se nikad ne briše", height: HEIGHT,
    time: "O(n²)", space: "O(n)",
    lead: "Jedan niz polja služi svim vrhovima. U polju uz rastojanje i broj stoji i <b>za koji vrh važi</b>. Tuđ pečat znači isto što i prazno polje.",
    pro: "Bez brisanja između vrhova i sa heš funkcijom od jednog množenja", con: "Tabela se piše ručno, i heš funkcija nije otporna na namerno loše ključeve",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže od četiri čim tačaka ima desetak."], ["Ključ", "Novi vrh sve stare upise poništi samo time što ima drugi broj."]],
    frames({ a }) {
      const f = [], n = a.length, size = slotsFor(n), table = Array(size).fill(null);
      let answer = 0, old = 0;
      const snap = (o) => f.push({ table: table.map((s) => s && { ...s }), answer, ...o });
      snap({ hl: ["let size = (2 * points.len()).next_power_of_two();", "let mut table = vec![empty; size];"], say: `Tabela ima ${size} ${plural(size, "polje", "polja", "polja")}, bar dvaput više nego tačaka. Slobodno polje zato uvek postoji, i traženje sigurno stane.` });
      let bumped = false, reused = false;
      const put = (t, i) => {
        const d = dist(a[t], a[i]); let at = place(d, size); const start = at; let steps = 0, kind;
        for (;;) {
          const s = table[at];
          if (!s || s.t !== t) { kind = s ? "old" : "new"; if (s) old++; table[at] = { t, d, c: 1 }; break; }
          if (s.d === d) { kind = "hit"; answer += 2 * s.c; s.c++; break; }
          at = (at + 1) % size; steps++;
        }
        return { d, at, start, steps, kind, was: kind === "hit" ? table[at].c - 1 : 0 };
      };
      range(n).forEach((t) => {
        if (t < 2) {
          a.forEach((_, i) => {
            const r = put(t, i), walk = r.steps && !bumped ? `Polje ${r.start} je već zauzelo drugo rastojanje istog vrha, pa se ide redom do polja ${r.at}. ` : r.steps ? `Polje ${r.start} je zauzeto, pa se stiže do ${r.at}. ` : "";
            if (r.steps) bumped = true;
            const head = i === 0 ? (t === 0 ? `Vrh je ${NAME[t]}. ` : `Vrh je sada ${NAME[t]}, a u tabeli <b>ništa nije obrisano</b>. `) : "";
            const text = r.kind === "hit" ? `${NAME[i]} je na ${r.d}. ${walk}U polju ${r.at} je isto rastojanje sa pečatom ${NAME[t]} i brojem ${r.was}. Dodaje se 2 · ${r.was} = ${2 * r.was}.` : r.kind === "old" ? `${NAME[i]} je na ${r.d}. ${walk}U polju ${r.at} je stari pečat${reused ? "" : ", pa ono što tamo piše više ne važi"}: upisuje se preko njega, sa brojem 1.` : `${NAME[i]} je na ${r.d}${i === t ? ", jer je to sam vrh" : ""}. ${r.steps ? walk : `Množenje ga šalje na polje ${r.at}, i ono je prazno. `}Upisuju se pečat ${NAME[t]}, rastojanje i 1.`;
            if (r.kind === "old") reused = true;
            snap({ tip: t, upto: i, now: r.d, at: r.at, hl: r.kind === "hit" ? ["answer += 2 * slot.count;", "slot.count += 1;"] : r.steps ? ["at = (at + 1) & (size - 1);"] : ["if slot.owner != tip {", "(slot.owner, slot.distance, slot.count) = (tip, distance, 1);"], say: head + text });
          });
        } else {
          const before = answer; a.forEach((_, i) => put(t, i));
          const add = answer - before;
          snap({ tip: t, upto: n - 1, whole: true, hl: ["for (tip, &(x, y)) in (0..).zip(&points) {"], say: `Vrh ${NAME[t]}, ${n} ${plural(n, "upis", "upisa", "upisa")}: ${add ? `dodaje se ${add}, isto što i ${products(groups(a, t))}` : "nijedno rastojanje se ne ponavlja"}. ${t === 2 ? "Polja sa drugim pečatom se računaju kao prazna." : ""}` });
        }
      });
      snap({ done: true, hl: ["pub fn number_of_boomerangs"], say: `Odgovor je <b>${answer}</b>. Tabela nijednom nije brisana${old ? `, a preko zastarelih polja je upisano ${old} ${plural(old, "put", "puta", "puta")}` : ""}.` });
      return f;
    },
    draw(f, { a }) {
      const g = f.tip == null ? null : byGroup(a, f.tip), m = plane(a, { tip: f.tip, know: (i) => i <= f.upto, look: (i) => (!g ? (f.done ? "seen" : "idle") : f.whole ? g(i) : i === f.upto ? "active" : i < f.upto ? (dist(a[f.tip], a[i]) === f.now ? "found" : "seen") : "idle") });
      m.push(strong("t", 24, f.tip == null ? (f.done ? "gotovo" : "pečat: rastojanje² ×broj") : `vrh ${NAME[f.tip]}`, 15));
      f.table.forEach((s, k) => {
        const x = PX + Math.floor(k / 8) * 134, y = 38 + (k % 8) * 33;
        m.push(label("n" + k, x + 18, y + 19, k, { anchor: "end", size: 12 }), mark.cell("s" + k, x + 24, y, 102, 28, s ? `${NAME[s.t]}: ${s.d} ×${s.c}` : "", { size: 14, state: !s ? "ghost" : f.at === k ? "active" : s.t !== f.tip ? "dim" : s.c > 1 ? "found" : "seen" }));
      });
      return [...m, answerLine(330, f.answer)];
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju se mapa prazni pre svakog vrha. Brisanje može da se izbegne: uz svaki upis se zapamti kome pripada. Kad dođe sledeći vrh, svi stari upisi imaju pogrešan pečat, i time su poništeni, a da niko nije prošao kroz tabelu. Ovo je ${concept("hes-tabela", "heš tabela")} svedena na ono što zadatku treba.</p>`],
      ["Kako se traži polje", `
        <p>Rastojanje se pomnoži velikim neparnim brojem, a gornji bitovi proizvoda daju redni broj polja. Zatim ima tri mogućnosti:</p>
        <table><thead><tr><th>u polju je</th><th>znači</th><th>radi se</th></tr></thead><tbody>
        <tr><td>tuđ pečat ili ništa</td><td>slobodno</td><td>upis: ovaj vrh, ovo rastojanje, broj 1</td></tr>
        <tr><td>moj pečat, isto rastojanje</td><td>nađena grupa</td><td>dodaj 2 · broj, pa povećaj broj</td></tr>
        <tr><td>moj pečat, drugo rastojanje</td><td>sudar</td><td>pređi na sledeće polje</td></tr></tbody></table>`],
      ["Zašto se grupa ne može promašiti", `
        <p>Isto rastojanje uvek kreće od istog polja i ide istim putem. Dok traje jedan vrh, polja sa njegovim pečatom se ne oslobađaju. Zato sva polja preko kojih je prvi upis prešao ostaju zauzeta, i svaki sledeći put stiže do istog mesta.</p>
        <p>Petlja se uvek završi: vrh zauzme najviše n polja, a ima ih bar 2n, pa se na slobodno sigurno naiđe.</p>`],
      ["Zašto stara polja ne smetaju", `
        <p>Vrhovi su označeni rednim brojevima, i nijedan se ne ponavlja. Polje sa pečatom ranijeg vrha nikad se ne pomeša sa sadašnjim. Početni pečat je ${code("u32::MAX")}, a toliki redni broj ne postoji, pa je i nova tabela ispravno „prazna“.</p>`],
      ["Šta se gubi u odnosu na HashMap", `
        <p>Heš funkcija od jednog množenja je poznata unapred, pa neko može da sastavi tačke čija se rastojanja gomilaju na istom mestu. Tada bi jedan upis trajao do n koraka. Ovde je to ograničeno: najviše 500 tačaka. Za podatke koje šalje nepoznat korisnik, i to neograničeno mnogo, ostaje ${code("HashMap")} iz biblioteke.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u proseku: za svaki par jedno množenje i obično jedno ili dva pročitana polja. <b>Memorija, O(n)</b>: od 2n do 4n polja po 12 bajtova. Za 500 tačaka je to 1.024 polja, oko 12 KB, i cela tabela staje u najbržu memoriju procesora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("wrapping-add", "wrapping_mul")} dozvoljava da se proizvod prelije: gornji bitovi su nam i potrebni samo iz donjih 32.</li>
        <li>Veličina je stepen dvojke, pa ${code("& (size - 1)")} vraća sa kraja na početak bez deljenja.</li>
        <li>${code("(0..).zip(&points)")} daje redni broj u tipu ${code("u32")}, koji se zaključuje iz polja ${code("owner")}. Sa ${code("enumerate")} bi bio ${code("usize")}, i polje bi bilo veće.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 447, title: "Number of Boomerangs", difficulty: "Srednje", url: "https://leetcode.com/problems/number-of-boomerangs/",
    meta: {
      date: "2026-12-30",
      card: "grupisanje",
      summary: "Izbroj uređene trojke tačaka u kojima je prva jednako udaljena od druge dve.",
      topics: ["Array", "Hash table", "Math"],
      techniques: ["Brute force", "Counting", "Grouping consecutive runs", "Hash table", "Sorting"],
      structures: ["HashMap", "Vec"],
      rust: ["Bit shifts", "chunk_by", "entry", "with_capacity", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "p", label: "tačke", size: 44 }],
      presets: [
        { label: "Tri na istom rastojanju", values: { p: "0,0; 2,0; 0,2; -2,0; 3,1" } },
        { label: "LeetCode 1", values: { p: "0,0; 1,0; 2,0" } },
        { label: "LeetCode 2: na istoj pravoj", values: { p: "1,1; 2,2; 3,3" } },
        { label: "LeetCode 3: jedna tačka", values: { p: "1,1" } },
        { label: "Kvadrat i centar", values: { p: "0,0; 1,1; -1,1; 1,-1; -1,-1" } },
        { label: "Bez bumeranga", values: { p: "0,0; 1,0; 3,0; -4,2" } },
      ],
      parse(q) {
        const parts = q.p.replace(/−/g, "-").replace(/\]\s*,\s*\[/g, ";").replace(/[[\]()]/g, "").split(";").map((s) => s.trim()).filter(Boolean);
        if (!parts.length || parts.length > MAX) throw new Error(`tačke: za prikaz treba od 1 do ${MAX}, razdvojenih tačkom i zarezom.`);
        const a = parts.map((s) => { const m = /^(-?\d+)[\s,]+(-?\d+)$/.exec(s); if (!m) throw new Error(`tačke: „${LC.esc(s)}“ nije par celih brojeva.`); return [+m[1] || 0, +m[2] || 0]; });
        if (a.some((p) => Math.abs(p[0]) > MX || Math.abs(p[1]) > MY)) throw new Error(`tačke: na sceni staju x od −${MX} do ${MX} i y od −${MY} do ${MY}.`);
        if (new Set(a.map(String)).size < a.length) throw new Error("tačke: sve moraju da budu različite.");
        return { a };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), near = rnd() < 0.5 ? 1 : 0, a = [];
        while (a.length < n) { const x = MX - 2 * near, y = MY - 2 * near, p = [Math.floor(rnd() * (2 * x + 1)) - x, Math.floor(rnd() * (2 * y + 1)) - y]; if (!a.some((q) => q[0] === p[0] && q[1] === p[1])) a.push(p); }
        return { a };
      },
      /** Nezavisno od scena: doslovno sve uređene trojke različitih tačaka. */
      valid({ a }, answer) {
        let count = 0;
        const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
        a.forEach((p, i) => a.forEach((q, j) => a.forEach((r, k) => { if (i !== j && j !== k && i !== k && Math.abs(d(p, q) - d(p, r)) < 1e-9) count++; })));
        return count === answer;
      },
    },
    scenes: [task, triples, sorted, hash, stamped],
    compare: {
      nLabel: "broj tačaka", race: [3, 10, 30, 100, 500],
      layouts: [["random", "nasumične tačke"], ["grid", "polja male mreže"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge tačke, a u vreme ulazi i oslobađanje ulaza. Nasumične tačke su iz celog opsega i skoro nemaju jednakih rastojanja; na maloj mreži ih je mnogo. Najveća veličina, 500, je i granica iz zadatka.",
      verdictTitle: "Izabrano: jedna tabela sa pečatom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { triples: "sve trojke", sorted: "uređivanje", hash_count: "HashMap" }, kinds = { random: "nasumično", grid: "mreža" };
        const r = at("random", 500), g = at("grid", 500), h = at("random", 100), k = at("grid", 100);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((q) => o[q] < o.stamped * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[q])} prema ${t(o.stamped)}`)));
        return `<p>O(n²) u proseku, i najkraće vreme za 500 tačaka: ${t(r.stamped)} na nasumičnim i ${t(g.stamped)} na maloj mreži.</p>
        <ul><li><b>Zašto ne HashMap:</b> ista složenost, a za 500 tačaka je ${x(r.hash_count, r.stamped)} puta sporiji na nasumičnim i ${x(g.hash_count, g.stamped)} puta na mreži. Za 100 tačaka su odnosi ${x(h.hash_count, h.stamped)} i ${x(k.hash_count, k.stamped)}.</li>
        <li><b>Zašto ne uređivanje:</b> za 500 tačaka je ${x(r.sorted, r.stamped)} i ${x(g.sorted, g.stamped)} puta sporije, a prema HashMap-u je ${r.sorted < r.hash_count && g.sorted < g.hash_count ? "u oba rasporeda brže" : "čas brže, čas sporije"}: ${t(r.sorted)} prema ${t(r.hash_count)}, i ${t(g.sorted)} prema ${t(g.hash_count)}. Ako ne želiš da pišeš tabelu, ovo je dobar izbor.</li>
        <li><b>Zašto ne sve trojke:</b> za 500 tačaka ${t(r.triples)}, dakle ${x(r.triples, r.stamped)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.</li></ul>`;
      },
      article: [
        ["Šta se pamti o jednom vrhu", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>grupa se nađe</th><th>između dva vrha</th></tr></thead><tbody>
          <tr><td>sve trojke</td><td>ništa</td><td>poređenjem svakog para</td><td>ništa</td></tr>
          <tr><td>uređivanje</td><td>sva rastojanja</td><td>jer su jednaka susedna</td><td>niz se isprazni</td></tr>
          <tr><td>HashMap</td><td>broj po rastojanju</td><td>po ključu</td><td>mapa se isprazni</td></tr>
          <tr><td>tabela sa pečatom</td><td>broj po rastojanju i vrh</td><td>po ključu</td><td>ništa</td></tr></tbody></table>`],
        ["Isto zapažanje van geometrije", `
          <p>„Koliko parova ima isti ključ“ se javlja i bez tačaka. Pre nego što se spisak uporedi sam sa sobom u potrazi za duplikatima, zbir m(m − 1)/2 po ključu kaže koliko će poređenja biti. Jedan ključ sa 100.000 zapisa daje pet milijardi parova. To se vidi iz brojača, bez pravljenja ijednog para.</p>`],
        ["Pečat kao opšti potez", `
          <p>Kad se ista pomoćna tabela koristi mnogo puta, a svaki put se popuni samo mali deo, brisanje ume da košta više od posla. Pečat ga svodi na jedno povećanje broja. Isto se radi sa nizom „posećeno“ kad se graf obilazi iz svakog čvora. Uslov je da se brojevi pečata ne ponove dok u tabeli još ima starih upisa.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svako rastojanje jednom.</b> Rastojanje od A do B je isto kao od B do A, pa je dovoljno računati pola. Tada mora da postoji poseban brojač za svaki vrh istovremeno, dakle O(n²) memorije, a štedi se samo jedno kratko računanje.</li>
          <li><b>HashMap sa bržom heš funkcijom.</b> Ista mapa, samo sa jednim množenjem umesto SipHash-a. U probnom merenju je za 100 tačaka naviše bila oko dvaput sporija od izabranog, a brža od obične mape.</li>
          <li><b>Mapa za svaki vrh ispočetka.</b> Isto kao treće rešenje, ali se memorija zauzima n puta umesto jednom.</li></ul>`],
      ],
    },
  });
})();
