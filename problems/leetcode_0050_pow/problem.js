// Pow(x, n): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, H = 300;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;

  // Brojevi se pišu kao u kodu, sa tačkom. `short` je za polja, `full` tačan.
  const word = (v) => (v === Infinity ? "inf" : v === -Infinity ? "-inf" : String(v));
  const full = (v) => word(Object.is(v, -0) ? 0 : v);
  const short = (v) => (Number.isFinite(v) ? full(+v.toPrecision(6)) : full(v));
  const par = (v) => (v < 0 ? `(${short(v)})` : short(v));
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", sup = (n) => String(n).replace(/\d/g, (d) => SUP[d]).replace("-", "⁻");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n) => `${n.toLocaleString("sr-Latn")} ${plural(n, "množenje", "množenja", "množenja")}`;
  const bits = (n) => Math.floor(Math.log2(n)) + 1;

  function fast(x, n) {
    let rest = Math.abs(n), square = x, result = 1;
    while (rest > 0) { if (rest % 2) result *= square; square *= square; rest = Math.floor(rest / 2); }
    return n < 0 ? 1 / result : result;
  }
  const RETURN = "if n < 0 { 1.0 / result } else { result }";
  const lastSay = (n, r, v) => (n < 0
    ? `Izložilac je negativan, pa se vraća recipročna vrednost: 1 / ${short(r)} = <b>${short(v)}</b>.${Math.abs(r) === Infinity ? " Deljenje beskonačnim u <code>f64</code> nije greška, nego daje nulu." : ""}`
    : `Izložilac nije negativan, pa je to i odgovor: <b>${short(v)}</b>.`);
  const title = (x, n) => mark.text("goal", C, 26, `${par(x)}${sup(n)}`, { anchor: "middle", size: 20, cls: "strong" });
  const counter = (t) => mark.text("count", 24, 26, t, { cls: "label", size: 13 });
  const result = (y, text, state, label = "result") => [mark.text("rl", C, y - 10, label, { anchor: "middle", cls: "label", size: 13 }), mark.cell("result", C - 150, y, 300, 42, text, { state, size: 18 })];

  // ---------- zadatak ----------
  const CELL = 46;
  /** Niz činilaca; najviše 12 polja, a u poslednjem su tri tačke ako ih ima još. */
  function factors(x, n, done, now) {
    const all = Math.abs(n), shown = Math.min(all, 12), x0 = C - (shown * (CELL + 4)) / 2;
    return Array.from({ length: shown }, (_, i) => {
      const more = all > 12 && i === 11;
      return mark.cell("f" + i, x0 + i * (CELL + 4), 70, CELL, 40, more ? "…" : short(x), { size: short(x).length > 5 ? 11 : 16, sub: more ? "" : i + 1, state: i === now ? "active" : i < done ? "seen" : "idle" });
    });
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stepen decimalnog broja", height: 230,
    lead: "Dati su decimalan broj <b>x</b> i ceo broj <b>n</b>. Izračunaj x na n. Izložilac sme da bude i negativan.",
    frames({ x, n }) {
      const p = Math.abs(n), r = fast(x, p), v = fast(x, n), f = [];
      f.push({ x, n, done: 0, say: `Stepen je skraćen zapis za množenje: ${par(x)}${sup(p)} je proizvod u kom se ${short(x)} pojavljuje ${p.toLocaleString("sr-Latn")} ${plural(p, "put", "puta", "puta")}.${p === 0 ? " Kad je izložilac nula, proizvod nema nijedan činilac i po dogovoru je 1." : ""}` });
      f.push({ x, n, done: p, text: short(r), say: `Proizvod je ${short(r)}. ${p > 12 ? `Za njega po definiciji treba ${times(p)}, a izložilac sme da bude i preko dve milijarde. Pitanje je može li sa manje.` : "Pitanje je koliko množenja je zaista potrebno: izložilac sme da bude i preko dve milijarde."}` });
      if (n < 0) f.push({ x, n, done: p, text: `1 / ${short(r)}`, say: `Izložilac je negativan. Tada se uzima recipročna vrednost: x${sup(n)} = 1 / x${sup(p)}.` });
      if (n === -2147483648) f.push({ x, n, done: p, text: `1 / ${short(r)}`, say: "Ovo je najmanji broj tipa <code>i32</code>. Njegov par 2147483648 u taj tip <b>ne staje</b>, pa <code>-n</code> prekida program ili daje pogrešan broj." });
      f.push({ x, n, done: p, text: short(v), ok: true, answer: v, say: `Odgovor je <b>${short(v)}</b>.` });
      return f;
    },
    draw: (f) => [title(f.x, f.n), ...factors(f.x, f.n, f.done, -1), ...(f.n === 0 ? [mark.text("none", C, 96, "nijedan činilac", { anchor: "middle", cls: "label" })] : []), ...result(172, f.text ?? "?", f.ok ? "found" : "idle", "rezultat")],
    article: [
      ["Šta se traži", `
        <p>Funkciju x na n treba napisati, a ne pozvati gotovu. U Rustu postoje ${code("x.powi(n)")} i ${code("x.powf(y)")}, pa bi ceo zadatak bio jedan red. To nije ono što se vežba.</p>
        <p>Ograničenja sa sajta: x je između −100 i 100, n je bilo koji <code>i32</code>, a rezultat je između −10⁴ i 10⁴. Ako je x nula, n je pozitivno.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Ogroman izložilac.</b> Dve milijarde množenja traju više sekundi, a dovoljno ih je šezdesetak.</li>
        <li><b>Negativan izložilac.</b> x na −3 je 1 / x³, a ne negativan broj.</li>
        <li><b>Najmanji <code>i32</code>.</b> Broj −2147483648 nema pozitivan par u istom tipu. Rešenje je ${concept("unsigned-abs", "unsigned_abs")}, koji vraća <code>u32</code>.</li>
        <li><b>Nula kao izložilac.</b> Rezultat je 1, za svako x.</li></ul>`],
      ["Decimalan broj nije tačan broj", `
        <p>Tip ${concept("f64", "f64")} čuva oko 16 značajnih cifara. Broj 2.1 u njemu nije tačno 2,1, nego najbliža vrednost koja može da se zapiše. Svako množenje rezultat ponovo zaokruži.</p>
        <p>Zato se rešenja ne porede sa očekivanim brojem znak po znak, nego sa malom dozvoljenom razlikom. Na ovoj stranici se vidi da dva ispravna postupka mogu da se razlikuju na poslednjim ciframa.</p>`],
    ],
  };

  // ---------- 1. redom ----------
  const repeated = {
    id: "redom", tab: "1. Redom", name: "Množenje redom", file: "repeated", title: "Pomnoži n puta", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Definicija prevedena u kod: kreni od jedinice i n puta pomnoži sa x.",
    pro: "Najjednostavniji kod, i za sasvim mali izložilac jednako brz", con: "Za izložilac od milijardu traje oko jedne sekunde",
    why: [["Prednost", "Nema šta da se pogreši."], ["Mana", "Isti posao se ponavlja: x · x se računa iznova u svakom paru."]],
    frames({ x, n }) {
      const p = Math.abs(n), f = [], LOOP = "for _ in 0..n.unsigned_abs() {", MUL = "result *= x;";
      f.push({ x, n, done: 0, r: 1, hl: ["let mut result = 1.0;", LOOP], say: `Kreće se od 1, jer množenje jedinicom ništa ne menja. Petlja ide ${p.toLocaleString("sr-Latn")} ${plural(p, "put", "puta", "puta")}${p === 0 ? ", dakle nijednom" : ""}. Umesto <code>-n</code> stoji <code>unsigned_abs</code>, da bi radilo i za najmanji <code>i32</code>.` });
      let r = 1;
      const steps = p <= 12 ? p : 5;
      for (let i = 0; i < steps; i++) {
        const before = r; r *= x;
        f.push({ x, n, done: i, now: i, r, c: i + 1, hl: [MUL], say: `${i + 1}. množenje: ${short(before)} · ${par(x)} = ${short(r)}.${i === 2 ? " Svaki korak pomera izložilac samo za jedan." : ""}` });
      }
      if (p > 12) {
        r = p <= 1e6 ? Array.from({ length: p }).reduce((a) => a * x, 1) : fast(x, p);
        f.push({ x, n, done: p, r, c: p, hl: [MUL], say: `Ostalo je još ${times(p - 5)}, svako isto kao prethodna, pa ih animacija preskače. Program ne može: on mora da uradi sva.${p > 1e8 ? " Za toliki broj to su sekunde rada." : ""}` });
      }
      const v = n < 0 ? 1 / r : r;
      f.push({ x, n, done: p, r: v, ok: true, c: p, answer: v, hl: [RETURN], say: `${lastSay(n, r, v)} Ukupno ${times(p)}.` });
      return f;
    },
    draw: (f) => [title(f.x, f.n), counter(`množenja: ${(f.c ?? 0).toLocaleString("sr-Latn")}`), ...factors(f.x, f.n, f.done, f.now ?? -1), ...result(172, short(f.r), f.ok ? "found" : "active")],
    article: [
      ["Ideja", `<p>Stepen je po definiciji ponovljeno množenje. Petlja radi tačno to, bez ikakvog skraćivanja.</p>`],
      ["Zašto je sporo", `
        <p>Za x na 8 ovo radi osam množenja. Ali x⁸ je kvadrat broja x⁴, a x⁴ je kvadrat broja x². Dovoljna su tri kvadriranja. Petlja tu pravilnost ne koristi, pa svaki put ide korak po korak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Pritom n ovde nije dužina ulaza, nego <b>vrednost</b> broja. Broj od deset cifara znači milijarde koraka. Na LeetCode-u ovo prekorači vreme.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Tačnost", `
        <p>Svako množenje može da pogreši za polovinu poslednje cifre. Greške su nasumično gore i dole, pa se velikim delom potiru. Zato je ovaj postupak u merenju bio nešto tačniji od kvadriranja, iako ima mnogo više množenja.</p>`],
    ],
  };

  // ---------- 2. logaritam ----------
  const BOX = 156, SP = 26, BX = (i) => 24 + i * (BOX + SP);
  const logarithm = {
    id: "logaritam", tab: "2. Logaritam", name: "Preko logaritma", file: "logarithm", title: "Pretvori množenje u sabiranje", height: 230,
    time: "O(1)", space: "O(1)",
    lead: "Logaritam pretvara stepen u proizvod: ln(xⁿ) = n · ln x. Zato je xⁿ = e na (n · ln x).",
    pro: "Isto vreme za svaki izložilac, i tačno na petnaestak cifara", con: "Ni celobrojni stepeni nisu tačni, a posao rade gotove funkcije ln i exp",
    why: [["Prednost", "Broj koraka ne zavisi od izložioca."], ["Mana", "Rezultat je približan i tamo gde tačan postoji: 10³ ne bude 1000."]],
    frames({ x, n }) {
      const f = [], SIZE = "let size = (f64::from(n) * x.abs().ln()).exp();", SIGN = "if x < 0.0 && n % 2 != 0 { -size } else { size }";
      if (x === 0) {
        f.push({ x, n, v: ["0"], hl: ["if x == 0.0 {"], say: "Logaritam nule ne postoji, pa se x = 0 obradi pre svega ostalog." });
        f.push({ x, n, v: ["0"], r: "0", ok: true, answer: 0, hl: ["1.. => 0.0,"], say: "Izložilac je pozitivan, a nula na bilo koji pozitivan stepen je <b>0</b>." });
        return f;
      }
      const a = Math.abs(x), ln = Math.log(a), prod = n * ln, size = Math.exp(prod), odd = n % 2 !== 0, v = x < 0 && odd ? -size : size, exact = fast(x, n);
      f.push({ x, n, v: [short(a)], at: 0, hl: [SIZE], say: `${x < 0 ? `Logaritam postoji samo za pozitivne brojeve, a x je ${short(x)}. Zato se računa sa ${short(a)}, a o znaku se brine na kraju.` : `Broj je pozitivan, pa logaritam postoji. Računa se sa ${short(a)}.`}` });
      f.push({ x, n, v: [short(a), short(ln)], at: 1, hl: [SIZE], say: `Prirodni logaritam od ${short(a)} je ${short(ln)}. To je izložilac na koji treba podići broj e (približno 2,718) da se dobije ${short(a)}.` });
      f.push({ x, n, v: [short(a), short(ln), short(prod)], at: 2, hl: [SIZE], say: `Sada se izložioci množe: ${n} · ${par(ln)} = ${short(prod)}. Ovo je jedino mesto gde se pojavljuje n, i to u <b>jednom</b> množenju, ma koliko n bilo.${n < 0 ? " Minus ostaje, pa za recipročnu vrednost ne treba ništa posebno." : ""}` });
      f.push({ x, n, v: [short(a), short(ln), short(prod), short(size)], at: 3, hl: [SIZE], say: `Povratak iz logaritma: e na ${short(prod)} je ${full(size)}.` });
      const whole = Number.isInteger(exact) && Math.abs(exact) < 1e15;
      f.push({ x, n, v: [short(a), short(ln), short(prod), short(size)], r: full(v), ok: true, answer: v, hl: [SIGN], say: `${x < 0 ? (odd ? "Negativan broj na neparan stepen ostaje negativan, pa se znak vraća. " : "Negativan broj na paran stepen je pozitivan, pa znak ne treba dirati. ") : "Broj je bio pozitivan, pa je gotovo. "}Rezultat je <b>${full(v)}</b>${v !== exact ? (whole ? `, a tačan je ${full(exact)}. Međurezultati su zaokruženi, i to se na kraju vidi.` : `. Kvadriranje daje ${full(exact)}; razlika je samo na poslednjim ciframa.`) : ". Ovog puta je zaokruživanje ispalo tačno."}` });
      return f;
    },
    draw(f) {
      const names = ["|x|", "ln |x|", "n · ln |x|", "e na to"], m = [title(f.x, f.n)];
      names.forEach((t, i) => {
        m.push(mark.text("n" + i, BX(i) + BOX / 2, 62, t, { anchor: "middle", cls: "label", size: 14 }));
        m.push(mark.cell("b" + i, BX(i), 70, BOX, 42, f.v[i] ?? "", { state: f.v[i] == null ? "ghost" : f.at === i ? "active" : "seen", size: 17 }));
        if (i) m.push(mark.link("l" + i, BX(i) - SP + 2, 91, BX(i) - 3, 91, { arrow: true, state: f.v[i] == null ? "dim" : "idle" }));
      });
      return [...m, ...result(172, f.r ?? "?", f.ok ? "found" : "idle", "rezultat")];
    },
    article: [
      ["Ideja", `
        <p>Logaritam množenje pretvara u sabiranje, a stepenovanje u množenje. Umesto da se x pomnoži n puta, njegov logaritam se pomnoži sa n, jednom. Funkcija <code>exp</code> zatim vraća rezultat iz sveta logaritama.</p>
        <p>Tako otprilike radi i gotova funkcija <code>powf</code>, samo što međurezultat računa sa više cifara nego što staje u jedan <code>f64</code>. Zato je ona tačnija od ova tri poziva.</p>`],
      ["Zašto rezultat nije tačan", `
        <p>ln 10 je beskonačan decimalan broj. U ${concept("f64", "f64")} staje oko 16 cifara, a ostalo se odbaci. Pomnoženo sa 3 i vraćeno kroz <code>exp</code>, umesto 1000 daje broj koji se od njega razlikuje na poslednjoj od tih cifara.</p>
        <p>Množenje tu grešku nema. Dok su svi međurezultati celi brojevi ispod 2⁵³, proizvod je potpuno tačan.</p>`],
      ["A gde je tačniji", `
        <p>Pošteno je reći i suprotno. Za ogroman izložilac je ovaj put <b>tačniji</b> od kvadriranja. Njegova greška ne raste sa n, jer se sa n množi samo jednom. Kod kvadriranja se greška prvog koraka u svakom sledećem udvostruči.</p>`],
      ["Posebni slučajevi", `
        <ul><li><b>x = 0:</b> logaritam je minus beskonačno, pa ide posebna grana.</li>
        <li><b>x &lt; 0:</b> logaritam ne postoji (rezultat bi bio <code>NaN</code>). Znak se skloni, pa vrati kad je n neparno.</li>
        <li><b>n &lt; 0:</b> ne traži ništa, jer je proizvod tada negativan, a e na negativan broj je manje od 1.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(1).</b> Dva poziva funkcija i jedno množenje. Ta dva poziva koštaju kao desetak običnih množenja, pa O(1) ne znači i najbrže.</p>
        <p><b>Memorija, O(1).</b></p>`],
    ],
  };

  // ---------- 3. rekurzija ----------
  const PER = 8, STEP = 88, BW = 78;
  /** Kad sve staje u jedan red, polja su viša, a slova veća. */
  const look = (rows) => (rows === 1 ? { h: 42, size: 18, note: 14, up: 8, down: 60 } : { h: 24, size: 13, note: 12, up: 5, down: 37 });
  /** Mesto k-tog polja kad ih ima `total`, po osam u redu; red je na sredini. */
  function slot(k, total, top, pitch, flip) {
    const rows = Math.ceil(total / PER), row = Math.floor(k / PER), inRow = Math.min(total, PER), col = k % PER;
    const x0 = C - (inRow * STEP - (STEP - BW)) / 2;
    return [x0 + (flip ? inRow - 1 - col : col) * STEP, top + (flip ? rows - 1 - row : row) * pitch];
  }
  const recursive = {
    id: "rekurzija", tab: "3. Polovljenje", name: "Rekurzija", file: "recursive", title: "Polovina se izračuna jednom, pa kvadrira", height: H + 34,
    time: "O(log n)", space: "O(log n)",
    lead: "x na n je kvadrat od x na n / 2. Izložilac se polovi dok ne padne na nulu, a rezultati se sastavljaju u povratku.",
    pro: "Pravi se direktno iz formule i najlakše se objašnjava", con: "Pamti sve pozive, i sporija je od petlje",
    why: [["Prednost", "Formula i kod su skoro isti."], ["Zamka", "Poziv za polovinu mora da bude jedan. Dva poziva vraćaju O(n)."]],
    frames({ x, n }) {
      const p = Math.abs(n), calls = [p], f = [], done = [];
      while (calls.at(-1) > 0) calls.push(Math.floor(calls.at(-1) / 2));
      const snap = (o) => f.push({ x, n, calls, done: [...done], ...o });
      for (let k = 0; k < calls.length - 1; k++) snap({ open: k + 1, now: k, hl: ["let half = power(x, n / 2);"], say: k === 0 ? `Treba ${par(x)}${sup(p)}. Ako se zna x${sup(calls[1])}, dovoljno je da se pomnoži sam sa sobom${p % 2 ? " i još jednom sa x" : ""}. Zato se prvo traži polovina.` : `Za izložilac ${calls[k]} treba izložilac ${calls[k + 1]}.${k === 2 ? " Svaki poziv čeka onaj posle sebe, i za to vreme zauzima mesto na steku." : ""}` });
      done[calls.length - 1] = 1;
      snap({ open: calls.length, now: calls.length - 1, hl: ["if n == 0 {", "return 1.0;"], say: `Izložilac je nula, a x⁰ = 1. Tu rekurzija staje${calls.length > 1 ? `, posle ${calls.length - 1} ${plural(calls.length - 1, "polovljenja", "polovljenja", "polovljenja")}, i kreće nazad` : ""}.` });
      let c = 0;
      for (let k = calls.length - 2; k >= 0; k--) {
        const half = done[k + 1], odd = calls[k] % 2 === 1;
        done[k] = odd ? half * half * x : half * half; c += odd ? 2 : 1;
        snap({ open: calls.length, now: k, c, hl: ["let square = half * half;", "if n % 2 == 1 { square * x } else { square }"], say: `x${sup(calls[k])}: kvadrat od ${short(half)}${odd ? `, pa još puta ${par(x)}, jer je ${calls[k]} neparan broj i polovljenje je jedan x izostavilo` : ""}. Dobije se ${short(done[k])}.` });
      }
      const r = done[0], v = n < 0 ? 1 / r : r;
      snap({ open: calls.length, c, r: v, ok: true, answer: v, hl: [RETURN], say: `${lastSay(n, r, v)} Ukupno ${times(c)}${p > c + 2 ? ` umesto ${p.toLocaleString("sr-Latn")}` : ""}.` });
      return f;
    },
    draw(f) {
      const m = [title(f.x, f.n), counter(`množenja: ${f.c ?? 0}`)], total = f.calls.length, rows = Math.ceil(total / PER), top = rows === 1 ? 112 : 52 + (5 - rows) * 18, l = look(rows);
      const pitch = rows > 4 ? 44 : 52;
      f.calls.forEach((e, k) => {
        const [x, y] = slot(k, total, top, pitch);
        if (k >= f.open && !f.ok) return;
        m.push(mark.cell("c" + k, x, y, BW, l.h, e > 9999 ? e : `n = ${e}`, { size: e > 99999 ? 12 : rows === 1 ? 16 : l.size, state: k === f.now ? "active" : f.done[k] != null ? "found" : "idle" }));
        if (f.done[k] != null) m.push(mark.text("d" + k, x + BW / 2, y + l.down, `${short(f.done[k])}`, { anchor: "middle", size: short(f.done[k]).length > 11 ? 11 : l.note }));
      });
      return [...m, ...result(H - 14, f.r == null ? "?" : short(f.r), f.ok ? "found" : "idle", "rezultat")];
    },
    article: [
      ["Ideja", `
        <p>Parni stepen je kvadrat: x¹² = (x⁶)². Neparni je kvadrat sa još jednim činiocem: x¹³ = (x⁶)² · x. U oba slučaja je dovoljan odgovor za polovinu izložioca, a on se dobija na isti način.</p>
        <pre>x¹³ = (x⁶)² · x
x⁶  = (x³)²
x³  = (x¹)² · x
x¹  = (x⁰)² · x
x⁰  = 1</pre>`],
      ["Zašto je tačno", `
        <p>Neka je h = n / 2, zaokruženo naniže. Ako je n parno, n = 2h, pa je xⁿ = x<sup>h</sup> · x<sup>h</sup>. Ako je neparno, n = 2h + 1, pa fali tačno jedan x. Izložilac se u svakom pozivu smanjuje, pa rekurzija uvek stigne do nule.</p>`],
      ["Najčešća greška", `
        <pre>power(x, n / 2) * power(x, n / 2)</pre>
        <p>Izgleda isto, ali istu polovinu računa dvaput. Svaki od ta dva poziva pravi još dva, i tako u dubinu. Na kraju se opet uradi oko n množenja. Zato se polovina sačuva u promenljivoj ${code("half")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Za izložilac od dve milijarde ima 32 poziva, i najviše dva množenja u svakom.</p>
        <p><b>Memorija, O(log n).</b> Pozivi čekaju jedan drugog na steku. Trideset dva poziva su malo, ali petlja ne traži nijedan.</p>`],
    ],
  };

  // ---------- 4. kvadriranje ----------
  const squaring = {
    id: "kvadriranje", tab: "4. Bitovi izložioca", name: "Brzo stepenovanje", file: "squaring", title: "Pomnoži samo kvadrate koji trebaju", height: H + 34, best: true, technique: ["Fast exponentiation"],
    time: "O(log n)", space: "O(1)",
    lead: "Kvadriranjem nastaju x, x², x⁴, x⁸ i tako redom. Binarni zapis izložioca kaže koji od njih ulaze u proizvod.",
    pro: "Najviše 64 množenja za svaki <code>i32</code>, bez rekurzije", con: "Greška zaokruživanja raste sa izložiocem",
    why: [["Zašto je izabrano", "Vreme raste sa brojem bitova, a celobrojni stepeni ostaju tačni."], ["Ključ", "13 je 8 + 4 + 1, pa je x¹³ = x⁸ · x⁴ · x."]],
    frames({ x, n }) {
      const p = Math.abs(n), f = [], list = [];
      let rest = p, square = x, r = 1, k = 0;
      const snap = (o) => f.push({ x, n, p, sq: [...list], r, k, ...o });
      snap({ hl: ["let mut rest = n.unsigned_abs();"], say: p === 0 ? "Izložilac je nula. Nema nijedne jedinice u zapisu, pa petlja ne uradi ništa, a rezultat ostaje 1." : `Izložilac ${p} je binarno ${p.toString(2)}. ${p > 1 && p < 256 ? `To znači ${[...p.toString(2)].map((b, i, a) => (b === "1" ? 2 ** (a.length - 1 - i) : 0)).filter(Boolean).join(" + ")}. ` : ""}Čita se od najnižeg bita, sa desne strane.${n === -2147483648 ? " Taj broj u <code>i32</code> ne bi stao, a u <code>u32</code> staje." : ""}` });
      while (rest > 0) {
        const bit = rest % 2; list[k] = square;
        const before = r; if (bit) r *= square;
        snap({ now: k, bit, hl: ["let factor = [1.0, square][(rest & 1) as usize];", "result *= factor;"], say: bit ? `Bit vrednosti ${2 ** k} je <b>1</b>, pa x${sup(2 ** k)} = ${short(square)} ulazi u proizvod: ${short(before)} · ${par(square)} = ${short(r)}.` : `Bit vrednosti ${2 ** k} je <b>0</b>, pa x${sup(2 ** k)} = ${short(square)} ne treba. Množi se jedinicom i rezultat ostaje ${short(r)}.${k < 4 ? " Kvadrat ipak nije uzalud: iz njega nastaje sledeći." : ""}` });
        rest = Math.floor(rest / 2);
        if (rest > 0) { square *= square; list[k + 1] = square; snap({ now: k + 1, hl: ["square *= square;", "rest >>= 1;"], say: `${k === 0 ? "Sledeći bit vredi dvostruko više. Njegov stepen se ne računa iz početka, nego kvadriranjem prethodnog: " : "Kvadriranje: "}x${sup(2 ** (k + 1))} = ${par(list[k])}² = ${short(square)}.` }); }
        k++;
      }
      const v = n < 0 ? 1 / r : r;
      snap({ k, r: v, ok: true, answer: v, hl: [RETURN], say: `${p ? `Bitova više nema. ` : ""}${lastSay(n, r, v)}${p > 4 ? ` Krugova je bilo ${k}, koliko i bitova, a ne ${p.toLocaleString("sr-Latn")}.` : ""}` });
      return f;
    },
    draw(f) {
      const m = [title(f.x, f.n)], text = f.p.toString(2), total = text.length, rows = Math.ceil(total / PER), pitch = 57, top = rows === 1 ? 112 : 56 + (4 - rows) * 24, l = look(rows);
      for (let k = 0; k < total; k++) {
        const bit = text[total - 1 - k], [x, y] = slot(k, total, top, pitch, true), used = f.sq[k] != null;
        m.push(mark.text("w" + k, x + BW / 2, y - l.up, `x${sup(2 ** k)}`, { anchor: "middle", cls: "label", size: k > 16 ? 10 : l.note }));
        m.push(mark.cell("b" + k, x, y, BW, l.h, bit, { size: rows === 1 ? 20 : 15, state: k === f.now ? (bit === "1" ? "active" : "compare") : used && bit === "1" ? "found" : used ? "seen" : "idle" }));
        if (used) m.push(mark.text("s" + k, x + BW / 2, y + l.down, short(f.sq[k]), { anchor: "middle", size: short(f.sq[k]).length > 11 ? 11 : l.note }));
      }
      return [...m, ...result(H - 14, short(f.r), f.ok ? "found" : f.bit ? "active" : "idle")];
    },
    article: [
      ["Ideja", `
        <p>Svaki broj je zbir različitih stepena dvojke, i to piše u njegovom binarnom zapisu. Kad se izložioci sabiraju, stepeni se množe:</p>
        <pre>13 = 1101 binarno = 8 + 4 + 1
x¹³ = x⁸ · x⁴ · x¹</pre>
        <p>Stepeni x, x², x⁴, x⁸ nastaju jedan iz drugog, po jednim kvadriranjem. Za svaki bit je zato dovoljno jedno kvadriranje i najviše jedno množenje. Postupak se zove ${concept("brzo-stepenovanje", "brzo stepenovanje")}.</p>`],
      ["Zašto je tačno", `
        <p>U svakom krugu važi ista jednakost: <b>result · square<sup>rest</sup> je traženi stepen</b>. Na početku je result 1, square je x, a rest je ceo izložilac, pa je to očigledno.</p>
        <p>Ako je rest neparan, jedan square prelazi u result. Zatim se square kvadrira, a rest prepolovi, i proizvod ostaje isti. Kad rest padne na nulu, square na nulu je 1, pa je u result ceo odgovor.</p>`],
      ["Množenje jedinicom", `
        <p>Prirodnije bi bilo napisati <code>if rest &amp; 1 == 1 { result *= square; }</code>. To je tačno, ali procesor unapred pogađa ishod svakog grananja, a bitovi izložioca su za njega nasumični. Svaki promašaj košta kao nekoliko množenja.</p>
        <p>Zato se iz niza od dva broja uzima ili 1 ili square, i množi se uvek. U probnom merenju na nasumičnim izložiocima je to bilo dva do tri puta brže. Ista ideja je opisana na stranici ${concept("pretraga-bez-grananja", "Pretraga bez grananja")}.</p>
        <p>Pokušaj da se grananje izbegne računom, kao <code>1.0 + bit * (square - 1.0)</code>, bio bi greška: zaokružuje se, a kad square postane beskonačan dobije se <code>NaN</code>.</p>`],
      ["Zašto recipročna vrednost na kraju", `
        <p>Moguće je i odmah uzeti 1 / x, pa to stepenovati. Ali 1 / x je skoro uvek zaokružen broj, i ta greška bi se stepenovala zajedno sa njim. Na kraju se zaokružuje samo jednom.</p>
        <p>Cena je u retkom krajnjem slučaju: ako xⁿ pređe najveći <code>f64</code>, postaje beskonačno, a recipročna vrednost je tada tačno 0. Pravi rezultat je tada manji od 10⁻³⁰⁸, pa je razlika nevažna.</p>`],
      ["Tačnost", `
        <p>Kvadriranje udvostruči i relativnu grešku. Greška iz prvog kruga se zato do kraja poveća oko n puta. Za izložilac 1.000 to ostavlja trinaestak tačnih cifara, a za milijardu oko sedam. Zadatak dozvoljava razliku do 10⁻⁵.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Krugova ima koliko i bitova: 4 za izložilac 13, 10 za 1.000, i 32 za najmanji <code>i32</code>.</p>
        <p><b>Memorija, O(1).</b> Tri promenljive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("unsigned-abs", "unsigned_abs")} vraća <code>u32</code>, pa radi i za <code>i32::MIN</code>.</li>
        <li><code>rest &amp; 1</code> je poslednji bit, a ${concept("pomeranje-bitova", "<code>rest &gt;&gt;= 1</code>")} ga izbacuje.</li>
        <li>Poslednje kvadriranje je suvišno i može da pređe u beskonačno. Kod decimalnih brojeva to ne smeta. Kod celih bi u razvojnoj verziji prekinulo program, pa bi trebala provera.</li></ul>`],
    ],
  };

  LC.start({
    number: 50, title: "Pow(x, n)", difficulty: "Srednje", url: "https://leetcode.com/problems/powx-n/",
    meta: {
      date: "2026-12-13", card: "samo vežba: to su ugrađeni pow i checked_pow", summary: "Izračunaj x na n za decimalan broj x i bilo koji 32-bitni ceo broj n.",
      topics: ["Math", "Bit manipulation", "Recursion"],
      techniques: ["Fast exponentiation", "Brute force", "Divide and conquer", "Doubling"],
      structures: ["Array"],
      rust: ["f64", "i32::MIN and i32::MAX", "Bit shifts", "unsigned_abs"],
    },
    input: {
      fields: [{ id: "x", label: "x", size: 8 }, { id: "n", label: "n", size: 11 }],
      presets: [
        { label: "Negativan izložilac", values: { x: "10", n: "-13" } },
        { label: "LeetCode 1", values: { x: "2", n: "10" } },
        { label: "LeetCode 2: decimalan", values: { x: "2.1", n: "3" } },
        { label: "LeetCode 3", values: { x: "2", n: "-2" } },
        { label: "Negativna osnova", values: { x: "-1.5", n: "7" } },
        { label: "Veći izložilac", values: { x: "1.005", n: "1000" } },
        { label: "Najmanji i32", values: { x: "-1", n: "-2147483648" } },
        { label: "Izložilac nula", values: { x: "7", n: "0" } },
      ],
      parse(v) {
        const xs = v.x.trim().replace(",", "."), ns = v.n.trim().replace("−", "-");
        if (!/^[-−]?\d+(\.\d+)?$/.test(xs)) throw new Error("x: potreban je decimalan broj, na primer 2.1.");
        if (!/^-?\d+$/.test(ns)) throw new Error("n: potreban je ceo broj.");
        const x = +xs.replace("−", "-") + 0, n = +ns + 0;
        if (Math.abs(x) >= 100) throw new Error("x mora da bude između −100 i 100.");
        if (n < -2147483648 || n > 2147483647) throw new Error("n mora da stane u i32.");
        if (x === 0 && n <= 0) throw new Error("Za x = 0 izložilac mora da bude pozitivan.");
        return { x, n };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), x = (r(80) - 40) / 10 + 0, big = r(12) === 0;
        const n = big ? (r(2) ? 1 : -1) * r(2147483647) : r(31) - 15;
        return { x, n: x === 0 ? Math.abs(n) + 1 : n + 0 };
      },
      valid({ x, n }, v) { const e = Math.pow(x, n); return v === e || Math.abs(v - e) <= 1e-6 * Math.abs(e) + 1e-300; },
    },
    scenes: [task, repeated, logarithm, recursive, squaring],
    compare: {
      nLabel: "izložilac",
      layouts: [["random", "nasumičan izložilac"], ["ones", "sve jedinice u zapisu"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv ima drugu osnovu. U prvom rasporedu je i izložilac svaki put drugi, od n / 2 do n, a u drugom je najveći broj oblika 2ᵏ − 1 koji ne prelazi n. Množenje redom nije mereno preko milion.",
      verdictTitle: "Izabrano: brzo stepenovanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const k = at("random", 1000), m = at("random", 1e6), g = bench.random.at(-1), t = at("random", 10), all = [...bench.random, ...bench.ones];
        const lost = bench.random.filter((r) => r.logarithm < r.squaring), slow = Math.max(...all.map((r) => r.squaring));
        return `<p>Za izložilac oko 1.000 traje ${round(k.squaring)} ns, a za dve milijarde ${round(g.squaring)} ns. Najsporiji izmeren slučaj je ${round(slow)} ns. Celobrojni stepeni su tačni sve dok staju u 53 bita, i sve se vidi u desetak redova koda.</p>
        <ul><li><b>Zašto ne redom:</b> za izložilac oko milion traje ${round(m.repeated / 1000)} µs, dakle ${num(Math.round(m.repeated / m.squaring / 100) * 100)} puta duže. Za najveći dozvoljen bi trajalo sekundama.</li>
        <li><b>Zašto ne rekurzija:</b> ista ideja i skoro ista množenja, ali pozivi koštaju, a neparnost izložioca se ispituje grananjem. Za izložilac oko 1.000 traje ${round(k.recursive)} ns, ${num(Math.round((k.recursive / k.squaring) * 10) / 10)} puta duže.</li>
        <li><b>Zašto ne logaritam:</b> jedini je O(1), ali 10³ mu nije 1000. Uz to sav posao rade gotove funkcije <code>ln</code> i <code>exp</code>, pa je to isto kao da se pozove <code>powf</code>, a zadatak traži da se stepen napiše. Za izložioce koji se stvarno javljaju je i sporiji: za 1.000 traje ${round(k.logarithm)} ns.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `za ogromne izložioce je logaritam brži: od oko ${num(lost[0].n)} naviše, a za dve milijarde ${round(g.logarithm)} prema ${round(g.squaring)} ns` : "po brzini nigde osetno"}. Tamo je i tačniji.${t.repeated < t.squaring ? ` Za izložilac do 10 je množenje redom malo brže: ${round(t.repeated)} prema ${round(t.squaring)} ns.` : ""}</li></ul>`;
      },
      article: [
        ["Zašto O(1) nije izabrano", `
          <p>Pravilo na ovim stranicama je da prednost ima bolja složenost. Ispravnost je ipak ispred nje. Zadatak bi logaritam prihvatio, jer dozvoljava razliku do 10⁻⁵. Ali funkcija koja za 10 na 3 vraća broj različit od 1000 nije ono što neko očekuje od stepenovanja celim brojem.</p>
          <p>Drugi razlog je šta se broji kao korak. Funkcije <code>ln</code> i <code>exp</code> su O(1), a iznutra su to desetine operacija nad pažljivo izabranim koeficijentima. Broj bitova izložioca je najviše 32, pa je i O(log n) ovde ograničeno malim brojem.</p>`],
        ["Koliko cifara je tačno", `
          <p>U istom programu je izmerena i najveća greška u odnosu na gotovu funkciju <code>powf</code>. Navedena je relativna greška, dakle u odnosu na veličinu rezultata:</p>
          <table><thead><tr><th>izložilac do</th><th>redom</th><th>logaritam</th><th>kvadriranje</th></tr></thead><tbody>
          <tr><td>100</td><td>2 · 10⁻¹⁵</td><td>2 · 10⁻¹⁵</td><td>7 · 10⁻¹⁵</td></tr>
          <tr><td>10.000</td><td>1 · 10⁻¹⁴</td><td>1 · 10⁻¹⁵</td><td>9 · 10⁻¹³</td></tr>
          <tr><td>1.000.000</td><td>1 · 10⁻¹³</td><td>1 · 10⁻¹⁵</td><td>8 · 10⁻¹¹</td></tr>
          <tr><td>2.147.483.647</td><td>nije mereno</td><td>1 · 10⁻¹⁵</td><td>8 · 10⁻⁸</td></tr></tbody></table>
          <p>Kod kvadriranja greška raste zajedno sa izložiocem. Manje množenja ne znači i manju grešku: važnije je što se rana greška kasnije uvećava.</p>`],
        ["Dva rasporeda", `
          <p>Izložilac od samih jedinica traži najviše množenja, pa bi trebalo da bude najteži. Za rekurziju je ipak brži od nasumičnog. Kad su svi bitovi isti, procesor svaki put pogodi granu, a kod nasumičnih greši u otprilike polovini slučajeva. Promašaj je skuplji od množenja.</p>
          <p>Izabrano rešenje nema tu granu, pa su mu obe linije skoro iste.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>U stvarnom programu:</b> <code>x.powi(n)</code> za ceo, <code>x.powf(y)</code> za decimalan izložilac. To su gotove funkcije.</li>
          <li><b>Celi brojevi i ostaci:</b> brzo stepenovanje. Logaritam tu uopšte ne dolazi u obzir. Račun stepena po modulu je osnova šifrovanja.</li>
          <li><b>Matrice:</b> isti postupak radi za sve što može da se množi. Tako se n-ti Fibonačijev broj nađe u O(log n).</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gotova funkcija <code>powi</code>.</b> Jedan red, ali zadatak traži da se ona napiše.</li>
          <li><b>Bitovi od najvišeg ka najnižem.</b> Rezultat se kvadrira, pa po potrebi pomnoži sa x. To je rekurzija sa ove stranice bez steka, sa istim brojem množenja.</li>
          <li><b>Osnova 4 ili 8.</b> Čitaju se po dva ili tri bita odjednom, uz malu tabelu stepena. Štedi nekoliko množenja, a isplati se tek kad je jedno množenje skupo, kao kod brojeva od hiljadu cifara.</li>
          <li><b>Petlja samo kroz jedinice</b>, pomoću <code>trailing_zeros</code>. Kvadriranja i dalje moraju sva, pa se ne dobija ništa.</li>
          <li><b>Isti postupak po modulu</b> i oba smera čitanja bitova, sa merenjem: <a href="../../algorithms/fast_exponentiation/index.html">Fast exponentiation</a>.</li></ul>`],
      ],
    },
  });
})();
