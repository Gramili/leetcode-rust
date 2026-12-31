// Total order for floats: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 330, MAX = 6, slotX = (i) => 16 + i * 123;
  const isNan = (x) => Number.isNaN(x.v);
  /** Mesta na liniji koju zadaje total_cmp, sleva nadesno. */
  const ZONES = ["-NAN", "-inf", "ispod nule", "-0.0", "0.0", "iznad nule", "inf", "NAN"];
  const zone = ({ v, neg }) => (Number.isNaN(v) ? (neg ? 0 : 7) : v === -Infinity ? 1 : v === Infinity ? 6 : v === 0 ? (neg ? 3 : 4) : v < 0 ? 2 : 5);
  /** a.total_cmp(b): manje od nule, nula ili više od nule. */
  const total = (a, b) => zone(a) - zone(b) || ([2, 5].includes(zone(a)) ? a.v - b.v : 0);
  /** a.partial_cmp(b): null je None. */
  const partial = (a, b) => (isNan(a) || isNan(b) ? null : a.v < b.v ? "Less" : a.v > b.v ? "Greater" : "Equal");
  const list = (a) => a.map((x) => x.text).join(", ");
  const ordered = (a) => { const out = []; for (const x of a) { let i = out.length; while (i && total(x, out[i - 1]) < 0) i--; out.splice(i, 0, x); } return out; };
  /** Mesta gde manji broj stoji iza većeg, bez obzira na ono što nije broj između njih. */
  const misplaced = (a) => a.filter((x, i) => !isNan(x) && a.slice(0, i).some((y) => !isNan(y) && y.v > x.v));

  const row = (a, y, look = () => "idle", h = 42) => a.map((x, i) => mark.cell(`v${x.id}`, slotX(i), y, 112, h, x.text, { size: 17, state: look(x, i) }));
  const out = (b) => (b ? box("out", { x: 16, y: 258, w: 728, h: 58 }, b[0], { size: 15, lines: [b[1]], state: b[2] }) : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Merenje koje nije broj", height: H,
    lead: "Prosečne temperature po satu treba urediti od najmanje ka najvećoj. U jednom satu senzor nije poslao ništa, a prosek od nula merenja nije broj.",
    article: [
      ["Šta se tačno traži", `
        <p>Uredi vrednosti od najmanje ka najvećoj. Ono što nije broj ne sme da poremeti ostale: brojevi moraju da budu ispravno poređani, a takve vrednosti smeju samo na kraj ili na početak. Program ne sme da padne.</p>
        <p>Na slici <code>NAN</code> znači isto što i konstanta <code>f64::NAN</code>. Rust takvu vrednost ispisuje kao <code>NaN</code>, uvek bez znaka. Slika je zato piše sa minusom kad ga ima, jer će to biti važno.</p>`],
      ["Odakle dođe", `
        <p>Retko je neko upiše. Nastane iz običnog računa: <code>0.0 / 0.0</code>, prosek praznog spiska, <code>inf - inf</code>, koren negativnog broja. Decimalno deljenje nulom ne obara program, za razliku od celobrojnog, nego vrati baš ovu vrednost i računanje ide dalje.</p>
        <p>Može da dođe i spolja: <code>"NaN".parse::&lt;f64&gt;()</code> uspeva.</p>`],
      ["Zašto sort() ne prolazi", `
        <p>Za cele brojeve se piše <code>all.sort()</code>. Za <code>f64</code> to je greška E0277, jer <code>f64</code> ima samo <code>PartialOrd</code>, a ne i <code>Ord</code>. Prevodilac time kaže: postoje dve vrednosti za koje ne znam koja ide prva. Rešenja se razlikuju po tome šta sa tom rečenicom urade.</p>
        <p>Šta je <code>f64</code> iznutra i zašto se zbirovi ne poklapaju, piše na stranici <a href="../../concepts/f64.html">f64</a>.</p>`],
    ],
    frames({ values }) {
      const f = [], want = ordered(values), nan = values.find(isNan), other = values.find((x) => !isNan(x)) ?? values[0], me = nan?.text ?? "NAN";
      f.push({ say: `Vrednosti iz unosa: ${code(list(values))}. Treba ih urediti od najmanje ka najvećoj.` });
      f.push({ on: nan?.id, src: true, say: `${nan ? `${code(me)} nije broj. Takva vrednost` : `Ovde su sve vrednosti brojevi, ali uvek može da stigne i ${code("NAN")}. Ta vrednost`} nastaje običnim računom: zbir praznog spiska je nula, broj merenja je nula, a ${code("0.0 / 0.0")} nema smislen rezultat.` });
      const asks = [`${me} < ${other.text}`, `${me} > ${other.text}`, `${me} == ${other.text}`];
      asks.forEach((_, i) => f.push({ on: nan?.id, src: true, asks: asks.slice(0, i + 1), say: i === 0 ? `Je li manja od ${code(other.text)}? Nije.` : i === 1 ? `Je li veća? Nije ni to.` : `Nije ni jednaka, pa ni samoj sebi. Na svako od tri pitanja odgovor je ${code("false")}, i zato iz poređenja ne može da se sazna gde joj je mesto.` }));
      f.push({ asks, on: nan?.id, src: true, out: [list(want), "brojevi po redu, ostalo na kraju ili na početku", "found"], answer: list(want), say: `Ovako treba da izgleda rezultat. Uređivanje radi samo ako za svake dve vrednosti postoji odgovor, pa za ovu odgovor neko mora da <b>smisli</b>.` });
      return f;
    },
    draw(f, { values }) {
      const m = [label("l", 16, 26, "proseci po satu"), ...row(values, 38, (x) => (x.id === f.on ? "compare" : "idle"))];
      if (f.src) m.push(...box("src", { x: 16, y: 104, w: 235, h: 58 }, "0.0 / 0.0", { size: 16, lines: ["zbir / broj merenja"], state: f.asks ? "seen" : "active" }), mark.link("s", 254, 133, 286, 133, { arrow: true, state: f.asks ? "idle" : "active" }), mark.cell("nan", 290, 112, 110, 42, "NAN", { size: 17, state: "compare" }));
      (f.asks ?? []).forEach((q, i) => m.push(...box(`q${i}`, { x: 16 + i * 246, y: 182, w: 236, h: 56 }, q, { size: 15, lines: ["false"], state: !f.out && i === f.asks.length - 1 ? "active" : "seen" })));
      return [...m, ...out(f.out)];
    },
  };

  // ---------- uređivanje umetanjem ----------
  /** Svako poređenje po jedan kadar; `none` kaže šta se radi kad je odgovor None (null je pad). */
  const insertion = (values, none, visit) => {
    const a = [...values];
    for (let i = 1; i < a.length; i++) for (let j = i; j > 0; j--) {
      const x = a[j], y = a[j - 1], raw = partial(x, y), ans = raw ?? none;
      if (visit({ a: [...a], x, y, raw, ans }) === false) return a;
      if (ans !== "Less") break;
      a[j] = y; a[j - 1] = x;
    }
    return a;
  };
  const board = (f) => {
    const m = [label("l", 16, 26, f.title ?? "niz koji se uređuje"), ...row(f.a, 38, (x) => (f.bad?.includes(x.id) ? "compare" : f.x === x.id ? "active" : f.y === x.id ? "compare" : f.done ? "seen" : "idle"))];
    if (f.pair) {
      m.push(...box("c", { x: 16, y: 130, w: 250, h: 66 }, f.pair, { size: 16, lines: ["a.partial_cmp(b)"], state: "active" }), mark.link("c1", 269, 163, 307, 163, { arrow: true, state: "active" }),
        ...box("r", { x: 310, y: 130, w: 180, h: 66 }, f.raw ? `Some(${f.raw})` : "None", { size: 16, lines: ["Option<Ordering>"], state: f.raw ? "seen" : "compare" }), mark.link("c2", 493, 163, 531, 163, { arrow: true, state: f.raw ? "active" : "compare" }),
        ...box("e", { x: 534, y: 130, w: 210, h: 66 }, f.ans ?? "panic", { size: 16, lines: [f.effect], state: f.raw ? "found" : "compare" }));
    }
    return [...m, ...out(f.out)];
  };
  const WHERE = { Less: "zameni mesta", Greater: "ostaje gde jeste", Equal: "ostaje gde jeste" };
  const TELL = { Less: "manje je, pa ide ispred", Greater: "veće je, pa ostaje iza", Equal: "jednako je, pa ostaje iza" };

  // ---------- 1. unwrap ----------
  const LINE1 = "all.sort_by(|a, b| a.partial_cmp(b).unwrap());";
  const unwrap = {
    id: "unwrap", tab: "1. unwrap", name: "partial_cmp i unwrap", file: "with_unwrap", title: "Radi do prve vrednosti koja nije broj", height: H,
    lead: "<code>partial_cmp</code> vraća <code>Option</code>, a <code>sort_by</code> hoće <code>Ordering</code>. Najkraći most između njih je <code>unwrap</code>.",
    pro: "Kratko, i glasno prijavi da podatak nije broj", con: "Jedno prazno merenje obori ceo izveštaj, i to daleko od mesta gde je nastalo",
    article: [
      ["Šta ovaj red tvrdi", `
        <p>„Među ovim vrednostima nikad nema one koja nije broj.“ Dok to važi, rezultat je tačan. Tvrdnja je o <i>podacima</i>, a zapisana je u kodu koji podatke ne proverava.</p>`],
      ["Kada pukne", `
        <p>Sa dva ili više članova svaki član učestvuje u bar jednom poređenju, pa je dovoljna jedna takva vrednost, bilo gde u nizu. Sa jednim članom poređenja nema i program prođe. Poruka je <code>called \`Option::unwrap()\` on a \`None\` value</code>: ne kaže ni koja je vrednost ni koji sat.</p>`],
      ["Kada je ovo ipak dobar izbor", `
        <p>Kad takva vrednost znači grešku u programu, pad je bolji od pogrešnog izveštaja. Ali i tada je jasnije proveriti pri ulazu, ili napisati <code>expect("proseci su provereni pri čitanju")</code>. Razlika između greške u podacima i greške u programu je tema stranice <a href="../question_mark/index.html">Question mark instead of unwrap</a>.</p>`],
      ["Red poređenja na slici", `
        <p>Slika uređuje umetanjem: svaki član klizi ulevo dok ne naiđe na manji ili jednak. Tako <code>sort_by</code> danas radi sa kratkim nizovima, i provereno je na rustc 1.91 da daje isti redosled. Dokumentacija to ne obećava, pa se na red poređenja ne treba oslanjati.</p>`],
    ],
    frames({ values }) {
      const f = [{ a: values, hl: [LINE1], say: `Za svaki par ${code("sort_by")} pita koji ide prvi. ${code("partial_cmp")} sme da odgovori i „ne znam“, a ${code("unwrap")} taj odgovor ne prihvata.` }];
      let crash = false;
      const end = insertion(values, null, ({ a, x, y, raw, ans }) => {
        f.push({ a, x: x.id, y: y.id, pair: `${x.text} ? ${y.text}`, raw, ans, effect: raw ? WHERE[ans] : "ceo program staje", hl: [LINE1], say: raw ? `${code(x.text)} i ${code(y.text)}: ${TELL[ans]}.` : `${code(x.text)} i ${code(y.text)} se ne mogu uporediti. Odgovor je ${code("None")}, a ${code("unwrap")} nad njim obara program.` });
        if (!raw) { crash = true; return false; }
      });
      if (crash) f.push({ a: end, title: "niz je ostao poluuređen", out: ["panic", "called `Option::unwrap()` on a `None` value", "compare"], hl: [LINE1], say: `Ovo je cela poruka. Pominje ${code("Option")}, koji je u kodu samo prolazna vrednost, a ne pominje ni merenje ni sat.` },
        { a: end, bad: values.filter(isNan).map((x) => x.id), title: "krivo je ovo merenje", out: ["panic", "izveštaja nema ni za ispravne sate", "compare"], answer: "panic", hl: ["pub fn sorted(values: &[f64]) -> Vec<f64> {"], say: `Ispravnih brojeva je bilo ${code(values.filter((x) => !isNan(x)).length)}, i ni oni nisu poređani. Iz potpisa se ne vidi da funkcija može da padne.` });
      else f.push({ a: end, done: true, out: [list(end), "sve vrednosti su bile brojevi", "found"], answer: list(end), hl: ["pub fn sorted(values: &[f64]) -> Vec<f64> {"], say: `Rezultat je tačan. Sa ovakvim unosom kod prođe svaku probu, i čeka prvi sat bez merenja.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. Equal ----------
  const LINE2 = "all.sort_by(|a, b| a.partial_cmp(b).unwrap_or(Ordering::Equal));";
  const equal = {
    id: "jednako", tab: "2. Kao jednako", name: "unwrap_or(Equal)", file: "as_equal", title: "Pad je nestao, a redosled takođe", height: H,
    lead: "Popravka koja se najčešće nađe: ako se dve vrednosti ne mogu uporediti, neka budu jednake. Program više ne pada kod kratkih nizova, ali brojevi oko te vrednosti ostaju neuređeni.",
    pro: "Nijedna: sve što daje, daje i total_cmp", con: "Tiho pogrešan redosled brojeva, a kod dužih nizova i dalje pad",
    article: [
      ["Zašto „jednako“ nije bezazleno", `
        <p>Jednakost mora da se prenosi: ako je a jednako b, i b jednako c, onda je a jednako c. Ovde je 21.5 „jednako“ sa <code>NAN</code>, i <code>NAN</code> je „jednako“ sa 18.0, a 21.5 i 18.0 nisu jednaki. Takvo poređenje nije poredak.</p>
        <p>Uređivanje se oslanja baš na prenošenje. Kad zna da je neko veće od suseda, ne pita i za sve levo od njega. Zato <code>NAN</code> radi kao zid: član koji klizi ulevo stane čim naiđe na njega.</p>`],
      ["Šta kaže dokumentacija", `
        <p>Za <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by" target="_blank" rel="noopener"><code>sort_by</code></a>: ako poređenje nije potpun poredak, funkcija <b>sme da padne</b>, a i kad ne padne, redosled <b>nije određen</b>. Garantuje se jedino da su svi članovi i dalje tu.</p>
        <p>To nije samo upozorenje. U probi sa nizovima od 50 članova, gde otprilike svaki deseti nije broj, program je pao kod 981 od 1000 nizova, uz poruku <i>user-provided comparison function does not correctly implement a total order</i>. Test <code>longer_input_may_panic</code> proverava da se pad zaista javlja.</p>`],
      ["Dakle, pad nije ni uklonjen", `
        <p>Sa pet članova iz testa sve prolazi, a sa pedeset iz stvarnog rada program padne. To je gore nego <code>unwrap</code>, koji bar pada odmah i uvek.</p>`],
      ["Ista greška sa drugim licem", `
        <p><code>max_by(|a, b| a.partial_cmp(b).unwrap_or(Equal))</code> ne može da padne, ali odgovor zavisi od toga gde stoji vrednost koja nije broj. Binarna pretraga nad ovako „uređenim“ nizom može da promaši broj koji u nizu postoji.</p>`],
    ],
    frames({ values }) {
      const f = [{ a: values, hl: [LINE2], say: `Isti red, samo ${code("None")} više ne obara program nego postaje ${code("Equal")}.` }];
      const end = insertion(values, "Equal", ({ a, x, y, raw, ans }) => {
        f.push({ a, x: x.id, y: y.id, pair: `${x.text} ? ${y.text}`, raw, ans, effect: WHERE[ans], hl: [LINE2], say: raw ? `${code(x.text)} i ${code(y.text)}: ${TELL[ans]}.` : `${code(x.text)} i ${code(y.text)} se ne mogu uporediti, pa se <b>proglase jednakim</b>. ${code(x.text)} staje ovde i ne pita ko je dalje levo.` });
      });
      const bad = misplaced(end), before = bad.length ? end.find((y) => !isNan(y) && y.v > bad[0].v) : null;
      f.push({ a: end, done: true, bad: bad.map((x) => x.id), title: "vraćeni niz", out: [list(end), bad.length ? "nije uređeno, a greške nema" : "brojevi su po redu", bad.length ? "compare" : "found"], answer: list(end), hl: ["pub fn sorted(values: &[f64]) -> Vec<f64> {"], say: bad.length ? `${code(before.text)} stoji ispred ${code(bad[0].text)}, iako je veće. Između njih je bio „zid“ i nikad nisu upoređeni. Ko odavde uzme prvi član kao najmanji, dobija pogrešan broj.` : values.some(isNan) ? `Ovog puta su brojevi po redu, ali zato što je takav bio raspored na ulazu. Isti brojevi drugim redom daju neispravan rezultat.` : `Bez vrednosti koja nije broj ${code("unwrap_or")} se nikad ne upotrebi, pa je rezultat tačan.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. total_cmp ----------
  const zoneX = (i) => 16 + i * 92;
  const totalScene = {
    id: "total", tab: "3. total_cmp", name: "f64::total_cmp", file: "total", title: "Svaka vrednost ima svoje mesto", height: H, best: true,
    lead: "Standardna biblioteka već ima poredak u kome za svake dve vrednosti postoji odgovor. Uz njega je <code>sort_by</code> isti jedan red, samo bez <code>Option</code>.",
    pro: "Jedan red, bez pada i bez izgubljenog redosleda; odgovor je isti ma kako ulaz bio poređan", con: "Vrednost koja nije broj ostaje u nizu, i to na početku ako ima znak minus; -0.0 nije isto što i 0.0",
    article: [
      ["Ideja", `
        <p>Umesto pitanja „koja je veća“ postavlja se pitanje „koja je levo na dogovorenoj liniji“. Linija ima mesto za sve što <code>f64</code> može da zapiše. Redosled je propisan standardom IEEE 754 pod imenom <i>totalOrder</i>, i ceo je ispisan u <a href="https://doc.rust-lang.org/std/primitive.f64.html#method.total_cmp" target="_blank" rel="noopener">dokumentaciji</a>.</p>`],
      ["Zašto je sada tačno", `
        <p>Mesto na liniji ne zavisi od toga sa kim se vrednost poredi. Zato se odgovori ne mogu protivrečiti: ako je a levo od b, i b levo od c, a je levo od c. To je sve što <code>sort_by</code> traži, pa ni kod dugih nizova nema pada.</p>
        <p>Za obične brojeve, bez dve vrste nule, redosled je isti kao kod <code>&lt;</code>. Test <code>all_agree_on_plain_numbers</code> to proverava na slučajnim nizovima.</p>`],
      ["Znak ispred vrednosti koja nije broj", `
        <p>I takva vrednost ima znak. <code>-NAN</code> je na samom <b>početku</b>, ispod minus beskonačnog. A po dokumentaciji znak rezultata računa nije propisan. Na ovom računaru je isti program, prosek praznog spiska, dao znak minus kad je preveden bez optimizacija, a plus kad je preveden sa njima.</p>
        <p>Zato ne računaj na to da su takve vrednosti na kraju. Ako su ti bitni samo brojevi, izbaci ostalo pre uređivanja: <code>all.retain(|v| !v.is_nan())</code>. To je nacrtano u tabu „Dublje“.</p>`],
      ["Dve nule", `
        <p><code>0.0 == -0.0</code> je tačno, a <code>total_cmp</code> stavlja <code>-0.0</code> ispred. Kod uređivanja to ne smeta. Smeta kad se posle traži: <code>binary_search_by(|v| v.total_cmp(&amp;0.0))</code> neće naći <code>-0.0</code>. Ako obe nule treba da budu ista vrednost, dodaj <code>+ 0.0</code> pri ulazu; test <code>two_zeros</code> pokazuje da to od <code>-0.0</code> napravi <code>0.0</code>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>f64::total_cmp</code> prima <code>&amp;self</code> i <code>&amp;f64</code>, baš ono što daje <code>sort_by</code>, pa se prosleđuje bez zatvorenja.</li>
        <li>Opadajuće: <code>sort_by(|a, b| b.total_cmp(a))</code>.</li>
        <li>Po polju strukture: <code>rows.sort_by(|a, b| a.mean.total_cmp(&amp;b.mean))</code>. <code>sort_by_key</code> ovde ne može, jer ključ mora da ima <code>Ord</code>.</li></ul>`],
    ],
    frames({ values }) {
      const f = [{ at: 0, hl: ["all.sort_by(f64::total_cmp);"], say: `Linija ima mesto za svaku vrednost koju ${code("f64")} može da zapiše. ${code("total_cmp")} kaže koja je od dve levo na njoj.` }], twoZeros = values.some((x) => zone(x) === 3) && values.some((x) => zone(x) === 4);
      values.forEach((x, i) => {
        const z = zone(x), same = values.slice(0, i).filter((y) => zone(y) === z);
        const why = z === 7 ? `je na desnom kraju, desno i od beskonačnog. Nije broj, ali mesto ima` : z === 0 ? `ima znak minus, pa ide na levi kraj, ispred svih brojeva` : z === 3 ? `ima svoje mesto, neposredno ispred obične nule` : z === 1 || z === 6 ? `je beskonačno, i stoji ${z === 1 ? "levo" : "desno"} od svih konačnih brojeva` : z === 4 ? `je između negativnih i pozitivnih brojeva` : same.length ? `ide među ostale brojeve ${z === 2 ? "ispod" : "iznad"} nule, po veličini` : `je običan broj ${z === 2 ? "ispod" : "iznad"} nule`;
        f.push({ at: i + 1, on: x.id, hl: ["all.sort_by(f64::total_cmp);"], say: `${code(x.text)} ${why}.` });
      });
      const end = ordered(values);
      f.push({ at: values.length, end: true, a: end, out: [list(end), "svaki par ima odgovor", "found"], answer: list(end), hl: ["pub fn sorted(values: &[f64]) -> Vec<f64> {"], say: `Linija pročitana sleva nadesno je rezultat. ${values.some((x) => zone(x) === 0) ? `Prvi član nije broj: ko traži najmanju temperaturu, mora prvo da izbaci takve vrednosti.` : values.some(isNan) ? `Brojevi su po redu, a ono što nije broj stoji iza njih i nikome ne smeta.` : twoZeros ? `Dve nule su i dalje različite vrednosti, iako ih ${code("==")} smatra jednakim.` : `Za obične brojeve to je isti redosled koji daje ${code("<")}.`}` });
      return f;
    },
    draw(f, { values }) {
      const m = [label("l", 16, 26, f.end ? "uređeno" : "vrednosti iz unosa"), ...ZONES.map((t, i) => mark.cell(`z${i}`, zoneX(i), 92, 88, 32, t, { size: 13, state: !f.end && f.on != null && zone(values.find((x) => x.id === f.on)) === i ? "active" : "seen" }))];
      if (f.end) return [...m, ...row(f.a, 38, () => "found"), ...out(f.out)];
      values.slice(f.at).forEach((x) => m.push(mark.cell(`v${x.id}`, slotX(x.id), 38, 112, 42, x.text, { size: 17, state: "idle" })));
      const placed = values.slice(0, f.at);
      ZONES.forEach((_, z) => ordered(placed.filter((x) => zone(x) === z)).forEach((x, i) => m.push(mark.cell(`v${x.id}`, zoneX(z) + 4, 132 + i * 32, 80, 28, x.text, { size: 14, state: x.id === f.on ? "active" : "seen" }))));
      return m;
    },
  };

  // ---------- 4. omotač ----------
  const wrapper = {
    id: "omotac", tab: "4. Omotač sa Ord", name: "Omotač sa Ord", file: "wrapper", title: "Isti poredak, ali kao osobina tipa", height: H,
    lead: "<code>sort_by</code> prima poređenje kao argument. <code>BTreeMap</code>, <code>BTreeSet</code> i <code>BinaryHeap</code> ga ne primaju: traže tip koji ga već ima.",
    pro: "Decimalan broj postaje ključ mape i član gomile; poredak se piše jednom", con: "Četiri impl bloka i umotavanje na svakom ulazu i izlazu; za jedno uređivanje je suvišno",
    article: [
      ["Ideja", `
        <p><code>Total</code> je struktura sa jednim poljem, čiji <code>Ord</code> zove <code>total_cmp</code>. Od tog trenutka sve što traži <code>Ord</code> radi: <code>sort</code>, <code>max</code>, <code>BTreeMap</code>, <code>BinaryHeap</code>, i <code>Reverse</code> oko njega. Tuđem tipu <code>f64</code> ne možeš sam da dodaš <code>Ord</code>, i zato je omotač jedini put; zašto, piše na stranici <a href="../blanket_impl/index.html">Blanket implementation</a>.</p>`],
      ["Zašto se PartialEq ne izvodi", `
        <p><code>derive(PartialEq)</code> bi poredio polja sa <code>==</code>. Tada je <code>Total(NAN)</code> različit od samog sebe, iako <code>cmp</code> kaže <code>Equal</code>, a <code>0.0</code> i <code>-0.0</code> su jednaki, iako <code>cmp</code> kaže da nisu. Dokumentacija <code>Ord</code> traži da se te metode slažu, pa se ovde i <code>eq</code> i <code>partial_cmp</code> svode na <code>cmp</code>.</p>
        <p>Prevodilac to ne proverava, a u probi nije ni Clippy. Isti problem sa drugim parom je na stranici <a href="../hash_eq_contract/index.html">Hash and Eq that agree</a>.</p>`],
      ["Gomila", `
        <p><code>BinaryHeap&lt;Total&gt;</code> daje najveću vrednost, a <code>BinaryHeap&lt;Reverse&lt;Total&gt;&gt;</code> najmanju. Vrednost koja nije broj je iznad svih, pa iz prve izađe <b>prva</b>. Test <code>works_as_key_and_in_a_heap</code> to pokazuje. Ako ne sme da uđe, konstruktor neka je odbije.</p>`],
      ["Zamke", `
        <ul><li><b>Ključ koji je rezultat računa.</b> <code>0.1 + 0.2</code> i <code>0.3</code> su dva ključa. Omotač rešava poredak, a ne zaokruživanje.</li>
        <li><b>Dve nule su dva ključa.</b> Primer „Dve nule“ to pokazuje.</li>
        <li><b><code>Hash</code>.</b> Ako zatreba i on, izvedi ga iz <code>to_bits()</code>. To se slaže sa <code>total_cmp</code>, jer su jednaki samo isti bitovi.</li></ul>`],
    ],
    frames({ values }) {
      const INS = "*counts.entry(Total(value)).or_insert(0) += 1;", map = [], f = [];
      f.push({ at: 0, map: [], hl: ["impl Ord for Total {", "self.0.total_cmp(&other.0)"], say: `Poređenje je sada deo tipa ${code("Total")}. Mapa ga zove sama, kad god traži mesto za ključ.` });
      values.forEach((x, i) => {
        const old = map.find((e) => total(e.x, x) === 0);
        if (old) old.n++; else { map.push({ x, n: 1 }); map.sort((a, b) => total(a.x, b.x)); }
        const k = map.findIndex((e) => total(e.x, x) === 0), left = map[k - 1]?.x.text, right = map[k + 1]?.x.text;
        const zero = zone(x) === 3 || zone(x) === 4 ? map.find((e) => zone(e.x) === 7 - zone(x)) : null;
        f.push({ at: i + 1, on: old ? old.x.id : x.id, map: map.map((e) => ({ ...e })), hl: [INS], say: old ? `${code(x.text)} već postoji: ${code("cmp")} kaže ${code("Equal")}, pa se samo uveća brojač. ${isNan(x) ? "Sa običnim <code>==</code> ovaj ključ ne bi nikad našao samog sebe." : ""}` : `${code(`Total(${x.text})`)} je nov ključ${left && right ? `, između ${code(left)} i ${code(right)}` : left ? `, iza ${code(left)}` : right ? `, ispred ${code(right)}` : ""}.${zero ? ` ${code(zero.x.text)} je drugi ključ, iako ${code("==")} kaže da su iste.` : ""}` });
      });
      const end = map.flatMap((e) => Array.from({ length: e.n }, () => e.x));
      f.push({ at: values.length, map: map.map((e) => ({ ...e })), out: [list(end), `različitih ključeva: ${map.length}`, "found"], answer: list(end), hl: ["for (Total(value), count) in counted(values) {"], say: `Mapa se čita po redu ključeva, pa je rezultat isti kao kod ${code("total_cmp")}. Dobitak nije uređivanje, nego to što decimalan broj sada sme da bude ključ.` });
      return f;
    },
    draw(f, { values }) {
      const m = [label("l", 16, 26, "vrednosti iz unosa"), ...values.map((x, i) => mark.cell(`i${i}`, slotX(i), 38, 112, 42, x.text, { size: 17, state: !f.out && i === f.at - 1 ? "active" : i < f.at ? "seen" : "idle" })), label("l2", 16, 128, "BTreeMap<Total, usize>, po redu")];
      if (!f.map.length) m.push(mark.cell("none", slotX(0), 140, 112, 66, "prazna", { size: 14, state: "ghost" }));
      f.map.forEach((e, i) => m.push(...box(`k${e.x.id}`, { x: slotX(i), y: 140, w: 112, h: 66 }, e.x.text, { size: 16, lines: [`puta: ${e.n}`], state: f.out ? "found" : e.x.id === f.on ? "active" : "seen" })));
      return [...m, ...out(f.out)];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: total_cmp",
    verdict: () => `<p>Za uređivanje je <code>sort_by(f64::total_cmp)</code> kraći od svakog pogrešnog oblika, i jedini uz omotač daje odgovor za svake dve vrednosti. Omotač radi isto, ali se isplati tek kad je decimalan broj <b>ključ</b> ili član gomile.</p>
      <ul><li><b>Gde izabrano gubi:</b> ne govori ništa o vrednosti koja nije broj, samo je skloni na kraj ili na početak. Kad ona znači kvar senzora, treba je odbiti pri ulazu, pa je <code>Result</code> bolji od svakog uređivanja.</li>
      <li><b>I gde još:</b> <code>0.0</code> i <code>-0.0</code> razdvaja. Ko posle uređivanja uklanja duplikate ili traži nulu, mora prvo da ih izjednači.</li>
      <li><b><code>unwrap_or(Equal)</code></b> ne treba koristiti nikad: pogrešno poređa kratke nizove, a duge ume da obori.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Isti unos, četiri ishoda", `
        <table><thead><tr><th>unos</th><th>unwrap</th><th>kao jednako</th><th>total_cmp</th><th>omotač</th></tr></thead><tbody>
        <tr><td><code>21.5, 19.0, 23.0</code></td><td>tačno</td><td>tačno</td><td>tačno</td><td>tačno</td></tr>
        <tr><td><code>21.5, 19.0, NAN, 23.0, 18.0</code></td><td>pad</td><td>19.0 je prvo, a 18.0 iza njega</td><td>tačno</td><td>tačno</td></tr>
        <tr><td>50 članova, svaki deseti nije broj</td><td>pad</td><td>najčešće pad</td><td>tačno</td><td>tačno</td></tr>
        <tr><td><code>0.0, -0.0</code></td><td>red sa ulaza</td><td>red sa ulaza</td><td>-0.0 prvo</td><td>dva ključa</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>unwrap</th><th>total_cmp</th><th>omotač</th></tr></thead><tbody>
        <tr><td>najtopliji sat prvo</td><td>zameni <code>a</code> i <code>b</code></td><td>zameni <code>a</code> i <code>b</code></td><td><code>Reverse(Total(v))</code></td></tr>
        <tr><td>uredi satove po proseku</td><td>poredi polja, i dalje pada</td><td>poredi polja</td><td><code>sort_by_key(|r| Total(r.mean))</code></td></tr>
        <tr><td>broj sati po temperaturi</td><td>ne može</td><td>ne može</td><td>ključ u <code>BTreeMap</code></td></tr>
        <tr><td>stalno najviša od pristiglih</td><td>ne može</td><td>uređivati ponovo</td><td><code>BinaryHeap&lt;Total&gt;</code></td></tr>
        <tr><td>prazan sat prijavi kao grešku</td><td>pad bez objašnjenja</td><td>provera pre uređivanja</td><td>provera u konstruktoru</td></tr></tbody></table>`],
      ["Iz standardne biblioteke i paketa", `
        <ul><li><b><code>f64::max</code> i <code>f64::min</code></b> biraju treći odgovor: vrednost koja nije broj se zanemari. <code>fold(f64::NAN, f64::max)</code> zato daje najveći <i>broj</i>, dok <code>max_by(f64::total_cmp)</code> na istom unosu daje <code>NAN</code>. Test <code>extremes</code> poredi oba.</li>
        <li><b><a href="https://docs.rs/ordered-float/latest/ordered_float/" target="_blank" rel="noopener"><code>ordered-float</code></a></b> ima dva gotova omotača. <code>OrderedFloat</code> sve vrednosti koje nisu broj smatra jednakim i većim od ostalih, bez obzira na znak. <code>NotNan</code> ih odbija pri pravljenju. Paket nije korišćen ovde.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Celi brojevi umesto decimalnih.</b> Temperatura u desetinkama stepena kao <code>i32</code> ima <code>Ord</code>, <code>Hash</code> i tačne zbirove. Kad je broj decimala poznat, to je često najbolje, ali menja ceo program, a ne jedan red.</li>
        <li><b><code>is_nan</code> grane u zatvorenju.</b> Ručno napisan <code>total_cmp</code>, u kome se lako zaboravi slučaj kad obe vrednosti nisu broj.</li>
        <li><b><code>sort_unstable_by</code>.</b> Isto pravilo za poređenje, pa se bira iz drugih razloga.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const T = [{ x: 60, y: 120, w: 150, h: 54 }, { x: 305, y: 20, w: 150, h: 54 }, { x: 550, y: 120, w: 150, h: 54 }];
  const triangle = {
    label: "Tri odgovora koja ne mogu zajedno", height: 236,
    frames: () => [
      { on: 1, say: "Pravilo <code>unwrap_or(Equal)</code> kaže da je 21.5 jednako sa <code>NAN</code>." },
      { on: 2, say: "Isto pravilo kaže da je i 18.0 jednako sa <code>NAN</code>." },
      { on: 3, say: "Iz ta dva odgovora sledi da su 21.5 i 18.0 jednaki. A direktno pitanje kaže da nisu. Uređivanje sme da postavi bilo koja dva od tri pitanja, i svaki put zaključi nešto drugo." },
      { on: 4, say: "<code>total_cmp</code>: tri odgovora koji se slažu. Koja god dva da pitaš, treći iz njih sledi." },
    ],
    draw(f) {
      const good = f.on === 4, st = good ? "active" : "compare", s = (i) => (f.on >= i ? st : "ghost");
      const m = [...box("a", T[0], "21.5", { size: 17, state: f.on === 2 ? "seen" : "active" }), ...box("n", T[1], "NAN", { size: 17, state: "active" }), ...box("b", T[2], "18.0", { size: 17, state: f.on === 1 ? "idle" : "active" })];
      m.push(mark.link("l1", 175, 117, 302, 62, { arrow: good, state: s(1) }), mark.link("l2", 585, 117, 458, 62, { arrow: good, state: s(2) }), mark.link("l3", 547, 147, 213, 147, { arrow: f.on >= 3, state: f.on >= 3 ? "active" : "ghost" }));
      m.push(mark.text("t1", 215, 72, good ? "levo od" : "jednako", { anchor: "end", size: 14 }));
      if (f.on >= 2) m.push(mark.text("t2", 548, 72, good ? "levo od" : "jednako", { size: 14 }));
      if (f.on >= 3) m.push(mark.text("t3", 380, 136, good ? "levo od" : "manje od", { anchor: "middle", size: 14 }), mark.text("sum", 380, 214, good ? "18.0, pa 21.5, pa NAN" : "nije poredak", { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };
  const DAY = [["a", "21.5"], ["n", "-NAN"], ["b", "19.0"], ["c", "23.0"]], pickDay = (s) => [...s].map((k) => DAY.find(([q]) => q === k));
  const firstNan = {
    label: "Najmanja temperatura koja nije broj", height: 230,
    frames: () => [
      { a: "anbc", l: "prosek praznog sata, ovog puta sa znakom minus", say: "Prazan sat je opet dao vrednost koja nije broj, ali sa znakom minus. Koji će znak biti, dokumentacija ne obećava, a pri ispisu se ne vidi." },
      { a: "nbac", l: "sort_by(f64::total_cmp)", first: "n", say: "Uređivanje je ispravno: <code>-NAN</code> je levo od svega. Ali <code>first()</code>, koji je trebalo da bude najmanja temperatura, sada nije broj." },
      { a: "abc", l: "retain(|v| !v.is_nan())", say: "Zato prvo izbaci ono što nije broj. To je odluka o podacima, i treba da stoji u svom redu, a ne da zavisi od poretka." },
      { a: "bac", l: "sort_by(f64::total_cmp)", first: "b", say: "Posle toga prvi član jeste najmanja temperatura, sa kojim god znakom da je prazan sat stigao." },
    ],
    draw(f) {
      const m = [label("l", 16, 30, f.l)];
      pickDay(f.a).forEach(([k, t], i) => m.push(mark.cell(`d${k}`, 16 + i * 184, 48, 168, 48, t, { size: 18, state: k === f.first ? (k === "n" ? "compare" : "found") : k === "n" ? "compare" : "seen" })));
      if (f.first) m.push(mark.link("p", 100, 146, 100, 100, { arrow: true, state: "active" }), ...box("f", { x: 16, y: 150, w: 260, h: 58 }, "first()", { size: 16, lines: [f.first === "n" ? "nije broj" : "najmanja: 19.0"], state: f.first === "n" ? "compare" : "found" }));
      return m;
    },
  };

  LC.start({
    title: "Total order for floats", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Uređivanje decimalnih brojeva kad jedan nije broj: unwrap padne, „jednako“ tiho pogreši, a total_cmp ima odgovor za svaki par.",
    input: {
      fields: [{ id: "values", label: "vrednosti", size: 46 }],
      presets: [
        { label: "Prazan sat usred niza", values: { values: "21.5, 19, nan, 23, 18" } },
        { label: "Samo brojevi", values: { values: "21.5, 19, 23, 18" } },
        { label: "Nije broj, sa minusom", values: { values: "21.5, -nan, 19, 18" } },
        { label: "Dve nule", values: { values: "0, -0, 0, -3.5" } },
        { label: "Dva prazna sata", values: { values: "nan, 20, nan, 18.5, inf, -inf" } },
      ],
      parse({ values }) {
        const all = values.split(",").map((t) => t.trim()).filter(Boolean).map((t, id) => {
          const l = t.toLowerCase(), neg = l.startsWith("-"), name = l.replace("-", "");
          if (name === "nan") return { id, v: NaN, neg, text: neg ? "-NAN" : "NAN" };
          if (name === "inf") return { id, v: neg ? -Infinity : Infinity, neg, text: l };
          if (!/^\d{1,3}(\.\d)?$/.test(name)) throw new Error(`„${t}“: piši broj do 999.9 sa najviše jednom decimalom, ili nan, -nan, inf, -inf.`);
          return { id, v: Number(l), neg, text: `${neg ? "-" : ""}${Number(name).toFixed(1)}` };
        });
        if (all.length < 2 || all.length > MAX) throw new Error(`Za prikaz: od 2 do ${MAX} vrednosti, odvojenih zarezom.`);
        return { values: all };
      },
      random(rnd) {
        const some = ["nan", "nan", "-nan", "inf", "-inf", "0", "-0", "18", "19.5", "21.5", "23", "-4", "-7.5"];
        return this.parse({ values: Array.from({ length: 2 + Math.floor(rnd() * (MAX - 1)) }, () => some[Math.floor(rnd() * some.length)]).join(", ") });
      },
      // „Kao jednako“ se proverava ponovljenim umetanjem; ostali moraju da poređaju brojeve i zadrže sve članove.
      valid({ values }, answer, scene) {
        const nan = values.filter((x) => Number.isNaN(x.v)).length;
        if (scene.id === "unwrap" && nan) return answer === "panic";
        if (scene.id === "jednako") {
          const a = [];
          for (const x of values) { let i = a.length; while (i > 0 && x.v < a[i - 1].v) i--; a.splice(i, 0, x); }
          return answer === a.map((x) => x.text).join(", ");
        }
        const got = answer.split(", "), nums = got.filter((t) => !t.includes("NAN")).map((t) => (t.endsWith("inf") ? (t[0] === "-" ? -Infinity : Infinity) : Number(t)));
        const outside = got.slice(got.findIndex((t) => !t.includes("NAN"))).join().replace(/(,NAN)+$/, "");
        const same = [...got].sort().join() === values.map((x) => x.text).sort().join();
        return same && nums.every((x, i) => !i || nums[i - 1] <= x) && (!nums.length || !outside.includes("NAN"));
      },
    },
    scenes: [task, unwrap, equal, totalScene, wrapper],
    compare,
    deep: {
      title: "Total order for floats, dublje",
      figures: { "Struktura": triangle, "Rešenje": firstNan },
      article: [
        ["Problem", `
          <p>Uređivanje, gomila i mapa po redu počivaju na jednoj pretpostavci: za svake dve vrednosti postoji odgovor, i odgovori se međusobno slažu. Kod <code>f64</code> jedna vrednost tu pretpostavku ruši. Rust to pokaže već pri prevođenju, ali mnoge popravke samo ućutkaju prevodioca, a pretpostavku i dalje krše.</p>`],
        ["Rešenje", `
          <p>Upotrebi poredak koji je zaista potpun, <code>total_cmp</code>, a pitanje „šta sa vrednošću koja nije broj“ reši posebno i vidljivo. To su dve odluke. Prva je tehnička i uvek ista. Druga zavisi od posla: izbaciti, odbiti unos ili prikazati kao „nema podatka“.</p>
          <p>Slika pokazuje šta se desi kad se druga odluka prećuti.</p>`],
        ["Analogija", `
          <p>Trka u kojoj jedan takmičar nije stigao na cilj. Sudija koji ga proglasi izjednačenim sa svakim koga pitaju, ne može da napravi listu. Pravilnik zato kaže: ko nije završio, ide na kraj liste sa oznakom. Mesto na listi ima svako, a da li se takav računa u prosek ekipe, posebno je pravilo.</p>`],
        ["Struktura", `
          <ul><li><b><code>PartialOrd</code></b>: poređenje koje sme da kaže „ne znam“. Ima ga <code>f64</code>.</li>
          <li><b><code>Ord</code></b>: poređenje koje uvek ima odgovor. Traže ga <code>sort</code>, <code>BTreeMap</code> i <code>BinaryHeap</code>.</li>
          <li><b><code>f64::total_cmp</code></b>: potpun poredak kao metoda, bez trait-a.</li>
          <li><b><code>Total</code></b>: tip koji tu metodu pretvara u <code>Ord</code>.</li></ul>
          <p>Slika pokazuje šta „odgovori se slažu“ tačno znači, na tri vrednosti iz početnog primera.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Svako uređivanje, najveća ili najmanja vrednost, i binarna pretraga nad <code>f64</code> i <code>f32</code>.</li>
          <li>Omotač: red po prioritetu sa decimalnom cenom, ili brojanje po izmerenoj vrednosti.</li></ul>
          <p>Ne treba kad je decimalan broj samo zapis za nešto što se broji: novac u parama i temperatura u desetinkama su celi brojevi.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>partial_cmp</code> u celom projektu. Skoro svako mesto u <code>sort_by</code>, <code>max_by</code> i <code>min_by</code> može da postane <code>total_cmp</code>.</li>
          <li>Za svako se pitaj šta tu znači vrednost koja nije broj. Ako ne sme da postoji, proveri je pri ulazu.</li>
          <li>Ako se rezultat koristi preko <code>first</code> ili <code>last</code>, izbaci takve vrednosti pre uređivanja.</li>
          <li>Za ključ napravi omotač i svedi sve četiri metode na <code>cmp</code>.</li>
          <li>Dodaj test sa <code>f64::NAN</code> u sredini niza i još jedan sa <code>-f64::NAN</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>sort_by(f64::total_cmp)</code> je kraći od oba pogrešna oblika.</li>
          <li><b>Za:</b> isti skup vrednosti uvek daje isti niz, ma kojim redom stigao.</li>
          <li><b>Protiv:</b> poredak se ne slaže sa <code>==</code>: dve nule su različite, a <code>NAN</code> je jednak sebi.</li>
          <li><b>Protiv:</b> vrednost koja nije broj preživi, i može da stigne u izveštaj kao prva ili poslednja.</li></ul>`],
        ["Kako radi iznutra", `
          <p>Bitovi pozitivnih decimalnih brojeva, pročitani kao ceo broj, već idu od najmanjeg ka najvećem. Kod negativnih je redosled obrnut, pa se njima svi bitovi osim znaka prvo obrnu. Posle toga je dovoljno jedno poređenje celih brojeva <code>i64</code>. Zato mesto na liniji ima i ono što nije broj: i to je neki raspored bitova.</p>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: drugi ugovor između trait-ova koji prevodilac ne proverava.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: omotač kao poseban tip, i kada se isplati.</li>
          <li><a href="../option_combinators/index.html"><b>Option combinators</b></a>: kada je <code>unwrap_or</code> pravi izbor, a kada krije pitanje.</li>
          <li><a href="../../data_structures/binary_heap/index.html"><b>Binary heap</b></a>: šta gomila radi sa poređenjem koje dobije.</li>
          <li><a href="../../concepts/ordering.html"><b>Ordering</b></a> i <a href="../../concepts/sort-by.html"><b>sort_by</b></a>: osnovna pravila za poređenje.</li><li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: kad je <code>unwrap</code> opravdan, a kad je NaN očekivan kvar.</li><li><a href="../../memory/float_bits/index.html"><b>Floats in memory</b></a>: od kojih je bitova broj sastavljen, i zašto NaN nije jednak sebi.</li><li><a href="../multi_key_order/index.html"><b>Multi-key ordering</b></a>: kad je decimalan broj samo jedan od više ključeva, <code>total_cmp</code> ide kao red u lancu <code>then_with</code>.</li><li><a href="../cached_sort_key/index.html"><b>Cached sort key</b></a>: ključ koji se menja usred ređanja takođe kvari poredak.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/primitive.f64.html#method.total_cmp" target="_blank" rel="noopener">f64::total_cmp</a>, <a href="https://doc.rust-lang.org/std/primitive.f32.html#nan-bit-patterns" target="_blank" rel="noopener">NaN bit patterns</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by" target="_blank" rel="noopener">slice::sort_by</a> i <a href="https://doc.rust-lang.org/std/cmp/trait.Ord.html" target="_blank" rel="noopener">Ord</a>.</p>`],
      ],
    },
  });
})();
