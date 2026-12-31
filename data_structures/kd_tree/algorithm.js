// K-d tree: tačke u ravni podeljene po medijani, čas po x, čas po y. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CAP = 11;
  const code = (s) => `<code>${LC.esc(String(s))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const pts = (n) => `${n} ${plural(n, "tačka", "tačke", "tačaka")}`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const dec = (x) => String(Math.round(x * 100) / 100).replace(".", ",").replace("-", "−");

  // ---------- račun ----------
  const name = (p) => `${p[0]},${p[1]}`;
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  const inRect = (p, { low, high }) => low[0] <= p[0] && p[0] <= high[0] && low[1] <= p[1] && p[1] <= high[1];
  const brute = ({ points, q }) => points.reduce((b, p) => (d2(p, q) < d2(b, q) ? p : b));
  const answerOf = (best, count) => `najbliža: ${name(best)}; u pravougaoniku: ${count}`;
  const AX = ["x", "y"];
  /** Isti postupak kao u Rustu: medijana na sredinu, pa obe strane po drugoj osi. `at` je mesto u nizu. */
  function build(list, axis = 0, depth = 0, from = 0, region = [0, 0, 9, 9]) {
    if (!list.length) return null;
    const a = [...list].sort((p, q) => p[axis] - q[axis] || p[1 - axis] - q[1 - axis]), m = a.length >> 1, p = a[m];
    const lo = [...region], hi = [...region]; lo[axis + 2] = p[axis]; hi[axis] = p[axis];
    return { p, axis, depth, at: from + m, region, n: a.length, left: build(a.slice(0, m), 1 - axis, depth + 1, from, lo), right: build(a.slice(m + 1), 1 - axis, depth + 1, from + m + 1, hi), lo, hi };
  }
  const all = (t) => (t ? [...all(t.left), t, ...all(t.right)] : []);

  // ---------- crtanje ravni ----------
  const U = 34, X0 = 36, Y0 = 24, S = 9 * U, px = (v) => X0 + v * U, py = (v) => Y0 + S - v * U;
  const ticks = () => Array.from({ length: 10 }, (_, i) => [label(`tx${i}`, px(i), Y0 + S + 22, String(i), { size: 12, anchor: "middle" }), label(`ty${i}`, 16, py(i) + 4, String(i), { size: 12, anchor: "middle" })]).flat();
  const area = (key, [x0, y0, x1, y1], state) => (x1 > x0 && y1 > y0 ? [mark.cell(key, px(x0), py(y1), (x1 - x0) * U, (y1 - y0) * U, "", { state, over: true })] : []);
  const dot = (p, state) => mark.cell(`p${name(p)}`, px(p[0]) - 7, py(p[1]) - 7, 14, 14, "", { round: true, over: true, state });
  const target = (q) => mark.cell("q", px(q[0]) - 6, py(q[1]) - 6, 12, 12, "", { over: true, state: "active" });
  /** Krug kao niz kratkih duži; ono što je van ravni se ne crta. */
  function circle(q, r, state = "found", key = "ci") {
    if (!(r > 0) || r > 13) return [];
    const at = (i) => { const a = (i / 48) * 2 * Math.PI; return [q[0] + r * Math.cos(a), q[1] + r * Math.sin(a)]; }, ok = ([x, y]) => x >= 0 && x <= 9 && y >= 0 && y <= 9, out = [];
    for (let i = 0; i < 48; i++) { const a = at(i), b = at(i + 1); if (ok(a) && ok(b)) out.push(mark.link(`${key}${i}`, px(a[0]), py(a[1]), px(b[0]), py(b[1]), { state })); }
    return out;
  }
  const plane = () => mark.cell("plane", X0, Y0, S, S, "", { over: true });
  const cut = (t, state) => (t.axis === 0 ? mark.link(`s${name(t.p)}`, px(t.p[0]), py(t.region[1]), px(t.p[0]), py(t.region[3]), { state }) : mark.link(`s${name(t.p)}`, px(t.region[0]), py(t.p[1]), px(t.region[2]), py(t.p[1]), { state }));
  const RX = 384;
  const lines = (list, y = 296) => list.map((t, i) => (i ? label : strong)(`info${i}`, RX, y + i * 24, t));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Krug koji ne prelazi granicu odbacuje celu polovinu", height: 366,
    lead: "Tačke su na mapi, a pita se za najbližu nekom mestu, i za sve u nekom pravougaoniku. Slika pokazuje zašto red po jednoj osi nije dovoljan, i kada se pola mape sme preskočiti bez gledanja.",
    article: [
      ["Šta se traži", `
        <p>Dva pitanja nad istim tačkama, i to mnogo puta: <b>koja je najbliža</b> datom mestu, i <b>koje su u pravougaoniku</b>. Najbliža prodavnica, vozila u vidljivom delu mape, najbliži uzorak po dve osobine. Tačke se retko menjaju, a pita se stalno.</p>
        <p>U polju za tačke ${code("7,1")} znači x = 7, y = 1. Pravougaonik se zadaje donjim levim i gornjim desnim uglom, ${code("4,7..9,9")}, i ivice mu pripadaju. Na slici je tražena tačka mali kvadrat, a ostale su kružići.</p>`],
      ["Zašto jedna osa nije dovoljna", `
        <p>Za brojeve na pravoj je sve rešeno: uredi ih, pa ${concept("binarna-pretraga", "polovljenjem")} nađi susede. U ravni to ne prolazi, jer najbliža tačka po x može po y da bude na drugom kraju mape. Red po x i dalje nešto kaže, samo ne ko je najbliži.</p>`],
      ["Ključno zapažanje", `
        <p>Čim je poznata <b>bilo koja</b> tačka na rastojanju r, sve bolje su u krugu poluprečnika r oko traženog mesta. Povuci pravu liniju kroz mapu. Ako je linija dalje od r, krug je ceo na jednoj strani, pa <b>nijedna tačka sa druge strane ne može da bude bliža</b>, ma koliko ih bilo. Jedno poređenje zameni pola mape.</p>
        <p>Što je prvi nalaz bolji, krug je manji i više toga otpada. Zato se prvo gleda strana na kojoj je traženo mesto.</p>`],
      ["Rastojanje bez korena", `
        <p>Poredi se kvadrat rastojanja, ${code("dx·dx + dy·dy")}. Koren ne menja ko je bliži, a ovako brojevi na slici ostaju celi. I rastojanje do linije se zato kvadrira pre poređenja.</p>`],
    ],
    frames(input) {
      const { points, q, rect } = input, f = [], n = points.length;
      const byX = points.reduce((b, p) => (Math.abs(p[0] - q[0]) < Math.abs(b[0] - q[0]) ? p : b)), r = d2(byX, q), best = d2(brute(input), q) === r ? byX : brute(input), root = build(points), inCircle = points.filter((p) => d2(p, q) < r).length;
      const m = root.p, gap = Math.abs(q[0] - m[0]), leftSide = q[0] < m[0], other = leftSide ? root.right : root.left, count = other?.n ?? 0, side = leftSide ? "desno" : "levo", region = leftSide ? root.hi : root.lo;
      const inside = points.filter((p) => inRect(p, rect));
      f.push({ look: () => "idle", info: [`tačaka: ${n}`, `traži se najbliža mestu ${name(q)}`], say: `Na mapi je ${pts(n)}, a mali kvadrat je mesto ${name(q)}. Oku je odgovor skoro očigledan, ali program vidi samo spisak parova brojeva.` });
      f.push({ rays: true, look: () => "compare", info: [`izračunatih rastojanja: ${n}`, "za svako sledeće pitanje opet toliko"], say: `Najprostije je izračunati rastojanje do svake. Za jedno pitanje je to u redu. Kad se pita milion puta nad milion tačaka, to je hiljadu milijardi rastojanja.` });
      f.push({ strip: q[0], look: (p) => (p === byX ? "compare" : "idle"), info: [`najbliža samo po x: ${name(byX)}`, `kvadrat rastojanja: ${r}`], say: `Pokušaj sa jednom osom: po x je najbliža ${name(byX)}. ${byX === best ? "Ovde bliže od nje zaista nema, ali to se iz same ose x ne može znati." : `Ali po y je daleko ${Math.abs(byX[1] - q[1])}, i nije prava najbliža. Red po jednoj osi ne daje odgovor.`}` });
      f.push({ r, look: (p) => (p === byX ? "compare" : d2(p, q) < r ? "active" : "dim"), info: [`u krugu do ${name(byX)}: ${inCircle}`, `van njega: ${n - inCircle - 1}`], say: `Ipak nije beskorisna. Sve što je bliže od nje mora da bude <b>unutar kruga</b> kroz nju. ${inCircle ? `Takvih je ${inCircle}, a ostale ne mogu da budu odgovor.` : "Unutra nema nijedne, pa je ona najbliža."} Pitanje je samo kako da se ostale ne gledaju.` });
      const cutR = d2(best, q), falls = gap * gap >= cutR;
      f.push({ r: cutR, line: m[0], region: falls ? region : null, look: (p) => (p === best ? "found" : falls && other && all(other).some((t) => t.p === p) ? "dim" : "idle"), info: [`linija x = ${m[0]}, udaljena ${gap}`, `kvadrat: ${gap * gap}, a krug ima ${cutR}`], say: `Povuci liniju kroz sredinu, x = ${m[0]}, i uzmi krug kroz pravu najbližu, ${name(best)}. ${falls ? `Linija ne ulazi u krug, pa ${side} od nje ne može biti ničeg boljeg. <b>${pts(count)} ${plural(count, "otpada", "otpadaju", "otpada")} posle jednog poređenja</b>, bez ijednog izračunatog rastojanja.` : `Ovde krug prelazi liniju, pa i drugu stranu treba pogledati. To je loš slučaj: linija kroz mapu pomaže samo kad je krug mali prema njoj.`}` });
      f.push({ rect: true, look: (p) => (inside.includes(p) ? "found" : "dim"), answer: answerOf(best, inside.length), info: [answerOf(best, inside.length).split("; ")[0], `u pravougaoniku: ${inside.length}`], say: `Drugo pitanje: koje su u pravougaoniku od ${name(rect.low)} do ${name(rect.high)}? ${inside.length ? `Ima ih ${inside.length}.` : "Nema nijedne."} I tu važi isto: ako je ceo pravougaonik sa jedne strane linije, druga strana se ne gleda. Ostaje da se linije izaberu unapred, i to tako da svaka prepolovi ono što je ostalo.` });
      return f;
    },
    draw(f, { points, q, rect }) {
      return [...ticks(), plane(), ...(f.region ? area("cutoff", f.region, "seen") : []), ...(f.rect ? area("rect", [...rect.low, ...rect.high], "active") : []),
        ...(f.strip != null ? [mark.link("strip", px(f.strip), Y0, px(f.strip), Y0 + S, { state: "active" })] : []), ...(f.line != null ? [mark.link("line", px(f.line), Y0, px(f.line), Y0 + S, { state: "active" })] : []),
        ...(f.rays ? points.map((p) => mark.link(`r${name(p)}`, px(q[0]), py(q[1]), px(p[0]), py(p[1]), { state: "ghost" })) : []), ...(f.r ? circle(q, Math.sqrt(f.r)) : []), ...points.map((p) => dot(p, f.look(p))), target(q),
        ...lines(f.info, 160)];
    },
  };

  // ---------- 1. prolaz ----------
  const listCells = (points, q, look, shown) => points.map((p, i) => { const col = i % 2, y = 48 + (i >> 1) * 36; return [mark.cell(`l${name(p)}`, RX + col * 186, y, 52, 28, name(p), { size: 14, state: look(p) }), ...(shown.includes(p) ? [mark.text(`ld${name(p)}`, RX + 62 + col * 186, y + 19, `d² = ${d2(p, q)}`, { size: 13 })] : [])]; }).flat();
  const scan = {
    id: "prolaz", tab: "1. Prolaz kroz sve", name: "Prolaz kroz sve", file: "scan", title: "Svako pitanje gleda svaku tačku", height: 366,
    time: "O(n)", space: "O(n)",
    lead: "Tačke stoje u nizu, onim redom kojim su stigle. Za svako pitanje se izračunaju sva rastojanja, a pamti se samo najbolje.",
    pro: "Nema pripreme, radi za svaki raspored, svaki broj dimenzija i svaku meru rastojanja", con: "Hiljadu puta više tačaka je hiljadu puta sporije pitanje",
    article: [
      ["Ideja", `<p>Jedna petlja i jedna promenljiva sa najboljim do sada. Krug oko traženog mesta se smanjuje, ali niko ne koristi to što postoji: i tačka na drugom kraju mape dobije svoje računanje.</p>`],
      ["Zašto je brži nego što izgleda", `<p>Po tački su to dva oduzimanja, dva množenja i jedno poređenje, a memorija se čita redom, pa procesor unapred zna šta sledi. Kod stabla svaki korak skače na drugo mesto i zavisi od prethodnog. Zato za stotinak tačaka nijedna struktura ne donosi ništa vredno pomena; brojke su u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Kad je dovoljno", `<ul><li>Tačaka je do nekoliko stotina.</li><li>Pita se jednom ili nekoliko puta. Pravljenje stabla košta više od mnogih prolaza.</li><li>Dimenzija je mnogo. Tada je prolaz često i <b>najbrži</b> tačan način; zašto, vidi se u tabu „Dublje“.</li></ul>`],
      ["Detalji u Rustu", `<p>${code("*self.points.first()?")} rešava prazan skup: nema prve tačke, pa funkcija odmah vraća ${code("None")} (${concept("operator-upitnik", "operator ?")}). Broj dimenzija je parametar tipa, ${code("Point<const D: usize>")}, pa isti kod radi i u ravni i u 16 dimenzija, a prevodilac za svaku pravi posebnu, odmotanu petlju.</p>`],
    ],
    frames({ points, q, rect }) {
      const f = []; let best = null; const seen = [];
      f.push({ seen: [], cur: null, best, info: ["pogledano tačaka: 0"], hl: ["let mut best = (f64::INFINITY, *self.points.first()?);"], say: "Niz tačaka, bez ikakvog reda. Najbolje rastojanje je na početku beskonačno, pa će ga prva tačka sigurno popraviti." });
      points.forEach((p, i) => {
        const far = d2(p, q), better = !best || far < d2(best, q), was = best; if (better) best = p; seen.push(p);
        f.push({ seen: [...seen], cur: p, best, info: [`pogledano tačaka: ${i + 1}`, `najbliža do sada: ${name(best)}, d² = ${d2(best, q)}`], hl: ["let far = distance2(point, to);", ...(better ? ["best = (far, *point);"] : ["if far < best.0 {"])], say: `Do ${name(p)}: ${Math.abs(p[0] - q[0])}² + ${Math.abs(p[1] - q[1])}² = ${far}. ${better ? (was ? `Manje od ${d2(was, q)}, pa je to nova najbliža.` : "Prva je ujedno i najbolja.") : `Nije manje od ${d2(best, q)}.`}` });
      });
      const inside = points.filter((p) => inRect(p, rect));
      f.push({ seen: [...seen], cur: null, best: null, inside, info: [`pogledano tačaka: ${2 * points.length}`, `u pravougaoniku: ${inside.length}`], hl: ["self.points.iter().filter(inside).copied().collect()"], say: `Za pravougaonik opet ceo niz: svaka tačka se poredi sa njegove četiri ivice. Unutra ih je ${inside.length}.` });
      f.push({ seen: [...seen], cur: null, best, inside, info: [`pogledano tačaka: ${2 * points.length}`, answerOf(best, inside.length).split("; ")[0], `u pravougaoniku: ${inside.length}`], answer: answerOf(best, inside.length), hl: ["Some(best.1)"], say: `Najbliža je ${name(best)}, a u pravougaoniku ih je ${inside.length}. Za dva pitanja pogledano je dvaput po ${points.length}, i ništa od toga neće pomoći sledećem pitanju.` });
      return f;
    },
    draw(f, { points, q, rect }) {
      const look = (p) => (f.cur === p ? (f.best === p ? "found" : "compare") : f.best === p ? "found" : f.inside?.includes(p) ? "active" : f.seen.includes(p) ? "seen" : "idle");
      return [...ticks(), plane(), ...(f.inside ? area("rect", [...rect.low, ...rect.high], "active") : []), ...(f.best ? circle(q, Math.sqrt(d2(f.best, q))) : []), ...points.map((p) => dot(p, look(p))), target(q), label("lt", RX, 32, "niz tačaka i kvadrat rastojanja"), ...listCells(points, q, look, f.seen), ...lines(f.info)];
    },
  };

  // ---------- 2. mreža ćelija ----------
  function makeGrid(points) {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), low = [Math.min(...xs), Math.min(...ys)], w = Math.max(...xs) - low[0], h = Math.max(...ys) - low[1], n = points.length;
    const side = Math.max(Math.sqrt((w * h * 2) / n), Math.max(w, h) / n) || 1, size = [Math.trunc(w / side) + 1, Math.trunc(h / side) + 1];
    const cell = (p) => [0, 1].map((a) => Math.min(Math.max(0, Math.trunc((p[a] - low[a]) / side)), size[a] - 1)), index = ([c, r]) => r * size[0] + c;
    const sorted = points.map((p, i) => ({ p, c: index(cell(p)), i })).sort((a, b) => a.c - b.c || a.i - b.i);
    return { low, w, h, side, size, cell, index, sorted, line: (a, k) => low[a] + k * side };
  }
  const gridLines = (g) => { const x1 = Math.min(9, g.line(0, g.size[0])), y1 = Math.min(9, g.line(1, g.size[1])), out = [];
    for (let k = 0; k <= g.size[0]; k++) { const x = Math.min(x1, g.line(0, k)); out.push(mark.link(`gx${k}`, px(x), py(g.low[1]), px(x), py(y1), { state: "seen" })); }
    for (let k = 0; k <= g.size[1]; k++) { const y = Math.min(y1, g.line(1, k)); out.push(mark.link(`gy${k}`, px(g.low[0]), py(y), px(x1), py(y), { state: "seen" })); }
    return out; };
  const cellArea = (g, c, state) => { const col = c % g.size[0], row = (c - col) / g.size[0]; return area(`g${c}`, [g.line(0, col), g.line(1, row), Math.min(9, g.line(0, col + 1)), Math.min(9, g.line(1, row + 1))], state); };
  const slot = 32;
  const grid = {
    id: "mreza", tab: "2. Mreža ćelija", name: "Mreža ćelija", file: "grid", title: "Ravan u jednakim kvadratima, a gleda se samo okolina", height: 366,
    time: "O(1) za ravnomerne, O(n) najgore", space: "O(n)",
    lead: "Preko tačaka se položi mreža jednakih ćelija, u proseku sa po dve tačke. Kreće se od ćelije traženog mesta, pa se širi prsten po prsten, dok krug najbolje ne stane u ono što je pregledano.",
    pro: "Najbrža kad su tačke ravnomerno raspoređene, a pravljenje je dva prolaza", con: "Veličina ćelije je jedna za celu mapu, pa gust grozd sav padne u nekoliko ćelija",
    article: [
      ["Ideja", `<p>Kolona i red ćelije se izračunaju deljenjem, bez ijednog poređenja, kao mesto u ${concept("hes-tabela", "heš tabeli")}. Razlika je što su ovde susedne ćelije zaista susedne i na mapi, pa se zna gde treba dalje tražiti.</p>`],
      ["Kada se sme stati", `<p>Posle prstena k pregledan je ceo kvadrat od (2k + 1) × (2k + 1) ćelija. Sve ostalo je iza neke od njegove četiri ivice. Kad je najbliža ivica bar toliko daleko koliko i najbolja tačka, ništa spolja ne može da bude bliže. Ivica iza koje nema više ćelija se ne računa.</p>
        <p>Zamka je stati čim se nađe prva tačka: ona može da bude u uglu svoje ćelije, a bolja odmah iza ivice susedne.</p>`],
      ["Kako su ćelije složene", `<p>Nema niza za svaku ćeliju. Sve tačke su u jednom nizu, složene po ćelijama, a ${code("start")} kaže gde koja počinje. Pravi se prebrojavanjem: koliko ih je u svakoj ćeliji, pa ${concept("prefiksni-zbirovi", "prefiksni zbirovi")} daju početke, pa svaka tačka na svoje mesto. Isto radi i ${concept("prebrojavanje", "sortiranje prebrojavanjem")}.</p>`],
      ["Kolika ćelija", `<p>Stranica se bira tako da površina podeljena na n/2 ćelija da po dve tačke u svakoj. Manja ćelija znači mnogo praznih, veća mnogo tačaka po ćeliji. Kad su sve tačke skoro na jednoj liniji, površina je blizu nule i ćelija bi bilo previše, pa stranica nikad nije kraća od n-tog dela duže strane.</p>`],
      ["Gde pukne", `<p>Prosek od dve tačke važi samo ako su raspoređene ravnomerno. Prodavnice nisu: većina je u gradovima, a između su polja. Jedna daleka tačka razvuče mrežu, ćelije postanu velike kao ceo grad, i pitanje usred grada je opet prolaz kroz skoro sve. Primer „Grozd i jedna daleka“ to pokazuje na malo tačaka, a raspored „grozd“ u merenju na mnogo.</p>`],
    ],
    frames({ points, q, rect }) {
      const g = makeGrid(points), f = [], n = points.length; let looked = 0, best = null; const done = new Set(), seen = new Set();
      const snap = (o) => f.push({ g, looked, best, done: new Set(done), seen: new Set(seen), now: [], ...o });
      snap({ bare: true, info: [`širina ${g.w}, visina ${g.h}, tačaka ${n}`, `stranica ćelije: ${dec(g.side)}`], hl: ["let side = (w * h * 2.0 / n as f64).sqrt().max(w.max(h) / n as f64);"], say: `Tačke zauzimaju ${g.w} × ${g.h}. Da bi u proseku po dve bile u ćeliji, stranica treba da bude ${dec(g.side)}.` });
      const crowd = Math.max(...g.sorted.map((x) => g.sorted.filter((y) => y.c === x.c).length));
      snap({ info: [`ćelija: ${g.size[0]} × ${g.size[1]}`, `najviše u jednoj: ${crowd}`], hl: ["grid.start = next.clone();", "grid.points[*place] = *p;"], say: `Mreža je ${g.size[0]} × ${g.size[1]}. Tačke su u nizu desno složene po ćelijama, red po red odozdo. U najpunijoj ih je ${crowd}.${crowd * 2 > n && n > 4 ? " To je više od polovine svih, i već se vidi da mreža ovde malo vredi." : ""}` });
      const [col, row] = g.cell(q), [cols, rows] = g.size;
      for (let ring = 0; ; ring++) {
        const now = [];
        for (let r = Math.max(0, row - ring); r <= Math.min(rows - 1, row + ring); r++) for (let c = Math.max(0, col - ring); c <= Math.min(cols - 1, col + ring); c++) if (Math.max(Math.abs(r - row), Math.abs(c - col)) === ring) now.push(g.index([c, r]));
        const mine = g.sorted.filter((x) => now.includes(x.c)).map((x) => x.p), was = best;
        for (const p of mine) { looked++; seen.add(p); if (!best || d2(p, q) < d2(best, q)) best = p; }
        const left = Math.max(0, col - ring), right = col + ring, bottom = Math.max(0, row - ring), top = row + ring;
        const sides = [...(col > ring ? [q[0] - g.line(0, left)] : []), ...(right + 1 < cols ? [g.line(0, right + 1) - q[0]] : []), ...(row > ring ? [q[1] - g.line(1, bottom)] : []), ...(top + 1 < rows ? [g.line(1, top + 1) - q[1]] : [])];
        const edge = Math.min(...sides), stop = edge === Infinity || (best && edge * edge >= d2(best, q));
        snap({ now, info: [`prsten ${ring}, pogledano tačaka: ${looked}`, best ? `najbliža do sada: ${name(best)}, d² = ${d2(best, q)}` : "još nijedna tačka", edge === Infinity ? "spolja nema više ćelija" : `do ivice pregledanog: ${dec(edge)}, na kvadrat ${dec(edge * edge)}`], hl: [ring ? "let step = if whole { 1 } else { (2 * ring).max(1) };" : "for p in self.inside([c, r]) {", stop ? "if edge == f64::INFINITY || edge * edge >= best.0 {" : "let edge = sides.fold(f64::INFINITY, f64::min);"], say: `${ring ? `Prsten ${ring}: ćelije oko pregledanih` : `Traženo mesto je u koloni ${col}, u redu ${row}, brojano od nule. Prvo ta ćelija`}. ${mine.length ? `U ${now.length === 1 ? "njoj" : "njima"} ${plural(mine.length, "je", "su", "je")} ${pts(mine.length)}${best !== was ? `, i najbliža je sada ${name(best)}` : ", ali ništa bliže"}.` : "Tu nema tačaka."} ${stop ? (edge === Infinity ? "Cela mreža je pregledana." : "Krug je ceo unutar pregledanog, pa se staje.") : best ? "Krug izlazi iz pregledanog dela, pa bolja može da bude i spolja." : "Širi se dalje."}` });
        now.forEach((c) => done.add(c));
        if (stop) break;
      }
      const a = g.cell(rect.low), b = g.cell(rect.high), now = []; let read = 0;
      for (let r = a[1]; r <= b[1]; r++) for (let c = a[0]; c <= b[0]; c++) now.push(g.index([c, r]));
      const mine = g.sorted.filter((x) => now.includes(x.c)).map((x) => x.p), inside = mine.filter((p) => inRect(p, rect)); read = mine.length;
      const forNearest = looked; looked += read;
      f.push({ g, looked, best: null, done: new Set(), seen: new Set(mine), now, rect: true, inside, info: [`ćelija koje pravougaonik dodiruje: ${now.length}`, `pogledano ${read}, unutra ${inside.length}`], hl: ["let points = self.inside([c, r]).iter();", "out.extend(points.filter(inside));"], say: `Za pravougaonik se gledaju samo ćelije koje on dodiruje, ovde ${now.length}. U ${now.length === 1 ? "njoj" : "njima"} ${plural(read, "je", "su", "je")} ${pts(read)}, a u pravougaoniku ${inside.length}: ćelija na ivici ima i one koje ne pripadaju, pa se svaka ipak proveri.` });
      f.push({ g, looked, best, done: new Set(), seen: new Set(), now: [], rect: true, inside, answer: answerOf(best, inside.length), info: [answerOf(best, inside.length).split("; ")[0], `u pravougaoniku: ${inside.length}`, `pogledano tačaka: ${forNearest} + ${read}`], hl: ["Some(best.1)"], say: `Najbliža je ${name(best)}, uz ${forNearest} od ${n} pogledanih, a za pravougaonik ${read}. Koliko će ih biti, zavisi od toga koliko ih je palo u iste ćelije.` });
      return f;
    },
    draw(f, { points, q, rect }) {
      const g = f.g, look = (p) => (p === f.best ? "found" : f.inside?.includes(p) ? "active" : f.seen.has(p) ? "seen" : "idle"), m = [...ticks(), plane()];
      if (!f.bare) { for (const c of f.done) m.push(...cellArea(g, c, "seen")); for (const c of f.now) m.push(...cellArea(g, c, f.rect ? "seen" : "active")); m.push(...gridLines(g)); }
      if (f.rect) m.push(...area("rect", [...rect.low, ...rect.high], "active"));
      m.push(...(f.best ? circle(q, Math.sqrt(d2(f.best, q))) : []), ...points.map((p) => dot(p, look(p))), target(q));
      const list = f.bare ? points.map((p) => ({ p })) : g.sorted; let x = RX;
      m.push(label("lt", RX, 72, f.bare ? "tačke kako su stigle" : "isti niz, složen po ćelijama"));
      list.forEach((e, i) => { m.push(mark.cell(`l${name(e.p)}`, RX + i * (slot + 1), 86, slot, 28, name(e.p), { size: 13, state: look(e.p) })); if (!f.bare && (i === 0 || list[i - 1].c !== e.c)) { const k = list.filter((y) => y.c === e.c).length; m.push(mark.link(`gr${e.c}`, RX + i * (slot + 1) + 2, 120, RX + (i + k) * (slot + 1) - 3, 120, { state: f.now.includes(e.c) ? "active" : "idle" }), label(`gn${e.c}`, RX + (i + k / 2) * (slot + 1), 137, String(e.c), { size: 12, anchor: "middle" })); } x += slot; });
      if (!f.bare) m.push(label("gl", RX, 160, "ispod crte je redni broj ćelije", { size: 13 }));
      return [...m, ...lines(f.info, 220)];
    },
  };

  // ---------- 3. k-d tree ----------
  const TY = 40, TD = 46, NW = 30;
  const nodeX = (t) => RX + t.at * (NW + 3), nodeY = (t) => TY + t.depth * TD;
  function drawTree(root, look, { show = () => true, edge = () => undefined } = {}) {
    const links = [], cells = [];
    const walk = (t) => { for (const kid of [t.left, t.right]) if (kid) { if (show(kid)) links.push(mark.link(`te${name(kid.p)}`, nodeX(t) + NW / 2, nodeY(t) + 27, nodeX(kid) + NW / 2, nodeY(kid) - 2, { state: edge(kid) })); walk(kid); } cells.push(mark.cell(`t${name(t.p)}`, nodeX(t), nodeY(t), NW, 26, name(t.p), { size: 13, state: show(t) ? look(t.p) : "ghost" })); };
    walk(root);
    return [...links, ...cells];
  }
  const K = { pick: "points.select_nth_unstable_by(middle, by_axis);", left: "build(left, (axis + 1) % D);", dist: "let far = distance2(split, to);", better: "*best = (far, *split);", near: "search(near, axis, to, best);", gap: "if gap * gap < best.0 {", other: "search(other, axis, to, best);" };
  /** Pretraga najbliže: `emit(vrsta, čvor, stanje)`; vrste su visit, cross i cut. */
  function search(t, q, st, emit) {
    st.seen.push(t.p);
    const far = d2(t.p, q), better = !st.best || far < d2(st.best, q), was = st.best; if (better) st.best = t.p;
    const diff = q[t.axis] - t.p[t.axis], [near, other, region] = diff < 0 ? [t.left, t.right, t.hi] : [t.right, t.left, t.lo];
    emit("visit", t, { far, better, was, near, other, diff });
    if (near) search(near, q, st, emit);
    if (!other) return;
    if (diff * diff < d2(st.best, q)) { emit("cross", t, { diff, other, near }); search(other, q, st, emit); } else { st.gone.push({ t: other, region }); emit("cut", t, { diff, other, near }); }
  }
  const kd = {
    id: "stablo", tab: "3. K-d tree", name: "K-d tree", file: "kd", title: "Medijana po x, pa po y, pa opet po x", height: 366, best: true,
    time: "O(log n) prosečno, O(n) najgore", space: "O(n)",
    lead: "Tačka u sredini po x deli sve na dve polovine, svaku deli njena sredina po y, i tako naizmenično. Pitanje silazi na svoju stranu, a drugu gleda samo ako krug najbolje prelazi granicu.",
    pro: "Podela prati gustinu tačaka, pa grozdovi ne smetaju; stablo je sam niz tačaka, bez ijednog dodatnog bajta", con: "Ne podnosi dodavanje bez prepravke, a u mnogo dimenzija prestaje da pomaže",
    article: [
      ["Ideja", `<p>${concept("binarno-stablo-pretrage", "Binarno stablo pretrage")} kome se osa po kojoj poredi menja iz nivoa u nivo. Čvor je tačka, a kroz nju prolazi granica: na parnim nivoima uspravna, na neparnim vodoravna. Slovo k u imenu je broj dimenzija.</p>`],
      ["Stablo bez pokazivača", `<p>Pravilo je kratko: <b>koren je u sredini niza</b>, leva polovina je levi deo, desna desni, i svaka je opet složena isto tako. Zato deca ne moraju da se pamte; dovoljna su dva isečka, kao kod ${concept("binarna-pretraga", "binarne pretrage")}. ${page("data_structures/binary_heap", "Binary heap")} takođe nema pokazivače, ali tamo se mesto deteta računa iz mesta roditelja, a ovde iz granica dela.</p>`],
      ["Gradnja po medijani", `<p>Da bi stablo bilo uravnoteženo, na sredinu mora da dođe medijana. Za to ne treba sortirati: ${code("select_nth_unstable_by")} dovede pravi element na sredinu, manje levo, veće desno, u O(n). To je podela iz ${page("algorithms/quicksort", "quicksort-a")} koja nastavlja samo na jednoj strani, ista kao u zadatku <a href="../../problems/leetcode_0215_kth_largest_element_in_an_array/index.html#izbor">Kth Largest Element</a>. Nivoa je log₂ n, i svaki ukupno pređe n tačaka, pa je gradnja O(n log n).</p>`],
      ["Zašto sme da se odseče", `<p>Svaka tačka iza granice je od traženog mesta daleko bar koliko i sama granica, jer već po toj osi mora da pređe toliko. Ako je granica dalje od najbolje do sada (ili jednako daleko), tamo nema ničeg boljeg. Uslov se proverava <b>posle</b> bliže strane, jer je krug tada manji nego na dolasku.</p>`],
      ["Zamka: stati na listu", `<p>Silazak do lista izgleda kao binarna pretraga, i mami da se tu i završi. List je ista kućica mape, ali najbliža tačka često je odmah preko granice, u sasvim drugoj grani. Bez drugog poziva ${code("search")} odgovor je brz i ponekad pogrešan, što se na nekoliko proba lako ne primeti. Početni primer je takav.</p>`],
      ["Pravougaonik", `<p>Strana se preskače kad je cela sa pogrešne strane ivice: ako je donja ivica pravougaonika iznad granice, ispod nje nema šta da se traži. Za ravan je pregledano najviše reda √n čvorova, i još onoliko koliko ih je unutra. Isti posao za jednu osu rade dve binarne pretrage.</p>`],
      ["Složenost", `<p>Za ravnomerne tačke najbliža u ravni traži O(log n) u proseku. U najgorem slučaju, kad su sve podjednako daleko, nijedna strana ne otpada i to je O(n), sporije od prolaza. Test ${code("a_circle_defeats_the_cut")} to pokazuje na 1.000 tačaka sa kružnice, a test ${code("all_three_agree")} poredi sva tri rešenja na ravnomernim, zgusnutim, jednakim i poređanim tačkama.</p>`],
    ],
    frames(input) {
      const { points, q, rect } = input, root = build(points), nodes = all(root), f = [], levels = Math.max(...nodes.map((t) => t.depth)) + 1, n = points.length;
      for (let d = 0; d < levels; d++) {
        const mine = nodes.filter((t) => t.depth === d), t = mine[0], axis = AX[t.axis];
        f.push({ kind: "build", depth: d, look: (p) => (mine.some((x) => x.p === p) ? "active" : nodes.find((x) => x.p === p).depth < d ? "seen" : "idle"), info: [`gradnja, nivo ${d}: deli se po ${axis}`, `granica na ovom nivou: ${mine.length}`], hl: [d ? K.left : K.pick], say: d === 0 ? `Medijana po x je ${name(t.p)}. Dolazi na sredinu niza, a kroz nju ide uspravna granica: levo ih je ${t.left?.n ?? 0}, desno ${t.right?.n ?? 0}. ${n > 1 ? "Isprekidane čvorove tek treba odrediti." : ""}` : d === 1 ? `Svaka strana se deli za sebe, sada po y. ${mine.length === 2 ? `Medijane su ${name(mine[0].p)} i ${name(mine[1].p)}. Granice su vodoravne${mine[0].p[1] === mine[1].p[1] ? "" : " i nisu na istoj visini, jer svaka prati svoje tačke"}.` : `Medijana je ${name(t.p)}, a granica je vodoravna.`}` : `Opet po ${axis}, u svakom delu koji još ima tačaka.${d === levels - 1 ? ` Stablo ima ${levels} ${plural(levels, "nivo", "nivoa", "nivoa")} za ${pts(n)}, i ceo zapis je sam niz: tačke sleva nadesno.` : ""}` });
      }
      const st = { best: null, seen: [], gone: [] }; let crossed = 0, cuts = 0;
      const snap = (t, o) => { const s = { best: st.best, seen: [...st.seen], gone: [...st.gone] }; f.push({ kind: "near", cur: t, ...s, look: (p) => (p === s.best ? "found" : p === t.p && o.on ? "active" : s.gone.some((g) => all(g.t).some((x) => x.p === p)) ? "dim" : s.seen.includes(p) ? "seen" : "idle"), info: [`pogledano tačaka: ${s.seen.length} od ${n}`, `najbliža do sada: ${name(s.best)}, d² = ${d2(s.best, q)}`, ...(o.extra ? [o.extra] : [])], ...o }); };
      search(root, q, st, (kind, t, o) => {
        const axis = AX[t.axis], gap = Math.abs(o.diff ?? 0), where = (kid) => (t.axis === 0 ? (kid === t.left ? "levo od" : "desno od") : kid === t.left ? "ispod" : "iznad");
        if (kind === "visit") return snap(t, { on: true, hl: [K.dist, ...(o.better ? [K.better] : []), ...(o.near ? [K.near] : [])], say: `Čvor ${name(t.p)}, d² = ${o.far}. ${o.better ? (o.was ? `Bolje od ${d2(o.was, q)}, pa se krug smanjuje.` : "Prvi krug, i verovatno prevelik.") : `Nije bolje od ${d2(st.best, q)}.`} ${o.near ? (o.diff === 0 ? `Traženo mesto je tačno na granici ${axis} = ${t.p[t.axis]}, pa je svejedno kuda se prvo ide.` : `Traženo mesto je ${where(o.near)} granice ${axis} = ${t.p[t.axis]}, pa prvo tamo.`) : o.other ? "Na strani traženog mesta nema više tačaka." : "Ovo je list."}` });
        if (kind === "cross") { snap(t, { on: true, strongCut: "compare", hl: [K.gap, K.other], extra: `do granice: ${gap}² = ${gap * gap} < ${d2(st.best, q)}`, say: `Povratak na ${name(t.p)}. Do granice ${axis} = ${t.p[t.axis]} ima ${gap}, a ${gap * gap} je manje od ${d2(st.best, q)}: <b>krug prelazi granicu</b>, pa i druga strana mora da se pogleda.${crossed++ ? "" : " Ko bi stao na listu, ovde bi mogao da propusti pravu najbližu."}` }); return; }
        snap(t, { on: true, strongCut: "active", hl: [K.gap], extra: `do granice: ${gap}² = ${gap * gap} ≥ ${d2(st.best, q)}`, say: `Povratak na ${name(t.p)}. Do granice ${axis} = ${t.p[t.axis]} ima ${gap}, na kvadrat ${gap * gap}, a najbolja ima ${d2(st.best, q)}. Krug ne prelazi granicu, pa ${where(o.other)} nje ${plural(o.other.n, "otpada", "otpadaju", "otpada")} ${pts(o.other.n)}.${cuts++ ? "" : " Nijedno rastojanje iza granice nije izračunato."}` });
      });
      const nearSeen = st.seen.length, inside = [], read = [];
      const collect = (t) => {
        read.push(t.p); if (inRect(t.p, rect)) inside.push(t.p);
        const goL = rect.low[t.axis] <= t.p[t.axis], goR = t.p[t.axis] <= rect.high[t.axis], skip = [!goL && t.left, !goR && t.right].filter(Boolean), [i, r] = [[...inside], [...read]];
        f.push({ kind: "rect", cur: t, look: (p) => (i.includes(p) ? "found" : p === t.p ? "active" : r.includes(p) ? "seen" : "idle"), info: [`pravougaonik: pogledano ${r.length}`, `unutra do sada: ${i.length}`], hl: [i.includes(t.p) ? "out.push(*split);" : "if (0..D).all(|a| low[a] <= split[a] && split[a] <= high[a]) {", ...(goL && t.left ? ["collect(&points[..middle], next, low, high, out);"] : []), ...(goR && t.right ? ["collect(&points[middle + 1..], next, low, high, out);"] : [])], say: `${r.length === 1 ? "Drugo pitanje, opet od korena. " : ""}${name(t.p)} je ${i.includes(t.p) ? "unutra" : "van pravougaonika"}. ${skip.length ? `Pravougaonik je ceo sa jedne strane granice ${AX[t.axis]} = ${t.p[t.axis]}, pa ${plural(skip[0].n, "se preskače", "se preskaču", "se preskače")} ${pts(skip[0].n)}.` : t.left || t.right ? `Granica ${AX[t.axis]} = ${t.p[t.axis]} ne odbacuje ništa.` : "Ispod nema više ničega."}` });
        if (goL && t.left) collect(t.left);
        if (goR && t.right) collect(t.right);
      };
      collect(root);
      f.push({ kind: "end", look: (p) => (p === st.best ? "found" : inside.includes(p) ? "active" : "idle"), best: st.best, answer: answerOf(st.best, inside.length), info: [answerOf(st.best, inside.length).split("; ")[0], `u pravougaoniku: ${inside.length}`, `pogledano: ${nearSeen} + ${read.length}, od po ${n}`], hl: ["Some(best.1)"], say: `Najbliža je ${name(st.best)}, uz ${nearSeen} od ${n} pogledanih tačaka, a za pravougaonik ${read.length}. ${nearSeen === n ? "Ovde odsecanje nije pomoglo nimalo: krug je prešao svaku granicu na koju je naišao." : "Na malo tačaka ušteda je mala, ali se sa dvostruko više tačaka dodaje samo još jedan nivo."}` });
      return f;
    },
    draw(f, { points, q, rect }) {
      const root = build(points), nodes = all(root), shown = f.kind === "build" ? nodes.filter((t) => t.depth <= f.depth) : nodes, m = [...ticks(), plane()], isRect = f.kind === "rect" || f.kind === "end";
      (f.gone ?? []).forEach((g, i) => m.push(...area(`gone${i}`, g.region, "seen")));
      if (isRect) m.push(...area("rect", [...rect.low, ...rect.high], "active"));
      m.push(...shown.map((t) => cut(t, f.kind === "build" ? (t.depth === f.depth ? "active" : "idle") : f.cur === undefined ? "ghost" : t.p === f.cur.p ? (f.strongCut ?? "active") : "ghost")));
      if (f.best) m.push(...circle(q, Math.sqrt(d2(f.best, q))));
      m.push(...points.map((p) => dot(p, f.look(p))), ...(f.kind === "build" ? [] : [target(q)]));
      for (let d = 0; d <= Math.max(...nodes.map((t) => t.depth)); d++) m.push(label(`ax${d}`, 366, nodeY({ depth: d }) + 18, AX[d % 2], { anchor: "middle" }));
      m.push(...drawTree(root, f.look, { show: (t) => shown.includes(t) }));
      const last = f.kind === "build" && f.depth === Math.max(...nodes.map((t) => t.depth));
      if (last) m.push(label("arr", RX, 236, "isto to u memoriji, jedan niz"), ...nodes.map((t) => mark.cell(`a${name(t.p)}`, RX + t.at * (NW + 3), 246, NW, 26, name(t.p), { size: 13, state: t === root ? "active" : "idle" })));
      return [...m, ...lines(f.info)];
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj tačaka",
    layouts: [["ravnomerno", "najbliža, ravnomerno"], ["grozd", "najbliža, grozd"], ["krug", "najbliža, sve jednako daleko"], ["pravougaonik", "pravougaonik"], ["pravljenje", "pravljenje"]],
    benchNote: "Vreme <b>jednog pitanja</b>, a u poslednjem rasporedu vreme pravljenja cele strukture. Pitanja su nasumična i svaki put druga. „Grozd“: 99 od 100 tačaka je u hiljadu puta užem kvadratu, i za takva mesta se i pita. „Sve jednako daleko“: tačke su na kružnici, a pita se za njen centar. U pravougaoniku je u proseku oko 20 tačaka. Koordinate su <code>f64</code>. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: k-d tree",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`), M = 1000000;
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brže` : mine / other >= 1.15 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const FILES = [["scan", "prolaz"], ["grid", "mreža"], ["kd", "k-d tree"]], mem = row(bench.memorija, M), small = row(bench.ravnomerno, 100), even = row(bench.ravnomerno, M), town = row(bench.grozd, M), ring = row(bench.krug, M), rect = row(bench.pravougaonik, M), make = row(bench.pravljenje, M);
      const line = (name, x, show = t) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      return `<p>Milion tačaka, vreme jednog pitanja:</p>
        <table><thead><tr><th></th>${FILES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${line("najbliža, ravnomerno", even)}${line("najbliža, grozd", town)}${line("najbliža, sve jednako daleko", ring)}${line("pravougaonik sa oko 20 tačaka", rect)}${line("pravljenje", make)}${line("bajtova po tački", mem, r)}</tbody></table>
        <p>K-d tree je jedini od tri kome i ravnomerne i zgusnute tačke traže približno isto: ${t(even.kd)} i ${t(town.kd)}. Mreža na grozdu padne sa ${t(even.grid)} na ${t(town.grid)}. Pošto se raspored stvarnih podataka retko zna unapred, a obično nije ravnomeran, stablo je siguran izbor, a uz to ne troši ništa preko samih tačaka.</p>
        <ul><li><b>Gde gubi, ravnomerne tačke:</b> u odnosu na mrežu je stablo ${versus(even.kd, even.grid)} za najbližu i ${versus(rect.kd, rect.grid)} za pravougaonik, a pravljenje traje ${r(make.kd / make.grid)} puta duže. Za čestice u simulaciji ili mrežu senzora uzmi mrežu.</li>
        <li><b>Gde gubi, ništa ne otpada:</b> kad su sve tačke jednako daleko, stablo je prema prolazu ${versus(ring.kd, ring.scan)}. Obiđe sve, i to skačući po memoriji.</li>
        <li><b>Malo tačaka:</b> na 100 je stablo prema prolazu ${versus(small.kd, small.scan)} (${t(small.kd)} prema ${t(small.scan)}), a prolaz ne traži nikakvu pripremu.</li>
        <li><b>Malo pitanja:</b> pravljenje na milion tačaka traje koliko i oko ${r(make.kd / even.scan)} prolaza. Za manje pitanja od toga stablo se ne isplati.</li></ul>
        <p>Isto stablo na ${num(100000)} ravnomernih tačaka, kad raste broj dimenzija:</p>
        <table><thead><tr><th>dimenzija</th><th>prolaz</th><th>k-d tree</th><th>pogledano tačaka</th></tr></thead><tbody>${bench.dimenzije.map((x) => `<tr><td>${x.n}</td><td>${t(x.scan)}</td><td>${t(x.kd)}</td><td>${num(Math.round(x.visited))}</td></tr>`).join("")}</tbody></table>
        <p>U 16 dimenzija stablo je prema prolazu ${versus(row(bench.dimenzije, 16).kd, row(bench.dimenzije, 16).scan)}.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Kod ravnomernih tačaka linija prolaza raste srazmerno sa n, a druge dve su skoro ravne. Na rasporedu „grozd“ mreža se pridruži prolazu: na istoj mapi je hiljadu puta uži kvadrat manji od jedne ćelije, pa je u njoj gotovo sve. Na kružnici sve tri linije rastu jednako strmo; to je raspored napravljen protiv svake strukture koja se oslanja na odsecanje.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>tačke i pitanja</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>do nekoliko stotina tačaka, ili malo pitanja</td><td>prolaz kroz sve</td></tr>
        <tr><td>ravnomerno raspoređene, ili se stalno pomeraju</td><td>mrežu ćelija; pravi se iznova u dva prolaza</td></tr>
        <tr><td>raspored nepoznat ili zgusnut, tačke miruju</td><td>k-d tree</td></tr>
        <tr><td>tačke se dodaju i brišu, ili su u pitanju pravougaonici i putanje</td><td>R-stablo, paket ${code("rstar")} (nije meren ovde)</td></tr>
        <tr><td>desetine ili stotine dimenzija</td><td>prolaz, ili približna pretraga</td></tr>
        <tr><td>podaci su u bazi</td><td>prostorni indeks baze; PostgreSQL za tip ${code("point")} ima SP-GiST indeks, sa ${code("kd_point_ops")} kao jednom od varijanti</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>prolaz</th><th>mreža</th><th>k-d tree</th></tr></thead><tbody>
        <tr><td>k najbližih</td><td>gomila od k kroz sve tačke</td><td>ista petlja, a staje se po k-toj</td><td>gomila od k, a krug ide kroz k-tu; slika u tabu „Dublje“</td></tr>
        <tr><td>dodaj tačku</td><td>${code("push")}</td><td>ovakva mreža se pravi iznova; sa nizom po ćeliji je ${code("push")}</td><td>pravi se iznova, ili se nove drže sa strane i gledaju prolazom dok ih ne bude previše</td></tr>
        <tr><td>svi u krugu poluprečnika r</td><td>uslov u petlji</td><td>ćelije koje krug dodiruje</td><td>${code("search")} sa stalnim krugom</td></tr>
        <tr><td>treća dimenzija</td><td>samo D = 3</td><td>još jedna petlja, i mnogo praznih ćelija</td><td>samo D = 3</td></tr>
        <tr><td>geografska širina i dužina</td><td>druga funkcija rastojanja</td><td colspan="2">stepen dužine nije svuda jednako dugačak, i mapa se spaja kod 180°; pre gradnje pretvori u x, y, z na lopti</td></tr>
        <tr><td>uz tačku ide zapis</td><td colspan="3">uz koordinate čuvaj redni broj zapisa; premešta se zajedno sa tačkom</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema nijednu prostornu strukturu, ali ima ${code("select_nth_unstable_by")}, koja je teži deo gradnje. Paket ${code("kiddo")} je k-d tree u dva oblika: nepromenljiv, za tačke poznate unapred, i promenljiv. Uz promenljivi dokumentacija navodi ograničenje: najviše 32 tačke sa istom vrednošću na osi po kojoj se deli. Paket ${code("rstar")} je R-stablo, sa dodavanjem i brisanjem. Nijedan nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Listovi sa više tačaka.</b> Silazak se zaustavi na, recimo, 16 tačaka, pa se one pregledaju petljom. Česta dorada, ista ideja; nije merena ovde.</li>
        <li><b>Quadtree.</b> Kvadrat se deli na četiri jednaka, bez obzira na to gde su tačke. Prilagođava se gustini, i lako prima nove tačke, ali dubina zavisi od toga koliko su dve tačke blizu, a ne od njihovog broja. Napravljen je na stranici <a href="../quadtree/index.html"><b>Quadtree</b></a>, a za pravougaonike služi <a href="../r_tree/index.html"><b>R-tree</b></a>.</li>
        <li><b>Voronojev dijagram.</b> Unapred izračuna čija je najbliža svaka tačka ravni. Za čitanje odličan, ali mnogo teži za pravljenje.</li>
        <li><b>Približna pretraga.</b> Kad ne mora baš najbliža, kao kod sličnih slika ili tekstova sa stotinama dimenzija.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const SEEN = [[2, 19], [4, 58], [8, 794], [12, 7296], [16, 9813]], dots = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const dimensions = {
    label: "pogledano od 10.000 ravnomernih tačaka, prosek na 200 pitanja", height: 300,
    frames: () => [
      "Dve dimenzije: 19 tačaka od 10.000. Ovo je slučaj zbog kog se stablo pravi.",
      "Četiri dimenzije: 58. Još uvek odlično.",
      "Osam: 794. Iza jedne granice je i dalje pola tačaka, ali krug sada prelazi mnogo više granica.",
      "Dvanaest: 7.296. Tačaka ima samo dovoljno za 13 ili 14 podela, dakle <b>jedva po jednu na svaku osu</b>. Po većini osa tačke nisu ni podeljene dvaput, a najbliža je daleko po mnogo osa istovremeno.",
      "Šesnaest: 9.813, skoro sve. Krug do najbliže je u ovoliko dimenzija toliko širok da prelazi gotovo svaku granicu. Prolaz kroz niz tada radi isti posao, samo bez skakanja po memoriji.",
    ].map((say, i) => ({ n: i + 1, say })),
    draw: (f) => SEEN.slice(0, f.n).flatMap(([d, v], i) => { const w = Math.max(3, (v / 10000) * 480), y = 20 + i * 54; return [label(`n${i}`, 20, y + 21, `dimenzija: ${d}`), mark.cell(`b${i}`, 140, y, w, 32, "", { state: v > 5000 ? "compare" : i === f.n - 1 ? "active" : "seen" }), strong(`v${i}`, 150 + w, y + 21, dots(v))]; }),
  };
  const DIAG = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]];
  const chain = (() => { let root = null; const at = []; for (const p of DIAG) { let depth = 0, t = root, up = null; while (t) { up = t; t = p[t.axis] < t.p[t.axis] ? t.left : t.right; depth++; } const x = { p, axis: depth % 2, depth, up, left: null, right: null }; if (up) { if (p[up.axis] < up.p[up.axis]) up.left = x; else up.right = x; } else root = x; at.push(x); } return at; })();
  const order = {
    label: "sedam tačaka duž puta, redom kojim su snimljene", height: 330,
    frames: () => [
      { n: 3, say: "Uređaj snima put, i svaka nova tačka je severoistočno od prethodne. Kad se dodaju u stablo jedna po jedna, svaka je i po x i po y veća od svih, pa uvek ide desno." },
      { n: 7, say: "Posle sedam tačaka stablo je lanac od sedam nivoa. Pravila su sva ispoštovana, ali silazak više ništa ne polovi: za n tačaka ima n koraka." },
      { n: 7, med: true, say: "Iste tačke, gradnja po medijani: tri nivoa. Zato se stablo gradi <b>odjednom</b>, a ne dodavanjem. Milion tačaka ima 20 nivoa, ma kojim redom stigle." },
    ],
    draw(f) {
      const m = [], put = (t, x, y, up) => { if (up) m.push(mark.link(`e${name(t.p)}`, up[0] + 22, up[1] + 29, x + 22, y - 2)); m.push(mark.cell(`c${name(t.p)}`, x, y, 44, 28, name(t.p), { size: 14, state: f.med ? "found" : "compare" })); };
      if (f.med) { const walk = (t, up) => { if (!t) return; const at = [60 + t.at * 90, 60 + t.depth * 80]; put(t, ...at, up); walk(t.left, at); walk(t.right, at); }; walk(build(DIAG), null); }
      else chain.slice(0, f.n).forEach((t) => put(t, 60 + t.depth * 90, 14 + t.depth * 40, t.up && [60 + t.up.depth * 90, 14 + t.up.depth * 40]));
      return [...m, strong("t", 20, 318, `nivoa: ${f.med ? 3 : f.n}, tačaka: ${f.n}`)];
    },
  };
  const FIG = { points: [[7, 1], [0, 3], [9, 6], [6, 9], [1, 0], [0, 2], [1, 8], [2, 8], [5, 7], [3, 3], [9, 0]], q: [7, 7] };
  const kNearest = {
    label: "tri najbliže umesto jedne: krug ide kroz treću", height: 366,
    frames() {
      const k = 3, f = [], best = [], root = build(FIG.points), seen = [], gone = [];
      const snap = (t, say) => f.push({ t, best: [...best], seen: [...seen], gone: [...gone], say });
      const limit = () => (best.length < k ? Infinity : d2(best.at(-1), FIG.q));
      const go = (t) => {
        seen.push(t.p); const far = d2(t.p, FIG.q), full = best.length === k, takes = far < limit(); let out = null;
        if (takes) { best.push(t.p); best.sort((a, b) => d2(a, FIG.q) - d2(b, FIG.q)); if (best.length > k) out = best.pop(); }
        snap(t, `${name(t.p)}, d² = ${far}. ${!full ? `U gomili ${plural(best.length, "je", "su", "je")} ${best.length} od ${k}.${best.length < k ? " Dok se ne napuni, ništa ne sme da se odseče." : ` Sada postoji i krug: ide kroz najdalju od njih, d² = ${limit()}.`}` : takes ? `Bliža je od treće, pa ${name(out)} ispada iz gomile i krug se smanjuje na ${limit()}.` : `Dalja je od treće (${limit()}), pa se preskače.`}`);
        const diff = FIG.q[t.axis] - t.p[t.axis], [near, other, region] = diff < 0 ? [t.left, t.right, t.hi] : [t.right, t.left, t.lo];
        if (near) go(near);
        if (!other) return;
        if (diff * diff < limit()) return go(other);
        gone.push(region); snap(t, `Do granice kroz ${name(t.p)} na kvadrat ima ${diff * diff}, a krug ima ${limit()}. Otpada: ${pts(other.n)}.`);
      };
      go(root);
      f.push({ t: null, best: [...best], seen: [...seen], gone: [...gone], say: `Tri najbliže su ${best.map(name).join("; ")}. Pogledano je ${seen.length} od ${FIG.points.length}. Najdalja od k stoji na vrhu <b>gomile</b>, pa se i čita i zamenjuje odmah. Ovo nije u kodu na stranici: menja se samo šta je „najbolja do sada“.` });
      return f;
    },
    draw: (f) => [...ticks(), plane(), ...f.gone.flatMap((g, i) => area(`gone${i}`, g, "seen")), ...all(build(FIG.points)).map((t) => cut(t, f.t && t.p === f.t.p ? "active" : "ghost")), ...(f.best.length === 3 ? circle(FIG.q, Math.sqrt(d2(f.best[2], FIG.q))) : []), ...FIG.points.map((p) => dot(p, f.best.some((b) => name(b) === name(p)) ? "found" : f.t && f.t.p === p ? "active" : f.seen.includes(p) ? "seen" : "idle")), target(FIG.q),
      label("h", RX, 60, "gomila od tri, najdalja je poslednja"), ...f.best.map((p, i) => mark.cell(`h${name(p)}`, RX + i * 90, 74, 80, 34, name(p), { size: 16, state: i === 2 ? "compare" : "found", sub: `d² = ${d2(p, FIG.q)}` })), strong("s", RX, 180, `pogledano tačaka: ${f.seen.length}`)],
  };
  const deep = {
    title: "K-d tree: kada granica pomaže, a kada ne",
    figures: { "Mnogo dimenzija": dimensions, "Zašto se gradi odjednom": order, "Više najbližih": kNearest },
    article: [
      ["Čemu služi", `<p>Za pitanja o blizini u malo dimenzija, nad tačkama koje miruju: najbliža stanica, boja iz palete najsličnija datoj (tri dimenzije: crvena, zelena, plava), najbliže izmereno mesto za procenu temperature, uparivanje dva snimka istog predmeta tačku po tačku.</p>`],
      ["Analogija", `<p>Traži se najbliža pekara u gradu koji preseca reka. Najbliža na ovoj obali je na 300 metara, a do reke ima 500. Pekare preko reke ne treba ni prebrojati. Da je do reke 100 metara, moralo bi i preko mosta da se pogleda, iako se na kraju možda ispostavi da tamo nema ničeg bližeg.</p>`],
      ["Mnogo dimenzija", `<p>Odsecanje radi dok je krug mali prema delovima na koje je prostor podeljen. Sa svakom novom dimenzijom ima dvostruko više uglova u koje tačka može da ode, pa je ista količina tačaka sve ređa, a najbliža sve dalje. Grubo pravilo: tačaka treba da bude <b>mnogo više od 2 na broj dimenzija</b>. Za 16 dimenzija to je mnogo više od 65.536. Brojeve sa slike proverava test ${code("visited_by_dimension")}.</p>`],
      ["Zašto se gradi odjednom", `<p>Uravnoteženo stablo pretrage se posle dodavanja popravlja rotacijom, kao ${page("data_structures/red_black_tree", "red-black tree")}. Ovde to ne može: rotacija podigne čvor za jedan nivo, a nivo određuje osu. Čvor koji je delio po y našao bi se tamo gde se deli po x, i sve ispod njega bi bilo na pogrešnim mestima. Zato se deo koji se previše nakrivi pravi iznova, ili se uzme struktura koja se širi kao ${page("data_structures/b_tree", "B-tree")}, a to je R-stablo.</p>`],
      ["Više najbližih", `<p>Umesto jedne najbolje čuva se ${page("data_structures/binary_heap", "gomila")} od k najboljih, sa najdaljom na vrhu. Sve ostalo je isto: krug ide kroz tu najdalju. Sa većim k krug je veći, pa se i manje odseca.</p>`],
      ["Kako se implementira", `<ol><li>Tačke drži u jednom nizu, a stablo neka bude dogovor: koren je u sredini dela.</li><li>Gradi pomoću ${code("select_nth_unstable_by")}. Za ${code("f64")} poredi sa ${code("total_cmp")}, jer ${code("partial_cmp")} za ${code("NaN")} nema odgovor.</li><li>U pretrazi prvo pogledaj čvor, pa bližu stranu, pa tek onda proveri granicu.</li><li>Poredi kvadrate, i granicu kvadriraj.</li><li>Testiraj prema prolazu kroz sve. Kad su dve jednako daleko, poredi rastojanja, a ne tačke.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> granice prate podatke, pa nema veličine ćelije koju treba pogoditi.</li><li><b>Za:</b> bez dodatne memorije; niz može da se upiše u datoteku i učita kao gotovo stablo.</li><li><b>Protiv:</b> nova tačka traži pravljenje iznova.</li><li><b>Protiv:</b> vreme zavisi od pitanja. Mesto daleko od svih tačaka ima ogroman krug, i skoro ništa ne otpada.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/segment_tree", "Segment tree")}</b> takođe preskače ceo deo kad se iz jednog podatka vidi da u njemu nema odgovora. Tamo je deo opseg mesta u nizu, a ovde komad ravni.</li><li><b>${page("algorithms/quicksort", "Quicksort")}</b>: podela oko pivota, od koje je napravljen i izbor medijane.</li><li><b><a href="../../problems/leetcode_0215_kth_largest_element_in_an_array/index.html">Kth Largest Element in an Array</a></b>: izbor bez sortiranja, na jednom nizu.</li><li>Pojmovi: ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")}, ${concept("odsecanje", "odsecanje")}, ${concept("podeli-pa-vladaj", "podeli pa vladaj")}, ${concept("f64", "f64")}.</li><li>Strukturu je opisao Jon Louis Bentley 1975. godine.</li></ul>`],
    ],
  };

  LC.start({
    title: "K-d tree", group: "Range queries", home: "data_structures/index.html", strict: true,
    summary: "Najbliža tačka i tačke u pravougaoniku: ravan se deli po medijani, čas po x, čas po y, a polovina koju krug ne dodiruje se preskače.",
    input: {
      fields: [{ id: "points", label: "tačke x,y", size: 46 }, { id: "q", label: "traženo mesto", size: 5 }, { id: "rect", label: "pravougaonik", size: 10 }],
      presets: [
        { label: "Prava najbliža je preko granice", values: { points: "7,1 0,3 9,6 6,9 1,0 0,2 1,8 2,8 5,7 3,3 9,0", q: "7,7", rect: "4,7..9,9" } },
        { label: "Sve jednako daleko: ništa ne otpada", values: { points: "9,4 4,9 0,1 1,0 7,0 8,1 0,7 1,8 7,8 8,7", q: "4,4", rect: "0,6..5,9" } },
        { label: "Grozd i jedna daleka: mreža gubi", values: { points: "0,0 1,0 2,0 0,1 1,1 2,1 0,2 1,2 2,2 9,9", q: "2,3", rect: "0,0..1,1" } },
        { label: "Sve na jednoj liniji", values: { points: "0,4 1,4 2,4 3,4 5,4 6,4 8,4 9,4", q: "4,7", rect: "2,3..6,5" } },
        { label: "Traženo mesto daleko od svih", values: { points: "6,8 7,6 7,9 8,7 8,8 9,6 9,8", q: "0,0", rect: "0,0..5,5" } },
      ],
      parse(v) {
        const point = (s) => { const m = /^(\d),(\d)$/.exec(s); if (!m) throw new Error(`„${s}“ nije tačka. Piše se x,y, a oba su cifre od 0 do 9.`); return [Number(m[1]), Number(m[2])]; };
        const points = v.points.trim().split(/\s+/).filter(Boolean).map(point);
        if (points.length < 2 || points.length > CAP) throw new Error(`Za prikaz treba od 2 do ${CAP} tačaka.`);
        if (new Set(points.map(name)).size < points.length) throw new Error("Ista tačka je navedena dvaput; na slici se ne bi razlikovale.");
        const q = point(v.q.trim()), ends = v.rect.trim().split("..");
        if (ends.length !== 2) throw new Error("Pravougaonik se piše kao 4,7..9,9.");
        const [low, high] = ends.map((s) => point(s.trim()));
        if (low[0] >= high[0] || low[1] >= high[1]) throw new Error("Pravougaonik: prvo donji levi ugao, pa gornji desni.");
        return { points, q, rect: { low, high } };
      },
      random(rnd) {
        const d = (n) => Math.floor(rnd() * n), n = 2 + d(CAP - 1), points = [], tight = rnd() < 0.3 ? 4 : 10;
        while (points.length < n) { const p = [d(tight), d(tight)]; if (!points.some((x) => name(x) === name(p))) points.push(p); }
        const low = [d(9), d(9)], high = low.map((x) => x + 1 + d(9 - x));
        return { points, q: [d(10), d(10)], rect: { low, high } };
      },
      /** Nezavisno od scena; kad su dve jednako blizu, važi bilo koja. */
      valid({ points, q, rect }, ans) {
        const m = /^najbliža: (\d),(\d); u pravougaoniku: (\d+)$/.exec(ans);
        if (!m) return false;
        const p = [Number(m[1]), Number(m[2])], least = Math.min(...points.map(([x, y]) => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1])));
        const count = points.filter(([x, y]) => x >= rect.low[0] && x <= rect.high[0] && y >= rect.low[1] && y <= rect.high[1]).length;
        return points.some((x) => name(x) === name(p)) && (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 === least && count === Number(m[3]);
      },
    },
    scenes: [task, scan, grid, kd], compare, deep,
  });
})();
