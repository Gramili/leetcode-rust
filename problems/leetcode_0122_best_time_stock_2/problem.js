// Best Time to Buy and Sell Stock II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const STEP = 60, TOP = 62, LOW = 172, ROW = 196, S = 44, H = 318, HS = 430;
  const origin = (n) => (W - n * STEP) / 2 + 24;
  const mid = (i, n) => origin(n) + i * STEP + STEP / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const days = (n) => `${n} ${plural(n, "dan", "dana", "dana")}`;
  const signed = (v) => (v < 0 ? `− ${-v}` : `+ ${v}`);

  // ---------- zajedničko ----------
  /** Nezavisno od scena: svi porasti od jednog dana do sledećeg. */
  const rises = (p) => p.slice(1).map((v, i) => [i, i + 1, v - p[i]]).filter(([, , d]) => d > 0);
  const total = (p) => rises(p).reduce((s, [, , d]) => s + d, 0);
  const yOf = (v, p) => { const lo = Math.min(...p), hi = Math.max(...p); return hi === lo ? (TOP + LOW) / 2 : LOW - ((v - lo) / (hi - lo)) * (LOW - TOP); };
  const counter = (t) => mark.text("count", 24, 28, t, { cls: "label", size: 15 });
  const right = (t) => mark.text("best", W - 24, 28, t, { anchor: "end", cls: "strong", size: 16 });
  const formula = (t, h = H) => (t ? [mark.text("formula", W / 2, h - 16, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Kriva cena gore i polja sa cenama dole; look(i) daje stanje dana. */
  function chart(p, look = () => "idle") {
    const n = p.length, out = [mark.text("lp", origin(n) - 6, ROW + 27, "cena", { anchor: "end", cls: "label", size: 14 })];
    for (let i = 1; i < n; i++) out.push(mark.link("l" + i, mid(i - 1, n), yOf(p[i - 1], p), mid(i, n), yOf(p[i], p), { state: "seen" }));
    p.forEach((v, i) => {
      const state = look(i);
      out.push(mark.cell("p" + i, mid(i, n) - 7, yOf(v, p) - 7, 14, 14, "", { round: true, state }));
      out.push(mark.cell("c" + i, mid(i, n) - S / 2, ROW, S, S, v, { sub: i, size: v > 999 ? 13 : 18, state }));
    });
    return out;
  }
  /** Strelica od tačke dana a do tačke dana b, malo skraćena da ne pokrije tačke. */
  function trade(key, a, b, p, state = "found") {
    if (a == null || b == null || a === b) return [];
    const n = p.length, x1 = mid(a, n), y1 = yOf(p[a], p), x2 = mid(b, n), y2 = yOf(p[b], p), d = Math.hypot(x2 - x1, y2 - y1), k = 10 / d;
    return [mark.link(key, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, x2 - (x2 - x1) * k, y2 - (y2 - y1) * k, { arrow: true, state })];
  }
  const trades = (list, p, state, prefix = "t") => list.flatMap(([a, b], k) => trade(`${prefix}${a}-${b}-${k}`, a, b, p, state));
  const sumText = (list, p) => (list.length ? `${list.map(([a, b]) => `(${p[b]} − ${p[a]})`).join(" + ")} = ${list.reduce((s, [a, b]) => s + p[b] - p[a], 0)}` : "0");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: H,
    lead: "Za svaki dan je poznata cena akcije. Kupuje se i prodaje <b>koliko god puta</b>, ali se u ruci drži najviše jedna akcija. Kolika je najveća ukupna zarada?",
    frames({ prices: p }) {
      const n = p.length, f = [], all = rises(p), lo = p.indexOf(Math.min(...p)), hi = p.lastIndexOf(Math.max(...p)), sum = total(p);
      f.push({ list: [], say: `Cene za ${days(n)}. Akcija se kupi, kasnije proda, pa se može kupiti ponovo. Dve akcije odjednom ne mogu da se drže.` });
      if (lo < hi) f.push({ list: [[lo, hi]], bad: true, text: sumText([[lo, hi]], p), say: `Jedna velika trgovina, od najniže cene ${p[lo]} do najviše ${p[hi]}, donosi ${p[hi] - p[lo]}. ${p[hi] - p[lo] < sum ? "To je odgovor prethodnog zadatka, ali ovde nije najbolje: usput ima padova koje vredi preskočiti." : "Ovde je to i najbolje, jer cena između nije padala."}` });
      const merged = [];
      for (const [a, b] of all) { const last = merged.at(-1); if (last && last[1] === a) last[1] = b; else merged.push([a, b]); }
      if (sum) f.push({ list: merged, good: true, answer: sum, text: sumText(merged, p), say: `Najbolje je kupiti na dnu svakog pada i prodati na vrhu sledećeg rasta: ${merged.length} ${plural(merged.length, "trgovina", "trgovine", "trgovina")}. Odgovor je ${code(sum)}.` });
      else f.push({ list: [], answer: 0, text: "0", say: `Cena nijednog dana ne raste, pa se ne trguje. Odgovor je ${code(0)}.` });
      return f;
    },
    draw: (f, { prices: p }) => { const on = new Set(f.list.flat()); return [counter(`dana: ${p.length}`), ...chart(p, (i) => (on.has(i) ? (f.bad ? "compare" : "found") : "idle")), ...trades(f.list, p, f.bad ? "compare" : "found"), ...formula(f.text)]; },
    article: [
      ["Zadatak svojim rečima", `
        <p>Isto kao u <a href="../leetcode_0121_best_time_stock/index.html">zadatku 121</a>, samo što trgovina sme da bude koliko god. Ograničenje je jedno: pre nove kupovine mora da se proda akcija koja se drži. Isti dan sme da se proda i kupi ponovo, ali to ništa ne menja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dana ima od 1 do 30.000.</b></li>
        <li><b>Cene su od 0 do 10.000.</b> Najveća moguća zarada je kad cena skače 0, 10.000, 0, 10.000…: 15.000 rasta po 10.000, ukupno 150 miliona. To staje u <code>i32</code>.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Jedna trgovina od najniže do najviše cene.</b> To je zadatak 121. Ovde se pad u sredini preskače: proda se pre njega, a kupi posle.</li>
        <li><b>Ravni delovi.</b> Kad cena dva dana stoji, petlja koja traži dno i vrh lako ili stane, ili se vrti u krug.</li></ul>`],
      ["Porodica zadataka", `
        <p>Sa jednom trgovinom je ovo <a href="../leetcode_0121_best_time_stock/index.html">zadatak 121</a>, a sa najviše dve <a href="../leetcode_0123_best_time_stock_3/index.html">zadatak 123</a>. Rešenje ${concept("dp-sa-stanjima", "sa stanjima")} se prenosi na oba, a pohlepno sabiranje rasta radi samo ovde, gde broj trgovina nije ograničen.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const SHOWN = 26;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svakog dana: čekaj, ili trguj", height: H,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Svakog dana postoje dve mogućnosti: ne raditi ništa, ili kupiti (ako se akcija ne drži) odnosno prodati (ako se drži). Rekurzija proba obe.",
    pro: "Prati tekst zadatka doslovno", con: "Broj strategija se svakim danom udvostruči",
    why: [["Prednost", "Tačna provera za sva ostala rešenja."], ["Mana", "Već za 20 dana oko dva miliona poziva."]],
    frames({ prices: p }) {
      const n = p.length, leaves = []; let calls = 0;
      const walk = (day, paid, list) => {
        calls++;
        if (day === n) { leaves.push({ list: paid == null ? list : list, open: paid, calls }); return; }
        walk(day + 1, paid, list);
        if (paid == null) walk(day + 1, day, list); else walk(day + 1, null, [...list, [paid, day]]);
      };
      walk(0, null, []);
      const f = [{ list: [], best: 0, calls: 0, hl: ["let wait = best(rest, paid);"], say: `Svaki dan nudi dva izbora, pa za ${days(n)} ima ${2 ** n} ${plural(2 ** n, "strategija", "strategije", "strategija")}. Rekurzija ih obilazi redom: prvo „čekaj“, pa „trguj“.` }];
      let best = { profit: -1 }, shown = 0, skipped = 0;
      leaves.forEach((leaf, k) => {
        const profit = leaf.list.reduce((s, [a, b]) => s + p[b] - p[a], 0), up = profit > best.profit;
        if (up) best = { profit, list: leaf.list };
        if (up || shown < SHOWN - 8 || k === leaves.length - 1) {
          if (skipped) { f.push({ list: best.list, best: best.profit, calls: leaf.calls, hl: ["wait.max(trade)"], say: `Preskočeno je ${skipped} ${plural(skipped, "strategija", "strategije", "strategija")} koje ne donose više. Svaka je izračunata do kraja, iako deli početak sa mnogim drugim.` }); skipped = 0; }
          if (f.length < SHOWN || up) { shown++; f.push({ list: leaf.list, open: leaf.open, best: Math.max(best.profit, 0), calls: leaf.calls, up, text: sumText(leaf.list, p), hl: [leaf.list.length ? "Some(cost) => price - cost + best(rest, None)," : "return 0;"], say: `Strategija ${k + 1} od ${leaves.length}: ${leaf.list.length ? leaf.list.map(([a, b]) => `kupi dana ${a}, prodaj dana ${b}`).join("; ") : "ne trguje se"}.${leaf.open != null ? ` Akcija kupljena dana ${leaf.open} ostaje neprodata i ne vredi ništa.` : ""} Zarada ${profit}${up ? ", nova najbolja." : "."}` }); }
          else skipped++;
        } else skipped++;
      });
      f.push({ list: best.list, best: best.profit, calls, done: true, answer: best.profit, text: sumText(best.list, p), hl: ["best(&prices, None)"], say: `Isprobano je svih ${leaves.length} strategija u ${calls} poziva. Odgovor je ${code(best.profit)}.` });
      return f;
    },
    draw: (f, { prices: p }) => { const on = new Set(f.list.flat()); return [counter(`poziva: ${f.calls}`), right(`best: ${f.best}`), ...chart(p, (i) => (on.has(i) ? (f.done || f.up ? "found" : "active") : i === f.open ? "compare" : "idle")), ...trades(f.list, p, f.done || f.up ? "found" : "active"), ...formula(f.text)]; },
    article: [
      ["Ideja", `
        <p>Stanje posle nekog dana određuju dve stvari: koji je dan sledeći i da li se drži akcija (i po kojoj ceni je plaćena). Iz svakog stanja vode dva puta: sutra ništa ne raditi, ili sutra trgovati. ${concept("rekurzija", "Rekurzija")} proba oba i uzima bolji.</p>`],
      ["Zašto je tačno", `
        <p>Svaka dozvoljena strategija je jedan niz odluka „čekaj ili trguj“, i obrnuto. Rekurzija obilazi sve takve nizove, pa ne može da preskoči najbolji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ).</b> Svaki poziv pravi dva nova. Za 20 dana je to oko dva miliona poziva, a za 30.000 dana broj sa 9.000 cifara.</p>
        <p><b>Memorija, O(n).</b> Toliko poziva čeka jedan na drugi.</p>`],
      ["Gde je višak posla", `
        <p>Pitanje „koliko se najviše može zaraditi od dana d, ako se drži akcija plaćena x“ ponavlja se mnogo puta. A odgovor zavisi od x samo preko oduzimanja: sve što se zaradi posle je isto, samo se odbije x. Zato je dovoljno pamtiti dva broja po danu, za „drži“ i „ne drži“. To je rešenje ${concept("dp-sa-stanjima", "sa stanjima")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("let-else", "let else")} uz ${concept("split-first", "split_first")} odvaja današnju cenu od ostatka; kad dana više nema, funkcija vraća 0.</li>
        <li>${concept("match", "match")} nad <code>Option&lt;i32&gt;</code> razlikuje „ne drži“ (<code>None</code>) od „drži, plaćeno toliko“ (<code>Some</code>).</li></ul>`],
    ],
  };

  // ---------- 2. dolina pa vrh ----------
  const valleys = {
    id: "doline", tab: "2. Dolina pa vrh", name: "Dolina pa vrh", file: "valleys_peaks", title: "Kupi na dnu, prodaj na vrhu", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Kriva cene se sastoji od padova i rasta. Kupuje se na dnu svakog pada, a prodaje na vrhu rasta koji sledi.",
    pro: "Pravi tačno one trgovine koje bi napravio čovek", con: "Dve unutrašnje petlje sa uslovima, puno grananja",
    why: [["Prednost", "Daje i same trgovine, ne samo zbir."], ["Mana", "Ravni delovi traže pažljive uslove."]],
    frames({ prices: p }) {
      const n = p.length, last = n - 1, f = [], list = []; let day = 0, sum = 0;
      f.push({ list: [], day, sum, hl: ["while day < last {"], say: "Kreće se od prvog dana. Petlja se ponavlja dok ima dana iza sadašnjeg." });
      while (day < last) {
        const from = day; while (day < last && p[day + 1] <= p[day]) day++;
        const valley = day;
        f.push({ list: [...list], day, valley, from, sum, hl: ["let valley = prices[day];"], say: day > from ? `Cena pada ili stoji od dana ${from} do dana ${day}. Tu je dno, ${p[day]}: kupuje se ovde.` : day === last ? "Ostao je samo poslednji dan, i sa njim nema rasta." : `Već sutra cena raste, pa je dan ${day} dno. Kupuje se po ${p[day]}.` });
        while (day < last && p[day + 1] > p[day]) day++;
        if (day > valley) { list.push([valley, day]); sum += p[day] - p[valley]; }
        f.push({ list: [...list], day, valley, sum, up: day > valley, text: day > valley ? `${p[day]} − ${p[valley]} = ${p[day] - p[valley]}` : "", hl: ["total += prices[day] - valley;"], say: day > valley ? `Cena raste do dana ${day}, na ${p[day]}. Prodaja donosi ${p[day] - p[valley]}; ukupno ${sum}.` : "Rasta više nema, pa se ne dodaje ništa." });
      }
      f.push({ list, sum, done: true, answer: sum, text: sumText(list, p), hl: ["total += prices[day] - valley;"], say: `Svaki rast je iskorišćen tačno jednom. Odgovor je ${code(sum)}.` });
      return f;
    },
    draw: (f, { prices: p }) => { const on = new Set(f.list.flat()); return [counter(`total: ${f.sum}`), ...chart(p, (i) => (f.done ? (on.has(i) ? "found" : "idle") : i === f.day ? (f.up ? "found" : "active") : i === f.valley ? "compare" : on.has(i) ? "seen" : f.day != null && i < f.day ? "dim" : "idle")), ...trades(f.list, p, f.done ? "found" : "seen"), ...(f.up && !f.done ? trade("now", f.valley, f.day, p, "found") : []), ...formula(f.text)]; },
    article: [
      ["Ideja", `
        <p>Najbolje je biti u akciji dok cena raste, a van nje dok pada. Zato se dani dele na delove koji padaju i delove koji rastu. Na kraju svakog pada (dolina) se kupuje, a na kraju sledećeg rasta (vrh) prodaje.</p>`],
      ["Zašto je tačno", `
        <p>Zarada jedne trgovine je zbir svih dnevnih promena između kupovine i prodaje. Između doline i vrha su sve promene pozitivne, a između vrha i sledeće doline sve negativne ili nula. Ova strategija sabira tačno sve pozitivne promene, a nijednu negativnu. Bolje od toga ne može.</p>`],
      ["Ravni delovi", `
        <p>Uslov za silazak je <code>&lt;=</code>, a za penjanje <code>&gt;</code>. Tako dan kad cena stoji pripada padu, i petlja ga ne broji kao rast. Da su oba uslova stroga, petlja bi na dva jednaka dana stala u mestu i vrtela se zauvek.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Indeks <code>day</code> samo raste, pa se svaki dan pređe jednom.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Svaki uslov prvo proverava <code>day &lt; last</code>, pa se <code>prices[day + 1]</code> nikad ne čita van niza. Operator <code>&amp;&amp;</code> ne računa desnu stranu kad je leva netačna.</li>
        <li><code>prices.len() - 1</code> je bezbedno jer zadatak garantuje bar jedan dan; za prazan niz bi <code>usize</code> pao ispod nule i program bi stao.</li></ul>`],
    ],
  };

  // ---------- 3. stanja ----------
  const RF = ROW + 78, RH = ROW + 136;
  const states = {
    id: "stanja", tab: "3. Dva stanja", name: "Dva stanja: drži, ne drži", file: "states", title: "Na kraju svakog dana: sa akcijom ili bez nje", height: HS,
    time: "O(n)", space: "O(1)",
    lead: "Za svaki dan se pamte dva broja: najviše novca bez akcije u ruci, i najviše novca sa akcijom u ruci. Sutrašnja oba se računaju iz današnja dva.",
    pro: "Isti obrazac rešava i varijante sa ograničenjima", con: "Dva broja i dva poređenja po danu, za ono što ovde može i jednostavnije",
    why: [["Prednost", "Prenosi se na zadatak 123, na proviziju i na dan pauze posle prodaje."], ["Mana", "Ovde je sporije od sabiranja rasta."]],
    frames({ prices: p }) {
      const n = p.length, f = [], free = [0], hold = [-p[0]], from = [{}];
      f.push({ d: 0, free: [...free], hold: [...hold], from: from[0], hl: ["let (mut free, mut hold) = (0, -prices[0]);"], say: `Prvog dana: bez akcije je novac 0, a sa akcijom ${-p[0]}, jer je plaćena ${p[0]}. Vrednosti su relativne, u odnosu na početni novac.` });
      for (let d = 1; d < n; d++) {
        const sell = hold[d - 1] + p[d], buy = free[d - 1] - p[d], fr = Math.max(free[d - 1], sell), ho = Math.max(hold[d - 1], buy), src = { free: sell > free[d - 1] ? "hold" : "free", hold: buy > hold[d - 1] ? "free" : "hold" };
        free.push(fr); hold.push(ho); from.push(src);
        f.push({ d, free: [...free], hold: [...hold], from: src, text: `free = max(${free[d - 1]}, ${hold[d - 1]} + ${p[d]}),  hold = max(${hold[d - 1]}, ${free[d - 1]} − ${p[d]})`, hl: ["(free, hold) = (free.max(hold + price), hold.max(free - price));"],
          say: d === 1 ? `Dan 1. Bez akcije se ostaje ako se juče nije imala (${free[0]}), ili ako se juče imala pa se danas proda (${hold[0]} + ${p[1]} = ${sell}). Sa akcijom: ili se juče imala (${hold[0]}), ili se danas kupi (${free[0]} − ${p[1]} = ${buy}). Iz oba para se uzima veće.` : `Dan ${d}, cena ${p[d]}. ${src.free === "hold" ? `Prodaja se isplati: free postaje ${fr}.` : `Prodaja ne bi donela više, free ostaje ${fr}.`} ${src.hold === "free" ? `Kupovina danas je bolja od starog držanja: hold postaje ${ho}.` : `Bolje je zadržati raniju kupovinu: hold ostaje ${ho}.`}` });
      }
      f.push({ d: n - 1, free, hold, done: true, answer: free.at(-1), text: `free = ${free.at(-1)}`, hl: ["    free"], say: `Na kraju je bolje biti bez akcije: neprodata akcija ne donosi ništa. Odgovor je ${code(free.at(-1))}.` });
      return f;
    },
    draw(f, { prices: p }) {
      const n = p.length, m = [counter(`free: ${f.free.at(-1)}   hold: ${f.hold.at(-1)}`), ...chart(p, (i) => (i === f.d && !f.done ? "active" : i < f.d || f.done ? "dim" : "idle"))];
      m.push(mark.text("lf", origin(n) - 6, RF + 25, "free", { anchor: "end", cls: "label", size: 14 }), mark.text("lh", origin(n) - 6, RH + 25, "hold", { anchor: "end", cls: "label", size: 14 }));
      for (let i = 0; i < n; i++) {
        const has = i < f.free.length, cur = i === f.d && !f.done, last = f.done && i === n - 1;
        m.push(mark.cell("f" + i, mid(i, n) - S / 2, RF, S, 40, has ? f.free[i] : "", { size: has && String(f.free[i]).length > 4 ? 12 : 16, state: !has ? "ghost" : last ? "found" : cur ? "active" : "seen" }));
        m.push(mark.cell("h" + i, mid(i, n) - S / 2, RH, S, 40, has ? f.hold[i] : "", { size: has && String(f.hold[i]).length > 4 ? 12 : 16, state: !has ? "ghost" : cur ? "active" : f.done ? "dim" : "seen" }));
      }
      if (!f.done && f.d > 0) {
        const a = mid(f.d - 1, n) + S / 2, b = mid(f.d, n) - S / 2, y = (r) => r + 20;
        m.push(mark.link("ef", a, y(f.from.free === "free" ? RF : RH), b, y(RF), { arrow: true, state: f.from.free === "hold" ? "found" : "compare" }));
        m.push(mark.link("eh", a, y(f.from.hold === "hold" ? RH : RF), b, y(RH), { arrow: true, state: f.from.hold === "free" ? "found" : "compare" }));
      }
      return [...m, ...formula(f.text, HS)];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("dp-sa-stanjima", "DP sa stanjima")}. Posle svakog dana je važno samo jedno: da li se drži akcija. Za svako od ta dva stanja se pamti najviše novca koje se može imati.</p>
        <pre>free[d] = max(free[d − 1], hold[d − 1] + prices[d])   proda danas
hold[d] = max(hold[d − 1], free[d − 1] − prices[d])   kupi danas</pre>
        <p>Novac je relativan: kupovina ga smanji za cenu, a prodaja poveća. Zato je <code>hold</code> često negativan.</p>`],
      ["Zašto je tačno", `
        <p>Svaka strategija na kraju dana d je u jednom od dva stanja, i u to stanje je došla iz jednog od dva stanja dana d − 1. Formula proba oba puta i uzima bolji. Ono što je bilo pre dana d − 1 je već sažeto u jučerašnja dva broja: od svih strategija koje su juče u istom stanju, dalje vredi nastaviti samo onu sa najviše novca.</p>`],
      ["Gde je ušteda prema grubom sili", `
        <p>Gruba sila razlikuje strategije po tome koliko je plaćena akcija u ruci. Ovde se to ne razlikuje: cena kupovine je već oduzeta od novca. Umesto 2ⁿ strategija ostaju dva broja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po dva <code>max</code> za svaki dan.</p>
        <p><b>Memorija, O(1).</b> Tabela na slici se crta samo radi pregleda; kod pamti samo jučerašnja dva broja.</p>`],
      ["Zamke", `
        <ul><li><b>Oba nova stanja se računaju iz jučerašnjih.</b> Dodela parova u jednoj naredbi to garantuje. Ovde bi i redom radilo (prodaja i kupovina istog dana se poništavaju), ali u zadacima sa provizijom ili pauzom to više ne važi.</li>
        <li><b>Odgovor je <code>free</code>,</b> ne veći od dva broja. Akcija u ruci na kraju ne vredi ništa.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>(free, hold) = (…, …)</code> je dodela torke: desna strana se izračuna cela, pa se tek onda upiše u obe promenljive.</li>
        <li><code>&amp;prices[1..]</code> preskače prvi dan, čija su stanja već postavljena; vidi ${concept("isecak", "isečak")}.</li></ul>`],
    ],
  };

  // ---------- 4. zbir rasta ----------
  const sum = {
    id: "rasti", tab: "4. Zbir rasta", name: "Zbir dnevnih rasta", file: "rises", best: true, technique: ["Greedy"], title: "Svaki rast je posebna trgovina", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Kupi danas i prodaj sutra kad god cena sutra raste. Zbir svih takvih rasta je odgovor.",
    pro: "Jedan izraz, bez grananja i bez zavisnosti između dana", con: "Radi samo kad broj trgovina nije ograničen",
    why: [["Zašto je izabrano", "Ista složenost kao ostala, a u merenju višestruko brže."], ["Ključ", "Dug rast je zbir kratkih rasta, pa se može rastaviti na dnevne."]],
    frames({ prices: p }) {
      const n = p.length, f = [], got = []; let s = 0;
      f.push({ got: [], s, hl: [".windows(2)"], say: "Gledaju se parovi susednih dana. Za svaki par je pitanje samo jedno: da li cena raste." });
      for (let d = 1; d < n; d++) {
        const diff = p[d] - p[d - 1]; if (diff > 0) { got.push([d - 1, d]); s += diff; }
        f.push({ got: [...got], s, d, diff, text: `max(0, ${p[d]} − ${p[d - 1]}) = ${Math.max(0, diff)}`, hl: [".map(|day| (day[1] - day[0]).max(0))"], say: diff > 0 ? `Od dana ${d - 1} do dana ${d} cena raste za ${diff}. Kupi se dana ${d - 1} i proda dana ${d}; ukupno ${s}.${got.length > 1 && got.at(-2)[1] === d - 1 ? " Rast se nastavlja: dve dnevne trgovine daju isto kao jedna duža." : ""}` : diff < 0 ? `Cena pada za ${-diff}. Tog dana se akcija ne drži, pa se ne dodaje ništa.` : "Cena stoji, pa nema ni zarade ni gubitka." });
      }
      f.push({ got, s, done: true, answer: s, text: `zbir = ${s}`, hl: [".sum()"], say: `Zbir svih rasta je ${code(s)}. Uzastopni dnevni porasti zajedno čine iste trgovine kao „dolina pa vrh“.` });
      return f;
    },
    draw: (f, { prices: p }) => { const on = new Set(f.got.flat()); return [counter(`zbir: ${f.s}`), ...chart(p, (i) => (f.done ? (on.has(i) ? "found" : "idle") : i === f.d ? (f.diff > 0 ? "found" : "compare") : i === f.d - 1 ? "active" : on.has(i) ? "seen" : "idle")), ...trades(f.got, p, "found", "g"), ...(!f.done && f.d && f.diff <= 0 ? trade("down", f.d - 1, f.d, p, "compare") : []), ...formula(f.text)]; },
    article: [
      ["Ideja", `
        <p>Promena cene od dana a do dana b je zbir dnevnih promena između njih. Zato je zarada od dugog rasta jednaka zbiru dnevnih rasta u njemu. Umesto traženja dolina i vrhova dovoljno je sabrati sve pozitivne dnevne promene.</p>
        <pre>cene     1   4   3   6
promene    +3  −1  +3
zbir rasta = 3 + 3 = 6</pre>`],
      ["Zašto je tačno", `
        <p>Nijedna strategija ne može da zaradi više od zbira pozitivnih promena: dok se akcija drži, zarada se menja tačno za dnevne promene, a najviše što se može je izbeći negativne. Ovo rešenje uzima baš sve pozitivne, pa dostiže tu granicu. To je ${concept("pohlepni-izbor", "pohlepni izbor")} koji ne može da pogreši.</p>`],
      ["Prava trgovina ili račun", `
        <p>Dnevne trgovine nisu nužno one koje bi se stvarno pravile. Tri dana rasta zaredom daju tri trgovine, a prava strategija bi bila jedna. Zbir je isti, a zadatak traži samo zbir.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedno oduzimanje, jedno poređenje i jedno sabiranje po danu.</p>
        <p><b>Memorija, O(1).</b> Ništa se ne čuva.</p>`],
      ["Zašto je brže od dva stanja", `
        <p>U rešenju sa stanjima svaki dan čeka da se završi prethodni, jer koristi njegova dva broja. Ovde je svaki par dana nezavisan, osim zbira. Takva petlja se može obrađivati po nekoliko dana odjednom, a prevodilac to po svemu sudeći i radi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(2)")} daje svaki par susednih dana kao isečak dužine 2.</li>
        <li>${concept("sum-i-product", "sum")} sabira sve; tip rezultata, <code>i32</code>, prevodilac zaključi iz potpisa funkcije.</li></ul>`],
    ],
  };

  LC.start({
    number: 122, title: "Best Time to Buy and Sell Stock II", difficulty: "Srednje", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: kad je budućnost poznata, zbir rasta je račun, a ne odluka koja se sreće u programu",
      summary: "Najveća ukupna zarada uz neograničen broj trgovina, sa najviše jednom akcijom u ruci.",
      topics: ["Array"],
      techniques: ["State machine DP", "Dynamic programming", "Brute force", "Greedy", "Recursion"],
      structures: ["Vec"],
      rust: ["Slice", "let else", "match", "split_first and split_last", "sum and product", "windows"],
    },
    input: {
      fields: [{ id: "prices", label: "prices", size: 30 }],
      presets: [
        { label: "Pad usred rasta", values: { prices: "1, 4, 3, 6, 2, 2, 7, 5" } },
        { label: "LeetCode 1", values: { prices: "7, 1, 5, 3, 6, 4" } },
        { label: "LeetCode 2: samo rast", values: { prices: "1, 2, 3, 4, 5" } },
        { label: "LeetCode 3: samo pad", values: { prices: "7, 6, 4, 3, 1" } },
        { label: "Testera", values: { prices: "1, 5, 1, 5, 1, 5" } },
      ],
      parse(v) {
        const prices = v.prices.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`prices: „${LC.esc(t)}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!prices.length || prices.length > 10) throw new Error("prices: za prikaz treba od 1 do 10 dana.");
        if (prices.some((x) => x > 10000)) throw new Error("prices: cena sme da bude najviše 10.000.");
        return { prices };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), top = [5, 20, 10000][Math.floor(rnd() * 3)];
        return { prices: Array.from({ length: n }, () => Math.floor(rnd() * (top + 1))) };
      },
      valid: ({ prices }, ans) => ans === total(prices),
    },
    scenes: [task, brute, valleys, states, sum],
    compare: {
      nLabel: "broj dana",
      layouts: [["random", "slučajne cene"], ["walk", "slučajan hod, ±100 dnevno"], ["falling", "cena uglavnom pada"]],
      race: [10, 20],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena do 20 dana, jer svaki dan udvostruči vreme.",
      verdictTitle: "Izabrano: zbir dnevnih rasta",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10);
        const big = at("walk", 30000), fall = at("falling", 30000), b = at("walk", 20);
        const all = Object.values(bench).flat(), worst = Math.max(...all.map((r) => r.rises / Math.min(r.states, r.valleys_peaks)));
        return `<p>Jedan prolaz, bez ijedne odluke koja zavisi od cena. Za 30.000 dana, najviše što zadatak dozvoljava, traje ${us(big.rises)} µs.</p>
        <ul><li><b>Zašto ne dva stanja:</b> ista složenost, ali svaki dan čeka prethodni. Za 30.000 dana ${us(big.states)} µs, ${x(big.states / big.rises)} puta sporije. Vredi kad broj trgovina nije slobodan (zadatak 123) ili kad postoji provizija.</li>
        <li><b>Zašto ne dolina pa vrh:</b> grananje zavisi od cena. Na slučajnom hodu ${x(big.valleys_peaks / big.rises)} puta sporije; kad cena uglavnom pada, grananje je predvidivo i razlika pada na ${x(fall.valleys_peaks / fall.rises)} puta.</li>
        <li><b>Zašto ne gruba sila:</b> za 20 dana ${num(Math.round(b.brute_force / 1e5) / 10)} ms, prema ${x(b.rises)} ns.</li>
        <li><b>Gde izabrano gubi:</b> ${worst < 1 ? "nigde u merenju." : `najviše ${x(worst)} puta.`}</li></ul>`;
      },
      article: [
        ["Od strategija do jednog zbira", `
          <ul><li><b>Gruba sila</b> pamti celu strategiju, uz cenu akcije u ruci.</li>
          <li><b>Dva stanja</b> zaborave cenu: ona je već oduzeta od novca.</li>
          <li><b>Dolina pa vrh</b> zaboravi i stanje, jer se ono vidi iz krive.</li>
          <li><b>Zbir rasta</b> zaboravi i trgovine, jer zadatak traži samo zbir.</li></ul>`],
        ["Koje se rešenje prenosi dalje", `
          <p>Izabrano je najbrže, ali se najmanje prenosi. Čim se doda ograničenje (najviše k trgovina, provizija po trgovini, dan pauze posle prodaje), zbir rasta prestaje da bude tačan, a dva stanja se samo malo dopune. Zato je ${concept("dp-sa-stanjima", "DP sa stanjima")} vredno znati i ovde.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem po (dan, drži).</b> To su dva stanja, popunjena odozgo.</li>
          <li><b>Tabela 2 × n.</b> Ista dva stanja, sa svim danima sačuvanim; prikazana je na slici scene 3, ali kod pamti samo poslednji dan.</li>
          <li><b>Pamti vrh i dno u jednom prolazu.</b> Isto kao dolina pa vrh, samo drugačije napisano.</li></ul>`],
      ],
    },
  });
})();
