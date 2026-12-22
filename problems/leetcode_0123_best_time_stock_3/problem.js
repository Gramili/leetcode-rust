// Best Time to Buy and Sell Stock III: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const STEP = 60, TOP = 62, LOW = 172, ROW = 196, S = 44, H = 318, HS = 430;
  const R1 = ROW + 78, R2 = ROW + 136;
  const origin = (n) => (W - n * STEP) / 2 + 24;
  const mid = (i, n) => origin(n) + i * STEP + STEP / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const days = (n) => `${n} ${plural(n, "dan", "dana", "dana")}`;

  // ---------- zajedničko ----------
  /** Najbolja jedna trgovina u delu [a, b); vraća { profit, buy, sell }. */
  function one(p, a = 0, b = p.length) {
    let best = { profit: 0, buy: null, sell: null }, low = null;
    for (let i = a; i < b; i++) { if (low != null && p[i] - p[low] > best.profit) best = { profit: p[i] - p[low], buy: low, sell: i }; if (low == null || p[i] < p[low]) low = i; }
    return best;
  }
  /** Nezavisno od scena: svaka granica, pa najbolja trgovina sa obe strane. */
  function bestTwo(p) {
    let best = { profit: 0, list: [] };
    for (let s = 0; s <= p.length; s++) {
      const l = one(p, 0, s), r = one(p, s), list = [l, r].filter((t) => t.profit > 0).map((t) => [t.buy, t.sell]);
      if (l.profit + r.profit > best.profit) best = { profit: l.profit + r.profit, list };
    }
    return best;
  }
  const yOf = (v, p) => { const lo = Math.min(...p), hi = Math.max(...p); return hi === lo ? (TOP + LOW) / 2 : LOW - ((v - lo) / (hi - lo)) * (LOW - TOP); };
  const counter = (t) => mark.text("count", 24, 28, t, { cls: "label", size: 15 });
  const right = (t) => mark.text("best", W - 24, 28, t, { anchor: "end", cls: "strong", size: 16 });
  const formula = (t, h = H) => (t ? [mark.text("formula", W / 2, h - 16, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const rowLabel = (key, y, t, n) => mark.text(key, origin(n) - 6, y + 25, t, { anchor: "end", cls: "label", size: 14 });
  /** Kriva cena gore i polja sa cenama dole; look(i) daje stanje dana. */
  function chart(p, look = () => "idle") {
    const n = p.length, out = [rowLabel("lp", ROW + 2, "cena", n)];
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
  const trades = (list, p, state, prefix = "t") => list.flatMap(([a, b], k) => trade(`${prefix}${k}`, a, b, p, state));
  const sumText = (list, p) => (list.length ? `${list.map(([a, b]) => `(${p[b]} − ${p[a]})`).join(" + ")} = ${list.reduce((s, [a, b]) => s + p[b] - p[a], 0)}` : "0");
  /** Red polja ispod cena; values[i] je broj ili null (još nije izračunato). */
  const valueRow = (key, y, values, n, look) => Array.from({ length: n }, (_, i) => { const v = values[i]; return mark.cell(key + i, mid(i, n) - S / 2, y, S, 40, v ?? "", { size: v != null && String(v).length > 4 ? 12 : 16, state: v == null ? "ghost" : look(i) }); });
  const divider = (s, n) => { const x = origin(n) + s * STEP; return mark.link("split", x, TOP - 18, x, ROW + S + 4, { state: "active" }); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: H,
    lead: "Za svaki dan je poznata cena akcije. Dozvoljene su <b>najviše dve</b> trgovine, i druga počinje tek kad se prva završi. Kolika je najveća ukupna zarada?",
    frames({ prices: p }) {
      const n = p.length, f = [], single = one(p), two = bestTwo(p);
      const rises = []; let a = 0;
      for (let i = 1; i <= n; i++) if (i === n || p[i] < p[i - 1]) { if (p[i - 1] > p[a]) rises.push([a, i - 1]); a = i; }
      f.push({ list: [], say: `Cene za ${days(n)}. Može se trgovati nijednom, jednom ili dvaput, ali nikad sa dve akcije odjednom.` });
      if (single.profit) f.push({ list: [[single.buy, single.sell]], mode: "active", text: sumText([[single.buy, single.sell]], p), say: `Najbolja jedna trgovina, kao u zadatku 121: dan ${single.buy} do dana ${single.sell}, zarada ${single.profit}. Druga trgovina se ne može dodati unutar nje.` });
      if (rises.length > 2) { const top = [...rises].sort((x, y) => p[y[1]] - p[y[0]] - (p[x[1]] - p[x[0]])).slice(0, 2).sort((x, y) => x[0] - y[0]), v = top.reduce((s, [b, c]) => s + p[c] - p[b], 0); f.push({ list: top, mode: v < two.profit ? "compare" : "active", text: sumText(top, p), say: `Druga pomisao: od svih rasta na krivoj uzmi dva najveća. To daje ${v}.${v < two.profit ? " Ni to nije najbolje: ponekad se isplati spojiti dva rasta preko malog pada u jednu trgovinu." : ""}` }); }
      f.push({ list: two.list, mode: "found", answer: two.profit, text: sumText(two.list, p), say: two.profit ? `Najbolje je ${two.list.length === 1 ? "trgovati samo jednom" : "trgovati dvaput"}: ${two.list.map(([b, c]) => `od dana ${b} do dana ${c}`).join(" i ")}. Odgovor je ${code(two.profit)}.` : `Cena nikad ne raste, pa se ne trguje. Odgovor je ${code(0)}.` });
      return f;
    },
    draw: (f, { prices: p }) => { const on = new Set(f.list.flat()); return [counter(`dana: ${p.length}`), ...chart(p, (i) => (on.has(i) ? f.mode : "idle")), ...trades(f.list, p, f.mode), ...formula(f.text)]; },
    article: [
      ["Zadatak svojim rečima", `
        <p>Između <a href="../leetcode_0121_best_time_stock/index.html">zadatka 121</a> (jedna trgovina) i <a href="../leetcode_0122_best_time_stock_2/index.html">zadatka 122</a> (koliko god). Dve trgovine ne smeju da se preklapaju: druga kupovina je najranije istog dana kad i prva prodaja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dana ima od 1 do 100.000.</b> Rešenje sa svim parovima trgovina, O(n⁴), ne dolazi u obzir, a ni O(n²).</li>
        <li><b>Cene su od 0 do 10.000.</b> Zarada je najviše 20.000.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Najbolja jedna trgovina, pa najbolja u ostatku.</b> Najbolja jedna trgovina često nije deo najboljeg para.</li>
        <li><b>Dva najveća rasta.</b> Ne valja kad se dva rasta isplati spojiti preko malog pada, kao u početnom primeru.</li>
        <li><b>Zbir svih rasta iz zadatka 122.</b> Može da prekorači dve trgovine.</li></ul>`],
      ["Porodica zadataka", `
        <p>Rešenje ${concept("dp-sa-stanjima", "sa stanjima")} se prenosi i na najviše k trgovina: stanja je tada 2k. Rešenje „Tabela po broju trgovina“ to pokazuje direktno.</p>`],
    ],
  };

  // ---------- 1. svaka granica ----------
  const split = {
    id: "granica", tab: "1. Svaka granica", name: "Svaka granica", file: "every_split", title: "Prva trgovina levo od granice, druga desno", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Dve trgovine se ne preklapaju, pa između njih postoji granica. Za svaku granicu se reši zadatak 121 levo i desno, i saberu se rezultati.",
    pro: "Svodi zadatak na već rešen", con: "Za svaku granicu čita ceo niz iznova",
    why: [["Prednost", "Jasna i lako proverljiva osnova."], ["Mana", "Za 100.000 dana deset milijardi koraka."]],
    frames({ prices: p }) {
      const n = p.length, f = []; let best = { profit: 0, list: [], s: 0 };
      f.push({ best, list: [], hl: ["fn one_trade(days: &[i32]) -> i32 {"], say: "Pomoćna funkcija je rešenje zadatka 121: najbolja jedna trgovina u delu niza. Glavni deo samo bira gde je granica." });
      for (let s = 0; s < n; s++) {
        const l = one(p, 0, s), r = one(p, s), v = l.profit + r.profit, list = [l, r].filter((t) => t.profit > 0).map((t) => [t.buy, t.sell]), up = v > best.profit;
        if (up) best = { profit: v, list, s };
        f.push({ s, list, best, up, text: `${l.profit} + ${r.profit} = ${v}`, hl: ["one_trade(left) + one_trade(right)"], say: `${s === 0 ? "Granica pre dana 0: leva strana je prazna, pa je to samo jedna trgovina." : `Granica pre dana ${s}.`} Levo najbolje ${l.profit}${l.profit ? ` (dan ${l.buy} do ${l.sell})` : ""}, desno ${r.profit}${r.profit ? ` (dan ${r.buy} do ${r.sell})` : ""}. Zbir ${v}${up ? ", novi najbolji." : "."}` });
      }
      f.push({ s: best.s, list: best.list, best, done: true, answer: best.profit, text: sumText(best.list, p), hl: [".unwrap_or(0)"], say: `Probano je ${n} ${plural(n, "granica", "granice", "granica")}, i za svaku je ceo niz pročitan jednom. Odgovor je ${code(best.profit)}.` });
      return f;
    },
    draw: (f, { prices: p }) => { const n = p.length, on = new Set(f.list.flat()); return [counter(f.s != null ? `granica: ${f.s}` : ""), right(`best: ${f.best.profit}`), ...chart(p, (i) => (on.has(i) ? (f.done || f.up ? "found" : "active") : f.s != null && !f.done && i < f.s ? "seen" : "idle")), ...(f.s != null && !f.done ? [divider(f.s, n)] : []), ...trades(f.list, p, f.done || f.up ? "found" : "active"), ...formula(f.text)]; },
    article: [
      ["Ideja", `
        <p>Ako su trgovine dve, prva se završi pre nego što druga počne, pa između njih postoji granica. Levo od granice je najbolja jedna trgovina, a desno takođe. Obe su zadatak 121. Proba se svaka granica.</p>`],
      ["Zašto je tačno", `
        <p>Najbolji par trgovina ima neku granicu između njih. Kad petlja stigne do nje, leva i desna strana daju bar toliko koliko te dve trgovine. Jedna trgovina je slučaj granice 0, a nijedna je zbir 0 + 0.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svaku od n granica se pročita ceo niz. Za 3.000 dana devet miliona koraka, a za 100.000 deset milijardi.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Gde je višak posla", `
        <p>Kad se granica pomeri za jedan dan, leva strana dobije jedan dan, a desna ga izgubi. Najbolja trgovina levo se tada može samo dopuniti, a ne računati iznova. Ako se rezultati za sve granice izračunaju unapred, jednim prolazom sleva i jednim zdesna, ostaje O(n). To radi sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at", "split_at")} deli niz na dva isečka bez kopiranja.</li>
        <li><code>.max().unwrap_or(0)</code>: ${code("max")} nad iteratorom vraća <code>Option</code>, jer prazan iterator nema najveći element. Zadatak garantuje bar jedan dan, ali ovako nema pretpostavke.</li></ul>`],
    ],
  };

  // ---------- 2. sleva i zdesna ----------
  const both = {
    id: "dva_prolaza", tab: "2. Sleva i zdesna", name: "Sleva i zdesna", file: "prefix_suffix", title: "Unapred izračunaj obe strane svake granice", height: HS,
    time: "O(n)", space: "O(n)",
    lead: "Prvi prolaz zapiše za svaki dan najbolju jednu trgovinu do tog dana. Drugi, zdesna, računa najbolju od tog dana nadalje i sabira sa zapisanim.",
    pro: "Linearno, i daje rezultat za svaku granicu", con: "Niz od n brojeva i dva prolaza",
    why: [["Prednost", "Od grube sile se razlikuje samo po tome što ne računa ništa dvaput."], ["Mana", "Za 100.000 dana 400 KB memorije."]],
    frames({ prices: p }) {
      const n = p.length, f = [], until = Array(n).fill(null), after = Array(n).fill(null); let low = Infinity, best = 0, high = -Infinity, aft = 0, total = 0, pick = null;
      f.push({ until: [...until], after: [...after], total, hl: ["let mut until = vec![0; n];"], say: "Gornji red, until, za svaki dan čuva najbolju jednu trgovinu koja se završi najkasnije tog dana. Popunjava se sleva, isto kao u zadatku 121." });
      for (let d = 0; d < n; d++) {
        low = Math.min(low, p[d]); const was = best; best = Math.max(best, p[d] - low); until[d] = best;
        f.push({ d, pass: 1, until: [...until], after: [...after], total, text: `until[${d}] = ${best}`, hl: ["until[day] = best;"], say: best > was ? `Dan ${d}: prodaja po ${p[d]} uz kupovinu po ${low} daje ${best}, više nego ranije.` : `Dan ${d}: najniža cena do sada je ${low}, a ništa bolje od ${best} se ne dobija.` });
      }
      for (let d = n - 1; d >= 0; d--) {
        high = Math.max(high, p[d]); aft = Math.max(aft, high - p[d]); after[d] = aft; const sum = until[d] + aft, up = sum > total; if (up) { total = sum; pick = d; }
        f.push({ d, pass: 2, until: [...until], after: [...after], total, pick, up, text: `${until[d]} + ${aft} = ${sum}`, hl: ["total = total.max(until[day] + after);"], say: `${d === n - 1 ? "Drugi prolaz ide zdesna. Donji red je najbolja trgovina koja počne najranije tog dana; za nju treba najviša cena desno, a ne najniža levo. " : ""}Dan ${d}: od njega nadalje najbolje ${aft}, a do njega ${until[d]}. Zbir ${sum}${up ? ", novi najbolji." : "."}` });
      }
      const two = bestTwo(p);
      f.push({ until, after, total, pick, done: true, list: two.list, answer: total, text: sumText(two.list, p), hl: ["total = total.max(until[day] + after);"], say: `Najbolja granica je oko dana ${pick}. Odgovor je ${code(total)}. Dva prolaza i jedan niz zamenila su n prolaza grube sile.` });
      return f;
    },
    draw(f, { prices: p }) {
      const n = p.length, on = new Set((f.list ?? []).flat()), m = [counter(`best: ${f.total}`), ...chart(p, (i) => (f.done ? (on.has(i) ? "found" : "idle") : i === f.d ? "active" : "idle"))];
      m.push(rowLabel("l1", R1, "until", n), rowLabel("l2", R2, "after", n));
      m.push(...valueRow("u", R1, f.until, n, (i) => (f.pick === i ? "found" : i === f.d ? (f.pass === 1 ? "active" : "compare") : "seen")));
      m.push(...valueRow("a", R2, f.after, n, (i) => (f.pick === i ? "found" : i === f.d ? "active" : "seen")));
      if (f.done) m.push(...trades(f.list, p, "found"));
      return [...m, ...formula(f.text, HS)];
    },
    article: [
      ["Ideja", `
        <p>Gruba sila za svaku granicu računa levu i desnu stranu iz početka. Ali leva strana za granicu d je samo nastavak leve strane za granicu d − 1. Zato se u jednom prolazu sleva zapišu sve leve strane, a u jednom prolazu zdesna izračunaju sve desne. Ovo su ${concept("prefiksni-maksimumi", "prefiksni maksimumi")} u dva smera.</p>`],
      ["Zašto je tačno", `
        <p><code>until[d]</code> je najbolja trgovina u danima 0 do d, a <code>after</code> u danima d do kraja. Obe smeju da koriste dan d, jer je prodaja i ponovna kupovina istog dana dozvoljena i ne menja ništa. Svaka granica je tako pokrivena.</p>`],
      ["Desna strana je ogledalo leve", `
        <p>Sleva se pamti najniža cena (za kupovinu) i traži najveća razlika sa današnjom. Zdesna je obrnuto: pamti se najviša cena (za prodaju) desno, a današnja je cena kupovine.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva prolaza.</p>
        <p><b>Memorija, O(n).</b> Niz <code>until</code>; desna strana se ne čuva, nego se troši odmah.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>.enumerate().rev()</code> ide zdesna, a i dalje daje pravi redni broj dana; vidi ${concept("rev", "rev")}.</li>
        <li><code>vec![0; n]</code> zauzme ceo niz odjednom, pa nema premeštanja dok se puni.</li></ul>`],
    ],
  };

  // ---------- 3. tabela po broju trgovina ----------
  const table = {
    id: "tabela", tab: "3. Po broju trgovina", name: "Tabela po broju trgovina", file: "k_table", title: "Red za jednu trgovinu, pa red za dve", height: HS,
    time: "O(n)", space: "O(n)",
    lead: "Red tabele za t trgovina kaže koliko se najviše zaradi do svakog dana. Računa se iz reda za t − 1: prodaja danas, uz kupovinu nekog ranijeg dana posle t − 1 trgovina.",
    pro: "Radi za bilo koje k, ne samo za 2", con: "Za k = 2 sporije od rešenja sa četiri broja",
    why: [["Prednost", "Opšti oblik; zadatak 188 traži baš njega."], ["Mana", "Dva niza i k prolaza."]],
    frames({ prices: p }) {
      const n = p.length, f = [], rows = [Array(n).fill(0)];
      f.push({ rows: [], hl: ["let mut row = vec![0; prices.len()];"], say: "Red za 0 trgovina je sve nule. Iz njega se računa red za jednu trgovinu, pa iz tog red za dve." });
      for (let t = 1; t <= 2; t++) {
        const prev = rows[t - 1], next = Array(n).fill(null); let ready = -Infinity, at = null;
        for (let d = 0; d < n; d++) {
          if (prev[d] - p[d] > ready) { ready = prev[d] - p[d]; at = d; }
          const before = d ? next[d - 1] : 0, sell = ready + p[d]; next[d] = Math.max(before, sell);
          const shown = [...rows.slice(1), next.slice()];
          f.push({ t, d, at, ready, rows: shown, sold: sell > before, text: `max(${before}, ${ready} + ${p[d]}) = ${next[d]}`, hl: ["next[day] = previous.max(ready + price);"],
            say: d === 0 ? `Red za ${t} ${plural(t, "trgovinu", "trgovine", "trgovina")}. ${code("ready")} je najbolje „zarada pre kupovine minus cena kupovine“; ovde ${t === 1 ? "pre kupovine nema zarade" : `zarada pre kupovine dolazi iz reda za ${t - 1}`}. Prvog dana se ne može ništa zaraditi.` : sell > before ? `Dan ${d}: prodaja po ${p[d]}, uz kupovinu dana ${at}, daje ${sell}, više od ${before}.` : `Dan ${d}: prodaja bi dala ${sell}, a do juče je već ${before}.` });
        }
        rows.push(next);
      }
      const two = bestTwo(p);
      f.push({ rows: rows.slice(1), done: true, list: two.list, answer: rows[2][n - 1], text: sumText(two.list, p), hl: ["row.last().copied().unwrap_or(0)"], say: `Poslednje polje reda za dve trgovine je odgovor: ${code(rows[2][n - 1])}.` });
      return f;
    },
    draw(f, { prices: p }) {
      const n = p.length, on = new Set((f.list ?? []).flat()), m = [counter(f.ready != null ? `ready: ${f.ready}` : ""), ...chart(p, (i) => (f.done ? (on.has(i) ? "found" : "idle") : i === f.d ? "active" : i === f.at ? "compare" : "idle"))];
      m.push(rowLabel("l1", R1, "1 trg.", n), rowLabel("l2", R2, "2 trg.", n));
      [R1, R2].forEach((y, k) => m.push(...valueRow("r" + k, y, f.rows[k] ?? [], n, (i) => (f.done && k === 1 && i === n - 1 ? "found" : k + 1 === f.t && i === f.d ? (f.sold ? "found" : "active") : f.t === 2 && k === 0 && i === f.at ? "compare" : "seen"))));
      if (!f.done && f.at != null && f.at !== f.d) m.push(...trade("now", f.at, f.d, p, f.sold ? "found" : "active"));
      if (f.done) m.push(...trades(f.list, p, "found"));
      return [...m, ...formula(f.text, HS)];
    },
    article: [
      ["Ideja", `
        <p>Neka je <code>dp[t][d]</code> najveća zarada do dana d sa najviše t trgovina. Dana d se ili ne prodaje, pa je to <code>dp[t][d − 1]</code>, ili se prodaje akcija kupljena nekog dana j:</p>
        <pre>dp[t][d] = max(dp[t][d − 1],  prices[d] + max over j ≤ d (dp[t − 1][j] − prices[j]))</pre>
        <p>Unutrašnji maksimum se ne računa iz početka za svaki d, nego se dopunjava: to je <code>ready</code>.</p>`],
      ["Zašto je tačno", `
        <p>Pre kupovine dana j sme da se obavi najviše t − 1 trgovina, i najbolje što se tako može je <code>dp[t − 1][j]</code>. Uz kupovinu dana j i prodaju dana d to je t trgovina. Proba se svako j, a <code>ready</code> čuva najbolje među njima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>, za k = 2 dakle O(n): po jedan prolaz za svaki red.</p>
        <p><b>Memorija, O(n).</b> Dva reda; stariji redovi se ne čuvaju, kao u ${concept("jedan-red-tabele", "jednom redu tabele")}.</p>`],
      ["Odnos prema rešenju sa stanjima", `
        <p>Ako se petlje zamene, spolja dani, a unutra trgovine, za svaki red je dovoljan jedan broj umesto niza. Tada se dobija tačno sledeće rešenje: <code>buy1</code> i <code>buy2</code> su dva <code>ready</code>, a <code>sell1</code> i <code>sell2</code> poslednja polja dva reda.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>const TRADES: usize = 2</code> unutar funkcije; promenom te jedne vrednosti rešava se i zadatak sa najviše k trgovina. Vidi ${concept("const", "const")}.</li>
        <li><code>ready</code> počinje od <code>i32::MIN</code>, ali se pre prvog sabiranja već poveća na <code>row[0] − prices[0]</code>, pa prekoračenja nema.</li>
        <li><code>row = next</code> premešta niz, bez kopiranja.</li></ul>`],
    ],
  };

  // ---------- 4. četiri stanja ----------
  const NAMES = ["buy1", "sell1", "buy2", "sell2"];
  const states = {
    id: "stanja", tab: "4. Četiri stanja", name: "Četiri stanja", file: "states", best: true, technique: ["State machine DP"], title: "Kupio prvu, prodao prvu, kupio drugu, prodao drugu", height: HS,
    time: "O(n)", space: "O(1)",
    lead: "Svaki trenutak pripada jednom od četiri stanja u lancu. Za svako se pamti najviše novca koje se u njemu može imati, i svakog dana se sva četiri dopune redom.",
    pro: "Jedan prolaz, četiri broja", con: "Svaki dan čeka na prethodni, pa ne može da se ubrza obradom više dana odjednom",
    why: [["Zašto je izabrano", "Najbolja složenost, najmanje memorije, i najbrže u merenju."], ["Ključ", "Broj obavljenih trgovina je deo stanja."]],
    frames({ prices: p }) {
      const n = p.length, f = []; let v = [-Infinity, 0, -Infinity, 0];
      f.push({ v: [...v], hl: ["let (mut buy1, mut sell1) = (i32::MIN, 0);"], say: "Pre prvog dana se ne drži nijedna akcija: stanja „kupio“ su nemoguća (MIN), a „prodao“ su 0, jer je ne trgovati isto što i trgovati bez zarade." });
      for (let d = 0; d < n; d++) {
        const old = v, x = p[d], nv = [Math.max(old[0], -x)]; nv.push(Math.max(old[1], nv[0] + x)); nv.push(Math.max(old[2], nv[1] - x)); nv.push(Math.max(old[3], nv[2] + x));
        const changed = nv.map((val, k) => val !== old[k]); v = nv;
        const what = [changed[0] && `prva kupovina po ${x} je jeftinija nego ranije`, changed[1] && `prva prodaja danas daje ${nv[1]}`, changed[2] && `druga kupovina danas ostavlja ${nv[2]}`, changed[3] && `druga prodaja danas daje ${nv[3]}`].filter(Boolean);
        f.push({ d, v: [...v], changed, text: `${NAMES.map((s, k) => `${s} ${fmt(nv[k])}`).join(",  ")}`, hl: ["sell2 = sell2.max(buy2 + price);"], say: `Dan ${d}, cena ${x}. ${what.length ? `${what.join("; ")}.`.replace(/^./, (c) => c.toUpperCase()) : "Nijedno stanje se ne popravlja."}${d === 0 ? " Stanja se dopunjavaju redom, svako iz prethodnog već dopunjenog: kupovina i prodaja istog dana daju 0, pa to ne smeta." : ""}` });
      }
      const two = bestTwo(p);
      f.push({ v, done: true, list: two.list, answer: v[3], text: sumText(two.list, p), hl: ["sell2 = sell2.max(buy2 + price);"], say: `Odgovor je ${code("sell2")} = ${code(v[3])}. U njemu je i slučaj jedne trgovine (druga sa zaradom 0) i nijedne.` });
      return f;
    },
    draw(f, { prices: p }) {
      const n = p.length, on = new Set((f.list ?? []).flat()), m = [counter(f.done ? "posle poslednjeg dana" : f.d != null ? `dan ${f.d}` : "pre prvog dana"), ...chart(p, (i) => (f.done ? (on.has(i) ? "found" : "idle") : i === f.d ? "active" : f.d != null && i < f.d ? "dim" : "idle"))];
      const w = 96, gap = 44, x0 = (W - (4 * w + 3 * gap)) / 2, y = R1 + 6;
      NAMES.forEach((s, k) => {
        m.push(mark.cell("s" + k, x0 + k * (w + gap), y, w, 50, fmt(f.v[k]), { sub: s, size: 18, state: f.done ? (k === 3 ? "found" : "seen") : f.changed?.[k] ? "found" : f.v[k] === -Infinity ? "ghost" : "seen" }));
        if (k) m.push(mark.link("e" + k, x0 + k * (w + gap) - gap + 6, y + 25, x0 + k * (w + gap) - 6, y + 25, { arrow: true, state: f.changed?.[k] ? "found" : "seen" }));
      });
      if (f.done) m.push(...trades(f.list, p, "found"));
      return [...m, ...formula(f.text, HS)];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("dp-sa-stanjima", "DP sa stanjima")}. Sa najviše dve trgovine, svaki trenutak pripada jednom od četiri stanja: posle prve kupovine, posle prve prodaje, posle druge kupovine, posle druge prodaje. Za svako se pamti najviše novca koje se u tom stanju može imati.</p>
        <pre>buy1  = max(buy1,  −price)          kupi prvu danas
sell1 = max(sell1, buy1 + price)    prodaj prvu danas
buy2  = max(buy2,  sell1 − price)   kupi drugu danas
sell2 = max(sell2, buy2 + price)    prodaj drugu danas</pre>`],
      ["Zašto je tačno", `
        <p>Dve strategije u istom stanju posle istog dana imaju iste mogućnosti nadalje: isti broj preostalih trgovina i isto „drži ili ne drži“. Zato je dovoljno pamtiti bolju. Svako stanje može da ostane isto ili da dođe iz prethodnog u lancu, i formula proba oba.</p>`],
      ["Zašto redosled u danu ne smeta", `
        <p>Naredbe koriste vrednosti koje su prethodne već dopunile <b>za isti dan</b>. To znači kupovinu i prodaju istog dana, sa zaradom 0, što ništa ne menja. Zato nisu potrebne kopije jučerašnjih vrednosti. Sa provizijom po trgovini ovo više ne bi važilo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Četiri <code>max</code> po danu.</p>
        <p><b>Memorija, O(1).</b> Četiri broja. Za najviše k trgovina bilo bi 2k brojeva i vreme O(k · n).</p>`],
      ["Zamke", `
        <ul><li><b>Početak „kupio“ stanja.</b> Mora biti nemoguće, inače bi se prodaja dogodila bez kupovine. <code>i32::MIN</code> je bezbedan jer se odmah prvog dana zameni sa <code>−price</code>, pre nego što se na njega išta doda.</li>
        <li><b>Odgovor je <code>sell2</code>.</b> On je uvek bar <code>sell1</code>, jer druga trgovina sme da bude prazna.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Četiri obične promenljive se drže u registrima procesora; tabela ne postoji ni u memoriji.</li>
        <li>Vidi i ${concept("min-max", "i32::MIN i i32::MAX")}.</li></ul>`],
    ],
  };
  function fmt(v) { return v === -Infinity ? "MIN" : v; }

  LC.start({
    number: 123, title: "Best Time to Buy and Sell Stock III", difficulty: "Teško", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: tačno dve trgovine sa poznatom budućnošću se ne sreću u programu",
      summary: "Najveća ukupna zarada sa najviše dve trgovine koje se ne preklapaju.",
      topics: ["Array"],
      techniques: ["State machine DP", "Dynamic programming", "Forward and backward passes", "Brute force", "Rolling array", "Prefix maxima"],
      structures: ["Vec"],
      rust: ["const", "i32::MIN and i32::MAX", "rev", "split_at"],
    },
    input: {
      fields: [{ id: "prices", label: "prices", size: 30 }],
      presets: [
        { label: "Dva najveća rasta nisu najbolja", values: { prices: "3, 1, 9, 8, 10, 2, 6, 4" } },
        { label: "LeetCode 1", values: { prices: "3, 3, 5, 0, 0, 3, 1, 4" } },
        { label: "LeetCode 2: samo rast", values: { prices: "1, 2, 3, 4, 5" } },
        { label: "LeetCode 3: samo pad", values: { prices: "7, 6, 4, 3, 1" } },
        { label: "Jedna trgovina nije deo para", values: { prices: "1, 7, 2, 9" } },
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
      valid: ({ prices }, ans) => {
        // Svi parovi nepreklopljenih trgovina, bez ijedne pametne ideje.
        const n = prices.length; let best = 0;
        for (let a = 0; a < n; a++) for (let b = a; b < n; b++) { best = Math.max(best, prices[b] - prices[a]); for (let c = b; c < n; c++) for (let d = c; d < n; d++) best = Math.max(best, prices[b] - prices[a] + prices[d] - prices[c]); }
        return ans === best;
      },
    },
    scenes: [task, split, both, table, states],
    compare: {
      nLabel: "broj dana",
      layouts: [["random", "slučajne cene"], ["walk", "slučajan hod, ±100 dnevno"], ["falling", "cena uglavnom pada"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje i oslobađanje ulaza se ne mere. Svaka granica je merena do 3.000 dana.",
      verdictTitle: "Izabrano: četiri stanja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10);
        const big = at("walk", 100000), m3 = at("walk", 3000);
        const all = Object.values(bench).flat(), worst = Math.max(...all.map((r) => r.states / Math.min(r.prefix_suffix, r.k_table)));
        return `<p>Jedan prolaz, četiri broja. Za 100.000 dana, najviše što zadatak dozvoljava, traje ${us(big.states)} µs.</p>
        <ul><li><b>Zašto ne sleva i zdesna:</b> ista složenost, ali dva prolaza i niz od n brojeva. Za 100.000 dana ${us(big.prefix_suffix)} µs, ${x(big.prefix_suffix / big.states)} puta sporije.</li>
        <li><b>Zašto ne tabela po broju trgovina:</b> k prolaza i dva niza. Za 100.000 dana ${us(big.k_table)} µs, ${x(big.k_table / big.states)} puta sporije. Vredi kad je k veliko ili zadato spolja.</li>
        <li><b>Zašto ne svaka granica:</b> O(n²). Za 3.000 dana ${num(Math.round(m3.every_split / 1e5) / 10)} ms, prema ${us(m3.states)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${worst < 1 ? "nigde u merenju." : `najviše ${x(worst)} puta.`}</li></ul>`;
      },
      article: [
        ["Od granice do četiri broja", `
          <ul><li><b>Svaka granica</b> za svaku podelu rešava zadatak 121 dvaput.</li>
          <li><b>Sleva i zdesna</b> rešenja za sve granice računa unapred, u dva prolaza.</li>
          <li><b>Tabela po broju trgovina</b> gleda isti problem drugačije: ne gde je granica, nego koliko je trgovina već obavljeno.</li>
          <li><b>Četiri stanja</b> zamene petlje u tabeli, pa svaki red sažmu u dva broja.</li></ul>`],
        ["Zašto je k_table u merenju sporije od sleva i zdesna", `
          <p>Obe su linearne, ali tabela pravi dva niza po trgovini i čita ceo niz cena dvaput, a svaki korak ima jedno grananje više (<code>if day &gt; 0</code>). Za k = 2 je to više posla nego dva prolaza bez tabele.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi parovi trgovina, O(n⁴).</b> Koristi se samo kao provera u testovima.</li>
          <li><b>Rekurzija sa pamćenjem po (dan, broj trgovina, drži).</b> To su četiri stanja, popunjena odozgo, sa tabelom 4 · n.</li>
          <li><b>Dve najveće trgovine dolina–vrh.</b> Netačno, kao što pokazuje početni primer.</li></ul>`],
      ],
    },
  });
})();
