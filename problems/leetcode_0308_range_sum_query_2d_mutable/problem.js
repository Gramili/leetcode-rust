// Range Sum Query 2D - Mutable: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const page = (path, t) => `<a href="../../${path}/index.html">${t}</a>`;
  const mutable = (scene, t) => `<a href="../leetcode_0307_range_sum_query_mutable/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const rowsOf = (n) => `${n} ${plural(n, "red", "reda", "redova")}`;
  const MAX = 6, MAX_CALLS = 4;
  const show = (v) => (v < 0 ? `−${-v}` : String(v));
  const signed = (d) => (d < 0 ? `−${-d}` : `+${d}`);
  const wrap = (v) => (v < 0 ? `(${show(v)})` : show(v));
  const plus = (list) => list.map((v, i) => (i ? wrap(v) : show(v))).join(" + ");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const total = (m, r1, c1, r2, c2) => range(r1, r2).reduce((s, r) => s + range(c1, c2).reduce((t, c) => t + m[r][c], 0), 0);
  const nameOf = (c) => (c.sum ? `sum_region(${c.r1}, ${c.c1}, ${c.r2}, ${c.c2})` : `update(${c.r}, ${c.c}, ${c.val})`);
  const answersOf = ({ m, calls }) => { const a = m.map((r) => [...r]), out = []; for (const c of calls) if (c.sum) out.push(total(a, c.r1, c.c1, c.r2 + 1, c.c2 + 1)); else a[c.r][c.c] = c.val; return out; };

  // ---------- strukture ----------
  const low = (i) => i & -i;
  const bin = (i) => i.toString(2);
  const cornerOf = (m) => range(0, m.length + 1).map((r) => range(0, m[0].length + 1).map((c) => total(m, 0, 0, r, c)));
  const beforeOf = (m) => m.map((_, r) => range(0, m[0].length + 1).map((c) => total(m, r, 0, r + 1, c)));
  /** Polje (r, c) sabira low(r) redova i low(c) kolona. */
  const fenwickOf = (m) => range(1, m.length + 1).map((r) => range(1, m[0].length + 1).map((c) => total(m, r - low(r), c - low(c), r, c)));
  const climb = (at, n) => { const p = []; for (let i = at + 1; i <= n; i += low(i)) p.push(i); return p; };
  const down = (i) => { const p = []; while (i) { p.push(i); i &= i - 1; } return p; };
  const paths = (lo, hi) => { const add = [], sub = []; while (hi > lo) { add.push(hi); hi &= hi - 1; } while (lo > hi) { sub.push(lo); lo &= lo - 1; } return { add, sub, meet: lo }; };
  const costs = {
    plain: (m, n, c) => (c.sum ? (c.r2 - c.r1 + 1) * (c.c2 - c.c1 + 1) : 1),
    corner: (m, n, c) => (c.sum ? 4 : (m - c.r) * (n - c.c)),
    rows: (m, n, c) => (c.sum ? 2 * (c.r2 - c.r1 + 1) : n - c.c),
    fenwick: (m, n, c) => { if (!c.sum) return climb(c.r, m).length * climb(c.c, n).length; const [a, b] = [paths(c.r1, c.r2 + 1), paths(c.c1, c.c2 + 1)]; return (a.add.length + a.sub.length) * (b.add.length + b.sub.length); },
  };

  // ---------- crtanje ----------
  const HEIGHT = 400, CW = 42, RH = 36, TOP = 78, LEFT = 34, RIGHT = 412, SW = 48, OUT = 358;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const top = (f) => [...(f.top ? [strong("top", 8, 22, f.top)] : []), ...(f.right ? [label("cnt", W - 8, 22, f.right, { anchor: "end" })] : [])];
  /** Tabela sa rednim brojevima redova i kolona, koji kreću od `first`. */
  function grid(key, m, x, w, name, look, first = [0, 0]) {
    return [label(key + "l", x, TOP - 32, name), ...m[0].map((_, c) => label(`${key}h${c}`, x + c * w + (w - 4) / 2, TOP - 8, String(c + first[1]), { anchor: "middle", size: 12 })),
      ...m.flatMap((row, r) => [label(`${key}r${r}`, x - 10, TOP + r * RH + 21, String(r + first[0]), { anchor: "end", size: 12 }), ...row.map((v, c) => mark.cell(`${key}${r}_${c}`, x + c * w, TOP + r * RH, w - 4, RH - 4, show(v), { size: 14, state: look(r, c) }))])];
  }
  const inBox = (b, r, c) => b && r >= b[0] && r < b[2] && c >= b[1] && c < b[3];
  /** Tabela levo: `box` je istaknuti pravougaonik, `hot` širi deo oko njega. */
  const cells = (f, x = LEFT) => grid("a", f.a, x, CW, f.live ? "matrix" : "matrix (ne čuva se, samo za sliku)", (r, c) => (f.done ? "seen" : inBox(f.box, r, c) ? f.boxState ?? "compare" : inBox(f.hot, r, c) ? "seen" : f.box || f.hot ? "dim" : "idle"));
  const drawSums = (f) => [label("ol", 8, OUT + 20, "zbirovi"), ...(f.out.length ? f.out.map((v, i) => mark.cell("o" + i, 80 + i * 76, OUT, 70, 30, show(v), { size: 15, state: f.done ? "found" : f.fresh && i === f.out.length - 1 ? "active" : "seen" })) : [mark.text("oe", 80, OUT + 20, "još nijedan", { size: 14 })])];
  const boxOf = (c) => (c.sum ? [c.r1, c.c1, c.r2 + 1, c.c2 + 1] : [c.r, c.c, c.r + 1, c.c + 1]);

  // ---------- 0. zadatak ----------
  const BIG = [["samo tabela", "40.000", "1"], ["zbirovi od ugla", "4", "40.000"], ["zbirovi u svakom redu", "400", "200"], ["Fenwick tree u Fenwick tree-u", "196", "64"]];
  const ORDER = ["plain", "corner", "rows", "fenwick"];
  const table = (rows, heads) => {
    const X = [30, 420, 620];
    return [label("th0", X[0], 92, "šta se čuva"), label("th1", X[1], 92, heads[0], { anchor: "middle" }), label("th2", X[2], 92, heads[1], { anchor: "middle" }),
      ...rows.flatMap((row, r) => { const y = 108 + r * 50; return [mark.text("tn" + r, X[0], y + 23, row[0], { size: 15 }), ...[1, 2].map((k) => mark.cell(`tc${r}_${k}`, X[k] - 60, y, 120, 36, String(row[k]), { size: 16, state: row[2 + k] ?? "idle" }))]; })];
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pravougaonik je deo redova puta deo kolona", height: HEIGHT,
    lead: "Tabela se stalno menja, a između izmena se traže zbirovi pravougaonika. Slika prvo izvrši pozive, a zatim pokaže zašto rešenje za niz radi i ovde: redovi i kolone mogu da se rastave odvojeno.",
    frames(input) {
      const { m, calls } = input, a = m.map((r) => [...r]), out = [], f = []; let changed = false, asked = false;
      f.push({ kind: "cells", a: m, out: [], live: true, say: `Tabela ima ${rowsOf(m.length)}, a svaki red ${m[0].length} ${plural(m[0].length, "kolonu", "kolone", "kolona")}. Pozivi stižu jedan po jedan, izmene i pitanja izmešano.` });
      calls.forEach((c, i) => {
        const name = `${i + 1}. ${nameOf(c)}`;
        if (c.sum) {
          const s = total(a, ...boxOf(c)); out.push(s);
          f.push({ kind: "cells", a: a.map((r) => [...r]), out: [...out], live: true, fresh: true, top: name, box: boxOf(c), say: `Pravougaonik od reda ${c.r1}, kolone ${c.c1}, do reda ${c.r2}, kolone ${c.c2}${asked ? "" : ", sa <b>oba</b> zadata ugla"}. ${fields(costs.plain(0, 0, c))}, zbir <b>${show(s)}</b>.${changed && asked ? " Računa se sa novim vrednostima." : ""}` }); asked = true;
        } else {
          const was = a[c.r][c.c]; a[c.r][c.c] = c.val;
          f.push({ kind: "cells", a: a.map((r) => [...r]), out: [...out], live: true, top: name, box: boxOf(c), boxState: "active", say: `U redu ${c.r}, koloni ${c.c}, umesto ${show(was)} sada stoji ${show(c.val)}.${changed ? "" : ` I ovde ${code("update")} upisuje vrednost, a ne dodaje je.`}` }); changed = true;
        }
      });
      const q = calls.find((c) => c.sum), u = calls.find((c) => !c.sum) ?? { r: 0, c: 0, val: 0 }, R = q.r2 + 1, C = q.c2 + 1, pr = down(R), pc = down(C);
      const tiles = pr.flatMap((r) => pc.map((c) => ({ r0: r - low(r), r1: r, c0: c - low(c), c1: c, v: total(a, r - low(r), c - low(c), r, c) })));
      f.push({ kind: "tiles", a, out: [], live: true, hot: [0, 0, R, C], tiles, R, C, top: `redovi ${R} = ${pr.map(low).join(" + ")}, kolone ${C} = ${pc.map(low).join(" + ")}`, say: `Ključno zapažanje. Gledaj deo tabele od ugla: ${rowsOf(R)} i ${C} ${plural(C, "kolona", "kolone", "kolona")}. Redovi se rastave na stepene dvojke, <b>kolone posebno, na isti način</b>, i svaki par komada je jedan pravougaonik. Umesto ${fields(R * C)}, ${plural(tiles.length, "čita se", "čitaju se", "čita se")} ${tiles.length} ${plural(tiles.length, "gotov zbir", "gotova zbira", "gotovih zbirova")}.` });
      f.push({ kind: "table", out: [], rows: ORDER.map((k, i) => [BIG[i][0], costs[k](m.length, m[0].length, q), costs[k](m.length, m[0].length, u)]), heads: ["prvi zbir pročita", `izmena (${u.r}, ${u.c}) promeni`], say: `Koliko polja dira jedan poziv nad ovom tabelom. Opet važi isto: što je zbir jeftiniji, izmena je skuplja. Zbirovi od ugla svaki zbir sastave od četiri broja, ali broj takvih zbirova u koje ulazi polje (${u.r}, ${u.c}) je ${costs.corner(m.length, m[0].length, u)}.` });
      f.push({ kind: "table", out: [], answer: answersOf(input), rows: BIG.map(([n, s, w], i) => [n, s, w, i === 0 ? "compare" : i === 3 ? "found" : "idle", i === 1 ? "compare" : i === 3 ? "found" : "idle"]), heads: ["zbir, najviše", "izmena, najviše"], say: "Isto za najveću dozvoljenu tabelu, 200 × 200. Prva dva rešenja imaju po jednu operaciju od 40.000 koraka. Treće deli posao: unutar reda je zbir spreman, a kroz redove se prolazi. Kod četvrtog ni jedno ni drugo ne raste srazmerno sa stranom tabele." });
      return f;
    },
    draw: (f) => {
      if (f.kind === "table") return [...top(f), ...table(f.rows, f.heads)];
      if (f.kind === "tiles") return [...top(f), ...cells(f), label("tl", RIGHT, TOP - 32, "isti deo, od gotovih zbirova"), ...f.tiles.map((t) => mark.cell(`t${t.r1}_${t.c1}`, RIGHT + t.c0 * SW, TOP + t.r0 * RH, (t.c1 - t.c0) * SW - 4, (t.r1 - t.r0) * RH - 4, show(t.v), { size: 14, state: "active" }))];
      return [...top(f), ...cells(f, (W - f.a[0].length * CW) / 2), ...drawSums(f)];
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("NumMatrix")} koja dobije tabelu, i zatim odgovara na dve vrste poziva, bilo kojim redom:</p>
        <pre>update(row, col, val)
sum_region(row1, col1, row2, col2)</pre>
        <p>Prva upisuje novu vrednost, a druga vraća zbir pravougaonika od gornjeg levog do donjeg desnog ugla, sa oba. U polju za unos ${code("2,1:4,3")} traži zbir od reda 2, kolone 1 do reda 4, kolone 3, a ${code("3,2=2")} upisuje 2 u red 3, kolonu 2.</p>`],
      ["Od niza ka tabeli", `
        <p>Zadatak ${mutable("", "307")} je isto pitanje za niz. Tamo se deo rastavi na komade čiji su zbirovi spremni. Pravougaonik je proizvod dva takva dela: redovi od ${code("row1")} do ${code("row2")}, i <b>u svakom od njih iste kolone</b>. Zato rastavljanje redova ne zavisi od rastavljanja kolona, i jedno može da se ugnezdi u drugo.</p>
        <p>Za svaku od dve ose može da se izabere drugo rešenje. „Zbirovi u svakom redu“ su prefiksni zbirovi po kolonama i ništa po redovima. „Zbirovi od ugla“ su prefiksni po obe ose.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Strane tabele su od 1 do 200, dakle najviše 40.000 polja.</li>
        <li>Vrednosti su od −1.000 do 1.000, pa je najveći zbir 40 miliona i staje u ${code("i32")}.</li>
        <li>Poziva je najviše 5.000, obe vrste zajedno.</li></ul>
        <p>Zadatak je zaključan, pa su ograničenja napisana po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Oba ugla pripadaju pravougaoniku.</b> Iznutra se računa bez donjeg i desnog kraja, sa po jednim ${code("+ 1")}.</li>
        <li><b>Red pa kolona.</b> Poziv daje prvo oba podatka o prvom uglu, pa oba o drugom, a ne prvo redove pa kolone.</li>
        <li><b>Postavljanje, a ne dodavanje.</b> Gotovim zbirovima treba razlika prema staroj vrednosti.</li></ul>`],
    ],
  };

  /** Zajednički okvir scena: tabela, izvršeni zbirovi i brojač dodirnutih polja. */
  function player({ m, calls }, extra) {
    const a = m.map((r) => [...r]), out = [], f = []; let touched = 0;
    const snap = (o) => f.push({ a: a.map((r) => [...r]), out: [...out], right: `dodirnutih polja: ${touched}`, ...extra(a), ...o });
    return { a, out, f, snap, calls, touch: (k) => (touched += k), count: () => touched };
  }

  // ---------- 1. samo tabela ----------
  const plain = {
    id: "tabela", tab: "1. Samo tabela", name: "Samo tabela", file: "plain", technique: ["Brute force"], title: "Svaki pravougaonik se sabira iz početka", height: HEIGHT,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Izmena je jedan upis. Zbir prođe kroz tražene redove, i iz svakog sabere tražene kolone.",
    pro: "Izmena je jedan upis; kad pitanja skoro da nema, najbrže je na svim dozvoljenim veličinama", con: "Zbir raste sa površinom: dvaput veće strane, četiri puta više posla",
    why: [["Prednost", "Nijedan dodatni podatak, pa ni mogućnost da zastari."], ["Mana", "Pitanje za celu tabelu 200 × 200 čita 40.000 polja."]],
    frames(input) {
      const p = player(input, () => ({ live: true })); let told = false;
      p.snap({ hl: ["NumMatrix { matrix }"], say: "Konstruktor samo preuzme tabelu." });
      for (const c of p.calls) {
        if (!c.sum) { const was = p.a[c.r][c.c]; p.a[c.r][c.c] = c.val; p.touch(1); p.snap({ top: nameOf(c), box: boxOf(c), boxState: "active", hl: ["self.matrix[row as usize][col as usize] = val;"], say: `Umesto ${show(was)} upiše se ${show(c.val)}. Jedan upis.` }); continue; }
        const lines = []; let s = 0;
        for (let r = c.r1; r <= c.r2; r++) {
          const v = total(p.a, r, c.c1, r + 1, c.c2 + 1); lines.push(v); s += v; p.touch(c.c2 - c.c1 + 1); const last = r === c.r2; if (last) p.out.push(s);
          p.snap({ top: nameOf(c), hot: boxOf(c), box: [r, c.c1, r + 1, c.c2 + 1], fresh: last, hl: [".map(|row| row[columns.clone()].iter().sum::<i32>())"], say: `Red ${r}: ${plus(p.a[r].slice(c.c1, c.c2 + 1))}${c.c2 > c.c1 ? ` = ${show(v)}` : ""}. ${last ? `Zbir ${lines.length > 1 ? `po redovima je ${plus(lines)} = ` : "je "}<b>${show(s)}</b>.` : told ? "" : "Sabiraju se samo tražene kolone."}` });
          told = true;
        }
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["matrix: Vec<Vec<i32>>,"], say: `Ukupno dodirnutih polja: ${p.count()}. Pravougaonici koji se preklapaju sabirani su svaki put iz početka.` });
      return p.f;
    },
    draw: (f) => [...top(f), ...cells(f, (W - f.a[0].length * CW) / 2), ...drawSums(f)],
    article: [
      ["Ideja", `<p>Dve petlje, po redovima i po kolonama. ${concept("gruba-sila", "Gruba sila")} je i ovde merilo za testove.</p>`],
      ["Zašto je tačno", `<p>Svako polje pravougaonika pročita se tačno jednom, i to njegova trenutna vrednost. Ništa nije zapamćeno, pa redosled izmena i pitanja ne igra ulogu.</p>`],
      ["Složenost", `<p><b>Vreme</b>: izmena O(1), zbir O(m · n). Za 5.000 pitanja preko cele tabele 200 × 200 to je 200 miliona sabiranja. Ide redom kroz memoriju, pa ni to nije nemoguće. <b>Memorija</b>: sama tabela.</p>`],
      ["Kad je dovoljno", `<p>Kad su traženi pravougaonici mali, ma koliko tabela bila velika, i kad se pita retko. Ekran koji prikazuje zbir dvadesetak izabranih ćelija ne treba nikakvu strukturu.</p>`],
      ["Detalji u Rustu", `<ul><li>Isečak ${code("row[columns]")} proveri granice jednom, a zatim se sabira bez provere za svako polje.</li>
        <li>Opseg nije ${code("Copy")}, pa se u svakom redu ${concept("clone", "klonira")}. To su dva broja, i ne košta ništa.</li>
        <li>${code("sum::<i32>()")} mora da navede tip: rezultat unutrašnjeg zbira odmah ide u spoljni, pa ga prevodilac ne može pogoditi.</li></ul>`],
    ],
  };

  // ---------- 2. zbirovi od ugla ----------
  const corner = {
    id: "ugao", tab: "2. Zbirovi od ugla", name: "Zbirovi od ugla", file: "corner", technique: ["2D prefix sums"], title: "Četiri čitanja za pitanje, četvrtina tabele za izmenu", height: HEIGHT,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Za svako mesto je spreman zbir svega gore i levo od njega. To je rešenje zadatka 304, gde se tabela ne menja.",
    pro: "Zbir su četiri čitanja, ma koliko pravougaonik bio velik; kad su izmene retke, najbrže na dozvoljenim veličinama", con: "Izmena gornjeg levog polja ispravlja celu tabelu zbirova",
    why: [["Prednost", "Bez izmena je ovo pravi izbor."], ["Mana", "Kad se izmene i pitanja smenjuju, sporije je i od običnog sabiranja."]],
    frames(input) {
      const p = player(input, (a) => ({ sums: cornerOf(a) })), M = input.m.length, N = input.m[0].length, told = {};
      p.snap({ hl: ["next[c + 1] = above[c + 1] + in_row;"], say: "U redu r i koloni c desne tabele stoji zbir prvih r redova i prvih c kolona. Zato ona ima red i kolonu više, i u njima nule. Svaki red se napravi od prethodnog, jednim prolazom." });
      for (const c of p.calls) {
        const S = cornerOf(p.a);
        if (c.sum) {
          const [R, C] = [c.r2 + 1, c.c2 + 1], big = S[R][C];
          p.snap({ top: nameOf(c), hot: [0, 0, R, C], add: [[R, C]], hl: ["let (r1, c1) = (row1 as usize, col1 as usize);"], say: `Polje (${R}, ${C}) je zbir svega od ugla do kraja pravougaonika: ${show(big)}. ${c.r1 || c.c1 ? "U njemu je i višak, iznad i levo." : "Pravougaonik kreće iz ugla, pa viška nema."}` });
          const s = big - S[c.r1][C] - S[R][c.c1] + S[c.r1][c.c1]; p.out.push(s); p.touch(4);
          p.snap({ top: nameOf(c), box: boxOf(c), hot: [0, 0, R, C], fresh: true, add: [[R, C], [c.r1, c.c1]], sub: [[c.r1, C], [R, c.c1]], hl: ["self.sums[r2][c2] - self.sums[r1][c2] - self.sums[r2][c1] + self.sums[r1][c1]"], say: `Oduzme se deo iznad, ${show(S[c.r1][C])}, i deo levo, ${show(S[R][c.c1])}. ${told.sum ? "Presek se vrati" : "Njihov presek je tako oduzet <b>dvaput</b>, pa se jednom vrati"}, ${show(S[c.r1][c.c1])}. Ostaje <b>${show(s)}</b>.` }); told.sum = true; continue;
        }
        const was = p.a[c.r][c.c], d = c.val - was, k = (M - c.r) * (N - c.c); p.a[c.r][c.c] = c.val; p.touch(k);
        p.snap({ top: nameOf(c), box: boxOf(c), boxState: "active", from: [c.r + 1, c.c + 1], hl: ["for sums in &mut self.sums[r + 1..] {", "for sum in &mut sums[c + 1..] {"], say: `Bilo je ${show(was)}, sada ${show(c.val)}, razlika ${d ? signed(d) : "nula"}. ${told.update ? "" : "Polje ulazi u svaki zbir koji se završava <b>ispod i desno</b> od njega, i svi se ispravljaju. "}To je (${M} − ${c.r}) · (${N} − ${c.c}) = ${fields(k)}.` }); told.update = true;
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["sums: Vec<Vec<i32>>,"], say: `Ukupno dodirnutih polja: ${p.count()}. Na tabeli 200 × 200 izmena u proseku ispravlja oko četvrtine, dakle 10.000 polja.` });
      return p.f;
    },
    draw: (f) => [...top(f), ...cells(f), ...grid("s", f.sums, RIGHT, SW, "sums: zbir od ugla", (r, c) => { const is = (l) => l?.some(([a, b]) => a === r && b === c); return f.done ? "seen" : is(f.add) && is(f.sub) ? "active" : is(f.add) ? "found" : is(f.sub) ? "compare" : f.from && r >= f.from[0] && c >= f.from[1] ? "active" : "idle"; }), ...drawSums(f)],
    article: [
      ["Ideja", `<p>Ovo je ${concept("prefiksni-zbirovi", "prefiksni zbir")} po obe ose odjednom. Odakle četiri čitanja i zašto se presek vraća, opširno je na stranici ${concept("prefiksni-zbirovi-u-tabeli", "2D prefix sums")}.</p>`],
      ["Gde puca", `<p>Gotov zbir pokriva veliku površinu, pa ga i pokvari izmena na velikoj površini. Polje u redu r i koloni c ulazi u (m − r) · (n − c) zbirova. Za prvo polje su to svi.</p>`],
      ["Zašto je tačno", `<p>Zbir prvih R redova i C kolona sadrži polje (r, c) tačno kad je R veće od r i C veće od c. Petlje idu baš kroz takva mesta, i svima dodaju istu razliku.</p>`],
      ["Složenost", `<p><b>Vreme</b>: zbir O(1), izmena O(m · n), za 200 × 200 najviše 40.000 upisa. <b>Memorija, O(m · n)</b>: jedna tabela, sa redom i kolonom više.</p>`],
      ["Kad je baš ovo pravo", `<p>Kad se menja retko. Sa jednom izmenom na 99 pitanja je na dozvoljenim veličinama najbrže od svih, jer se skupa izmena podeli na sto poziva. Kad izmene stižu u grupama, primeni ih sve i napravi zbirove jednom.</p>`],
      ["Detalji u Rustu", `<ul><li>Stara vrednost se ne čuva: polje je pravougaonik 1 × 1, pa ga da ista funkcija ${code("between")}.</li>
        <li>Pri pravljenju se čita prethodni red dok se pravi nov. Nov red je zato posebna promenljiva, koja se tek na kraju doda sa ${concept("push-i-pop", "push")}.</li></ul>`],
    ],
  };

  // ---------- 3. zbirovi u redu ----------
  const rows = {
    id: "redovi", tab: "3. Zbirovi u svakom redu", name: "Zbirovi u svakom redu", file: "rows", technique: ["Prefix sums"], title: "Izmena ostaje u svom redu", height: HEIGHT,
    time: "O(m + n)", space: "O(m · n)",
    lead: "Svaki red ima svoje zbirove od početka i ne zna za ostale. Izmena ispravlja ostatak jednog reda, a pitanje od svakog traženog reda uzme jedno oduzimanje.",
    pro: "Najkraći kod posle običnog sabiranja, a do tabele 100 × 100 brže od Fenwick tree-a", con: "I izmena i zbir rastu sa stranom tabele",
    why: [["Prednost", "Na malim tabelama ga ništa ne pobeđuje kad se pozivi smenjuju."], ["Mana", "Na 1.000 × 1.000 je višestruko sporije od izabranog."]],
    frames(input) {
      const p = player(input, (a) => ({ sums: beforeOf(a) })), N = input.m[0].length, told = {};
      p.snap({ hl: ["total += x;", "sums.push(total);"], say: "U redu r i koloni c desne tabele stoji zbir prvih c brojeva tog reda. Svaki red je niz za sebe, i počinje nulom." });
      for (const c of p.calls) {
        const S = beforeOf(p.a);
        if (!c.sum) {
          const was = p.a[c.r][c.c], d = c.val - was, k = N - c.c; p.a[c.r][c.c] = c.val; p.touch(k);
          p.snap({ top: nameOf(c), box: boxOf(c), boxState: "active", from: [c.r, c.c + 1], hl: ["for sum in &mut sums[c + 1..] {"], say: `Bilo je ${show(was)}, sada ${show(c.val)}, razlika ${d ? signed(d) : "nula"}. Ispravlja se ostatak reda ${c.r}: ${fields(k)}. ${told.update ? "" : "<b>Ostali redovi ne znaju da se išta desilo.</b>"}` }); told.update = true; continue;
        }
        const lines = []; let s = 0;
        for (let r = c.r1; r <= c.r2; r++) {
          const [hi, lo] = [S[r][c.c2 + 1], S[r][c.c1]]; lines.push(hi - lo); s += hi - lo; p.touch(2); const last = r === c.r2; if (last) p.out.push(s);
          p.snap({ top: nameOf(c), hot: boxOf(c), box: [r, c.c1, r + 1, c.c2 + 1], fresh: last, add: [r, c.c2 + 1], sub: [r, c.c1], hl: [".map(|sums| sums[right] - sums[left])"], say: `Red ${r}: ${show(hi)} − ${wrap(lo)} = ${show(hi - lo)}. ${last ? `${lines.length > 1 ? `Zbir po redovima: ${plus(lines)} = ` : "Red je samo jedan, pa je to i odgovor: "}<b>${show(s)}</b>.` : told.sum ? "" : "Dva čitanja, ma koliko kolona bilo."}` });
          told.sum = true;
        }
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["before: Vec<Vec<i32>>,"], say: `Ukupno dodirnutih polja: ${p.count()}. Na tabeli 200 × 200 zbir čita najviše 400 polja, a izmena menja najviše 200.` });
      return p.f;
    },
    draw: (f) => [...top(f), ...cells(f), ...grid("s", f.sums, RIGHT, SW, "before: zbir od početka reda", (r, c) => (f.done ? "seen" : f.add?.[0] === r && f.add[1] === c ? "found" : f.sub?.[0] === r && f.sub[1] === c ? "compare" : f.from?.[0] === r && c >= f.from[1] ? "active" : "idle")), ...drawSums(f)],
    article: [
      ["Ideja", `<p>Zbirovi od ugla su izmenu poskupeli zato što jedno polje utiče i na redove ispod. Ako se zbirovi prekinu na kraju reda, tog uticaja nema. Cena je što pitanje opet mora da prođe kroz redove, ali više ne i kroz kolone.</p>`],
      ["Zašto je tačno", `<p>Pravougaonik je zbir komada redova, a svaki komad je deo niza. Za njega važi običan ${concept("prefiksni-zbirovi", "prefiksni zbir")}.</p>`],
      ["Redovi ili kolone", `<p>Isto može i okrenuto: zbirovi od vrha svake kolone. Tada izmena silazi kroz redove, a pitanje sabira dva reda po dužini. Broj koraka je na kvadratnoj tabeli isti, a memorija nije: šta god ide <b>duž reda</b>, čita susedna polja, i procesor ih obradi više odjednom.</p>
        <p>Izabran je oblik kod kog duž reda ide izmena. Drugi je bolji kad se mnogo više pita; brojke za oba su u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme</b>: izmena O(n), zbir O(m), zajedno O(m + n). <b>Memorija, O(m · n)</b>: jedna tabela sa kolonom više.</p>`],
      ["Kad je dovoljno", `<p>Do stotinak redova i kolona, a to je većina tabela koje čovek gleda. Kad je tabela izdužena, kraću osu treba prolaziti redom, a po dužoj imati zbirove.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("&mut self.before[row]")} pozajmi samo jedan red, pa je posle toga kod isti kao za niz.</li>
        <li>${concept("sum-i-product", "sum")} skuplja razlike bez pomoćne promenljive.</li></ul>`],
    ],
  };

  // ---------- 4. Fenwick ----------
  const fenwick = {
    id: "fenwick", tab: "4. Fenwick tree u dve ose", name: "Fenwick tree u dve ose", file: "fenwick", best: true, technique: ["Fenwick tree"], title: "Ista petlja po redovima, i u njoj ista po kolonama", height: HEIGHT,
    time: "O(log m · log n)", space: "O(m · n)",
    lead: "Polje <code>(r, c)</code> sabira onoliko redova kolika je najniža jedinica broja <code>r</code>, i onoliko kolona kolika je najniža jedinica broja <code>c</code>. Izmena i zbir su po dve ugnježdene petlje.",
    pro: "Nijedna operacija ne raste srazmerno sa stranom tabele; na 200 × 200 i većim najbrže kad se pozivi smenjuju", con: "Na manjim tabelama sporije od zbirova u svakom redu",
    why: [["Zašto ovo", "Jedino rešenje kod kog su i izmena i zbir bolji od linearnog, a prednost raste sa tabelom."], ["Ključ", "Redovi i kolone se rastavljaju nezavisno."]],
    frames(input) {
      const p = player(input, (a) => ({ tree: fenwickOf(a), live: true })), M = input.m.length, N = input.m[0].length, told = {};
      p.snap({ hl: ["row[wider(c)] += row[c];", "*sum += x;"], say: "Redovi i kolone desne tabele se broje od 1. Prvo se svaki red pretvori u Fenwick tree po kolonama, a zatim celi redovi predaju svoje zbirove širem redu, na isti način." });
      const big = (n) => 2 ** Math.floor(Math.log2(n)), [R, C] = [big(M), big(N)];
      p.snap({ box: [0, 0, R, C], add: [[R, C]], hl: ["i + (i & i.wrapping_neg())"], say: `Primer: polje (${R}, ${C}). Najniža jedinica broja ${R}, binarno ${bin(R)}, je ${low(R)}, ${C === R ? "i za red i za kolonu" : `a broja ${C}, binarno ${bin(C)}, je ${low(C)}`}. Zato sabira ${low(R)} × ${low(C)} polja: ${show(total(p.a, 0, 0, R, C))}. Polje (1, 1) sabira samo jedno.` });
      for (const c of p.calls) {
        if (!c.sum) {
          const was = p.a[c.r][c.c], d = c.val - was, [pr, pc] = [climb(c.r, M), climb(c.c, N)], before = fenwickOf(p.a), grown = [];
          p.a[c.r][c.c] = c.val; const after = fenwickOf(p.a); p.touch(1);
          pr.forEach((r, i) => {
            grown.push(r); p.touch(pc.length);
            p.snap({ tree: before.map((row, k) => (grown.includes(k + 1) ? after[k] : row)), top: nameOf(c), box: boxOf(c), boxState: "active", up: pc.map((k) => [r, k]), old: grown.slice(0, -1).flatMap((q) => pc.map((k) => [q, k])), hl: ["let sums = &mut self.tree[r];", "sums[c] += delta;"], say: `${i ? "" : `Bilo je ${show(was)}, sada ${show(c.val)}, razlika ${d ? signed(d) : "nula"}. `}Red ${r}${i ? `, jer je ${pr[i - 1]} + ${low(pr[i - 1])} = ${r}` : ""}: ${pc.length > 1 ? `kolone ${pc.join(" → ")}` : `samo kolona ${pc[0]}`}. ${i === pr.length - 1 ? `Sledeći red bi bio ${r + low(r)}, van tabele. Promenjenih polja stabla: ${pr.length * pc.length}.` : told.update ? "" : "Unutrašnja petlja je obična izmena u nizu."}` });
          });
          told.update = true; continue;
        }
        const T = fenwickOf(p.a), pr = paths(c.r1, c.r2 + 1), pc = paths(c.c1, c.c2 + 1); let s = 0;
        const strip = (r) => pc.add.reduce((t, k) => t + T[r - 1][k - 1], 0) - pc.sub.reduce((t, k) => t + T[r - 1][k - 1], 0);
        const steps = [...pr.add.map((r) => [r, 1]), ...pr.sub.map((r) => [r, -1])];
        steps.forEach(([r, sign], i) => {
          const v = strip(r); s += sign * v; p.touch(pc.add.length + pc.sub.length); const last = i === steps.length - 1; if (last) p.out.push(s);
          const math = `${plus(pc.add.map((k) => T[r - 1][k - 1]))}${pc.sub.map((k) => ` − ${wrap(T[r - 1][k - 1])}`).join("")}`, many = pc.add.length + pc.sub.length > 1;
          p.snap({ top: nameOf(c), hot: boxOf(c), box: [r - low(r), c.c1, r, c.c2 + 1], add: pc.add.map((k) => [r, k]), sub: pc.sub.map((k) => [r, k]), fresh: last, hl: sign > 0 ? ["total += strip(bottom);", "bottom &= bottom - 1;"] : ["total -= strip(top);", "top &= top - 1;"],
            say: `Red ${r} stabla pokriva ${low(r) > 1 ? `redove ${r - low(r)} do ${r - 1}` : `samo red ${r - 1}`} tabele. ${told.sum ? "" : `Kolone: dodaje se ${pc.add.join(", ")}${pc.sub.length ? `, a oduzima ${pc.sub.join(", ")}` : ""}. `}Traka je ${many ? `${math} = ` : ""}${show(v)}${sign > 0 ? ", i dodaje se" : ", i <b>oduzima se</b>, jer je iznad pravougaonika"}. ${last ? `Zbir je <b>${show(s)}</b>.` : `Do sada ${show(s)}.`}${last && pr.meet && !told.meet ? ` Putevi po redovima su se sreli na ${pr.meet}, pa se ono iznad ne čita.` : ""}` });
          told.sum = true; if (last && pr.meet) told.meet = true;
        });
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["tree: Vec<Vec<i32>>,"], say: `Ukupno dodirnutih polja: ${p.count()}. Na tabeli 200 × 200 zbir čita najviše 14 · 14 = 196 polja, a izmena menja najviše 8 · 8 = 64.` });
      return p.f;
    },
    draw: (f) => { const is = (l, r, c) => l?.some(([a, b]) => a === r + 1 && b === c + 1); return [...top(f), ...cells(f), ...grid("s", f.tree, RIGHT, SW, "tree: polja od 1", (r, c) => (f.done ? "seen" : is(f.up, r, c) ? "active" : is(f.old, r, c) ? "seen" : is(f.sub, r, c) ? "compare" : is(f.add, r, c) ? "found" : "idle"), [1, 1]), ...drawSums(f)]; },
    article: [
      ["Ideja", `<p>Za niz je ${concept("fenvikovo-stablo", "Fenwick tree")} spisak zbirova različitih dužina. Ovde je na mestu svakog zbira <b>ceo red</b>, i u tom redu opet Fenwick tree. Spoljna petlja bira redove, unutrašnja kolone, i nijedna ne zna za drugu. Isti postupak na jednoj osi, polje po polje, prikazuje ${mutable("fenwick", "zadatak 307")}, a zašto uopšte radi, stranica ${page("data_structures/fenwick_tree", "strukture")}.</p>`],
      ["Zašto je izmena tačna", `<p>Polje stabla (R, C) sadrži polje tabele (r, c) tačno kad traka redova broja R sadrži r, i traka kolona broja C sadrži c. Prvih je onoliko koliko koraka ima spoljna petlja, drugih koliko unutrašnja. Petlje prođu kroz sve parove, i kroz nijedan drugi.</p>`],
      ["Zašto je zbir tačan", `<p>Funkcija ${code("strip")} za jedan red stabla daje zbir traženih kolona u svim redovima koje on pokriva. Sada je to običan niz trakâ, i od njih se zbir po redovima sastavi kao u nizu: donji kraj se dodaje, gornji oduzima, dok se ne sretnu.</p>`],
      ["Složenost", `<p><b>Vreme, O(log m · log n)</b>. Po jednoj osi dužine 200 zbir pročita najviše 14 polja, a izmena promeni najviše 8, pa je u dve ose 196 i 64. Test uz kod proverava oba broja. Pravljenje je O(m · n). <b>Memorija, O(m · n)</b>: tabela i stablo iste veličine.</p>`],
      ["Kad logaritam nije mali", `<p>Dva logaritma se množe. Za 200 je 196 naspram 400 kod zbirova u redu, dakle samo dvaput manje u najgorem slučaju. Uz to petlje imaju nepredvidivu dužinu. Zato prednost dolazi tek kad tabela naraste, i tačno mesto se vidi u merenju.</p>`],
      ["Zamke", `<ul><li><b>Pravljenje u dva prolaza.</b> Prvo kolone u svim redovima, pa redovi. Kad bi se red predao širem pre nego što su njegove kolone gotove, preneo bi nepotpune zbirove.</li>
        <li><b>Unutrašnja promenljiva kreće iznova.</b> ${code("c")} se u svakom redu postavi na ${code("col + 1")}. Ko je napravi ispred spoljne petlje, promeni samo prvi red.</li>
        <li><b>Stara vrednost.</b> Tabela se čuva i menja zajedno sa stablom, inače druga izmena istog polja računa pogrešnu razliku.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${concept("split-at-mut", "split_at_mut")} daje dva dela iste tabele, pa jedan red može da se menja dok se drugi čita.</li>
        <li>${code("strip")} je zatvorenje unutar funkcije: vidi kolone, a prima samo red.</li>
        <li>${concept("mem-replace", "mem::replace")} upiše novu i vrati staru vrednost.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 308, title: "Range Sum Query 2D - Mutable", difficulty: "Srednje", url: "https://leetcode.com/problems/range-sum-query-2d-mutable/",
    meta: {
      date: "2026-12-25",
      card: "zbir-dela-niza",
      summary: "Zbir pravougaonika u tabeli, na zahtev, dok se između pitanja pojedina polja menjaju.",
      topics: ["Array", "Matrix"],
      techniques: ["2D prefix sums", "Brute force", "Fenwick tree", "Prefix sums"],
      structures: ["Fenwick tree", "Matrix", "Vec"],
      rust: ["copy_from_slice", "enumerate", "impl and methods", "mem::replace", "push and pop", "split_at_mut", "sum and product", "with_capacity", "wrapping_neg", "zip"],
    },
    input: {
      fields: [{ id: "matrix", label: "matrix", size: 44 }, { id: "calls", label: "pozivi redom", size: 26 }],
      presets: [
        { label: "LeetCode primer", values: { matrix: "3 0 1 4 2; 5 6 3 2 1; 1 2 0 1 5; 4 1 0 1 7; 1 0 3 0 5", calls: "2,1:4,3 3,2=2 2,1:4,3" } },
        { label: "Izmena u gornjem levom uglu", values: { matrix: "1 1 1 1 1 1; 1 1 1 1 1 1; 1 1 1 1 1 1; 1 1 1 1 1 1", calls: "0,0=9 0,0:3,5 1,1:2,4" } },
        { label: "Putevi koji se sretnu", values: { matrix: "2 -1 4 0 3 5; 1 6 -2 7 1 0; 3 3 8 -4 2 1; 0 5 1 1 6 -3; 9 2 0 4 -5 7; 1 -8 3 2 4 6", calls: "4,4:4,4 4,4=5 4,4:5,5 0,0:5,5" } },
        { label: "Jedan red", values: { matrix: "4 -2 7 3 5", calls: "0,1:0,3 0,2=0 0,1:0,3" } },
        { label: "Jedna kolona", values: { matrix: "4; -2; 7; 3", calls: "1,0:3,0 0,0=8 0,0:3,0" } },
        { label: "Jedno polje", values: { matrix: "5", calls: "0,0:0,0 0,0=-3 0,0:0,0" } },
      ],
      parse(v) {
        const m = v.matrix.split(";").map((l) => l.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^-?\d{1,2}$/.test(s)) throw new Error("matrix: celi brojevi od −99 do 99, a redovi odvojeni tačkom i zarezom."); return Number(s); })).filter((r) => r.length);
        if (!m.length || m.length > MAX || m[0].length > MAX) throw new Error(`matrix: za prikaz od 1 do ${MAX} redova i kolona.`);
        if (m.some((r) => r.length !== m[0].length)) throw new Error("matrix: svi redovi moraju da imaju isti broj kolona.");
        const M = m.length, N = m[0].length;
        const calls = v.calls.trim().split(/\s+/).filter(Boolean).map((s) => {
          let g = /^(\d+),(\d+):(\d+),(\d+)$/.exec(s);
          if (g) { const [r1, c1, r2, c2] = g.slice(1).map(Number); if (r1 > r2 || c1 > c2 || r2 >= M || c2 >= N) throw new Error(`Pravougaonik „${LC.esc(s)}“ mora da bude u tabeli; najveći je 0,0:${M - 1},${N - 1}.`); return { sum: true, r1, c1, r2, c2 }; }
          g = /^(\d+),(\d+)=(-?\d{1,2})$/.exec(s);
          if (!g) throw new Error(`„${LC.esc(s)}“ nije ni zbir (2,1:4,3) ni izmena (3,2=2).`);
          const [r, c, val] = g.slice(1).map(Number);
          if (r >= M || c >= N) throw new Error(`Polje ${r},${c} ne postoji; poslednje je ${M - 1},${N - 1}.`);
          return { r, c, val };
        });
        if (!calls.length || calls.length > MAX_CALLS) throw new Error(`pozivi: od 1 do ${MAX_CALLS}.`);
        if (!calls.some((c) => c.sum)) throw new Error("Bar jedan poziv treba da bude zbir, na primer 0,0:0,0.");
        return { m, calls };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), M = 1 + r(MAX), N = 1 + r(MAX), val = () => r(199) - 99, m = range(0, M).map(() => range(0, N).map(val)), calls = [];
        const ask = () => { const r1 = r(M), c1 = r(N); return { sum: true, r1, c1, r2: r1 + r(M - r1), c2: c1 + r(N - c1) }; };
        for (let k = r(MAX_CALLS); k > 0; k--) calls.push(rnd() < 0.5 ? ask() : { r: r(M), c: r(N), val: val() });
        calls.push(ask());
        return { m, calls };
      },
      /** Nezavisno od scena: za svako polje se traži poslednja izmena koja mu prethodi. */
      valid({ m, calls }, got) {
        const want = [];
        calls.forEach((q, k) => { if (!q.sum) return; let s = 0; for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) s += calls.slice(0, k).findLast((u) => u.r === r && u.c === c)?.val ?? m[r][c]; want.push(s); });
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, plain, corner, rows, fenwick],
    compare: {
      nLabel: "strana kvadratne tabele",
      layouts: [["half", "izmena i zbir naizmenično"], ["reads", "jedna izmena na 99 zbirova"], ["writes", "jedan zbir na 99 izmena"]],
      benchNote: "Nanosekunde <b>po jednom pozivu</b>, bez pravljenja strukture. Tabela je n × n, a polja i uglovi su nasumični, pa pravougaonik u proseku ima trećinu redova i trećinu kolona. Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, Intel i7-3930K, svako merenje u novom procesu. Zadatak dozvoljava strane do 200; veće tabele su merene da se vidi rast.",
      verdictTitle: "Izabrano: Fenwick tree u dve ose",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { plain: "samo tabela", corner: "zbirovi od ugla", rows: "zbirovi u svakom redu" }, kinds = { half: "naizmenično", reads: "mnogo pitanja", writes: "mnogo izmena" };
        const loses = Object.keys(kinds).map((l) => { const parts = Object.keys(names).map((s) => { const ns = bench[l].filter((r) => r[s] < r.fenwick * 0.95).map((r) => r.n); return ns.length ? `${names[s]} za n = ${ns.map(num).join(", ")}` : null; }).filter(Boolean); return `<li>${kinds[l]}: ${parts.length ? parts.join("; ") : "nijedno drugo"}</li>`; }).join("");
        const h = at("half", 200), small = at("half", 50), big = at("half", 1000), r = at("reads", 200), w = at("writes", 200);
        return `<p>Jedino ovde ni izmena ni zbir ne rastu srazmerno sa stranom tabele, i zato je izabrano. Na najvećoj dozvoljenoj, 200 × 200, kad se pozivi smenjuju, prosečan traje ${t(h.fenwick)}, a kod najbližeg suparnika, zbirova u svakom redu, ${t(h.rows)}. Na 1.000 × 1.000 je odnos ${t(big.fenwick)} prema ${t(big.rows)}, ${x(big.rows, big.fenwick)} puta.</p>
        <ul><li><b>Gde izabrano gubi:</b> na manjim tabelama. Na 50 × 50 zbirovi u svakom redu traju ${t(small.rows)}, a izabrano ${t(small.fenwick)}. Ko zna da tabela neće rasti, treba da uzme njih.</li>
        <li><b>Zašto ne samo tabela:</b> ${t(h.plain)} po pozivu, ${x(h.plain, h.fenwick)} puta sporije. Kad je zbir samo svaki stoti poziv, okrene se: ${t(w.plain)} prema ${t(w.fenwick)}.</li>
        <li><b>Zašto ne zbirovi od ugla:</b> ${t(h.corner)}, ${x(h.corner, h.fenwick)} puta sporije, jer izmena u proseku ispravlja četvrtinu tabele. Kad je izmena samo svaki stoti poziv, oni su brži: ${t(r.corner)} prema ${t(r.fenwick)}.</li>
        <li><b>Zbirovi po kolonama</b> umesto po redovima, mereni kao dodatak na 200 × 200: naizmenično ${t(h.columns)} prema ${t(h.rows)}, a sa 99 pitanja na jednu izmenu ${t(r.columns)} prema ${t(r.rows)}. Bolji je onaj oblik kod kog češća operacija ide duž reda.</li></ul>
        <p>Rešenja sa stranice koja su bar 5 % brža od izabranog, po rasporedu poziva:</p><ul>${loses}</ul>`;
      },
      article: [
        ["Dve ose, dva izbora", `
          <p>Za svaku osu se posebno bira šta se čuva, a cene se množe:</p>
          <table><thead><tr><th>po redovima</th><th>po kolonama</th><th>izmena</th><th>zbir</th></tr></thead><tbody>
          <tr><td>ništa</td><td>ništa</td><td>O(1)</td><td>O(m · n)</td></tr>
          <tr><td>ništa</td><td>zbirovi od početka</td><td>O(n)</td><td>O(m)</td></tr>
          <tr><td>zbirovi od početka</td><td>zbirovi od početka</td><td>O(m · n)</td><td>O(1)</td></tr>
          <tr><td>Fenwick tree</td><td>Fenwick tree</td><td>O(log m · log n)</td><td>O(log m · log n)</td></tr></tbody></table>
          <p>Ostali parovi takođe rade. „Ništa“ po redovima i Fenwick tree po kolonama daje izmenu O(log n) i zbir O(m log n), što je dobro za tabelu sa malo redova.</p>`],
        ["Šta uzeti u svom programu", `
          <ul><li>Tabela se ne menja: zbirovi od ugla.</li>
          <li>Strane do stotinak, a menja se: zbirovi u svakom redu.</li>
          <li>Velika tabela i mešani pozivi: Fenwick tree u dve ose.</li>
          <li>Skoro sva polja su prazna (tačke na mapi): tabela je pogrešan oblik. Treba ${page("data_structures/kd_tree", "k-d tree")} ili indeks u bazi.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Segment tree u dve ose.</b> Isti red složenosti, bar četiri puta više memorije od same tabele, i više koda. Potreban je kad se traži najveći u pravougaoniku.</li>
          <li><b>Stablo koje deli tabelu na četiri dela.</b> Za uzan pravougaonik poseti O(m + n) čvorova, pa nema prednosti nad zbirovima u redu.</li>
          <li><b>Blokovi √m × √n.</b> Varijanta ${concept("podela-na-blokove", "podele na blokove")}: izmena O(1), a zbir oko O(m + n) i sa više posebnih slučajeva.</li>
          <li><b>Jedan niz umesto niza redova.</b> Probano za izabrano rešenje: na merenim veličinama do 200 nije bilo brže, a kod je manje čitljiv.</li></ul>`],
      ],
    },
  });
})();
