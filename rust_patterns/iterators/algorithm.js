// Iterators instead of index loop: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const signed = (x) => (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : "0");
  const jumps = (v) => v.slice(1).map((x, i) => x - v[i]);
  const best = (v, upto = v.length) => { const j = jumps(v).slice(0, upto); return j.length ? Math.max(...j) : null; };
  const some = (b) => (b == null ? "None" : `Some(${b})`);
  const CW = 60, GAP = 22, left = (i, n) => (W - (n * (CW + GAP) - GAP)) / 2 + i * (CW + GAP);
  const cells = (v, y, look = () => "idle") => v.map((x, i) => mark.cell(`c${i}`, left(i, v.length), y, CW, 40, x, { size: 17, state: look(i) }));
  const same = (i, b, j) => (b == null ? `To je prvi par, pa je ${code(signed(j))} za sada najveći.` : j > b ? `Više je od ${code(signed(b))}, pa je ovo nov najveći.` : `Nije više od ${code(signed(b))}.`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći porast između dva merenja", height: 320,
    lead: "Senzor daje brojeve jedan za drugim. Traži se najveći porast od jednog merenja do sledećeg.",
    article: [
      ["Šta se tačno traži", `
        <p>Za svaka dva susedna merenja računa se razlika, sledeće manje prethodno, i vraća se najveća. Ako sve opada, najveća je negativna, i to je ispravan odgovor. Ako merenja nema, ili je samo jedno, razlike ne postoje, pa je odgovor <code>None</code>.</p>`],
      ["Gde je klopka", `
        <p>Parova je za jedan manje nego merenja, kao što ograda od šest stubova ima pet polja. Svaka petlja koja to računa rukom mora da oduzme jedinicu, i mora da se seti šta ta jedinica radi kad je niz prazan.</p>`],
    ],
    frames(input) {
      const { v } = input, j = jumps(v), n = v.length, f = [];
      f.push({ upto: 0, say: n ? `Merenja: ${code(n)}. Visina stuba je izmerena vrednost.` : "Senzor još ništa nije poslao. I to je dozvoljen ulaz." });
      j.forEach((x, i) => f.push({ upto: i + 1, say: `Od ${code(v[i])} do ${code(v[i + 1])} promena je ${code(signed(x))}.` }));
      f.push({ upto: j.length, done: true, say: j.length ? `Najveća je ${code(signed(best(v)))}.` : `Nema nijednog para suseda, pa najveća promena ne postoji: ${code("None")}.` });
      f.push({ upto: j.length, done: true, fence: true, answer: some(best(v)), say: n ? `Merenja je ${code(n)}, a parova ${code(n - 1)}. To „manje jedan“ neko mora da napiše, i neko mora da se seti praznog niza.` : `Merenja je ${code(0)}. Račun „parova je za jedan manje“ ovde daje −1, a takav broj parova ne postoji.` });
      return f;
    },
    draw(f, input) {
      const { v } = input, n = v.length, j = jumps(v), b = best(v), m = [], base = 210;
      const lo = Math.min(0, ...v), span = Math.max(1, Math.max(0, ...v) - lo), h = (x) => 14 + 120 * (x - lo) / span;
      v.forEach((x, i) => {
        const on = f.done ? b != null && (j[i] === b || j[i - 1] === b) : f.upto > 0 && (i === f.upto || i === f.upto - 1);
        m.push(mark.cell(`s${i}`, left(i, n) + 8, base - h(x), CW - 16, h(x), "", { state: on ? (f.done ? "found" : "active") : "seen" }), mark.text(`t${i}`, left(i, n) + CW / 2, base - h(x) - 8, x, { anchor: "middle", size: 14 }));
      });
      j.slice(0, f.upto).forEach((x, i) => m.push(mark.cell(`d${i}`, left(i, n) + CW + GAP / 2 - 25, 224, 50, 26, signed(x), { size: 13, round: true, state: f.done && x === b ? "found" : !f.done && i === f.upto - 1 ? "active" : "idle" })));
      if (!n) m.push(mark.text("e", W / 2, 130, "nema merenja", { anchor: "middle", size: 17 }));
      if (f.fence) m.push(mark.text("f", W / 2, 296, n ? `merenja: ${n}, parova: ${n - 1}` : "merenja: 0, parova: 0 - 1 = ?", { anchor: "middle", size: 17, cls: "strong" }));
      else if (f.done) m.push(mark.text("f", W / 2, 296, some(b), { anchor: "middle", size: 17, cls: "strong" }));
      return m;
    },
  };

  const status = (m, b, hot) => m.push(label("bl", 24, 236, "best"), mark.cell("best", 80, 214, 130, 36, some(b), { size: 15, state: hot ?? "idle" }));

  // ---------- 1. indeksi ----------
  const indices = {
    id: "indeksi", tab: "1. Indeksi", name: "Petlja po indeksu", file: "indices", title: "Petlja broji mesta, pa po mestu čita vrednost", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Petlja ide po <code>i</code>, a čita <code>v[i]</code> i <code>v[i + 1]</code>. Zato kraj mora da bude <code>v.len() - 1</code>, i tu se krije pad na praznom nizu.",
    pro: "Poznato svakome; indeks je odmah tu ako treba i mesto, a ne samo vrednost", con: "Granicu računaš sam; prazan niz obara program, a svako čitanje ima proveru granice",
    article: [
      ["Šta je ovde posao, a šta prateći radovi", `
        <p>Posao je: uzmi dva suseda, oduzmi, zapamti najveće. Prateći radovi su: kreni od nule, stani na pravom mestu, dodaj jedan za suseda. Program mora da uradi tačno oba, a greške su skoro uvek u drugom delu.</p>`],
      ["Zašto prazan niz obara program", `
        <p>Dužina je <code>usize</code>, broj bez znaka. <code>0 - 1</code> u njemu ne postoji. U razvojnom prevođenju program staje sa porukom <i>attempt to subtract with overflow</i>. U <code>--release</code> se umesto toga dobije najveći mogući broj, petlja krene, i prvo čitanje <code>v[1]</code> padne na proveri granice.</p>
        <p>Rust ovde ipak čuva od goreg: u jeziku bez provere granica petlja bi čitala tuđu memoriju.</p>`],
      ["Kako se popravlja, i zašto to nije kraj", `
        <p><code>0..v.len().saturating_sub(1)</code> ili petlja <code>for i in 1..v.len()</code> sa <code>v[i] - v[i - 1]</code>. Oba rade. Ali sledeća petlja nad parovima, u drugoj funkciji, opet ima istu jedinicu i istu priliku.</p>`],
      ["Kada indeks jeste pravi izbor", `
        <p>Kad računaš mesto, a ne prolaziš redom: polovljenje, skokovi po tabeli, dva pokazivača koji idu različitom brzinom. Kad uz vrednost treba i redni broj, dovoljan je <code>enumerate()</code>.</p>`],
    ],
    frames(input) {
      const { v } = input, n = v.length, f = [];
      if (!n) {
        f.push({ i: -1, hl: ["let mut best = None;"], b: null, say: "Niz je prazan. Petlja tek treba da izračuna gde joj je kraj." });
        f.push({ i: -1, hl: ["for i in 0..v.len() - 1 {"], b: null, math: true, say: `Kraj je ${code("v.len() - 1")}, dakle ${code("0 - 1")}. Dužina nema negativne vrednosti.` });
        f.push({ i: -1, hl: ["for i in 0..v.len() - 1 {"], b: null, math: true, crash: true, answer: "panic", say: `Program pada pre prvog koraka. Nijedan red nije „pogrešan“ za niz sa podacima, pa se ovo obično sazna tek u radu.` });
        return f;
      }
      f.push({ i: -1, b: null, end: true, hl: ["for i in 0..v.len() - 1 {"], say: `Petlja ide od ${code(0)} do ${code(n - 1)}, bez poslednjeg. Da piše ${code("v.len()")}, poslednji krug bi čitao ${code(`v[${n}]`)}, kojeg nema.` });
      let b = null;
      jumps(v).forEach((j, i) => {
        f.push({ i, b, j, hl: ["let jump = v[i + 1] - v[i];"], say: `${code(`i = ${i}`)}: čitaju se ${code(`v[${i + 1}]`)} i ${code(`v[${i}]`)}, razlika je ${code(signed(j))}. ${same(i, b, j)}` });
        b = b == null ? j : Math.max(b, j);
      });
      f.push({ i: n, b, done: true, answer: some(b), hl: ["pub fn max_jump(v: &[i64]) -> Option<i64> {"], say: n > 1 ? `Odgovor je ${code(some(b))}, tačan. Probaj primer „Nema merenja“.` : `Sa jednim merenjem petlja nema nijedan krug, i ${code("None")} je tačan odgovor. Sa nula merenja ne bi bilo ovako.` });
      if (n === 1) f.splice(1, 0, { i: -1, b: null, hl: ["let mut best = None;"], say: `Opseg ${code("0..0")} je prazan, pa se telo petlje preskače.` });
      return f;
    },
    draw(f, input) {
      const { v } = input, n = v.length, m = [label("l", 24, 32, "v"), ...cells(v, 90, (i) => (i === f.i || i === f.i + 1 ? "active" : i < f.i ? "seen" : "idle"))];
      v.forEach((_, i) => m.push(mark.text(`ix${i}`, left(i, n) + CW / 2, 82, i, { anchor: "middle", size: 12 })));
      if (!n) m.push(mark.cell("none", W / 2 - 80, 90, 160, 40, "prazan niz", { size: 15, state: "ghost" }));
      if (f.i >= 0 && f.i < n - 1) m.push(mark.pointer("pi", left(f.i, n) + CW / 2, 136, "i", { state: "active" }), mark.pointer("pj", left(f.i + 1, n) + CW / 2, 136, "i+1", { state: "active" }), mark.text("j", 300, 238, `v[${f.i + 1}] - v[${f.i}] = ${signed(f.j)}`, { size: 16 }));
      if (f.end) m.push(mark.text("rng", 300, 238, `0..${n} - 1 je 0..${n - 1}`, { size: 16 }));
      if (f.math) m.push(...box("mt", { x: 280, y: 200, w: 200, h: 56 }, "0..0 - 1", { lines: ["usize nema -1"], size: 17, state: f.crash ? "compare" : "active" }));
      if (!f.math) status(m, f.b, f.done ? "found" : undefined);
      if (f.crash) m.push(mark.text("cr", W / 2, 296, "attempt to subtract with overflow", { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. prozori ----------
  const windows = {
    id: "prozori", tab: "2. Prozori", name: "windows(2)", file: "windows", title: "Traži parove suseda, a ne mesta", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "<code>windows(2)</code> daje sve parove suseda. Koliko ih ima, gde počinju i šta kad ih nema, više nije tvoja briga.",
    pro: "Tri reda, bez ijedne granice; prazan i jednočlan niz rade sami od sebe", con: "Traži da ceo niz već stoji u memoriji; izmereno sporije od jednog prolaza sa pamćenjem",
    article: [
      ["Ideja", `
        <p>Umesto „idi po mestima i čitaj“ piše se „daj mi parove, od svakog razliku, od razlika najveću“. Svaki red je jedna rečenica zadatka, i nema reda koji služi samo petlji.</p>`],
      ["Zašto prazan niz ne smeta", `
        <p><code>windows(2)</code> nad nizom kraćim od 2 ne daje nijedan par. <code>max()</code> nad ničim vraća <code>None</code>. Krajnji slučaj nije poseban slučaj: proizlazi iz istih pravila kao i ostali. Zato tip i jeste <code>Option</code>, a ne broj.</p>`],
      ["Lenjost", `
        <p>Nijedan red lanca ne pravi nov niz. <code>windows</code> i <code>map</code> samo opisuju posao, a <code>max</code> ih pokreće i traži par po par. Lanac bez završnog poziva ne uradi ništa; prevodilac na to upozori.</p>`],
      ["Zamke", `
        <ul><li><b><code>windows(0)</code> pada.</b> Širina stalna u kodu nije problem, a širina iz unosa jeste.</li>
        <li><b><code>max()</code> ne radi nad <code>f64</code>,</b> jer <code>NaN</code> nema mesto u poretku. Tada ide <code>max_by(f64::total_cmp)</code>.</li>
        <li><b><code>pair[1]</code> je i dalje čitanje po indeksu.</b> Prozor je uvek širine 2, pa ne može da padne, ali prevodilac tu proveru ne ukloni uvek.</li></ul>`],
      ["Srodni oblici", `
        <p><code>chunks(2)</code> deli na parove bez preklapanja. <code>v.iter().zip(v.iter().skip(1))</code> daje iste parove kao <code>windows(2)</code>, ali radi nad svakim iteratorom koji se može kopirati, pa i kad niz nije jedan komad memorije.</p>`],
    ],
    frames(input) {
      const { v } = input, n = v.length, f = [];
      f.push({ i: -1, b: null, hl: ["v.windows(2)"], say: `${code("windows(2)")} je prozor širok dva polja koji klizi po nizu. Još ništa nije izračunato: lanac čeka da ga neko pita.` });
      let b = null;
      jumps(v).forEach((j, i) => {
        f.push({ i, b, j, hl: [".map(|pair| pair[1] - pair[0])"], say: `Prozor drži ${code(`[${v[i]}, ${v[i + 1]}]`)}, razlika je ${code(signed(j))}. ${same(i, b, j)}` });
        b = b == null ? j : Math.max(b, j);
      });
      if (n < 2) f.push({ i: -1, b: null, none: true, hl: [".map(|pair| pair[1] - pair[0])"], say: `Merenja je ${code(n)}, pa prozor širine 2 nema gde da stane. Ovaj red se ne izvrši nijednom.` });
      f.push({ i: n, b, done: true, none: n < 2, answer: some(b), hl: [".max()"], say: n < 2 ? `Najveće od ničega je ${code("None")}. Krajnji slučaj je rešen, a nijedan red nije napisan zbog njega.` : `Prozor je došao do kraja sam, i ${code("max")} vraća ${code(some(b))}. Nigde ne piše ni ${code("len")} ni „minus jedan“.` });
      return f;
    },
    draw(f, input) {
      const { v } = input, n = v.length, m = [label("l", 24, 32, "v")];
      if (n >= 2) { const i = Math.max(0, Math.min(f.i, n - 2)); m.push(mark.cell("win", left(i, n) - 9, 76, 2 * CW + GAP + 18, 68, "", { state: f.i < 0 ? "ghost" : f.done ? "seen" : "active" })); }
      m.push(...cells(v, 90, (i) => (i === f.i || i === f.i + 1 ? "active" : i < f.i ? "seen" : "idle")));
      if (!n) m.push(mark.cell("none", W / 2 - 80, 90, 160, 40, "prazan niz", { size: 15, state: "ghost" }));
      if (f.none) m.push(mark.text("no", 300, 238, "prozora: 0", { size: 16 }));
      else if (f.i >= 0 && !f.done) m.push(mark.text("j", 300, 238, `${v[f.i + 1]} - ${v[f.i] < 0 ? `(${v[f.i]})` : v[f.i]} = ${signed(f.j)}`, { size: 16 }));
      status(m, f.b, f.done ? "found" : undefined);
      return m;
    },
  };

  // ---------- 3. tok ----------
  const stream = {
    id: "tok", tab: "3. Jedan prolaz", name: "Prolaz sa pamćenjem", file: "stream", title: "Pamti se samo prethodno merenje", height: 320,
    time: "O(n)", space: "O(1)", best: true,
    lead: "Za razliku treba samo prethodno merenje. Zato funkcija može da prima i merenja koja još nisu stigla, a u memoriji drži dva broja.",
    pro: "Najbrže od tri; radi i nad fajlom, mrežom i svim drugim izvorima, bez niza u memoriji", con: "Prethodnu vrednost vodiš sam, pa ima više redova nego lanac sa prozorima",
    article: [
      ["Ideja", `
        <p>Petlja <code>for value in readings</code> je takođe iterator, samo napisan sa telom. Nema indeksa ni granice: dobija se vrednost dok ih ima. Ono što je prozor nosio u sebi, ovde je promenljiva <code>previous</code>.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga <code>previous</code> je merenje neposredno pre <code>value</code>, a <code>best</code> najveća razlika među svim dosad viđenim parovima. Krug izračuna tačno jedan nov par, popravi <code>best</code>, pa pomeri <code>previous</code>. Posle poslednjeg merenja viđeni su svi parovi.</p>`],
      ["Prazan ulaz je jedan znak", `
        <p><code>readings.next()?</code> uzima prvo merenje. Ako ga nema, upitnik odmah vraća <code>None</code> iz cele funkcije. Ako je samo jedno, petlja nema krugova i <code>best</code> ostaje <code>None</code>.</p>`],
      ["Detalji u Rustu", `
        <p>Parametar <code>impl IntoIterator&lt;Item = i64&gt;</code> prima niz, <code>Vec</code>, opseg i svaki lanac. Za niz koji se samo pozajmljuje piše se <code>v.iter().copied()</code>; za brojeve je to besplatno, jer se i inače čitaju.</p>
        <p><code>best.max(Some(x))</code> radi jer je <code>Option</code> uređen, i <code>None</code> je manji od svakog <code>Some</code>. Tako prvi par ne treba poseban slučaj.</p>`],
      ["Kada ipak prozori", `
        <p>Kad je niz već u memoriji i brzina nije presudna, <code>windows(2)</code> se čita brže i nema šta da se pogreši. Kad treba širi prozor, na primer prosek od pet merenja, ručno pamćenje postaje red od pet vrednosti, i prozori su očigledan izbor.</p>`],
    ],
    frames(input) {
      const { v } = input, n = v.length, f = [];
      f.push({ i: -1, b: null, hl: ["let mut readings = readings.into_iter();"], say: `Merenja stižu jedno po jedno. Koliko ih ima, funkcija ne zna i ne pita.` });
      if (!n) {
        f.push({ i: -1, b: null, ask: true, hl: ["let mut previous = readings.next()?;"], say: `Traži se prvo merenje, a nema ga. Upitnik prekida funkciju na ovom mestu.` });
        f.push({ i: 0, b: null, done: true, answer: "None", hl: ["let mut previous = readings.next()?;"], say: `Odgovor je ${code("None")}. Nije bilo ni računanja dužine ni oduzimanja.` });
        return f;
      }
      f.push({ i: 0, prev: v[0], b: null, hl: ["let mut previous = readings.next()?;"], say: `Prvo merenje, ${code(v[0])}, nema prethodno, pa se samo zapamti.` });
      let b = null;
      jumps(v).forEach((j, k) => {
        const i = k + 1, now = b == null ? j : Math.max(b, j);
        f.push({ i, prev: v[k], value: v[i], j, b, hl: ["best = best.max(Some(value - previous));"], say: `Stiglo je ${code(v[i])}. Prema zapamćenom ${code(v[k])} promena je ${code(signed(j))}. ${same(i, b, j)}` });
        b = now;
      });
      f.push({ i: n, prev: v.at(-1), b, done: true, answer: some(b), hl: ["for value in readings {"], say: n > 1 ? `Nema više merenja, i petlja staje sama. Odgovor je ${code(some(b))}. Između krugova su se pamtila samo dva broja.` : `Petlja nije imala nijedan krug, pa je odgovor ${code("None")}.` });
      return f;
    },
    draw(f, input) {
      const { v } = input, n = v.length, m = [label("l", 24, 32, "izvor: fajl, mreža, niz")];
      v.forEach((x, i) => m.push(mark.cell(`c${i}`, left(i, n), 60, CW, 40, i <= f.i ? x : "?", { size: 17, state: i === f.i ? "active" : i < f.i ? "seen" : "ghost" })));
      if (!n) m.push(mark.cell("none", W / 2 - 80, 60, 160, 40, "ništa ne stiže", { size: 15, state: f.ask ? "compare" : "ghost" }));
      const P = { x: 250, y: 150, w: 120, h: 40 }, V = { x: 470, y: 150, w: 120, h: 40 };
      m.push(label("pl", P.x - 12, 175, "previous", { anchor: "end" }), mark.cell("prev", P.x, P.y, P.w, P.h, f.prev ?? "", { size: 17, state: f.prev == null ? "ghost" : f.done ? "seen" : "active" }));
      if (f.value != null) m.push(label("vl", V.x + V.w + 12, 175, "value"), mark.cell("val", V.x, V.y, V.w, V.h, f.value, { size: 17, state: "active" }), ...wire("pv", P, V, { label: signed(f.j), labelSize: 14, state: "active" }));
      status(m, f.b, f.done ? "found" : undefined);
      m.push(mark.text("mem", 300, 238, "između krugova se pamte dva broja", { size: 14 }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj merenja", layouts: [["niz", "nepravilan niz"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi. Sva tri rešenja dobijaju isti niz iz memorije.",
    verdictTitle: "Izabrano: jedan prolaz",
    verdict(bench, num) {
      const a = at(bench.niz, 100000), s = at(bench.niz, 10), r = (x) => num(Math.round(x * 10) / 10);
      return `<p>Petlja po indeksu otpada jer na praznom nizu obara program. Od dva oblika bez indeksa izabran je brži, koji uz to radi i nad izvorom koji nije u memoriji.</p>
        <ul><li><b>Brojke:</b> za 100.000 merenja indeksi ${num(Math.round(a.indices / 1000))} µs, prozori ${num(Math.round(a.windows / 1000))} µs, jedan prolaz ${num(Math.round(a.stream / 1000))} µs. Jedan prolaz je ${r(a.indices / a.stream)} puta brži od indeksa i ${r(a.windows / a.stream)} puta od prozora.</li>
        <li><b>Gde izabrano gubi:</b> u čitljivosti. Prozori su tri reda i nemaju stanje koje se vodi rukom. Ako brzina nije važna, uzmi njih.</li>
        <li><b>Na deset merenja</b> sva tri su ispod 20 ns (${r(s.indices)}, ${r(s.windows)} i ${r(s.stream)}), pa brzina ne sme da bude razlog.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>indeksi</th><th>prozori</th><th>jedan prolaz</th></tr></thead><tbody>
        <tr><td>prazan ulaz</td><td>pada, treba ispravka</td><td>radi</td><td>radi</td></tr>
        <tr><td>merenja stižu sa mreže</td><td>prvo sve u niz</td><td>prvo sve u niz</td><td>radi bez izmene</td></tr>
        <tr><td>i <i>mesto</i> najvećeg porasta</td><td>pamti i <code>i</code></td><td><code>enumerate</code> i <code>max_by_key</code></td><td><code>enumerate</code> u petlji</td></tr>
        <tr><td>porast preko dva merenja</td><td>tri mesta: <code>- 2</code>, <code>+ 2</code>, naslov</td><td><code>windows(3)</code> i <code>pair[2]</code></td><td>dve zapamćene vrednosti</td></tr>
        <tr><td>preskoči neispravna merenja</td><td><code>if</code> i prethodno važeće</td><td>prvo nov niz</td><td><code>filter</code> pre poziva</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Sve tri linije rastu isto, pa su na grafikonu uporedne. Razlika po merenju je manja od jedne nanosekunde. Petlja po indeksu i prozori čitaju svako merenje dvaput, jednom kao desno i jednom kao levo, a jedan prolaz ga čita jednom i drži. Koliko od razlike otpada na to, a koliko na provere granica, nije posebno mereno.</p>
        <p>Opšta priča „iteratori su brži“ ne važi uvek: često prevodilac od oba oblika napravi isti kod. Ovde je razlika izmerena, i važi za ovaj zadatak i ovu verziju prevodioca.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>zip</code> sa pomakom.</b> <code>v.iter().zip(&amp;v[1..])</code> izgleda kraće, ali <code>&amp;v[1..]</code> pada na praznom nizu: ista zamka, drugo ruho. <code>skip(1)</code> je nema.</li>
        <li><b><code>fold</code> i <code>scan</code>.</b> Isti prolaz bez petlje, ali sa parom vrednosti u rukama. Duže i teže za čitanje od običnog <code>for</code>.</li>
        <li><b><code>tuple_windows</code> iz paketa <code>itertools</code>.</b> Prozori i nad tokom, u jednom redu. Nije mereno ovde.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const DATA = [4, 7, 10, 3, 8, 12];
  const K = [["iter()", 40], ["filter(paran)", 215], ["map(x * x)", 415], ["take(2)", 600]];
  const lazy = {
    label: "Lanac radi po jedan element, i staje čim može", height: 250,
    frames: () => [
      { at: -1, stage: -1, out: [], say: "Lanac <code>filter</code>, <code>map</code>, <code>take(2)</code> je napisan, ali nije uradio ništa. Posao počinje tek kad <code>collect</code> zatraži vrednost." },
      { at: 0, stage: 2, out: [16], say: "<code>4</code> prolazi <b>ceo</b> lanac: paran je, kvadrat je 16, prvi od dva. Tek onda se traži sledeći." },
      { at: 1, stage: 1, stop: true, out: [16], say: "<code>7</code> stigne do <code>filter</code> i tu stane. <code>map</code> za njega ne zna." },
      { at: 2, stage: 2, out: [16, 100], say: "<code>10</code> daje 100, drugi od dva." },
      { at: 3, stage: -1, end: true, out: [16, 100], say: "<code>take</code> je dobio svoje i više ne pita. <code>3</code>, <code>8</code> i <code>12</code> nisu ni pogledani, a nijedan međuniz nije napravljen." },
    ],
    draw(f) {
      const m = DATA.map((x, i) => mark.cell(`d${i}`, 40 + i * 62, 18, 50, 34, x, { size: 16, state: f.end ? (i < f.at ? "seen" : "ghost") : i === f.at ? "active" : i < f.at ? "seen" : "idle" }));
      K.forEach(([t, x], i) => {
        const b = { x, y: 92, w: 128, h: 42 };
        m.push(...box(`k${i}`, b, t, { size: 13, state: f.at >= 0 && !f.end && i <= f.stage + (f.stop ? 0 : 1) ? (f.stop && i === f.stage ? "compare" : "active") : "idle" }));
        if (i) m.push(...wire(`w${i}`, { x: K[i - 1][1], y: 92, w: 128, h: 42 }, b, { state: f.at >= 0 && !f.end && i <= f.stage + (f.stop ? 0 : 1) ? "active" : "idle" }));
      });
      m.push(label("o", 40, 196, "izlaz"), ...f.out.map((x, i) => mark.cell(`o${i}`, 110 + i * 70, 174, 58, 34, x, { size: 16, state: "found" })), mark.text("c", 720, 196, `pogledano: ${f.end ? 3 : f.at + 1} od 6`, { anchor: "end", size: 14 }));
      return m;
    },
  };
  const trio = {
    label: "Ko pita, ko daje, ko menja", height: 210,
    frames: () => [
      { on: 0, say: "<b>Izvor</b> ume da kaže „sledeći“: niz, opseg, redovi fajla. Sve što ima <code>next()</code> je <code>Iterator</code>." },
      { on: 1, say: "<b>Adapter</b> uzme iterator i vrati nov iterator: <code>map</code>, <code>filter</code>, <code>take</code>, <code>windows</code> nad nizom. Može ih biti koliko god." },
      { on: 2, say: "<b>Završetak</b> pokrene posao i vrati rezultat: <code>max</code>, <code>sum</code>, <code>collect</code>, ili obična petlja <code>for</code>." },
      { on: 3, say: "Pitanje „daj sledeći“ ide s desna nalevo, a vrednosti sleva nadesno. Kad izvor kaže <code>None</code>, svi znaju da je kraj, i niko ne računa dužinu." },
    ],
    draw(f) {
      const B = [["izvor", "next()"], ["adapter", "map, filter"], ["završetak", "max, for"]].map(([t, s], i) => [t, s, { x: 40 + i * 260, y: 60, w: 160, h: 60 }]);
      const m = B.flatMap(([t, s, b], i) => box(`b${i}`, b, t, { lines: [s], state: f.on === i || f.on === 3 ? "active" : "idle" }));
      for (const i of [0, 1]) m.push(...wire(`v${i}`, B[i][2], B[i + 1][2], { shift: 12, state: f.on === 3 ? "found" : "idle" }), ...wire(`q${i}`, B[i + 1][2], B[i][2], { shift: 12, state: f.on === 3 ? "active" : "idle" }));
      if (f.on === 3) m.push(mark.text("a", 380, 40, "next()? ←", { anchor: "middle", size: 14 }), mark.text("b", 380, 156, "→ Some(x), Some(y), None", { anchor: "middle", size: 14 }));
      return m;
    },
  };

  LC.start({
    title: "Iterators instead of index loop", group: "Iterators", home: "rust_patterns/index.html", strict: true,
    summary: "Petlja pita za sledeću vrednost, a ne za mesto, pa nema granice koju neko može pogrešno da izračuna.",
    input: {
      fields: [{ id: "v", label: "merenja", size: 34 }],
      presets: [
        { label: "Šest merenja", values: { v: "12, 15, 14, 21, 20, 24" } },
        { label: "Nema merenja", values: { v: "" } },
        { label: "Jedno merenje", values: { v: "18" } },
        { label: "Sve opada", values: { v: "30, 26, 25, 19" } },
        { label: "Ispod nule", values: { v: "-8, -3, 2, -5, 9" } },
      ],
      parse({ v }) {
        const list = v.split(/[\s,]+/).filter(Boolean), bad = list.find((t) => !/^-?\d{1,3}$/.test(t));
        if (bad) throw new Error(`„${bad}“ nije ceo broj od -999 do 999.`);
        if (list.length > 9) throw new Error("Za prikaz najviše devet merenja.");
        return { v: list.map(Number) };
      },
      random: (rnd) => ({ v: Array.from({ length: Math.floor(rnd() * 10) }, () => Math.floor(rnd() * 200) - 60) }),
      // Petlja po indeksu na praznom nizu zaista pada, i to je njen odgovor.
      valid({ v }, answer, scene) {
        if (scene.id === "indeksi" && !v.length) return answer === "panic";
        let top = null;
        for (let i = 1; i < v.length; i++) if (top == null || v[i] - v[i - 1] > top) top = v[i] - v[i - 1];
        return answer === (top == null ? "None" : `Some(${top})`);
      },
    },
    scenes: [task, indices, windows, stream],
    compare,
    deep: {
      title: "Iterators instead of index loop, dublje",
      figures: { "Struktura": trio, "Rešenje": lazy },
      article: [
        ["Problem", `
          <p>Petlja po indeksu traži da držiš dve stvari u glavi: šta radiš sa podatkom, i gde si u nizu. Drugo nema veze sa zadatkom, a pravi većinu grešaka: jedan previše, jedan premalo, prazan niz.</p>`],
        ["Rešenje", `
          <p>Neka onaj ko čuva podatke sam kaže šta je sledeće i kad je kraj. Tada ostaje samo posao nad vrednostima. Pošto svaki deo lanca traži po jednu vrednost, ništa se ne računa unapred, i posao staje čim je odgovor poznat.</p>`],
        ["Analogija", `
          <p>Pokretna traka. Radnik uzme predmet, uradi svoje i pusti ga dalje. Ne zna koliko ih je ukupno, niti na kom je metru trake. Kad traka stane, gotovo je. Petlja po indeksu je isti radnik, ali sa spiskom polica, koji mora sam da izračuna koja je poslednja.</p>`],
        ["Struktura", `
          <ul><li><b>Izvor</b>: <code>iter()</code>, <code>into_iter()</code>, <code>0..n</code>, <code>text.lines()</code>.</li>
          <li><b>Adapteri</b>: <code>map</code>, <code>filter</code>, <code>zip</code>, <code>enumerate</code>, <code>take_while</code>. Lenji su.</li>
          <li><b>Završetak</b>: <code>sum</code>, <code>max</code>, <code>any</code>, <code>collect</code>, <code>for</code>.</li></ul>
          <p><code>iter()</code> pozajmljuje, <code>iter_mut()</code> pozajmljuje za izmenu, a <code>into_iter()</code> nad <code>Vec</code> troši ceo niz.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Prolaz redom, od početka, i kad se staje ranije.</li>
          <li>Podaci nisu u nizu: fajl, mreža, mapa, stablo.</li>
          <li>Želiš da funkcija primi bilo koji od njih.</li></ul>
          <p>Ne primenjuje se kad se mesto računa iz podataka, ili kad se isti niz menja na dva mesta odjednom. Tu je indeks jasniji.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Pogledaj čemu služi <code>i</code>. Ako samo za <code>v[i]</code>, piši <code>for x in &amp;v</code>.</li>
          <li>Treba i redni broj? <code>enumerate()</code>. Dva niza uporedo? <code>zip</code>. Susedi? <code>windows(2)</code>.</li>
          <li>Telo petlje koje samo bira ili pretvara zameni sa <code>filter</code> i <code>map</code>.</li>
          <li>Stani na vreme. Lanac od osam koraka sa zatvorenjima u više redova je teži od petlje. <code>for</code> je takođe iterator.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nema granice koju treba izračunati, pa ni praznog niza kao izuzetka.</li>
          <li><b>Za:</b> ista funkcija radi nad nizom i nad fajlom.</li>
          <li><b>Protiv:</b> greška u tipu usred dugog lanca daje dugu poruku prevodioca.</li>
          <li><b>Protiv:</b> izlazak iz sredine i rad sa <code>?</code> su prirodniji u petlji nego u zatvorenju.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../custom_iterator/index.html"><b>Custom iterator instead of returning a Vec</b></a>: kako se napiše sopstveni izvor za ovakav lanac.</li>
          <li><a href="../../patterns/iterator/index.html"><b>Iterator</b></a> iz knjige: kako se pravi sopstveni tip sa <code>next()</code>.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: <code>readings.next()?</code> je isti upitnik, samo nad <code>Option</code>.</li>
          <li><a href="../../patterns/decorator/index.html"><b>Decorator</b></a>: adapter je omotač sa istim interfejsom.</li><li><a href="../retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: izbacivanje po uslovu bez računanja indeksa.</li><li><a href="../lazy_side_effects/index.html"><b>No side effects in map</b></a>: šta se desi kad zatvorenje u lancu nešto i menja, a <code>take</code> ili <code>rev</code> ga ne pozovu za svakoga.</li><li><a href="../control_flow/index.html"><b>ControlFlow for early exit</b></a>: prekid obilaska kroz više nivoa, kad <code>break</code> ne dopire dovoljno daleko.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/iter/index.html" target="_blank" rel="noopener">std::iter</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.windows" target="_blank" rel="noopener">slice::windows</a> i poglavlje <a href="https://doc.rust-lang.org/book/ch13-02-iterators.html" target="_blank" rel="noopener">Processing a Series of Items with Iterators</a>.</p>`],
      ],
    },
  });
})();
