// Paint Fence: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const posts = (n) => `${n} ${plural(n, "stub", "stuba", "stubova")}`;
  const layouts = (n) => `${fmt(n)} ${plural(n, "raspored", "rasporeda", "rasporeda")}`;
  const choices = (k) => `${k} ${plural(k, "izbor", "izbora", "izbora")}`;
  /** „sve 3“, „svih 5“, a za jednu boju „ta jedna“. */
  const every = (k) => (k === 1 ? "ta jedna" : k < 5 ? `sve ${k}` : `svih ${k}`);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const NAMES = "ABCDEF", MAX_N = 9, MAX_K = 6;

  // ---------- račun ----------
  /** Za svaki stub: koliko rasporeda se završava istim parom, a koliko različitim. */
  function counts(n, k) {
    const out = [{ same: 0, differs: k }];
    while (out.length < n) { const { same, differs } = out.at(-1); out.push({ same: differs, differs: (same + differs) * (k - 1) }); }
    return out;
  }
  const total = (n, k) => { const { same, differs } = counts(n, k).at(-1); return same + differs; };
  const product = (a, b) => a.map(([x, y]) => [x * b[0][0] + y * b[1][0], x * b[0][1] + y * b[1][1]]);
  const third = (colors) => colors.findIndex((c, i) => i > 1 && c === colors[i - 1] && c === colors[i - 2]);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Ograda: stubovi su visoka polja, a boja je slovo. `colors[i] == null` je neobojen stub. */
  const PP = 66, fence = (key, y, n, colors, look, { x = (W - n * PP) / 2 + 8, h = 96, heads = true } = {}) => range(n).flatMap((i) => [
    ...(heads ? [label(`${key}h${i}`, x + i * PP + 25, y - 8, i + 1, { anchor: "middle", size: 12 })] : []),
    mark.cell(key + i, x + i * PP, y, 50, h, colors[i] == null ? "" : NAMES[colors[i]] ?? colors[i], { size: 22, state: colors[i] == null ? "ghost" : look(i) })]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve iste smeju, tri ne smeju", height: 290,
    lead: "Ograda ima <b>n</b> stubova, a na raspolaganju je <b>k</b> boja. Tri susedna stuba ne smeju da budu iste boje. Na koliko načina može da se oboji cela ograda?",
    frames({ n, k }) {
      const T = total(n, k), f = [], blank = Array(n).fill(null);
      f.push({ colors: blank, note: `boje: ${NAMES.slice(0, k).split("").join(", ")}`, say: `Ograda ima ${posts(n)}, a na raspolaganju ${k === 1 ? "je 1 boja" : k < 5 ? `su ${k} boje` : `je ${k} boja`}. Svaki stub mora da dobije tačno jednu boju. Boje su na slici slova.` });
      const pairs = range(n).map((i) => (i >> 1) % k);
      if (third(pairs) < 0) f.push({ colors: pairs, look: "found", note: "dozvoljeno", say: n > 1 ? "Ovo je dozvoljeno. Dva ista stuba jedan do drugog ne smetaju, i takvih parova sme da bude više." : "Jedan stub nema suseda, pa sme da bude bilo koje boje." });
      if (n > 2) f.push({ colors: range(n).map((i) => (i < 3 ? 0 : null)), look: "compare", note: "nije dozvoljeno: tri iste zaredom", say: `Ovo nije dozvoljeno, ma kako se obojio ostatak: prva tri stuba su iste boje.${k === 1 ? " A druge boje nema, pa ograda od tri stuba ne može da se oboji." : ""}` });
      if (n > 2 && k > 1) {
        f.push({ split: true, say: `Koliko izbora ima sledeći stub? Zavisi samo od <b>poslednja dva</b>. Ako su ista, njihova boja otpada i ostaje ${k - 1}. Ako su različita, slobodn${k < 5 ? "e su" : "o je"} ${every(k)}. Sve ispred ta dva stuba je nebitno.` });
        const naive = k * k * (k - 1) ** (n - 2);
        f.push({ naive, T, say: `Zamka: „prva dva stuba imaju po ${choices(k)}, a svaki sledeći po ${k - 1}“ daje ${fmt(naive)}. To je premalo, jer jedna boja otpada samo iza <b>istog</b> para. A „${k} za svaki stub“ daje ${fmt(k ** n)}, što je previše.` });
      }
      f.push({ colors: third(pairs) < 0 ? pairs : blank, look: "seen", done: true, answer: T, note: `odgovor: ${fmt(T)}`, say: `Odgovor je <b>${fmt(T)}</b>. Traži se samo broj načina, a ne i sami rasporedi.` });
      return f;
    },
    draw(f, { n, k }) {
      if (f.split) {
        const [L, R] = [110, 450];
        return [label("tl", L + 91, 40, "poslednja dva su ista", { anchor: "middle" }), ...fence("l", 60, 3, [0, 0, null], () => "compare", { x: L, heads: false }), label("lc", L + 91, 190, `sledeći: ${k - 1} od ${k}`, { anchor: "middle", size: 16 }),
          label("tr", R + 91, 40, "poslednja dva su različita", { anchor: "middle" }), ...fence("r", 60, 3, [0, 1, null], () => "active", { x: R, heads: false }), label("rc", R + 91, 190, `sledeći: ${every(k)}`, { anchor: "middle", size: 16 }),
          center("c", 246, "dalje od dva stuba ne mora da se gleda", 17)];
      }
      if (f.naive != null) {
        const box = (key, y, name, v, state) => [label(key + "n", 420, y + 28, name, { anchor: "end", size: 15 }), mark.cell(key, 440, y, 170, 44, fmt(v), { size: 19, state })];
        return [center("c", 40, "tri računa za istu ogradu", 17), ...box("a", 70, `svaki sledeći po ${k - 1}`, f.naive, "compare"), ...box("b", 134, "tačno", f.T, "found"), ...box("d", 198, `svaki stub po ${k}`, k ** n, "compare")];
      }
      return [...fence("p", 66, n, f.colors, (i) => (f.look === "compare" && i > 2 ? "idle" : f.look)), center("t", 220, f.note, f.done ? 22 : 18)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za n = 3 i k = 2 odgovor je 6. Svih rasporeda ima 2 · 2 · 2 = 8, a otpadaju dva, AAA i BBB. Za n = 7 i k = 2 je 42, a za n = 1 i k = 1 je 1.</p>
        <p>Uslov u originalu glasi: ne sme biti <b>tri ili više</b> uzastopnih stubova iste boje. Dovoljno je zabraniti tri, jer svaki duži niz istih u sebi ima i tri.</p>`],
      ["Ključno zapažanje", `
        <p>Rasporeda ima mnogo, ali se o svakom započetom mora znati samo jedno: da li su mu poslednja dva stuba ista. Od toga zavisi koliko izbora ima sledeći. Svi rasporedi sa istim odgovorom mogu da se broje zajedno, kao jedna gomila.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stubova je od 1 do 50, a boja od 1 do 100.000.</li>
        <li><b>Odgovor uvek staje u <code>i32</code>.</b> To ograničava dužinu više nego samo n: sa dve boje ograda ima najviše 43 stuba, sa tri 21, a sa četiri 16. Sa 100.000 boja odgovor staje samo za jedan stub.</li></ul>`],
      ["Posebni slučajevi", `
        <ul><li><b>Jedna boja:</b> za jedan ili dva stuba je odgovor 1, a za tri i više 0.</li>
        <li><b>Dva stuba:</b> nijedna zabrana još ne važi, pa je odgovor k · k.</li></ul>`],
      ["Po čemu se razlikuje od farbanja kuća", `
        <p>U zadatku <a href="../leetcode_0256_paint_house/index.html">Paint House</a> susedi ne smeju da budu isti, svaka boja ima svoju cenu, i traži se najmanji zbir. Zato se tamo pamti po jedan broj za svaku boju. Ovde su sve boje ravnopravne: nije važno <b>koja</b> je poslednja, nego samo da li se ponovila. Zato su dovoljna dva broja, i za dve boje i za hiljadu.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const SHOWN = 11;
  /** Prvih `limit` događaja rekurzije: ispravna ograda, ili odbijena treća ista. */
  function walk(n, k, limit) {
    const out = [];
    const go = (colors) => {
      if (out.length >= limit) return;
      if (colors.length === n) { out.push({ colors }); return; }
      for (let c = 0; c < k && out.length < limit; c++) {
        const next = [...colors, c];
        if (third(next) >= 0) out.push({ colors: next, bad: true }); else go(next);
      }
    };
    go([]);
    return out;
  }
  const lastLayout = (n, k) => range(n).reduce((a) => [...a, third([...a, k - 1]) < 0 ? k - 1 : k - 2], []);
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force", "Recursion"], title: "Svaki dozvoljen raspored, jedan po jedan", height: 270,
    time: "O(kⁿ)", space: "O(n)",
    lead: "Rekurzija boji stub po stub. Svaka boja se proba, osim one koja bi bila treća zaredom, a svaka završena ograda se broji kao jedan način.",
    pro: "Pravilo zadatka prepisano u kod; dobra za proveru ostalih rešenja", con: "Broji jedan po jedan, pa posla ima bar koliko i sam odgovor",
    why: [["Prednost", "Lako se menja i za čudnija pravila, kad obrazac nije odmah vidljiv."], ["Mana", "Odgovor sme da bude i dve milijarde, a toliko se ne nabraja."]],
    frames({ n, k }) {
      const T = total(n, k), events = walk(n, k, 200), all = events.length < 200 && events.length <= SHOWN + 1, f = [];
      let count = 0, told = false;
      f.push({ count, colors: [], hl: ["paint(n, -1, -1, k)"], say: "Ispred prvog stuba nema ničega. Umesto dve prethodne boje se šalje −1. Ta boja ne postoji, pa prva dva stuba ne mogu da budu odbijena." });
      for (const e of all ? events : events.slice(0, SHOWN)) {
        const at = e.colors.length, name = NAMES[e.colors.at(-1)];
        if (e.bad) f.push({ count, ...e, hl: [".filter(|&color| !(color == a && color == b))"], say: `${at}. stub kao ${name} bi bio treći ${name} zaredom, pa se ta boja preskače${told ? "." : n > at ? `. Sa njom otpadaju i svi nastavci, a da nijedan nije ni započet.` : "."}` }), told = true;
        else { count++; f.push({ count, ...e, hl: ["return 1;"], say: `${count === 1 ? "Rekurzija ide do kraja ograde. " : ""}Raspored ${e.colors.map((c) => NAMES[c]).join(" ")} je cele dužine, i to je ${count}. način.` }); }
      }
      if (!all) {
        const last = lastLayout(n, k), left = T - 1 - count;
        f.push({ count: T, colors: last, hl: ["return 1;"], say: `${plural(left, "Preskočen je", "Preskočena su", "Preskočeno je")} još ${layouts(left)}, jer se svaki završi isto: ograda stigne do kraja i vrati jedinicu. Poslednji je ${last.map((c) => NAMES[c]).join(" ")}.` });
      }
      f.push({ count: T, colors: T ? lastLayout(n, k) : Array(Math.min(n, 2)).fill(0), done: true, answer: T, hl: [".sum()"], say: T ? `Sve jedinice zajedno daju <b>${fmt(T)}</b>. Ceo odgovor je, dakle, sabran jedan po jedan.` : "Nijedan raspored nije stigao do kraja ograde, pa je odgovor <b>0</b>." });
      return f;
    },
    draw(f, { n }) {
      const colors = range(n).map((i) => f.colors[i] ?? null), last = f.colors.length - 1;
      return [...fence("p", 50, n, colors, (i) => (f.done ? "seen" : f.bad ? (i > last - 3 ? "compare" : "idle") : "found")),
        center("t", 194, f.done ? `ukupno: ${fmt(f.count)}` : f.bad ? "tri iste zaredom" : f.colors.length ? "ispravan raspored" : "nijedan stub nije obojen", 17),
        label("c", W / 2, 236, `načina do sada: ${fmt(f.count)}`, { anchor: "middle", size: 15 })];
    },
    article: [
      ["Ideja", `
        <p>Funkcija ${code("paint")} dobije koliko stubova je ostalo i koje su boje poslednja dva. Za sledeći stub proba sve boje osim zabranjene i sabere šta vrate nastavci. To je obična ${concept("rekurzija", "rekurzija")} po stubovima.</p>`],
      ["Zašto je tačno", `
        <p>Svaki dozvoljen raspored odgovara tačno jednom nizu izbora, pa se broji jednom. Tri iste se uhvate čim nastanu, kod trećeg stuba, i zato nijedan neispravan raspored ne stigne do kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(kⁿ):</b> bez zabrane bi rasporeda bilo tačno kⁿ. Zabrana ih malo proredi, ali rast ostaje eksponencijalan. Sa dve boje je za 20 stubova 21.892 rasporeda, za 25 već 242.786, a za 43 preko 1,4 milijarde. <b>Memorija, O(n)</b>, za dubinu rekurzije.</p>`],
      ["Šta se radi uzalud", `
        <p>Rasporedi AABA i BBCA se dalje ponašaju isto: poslednja dva stuba su različita i sledeći ima k izbora. Rekurzija ipak svaki od njih prati posebno, do kraja ograde. Sledeća dva rešenja ih broje zajedno.</p>
        <p>Pamćenje rezultata (${concept("memoizacija", "memoizacija")}) po trojci „koliko je ostalo, a, b“ bi pomoglo, ali bi stanja i dalje bilo oko n · k². Za 40.000 boja je to previše. Treba primetiti da same boje nisu bitne.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>.sum()</code> na kraju lanca zna da sabira <code>i32</code> iz povratnog tipa funkcije. Vidi ${concept("sum-i-product", "sum i product")}.</li>
        <li>Unutrašnja funkcija ne vidi <code>k</code> spoljašnje, pa ga dobija kao parametar.</li></ul>`],
    ],
  };

  // ---------- 2. dva broja ----------
  const CX = (i) => 126 + i * 69, CW = 62, fit = (t) => Math.min(17, Math.floor((CW - 4) / (String(t).length * 0.6) * 2) / 2);
  const two = {
    id: "dva_broja", tab: "2. Dva broja", name: "Dva broja", file: "two_counters", technique: ["State machine DP"], title: "Dve gomile rasporeda umesto svih", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Svi rasporedi se dele u dve gomile: oni kojima su poslednja dva stuba ista i oni kojima nisu. Za svaki sledeći stub se iz veličina te dve gomile dobiju nove.",
    pro: "Jedna kratka petlja; najbrže kad ograda ima između 5 i 20 stubova", con: "Svaki stub traži svoj korak, iako su svi koraci isti",
    why: [["Prednost", "Najkraći kod i najlakše se objašnjava, a prilagođava se i kad se pravilo menja od stuba do stuba."], ["Mana", "Kod najdužih ograda svaki korak čeka prethodni, i tu gubi od stepenovanja."]],
    frames({ n, k }) {
      const c = counts(n, k), f = [], STEP = "(same, differs) = (differs, (same + differs) * (k - 1));";
      f.push({ i: 0, s: true, d: true, hl: ["(mut same, mut differs) = (0, k);"], say: `Prvi stub nema prethodnog, pa ne može da bude isti kao on: <code>same</code> je 0. Svaka od mogućih boja, ukupno ${k}, ide u <code>differs</code>.` });
      for (let i = 1; i < n; i++) {
        const { same, differs } = c[i - 1], next = c[i];
        if (i < 3) {
          f.push({ i, s: true, calc: `same = ${fmt(differs)}`, from: ["d"], to: "s", hl: [STEP], say: i === 1 ? `Drugi stub iste boje kao prvi: na svaki od ${fmt(differs)} rasporeda dolazi tačno jedan izbor, ista boja. Zato je novo <code>same</code> baš staro <code>differs</code>.` : `Treći stub isti kao drugi sme samo ako drugi nije isti kao prvi. Zato se opet uzima samo <code>differs</code>, ${fmt(differs)}. ${same ? `Rasporedi iz <code>same</code>, njih ${fmt(same)}, ovde <b>ne smeju</b>: to bi bile tri iste.` : ""}` });
          f.push({ i, s: true, d: true, calc: `differs = (${fmt(same)} + ${fmt(differs)}) · ${k - 1} = ${fmt(next.differs)}`, from: ["s", "d"], to: "d", hl: [STEP], say: `Druga boja sme uvek, iza obe gomile, a uz svaku ${k === 2 ? "je 1 izbor" : `ima ${choices(k - 1)}`}: (${fmt(same)} + ${fmt(differs)}) · ${k - 1} = ${fmt(next.differs)}.${i === 1 ? " Čita se <b>staro</b> <code>same</code>, zato obe vrednosti nastaju u istoj naredbi." : ""}` });
        } else f.push({ i, s: true, d: true, calc: `same = ${fmt(differs)}, differs = (${fmt(same)} + ${fmt(differs)}) · ${k - 1} = ${fmt(next.differs)}`, from: ["s", "d"], to: "both", hl: [STEP], say: `${i + 1}. stub: boja sme da se ponovi iza ${fmt(differs)} rasporeda, a da se promeni iza svih ${fmt(same + differs)}, uz po ${choices(k - 1)}.` });
      }
      const { same, differs } = c[n - 1];
      f.push({ i: n - 1, s: true, d: true, done: true, answer: same + differs, calc: `${fmt(same)} + ${fmt(differs)} = ${fmt(same + differs)}`, hl: ["pub fn num_ways"], say: `Obe gomile su ispravne, pa je odgovor njihov zbir: ${fmt(same)} + ${fmt(differs)} = <b>${fmt(same + differs)}</b>. Koraka je bilo ${n - 1}, a u memoriji su sve vreme samo dva broja.` });
      return f;
    },
    draw(f, { n, k }) {
      const c = counts(n, k), m = [], old = f.i - 1;
      m.push(label("rs", 114, 85, "same", { anchor: "end", size: 15 }), label("rd", 114, 145, "differs", { anchor: "end", size: 15 }));
      range(n).forEach((i) => {
        const cell = (row, y, v, ready) => {
          const target = i === f.i && !f.done && (f.to == null || f.to === "both" || f.to === row), source = i === old && f.from?.includes(row) && !f.done;
          m.push(mark.cell(row + i, CX(i), y, CW, 40, ready ? fmt(v) : "", { size: ready ? fit(fmt(v)) : 17, state: !ready ? "ghost" : f.done && i === n - 1 ? "found" : target ? "active" : source ? "compare" : i < old ? "dim" : "seen" }));
        };
        m.push(label("h" + i, CX(i) + CW / 2, 48, `stub ${i + 1}`, { anchor: "middle", size: 13 }));
        cell("s", 60, c[i].same, i < f.i || (i === f.i && f.s));
        cell("d", 120, c[i].differs, i < f.i || (i === f.i && f.d));
      });
      m.push(center("t", 214, f.calc ?? `same = 0, differs = ${k}`, 17));
      m.push(label("e1", W / 2, 256, "same: poslednja dva stuba su ista, na primer … B A A", { anchor: "middle" }), label("e2", W / 2, 282, "differs: poslednja dva stuba su različita, na primer … A A B", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("dp-sa-stanjima", "DP sa stanjima")}: raspored je u jednom od dva stanja, „ponovljeno“ ili „promenjeno“. Iz ponovljenog se sme samo u promenjeno. Iz promenjenog se sme u oba. Za svako stanje se pamti koliko rasporeda je u njemu, i to je ceo zapis o prošlosti.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: <code>same</code> i <code>differs</code> su tačni brojevi ispravnih ograda do tog stuba. Svaka ograda sa stubom više nastaje od tačno jedne kraće, kad joj se skine poslednji stub.</p>
        <ul><li>Ako je poslednji isti kao pretposlednji, kraća mora da bude iz <code>differs</code>, i nastavak je jedan.</li>
        <li>Ako nije, kraća je bilo koja, a nastavaka je k − 1.</li></ul>`],
      ["Isto to sa ukupnim brojevima", `
        <p>Pošto je <code>same</code> uvek jednako prethodnom <code>differs</code>, a ono je (k − 1) puta pretprošli zbir, dobija se pravilo samo za ukupne brojeve:</p>
        <pre>načini(n) = (k − 1) · (načini(n − 1) + načini(n − 2))</pre>
        <p>Može i da se pročita sa slike: poslednja grupa istih stubova ima jedan ili dva stuba, i boju različitu od one ispred. Za k = 2 je množilac jedan, pa su to udvojeni ${concept("fibonacijevi-brojevi", "Fibonačijevi brojevi")}: 2, 4, 6, 10, 16, 26, 42. Zadatak <a href="../leetcode_0070_climbing_stairs/index.html">Climbing Stairs</a> ima isto pravilo, samo kreće od drugih brojeva.</p>`],
      ["Zamka: redosled upisa", `
        <p>Dve odvojene naredbe bi bile greška. Čim se <code>same</code> promeni, <code>differs</code> bi se računao iz nove vrednosti. Za k = 2 i drugi stub bi to dalo (2 + 2) · 1 = 4 umesto (0 + 2) · 1 = 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> po jedno sabiranje i množenje za svaki stub posle prvog. <b>Memorija, O(1).</b> Broj boja ne utiče na posao, jer se pojavljuje samo kao činilac.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Petlja <code>for _ in 1..n</code> se za jedan stub ne izvrši nijednom, pa poseban slučaj ne treba.</li>
        <li>Prekoračenja nema. Oba broja su u svakom koraku deo broja ograda te dužine, a on za k ≥ 2 raste, pa nikad nije veći od konačnog odgovora, koji po uslovu staje u <code>i32</code>.</li></ul>`],
    ],
  };

  // ---------- 3. stepen matrice ----------
  const matrix = {
    id: "matrica", tab: "3. Stepen matrice", name: "Stepenovanje matrice", file: "matrix_power", best: true, technique: ["Matrix exponentiation", "Fast exponentiation"], title: "Mnogo jednakih koraka u nekoliko množenja", height: 350,
    time: "O(log n)", space: "O(1)",
    lead: "Svaki stub menja dva broja na isti način, pa je korak množenje jednom matricom. Od matrice za p koraka se jednim množenjem dobija matrica za 2p koraka.",
    pro: "Najbolja složenost, i najbrže za najduže ograde", con: "Za kraće ograde je sporije od obične petlje, i teže se objašnjava",
    why: [["Zašto je izabrano", "Najbolja složenost u najgorem slučaju, i najmanje vreme za najdužu dozvoljenu ogradu."], ["Kada ne", "Kad je ograda kratka, ili kad se pravilo menja od stuba do stuba."]],
    frames({ n, k }) {
      const f = [], T = total(n, k), steps = n - 1, step = [[0, 1], [k - 1, k - 1]];
      const SQ = "power = product(power, power);", MUL = "power = product(power, step);";
      if (n === 1) {
        f.push({ one: true, hl: ["if n == 1 {"], say: "Ograda ima samo jedan stub, pa nema nijednog koraka i nema šta da se stepenuje." });
        f.push({ one: true, done: true, answer: k, hl: ["return k;"], say: `Taj stub sme da bude bilo koje boje. Odgovor je <b>${k}</b>.` });
        return f;
      }
      const bits = steps.toString(2);
      f.push({ bits, at: -1, p: step, made: 1, first: true, hl: ["let step = [[0, 1], [k - 1, k - 1]];"], say: `Jedan stub više je uvek isti račun, i staje u matricu. Gornji red kaže od čega nastaje novo <code>same</code>: 0 · same + 1 · differs. Donji kaže novo <code>differs</code>: ${k - 1} · same + ${k - 1} · differs.` });
      f.push({ bits, at: 0, p: step, made: 1, hl: ["let mut power = step;"], say: `Posle prvog stuba ${plural(steps, "ostaje", "ostaju", "ostaje")} ${steps} ${plural(steps, "korak", "koraka", "koraka")}, binarno ${bits}. Prvi bit je uvek 1, i to je sama matrica koraka.${steps > 1 ? " Svaki sledeći bit udvostruči broj koraka, a jedinica doda još jedan." : " Više bitova nema."}` });
      let p = step, made = 1;
      [...bits].slice(1).forEach((b, j) => {
        const sq = product(p, p);
        f.push({ bits, at: j + 1, a: p, b: p, p: sq, made: made * 2, was: made, hl: [SQ], say: `Matrica za ${made} ${plural(made, "korak", "koraka", "koraka")} se pomnoži sama sa sobom, pa važi za ${made * 2}.${j === 0 ? ` Donje desno polje je red puta kolona: ${fmt(p[1][0])} · ${fmt(p[0][1])} + ${fmt(p[1][1])} · ${fmt(p[1][1])} = ${fmt(sq[1][1])}.` : ""}${b === "0" ? " Bit je 0, pa se ništa ne dodaje." : ""}` });
        p = sq; made *= 2;
        if (b === "1") {
          const q = product(p, step);
          f.push({ bits, at: j + 1, a: p, b: step, p: q, made: made + 1, was: made, add: true, hl: [MUL], say: `Bit je 1, pa sledi još jedan običan korak: množenje polaznom matricom. Sada je to ${made + 1} ${plural(made + 1, "korak", "koraka", "koraka")}.` });
          p = q; made++;
        }
      });
      f.push({ bits, at: bits.length, p, made, done: true, answer: T, hl: ["k * (power[0][1] + power[1][1])"], say: `Prvi stub daje <code>same</code> = 0 i <code>differs</code> = ${k}. Zato prva kolona otpada, a druga se množi sa ${k}: ${k} · (${fmt(p[0][1])} + ${fmt(p[1][1])}) = <b>${fmt(T)}</b>.` });
      return f;
    },
    draw(f, { n, k }) {
      if (f.one) return [...fence("p", 90, 1, [f.done ? 0 : null], () => "found"), center("t", 240, f.done ? `odgovor: ${k}` : "jedan stub, nula koraka")];
      const m = [label("bl", W / 2, 28, `broj koraka: ${n - 1}, po bitovima`, { anchor: "middle", size: 13 })], bw = 46, x0 = (W - f.bits.length * bw + 6) / 2;
      [...f.bits].forEach((b, i) => m.push(mark.cell("b" + i, x0 + i * bw, 38, 40, 36, b, { size: 18, state: i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
      const w = 86, grid = (key, x, name, M, look) => [label(key + "t", x + w + 2, 126, name, { anchor: "middle" }), ...M.flatMap((r, i) => r.map((v, j) => mark.cell(`${key}${i}${j}`, x + j * (w + 4), 140 + i * 50, w, 46, fmt(v), { size: Math.min(18, Math.floor((w - 6) / (fmt(v).length * 0.6))), state: look(i, j) })))];
      const word = (v) => `${v} ${plural(v, "korak", "koraka", "koraka")}`;
      if (f.a) {
        m.push(...grid("a", 40, word(f.was), f.a, (i) => (i === 1 ? "compare" : "idle")), mark.text("x", 245, 194, "·", { anchor: "middle", size: 26 }), ...grid("s", 270, f.add ? "1 korak" : word(f.was), f.b, (i, j) => (j === 1 ? "compare" : "idle")), mark.text("e", 477, 194, "=", { anchor: "middle", size: 24 }), ...grid("p", 505, word(f.made), f.p, (i, j) => (i === 1 && j === 1 ? "active" : "seen")));
        m.push(center("t", 296, f.add ? `još jedan korak: ${f.was} + 1 = ${f.made}` : `dvostruko koraka: ${f.was} + ${f.was} = ${f.made}`, 17), label("u", W / 2, 326, "istaknut red puta istaknuta kolona daje istaknuto polje", { anchor: "middle" }));
        return m;
      }
      const x = (W - 2 * w - 4) / 2;
      m.push(...grid("p", x, f.first ? "od starog: same, differs" : `matrica za ${word(f.made)}`, f.p, (i, j) => (f.done ? (j ? "found" : "dim") : "active")));
      m.push(label("r0", x - 14, 168, "novo same", { anchor: "end" }), label("r1", x - 14, 218, "novo differs", { anchor: "end" }));
      m.push(center("t", 296, f.done ? `${k} · (${fmt(f.p[0][1])} + ${fmt(f.p[1][1])}) = ${fmt(f.answer)}` : f.first ? "ovo je jedan korak, isti za svaki stub" : "polazi se od jednog koraka", 17));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje isti račun ponavlja n − 1 put. Kad je svaki korak množenje istom matricom M, svi zajedno su množenje njenim stepenom. A stepen se računa kvadriranjem, kao kod ${concept("brzo-stepenovanje", "brzog stepenovanja")}: M, M², M⁴… Opšti postupak je na stranici ${concept("stepenovanje-matrice", "Stepenovanje matrice")}.</p>`],
      ["Kako se čita matrica", `
        <p>Redovi su novi brojevi, a kolone stari:</p>
        <pre>novo same    = 0 · same       + 1 · differs
novo differs = (k−1) · same   + (k−1) · differs</pre>
        <p>Nula gore levo je cela zabrana iz zadatka: iza dva ista ne sme još jedan isti. Kad bi smela tri, a ne četiri, stanja bi bila tri i matrica 3 × 3.</p>`],
      ["Zašto je tačno", `
        <p>Množenje matrica sme da se grupiše po volji, pa je p koraka i još p koraka isto što i jedna matrica za 2p. Posle svakog kruga <code>power</code> važi za onoliko koraka koliko kažu pročitani bitovi. Za pet koraka, 101: najpre 1, pa 2, pa 4 i odmah 5.</p>`],
      ["Prekoračenje", `
        <p>Kod stepenovanja se često izračuna jedan kvadrat previše, i on ne stane u tip. Ovde se bitovi čitaju od najvišeg, pa nijedna matrica ne važi za više koraka nego što treba. Njena polja broje ograde te dužine ili kraće, i zato nisu veća od konačnog odgovora. Test to proverava sa uključenom kontrolom prekoračenja, za sve dužine i za boje sve do granice tipa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> jedan ili dva proizvoda po bitu. Za najdužu ogradu sa dve boje, 43 stuba, koraka je 42 = 101010, dakle pet kvadriranja i još dva množenja. <b>Memorija, O(1):</b> dve matrice od po četiri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>a.map(|[x, y]| …)</code> nad nizom stalne dužine pravi nov niz iste dužine, bez zauzimanja memorije, a ${concept("sabloni-isecaka", "šablon")} <code>[x, y]</code> odmah imenuje polja reda.</li>
        <li><code>ilog2()</code> je položaj najvišeg bita, i za nulu prekida program. Zato se n = 1 odvaja na početku. Vidi ${concept("leading-zeros-i-ilog2", "leading_zeros i ilog2")}.</li>
        <li><code>type Matrix</code> unutar funkcije važi samo u njoj, pa se rešenje kopira u jednom komadu.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 276, title: "Paint Fence", difficulty: "Srednje", url: "https://leetcode.com/problems/paint-fence/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: prebrojavanje rasporeda uz zabranu tri iste zaredom; programima trebaju sami rasporedi ili najjeftiniji među njima, a za najjeftiniji postoji kartica najjeftiniji-put",
      summary: "Na koliko načina se ograda od n stubova boji sa k boja, kad tri susedna ne smeju biti ista.",
      topics: ["Dynamic programming", "Math"],
      techniques: ["Brute force", "Counting", "Fast exponentiation", "Matrix exponentiation", "Recursion", "State machine DP"],
      structures: ["Matrix"],
      rust: ["Bit shifts", "leading_zeros and ilog2", "rev", "Slice patterns", "sum and product"],
    },
    input: {
      fields: [{ id: "n", label: "stubova", size: 6 }, { id: "k", label: "boja", size: 6 }],
      presets: [
        { label: "Šest stubova, tri boje", values: { n: "6", k: "3" } },
        { label: "LeetCode 1", values: { n: "3", k: "2" } },
        { label: "LeetCode 2: jedan stub", values: { n: "1", k: "1" } },
        { label: "LeetCode 3", values: { n: "7", k: "2" } },
        { label: "Jedna boja, tri stuba", values: { n: "3", k: "1" } },
        { label: "Dva stuba: bez zabrane", values: { n: "2", k: "4" } },
      ],
      parse(q) {
        const read = (s, name, max) => {
          if (!/^\d+$/.test(s.trim()) || +s < 1 || +s > max) throw new Error(`${name}: za prikaz treba ceo broj od 1 do ${max}.`);
          return Number(s);
        };
        return { n: read(q.n, "stubova", MAX_N), k: read(q.k, "boja", MAX_K) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N), k: 1 + Math.floor(rnd() * MAX_K) }),
      /** Nezavisno od scena: po broju parova istih suseda. Ako ih je p, grupa je n − p, i bira se koje su dvostruke. */
      valid({ n, k }, ans) {
        let sum = 0;
        for (let p = 0; 2 * p <= n; p++) {
          const groups = n - p;
          let choose = 1;
          for (let i = 1; i <= p; i++) choose = (choose * (groups - i + 1)) / i;
          sum += Math.round(choose) * k * (k - 1) ** (groups - 1);
        }
        return ans === sum;
      },
    },
    scenes: [task, brute, two, matrix],
    compare: {
      nLabel: "broj stubova", race: [5, 10, 15, 20],
      layouts: [["mixed", "svaki poziv drugo n"], ["same", "uvek isto n"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Boje su dve, jer samo sa njima odgovor staje u <code>i32</code> i za dugačke ograde. U prvom rasporedu je n u svakom pozivu nasumično, od 4n / 5 do n, a u drugom uvek isto. Gruba sila iznad 25 stubova nije merena.",
      verdictTitle: "Izabrano: stepenovanje matrice",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 100 ? `${num(Math.round(v * 10) / 10)} ns` : v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const top = at("mixed", 43), same = at("same", 43), b = at("mixed", 25), kinds = { mixed: "svaki put drugo n", same: "uvek isto n" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.two_counters < r.matrix_power * 0.97).map((r) => `${kinds[l]}, ${r.n}: ${t(r.two_counters)} prema ${t(r.matrix_power)}`));
        return `<p>Najbolja složenost, O(log n). Za najdužu ogradu koja uopšte može da se zada sa dve boje, 43 stuba, treba mu ${t(top.matrix_power)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za 25 stubova traje ${t(b.brute_force)}, prema ${t(b.matrix_power)}. Svaki novi stub je produži oko 1,6 puta, i to sa samo dve boje.</li>
        <li><b>Zašto ne dva broja:</b> za 43 stuba ${t(top.two_counters)}, dakle ${x(top.two_counters, top.matrix_power)} puta duže, a kad je n uvek isto ${x(same.two_counters, same.matrix_power)} puta. Petlja ima 42 koraka i svaki čeka prethodni, a matrica sedam množenja.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `od dva broja, na kraćim ogradama: ${loses.join("; ")}.` : "u ovom merenju nigde."} Razlika je nekoliko nanosekundi, ali nije beznačajno koga pogađa: sa tri i više boja odgovor staje u <code>i32</code> najviše do 21 stuba, pa su takve ograde uvek kraće.</li>
        <li><b>Za svakodnevni kod</b> su dva broja razuman izbor: kraća su, a i u najgorem slučaju traju ${t(Math.max(top.two_counters, same.two_counters))}.</li></ul>`;
      },
      article: [
        ["Šta se zna o prošlosti", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>posao za 43 stuba</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>poslednje dve boje, za svaki raspored posebno</td><td>1.402.817.466 rasporeda</td></tr>
          <tr><td>dva broja</td><td>veličine dve gomile</td><td>42 koraka</td></tr>
          <tr><td>stepen matrice</td><td>šta p koraka uradi sa te dve gomile</td><td>7 množenja matrica</td></tr></tbody></table>`],
        ["Zašto je ovde izbor drugačiji nego kod stepenica", `
          <p>U zadatku <a href="../leetcode_0070_climbing_stairs/index.html">Climbing Stairs</a> su izabrane dve promenljive, iako i tamo postoji stepen matrice. Tamo je korak samo jedno sabiranje, i za najveće n su oba rešenja jednako brza, pa je odlučila jednostavnost. Ovde korak ima i množenje, a rezultat svakog ulazi u sledeći. Lanac je zato duži, i na 43 stuba se razlika jasno vidi.</p>`],
        ["Kad bi n smelo da bude ogromno", `
          <p>Granica od 50 stubova postoji samo zato što bi odgovor izašao iz tipa. Zadaci koji puštaju n do milijarde traže ostatak, obično pri deljenju sa 1.000.000.007. Tada petlja ima milijardu koraka, a matrica oko trideset kvadriranja. Jedina izmena je da se svaki proizvod računa u 64 bita i odmah svede na ostatak.</p>`],
        ["Kad se pravilo promeni", `
          <ul><li><b>Najviše m istih zaredom:</b> m brojeva, po jedan za svaku dužinu poslednje grupe. Matrica je m × m.</li>
          <li><b>Kružna ograda:</b> poslednji stub je sused prvom, pa mora da se pamti i kako je ograda počela.</li>
          <li><b>Boje sa cenama:</b> boje više nisu ravnopravne, i treba po jedan broj za svaku. To je <a href="../leetcode_0265_paint_house_2/index.html">Paint House II</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pravilo sa ukupnim brojevima,</b> (k − 1) · (prethodni + pretprošli). To su ista dva broja, samo drugačije zapisana. Izmereno je, i u većini slučajeva je vreme skoro isto.</li>
          <li><b>Matrica svedena na dva broja.</b> Svaki stepen je oblika x · M + y · I, pa je dovoljno pamtiti x i y. Izmereno je, i u ovom opsegu ne donosi osetno ubrzanje, a traži izvođenje formula.</li>
          <li><b>Tabela za sve dužine.</b> Čuva brojeve koji se više ne čitaju.</li>
          <li><b>Zbir kombinacija.</b> Ako je p parova istih suseda, grupa je n − p, i bira se koje su dvostruke. Sabere se po svim p. Služi kao nezavisna provera na ovoj stranici.</li></ul>`],
      ],
    },
  });
})();
