// Largest Palindrome Product: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fmt = (v) => (v < 0 ? "−" : "") + String(Math.abs(v)).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX_N = 6, MOD = 1337;

  // ---------- račun ----------
  const reversed = (v) => { let out = 0; for (; v > 0; v = Math.floor(v / 10)) out = out * 10 + (v % 10); return out; };
  const once = (work) => { const kept = {}; return (n) => (kept[n] ??= work(n)); };
  const pairCount = (n) => { const m = 9 * 10 ** (n - 1); return (m * (m + 1)) / 2; };
  /** Koliko je parova pogledano zaključno sa (a, b), kad oba idu naniže. */
  const seenAt = (n, a, b) => { const start = 10 ** (n - 1), high = 10 ** n - 1, k = high - a, m = high - start + 1; return k * m - (k * (k - 1)) / 2 + (a - b) + 1; };
  /** Palindromi koji redom postaju najbolji. Parovi koji ne mogu da pobede se preskaču, i to spisak ne menja. */
  const winners = once((n) => {
    const start = 10 ** (n - 1), out = []; let best = 0;
    for (let a = 10 ** n - 1; a >= start && a * a > best; a--) for (let b = a; b >= start && a * b > best; b--) if (reversed(a * b) === a * b) { best = a * b; out.push({ a, b, p: best }); }
    return out;
  });
  /** Palindromi od najvećeg naniže: za svaki koliko je činilaca probano, i koji je uspeo. */
  const descent = once((n) => {
    const end = 10 ** n, out = [];
    for (let upper = end - 1; ; upper--) {
      const p = upper * end + reversed(upper), tried = []; let factor = end - 1, hit = null, count = 0;
      for (; factor * factor >= p; factor--) { count++; if (tried.length < 6) tried.push(factor); if (p % factor === 0) { hit = factor; break; } }
      out.push({ upper, p, tried, count, hit });
      if (hit) return out;
    }
  });
  /** Isti palindromi, ali preko delova koji fale. `carry` je višak iz donje polovine. */
  const parts = once((n) => {
    const base = 10 ** n, out = [];
    for (let missing = 1; ; missing++) {
      const upper = base - missing, lower = reversed(upper);
      for (let carry = 0; ; carry++) {
        const sum = missing + carry, product = carry * base + lower, square = sum * sum - 4 * product, root = square < 0 ? null : Math.floor(Math.sqrt(square)), hit = root != null && root * root === square;
        if (carry === 0 || square >= 0) out.push({ missing, upper, lower, carry, sum, product, square, root, hit });
        if (hit) return out;
        if (square < 0) break;
      }
    }
  });
  const best = (n) => winners(n).at(-1);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  /** Cifre broja, u poljima oko sredine `x`; levu i desnu polovinu boji `look(i, ukupno)`. */
  const digits = (key, x, y, v, look, w = 40) => { const t = String(v), x0 = x - (t.length * w) / 2; return [...t].map((c, i) => mark.cell(key + i, x0 + i * w, y, w - 4, 40, c, { size: 20, state: look(i, t.length) })); };
  const halves = (left, right) => (i, n) => (i < n / 2 ? left : right);
  const box = (key, x, y, w, name, v, state) => [label(key + "l", x, y - 7, name, { size: 13 }), mark.cell(key, x, y, w, 34, v, { size: 17, state })];
  const early = (say) => [{ early: 0, hl: ["if n == 1 {"], say }, { early: 1, done: true, answer: 9, hl: ["return 9;"], say: "Najveći jednocifren palindrom je 9, a on je 9 · 1. Odgovor je <b>9</b>, i to je ujedno njegov ostatak pri deljenju sa 1337." }];
  const drawEarly = (f) => [center("e0", 60, "palindromi od dve cifre: 11, 22, 33, …, 99"), center("e1", 100, "svaki je 11 · k, a 11 je prost i ima dve cifre", { size: 16 }), ...(f.early ? [mark.cell("e2", W / 2 - 70, 140, 140, 44, "9 · 1 = 9", { size: 20, state: "found" })] : [])];
  const ONE = "Za n = 1 bi palindrom od dve cifre morao da bude proizvod dva jednocifrena broja. Takvi palindromi su 11, 22, …, 99, svi deljivi sa 11. A 11 je prost broj, pa bi i jedan činilac morao da bude deljiv sa 11. Jednocifren broj to ne može.";

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći proizvod koji se isto čita s obe strane", height: 290,
    lead: "Uzmi dva broja od po n cifara i pomnoži ih. Među svim takvim proizvodima traži se najveći <b>palindrom</b>. Vraća se njegov ostatak pri deljenju sa 1337.",
    frames({ n }) {
      const top = 10 ** n - 1, { a, b, p } = best(n), f = [], big = top * top;
      f.push({ a: top, b: top, p: big, say: `Za n = ${n} su činioci od ${fmt(10 ** (n - 1))} do ${fmt(top)}. Najveći proizvod je ${fmt(top)} · ${fmt(top)} = ${fmt(big)}, ali se on zdesna nalevo ne čita isto.` });
      f.push({ a, b, p, say: `Najveći koji se isto čita s obe strane je <b>${fmt(p)}</b> = ${fmt(a)} · ${fmt(b)}. Da nijedan veći nije moguć tek treba dokazati, i to je ceo posao.` });
      f.push({ a, b, p, half: true, say: n === 1 ? "Kod n = 1 je odgovor jednocifren. To je jedini takav slučaj: za svako veće n palindrom ima 2n cifara." : `Palindrom od ${2 * n} cifara je određen svojom gornjom polovinom, ${fmt(Math.floor(p / 10 ** n))}: donja je ista, samo obrnuta. Zato ih je mnogo manje nego proizvoda, najviše ${fmt(9 * 10 ** (n - 1))}.` });
      f.push({ a, b, p, half: true, rest: true, say: `Traži se ostatak: ${fmt(p)} = ${fmt(Math.floor(p / MOD))} · 1337 + ${p % MOD}. Zadatak ga uvodi samo zato što za n = 8 palindrom ima 16 cifara, i ne staje u 32 bita. Ostaci se <b>ne smeju</b> porediti umesto brojeva: manji broj može da ima veći ostatak.` });
      f.push({ a, b, p, half: true, rest: true, done: true, answer: p % MOD, say: `Odgovor je <b>${p % MOD}</b>.` });
      return f;
    },
    draw(f, { n }) {
      const pal = reversed(f.p) === f.p, m = [...box("a", 130, 40, 150, "prvi činilac", fmt(f.a), "active"), mark.text("x", 305, 64, "·", { anchor: "middle", size: 24 }), ...box("b", 330, 40, 150, "drugi činilac", fmt(f.b), "active")];
      m.push(label("pl", 130, 108, pal ? "proizvod, palindrom" : "proizvod, nije palindrom"), ...digits("d", W / 2, 120, f.p, f.half && n > 1 ? halves("found", "compare") : () => (pal ? "found" : "idle")));
      if (f.half && n > 1) m.push(label("h1", W / 2 - 16, 184, "gornja polovina", { anchor: "end" }), label("h2", W / 2 + 16, 184, "ista, obrnuta"));
      if (f.half && n === 1) m.push(center("h1", 184, "jedna cifra se uvek čita isto", { size: 15 }));
      if (f.rest) m.push(center("r", 234, `${fmt(f.p)} mod 1337 = ${f.p % MOD}`, { size: 17 }));
      if (f.done) m.push(center("c", 272, `odgovor: ${f.p % MOD}`, { size: 20 }));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Za n = 2 je odgovor 987, jer je najveći palindrom 9.009 = 99 · 91, a 9.009 mod 1337 = 987. Za n = 1 je 9. Ulaz je samo jedan broj, od 1 do 8.</p>`],
      ["Svi odgovori", `
        <table><thead><tr><th>n</th><th>palindrom</th><th>činioci</th><th>ostatak</th></tr></thead><tbody>
        <tr><td>1</td><td>9</td><td>9 · 1</td><td>9</td></tr>
        <tr><td>2</td><td>9.009</td><td>99 · 91</td><td>987</td></tr>
        <tr><td>3</td><td>906.609</td><td>993 · 913</td><td>123</td></tr>
        <tr><td>4</td><td>99.000.099</td><td>9.999 · 9.901</td><td>597</td></tr>
        <tr><td>5</td><td>9.966.006.699</td><td>99.979 · 99.681</td><td>677</td></tr>
        <tr><td>6</td><td>999.000.000.999</td><td>999.999 · 999.001</td><td>1218</td></tr>
        <tr><td>7</td><td>99.956.644.665.999</td><td>9.998.017 · 9.997.647</td><td>877</td></tr>
        <tr><td>8</td><td>9.999.000.000.009.999</td><td>99.999.999 · 99.990.001</td><td>475</td></tr></tbody></table>
        <p>Sve su izračunala rešenja sa ove stranice. Za prikaz je n ograničeno na 6, da bi brojevi stali na sliku.</p>`],
      ["Šta se vidi iz tabele", `
        <p>Za parno n odgovor ima pravilan oblik: devetke, nule, devetke. Za neparno ga nema. Parni slučaj se može i dokazati, i to daje gornju granicu za broj koraka; dokaz je kod trećeg rešenja.</p>`],
      ["Zamke", `
        <ul><li><b>Ostatak na kraju, a ne usput.</b> Dok se traži najveći, potreban je ceo broj.</li>
        <li><b>64 bita.</b> Proizvod dva broja od osam cifara ide do 10<sup>16</sup>. Već za n = 5 ne staje u ${code("i32")}.</li>
        <li><b>n = 1.</b> Jedini slučaj u kom odgovor nema 2n cifara. Ko nabraja samo palindrome od 2n cifara, za njega ne nađe ništa.</li></ul>`],
    ],
  };

  // ---------- 1. svi parovi ----------
  const brute = {
    id: "svi_parovi", tab: "1. Svi parovi", name: "Svi parovi činilaca", file: "all_pairs", technique: ["Brute force", "Digit by digit"], title: "Pomnoži svaki par i zapamti najveći palindrom", height: 330,
    time: "O(100ⁿ)", space: "O(1)",
    lead: "Kreće se od proizvoda i pita da li je palindrom. Svaka cifra više znači sto puta više parova.",
    pro: "Ništa ne treba dokazivati, i radi za svako n bez posebnog slučaja", con: "Za n = 5 su to četiri milijarde parova, a za n = 8 još milion puta više",
    why: [["Prednost", "Dobar uzor za proveru ostalih rešenja na malom n."], ["Mana", "Skoro sve vreme ode na proizvode koji nisu palindromi ili su premali."]],
    frames({ n }) {
      const f = [], top = 10 ** n - 1, all = pairCount(n), W0 = winners(n), HIT = "best = product;", TEST = "if product > best && is_palindrome(product) {"; let kept = 0;
      const snap = (a, b, o) => f.push({ a, b, p: a * b, best: kept, seen: seenAt(n, a, b), ...o });
      f.push({ best: 0, seen: 0, hl: ["let mut best = 0;"], say: `Parova je ${fmt(all)}. Uzima se samo b ≤ a, jer obrnut par daje isti proizvod.` });
      snap(top, top, { hl: [TEST], say: `Prvi par: ${fmt(top)} · ${fmt(top)} = ${fmt(top * top)}. Obrnuto se čita ${fmt(reversed(top * top))}, dakle nije palindrom.` });
      if (W0[0].b < top - 1) snap(top, top - 1, { hl: [TEST], say: `${fmt(top)} · ${fmt(top - 1)} = ${fmt(top * (top - 1))}. Ni ovo. Činilac b se smanjuje dalje.` });
      const shown = W0.length > 9 ? [...W0.slice(0, 4), ...W0.slice(-4)] : W0;
      shown.forEach((w, k) => {
        const gapped = W0.length > 9 && k === 4, before = kept; kept = w.p;
        snap(w.a, w.b, { hl: [HIT], found: true, say: `${gapped ? `Između je bilo još ${W0.length - 8} boljih. ` : ""}${fmt(w.a)} · ${fmt(w.b)} = <b>${fmt(w.p)}</b>, palindrom${before ? `, i veći od ${fmt(before)}` : " i prvi nađeni"}. Pamti se kao najbolji.${k === 0 ? " Da li je i najveći od svih, u ovom trenutku se ne zna." : ""}` });
      });
      const w = W0.at(-1), start = 10 ** (n - 1), left = all - seenAt(n, w.a, w.b);
      if (w.a > start) snap(w.a - 1, w.a - 1, { hl: [TEST], say: `Sledeći red počinje proizvodom ${fmt((w.a - 1) ** 2)}. ${(w.a - 1) ** 2 > w.p ? "Veći je od najboljeg, pa se proverava, ali nije palindrom." : "Manji je od najboljeg, i cifre se uopšte ne proveravaju."}` });
      snap(start, start, { done: true, answer: w.p % MOD, hl: ["(best % 1337) as i32"], say: `Posle pobednika je pregledano još ${fmt(left)} ${plural(left, "par", "para", "parova")}, i nijedan nije bio bolji. Najveći je ${fmt(w.p)}, a odgovor <b>${w.p % MOD}</b>.` });
      return f;
    },
    draw(f, { n }) {
      const all = pairCount(n), share = f.seen / all, m = [];
      if (f.a != null) m.push(...box("a", 130, 40, 150, "a", fmt(f.a), "active"), mark.text("x", 305, 64, "·", { anchor: "middle", size: 24 }), ...box("b", 330, 40, 150, "b", fmt(f.b), "active"), label("pl", 130, 108, "product"), ...digits("d", W / 2, 120, f.p, () => (f.found ? "found" : f.done ? "dim" : "compare")));
      else m.push(...box("a", 130, 40, 150, "a", "", "ghost"), ...box("b", 330, 40, 150, "b", "", "ghost"));
      m.push(...box("t", 130, 200, 350, "best", f.best ? fmt(f.best) : "0", f.done ? "found" : "seen"));
      m.push(label("sl", 130, 262, `pregledano parova: ${fmt(f.seen)} od ${fmt(all)}`), mark.cell("bar", 130, 272, 500, 14, "", { state: "ghost" }), mark.cell("fill", 130, 272, Math.max(2, 500 * share), 14, "", { state: "active" }));
      if (f.done) m.push(center("c", 320, `odgovor: ${f.best % MOD}`));
      return m;
    },
    article: [
      ["Ideja", `<p>Proizvoda ima konačno mnogo, pa se mogu svi izračunati. Palindrom se proverava tako što se broj obrne ${concept("cifra-po-cifra", "cifru po cifru")} i uporedi sa sobom, kao u zadatku ${problem("0009", "palindrome_number", "ceo_broj", "Palindrome Number")}.</p>`],
      ["Zašto je tačno", `<p>Obe petlje zajedno prođu kroz svaki par sa b ≤ a. Pamti se najveći proizvod koji je prošao proveru. Pošto nijedan par nije izostavljen, nijedan veći palindrom ne može da promakne.</p>`],
      ["Redosled provera", `<p>Uslov ${code("product > best")} stoji prvi, jer je to jedno poređenje. Obrtanje cifara traži deljenje za svaku cifru, i radi se samo ako bi proizvod zaista pobedio. Rezultat ne zavisi od redosleda, a vreme zavisi mnogo.</p>`],
      ["Složenost", `<p><b>Vreme, O(100ⁿ)</b>: oko 40 · 100ⁿ⁻¹ parova. Za n = 4 je to 40 miliona, za n = 5 četiri milijarde. <b>Memorija, O(1).</b></p>`],
      ["Šta donosi prekid", `<p>Pošto oba činioca idu naniže, i proizvod u unutrašnjoj petlji samo opada. Čim više nije veći od najboljeg, ostatak reda može da se preskoči. Jedan ${code("break")} to čini mnogo bržim, i za parno n je posla tada O(10ⁿ). Taj oblik je izmeren u poređenju. Za n = 7 mu ipak trebaju sekunde, jer se prvi dobar palindrom nađe kasno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("10_i64.pow(n as u32)")} odmah računa u 64 bita. Bez oznake tipa bi se računalo u ${code("i32")}. Vidi ${concept("pow", "pow")}.</li>
        <li>${code("is_palindrome")} je unutar glavne funkcije, da bi kopirano rešenje radilo samo za sebe.</li></ul>`],
    ],
  };

  // ---------- 2. palindromi naniže ----------
  const down = {
    id: "palindromi_nanize", tab: "2. Palindromi naniže", name: "Palindromi od najvećeg, uz probu činilaca", file: "palindromes_down", technique: ["Digit by digit", "Trial division"], title: "Napravi palindrom, pa mu traži činioce", height: 340,
    time: "O(10ⁿ)", space: "O(1)",
    lead: "Pitanje se obrne: umesto da se traži palindrom među proizvodima, traži se proizvod među palindromima. Oni se prave od najvećeg naniže, pa je prvi koji uspe odgovor.",
    pro: "Prvi pogodak je sigurno najveći, i pretraga tu staje", con: "Za n = 8 je to i dalje oko 25 miliona deljenja",
    why: [["Prednost", "Lako se objašnjava, i radi u okviru zadatka za svako n."], ["Mana", "Za svaki palindrom se činioci probaju jedan po jedan, iako njegove cifre već govore skoro sve o njima."]],
    frames({ n }) {
      if (n === 1) return early(ONE);
      const f = [], D = descent(n), end = 10 ** n, last = D.length - 1, MAKE = "palindrome = palindrome * 10 + rest % 10;", TRY = "if palindrome % factor == 0 {", STOP = "while factor * factor >= palindrome {"; let work = 0, toldZero = false, toldStop = false;
      f.push({ work, hl: ["for upper in (end / 10..end).rev() {"], say: `Gornja polovina ide od ${fmt(end - 1)} naniže. Svaka daje tačno jedan palindrom od ${2 * n} ${plural(2 * n, "cifre", "cifre", "cifara")}, i veća polovina daje veći palindrom.` });
      const pick = new Set(D.length <= 12 ? D.map((_, i) => i) : [0, 1, 2, 3, Math.floor(last / 2), last - 1, last]); let skipped = 0;
      D.forEach((d, i) => {
        work += d.count;
        if (!pick.has(i)) { skipped++; return; }
        const big = d.p > (end - 1) ** 2, lowest = end - d.count;
        let say = skipped ? `Posle još ${fmt(skipped)} ${plural(skipped, "palindroma", "palindroma", "palindroma")} bez uspeha: ` : "";
        skipped = 0;
        if (big) say += `${fmt(d.upper)} daje ${fmt(d.p)}. ${toldZero ? "I on je veći od najvećeg proizvoda, pa nema šta da se proba." : `To je više od ${fmt(end - 1)} · ${fmt(end - 1)} = ${fmt((end - 1) ** 2)}, dakle ne može da bude proizvod. Petlja za činioce ne napravi nijedan krug.`}`;
        else if (d.hit) say += `${fmt(d.upper)} daje ${fmt(d.p)}, a ${d.count === 1 ? "već prvi činilac" : `posle ${fmt(d.count)} ${plural(d.count, "pokušaja", "pokušaja", "pokušaja")} činilac`} <b>${fmt(d.hit)}</b> ga deli bez ostatka. Drugi činilac je ${fmt(d.p / d.hit)}.`;
        else {
          say += `${fmt(d.upper)} daje ${fmt(d.p)}. ${d.count === 1 ? `Proban je samo ${fmt(end - 1)}, i ostatak je ${fmt(d.p % (end - 1))}.` : `${plural(d.count, "Proban je", "Probana su", "Probano je")} ${fmt(d.count)} ${plural(d.count, "činilac", "činioca", "činilaca")}, od ${fmt(end - 1)} do ${fmt(lowest)}, i nijedan ga ne deli.`}`;
          if (!toldStop) { toldStop = true; say += ` Za ${fmt(lowest - 1)} je kvadrat već manji od palindroma. Kad bi veći činilac bio toliko mali, proizvod bi bio premali.`; }
        }
        if (big) toldZero = true;
        f.push({ i, work, hl: d.hit ? ["return (palindrome % 1337) as i32;"] : big ? [MAKE, STOP] : [MAKE, TRY], say });
      });
      const d = D[last];
      f.push({ i: last, work, done: true, answer: d.p % MOD, hl: ["pub fn largest_palindrome"], say: `Svi veći palindromi su već odbačeni, pa je ovaj najveći. Ostatak je <b>${d.p % MOD}</b>. Isprobano je ${fmt(D.length)} ${plural(D.length, "palindrom", "palindroma", "palindroma")} i ${fmt(work)} ${plural(work, "deljenje", "deljenja", "deljenja")}, umesto ${fmt(pairCount(n))} parova.` });
      return f;
    },
    draw(f, { n }) {
      if (f.early != null) return drawEarly(f);
      const D = descent(n), d = f.i == null ? null : D[f.i], m = [];
      if (!d) return [label("ul", 130, 34, "upper"), ...digits("u", W / 2, 46, 10 ** n - 1, () => "active"), center("s", 300, "od najveće gornje polovine naniže", { size: 16 })];
      m.push(label("pl", 130, 34, `palindrom broj ${fmt(f.i + 1)}`), ...digits("d", W / 2, 46, d.p, d.hit ? () => "found" : halves("active", "compare")), label("h1", W / 2 - 16, 108, "upper", { anchor: "end" }), label("h2", W / 2 + 16, 108, "obrnuto"));
      m.push(label("fl", 70, 144, d.tried.length ? `probani činioci${d.count > d.tried.length ? `, prvih ${d.tried.length} od ${fmt(d.count)}` : ""}` : "nijedan činilac nije dovoljno velik"));
      d.tried.forEach((q, k) => m.push(mark.cell("f" + k, 70 + k * 104, 156, 96, 36, fmt(q), { size: 17, state: q === d.hit ? "found" : "seen", sub: `ost. ${d.p % q}` })));
      if (d.hit) m.push(center("e", 250, `${fmt(d.hit)} · ${fmt(d.p / d.hit)} = ${fmt(d.p)}`, { size: 17 }));
      m.push(label("w", W / 2, 284, `deljenja do sada: ${fmt(f.work)}`, { anchor: "middle" }));
      if (f.done) m.push(center("c", 322, `odgovor: ${d.p % MOD}`));
      return m;
    },
    article: [
      ["Ideja", `<p>Palindroma ima mnogo manje nego proizvoda: od 2n cifara slobodna je samo prva polovina. A pošto se mogu nabrajati od najvećeg, ne mora da se pamti najbolji. Prvi koji ima dva činioca od n cifara je odgovor.</p>`],
      ["Zašto je redosled dobar", `<p>Od dva broja sa istim brojem cifara veći je onaj sa većom gornjom polovinom. Donja odlučuje tek kad su gornje iste, a ovde nikad nisu. Zato palindromi opadaju zajedno sa ${code("upper")}.</p>`],
      ["Zašto je dovoljno probati do korena", `<p>Od dva činioca veći nije ispod korena palindroma. Zato se proba samo ${code("factor")} za koji je ${code("factor * factor >= palindrome")}, a drugi činilac se dobije deljenjem. On ne može da bude prekratak: palindrom ima 2n cifara, dakle bar 10²ⁿ⁻¹, a podeljen brojem manjim od 10ⁿ daje više od 10ⁿ⁻¹. Ovo je ${concept("probno-deljenje", "probno deljenje")}, samo od vrha umesto od dna.</p>`],
      ["Šta ako nijedan ne uspe", `<p>Za n = 1 se to dešava, i zato je izdvojeno. Za n od 2 do 8 odgovor uvek ima 2n cifara, što pokazuje tabela u tabu Zadatak, pa se kraj petlje ne dostiže.</p>`],
      ["Složenost", `<p><b>Vreme, O(10ⁿ)</b>. Ako gornjoj polovini do 10ⁿ fali t, treba probati oko t / 2 činilaca. Za parno n je t najviše 10<sup>n/2</sup>, pa je deljenja ukupno oko 10ⁿ / 4. Za neparno n granica nije dokazana, nego pročitana iz odgovora: t je 94, 340 i 4.336. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Ostatak ${code("palindrome % factor")} je deljenje 64-bitnih brojeva, jedna od najsporijih običnih naredbi. Zato broj deljenja ovde određuje vreme.</li>
        <li>${code("unreachable!")} kaže da se do tog mesta ne dolazi. Prevodiocu je potreban, jer petlja može da se završi, a funkcija mora nešto da vrati.</li>
        <li>${code("(end / 10..end).rev()")} ide od ${code("end - 1")}, jer desna granica nije uključena. Vidi ${concept("rev", "rev")}.</li></ul>`],
    ],
  };

  // ---------- 3. delovi koji fale ----------
  const missing = {
    id: "delovi_koji_fale", tab: "3. Delovi koji fale", name: "Delovi koji fale do 10ⁿ, i jedna jednačina", file: "missing_parts", best: true, technique: ["Digit by digit", "Quadratic equation"], title: "Palindrom sam kaže zbir i proizvod", height: 400,
    time: "O(10^(n/2))", space: "O(1)",
    lead: "Činioci su blizu 10ⁿ, pa se umesto njih gleda koliko svakom fali: a i b. Gornja polovina palindroma daje njihov zbir, a donja proizvod. Iz zbira i proizvoda se brojevi računaju, a ne isprobavaju.",
    pro: "Jedan koren po palindromu umesto hiljada deljenja; za n = 8 najviše deset hiljada koraka", con: "Traži dokaz, i pazi na slučaj kad a · b pređe 10ⁿ",
    why: [["Zašto je izabrano", "Najbolja složenost, i u merenju najbrže za svako n od 2 do 8."], ["Kada ne", "Kad bi činioci mogli da budu bilo gde, a ne pri vrhu, zbir više ne bi bio mali i korist bi nestala."]],
    frames({ n }) {
      if (n === 1) return early(ONE);
      const f = [], P = parts(n), base = 10 ** n, last = P.length - 1, B = fmt(base), REV = "lower = lower * 10 + rest % 10;", SQ = "let square = sum * sum - 4 * product;", NEG = "if square < 0 {", TEST = "if root * root == square {"; let toldNeg = false, toldNot = false;
      f.push({ stage: 0, hl: ["let base = 10_i64.pow(n as u32);"], say: `Činioci su ${B} − a i ${B} − b. Njihov proizvod je površina manjeg pravougaonika: od velikog kvadrata se skinu dve trake, a ugao a · b je tada skinut dvaput, pa se jednom vrati.` });
      f.push({ stage: 1, hl: ["for missing in 1..base {"], say: `Dakle proizvod = (${B} − (a + b)) · ${B} + a · b. Dok je a · b manje od ${B}, <b>gornja polovina</b> je ${B} − (a + b), a <b>donja</b> je baš a · b. Kad je proizvod palindrom, znaju se obe.` });
      const pick = new Set(P.length <= 12 ? P.map((_, i) => i) : [0, 1, 2, Math.floor(last / 2), last - 1, last]); let from = 0;
      P.forEach((q, i) => {
        if (!pick.has(i)) return;
        const mid = P.slice(from, i), neg = mid.filter((x) => x.square < 0).length; from = i + 1;
        let say = mid.length ? `Još ${fmt(mid.length)} ${plural(mid.length, "provera", "provere", "provera")} bez uspeha: ${fmt(neg)} puta je razlika bila negativna, a ${fmt(mid.length - neg)} puta nije bila kvadrat. ` : "";
        say += `Polovina ${fmt(q.upper)}, obrnuto ${String(q.lower).padStart(n, "0")}. ${q.carry ? `Uz višak ${q.carry} iz donje polovine, zbir` : "Zbir"} je ${fmt(q.sum)}, a proizvod ${fmt(q.product)}. `;
        if (q.square < 0) { say += toldNeg ? `${fmt(q.sum)}² − 4 · ${fmt(q.product)} je negativno.` : `Kvadrat razlike dva broja je zbir na kvadrat minus četiri proizvoda: ${fmt(q.sum ** 2)} − ${fmt(4 * q.product)} = ${fmt(q.square)}. Kvadrat ne može da bude negativan, pa takvi brojevi ne postoje.`; toldNeg = true; }
        else if (!q.hit) { say += `${fmt(q.sum ** 2)} − ${fmt(4 * q.product)} = ${fmt(q.square)}, a to nije kvadrat celog broja.${toldNot ? "" : " Brojevi sa takvim zbirom i proizvodom postoje, ali nisu celi."}`; toldNot = true; }
        else say += `${fmt(q.sum ** 2)} − ${fmt(4 * q.product)} = ${fmt(q.square)} = <b>${fmt(q.root)}²</b>. Razlika je ${fmt(q.root)}, pa su brojevi (${fmt(q.sum)} − ${fmt(q.root)}) / 2 = ${fmt((q.sum - q.root) / 2)} i (${fmt(q.sum)} + ${fmt(q.root)}) / 2 = ${fmt((q.sum + q.root) / 2)}.`;
        f.push({ stage: 2, i, hl: i === 0 ? [REV, SQ, NEG] : q.square < 0 ? [SQ, NEG] : [SQ, TEST], say });
      });
      const q = P[last], p = q.upper * base + q.lower, a = (q.sum - q.root) / 2, b = (q.sum + q.root) / 2;
      f.push({ stage: 2, i: last, done: true, answer: p % MOD, hl: ["return ((upper * base + lower) % 1337) as i32;"], say: `Činioci su ${fmt(base - a)} i ${fmt(base - b)}, a palindrom ${fmt(p)}. Pošto se išlo od najvećeg, to je najveći. Odgovor je <b>${p % MOD}</b>, posle ${fmt(P.length)} ${plural(P.length, "provere", "provere", "provera")} bez ijednog probnog deljenja.` });
      return f;
    },
    draw(f, { n }) {
      if (f.early != null) return drawEarly(f);
      const P = parts(n), q = f.i == null ? null : P[f.i], base = 10 ** n, hit = q?.hit, a = hit ? (q.sum - q.root) / 2 : null, b = hit ? (q.sum + q.root) / 2 : null;
      // Slika nije u razmeri: pravi delovi koji fale bi bili tanji od crte.
      const m = [label("sq", 30, 30, `kvadrat ${fmt(base)} × ${fmt(base)}`), mark.cell("big", 30, 42, 230, 230, "", { state: "idle" }),
        mark.cell("in", 34, 46, 160, 170, "proizvod", { size: 17, state: hit ? "found" : f.stage ? "active" : "seen" }), mark.cell("ab", 198, 220, 58, 48, "a · b", { size: 14, state: "compare" }),
        mark.text("ta", 227, 136, hit ? `a = ${fmt(a)}` : "a", { anchor: "middle", size: hit ? 12 : 17 }), mark.text("tb", 114, 249, hit ? `b = ${fmt(b)}` : "b", { anchor: "middle", size: 17 }), label("no", 30, 294, "nije u razmeri", { size: 12 })];
      if (f.stage === 1) m.push(label("f1", 300, 84, "gornja polovina"), mark.cell("g1", 300, 94, 330, 40, `${fmt(base)} − (a + b)`, { size: 18, state: "active" }), label("f2", 300, 168, "donja polovina"), mark.cell("g2", 300, 178, 330, 40, "a · b", { size: 18, state: "compare" }));
      if (q) {
        const st = hit ? "found" : q.square < 0 ? "dim" : "seen";
        m.push(...box("up", 300, 50, 200, "upper", fmt(q.upper), "active"), ...box("lo", 520, 50, 200, "lower", String(q.lower).padStart(n, "0"), "compare"), ...box("su", 300, 116, 200, q.carry ? `sum = ${fmt(q.missing)} + ${q.carry}` : "sum = a + b", fmt(q.sum), "active"), ...box("pr", 520, 116, 200, "product = a · b", fmt(q.product), "compare"),
          ...box("sr", 300, 182, 420, "square = sum² − 4 · product", `${fmt(q.sum ** 2)} − ${fmt(4 * q.product)} = ${fmt(q.square)}`, st), center("ve", 254, hit ? `${fmt(q.square)} = ${fmt(q.root)}²` : q.square < 0 ? "negativno: nema takvih brojeva" : `nije kvadrat: ${fmt(q.root)}² = ${fmt(q.root ** 2)}`, { size: 16 }));
        m.at(-1).x = 510;
      }
      if (hit) m.push(center("eq", 326, `${fmt(base - a)} · ${fmt(base - b)} = ${fmt(q.upper * base + q.lower)}`));
      if (f.done) m.push(center("c", 374, `odgovor: ${(q.upper * base + q.lower) % MOD}`, { size: 20 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Najveći palindrom ima činioce sasvim pri vrhu. Zato je zgodnije pamtiti koliko im fali: umesto 99 i 91 piše se 1 i 9. Tada je</p>
        <p><b>(10ⁿ − a)(10ⁿ − b) = (10ⁿ − (a + b)) · 10ⁿ + a · b</b></p>
        <p>Množenje sa 10ⁿ samo pomera cifre za n mesta. Desna strana je zato već podeljena na gornju i donju polovinu.</p>`],
      ["Od palindroma do jednačine", `<p>Neka gornja polovina bude 10ⁿ − t. Donja je ista, obrnuta; nazovi je r. Ako je a · b manje od 10ⁿ, mora da bude a + b = t i a · b = r. Dva broja sa poznatim zbirom i proizvodom su rešenja ${concept("kvadratna-jednacina", "kvadratne jednačine")}, a cela su tačno kad je t² − 4r potpun kvadrat. Podeljivost sa 2 je tada automatska, jer su zbir i razlika dva cela broja iste parnosti.</p>`],
      ["Kad je a · b veće od 10ⁿ", `<p>Tada donja polovina ne može da ga primi, i višak od k celih 10ⁿ pređe u gornju. Gornja je 10ⁿ − (a + b) + k, pa je a + b = t + k i a · b = r + k · 10ⁿ. Zato unutrašnja petlja proba k = 0, 1, 2, … Sa svakim korakom (t + k)² poraste malo, a 4k · 10ⁿ mnogo, pa razlika opada i petlja staje kod prve negativne.</p>
        <p>Pošto je a · b najviše (a + b)² / 4, za k ≥ 1 zbir mora da bude bar 2 · 10<sup>n/2</sup>. Kod svih osam odgovora je k = 0, ali za n = 3, gde je t = 94, slučaj k = 1 se usput zaista proverava. Bez te petlje bi rešenje davalo iste brojeve, ali bez dokaza da nijedan veći palindrom nije promakao.</p>`],
      ["Zašto se nalazi brzo", `<p>Za parno n je (10ⁿ − 1)(10ⁿ − 10<sup>n/2</sup> + 1) uvek palindrom. Kad se izmnoži, gornja polovina je 10ⁿ − 10<sup>n/2</sup>, dakle n/2 devetki pa n/2 nula, a donja 10<sup>n/2</sup> − 1, dakle nule pa devetke. Pretraga zato stane najkasnije kod t = 10<sup>n/2</sup>. Za n = 2, 4, 6 i 8 je to baš i odgovor, jer pretraga ranije ne nađe ništa.</p>`],
      ["Da li činioci imaju n cifara", `<p>Traži se a, b ≤ 9 · 10ⁿ⁻¹. Oba su pozitivna, jer im je proizvod pozitivan, a nijedan nije veći od zbira. Zbir je do pogotka najviše 4.336 za n = 7 i 10.000 za n = 8, dakle daleko ispod granice. Posebna provera nije potrebna.</p>`],
      ["Složenost", `<p><b>Vreme, O(10<sup>n/2</sup>)</b>, ako se obrtanje n cifara računa kao jedan korak. Za parno n je granica dokazana; za neparno je pročitana iz odgovora: 94, 340 i 4.336 koraka za n = 3, 5 i 7. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Koren se računa u ${concept("f64", "f64")}. ${code("square")} je ovde najviše oko 10<sup>8</sup>, a potpun kvadrat ispod 2<sup>53</sup> ima tačan koren. Provera ${code("root * root == square")} je ionako nad celim brojevima.</li>
        <li>${code("for carry in 0..")} nema gornju granicu, a petlju prekida ${code("break")} kod prve negativne razlike.</li>
        <li>Broj sa nulama na kraju se obrne u kraći: 90 postaje 9. To je tačno ono što treba, jer donja polovina 09 kao broj i jeste 9.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 479, title: "Largest Palindrome Product", difficulty: "Teško", url: "https://leetcode.com/problems/largest-palindrome-product/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: najveći palindrom među proizvodima je zagonetka o ciframa, i u stvarnim programima se ne sreće",
      summary: "Najveći palindrom koji je proizvod dva broja od po n cifara, po modulu 1337.",
      topics: ["Math", "Palindrome"],
      techniques: ["Brute force", "Digit by digit", "Quadratic equation", "Trial division"],
      structures: ["Array"],
      rust: ["f64", "pow", "rev"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [2, 1, 3, 4, 5, 6].map((n) => ({ label: n === 2 ? "LeetCode 1: n = 2" : n === 1 ? "LeetCode 2: n = 1" : `n = ${n}`, values: { n: String(n) } })),
      parse(q) {
        const t = q.n.trim();
        if (!/^\d$/.test(t) || +t < 1 || +t > MAX_N) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX_N}. Odgovori za 7 i 8 su u tabeli ispod.`);
        return { n: Number(t) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: palindromi kao tekst, od najvećeg, i svaki mogući činilac od n cifara. */
      valid: ({ n }, ans) => ans === expected(n),
    },
    scenes: [task, brute, down, missing],
    compare: {
      nLabel: "broj cifara činioca",
      layouts: [["digits", "sva n iz zadatka"]],
      race: [2, 3, 4],
      benchNote: "Ovde n nije dužina ulaza, nego broj cifara svakog činioca. Medijana 11 merenja (tri kad jedan poziv traje preko pola sekunde), <code>cargo run --release</code>, Intel i7-3930K. Svi parovi su mereni do n = 4; za n = 5 ih je sto puta više.",
      verdictTitle: "Izabrano: delovi koji fale do 10ⁿ",
      verdict(bench, num) {
        const at = (n) => bench.digits.find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const t = (q) => (q < 1e3 ? `${num(Math.round(q * 10) / 10)} ns` : q < 1e6 ? `${num(Math.round(q / 100) / 10)} µs` : q < 1e9 ? `${num(Math.round(q / 1e5) / 10)} ms` : `${num(Math.round(q / 1e8) / 10)} s`);
        const e = at(8), s = at(7), f = at(4), one = at(1), names = { all_pairs: "svi parovi", palindromes_down: "palindromi naniže" };
        const loses = bench.digits.flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.missing_parts * 0.9).map((k) => `${names[k]}, n = ${r.n}: ${t(r[k])} prema ${t(r.missing_parts)}`));
        return `<p>Najbolja složenost, i za najveće n = 8 traje ${t(e.missing_parts)}.</p>
        <ul><li><b>Zašto ne palindromi naniže:</b> isti palindromi istim redom, ali za svaki i probna deljenja, za n = 8 u proseku oko 2.500. Tada je ${t(e.palindromes_down)}, ${x(e.palindromes_down, e.missing_parts)} puta duže, a za n = 7 ${t(s.palindromes_down)} prema ${t(s.missing_parts)}. Ako se probaju samo činioci deljivi sa 11, za n = 8 ostane ${t(e.eleven)}.</li>
        <li><b>Zašto ne svi parovi:</b> već za n = 4 traju ${t(f.all_pairs)}, a izabrano ${t(f.missing_parts)}. Uz prekid čim proizvod ne može da pobedi, za n = 8 je ${t(e.pruned)}, a za n = 7 čak ${t(s.pruned)}.</li>
        <li><b>Najmanji ulaz:</b> za n = 1 oba brza rešenja odmah vraćaju 9, za ${t(one.palindromes_down)} i ${t(one.missing_parts)}, što je uglavnom cena samog poziva.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? `${loses.join("; ")}.` : "nigde među merenim n."}</li></ul>`;
      },
      article: [
        ["Od čega se kreće", `
          <table><thead><tr><th>rešenje</th><th>nabraja</th><th>posao za jedan</th><th>koraka za n = 8</th></tr></thead><tbody>
          <tr><td>svi parovi</td><td>parove činilaca</td><td>množenje</td><td>oko 4 · 10<sup>15</sup></td></tr>
          <tr><td>palindromi naniže</td><td>palindrome</td><td>proba činilaca</td><td>oko 2,5 · 10<sup>7</sup></td></tr>
          <tr><td>delovi koji fale</td><td>palindrome</td><td>jedan koren</td><td>10<sup>4</sup></td></tr></tbody></table>
          <p>Svaki red koristi jednu činjenicu više: prvo da je palindroma malo, a zatim da njegove cifre već sadrže zbir i proizvod.</p>`],
        ["Gotova tabela", `
          <p>Ulaz ima samo osam mogućih vrednosti, pa je najbrži program koji zadatak prima niz od osam gotovih brojeva: ${code("[9, 987, 123, 597, 677, 1218, 877, 475]")}. To je O(1), ispravno, i u stvarnom programu sasvim razumno. Ovde nije posebna scena, jer ne rešava zadatak nego prepisuje rezultat: brojeve neko prvo mora da izračuna i proveri. Rešenje za to je ono izabrano.</p>`],
        ["Deljivost sa 11", `
          <p>Svaki palindrom sa parnim brojem cifara je deljiv sa 11. Pri deljenju sa 11 broj 10 daje isti ostatak kao −1, pa stepeni broja 10 naizmenično daju 1 i −1. Cifra na mestu i i njen par na mestu 2n − 1 − i su jednake, a mesta su im različite parnosti. Zato se u zbiru svaki par poništi, i ostatak je 0.</p>
          <p>Pošto je 11 prost broj, bar jedan činilac mora da bude deljiv sa 11. U drugom rešenju je dovoljno probati svaki jedanaesti broj. Ali taj činilac ne mora da bude veći od dva, pa se mora ići i ispod korena. Raspon je zato dvostruk, a proba se svaki jedanaesti, pa je deljenja oko pet i po puta manje, a ne jedanaest. Složenost ostaje ista, i zato to nije posebna scena nego merilo u poređenju. Vidi ${concept("modularna-aritmetika", "Modular arithmetic")}.</p>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0009", "palindrome_number", "polovina", "Palindrome Number")}: obrtanje cifara, i zašto je dovoljna polovina.</li>
          <li>${problem("0441", "arranging_coins", "formula", "Arranging Coins")}: takođe koren iz kvadratne jednačine umesto petlje.</li>
          <li>${problem("0367", "valid_perfect_square", "njutn", "Valid Perfect Square")}: kako se proverava kvadrat bez decimalnih brojeva.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi parovi u heap-u.</b> Proizvodi se vade od najvećeg iz ${concept("binaryheap", "BinaryHeap")}-a, dok ne naiđe palindrom. Prvi pogodak je odgovor, ali se za n = 8 pre njega izvadi oko 25 miliona proizvoda.</li>
          <li><b>Formula za parno n.</b> Iz tabele se vidi (10ⁿ − 1)(10ⁿ − 10<sup>n/2</sup> + 1), i to je uvek palindrom. Da veći ne postoji ovde je provereno pretragom za n = 2, 4, 6 i 8, a ne dokazano za svako parno n.</li></ul>`],
      ],
    },
  });

  /** Uzor za `valid`: ne koristi ništa od gornjeg računa. */
  function expected(n) {
    const kept = (expected.kept ??= {});
    if (kept[n] != null) return kept[n];
    const from = 10 ** (n - 1), to = 10 ** n - 1;
    const mirror = (h, odd) => { const t = String(h); return Number(t + [...t].reverse().join("").slice(odd ? 1 : 0)); };
    for (const odd of [false, true]) for (let h = to; h >= from; h--) {
      const p = mirror(h, odd);
      for (let d = Math.max(from, Math.ceil(p / to)); d * d <= p; d++) if (p % d === 0 && p / d <= to) return (kept[n] = p % 1337);
    }
    throw new Error(`nema odgovora za ${n}`);
  }
})();
