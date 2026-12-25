// Range Sum Query 2D - Immutable: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const lines = (n) => `${n} ${plural(n, "red", "reda", "redova")}`;
  const show = (v) => String(v).replace("-", "−");
  const signed = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const add = (a) => a.map((v, i) => (i ? signed(v) : show(v))).join(" + ");
  const list = (a) => `[${a.map(show).join(", ")}]`;
  const MAX = 5, MAX_Q = 3, TOP = 99;

  // ---------- račun ----------
  const total = (g, [r1, c1, r2, c2]) => { let s = 0; for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) s += g[r][c]; return s; };
  const answersOf = ({ g, queries }) => queries.map((q) => total(g, q));
  /** Zbir prvih r redova i prvih c kolona. */
  const corner = (g, r, c) => total(g, [0, 0, r - 1, c - 1]);
  const area = ([r1, c1, r2, c2]) => (r2 - r1 + 1) * (c2 - c1 + 1);
  const has = ([r1, c1, r2, c2], r, c) => r >= r1 && r <= r2 && c >= c1 && c <= c2;

  // ---------- crtanje ----------
  const P = 46, S = 42, TOPY = 66, LX = 60, RX = 420, TEXT = 366, CALLS = 408, H = 470;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  /** Tabla sa brojevima redova i kolona; `look(r, c)` daje { text, state }. */
  function board(key, x, rows, cols, title, look) {
    const out = [label(key + "t", x, TOPY - 36, title)];
    for (let c = 0; c < cols; c++) out.push(label(`${key}c${c}`, x + c * P + S / 2, TOPY - 8, c, { anchor: "middle", size: 12 }));
    for (let r = 0; r < rows; r++) {
      out.push(label(`${key}r${r}`, x - 8, TOPY + r * P + S / 2 + 4, r, { anchor: "end", size: 12 }));
      for (let c = 0; c < cols; c++) { const o = look(r, c); out.push(mark.cell(`${key}${r}_${c}`, x + c * P, TOPY + r * P, S, S, o.text == null ? "" : show(o.text), { size: String(o.text ?? "").length > 4 ? 13 : 15, state: o.state })); }
    }
    return out;
  }
  const matrix = (g, look) => board("g", LX, g.length, g[0].length, "matrix", (r, c) => ({ text: g[r][c], state: look(r, c) }));
  function calls(queries, answers, f) {
    const w = 170, x = (W - queries.length * w + 20) / 2;
    return queries.flatMap((q, k) => [label("ql" + k, x + k * w, CALLS + 23, q.join(", "), { size: 14 }), mark.cell("q" + k, x + k * w + 92, CALLS, 56, 34, k < f.given ? show(answers[k]) : "", { size: 15, state: k >= f.given ? (k === f.q ? "active" : "ghost") : f.done || k === f.q ? "found" : "seen" })]);
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Četiri pravougaonika iz istog ugla", height: H,
    lead: "Data je tabela brojeva koja se ne menja. Poziv <code>sum_region(row1, col1, row2, col2)</code> vraća zbir pravougaonika čiji je gornji levi ugao (row1, col1), a donji desni (row2, col2). Svaki poziv mora da bude <b>O(1)</b>.",
    frames(input) {
      const { g, queries } = input, rows = g.length, cols = g[0].length, ans = answersOf(input), f = [];
      f.push({ given: 0, say: `Tabela ima ${lines(rows)} i ${cols} ${plural(cols, "kolonu", "kolone", "kolona")}. Pitanje su četiri broja: red i kolona jednog ugla, pa red i kolona suprotnog.` });
      queries.forEach((q, k) => f.push({ given: k + 1, q: k, region: q, text: `zbir: ${show(ans[k])}`, say: `Pitanje ${q.join(", ")}: od reda ${q[0]} do reda ${q[2]} i od kolone ${q[1]} do kolone ${q[3]}, sa oba kraja. To je ${fields(area(q))}, a zbir je ${show(ans[k])}.` }));
      // Za dokaz je najbolje pitanje koje ne dodiruje ni gornju ni levu ivicu.
      const at = queries.map((_, k) => k).sort((a, b) => ((queries[b][0] > 0) + (queries[b][1] > 0)) - ((queries[a][0] > 0) + (queries[a][1] > 0)))[0];
      const [r1, c1, r2, c2] = queries[at], parts = [[r2 + 1, c2 + 1, 1], [r1, c2 + 1, -1], [r2 + 1, c1, -1], [r1, c1, 1]];
      const step = (n, say) => { const v = parts.slice(0, n).reduce((s, [r, c, sign]) => s + sign * corner(g, r, c), 0); f.push({ given: queries.length, region: queries[at], counts: g.map((row, r) => row.map((_, c) => parts.slice(0, n).reduce((s, [a, b, sign]) => s + (r < a && c < b ? sign : 0), 0))), text: `${parts.slice(0, n).map(([r, c, sign], i) => `${i ? (sign > 0 ? "+ " : "− ") : ""}${signed(corner(g, r, c))}`).join(" ")}${n > 1 ? ` = ${show(v)}` : ""}`, say }); };
      step(1, `Zbir može i zaobilazno, samo od pravougaonika koji počinju u <b>gornjem levom uglu tabele</b>. Uzmimo pitanje ${queries[at].join(", ")}. Prvo onaj do polja (${r2}, ${c2}): zbir mu je ${show(corner(g, r2 + 1, c2 + 1))}. Desno piše koliko je puta koje polje ubrojano.`);
      step(2, r1 ? `Višak iznad: ${r1 === 1 ? "red 0" : `redovi od 0 do ${r1 - 1}`}, do iste kolone. I taj deo kreće iz ugla. Oduzima se ${signed(corner(g, r1, c2 + 1))}, i ta polja su na nuli.` : "Višak iznad: traženi deo već počinje od reda 0, pa viška nema i oduzima se 0.");
      step(3, c1 ? `Višak levo: ${c1 === 1 ? "kolona 0" : `kolone od 0 do ${c1 - 1}`}, do istog reda. Oduzima se ${signed(corner(g, r2 + 1, c1))}. ${r1 ? "Ali polja levo iznad su oduzeta <b>dvaput</b>: na njima piše −1." : "Gore viška nije bilo, pa ništa nije oduzeto dvaput."}` : "Višak levo: traženi deo počinje od kolone 0, pa se i tu oduzima 0.");
      step(4, r1 && c1 ? `Zato se ugao vrati jednom, plus ${signed(corner(g, r1, c1))}. Sada traženi deo ima svuda 1, a sve ostalo 0. Zbir je ${show(ans[at])}, <b>iz četiri broja</b>, ma koliko velik bio pravougaonik.` : `Ugao se vraća uvek, ali ovde je prazan, dakle plus 0. Traženi deo ima 1, ostalo 0, i zbir je ${show(ans[at])}. Isti račun, bez posebnih slučajeva.`);
      f.push({ given: queries.length, done: true, answer: ans, say: `Odgovori su <b>${list(ans)}</b>. Pravougaonika iz ugla ima samo onoliko koliko i polja, pa svi mogu da se izračunaju unapred.` });
      return f;
    },
    draw(f, input) {
      const { g, queries } = input, m = matrix(g, (r, c) => (f.region ? (has(f.region, r, c) ? (f.counts ? "found" : "active") : "dim") : "idle"));
      if (f.counts) m.push(...board("n", RX, g.length, g[0].length, "koliko je puta polje ubrojano", (r, c) => { const v = f.counts[r][c]; return { text: v, state: v < 0 ? "active" : v === 0 ? "dim" : has(f.region, r, c) ? "found" : "compare" }; }));
      if (f.text) m.push(center("t", TEXT, f.text));
      return [...m, ...calls(queries, answersOf(input), f)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primer sa LeetCode-a:</p>
        <pre>3 0 1 4 2      sum_region(2, 1, 4, 3) -> 8
5 6 3 2 1      sum_region(1, 1, 2, 2) -> 11
1 2 0 1 5      sum_region(1, 2, 2, 4) -> 12
4 1 0 1 7
1 0 3 0 5</pre>
        <p>To je zadatak ${problem("0303", "range_sum_query_immutable", "", "303, Range Sum Query")}, prenet sa niza na tabelu.</p>`],
      ["Šta se menja u odnosu na niz", `
        <p>Deo niza ima dve granice, i ispred njega postoji samo jedan višak. Pravougaonik ima dva viška, iznad i levo, a oni se <b>preklapaju</b> u uglu. Otuda četiri broja umesto dva, i otuda jedan plus na kraju.</p>
        <p>To je najmanji slučaj pravila ${concept("ukljucivanje-i-iskljucivanje", "uključivanja i isključivanja")}: što je oduzeto dvaput, mora jednom da se vrati.</p>`],
      ["Zašto ne sve moguće pravougaonike", `<p>U nizu od n brojeva delova ima oko n²/2. U tabeli 200 × 200 pravougaonika ima 20.100 · 20.100, dakle 404.010.000. Tabela svih odgovora bi zauzela 1,6 GB. A onih koji počinju u gornjem levom uglu ima samo 40.000.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Redova i kolona je od 1 do 200, a brojevi su od −10.000 do 10.000.</li>
        <li>Poziva je najviše 10.000, i uvek je row1 ≤ row2 i col1 ≤ col2, unutar tabele.</li>
        <li>Najveći zbir je 40.000 · 10.000, dakle 400 miliona, i staje u ${code("i32")}. Međuzbir ${code("ceo − gore − levo")} je najviše tri puta toliki, pa staje i on.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen ugao.</b> Greška se ne vidi kad pravougaonik dodiruje gornju ili levu ivicu, jer je ugao tada prazan. Primer 2, 1, 4, 3 je odmah otkrije.</li>
        <li><b>Redosled brojeva.</b> Pitanje je red, kolona, red, kolona, a ne dva reda pa dve kolone.</li></ul>`],
    ],
  };

  // ---------- 1. polje po polje ----------
  const perQuery = {
    id: "svako_posebno", tab: "1. Polje po polje", name: "Polje po polje", file: "per_query", technique: ["Brute force"], title: "Saberi ceo pravougaonik, svaki put", height: H,
    time: "O(m · n · q)", space: "O(1)",
    lead: "Konstruktor sačuva tabelu. Svaki poziv prođe kroz redove pravougaonika i sabere sva njegova polja. Sa m i n su označeni redovi i kolone, a sa q broj pitanja.",
    pro: "Ništa se ne priprema, i tabela sme da se menja", con: "Ne ispunjava zahtev zadatka da poziv bude O(1)",
    why: [["Prednost", "Za jedno pitanje je najbrže: čita samo svoj deo."], ["Mana", "Pitanje za celu tabelu 200 × 200 pročita 40.000 polja, svaki put."]],
    frames(input) {
      const { g, queries } = input, ans = answersOf(input), f = []; let reads = 0;
      const seen = g.map((row) => row.map(() => 0)), snap = (o) => f.push({ reads, seen: seen.map((r) => [...r]), ...o });
      const visit = (r, c1, c2) => { for (let c = c1; c <= c2; c++) { seen[r][c]++; reads++; } };
      snap({ given: 0, hl: ["NumMatrix { matrix }"], say: "Konstruktor samo preuzme tabelu. Desno će se brojati koliko je puta koje polje pročitano." });
      queries.forEach((q, k) => {
        const [r1, c1, r2, c2] = q;
        if (k === 0) { let sum = 0; for (let r = r1; r <= r2; r++) { const part = g[r].slice(c1, c2 + 1), s = part.reduce((a, b) => a + b, 0); visit(r, c1, c2); sum += s; snap({ given: 0, q: 0, region: q, row: r, text: `zbir do sada: ${show(sum)}`, hl: ["sum += row[col1 as usize..=col2 as usize].iter().sum::<i32>();"], say: r === r1 ? `Pitanje ${q.join(", ")}. Iz reda ${r} se uzimaju samo kolone od ${c1} do ${c2}: ${add(part)}${part.length > 1 ? ` = ${show(s)}` : ""}.` : `Red ${r}: ${add(part)}${part.length > 1 ? ` = ${show(s)}` : ""}. Zbir je ${show(sum)}.` }); } }
        else for (let r = r1; r <= r2; r++) visit(r, c1, c2);
        const again = k ? seen.flatMap((row, r) => row.filter((v, c) => has(q, r, c) && v > 1)).length : 0;
        snap({ given: k + 1, q: k, region: q, text: `zbir: ${show(ans[k])}`, hl: k ? ["for row in &self.matrix[row1 as usize..=row2 as usize] {"] : ["pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {"], say: k === 0 ? `Vraća se ${show(ans[0])}, posle ${reads} ${plural(reads, "čitanja", "čitanja", "čitanja")}. Ništa od toga se ne pamti.` : `Pitanje ${q.join(", ")}: ispočetka ${fields(area(q))}, zbir ${show(ans[k])}. ${again ? `Od toga ${plural(again, "je već ranije čitano", "su već ranije čitana", "je već ranije čitano")} ${again}.` : "Ova polja još niko nije čitao."}` });
      });
      snap({ given: queries.length, done: true, answer: ans, hl: ["impl NumMatrix {"], say: `Odgovori su <b>${list(ans)}</b>, posle ${reads} čitanja. Tabela je bila ista za sva pitanja, a to nigde nije iskorišćeno.` });
      return f;
    },
    draw(f, input) {
      const { g, queries } = input;
      return [...matrix(g, (r, c) => (!f.region ? "idle" : !has(f.region, r, c) ? "dim" : f.row == null || r === f.row ? "active" : r < f.row ? "seen" : "idle")),
        ...board("n", RX, g.length, g[0].length, "koliko je puta polje pročitano", (r, c) => ({ text: f.seen[r][c], state: f.seen[r][c] > 1 ? "compare" : f.seen[r][c] ? "seen" : "ghost" })),
        center("t", TEXT, f.text ?? `ukupno čitanja: ${f.reads}`), ...calls(queries, answersOf(input), f)];
    },
    article: [
      ["Ideja", `<p>${concept("gruba-sila", "Gruba sila")}: dve petlje, po redovima i po kolonama pravougaonika. Unutrašnju zamenjuje zbir isečka jednog reda.</p>`],
      ["Zašto je tačno", `<p>Isečak redova uzima redove od ${code("row1")} do ${code("row2")}, a isečak u redu kolone od ${code("col1")} do ${code("col2")}. Svako polje pravougaonika je u tačno jednom takvom isečku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · q).</b> Slučajan pravougaonik pokriva u proseku oko devetinu tabele: trećinu redova i trećinu kolona. Za tabelu 200 × 200 i 10.000 pitanja to je oko 45 miliona sabiranja, a najviše 400 miliona.</p>
        <p><b>Memorija, O(1)</b> pored same tabele.</p>`],
      ["Kada je ovo pravi izbor", `<p>Kad je pitanje jedno ili ih je tek nekoliko, i kad se tabela stalno menja. Svaka priprema mora bar jednom da pročita celu tabelu, a ovo čita samo ono za šta je pitano.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sum::<i32>()")}: tip se piše jer ${code("sum +=")} prevodiocu ne govori šta je na desnoj strani. Vidi ${concept("sum-i-product", "sum")}.</li>
        <li>Svaki red je poseban niz u memoriji, pa svaki red košta i skok na novo mesto. Kod niskih i širokih pravougaonika se to ne primeti, a kod uskih i visokih da.</li></ul>`],
    ],
  };

  // ---------- 2. zbirovi po redu ----------
  const rowPrefix = {
    id: "po_redu", tab: "2. Zbirovi u svakom redu", name: "Prefiksni zbirovi po redu", file: "row_prefix", technique: ["Prefix sums"], title: "Svaki red je zadatak 303", height: H,
    time: "O(m · n + m · q)", space: "O(m · n)",
    lead: "Tabela je spisak nizova, a za jedan niz već postoji rešenje: zbirovi od početka. Svaki red dobije svoje, pa je deo reda jedno oduzimanje.",
    pro: "Nijedna nova ideja; izmena jednog polja kvari samo njegov red", con: "Poziv i dalje prolazi kroz redove, pa nije O(1)",
    why: [["Prednost", "Za pravougaonik od jednog reda čita samo dva broja."], ["Mana", "Visok pravougaonik ima mnogo redova, i svaki je na drugom mestu u memoriji."]],
    frames(input) {
      const { g, queries } = input, cols = g[0].length, ans = answersOf(input), f = [];
      const upto = (r, c) => g[r].slice(0, c).reduce((a, b) => a + b, 0);
      f.push({ given: 0, made: 0, hl: ["sums.push(0);"], say: "Svaki red dobija svoj niz zbirova, duži za jedno mesto: na početku je 0, zbir nula brojeva." });
      g.forEach((row, r) => f.push({ given: 0, made: r + 1, row: r, hl: ["sum += x;", "rows.push(sums);"], say: r === 0 ? `Red 0: ${Array.from({ length: cols + 1 }, (_, c) => show(upto(0, c))).join(", ")}. Poslednji je zbir celog reda.` : `Red ${r} ne zna ništa o redovima iznad. Zbir kreće opet od nule i stiže do ${show(upto(r, cols))}.` }));
      let reads = 0;
      queries.forEach((q, k) => {
        const [r1, c1, r2, c2] = q; let sum = 0;
        if (k === 0) for (let r = r1; r <= r2; r++) { const a = upto(r, c2 + 1), b = upto(r, c1); sum += a - b; reads += 2; f.push({ given: 0, made: g.length, q: 0, region: q, row: r, ends: [r, r, c1, c2 + 1], text: `${show(a)} − ${signed(b)} = ${show(a - b)},  zbir do sada: ${show(sum)}`, hl: ["sums[to] - sums[from]"], say: r === r1 ? `Pitanje ${q.join(", ")}. U redu ${r}: zapis ${c2 + 1} manje zapis ${c1}, dakle ${show(a)} − ${signed(b)} = ${show(a - b)}. Koliko je kolona, svejedno je.` : `Red ${r}: ${show(a)} − ${signed(b)} = ${show(a - b)}. Zbir je ${show(sum)}.` }); }
        else reads += 2 * (r2 - r1 + 1);
        f.push({ given: k + 1, made: g.length, q: k, region: q, ends: [r1, r2, c1, c2 + 1], text: `zbir: ${show(ans[k])}`, hl: ["let rows = &self.rows[row1 as usize..=row2 as usize];"], say: k === 0 ? `${r2 > r1 ? `Kroz ${lines(r2 - r1 + 1)}, po dva čitanja u svakom` : "Jedan red, dva čitanja"}: ${show(ans[0])}. Kolone više ne koštaju, ali redovi koštaju.` : `Pitanje ${q.join(", ")}: ${lines(r2 - r1 + 1)}, dakle ${2 * (r2 - r1 + 1)} ${plural(2 * (r2 - r1 + 1), "čitanje", "čitanja", "čitanja")}. Zbir je ${show(ans[k])}.` });
      });
      f.push({ given: queries.length, made: g.length, done: true, answer: ans, hl: ["NumMatrix { rows }"], say: `Odgovori su <b>${list(ans)}</b>, posle ${reads} ${plural(reads, "čitanja", "čitanja", "čitanja")} zapisa. Prolaz kroz redove je opet sabiranje uzastopnih brojeva, sada naniže. A za to ista tehnika može još jednom.` });
      return f;
    },
    draw(f, input) {
      const { g, queries } = input, cols = g[0].length;
      return [...matrix(g, (r, c) => (f.region ? (has(f.region, r, c) ? (f.row == null || f.row === r ? "active" : "idle") : "dim") : f.row === r ? "active" : f.done ? "dim" : "idle")),
        ...board("s", RX, g.length, cols + 1, "rows: zbir reda do te granice", (r, c) => ({ text: r < f.made ? g[r].slice(0, c).reduce((a, b) => a + b, 0) : null, state: r >= f.made ? "ghost" : f.ends ? (r < f.ends[0] || r > f.ends[1] ? "dim" : c === f.ends[3] ? "active" : c === f.ends[2] ? "compare" : "seen") : r === f.row ? "active" : "seen" })),
        ...(f.text ? [center("t", TEXT, f.text)] : []), ...calls(queries, answersOf(input), f)];
    },
    article: [
      ["Ideja", `<p>Isti postupak kao u ${problem("0303", "range_sum_query_immutable", "prefiksi", "zadatku 303")}, primenjen m puta, na svaki red posebno. Jedan red pravougaonika tada košta jedno oduzimanje umesto sabiranja svih kolona.</p>`],
      ["Zašto je tačno", `<p>${code("rows[r][c]")} je zbir prvih c brojeva reda r. Razlika zapisa ${code("col2 + 1")} i ${code("col1")} je zato zbir kolona od ${code("col1")} do ${code("col2")} u tom redu. Pravougaonik je zbir takvih delova po redovima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n + m · q)</b>: priprema pročita tabelu jednom, a pitanje najviše m redova. Za 200 redova i 10.000 pitanja to je najviše dva miliona oduzimanja, umesto 400 miliona sabiranja.</p>
        <p><b>Memorija, O(m · n)</b>, uz po jedan broj više u svakom redu.</p>`],
      ["Kada je ovo dobar izbor", `
        <ul><li><b>Tabela ima malo redova, a mnogo kolona</b>, na primer deset senzora i godina merenja. Prolaz kroz deset redova ne smeta.</li>
        <li><b>Povremeno se menja jedno polje.</b> Popravlja se samo njegov red, a ne sve ispod i desno.</li></ul>
        <p>Kad je redova mnogo a kolona malo, zbirovi se prave po kolonama.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("from")} i ${code("to")} se izračunaju jednom, pre petlje, jer su isti za sve redove.</li>
        <li>${code(".map(…).sum()")} čita po dva broja iz svakog reda, ali svaki red je poseban ${concept("vec", "Vec")}, pa svaki traži i čitanje njegove adrese.</li></ul>`],
    ],
  };

  // ---------- 3. zbirovi od ugla ----------
  const corners = {
    id: "uglovi", tab: "3. Zbirovi od ugla", name: "Zbirovi od gornjeg levog ugla", file: "corner_sums", best: true, technique: ["2D prefix sums", "Inclusion-exclusion"], title: "Ceo, manje gore, manje levo, plus ugao", height: H,
    time: "O(m · n + q)", space: "O(m · n)",
    lead: "Na mestu (r, c) stoji zbir prvih r redova i prvih c kolona. Zbir bilo kog pravougaonika se sastavi od četiri takva broja.",
    pro: "Pitanje su četiri čitanja, bez obzira na veličinu pravougaonika", con: "Izmena jednog polja kvari sve zbirove desno i ispod njega",
    why: [["Zašto je izabrano", "Jedino ispunjava zahtev da poziv bude O(1), a priprema je i dalje jedan prolaz."], ["Ključ", "Ugao je oduzet i sa gornjim i sa levim viškom, pa se vraća jednom."]],
    frames(input) {
      const { g, queries } = input, rows = g.length, cols = g[0].length, ans = answersOf(input), f = [], K = (r, c) => corner(g, r, c);
      const line = (r, c) => g[r].slice(0, c + 1).reduce((a, b) => a + b, 0);
      f.push({ given: 0, made: [0, cols], hl: ["vec![0; (matrix.len() + 1) * width]"], say: `Tabela zbirova ima jedan red i jednu kolonu više: ${rows + 1} × ${cols + 1}. Prvi red i prva kolona su nule, jer nula redova ili nula kolona nema šta da sabere.` });
      for (let r = 0; r < Math.min(2, rows); r++) for (let c = 0; c < cols; c++) f.push({ given: 0, made: [r + 1, c + 1], build: [r, c], hl: ["line += x;", "*slot = up + line;"], text: `${show(line(r, c))} + ${signed(K(r, c + 1))} = ${show(K(r + 1, c + 1))}`, say: r === 0 ? (c === 0 ? `Polje (0, 0) je ${show(g[0][0])}. Zbir se upisuje na mesto (1, 1), za jedan dalje u oba smera, jer pokriva jedan red i jednu kolonu.` : `Red dovde daje ${show(line(0, c))}, a iznad je 0.`) : c === 0 ? `Sledeći red. Zbir reda kreće ponovo: ${show(line(1, 0))}. Iznad, u istoj koloni, već piše ${show(K(1, 1))}, zbir svega gore. Zajedno je to ${show(K(2, 1))}.` : `Ovaj red dovde ${show(line(1, c))}, sve iznad ${show(K(1, c + 1))}, ukupno ${show(K(2, c + 1))}.` });
      for (let r = 2; r < rows; r++) f.push({ given: 0, made: [r + 1, cols], whole: r, hl: ["let above = &done[r * width + 1..];"], say: `Red ${r} na isti način: zbir reda dovde, plus zapis odmah iznad.${r === rows - 1 ? ` U donjem desnom uglu je zbir cele tabele, ${show(K(rows, cols))}.` : ""}` });
      const full = [rows, cols];
      queries.forEach((q, k) => {
        const [r1, c1, r2, c2] = q, pts = [[r2 + 1, c2 + 1], [r1, c2 + 1], [r2 + 1, c1], [r1, c1]], vals = pts.map(([r, c]) => K(r, c));
        const text = (n) => { const t = `${show(vals[0])}${n > 1 ? ` − ${signed(vals[1])}` : ""}${n > 2 ? ` − ${signed(vals[2])}` : ""}${n > 3 ? ` + ${signed(vals[3])}` : ""}`; return n > 1 ? `${t} = ${show(vals.slice(0, n).reduce((s, v, i) => s + (i === 1 || i === 2 ? -v : v), 0))}` : t; };
        if (k === 0) {
          f.push({ given: 0, made: full, q: 0, region: q, pts, n: 1, text: text(1), hl: ["let (bottom, right) = (row2 as usize + 1, col2 as usize + 1);", "at(bottom, right)"], say: `Pitanje ${q.join(", ")}. Prvo sve do donjeg desnog ugla. Taj zapis je na mestu (${pts[0]}), za jedan dalje od polja (${r2}, ${c2}): ${show(vals[0])}.`.replace(/\((\d),(\d)\)/, "($1, $2)") });
          f.push({ given: 0, made: full, q: 0, region: q, pts, n: 2, text: text(2), hl: ["- at(top, right)"], say: r1 ? `Oduzmi sve iznad reda ${r1}, do iste kolone: ${show(vals[1])}.` : `Iznad reda 0 nema ničega, i tu piše 0. Oduzima se bez posebnog uslova.` });
          f.push({ given: 0, made: full, q: 0, region: q, pts, n: 3, text: text(3), hl: ["- at(bottom, left)"], say: c1 ? `Oduzmi sve levo od kolone ${c1}, do istog reda: ${show(vals[2])}.` : "Levo od kolone 0 nema ničega, i tu takođe piše 0." });
        }
        f.push({ given: k + 1, made: full, q: k, region: q, pts, n: 4, text: text(4), hl: k ? ["at(bottom, right) - at(top, right) - at(bottom, left) + at(top, left)"] : ["+ at(top, left)"], say: k === 0 ? `${r1 && c1 ? `Polja levo iznad su oduzeta u oba koraka, pa se vraćaju jednom: plus ${signed(vals[3])}.` : "Ugao je ovde prazan, plus 0."} Odgovor je ${show(ans[0])}.` : `Pitanje ${q.join(", ")}: opet četiri čitanja, a pravougaonik ima ${fields(area(q))}. Odgovor je ${show(ans[k])}.` });
      });
      f.push({ given: queries.length, made: full, done: true, answer: ans, hl: ["NumMatrix { sums, width }"], say: `Odgovori su <b>${list(ans)}</b>. Priprema je prošla kroz ${fields(rows * cols)} jednom, a svako pitanje je pročitalo četiri zapisa.` });
      return f;
    },
    draw(f, input) {
      const { g, queries } = input, rows = g.length, cols = g[0].length, STATES = ["active", "compare", "compare", "found"];
      const made = (r, c) => !r || !c || r < f.made[0] || (r === f.made[0] && c <= f.made[1]);
      return [...matrix(g, (r, c) => (f.build ? (r === f.build[0] && c === f.build[1] ? "active" : r === f.build[0] && c < f.build[1] ? "seen" : r < f.build[0] && c <= f.build[1] ? "compare" : "idle") : f.whole != null ? (r === f.whole ? "active" : "idle") : f.region ? (has(f.region, r, c) ? "found" : "dim") : f.done ? "ghost" : "idle")),
        ...board("s", RX, rows + 1, cols + 1, "sums: zbir svega gore i levo", (r, c) => {
          const hit = f.pts ? f.pts.findIndex(([a, b], i) => i < f.n && a === r && b === c) : -1, now = f.build && r === f.build[0] + 1 && c === f.build[1] + 1, up = f.build && r === f.build[0] && c === f.build[1] + 1;
          return { text: made(r, c) ? corner(g, r, c) : null, state: !made(r, c) ? "ghost" : f.pts ? (hit >= 0 ? STATES[hit] : "dim") : now || r === f.whole + 1 ? "active" : up ? "compare" : "seen" };
        }),
        ...(f.text ? [center("t", TEXT, f.text)] : []), ...calls(queries, answersOf(input), f)];
    },
    article: [
      ["Ideja", `<p>Prefiksni zbir u dve dimenzije: umesto „sve do ovog mesta“ stoji „sve gore i levo od ovog mesta“. Opštija priča, sa još primena, je na stranici ${concept("prefiksni-zbirovi-u-tabeli", "2D prefix sums")}.</p>`],
      ["Zašto je tačno", `
        <p>Svako polje levo i iznad donjeg desnog ugla pitanja spada u jednu od četiri grupe:</p>
        <table><thead><tr><th>polje je</th><th>ceo</th><th>− gore</th><th>− levo</th><th>+ ugao</th><th>ukupno</th></tr></thead><tbody>
        <tr><td>u pravougaoniku</td><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td></tr>
        <tr><td>samo iznad</td><td>1</td><td>−1</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>samo levo</td><td>1</td><td>0</td><td>−1</td><td>0</td><td>0</td></tr>
        <tr><td>i iznad i levo</td><td>1</td><td>−1</td><td>−1</td><td>1</td><td>0</td></tr></tbody></table>
        <p>U zbiru ostaju samo polja pravougaonika, svako jednom. Vidi ${concept("ukljucivanje-i-iskljucivanje", "Inclusion-exclusion")}.</p>`],
      ["Kako se tabela popunjava", `
        <p>Često se piše isto pravilo i za pripremu:</p>
        <pre>s[r+1][c+1] = m[r][c] + s[r][c+1] + s[r+1][c] − s[r][c]</pre>
        <p>Radi, ali ima tri čitanja i tri računa po polju. Ovde se zbir tekućeg reda vodi u promenljivoj ${code("line")}, pa ostaju dva sabiranja i jedno čitanje, zapis iznad.</p>`],
      ["Zašto red i kolona nula", `<p>Bez njih bi svako pitanje koje dodiruje gornju ili levu ivicu bilo poseban slučaj, a takvih slučajeva ima tri: samo gornja, samo leva, obe. Jedan red i jedna kolona nula ih sve uklanjaju. Cena je ${code("m + n + 1")} brojeva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n + q)</b>: jedan prolaz kroz tabelu i četiri čitanja po pitanju. <b>Memorija, O(m · n)</b>: za 200 × 200 je to 201 · 201 = 40.401 broj, oko 160 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Pomeranje za jedan.</b> Polje (r, c) je u zapisu (r + 1, c + 1). Donja i desna granica zato dobijaju + 1, a gornja i leva ne.</li>
        <li><b>Znak ugla.</b> Ugao se <b>dodaje</b>. Sa minusom bi bio oduzet triput.</li>
        <li><b>Prekoračenje.</b> Zbir cele tabele raste sa brojem polja. Za sliku od 12 miliona tačaka sa vrednostima do 255 zbir prelazi tri milijarde i ne staje u ${code("i32")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je jedan niz, a mesto se računa kao ${code("r * width + c")}. Čitanje je tada jedno, a kod niza nizova su dva: prvo adresa reda, pa broj.</li>
        <li>${concept("split-at-mut", "split_at_mut")} podeli niz na gotove redove, koji se samo čitaju, i ostatak u koji se piše. Bez toga prevodilac ne dozvoljava da se isti niz istovremeno čita i menja kroz iteratore.</li>
        <li>${concept("zip", "zip")} spaja polje, broj i zapis iznad, pa u petlji nema provera granica. Prva verzija je dopisivala sa ${code("push")} i svaki put čitala zapis iznad preko indeksa. Priprema tabele 200 × 200 joj je trajala više nego dvaput duže.</li>
        <li>${code("at")} je zatvorenje koje pozajmljuje ${code("self")}: ime za račun koji se ponavlja četiri puta.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 304, title: "Range Sum Query 2D - Immutable", difficulty: "Srednje", url: "https://leetcode.com/problems/range-sum-query-2d-immutable/",
    meta: {
      date: "2026-12-25",
      card: "zbir-dela-niza",
      summary: "Struktura nad tabelom koja se ne menja: zbir bilo kog pravougaonika u O(1).",
      topics: ["Matrix"],
      techniques: ["2D prefix sums", "Brute force", "Inclusion-exclusion", "Prefix sums"],
      structures: ["Matrix", "Vec"],
      rust: ["enumerate", "impl and methods", "Slice", "split_at_mut", "sum and product", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "m", label: "matrix (redovi razdvojeni sa ;)", size: 44 }, { id: "q", label: "pitanja (row1 col1 row2 col2)", size: 28 }],
      presets: [
        { label: "LeetCode primer", values: { m: "3 0 1 4 2; 5 6 3 2 1; 1 2 0 1 5; 4 1 0 1 7; 1 0 3 0 5", q: "2 1 4 3; 1 1 2 2; 1 2 2 4" } },
        { label: "Uz gornju i levu ivicu", values: { m: "2 7 1; 4 3 8; 6 5 9", q: "0 0 1 1; 0 1 2 2; 1 0 2 1" } },
        { label: "Negativni brojevi", values: { m: "5 -3 2 -8; -1 4 -6 7; 3 -2 9 -4", q: "1 1 2 2; 0 0 2 3" } },
        { label: "Jedan red", values: { m: "4 1 3 5 2", q: "0 1 0 3; 0 0 0 4" } },
        { label: "Jedno polje", values: { m: "-7", q: "0 0 0 0" } },
      ],
      parse(q) {
        const g = q.m.replace(/−/g, "-").split(";").map((s) => s.trim().split(/[\s,]+/).filter(Boolean)).filter((r) => r.length);
        if (!g.length || g.length > MAX || g[0].length > MAX || g.some((r) => r.length !== g[0].length)) throw new Error(`matrix: za prikaz do ${MAX} redova i ${MAX} kolona, a svi redovi jednako dugi.`);
        if (g.flat().some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > TOP)) throw new Error(`matrix: celi brojevi od −${TOP} do ${TOP}.`);
        const queries = q.q.split(";").map((s) => s.trim().split(/[\s,]+/).filter(Boolean)).filter((r) => r.length);
        if (!queries.length || queries.length > MAX_Q) throw new Error(`pitanja: od 1 do ${MAX_Q}, razdvojenih sa ;`);
        const out = queries.map((p) => { const [r1, c1, r2, c2] = p.map(Number); if (p.length !== 4 || p.some((s) => !/^\d+$/.test(s)) || r1 > r2 || c1 > c2 || r2 >= g.length || c2 >= g[0].length) throw new Error(`pitanja: „${LC.esc(p.join(" "))}“ nije row1 col1 row2 col2 unutar tabele.`); return [r1, c1, r2, c2]; });
        return { g: g.map((r) => r.map((s) => Number(s) || 0)), queries: out };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), rows = 1 + r(MAX), cols = 1 + r(MAX), top = 1 + r(TOP), pair = (n) => [r(n), r(n)].sort((a, b) => a - b);
        const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => r(2 * top + 1) - top));
        return { g, queries: Array.from({ length: 1 + r(MAX_Q) }, () => { const [a, b] = pair(rows), [c, d] = pair(cols); return [a, c, b, d]; }) };
      },
      /** Nezavisno od scena: isečci redova i kolona. */
      valid: ({ g, queries }, got) => got.length === queries.length && queries.every(([a, c, b, d], k) => g.slice(a, b + 1).flatMap((row) => row.slice(c, d + 1)).reduce((x, y) => x + y, 0) === got[k]),
    },
    scenes: [task, perQuery, rowPrefix, corners],
    compare: {
      nLabel: "strana kvadratne tabele",
      layouts: [["many", "10.000 pitanja, slučajni uglovi"], ["flat", "10.000 pitanja, uvek jedan red"], ["one", "samo jedno pitanje"]],
      benchNote: "Vreme je za ceo život strukture: priprema, sva pitanja i oslobađanje. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugu tabelu i druga pitanja. Zadatak dozvoljava tabele do 200 × 200.",
      verdictTitle: "Izabrano: zbirovi od ugla",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const b = at("many", 200), w = at("flat", 200), w1 = at("flat", 30), o = at("one", 200), even = Math.ceil(o.corner_sums / (b.per_query / 10000));
        const names = { per_query: "polje po polje", row_prefix: "zbirovi po redu" }, kinds = { many: "mnogo pitanja", flat: "jedan red", one: "jedno pitanje" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.corner_sums * 0.95).map((k) => `${names[k]}, ${kinds[l]}, ${r.n} × ${r.n}: ${t(r[k])} prema ${t(r.corner_sums)}`)));
        return `<p>Jedino ispunjava uslov zadatka, O(1) po pozivu. Za najveću tabelu i 10.000 pitanja sve zajedno traje ${t(b.corner_sums)}.</p>
        <ul><li><b>Zašto ne polje po polje:</b> isti posao traje ${t(b.per_query)}, ${x(b.per_query, b.corner_sums)} puta više.</li>
        <li><b>Zašto ne zbirovi po redu:</b> ${t(b.row_prefix)}, ${x(b.row_prefix, b.corner_sums)} puta više, jer pitanje prolazi kroz redove. Kad je pravougaonik uvek jedan red, to rešenje čita dva broja umesto četiri, a vremena su ${t(w.row_prefix)} prema ${t(w.corner_sums)} za tabelu 200 × 200 i ${t(w1.row_prefix)} prema ${t(w1.corner_sums)} za 30 × 30.</li>
        <li><b>Od koliko pitanja se priprema isplati:</b> za tabelu 200 × 200 traje koliko i slučajna pitanja, njih oko ${num(even)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Od niza do tabele", `
          <table><thead><tr><th>rešenje</th><th>priprema</th><th>jedno pitanje</th><th>izmena jednog polja</th></tr></thead><tbody>
          <tr><td>polje po polje</td><td>O(1)</td><td>O(m · n)</td><td>O(1)</td></tr>
          <tr><td>zbirovi po redu</td><td>O(m · n)</td><td>O(m)</td><td>O(n)</td></tr>
          <tr><td>zbirovi od ugla</td><td>O(m · n)</td><td>O(1)</td><td>O(m · n)</td></tr></tbody></table>
          <p>Svaka dimenzija koja se unapred sabere nestane iz cene pitanja, a pojavi se u ceni izmene. Srednje rešenje je zato razuman dogovor kad se tabela ponekad menja.</p>`],
        ["Gde se ovo sreće", `
          <ul><li><b>Obrada slika.</b> Prosek svetline u pravougaoniku, za zamućenje čija cena ne zavisi od veličine prozora. Tamo se tabela zove <i>integral image</i>.</li>
          <li><b>Mape gustine.</b> Koliko ima događaja u izabranom delu mape podeljene na polja.</li>
          <li><b>Izveštaji sa dve ose.</b> Promet od datuma do datuma, za cene od–do.</li></ul>`],
        ["Tri dimenzije i dalje", `<p>U tri dimenzije kvadar ima osam uglova, pa se čita osam zapisa, sa znakom prema broju „donjih“ granica. U d dimenzija ih je 2<sup>d</sup>. Pravilo je isto, ali ${concept("ukljucivanje-i-iskljucivanje", "uključivanje i isključivanje")} brzo postaje skupo, a i tabela.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi pravougaonici unapred.</b> Za 200 × 200 je to 404 miliona odgovora, 1,6 GB. U jednoj dimenziji je ista ideja obrađena u ${problem("0303", "range_sum_query_immutable", "svi_odgovori", "zadatku 303")}.</li>
          <li><b>Zbirovi po kolonama.</b> Zbirovi po redu okrenuti za četvrt kruga.</li>
          <li><b>Niz nizova umesto jednog niza.</b> Isto rešenje, samo sa po dva čitanja iz memorije za svaki od četiri zapisa.</li>
          <li><b>Stabla nad tabelom.</b> Potrebna su tek kad se polja menjaju između pitanja.</li></ul>`],
      ],
    },
  });
})();
