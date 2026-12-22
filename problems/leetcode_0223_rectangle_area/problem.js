// Rectangle Area: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const show = (v) => String(v).replace("-", "−");
  /** U računu je negativan broj u zagradi: 3 − (−4). */
  const arg = (v) => (v < 0 ? `(${show(v)})` : String(v));

  // ---------- račun ----------
  const MAX_X = 10, MAX_Y = 6;
  const area = (r) => (r[2] - r[0]) * (r[3] - r[1]);
  /** Presek po jednoj osi: od većeg početka do manjeg kraja; širina sme da bude negativna. */
  const meet = (a, b, k) => { const from = Math.max(a[k], b[k]), to = Math.min(a[k + 2], b[k + 2]); return { from, to, size: to - from }; };

  // ---------- crtanje ----------
  const U = 20, X0 = 70, Y0 = 22, PANEL = 684;
  const X = (x) => X0 + (x + MAX_X) * U, Y = (y) => Y0 + (MAX_Y - y) * U;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const rect = (key, r, state) => mark.cell(key, X(r[0]), Y(r[3]), (r[2] - r[0]) * U, (r[3] - r[1]) * U, "", { over: true, state });
  const plane = () => [mark.cell("plane", X(-MAX_X), Y(MAX_Y), 2 * MAX_X * U, 2 * MAX_Y * U, "", { over: true, state: "ghost" }),
    mark.link("ax", X(-MAX_X), Y(0), X(MAX_X), Y(0), { state: "idle" }), mark.link("ay", X(0), Y(MAX_Y), X(0), Y(-MAX_Y), { state: "idle" })];
  const panel = (lines, y = 70) => lines.map((t, i) => mark.text("p" + i, PANEL, y + i * 28, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 13 : Math.min(17, Math.floor(150 / (t.length * 0.6))) }));
  const small = { size: 12 };
  /** Jedan interval ispod slike (osa x) ili desno od nje (osa y), sa brojevima na krajevima. */
  function bar(axis, i, from, to, state) {
    const key = `${axis}${i}`;
    if (axis === "x") { const y = 282 + i * 24; return [mark.cell(key, X(from), y, (to - from) * U, 14, "", { state }), mark.text(key + "a", X(from) - 6, y + 12, show(from), { anchor: "end", ...small }), mark.text(key + "b", X(to) + 6, y + 12, show(to), small)]; }
    const x = 520 + i * 32;
    return [mark.cell(key, x, Y(to), 14, (to - from) * U, "", { state }), mark.text(key + "b", x + 7, Y(to) - 6, show(to), { anchor: "middle", ...small }), mark.text(key + "a", x + 7, Y(from) + 15, show(from), { anchor: "middle", ...small })];
  }
  /** Dva intervala i, ispod njih, presek ili praznina. */
  function shadow(axis, a, b, state) {
    const k = axis === "x" ? 0 : 1, m = meet(a, b, k), names = ["A", "B", m.size < 0 ? "praznina" : "presek"];
    return [...bar(axis, 0, a[k], a[k + 2], state ?? "compare"), ...bar(axis, 1, b[k], b[k + 2], state ?? "active"), ...bar(axis, 2, Math.min(m.from, m.to), Math.max(m.from, m.to), state ?? (m.size < 0 ? "ghost" : "found")),
      ...names.map((t, i) => (axis === "x" ? label("nx" + i, 8, 294 + i * 24, i === 2 ? (m.size < 0 ? "jaz" : "∩") : t, { size: 13 }) : label("ny" + i, 527 + i * 32, 296, i === 2 ? (m.size < 0 ? "jaz" : "∩") : t, { anchor: "middle", size: 13 })))];
  }
  /** Oba pravougaonika i njihov zajednički deo. */
  function pair(a, b, { A = "compare", B = "active", both = "found" } = {}) {
    const mx = meet(a, b, 0), my = meet(a, b, 1);
    return [...plane(), rect("A", a, A), rect("B", b, B), ...(mx.size > 0 && my.size > 0 ? [rect("both", [mx.from, my.from, mx.to, my.to], both)] : [])];
  }
  const legend = () => [mark.cell("la", 628, 24, 26, 18, "A", { size: 13, state: "compare" }), mark.cell("lb", 666, 24, 26, 18, "B", { size: 13, state: "active" }), mark.cell("lc", 704, 24, 26, 18, "∩", { size: 13, state: "found" })];
  const how = (m) => (m.size > 0 ? `zajednički je deo od ${show(m.from)} do ${show(m.to)}, dužine ${m.size}` : m.size === 0 ? `dodiruju se samo u ${show(m.from)}, pa je dužina 0` : `jedan se završava u ${show(m.to)}, a drugi počinje tek u ${show(m.from)}, pa nemaju ništa zajedničko`);

  // ---------- zadatak ----------
  const APART = [[-8, -5, -4, -2], [3, 1, 8, 5]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Presek u ravni su dva preseka na osi", height: 350,
    lead: "Dva pravougaonika su zadata donjim levim i gornjim desnim uglom. Koliku površinu zajedno pokrivaju?",
    frames({ a, b }) {
      const f = [], mx = meet(a, b, 0), my = meet(a, b, 1), overlap = Math.max(0, mx.size) * Math.max(0, my.size), sum = area(a) + area(b);
      const snap = (o) => f.push({ a, b, lines: [], ...o });
      snap({ lines: [`A: ${area(a)}`, `B: ${area(b)}`], say: `Površina A je ${a[2] - a[0]} · ${a[3] - a[1]} = ${area(a)}, a B ${b[2] - b[0]} · ${b[3] - b[1]} = ${area(b)}. Strane su uporedne sa osama, nema kosih.` });
      snap({ lines: [`${area(a)} + ${area(b)} = ${sum}`, overlap ? "presek je ušao dvaput" : "preseka nema"], flash: true, say: overlap ? `Zbir je ${sum}, ali zajednički deo je ušao dvaput: jednom kao deo A, jednom kao deo B. Treba ga jednom oduzeti. Ostaje samo pitanje koliki je.` : `Zbir je ${sum}. Ovde zajedničke površine nema, ali program to mora da utvrdi.` });
      snap({ x: true, lines: [`po x: ${show(mx.size)}`, `${show(mx.to)} − ${arg(mx.from)}`], say: `Gledaj samo osu x, kao da su oba pravougaonika bacila senku nadole. Ostaju dva ${code("intervala")}. Zajedničko počinje na <b>većem početku</b>, ${show(mx.from)}, a završava se na <b>manjem kraju</b>, ${show(mx.to)}: ${how(mx)}.` });
      snap({ x: true, y: true, lines: [`po y: ${show(my.size)}`, `${show(my.to)} − ${arg(my.from)}`], say: `Isto i za osu y, sa senkom udesno: veći početak je ${show(my.from)}, manji kraj ${show(my.to)}. ${how(my)[0].toUpperCase()}${how(my).slice(1)}. Dve ose se nigde ne mešaju.` });
      snap({ x: true, y: true, both: true, lines: overlap ? [`${mx.size} · ${my.size} = ${overlap}`, "površina preseka"] : ["presek: 0", "bar jedna osa", "nema zajedničko"], say: overlap ? `Tačka je u oba pravougaonika tačno kad joj je x u zajedničkom delu po x <b>i</b> y u zajedničkom delu po y. Zato je presek opet pravougaonik, ${mx.size} × ${my.size} = ${overlap}.` : `Za zajedničku površinu je potreban zajednički deo na <b>obe</b> ose. Ovde ga ${mx.size <= 0 && my.size <= 0 ? "nema ni na jednoj" : `na osi ${mx.size <= 0 ? "x" : "y"} nema, pa druga osa ne vredi ništa`}.` });
      const own = mx.size < 0 && my.size < 0, [p, q] = own ? [a, b] : APART, qx = meet(p, q, 0), qy = meet(p, q, 1);
      snap({ a: p, b: q, x: true, y: true, trap: true, lines: [`${show(qx.size)} · ${show(qy.size)} = ${qx.size * qy.size}`, "lažan presek!"], say: `<b>Zamka.</b> ${own ? "Ovde su" : "Drugi par, samo za ovo:"} pravougaonici razdvojeni po obe ose. Manji kraj minus veći početak je po x ${show(qx.size)}, po y ${show(qy.size)}. Minus puta minus daje plus, pa bi presek „ispao“ ${qx.size * qy.size}, a nema ga. Zato se svaka negativna dužina pretvara u 0 <b>pre</b> množenja.` });
      snap({ done: true, lines: [`${area(a)} + ${area(b)} − ${overlap}`, `= ${sum - overlap}`], answer: sum - overlap, say: `Odgovor: ${area(a)} + ${area(b)} − ${overlap} = ${sum - overlap}.` });
      return f;
    },
    draw: (f) => [...pair(f.a, f.b, f.done ? { A: "found", B: "found" } : f.x && !f.both && !f.trap ? { both: "seen" } : f.flash || f.both ? {} : { both: "idle" }), ...legend(), ...(f.x ? shadow("x", f.a, f.b) : []), ...(f.y ? shadow("y", f.a, f.b) : []), ...panel(f.lines)],
    article: [
      ["Šta se traži", `
        <p>Ulaz je osam brojeva: ${code("ax1, ay1, ax2, ay2")} za prvi i isto za drugi pravougaonik. Primeri sa LeetCode-a:</p>
        <pre>A = (-3, 0, 3, 4), B = (0, -1, 9, 2)    -> 45
A = (-2, -2, 2, 2), B = (-2, -2, 2, 2)  -> 16</pre>
        <p>U drugom su isti, pa je odgovor površina jednog.</p>`],
      ["Zbir manje presek", `
        <p>Ovo je najmanji primer ${concept("ukljucivanje-i-iskljucivanje", "uključivanja i isključivanja")}: ono što je u obe grupe ulazi u zbir dvaput, pa se jednom oduzme. Sav posao je u preseku.</p>`],
      ["Zašto se ose ne mešaju", `
        <p>Pravougaonik sa stranama uporednim sa osama je skup tačaka za koje važe dva nezavisna uslova: x je u jednom intervalu, y u drugom. Biti u oba pravougaonika znači četiri uslova. Dva su o x, dva o y, i mogu da se grupišu po osi. Zato je dovoljan ${concept("intervali", "presek dva intervala")}, dvaput.</p>
        <p>Za kosi pravougaonik ovo ne važi, i tamo je presek mnogougao.</p>`],
      ["Svi položaji odjednom", `
        <p>Delimičan presek, krst, jedan u drugom, dodir ivicom, razdvojeni: za dva intervala ih ima puno, a za dva pravougaonika još više. Veći početak i manji kraj daju tačan odgovor za sve, bez ijednog pitanja koji je slučaj u pitanju.</p>`],
      ["Zamke", `
        <ul><li><b>Minus puta minus.</b> Kad su razdvojeni po obe ose, proizvod dve negativne dužine je pozitivan. Ako su razdvojeni samo po jednoj, proizvod je negativan, i tada se zbir pogrešno <i>poveća</i>.</li>
        <li><b>Odsecanje posle množenja.</b> ${code("(width * height).max(0)")} hvata samo drugi slučaj, a prvi propušta.</li>
        <li><b>Dodir.</b> Zajednička ivica ili ugao imaju površinu 0. Formula to daje sama.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Koordinate su od −10<sup>4</sup> do 10<sup>4</sup>, i uvek je ${code("x1 <= x2")} i ${code("y1 <= y2")}. Pravougaonik sme da bude i duž ili tačka, površine 0.</li>
        <li>Najveća površina jednog je 20.000 · 20.000 = 4 · 10<sup>8</sup>, a zbir dva 8 · 10<sup>8</sup>. Staje u ${code("i32")}, čija je granica oko 2,1 · 10<sup>9</sup>.</li>
        <li>Sa koordinatama do 10<sup>9</sup> već jedna površina ne bi stala, i trebalo bi preći na ${code("i64")} pre množenja.</li></ul>`],
    ],
  };

  // ---------- 1. presek intervala ----------
  const formula = {
    id: "presek", tab: "1. Presek dva intervala", name: "Presek dva intervala", file: "overlap", title: "Zbir manje presek, osa po osa", height: 350, best: true, technique: ["Inclusion-exclusion"],
    time: "O(1)", space: "O(1)",
    lead: "Dve površine se saberu, a od zbira se oduzme zajednički deo. Njegova širina i visina se računaju posebno, i nijedna ne sme da bude manja od nule.",
    pro: "Nekoliko oduzimanja i poređenja, bez ijednog grananja", con: "Ne proširuje se lako: za k pravougaonika traži preseke svih podskupova",
    why: [["Zašto ovo", "Najkraće, najbrže, i svi položaji idu istim putem kroz kod."], ["Kada ne", "Kad je pravougaonika više od dva-tri. Tada mreža polja ili pokretna linija."]],
    frames({ a, b }) {
      const f = [], mx = meet(a, b, 0), my = meet(a, b, 1), w = Math.max(0, mx.size), h = Math.max(0, my.size), total = area(a) + area(b) - w * h;
      const snap = (o) => f.push({ lines: [], ...o });
      snap({ only: "A", lines: [`A = ${area(a)}`], hl: ["let area_a = (ax2 - ax1) * (ay2 - ay1);"], say: `Površina A: (${show(a[2])} − ${arg(a[0])}) · (${show(a[3])} − ${arg(a[1])}) = ${area(a)}.` });
      snap({ only: "B", lines: [`B = ${area(b)}`, `A = ${area(a)}`], hl: ["let area_b = (bx2 - bx1) * (by2 - by1);"], say: `Površina B: (${show(b[2])} − ${arg(b[0])}) · (${show(b[3])} − ${arg(b[1])}) = ${area(b)}.` });
      snap({ x: true, lines: [`širina: ${show(mx.size)}`, `A + B = ${area(a) + area(b)}`], hl: ["let width = ax2.min(bx2) - ax1.max(bx1);"], say: `Širina zajedničkog dela: manji od krajeva ${show(a[2])} i ${show(b[2])}, minus veći od početaka ${show(a[0])} i ${show(b[0])}. To je ${show(mx.to)} − ${arg(mx.from)} = ${show(mx.size)}.${mx.size < 0 ? " Negativno: između njih je praznina." : ""}` });
      snap({ x: true, y: true, lines: [`visina: ${show(my.size)}`, `širina: ${show(mx.size)}`], hl: ["let height = ay2.min(by2) - ay1.max(by1);"], say: `Visina na isti način, po y: ${show(my.to)} − ${arg(my.from)} = ${show(my.size)}.${my.size < 0 ? " Negativno: i ovde je praznina." : ""}` });
      snap({ x: true, y: true, cut: true, lines: [`presek: ${w} · ${h} = ${w * h}`, ...(mx.size < 0 ? [`širina ${show(mx.size)} postaje 0`] : []), ...(my.size < 0 ? [`visina ${show(my.size)} postaje 0`] : [])], hl: ["let shared = width.max(0) * height.max(0);"], say: mx.size < 0 || my.size < 0 ? `Svaka dužina se seče na nulu pre množenja, pa je presek ${w} · ${h} = 0.${mx.size < 0 && my.size < 0 ? ` Bez sečenja bi bilo ${show(mx.size)} · ${show(my.size)} = ${mx.size * my.size}.` : ` Bez sečenja bi bio negativan, ${show(mx.size * my.size)}, i odgovor bi bio prevelik.`}` : `Nijedna dužina nije negativna, pa sečenje na nulu ne menja ništa: presek je ${w} · ${h} = ${w * h}.${w * h === 0 ? " Dodiruju se, ali zajedničke površine nema." : ""}` });
      snap({ done: true, lines: [`odgovor: ${total}`, `${area(a)} + ${area(b)} − ${w * h}`], answer: total, hl: ["area_a + area_b - shared"], say: `${area(a)} + ${area(b)} − ${w * h} = ${total}. Uvek isti broj koraka, gde god da su pravougaonici.` });
      return f;
    },
    draw: (f, { a, b }) => [...pair(a, b, f.only === "A" ? { B: "ghost", both: "compare" } : f.only === "B" ? { A: "ghost", both: "active" } : f.done ? { A: "found", B: "found" } : f.cut ? {} : { both: "idle" }), ...legend(), ...(f.x ? shadow("x", a, b) : []), ...(f.y ? shadow("y", a, b) : []), ...panel(f.lines)],
    article: [
      ["Ideja", `
        <p>Presek dva intervala počinje na većem početku i završava se na manjem kraju. Uradi to za x i za y, pomnoži, i oduzmi od zbira.</p>`],
      ["Zašto veći početak i manji kraj", `
        <p>Tačka je u oba intervala kad je desno od <b>oba</b> početka i levo od <b>oba</b> kraja. Desno od oba znači desno od većeg. Levo od oba znači levo od manjeg. Ako je veći početak desno od manjeg kraja, takve tačke nema, i razlika je negativna.</p>`],
      ["Zašto se seče pre množenja", `
        <p>Negativna dužina nije „presek manji od nule“, nego širina praznine. Dve praznine pomnožene daju pozitivan broj koji ne znači ništa. Kad se svaka posebno pretvori u 0, proizvod je 0 čim bar jedna osa nema zajednički deo, a to je tačno uslov iz scene „Zadatak“.</p>`],
      ["Prelivanje", `
        <p>Redosled ${code("area_a + area_b - shared")} ima najveći međuzbir 8 · 10<sup>8</sup>, i staje u ${code("i32")}. Da su granice veće, pomoglo bi ${code("area_a - shared + area_b")}: to nikad ne pređe konačan odgovor, jer presek nije veći od A. Sama površina bi ipak prva postala problem.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: sedam oduzimanja, jedno sabiranje, tri množenja i šest izbora manjeg ili većeg. <b>Memorija, O(1).</b> Prevodilac ${code("min")} i ${code("max")} nad celim brojevima može da napiše bez skoka, pa nema šta da se pogrešno predvidi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("ax2.min(bx2)")} i ${code("width.max(0)")} su metode celog broja, pa se izraz čita sleva nadesno.</li>
        <li>Funkcija sa osam brojeva istog tipa je lako mesto za zamenu dva argumenta, i prevodilac to ne može da primeti. U sopstvenom programu bi ovde stajala struktura ${code("Rect")}. Potpis je takav jer ga zadaje LeetCode.</li>
        <li>Clippy zato prijavljuje ${code("too_many_arguments")}, i u projektu je to upozorenje isključeno za ovaj zadatak.</li></ul>`],
    ],
  };

  // ---------- 2. polja ----------
  const grid = {
    id: "polja", tab: "2. Polja između ivica", name: "Polja između ivica", file: "grid_cells", title: "Ivice seku ravan na devet polja", height: 350,
    time: "O(1)", space: "O(1)",
    lead: "Produži sve ivice u prave linije. Dobije se mreža od najviše devet polja, a svako je ili celo pokriveno ili celo prazno. Saberi pokrivena.",
    pro: "Isti kod radi za bilo koliko pravougaonika, i preklapanje se nigde ne ispravlja", con: "Za samo dva radi mnogo više nego što treba",
    why: [["Prednost", "Nema oduzimanja: polje pokriveno dvaput se jednostavno ne sabere dvaput."], ["Mana", "Dva uređivanja i devet provera umesto jedne formule."]],
    frames({ a, b }) {
      const uniq = (v) => v.filter((x, i) => !i || x !== v[i - 1]), sort = (k) => [a[k], a[k + 2], b[k], b[k + 2]].sort((p, q) => p - q);
      const xs = uniq(sort(0)), ys = uniq(sort(1)), f = [], got = []; let total = 0, saidTwice = false, saidNone = false, i = 0;
      const cells = xs.slice(1).flatMap((x, c) => ys.slice(1).map((y, r) => [xs[c], ys[r], x, y]));
      const inside = (r, p) => r[0] <= p[0] && p[2] <= r[2] && r[1] <= p[1] && p[3] <= r[3], same = 8 - xs.length - ys.length;
      const snap = (o) => f.push({ got: [...got], total, xs, ys, ...o });
      snap({ lines: false, hl: ["xs.sort_unstable();", "ys.sort_unstable();"], say: `Četiri ivice po x i četiri po y se urede. ${same ? `${same === 1 ? "Jedna se ponavlja, pa je" : `Ponavljaju se, pa je`} različitih ${xs.length} i ${ys.length}. Ponovljena ivica daje polje širine 0, koje ne dodaje ništa.` : "Sve su različite."}` });
      snap({ lines: true, hl: ["for x in xs.windows(2) {", "for y in ys.windows(2) {"], say: cells.length ? `Svaka ivica se produži preko cele slike. Između njih ${cells.length === 1 ? "je jedno polje" : `${cells.length < 5 ? "su" : "je"} ${cells.length} polja`}. <b>Kroz polje ne prolazi nijedna ivica</b>, pa ne može da bude pokriveno napola.` : "Nema nijednog polja sa površinom: oba pravougaonika su duž ili tačka." });
      for (const p of cells) {
        i++;
        const A = inside(a, p), B = inside(b, p), size = area(p);
        let say = `Polje ${i} od ${cells.length}, od (${show(p[0])}, ${show(p[1])}) do (${show(p[2])}, ${show(p[3])}): `;
        if (A || B) { total += size; got.push(p); say += `${A && B ? "pripada i A i B" : `pripada samo ${A ? "A" : "B"}`}. Dodaje se ${p[2] - p[0]} · ${p[3] - p[1]} = ${size}.`; if (A && B && !saidTwice) { saidTwice = true; say += " <b>Pokriveno je dvaput, a sabira se jednom</b>, i oduzimanje nije potrebno."; } }
        else { say += "nije ni u jednom, preskače se."; if (!saidNone) { saidNone = true; say += " Takvi su uglovi slike i praznine između pravougaonika."; } }
        snap({ lines: true, at: p, hit: A || B, hl: A || B ? ["total += (x[1] - x[0]) * (y[1] - y[0]);"] : ["left <= x[0] && x[1] <= right && bottom <= y[0] && y[1] <= top"], say });
      }
      snap({ lines: true, done: true, answer: total, hl: ["let mut total = 0;"], say: `Zbir pokrivenih polja je ${total}. Isti postupak bi za deset pravougaonika imao najviše 19 · 19 polja, bez ijedne nove ideje.` });
      return f;
    },
    draw(f, { a, b }) {
      return [...pair(a, b, { A: "seen", B: "seen", both: "seen" }), ...f.got.map((p) => rect("g" + p, p, f.at === p ? "active" : "found")), ...(f.at && !f.hit ? [rect("now", f.at, "active")] : []),
        ...(f.lines ? [...f.xs.map((x) => mark.link("vx" + x, X(x), Y(MAX_Y), X(x), Y(-MAX_Y), { state: "compare" })), ...f.ys.map((y) => mark.link("vy" + y, X(-MAX_X), Y(y), X(MAX_X), Y(y), { state: "compare" }))] : []),
        ...f.xs.map((x) => mark.text("tx" + x, X(x), 282, show(x), { anchor: "middle", ...small })), ...f.ys.map((y) => mark.text("ty" + y, X(MAX_X) + 10, Y(y) + 4, show(y), small)),
        ...panel([`zbir: ${f.total}`, ...(f.done ? ["sva polja obrađena"] : f.at ? [f.hit ? `+ ${area(f.at)}` : "prazno"] : [])])];
    },
    article: [
      ["Ideja", `
        <p>Koordinate su ${concept("sazimanje-koordinata", "sažete")} na one koje se stvarno javljaju. Ravan sa 400 miliona mesta postaje mreža 3 × 3.</p>
        <p>Umesto pitanja „koliki je presek“, koje traži formulu, pita se „da li je ovo polje pokriveno“, na šta je odgovor samo da ili ne.</p>`],
      ["Zašto je tačno", `
        <p>Status tačke se menja samo prelaskom preko neke ivice. Unutar polja ivica nema, pa sve njegove tačke imaju isti status. Zato je dovoljno uporediti polje sa pravougaonikom kao celinu. Polja se ne preklapaju, a svaki pravougaonik je tačno zbir nekoliko njih, pa je zbir pokrivenih polja tražena površina.</p>`],
      ["Više od dva pravougaonika", `
        <p>Za k pravougaonika je ivica 2k po osi, polja (2k − 1)², a svako se poredi sa svih k: ukupno O(k³). Formula sa presecima bi tražila sve podskupove, kojih je 2<sup>k</sup>. Za deset je to 3.610 provera prema 1.023 preseka, ali za dvadeset već 30.420 prema milion.</p>
        <p>Za hiljade pravougaonika je i k³ previše. Tada ${concept("pokretna-linija", "linija")} ide preko slike i pamti šta trenutno preseca, kao u zadatku ${problem("0218", "the_skyline_problem", "gomila", "The Skyline Problem")}.</p>`],
      ["Zamke", `
        <ul><li><b>Širina polja nije 1.</b> Posle sažimanja su polja numerisana redom, ali se površina računa iz pravih koordinata.</li>
        <li><b>Nestroge granice.</b> Polje koje se završava tačno na ivici pravougaonika mu pripada, pa uslovi imaju ${code("<=")}.</li>
        <li><b>Ponovljene ivice.</b> Daju polje širine 0. Ne treba ih izbacivati: i ako prođu proveru, dodaju 0.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: dva uređivanja po četiri broja i uvek devet polja. <b>Memorija, O(1)</b>: dva niza od po četiri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(2)")} daje susedne parove ivica, i nema indeksa ${code("i + 1")} koji bi mogao da izađe iz niza.</li>
        <li>${code("|&[left, bottom, right, top]|")} u potpisu zatvorene funkcije odmah raspakuje niz od četiri broja u imena. Vidi ${concept("sabloni-isecaka", "šabloni isečaka")}.</li>
        <li>Nizovi su stalne dužine i stoje na stack-u, pa nema zauzimanja memorije.</li></ul>`],
    ],
  };

  const four = (text, name) => {
    const v = text.trim().split(/[\s,;]+/).filter(Boolean);
    if (v.length !== 4 || v.some((t) => !/^-?\d+$/.test(t))) throw new Error(`${name}: treba četiri cela broja, x1 y1 x2 y2.`);
    const r = v.map(Number);
    if (r[0] > r[2] || r[1] > r[3]) throw new Error(`${name}: mora da bude x1 <= x2 i y1 <= y2.`);
    if (r[0] < -MAX_X || r[2] > MAX_X || r[1] < -MAX_Y || r[3] > MAX_Y) throw new Error(`${name}: za prikaz je x od −${MAX_X} do ${MAX_X}, a y od −${MAX_Y} do ${MAX_Y}.`);
    return r;
  };

  LC.start({
    number: 223, title: "Rectangle Area", difficulty: "Srednje", url: "https://leetcode.com/problems/rectangle-area/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: presek dva pravougaonika je jedna formula, i nema metode koja bi se birala; presek termina pokrivaju kartice o opsezima",
      summary: "Površina koju zajedno pokrivaju dva pravougaonika sa stranama uporednim sa osama.",
      topics: ["Intervals", "Math"],
      techniques: ["Coordinate compression", "Inclusion-exclusion"],
      structures: ["Array"],
      rust: ["any and all", "Slice patterns", "windows"],
    },
    input: {
      fields: [{ id: "a", label: "A: x1 y1 x2 y2", size: 14 }, { id: "b", label: "B: x1 y1 x2 y2", size: 14 }],
      presets: [
        { label: "Delimičan presek", values: { a: "-7 -3 2 4", b: "-2 -5 8 1" } },
        { label: "LeetCode 1", values: { a: "-3 0 3 4", b: "0 -1 9 2" } },
        { label: "LeetCode 2, isti", values: { a: "-2 -2 2 2", b: "-2 -2 2 2" } },
        { label: "Jedan u drugom", values: { a: "-8 -5 6 5", b: "-3 -2 2 3" } },
        { label: "Krst", values: { a: "-9 -1 9 2", b: "-3 -6 1 6" } },
        { label: "Razdvojeni po obe ose", values: { a: "-9 -5 -4 -1", b: "2 1 7 5" } },
        { label: "Razdvojeni samo po x", values: { a: "-9 -4 -3 3", b: "2 -2 8 5" } },
        { label: "Zajednička ivica", values: { a: "-6 -4 0 3", b: "0 -2 7 5" } },
        { label: "Zajednički ugao", values: { a: "-6 -5 0 0", b: "0 0 5 4" } },
      ],
      parse: (q) => ({ a: four(q.a, "A"), b: four(q.b, "B") }),
      random(rnd) {
        const pick = (m) => Math.floor(rnd() * (2 * m + 1)) - m, one = () => { const [x, u, y, v] = [pick(MAX_X), pick(MAX_X), pick(MAX_Y), pick(MAX_Y)]; return [Math.min(x, u), Math.min(y, v), Math.max(x, u), Math.max(y, v)]; };
        return { a: one(), b: one() };
      },
      /** Nezavisno od scena: prebroj jedinične kvadrate koji su u bar jednom. */
      valid({ a, b }, ans) {
        let n = 0;
        for (let x = -MAX_X; x < MAX_X; x++) for (let y = -MAX_Y; y < MAX_Y; y++) if ([a, b].some((r) => r[0] <= x && x < r[2] && r[1] <= y && y < r[3])) n++;
        return ans === n;
      },
    },
    scenes: [task, formula, grid],
    compare: {
      nLabel: "različitih parova u krugu",
      layouts: [["random", "nasumično"], ["apart", "razdvojeni po obe ose"], ["inside", "jedan u drugom"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme jednog poziva. Ulaz je uvek osam brojeva, pa n ovde nije veličina ulaza, nego koliko se različitih parova smenjuje u krug. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K.",
      verdictTitle: "Izabrano: presek dva intervala",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ns = (v) => num(Math.round(v * 10) / 10);
        const r = at("random", 10000), rs = at("random", 100), a = at("apart", 10000), i = at("inside", 10000);
        const every = Object.values(bench).flat(), wins = every.every((b) => b.overlap < b.grid_cells);
        return `<p>Oba rešenja su O(1), pa odlučuju merenje i dužina koda. Formula traje ${ns(r.overlap)} ns po pozivu, a mreža polja ${ns(r.grid_cells)} ns, dakle ${x(r.grid_cells, r.overlap)} puta duže.</p>
        <ul><li><b>Zašto ne mreža polja:</b> za dva pravougaonika uređuje osam brojeva i proverava devet polja da bi dobila ono što formula kaže odmah. Kad su razdvojeni, sporija je ${x(a.grid_cells, a.overlap)} puta, a kad je jedan u drugom ${x(i.grid_cells, i.overlap)} puta.</li>
        <li><b>Zašto vreme mreže zavisi od broja parova:</b> na slučajnim parovima sa 100 različitih traje ${ns(rs.grid_cells)} ns, a sa 10.000 ${ns(r.grid_cells)} ns. Mali krug procesor zapamti i pogodi svako grananje. Formula grananja nema, pa joj je svejedno: ${ns(rs.overlap)} i ${ns(r.overlap)} ns.</li>
        <li><b>Gde izabrano gubi:</b> ${wins ? "nigde u merenju. Gubi" : "u nekim merenjima, vidi tabelu, i"} na opštosti: čim je pravougaonika više, mreža radi bez izmene, a formula ne.</li></ul>`;
      },
      article: [
        ["Oduzeti ili ne brojati dvaput", `
          <p>Formula prvo prebroji previše, pa ispravi. Mreža od početka broji svako mesto jednom. Za dva pravougaonika je ispravka jedan član i formula pobeđuje. Kako broj raste, ispravki je sve više i smenjuju znak, a mreža ostaje ista.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Dva pravougaonika:</b> formula. Samo provera da li se seku je još kraća: obe dužine veće od nule.</li>
          <li><b>Nekoliko desetina:</b> mreža polja.</li>
          <li><b>Hiljade:</b> ${concept("pokretna-linija", "pokretna linija")} po jednoj osi, sa strukturom koja pamti koliko je pokriveno po drugoj.</li>
          <li><b>Koji se od mnogo pravougaonika seku sa zadatim</b> (mapa, crtež, sudari u igri): to je drugo pitanje, i za njega postoje prostorni indeksi, kao R-stablo.</li></ul>`],
        ["Samo interval, bez druge ose", `
          <p>Ista dva koraka, veći početak i manji kraj, rešavaju i svako preklapanje termina. Kad ih ima više i treba ih spojiti, to je zadatak ${problem("0056", "merge_intervals", "sortiranje", "Merge Intervals")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prvo proveri da li su razdvojeni, pa vrati zbir.</b> Ista formula, sa jednim ${code("if")} umesto sečenja na nulu. Nema zamku sa dva minusa, ali ima četiri poređenja u kojima se lako zameni strana.</li>
          <li><b>Nabrajanje položaja</b> (jedan levo, jedan u drugom, krst). Tačno je, ali dugo i lako se neki slučaj preskoči.</li>
          <li><b>Brojanje jediničnih kvadrata.</b> Do 400 miliona mesta po pravougaoniku. Ovde služi samo da na malim brojevima proveri ostala rešenja.</li></ul>`],
      ],
    },
  });
})();
