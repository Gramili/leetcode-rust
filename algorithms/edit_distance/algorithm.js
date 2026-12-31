// Edit distance: najmanji broj izmena i same izmene. Cela tabela, Hiršbergov postupak, traka. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, MAX = 8;
  const code = (t) => `<code>${t}</code>`;
  const q = (letters) => (letters.length ? code(esc(letters.join(""))) : "prazna reč");
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const P72 = (scene, t) => `<a href="../../problems/leetcode_0072_edit_distance/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const has = (list, i, j) => list.some(([r, c]) => r === i && c === j);

  /** Tabela cena: t[i][j] je cena od prvih i slova reči a do prvih j slova reči b. */
  function costs(a, b) {
    const t = [[...Array(b.length + 1).keys()]];
    for (let i = 1; i <= a.length; i++) {
      t.push([i]);
      for (let j = 1; j <= b.length; j++) t[i].push(Math.min(t[i - 1][j - 1] + (a[i - 1] !== b[j - 1]), t[i - 1][j] + 1, t[i][j - 1] + 1));
    }
    return t;
  }
  /** Povratak kroz tabelu, isti redosled pitanja kao u Rustu: koraci od kraja ka početku. */
  function walkBack(t, a, b) {
    let i = a.length, j = b.length;
    const out = [];
    while (i || j) {
      const ways = [];
      if (i && j && t[i][j] === t[i - 1][j - 1] + (a[i - 1] !== b[j - 1])) ways.push("pair");
      if (i && t[i][j] === t[i - 1][j] + 1) ways.push("drop");
      if (j && t[i][j] === t[i][j - 1] + 1) ways.push("add");
      const at = [i, j], col = ways[0] === "pair" ? { i: --i, j: --j } : ways[0] === "drop" ? { i: --i, j: null } : { i: null, j: --j };
      out.push({ at, to: [i, j], col, ways });
    }
    return out;
  }
  const best = (a, b) => walkBack(costs(a, b), a, b).map((s) => s.col).reverse();
  /** Polja tabele kroz koja prolazi poravnanje. */
  const pathOf = (cols) => { let i = 0, j = 0; return [[0, 0], ...cols.map((c) => [(i += c.i !== null), (j += c.j !== null)])]; };
  const fee = (c, a, b) => +(c.i === null || c.j === null || a[c.i] !== b[c.j]);
  const price = (cols, a, b) => cols.reduce((s, c) => s + fee(c, a, b), 0);
  const op = (c, a, b) => (c.j === null ? `−${a[c.i]}` : c.i === null ? `+${b[c.j]}` : a[c.i] === b[c.j] ? `=${a[c.i]}` : `${a[c.i]}→${b[c.j]}`);
  const script = (cols, a, b) => cols.map((c) => op(c, a, b)).join(" ");
  const word = (c, a, b) => (c.j === null ? `izbaci ${code(a[c.i])}` : c.i === null ? `ubaci ${code(b[c.j])}` : a[c.i] === b[c.j] ? `zadrži ${code(a[c.i])}` : `zameni ${code(a[c.i])} sa ${code(b[c.j])}`);
  const told = (cols, a, b) => cols.filter((c) => fee(c, a, b)).map((c) => word(c, a, b)).join(", ") || "ništa se ne menja";

  // ---------- zajedničko crtanje ----------
  /** Poravnanje: dve reči jedna ispod druge, praznina je crtica, a ispod je znak izmene. `total` čuva mesto dok spisak raste. */
  function align(cols, y, { a, b }, { total = cols.length, state = () => undefined, signs = true, gaps = true, x = C } = {}) {
    const P = Math.min(44, 600 / Math.max(total, 1)), S = P - 4, H = 30, x0 = x - (total * P - 4) / 2, out = [];
    out.push(label("la", x0 - 12, y + 20, "prva", { anchor: "end" }), label("lb", x0 - 12, y + 54, "druga", { anchor: "end" }));
    cols.forEach((c, k) => {
      const at = x0 + k * P, s = state(c, k) ?? (fee(c, a, b) ? "compare" : "seen");
      if (c.i !== null) out.push(mark.cell(`a${c.i}`, at, y, S, H, a[c.i], { size: 17, state: s }));
      else if (gaps) out.push(mark.cell(`ga${k}`, at, y, S, H, "–", { size: 15, state: "ghost" }));
      if (c.j !== null) out.push(mark.cell(`b${c.j}`, at, y + 34, S, H, b[c.j], { size: 17, state: s }));
      else if (gaps) out.push(mark.cell(`gb${k}`, at, y + 34, S, H, "–", { size: 15, state: "ghost" }));
      if (signs) out.push(mark.text(`s${k}`, at + S / 2, y + 82, c.j === null ? "−" : c.i === null ? "+" : fee(c, a, b) ? "→" : "=", { anchor: "middle", size: 16 }));
    });
    return out;
  }
  const LEGEND = "= zadrži    → zameni    − izbaci    + ubaci";
  /** Tabela (m + 1) × (n + 1) sa slovima iznad i levo; look(i, j) daje { text, state }. */
  function grid({ a, b }, look, { x0, top = 42, pw = 34, ph = 34 } = {}) {
    const out = [];
    b.forEach((c, j) => out.push(mark.text(`hb${j}`, x0 + (j + 1) * pw + (pw - 4) / 2, top - 9, c, { anchor: "middle", size: 17 })));
    a.forEach((c, i) => out.push(mark.text(`ha${i}`, x0 - 14, top + (i + 1) * ph + (ph - 4) / 2 + 6, c, { anchor: "middle", size: 17 })));
    for (let i = 0; i <= a.length; i++) for (let j = 0; j <= b.length; j++) {
      const { text = "", state = "idle" } = look(i, j);
      out.push(mark.cell(`t${i},${j}`, x0 + j * pw, top + i * ph, pw - 4, ph - 4, text, { state, size: 15 }));
    }
    return out;
  }
  const PITCH = ({ a }) => (a.length > 6 ? 30 : 34), LEFT = ({ a, b }) => C - ((b.length + 1) * PITCH({ a }) - 4) / 2 + 12;

  // ---------- 0. zadatak ----------
  const byPlace = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, k) => ({ i: k < a.length ? k : null, j: k < b.length ? k : null }));
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: spisak izmena, a ne samo broj", height: 330,
    lead: "Date su dve reči. Od prve treba napraviti drugu, slovo po slovo sleva: <b>zadrži</b>, <b>zameni</b>, <b>izbaci</b> ili <b>ubaci</b>. Zadržavanje je besplatno, a ostalo košta 1. Nađi najjeftiniji spisak.",
    frames({ a, b }) {
      const f = [], t = costs(a, b), m = a.length, n = b.length, cols = best(a, b), cost = t[m][n], naive = byPlace(a, b), paid = price(naive, a, b), lucky = m && n && cost && script(naive, a, b) === script(cols, a, b);
      f.push({ cols: naive, bare: true, say: `Od ${a.length ? q(a) : "prazne reči"} treba napraviti ${n ? q(b) : "praznu reč"}. U zadatku ${P72("zadatak", "Edit Distance")} je bio dovoljan <b>broj</b> izmena. Ovde se traži i <b>koje su to izmene</b>, redom.` });
      if (m && n) {
        const first = naive.findIndex((c) => fee(c, a, b));
        if (first >= 0) f.push({ cols: naive, upto: first, say: `Pohlepno sleva: dok su slova ista, zadrži ih, a kod razlike zameni i idi dalje. Prva razlika je na ${first + 1}. mestu: ${word(naive[first], a, b)}. Jedna plaćena izmena, i deluje bezazleno.` });
        if (!lucky) f.push({ cols: naive, cost: paid, say: paid > cost
          ? `Ukupna cena je tako <b>${paid}</b>. Pogrešan je bio već prvi potez: parovi su ostali na istim mestima, a ista slova stoje jedno pored drugog, pomerena. Kod prve razlike se <b>ne vidi</b> da li treba zameniti, izbaciti ili ubaciti; to zavisi od onoga što tek dolazi.`
          : paid ? `Ukupna cena je tako ${paid}. Ovde je to slučajno i najmanje. Čim neko slovo nedostaje ili je viška, isto pravilo promaši.` : `Nema nijedne razlike, pa nema ni izmena.` });
      }
      if (cost) f.push({ cols, cost, say: `${lucky ? `Ukupna cena je tako ${paid}, i ovde je to slučajno najmanje. Čim neko slovo nedostaje ili je viška, isto pravilo promaši. ` : ""}Reči se ${m && n ? "zato " : ""}pišu jedna ispod druge <b>sa prazninama</b>. Praznina dole znači da se slovo izbacuje, a praznina gore da se ubacuje. Svaki stubac je jedna stavka spiska, pa je traženje najjeftinijeg spiska isto što i traženje najjeftinijeg poravnanja. ${paid > cost ? `Ovo košta samo ${cost}.` : `Ovo košta ${cost}.`}` });
      if (m && n) {
        const ways = [
          { x: a.slice(0, -1), y: b.slice(0, -1), end: { i: m - 1, j: n - 1 }, pre: t[m - 1][n - 1] },
          { x: a.slice(0, -1), y: b, end: { i: m - 1, j: null }, pre: t[m - 1][n] },
          { x: a, y: b.slice(0, -1), end: { i: null, j: n - 1 }, pre: t[m][n - 1] },
        ].map((w) => ({ ...w, add: fee(w.end, a, b) })), win = ways.findIndex((w) => w.pre + w.add === cost);
        f.push({ ways, shown: 1, say: `Kako izgleda <b>poslednji stubac</b>? Ne zna se, ali postoje samo tri mogućnosti. Prva: u njemu su oba poslednja slova, ${code(a[m - 1])} i ${code(b[n - 1])}. Sve levo od njega je tada poravnanje kraćih početaka.` });
        f.push({ ways, shown: 2, say: `Druga: dole je praznina, dakle ${word(ways[1].end, a, b)}. Levo ostaje ceo posao za ${q(ways[1].x)} i ${q(b)}.` });
        f.push({ ways, shown: 3, say: `Treća: gore je praznina, dakle ${word(ways[2].end, a, b)}. Stubac sa dve praznine ne bi ništa radio, pa četvrte mogućnosti <b>nema</b>.` });
        f.push({ ways, shown: 3, win, say: `Početak levo mora i sam da bude <b>najjeftiniji</b>: kad bi postojao jeftiniji, stavio bi se na njegovo mesto, a poslednji stubac bi ostao isti. Zato je dovoljno znati tri cene početaka i uzeti najmanji zbir: ${Math.min(...ways.map((w) => w.pre + w.add))}.` });
        f.push({ cols, cost, done: true, answer: script(cols, a, b), say: `Ista tri pitanja se postavljaju i za svaki kraći početak, a različitih parova početaka ima samo (${m} + 1) · (${n} + 1) = ${(m + 1) * (n + 1)}. To je tabela iz sledeće scene. Jedan najjeftiniji spisak: ${told(cols, a, b)}. Cena: <b>${cost}</b>.` });
      } else f.push({ cols, cost, done: true, answer: script(cols, a, b), say: `Jedna reč je prazna, pa izbora nema: ${told(cols, a, b)}. Cena: <b>${cost}</b>.` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input;
      if (f.ways) {
        const out = [];
        f.ways.slice(0, f.shown).forEach((w, k) => {
          const x = 24 + k * 244, last = k === f.shown - 1 && f.win == null, s = f.win === k ? "found" : f.win != null ? "idle" : last ? "active" : "seen";
          const show = (c, letters) => (c === null ? "–" : letters[c]), y = 96;
          out.push(label(`t${k}`, x + 92, 64, ["oba slova", "praznina dole", "praznina gore"][k], { anchor: "middle", size: 15 }),
            mark.cell(`px${k}`, x, y, 138, 34, w.x.join("") || "(prazno)", { size: 16, state: "idle" }), mark.cell(`py${k}`, x, y + 38, 138, 34, w.y.join("") || "(prazno)", { size: 16, state: "idle" }),
            mark.cell(`ex${k}`, x + 146, y, 38, 34, show(w.end.i, a), { size: 18, state: w.end.i === null ? "ghost" : s }), mark.cell(`ey${k}`, x + 146, y + 38, 38, 34, show(w.end.j, b), { size: 18, state: w.end.j === null ? "ghost" : s }),
            label(`c${k}`, x + 69, y + 96, `početak: ${w.pre}`, { anchor: "middle" }), label(`d${k}`, x + 165, y + 96, `+${w.add}`, { anchor: "middle" }));
          if (f.win != null) out.push(mark.text(`z${k}`, x + 92, y + 134, `${w.pre} + ${w.add} = ${w.pre + w.add}`, { anchor: "middle", size: 18, cls: f.win === k ? "strong" : "" }));
        });
        return [...out, label("foot", C, 290, "levo: kraći počeci, desno: poslednji stubac", { anchor: "middle" })];
      }
      const o = f.bare ? { signs: false, gaps: false, state: () => "idle" } : f.upto != null ? { signs: false, gaps: false, state: (c, k) => (k < f.upto ? "seen" : k === f.upto ? "compare" : "idle") } : f.done ? { state: (c) => (fee(c, a, b) ? "found" : "seen") } : {};
      return [...align(f.cols, 96, input, o), ...(f.cost == null ? [] : [mark.text("cost", C, 236, `cena: ${f.cost}`, { anchor: "middle", size: 20 }), label("leg", C, 290, LEGEND, { anchor: "middle" })])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Funkcija dobija dva teksta i vraća spisak stubaca. Stubac je par: slovo prve reči i slovo druge. Ako nekog nema, na njegovom mestu je ${code("None")}.</p>
        <table><thead><tr><th>stubac</th><th>izmena</th><th>cena</th></tr></thead><tbody>
        <tr><td><code>(Some('a'), Some('a'))</code></td><td>zadrži</td><td>0</td></tr>
        <tr><td><code>(Some('a'), Some('u'))</code></td><td>zameni</td><td>1</td></tr>
        <tr><td><code>(Some('m'), None)</code></td><td>izbaci</td><td>1</td></tr>
        <tr><td><code>(None, Some('r'))</code></td><td>ubaci</td><td>1</td></tr></tbody></table>
        <p>Spisak je ispravan ako gornja slova, redom i bez praznina, daju prvu reč, a donja drugu. Najkraćih spiskova obično ima više, i svaki je dobar odgovor.</p>`],
      ["Šta je ovde novo", `
        <p>Sam broj je ${concept("rastojanje-izmene", "rastojanje izmene")} i rešen je u zadatku ${P72("zadatak", "72. Edit Distance")}, i to na četiri načina. Broj kaže koliko su tekstovi različiti. Spisak kaže <b>šta</b> je različito, a to je potrebno čim rezultat neko gleda: pregled izmena u dokumentu, upoređivanje dve verzije programa, poravnanje nizova DNK, objašnjenje zašto je predložena baš ta ispravka.</p>
        <p>Razlika zvuči mala, a menja memoriju iz korena. Za broj je dovoljan jedan red tabele, za spisak na prvi pogled treba cela. Ova stranica je o tome kako se ta cena izbegne.</p>`],
      ["Zašto pohlepno ne valja", `
        <p>Kod prve razlike sva tri poteza izgledaju jednako dobro, jer svaki košta 1. Razlika se pokaže tek kasnije: zamena ostavlja ostatke reči na istim mestima, a izbacivanje i ubacivanje ih pomere za jedno. Ako su se reči razišle zbog jednog slova viška, posle zamene se više ništa ne poklapa.</p>
        <p>Od ${code("mračan")} do ${code("računar")} pohlepno traži 7 izmena, a dovoljne su 4. Ni „uzmi potez posle kog se sledeće slovo poklapa“ ne pomaže: uvek postoji duži primer koji se pokvari tek iza mesta do kog se gledalo.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Umesto pitanja „šta uraditi prvo“ postavlja se pitanje „<b>kako izgleda poslednji stubac</b>“. Odgovora ima tri, i svaki ostavlja isti zadatak za kraće početke. Pošto se cene stubaca samo sabiraju, najjeftinija celina se sastoji od najjeftinijeg početka i poslednjeg stupca.</p>
        <p>Ta osobina, da je deo najboljeg rešenja i sam najbolji, jeste uslov za ${concept("dinamicko-programiranje", "dinamičko programiranje")}. Drugi uslov je da se ista pitanja ponavljaju. Koliko se ponavljaju, vidi se u ${P72("gruba_sila", "gruboj sili")}: rekurzija bez pamćenja isti par početaka rešava hiljadama puta.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Slovo nije bajt.</b> Slova č, ć, š, ž i đ u tekstu zauzimaju po dva bajta. Od ${code("čaša")} do ${code("casa")} su dve izmene, a brojanje po bajtovima kaže četiri. Kod spiska je to još gore: izmena jednog bajta preseče slovo i dobije se tekst koji nije ispravan.</li>
        <li><b>Prazna reč.</b> Spisak su tada samo ubacivanja ili samo izbacivanja.</li>
        <li><b>Iste reči.</b> Spisak nije prazan: sadrži samo „zadrži“.</li></ul>`],
    ],
  };

  // ---------- 1. cela tabela ----------
  const full = {
    id: "cela_tabela", tab: "1. Cela tabela", name: "Cela tabela", file: "full_table", title: "Popuni tabelu, pa se vrati istim putem", height: 450,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Svako polje je cena najjeftinijeg poravnanja dva početka. Kad je tabela puna, od poslednjeg polja se ide unazad i svaki put pita: iz kog suseda je ova cena došla?",
    pro: "Najkraći kod, i brža od Hiršberga dok su tekstovi kratki", con: "Memorija raste sa proizvodom dužina",
    why: [["Prednost", "Povratak je samo m + n koraka i lako se dopunjava: druge cene, više spiskova, najbolji deo teksta."], ["Mana", "Čuva svako polje, a za spisak mu na kraju treba samo jedan put kroz tabelu."]],
    frames(input) {
      const { a, b } = input, t = costs(a, b), m = a.length, n = b.length, f = [];
      f.push({ row: 0, col: n, now: [...Array(n + 1).keys()].map((j) => [0, j]), hl: ["for (j, cell) in cost[..width].iter_mut().enumerate() {"], say: `Nulti red: od prazne reči do prvih j slova druge reči vodi j ubacivanja. Tu izbora nema, pa su to polazne vrednosti.` });
      if (m) f.push({ row: 0, col: n, left: true, now: Array.from({ length: m }, (_, i) => [i + 1, 0]), hl: ["row[0] = i as u32;"], say: `Nulta kolona: od prvih i slova do prazne reči vodi i izbacivanja. Program je popunjava usput, na početku svakog reda.` });
      let same = false, differ = false;
      const cellFrame = (i, j) => {
        const d = t[i - 1][j - 1], u = t[i - 1][j], l = t[i][j - 1], v = t[i][j], x = +(a[i - 1] !== b[j - 1]);
        const say = !x && !same ? `${code(a[i - 1])} je naspram istog slova. Stubac sa oba slova je tu besplatan, pa cena ostaje kao u polju gore levo: ${v}. Praznina ne može da prođe jeftinije, jer se susedna polja razlikuju najviše za 1.`
          : x && !differ ? `Početak ${q(a.slice(0, i))} naspram ${q(b.slice(0, j))}. Tri moguća poslednja stupca: oba slova (gore levo, ${d} + ${x}), praznina dole (polje iznad, ${u} + 1), praznina gore (polje levo, ${l} + 1). Najmanje je <b>${v}</b>.`
            : `${code(a[i - 1])} i ${code(b[j - 1])}: ${d} + ${x}, ${u} + 1 ili ${l} + 1. Najmanje je ${v}.`;
        if (x) differ = true; else same = true;
        f.push({ row: i, col: j, left: true, now: [[i, j]], near: [[i - 1, j - 1], [i - 1, j], [i, j - 1]], calc: `min(${d} + ${x}, ${u} + 1, ${l} + 1) = ${v}`, hl: ["let pair = above[j - 1] + u32::from(a[i - 1] != b[j - 1]);", "row[j] = pair.min(above[j] + 1).min(row[j - 1] + 1);"], say });
      };
      // Polje po polje idu samo početak prvog reda i prvo poklapanje; ostatak reda je isti račun.
      let opened = false;
      if (n) for (let i = 1; i <= m; i++) {
        const hits = b.flatMap((c, j) => (c === a[i - 1] ? [j + 1] : [])), show = new Set(i === 1 ? [1, Math.min(2, n)] : []);
        if (hits.length && !same) show.add(hits[0]);
        const detail = [...show].sort((x, y) => x - y);
        detail.forEach((j) => cellFrame(i, j));
        const from = (detail.at(-1) ?? 0) + 1, end = i === m ? ` U poslednjem polju je cena celih reči: <b>${t[m][n]}</b>.` : "";
        if (from > n) { f.at(-1).say += end; continue; }
        const about = hits.length ? `${hits.length === 1 ? `u drugoj reči je na ${hits[0]}. mestu` : `u drugoj reči je na mestima ${hits.join(", ")}`}, i tamo je ukoso besplatno.` : "nema ga u drugoj reči, pa svaki par sa njim košta 1.";
        f.push({ row: i, col: n, left: true, now: Array.from({ length: n - from + 1 }, (_, k) => [i, from + k]), hl: ["for j in 1..width {"], say: `${detail.length ? "Ostatak reda, istim računom." : `${opened ? "" : "Ceo red odjednom, istim računom. "}${i}. slovo, ${code(a[i - 1])}: ${about}`}${end}` });
        if (!detail.length) opened = true;
      }
      const back = walkBack(t, a, b), cols = [], path = [[m, n]];
      let tie = false, kinds = new Set();
      back.forEach((s, k) => {
        cols.push(s.col); path.push(s.to);
        const kind = s.ways[0] === "pair" ? (fee(s.col, a, b) ? "swap" : "keep") : s.ways[0], [i, j] = s.at, more = s.ways.length > 1 && !tie;
        const why = { keep: `slova su ista, i gore levo je takođe ${t[i][j]}`, swap: `gore levo je ${t[i][j] - 1}, za jedan manje`, drop: `iznad je ${t[i][j] - 1}, za jedan manje`, add: `levo je ${t[i][j] - 1}, za jedan manje` }[kind];
        f.push({ row: m, col: n, left: true, path: [...path], cols: [...cols], total: back.length, now: [s.to], near: [s.at], hl: [s.ways[0] === "pair" ? "if both && here == cost[(i - 1) * width + j - 1] + fee {" : s.ways[0] === "drop" ? "} else if i > 0 && here == cost[(i - 1) * width + j] + 1 {" : "script.push((None, Some(b[j])));"],
          say: `${k ? "" : `Broj je poznat, sada se čita <b>odakle je došao</b>. `}Polje sa cenom ${t[i][j]}: ${why}, dakle ${word(s.col, a, b)}.${kinds.has(kind) ? "" : kind === "drop" ? " Korak naviše troši samo slovo prve reči." : kind === "add" ? " Korak ulevo troši samo slovo druge reči." : ""}${more ? ` Ista cena je mogla da dođe i ${s.ways.includes("drop") && s.ways[0] !== "drop" ? "odozgo" : "sleva"}. <b>Izjednačenje</b> rešava redosled pitanja: prvo par, pa izbacivanje, pa ubacivanje. Drugačiji redosled daje drugačiji spisak, ali iste cene.` : ""}` });
        if (more) tie = true;
        kinds.add(kind);
      });
      const right = [...cols].reverse();
      f.push({ row: m, col: n, left: true, path, cols: right, total: back.length, now: [], done: true, answer: script(right, a, b), hl: ["script.reverse();"], say: `Prvi nađen stubac je bio poslednji u rečima, pa je spisak obrnut. <b>Okreće se</b> tek na kraju, odjednom. Rezultat: ${told(right, a, b)}. Cena: ${t[m][n]}. Upamćeno polja: ${(m + 1) * (n + 1)}.` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, t = costs(a, b), P = PITCH(input), now = f.now, near = f.near ?? [], path = f.path ?? [];
      return [...grid(input, (i, j) => {
        const full = i < f.row || (i === f.row && j <= f.col) || (j === 0 && f.left) || has(now, i, j);
        return { text: full ? t[i][j] : "", state: has(now, i, j) ? "active" : f.done && has(path, i, j) ? "found" : has(near, i, j) ? "compare" : has(path, i, j) ? "found" : !full ? "ghost" : f.path ? "dim" : "seen" };
      }, { x0: LEFT(input), pw: P, ph: P }),
      ...(f.calc ? [mark.text("calc", C, 340, f.calc, { anchor: "middle", size: 17 })] : []),
      ...(f.cols ? [...align(f.cols, 344, input, { total: f.total, state: f.done ? (c) => (fee(c, a, b) ? "found" : "seen") : undefined }), label("dir", C, 444, f.done ? LEGEND : "spisak po redu nalaženja, od kraja reči", { anchor: "middle" })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Polje u redu i i koloni j čuva cenu najjeftinijeg poravnanja prvih i slova prve reči i prvih j slova druge. Dobija se iz tri susedna polja, po jedno za svaki mogući poslednji stubac:</p>
        <pre>ukoso     oba slova        +0 ako su ista, inače +1
odozgo    praznina dole    +1   (izbaci slovo prve)
sleva     praznina gore    +1   (ubaci slovo druge)</pre>
        <p>Popunjavanje je isto kao u zadatku ${P72("jedan_red", "72, rešenje „Jedan red“")}. Razlika je u tome što se ovde <b>nijedan red ne baca</b>.</p>`],
      ["Zašto jedan red ovde nije dovoljan", `
        <p>Za popunjavanje sledećeg reda treba samo prethodni, pa je primamljivo da se ostali obrišu. Broj u poslednjem polju bi i dalje bio tačan. Ali povratak kreće od kraja: u poslednjem redu se zna da je cena došla iz prethodnog, a da bi se odatle nastavilo, treba red iznad njega, pa onaj iznad, sve do nultog.</p>
        <p>Koja će polja biti na putu ne zna se dok se tabela ne završi. Zato se ne može unapred pamtiti samo deo koji će trebati. Bar ne na ovaj način; sledeća scena pokazuje zaobilaznicu.</p>`],
      ["Zašto je povratak tačan", `
        <p>Svako polje je dobijeno kao najmanji od tri zbira, pa bar jedan sused tačno objašnjava njegovu cenu. Korak ka takvom susedu smanji cenu baš za onoliko koliko košta nađeni stubac. Na početku je cena nula, pa zbir cena svih stubaca mora da bude cena iz poslednjeg polja. Spisak je zato najjeftiniji, a ne samo ispravan.</p>
        <p>Put do polja (0, 0) je jedno ${concept("kretanje-po-mrezi", "kretanje po mreži")}: svaki korak smanji i, j ili oba, pa ih nema više od m + n.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled pri izjednačenju.</b> Često dva suseda objašnjavaju istu cenu. Svejedno je koji se uzme, ali program mora <b>uvek da bira isto</b>. Test koji poredi spisak sa unapred napisanim zato lako pukne posle bezazlene izmene; bolje je da primeni spisak i proveri cenu.</li>
        <li><b>Obrnut spisak.</b> Stupci se nalaze od kraja. Bez ${code("reverse")} su izmene tačne, a redosled pogrešan. Ubacivanje na početak vektora umesto okretanja bi svaki put pomeralo sve ostale.</li>
        <li><b>Ivice.</b> Kad i padne na nulu, preostala slova druge reči još treba ubaciti. Petlja zato traje dok je <b>bilo koji</b> od dva brojača veći od nule.</li>
        <li><b>Poređenje bez doplate.</b> Nije dovoljno proveriti da su slova različita; mora da se proveri da cena stvarno dolazi ukoso.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme O(m · n)</b>: svako polje jednom, pa povratak od najviše m + n koraka, koji se ne oseti.</p>
        <p><b>Memorija O(m · n).</b> Sa četiri bajta po polju, dva teksta od 1.000 slova traže 4 MB, od 10.000 slova 400 MB, a od 100.000 slova 40 GB. Deset puta duži tekstovi traže sto puta više, pa program najpre ostane bez memorije, a ne bez vremena.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je jedan ${code("Vec")}, a ne vektor vektora: jedno zauzimanje memorije, i redovi stoje jedan iza drugog.</li>
        <li>${concept("split-at-mut", "split_at_mut")} deli tabelu na gotove redove i ostatak, pa se prethodni red čita dok se tekući menja, bez kopiranja.</li>
        <li>Tekst se prvo prebaci u ${code("Vec&lt;char&gt;")}. ${code("String")} ne dozvoljava pristup i-tom slovu, jer slova nemaju jednaku dužinu u bajtovima.</li></ul>`],
    ],
  };

  // ---------- 2. Hiršberg ----------
  const X0 = 66, PW = 42, PH = 27, TOP = 40, SIDE = 478;
  const hirschberg = {
    id: "hirsberg", tab: "2. Hiršberg", name: "Hiršberg", file: "hirschberg", best: true, title: "Nađi gde put prelazi sredinu, pa podeli", height: 482,
    time: "O(m · n)", space: "O(m + n)",
    lead: "Dva reda su dovoljna da se sazna <b>jedno polje</b> najjeftinijeg puta: ono u srednjem redu. Ono deli zadatak na dva manja, nezavisna, i svaki se rešava isto tako.",
    pro: "Isti spisak uz memoriju srazmernu ulazu", con: "Računa oko dvostruko više polja od cele tabele",
    why: [["Zašto je izabrano", "Jedino čija memorija raste sa zbirom dužina, a ne sa proizvodom, i to za bilo kakve tekstove."], ["Kada ne", "Za kratke tekstove je cela tabela brža i prostija, a za skoro iste je traka daleko brža."]],
    frames(input) {
      const { a, b } = input, m = a.length, n = b.length, f = [], cols = [], known = [];
      const total = [];
      let done = 0, level = 0, leafs = 0;
      const snap = (o) => f.push({ cols: [...cols], known: [...known], done, ...o });
      /** Iste podele kao u Rustu; cells[i][j] je cena unutar dela, gore od njegovog početka, dole od njegovog kraja. */
      const halves = (i0, i1, j0, j1) => {
        const mid = i0 + Math.floor((i1 - i0) / 2), y = b.slice(j0, j1), down = costs(a.slice(i0, mid), y), up = costs(a.slice(mid, i1).reverse(), [...y].reverse());
        const d = down.at(-1), u = [...up.at(-1)].reverse(), sum = d.map((v, k) => v + u[k]), cut = j0 + sum.indexOf(Math.min(...sum));
        return { mid, down, up, d, u, sum, cut };
      };
      const walk = (i0, i1, j0, j1) => {
        const rect = [i0, i1, j0, j1], x = a.slice(i0, i1), y = b.slice(j0, j1);
        if (!y.length) {
          for (let i = i0; i < i1; i++) cols.push({ i, j: null });
          return snap({ rect, leaf: true, fresh: x.length, hl: ["script.extend(a.iter().map(|&x| (Some(x), None)));"], say: `Za ${q(x)} nije ostalo nijedno slovo druge reči, pa se samo izbacuje: ${told(cols.slice(-x.length), a, b)}.` });
        }
        if (x.length <= 1) {
          const hit = y.indexOf(x[0]), place = Math.max(0, hit);
          y.forEach((_, k) => cols.push({ i: x.length && k === place ? i0 : null, j: j0 + k }));
          const mine = cols.slice(-y.length);
          leafs++;
          return snap({ rect, leaf: true, fresh: y.length, hl: ["script.push((if j == place { x } else { None }, Some(y)));"], say: !x.length ? `Prva reč je prazna, pa se sva slova ubacuju.` : `${leafs === 1 ? "Ostalo je jedno slovo prve reči, pa tabela nije potrebna. " : ""}${q(x)} u ${q(y)}: ${mine.map((c) => word(c, a, b)).join(", ")}.${leafs === 1 ? " Pošto se levi deo uvek rešava prvi, spisak nastaje odmah u pravom redosledu." : ""}` });
        }
        const h = halves(i0, i1, j0, j1), w = j1 - j0, gone = (i1 - i0) * w, least = Math.min(...h.sum), first = level++ === 0;
        const top = a.slice(i0, h.mid), bottom = a.slice(h.mid, i1), base = { rect, ...h };
        total.push(gone);
        if (first) {
          done += (h.mid - i0) * w;
          snap({ ...base, phase: 1, hl: ["let down = last_row(top.iter(), b.iter());"], say: `Gornja polovina prve reči, ${q(top)}. Računa se obično, red po red, a pamti se samo poslednji red. U njemu je <b>gore[j]</b>: cena od ${q(top)} do prvih j slova druge reči.` });
          done += (i1 - h.mid) * w;
          snap({ ...base, phase: 2, hl: ["let up = last_row(bottom.iter().rev(), b.iter().rev());"], say: `Donja polovina, ${q(bottom)}, računa se <b>otpozadi</b>, od donjeg desnog ugla naviše. Poslednji dobijeni red je <b>dole[j]</b>: cena od ${q(bottom)} do svih slova iza j-tog. Dva polureda se tako sretnu u istom, srednjem redu.` });
          snap({ ...base, phase: 3, hl: [".min_by_key(|&j| down[j] + up[b.len() - j])"], say: `Put silazi red po red, pa srednji red <b>mora negde da pređe</b>. Ako ga pređe u koloni j, levi deo puta košta bar gore[j], a desni bar dole[j]. Zbir je cena najboljeg puta baš kroz to polje. Najmanji je <b>${least}</b>, u koloni ${h.cut - j0}${h.sum.filter((v) => v === least).length > 1 ? " (prvoj od više jednakih)" : ""}: tuda prolazi jedan najjeftiniji put.` });
          known.push([h.mid, h.cut]);
          const left = (h.mid - i0) * (h.cut - j0) + (i1 - h.mid) * (j1 - h.cut);
          snap({ ...base, phase: 4, hl: ["let (left, right) = b.split_at(cut);"], say: `Brojevi se brišu, pamti se samo mesto preseka. Ostaju dva nezavisna zadatka: od ${q(top)} do ${h.cut > j0 ? q(b.slice(j0, h.cut)) : "prazne reči"}, i od ${q(bottom)} do ${h.cut < j1 ? q(b.slice(h.cut, j1)) : "prazne reči"}. Put ne može u druga dva ugla, jer nikad ne ide nazad. Zato od ${fields(gone)} ostaje otprilike <b>pola</b>: ${left}.` });
        } else {
          done += gone;
          known.push([h.mid, h.cut]);
          snap({ ...base, phase: 3, hl: ["let cut = crossing(top, bottom, b);"], say: `Isto za deo od ${q(x)} do ${q(y)}: ${code(`gore + dole`)} je najmanje u koloni ${h.cut - j0} ovog dela, i iznosi ${least}. ${h.cut === j0 ? `Zato sva slova pripadaju donjem delu, ${q(bottom)}.` : h.cut === j1 ? `Zato sva slova pripadaju gornjem delu, ${q(top)}.` : `${q(top)} dobija ${q(b.slice(j0, h.cut))}, a ${q(bottom)} dobija ${q(b.slice(h.cut, j1))}.`}` });
        }
        walk(i0, h.mid, j0, h.cut);
        walk(h.mid, i1, h.cut, j1);
      };
      snap({ rect: [0, m, 0, n], start: true, hl: ["let mut script = Vec::with_capacity(a.len() + b.len());"], say: `Najjeftiniji put ide od gornjeg levog do donjeg desnog ugla ove tabele. Tabela se <b>neće pamtiti</b>: pitanje je samo kroz koje polje put prolazi u srednjem redu.` });
      walk(0, m, 0, n);
      const cost = price(cols, a, b);
      snap({ rect: [0, m, 0, n], path: pathOf(cols), finish: true, answer: script(cols, a, b), hl: ["solve(&a, &b, &mut script);"], say: `Svi delovi su spojeni: ${told(cols, a, b)}. Cena: <b>${cost}</b>.${total.length ? ` Izračunato polja: ${done}, a u celoj tabeli bi ih bilo ${m * n}. Zauzvrat, u memoriji nikad nije bilo više od dva reda.` : " Za ovako kratke reči nijedna tabela nije ni bila potrebna."}` });
      const size = cols.length;
      f.forEach((x) => { x.total = size; });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, m = a.length, n = b.length, [i0, i1, j0, j1] = f.rect, ph = f.phase, out = [];
      out.push(...grid(input, (i, j) => {
        if (f.finish) return has(f.path, i, j) ? { text: "•", state: "found" } : { state: "ghost" };
        const inside = i >= i0 && i <= i1 && j >= j0 && j <= j1, cross = has(f.known, i, j);
        if (cross && !(ph === 3 && i === f.mid)) return { text: "•", state: "found" };
        if (!inside) return { state: "ghost" };
        if (f.start || f.leaf) return { state: f.leaf ? "active" : i === Math.floor(m / 2) && m > 1 ? "compare" : "idle" };
        if (ph === 4) return { state: i <= f.mid && j <= f.cut ? "active" : i >= f.mid && j >= f.cut ? "compare" : "ghost" };
        if (i === f.mid) return { text: ph === 3 ? f.sum[j - j0] : f.d[j - j0], state: ph === 3 ? (j === f.cut ? "found" : "compare") : "active" };
        if (i < f.mid) return { text: f.down[i - i0][j - j0], state: ph === 1 ? "seen" : "dim" };
        return ph > 1 ? { text: f.up[i1 - i][j1 - j], state: ph === 2 ? "seen" : "dim" } : { state: "idle" };
      }, { x0: X0, top: TOP, pw: PW, ph: PH }));
      const row = (key, y, name, vals, state) => {
        out.push(label(`l${key}`, X0 - 8, y + 17, name, { anchor: "end" }));
        vals.forEach((v, k) => out.push(mark.cell(`${key}${k + j0}`, X0 + (k + j0) * PW, y, PW - 4, PH - 3, v, { size: 14, state: state(k + j0) })));
      };
      const y = 290;
      if (ph >= 1 && ph <= 3) row("d", y, "gore", f.d, () => (ph === 1 ? "active" : "seen"));
      if (ph === 2 || ph === 3) row("u", y + 28, "dole", f.u, () => (ph === 2 ? "active" : "seen"));
      if (ph === 3) row("z", y + 56, "zbir", f.sum, (j) => (j === f.cut ? "found" : "compare"));
      const held = ph >= 1 && ph <= 3 ? `${ph === 1 ? 1 : 2} × ${j1 - j0 + 1}` : "0";
      out.push(label("c1", SIDE, 62, `izračunato polja: ${f.done}`), label("c2", SIDE, 88, `cela tabela: ${m * n}`), label("c3", SIDE, 114, `brojeva u memoriji: ${held}`));
      if (f.phase) out.push(label("c4", SIDE, 158, "brojevi u srednjem redu:", {}), label("c5", SIDE, 180, ph === 3 ? "zbir gore + dole" : ph === 4 ? "obrisani" : "gore[j]"));
      if (f.cols.length) out.push(...align(f.cols, 384, input, { total: f.total, state: (c, k) => (f.finish ? (fee(c, a, b) ? "found" : "seen") : f.leaf && k >= f.cols.length - f.fresh ? "active" : undefined) }));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Dva reda ne mogu da zapamte ceo put. Mogu da odgovore na manje pitanje: <b>kroz koje polje srednjeg reda prolazi</b>? Kad se to zna, levo gore i desno dole ostaju dva ista, manja zadatka. To je ${concept("podeli-pa-vladaj", "podeli pa vladaj")} nad tabelom koja nikad cela ne postoji. Postupak je objavio Den Hiršberg 1975. godine, za srodno pitanje najdužeg zajedničkog podniza.</p>`],
      ["Zašto dva polureda daju presek", `
        <p>Prva reč se preseče na pola. U svakom spisku izmena postoji trenutak kad je gornja polovina potrošena, a donja još nije načeta. Do tada je napravljeno nekih prvih j slova druge reči. Ne zna se koliko, ali <b>neko j postoji</b>.</p>
        <ul><li><b>Nijedan spisak nije jeftiniji od najmanjeg zbira.</b> Deo pre tog trenutka pravi prvih j slova od gornje polovine, pa košta bar gore[j]. Deo posle košta bar dole[j].</li>
        <li><b>Najmanji zbir se može postići.</b> Najbolji spisak za gornji deo i najbolji za donji, jedan iza drugog, čine ispravan spisak za cele reči.</li></ul>
        <p>Zato je najmanji zbir jednak ceni celog zadatka, a kolona u kojoj se postiže je mesto preseka. Uporedi u animaciji: najmanji broj u redu „zbir“ je isti kao poslednje polje cele tabele.</p>`],
      ["Zašto donja polovina ide otpozadi", `
        <p>Treba cena od donje polovine do <b>svakog mogućeg kraja</b> druge reči. Običan račun sleva daje cenu do svakog mogućeg početka. Ako se obe reči pročitaju otpozadi, kraj postane početak, a cena ostaje ista: isto poravnanje se samo gleda u ogledalu. Jednim prolazom se dobiju svi krajevi odjednom.</p>
        <p>Bez toga bi se za svako j donja polovina računala iznova, i vreme bi poraslo za još jedan množilac n.</p>`],
      ["Zašto posao samo udvostruči", `
        <p>Prvi nivo izračuna svih m · n polja. Dva dela koja ostaju imaju po pola visine, a širine im se saberu tačno u n, pa zajedno imaju m · n / 2 polja, <b>gde god presek pao</b> (za neparno m neznatno više). Sledeći nivo opet upola manje:</p>
        <pre>m·n · (1 + 1/2 + 1/4 + ...) ≈ 2 · m·n</pre>
        <p>Otuda oko dvostruko više polja od cele tabele. Kod dužih tekstova je razlika u vremenu manja od toga: dva reda stanu u brzu memoriju procesora, a velika tabela ne.</p>`],
      ["Složenost", `
        <p><b>Vreme O(m · n).</b></p>
        <p><b>Memorija O(m + n)</b>: slova, dva reda i sam spisak. Na dubini rekurzije se ne čuvaju redovi, nego samo isečci; dubina je log₂ m, za 10.000 slova četrnaest poziva.</p>`],
      ["Zamke", `
        <ul><li><b>Obrnut red.</b> Vektor ${code("up")} je indeksiran brojem slova <b>od kraja</b>. Uz ${code("down[j]")} zato ide ${code("up[n - j]")}, a ne ${code("up[j]")}. Sa pogrešnim indeksom program radi i vraća ispravan, ali preskup spisak.</li>
        <li><b>Redovi moraju da se oslobode pre rekurzije.</b> Ovde žive u funkciji ${code("crossing")}, pa nestanu kad ona vrati broj. Da žive u ${code("solve")}, na svakom nivou bi ostajao po jedan par.</li>
        <li><b>Osnovni slučaj.</b> Deli se prva reč, pa ona mora da ima bar dva slova. Sa jednim bi gornja polovina bila prazna, donja ista kao cela, i rekurzija se ne bi završila.</li>
        <li><b>Jedno slovo naspram više njih.</b> Ako u drugom delu postoji isto slovo, mora da se upari baš sa njim. Inače se plati zamena koja nije potrebna.</li>
        <li><b>Drugi spisak nego kod cele tabele.</b> Pri izjednačenju presek ume da padne na drugi najjeftiniji put. Cena je ista.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("last_row")} prima iteratore, pa isti kod radi i napred i otpozadi: ${concept("rev", "rev")} ne pravi okrenutu kopiju teksta.</li>
        <li>Rekurzija dobija ${concept("isecak", "isečke")}, a ${concept("split-at", "split_at")} ih deli bez kopiranja.</li>
        <li>${code("min_by_key")} kod jednakih vraća prvi, pa je rezultat uvek isti.</li></ul>`],
    ],
  };

  // ---------- 3. traka ----------
  /** Jedan pokušaj: cene samo unutar trake; van nje je null. */
  function strip(a, b, extra) {
    const m = a.length, n = b.length, below = Math.max(0, m - n) + extra, beyond = Math.max(0, n - m) + extra, t = [];
    for (let i = 0; i <= m; i++) t.push(Array.from({ length: n + 1 }, () => null));
    for (let i = 0; i <= m; i++) for (let j = Math.max(0, i - below); j <= Math.min(n, i + beyond); j++) {
      const near = [];
      if (i && j && t[i - 1][j - 1] !== null) near.push(t[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i && t[i - 1][j] !== null) near.push(t[i - 1][j] + 1);
      if (j && t[i][j - 1] !== null) near.push(t[i][j - 1] + 1);
      t[i][j] = near.length ? Math.min(...near) : 0;
    }
    const all = extra >= Math.min(m, n), limit = Math.abs(m - n) + 2 * extra + 1;
    // Najjeftiniji put koji izađe iz trake: udesno preko ivice, ukoso, pa dole.
    const out = [];
    if (!all) { let i = 0, j = 0; out.push([0, 0]); while (j < beyond + 1) out.push([0, ++j]); while (j < n) out.push([++i, ++j]); while (i < m) out.push([++i, j]); }
    return { t, below, beyond, extra, all, limit, out, total: t[m][n], count: t.flat().filter((v) => v !== null).length };
  }
  const band = {
    id: "traka", tab: "3. Traka", name: "Traka oko dijagonale", file: "band", title: "Računaj samo blizu dijagonale, i dokaži da je dovoljno", height: 450,
    time: "O(n · d)", space: "O(n · d)",
    lead: "Svaki korak u stranu od dijagonale je ubacivanje ili izbacivanje, dakle košta. Jeftin put zato ne može da ode daleko. Računa se uska traka, a ako cena ispadne prevelika da bi to bio dokaz, traka se proširi.",
    pro: "Daleko najbrža kad su tekstovi slični; d je broj izmena", con: "Za duže različite tekstove je najsporija, i traži više memorije od cele tabele",
    why: [["Prednost", "Posao zavisi od toga koliko se tekstovi razlikuju, a ne samo od toga koliko su dugački."], ["Mana", "Kad su različiti, traka naraste preko cele tabele, i to posle nekoliko propalih pokušaja."]],
    frames(input) {
      const { a, b } = input, m = a.length, n = b.length, f = [], tries = [];
      for (let extra = 0; ; extra = Math.min(2 * extra + 1, Math.min(m, n))) { const s = strip(a, b, extra); tries.push(s); if (s.all || s.total <= s.limit) break; }
      tries.forEach((s, k) => {
        const last = k === tries.length - 1, snap = (o) => f.push({ ...s, ...o }), span = `od ${s.below ? "−" + s.below : 0} do ${s.beyond}`;
        snap({ upto: -1, hl: k ? ["extra = (2 * extra + 1).min(widest);"] : ["let below = m.saturating_sub(n) + extra;", "let beyond = n.saturating_sub(m) + extra;"], say: k
          ? `Proširenje: ${s.extra} ${plural(s.extra, "dodatna dijagonala", "dodatne dijagonale", "dodatnih dijagonala")} sa svake strane, dakle dijagonale ${span}. Računa se sve iznova, ali pošto se proširenje svaki put otprilike udvostruči, raniji pokušaji zajedno ne koštaju mnogo.`
          : `Dijagonala polja je j − i: koliko je slova više napravljeno nego potrošeno. Put kreće sa 0 i završava na ${n - m < 0 ? "−" + (m - n) : n - m}, jer je tolika razlika dužina. Najuža traka su dijagonale ${span}.` });
        if (s.out.length) snap({ upto: -1, escape: true, hl: ["let limit = m.abs_diff(n) + 2 * extra + 1;"], say: `${k ? "Ponovo: koliko" : "Da li se sme gledati samo traka? Koliko"} bar košta put koji <b>izađe</b> iz nje? ${k ? "" : "Mora da pređe preko ivice i posle da se vrati do poslednjeg polja, a svaki korak u stranu košta 1, čak i ako su svi kosi koraci besplatni. "}Ovde to je najmanje ${s.limit + 1}. Ako cena unutar trake bude najviše ${s.limit}, ništa van nje nije bolje.` });
        if (last) for (const i of [...new Set([1, 2, m])].filter((x) => x && x <= m)) snap({ upto: i, now: i, hl: ["let pair = above[c] + u32::from(a[i - 1] != b[j - 1]);", "pair.min(above[c + 1] + 1).min(left + 1)"], say: i === 1 ? `Pravilo je isto kao kod cele tabele. Polja van trake važe kao beskonačno skupa, pa ih nijedan najmanji zbir ne izabere.` : i === 2 ? `Na desnoj ivici trake nedostaje sused iznad, a na levoj sused levo. Takvo polje bira između preostalih, pa cena unutar trake može da ispadne veća od prave. Zato je granica potrebna.` : `Ostali redovi idu isto. Traka se u svakom redu pomeri za jedno mesto udesno, a širina joj ostaje ista.` });
        if (!last) snap({ upto: m, verdict: true, hl: ["if total as usize > limit && extra < m.min(n) {"], say: `Traka je dala cenu ${s.total}, a granica je ${s.limit}. Možda je to najbolje, a možda van trake ima jeftinije; <b>ne zna se</b>. Pokušaj se odbacuje.` });
      });
      const s = tries.at(-1), cols = best(a, b), wide = s.count;
      f.push({ ...s, upto: m, verdict: true, ok: true, hl: ["let total = cost[m * width + n + below - m];"], say: s.all ? `Cena je ${s.total}. Traka sada pokriva celu tabelu, pa dokaz nije ni potreban.` : `Cena je <b>${s.total}</b>, a granica ${s.limit}. Svaki put van trake košta bar ${s.limit + 1}, pa je ovo dokazano najmanje.` });
      const sum = tries.reduce((x, y) => x + y.count, 0), all = (m + 1) * (n + 1);
      f.push({ ...s, upto: m, ok: true, path: pathOf(cols), cols, answer: script(cols, a, b), hl: ["script.reverse();"], say: `Povratak je isti kao kod cele tabele: ${told(cols, a, b)}. Izračunato polja${tries.length > 1 ? " u poslednjem pokušaju" : ""}: ${wide} od ${all}${tries.length > 1 ? `, a u svim pokušajima zajedno ${sum}. ${sum >= all ? "Kad su reči ovako kratke i različite, traka ne donosi uštedu; primer „Jedna greška“ pokazuje kada se isplati." : ""}` : "."}` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, m = a.length, n = b.length, P = PITCH(input), x0 = LEFT(input);
      return [...grid(input, (i, j) => {
        const inside = f.t[i][j] !== null, full = inside && i <= f.upto, end = i === m && j === n;
        if (f.escape && has(f.out, i, j)) return { text: inside ? "" : "!", state: "compare" };
        if (!inside) return { state: "ghost" };
        return { text: full ? f.t[i][j] : "", state: f.path ? (has(f.path, i, j) ? "found" : "dim") : f.verdict && end ? (f.ok ? "found" : "compare") : i === f.now ? "active" : full ? "seen" : "idle" };
      }, { x0, pw: P, ph: P }),
      label("g1", 20, 60, `dodatno: ${f.extra}`), label("g2", 20, 84, f.all ? "granica: nema" : `granica: ${f.limit}`), ...(f.verdict || f.path ? [label("g3", 20, 108, `cena: ${f.total}`)] : []),
      ...(f.cols ? [...align(f.cols, 344, input, { state: (c) => (fee(c, a, b) ? "found" : "seen") }), label("dir", C, 444, LEGEND, { anchor: "middle" })]
        : [label("dir", C, 350, f.escape ? "primer puta koji izlazi iz trake i vraća se" : "prazna polja isprekidane ivice su van trake", { anchor: "middle" })])];
    },
    article: [
      ["Ideja", `
        <p>Kosi korak ne menja dijagonalu, a korak udesno ili nadole je pomeri za jednu i košta 1. Put sa malo izmena zato mora da ostane blizu prave linije. Kad su tekstovi skoro isti, najveći deo tabele su polja kroz koja jeftin put ne može da prođe. Ovu granicu je iskoristio Esko Ukonen 1985. godine.</p>`],
      ["Zašto je granica tačna", `
        <p>Neka je razlika dužina δ, a traka ima još p dijagonala sa svake strane. Put koji izađe iz trake mora da ode bar p + 1 dijagonalu dalje nego što treba, i da se odatle vrati. To je p + 1 korak viška u jednom smeru i p + 1 u drugom, a pored toga δ koraka mora da napravi svaki put:</p>
        <pre>cena van trake  ≥  δ + 2 · (p + 1)
granica         =  δ + 2 · p + 1</pre>
        <p>Ako je cena unutar trake do granice, dokazano je najmanja. Ako nije, rezultat se <b>ne sme</b> vratiti, iako je možda tačan.</p>`],
      ["Zašto udvostručavanje", `
        <p>Broj izmena se ne zna unapred, pa se traka pogađa. Širenje za po jednu dijagonalu bi ponavljalo skoro isti posao d puta. Ako se širina svaki put otprilike udvostruči, svi raniji pokušaji zajedno koštaju koliko i poslednji, a poslednja traka nije više od oko dvostruko šira nego što mora. Isti račun stoji iza ${concept("udvostrucavanje", "udvostručavanja")} vektora.</p>`],
      ["Složenost", `
        <p><b>Vreme i memorija O(n · d)</b>, gde je d broj izmena, a n dužina dužeg teksta. Za 10.000 slova i 200 izmena traka ima najviše nekoliko stotina dijagonala umesto 10.000 kolona.</p>
        <p><b>Najgori slučaj</b> je d blizu n. Tada je to O(n²) sa većim stalnim faktorom: više pokušaja, i traka koja je šira od tabele, jer joj uglovi vire napolje.</p>`],
      ["Zamke", `
        <ul><li><b>Cena iz trake nije uvek tačna.</b> Najčešća greška je da se širina zada unapred („20 će biti dovoljno“) i da se rezultat ne proveri. Program tada ponekad vrati preskup spisak, bez ikakvog znaka.</li>
        <li><b>Razlika dužina mora u traku.</b> Simetrična traka oko nulte dijagonale ne sadrži ni poslednje polje kad se dužine razlikuju više od njene širine.</li>
        <li><b>Pomereni redovi.</b> Red pamti samo traku, pa isto mesto u dva susedna reda nije ista kolona: gore levo je na mestu c, a iznad na c + 1.</li>
        <li><b>Premešten deo teksta.</b> Pasus prebačen sa početka na kraj je za čitaoca jedna izmena, a ovde su to izbacivanje i ubacivanje cele njegove dužine. Traka mora da bude bar toliko široka.</li></ul>`],
      ["Traka ili talasi", `
        <p>U zadatku 72 istu osobinu koriste ${P72("dijagonale", "talasi po dijagonalama")}: umesto cene polja pamte dokle se najdalje stiže sa 0, 1, 2... izmena. Za sam broj su štedljiviji. Za spisak bi i oni morali da zapamte sve talase. Traka je izabrana jer je pravilo isto kao kod cele tabele, pa se vidi samo jedna nova ideja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("FAR")} je polovina najvećeg broja, jer se na njega dodaje 1. Sa ${code("u32::MAX")} bi se broj prelio.</li>
        <li>Svaki red ima jedno mesto više, u koje se nikad ne upisuje. Ono služi kao ograda, pa za poslednje polje trake ne treba poseban uslov.</li>
        <li>${code("within")} vraća ${code("Option")}: ${code("None")} znači „ovom trakom nije dokazano“, a ne „spisak ne postoji“.</li>
        <li>${code("j + below - i")} se piše tim redom. Sa ${code("j - i")} bi broj bez znaka pao ispod nule i program bi stao.</li></ul>`],
    ],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "dužina teksta",
    layouts: [["razlicite", "različiti tekstovi"], ["slicne", "jedna izmena na 50 slova"], ["pomerene", "desetina prebačena na kraj"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta. Nanosekunde važe za ovaj računar; bitni su odnosi. Memorija je najveće zauzeće tokom jednog poziva, izbrojano u alokatoru: slova, redovi ili tabela, i spisak izmena, bez ulaznog teksta.",
    verdictTitle: "Izabrano: Hiršberg",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), us = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e3 ? `${r(x / 1e3)} µs` : `${r(x)} ns`), kb = (x) => (x >= 1e6 ? `${r(x / 1e6)} MB` : x >= 1e3 ? `${r(x / 1e3)} KB` : `${r(x)} B`);
      const N = 10000, d = at(bench.razlicite, N), s = at(bench.slicne, N), p = at(bench.pomerene, N), k = at(bench.razlicite, 100), k1 = at(bench.razlicite, 1000), names = ["full_table", "hirschberg", "band"];
      const line = (t, x) => `<tr><td>${t}</td><td>${num(x.edits)}</td>${names.map((w) => `<td>${us(x[w])}, ${kb(x[`${w}_mem`])}</td>`).join("")}</tr>`;
      const versus = (x, y) => { const v = x / y; return v >= 1.05 ? `${r(v)} puta sporiji` : v <= 0.95 ? `${r(1 / v)} puta brži` : "jednako brz"; };
      return `<p>Dva teksta od po 10.000 slova, vreme i najveće zauzeće memorije:</p>
        <table><thead><tr><th>tekstovi</th><th>izmena</th><th>cela tabela</th><th>Hiršberg</th><th>traka</th></tr></thead><tbody>
        ${line("različiti", d)}${line("jedna izmena na 50 slova", s)}${line("desetina prebačena na kraj", p)}</tbody></table>
        <p>Odluku donosi memorija. U najgorem slučaju su sva tri rešenja O(m · n) po vremenu, a samo Hiršberg ima memoriju O(m + n). Na različitim tekstovima od 10.000 slova zauzme <b>${r(d.full_table_mem / d.hirschberg_mem)} puta manje</b> od cele tabele, a prema njoj je ${versus(d.hirschberg, d.full_table)}. Dvostruko više polja se ne vidi u celosti, jer tabela te veličine ne staje u brzu memoriju procesora, a dva reda staju. (To je verovatno objašnjenje; pogoci u brzoj memoriji nisu mereni.)</p>
        <ul><li><b>Gde gubi od cele tabele:</b> najviše na kraćim tekstovima. Za 100 slova je ${versus(k.hirschberg, k.full_table)}, za 1.000 ${versus(k1.hirschberg, k1.full_table)}, a tabela tada zauzima ${kb(k.full_table_mem)}, odnosno ${kb(k1.full_table_mem)}. Na sličnim tekstovima to važi i za 10.000 slova: ${us(s.hirschberg)} prema ${us(s.full_table)}. Dok memorija smeta manje od komplikovanijeg koda, uzmi celu tabelu.</li>
        <li><b>Gde gubi od trake:</b> na sličnim tekstovima, i to mnogo: ${us(s.hirschberg)} prema ${us(s.band)}, dakle ${r(s.hirschberg / s.band)} puta. Traka tada zauzme ${kb(s.band_mem)}, što je i dalje ${r(s.band_mem / s.hirschberg_mem)} puta više.</li>
        <li><b>Zašto nije izabrana traka:</b> na različitim tekstovima je ${r(d.band / d.hirschberg)} puta sporija i zauzme ${kb(d.band_mem)}. Uzmi je kad unapred znaš da su tekstovi slični, na primer dve verzije istog dokumenta.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Na različitim tekstovima su sve tri linije skoro uporedne: deset puta duži tekst, oko sto puta više vremena. Prebaci na slične, i samo se linija trake spusti. Tu ni broj izmena nije stalan, nego raste sa dužinom, pa i njena linija ostaje strma. Treći raspored pokazuje da nije dovoljno da tekstovi „liče“: jedan prebačen komad raširi traku za svoju dužinu.</p>
        <p>Memorija se ne vidi na grafikonu, ali stoji u zaključku. Kod cele tabele je svako deset puta duži tekst sto puta veći zahtev, a kod Hiršberga deset puta.</p>`],
      ["Šta je koje rešenje promenilo", `
        <table><thead><tr><th></th><th>izračuna polja</th><th>pamti</th><th>presudno zapažanje</th></tr></thead><tbody>
        <tr><td>cela tabela</td><td>m · n</td><td>sva</td><td>poslednji stubac ima tri oblika</td></tr>
        <tr><td>Hiršberg</td><td>oko 2 · m · n</td><td>dva reda</td><td>put negde prelazi srednji red</td></tr>
        <tr><td>traka</td><td>oko n · d</td><td>poslednju traku</td><td>skretanje sa dijagonale košta</td></tr></tbody></table>
        <p>Hiršberg i traka se mogu i spojiti: prvi štedi memoriju, druga vreme, i ne smetaju jedno drugom.</p>`],
      ["Kada uzeti koje", `
        <table><thead><tr><th>situacija</th><th>izbor</th></tr></thead><tbody>
        <tr><td>treba samo broj, ili „da li je razlika najviše 2“</td><td>${P72("poredjenje", "zadatak 72")}, bez spiska</td></tr>
        <tr><td>reči, naslovi, kratke rečenice</td><td>cela tabela</td></tr>
        <tr><td>dugi tekstovi, nepoznato koliko slični</td><td>Hiršberg</td></tr>
        <tr><td>dve verzije istog teksta</td><td>traka</td></tr>
        <tr><td>dve verzije fajla sa programom</td><td>gotov diff, koji poredi redove, a ne slova</td></tr></tbody></table>
        <p>Za ispravljanje grešaka u kucanju i slične nazive praktičan oblik je u kartici ${code("slican-tekst")}. Nju u drugim projektima nalazi ${code("node scripts/nadji.mjs greška u kucanju")}.</p>`],
      ["Kad izmene ne koštaju isto", `
        <p>Cena 1 za svaku izmenu je dogovor, a ne pravilo. Kod grešaka u kucanju zamena slova a i s treba da bude jeftinija od zamene a i p, jer su susedni tasteri. Pravilo o poslednjem stupcu se ne menja, samo umesto jedinice stoji stvarna cena. Cela tabela i Hiršberg zato rade i dalje, uz izmenu tri broja; kod Hiršberga i osnovni slučaj sa jednim slovom mora da računa po istim cenama.</p>
        <p>Ako zamena košta 2 ili više, nikad nije bolja od izbacivanja i ubacivanja, pa ostaju samo ta dva poteza. To je poređenje po najdužem zajedničkom podnizu, od kog polaze i programi za poređenje fajlova.</p>
        <p>Traka traži više pažnje, jer njena granica računa da svaki korak u stranu košta bar 1. Postupak sa bitovima iz ${P72("bitovi", "zadatka 72")} sa proizvoljnim cenama ne radi.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Samo umetanje i brisanje.</b> Kad zamena nije dozvoljena, dobija se poređenje kakvo ispisuje ${code("git diff")}, i tada postoji postupak koji troši vreme prema broju razlika: <a href="../myers_diff/index.html"><b>Myers diff</b></a>.</li>
        <li><b>Gola rekurzija.</b> Ista tri pitanja bez pamćenja odgovora. Prikazana je kao ${P72("gruba_sila", "gruba sila")} u zadatku 72.</li>
        <li><b>Zamena mesta susednih slova.</b> Damerau–Levenštajnovo rastojanje i ${code("ab")} u ${code("ba")} broji kao jednu izmenu, a ovde su to dve. U tabelu se dodaje četvrti sused, dva reda više i dve kolone levo.</li>
        <li><b>Sitnija tabela.</b> Umesto cene se može pamtiti samo smer, u jednom bajtu ili u dva bita. To je 4, odnosno 16 puta manje od ovde merene tabele, ali i dalje raste sa proizvodom dužina.</li>
        <li><b>Zajednički početak i kraj.</b> Pre bilo kog rešenja se mogu odseći bez gubitka. Kod dve verzije istog teksta to često ukloni skoro sve.</li>
        <li><b>Cena praznine po dužini.</b> Kod DNK je jedna praznina od deset slova verovatnija od deset razbacanih, pa se početak praznine naplaćuje posebno. Za to su potrebne tri tabele.</li></ul>`],
    ],
  };

  LC.start({
    title: "Edit distance", group: "Dynamic programming", strict: true,
    summary: "Najmanji broj izmena od jednog teksta do drugog, i same izmene: tabela početaka sa povratkom, a po Hiršbergu isti spisak uz memoriju srazmernu dužini teksta.",
    input: {
      fields: [{ id: "a", label: "prva", size: 12 }, { id: "b", label: "druga", size: 12 }],
      presets: [
        { label: "Sve četiri vrste izmena", values: { a: "mračan", b: "računar" } },
        { label: "Jedna greška (traka ostaje uska)", values: { a: "računar", b: "računan" } },
        { label: "Dva susedna slova zamenila mesta", values: { a: "pogrešno", b: "pogršeno" } },
        { label: "Slova koja imaju dva bajta", values: { a: "čaša", b: "casa" } },
        { label: "Više jednako dobrih spiskova", values: { a: "ab", b: "ba" } },
        { label: "Ništa zajedničko", values: { a: "zima", b: "leto" } },
        { label: "Prazna prva reč", values: { a: "", b: "reka" } },
        { label: "Iste reči", values: { a: "most", b: "most" } },
      ],
      parse(v) {
        const [a, b] = ["a", "b"].map((k) => {
          const name = k === "a" ? "Prva reč" : "Druga reč", s = [...v[k].trim().normalize("NFC")];
          if (!s.every((c) => /^[a-zčćžšđ]$/i.test(c))) throw new Error(`${name}: dozvoljena su samo slova naše latinice i engleska slova.`);
          if (s.length > MAX) throw new Error(`${name}: za prikaz treba najviše ${MAX} slova.`);
          return s;
        });
        if (!a.length && !b.length) throw new Error("Bar jedna reč mora da ima slova.");
        return { a, b };
      },
      // Za scripts/dev/build_algorithms.mjs: i nepovezane reči i kopije sa greškama, od azbuke različite veličine.
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), k = 1 + r(6), letter = () => "abčdšž"[r(k)], a = Array.from({ length: r(MAX + 1) }, letter);
        let b = Array.from({ length: r(MAX + 1) }, letter);
        if (rnd() < 0.4) { b = [...a]; for (let e = r(3); e > 0; e--) { const at = r(b.length + 1); if (rnd() < 0.5 && b.length < MAX) b.splice(at, 0, letter()); else b.splice(at, 1); } }
        if (!a.length && !b.length) b = ["a"];
        return { a, b };
      },
      /** Spisak se primeni na prvu reč, a najmanja cena se nalazi talasima po parovima (i, j), bez tabele. */
      valid({ a, b }, ans) {
        const rest = [...a], made = [];
        let paid = 0;
        for (const s of ans.split(" ")) {
          const old = s[0] === "+" ? null : s[0] === "−" || s[0] === "=" ? s[1] : s[0], now = s[0] === "−" ? null : s[0] === "+" || s[0] === "=" ? s[1] : s[2];
          if (old !== null && rest.shift() !== old) return false;
          if (now !== null) made.push(now);
          if (old !== now) paid++; else if (s[0] !== "=") return false;
        }
        if (rest.length || made.join("") !== b.join("")) return false;
        let wave = ["0,0"];
        const seen = new Set();
        for (let e = 0; ; e++) {
          const next = [];
          for (const k of wave) {
            if (seen.has(k)) continue;
            seen.add(k);
            const [i, j] = k.split(",").map(Number);
            if (i === a.length && j === b.length) return paid === e;
            if (i < a.length && j < b.length) (a[i] === b[j] ? wave : next).push(`${i + 1},${j + 1}`);
            if (i < a.length) next.push(`${i + 1},${j}`);
            if (j < b.length) next.push(`${i},${j + 1}`);
          }
          wave = next;
        }
      },
    },
    scenes: [task, full, hirschberg, band],
    compare,
  });
})();
