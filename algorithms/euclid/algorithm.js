// Euklidov algoritam: oduzimanje, ostatak i binarni postupak. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const HEIGHT = 372, X0 = 24, Y0 = 48, RW = W - 2 * X0, RH = 234, MAX = 120;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const problem = (folder, scene, text) => `<a href="../../problems/leetcode_${folder}/index.html#${scene}">${text}</a>`;

  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const divisors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  /** Deljenja redom kojim ih pravi Rust kod: { a, b, q, r }. */
  function divisions(a, b) {
    const out = [];
    while (b) { out.push({ a, b, q: Math.floor(a / b), r: a % b }); [a, b] = [b, a % b]; }
    return out;
  }
  const equation = (d) => `${d.a} = ${d.q} · ${d.b} + ${d.r}`;

  // ---------- pravougaonik i kvadrati ----------
  const scaleOf = ({ a, b }) => Math.min(RW / Math.max(a, b), RH / Math.min(a, b));
  /** Svi kvadrati redom odsecanja, u jedinicama ulaza; posle svakog se zna šta je ostalo. */
  function cuts({ a, b }) {
    let x = 0, y = 0, w = Math.max(a, b), h = Math.min(a, b);
    const out = [];
    while (w && h) {
      const s = Math.min(w, h);
      out.push({ x, y, s });
      if (w >= h) { x += s; w -= s; } else { y += s; h -= s; }
      out.at(-1).rest = { x, y, w, h };
    }
    return out;
  }
  /** Natpis u kutiji: onoliki koliko staje, a kad ni najmanji ne staje, prazan. */
  function fitted(text, w, h, most = 18) {
    const size = Math.min(most, Math.floor(h * 0.7), Math.floor((w - 4) / (String(text).length * 0.6)));
    return size >= 11 ? { text, size } : { text: "", size: 12 };
  }
  function block(key, input, r, text, o = {}) {
    const u = scaleOf(input), w = r.w * u, h = r.h * u, t = text ? fitted(text, w, h) : { text: "", size: 12 };
    return mark.cell(key, X0 + r.x * u, Y0 + r.y * u, w, h, t.text, { size: t.size, ...o });
  }
  const square = (key, input, c, o) => block(key, input, { x: c.x, y: c.y, w: c.s, h: c.s }, String(c.s), o);
  /** Mreža pločica stranice g preko dela pravougaonika. */
  function grid(input, g, r) {
    const u = scaleOf(input), out = [];
    for (let x = r.x + g; x < r.x + r.w; x += g) out.push(mark.link(`gx${x}`, X0 + x * u, Y0 + r.y * u, X0 + x * u, Y0 + (r.y + r.h) * u));
    for (let y = r.y + g; y < r.y + r.h; y += g) out.push(mark.link(`gy${y}`, X0 + r.x * u, Y0 + y * u, X0 + (r.x + r.w) * u, Y0 + y * u));
    return out;
  }
  const whole = ({ a, b }) => ({ x: 0, y: 0, w: Math.max(a, b), h: Math.min(a, b) });
  const head = (l, r) => [label("hl", X0, 28, l), ...(r ? [strong("hr", W - X0, 28, r, { anchor: "end" })] : [])];
  /** Poslednja slika za prva dva rešenja: nađena pločica pokriva ceo pod. */
  const tiled = (input, squares, g) => [...squares.map((c, i) => block("q" + i, input, { x: c.x, y: c.y, w: c.s, h: c.s }, "", { state: "found", over: true })), ...grid(input, g, whole(input))];

  /** Ulaz sa nulom nema pravougaonik; ista tri kadra, sa rečenicama i redovima svakog rešenja. */
  function zeroFrames({ a, b }, says, hls = []) {
    const g = Math.max(a, b);
    return [{ zero: "idle" }, { zero: "compare" }, { zero: "found", answer: String(g) }].map((f, i) => ({ ...f, say: says[i], hl: hls[i] }));
  }
  const drawZero = (f, { a, b }) => [label("za", 250, 120, "a"), label("zb", 430, 120, "b"),
    mark.cell("na", 200, 140, 110, 60, a, { state: f.zero === "found" && a < b ? "dim" : f.zero, size: 24 }), mark.cell("nb", 380, 140, 110, 60, b, { state: f.zero === "found" && b < a ? "dim" : f.zero, size: 24 }),
    ...(f.zero === "found" ? [strong("zr", W / 2 - 35, 260, `NZD = ${f.answer}`, { anchor: "middle", size: 18 })] : [])];
  const zeroSay = ({ a, b }) => (a || b
    ? `Nula je deljiva svakim brojem, pa je zajednički delilac svaki delilac broja ${code(Math.max(a, b))}. Najveći je on sam.`
    : `Obe vrednosti su nula, i deli ih svaki broj, pa najvećeg <b>nema</b>. Po dogovoru je odgovor 0.`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveća kvadratna pločica koja popločava pod bez sečenja", height: HEIGHT,
    lead: "Data su dva cela broja. Nađi <b>najveći</b> broj koji deli oba bez ostatka.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Najveći zajednički delilac (NZD, engleski <i>gcd</i>) je najveći broj kojim se oba broja mogu podeliti bez ostatka. Kao slika: pod je širok <code>a</code> i dugačak <code>b</code>. Tražimo najveću <b>kvadratnu pločicu</b> kojom se ceo pod pokrije, a da se nijedna ne seče. Stranica pločice mora da deli obe dimenzije.</p>
        <pre>gcd(84, 30)      →  6
gcd(1920, 1080)  →  120      (zato je takav ekran 16 : 9)
gcd(17, 5)       →  1
gcd(0, 12)       →  12</pre>
        <p>Čemu služi u programima, od skraćivanja razlomaka do ključa u heš mapi, piše na stranici ${concept("najveci-zajednicki-delilac", "Najveći zajednički delilac")}. Ovde je pitanje kako se do njega dolazi i koliko to košta.</p>`],
      ["Prvo što padne na pamet", `
        <p>Probaj sve stranice redom, od manje dimenzije nadole, i stani na prvoj koja deli obe. To je tačno, i za 84 i 30 traje 25 pokušaja. Ali za dva broja od po 18 cifara, bez zajedničkog delioca, to je oko milijardu milijardi pokušaja. Računar koji ih proverava milijardu u sekundi radio bi više od trideset godina.</p>
        <p>Ni rastavljanje na proste činioce, kako se radi u školi, nije spas: za velike brojeve je upravo rastavljanje težak posao. Euklidov algoritam do delioca dolazi <b>ne znajući nijedan činilac</b>.</p>`],
      ["Ključno zapažanje", `
        <p>Odseci od poda kvadrat čija je stranica kraća dimenzija. Tvrdnja je da se odgovor time ne menja:</p>
        <ul><li><b>Ništa se ne gubi.</b> Ako <code>d</code> deli i <code>a</code> i <code>b</code>, onda deli i <code>a − b</code>. Na slici: linije mreže prolaze tačno kroz rez, pa u odsečenom kvadratu stoje cele pločice.</li>
        <li><b>Ništa se ne dodaje.</b> Ako <code>d</code> deli <code>b</code> i <code>a − b</code>, deli i njihov zbir, a to je <code>a</code>. Pločica koja pokriva oba dela pokriva i celinu.</li></ul>
        <p>Dakle par <code>(a, b)</code> i par <code>(a − b, b)</code> nemaju samo isti najveći delilac, nego <b>potpuno isti spisak</b> zajedničkih delilaca. Oba smera su potrebna. Samo sa prvim bi manji pod mogao da ima i neku veću pločicu, koja na velikom ne radi.</p>`],
      ["Šta se dobilo", `
        <p>Pitanje o velikom podu je postalo isto pitanje o manjem. To može da se ponavlja, i ostaje samo da se odluči koliko odjednom sme da se odseče. Tri rešenja su tri odgovora: jedan kvadrat, svi jednaki kvadrati odjednom, ili uz to i sve dvojke koje se usput pojave.</p>`],
    ],
    frames(input) {
      const { a, b } = input;
      if (!a || !b) return zeroFrames(input, [`Jedan od brojeva je nula, pa poda nema: pravougaonik bi imao širinu ili visinu 0. Pitanje o deliocu ipak ima smisla.`, `Šta deli nulu? Svaki broj, jer je <code>0 = 0 · d</code> bez ostatka.`, zeroSay(input)]);
      const w = Math.max(a, b), h = Math.min(a, b), g = gcd(a, b), q = Math.floor(w / h), r = w % h, f = [], all = divisors(h).filter((d) => w % d === 0);
      const answer = String(g);
      f.push({ say: `Pod je ${w} × ${h}. Tražimo najveću kvadratnu pločicu kojom se pokriva ceo, bez sečenja.` });
      f.push({ tiles: q, say: `Veća od kraće strane ne može, pa prvo probajmo ${h} × ${h}. ${count(q, "pločica staje", "pločice staju", "pločica staje")}${r ? `, a ostaje traka širine ${r}. Stranica ${h} <b>ne deli</b> ${w}.` : ` i pokriva sve: ${h} deli i ${w} i ${h}.`}` });
      if (r) {
        f.push({ g, say: `${h > 3 ? `Mogli bismo da probamo ${h - 1}, ${h - 2} i tako nadole.` : "Ostaju još samo manje."} Prva koja odgovara je <b>${g}</b>, u pokušaju broj ${h - g + 1}. ${g === 1 ? "Manje od toga ne može, pa ovi brojevi nemaju zajednički činilac." : `Mreža je ${w / g} × ${h / g} pločica.`}` });
        f.push({ g, cut: true, say: `Sada povucimo rez na ${h}, da se odseče kvadrat ${h} × ${h}. ${g === 1 ? "Mreža se poklapa sa rezom" : "Rez pada <b>tačno na liniju mreže</b>"}, jer ${g} deli ${h}. Levo su cele pločice, pa su cele i desno: ista pločica odgovara i podu ${w - h} × ${h}.` });
        f.push({ g, cut: true, lists: [all, divisors(h).filter((d) => (w - h) % d === 0)], say: `Važi i obrnuto: šta pokriva kvadrat i ostatak, pokriva i celinu. Zato oba para imaju <b>isti spisak</b> zajedničkih delilaca, a ne samo isti najveći. Veliki pod sme da se zameni manjim.` });
      }
      f.push({ g, done: true, answer, say: `Najveća pločica je ${code(g)}. ${r ? `Za nju nije trebalo ${count(h - g + 1, "probanje", "probanja", "probanja")}: dovoljno je odsecati kvadrate dok ne ostane kvadrat.` : "Kraća strana deli dužu, pa je ona odgovor."}` });
      return f;
    },
    draw(f, input) {
      if (f.zero) return drawZero(f, input);
      const { w, h } = whole(input), m = head(`pod ${w} × ${h}`, f.done ? `NZD = ${f.g}` : f.g ? `pločica ${f.g} × ${f.g}` : f.tiles ? `pločica ${h} × ${h}` : ""), all = whole(input);
      if (f.cut) {
        m.push(block("cut", input, { x: 0, y: 0, w: h, h }, "", { state: "seen", over: true }), block("floor", input, { x: h, y: 0, w: w - h, h }, "", { state: "active", over: true }), ...grid(input, f.g, all));
        if (f.lists) f.lists.forEach((l, i) => m.push(label("l" + i, X0, 316 + i * 26, i ? `delioci za ${w - h} i ${h}:` : `delioci za ${w} i ${h}:`), strong("v" + i, 220, 316 + i * 26, l.join(", "))));
        return m;
      }
      if (f.g) return [...m, block("floor", input, all, "", { state: f.done ? "found" : "idle", over: true }), ...grid(input, f.g, all)];
      if (!f.tiles) return [...m, block("floor", input, all, `${w} × ${h}`, { state: "idle" })];
      for (let i = 0; i < f.tiles; i++) m.push(square("t" + i, input, { x: i * h, y: 0, s: h }, { state: w % h ? "active" : "found" }));
      if (w % h) m.push(block("floor", input, { x: f.tiles * h, y: 0, w: w % h, h }, String(w % h), { state: "compare" }));
      return m;
    },
  };

  // ---------- 1. oduzimanje ----------
  const subtract = {
    id: "oduzimanje", tab: "1. Oduzimanje", name: "Oduzimanje", file: "subtract", title: "Odseci jedan kvadrat, pa pitaj isto za ostatak", height: HEIGHT,
    time: "O(a)", space: "O(1)",
    lead: "Od većeg broja se oduzima manji dok ne postanu jednaki. Svako oduzimanje je jedan kvadrat odsečen od pravougaonika.",
    pro: "Samo poređenje i oduzimanje; prevodi zapažanje sa slike u kod reč po reč", con: "Broj koraka zavisi od veličine brojeva, a ne od broja cifara: za 1.000.000 i 1 to je milion koraka",
    article: [
      ["Ideja", `
        <p>Zapažanje kaže da kvadrat sme da se odseče. Ovo rešenje samo to i radi, u petlji. Kad stranice postanu jednake, ostao je kvadrat, a najveća pločica za kvadrat je on sam.</p>
        <p>Tako je postupak i opisan u Euklidovim <i>Elementima</i>: kraća duž se nanosi na dužu i oduzima, dok jedna ne izmeri drugu bez ostatka.</p>`],
      ["Zašto se završava", `
        <p>U svakom krugu se veći broj smanji bar za jedan, a nijedan ne postaje nula, jer se oduzima strogo manji od većeg. Zbir <code>a + b</code> zato strogo opada, a ispod 2 ne može. Petlja mora da stane, i staje samo kad su brojevi jednaki.</p>`],
      ["Koliko košta", `
        <p>Koraka ima tačno za jedan manje nego kvadrata na slici. Za 84 i 30 to je 6 oduzimanja. Za dva slučajna broja je broj kvadrata obično skroman, ali kad je jedan mnogo veći od drugog, kvadrati su sitni i ima ih mnogo. Primer „Jedan mnogo veći“ to pokazuje.</p>
        <p>Najgore je <code>(a, 1)</code>: <code>a − 1</code> oduzimanja. Izgleda kao O(n), ali <code>a</code> ovde nije broj podataka, nego <b>vrednost</b>. Broj od 64 bita staje u osam bajtova, a petlja bi za njega radila stotinama godina. Dužina ulaza je broj cifara, i prema njoj je ovo eksponencijalno.</p>`],
      ["Zamke", `
        <ul><li><b>Nula.</b> <code>12 − 0 = 12</code>, pa bi petlja radila beskonačno. Zato provera stoji ispred nje, a <code>a.max(b)</code> vraća onaj koji nije nula. Za dve nule vrati 0.</li>
        <li><b>Oduzimanje većeg od manjeg.</b> Brojevi su bez znaka. Bez poređenja bi razlika otišla ispod nule: u razvojnom režimu program stane, a u izdanju tiho nastavi sa ogromnim brojem.</li></ul>`],
      ["Gde je ipak zgodno", `
        <p>Kad je „oduzimanje“ neki drugi, jeftin potez. U zadatku ${problem("0189_rotate_array", "blokovi", "Rotate Array")} se od dužeg dela niza odseca blok dužine kraćeg, i zamene teku istim redom kao ovi kvadrati, a da se NZD nigde ne računa.</p>`],
    ],
    frames(input) {
      const { a, b } = input;
      if (!a || !b) return zeroFrames(input, [`Brojevi su ${a} i ${b}. Kod počinje proverom nule.`, `Oduzimanje nule ne menja ništa, pa se <code>while</code> nikad ne bi završio. Zato se nula rešava pre petlje.`, zeroSay(input)], [["if a == 0 || b == 0 {"], ["if a == 0 || b == 0 {"], ["return a.max(b);"]]);
      const all = cuts(input), g = gcd(a, b), f = [];
      let pair = [a, b], done = 0, told = false;
      f.push({ n: 0, pair, hl: ["while a != b {"], say: `Pravougaonik ${Math.max(a, b)} × ${Math.min(a, b)}. ${a === b ? "Već je kvadrat, pa nema šta da se odseca." : "Dok stranice nisu jednake, od duže odsecamo kvadrat."}` });
      const take = (n) => { const bigA = pair[0] > pair[1], s = Math.min(...pair), was = pair; pair = bigA ? [pair[0] - n * s, s] : [s, pair[1] - n * s]; done += n; return { bigA, s, was }; };
      while (pair[0] !== pair[1]) {
        const s = Math.min(...pair), run = Math.floor((Math.max(...pair) - 1) / s);
        const singles = run <= 4 ? run : 2;
        for (let k = 0; k < singles; k++) {
          const { bigA, was } = take(1);
          f.push({ n: done, pair, hl: [bigA ? "a -= b;" : "b -= a;"], say: k === 0
            ? `${Math.max(...was)} &gt; ${s}: odseca se kvadrat ${s} × ${s}, i od ${Math.max(...was)} ostaje ${Math.max(...was) - s}.${done === 1 ? " Zajednički delioci su ostali isti." : ""}`
            : `Duža strana je i dalje duža, ${Math.max(...was)} prema ${s}. Još jedan <b>isti</b> kvadrat, ostaje ${Math.max(...was) - s}.` });
        }
        if (run > singles) {
          const { bigA } = take(run - singles);
          f.push({ n: done, pair, hl: [bigA ? "a -= b;" : "b -= a;"], say: `I tako još ${count(run - singles, "put", "puta", "puta")}, uvek isti kvadrat ${s} × ${s}. ${told ? "" : "Sav taj posao je mogao da se izračuna <b>jednim deljenjem</b>."}` });
          told = true;
        }
      }
      f.push({ n: done, pair, last: true, hl: ["while a != b {"], say: `Stranice su jednake, ${g} i ${g}: ostao je kvadrat, i petlja staje. Pločica koja pokriva njega pokriva i sve odsečene kvadrate, jer je njihova stranica njen umnožak.` });
      f.push({ n: all.length, pair, done: true, answer: String(g), hl: ["while a != b {"], say: `Najveći zajednički delilac je ${code(g)}, posle ${count(done, "oduzimanja", "oduzimanja", "oduzimanja")}. Pločica ${g} × ${g} pokriva ceo polazni pod.` });
      return f;
    },
    draw(f, input) {
      if (f.zero) return drawZero(f, input);
      const all = cuts(input), g = all.at(-1).s, m = head(`a = ${f.pair[0]}, b = ${f.pair[1]}`, `oduzimanja: ${f.done ? f.n - 1 : f.n}`);
      if (f.done) return [...m, ...tiled(input, all, g)];
      const rest = f.n ? all[f.n - 1].rest : whole(input);
      all.slice(0, f.n).forEach((c, i) => m.push(square("q" + i, input, c, { state: i === f.n - 1 && !f.last ? "active" : "seen" })));
      m.push(block("rest", input, rest, rest.w === rest.h ? String(rest.w) : `${rest.w} × ${rest.h}`, { state: f.last ? "found" : "idle" }));
      return m;
    },
  };

  // ---------- 2. ostatak ----------
  const EQ = 142;
  /** Spisak jednačina ispod slike, po pet u redu. */
  const equations = (list, active) => list.map((d, i) => mark.text("eq" + i, X0 + (i % 5) * EQ, 318 + Math.floor(i / 5) * 28, equation(d), { size: 12, cls: i === active ? "strong" : "" }));
  const remainder = {
    id: "ostatak", tab: "2. Ostatak", name: "Ostatak pri deljenju", file: "remainder", title: "Svi jednaki kvadrati odjednom", height: HEIGHT,
    time: "O(log b)", space: "O(1)",
    lead: "Koliko puta manji broj staje u veći, kaže deljenje. Važan je samo ostatak: sa njim se nastavlja, dok ne postane nula.",
    pro: "Tri reda koda, nula radi bez posebne provere, a broj deljenja je logaritamski za svaki ulaz", con: "Deljenje je spora instrukcija, pa je svaki korak skup",
    article: [
      ["Ideja", `
        <p>Oduzimanje je isti kvadrat odsecalo više puta zaredom. Koliko puta, unapred se zna: <code>a / b</code>. Kad se svi odseku, ostaje traka širine <code>a % b</code>. Jedan korak zato zamenjuje ceo niz istih: <code>(a, b)</code> postaje <code>(b, a % b)</code>.</p>`],
      ["Zašto je b uvek veći od ostatka", `
        <p>Ostatak je po definiciji manji od delioca. Zato je posle prvog kruga prvi broj uvek veći, i ne treba ni <code>if</code> ni zamena. Ako se na početku zada manji pa veći, recimo 30 i 84, prvo deljenje je <code>30 = 0 · 84 + 30</code>, i par se sam obrne. Isprobaj primer „Manji je prvi“.</p>`],
      ["Zašto je O(log b)", `
        <p>Tvrdnja: posle <b>dva</b> kruga prvi broj je bar dvaput manji. Gledaj <code>a</code> i <code>b</code>, gde je <code>b ≤ a</code>:</p>
        <ul><li>ako je <code>b ≤ a / 2</code>, ostatak je manji od <code>b</code>, dakle i od polovine;</li>
        <li>ako je <code>b &gt; a / 2</code>, staje samo jednom, i ostatak je <code>a − b</code>, opet manje od polovine.</li></ul>
        <p>Taj ostatak posle još jednog kruga postaje prvi broj. Za brojeve od 64 bita to odmah daje granicu ispod 128 krugova. Prava je još niža: najviše <b>91 deljenje</b>, što je provereno testom. Koji par toliko traži, piše u tabu „Dublje“.</p>`],
      ["Zašto nula radi sama", `
        <p>Kad je <code>b</code> nula, petlja se ne izvrši nijednom i vraća se <code>a</code>. To je tačan odgovor, jer nulu deli svaki broj. Isti uslov je i kraj svakog računa: ostatak nula znači da je manji broj tačno stao u veći. Deljenja nulom nema, jer se <code>a % b</code> računa samo dok <code>b</code> nije nula.</p>`],
      ["Zamke", `
        <ul><li><b>Istovremena dodela.</b> <code>a = b; b = a % b;</code> u dva reda ne valja: drugi red već vidi novo <code>a</code>, i ostatak je uvek nula. Dodela para prvo izračuna obe desne strane.</li>
        <li><b>Negativni brojevi.</b> Operator <code>%</code> u Rustu daje ostatak sa znakom deljenika, pa bi odgovor mogao da ispadne negativan. Za označene tipove prvo uzmi ${concept("unsigned-abs", "unsigned_abs")}. Obično <code>abs</code> se za <code>i64::MIN</code> preliva.</li>
        <li><b>Odgovor 0.</b> Samo za par (0, 0). Ko posle toga deli sa odgovorom, prekine program.</li></ul>`],
      ["Koliko deljenje košta", `
        <p>Sabiranje i oduzimanje traju jedan takt, a deljenje celih brojeva na mnogim procesorima desetine taktova. Zato je na Fibonačijevim brojevima, gde svaki količnik iznosi 1, ovo rešenje <b>sporije od oduzimanja</b>: isti broj koraka, a skuplji korak. Merenje je u poređenju.</p>`],
    ],
    frames(input) {
      const { a, b } = input;
      if (!a || !b) return zeroFrames(input, [`Brojevi su ${a} i ${b}. Ovde nema posebne provere nule.`, b ? `Prvo deljenje je <code>0 = 0 · ${b} + 0</code>. Par postaje (${b}, 0), i petlja je gotova.` : `Uslov petlje je odmah netačan: <code>b</code> je nula, i nijedno deljenje se ne izvrši.`, zeroSay(input)], [["while b != 0 {"], [b ? "(a, b) = (b, a % b);" : "while b != 0 {"], ["while b != 0 {"]]);
      const all = cuts(input), steps = divisions(a, b), g = gcd(a, b), f = [];
      f.push({ n: 0, from: 0, k: 0, pair: [a, b], hl: ["while b != 0 {"], say: `Isti pravougaonik, ${Math.max(a, b)} × ${Math.min(a, b)}. Sada pitamo koliko puta kraća strana <b>staje</b> u dužu, i odsecamo sve te kvadrate odjednom.` });
      let n = 0;
      steps.forEach((d, i) => {
        const from = n;
        n += d.q;
        const say = !d.q ? `Prvi broj je manji: ${code(equation(d))}. Nije odsečeno ništa, ali je par <b>zamenio mesta</b> i dalje je prvi uvek veći.`
          : !d.r ? `${code(equation(d))}. ${count(d.q, "kvadrat popunjava", "kvadrata popunjavaju", "kvadrata popunjava")} sve i ostatka nema: ${d.b} tačno deli ${d.a}.`
          : `${code(equation(d))}. ${d.q === 1 ? `Staje samo jedan kvadrat ${d.b} × ${d.b}` : `${count(d.q, "kvadrat", "kvadrata", "kvadrata")} ${d.b} × ${d.b} u jednom koraku; oduzimanje je na njih potrošilo ${count(d.q, "korak", "koraka", "koraka")}`}. Ostaje traka ${d.b} × ${d.r}.`;
        f.push({ n, from, k: i + 1, pair: [d.b, d.r], hl: ["(a, b) = (b, a % b);"], say });
      });
      f.push({ n, from: n, k: steps.length, pair: [g, 0], done: true, answer: String(g), hl: ["while b != 0 {"], say: `Drugi broj je 0, pa je odgovor prvi, ${code(g)}. ${count(steps.length, "deljenje", "deljenja", "deljenja")} za ${count(n, "kvadrat", "kvadrata", "kvadrata")}. ${n - 1 > steps.length ? `Oduzimanje je na istom ulazu imalo ${count(n - 1, "korak", "koraka", "koraka")}.` : "Ovde su količnici mali, pa se prema oduzimanju nije uštedelo ništa."}` });
      return f;
    },
    draw(f, input) {
      if (f.zero) return drawZero(f, input);
      const all = cuts(input), steps = divisions(input.a, input.b), g = all.at(-1).s, m = [...head(`a = ${f.pair[0]}, b = ${f.pair[1]}`, `deljenja: ${f.k}`), ...equations(steps.slice(0, f.k), f.done ? -1 : f.k - 1)];
      if (f.done) return [...m, ...tiled(input, all, g)];
      const rest = f.n ? all[f.n - 1].rest : whole(input);
      all.slice(0, f.n).forEach((c, i) => m.push(square("q" + i, input, c, { state: i >= f.from ? "active" : "seen" })));
      if (rest.w && rest.h) m.push(block("rest", input, rest, rest.w === rest.h ? String(rest.w) : `${rest.w} × ${rest.h}`, { state: "idle" }));
      return m;
    },
  };

  // ---------- 3. binarni ----------
  const COLS = 7, BX = 250, BP = 50, BS = 42, ROW = { a: 74, b: 134, d: 218 };
  const bitsOf = (n) => (n ? n.toString(2) : "0");
  const twos = (n) => { let t = 0; while (n % 2 === 0) { n /= 2; t++; } return t; };
  /** Broj kao red bitova. Ključ ide od najvišeg bita, pa se pri pomeranju udesno isti bitovi premeste, a nule otpadnu. */
  function bitRow(num, row, state, tail = 0, tailState = "compare") {
    const s = bitsOf(num.v);
    return [...s].map((c, i) => mark.cell(`${num.id}_${i}`, BX + (COLS - s.length + i) * BP, ROW[row], BS, BS, c, { size: 18, state: i >= s.length - tail ? tailState : state }));
  }
  const binary = {
    id: "binarni", tab: "3. Binarni", name: "Binarni postupak", file: "binary", title: "Dvojke se skidaju pomeranjem, a ostalo oduzimanjem", height: HEIGHT, best: true,
    time: "O(log a)", space: "O(1)",
    lead: "Dok su oba broja neparna, razlika im je parna, a parnom broju se dvojke skidaju jednim pomeranjem. Deljenja skoro da nema.",
    pro: "Koraci od nekoliko taktova; u merenju najbrži na svim ulazima dužim od nekoliko bitova", con: "Više koda i dve zamke: zajedničke dvojke moraju da se vrate, a nula ne sme u petlju",
    article: [
      ["Ideja", `
        <p>Oduzimanje je jeftino, ali ume da napreduje sporo. Deljenje napreduje brzo, ali je skupo. Postoji i jeftin način da se broj naglo smanji: ako je paran, <b>pomeri ga za jedan bit udesno</b>. Postupak je objavio Džozef Štajn (Josef Stein) 1967. godine.</p>
        <p>Sve stoji na tri činjenice:</p>
        <ul><li><b>Oba parna.</b> Dvojka je zajednička i pripada odgovoru. Izdvoji je i zapamti.</li>
        <li><b>Samo jedan paran.</b> Njegova dvojka nije zajednička, pa ne može da bude u odgovoru. Baci je.</li>
        <li><b>Oba neparna.</b> Razlika dva neparna broja je <b>parna</b>, dakle u svakom krugu bar jedna dvojka sigurno otpada.</li></ul>`],
      ["Zašto je tačno", `
        <p>Posle prvog koraka su oba broja neparna, pa je i njihov delilac neparan. Zamena <code>(a, b)</code> parom <code>(manji, razlika)</code> je isto odsecanje kvadrata kao u prvom rešenju. Bacanje dvojki iz razlike ne dira neparan delilac. Kad se brojevi izjednače, ostao je neparni deo odgovora, a pomeranje ulevo mu vraća zajedničke dvojke.</p>`],
      ["Zašto je O(log a)", `
        <p>U svakom krugu razlika izgubi bar jedan bit pomeranjem, a pre toga nije bila duža od većeg broja. Zbir dužina zato opada u svakom krugu bar za jedan. Za dva broja od 64 bita to je najviše 126 krugova, a u proseku mnogo manje: na slučajnim brojevima često otpadnu dve ili tri nule odjednom.</p>
        <p>Krugova ima više nego deljenja, ali svaki je samo nekoliko jednostavnih instrukcija, a jedini skok koji procesor mora da pogađa jeste kraj petlje.</p>`],
      ["Jedno deljenje na početku", `
        <p>Čist binarni postupak ima slabost: kad je jedan broj mnogo duži, skida mu se tek po koji bit, a deljenje bi ga svelo u jednom potezu. Bez ovog dodatka je u merenju, za broj od 63 bita i drugi od 6, bio oko tri puta sporiji od ostatka. Zato kod prvo pogleda da li je veći bar oko 16 puta veći, i tada jednom podeli. Kad su brojevi slične dužine, to je samo jedno poređenje viška.</p>
        <p>Primer „Jedan mnogo veći“ prolazi kroz tu granu.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljene zajedničke dvojke.</b> Bez poslednjeg pomeranja za 84 i 30 izađe 3 umesto 6. Greška je podmukla, jer je odgovor tačan kad god je bar jedan broj neparan.</li>
        <li><b>Nula.</b> <code>0.trailing_zeros()</code> je 64, a pomeranje za 64 mesta prekida program u razvojnom režimu, dok u izdanju ne pomeri ništa. U petlji nule nema: <code>diff</code> se računa samo kad brojevi nisu jednaki. Na početku je hvata provera, a posle deljenja još jedna.</li>
        <li><b>Zajedničke dvojke se broje pre skidanja.</b> <code>a | b</code> ima nulu na kraju samo tamo gde je imaju oba, pa jedan poziv daje traženi broj.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} broji nule sa desne strane i na x86-64 je jedna ili dve instrukcije.</li>
        <li>${concept("abs-diff", "abs_diff")} daje razliku bez obzira na redosled i bez odlaska ispod nule. Zajedno sa <code>min</code> zamenjuje <code>if</code>, pa prevodilac može da izbegne grananje. Ko je veći, na slučajnim brojevima je nepredvidivo, i takvo grananje bi se često promašivalo.</li></ul>`],
    ],
    frames(input) {
      let { a, b } = input;
      const f = [], g = gcd(a, b);
      if (!a || !b) return zeroFrames(input, [`Brojevi su ${a} i ${b}. Prvo se manji stavi na drugo mesto.`, `Nula nema nijednu jedinicu, pa ni poslednju. U petlji bi se razlika stalno vraćala na isti broj, i zato se proverava unapred.`, zeroSay(input)], [["if a < b {"], ["if b == 0 {"], ["return a;"]]);
      let id = 0, shared = null, rounds = 0;
      const make = (v) => ({ v, id: "n" + id++ });
      const snap = (o) => f.push({ A, B, shared, rounds, ...o });
      let A = make(a), B = make(b);
      if (a < b) { [A, B] = [B, A]; snap({ hl: ["(a, b) = (b, a);"], say: `Brojevi u binarnom zapisu. Veći ide prvi, pa su ${a} i ${b} zamenili mesta.` }); }
      else snap({ hl: ["if a < b {"], say: `Isti brojevi, ali u binarnom zapisu. Iznad kolone je vrednost bita. Paran broj se završava nulom.` });
      if (A.v >> 4 > B.v) {
        const r = A.v % B.v;
        snap({ mod: true, hl: ["if a >> 4 > b {"], say: `${A.v} je više od 16 puta veći od ${B.v}. Pomeranjem i oduzimanjem bi se skidao bit po bit, pa se ovde isplati <b>jedno deljenje</b>: ostatak je ${r}.` });
        if (!r) { snap({ end: "b", answer: String(B.v), hl: ["return b;"], say: `Ostatak je nula, dakle ${B.v} deli ${A.v}. Odgovor je ${code(B.v)}, i petlja nije ni potrebna.` }); return f; }
        A = make(r);
        snap({ hl: ["a %= b;"], say: `Umesto ${a > b ? a : b} dalje se radi sa ${r}. Zajednički delioci su isti, kao i kod svakog odsecanja kvadrata.` });
      }
      shared = twos(A.v | B.v);
      const [ta, tb] = [twos(A.v), twos(B.v)];
      snap({ tail: [shared, shared], tailState: shared ? "found" : "compare", hl: ["let shared = (a | b).trailing_zeros();"], say: shared
        ? `${shared === 1 ? "Poslednji bit je nula" : `Poslednjih ${shared} ${plural(shared, "bit", "bita", "bitova")} su nule`} kod <b>oba</b> broja: oba su deljiva sa ${2 ** shared}. To pripada odgovoru, i pamti se da se vrati na kraju.`
        : `Bar jedan broj je neparan, pa dvojka nije zajednička. Nema šta da se pamti.` });
      if (ta || tb) {
        if (ta > shared || tb > shared) snap({ tail: [ta, tb], hl: ["a >>= a.trailing_zeros();", "b >>= b.trailing_zeros();"], say: `Preostale nule na kraju ima ${ta > shared && tb > shared ? "svaki za sebe" : `samo ${ta > shared ? A.v : B.v}`}. Te dvojke <b>nisu zajedničke</b>, pa u odgovoru ne mogu ni da budu i smeju da se bace.` });
        [A, B] = [{ ...A, v: A.v >> ta }, { ...B, v: B.v >> tb }];
        snap({ hl: ["a >>= a.trailing_zeros();", "b >>= b.trailing_zeros();"], say: `Nule su otpale, a ostali bitovi su skliznuli udesno. Ostali su ${A.v} i ${B.v}, <b>oba neparna</b>.` });
      }
      while (A.v !== B.v) {
        const D = make(Math.abs(A.v - B.v)), t = twos(D.v), big = Math.max(A.v, B.v), small = Math.min(A.v, B.v), keep = A.v < B.v ? A : B;
        rounds++;
        snap({ D, tailD: t, keep: keep.id, hl: ["let diff = a.abs_diff(b);"], say: `${big} − ${small} = ${D.v}. ${rounds === 1 ? "Razlika dva neparna broja je uvek parna, pa bar jedna nula na kraju postoji." : ""} ${count(t, "nula", "nule", "nula")} na kraju: ${t === 1 ? "može" : "mogu"} da se ${t === 1 ? "baci" : "bace"}, jer delilac je neparan.` });
        [A, B] = [keep, { ...D, v: D.v >> t }];
        snap({ hl: ["a = a.min(b);", "b = diff >> diff.trailing_zeros();"], say: `Manji, ${small}, ostaje, a umesto većeg dolazi ${D.v} : ${2 ** t} = ${B.v}. Par je sada (${A.v}, ${B.v}).` });
      }
      snap({ equal: true, hl: ["while a != b {"], say: `Brojevi su jednaki, ${A.v}. To je neparni deo odgovora, ${rounds ? `posle ${count(rounds, "kruga", "kruga", "krugova")}` : "i to pre prvog kruga"}.${shared ? ` Ko bi ovde stao, odgovorio bi ${A.v} umesto ${g}.` : ""}` });
      A = { ...A, v: A.v << shared };
      snap({ end: "a", answer: String(g), hl: ["a << shared"], say: `${shared ? `Vraćaju se zajedničke dvojke: ${A.v >> shared} · ${2 ** shared} = ${g}.` : "Zajedničkih dvojki nije bilo, pa se pomera za nula mesta."} Najveći zajednički delilac je ${code(g)}, a kroz petlju ${rounds === 0 ? "se nije ni prošlo" : `se prošlo ${count(rounds, "put", "puta", "puta")}, bez ijednog deljenja u njoj`}.` });
      return f;
    },
    draw(f, input) {
      if (f.zero) return drawZero(f, input);
      const m = [label("w", X0, 44, "vrednost bita")];
      for (let i = 0; i < COLS; i++) m.push(label("w" + i, BX + i * BP + BS / 2, 44, String(2 ** (COLS - 1 - i)), { anchor: "middle" }));
      const st = (n, end) => (f.end ? (f.end === end ? "found" : "dim") : f.equal ? "found" : f.keep ? (f.keep === n.id ? "seen" : "idle") : f.mod && end === "a" ? "compare" : "idle");
      const [ta, tb] = f.tail ?? [0, 0];
      m.push(strong("la", X0, ROW.a + 27, `a = ${f.A.v}`, { size: 17 }), ...bitRow(f.A, "a", st(f.A, "a"), ta, f.tailState));
      m.push(strong("lb", X0, ROW.b + 27, `b = ${f.B.v}`, { size: 17 }), ...bitRow(f.B, "b", st(f.B, "b"), tb, f.tailState));
      if (f.D) m.push(strong("ld", X0, ROW.d + 27, `diff = ${f.D.v}`, { size: 17 }), ...bitRow(f.D, "d", "active", f.tailD));
      m.push(label("rs", X0, 310, `krugova: ${f.rounds}`));
      m.push(strong("sh", X0, 340, f.shared == null ? "zajedničke dvojke: još nisu prebrojane" : `zajedničke dvojke: ${f.shared}${f.end === "a" ? `, vraćeno puta ${2 ** f.shared}` : f.shared ? `, na kraju puta ${2 ** f.shared}` : ""}`));
      return m;
    },
  };

  // ---------- dublje ----------
  const FIB = [1, 1, 2, 3, 5, 8, 13, 21], FU = 17;
  /** Pravougaonik koji raste: svaki nov kvadrat je najmanji koji dodaje još jedno deljenje. */
  const fibSquares = (() => {
    const out = [{ x: 0, y: 0, s: 1 }, { x: 0, y: 1, s: 1 }];
    let w = 1, h = 2;
    for (let i = 2; i < 7; i++) { if (w < h) { out.push({ x: w, y: 0, s: h }); w += h; } else { out.push({ x: 0, y: h, s: w }); h += w; } }
    return out;
  })();
  const fibFigure = {
    label: "Pravougaonik od Fibonačijevih kvadrata", height: 300,
    frames: () => Array.from({ length: 6 }, (_, i) => {
      const a = FIB[i + 2], b = FIB[i + 1];
      return { n: i + 2, k: i + 1, a, b, say: i === 0
        ? `Krenimo od kraja. Poslednje deljenje nema ostatak, a najmanji par sa različitim brojevima je (2, 1): dva kvadrata stranice 1.`
        : i === 1 ? `Koji najmanji par traži <b>jedno deljenje više</b>? Onaj kome se na dužu stranu doda samo jedan kvadrat: 3 = 1 · 2 + 1.`
        : i === 5 ? `${a} i ${b}: ${i + 1} deljenja, a svaki količnik osim poslednjeg je 1. Svaki veći količnik bi dao veći pravougaonik za isti broj deljenja.`
        : `Opet najmanje što može: jedan kvadrat uz dužu stranu. ${a} = 1 · ${b} + ${a - b}, i par (${a}, ${b}) traži ${count(i + 1, "deljenje", "deljenja", "deljenja")}.` };
    }),
    draw: (f) => [...fibSquares.slice(0, f.n).map((c, i) => mark.cell("f" + i, 30 + c.x * FU, 40 + c.y * FU, c.s * FU, c.s * FU, c.s, { size: Math.min(20, c.s * 8 + 4), state: i === f.n - 1 ? "active" : "seen" })),
      ...Array.from({ length: f.k }, (_, i) => mark.text("p" + i, 440, 70 + i * 34, `(${FIB[i + 2]}, ${FIB[i + 1]})  deljenja: ${i + 1}`, { size: 16, cls: i === f.k - 1 ? "strong" : "" }))],
  };
  const TX = [70, 190, 310, 430], TY = 26;
  const minus = (n) => String(n).replace("-", "−"), term = (n) => (n < 0 ? `(${minus(n)})` : String(n));
  const extendedFigure = {
    label: "Prošireni Euklidov algoritam kao tabela", height: 370,
    frames(input) {
      const { a, b } = input, rows = [{ r: a, p: 1, q: 0 }], f = [];
      f.push({ rows: [...rows], say: `Uz svaki broj pamtimo kako se dobija od polaznih. Prvi je ${code(a)}, i to je <code>1 · a + 0 · b</code>.` });
      rows.push({ r: b, p: 0, q: 1 });
      f.push({ rows: [...rows], say: `Drugi je ${code(b)}, dakle <code>0 · a + 1 · b</code>. Od sada je svaki nov red <b>razlika dva prethodna</b>.` });
      while (rows.at(-1).r) {
        const [u, v] = rows.slice(-2), k = Math.floor(u.r / v.r), next = { r: u.r - k * v.r, p: u.p - k * v.p, q: u.q - k * v.q, k };
        rows.push(next);
        f.push({ rows: [...rows], use: true, say: `Količnik ${u.r} : ${v.r} je ${k}. Od pretposlednjeg reda oduzima se poslednji, ${k === 1 ? "jednom" : count(k, "put", "puta", "puta")}, i to u <b>sve tri kolone</b>: ${next.r} = ${minus(next.p)} · a + ${term(next.q)} · b.` });
      }
      const last = rows.at(-2);
      f.push({ rows: [...rows], done: true, say: `Ostatak je 0, pa je odgovor red iznad: ${code(`${last.r} = ${minus(last.p)} · ${a} + ${term(last.q)} · ${b}`)}. Delilac je izražen polaznim brojevima, a nije urađeno nijedno deljenje više.` });
      return f;
    },
    draw(f) {
      const n = f.rows.length, y = (i) => 62 + i * TY, m = ["ostatak", "p", "q", "količnik"].map((t, i) => label("h" + i, TX[i], 30, t, { anchor: "end" }));
      f.rows.forEach((r, i) => {
        const now = f.done ? i === n - 2 : i === n - 1, used = f.use && (i === n - 2 || i === n - 3);
        [r.r, r.p, r.q].forEach((v, c) => m.push(mark.text(`c${i}_${c}`, TX[c], y(i), minus(v), { anchor: "end", size: 15, cls: now ? "strong" : "", state: now || used || !(f.use || f.done) ? undefined : "dim" })));
        if (r.k != null) m.push(mark.text(`c${i}_k`, TX[3], y(i), String(r.k), { anchor: "end", size: 15, state: now ? undefined : "dim" }));
      });
      const r = f.rows[f.done ? n - 2 : n - 1], [a, b] = [f.rows[0].r, f.rows[1]?.r];
      m.push(strong("chk", 470, 62, `${r.r} =`, { size: 16 }), strong("chk2", 470, 88, `${minus(r.p)} · ${a}`, { size: 16 }), ...(b == null ? [] : [strong("chk3", 470, 114, `+ ${term(r.q)} · ${b}`, { size: 16 })]));
      return m;
    },
  };
  const deep = {
    title: "Najgori par, i šta se još dobija iz istih koraka",
    article: [
      ["Zašto su Fibonačijevi brojevi najgori", `
        <p>Koliko deljenja može da zatreba za brojeve do neke granice? Obrnimo pitanje: koji je <b>najmanji</b> par koji traži tačno <code>k</code> deljenja? Pravougaonik se gradi od kraja, i svaki nov kvadrat mora da bude dodat bar jednom. Najmanji pravougaonik nastaje kad se dodaje <b>tačno</b> jednom.</p>
        <p>Tako nova strana postaje zbir prethodne dve: 2, 3, 5, 8, 13, 21. To su ${concept("fibonacijevi-brojevi", "Fibonačijevi brojevi")}. Tvrdnju je 1844. dokazao Gabrijel Lame, i često se navodi kao prva analiza složenosti nekog algoritma.</p>
        <p>Pošto Fibonačijevi brojevi rastu za faktor 1,618 po koraku, za manji broj <code>b</code> treba najviše oko <code>1,44 · log₂ b</code> deljenja. Ili, pamtljivije: nikad više od <b>pet puta broj decimalnih cifara</b> manjeg broja. Najgori par koji staje u <code>u64</code> traži 91 deljenje, i test to proverava.</p>`],
      ["Prošireni oblik", `
        <p>Isti koraci mogu usput da zapisuju <b>kako je svaki ostatak nastao</b> od polaznih brojeva. Na kraju to daje cele brojeve <code>p</code> i <code>q</code> za koje je <code>p · a + q · b = NZD</code>. Da takvi brojevi uvek postoje, tvrdi ${concept("bezuova-jednakost", "Bezuova jednakost")}, a tamo je i verzija sa rekurzijom. Ovde je petlja, koja ne traži stek:</p>
        <pre>let (mut r, mut p, mut q) = ((a, b), (1, 0), (0, 1));
while r.1 != 0 {
    let k = r.0 / r.1;
    r = (r.1, r.0 - k * r.1);
    p = (p.1, p.0 - k * p.1);
    q = (q.1, q.0 - k * q.1);
}
// r.0 == p.0 * a + q.0 * b</pre>
        <p>Tri reda u petlji su isti račun nad tri kolone tabele. Brojevi moraju da budu označeni, jer su <code>p</code> i <code>q</code> skoro uvek suprotnog znaka.</p>`],
      ["Deljenje po modulu", `
        <p>U ${concept("modularna-aritmetika", "računu po modulu")} nema običnog deljenja, ali postoji množenje <b>obrnutim brojem</b>. Obrnuti broj za 7 po modulu 40 je onaj koji sa 7 daje ostatak 1. Prošireni oblik ga nađe odmah: iz <code>p · 7 + q · 40 = 1</code> sledi da <code>p · 7</code> ima ostatak 1.</p>
        <p>Izlazi <code>p = −17</code>, a <code>(−17).rem_euclid(40)</code> je 23. Provera: 7 · 23 = 161 = 4 · 40 + 1. Obrnuti broj postoji <b>tačno kad je NZD jednak 1</b>; za 4 po modulu 6 ga nema. Na ovom računu počiva pravljenje ključeva u RSA.</p>`],
      ["Najmanji zajednički sadržalac", `
        <p>Kad se dva događaja ponavljaju na 6 i na 4 dana, oba padaju istog dana na svakih 12. To je najmanji zajednički sadržalac: <code>a · b / NZD</code>.</p>
        <p>Redosled je zamka. <code>a * b / g</code> se preliva i kad odgovor staje: za 6 i 4 milijarde proizvod je 24 · 10¹⁸, a <code>u64</code> prima oko 18 · 10¹⁸. Zato se piše <code>a / g * b</code>. Deljenje je tačno, jer <code>g</code> deli <code>a</code>, pa se ništa ne gubi zaokruživanjem. Proizvod i tada može da ne stane, ali samo ako ne staje ni odgovor.</p>`],
      ["Na delu u zadacima", `
        <ul><li>${problem("0149_max_points_on_line", "nzd_mapa", "Max Points on a Line")}: smer između dve tačke se skrati deliocem, i tako postane ključ mape.</li>
        <li>${problem("0365_water_and_jug_problem", "delilac", "Water and Jug Problem")}: dva suda mogu da odmere tačno umnoške svog delioca.</li></ul>`],
    ],
    figures: { "Zašto su Fibonačijevi brojevi najgori": fibFigure, "Prošireni oblik": extendedFigure },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj bitova većeg broja", race: [8, 16, 24],
    layouts: [["slucajan", "slučajni, iste dužine"], ["fibonaci", "Fibonačijevi susedi"], ["daleki", "drugi ima samo 6 bitova"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, na procesoru Intel i7-3930K. Vreme je po jednom pozivu, a krug prolazi kroz 1.000 različitih parova. Nanosekunde važe za ovaj računar; bitni su odnosi, a oni ovde posebno zavise od toga koliko je procesoru deljenje skupo. Oduzimanje kod dalekih brojeva nije mereno preko 24 bita, jer mu broj koraka raste sa vrednošću.",
    verdictTitle: "Izabrano: binarni postupak",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ns = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e4 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const versus = (mine, other) => (mine <= other ? `${r(other / mine)} puta brži` : `${r(mine / other)} puta sporiji`);
      const S = at(bench.slucajan, 63), F = at(bench.fibonaci, 63), far = at(bench.daleki, 24), far63 = at(bench.daleki, 63), wide = at(bench.siroki, 127);
      const lost = compare.layouts.flatMap(([k, name]) => bench[k].filter((x) => x.binary > 1.1 * Math.min(x.remainder, x.subtract ?? Infinity)).map((x) => `${name}, ${x.n} bita: ${ns(x.binary)} prema ${ns(Math.min(x.remainder, x.subtract ?? Infinity))}`));
      return `<table><thead><tr><th>ulaz</th><th>oduzimanje</th><th>ostatak</th><th>binarni</th></tr></thead><tbody>
        <tr><td>slučajni, 63 bita</td><td>${ns(S.subtract)}</td><td>${ns(S.remainder)}</td><td>${ns(S.binary)}</td></tr>
        <tr><td>Fibonačijevi, 63 bita</td><td>${ns(F.subtract)}</td><td>${ns(F.remainder)}</td><td>${ns(F.binary)}</td></tr>
        <tr><td>24 bita i 6 bitova</td><td>${ns(far.subtract)}</td><td>${ns(far.remainder)}</td><td>${ns(far.binary)}</td></tr>
        <tr><td>63 bita i 6 bitova</td><td>nije mereno</td><td>${ns(far63.remainder)}</td><td>${ns(far63.binary)}</td></tr></tbody></table>
        <p>Ostatak i binarni postupak su oba logaritamska, pa odlučuje cena koraka. Na slučajnim brojevima od 63 bita binarni je ${versus(S.binary, S.remainder)}, a na Fibonačijevim, najgorim za deljenje, ${versus(F.binary, F.remainder)}. Oduzimanje otpada zbog trećeg reda: isti zadatak, a vreme raste sa <b>vrednošću</b> broja.</p>
        <ul><li><b>Najzanimljiviji red je drugi.</b> Na Fibonačijevim brojevima je oduzimanje ${F.subtract < F.remainder ? `${r(F.remainder / F.subtract)} puta brže` : `${r(F.subtract / F.remainder)} puta sporije`} od ostatka. Koraka je isto, jer je svaki količnik 1, a oduzimanje je jeftinije od deljenja.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? lost.join("; ") : "ni na jednom merenom ulazu ne zaostaje više od 10 %"}. Pravu cenu plaća kodom: ima oko tri puta više redova od ostatka i dve zamke koje ostatak nema. Kad se NZD računa nekoliko puta, uzmi tri reda sa ostatkom.</li>
        <li><b>Širi brojevi:</b> za <code>u128</code> od 127 bitova ostatak traje ${ns(wide.remainder)}, a binarni ${ns(wide.binary)}, dakle ${r(wide.remainder / wide.binary)} puta razlike. Procesor nema instrukciju koja deli dva takva broja, pa deljenje radi čitava funkcija.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Na slučajnim brojevima sve tri linije rastu polako: za osam puta duži broj ostatak i binarni postupak traže najviše desetak puta više vremena, a oduzimanje oko dvadeset pet. Kod rasporeda gde drugi broj ima samo 6 bitova oduzimanje je na 24 bita sporije nekoliko stotina puta nego na 16. Ostatku je tu najlakše: posle jednog deljenja oba broja su mala.</p>
        <p>Između 32 i 40 bitova linija ostatka je strmija. Prevodilac ispred deljenja ubaci proveru: ako oba broja staju u 32 bita, koristi kraće i brže deljenje. Čim brojevi porastu, svaki korak poskupi.</p>`],
      ["Šta svaki korak košta i šta donosi", `
        <table><thead><tr><th>rešenje</th><th>korak</th><th>koliko skida</th><th>najviše koraka za 64 bita</th></tr></thead><tbody>
        <tr><td>oduzimanje</td><td>poređenje i oduzimanje</td><td>jedan kvadrat, makar i najmanji</td><td>oko 18 · 10¹⁸</td></tr>
        <tr><td>ostatak</td><td>jedno deljenje</td><td>u dva koraka bar polovinu</td><td>91</td></tr>
        <tr><td>binarni</td><td>razlika, manji, nule, pomeranje</td><td>bar jedan bit</td><td>126</td></tr></tbody></table>
        <p>Broj koraka sam za sebe zato ne odlučuje. Ko poredi samo poslednju kolonu, izabrao bi ostatak.</p>`],
      ["Da li će tako biti i na tvom računaru", `
        <p>Ne mora. Deljenje celih brojeva je instrukcija čija se cena među procesorima najviše razlikuje, i na novijim je znatno manja nego na ovom, iz 2011. Prednost binarnog postupka tada može da se istopi. Program <code>examples/bench.rs</code> je tu da se to proveri, a redosled sa slučajnim brojevima je onaj koji treba gledati.</p>`],
      ["U stvarnom programu", `
        <p>Standardna biblioteka u Rustu 1.91 nema stabilnu funkciju za NZD: <code>8u64.gcd(12)</code> se ne prevodi. Zato se ona ili piše, ili uzima iz paketa. Za skraćivanje razlomka tu i tamo dovoljna su tri reda sa ostatkom. Za milione poziva, ili za <code>u128</code>, vredi binarni oblik.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Probanje svih delilaca.</b> Pomenuto je u prvoj sceni; O(b), bez ijedne prednosti.</li>
        <li><b>Rastavljanje na proste činioce.</b> Školski postupak. Za velike brojeve je rastavljanje mnogo teže od samog NZD.</li>
        <li><b>Rekurzivni oblik ostatka.</b> <code>if b == 0 { a } else { gcd(b, a % b) }</code> je isti algoritam; stoji na stranici ${concept("najveci-zajednicki-delilac", "pojma")}. Najviše 91 poziv u dubinu, pa stek nije briga.</li>
        <li><b>Ostatak najmanji po apsolutnoj vrednosti.</b> Ako je ostatak veći od polovine delioca, uzme se razlika do sledećeg umnoška. Deljenja je manje, ali svako dobija još jedno poređenje. Nije mereno ovde.</li>
        <li><b>Lemerov postupak.</b> Za brojeve od hiljada cifara: više koraka se izračuna samo iz vodećih cifara, pa se na cele brojeve primeni odjednom. To je posao biblioteka za velike brojeve.</li></ul>`],
    ],
  };

  LC.start({
    title: "Euclidean algorithm", group: "Numbers", strict: true,
    summary: "Najveći zajednički delilac kao popločavanje poda: kvadrati, ostatak pri deljenju i binarni postupak bez deljenja, sa najgorim parom i obrnutim brojem po modulu.",
    input: {
      fields: [{ id: "a", label: "a", size: 6 }, { id: "b", label: "b", size: 6 }],
      presets: [
        { label: "84 i 30, sa zajedničkom dvojkom", values: { a: "84", b: "30" } },
        { label: "Fibonačijevi susedi: svaki količnik 1", values: { a: "55", b: "34" } },
        { label: "Jedan mnogo veći", values: { a: "99", b: "2" } },
        { label: "Manji je prvi", values: { a: "30", b: "84" } },
        { label: "Bez zajedničkog delioca", values: { a: "35", b: "24" } },
        { label: "Puno dvojki", values: { a: "96", b: "64" } },
        { label: "Jedan je nula", values: { a: "0", b: "12" } },
      ],
      parse(values) {
        const [a, b] = ["a", "b"].map((k) => {
          const s = values[k].trim();
          if (!/^\d+$/.test(s) || Number(s) > MAX) throw new Error(`„${s}“: za prikaz treba ceo broj od 0 do ${MAX}.`);
          return Number(s);
        });
        return { a, b };
      },
      // Za scripts/dev/build_algorithms.mjs: često sa zajedničkim činiocem, ponekad sa nulom ili jednakim brojevima.
      random(rnd) {
        const k = rnd() < 0.4 ? 1 + Math.floor(rnd() * 12) : 1, one = () => k * Math.floor(rnd() * (Math.floor(MAX / k) + 1)), a = one();
        return { a, b: rnd() < 0.05 ? a : rnd() < 0.05 ? 0 : one() };
      },
      valid({ a, b }, ans) {
        let best = 0;
        for (let d = 1; d <= Math.max(a, b); d++) if (a % d === 0 && b % d === 0) best = d;
        return ans === String(best);
      },
    },
    scenes: [task, subtract, remainder, binary],
    deep,
    compare,
  });
})();
