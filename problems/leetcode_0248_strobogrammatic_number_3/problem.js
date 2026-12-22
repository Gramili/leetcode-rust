// Strobogrammatic Number III: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX_LEN = 15;

  // ---------- račun ----------
  const PAIRS = [["0", "0"], ["1", "1"], ["6", "9"], ["8", "8"], ["9", "6"]];
  const TURN = Object.fromEntries(PAIRS);
  const turned = (s) => [...s].reverse().map((d) => TURN[d] ?? "×").join("");
  /** Na koliko načina se popuni k mesta unutar broja, gde je i nula dozvoljena. */
  const middles = (k) => (k < 2 ? [1, 3][k] : 5 * middles(k - 2));
  /** Koliko ih ukupno ima sa tačno n cifara. */
  const allOf = (n) => (n === 1 ? 3 : 4 * middles(n - 2));
  const words = (n, inner = false) => (n === 0 ? [""] : n === 1 ? ["0", "1", "8"] : PAIRS.slice(inner ? 0 : 1).flatMap(([a, b]) => words(n - 2, true).map((w) => a + w + b)));
  /** Koraci brojanja do granice: isto što i up_to u Rustu, sa svim međurezultatima. */
  function walk(bound, orEqual) {
    const n = bound.length, steps = [];
    let total = range(n - 1).reduce((s, i) => s + allOf(i + 1), 0);
    const shorter = total;
    for (let left = 0; left < Math.ceil(n / 2); left++) {
      const right = n - 1 - left, all = left === right ? "018" : "01689", allowed = left === 0 && n > 1 ? all.slice(1) : all;
      const smaller = [...allowed].filter((d) => d < bound[left]), inside = Math.max(0, right - left - 1), add = smaller.length * middles(inside), stop = !all.includes(bound[left]);
      total += add;
      steps.push({ left, right, all, allowed, smaller, inside, add, total, stop });
      if (stop) return { shorter, steps, total };
    }
    const half = bound.slice(0, Math.ceil(n / 2)), candidate = half + turned(bound.slice(0, Math.floor(n / 2)));
    const counts = candidate < bound || (orEqual && candidate === bound);
    return { shorter, steps, candidate, counts, total: total + counts };
  }
  const upTo = (b, orEqual) => walk(b, orEqual).total;
  const answerOf = ({ low, high }) => upTo(high, true) - upTo(low, false);
  /** Koliko brojeva dužine n je u opsegu. */
  const keptOf = (n, { low, high }) => {
    const top = n < high.length ? allOf(n) : upTo(high, true) - range(n - 1).reduce((s, i) => s + allOf(i + 1), 0);
    const cut = n > low.length ? 0 : upTo(low, false) - range(n - 1).reduce((s, i) => s + allOf(i + 1), 0);
    return top - cut;
  };
  const either = (d) => (d.length > 1 ? `${d.slice(0, -1).join(", ")} ili ${d.at(-1)}` : d[0]);
  const digitsN = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const fit = (t, w, top) => Math.min(top, Math.floor(((w - 6) / (String(t).length * 0.6)) * 2) / 2);
  const lens = ({ low, high }) => range(high.length - low.length + 1).map((i) => low.length + i);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko ih je između dve granice", height: 340,
    lead: "Date su dve granice, kao tekst do 15 cifara. Koliko brojeva između njih, uključujući i same granice, izgleda isto i kad se list okrene naopačke?",
    frames(input) {
      const { low, high } = input, a = upTo(high, true), b = upTo(low, false), size = Number(high) - Number(low) + 1, f = [];
      f.push({ step: 0, say: `Opseg od ${fmt(low)} do ${fmt(high)} ima ${fmt(size)} ${plural(size, "broj", "broja", "brojeva")}. Traži se samo <b>koliko</b> je među njima strobogramatičnih, a ne koji su.` });
      f.push({ step: 1, say: `Broj ovakvih sa zadatom dužinom se zna iz ${`<a href="../leetcode_0247_strobogrammatic_number_2/index.html">prethodnog zadatka</a>`}: ${high.length > 2 ? `sa jednom cifrom ih je 3, sa dve 4, sa tri 12` : "sa jednom cifrom ih je 3, sa dve 4"}. Muku prave samo krajevi, jer granica preseče svoju dužinu negde u sredini.` });
      f.push({ step: 2, say: `Dva kraja mogu da se razdvoje. Prvo pitanje: koliko ih ima od nule do ${fmt(high)}? Ima ih ${fmt(a)}.` });
      f.push({ step: 3, say: `Drugo, isto takvo pitanje: koliko ih je <b>strogo ispod</b> ${fmt(low)}? ${b === 1 ? "Samo jedan, i on je u prvom broju suvišan." : b ? `Ima ih ${fmt(b)}, i oni su u prvom broju suvišni.` : "Nijedan, pa nema šta da se oduzme."} Sam broj ${fmt(low)} ne sme da se oduzme, jer donja granica pripada opsegu.` });
      f.push({ step: 4, answer: a - b, say: `Razlika je odgovor: ${fmt(a)} − ${fmt(b)} = <b>${fmt(a - b)}</b>. Umesto dva kraja odjednom, dvaput se rešava zadatak sa jednim.` });
      return f;
    },
    draw(f, input) {
      const { low, high } = input, a = upTo(high, true), b = upTo(low, false), m = [];
      m.push(label("r", 24, 30, `opseg: od ${fmt(low)} do ${fmt(high)}`, { size: 16 }));
      const n = high.length, cw = Math.min(90, 712 / n);
      if (f.step > 0) {
        m.push(label("t", 24, 66, "koliko ih ima, po broju cifara"));
        range(n).forEach((i) => m.push(mark.cell("k" + i, 24 + i * cw, 76, cw - 4, 38, allOf(i + 1), { size: fit(allOf(i + 1), cw - 4, 17), sub: i + 1, state: f.step > 1 ? "seen" : i + 1 === n || i + 1 === low.length ? "active" : i + 1 < low.length ? "dim" : "idle" })));
      }
      const LEFT = 250, WIDE = 380, cut = b ? Math.min(WIDE - 40, Math.max(24, (WIDE * b) / Math.max(1, a))) : 0;
      if (f.step > 1) m.push(label("al", 24, 178, `od 0 do ${fmt(high)}`), mark.cell("a", LEFT, 158, WIDE, 32, "", { state: f.step === 2 ? "active" : "seen" }), mark.text("av", 736, 180, fmt(a), { anchor: "end", size: 17, cls: "strong" }));
      if (f.step > 2) { m.push(label("bl", 24, 226, `ispod ${fmt(low)}`)); if (cut) m.push(mark.cell("b", LEFT, 206, cut, 32, "", { state: f.step === 3 ? "compare" : "ghost" })); m.push(mark.text("bv", 736, 228, fmt(b), { anchor: "end", size: 17, cls: "strong" })); }
      if (f.step > 3) m.push(label("cl", 24, 274, "ostaje"), mark.cell("c", LEFT + cut, 254, WIDE - cut, 32, "", { state: "found" }), mark.text("cv", 736, 276, fmt(a - b), { anchor: "end", size: 17, cls: "strong" }), center("ans", 324, `odgovor: ${fmt(a - b)}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Date su granice <code>low</code> i <code>high</code>. Treba prebrojati strobogramatične brojeve od jedne do druge, zajedno sa njima. Primeri sa LeetCode-a:</p>
        <pre>low = "50", high = "100"  ->  3    (69, 88, 96)
low = "0",  high = "0"    ->  1</pre>`],
      ["Razlika u odnosu na prethodni zadatak", `
        <p>U zadatku ${`<a href="../leetcode_0247_strobogrammatic_number_2/index.html">247</a>`} su traženi sami brojevi, pa je svaki morao da se napiše. Ovde se traži samo koliko ih je. Ko ih ipak pravi, za 15 cifara napravi ih preko 300.000, da bi vratio jedan broj.</p>`],
      ["Opseg kao razlika dva početka", `
        <p>„Od low do high“ je isto što i „do high“ bez onih „ispod low“. To je isti potez kao kod ${concept("prefiksni-zbirovi", "prefiksnih zbirova")}: zbir dela niza je razlika dva zbira od početka. Vredi ga probati kod svakog pitanja o opsegu, jer umesto dve granice ostaje jedna.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje teksta.</b> Kao tekst je ${code("9")} veće od ${code("11")}, jer se porede prvi znakovi. Redosled teksta se poklapa sa redosledom brojeva samo kad su iste dužine.</li>
        <li><b>Obe granice se računaju.</b> Za opseg od 69 do 69 odgovor je 1. Kod oduzimanja se zato gleda „strogo ispod <code>low</code>“.</li>
        <li><b>Ista leva polovina ne znači da je broj u opsegu.</b> Za granicu 6912 je jedini kandidat koji počinje sa 69 broj 6969, a on je veći od nje.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Granice imaju od 1 do 15 cifara, bez vodećih nula, i <code>low &lt;= high</code>.</li>
        <li>Najveći mogući odgovor je 312.499, za ceo opseg, i lako staje u <code>i32</code>. Same granice ne staju, pa idu u <code>u64</code> ili ostaju tekst.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const SHOWN = 12;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Proveri svaki broj u opsegu", height: 310,
    time: "O(10ⁿ)", space: "O(1)",
    lead: "Kreni od donje granice, i za svaki broj proveri da li se okrenut vidi isto. n je ovde broj cifara gornje granice.",
    pro: "Vreme zavisi od širine opsega, pa je za uzak opseg brza i sa 15 cifara", con: "Ceo dozvoljen opseg ima milion milijardi brojeva",
    why: [["Prednost", "Dobar uzor za proveru: nema nijednog slučaja koji može da se zaboravi."], ["Mana", "Posao zavisi od toga koliko brojeva ima, a ne koliko je traženih."]],
    frames(input) {
      const { low, high } = input, from = Number(low), to = Number(high), total = answerOf(input), f = [], size = to - from + 1;
      const found = [];
      for (const n of lens(input)) { if (found.length >= SHOWN) break; for (const w of words(n)) if (Number(w) >= from && Number(w) <= to && found.length < SHOWN) found.push(w); }
      const hit = found[0] === low;
      f.push({ at: low, k: 0, start: true, hl: ["let low: u64 = low.parse().expect(\"ceo broj\");"], say: `Granice se iz teksta pretvore u brojeve. Prvi na redu je ${fmt(low)}. ${hit ? "On je sam granica, i računa se." : `Okrenut se vidi kao ${code(turned(low))}, ${turned(low).includes("×") ? "gde × znači da ta cifra naopačke nije cifra" : "a to nije isti broj"}.`}` });
      let was = hit ? from - 1 : from;
      found.forEach((w, i) => {
        const gap = Number(w) - was - 1;
        f.push({ at: w, k: i + 1, hl: ["(low..=high).filter(|number| same_turned(*number)).count() as i32"], say: `${gap > 0 ? `${fmt(gap)} ${plural(gap, "broj pre njega nije prošao", "broja pre njega nisu prošla", "brojeva pre njega nije prošlo")}. ` : ""}${fmt(w)} jeste strobogramatičan. Do sada: ${i + 1}.` });
        was = Number(w);
      });
      const rest = total - found.length;
      if (rest) f.push({ at: null, k: found.length, rest, hl: ["pub fn strobogrammatic_in_range"], say: `Na sliku staje prvih ${found.length}. Dalje se radi isto, broj po broj, i nađe se još ${fmt(rest)}.` });
      f.push({ at: null, k: found.length, rest, done: true, answer: total, hl: ["return turned == number;"], say: `Odgovor je <b>${fmt(total)}</b>. Provera je pozvana ${fmt(size)} ${plural(size, "put", "puta", "puta")}${size >= 1e14 ? ", a to bi trajalo danima" : size >= 1e13 ? ", a to bi trajalo satima" : size >= 1e11 ? ", a to bi trajalo minutima" : ""}.` });
      return f;
    },
    draw(f, input) {
      const { low, high } = input, from = Number(low), to = Number(high), size = to - from + 1, m = [], v = f.at, ok = v != null && turned(v) === v;
      const found = [];
      for (const n of lens(input)) { if (found.length >= f.k) break; for (const w of words(n)) if (Number(w) >= from && Number(w) <= to && found.length < f.k) found.push(w); }
      m.push(label("a", 60, 30, "broj"), mark.cell("v", 60, 40, 280, 44, v ?? "", { size: 18, state: v == null ? "ghost" : ok ? "found" : "compare" }), label("b", 420, 30, "okrenut"), mark.cell("t", 420, 40, 280, 44, v == null ? "" : turned(v), { size: 18, state: v == null ? "ghost" : ok ? "found" : "compare" }));
      if (v != null) m.push(mark.text("e", 380, 69, ok ? "=" : "≠", { anchor: "middle", size: 24 }));
      const seen = f.done ? size : f.rest ? Number(found.at(-1)) - from + 1 : v == null ? 0 : Number(v) - from + 1;
      m.push(label("c", 24, 114, `pregledano ${fmt(seen)} od ${fmt(size)}`), mark.cell("bar", 24, 124, 712, 12, "", { state: "ghost" }), mark.cell("fill", 24, 124, Math.max(3, (712 * seen) / size), 12, "", { state: "seen" }));
      m.push(label("f", 24, 166, `nađeno: ${f.done ? fmt(f.k + (f.rest ?? 0)) : f.k}`));
      found.forEach((w, i) => m.push(mark.cell("w" + w, 24 + (i % 4) * 179, 176 + Math.floor(i / 4) * 34, 175, 30, w, { size: 15, state: f.done ? "found" : i === f.k - 1 && !f.rest ? "active" : "seen" })));
      if (f.rest) m.push(label("m", 24, 298, `… i još ${fmt(f.rest)}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prevede se rečenica iz zadatka: za svaki broj od <code>low</code> do <code>high</code> pitaj da li prolazi, i prebroj. Provera skida cifre zdesna i odmah ih, okrenute, slaže u nov broj. Ista je kao u ${`<a href="../leetcode_0247_strobogrammatic_number_2/index.html#gruba_sila">prethodnom zadatku</a>`}.</p>`],
      ["Zašto je tačno", `
        <p>Opseg <code>low..=high</code> sadrži obe granice. Svaki broj se pogleda jednom. Poređenje je među pravim brojevima, pa zamka sa tekstom različite dužine ne postoji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(10<sup>n</sup>)</b> kad je opseg širok. Provera sama ne menja red: svaki drugi broj otpadne već na poslednjoj cifri, pa se u proseku gledaju manje od dve. <b>Memorija, O(1).</b></p>`],
      ["Kad je sasvim dobra", `
        <p>Vreme zavisi od <b>širine</b> opsega, a ne od veličine granica. Za sto uzastopnih brojeva sa 15 cifara je brža od nabrajanja, jer ono i tada napravi sve brojeve te dužine. Brojke su u poređenju, u rasporedu „uzak opseg“.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("parse", "parse")} čita tip iz oznake promenljive. Za <code>i32</code> bi već desetocifrena granica mogla da vrati grešku.</li>
        <li><code>low</code> se deklariše dvaput: prvo je tekst, a zatim broj istog imena. Stari se više ne vidi.</li></ul>`],
    ],
  };

  // ---------- 2. nabrajanje ----------
  const generate = {
    id: "nabrajanje", tab: "2. Nabrajanje", name: "Nabrajanje", file: "generate", technique: ["Backtracking"], title: "Napravi sve, pa izbaci one van opsega", height: 360,
    time: "O(n · 5^(n/2))", space: "O(n)",
    lead: "Za svaku dužinu od kraće do duže granice napravi sve strobogramatične brojeve, kao u prethodnom zadatku. Gotov broj se uporedi sa granicom i samo prebroji.",
    pro: "Pravi samo ispravne brojeve, a za odgovor ne čuva nijedan", con: "Pravi i one van opsega, a za brojanje nijedan nije ni potreban",
    why: [["Prednost", "Prirodan nastavak prethodnog zadatka: isti kod, samo umesto upisa stoji poređenje."], ["Mana", "Kad je opseg uzak a granice dugačke, skoro sve što napravi baci."]],
    frames(input) {
      const { low, high } = input, f = [], done = {};
      let total = 0;
      f.push({ total, done: {}, hl: ["(low.len()..=high.len())"], say: `${low.length === high.length ? `Obe granice imaju ${digitsN(high.length).replace("cifra", "cifru")}.` : `Dužine idu od ${low.length} do ${high.length}.`} Kraći i duži brojevi ne mogu da budu u opsegu, pa se ni ne prave.` });
      for (const n of lens(input)) {
        const all = allOf(n), kept = keptOf(n, input), edge = n === low.length || n === high.length;
        if (n <= 4) {
          const list = words(n), groups = n > 2 && edge ? ["1", "6", "8", "9"] : [""];
          let shown = [];
          groups.forEach((g, i) => {
            const part = list.filter((w) => w.startsWith(g)), good = part.filter((w) => Number(w) >= Number(low) && Number(w) <= Number(high)), bad = part.length - good.length;
            shown = shown.concat(part); total += good.length;
            if (i === groups.length - 1) done[n] = [all, kept];
            f.push({ n, shown, fresh: part.length, total, done: { ...done }, hl: [edge ? "let small_enough = n < high.len() || &*digits <= high;" : "return i32::from(big_enough && small_enough);"], say: `${g ? `Sa ${n} cifre, koji počinju sa ${g}: ` : `${digitsN(n)}: `}${edge ? (bad === 0 ? `${part.length === 1 ? "jedan, i u opsegu je" : `${part.length}, i svi su u opsegu`}.` : good.length === 0 ? `${part.length === 1 ? "jedan, i van opsega je" : `${part.length}, i svi su van opsega`}. Napravljeni su uzalud.` : `${part.length}, a u opsegu ${plural(good.length, "je", "su", "je")} ${good.length}. ${part.some((w) => Number(w) > Number(high)) ? `Broj ${part.find((w) => Number(w) > Number(high))} je veći od ${high}.` : `Broj ${part.filter((w) => Number(w) < Number(low)).at(-1)} je manji od ${low}.`}`) : `${all === 4 ? "sva 4 su" : `svih ${all} je`} u opsegu, jer su duži od donje granice, a kraći od gornje. Poređenje cifara se preskače.`}` });
          });
        } else {
          done[n] = [all, kept]; total += kept;
          f.push({ n, total, done: { ...done }, hl: [edge ? "let small_enough = n < high.len() || &*digits <= high;" : "return i32::from(big_enough && small_enough);"], say: `${digitsN(n)}: napravljeno je ${fmt(all)}, a u opsegu ${plural(kept, "je", "su", "je")} ${fmt(kept)}. ${edge ? "Svaki je upoređen sa granicom, cifru po cifru." : "Dužina je dovoljna da se to zna, pa se cifre ne porede."}` });
        }
      }
      const made = lens(input).reduce((s, n) => s + allOf(n), 0);
      f.push({ total, done: { ...done }, end: true, answer: total, hl: [".sum()"], say: `Zbir po dužinama je <b>${fmt(total)}</b>. Napravljeno je ${fmt(made)} ${plural(made, "broj", "broja", "brojeva")}, a nijedan nije sačuvan.` });
      return f;
    },
    draw(f, input) {
      const { low, high } = input, all = lens(input), cw = Math.min(110, 712 / all.length), m = [];
      m.push(label("h", 24, 24, `od ${low} do ${high}`, { size: 15 }), label("t", 24, 54, "po broju cifara: napravljeno"), label("t2", 24, 128, "od toga u opsegu"));
      all.forEach((n, i) => {
        const d = f.done[n], x = 24 + i * cw;
        m.push(mark.cell("a" + n, x, 62, cw - 4, 32, d ? d[0] : "", { size: fit(d ? d[0] : "1", cw - 4, 16), sub: n, state: n === f.n ? "active" : d ? "seen" : "ghost" }), mark.cell("k" + n, x, 138, cw - 4, 32, d ? d[1] : "", { size: fit(d ? d[1] : "1", cw - 4, 16), state: f.end ? "found" : n === f.n && d ? "found" : d ? "seen" : "ghost" }));
      });
      if (f.shown) f.shown.forEach((w, i) => { const inside = Number(w) >= Number(low) && Number(w) <= Number(high); m.push(mark.cell("w" + w, 32 + (i % 10) * 70, 208 + Math.floor(i / 10) * 40, 66, 34, w, { size: 16, state: inside ? "found" : i >= f.shown.length - f.fresh ? "compare" : "dim" })); });
      else if (f.n) m.push(center("big", 238, `${fmt(allOf(f.n))} brojeva, previše za sliku`, 16));
      m.push(center("s", 332, f.end ? `odgovor: ${fmt(f.total)}` : `u opsegu do sada: ${fmt(f.total)}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Strobogramatičnih brojeva je mnogo manje nego svih, i umeju da se prave bez ijednog pogrešnog: vidi ${`<a href="../leetcode_0247_strobogrammatic_number_2/index.html#vracanje">od krajeva ka sredini</a>`}. Zato je dovoljno proći kroz njih, umesto kroz ceo opseg.</p>`],
      ["Zašto sme da se poredi tekst", `
        <p>Kad su dva niza cifara iste dužine, prvi različit znak odlučuje i kod teksta i kod broja. Kad nisu, odlučuje sama dužina, jer vodećih nula nema. Kod zato prvo gleda dužinu, a tek onda cifre. Bez tog uslova bi za opseg od 8 do 11 oba tražena broja, i 8 i 11, bila pogrešno odbačena.</p>`],
      ["Zašto ne odseca ranije", `
        <p>Čim je prva cifra veća od prve cifre granice, cela grana je van opsega. Takvo ${concept("odsecanje", "odsecanje")} bi preskočilo mnogo posla na krajevima. Ne bi pomoglo tamo gde ga je najviše: kad je cela dužina u opsegu, svaki broj mora da se nabroji. A kad je već jasno da cela grana prolazi, bolje je znati <b>koliko</b> je u njoj, nego je obići. To je sledeće rešenje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 5<sup>n/2</sup>)</b>: svaki par cifara množi broj mogućnosti sa pet. Za 15 cifara samo te dužine ima 187.500. Sve kraće zajedno ih imaju 124.999. <b>Memorija, O(n)</b> za radni niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&*digits</code> pretvara izmenljivu pozajmicu u običnu, da bi oba poređena isečka bila istog tipa. Vidi ${concept("isecak", "Isečak")}.</li>
        <li>Isečci bajtova se porede leksikografski, od prvog ka poslednjem, dakle baš kako treba za iste dužine.</li>
        <li>Broj nikad ne postaje <code>String</code>, jer se posle poređenja više ne koristi.</li></ul>`],
    ],
  };

  // ---------- 3. cifru po cifru ----------
  const count = {
    id: "cifra_po_cifra", tab: "3. Cifru po cifru", name: "Cifru po cifru", file: "digit_dp", best: true, technique: ["Digit DP"], title: "Prati granicu, a ostalo pomnoži", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Kreni od prve cifre granice. Kad se na nekom mestu stavi manja cifra, broj je sigurno manji, pa se ostala mesta ne nabrajaju nego se njihov broj pročita iz tabele. Kad se stavi ista, granica se prati i dalje.",
    pro: "Ne pravi nijedan broj; vreme jedva zavisi od granica", con: "Tri osetljiva mesta: nula na početku, srednja cifra i kandidat na kraju",
    why: [["Zašto je izabrano", "Najbolja složenost. U merenju je i za 15 cifara ispod desetinke mikrosekunde."], ["Ključ", "Leva polovina određuje desnu, pa je dovoljno pratiti granicu do sredine."]],
    frames(input) {
      const { low, high } = input, f = [], out = [];
      const snap = (o) => f.push({ out: [...out], ...o });
      snap({ which: "high", total: 0, hl: ["middles[k] = 5 * middles[k - 2];"], say: `Tabela <code>middles</code> kaže na koliko načina se popuni sredina od k mesta. Za nijedno mesto je to jedan način, za jedno tri (0, 1, 8), a svaki par oko toga množi sa pet.` });
      const run = (which) => {
        const bound = which === "high" ? high : low, orEqual = which === "high", r = walk(bound, orEqual), n = bound.length, first = which === "high", name = first ? "gornju" : "donju";
        snap({ which, total: r.shorter, shorter: true, hl: [first ? "total += (2..n).map(|len| 4 * middles[len - 2]).sum::<i32>();" : "let below_low = up_to(low.as_bytes(), false, &middles);"], say: `${first ? "Prvo do gornje granice" : `Sada isto za ${name} granicu, ali se ona sama ne računa`}: ${fmt(bound)}. ${n > 1 ? `Svi kraći brojevi su manji od nje, a njih je ${fmt(r.shorter)}.` : "Kraćih brojeva nema."}` });
        r.steps.forEach((s, i) => {
          const d = bound[s.left], mid = s.left === s.right, k = s.smaller.length, start = first && i < 2;
          const why = s.left === 0 && n > 1 && d > "0" ? "Nula na početku se ne računa. " : mid && n > 1 ? "Ovo je sredina, pa su u igri samo 0, 1 i 8. " : start && i === 1 ? "Unutar broja je i nula dozvoljena. " : "";
          const adds = k ? `${start ? `Ako ovde stoji ${either(s.smaller)}, broj je manji od granice šta god da je dalje. ` : ""}${k} ${plural(k, "manja cifra", "manje cifre", "manjih cifara")} puta ${fmt(middles(s.inside))} ${plural(middles(s.inside), "sredina", "sredine", "sredina")}: još ${fmt(s.add)}.` : "Manje dozvoljene cifre nema, pa se ne dodaje ništa.";
          snap({ which, step: s, total: s.total, hl: ["total += smaller.count() as i32 * middles[inside];"], say: `Mesto ${s.left}, u granici je ${d}. ${why}${adds}` });
          if (s.stop) snap({ which, step: s, total: s.total, halt: true, hl: ["if !allowed.contains(digit) {"], say: `Cifra ${d} ${mid && "69".includes(d) ? "ne može da stoji u sredini" : "se ne okreće"}, pa nijedan strobogramatičan broj ne može dalje da prati granicu. Brojanje se ovde završava.` });
        });
        if (r.candidate) snap({ which, total: r.total, candidate: r.candidate, counts: r.counts, hl: ["total + i32::from(last.is_lt() || (or_equal && last.is_eq()))"], say: `Granica je praćena do sredine. Od svih brojeva sa tom polovinom ostao je samo jedan, ${code(r.candidate)}. ${r.candidate === bound ? (orEqual ? "To je baš gornja granica, i računa se." : "To je baš donja granica. Ona pripada opsegu, pa ovde ne sme da se računa.") : r.candidate < bound ? "Manji je od granice, pa se računa." : "Veći je od granice, pa se ne računa, iako mu je polovina ista."}` });
        out.push([which, r.total]);
      };
      run("high"); run("low");
      const [a, b] = out.map((o) => o[1]);
      snap({ which: null, total: a - b, done: true, answer: a - b, hl: ["up_to(high.as_bytes(), true, &middles) - below_low"], say: `Do gornje granice ih je ${fmt(a)}, ispod donje ${fmt(b)}. Odgovor je <b>${fmt(a - b)}</b>, a nijedan broj nije napravljen.` });
      return f;
    },
    draw(f, { low, high }) {
      const m = [], CW = 46;
      if (f.done) {
        const [a, b] = f.out.map((o) => o[1]);
        [["do gornje granice", a, "seen"], ["ispod donje", b, "seen"], ["u opsegu", a - b, "found"]].forEach(([t, v, state], i) => m.push(label("o" + i, 60 + i * 230, 90, t), mark.cell("r" + i, 60 + i * 230, 100, 180, 56, fmt(v), { size: 22, state })));
        m.push(mark.text("mi", 265, 135, "−", { anchor: "middle", size: 24 }), mark.text("eq", 495, 135, "=", { anchor: "middle", size: 24 }), center("s", 230, `odgovor: ${fmt(f.total)}`, 22));
        return m;
      }
      const bound = f.which === "high" ? high : low, n = bound.length, x0 = (W - n * CW) / 2, s = f.step;
      m.push(label("h", 24, 24, f.which === "high" ? "gornja granica, računa se i ona" : "donja granica, ona se ne računa"));
      [...bound].forEach((d, i) => m.push(mark.cell("d" + i, x0 + i * CW, 36, CW - 4, 42, d, { state: f.candidate ? "seen" : !s ? "idle" : i === s.left ? (f.halt ? "compare" : "active") : i < s.left ? "seen" : i === s.right || i > s.right ? "ghost" : "idle" })));
      if (s) {
        m.push(label("cl", 24, 116, `šta sme na mesto ${s.left}`));
        [...s.all].forEach((d, i) => { const zero = !s.allowed.includes(d), small = s.smaller.includes(d); m.push(mark.cell("c" + d, (W - s.all.length * 60) / 2 + i * 60, 126, 52, 40, d, { sub: zero ? "ne" : small ? "manja" : d === bound[s.left] ? "ista" : "veća", state: zero ? "ghost" : small ? (f.halt ? "seen" : "active") : d === bound[s.left] ? "compare" : "dim" })); });
        m.push(center("f", 220, f.halt ? "dalje se granica ne može pratiti" : `${s.smaller.length} · ${fmt(middles(s.inside))} = ${fmt(s.add)}`));
      } else if (f.candidate) {
        m.push(label("cl", 24, 116, "jedini sa istom levom polovinom"));
        [...f.candidate].forEach((d, i) => m.push(mark.cell("q" + i, x0 + i * CW, 126, CW - 4, 42, d, { state: f.counts ? "found" : "compare" })));
        m.push(center("f", 208, `${f.candidate === bound ? "jednak granici" : f.candidate < bound ? "manji od granice" : "veći od granice"}: ${f.counts ? "+1" : "+0"}`));
      } else if (f.shorter) m.push(center("f", 150, `kraćih: ${fmt(f.total)}`));
      const top = Math.max(2, high.length - 1), mw = Math.min(70, 712 / top);
      m.push(label("ml", 24, 250, "middles: broj načina za sredinu od k mesta"));
      range(top).forEach((k) => m.push(mark.cell("m" + k, 24 + k * mw, 260, mw - 4, 34, middles(k), { size: fit(middles(k), mw - 4, 16), sub: k, state: s && !f.halt && k === s.inside && s.smaller.length ? "active" : "idle" })));
      m.push(mark.text("s", 24, 366, `total = ${fmt(f.total)}`, { size: 20, cls: "strong" }));
      if (f.out.length) m.push(label("o", W - 24, 366, `do gornje granice: ${fmt(f.out[0][1])}`, { anchor: "end", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Uporedi dva broja iste dužine: odlučuje prvo mesto na kom se razlikuju. Zato se svi brojevi manji od granice mogu podeliti prema tom mestu. Do njega su isti kao granica, na njemu imaju manju cifru, a dalje su <b>potpuno slobodni</b>. Za slobodan deo se zna koliko ima mogućnosti, i ništa ne mora da se nabraja. Ovaj način ima ime: ${concept("cifarski-dp", "dinamičko programiranje po ciframa")}.</p>`],
      ["Primer: granica 6912", `
        <table><thead><tr><th>oblik</th><th>koliko</th></tr></thead><tbody>
        <tr><td>kraći: jedna, dve ili tri cifre</td><td>3 + 4 + 12 = 19</td></tr>
        <tr><td>počinje sa 1</td><td>5, za svaki unutrašnji par</td></tr>
        <tr><td>počinje sa 6, pa 0, 1, 6 ili 8</td><td>4, sredine više nema</td></tr>
        <tr><td>počinje sa 69</td><td>samo 6969, a to je više od 6912</td></tr></tbody></table>
        <p>Ukupno 28. Za donju granicu 50 je ispod nje 0, 1, 8 i 11, dakle 4. Odgovor je 24.</p>`],
      ["Zašto je dovoljna polovina", `
        <p>Kod običnog brojanja po ciframa granica se prati do kraja. Ovde je desna polovina već određena levom. Ako je na nekom mestu u levoj polovini cifra manja, broj je manji, ma kakva mu desna bila. Ako je cela leva polovina ista, ostaje tačno jedan broj, i on se uporedi direktno.</p>`],
      ["Zamka: kandidat na kraju", `
        <p>Lako je pomisliti da broj sa istom levom polovinom uvek treba dodati. Za granicu 6912 to je 6969, i dao bi jedan previše. Za granicu 6980 bi isti broj bio ispravan. Zato se njegova desna polovina poredi sa desnom polovinom granice.</p>`],
      ["Zamka: cifra koja prekida", `
        <p>Kad granica na nekom mestu ima 5, manje dozvoljene cifre su 0 i 1, i one se broje. Ali dalje se ne ide: broj koji bi i sam tu imao 5 ne postoji. Ako se petlja ne prekine, sledeće cifre bi brojale brojeve sa peticom. Isto važi za 6 i 9 na sredini.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: za svaku granicu najviše osam mesta, po pet poređenja. <b>Memorija, O(1)</b>: tabela ima 16 članova, jer zadatak daje najviše 15 cifara. Za ceo dozvoljen opseg je to stotinak koraka umesto 312.499 napravljenih brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>back.cmp(...)</code> poredi dva iteratora član po član, pa okrenuta polovina ne mora da se napravi. Rezultat je ${concept("ordering", "Ordering")}, a <code>is_lt</code> i <code>is_eq</code> ga pretvaraju u tačno ili netačno.</li>
        <li><code>i32::from(bool)</code> daje 1 ili 0, pa se uslov može sabrati.</li>
        <li><code>saturating_sub</code> na sredini daje 0 umesto broja manjeg od nule, koji <code>usize</code> nema.</li></ul>`],
    ],
  };

  let sorted;
  LC.start({
    strict: true,
    number: 248, title: "Strobogrammatic Number III", difficulty: "Teško", url: "https://leetcode.com/problems/strobogrammatic-number-iii/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: brojanje brojeva po obliku cifara je zagonetka; deo koji se sreće, opseg kao razlika dva početka, već je na stranici pojma Prefiksni zbirovi",
      summary: "Koliko brojeva između dve granice od najviše 15 cifara izgleda isto i naopačke.",
      topics: ["Math", "Strings"],
      techniques: ["Backtracking", "Brute force", "Digit DP"],
      structures: ["Array", "String"],
      rust: ["Ordering", "Slice", "parse", "rev"],
    },
    input: {
      fields: [{ id: "low", label: "low", size: 17 }, { id: "high", label: "high", size: 17 }],
      presets: [
        { label: "Kandidat van granice: 50–6912", values: { low: "50", high: "6912" } },
        { label: "LeetCode 1", values: { low: "50", high: "100" } },
        { label: "LeetCode 2: samo nula", values: { low: "0", high: "0" } },
        { label: "Zamka: 8 i 11 kao tekst", values: { low: "8", high: "11" } },
        { label: "Obe granice se računaju", values: { low: "69", high: "609" } },
        { label: "Šestica u sredini: 1–16691", values: { low: "1", high: "16691" } },
        { label: "Uzak opseg, 15 cifara", values: { low: "101010101010000", high: "101010101010200" } },
        { label: "Ceo dozvoljen opseg", values: { low: "0", high: "999999999999999" } },
      ],
      parse(q) {
        const out = {};
        for (const k of ["low", "high"]) {
          const t = q[k].replace(/[\s_.]/g, "");
          if (!/^\d+$/.test(t) || t.length > MAX_LEN) throw new Error(`${k}: ceo broj od 1 do ${MAX_LEN} cifara.`);
          if (t.length > 1 && t[0] === "0") throw new Error(`${k}: zadatak ne daje vodeće nule.`);
          out[k] = t;
        }
        if (Number(out.low) > Number(out.high)) throw new Error("low ne sme da bude veće od high.");
        return out;
      },
      random(rnd) {
        const one = (top) => { const n = 1 + Math.floor(rnd() * top), good = rnd() < 0.6, d = range(n).map(() => (good ? "01689" : "0123456789")[Math.floor(rnd() * (good ? 5 : 10))]); if (good && rnd() < 0.5) for (let i = 0; i < Math.floor(n / 2); i++) d[n - 1 - i] = TURN[d[i]]; return String(Number(d.join(""))); };
        const top = rnd() < 0.7 ? 5 : MAX_LEN, two = [one(top), one(top)].sort((a, b) => a - b);
        return { low: two[0], high: two[1] };
      },
      /** Nezavisno od scena: spisak svih do 15 cifara, napravljen slojevima, i broj članova u granicama. */
      valid({ low, high }, ans) {
        if (!sorted) {
          const by = [[""], ["0", "1", "8"]];
          for (let n = 2; n <= MAX_LEN; n++) by.push(by[n - 2].flatMap((w) => [`0${w}0`, `1${w}1`, `6${w}9`, `8${w}8`, `9${w}6`]));
          sorted = by.slice(1).flat().filter((w) => w.length === 1 || w[0] !== "0").map(Number).sort((a, b) => a - b);
        }
        const before = (x) => { let a = 0, b = sorted.length; while (a < b) { const m = (a + b) >> 1; if (sorted[m] < x) a = m + 1; else b = m; } return a; };
        return ans === before(Number(high) + 1) - before(Number(low));
      },
    },
    scenes: [task, brute, generate, count],
    compare: {
      nLabel: "broj cifara gornje granice",
      race: [2, 4, 6],
      layouts: [["wide", "od nule do granice"], ["narrow", "uzak opseg, do 100 brojeva"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge granice. U prvom rasporedu je donja granica 0, a gornja nasumičan broj sa n cifara. U drugom obe imaju n cifara, a između njih je najviše sto brojeva. Gruba sila na širokom opsegu preko šest cifara nije merena.",
      verdictTitle: "Izabrano: cifru po cifru",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const w = at("wide", 15), w6 = at("wide", 6), w1 = at("wide", 1), r = at("narrow", 15);
        const names = { brute_force: "gruba sila", generate: "nabrajanje" }, kinds = { wide: "od nule", narrow: "uzak opseg" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] != null && q[k] < q.digit_dp * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${q.n}: ${t(q[k])} prema ${t(q.digit_dp)}`)));
        return `<p>Od jedne do petnaest cifara vreme poraste sa ${t(w1.digit_dp)} na ${t(w.digit_dp)}, a u to ulazi i oslobađanje dva teksta.</p>
        <ul><li><b>Zašto ne gruba sila:</b> od nule do šestocifrene granice joj treba ${t(w6.brute_force)}, a izabranom ${t(w6.digit_dp)}. Sa svakom cifrom je deset puta sporija.</li>
        <li><b>Zašto ne nabrajanje:</b> za 15 cifara ${t(w.generate)}, dakle ${x(w.generate, w.digit_dp)} puta više.</li>
        <li><b>Uzak opseg menja redosled ostala dva:</b> sa 15 cifara i najviše sto brojeva gruba sila traje ${t(r.brute_force)}, a nabrajanje ${t(r.generate)}. Izabrano je i tu najbrže, ${t(r.digit_dp)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. U tako malom opsegu nema šta da se uštedi.` : "ni na jednoj merenoj veličini za više od pet odsto. Za jednocifrenu gornju granicu je izjednačeno sa grubom silom."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje broji", `
          <table><thead><tr><th>rešenje</th><th>prolazi kroz</th><th>koliko toga ima za ceo opseg</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>sve brojeve u opsegu</td><td>milion milijardi</td></tr>
          <tr><td>nabrajanje</td><td>sve strobogramatične tih dužina</td><td>312.499</td></tr>
          <tr><td>cifru po cifru</td><td>cifre granica, do sredine</td><td>9</td></tr></tbody></table>
          <p>Svaki red je korak dalje od samih brojeva: od „pogledaj“, preko „napravi“, do „znaj koliko ih je“.</p>`],
        ["Tri zadatka, isto pravilo", `
          <p>Pravilo o paru se u ${`<a href="../leetcode_0246_strobogrammatic_number/index.html">246</a>`} koristi za proveru, u ${`<a href="../leetcode_0247_strobogrammatic_number_2/index.html">247</a>`} za pravljenje, a ovde za brojanje. Provera traži ceo broj, pravljenje levu polovinu, a brojanje samo prvo mesto na kom se ona razlikuje od granice.</p>`],
        ["Srodno: brojanje jedinica", `
          <p>U zadatku ${`<a href="../leetcode_0233_number_of_digit_one/index.html#vodeca">Number of Digit One</a>`} se granica takođe prati po vodećoj cifri, a puni blokovi se računaju formulom. Tamo je pitanje koliko <b>cifara</b> ima, pa može i svako mesto za sebe. Ovde uslov povezuje dva udaljena mesta, i to više ne ide.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Binarna pretraga po rednom broju.</b> k-ti strobogramatičan broj date dužine može da se napiše pravo iz k, i brojevi tada rastu sa k. Granica se onda nađe polovljenjem. Tačno je, ali računa cele brojeve da bi došlo do onoga što cifre granice kažu odmah.</li>
          <li><b>Nabrajanje sa odsecanjem</b> grana van opsega. Na uskom opsegu bi pravilo mnogo manje brojeva, a na širokom skoro isto, jer tamo nema šta da se odseče.</li>
          <li><b>Pamćenje spiska svih 312.499 brojeva</b> i dve binarne pretrage. Dobro kad ima mnogo pitanja, ali traži 2,5 MB i jedno pravo nabrajanje na početku.</li></ul>`],
      ],
    },
  });
})();
