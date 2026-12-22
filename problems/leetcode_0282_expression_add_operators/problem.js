// Expression Add Operators: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const show = (v) => String(v).replace("-", "−");
  const paren = (v) => (v < 0 ? `(${show(v)})` : show(v));
  const MAX_N = 4, SIGNS = ["", "+", "-", "*"];

  // ---------- račun ----------
  /** Delovi izraza: broj od cifre `at` do `end` (ne ulazi) i znak ispred njega. */
  const text = (num, parts) => parts.map((p) => p.sign + num.slice(p.at, p.end)).join("");
  const number = (num, p) => Number(num.slice(p.at, p.end));
  const badZero = (num, p) => p.end - p.at > 1 && num[p.at] === "0";
  function value(num, parts) {
    let sum = 0, last = 0;
    for (const p of parts) { const x = number(num, p); if (p.sign === "*") last *= x; else { sum += last; last = p.sign === "-" ? -x : x; } }
    return sum + last;
  }
  /** Pogrešan račun, redom sleva, bez prednosti množenja. */
  const naive = (num, parts) => parts.reduce((v, p) => { const x = number(num, p); return p.sign === "*" ? v * x : p.sign === "-" ? v - x : v + x; }, 0);
  /** Svi rasporedi znakova, istim redom kao u gruboj sili. */
  const every = (num) => range(0, 4 ** (num.length - 1)).map((c) => {
    const parts = [{ at: 0, end: 1, sign: "" }];
    for (const i of range(1, num.length)) { const s = SIGNS[(c >> (2 * (i - 1))) & 3]; if (s) parts.push({ at: i, end: i + 1, sign: s }); else parts.at(-1).end = i + 1; }
    return parts;
  });
  const answers = ({ num, target }) => every(num).filter((p) => !p.some((x) => badZero(num, x)) && value(num, p) === target).map((p) => text(num, p));
  const listed = (a) => (a.length ? `[${a.slice(0, 6).join(", ")}${a.length > 6 ? `, još ${a.length - 6}` : ""}]` : "prazan spisak");
  const expressions = (n) => `${n} ${plural(n, "izraz", "izraza", "izraza")}`;

  // ---------- crtanje ----------
  const C = W / 2, CW = 48, STEP = 92;
  const middle = (key, y, t, o = {}) => mark.text(key, C, y, t, { cls: "label", size: 15, anchor: "middle", ...o });
  /** Cifre na stalnim mestima. Cifre istog broja su u jednoj kutiji, a neraspoređene su blede. */
  function digits(num, parts, y, look = () => "idle", rest = "ghost") {
    const n = num.length, X = (i) => C - (n * CW + (n - 1) * (STEP - CW)) / 2 + i * STEP, used = parts.at(-1)?.end ?? 0;
    return [...parts.flatMap((p, k) => [mark.cell("n" + p.at, X(p.at), y, X(p.end - 1) + CW - X(p.at), 42, num.slice(p.at, p.end), { size: 20, state: look(p, k) }),
      ...(p.sign ? [mark.cell("s" + p.at, X(p.at) - 37, y + 6, 30, 30, p.sign, { size: 18, round: true, state: look(p, k) })] : [])]),
      ...range(used, n).map((i) => mark.cell("n" + i, X(i), y, CW, 42, num[i], { size: 20, state: rest }))];
  }
  /** Nađeni izrazi u redu; najviše pet, a ostali kao broj. */
  function foundRow(list, y, fresh = false) {
    const shown = list.length > 5 ? list.slice(0, 4) : list, more = list.length - shown.length, k = Math.max(1, shown.length + (more ? 1 : 0)), x0 = C - (k * 134 - 10) / 2;
    return [middle("fl", y - 10, `nađeno: ${list.length}`), ...shown.map((t, i) => mark.cell("f" + i, x0 + i * 134, y, 124, 32, t, { size: 15, state: fresh && i === list.length - 1 ? "found" : "seen" })),
      ...(more ? [mark.cell("more", x0 + 4 * 134, y, 124, 32, `još ${more}`, { size: 14, state: fresh ? "found" : "seen" })] : [])];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta može da stoji između dve cifre", height: 250,
    lead: `Dat je tekst od cifara ${code("num")} i broj ${code("target")}. Između cifara stavi ${code("+")}, ${code("-")}, ${code("*")} ili ništa. Vrati <b>sve</b> izraze čija je vrednost ${code("target")}.`,
    frames(e) {
      const { num, target } = e, n = num.length, f = [], all = every(num), out = answers(e);
      f.push({ t: `cilj: ${show(target)}`, parts: [], say: `Cifre ${code(num)} ostaju ovim redom. Traže se izrazi čija je vrednost ${show(target)}.` });
      if (n > 1) f.push({ t: `4 mogućnosti po razmaku: ${expressions(all.length)}`, gaps: true, parts: [], say: `Između dve cifre su četiri mogućnosti, jer je i „ništa“ jedna od njih: tada se cifre spoje u veći broj. ${n - 1} ${plural(n - 1, "razmak daje", "razmaka daju", "razmaka daje")} 4${n > 2 ? `<sup>${n - 1}</sup>` : ""} = ${expressions(all.length)}.` });
      const zero = all.filter((p) => p.some((x) => badZero(num, x))), z = zero.find((p) => value(num, p) === target) ?? zero[0];
      if (z) { const bad = z.find((x) => badZero(num, x)); f.push({ t: "nije dozvoljeno: suvišna nula", parts: z, bad: z.indexOf(bad), say: `Prva zamka: broj ne sme da počne suvišnom nulom. ${code(text(num, z))} ima ${code(num.slice(bad.at, bad.end))}, pa se ne računa${value(num, z) === target ? `, iako bi vrednost bila baš ${show(target)}` : ""}. Sama ${code("0")} je u redu.` }); }
      const good = all.filter((p) => !zero.includes(p) && naive(num, p) !== value(num, p)), w = good.find((p) => naive(num, p) === target) ?? good.find((p) => value(num, p) === target) ?? good[0];
      if (w) f.push({ t: `vrednost je ${show(value(num, w))}, a ne ${show(naive(num, w))}`, parts: w, times: true, say: `Druga zamka: množenje ima prednost. ${code(text(num, w))} je ${show(value(num, w))}. Ko računa redom sleva dobije ${show(naive(num, w))}${naive(num, w) === target ? ", i pogrešno upiše ovaj izraz u odgovor" : ""}.` });
      f.push({ t: `cilj: ${show(target)}`, parts: [], out, done: true, answer: out, say: out.length ? `Odgovor: <b>${listed(out)}</b>. Redosled izraza nije važan.` : "Nijedan izraz nema tu vrednost, pa je odgovor <b>prazan spisak</b>." });
      return f;
    },
    draw(f, { num }) {
      const n = num.length, m = [middle("t", 30, f.t), ...digits(num, f.parts, 60, (p, k) => (k === f.bad ? "compare" : f.times && (p.sign === "*" || f.parts[k + 1]?.sign === "*") ? "active" : "idle"), f.done ? "seen" : "idle")];
      if (f.gaps) for (const i of range(1, n)) { const x = C - (n * CW + (n - 1) * (STEP - CW)) / 2 + i * STEP - 37; m.push(mark.cell("g" + i, x, 66, 30, 30, "?", { size: 17, round: true, state: "active" })); }
      if (f.out) m.push(...foundRow(f.out, 160));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>num = "123",        target = 6     ->  1*2*3, 1+2+3
num = "232",        target = 8     ->  2*3+2, 2+3*2
num = "3456237490", target = 9191  ->  (nema)
num = "105",        target = 5     ->  1*0+5, 10-5</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Cifara je od 1 do 10, a u tekstu nema ničeg drugog.</li><li>Cilj staje u 32 bita sa znakom, pa može da bude i negativan.</li></ul>
        <p>Za 10 cifara ima 9 razmaka, dakle 4<sup>9</sup> = 262.144 izraza. To je dovoljno malo da se svi isprobaju.</p>`],
      ["Četiri zamke", `
        <ul><li><b>Suvišna nula.</b> ${code("1*05")} nije dozvoljeno, a ${code("1*0+5")} jeste.</li>
        <li><b>Prednost množenja.</b> Kad se izraz gradi sleva, ${code("*")} menja nešto što je već dodato u zbir.</li>
        <li><b>Prekoračenje.</b> Deset cifara je do 9.999.999.999, a u ${code("i32")} staje oko 2,1 milijarda. Računa se u ${code("i64")}. Da se računa sa ostatkom, ${code("2147483648")} bi izgledalo kao −2147483648 i prošlo kao tačan odgovor za taj cilj.</li>
        <li><b>Minus na početku.</b> Znak stoji samo <i>između</i> cifara, pa ${code("7")} i cilj −7 nemaju rešenje.</li></ul>`],
      ["Srodni zadaci", `
        <p>U zadatku ${problem("0241_different_ways_to_add_parentheses", "241")} su znaci dati, a biraju se zagrade. Ovde su zagrade zabranjene, a biraju se znaci. Kako se računa izraz bez zagrada u jednom prolazu, pokazuje ${problem("0227_basic_calculator_2", "Basic Calculator II")}; njegov „poslednji sabirak“ je ovde ključ drugog rešenja.</p>`],
      ["Tri načina", `
        <ol><li><b>Gruba sila:</b> napiši svaki izraz, pa ga izračunaj.</li>
        <li><b>Vraćanje unazad:</b> vrednost se vodi dok se izraz gradi.</li>
        <li><b>Susret na sredini:</b> završeci se izračunaju jednom, a za svaki početak se samo potraži onaj koji nedostaje.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Napiši izraz, pa ga izračunaj", height: 280,
    time: "O(n · 4ⁿ)", space: "O(n)",
    lead: "Broj od 0 do 4ⁿ⁻¹ − 1 ima po dva bita za svaki razmak, pa sam po sebi kaže koji znak gde ide. Za svaki takav broj se napiše tekst, a zatim izračuna njegova vrednost. K u oznakama ostalih rešenja je broj nađenih izraza.",
    pro: "Pisanje i računanje su odvojeni, pa je svaki deo lako proveriti", con: "Svaki izraz se računa od početka, iako se od prethodnog razlikuje u jednom znaku",
    why: [["Prednost", "Tu nema nijednog trika, pa je dobra provera za ostala rešenja."], ["Mana", "Tekst se pravi i za izraze koji neće u odgovor, a takvi su skoro svi."]],
    frames({ num, target }) {
      const f = [], all = every(num), out = [], TEST = "if value(&text) == Some(i64::from(target)) {";
      let zeroTold = false, timesTold = false;
      f.push({ parts: [], out: [], t: `${expressions(all.length)}`, hl: ["for code in 0..1_u32 << (2 * (num.len() - 1)) {"], say: num.length === 1 ? "Jedna cifra nema nijedan razmak, pa postoji samo jedan izraz." : `Razmaka je ${num.length - 1}, a za svaki idu dva bita: 00 spaja cifre, 01 je plus, 10 minus, 11 puta. Brojač zato ide od 0 do ${all.length - 1}.` });
      all.forEach((parts, i) => {
        const t = `izraz ${i + 1} od ${all.length}`, s = code(text(num, parts)), bad = parts.findIndex((p) => badZero(num, p));
        if (bad >= 0) { f.push({ parts, out: [...out], bad, t: `${t}: suvišna nula`, hl: ["if number.len() > 1 && number.starts_with('0') {", "return None;"], say: `${s}: broj ${code(num.slice(parts[bad].at, parts[bad].end))} počinje nulom.${zeroTold ? " Otpada." : ` Računanje staje i vraća ${code("None")}, a to nije jednako nijednom cilju.`}` }); zeroTold = true; return; }
        const v = value(num, parts), hit = v === target, times = parts.some((p) => p.sign === "*");
        if (hit) out.push(text(num, parts));
        f.push({ parts, out: [...out], hit, t: `${t}: vrednost ${show(v)}`, hl: hit ? [TEST, "found.push(text);"] : [TEST], say: `${s} = ${show(v)}. ${hit ? "To je cilj, pa izraz ide u odgovor." : `Nije ${show(target)}.`}${times && !timesTold ? " Dok se čita, poslednji sabirak čeka sa strane, jer iza njega može da stoji puta." : ""}` });
        timesTold ||= times;
      });
      f.push({ parts: [], out, done: true, answer: out, t: "svi izrazi su isprobani", hl: ["let mut found = Vec::new();"], say: `Isprobano je svih ${all.length}. Odgovor: <b>${listed(out)}</b>.` });
      return f;
    },
    draw: (f, { num }) => [middle("t", 30, f.t), ...digits(num, f.parts, 60, (p, k) => (f.hit ? "found" : k === f.bad ? "compare" : "active"), f.done ? "seen" : "idle"), ...foundRow(f.out, 190, f.hit)],
    article: [
      ["Ideja", `<p>Dva posla, jedan za drugim. Prvi pravi sve tekstove, a drugi je običan kalkulator bez zagrada. Pošto su mogućnosti po razmaku četiri, nije potrebna ni rekurzija: ${concept("pomeranje-bitova", "dva bita")} brojača biraju znak.</p>`],
      ["Kako radi kalkulator", `<p>Sabirak se ne dodaje u zbir čim se pročita, nego čeka u ${code("last")}. Ako iza njega dođe puta, on se pomnoži. Ako dođe plus ili minus, sigurno je završen i ulazi u zbir. To je rešenje zadatka ${problem("0227_basic_calculator_2", "227")}, bez deljenja.</p>`],
      ["Zašto je tačno", `<p>Svaki raspored znakova je tačno jedan broj sa 2(n − 1) bitova, pa se nijedan izraz ne preskoči i ne ponovi. Izrazi sa suvišnom nulom se odbace pri čitanju brojeva.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · 4ⁿ)</b>: za 10 cifara 262.144 teksta, svaki do 19 znakova, i svaki se jednom napiše i jednom pročita. <b>Dodatna memorija, O(n)</b>: samo tekući tekst. Odgovor se ovde i kod ostalih rešenja ne računa u dodatnu memoriju.</p>`],
      ["Zajednički počeci", `<p>${code("1+2+3+4")} i ${code("1+2+3*4")} se razlikuju u jednom znaku, a oba se računaju ispočetka. Sledeće rešenje zajednički početak izračuna samo jednom.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("rest.find(['+', '-', '*'])")} traži bilo koji od tri znaka. Vidi ${concept("str-find", "str::find")}.</li>
        <li>${code("value")} vraća ${code("Option")}, pa „nije dozvoljen“ nije neka posebna vrednost koja bi mogla da se poklopi sa ciljem.</li>
        <li>${code("1_u32 << (2 * …)")}: za 10 cifara je to 2<sup>18</sup>, i lako staje u 32 bita.</li></ul>`],
    ],
  };

  // ---------- 2. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "2. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking"], title: "Vrednost, i poslednji sabirak u njoj", height: 400,
    time: "O(4ⁿ + n · K)", space: "O(n)",
    lead: `Izraz se gradi broj po broj, a uz njega idu njegova vrednost i <b>poslednji sabirak</b>. Kad dođe puta, taj sabirak se izvadi iz vrednosti i vrati pomnožen. K je broj nađenih izraza.`,
    pro: "Zajednički početak se računa jednom; malo koda i skoro nikakva memorija", con: "Isti završetak se računa iznova za svaki početak",
    why: [["Prednost", "Za dve i tri cifre najbrže, a kad su sve cifre nule uglavnom brže i od izabranog."], ["Mana", "Prolazi kroz sve izraze, i kad nijedan ne odgovara."]],
    frames({ num, target }) {
      const f = [], out = [], n = num.length;
      let told = {};
      const once = (k, long, short = "") => { const t = told[k] ? short : long; told[k] = true; return t; };
      f.push({ parts: [], levels: [], out: [], t: `cilj: ${show(target)}`, hl: ["search.extend(0, 0, 0);"], say: "Izraz je prazan. Prvi broj može da ima jednu cifru, dve, ili sve; ispred njega nema znaka." });
      const go = (at, v, last, parts, levels) => {
        for (const end of range(at + 1, n + 1)) {
          const x = Number(num.slice(at, end));
          for (const sign of at ? ["+", "-", "*"] : [""]) {
            const nl = sign === "*" ? last * x : sign === "-" ? -x : x, nv = sign === "*" ? v - last + nl : v + nl, now = [...parts, { at, end, sign }], rows = [...levels, { text: text(num, now), v: nv, last: nl }], leaf = end === n, hit = leaf && nv === target;
            if (hit) out.push(text(num, now));
            const how = !sign ? `Prvi broj je ${code(x)}. On je i vrednost i poslednji sabirak.`
              : sign === "*" ? `Puta ${x}: ${once("times", `poslednji sabirak, ${show(last)}, nije trebalo da uđe u vrednost sam. Izvadi se i vrati pomnožen: `)}${show(v)} − ${paren(last)} + ${paren(last)} · ${x} = ${show(nv)}.`
                : `${sign === "+" ? "Plus" : "Minus"} ${x}: vrednost je ${show(nv)}${once("sign" + sign, `, a poslednji sabirak ${show(nl)}${sign === "-" ? ", zajedno sa minusom" : ""}`)}.`;
            f.push({ parts: now, levels: rows, out: [...out], hit, leaf, t: leaf ? (hit ? `${show(nv)} je cilj` : `${show(nv)} nije ${show(target)}`) : `ostaje: ${num.slice(end)}`,
              hl: [!sign ? 'let first = [("", number, number)];' : sign === "+" ? '("+", value + number, number),' : sign === "-" ? '("-", value - number, -number),' : '("*", value - last + times, times),', ...(hit ? ["self.found.push(self.text.clone());"] : leaf ? ["if value == self.target {"] : [])],
              say: `${how}${leaf ? (hit ? " Cifre su potrošene, i to je cilj. Tekst se kopira u odgovor." : once("miss", ` Cifre su potrošene, a to nije ${show(target)}. Dopisano se briše i ide sledeći znak.`, " Nije cilj.")) : ""}` });
            if (!leaf) go(end, nv, nl, now, rows);
          }
          if (x === 0 && end < n) {
            f.push({ parts: [...parts, { at, end: end + 1, sign: at ? "?" : "" }], levels, out: [...out], zero: true, t: "suvišna nula", hl: ["if number == 0 {"], say: `Broj koji počinje nulom ne sme dalje da raste: ${code(num.slice(at, end + 1))} nije dozvoljeno, sa bilo kojim znakom ispred. Petlja staje.` });
            break;
          }
        }
      };
      go(0, 0, 0, [], []);
      f.push({ parts: [], levels: [], out, done: true, answer: [...out], t: "sve grane su obiđene", hl: ["search.found"], say: `Odgovor: <b>${listed(out)}</b>.` });
      return f;
    },
    draw(f, { num }) {
      const m = [middle("t", 30, f.t), ...digits(num, f.parts, 48, (p, k) => (k < f.parts.length - 1 ? "seen" : f.hit ? "found" : f.zero ? "compare" : "active"), f.done ? "seen" : "idle")];
      if (f.levels.length) m.push(...[["izraz do sada", 265], ["value", 420], ["last", 520]].map(([t, x], i) => mark.text("h" + i, x, 124, t, { cls: "label", size: 14, anchor: "middle" })));
      f.levels.forEach((r, i) => { const top = i === f.levels.length - 1, state = top ? (f.hit ? "found" : f.zero ? "seen" : "active") : "seen"; m.push(mark.cell("e" + i, 170, 134 + i * 40, 190, 32, r.text, { size: 16, state }), mark.cell("v" + i, 375, 134 + i * 40, 90, 32, show(r.v), { size: 16, state }), mark.cell("l" + i, 475, 134 + i * 40, 90, 32, show(r.last), { size: 16, state })); });
      return [...m, ...foundRow(f.out, 340, f.hit)];
    },
    article: [
      ["Ideja", `<p>Izbori čine stablo: prvi broj, pa znak i sledeći broj, i tako do kraja. ${concept("vracanje-unazad", "Vraćanje unazad")} silazi jednom granom, proba, obriše dopisano i ide na sledeću. Tekst je za celu pretragu samo jedan.</p>`],
      ["Zašto jedna vrednost nije dovoljna", `<p>Posle ${code("1+0")} vrednost je 1. Ako sledi ${code("*5")}, ispravno je 1 + 0·5 = 1, a ne (1 + 0)·5 = 5. Iz same jedinice se to ne može popraviti, jer se ne zna šta je u nju ušlo poslednje.</p>
        <p>Zato se uz vrednost vodi i poslednji sabirak, i to <b>sa svojim znakom</b>. Tada je novi sabirak ${code("last · x")}, a nova vrednost ${code("value − last + last · x")}.</p>`],
      ["Zašto je tačno", `<p>U svakom trenutku važi: vrednost je zbir svih sabiraka, a ${code("last")} je onaj krajnji. Plus i minus dodaju nov sabirak. Puta menja samo krajnji, i zato zamenjuje jedan broj drugim. Više množenja zaredom takođe radi, jer je ${code("last")} posle svakog ceo proizvod.</p>`],
      ["Zamka sa nulom", `<p>Provera ${code("number == 0")} stoji <b>posle</b> rekurzije, a ne pre. Sama nula mora da se isproba, i tek onda petlja prestaje da dodaje cifre. Kad bi stajala ispred, izgubio bi se odgovor ${code("1*0+5")}. Pošto broj koji ne počinje nulom nikad nije nula, posebna provera prve cifre nije potrebna.</p>`],
      ["Složenost", `<p><b>Vreme, O(4ⁿ + n · K)</b>. Za 10 cifara bez nula je 349.525 delimičnih izraza, a prosečan posao po svakom je mali, stalan broj koraka. Tekst se kopira samo za K nađenih. <b>Dodatna memorija, O(n)</b>: jedan tekst i do n poziva.</p>`],
      ["Može i odustati ranije", `<p>Od preostalih cifara se najviše dobije kad se sve spoje u jedan broj S: ni sabiranje ni množenje ne daju više. Ako je V − L završen deo, a L poslednji sabirak, konačna vrednost se od V − L razlikuje za manje od (|L| + 1)(S + 1). Kad je cilj dalje od toga, grana može da se napusti. To je ${concept("odsecanje", "odsecanje")}, a koliko vredi piše u poređenju.</p>`],
      ["Detalji u Rustu", `<ul><li>Stanje pretrage je mala struktura, pa rekurzija ne prenosi pet argumenata. Definisana je unutar funkcije, da bi se rešenje kopiralo u jednom komadu.</li>
        <li>${concept("truncate", "<code>truncate</code>")} vraća tekst na staru dužinu, bez obzira na to koliko je cifara dopisano.</li>
        <li>Nizovi ${code("first")} i ${code("any")} nisu iste dužine. Oba se zato uzimaju kao ${concept("isecak", "isečak")}, i petlja je zajednička.</li></ul>`],
    ],
  };

  // ---------- 3. susret na sredini ----------
  /** Svi sabirci od mesta `at`, istim redom kao u Rustu: delovi bez prvog znaka. */
  function terms(num, at) {
    const all = [];
    for (const end of range(at + 1, num.length + 1)) {
      const p = { at, end, sign: "" };
      all.push([p]);
      if (end < num.length) all.push(...terms(num, end).map(([q, ...rest]) => [p, { ...q, sign: "*" }, ...rest]));
      if (num[at] === "0") break;
    }
    return all;
  }
  const product = (num, term) => term.reduce((v, p) => v * number(num, p), 1);
  const signed = (term, sign) => [{ ...term[0], sign }, ...term.slice(1)];
  function tails(num, at) {
    if (at === num.length) return [{ v: 0, parts: [] }];
    const all = terms(num, at).flatMap((t) => tails(num, t.at(-1).end).flatMap((r) => [["+", 1], ["-", -1]].map(([s, k]) => ({ v: r.v + k * product(num, t), parts: [...signed(t, s), ...r.parts] }))));
    return all.sort((a, b) => a.v - b.v);
  }
  const sorted = (num, at) => tails(num, at).map((r) => ({ v: r.v, text: text(num, r.parts) }));
  const meet = {
    id: "susret", tab: "3. Susret na sredini", name: "Susret na sredini", file: "meet_in_middle", best: true, technique: ["Meet in the middle", "Binary search"], title: "Koji završetak nedostaje do cilja?", height: 390,
    time: "O(n · (2,52ⁿ + K))", space: "O(2,52ⁿ)",
    lead: "Poslednje dve trećine cifara daju spisak svih mogućih završetaka, uređen po vrednosti. Za svaki početak se zna koliko još nedostaje do cilja, pa se odgovarajući završeci samo potraže. K je broj nađenih izraza.",
    pro: "Svaki završetak se računa jednom, a ne za svaki početak ponovo", con: "Duži kod i spiskovi u memoriji; za do tri cifre se priprema ne isplati",
    why: [["Zašto je izabrano", "Jedino ne prolazi kroz svih 4ⁿ⁻¹ izraza, i na deset cifara je zato mnogo brže."], ["Ključ", "Preseca se samo ispred plusa ili minusa. Tada ono levo ne menja vrednost onoga desno."]],
    frames({ num, target }) {
      const f = [], n = num.length, mid = Math.ceil(n / 3), out = [], LOOK = "let from = tails[end].partition_point(|t| t.0 < need);";
      const T = Object.fromEntries(range(mid, n).map((at) => [at, sorted(num, at)]));
      let seenNeed = false, missed = false;
      f.push({ parts: [], ready: [], out: [], t: `cilj: ${show(target)}`, hl: ["let middle = n.div_ceil(3);"], say: n === 1 ? "Jedna cifra: završetaka nema, pa ostaje samo poređenje sa ciljem." : `Sredina je posle ${mid}. cifre, na trećini: završeci su prosti spiskovi, pa smeju da budu duži od početaka.` });
      for (const at of range(mid, n).reverse()) f.push({ parts: [], ready: range(at, n), fresh: at, out: [], t: `završeci od cifre ${at + 1} do kraja: ${T[at].length}`, hl: at === n - 1 ? ["all.push((rest + product, code | mark(PLUS, at)));", "all.push((rest - product, code | mark(MINUS, at)));"] : ["for &(rest, code) in &tails[end] {", "all.sort_unstable();"], say: at === n - 1 ? `Prvo najkraći završeci: samo poslednja cifra, sa plusom ili minusom. Završetak uvek počinje jednim od ta dva znaka, jer bi puta menjalo ono što je levo.` : `Duži završetak je jedan sabirak, pa neki kraći završetak iz već gotovog spiska. Ima ih ${T[at].length}, uređeni su po vrednosti, i više se ne računaju.` });
      const ready = range(mid, n), heads = Array.from({ length: mid }, () => []);
      heads[0].push({ sum: 0, parts: [] });
      for (const at of range(0, mid)) for (const h of heads[at]) for (const term of terms(num, at)) for (const s of at ? ["+", "-"] : [""]) {
        const parts = [...h.parts, ...signed(term, s)], sum = h.sum + (s === "-" ? -1 : 1) * product(num, term), end = term.at(-1).end, shown = code(text(num, parts));
        if (end < mid) { heads[end].push({ sum, parts }); f.push({ parts, ready, out: [...out], t: `zbir ${show(sum)}, još pre sredine`, hl: ["heads[end].push((sum, code));"], say: `${shown} se završava pre sredine. Iza cifre ${end} još nema spiska, pa se početak zapiše i nastavlja kasnije.` }); continue; }
        const need = target - sum, base = { parts, ready, need, end };
        if (end === n) {
          if (!need) out.push(text(num, parts));
          f.push({ ...base, out: [...out], hit: !need, t: `zbir ${show(sum)}, nedostaje ${show(need)}`, hl: [LOOK], say: `${shown} troši sve cifre. Iza je samo prazan završetak, vrednosti nula, pa mora da nedostaje baš nula. ${need ? `Nedostaje ${show(need)}, dakle ne odgovara.` : "Tako i jeste: izraz ide u odgovor."}` });
          continue;
        }
        const hits = T[end].filter((r) => r.v === need);
        out.push(...hits.map((r) => text(num, parts) + r.text));
        f.push({ ...base, out: [...out], hit: hits.length > 0, t: `zbir ${show(sum)}, nedostaje ${show(need)}`, hl: hits.length ? [LOOK, "found.extend(same.map(|t| code | t.1));"] : [LOOK],
          say: `Početak ${shown} daje ${show(sum)}. ${seenNeed ? `Nedostaje ${show(need)}.` : `Do cilja nedostaje ${show(target)} − ${paren(sum)} = ${show(need)}. Spisak je uređen, pa se ta vrednost traži polovljenjem.`} ${hits.length ? `Ima je: ${hits.map((r) => code(r.text)).join(", ")}.${hits.length > 1 ? " Svi stoje jedan do drugog." : ""}` : missed ? "Nema je." : `Nema je, i time ${T[end].length} ${plural(T[end].length, "izraz otpada", "izraza otpadaju", "izraza otpada")} odjednom.`}` });
        seenNeed = true; missed ||= !hits.length;
      }
      f.push({ parts: [], ready, out, done: true, answer: [...out], t: "svi počeci su isprobani", hl: ["found.into_iter().map(write).collect()"], say: `Tek sada se pišu tekstovi, i to samo za nađene. Odgovor: <b>${listed(out)}</b>.` });
      return f;
    },
    draw(f, { num }) {
      const n = num.length, mid = Math.ceil(n / 3), m = [middle("t", 30, f.t), ...digits(num, f.parts, 48, () => (f.hit ? "found" : "active"), f.done ? "seen" : "idle")];
      range(mid, n).forEach((at, r) => {
        if (!f.ready.includes(at)) return;
        const y = 138 + r * 88, list = sorted(num, at), x0 = C - (list.length * 90 - 6) / 2;
        m.push(middle("tl" + at, y - 10, `završeci od cifre ${at + 1}`), ...list.map((e, i) => mark.cell(`t${at}_${i}`, x0 + i * 90, y, 84, 30, e.text, { size: 15, sub: show(e.v), state: f.fresh === at ? "active" : f.end == null ? "seen" : f.end !== at ? "dim" : e.v === f.need ? "found" : "compare" })));
      });
      return [...m, ...foundRow(f.out, 340, f.hit)];
    },
    article: [
      ["Ideja", `<p>Vraćanje unazad za svaki početak ponovo prolazi kroz sve završetke. A završetak ${code("+3-4")} uvek vredi −1, šta god da stoji ispred. Zato se svi završeci izračunaju jednom i urede po vrednosti. Pitanje „koji završeci dovode do cilja“ tada je ${concept("binarna-pretraga", "binarna pretraga")}, a ne nova pretraga. To je ${concept("susret-na-sredini", "susret na sredini")}.</p>`],
      ["Gde sme da se seče", `<p>Samo ispred plusa ili minusa. U ${code("1+2*3")} presek ispred puta ne valja: desni deo ${code("*3")} nema svoju vrednost, jer zavisi od dvojke. Zato početak uvek ima <b>ceo poslednji sabirak</b>, i kad taj sabirak pređe sredinu. Spisak završetaka postoji za svako mesto posle sredine, pa se uzme onaj koji počinje tačno iza njega.</p>`],
      ["Zašto je tačno", `<p>Svaki izraz ima tačno jedan sabirak koji se prvi završava na sredini ili iza nje. Sve do njegovog kraja je početak, a ostatak je završetak iz spiska. Podela je jedinstvena, pa se nijedan izraz ne izgubi i ne pojavi dvaput. Vrednost izraza je zbir te dve vrednosti, jer je između njih plus ili minus.</p>`],
      ["Zašto sredina nije na pola", `<p>Završetaka od k cifara ima 2 · 4<sup>k−1</sup>, ali svaki je samo jedan par u spisku. Početaka je više nego što izgleda, jer poslednji sabirak može da se proteže do kraja: oko 4<sup>n−k</sup> · 2<sup>k</sup>. Te dve količine su jednake za k = 2n/3. Za 10 cifara je to 2.730 završetaka i 8.128 pretraga, umesto 262.144 izraza.</p>`],
      ["Složenost", `<p>4<sup>2n/3</sup> je oko 2,52ⁿ. <b>Vreme, O(n · (2,52ⁿ + K))</b>: uređivanje i polovljenje dodaju činilac n, a pisanje odgovora n · K. <b>Dodatna memorija, O(2,52ⁿ)</b>: za 10 cifara 2.730 parova od po 16 bajtova, oko 44 KB, i spisak nađenih.</p>
        <p>K ume da bude veliko. Za deset nula i cilj 0 odgovara svaki od 3<sup>9</sup> = 19.683 izraza bez spajanja cifara. Tada najviše traje pisanje odgovora, i nijedno rešenje ga ne može izbeći.</p>`],
      ["Znaci kao jedan broj", `<p>Dok traje pretraga, izraz se čuva kao ${code("u32")}: ${concept("pakovanje-u-bite", "dva bita po cifri")} kažu koji je znak ispred nje. Početak i završetak imaju znakove na različitim mestima, pa se spajaju jednom operacijom ${code("|")}. Tekst se pravi tek na kraju.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("partition-point", "<code>partition_point</code>")} daje prvo mesto čija vrednost nije manja od tražene, a ${concept("take-while", "<code>take_while</code>")} od tog mesta uzima sve jednake.</li>
        <li>${concept("mem-take", "<code>mem::take</code>")} uzme spisak početaka za jedno mesto, pa u istoj petlji smeju da se dopisuju spiskovi za kasnija mesta.</li>
        <li>Parovi se porede prvo po vrednosti, pa ${code("sort_unstable")} ne traži nikakav ključ.</li>
        <li>Pri pisanju se na mesto znaka prvo upiše razmak ili znak, a dužina se poveća samo ako znak postoji. Tako nema grananja za svaku cifru.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 282, title: "Expression Add Operators", difficulty: "Teško", url: "https://leetcode.com/problems/expression-add-operators/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: umetanje znakova među cifre do zadatog zbira je zagonetka; račun izraza iz teksta je na kartici izraz-iz-teksta, a nabrajanje izbora na kartici sve-kombinacije",
      summary: "Umetni +, − i * između cifara, i vrati sve izraze koji imaju zadatu vrednost.",
      topics: ["Math", "Strings"],
      techniques: ["Backtracking", "Binary search", "Bit packing", "Brute force", "Meet in the middle"],
      structures: ["String", "Vec"],
      rust: ["Bit shifts", "i64::from", "mem::take", "partition_point", "str::find", "take_while", "truncate"],
    },
    input: {
      fields: [{ id: "num", label: "num", size: 8 }, { id: "target", label: "target", size: 8 }],
      presets: [
        { label: "Nula i prednost množenja", values: { num: "105", target: "5" } },
        { label: "LeetCode 1", values: { num: "123", target: "6" } },
        { label: "LeetCode 2", values: { num: "232", target: "8" } },
        { label: "Oduzimanje pre množenja", values: { num: "1234", target: "-23" } },
        { label: "Same nule", values: { num: "0000", target: "0" } },
        { label: "Nema rešenja", values: { num: "37", target: "5" } },
        { label: "Jedna cifra", values: { num: "7", target: "-7" } },
      ],
      parse(q) {
        const num = q.num.trim(), t = q.target.trim().replace("−", "-");
        if (!/^\d+$/.test(num)) throw new Error("num: samo cifre, bar jedna.");
        if (num.length > MAX_N) throw new Error(`num: za prikaz najviše ${MAX_N} cifre; rešenja rade do 10.`);
        if (!/^-?\d{1,5}$/.test(t)) throw new Error("target: ceo broj, za prikaz najviše 5 cifara.");
        return { num, target: Number(t) + 0 };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = rnd() < 0.3 ? 2 : 10, num = range(0, n).map(() => Math.floor(rnd() * top)).join("");
        const all = every(num), target = rnd() < 0.7 ? value(num, all[Math.floor(rnd() * all.length)]) + 0 : Math.floor(rnd() * 41) - 20;
        return { num, target: target === 0 ? 0 : target };
      },
      /** Nezavisno od scena: tekst se seče na + i −, a svaki deo na *. */
      valid({ num, target }, ans) {
        let all = [num[0]];
        for (const d of num.slice(1)) all = all.flatMap((t) => SIGNS.map((s) => t + s + d));
        const good = all.filter((t) => !/(^|\D)0\d/.test(t) && t.replaceAll("-", "+-").split("+").reduce((sum, part) => sum + part.replace("-", "-1*").split("*").reduce((a, b) => a * Number(b), 1), 0) === target);
        return [...ans].sort().join() === good.sort().join();
      },
    },
    scenes: [task, brute, back, meet],
    compare: {
      nLabel: "broj cifara", race: [4, 6, 8, 10],
      layouts: [["small", "mali cilj"], ["large", "bilo koji cilj"], ["zeros", "same nule"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. „Mali cilj“: slučajne cifre od 1 do 9 i cilj od −50 do 50. „Bilo koji cilj“: iste cifre, a cilj je slučajan broj od 32 bita, pa odgovora skoro nikad nema. „Same nule“: cilj 0, najviše mogućih odgovora. Oslobađanje odgovora se ne meri.",
      verdictTitle: "Izabrano: susret na sredini",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const s = at("small", 10), l = at("large", 10), kinds = { small: "mali cilj", large: "bilo koji cilj", zeros: "same nule" };
        const lost = Object.keys(kinds).flatMap((k) => {
          const rows = bench[k].filter((r) => r.meet_in_middle > Math.min(r.backtracking, r.brute_force) * 1.05);
          if (!rows.length) return [];
          const best = (r) => Math.min(r.backtracking, r.brute_force), w = rows.at(-1);
          return [`${kinds[k]}, n = ${rows.map((r) => r.n).join(", ")} (za ${w.n}: ${t(best(w))} prema ${t(w.meet_in_middle)})`];
        });
        return `<p>Najbolja složenost u najgorem slučaju. Za deset cifara i mali cilj traje ${t(s.meet_in_middle)}, a vraćanje unazad ${t(s.backtracking)}, dakle ${x(s.backtracking, s.meet_in_middle)} puta duže.</p>
        <ul><li><b>Zašto ne vraćanje unazad:</b> prolazi kroz sve izraze. Kraće je i jednostavnije, i za ograničenje od deset cifara sasvim dovoljno; na razgovoru za posao se obično očekuje baš ono.</li>
        <li><b>Zašto ne gruba sila:</b> svaki izraz piše i računa ispočetka. Za deset cifara traje ${t(s.brute_force)}, ${x(s.brute_force, s.backtracking)} puta duže od vraćanja unazad.</li>
        <li><b>Gde izabrano gubi od drugih na stranici:</b> ${lost.length ? `${lost.join("; ")}. Kod malo cifara se priprema spiskova ne isplati, a kod samih nula je posao skoro ceo u pisanju odgovora` : "nigde za više od 5 %"}.</li>
        <li><b>Gde gubi od rešenja kog nema na stranici:</b> vraćanje unazad sa odsecanjem je za bilo koji cilj i deset cifara trajalo ${t(l.bounded)}, a izabrano ${t(l.meet_in_middle)}. Za mali cilj je obrnuto: ${t(s.bounded)} prema ${t(s.meet_in_middle)}.</li></ul>`;
      },
      article: [
        ["Koliko se izraza zaista pogleda", `
          <table><thead><tr><th>rešenje</th><th>šta radi za 10 cifara bez nula</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>262.144 teksta, svaki napisan i pročitan</td></tr>
          <tr><td>vraćanje unazad</td><td>349.525 delimičnih izraza, po jedan mali korak za svaki</td></tr>
          <tr><td>susret na sredini</td><td>2.730 završetaka, i 8.128 pretraga u uređenim spiskovima</td></tr></tbody></table>`],
        ["Odsecanje: kada vredi", `
          <p>Granica iz drugog rešenja, (|L| + 1)(S + 1), izmerena je kao ${code("bounded")} u ${code("bench.json")}. Kad je cilj ogroman, skoro svaka grana otpadne posle prve ili druge cifre. Kad je cilj mali, on je nadohvat ruke skoro svakoj grani, pa se odseče malo, a provera se plaća svuda.</p>
          <p>Najgori slučaj zato ostaje 4ⁿ, i po njemu je izbor donet. U programu u kom su ciljevi uglavnom veliki trebalo bi uzeti odsecanje.</p>`],
        ["Zašto poslednji sabirak, a ne stek", `
          <p>Opšti kalkulator čuva stek brojeva i znakova. Ovde postoje samo dva nivoa prednosti i nema zagrada, pa stek nikad nema više od dva broja: završen zbir i sabirak koji još traje. Dovoljne su dve promenljive.</p>`],
        ["Šta kad bi postojalo deljenje", `
          <p>Celobrojno deljenje bi u drugom rešenju moglo da se doda isto kao množenje: ${code("last / x")}, uz zabranu nule. U izabranom bi se sabirak računao drugačije. On se sada gradi zdesna, što za množenje sme, a za deljenje ne: 100/10/5 je 2, a 100/(10/5) je 50.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Vraćanje unazad sa odsecanjem.</b> Varijanta drugog rešenja; opisana je i izmerena, ali nema svoju scenu.</li>
          <li><b>Mapa umesto uređenog spiska</b> završetaka. Skinula bi činilac n sa pretrage, ali traži heš i poseban spisak za svaku vrednost. Nije mereno.</li>
          <li><b>Podela po poslednjem plusu ili minusu</b>, kao u zadatku 241. Za svaki deo bi trebalo znati sve vrednosti i sve njihove tekstove, a to je više posla od samog nabrajanja.</li></ul>`],
      ],
    },
  });
})();
