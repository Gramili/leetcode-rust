// Integer Replacement: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const dots = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ".");
  const steps = (k) => `${k} ${plural(k, "korak", "koraka", "koraka")}`;
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));
  const MAX_N = 2147483647;

  // ---------- račun ----------
  // Broj uvećan za jedan prelazi 32 bita, pa se ovde deli običnim deljenjem, a ne pomeranjem bitova.
  const half = (v) => Math.floor(v / 2);
  /** Brojevi na putu do 1; odd(v) bira ±1 za neparan. */
  const walk = (n, odd) => { const p = [n]; while (n !== 1) { n = n % 2 ? n + odd(n) : n / 2; p.push(n); } return p; };
  const best = (n) => walk(n, (v) => (v === 3 || v % 4 === 1 ? -1 : 1));
  const down = (n) => walk(n, () => -1);
  const cost = (n) => best(n).length - 1;
  /** Nezavisno od pohlepnog izbora: cena za prefiks zapisa i za broj posle njega. */
  const pairCost = (n) => { let lo = 0, hi = 1; for (const b of n.toString(2).slice(1)) [lo, hi] = b === "0" ? [1 + lo, 2 + Math.min(lo, hi)] : [2 + Math.min(lo, hi), 1 + hi]; return lo; };
  const op = (a, b) => (b === a - 1 ? "−1" : b === a + 1 ? "+1" : "÷2");

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  /** Put kao red kutija; ispod svake je korak kojim se iz nje izlazi. Predug put gubi sredinu. */
  const trail = (key, values, y, look, most = 24) => {
    const w = Math.max(38, String(Math.max(...values)).length * 8.4 + 8), step = w + 8, per = Math.floor(728 / step);
    const all = values.map((v, i) => ({ v, i })), items = all.length <= most ? all : [...all.slice(0, most - 9), null, ...all.slice(-8)];
    return items.map((it, k) => {
      const x = 16 + (k % per) * step, top = y + Math.floor(k / per) * 58;
      if (!it) return mark.cell(key + "gap", x, top, w, 32, "…", { size: 14, state: "ghost" });
      return mark.cell(key + it.i, x, top, w, 32, it.v, { size: 14, state: look(it.i), sub: it.i + 1 < values.length ? op(it.v, values[it.i + 1]) : "" });
    });
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Paran se polovi, a neparan bira: gore ili dole", height: 350,
    lead: "Od broja n treba stići do 1. Paran broj se zameni svojom polovinom. Neparan se zameni jednim od suseda, <b>n + 1</b> ili <b>n − 1</b>. Koliko je najmanje koraka potrebno?",
    frames({ n }) {
      const d = down(n), b = best(n), odd = b.find((v) => v % 2 && v !== 1), f = [];
      f.push({ say: `Kreće se od ${n}. ${n === 1 ? "To je već cilj." : n % 2 ? "Broj je neparan, pa odmah postoji izbor." : `Broj je paran, pa izbora nema: sledeći je ${n / 2}.`}` });
      f.push({ pick: odd ?? 0, say: odd ? `Izbor postoji samo kod neparnog broja, na primer kod ${odd}: može ${odd - 1} ili ${odd + 1}. Oba su parna, pa se odmah zatim polovi. Zato su to putevi ka ${(odd - 1) / 2} i ka ${(odd + 1) / 2}.` : "Na ovom putu nema nijednog neparnog broja pre jedinice, pa nema nijednog izbora." });
      f.push({ d, say: `Ako se kod neparnog uvek ide naniže, put ima ${steps(d.length - 1)}.` });
      f.push({ d, b, say: d.length === b.length ? `Najkraći put ima isto toliko, ${b.length - 1}. Za ovaj broj uvek naniže nije pogrešno, ali za neke druge jeste.` : `Najkraći put ima ${steps(b.length - 1)}. Bar jednom ide <b>naviše</b>: broj poraste, ali posle toga može da se polovi više puta zaredom.` });
      f.push({ d, b, done: true, answer: b.length - 1, say: `Odgovor je <b>${b.length - 1}</b>. Pitanje je po čemu se kod svakog neparnog broja zna koji smer je dobar, i da li uopšte mora da se proba i drugi.` });
      return f;
    },
    draw(f, { n }) {
      if (f.pick != null) {
        if (!f.pick) return [center("t", 60, "1, 2, 4, 8, 16, … : samo polovljenje"), mark.cell("p0", W / 2 - 60, 90, 120, 40, n, { size: 16, state: "found" })];
        const v = f.pick, box = (k, x, y, t, state) => mark.cell(k, x, y, 120, 40, t, { size: 16, state }), go = (k, x1, y1, x2, y2) => mark.link(k, x1, y1, x2, y2, { arrow: true });
        return [center("t", 34, "jedini izbor je kod neparnog broja"), box("p0", 100, 130, v, "active"), box("p1", 320, 70, v - 1, "compare"), box("p2", 320, 190, v + 1, "compare"), box("p3", 540, 70, (v - 1) / 2, "idle"), box("p4", 540, 190, (v + 1) / 2, "idle"),
          go("g1", 222, 142, 316, 96), go("g2", 222, 158, 316, 204), go("g3", 442, 90, 536, 90), go("g4", 442, 210, 536, 210),
          label("a1", 270, 96, "−1", { anchor: "end" }), label("a2", 270, 214, "+1", { anchor: "end" }), label("a3", 490, 80, "÷2", { anchor: "middle" }), label("a4", 490, 200, "÷2", { anchor: "middle" })];
      }
      const m = [];
      if (!f.d) return [center("t", 60, "od n do 1, u što manje koraka"), mark.cell("d0", W / 2 - 60, 90, 120, 40, n, { size: 16, state: "active" })];
      m.push(label("dl", 16, 26, `uvek naniže, koraka: ${f.d.length - 1}`), ...trail("d", f.d, 38, () => (f.b && f.b.length < f.d.length ? "dim" : "idle"), 14));
      if (f.b) m.push(label("bl", 16, 196, `najkraći put, koraka: ${f.b.length - 1}`), ...trail("b", f.b, 208, (i) => (f.done ? "found" : f.b[i + 1] > f.b[i] ? "active" : "idle"), 14));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dat je ceo broj n, najmanje 1. U jednom koraku se paran broj prepolovi, a neparan uveća ili umanji za 1. Vrati najmanji broj koraka posle kog je broj jednak 1.</p>
        <pre>n = 8   ->  3    8 → 4 → 2 → 1
n = 7   ->  4    7 → 8 → 4 → 2 → 1
n = 4   ->  2    4 → 2 → 1</pre>`],
      ["Gde je izbor", `<p>Paran broj ga nema. Neparan ima dva suseda, i oba su parna, pa posle svakog obavezno sledi polovljenje. Od neparnog v se tako za dva koraka stiže u ${code("(v − 1) / 2")} ili u ${code("(v + 1) / 2")}, a to su dva uzastopna broja.</p>`],
      ["Zašto naviše ume da bude bolje", `<p>Broj 15 naniže ide 14, 7, i opet je neparan. Naviše je 16, i odatle se samo polovi: ukupno 5 koraka prema 6. U ${concept("binarni-zapis", "binarnom zapisu")} se vidi razlog: 15 je 1111, a jedinica više sve četiri jedinice pretvori u nule.</p>`],
      ["Zamka: najveći broj", `<p>n sme da bude 2.147.483.647, najveći ${code("i32")}. Taj broj je neparan, a najbolji korak je naviše, na 2.147.483.648, koji u ${code("i32")} ne staje. U razvojnoj verziji program tu stane, a u optimizovanoj broj postane negativan. Dva izlaza su: računati u ${code("u32")}, ili umesto ${code("(n + 1) / 2")} pisati ${code("n / 2 + 1")}. Za neparno n je to isto.</p>`],
      ["Zamka: broj 3", `<p>Tri je u binarnom zapisu 11, pa liči na sve brojeve kod kojih se isplati naviše. Ali 3 → 2 → 1 su dva koraka, a 3 → 4 → 2 → 1 tri. To je jedini izuzetak, i vidi se u početnom primeru.</p>`],
    ],
  };

  // ---------- mreža brojeva: na nivou j su samo n / 2^j i broj posle njega ----------
  const STEP = 104, CW = 76, COLS = 7, HI = 70, LO = 170;
  const levelOf = (n, j) => Math.floor(n / 2 ** j);
  /** Mesta do kojih se stiže, i koliko puta ih rekurzija bez pamćenja poseti. */
  function lattice(n) {
    const seen = new Map([["0:" + n, 1]]), levels = [[n]];
    for (let j = 0; levels[j].length; j++) {
      const next = [];
      for (const v of levels[j]) {
        if (v === 1) continue;
        for (const to of v % 2 ? [half(v), half(v) + 1] : [v / 2]) { const k = `${j + 1}:${to}`; if (!seen.has(k)) next.push(to); seen.set(k, (seen.get(k) ?? 0) + seen.get(`${j}:${v}`)); }
      }
      levels.push(next.sort((a, b) => a - b));
    }
    levels.pop();
    return { seen, levels };
  }
  const memoLattice = new Map();
  const latticeOf = (n) => { if (!memoLattice.has(n)) memoLattice.set(n, lattice(n)); return memoLattice.get(n); };
  /** look(v, nivo) daje stanje, a under(v, nivo) natpis ispod kutije; on je tekući put, spisak brojeva po nivoima. */
  function net(n, at, look, under, on = []) {
    const { levels } = latticeOf(n), top = Math.max(0, Math.min(at - 4, levels.length - COLS)), out = [], x = (j) => 16 + (j - top) * STEP;
    const y = (v, j) => (v === levelOf(n, j) ? LO : HI), size = String(n).length > 7 ? 12 : 15;
    for (let j = top; j < Math.min(levels.length, top + COLS); j++) for (const v of levels[j]) {
      out.push(mark.cell(`c${j}:${v}`, x(j), y(v, j), CW, 34, v, { size, state: look(v, j), sub: under(v, j) }));
      if (v === 1 || j + 1 >= Math.min(levels.length, top + COLS)) continue;
      for (const to of v % 2 ? [half(v), half(v) + 1] : [v / 2]) out.push(mark.link(`l${j}:${v}:${to}`, x(j) + CW + 2, y(v, j) + 17, x(j + 1) - 2, y(to, j + 1) + 17, { arrow: true, state: on[j] === v && on[j + 1] === to ? "active" : "idle" }));
    }
    if (levels.length > COLS) out.push(label("win", 744, 250, `polovljenja: ${top} do ${Math.min(levels.length, top + COLS) - 1}, od ukupno ${levels.length - 1}`, { anchor: "end" }));
    return out;
  }

  // ---------- 1. oba smera ----------
  const SHOWN = 34;
  const both = {
    id: "oba_smera", tab: "1. Oba smera", name: "Rekurzija, oba smera", file: "try_both", technique: ["Recursion", "Brute force"], title: "Kod neparnog probaj oba, pa uzmi kraći", height: 280,
    time: "O(n^0,69)", space: "O(log n)",
    lead: "Funkcija kaže koliko koraka treba od n. Za neparan broj zove samu sebe dvaput, za oba smera. Tačno je jer proba sve, ali <b>isti brojevi se rešavaju iznova</b>. Ispod broja piše koliko puta je do sada pozvan.",
    pro: "Direktan prepis pravila; tačnost ne traži nikakav dokaz", con: "Broj poziva raste skoro kao n, jer se isti ostaci računaju mnogo puta",
    why: [["Prednost", "Ništa ne pretpostavlja, pa služi i kao provera za ostala rešenja."], ["Mana", "Različitih brojeva je najviše dva po polovljenju, a poziva i preko šest miliona."]],
    frames({ n }) {
      const { seen } = latticeOf(n), total = [...seen.values()].reduce((a, b) => a + b, 0), f = [], told = {}, count = {}, path = [];
      let made = 0;
      const visit = (v, j) => {
        if (made >= SHOWN) return;
        made++; path[j] = v; path.length = j + 1;
        const k = `${j}:${v}`; count[k] = (count[k] ?? 0) + 1;
        const again = count[k] > 1 && v !== 1;
        f.push({ made, at: j, v, on: [...path], count: { ...count }, again, hl: v === 1 ? ["if n == 1 {"] : v % 2 ? ["let down = steps(n / 2);", "let up = steps(n / 2 + 1);"] : ["return 1 + steps(n / 2);"],
          say: v === 1 ? `Stiglo se do 1, odavde treba nula koraka.${never(told, "one", " Rezultat se vraća onome ko je pozvao.")}` : `${again ? `Opet ${v}, ${count[k]}. put. ${never(told, "again", "Odgovor je već jednom izračunat, ali <b>nije zapamćen</b>, pa se sve ispod njega računa ponovo. ")}` : ""}${v % 2 ? `${v} je neparan: prvo se pita za ${half(v)}, preko ${v - 1}, a kasnije i za ${half(v) + 1}, preko ${v + 1}.${never(told, "odd", " Svaki od ta dva puta košta dva koraka do tamo.")}` : `${v} je paran: jedan korak do ${v / 2}.`}` });
        if (v === 1) return;
        visit(half(v), j + 1);
        if (v % 2) visit(half(v) + 1, j + 1);
      };
      visit(n, 0);
      const full = Object.fromEntries(seen), kinds = new Set([...seen.keys()].map((k) => k.split(":")[1])).size;
      if (made < total) f.push({ made: total, at: 0, on: [], count: full, hl: ["2 + down.min(up)"], say: `Dalje je isto, pa se preskače na kraj. Poziva je ukupno ${dots(total)}, a prikazano ih je ${SHOWN}.` });
      f.push({ made: total, at: latticeOf(n).levels.length, on: [], count: full, done: true, answer: cost(n), hl: ["return 0;"], say: `Odgovor je <b>${cost(n)}</b>, a poziva je bilo ${dots(total)}. Različitih brojeva je samo ${kinds}.` });
      return f;
    },
    draw: (f, { n }) => [center("t", 34, `poziva: ${dots(f.made)}${f.done ? `, odgovor: ${f.answer}` : ""}`), ...net(n, f.at, (v, j) => (f.done ? (j === 0 ? "found" : "idle") : f.on[j] === v ? (j === f.at ? (f.again ? "compare" : "active") : "seen") : f.count[`${j}:${v}`] ? "idle" : "ghost"), (v, j) => (f.count[`${j}:${v}`] ? `${f.count[`${j}:${v}`]}×` : ""), f.on)],
    article: [
      ["Ideja", `<p>Pravilo zadatka se prepiše u ${concept("rekurzija", "rekurziju")}: od parnog broja 1 korak do polovine, a od neparnog manji od dva ishoda. Drugi izbor ne postoji, pa je ovo pretraga svih mogućih puteva.</p>`],
      ["Zašto je tačno, i zašto staje", `<p>Najkraći put od neparnog v mora da prođe kroz jednog suseda, a zatim kroz njegovu polovinu. Zato je cena 2 plus manja od dve cene. Oba naredna broja su manja od v čim je v bar 3: ${code("(v + 1) / 2 < v")}. Bez spajanja ±1 i polovljenja u jedan poziv to ne bi bilo očigledno, jer v + 1 je veće od v.</p>`],
      ["Koliko poziva", `<p>Od dva uzastopna broja jedan je neparan i pravi dva poziva, a drugi je paran i pravi jedan. U najgorem slučaju broj poziva zato raste kao Fibonačijevi brojevi: za svako polovljenje oko 1,618 puta. Polovljenja je log₂ n, pa je ukupno oko ${code("1,618^(log₂ n) = n^0,69")}.</p>
        <p>Najgori su brojevi sa naizmeničnim ciframa u binarnom zapisu. Za 1.431.655.765 (0101…01) poziva je 6.534.925. Za najveći dozvoljen broj, 2.147.483.647, samo 526, jer se tu kod gornjeg suseda dalje samo polovi. Oba broja proverava test.</p>`],
      ["Šta se ponavlja", `<p>Na slici su brojevi poređani po broju polovljenja. U svakoj koloni su najviše dva, ${code("⌊n / 2ʲ⌋")} i broj posle njega. Do njih vodi sve više puteva, a svaki put se računa ispočetka. To je znak da treba ${concept("memoizacija", "pamćenje")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n^0,69)</b> u najgorem slučaju. <b>Memorija, O(log n)</b> na stack-u: dubina je najviše 32 poziva, pa prepunjavanja nema.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("n / 2 + 1")} umesto ${code("(n + 1) / 2")}: za neparno n je isto, a međurezultat uvek staje u ${code("i32")}. Zato ovde ne treba širi tip.</li><li>${code("down.min(up)")} je metoda na celom broju, isto što i ${code("std::cmp::min(down, up)")}.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Sa pamćenjem", name: "Rekurzija sa pamćenjem", file: "memoized", technique: ["Memoization", "Recursion"], title: "Svaki broj se reši jednom, a ima ih malo", height: 280,
    time: "O(log n)", space: "O(log n)",
    lead: "Ista rekurzija, ali se svaki izračunat odgovor upiše u mapu. Pošto su posle svakog polovljenja moguća <b>samo dva broja</b>, od milijardi ostane najviše šezdesetak različitih pitanja. Ispod broja je njegov odgovor.",
    pro: "O(log n) bez ikakvog dokaza o tome koji je smer dobar", con: "Mapa za šezdesetak brojeva košta više od celog računa",
    why: [["Prednost", "Radi i kad se cene koraka promene, na primer kad +1 košta više od −1."], ["Mana", "Heširanje i zauzimanje memorije su skuplji od samog posla."]],
    frames({ n }) {
      const f = [], told = {}, known = {}, path = [];
      const shot = (o) => f.push({ known: { ...known }, on: [...path], ...o });
      const visit = (v, j) => {
        path[j] = v; path.length = j + 1;
        if (v === 1) { shot({ at: j, one: true, hl: ["if n == 1 {"], say: `Od 1 do 1 treba nula koraka.${never(told, "one", " To se ne upisuje u mapu, jer se zna i bez nje.")}` }); return 0; }
        if (known[v] != null) { shot({ at: j, hit: true, hl: ["return answer;"], say: `${v} je već u mapi: <b>${known[v]}</b>.${never(told, "hit", " Sve ispod njega se preskače. Prethodno rešenje bi ovde krenulo iznova.")}` }); return known[v]; }
        shot({ at: j, hl: v % 2 ? ["let down = steps(n / 2, known);", "let up = steps(n / 2 + 1, known);"] : ["1 + steps(n / 2, known)"], say: v % 2 ? `${v} nije u mapi, i neparan je: trebaju odgovori za ${half(v)} i ${half(v) + 1}.` : `${v} nije u mapi, i paran je: treba odgovor za ${v / 2}.` });
        const a = visit(half(v), j + 1), b = v % 2 ? visit(half(v) + 1, j + 1) : null;
        path.length = j + 1;
        known[v] = b == null ? a + 1 : 2 + Math.min(a, b);
        shot({ at: j, solved: true, hl: ["known.insert(n, answer);"], say: b == null ? `Za ${v}: 1 + ${a} = <b>${known[v]}</b>, i upisuje se.` : `Za ${v}: 2 + manji od ${a} i ${b} = <b>${known[v]}</b>.${a === b ? never(told, "same", " Oba smera su ovde jednako dobra.") : ""}` });
        return known[v];
      };
      const got = visit(n, 0);
      f.push({ known: { ...known }, on: [], at: 0, done: true, answer: got, hl: ["steps(n, &mut HashMap::new())"], say: `Odgovor je <b>${got}</b>. ${Object.keys(known).length ? `Brojeva u mapi je ${Object.keys(known).length}, i svaki je rešen tačno jednom.` : "Mapa je ostala prazna."}` });
      return f;
    },
    draw: (f, { n }) => [center("t", 34, `u mapi: ${Object.keys(f.known).length}${f.done ? `, odgovor: ${f.answer}` : ""}`), ...net(n, f.at, (v, j) => (f.on[j] === v ? (j === f.at ? (f.hit || f.solved || f.one ? "found" : "active") : "seen") : f.done && j === 0 ? "found" : f.known[v] != null ? "idle" : "ghost"), (v) => (v === 1 ? "= 0" : f.known[v] != null ? `= ${f.known[v]}` : ""), f.on)],
    article: [
      ["Ideja", `<p>Pre računanja se pogleda da li je broj već rešen. To je ${concept("memoizacija", "memoizacija")}: rekurzija ostaje ista, a ponovljena pitanja postaju čitanja iz mape.</p>`],
      ["Zašto je različitih brojeva tako malo", `<p>Posle prvog polovljenja su mogući ${code("⌊n / 2⌋")} i broj posle njega. Neka su posle j polovljenja mogući samo a i a + 1. Paran od njih daje svoju polovinu, a neparan dva broja oko svoje. Kad je a paran, to su ${code("a / 2")} i ${code("a / 2 + 1")}. Kad je neparan, isto su ${code("(a − 1) / 2")} i ${code("(a − 1) / 2 + 1")}. Opet samo dva uzastopna.</p><p>Polovljenja je najviše 31, dakle najviše 62 broja, umesto dve milijarde.</p>`],
      ["Mapa, a ne niz", `<p>Običan niz odgovora bi imao n mesta, a koristilo bi se šezdesetak. ${concept("hashmap", "HashMap")} čuva samo ono na šta se naiđe.</p>`],
      ["Još manje: dva broja umesto mape", `<p>Pošto su po koloni samo dva broja, dovoljno je pamtiti dve cene i ići zdesna nalevo, od 1 ka n. To je isto rešenje kao ${concept("dinamicko-programiranje", "dinamičko programiranje")}, bez mape i bez rekurzije. U projektu je kao ${code("two_values")}, služi kao provera u testovima, a izmereno je i u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(log n)</b> u proseku: najviše dva broja po polovljenju, a mapa odgovara za stalno vreme. <b>Memorija, O(log n)</b> za mapu i stack.</p>`],
      ["Detalji u Rustu", `<ul><li>Unutrašnja ${code("fn steps")} dobija ${code("&mut HashMap")}, pa svi pozivi dele istu mapu.</li><li>${code("if let Some(&answer) = known.get(&n)")} odmah kopira broj iz mape. Pozajmica se tu završi, pa ${code("insert")} kasnije nema smetnji.</li><li>${code("entry(n).or_insert_with(…)")} ovde ne može: zatvorenje bi moralo ponovo da pozajmi mapu koju ${code("entry")} već drži.</li></ul>`],
    ],
  };

  // ---------- 3. pohlepno ----------
  const bitRow = (key, text, y, look, right = 744, w = 21) => [...text].map((c, i) => mark.cell(key + (text.length - 1 - i), right - (text.length - i) * w, y, w - 2, 28, c, { size: 14, state: look(text.length - 1 - i, c) }));
  const greedy = {
    id: "pohlepno", tab: "3. Poslednja dva bita", name: "Pohlepno, po dva bita", file: "greedy", technique: ["Greedy"], title: "01 naniže, 11 naviše, a 3 je izuzetak", height: 370,
    time: "O(log n)", space: "O(1)",
    lead: "Kod neparnog broja se bira sused koji je <b>deljiv sa 4</b>, jer posle njega sigurno slede bar dva polovljenja. Vidi se iz poslednja dva bita: 01 znači naniže, 11 znači naviše. Jedino se 3 spušta na 2.",
    pro: "Jedan broj, bez pamćenja; jasno se vidi zašto je svaki korak dobar", con: "Prolazi kroz ceo put, a za izbor smera je potreban dokaz",
    why: [["Prednost", "Svaki neparan broj se reši gledanjem dva bita, bez probanja."], ["Mana", "Bez izuzetka za 3 greši, i to već za n = 3."]],
    frames({ n }) {
      const f = [], told = {}, path = [n]; let v = n;
      f.push({ v, path: [...path], hl: ["let mut n = n as u32;"], say: `Binarno: ${n.toString(2)}. Gledaju se samo poslednja dva bita. Račun ide u ${code("u32")}, da i najveći broj sme da se uveća.` });
      while (v !== 1) {
        if (v % 2 === 0) {
          const from = v; let z = 0; while (v % 2 === 0) { v /= 2; z++; path.push(v); }
          f.push({ v, path: [...path], hl: ["let zeros = n.trailing_zeros();", "n >>= zeros;"], say: `${from} se završava sa ${z === 1 ? "jednom nulom, pa se polovi jednom" : `${z} ${plural(z, "nulom", "nule", "nula")}, pa se polovi ${z} ${plural(z, "put", "puta", "puta")} zaredom`} i ostaje ${v}.${never(told, "shift", " U kodu je to jedno pomeranje bitova, a u broj koraka se dodaje broj nula.")}` });
        } else if (v === 3 || v % 4 === 1) {
          const from = v; v--; path.push(v);
          f.push({ v, path: [...path], hl: ["} else if n & 3 == 1 || n == 3 {", "n -= 1;"], say: from === 3 ? `Broj 3 se završava sa 11, ali je <b>izuzetak</b>. Naniže je 3 → 2 → 1, dva koraka. Naviše bi bilo 3 → 4 → 2 → 1, tri.` : `${from} se završava sa 01, pa se ide <b>naniže</b>: ${v} je deljiv sa 4.${never(told, "down", ` Gornji sused, ${from + 1}, deljiv je samo sa 2, pa bi posle jednog polovljenja opet bio neparan.`)}` });
        } else {
          const from = v; v++; path.push(v);
          f.push({ v, path: [...path], hl: ["n += 1;"], say: `${from} se završava sa 11, pa se ide <b>naviše</b>: ${v} je deljiv sa 4.${never(told, "up", " Jedinica više prenese se preko svih jedinica na kraju i pretvori ih u nule.")}${v > MAX_N ? " Ovaj broj više ne staje u i32." : ""}` });
        }
      }
      f.push({ v, path: [...path], done: true, answer: path.length - 1, hl: ["steps as i32"], say: `Stiglo se do 1. Odgovor je <b>${path.length - 1}</b>.` });
      return f;
    },
    draw(f) {
      const t = f.v.toString(2);
      return [label("bl", 16, 26, `trenutni broj: ${f.v}, binarno`), ...bitRow("b", t, 38, (i) => (f.done ? "found" : i < 2 ? "active" : "idle")), label("pl", 16, 100, `koraka: ${f.path.length - 1}`), ...trail("p", f.path, 112, (i) => (f.done ? "found" : i === f.path.length - 1 ? "active" : "seen"), 28)];
    },
    article: [
      ["Ideja", `<p>Kad se do cilja stiže polovljenjem, dobar je korak posle kog se polovi što duže. Od dva suseda neparnog broja tačno jedan je deljiv sa 4. On daje bar dva polovljenja, a drugi samo jedno. To je ${concept("pohlepni-izbor", "pohlepni izbor")}: uzme se ono što sada izgleda najbolje, i izbor se nikad ne menja.</p>`],
      ["Zašto nije očigledno", `<p>Pohlepan izbor gleda samo jedan korak unapred. Moguće bi bilo da drugi sused, iako odmah gori, kasnije vodi na bolji put. Da se to ne dešava, dokazano je u kartici ${code("Dokaz")}. Baš u broju 3 dokaz ne prolazi, i otud izuzetak.</p>`],
      ["Kako se čitaju dva bita", `<p>${code("n & 3")} ostavlja poslednja dva bita, dakle ostatak pri deljenju sa 4. Kod neparnog broja je to 1 ili 3. Ostatak 1 znači da je n − 1 deljiv sa 4, a ostatak 3 da je to n + 1.</p>`],
      ["Zamka: brojanje jedinica", `<p>Česta ideja je da se izabere sused sa manje jedinica u zapisu. Sve onda zavisi od izjednačenja. Ako se tada ide naniže, pravilo pogreši za 59 (111011): 58 i 60 imaju po četiri jedinice, a dobar je samo 60. Ako se ide naviše, pogreši za 3. Tačno je tek naviše, uz izuzetak za 3, a to je isto što i poslednja dva bita, samo sa više računa.</p>`],
      ["Složenost", `<p><b>Vreme, O(log n)</b>. Posle svakog koraka ±1 slede bar dva polovljenja, osim kod 3. Zato koraka ±1 ima najviše otprilike upola koliko polovljenja, a polovljenja je najviše 31. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} odjednom kaže koliko puta može da se polovi. Umesto jednog po jednog polovljenja ide jedno ${concept("pomeranje-bitova", "pomeranje")}.</li><li>${code("n as u32")} je ovde bezbedno, jer je n pozitivan. Najveća vrednost u petlji je 2<sup>31</sup>, i staje.</li><li>U Rustu ${code("&")} ima prednost nad ${code("==")}, pa ${code("n & 3 == 1")} radi bez zagrada. U C-u ne bi.</li></ul>`],
    ],
  };

  // ---------- 4. bez petlje ----------
  const signs = {
    id: "bez_petlje", tab: "4. Bez petlje", name: "Bez petlje, iz n i 3n", file: "signed_digits", best: true, technique: ["Binary representation"], title: "Svi koraci odjednom, iz razlike bitova n i 3n", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Pohlepni put zapisuje broj ciframa <b>1, 0 i −1</b>, tako da dve susedne nikad nisu obe različite od nule. Te cifre se dobiju bez petlje: stoje tamo gde se bitovi brojeva n i 3n razlikuju.",
    pro: "Uvek isti mali broj operacija, bez petlje i bez grananja koje zavisi od puta", con: "Iz koda se ne vidi zašto radi; bez objašnjenja je zagonetka",
    why: [["Zašto je izabrano", "Isti odgovor kao pohlepni put, sa stalnim brojem operacija, i u merenju najbrže za sve osim najmanjih brojeva."], ["Uslov", "Dokaz pohlepnog izbora i dalje je potreban: ovo je samo brži način da se njegov put prebroji."]],
    frames({ n }) {
      const triple = 3 * n, a = n.toString(2), b = triple.toString(2), bit = (t, i) => t[t.length - 1 - i] ?? "0";
      const digits = range(b.length - 1).map((i) => Number(bit(b, i + 1)) - Number(bit(a, i + 1)));
      const top = digits.length - 1, ones = digits.filter(Boolean).length - 1, exc = top >= 2 && digits[top - 2] === -1, f = [];
      const sum = digits.map((d, i) => (d ? `${d > 0 ? "+" : "−"} ${dots(2 ** i)}` : "")).filter(Boolean).reverse().join(" ").slice(2);
      const base = { a, b, digits };
      f.push({ ...base, stage: 1, hl: ["let n = n as u64;"], say: `Broj ${n} u binarnom zapisu.` });
      f.push({ ...base, stage: 2, hl: ["let changes = (n ^ (3 * n)) >> 1;"], say: `Ispod njega 3n = ${triple}. Zašto baš 3n: razlika ${code("3n − n")} je 2n, dakle sam broj pomeren za jedno mesto.` });
      f.push({ ...base, stage: 3, hl: ["let changes = (n ^ (3 * n)) >> 1;"], say: `Kolone u kojima se bitovi <b>razlikuju</b>. Ako je 1 samo dole, u 3n, cifra je +1, a ako je samo gore, u n, cifra je −1. Gde su isti, cifra je 0.` });
      f.push({ ...base, stage: 4, hl: ["let changes = (n ^ (3 * n)) >> 1;"], say: `Pomereno za jedno mesto udesno, to je zapis samog n: <b>${sum}</b>${digits.filter(Boolean).length > 1 ? ` = ${dots(n)}` : ""}. Cifra −1 znači da je put tu išao naviše, a +1 da je išao naniže.` });
      f.push({ ...base, stage: 5, top, hl: ["let halvings = changes.ilog2();"], say: `Najviša cifra je na mestu ${top}, pa je polovljenja <b>${top}</b>.` });
      f.push({ ...base, stage: 6, top, ones, hl: ["let ones = changes.count_ones() - 1;"], say: `Cifara različitih od nule, bez najviše, ima <b>${ones}</b>. ${ones ? "Svaka je po jedan korak ±1." : "Koraka ±1 nema."} Najviša se ne broji: ona je jedinica na kojoj se staje.` });
      f.push({ ...base, stage: 7, top, ones, exc, hl: ["let through_three ="], say: exc ? `Zapis počinje sa 1, 0, −1. To znači da put prolazi kroz <b>3</b>, i da bi išao na 4. Naniže je tu korak kraće, pa se oduzima 1.` : `Zapis ne počinje sa 1, 0, −1, pa put ne prolazi kroz 3, i nema šta da se popravlja.` });
      const answer = top + ones - (exc ? 1 : 0);
      f.push({ ...base, stage: 8, top, ones, exc, done: true, answer, hl: ["(halvings + ones - u32::from(through_three)) as i32"], say: `${top} + ${ones}${exc ? " − 1" : ""} = <b>${answer}</b>, bez ijednog prolaza kroz petlju.` });
      return f;
    },
    draw(f) {
      const w = 19, right = 748, width = f.b.length, pad = (t) => t.padStart(width, "0"), m = [];
      const differ = (i) => pad(f.a)[width - 1 - i] !== pad(f.b)[width - 1 - i];
      m.push(label("la", 12, 40, "n"), ...bitRow("a", pad(f.a), 20, (i, c) => (f.stage === 3 && differ(i) ? "compare" : c === "1" && f.stage < 3 ? "active" : "idle"), right, w));
      if (f.stage >= 2) m.push(label("lb", 12, 78, "3n"), ...bitRow("b", pad(f.b), 58, (i, c) => (f.stage === 3 && differ(i) ? "compare" : c === "1" && f.stage < 3 ? "active" : "idle"), right, w));
      const d = f.digits, y = 116;
      if (f.stage >= 3) d.forEach((v, i) => {
        // Pre pomeranja cifra stoji ispod kolone iz koje je nastala, a posle na svom mestu.
        const at = f.stage === 3 ? i + 1 : i, first = i === f.top, three = f.stage === 7 && i >= f.top - 2;
        m.push(mark.cell("d" + i, right - (at + 1) * w, y, w - 2, 28, v < 0 ? "−" : v, { size: 14, state: f.done ? (v ? "found" : "idle") : three ? "compare" : f.stage === 5 ? (first ? "active" : "idle") : f.stage === 6 ? (v && !first ? "active" : "idle") : v ? "active" : "dim" }));
      });
      if (f.stage >= 3) m.push(label("ld", 12, 136, "cifre"), label("ln", 748, 166, "znak − je cifra −1", { anchor: "end" }));
      if (f.stage >= 5) m.push(label("r1", 200, 206, "polovljenja"), mark.cell("v1", 420, 186, 60, 30, f.top, { size: 16, state: f.stage === 5 ? "active" : "idle" }));
      if (f.stage >= 6) m.push(label("r2", 200, 242, "koraka ±1"), mark.cell("v2", 420, 222, 60, 30, f.ones, { size: 16, state: f.stage === 6 ? "active" : "idle" }));
      if (f.stage >= 7) m.push(label("r3", 200, 278, "put kroz 3"), mark.cell("v3", 420, 258, 60, 30, f.exc ? "−1" : "0", { size: 16, state: f.stage === 7 ? "active" : "idle" }));
      if (f.done) m.push(label("r4", 500, 278, "ukupno"), mark.cell("v4", 570, 258, 60, 30, f.answer, { size: 16, state: "found" }));
      return m;
    },
    article: [
      ["Ideja", `<p>Pohlepni put gradi zapis broja. Kad se neparan broj umanji za 1, cifra na tom mestu je +1. Kad se uveća, cifra je −1, a kad se samo polovi, 0. Broj 15 je tako 16 − 1, umesto 8 + 4 + 2 + 1. Broj koraka je dužina tog zapisa i broj cifara različitih od nule, a oba se čitaju bez petlje čim je zapis poznat.</p>`],
      ["Zašto razlika n i 3n daje taj zapis", `<p>Uzmi bitove broja 3n i oduzmi im bitove broja n, mesto po mesto. Dobiju se cifre 1, 0 i −1, a njihov zbir sa težinama je ${code("3n − n = 2n")}. Pomeranje za jedno mesto daje n. Mesto nula se ne gubi, jer su n i 3n iste parnosti, pa je tu cifra uvek 0.</p>`],
      ["Zašto dve susedne nikad nisu obe različite od nule", `
        <p>3n je zbir n i 2n. Na mestu i se sabiraju ${code("nᵢ")}, ${code("nᵢ₋₁")} i prenos. Bit zbira se razlikuje od ${code("nᵢ")} samo kad je <b>tačno jedan</b> od ${code("nᵢ₋₁")} i prenosa jednak 1. Tada je novi prenos jednak baš ${code("nᵢ")}. Na sledećem mestu se zato ${code("nᵢ")} i prenos ne razlikuju, i cifra je 0.</p>`],
      ["Zašto je to baš pohlepni put", `<p>Posle svakog koraka ±1 pohlepni put stiže do broja deljivog sa 4, pa je sledeća cifra 0. Njegov zapis dakle ima isto svojstvo. Takav zapis je samo jedan: za neparan broj cifra mora da bude ona koja ostavi broj deljiv sa 4, a to je određeno ostatkom. Oba postupka zato daju iste cifre. U literaturi se zove <i>non-adjacent form</i>.</p>`],
      ["Izuzetak za 3", `<p>Put prolazi kroz 3 tačno kad zapis počinje sa 1, 0, −1, jer je 3 = 4 − 1. U kodu se cifre ne razlikuju po znaku, pa 1, 0, 1 izgleda isto, a to je 5. Razliku pravi dužina: 4 − 1 ima bit manje od 4 + 1. Otud provera ${code("n.ilog2() < halvings")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b>: množenje, jedna razlika bitova, dva brojanja i jedno poređenje, za svaki 32-bitni broj isto. Za brojeve proizvoljne dužine bi i ovo bilo linearno po broju bitova. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${code("n as u64")}: 3 · 2.147.483.647 je oko šest milijardi, i ne staje u 32 bita.</li><li>${concept("leading-zeros-i-ilog2", "ilog2")} vraća mesto najviše jedinice, a za nulu prekida program. Ovde nule nema, jer se n i 3n uvek razlikuju.</li><li>${concept("trailing-zeros-i-count-ones", "count_ones")} broji jedinice. Više načina za to je u zadatku <a href="../leetcode_0191_number_of_1_bits/index.html">Number of 1 Bits</a>.</li><li>${code("u32::from(through_three)")} pretvara tačno u 1, a netačno u 0, bez grananja u kodu.</li></ul>`],
    ],
  };

  // ---------- 5. dokaz ----------
  const proof = {
    id: "dokaz", tab: "Dokaz", title: "Zašto je sused deljiv sa 4 uvek dobar, osim kod 3", height: 330,
    lead: "Cena broja je najmanji broj koraka od njega do 1. Dovoljna je jedna činjenica: <b>cene dva susedna broja razlikuju se najviše za 1</b>. Zato drugi put, koji je u startu duži za korak, nikad ne može da se isplati.",
    frames({ n }) {
      const k = Math.min(Math.max(1, Math.floor(n / 4)), 536870911), f = [];
      f.push({ strip: 0, say: "Cene brojeva od 1 do 16. Pogledaj bilo koja dva suseda: razlika je 0 ili 1, nikad više. Zašto je tako uvek, piše ispod, u odeljku „Susedi“." });
      f.push({ strip: 1, say: "I još nešto: paran broj nikad nije skuplji od svog neparnog suseda, ako je taj sused bar 3. Neparan mora prvo na nekog od suseda, pa tek onda deli." });
      f.push({ rows: [[4 * k + 1, 4 * k, 2 * k, k], [4 * k + 1, 4 * k + 2, 2 * k + 1, "k, k + 1"]], k, kind: 1, say: `<b>Kraj 01</b>, broj oblika 4k + 1, ovde ${4 * k + 1}, sa k = ${k}. Naniže su tri koraka do k. Naviše je posle dva koraka opet neparan broj, ${2 * k + 1}, pa su do k ili k + 1 potrebna četiri. Korak više bi se isplatio samo da je k + 1 jeftiniji od k za bar 2, a razlika je najviše 1.` });
      f.push({ rows: [[4 * k + 3, 4 * k + 4, 2 * k + 2, k + 1], [4 * k + 3, 4 * k + 2, 2 * k + 1, "k, k + 1"]], k, kind: 3, say: `<b>Kraj 11</b>, broj oblika 4k + 3, ovde ${4 * k + 3}. Sada su tri koraka naviše, do k + 1, a naniže četiri. Isti račun, i zato naviše.` });
      f.push({ rows: [[3, 4, 2, 1], [3, 2, 1, "—"]], k: 0, kind: 0, say: `<b>Broj 3</b> je isti oblik sa k = 0. Drugi put ovde dođe do 2k + 1 = 1, a to je već cilj, pa nema novog izbora ni još dva koraka. Dokaz je računao sa njima, i samo zato ovde ne važi. Za k od 1 naviše je 2k + 1 bar 3.` });
      f.push({ strip: 2, answer: cost(n), say: `Pravilo je dakle dokazano za sve neparne brojeve osim 3, a 3 ide naniže. Za ${n} je odgovor <b>${cost(n)}</b>.` });
      return f;
    },
    draw(f) {
      if (f.strip != null) return [center("t", 60, ["cene suseda se razlikuju najviše za 1", "paran nikad nije skuplji od neparnog suseda", "01 naniže, 11 naviše, 3 naniže"][f.strip]), label("l1", 16, 100, "broj, a ispod njega cena"),
        ...range(16).map((i) => { const v = i + 1; return mark.cell("s" + v, 16 + i * 46, 116, 40, 38, v, { size: 16, sub: String(cost(v)), state: f.strip === 1 ? (v % 2 ? "dim" : "found") : f.strip === 2 ? (v % 2 === 0 || v === 1 ? "dim" : v === 3 || v % 4 === 1 ? "active" : "found") : "idle" }); }),
        label("l2", 16, 220, f.strip === 2 ? "istaknuto: jednom bojom idu naniže (3, 5, 9, 13), a drugom naviše (7, 11, 15)" : f.strip ? "istaknuti su parni" : "primer: 7 i 8 imaju cene 4 i 3, a 8 i 9 cene 3 i 4")];
      const good = f.kind ? 0 : 1, m = [center("t", 30, f.kind ? `4k + ${f.kind}, za k = ${f.k}` : "izuzetak: 3 = 4 · 0 + 3")];
      f.rows.forEach((row, r) => {
        const y = 76 + r * 120;
        m.push(label("rl" + r, 16, y - 12, r === 0 ? (f.kind === 1 ? "naniže: 3 koraka, pa cena(k)" : f.kind ? "naviše: 3 koraka, pa cena(k + 1)" : "naviše: 3 koraka") : f.kind === 1 ? "naviše: 4 koraka, pa manja od cena(k) i cena(k + 1)" : f.kind ? "naniže: 4 koraka, pa manja od cena(k) i cena(k + 1)" : "naniže: 2 koraka, i gotovo"));
        row.forEach((v, i) => {
          if (v === "—") return;
          m.push(mark.cell(`q${r}${i}`, 16 + i * 190, y, 130, 40, v, { size: 16, state: r === good ? "found" : "compare" }));
          if (i && !(row[i] === "—")) { const last = r === 1 && i === 3; m.push(mark.link(`a${r}${i}`, 16 + (i - 1) * 190 + 134, y + 20, 16 + i * 190 - 4, y + 20, { arrow: true }), label(`o${r}${i}`, 16 + i * 190 - 30, y + 12, last ? "2" : "1", { anchor: "middle" })); }
        });
      });
      m.push(label("ex", 16, 292, "iznad strelice je broj koraka"));
      return m;
    },
    article: [
      ["Oznaka", `<p>Neka je ${code("c(m)")} najmanji broj koraka od m do 1. Za paran broj je ${code("c(2a) = 1 + c(a)")}. Za neparan, bar 3, je ${code("c(2a + 1) = 2 + min(c(a), c(a + 1))")}.</p>`],
      ["Susedi", `
        <p><b>Tvrdnja:</b> ${code("|c(m) − c(m + 1)| ≤ 1")} za svako m.</p>
        <p>Za 1 i 2 cene su 0 i 1. Dalje indukcijom. Jedan od dva suseda je neparan, zovi ga u = 2a + 1, a drugi je paran i jednak 2a ili 2a + 2.</p>
        <ul><li><b>Neparan nije mnogo skuplji.</b> Od njega se jednim korakom stiže do parnog, pa je ${code("c(u) ≤ 1 + c(paran)")}.</li>
        <li><b>Paran nije skuplji.</b> Njegova cena je 1 + c(a) ili 1 + c(a + 1). Po pretpostavci za manje brojeve, c(a) i c(a + 1) se razlikuju najviše za 1, pa je svaka od njih najviše ${code("1 + min(c(a), c(a + 1))")}. Zato je cena parnog najviše ${code("2 + min(c(a), c(a + 1)) = c(u)")}.</li></ul>`],
      ["Izbor smera", `
        <pre>v = 4k + 1, k ≥ 1
  naniže   3 + c(k)
  naviše   4 + min(c(k), c(k + 1))
  c(k) ≤ 1 + c(k + 1), pa naniže nikad nije gore

v = 4k + 3, k ≥ 1
  naviše   3 + c(k + 1)
  naniže   4 + min(c(k), c(k + 1))
  c(k + 1) ≤ 1 + c(k), pa naviše nikad nije gore</pre>
        <p>„Nije gore“ znači da smerovi mogu da budu i jednako dobri. To ne smeta, jer se traži samo broj koraka.</p>`],
      ["Šta je drugačije kod 3", `<p>U drugom redu za 4k + 3 stoji broj 2k + 1, od koga se računa još jedan izbor i još dva koraka. Za k = 0 je to broj 1. Od njega ne treba ništa, pa put naniže nije 4 nego 2 koraka. Kod 4k + 1 isti slučaj je broj 1, od kog se i ne kreće. Zato izuzetak nema para.</p>`],
      ["Provera u projektu", `<p>Test izračuna cene do 100.000 pretragom u širinu unazad od 1, bez ijedne pretpostavke o smeru. Zatim proverava susede, sva četiri rešenja, i to da je 3 jedini broj sa krajem 11 kod kog je naviše gore.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 397, title: "Integer Replacement", difficulty: "Srednje", url: "https://leetcode.com/problems/integer-replacement/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: zagonetka o jednom broju, bez problema koji joj odgovara u običnom programu",
      summary: "Najmanji broj koraka do 1, kad se paran broj polovi, a neparan menja za ±1.",
      topics: ["Binary representation", "Bit manipulation", "Dynamic programming", "Recursion"],
      techniques: ["Binary representation", "Brute force", "Greedy", "Memoization", "Recursion"],
      structures: ["HashMap"],
      rust: ["Bit shifts", "if let", "leading_zeros and ilog2", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 12 }],
      presets: [
        { label: "Oba smera, i kraj kroz 3", values: { n: "93" } },
        { label: "LeetCode 1", values: { n: "8" } },
        { label: "LeetCode 2", values: { n: "7" } },
        { label: "Izuzetak", values: { n: "3" } },
        { label: "Već na cilju", values: { n: "1" } },
        { label: "Same jedinice", values: { n: "1023" } },
        { label: "Naizmenične cifre, najviše ponavljanja", values: { n: "1365" } },
        { label: "Najveći i32", values: { n: "2147483647" } },
      ],
      parse(q) {
        const t = q.n.trim();
        if (!/^\d{1,10}$/.test(t) || Number(t) < 1 || Number(t) > MAX_N) throw new Error("n: ceo broj od 1 do 2147483647.");
        return { n: Number(t) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * [20, 300, 100000, MAX_N][Math.floor(rnd() * 4)]) }),
      valid: ({ n }, got) => got === pairCost(n),
    },
    scenes: [task, both, memo, greedy, signs, proof],
    compare: {
      nLabel: "n",
      layouts: [["any", "slučajni brojevi"], ["zeros", "brojevi sa mnogo nula"]],
      race: [10, 1000, 100000],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji broj, najviše deset odsto manji od navedenog. „Mnogo nula“ su brojevi koji binarno imaju do tri cifre na početku, a zatim same nule.",
      verdictTitle: "Izabrano: bez petlje, iz n i 3n",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const top = at("any", MAX_N), names = { try_both: "oba smera", memoized: "sa pamćenjem", greedy: "pohlepno" }, kinds = { any: "slučajni", zeros: "mnogo nula" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.signed_digits * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.signed_digits)}`)));
        const slower = bench.any.filter((r) => r.memoized > r.try_both).map((r) => num(r.n));
        return `<p>Jedino ima O(1), i za brojeve blizu najvećeg traje ${t(top.signed_digits)}. Pohlepna petlja za isto traje ${t(top.greedy)}, ${x(top.greedy, top.signed_digits)} puta duže.</p>
        <ul><li><b>Zašto ne pohlepna petlja:</b> prolazi put korak po korak, a smer se menja nepredvidivo. Ako je važnije da se kod razume bez objašnjenja, ona je bolji izbor, i razlika je u desetinama nanosekundi. Prvo nju treba umeti izvesti, jer se izabrano rešenje oslanja na isti dokaz.</li>
        <li><b>Zašto ne oba smera:</b> za brojeve blizu najvećeg prosečan poziv traje ${t(top.try_both)}. Poziva je najviše kad se cifre smenjuju, 1010…, pa bi tu trebalo da bude još sporije; to nije mereno.</li>
        <li><b>Zašto ne pamćenje:</b> ${t(top.memoized)}, ${x(top.memoized, top.greedy)} puta duže od pohlepne petlje iste složenosti. ${slower.length ? `Za n = ${slower.join(", ")} je sporije i od rekurzije bez pamćenja, jer mapa košta više nego što uštedi.` : ""} Bez mape, sa samo dva zapamćena broja, isti račun traje ${t(top.two_values)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje zna", `
          <table><thead><tr><th>rešenje</th><th>šta koristi</th><th>vreme</th></tr></thead><tbody>
          <tr><td>oba smera</td><td>samo pravila zadatka</td><td>O(n^0,69)</td></tr>
          <tr><td>sa pamćenjem</td><td>da se brojevi ponavljaju</td><td>O(log n)</td></tr>
          <tr><td>pohlepno</td><td>da je smer poznat unapred</td><td>O(log n)</td></tr>
          <tr><td>bez petlje</td><td>da su svi smerovi vidljivi odjednom</td><td>O(1)</td></tr></tbody></table>
          <p>Svaki red traži jedno zapažanje više od prethodnog, i svako skrati posao.</p>`],
        ["Kad se pravila promene", `<p>Ako bi +1 koštalo tri koraka, ili bi bilo dozvoljeno i ±3, dokaz više ne bi važio, a sa njim ni poslednja dva rešenja. Rekurzija sa pamćenjem bi se samo malo promenila. To je razlog da se zna i ona.</p>`],
        ["Gde se ovakav zapis koristi", `<p>Zapis sa ciframa 1, 0 i −1 smanjuje broj sabiranja kad se množi ili stepenuje: umesto 15 = 8 + 4 + 2 + 1 računa se 16 − 1. Prevodioci tako množenje konstantom zamene pomeranjem i jednim oduzimanjem. U kriptografiji nad eliptičkim krivama se na isti način skraćuje ${concept("brzo-stepenovanje", "brzo stepenovanje")}.</p>`],
        ["Srodni zadaci", `<p><a href="../leetcode_0191_number_of_1_bits/index.html">Number of 1 Bits</a> broji jedinice u običnom zapisu, a ovde se broje u zapisu sa znakom. U <a href="../leetcode_0338_counting_bits/index.html#polovina">Counting Bits</a> se odgovor za broj dobija iz odgovora za njegovu polovinu, isto kao u rešenju sa pamćenjem.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga u širinu</b> od n ka 1. Tačna je i bez dokaza, a obilazi iste brojeve kao rešenje sa pamćenjem, samo uz red i skup viđenih. U testu služi unazad, od 1.</li>
          <li><b>Dve cene umesto mape</b> je ista zamisao kao drugo rešenje, bez mape. Izmerena je i pomenuta gore.</li>
          <li><b>Manje jedinica u zapisu</b> kao pravilo za izbor suseda. Tačno je samo ako izjednačenje ide naviše, uz izuzetak za 3, i tada bira isto što i dva bita.</li>
          <li><b>Pohlepna petlja koja polovi jednom po krugu</b>, bez brojanja nula. Isti put, više krugova.</li></ul>`],
      ],
    },
  });
})();
