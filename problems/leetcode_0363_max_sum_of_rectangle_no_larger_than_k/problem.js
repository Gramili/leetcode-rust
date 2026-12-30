// Max Sum of Rectangle No Larger Than K: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const signed = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const MAX = 5, TOP = 99, NONE = -Infinity;

  // ---------- račun ----------
  // Pravougaonik je [red od, red do, kolona od, kolona do], sve uključeno.
  const total = (g, [a, b, c, d]) => { let s = 0; for (let r = a; r <= b; r++) for (let q = c; q <= d; q++) s += g[r][q]; return s; };
  const rects = (g) => range(g.length).flatMap((a) => range(g.length - a).flatMap((x) => range(g[0].length).flatMap((c) => range(g[0].length - c).map((y) => [a, a + x, c, c + y]))));
  const sums = (g) => rects(g).map((q) => ({ q, s: total(g, q) }));
  const top = (list) => list.reduce((a, b) => (b.s > a.s ? b : a));
  /** Linije po kraćoj strani, kao u Rustu: kolone kad je redova više. */
  const shape = (g) => { const turned = g.length > g[0].length; return { turned, lines: turned ? g[0].map((_, c) => g.map((r) => r[c])) : g }; };
  /** Sve trake redom: linije first..last, i njihovi zbirovi po mestima. */
  const strips = (lines) => range(lines.length).flatMap((first) => { let s = lines[0].map(() => 0); return range(lines.length - first).map((d) => ({ first, last: first + d, strip: (s = s.map((v, i) => v + lines[first + d][i])) })); });
  const prefix = (strip) => strip.reduce((p, x) => [...p, p.at(-1) + x], [0]);
  const kadane = (strip) => { let s = 0, from = 0, best = { s: NONE }; strip.forEach((x, i) => { if (s <= 0) { s = 0; from = i; } s += x; if (s > best.s) best = { s, i: from, j: i }; }); return best; };
  /** Korak po korak: zbir t, prag t − k, i najmanji raniji zbir koji ga dostiže. */
  const search = (strip, k) => { const p = prefix(strip); return strip.map((_, j) => { const t = p[j + 1], ok = range(j + 1).filter((i) => p[i] >= t - k), i = ok.length ? ok.reduce((a, b) => (p[b] < p[a] ? b : a)) : null; return { j, t, need: t - k, i, e: i == null ? null : p[i], v: i == null ? NONE : t - p[i], earlier: [...new Set(p.slice(0, j + 1))].sort((a, b) => a - b) }; }); };
  const rect = (turned, a, b, i, j) => (turned ? [i, j, a, b] : [a, b, i, j]);
  const word = (turned) => (turned ? "kolona" : "red");
  const span = (turned, a, b) => (a === b ? `${word(turned)} ${a}` : `${turned ? "kolone" : "redovi"} ${a}–${b}`);
  const place = ([a, b, c, d]) => `${span(false, a, b)}, ${span(true, c, d)}`;

  // ---------- crtanje ----------
  const P = 46, S = 42, TOPY = 66, LX = 40, RX = 330, CW = 60, CX = 535, H = 372;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const has = (q, r, c) => q && r >= q[0] && r <= q[1] && c >= q[2] && c <= q[3];
  /** Tabla sa brojevima redova i kolona. */
  function board(key, x, title, g, look) {
    const out = [label(key + "t", x, TOPY - 36, title)];
    g[0].forEach((_, c) => out.push(label(`${key}c${c}`, x + c * P + S / 2, TOPY - 8, String(c), { anchor: "middle", size: 12 })));
    g.forEach((row, r) => { out.push(label(`${key}r${r}`, x - 8, TOPY + r * P + S / 2 + 4, String(r), { anchor: "end", size: 12 })); row.forEach((v, c) => out.push(mark.cell(`${key}${r}_${c}`, x + c * P, TOPY + r * P, S, S, show(v), { size: String(v).length > 3 ? 13 : 15, state: look(r, c) }))); });
    return out;
  }
  const matrix = (f, { g, k }) => board("g", LX, `matrix, k = ${show(k)}`, g, (r, c) => (has(f.q, r, c) ? f.qs ?? "found" : has(f.band, r, c) ? "active" : f.band || f.q ? "dim" : "idle"));
  const row = (key, y, title, cells) => [label(key + "l", RX, y - 10, title), ...cells.map((e, i) => mark.cell(key + (e.key ?? i), RX + i * CW, y, CW - 4, 36, show(e.v), { size: 16, state: e.state ?? "idle" }))];
  const bestBox = (f, y = 312) => [label("bl", RX, y + 24, "best"), mark.cell("b", RX + 50, y, 76, 36, f.best === NONE ? "nema" : show(f.best), { size: 16, state: f.done ? "found" : f.hot ? "active" : "idle" })];
  const bandOf = (g, turned, a, b) => (turned ? [0, g.length - 1, a, b] : [a, b, 0, g[0].length - 1]);
  const finish = (best, k) => `Odgovor je <b>${show(best)}</b>${best === k ? ", baš k. Više od toga ne može, pa se ostatak ne gleda" : ""}.`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći zbir, ali ne preko granice", height: H,
    lead: "U tabeli brojeva, i negativnih, izaberi pravougaonik. Od svih čiji zbir <b>nije veći od k</b> traži se onaj sa najvećim zbirom. Vraća se samo zbir.",
    frames({ g, k }) {
      const all = sums(g), ok = all.filter((e) => e.s <= k), best = top(ok), big = top(all), n = all.length, f = [];
      f.push({ line: `pravougaonika: ${n}`, say: `Tabela ${g.length} × ${g[0].length} ima ${n} ${plural(n, "pravougaonik", "pravougaonika", "pravougaonika")}. Računa se i jedno jedino polje, i cela tabela. Traži se najveći zbir koji je najviše ${show(k)}.` });
      if (big.s > k) {
        f.push({ q: big.q, qs: "compare", line: `zbir ${show(big.s)} > ${show(k)}`, say: `Najveći zbir od svih je ${show(big.s)} (${place(big.q)}), ali prelazi granicu. Zadatak bez granice bi se ovde završio, a sa njom taj pravougaonik ne vredi ništa.` });
        const over = all.filter((e) => e.s > k && e.q.join() !== big.q.join());
        if (over.length) { const near = over.reduce((a, b) => (b.s < a.s ? b : a)); f.push({ q: near.q, qs: "compare", line: `zbir ${show(near.s)} > ${show(k)}`, say: `I ${show(near.s)} (${place(near.q)}) je preko. Koliko malo prelazi nije važno, granica je stroga.` }); }
      }
      f.push({ q: best.q, line: `zbir ${show(best.s)} ≤ ${show(k)}`, say: `Najbolji dozvoljen je ${show(best.s)} (${place(best.q)}).${best.s === k ? " To je baš k, a k je uključeno." : ` Tačno ${show(k)} ne može da se dobije nijednim pravougaonikom.`}` });
      const { turned, lines } = shape(g), [a, b, c, d] = turned ? [best.q[2], best.q[3], best.q[0], best.q[1]] : best.q, strip = strips(lines).find((s) => s.first === a && s.last === b).strip;
      f.push({ q: best.q, strip: strip.map((v, i) => ({ v, state: i >= c && i <= d ? "found" : "dim" })), name: `${span(turned, a, b)}, ${a === b ? "bez sabiranja" : "sabrano u jedan niz"}`, line: `deo niza sa zbirom ${show(best.s)}`, say: `Ključ je na desnoj strani: ${a === b ? `${span(turned, a, b)} je niz` : `kad se ${span(turned, a, b)} saberu mesto po mesto, dobije se jedan niz`}, a pravougaonik je <b>neprekidan deo tog niza</b>. Tabela je tako svedena na nekoliko nizova.` });
      f.push({ q: best.q, done: true, answer: best.s, line: `odgovor: ${show(best.s)}`, say: finish(best.s, null) });
      return f;
    },
    draw: (f, input) => [...matrix(f, input), ...(f.strip ? row("s", 160, f.name, f.strip) : []), center("t", CX, 270, f.line)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Za tabelu ispod i k = 2 odgovor je 2: desne dve kolone zajedno imaju zbir 0 + 1 − 2 + 3 = 2.</p>
        <pre>1  0  1
0 -2  3</pre>
        <p>Jedna trojka sama daje 3, ali to je preko granice. Bar jedan dozvoljen pravougaonik uvek postoji.</p>`],
      ["Od tabele do niza", `
        <p>Izaberi gornji i donji red. Svaki pravougaonik između njih određuju još samo leva i desna kolona. Ako se redovi između njih saberu u jedan niz, on postaje neprekidan deo tog niza, sa istim zbirom.</p>
        <p>Zato se zadatak deli na dva: proći kroz sve parove redova, i za svaki niz naći najbolji deo koji ne prelazi k. Isto sabijanje, samo sa visinama umesto zbirova, koristi ${problem("0085", "maximal_rectangle", "histogrami", "Maximal Rectangle")}.</p>`],
      ["Zašto Kadaneov postupak sam nije dovoljan", `
        <p>${concept("kadaneov-algoritam", "Kadaneov postupak")} nalazi najveći zbir dela niza, ali ne zna za granicu. U nizu ${code("[4, -1, 6]")} on vraća 9. Ako je k = 8, treba 6, a njega postupak usput odbaci, jer mu je 3 + 6 uvek bolje od 6.</p>`],
      ["Zašto ni klizni prozor ne radi", `<p>${concept("klizni-prozor", "Prozor")} se sužava kad zbir pređe granicu, i računa na to da će se tada smanjiti. Sa negativnim brojevima se izbacivanjem elementa zbir može i povećati.</p>`],
      ["Granice iz zadatka", `
        <ul><li>Do 100 redova i 100 kolona, brojevi od −100 do 100.</li>
        <li>k je od −100.000 do 100.000, dakle može da bude i negativan. Tada odgovor mora da bude negativan, i prazan deo sa zbirom 0 ne pomaže.</li>
        <li>Najveći mogući zbir je milion, pa je ${code("i32")} dovoljan.</li></ul>
        <p>Dodatno pitanje uz zadatak je: šta ako je redova mnogo više nego kolona?</p>`],
    ],
  };

  // ---------- 1. svi pravougaonici ----------
  const brute = {
    id: "svi_pravougaonici", tab: "1. Svi pravougaonici", name: "Svi pravougaonici", file: "all_rectangles", technique: ["2D prefix sums", "Brute force", "Inclusion-exclusion"], title: "Četiri broja za svaki zbir", height: H + 8,
    time: "O(m² · n²)", space: "O(m · n)",
    lead: "Prvo se napravi tabela zbirova od gornjeg levog ugla. Tada je zbir bilo kog pravougaonika račun sa četiri broja, pa se svi redom isprobaju.",
    pro: "Nema šta da se pogreši, a na najmanjim tabelama ume da bude i najbrže", con: "Za 100 × 100 ima 25 miliona pravougaonika",
    why: [["Prednost", "Direktan prepis zadatka. U tabeli 10 × 10 nadmaši i pametnija rešenja kad ih ulaz natera na sav posao."], ["Mana", "Kad se obe strane udvostruče, posla je šesnaest puta više."]],
    frames({ g, k }) {
      const m = g.length, n = g[0].length, corner = range(m + 1).map((r) => range(n + 1).map((c) => (r && c ? total(g, [0, r - 1, 0, c - 1]) : 0))), f = [];
      let best = NONE, seen = 0, bestQ = null;
      f.push({ corner, best, line: `zbirova: ${m + 1} · ${n + 1} = ${(m + 1) * (n + 1)}`, hl: ["corner[r + 1][c + 1] = corner[r][c + 1] + line;"], say: `U desnoj tabeli na mestu (r, c) stoji zbir prvih r redova i prvih c kolona. Nulti red i nulta kolona su nule, da ivice ne budu poseban slučaj.` });
      for (let a = 0; a < m; a++) for (let b = a; b < m; b++) {
        const group = range(n).flatMap((c) => range(n - c).map((d) => { const q = [a, b, c, c + d]; return { q, s: total(g, q) }; }));
        const detail = a === 0 && b === 0 ? group.slice(0, Math.min(3, group.length)) : [];
        for (const e of detail) {
          seen++;
          const ok = e.s <= k, better = ok && e.s > best, [, , c, d] = e.q, v = [corner[b + 1][d + 1], corner[a][d + 1], corner[b + 1][c], corner[a][c]];
          if (better) { best = e.s; bestQ = e.q; }
          f.push({ corner, best, hot: better, q: e.q, qs: ok ? "found" : "compare", mark: [[b + 1, d + 1], [a, d + 1], [b + 1, c], [a, c]], line: `${show(v[0])} − ${signed(v[1])} − ${signed(v[2])} + ${signed(v[3])} = ${show(e.s)}`, hl: ["let sum = wide - (below[left] - above[left]);"], say: `Pravougaonik: ${place(e.q)}. Ceo ugao, manje ono iznad, manje ono levo, plus deo oduzet dvaput: ${show(e.s)}. ${!ok ? `To je preko ${show(k)}, pa se ne računa.` : better ? "Dozvoljen je i najbolji do sada." : `Dozvoljen je, ali nije bolji od ${show(best)}.`}` });
        }
        const rest = group.slice(detail.length);
        if (rest.length) {
          seen += rest.length;
          const ok = rest.filter((e) => e.s <= k), t = ok.length ? top(ok) : null, better = t && t.s > best;
          if (better) { best = t.s; bestQ = t.q; }
          const over = rest.length - ok.length;
          f.push({ corner, best, hot: better, band: bandOf(g, false, a, b), q: t?.q, mark: [], line: `provereno: ${seen}`, hl: better ? ["best = best.max(sum);"] : ["for right in left + 1..=cols {"], say: `${detail.length ? "Ostali" : "Svi"} pravougaonici za ${a === b ? `red ${a}` : `redove ${a}–${b}`}, njih ${rest.length}. ${over ? `Preko granice ${plural(over, "je", "su", "je")} ${over}. ` : ""}${!t ? "Nijedan nije dozvoljen." : better ? `Najbolji dozvoljen ima zbir ${show(t.s)}, i to je novi najbolji.` : `Najbolji dozvoljen ima zbir ${show(t.s)}, što nije više od ${show(best)}.`}` });
        }
        if (best === k) { f.push({ corner, best, done: true, answer: best, q: bestQ, mark: [], line: `provereno: ${seen}`, hl: ["return k;"], say: finish(best, k) }); return f; }
      }
      f.push({ corner, best, done: true, answer: best, q: bestQ, mark: [], line: `provereno: ${seen}`, hl: ["pub fn max_sum_submatrix"], say: `${finish(best, k)} Provereno je svih ${seen}. Za najveću dozvoljenu tabelu bi ih bilo 25.502.500.` });
      return f;
    },
    draw(f, input) {
      const at = (r, c) => (f.mark ?? []).findIndex(([a, b]) => a === r && b === c);
      return [...matrix(f, input), ...board("c", 420, "corner: zbirovi od ugla", f.corner, (r, c) => { const i = at(r, c); return i < 0 ? "idle" : i === 0 || i === 3 ? "found" : "compare"; }), center("t", 165, 366, f.line), label("bl", 420, 366, "best"), mark.cell("b", 470, 344, 76, 34, f.best === NONE ? "nema" : show(f.best), { size: 16, state: f.done ? "found" : f.hot ? "active" : "idle" })];
    },
    article: [
      ["Ideja", `<p>Pravougaonika u tabeli m × n ima m(m + 1)/2 · n(n + 1)/2. Kad se svaki sabira polje po polje, za 100 × 100 je to nekoliko desetina milijardi sabiranja. ${concept("prefiksni-zbirovi-u-tabeli", "Zbirovi od ugla")} to svedu na četiri čitanja po pravougaoniku, kao u ${problem("0304", "range_sum_query_2d_immutable", "uglovi", "Range Sum Query 2D")}.</p>`],
      ["Zašto je tačno", `<p>Od svega do donjeg desnog ugla oduzme se deo iznad i deo levo. Njihov zajednički ugao je tako oduzet dvaput, pa se jednom vrati. To je ${concept("ukljucivanje-i-iskljucivanje", "uključivanje i isključivanje")}. Pošto se isprobaju svi pravougaonici, najbolji ne može da se promaši.</p>`],
      ["Kad može ranije da se stane", `<p>Zbir jednak k je najbolji mogući odgovor. Čim se nađe, ostatak ne treba gledati. Isti prekid imaju sva tri rešenja, i na slučajnim brojevima on obično dođe vrlo rano.</p>`],
      ["Složenost", `<p><b>Vreme, O(m² · n²).</b> Za 10 × 10 su to 3.025 pravougaonika, za 100 × 100 preko 25 miliona. <b>Memorija, O(m · n)</b> za tabelu zbirova.</p>`],
      ["Detalji u Rustu", `<ul><li>Redovi ${code("above")} i ${code("below")} se izdvoje pre unutrašnjih petlji, pa se u njima ne traže ponovo.</li><li>${code("best")} kreće od ${concept("min-max", "i32::MIN")}, a ne od nule: kad je k negativan, i odgovor je negativan.</li></ul>`],
    ],
  };

  // ---------- 2. uređen skup ----------
  const setScene = {
    id: "uredjen_skup", tab: "2. Uređen skup", name: "Sabijanje i uređen skup", file: "ordered_set", technique: ["Prefix sums"], title: "Najmanji raniji zbir koji nije premali", height: H,
    time: "O(m² · n log n)", space: "O(m · n)",
    lead: "Za svaki par redova tabela se sabije u jedan niz. Kroz njega se ide sa tekućim zbirom, a raniji zbirovi stoje u uređenom skupu. Najbolji početak se nađe jednim traženjem.",
    pro: "Traženje umesto isprobavanja svih početaka, i to u nekoliko redova koda", con: "Stablo se puni i briše za svaku traku, a svaki upis je skup",
    why: [["Prednost", "Najkraći kod koji ima dobru složenost: skup sam održava redosled."], ["Mana", "Za svaku traku radi sav posao, i kad je odgovor očigledan."]],
    frames({ g, k }) {
      const { turned, lines } = shape(g), f = [], told = {};
      let best = NONE, bestQ = null, work = 0;
      f.push({ best, strip: [], set: [], line: turned ? `parovi kolona: ${lines.length * (lines.length + 1) / 2}` : `parovi redova: ${lines.length * (lines.length + 1) / 2}`, hl: ["let lines: Vec<Vec<i32>> = if rows > cols {"], say: turned ? `Redova je ${g.length}, a kolona ${g[0].length}. Parovi se prave po <b>kraćoj</b> strani, dakle po kolonama, i sabijaju se kolone. Tako ima najmanje parova.` : `Parovi se prave po kraćoj strani. Ovde su to redovi, pa se sabijaju oni.` });
      for (const { first, last, strip } of strips(lines)) {
        const steps = search(strip, k), detail = first === 0 && last === 0, band = bandOf(g, turned, first, last), name = `strip: ${span(turned, first, last)}`;
        const before = best, t = steps.reduce((a, b) => (b.v > a.v ? b : a));
        work += strip.length;
        for (const s of detail ? steps : []) {
          const better = s.v > best;
          if (better) { best = s.v; bestQ = rect(turned, first, last, s.i, s.j); }
          f.push({ best, hot: better, band, q: s.i == null ? null : rect(turned, first, last, s.i, s.j), name, strip: strip.map((v, i) => ({ v, state: i === s.j ? "active" : s.i != null && i >= s.i && i < s.j ? "found" : i < s.j ? "seen" : "idle" })), set: s.earlier.map((v) => ({ key: v, v, state: v === s.e ? "found" : v < s.need ? "dim" : "idle" })), line: s.i == null ? `traži se ≥ ${show(s.need)}: nema ga` : `${show(s.t)} − ${signed(s.e)} = ${show(s.v)}`, hl: s.i == null ? ["earlier.insert(sum);"] : ["if let Some(e) = earlier.range(sum - k..).next() {"], say: `Zbir do mesta ${s.j} je ${show(s.t)}. Raniji zbir mora da bude bar ${show(s.t)} − ${signed(k)} = ${show(s.need)}, inače je razlika preko k. ${s.i == null ? "Takvog nema, pa se nijedan deo ovde ne završava." : `Najmanji takav je ${show(s.e)}, i ostavlja <b>najveću dozvoljenu razliku</b>: ${show(s.v)}.`}${s.j === 0 ? " Nula u skupu je zbir pre prvog broja." : ""}` });
        }
        if (!detail) {
          const better = t.v > best;
          if (better) { best = t.v; bestQ = rect(turned, first, last, t.i, t.j); }
          f.push({ best, hot: better, band, q: t.i == null ? null : rect(turned, first, last, t.i, t.j), name, strip: strip.map((v, i) => ({ v, state: t.i != null && i >= t.i && i <= t.j ? "found" : "seen" })), set: t.earlier.map((v) => ({ key: v, v, state: v === t.e ? "found" : v < t.need ? "dim" : "idle" })), line: t.i == null ? "nijedan deo nije dozvoljen" : `${show(t.t)} − ${signed(t.e)} = ${show(t.v)}`, hl: first === last ? ["let mut strip = vec![0; lines[0].len()];"] : ["*sum += x;"], say: `${first === last ? `Nova traka kreće od ${turned ? "kolone" : "reda"} ${first}.` : `Traci se doda ${word(turned)} ${last}, i zbirovi se samo dopune.`} Skup se puni iznova. ${t.i == null ? "Nijedan deo nema zbir do k." : `Najbolje je kod mesta ${t.j}: zbir ${show(t.t)}, a najmanji raniji bar ${show(t.need)} je ${show(t.e)}. Razlika je ${show(t.v)}, ${better ? "novi najbolji." : `a već ima ${show(before)}.`}`}${told.set || t.i == null ? "" : " Nacrtan je skup u tom trenutku."}` });
          if (t.i != null) told.set = true;
        }
        if (best === k) break;
      }
      f.push({ best, done: true, answer: best, q: bestQ, strip: [], set: [], line: `traženja u skupu: ${work}`, hl: [best === k ? "return k;" : "pub fn max_sum_submatrix"], say: `${finish(best, k)} Traženja u skupu je bilo ${work}, po jedno za svako mesto svake trake.` });
      return f;
    },
    draw: (f, input) => [...matrix(f, input), ...(f.strip.length ? [...row("s", 66, f.name, f.strip), ...row("e", 160, "earlier: raniji zbirovi, uređeni", f.set)] : []), center("t", CX, 262, f.line), ...bestBox(f)],
    article: [
      ["Ideja", `
        <p>Zbir dela niza je razlika dva ${concept("prefiksni-zbirovi", "prefiksna zbira")}: kasniji s minus raniji e. Traži se s − e ≤ k, a to je isto što i e ≥ s − k. Među ranijim zbirovima koji to ispunjavaju najbolji je <b>najmanji</b>, jer ostavlja najveću razliku.</p>
        <p>To je tačno pitanje na koje uređen skup odgovara u jednom traženju: prvi element od zadate vrednosti naviše.</p>`],
      ["Zašto je tačno", `<p>Za svaki kraj dela isprobaju se svi raniji počeci odjednom. U skupu su samo zbirovi levo od tekućeg mesta, jer se tekući upisuje tek posle traženja. Kad bi se upisao pre, za k ≥ 0 bi našao samog sebe i dao prazan deo sa zbirom 0, a on nije pravougaonik.</p>`],
      ["Zašto se sabija kraća strana", `
        <p>Parova ima približno (strana)²/2, a dužina niza ulazi samo jednom, uz logaritam. Za tabelu sa 100 redova i 5 kolona:</p>
        <table><thead><tr><th>parovi po</th><th>parova</th><th>dužina niza</th><th>mesta ukupno</th></tr></thead><tbody>
        <tr><td>redovima</td><td>5.050</td><td>5</td><td>25.250</td></tr>
        <tr><td>kolonama</td><td>15</td><td>100</td><td>1.500</td></tr></tbody></table>
        <p>To je odgovor na dodatno pitanje. U kodu se visoka tabela na početku okrene, pa ostatak ne mora da zna za to; vidi ${concept("transponovanje", "transponovanje")}.</p>`],
      ["Složenost", `<p>Neka je m kraća strana, a n duža. <b>Vreme, O(m² · n log n)</b>: m(m + 1)/2 traka, u svakoj n traženja i n upisa. Za 100 × 100 je to 505.000 traženja. <b>Memorija, O(m · n)</b> zbog okrenute kopije. Kad se tabela ne okreće, dovoljno je O(n).</p>`],
      ["Zamke", `<ul><li><b>Bez početne nule</b> se gube svi delovi koji počinju na mestu 0.</li><li><b>Najveći manji umesto najmanjeg većeg.</b> Ko traži „najbliži ispod“, dobije zbir preko granice.</li><li><b>Ponovljeni zbirovi.</b> Skup čuva samo jedan od jednakih, i to je dovoljno, jer se traži samo zbir, a ne i gde je pravougaonik.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("range(sum - k..).next()")} na ${concept("btreeset", "BTreeSet")} je prvi element od te vrednosti naviše.</li><li>${concept("zip", "zip")} dopunjava traku bez indeksa, pa nema ni provera granica.</li><li>Kad tabela nije visoka, ${code("matrix")} se samo premesti u ${code("lines")}, bez kopiranja.</li></ul>`],
    ],
  };

  // ---------- 3. Kadane pa spajanje ----------
  const LEFT = "seen", RIGHT = "active";
  /** Nivoi spajanja: pre svakog spajanja redosled, polovine i najbolji par. */
  function levels(strip, k) {
    let order = prefix(strip).map((v, i) => ({ v, i })), half = 1; const out = [];
    while (half < order.length) {
      const cells = [], next = []; let best = { v: NONE };
      for (let a = 0; a < order.length; a += 2 * half) {
        const left = order.slice(a, a + half), right = order.slice(a + half, a + 2 * half);
        for (const r of right) { const l = left.find((e) => e.v >= r.v - k); if (l && r.v - l.v > best.v) best = { v: r.v - l.v, l, r }; }
        cells.push(...left.map((e) => ({ ...e, side: right.length ? LEFT : "idle" })), ...right.map((e) => ({ ...e, side: RIGHT })));
        next.push(...[...left, ...right].sort((x, y) => x.v - y.v || x.i - y.i));
      }
      out.push({ half, cells, best }); order = next; half *= 2;
    }
    return { out, order, best: out.reduce((a, b) => (b.best.v > a.v ? b.best : a), { v: NONE }) };
  }
  const chosen = {
    id: "kadane_pa_spajanje", tab: "3. Kadane pa spajanje", name: "Kadane, pa spajanje", file: "kadane_first", best: true, technique: ["Kadane's algorithm", "Merge sort", "Prefix sums", "Two pointers"], title: "Prvo lako pitanje, a teško samo ako mora", height: H,
    time: "O(m² · n log n)", space: "O(m · n)",
    lead: "Kadaneov postupak u jednom prolazu kaže koliki je najveći zbir trake. Ako nije bolji od već nađenog, traka se preskače. Ako je dozvoljen, on je odgovor za tu traku. Tek ako prelazi k, zbirovi se sortiraju spajanjem i usput se traži najbolji par.",
    pro: "Većina traka se reši jednim prolazom kroz niz, bez ijednog dodatnog niza", con: "Najduži kod od tri, a kad svaka traka prelazi k, prolaz je uzaludan",
    why: [["Zašto ovo", "Iste složenosti kao uređen skup, a u merenju brže od njega na svakom ulazu."], ["Ključ", "Najveći zbir trake je gornja granica: ako ni on ne pomaže, ne pomaže ništa u toj traci."]],
    frames({ g, k }) {
      const { turned, lines } = shape(g), f = [], told = {}, count = { skip: 0, take: 0, hard: 0 };
      let best = NONE, bestQ = null;
      f.push({ best, strip: [], sums: [], line: "najveći zbir trake odlučuje", hl: ["let top = kadane(&strip);"], say: `${turned ? "Kolona je manje nego redova, pa se sabijaju kolone. " : ""}Trake su iste kao u prethodnom rešenju. Razlika je u tome šta se radi sa svakom: prvo ide jeftin prolaz, a skupo traženje samo kad se drugačije ne može.` });
      for (const { first, last, strip } of strips(lines)) {
        const m = kadane(strip), band = bandOf(g, turned, first, last), q = rect(turned, first, last, m.i, m.j), name = `strip: ${span(turned, first, last)}`, base = { band, name, sums: [] };
        const cells = (i, j, state) => strip.map((v, x) => ({ v, state: x >= i && x <= j ? state : "seen" })), who = `${first === last ? `Traka je samo ${word(turned)} ${first}` : `Traka: ${span(turned, first, last)}`}. Najveći zbir u njoj je ${show(m.s)}.`;
        if (m.s <= best) {
          count.skip++;
          f.push({ ...base, best, q, qs: "seen", strip: cells(m.i, m.j, "compare"), line: `${show(m.s)} ≤ ${show(best)}: preskače se`, hl: ["if top <= best {"], say: `${who} Već ima ${show(best)}, pa <b>nijedan deo ove trake ne može da pomogne</b>.${told.skip ? "" : " Za to je bio dovoljan jedan prolaz."}` });
          told.skip = true;
          continue;
        }
        if (m.s <= k) {
          count.take++; best = m.s; bestQ = q;
          f.push({ ...base, best, hot: true, q, strip: cells(m.i, m.j, "found"), line: `${show(m.s)} ≤ ${show(k)}: uzima se`, hl: ["best = if top <= k {"], say: `${who} Ne prelazi ${show(k)}, dakle bolji u ovoj traci ne postoji. ${told.take ? "Uzima se odmah." : "Granica ovde nije ni važna, pa se zbir uzima bez daljeg traženja."}` });
          told.take = true;
        } else {
          count.hard++;
          f.push({ ...base, best, q, qs: "compare", strip: cells(m.i, m.j, "compare"), line: `${show(m.s)} > ${show(k)}: mora da se traži`, hl: ["best.max(closest(&strip, k, &mut sums))"], say: `${who} To je preko ${show(k)}. ${told.hard ? "Opet se traži najbolji dozvoljen par zbirova." : `Može da postoji dozvoljen deo bolji od ${best === NONE ? "ničega" : show(best)}, ali ovaj prolaz ga ne zna. Zato se prave zbirovi od početka i <b>traži se par</b>.`}` });
          const l = levels(strip, k), plain = cells(-1, -1), b = l.best, was = best, hit = b.v > best;
          if (!told.hard) for (const { half, cells: c, best: p } of l.out) {
            f.push({ ...base, best, strip: plain, sums: c.map((e) => ({ key: e.i, v: e.v, state: e === p.l || (p.l && (e.i === p.l.i || e.i === p.r.i)) ? "found" : e.side })), sumName: `sums: polovine od po ${half}`, line: p.l ? `${show(p.r.v)} − ${signed(p.l.v)} = ${show(p.v)}` : "nijedan dozvoljen par", hl: half === 1 ? ["let (left, right) = block.split_at(half.min(block.len()));"] : ["while at < left.len() && left[at] < sum - k {"], say: `${half === 1 ? "Zbirovi se prvo porede u susednim parovima. Levi je uvek raniji, a desni kasniji." : `Delovi od po ${half} su sada uređeni, pa se spajaju po dva. Levi su i dalje svi raniji od desnih.`} Svaki desni traži najmanji levi koji je bar „desni − ${signed(k)}“. ${p.l ? `Najbolja razlika na ovom nivou je ${show(p.r.v)} − ${signed(p.l.v)} = ${show(p.v)}.` : "Ovde ga nijedan ne nalazi."}` });
          }
          if (hit) { best = b.v; bestQ = rect(turned, first, last, b.l.i, b.r.i - 1); }
          f.push({ ...base, best, hot: hit, q: b.l ? rect(turned, first, last, b.l.i, b.r.i - 1) : null, strip: b.l ? cells(b.l.i, b.r.i - 1, "found") : plain, sums: l.order.map((e) => ({ key: e.i, v: e.v, state: b.l && (e.i === b.l.i || e.i === b.r.i) ? "found" : "seen" })), sumName: "sums: posle svih spajanja", line: b.l ? `najbolji dozvoljen: ${show(b.v)}` : "nema dozvoljenog dela", hl: ["best = best.max(sum - left[at]);"], say: `${told.hard ? "Zbirovi su spojeni do kraja. " : "Zbirovi su uređeni, a svaki par je usput upoređen tačno jednom, na nivou na kom su se našli u istom delu. "}${b.l ? `Najbolje dozvoljeno u traci je ${show(b.r.v)} − ${signed(b.l.v)} = ${show(b.v)}${hit ? ", i to je novi najbolji." : `, a već ima ${show(was)}.`}` : "Nijedan deo ove trake nije dozvoljen."}` });
          told.hard = true;
        }
        if (best === k) break;
      }
      const n = count.skip + count.take + count.hard;
      f.push({ best, done: true, answer: best, q: bestQ, strip: [], sums: [], line: `traženja: ${count.hard} od ${n} ${plural(n, "trake", "trake", "traka")}`, hl: [best === k ? "return k;" : "pub fn max_sum_submatrix"], say: `${finish(best, k)} Traka je bilo ${n}: preskočeno ${count.skip}, rešeno jednim prolazom ${count.take}, a sortirano ${count.hard}.` });
      return f;
    },
    draw: (f, input) => [...matrix(f, input), ...(f.strip.length ? row("s", 66, f.name, f.strip) : []), ...(f.sums.length ? row("p", 160, f.sumName, f.sums) : []), center("t", CX, 262, f.line), ...bestBox(f)],
    article: [
      ["Ideja", `
        <p>${problem("0053", "maximum_subarray", "kadane", "Kadaneov postupak")} za jedan prolaz kaže najveći zbir trake, bez obzira na k. Taj broj je gornja granica za sve u njoj, i razlikuju se tri slučaja:</p>
        <table><thead><tr><th>najveći zbir trake</th><th>šta se radi</th></tr></thead><tbody>
        <tr><td>nije veći od već nađenog</td><td>traka se preskače</td></tr>
        <tr><td>veći je od nađenog, a najviše k</td><td>on je novi najbolji</td></tr>
        <tr><td>veći od k</td><td>traži se najbolji dozvoljen par zbirova</td></tr></tbody></table>`],
      ["Zašto se ništa ne gubi", `<p>U prvom slučaju su svi zbirovi trake najviše onoliki koliko već ima. U drugom je najveći zbir ujedno i dozvoljen, pa je najbolji i među dozvoljenim. Samo u trećem prolaz ne daje odgovor, i tada se radi pun posao.</p>`],
      ["Najbolji par usput, dok se spaja", `
        <p>Traži se raniji zbir e i kasniji s, sa e ≥ s − k i e što manjim. Kod ${concept("sortiranje-spajanjem", "sortiranja spajanjem")} je leva polovina uvek iz ranijih mesta, a obe su uređene. Zato je redosled već zadovoljen, i ostaje samo vrednost.</p>
        <p>Kad desni zbir raste, raste i prag s − k, pa se traženo mesto u levoj polovini pomera samo udesno. Jedan nivo je zato jedan prolaz. Isto spajanje, samo za brojanje parova, je u ${problem("0327", "count_of_range_sum", "spajanje", "Count of Range Sum")}.</p>`],
      ["Zašto ne uređen skup u trećem slučaju", `<p>Bio bi tačan i kraći. Ali stablo za svaki zbir traži mesto, a povremeno i novu memoriju. Spajanje radi nad jednim nizom, koji se koristi iznova za sve trake. U merenju je i zbog toga treći slučaj brži nego skup.</p>`],
      ["Složenost", `<p>Neka je m kraća strana. <b>Najgore vreme, O(m² · n log n)</b>, kad svaka traka prelazi k, a k se ne može dostići. Kad je k dovoljno veliko, ostaje samo jedan prolaz po traci, <b>O(m² · n)</b>. Za 100 × 100 je to oko pola miliona koraka. <b>Memorija, O(m · n)</b> zbog okrenute kopije, a inače O(n).</p>`],
      ["Kada je prolaz uzaludan", `<p>Ako je k malo, a brojevi veliki, skoro svaka traka ima zbir preko k. Tada se Kadaneov postupak izvrši bez koristi. On je ipak mnogo jeftiniji od spajanja, pa je gubitak nekoliko procenata.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("chunks", "chunks_mut")} deli niz na delove koji se menjaju, a ${concept("split-at", "split_at")} svaki na dve polovine. Poslednji deo može da bude kraći, i zato stoji ${code("half.min(block.len())")}.</li><li>${code("block.sort()")} prepozna dva već uređena dela i samo ih spoji, pa ne treba pisati spajanje.</li><li>${code("sums.clear()")} zadržava memoriju, i posle prve trake se nova više ne traži.</li><li>Obe pomoćne funkcije su unutar glavne, da kopirani kod radi na LeetCode-u.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 363, title: "Max Sum of Rectangle No Larger Than K", difficulty: "Teško", url: "https://leetcode.com/problems/max-sum-of-rectangle-no-larger-than-k/",
    meta: {
      date: "2026-12-29",
      card: "zbir-dela-niza",
      summary: "Najveći zbir pravougaonika u tabeli koji ne prelazi zadatu granicu.",
      topics: ["Array", "Matrix", "Subsequence and subarray"],
      techniques: ["2D prefix sums", "Brute force", "Inclusion-exclusion", "Kadane's algorithm", "Matrix transpose", "Merge sort", "Prefix sums", "Two pointers"],
      structures: ["BTreeSet", "Matrix", "Vec"],
      rust: ["chunks", "enumerate", "i32::MIN and i32::MAX", "split_at", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "m", label: "matrix (redovi razdvojeni sa ;)", size: 44 }, { id: "k", label: "k", size: 6 }],
      presets: [
        { label: "Sva tri slučaja", values: { m: "-1 0 -2 2; 2 4 0 -2; 2 -2 2 5", k: "9" } },
        { label: "LeetCode primer", values: { m: "1 0 1; 0 -2 3", k: "2" } },
        { label: "Drugi LeetCode primer", values: { m: "2 2 -1", k: "3" } },
        { label: "Više redova nego kolona", values: { m: "4 -2; -3 5; 6 -4; 1 2; -5 7", k: "8" } },
        { label: "Granica je negativna", values: { m: "-5 -2 -4; -7 -3 -1", k: "-6" } },
        { label: "Velika granica", values: { m: "3 -2 4 1; -1 6 -3 2; 2 -5 7 -4", k: "50" } },
        { label: "Uvek preko granice", values: { m: "8 -6 4 2; -4 10 6 -8; 2 4 -2 6", k: "1" } },
      ],
      parse(q) {
        const g = q.m.replace(/−/g, "-").split(";").map((s) => s.trim().split(/[\s,]+/).filter(Boolean)).filter((r) => r.length);
        if (!g.length || g.length > MAX || g[0].length > MAX || g.some((r) => r.length !== g[0].length)) throw new Error(`matrix: za prikaz do ${MAX} redova i ${MAX} kolona, a svi redovi jednako dugi.`);
        if (g.flat().some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > TOP)) throw new Error(`matrix: celi brojevi od −${TOP} do ${TOP}.`);
        const text = q.k.trim().replace(/−/g, "-");
        if (!/^-?\d{1,4}$/.test(text)) throw new Error("k: ceo broj od −9999 do 9999.");
        const out = { g: g.map((r) => r.map((s) => Number(s) || 0)), k: Number(text) || 0 };
        if (!sums(out.g).some((e) => e.s <= out.k)) throw new Error("k: nijedan pravougaonik nema toliko mali zbir, a zadatak obećava da bar jedan postoji.");
        return out;
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), rows = 1 + r(MAX), cols = 1 + r(MAX), size = [3, 9, 30, TOP][r(4)];
        const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => r(2 * size + 1) - size)), least = Math.min(...g.flat());
        return { g, k: least + r(3 * size + 1) };
      },
      /** Nezavisno od scena: svaki pravougaonik kao isečak redova i kolona, sabran polje po polje. */
      valid({ g, k }, got) {
        let best = null;
        for (let a = 0; a < g.length; a++) for (let b = a + 1; b <= g.length; b++) for (let c = 0; c < g[0].length; c++) for (let d = c + 1; d <= g[0].length; d++) { const s = g.slice(a, b).flatMap((row) => row.slice(c, d)).reduce((x, y) => x + y, 0); if (s <= k && (best == null || s > best)) best = s; }
        return got === best;
      },
    },
    scenes: [task, brute, setScene, chosen],
    compare: {
      nLabel: "broj redova",
      layouts: [["hard", "n × n, k se ne može dostići"], ["loose", "n × n, svaki zbir je dozvoljen"], ["mixed", "n × n, slučajno k do 1.000"], ["tall", "n redova, 5 kolona, k se ne može dostići"]],
      benchNote: "Vreme je za jedan poziv. Medijana 7 do 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugu tabelu. U prvom i četvrtom rasporedu su svi brojevi parni, a k = 1, pa se nijedno rešenje ne prekida ranije. Zadatak dozvoljava najviše 100 × 100.",
      verdictTitle: "Izabrano: Kadane, pa spajanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { all_rectangles: "svi pravougaonici", ordered_set: "uređen skup" }, kinds = { hard: "n × n, k nedostižno", loose: "n × n, sve dozvoljeno", mixed: "n × n, slučajno k", tall: "n × 5" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.kadane_first * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${r.n}: ${t(r[k])} prema ${t(r.kadane_first)}`)));
        const h = at("hard", 100), l = at("loose", 100), m = at("mixed", 100), w = at("tall", 100);
        return `<p>Najbolja složenost u najgorem slučaju, a u svim merenjima brže od uređenog skupa. Najveća dozvoljena tabela traje ${t(h.kadane_first)} kad se k ne može dostići, a ${t(l.kadane_first)} kad je svaki zbir dozvoljen.</p>
        <ul><li><b>Zašto ne svi pravougaonici:</b> za 100 × 100 traju ${t(h.all_rectangles)}, ${x(h.all_rectangles, h.kadane_first)} puta duže, a kad je sve dozvoljeno ${x(l.all_rectangles, l.kadane_first)} puta.</li>
        <li><b>Zašto ne uređen skup:</b> iste je složenosti, ali traje ${t(h.ordered_set)} prema ${t(h.kadane_first)} u najtežem slučaju, i ${t(l.ordered_set)} prema ${t(l.kadane_first)} kad je sve dozvoljeno. Sa slučajnim k je ${t(m.ordered_set)} prema ${t(m.kadane_first)}.</li>
        <li><b>Koliko vredi kraća strana:</b> za 100 × 5 uređen skup po parovima kolona traje ${t(w.ordered_set)}, a po parovima redova ${t(w.long_side)}, ${x(w.long_side, w.ordered_set)} puta duže.</li>
        <li><b>Uređen niz umesto spajanja</b> (nema svoju scenu): za 100 × 100 i nedostižno k traje ${t(h.sorted_list)} prema ${t(h.kadane_first)}. Složenost mu je lošija, jer upis pomera sve iza sebe, ali je sa najviše 100 mesta to pomeranje jeftino.</li>
        <li><b>Gde izabrano gubi od rešenja sa stranice za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Tri rešenja, isti posao", `
          <table><thead><tr><th>rešenje</th><th>za jedan par redova</th><th>ukupno</th></tr></thead><tbody>
          <tr><td>svi pravougaonici</td><td>svaki početak sa svakim krajem</td><td>O(m² · n²)</td></tr>
          <tr><td>uređen skup</td><td>jedno traženje za svaki kraj</td><td>O(m² · n log n)</td></tr>
          <tr><td>Kadane, pa spajanje</td><td>jedan prolaz, a spajanje samo ako mora</td><td>O(m² · n log n)</td></tr></tbody></table>
          <p>Parovi redova su svuda isti. Rešenja se razlikuju samo u tome kako se u jednom nizu nalazi najbolji deo.</p>`],
        ["Zašto uređen niz nije izabran iako je brz", `<p>Raniji zbirovi mogu da stoje u običnom uređenom nizu: ${concept("binarna-pretraga", "binarna pretraga")} nađe mesto, a upis pomeri ostatak. Za 100 zbirova je to brže od spajanja. Najgore vreme je ipak O(m² · n²), isto kao kod svih pravougaonika, a pravilo zbirke je da složenost ide pre merenja. Ko zna da strana nikad neće preći stotinak, može mirno da uzme uređen niz.</p>`],
        ["Kako brojevi menjaju posao", `<p>Kad su brojevi slučajni, a tabela velika, neki pravougaonik skoro sigurno ima zbir baš k, i sva tri rešenja se tu prekidaju. Zato veća tabela u rasporedu sa slučajnim k ne traje mnogo duže. Najteži ulaz je onaj gde se k ne može dostići, na primer kad su svi brojevi parni, a k neparno.</p>`],
        ["Isti zadatak u jednoj dimenziji", `<p>Kad je tabela jedan red, ostaje pitanje: koji uzastopni dani imaju najveći ukupan promet, a da ne prelazi budžet. Ako su svi brojevi nenegativni, dovoljan je ${concept("klizni-prozor", "klizni prozor")}. Tek negativni brojevi traže uređene prefiksne zbirove.</p>`],
        ["Srodni zadaci", `<p>${problem("0053", "maximum_subarray", "zadatak", "Maximum Subarray")} je isto pitanje u nizu i bez granice. ${problem("0325", "maximum_size_subarray_sum_equals_k", "zadatak", "Maximum Size Subarray Sum Equals k")} traži zbir tačno k, pa je umesto uređenog skupa dovoljna mapa. ${problem("0304", "range_sum_query_2d_immutable", "uglovi", "Range Sum Query 2D")} pravi tabelu zbirova koju koristi prvo rešenje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređen niz umesto spajanja.</b> Izmeren je, a razlog je gore.</li>
          <li><b>Kadane, pa uređen skup.</b> Ista prečica, a sporiji treći slučaj.</li>
          <li><b>Zbirovi od ugla uz uređen skup.</b> Traka može da se dobije i oduzimanjem dva reda iz te tabele. Broj koraka je isti, a memorije treba više.</li></ul>`],
      ],
    },
  });
})();
