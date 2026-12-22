// Fraction to Recurring Decimal: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 40, G = 6, DOT = 22;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const digitsWord = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const MAX_DIGITS = 12;

  // ---------- zajedničko ----------
  /** Deljenje na papiru: ostaci od kojih nastaju cifre, same cifre, i gde počinje period (−1 kad ga nema). */
  const longDiv = (num, den) => {
    const neg = num !== 0 && (num < 0) !== (den < 0), a = Math.abs(num), d = Math.abs(den);
    const int = Math.floor(a / d), rems = [], digits = [], first = new Map; let r = a % d, mu = -1;
    while (r !== 0) {
      if (first.has(r)) { mu = first.get(r); break; }
      first.set(r, rems.length); rems.push(r); digits.push(Math.floor((r * 10) / d)); r = (r * 10) % d;
    }
    return { neg, a, d, int, intText: (neg ? "-" : "") + int, rems, digits, mu, L: rems.length };
  };
  const answerOf = (D) => D.intText + (D.L ? "." + (D.mu < 0 ? D.digits.join("") : D.digits.slice(0, D.mu).join("") + "(" + D.digits.slice(D.mu).join("") + ")") : "");
  /** Nezavisna provera: zapis se pretvori nazad u razlomak (BigInt) i proveri da je najkraći. */
  const checkAnswer = (num, den, s) => {
    if (typeof s !== "string") return false;
    const m = /^(-?)(\d+)(?:\.(\d*)(?:\((\d+)\))?)?$/.exec(s); if (!m) return false;
    const [, sign, whole, lead = "", period = ""] = m;
    if (s.includes(".") && !lead && !period) return false;
    if (!period && lead.endsWith("0")) return false;
    if (period && (/^0+$/.test(period) || /^9+$/.test(period))) return false;
    if (period && lead && lead.at(-1) === period.at(-1)) return false;
    for (let q = 1; q < period.length; q++) if (period.length % q === 0 && period.slice(0, q).repeat(period.length / q) === period) return false;
    if ((sign === "-") !== (num !== 0 && (num < 0) !== (den < 0))) return false;
    if (whole.length > 1 && whole[0] === "0") return false;
    const p = BigInt(lead.length), q = BigInt(period.length), ten = 10n;
    // vrednost = (whole·10^p + lead) / 10^p + period / (10^p · (10^q − 1))
    const nine = period ? ten ** q - 1n : 1n;
    const top = (BigInt(whole) * ten ** p + BigInt(lead || "0")) * nine + (period ? BigInt(period) : 0n), bottom = ten ** p * nine;
    return top * BigInt(Math.abs(den)) === BigInt(Math.abs(num)) * bottom;
  };

  /** Raspored: ćelija celog dela, tačka, pa mesta za cifre posle zareza. */
  const geom = (D, extra = 1) => {
    const intW = Math.max(48, 11 * D.intText.length + 18), K = Math.max(1, D.L + extra);
    const total = intW + 6 + DOT + 6 + K * (S + G) - G, x0 = Math.max(70, (W - total) / 2);
    return { intW, x0, xs: (k) => x0 + intW + 6 + DOT + 6 + k * (S + G), mid: (k) => x0 + intW + 6 + DOT + 6 + k * (S + G) + S / 2 };
  };
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const note = (key, x, y, text, anchor = "end") => mark.text(key, x, y, text, { cls: "label", size: 14, anchor });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 17 })] : []);
  const REM_Y = 100;

  /**
   * Zajednički crtež: red ostataka iznad, red cifara ispod.
   * f.k cifara je ispisano; f.cur je tekući ostatak na mestu k; f.cmp, f.hit su stanja ostataka.
   */
  const drawBase = (f, D, o = {}) => {
    const g = geom(D), digY = o.digY ?? 176, rems = o.rems ?? D.rems, m = [];
    const k = f.k ?? 0;
    if (k > 0 || f.cur != null) m.push(note("lr", g.x0 + g.intW + DOT, REM_Y + S / 2 + 5, o.remLabel ?? "ostatak"));
    for (let j = 0; j < k; j++) m.push(mark.cell("r" + j, g.xs(j), REM_Y, S, S, rems[j], { sub: j, size: rems[j] >= 1000 ? 12 : 15, state: f.hit === j ? "found" : f.cmp?.includes(j) ? "compare" : f.done && D.mu >= 0 && j >= D.mu ? "seen" : "seen" }));
    if (f.cur != null) m.push(mark.cell("r" + k, g.xs(k), REM_Y, S, S, f.cur, { sub: k, size: f.cur >= 1000 ? 12 : 15, state: f.hit != null ? "found" : f.zero ? "dim" : "active" }));
    if (f.hit != null && f.cur != null) m.push(mark.arc("same", g.mid(f.hit), g.mid(k), REM_Y - 6, { state: "found" }));
    if (f.int) m.push(mark.cell("int", g.x0, digY, g.intW, S, D.intText, { size: 15, state: f.k || f.dot ? "seen" : "active" }));
    if (f.dot || k > 0) m.push(mark.cell("dot", g.x0 + g.intW + 6, digY, DOT, S, ".", { size: 15, state: "seen" }));
    const shown = f.digits ?? k;
    for (let j = 0; j < shown; j++) {
      const inPer = f.period && j >= f.period[0];
      m.push(mark.cell("d" + j, g.xs(j), digY, S, S, D.digits[j], { size: 17, state: j === f.newDigit ? "active" : inPer ? "found" : f.dimLead && f.period && j < f.period[0] ? "dim" : "idle" }));
    }
    if (f.period) {
      const [a, b] = f.period, y = digY + S + 10;
      m.push(mark.link("per", g.xs(a), y, g.xs(b - 1) + S, y, { state: "found" }), note("perl", (g.xs(a) + g.xs(b - 1) + S) / 2, y + 18, "period", "middle"));
    }
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 290,
    lead: "Razlomak treba zapisati decimalno. Ako se cifre posle zareza beskonačno ponavljaju, deo koji se ponavlja ide u zagrade.",
    frames({ num, den }) {
      const D = longDiv(num, den), ans = answerOf(D), f = [];
      f.push({ int: true, k: 0, text: `${num} / ${den}`, say: `Deli se ${num} sa ${den}. ${D.neg ? "Tačno jedan broj je negativan, pa je rezultat negativan." : num === 0 ? "Brojilac je nula, pa je rezultat nula, bez znaka minus." : num < 0 ? "Oba broja su negativna, pa je rezultat pozitivan." : "Oba broja su pozitivna."} Ceo deo je ${D.int}${D.neg ? ", a ispred njega ide minus" : ""}.` });
      if (!D.L) { f.push({ int: true, k: 0, done: true, answer: ans, text: ans, say: `Deljenje je bez ostatka, pa nema ni zareza: odgovor je ${code(ans)}.` }); return f; }
      f.push({ int: true, k: D.L, digits: D.L, say: `Posle zareza se deli dalje: ostatak se pomnoži sa 10 i ponovo deli. ${D.mu < 0 ? `Posle ${digitsWord(D.L)} ostatak postane nula, i zapis je konačan.` : `Posle ${digitsWord(D.L)} se pojavi ostatak koji je već viđen.`}` });
      const rep = D.digits.findIndex((x, i) => D.digits.indexOf(x) < i);
      if (rep >= 0) f.push({ int: true, k: D.L, digits: D.L, cmp: [D.digits.indexOf(D.digits[rep]), rep], say: `Zamka: cifra ${D.digits[rep]} se javlja i na mestu ${D.digits.indexOf(D.digits[rep])} i na mestu ${rep}, ali to nije početak ponavljanja. Ponavlja se tek kad se ponovi <b>ostatak</b>, jer samo ostatak određuje sve dalje cifre.` });
      if (D.mu >= 0) f.push({ int: true, k: D.L, cur: D.rems[D.mu], hit: D.mu, digits: D.L, period: [D.mu, D.L], say: `Ostatak ${D.rems[D.mu]} je već bio na mestu ${D.mu}. Odatle se sve ponavlja: cifre ${D.mu} do ${D.L - 1} idu ukrug zauvek.${D.mu ? ` Prvih ${digitsWord(D.mu)} se ne ponavlja.` : ""}` });
      f.push({ int: true, k: D.L, digits: D.L, period: D.mu >= 0 ? [D.mu, D.L] : null, done: true, answer: ans, text: ans, say: `Odgovor je ${code(ans)}.${D.mu >= 0 ? " Zagrade obuhvataju tačno jedan krug cifara." : ""}` });
      return f;
    },
    draw(f, inp) { const D = longDiv(inp.num, inp.den); return [counter(`${inp.num} / ${inp.den}`), ...drawBase(f, D), ...formula(276, f.text)]; },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dati su brojilac i imenilac. Treba vratiti tekst sa decimalnim zapisom razlomka. Kad je zapis beskonačan, ponavljajući deo ide u zagrade: 1/3 je <code>0.(3)</code>, 1/6 je <code>0.1(6)</code>, a 4/333 je <code>0.(012)</code>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojilac i imenilac su od −2³¹ do 2³¹ − 1</b>, a imenilac nije nula.</li>
        <li><b>Odgovor je kraći od 10.000 znakova.</b> Bez ovoga bi 1/(2³¹ − 1) imalo period od oko 195 miliona cifara.</li>
        <li>Ako ima više ispravnih zapisa, prihvata se bilo koji; ovde se uvek pravi najkraći, sa periodom što ranije.</li></ul>`],
      ["Zašto se zapis uvek ponavlja ili završava", `
        <p>Svaka cifra posle zareza nastaje iz ostatka, a ostatak je uvek manji od imenioca. Ako je imenilac d, različitih ostataka ima najviše d − 1. Posle najviše d − 1 koraka ili se ostatak ponovi, ili postane nula. To je <a href="../../concepts/golubiji-princip.html">golubiji princip</a>: više koraka nego mogućih ostataka znači ponavljanje.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Prelivanje.</b> −2³¹ / −1 je 2³¹, što ne staje u <code>i32</code>. Isto i <code>abs(-2³¹)</code>.</li>
        <li><b>Znak „−0“.</b> 0 / −5 je <code>0</code>, bez minusa.</li>
        <li><b>Ponavljanje cifre umesto ostatka.</b> Ista cifra ne znači isti nastavak.</li>
        <li><b>Period ne mora da počne odmah posle zareza:</b> 1/6 = 0.1(6).</li></ul>`],
      ["Veza sa zadatkom 29", `
        <p>U zadatku <a href="../leetcode_0029_divide_integers/index.html">Divide Two Integers</a> se računa samo ceo deo, bez operatora deljenja. Ovde je deljenje dozvoljeno, a posao je u delu posle zareza.</p>`],
    ],
  };

  // ---------- 1. spisak ostataka ----------
  const linear = {
    id: "spisak", tab: "1. Spisak ostataka", name: "Spisak ostataka", file: "linear_search", title: "Za svaki novi ostatak pregledaj sve stare", height: 290,
    time: "O(L²)", space: "O(L)",
    lead: "Deli se kao na papiru, a ostaci se pišu u spisak. Pre svake nove cifre se ceo spisak pregleda: ako je ostatak već tu, odatle počinje period.",
    pro: "Najprostiji zapis, i za kratke periode brz", con: "Svaki korak pregleda sve prethodne ostatke",
    why: [["Prednost", "Direktno prati ideju: period počinje tamo gde se ostatak ponovi."], ["Mana", "Za period od 9.000 cifara oko 40 miliona poređenja."]],
    frames({ num, den }) {
      const D = longDiv(num, den), f = [], ans = answerOf(D); let cmp = 0;
      f.push({ int: true, k: 0, cmp: [], cmpN: 0, text: `${D.a} / ${D.d} = ${D.int}`, hl: ["out += &(num / den).to_string();"], say: `Znak se odredi posebno${D.neg ? ` (ovde je minus)` : ""}, a deli se apsolutnim vrednostima, u ${code("u64")}. Ceo deo je ${D.int}.` });
      if (!D.L) { f.push({ int: true, k: 0, cmpN: 0, done: true, answer: ans, text: ans, hl: [], say: `Ostatak je nula, pa se odmah vraća ${code(ans)}.` }); return f; }
      for (let k = 0; k <= D.L; k++) {
        const r = k < D.L ? D.rems[k] : D.mu >= 0 ? D.rems[D.mu] : 0;
        if (k === D.L && D.mu < 0) { f.push({ int: true, k, cur: 0, zero: true, cmpN: cmp, done: true, answer: ans, text: ans, hl: ["while rem != 0 {"], say: `Ostatak je nula: deljenje je završeno bez ponavljanja. Odgovor je ${code(ans)}, posle ${cmp} poređenja.` }); break; }
        const look = D.mu >= 0 && k === D.L ? D.mu + 1 : k; cmp += look;
        if (k === D.L) {
          f.push({ int: true, k, cur: r, cmp: Array.from({ length: D.mu }, (_, j) => j), hit: D.mu, cmpN: cmp, hl: ["if let Some(k) = seen.iter().position(|&r| r == rem) {"], say: `Ostatak ${r} je u spisku, na mestu ${D.mu}. Pregled je stao posle ${D.mu + 1} ${plural(D.mu + 1, "poređenja", "poređenja", "poređenja")}. Isti ostatak znači iste cifre odatle nadalje.` });
          f.push({ int: true, k, digits: D.L, period: [D.mu, D.L], cmpN: cmp, done: true, answer: ans, text: ans, hl: ["out.insert(start + k, '(');"], say: `${code("(")} se umeće ispred cifre ${D.mu}, a ${code(")")} ide na kraj. Odgovor je ${code(ans)}. Ukupno ${cmp} poređenja ostataka.` });
          break;
        }
        const q = D.digits[k], next = k + 1 < D.L ? D.rems[k + 1] : D.mu >= 0 ? D.rems[D.mu] : 0;
        f.push({ int: true, k: k + 1, newDigit: k, cmp: Array.from({ length: k }, (_, j) => j), cmpN: cmp, text: `${r} · 10 = ${q} · ${D.d} + ${next}`, hl: ["out.push(char::from(b'0' + (rem / den) as u8));"], say: k === 0 ? `Ostatak ${r} je prvi, pa spisak nema šta da pregleda. Upiše se, pa se kao na papiru „spusti nula“: ${r} · 10 = ${r * 10}, što je ${q} puta ${D.d} i ostatak ${next}. Cifra je ${q}.` : `Ostatak ${r} se poredi sa ${k === 1 ? "jednim starim" : k === 2 ? "oba stara" : `svih ${k} starih`} i nije među njima. Upiše se, a cifra je ${q}; novi ostatak je ${next}.` });
      }
      return f;
    },
    draw(f, inp) { const D = longDiv(inp.num, inp.den); return [counter(`poređenja: ${f.cmpN}`), ...drawBase(f, D, { remLabel: "seen" }), ...formula(276, f.text)]; },
    article: [
      ["Ideja", `
        <p>Ovo je <a href="../../concepts/deljenje-na-papiru.html">deljenje na papiru</a>: ostatak se pomnoži sa 10, celobrojni količnik je sledeća cifra, a novi ostatak ide dalje. Sledeći ostatak zavisi <b>samo</b> od prethodnog, pa čim se jedan ponovi, ponavlja se i sve posle njega.</p>`],
      ["Zašto se pamti mesto", `
        <p>Nije dovoljno znati da se ostatak ponovio, nego i <b>gde</b> se prvi put pojavio: tamo ide otvorena zagrada. U spisku je mesto ostatka isto što i redni broj njegove cifre posle zareza, pa ga daje <code>position</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(L²)</b>, gde je L broj cifara posle zareza. Korak k pregleda k ostataka. Za 1/9.967, sa periodom od 9.966 cifara, to je oko 50 miliona poređenja.</p>
        <p><b>Memorija, O(L).</b> Jedan <code>u64</code> po cifri.</p>`],
      ["Kada je ipak dobro", `
        <p>Kad je period kratak, spisak ima samo nekoliko brojeva, a pregled nekoliko uzastopnih mesta u memoriji je jeftiniji od heširanja. U merenju je za imenioce do 100 brži od HashMap rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>i64::from</code> pa <a href="../../concepts/unsigned-abs.html"><code>unsigned_abs</code></a>: apsolutna vrednost od −2³¹ ne staje u <code>i32</code>, a u <code>u64</code> staje bez provere.</li>
        <li><code>out.insert(start + k, '(')</code> pomera ostatak teksta za jedno mesto. To se radi jednom, na kraju.</li>
        <li><a href="../../concepts/char-from.html"><code>char::from(b'0' + cifra)</code></a> pravi znak cifre bez <code>format!</code>.</li></ul>`],
    ],
  };

  // ---------- 2. HashMap ----------
  const hash = {
    id: "hash", tab: "2. HashMap", name: "HashMap ostatak → mesto", file: "hash_map", title: "Mapa kaže gde je ostatak već viđen", height: 290,
    time: "O(L)", space: "O(L)",
    lead: "Isto deljenje, ali se ostaci pamte u HashMap zajedno sa mestom svoje cifre u tekstu. Ponovljen ostatak se nađe jednim traženjem.",
    pro: "Uobičajeno rešenje; linearno vreme", con: "Heš i zapis u mapi za svaku cifru",
    why: [["Prednost", "O(L) bez ikakvog znanja o brojevima, samo iz ideje „isti ostatak, isti nastavak“."], ["Mana", "Mapa košta više od samog deljenja; sporije od rešenja bez pamćenja."]],
    frames({ num, den }) {
      const D = longDiv(num, den), f = [], ans = answerOf(D), base = D.intText.length + 1;
      f.push({ int: true, k: 0, ins: 0, text: `${D.a} / ${D.d} = ${D.int}`, hl: ["out += &(num / den).to_string();"], say: `Ceo deo je ${D.int}${D.neg ? ", sa minusom ispred" : ""}. Posle zareza se cifre pišu u ${code("out")}, a za svaki ostatak se pamti dužina teksta u tom trenutku: to je mesto njegove cifre.` });
      if (!D.L) { f.push({ int: true, k: 0, ins: 0, done: true, answer: ans, text: ans, say: `Ostatak je nula, pa se odmah vraća ${code(ans)}.` }); return f; }
      for (let k = 0; k < D.L; k++) {
        const r = D.rems[k], q = D.digits[k], next = k + 1 < D.L ? D.rems[k + 1] : D.mu >= 0 ? D.rems[D.mu] : 0;
        f.push({ int: true, k: k + 1, newDigit: k, ins: k + 1, text: `${r} · 10 = ${q} · ${D.d} + ${next}`, hl: ["if let Some(at) = place.insert(rem, out.len()) {"], say: k === 0 ? `${code(`insert(${r}, ${base})`)}: ostatka ${r} nema u mapi, pa ${code("insert")} vraća ${code("None")} i upiše ga uz mesto ${base}. Jedan poziv i proverava i upisuje. Cifra je ${q}.` : `Ostatak ${r} je nov: upisan uz mesto ${base + k}. Cifra ${q}, sledeći ostatak ${next}.` });
      }
      if (D.mu < 0) { f.push({ int: true, k: D.L, cur: 0, zero: true, ins: D.L, done: true, answer: ans, text: ans, hl: ["while rem != 0 {"], say: `Ostatak je nula, petlja staje. Zapis je konačan: ${code(ans)}.` }); return f; }
      f.push({ int: true, k: D.L, cur: D.rems[D.mu], hit: D.mu, ins: D.L, hl: ["if let Some(at) = place.insert(rem, out.len()) {"], say: `Ostatak ${D.rems[D.mu]} je već u mapi: ${code("insert")} vraća ${code(`Some(${base + D.mu})`)}, staro mesto. Ne pregleda se ništa, nego se mesto odmah zna.` });
      f.push({ int: true, k: D.L, digits: D.L, period: [D.mu, D.L], ins: D.L, done: true, answer: ans, text: ans, hl: ["out.insert(at, '(');"], say: `Zagrada se umeće na mesto ${base + D.mu} u tekstu, a zatvorena na kraj: ${code(ans)}. U mapi je bilo ${D.L} ${plural(D.L, "zapis", "zapisa", "zapisa")}.` });
      return f;
    },
    draw(f, inp) { const D = longDiv(inp.num, inp.den); return [counter(`zapisa u mapi: ${f.ins}`), ...drawBase(f, D, { remLabel: "place" }), ...formula(276, f.text)]; },
    article: [
      ["Ideja", `
        <p>Spisak iz prethodnog rešenja se zameni <a href="../../concepts/hes-tabela.html">heš tabelom</a>: ključ je ostatak, a vrednost je mesto njegove cifre u tekstu. Pitanje „da li je ostatak već viđen i gde“ postaje jedno traženje.</p>`],
      ["Jedan poziv umesto dva", `
        <p><code>HashMap::insert</code> vraća staru vrednost ako je ključ postojao. Zato isti poziv i proverava i upisuje. Kad ostatak postoji, upis novog mesta nije štetan: odmah se izlazi iz funkcije.</p>`],
      ["Zašto se pamti mesto u tekstu", `
        <p>Pamti se <code>out.len()</code>, a ne redni broj cifre. Tako se zagrada umeće direktno, bez računanja koliko znakova zauzimaju znak, ceo deo i zarez.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(L)</b> u proseku: po jedno deljenje, jedan heš i jedan upis po cifri.</p>
        <p><b>Memorija, O(L).</b> Za period od 9.966 cifara skoro 10.000 zapisa, oko 300 KB sa praznim mestima tabele.</p>`],
      ["Gde gubi", `
        <p>SipHash i upis u tabelu koštaju više od samog deljenja. U merenju je ovo rešenje sporije i od Flojdovog, koje računa tri puta više ostataka, ali ništa ne pamti.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>if let Some(at) = place.insert(...)</code> razlikuje nov ključ (<code>None</code>) od postojećeg.</li>
        <li><code>out.insert(at, '(')</code> je <code>String::insert</code>, a ne mapa. Isto ime, druga stvar.</li></ul>`],
    ],
  };

  // ---------- 3. Flojd ----------
  const floydScene = {
    id: "flojd", tab: "3. Flojd", name: "Spori i brzi pokazivač", file: "floyd", title: "Krug u nizu ostataka, bez pamćenja", height: 340,
    time: "O(L)", space: "O(1)",
    lead: "Niz ostataka je lanac: svaki određuje sledeći. Spori i brzi pokazivač nađu početak kruga, a cifre se ispišu tek kad se zna gde idu zagrade.",
    pro: "Ništa se ne pamti", con: "Ostaci se računaju tri puta",
    why: [["Prednost", "O(1) dodatne memorije, i opšta tehnika za svaki lanac sledbenika."], ["Mana", "Oko tri puta više deljenja od potrebnog."]],
    frames({ num, den }) {
      const D = longDiv(num, den), f = [], ans = answerOf(D);
      f.push({ int: true, k: 0, ph: 0, text: `${D.a} / ${D.d} = ${D.int}`, hl: ["out += &(num / den).to_string();"], say: `Ceo deo je ${D.int}. Ostaci posle zareza čine lanac: ${code("next(r) = r · 10 % den")}. Nula prelazi u nulu, pa i konačan zapis završava „krugom“ od jednog člana.` });
      if (!D.L) { f.push({ int: true, k: 0, ph: 0, done: true, answer: ans, text: ans, say: `Ostatak je nula, pa se odmah vraća ${code(ans)}.` }); return f; }
      const term = D.mu < 0, cells = term ? D.L + 1 : D.L, mu = term ? D.L : D.mu, lam = term ? 1 : D.L - D.mu;
      const slot = (i) => (i < mu ? i : mu + ((i - mu) % lam)), val = (i) => (term && slot(i) === D.L ? 0 : D.rems[slot(i)]);
      let s = 1, fa = 2, steps = 0, seenTo = 2;
      f.push({ ph: 1, s, fa, seenTo, cells, int: true, steps, text: `slow = ${val(s)}, fast = ${val(fa)}`, hl: ["let (mut slow, mut fast) = (next(first), next(next(first)));"], say: `Spori kreće jedan korak od prvog ostatka, brzi dva. Ostaci se ne pamte; na sceni su samo da bi se videlo gde su pokazivači.` });
      while (val(s) !== val(fa)) { s++; fa += 2; steps++; seenTo = Math.max(seenTo, fa); f.push({ ph: 1, s, fa, seenTo, cells, int: true, steps, text: `slow = ${val(s)}, fast = ${val(fa)}`, hl: ["fast = next(next(fast));"], say: val(s) === val(fa) ? `Sreli su se, na ostatku ${val(s)}. Brzi je u krugu sustigao sporog; to se mora desiti, jer mu se razmak u krugu smanjuje za jedan po koraku.` : `Spori je na ${val(s)}, brzi na ${val(fa)}. Još se nisu sreli.` }); }
      let e = 0, lead = 0;
      f.push({ ph: 2, s, e, cells, seenTo, int: true, lead, text: `entry = ${val(e)}, slow = ${val(s)}`, hl: ["let mut entry = first;"], say: `Drugi deo: jedan pokazivač kreće od prvog ostatka, a spori ostaje gde su se sreli. Oba idu po jedan korak. Sreću se baš na početku kruga.` });
      while (val(e) !== val(s)) { e++; s++; lead++; f.push({ ph: 2, s, e, cells, seenTo, int: true, lead, text: `entry = ${val(e)}, slow = ${val(s)}`, hl: ["lead += 1;"], say: val(e) === val(s) ? `Sreli su se na ostatku ${val(e)}, posle ${lead} ${plural(lead, "koraka", "koraka", "koraka")}. Pre perioda je ${digitsWord(lead)}${term ? ", a pošto je ostatak nula, perioda nema" : ""}.` : `Još nisu isti: ${val(e)} i ${val(s)}.` }); }
      if (lead) f.push({ ph: 3, int: true, k: lead, cells, seenTo, digits: lead, lead, period: null, text: `${digitsWord(lead)} pre perioda`, hl: ["for _ in 0..lead {"], say: `Treći deo: deljenje ispočetka. Prvih ${digitsWord(lead)} se ispiše bez zagrada.` });
      if (term) { f.push({ ph: 3, int: true, k: D.L, cells, seenTo, digits: D.L, lead, done: true, answer: ans, text: ans, hl: ["return out; // krug je nula: zapis je konačan"], say: `Ostatak je sada nula, pa je zapis konačan: ${code(ans)}.` }); return f; }
      f.push({ ph: 3, int: true, k: D.L, cells, seenTo, digits: D.L, lead, period: [D.mu, D.L], hl: ["if rem == entry {"], say: `Posle ${code("(")} se ispisuju cifre dok se ostatak ne vrati na ${D.rems[D.mu]}, početak kruga. Tako je izašlo ${digitsWord(D.L - D.mu)} perioda.` });
      f.push({ ph: 3, int: true, k: D.L, cells, seenTo, digits: D.L, lead, period: [D.mu, D.L], done: true, answer: ans, text: ans, hl: ["out.push(')');"], say: `Zatvorena zagrada, i odgovor je ${code(ans)}. Svaki ostatak je izračunat oko tri puta, a nijedan nije zapamćen.` });
      return f;
    },
    draw(f, inp) {
      const D = longDiv(inp.num, inp.den), term = D.mu < 0, g = geom(D), m = [];
      const mu = term ? D.L : D.mu, lam = term ? 1 : D.L - D.mu, slot = (i) => (i < mu ? i : mu + ((i - mu) % lam));
      const allRems = term ? [...D.rems, 0] : D.rems;
      m.push(counter(f.ph === 1 ? `korak: ${f.steps}` : f.ph === 2 ? `lead: ${f.lead}` : f.ph === 3 ? `lead: ${f.lead}` : `${inp.num} / ${inp.den}`));
      if (f.ph) {
        m.push(note("lr", g.x0 + g.intW + DOT, REM_Y + S / 2 + 5, "ostaci"));
        const vis = f.ph === 1 ? Math.min(allRems.length, f.seenTo + 1) : allRems.length;
        for (let j = 0; j < vis; j++) m.push(mark.cell("r" + j, g.xs(j), REM_Y, S, S, allRems[j], { sub: j, size: allRems[j] >= 1000 ? 12 : 15, state: f.ph === 3 ? (f.period && j >= D.mu ? "found" : "dim") : j === slot(f.s ?? -1) && (f.ph === 1 ? slot(f.fa) === j : slot(f.e) === j) ? "found" : j === slot(f.s ?? -1) || (f.ph === 1 && j === slot(f.fa)) || (f.ph === 2 && j === slot(f.e)) ? "active" : "seen" }));
        if (!term && vis === allRems.length) m.push(mark.arc("loop", g.mid(D.L - 1), g.mid(D.mu), REM_Y - 6, { state: f.ph === 3 ? "found" : "dim" }));
        if (f.ph === 1) m.push(mark.pointer("ps", g.mid(slot(f.s)), 162, "slow"), mark.pointer("pf", g.mid(slot(f.fa)), 196, "fast", { state: "compare" }));
        if (f.ph === 2) m.push(mark.pointer("ps", g.mid(slot(f.s)), 162, "slow"), mark.pointer("pe", g.mid(slot(f.e)), 196, "entry", { state: "found" }));
      }
      const digF = { ...f, k: f.ph === 3 ? f.k : 0, dot: f.ph > 0, cur: null, hit: null };
      m.push(...drawBase(digF, D, { digY: 226 }).filter((x) => !String(x.key).startsWith("r") && x.key !== "lr"));
      return [...m, ...formula(328, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ostaci čine lanac u kom svaki član određuje sledeći: <code>r → r · 10 % den</code>. Lanac sa konačno mnogo vrednosti mora da uđe u krug, a početak kruga je baš početak perioda. To je isto pitanje kao u zadatku <a href="../leetcode_0142_linked_list_cycle_2/index.html">Linked List Cycle II</a>, i rešava se istom tehnikom: <a href="../../concepts/spori-i-brzi-pokazivac.html">spori i brzi pokazivač</a>.</p>`],
      ["Zašto se sreću na početku kruga", `
        <p>Neka je μ broj ostataka pre kruga, a λ dužina kruga. Kad se pokazivači sretnu, brzi je prešao duplo više koraka od sporog, pa je razlika, broj koraka sporog, deljiva sa λ. Pokazivač koji krene od početka posle μ koraka stiže na početak kruga, a spori posle još μ koraka takođe: on je već umnožak λ u krugu. Sreću se dakle tačno posle μ koraka.</p>`],
      ["Konačan zapis", `
        <p>Kad deljenje stigne do nule, lanac ostaje u nuli zauvek: <code>0 · 10 % den = 0</code>. Za Flojda je to krug dužine 1, i postupak ne treba poseban slučaj. Na kraju se samo proveri da li je početak kruga nula.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(L).</b> Brzi napravi do 2(μ + λ) koraka, a sledi još μ koraka traženja početka i μ + λ koraka ispisa. Ukupno oko 3L do 4L deljenja, prema L kod HashMap.</p>
        <p><b>Memorija, O(1)</b> pored teksta odgovora.</p>`],
      ["Zašto je ipak brže od HashMap", `
        <p>Deljenje <code>u64</code> je skupo, ali heširanje i upis u tabelu su skuplji. U merenju je Flojd dva do tri puta brži od HashMap rešenja, iako deli tri puta više.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>next</code> je zatvorenje koje pozajmljuje <code>den</code>. <code>digit</code> menja ostatak i tekst kroz <code>&amp;mut</code> parametre, pa ne mora da ih pozajmljuje samo.</li>
        <li><code>loop</code> sa proverom na kraju: telo mora da se izvrši bar jednom, jer je početni ostatak baš <code>entry</code>.</li></ul>`],
    ],
  };

  // ---------- 4. teorija brojeva ----------
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const theory = {
    id: "teorija", tab: "4. Dvojke i petice", name: "Dvojke i petice u imeniocu", file: "number_theory", best: true, technique: ["Long division", "Greatest common divisor"], title: "Imenilac kaže gde počinje period", height: 300,
    time: "O(L)", space: "O(1)",
    lead: "Posle skraćivanja, broj cifara pre perioda je veći od izložilaca dvojke i petice u imeniocu. Posle tih cifara se ispisuje dok se ostatak ne vrati.",
    pro: "Svaka cifra se računa tačno jednom, bez pamćenja", con: "Traži dokaz iz teorije brojeva",
    why: [["Zašto je izabrano", "Ista složenost kao HashMap, O(1) memorije, i najbrže u svakom merenju."], ["Ključ", "Početak perioda se izračuna iz imenioca, umesto da se traži."]],
    frames({ num, den }) {
      const D = longDiv(num, den), f = [], ans = answerOf(D);
      f.push({ int: true, k: 0, text: `${D.a} / ${D.d} = ${D.int}`, hl: ["out += &(num / den).to_string();"], say: `Ceo deo je ${D.int}${D.neg ? ", sa minusom" : ""}. Ostatak je ${D.a % D.d}.` });
      if (!D.L) { f.push({ int: true, k: 0, done: true, answer: ans, text: ans, say: `Ostatak je nula, pa se odmah vraća ${code(ans)}.` }); return f; }
      const r0 = D.a % D.d, g = gcd(r0, D.d), d2 = D.d / g; let tw = 0, fv = 0, rest = d2; while (rest % 2 === 0) { rest /= 2; tw++; } while (rest % 5 === 0) { rest /= 5; fv++; }
      const lead = Math.max(tw, fv), R = D.rems.map((r) => r / g);
      const fac = `${d2} = 2^${tw} · 5^${fv} · ${rest}`;
      f.push({ int: true, k: 0, dot: true, text: g > 1 ? `${r0}/${D.d} = ${r0 / g}/${d2}` : `nzd(${r0}, ${D.d}) = 1`, hl: ["let g = gcd(rem, den);"], say: g > 1 ? `Ostatak ${r0} i imenilac ${D.d} imaju zajednički delilac ${g}. Skraćen razlomak ${r0 / g}/${d2} ima iste cifre posle zareza, a ostaci su ${g} puta manji.` : `Ostatak ${r0} i imenilac ${D.d} nemaju zajednički delilac, pa je razlomak već skraćen.` });
      f.push({ int: true, k: 0, dot: true, text: fac, hl: ["let lead = twos.max(fives);"], say: `Imenilac se rastavi: ${fac}. Svako množenje sa 10 skida po jednu dvojku i jednu peticu, pa posle ${lead} ${plural(lead, "množenja", "množenja", "množenja")} ne ostaje nijedna. Zato je pre perioda tačno ${digitsWord(lead)}.${rest === 1 ? " Ostalo je 1, pa perioda nema: zapis je konačan." : ` Ostalo je ${rest}, uzajamno prosto sa 10, i to daje čist period.`}` });
      for (let k = 0; k < lead; k++) f.push({ int: true, k: k + 1, newDigit: k, text: `${R[k]} · 10 = ${D.digits[k]} · ${d2} + ${k + 1 < D.L ? R[k + 1] : 0}`, hl: ["for _ in 0..lead {"], say: `Cifra ${k + 1} od ${lead} pre perioda: ${D.digits[k]}.` });
      if (rest === 1) { f.push({ int: true, k: D.L, cur: 0, zero: true, done: true, answer: ans, text: ans, hl: ["if rest == 1 {"], say: `Imenilac je bio samo od dvojki i petica, pa je ostatak sada nula. Odgovor je ${code(ans)}.` }); return f; }
      f.push({ int: true, k: lead, cur: R[lead], text: `entry = ${R[lead]}`, hl: ["let entry = rem;"], say: `Ostatak ${R[lead]} je sigurno u krugu. Zapamti se samo on, jedan broj, i cifre se ispisuju dok se ne vrati.` });
      for (let k = lead; k < D.L; k++) {
        const nx = k + 1 < D.L ? R[k + 1] : R[D.mu], last = k === D.L - 1;
        f.push({ int: true, k: k + 1, newDigit: k, cur: last ? nx : null, hit: last ? D.mu : null, period: last ? [D.mu, D.L] : null, text: `${R[k]} · 10 = ${D.digits[k]} · ${d2} + ${nx}`, hl: [last ? "if rem == entry {" : "out.push(char::from(b'0' + (*rem / den) as u8));"], say: last ? `Novi ostatak je ${nx}, isti kao ${code("entry")}. Krug je obiđen: period ima ${digitsWord(D.L - D.mu)}.` : `Cifra ${D.digits[k]}, novi ostatak ${nx}. Nije ${R[lead]}, pa se nastavlja.` });
      }
      f.push({ int: true, k: D.L, digits: D.L, period: [D.mu, D.L], done: true, answer: ans, text: ans, hl: ["out.push(')');"], say: `Odgovor je ${code(ans)}. Svaka cifra je izračunata tačno jednom, a zapamćen je samo jedan ostatak.` });
      return f;
    },
    draw(f, inp) {
      const D = longDiv(inp.num, inp.den), r0 = D.a % D.d, g = r0 ? gcd(r0, D.d) : 1;
      return [counter(`${inp.num} / ${inp.den}`), ...drawBase(f, D, { rems: D.rems.map((r) => r / g), remLabel: g > 1 ? `ostatak / ${g}` : "ostatak" }), ...formula(286, f.text)];
    },
    article: [
      ["Ideja", `
        <p>HashMap i Flojd <b>traže</b> gde počinje period. A to može da se izračuna iz imenioca. Za skraćen razlomak a/d, gde je d = 2<sup>α</sup> · 5<sup>β</sup> · m i m nije deljivo ni sa 2 ni sa 5, pre perioda je tačno max(α, β) cifara, a ako je m = 1, zapis je konačan.</p>`],
      ["Zašto je tačno", `
        <p>Množenje sa 10<sup>t</sup>, za t = max(α, β), skida sve dvojke i petice iz imenioca: 10<sup>t</sup> · a/d = celo + b/m. Razlomak b/m, sa m uzajamno prostim sa 10, ima <b>čist</b> period: postoji p tako da je 10<sup>p</sup> ≡ 1 (mod m), pa se ostatak b vraća posle tačno p koraka, bez repa. Kraće t ne može: tada bi u imeniocu ostala dvojka ili petica, a takav razlomak nije čisto periodičan.</p>`],
      ["Zašto skraćivanje", `
        <p>Bez skraćivanja bi 3/6 izgledalo kao da ima trojku u imeniocu i period, a 3/6 = 0,5. <a href="../../concepts/najveci-zajednicki-delilac.html">NZD</a> se računa jednom, Euklidovim algoritmom, u najviše 45 koraka za brojeve do 2³¹.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(L).</b> Tačno jedno deljenje po cifri, plus NZD i rastavljanje, koji su zanemarljivi.</p>
        <p><b>Memorija, O(1)</b> pored teksta: pamti se samo ostatak na ulazu u krug.</p>`],
      ["Odnos prema Flojdu", `
        <p>Flojd ne zna ništa o deljenju, i krug nalazi u svakom lancu. Ovde je krug „poznat unapred“, pa prva dva Flojdova dela otpadaju, a ostaje samo treći: ispis. Zato je za duge periode oko 2,5 puta brže; za male imenioce, gde je ispisa malo, razlika je manja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/trailing-zeros-i-count-ones.html"><code>trailing_zeros</code></a> daje izložilac dvojke jednom instrukcijom.</li>
        <li><code>gcd</code> je ugnežđena funkcija, pa rešenje može cele da se kopira u LeetCode.</li>
        <li><code>(a, b) = (b, a % b)</code> je dodela u par, bez pomoćne promenljive.</li></ul>`],
    ],
  };

  LC.start({
    number: 166, title: "Fraction to Recurring Decimal", difficulty: "Srednje", url: "https://leetcode.com/problems/fraction-to-recurring-decimal/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: decimalni zapis sa periodom se ne sreće van zagonetki",
      summary: "Zapiši razlomak decimalno, a deo koji se ponavlja stavi u zagrade.",
      topics: ["Hash table", "Math", "Strings"],
      techniques: ["Long division", "Greatest common divisor", "Slow and fast pointers"],
      structures: ["HashMap", "String", "Vec"],
      rust: ["char::from", "i64::from", "position", "trailing_zeros and count_ones", "unsigned_abs"],
    },
    input: {
      fields: [{ id: "numerator", label: "numerator", size: 12 }, { id: "denominator", label: "denominator", size: 12 }],
      presets: [
        { label: "Cifra se ponavlja, ostatak ne", values: { numerator: "-13", denominator: "28" } },
        { label: "LeetCode 1", values: { numerator: "1", denominator: "2" } },
        { label: "LeetCode 2", values: { numerator: "2", denominator: "1" } },
        { label: "LeetCode 3", values: { numerator: "4", denominator: "333" } },
        { label: "Period od šest cifara", values: { numerator: "22", denominator: "7" } },
        { label: "Prelivanje: −2³¹ / −1", values: { numerator: "-2147483648", denominator: "-1" } },
        { label: "Skraćivanje: 3/6", values: { numerator: "3", denominator: "6" } },
      ],
      parse(v) {
        const one = (id) => { const t = v[id].trim(); if (!/^-?\d+$/.test(t)) throw new Error(`${id}: „${t}“ nije ceo broj.`); const x = Number(t); if (x < -(2 ** 31) || x > 2 ** 31 - 1) throw new Error(`${id}: mora biti od −2147483648 do 2147483647.`); return x; };
        const num = one("numerator"), den = one("denominator");
        if (den === 0) throw new Error("denominator: imenilac ne sme da bude nula.");
        if (longDiv(num, den).L > MAX_DIGITS) throw new Error(`Za prikaz posle zareza sme da bude najviše ${MAX_DIGITS} cifara (zajedno sa periodom).`);
        return { num, den };
      },
      random(rnd) {
        for (;;) {
          const den = (1 + Math.floor(rnd() * 60)) * (rnd() < 0.3 ? -1 : 1), num = Math.floor(rnd() * 400) - 120;
          if (longDiv(num, den).L <= MAX_DIGITS) return { num, den };
        }
      },
      valid: ({ num, den }, ans) => checkAnswer(num, den, ans),
    },
    scenes: [task, linear, hash, floydScene, theory],
    compare: {
      nLabel: "veličina imenioca",
      layouts: [["prime", "prost imenilac sa najdužim periodom"], ["random", "slučajan imenilac od n/2 do n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi brojilac i imenilac. Kod prostog imenioca p period ima p − 1 cifru, pa je za n = 9.000 odgovor blizu granice od 10.000 znakova.",
      verdictTitle: "Izabrano: dvojke i petice u imeniocu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const p = at("prime", 9000), r = at("random", 9000), p10 = at("prime", 10), r10 = at("random", 10);
        return `<p>Svaka cifra se računa jednom, a pamti se jedan ostatak. Za imenilac oko 9.000 sa najdužim periodom traje ${us(p.number_theory)} µs.</p>
        <ul><li><b>Zašto ne Flojd:</b> ista složenost i memorija, ali tri puta više deljenja. Za n = 9.000 ${x(p.floyd / p.number_theory)} puta sporije.</li>
        <li><b>Zašto ne HashMap:</b> uobičajeno rešenje, ali heš i upis za svaku cifru. Za n = 9.000 ${x(p.hash_map / p.number_theory)} puta sporije, a i za najmanje imenioce ${x(p10.hash_map / p10.number_theory)} puta.</li>
        <li><b>Zašto ne spisak:</b> O(L²). Za period od skoro 9.000 cifara traje ${us(p.linear_search)} µs, ${x(p.linear_search / p.number_theory)} puta sporije. Za male imenioce je brži od HashMap, ali i tada sporiji od izabranog: ${x(r10.linear_search)} prema ${x(r10.number_theory)} ns.</li>
        <li><b>Gde izabrano ne gubi:</b> nijedno mereno mesto. Na slučajnim imeniocima je ${x(r.number_theory)} ns za n = 9.000, jer je period često mnogo kraći od imenioca.</li></ul>`;
      },
      article: [
        ["Tri načina da se nađe krug", `
          <p>Sva četiri rešenja dele isto: <a href="../../concepts/deljenje-na-papiru.html">deljenje na papiru</a>. Razlikuju se po tome kako saznaju gde period počinje.</p>
          <ul><li><b>Spisak</b> i <b>HashMap</b> pamte svaki ostatak i prepoznaju ponovljen.</li>
          <li><b>Flojd</b> ne pamti ništa, nego pusti dva pokazivača kroz lanac.</li>
          <li><b>Dvojke i petice</b> ga ne traže uopšte, nego ga izračunaju iz imenioca.</li></ul>`],
        ["Kako čitati grafikon", `
          <p>Kod prostog imenioca je period najduži mogući, pa sve linije rastu sa n, a spisak kao kvadrat. Na slučajnim imeniocima su periodi uglavnom kraći, pa su vremena niža i nepravilnija.</p>`],
        ["Zašto se O(1) memorija ovde isplati", `
          <p>Odgovor sam po sebi zauzima L bajtova, pa ušteda memorije nije presudna. Ali pamćenje ostataka nije besplatno ni u vremenu: svaka cifra plaća heš i upis. Rešenja bez pamćenja su brža baš zato što ne pišu po memoriji.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Niz umesto HashMap, indeksiran ostatkom.</b> Imenilac ide do 2³¹, pa bi niz bio prevelik. Za male imenioce to je brzo, ali je ista ideja kao HashMap.</li>
          <li><b>Brentov algoritam.</b> Druga tehnika traženja kruga, sa manje poziva <code>next</code>; ista ideja kao Flojd.</li>
          <li><b>Računanje reda broja 10 po modulu m.</b> Daje dužinu perioda unapred, ali ispis ionako mora da prođe kroz ceo period, pa ne štedi ništa.</li>
          <li><b>Rad sa <code>f64</code>.</b> Ima samo oko 16 tačnih cifara, a period može da ima hiljade.</li></ul>`],
      ],
    },
  });
})();
