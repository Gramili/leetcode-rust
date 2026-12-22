// Unique Binary Search Trees: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, tree, W } = LC;
  const C = W / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const num = (n) => n.toLocaleString("sr-Latn");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const trees = (n) => `${num(n)} ${plural(n, "stablo", "stabla", "stabala")}`;
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const times = (n) => `${num(n)} ${plural(n, "put", "puta", "puta")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** Katalanovi brojevi C(0)..C(n). */
  function catalan(n) { const c = [1]; for (let k = 1; k <= n; k++) c.push(range(k).reduce((s, i) => s + c[i] * c[k - 1 - i], 0)); return c; }

  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 17, anchor: "middle", ...o });
  /** Brojevi 1..k; koren je istaknut, manji idu levo, a veći desno. */
  function strip(k, root, y, o = {}) {
    const P = Math.min(40, 700 / k), S = P - 4, x0 = C - (k * P - 4) / 2, at = (i) => x0 + (i - 1) * P, m = [];
    for (let i = 1; i <= k; i++) m.push(mark.cell("k" + i, at(i), y, S, 34, i, { size: 15, state: !root ? (o.state ?? "idle") : i === root ? "active" : i < root ? "seen" : "compare" }));
    if (root) {
      m.push(label("rt", at(root) + S / 2, y - 8, "koren", { anchor: "middle" }));
      if (root > 1) m.push(label("lt", at((root) / 2) + S / 2, y + 52, `levo: ${root - 1}`, { anchor: "middle" }));
      if (root < k) m.push(label("gt", at((root + 1 + k) / 2) + S / 2, y + 52, `desno: ${k - root}`, { anchor: "middle" }));
    }
    return m;
  }
  /** Polja 0..n; posle deset prelaze u nov red. `look(i)` vraća { text, state, sub }. */
  const PER = 10;
  function spots(n, top, look, gap = 66) {
    const inRow = Math.min(n + 1, PER), P = 72, S = P - 6, x0 = C - (inRow * P - 6) / 2, m = [];
    for (let i = 0; i <= n; i++) {
      const { text, state, sub } = look(i), x = x0 + (i % PER) * P, y = top + Math.floor(i / PER) * gap, long = String(text).length;
      m.push(label("i" + i, x + S / 2, y - 6, i, { anchor: "middle", size: 12 }), mark.cell("s" + i, x, y, S, 34, text, { state, sub, size: long > 11 ? 8 : long > 10 ? 9.5 : long > 8 ? 11 : long > 6 ? 13 : 16 }));
    }
    return m;
  }

  // ---------- zadatak ----------
  /** Sva stabla sa brojevima od low do high; id čvora je njegov broj. */
  function allTrees(low, high) {
    if (low > high) return [null];
    return range(high - low + 1).flatMap((i) => allTrees(low, low + i - 1).flatMap((left) => allTrees(low + i + 1, high).map((right) => ({ id: low + i, val: low + i, left, right }))));
  }
  const DRAWN = 4;
  function forest(list, n, look) {
    const cols = Math.min(5, list.length), lines = Math.ceil(list.length / cols), big = lines === 1, w = 140, h = 108;
    const o = big ? { size: 30, dx: 34, dy: 46 } : { size: 21, dx: 23, dy: 25 }, top = big ? 190 : 124;
    return list.flatMap((t, i) => {
      const state = look(i);
      return state ? tree.marks(t, { key: `t${i}`, x: C + ((i % cols) - (cols - 1) / 2) * w, y: top + Math.floor(i / cols) * h, ...o, look: (k) => ({ size: big ? 15 : 12, state: state === "root" ? (k === t ? "active" : "idle") : state, edge: state === "dim" ? "dim" : "idle" }) }) : [];
    });
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko različitih stabala pretrage postoji", height: 450,
    lead: "Dato je <b>n</b>. Koliko ima različitih <b>stabala pretrage</b> u kojima se svaki broj od 1 do n javlja tačno jednom?",
    frames({ n }) {
      const c = catalan(n), f = [], list = n <= DRAWN ? allTrees(1, n) : null;
      f.push({ n, shown: -1, say: `Treba rasporediti ${numbers(n)} u stablo pretrage: levo od svakog čvora su samo manji, a desno samo veći. Brojevi su uvek isti, menja se samo <b>oblik</b>.` });
      for (let r = 1; r <= n; r++) {
        if (n > 6 && r > 2 && r < n) { if (r === 3) f.push({ n, root: Math.ceil(n / 2), mid: true, say: `I tako redom. Za koren ${Math.ceil(n / 2)} je levo ${numbers(Math.ceil(n / 2) - 1)}, a desno ${n - Math.ceil(n / 2)}: ${num(c[Math.ceil(n / 2) - 1])} · ${num(c[n - Math.ceil(n / 2)])} = ${num(c[Math.ceil(n / 2) - 1] * c[n - Math.ceil(n / 2)])}.` }); continue; }
        const [a, b] = [c[r - 1], c[n - r]];
        f.push({ n, root: r, say: `Koren je ${r}. ${r === 1 ? (n === 1 ? "Drugih brojeva nema." : `Manjih brojeva nema, pa je leva strana prazna. Desno ${n - 1 === 1 ? "ide 1 broj" : `idu ostali, njih ${n - 1}`}.`) : `Levo ${plural(r - 1, "ide", "idu", "ide")} ${numbers(r - 1)}, a desno ${n - r || "nijedan"}.`} Takvih stabala je ${num(a * b)}.` });
      }
      f.push({ n, ok: true, answer: c[n], say: `${list ? "To su sva" : "Kad se sabere po svim korenima, ukupno ih je"}: <b>${num(c[n])}</b>. ${n > 1 ? "Nijedno se ne ponavlja, jer stabla sa različitim korenom ne mogu da budu ista." : ""}` });
      return f;
    },
    draw(f) {
      const { n } = f, c = catalan(n), m = [label("n", 24, 26, `n = ${n}`), ...strip(n, f.root, 50, { state: f.ok ? "found" : "idle" })];
      if (n <= DRAWN) { const list = allTrees(1, n); m.push(...forest(list, n, (i) => (f.ok ? "found" : !f.root ? null : list[i].val === f.root ? "root" : list[i].val < f.root ? "dim" : null))); }
      else if (f.root) m.push(strong("e", C, 190, `${num(c[f.root - 1])} · ${num(c[n - f.root])} = ${num(c[f.root - 1] * c[n - f.root])}`, { size: 24 }));
      if (f.ok) m.push(strong("a", n <= DRAWN ? W - 24 : C, n <= DRAWN ? 26 : 190, `ukupno: ${num(f.answer)}`, n <= DRAWN ? { anchor: "end" } : { size: 24 }));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Samo <b>broj</b> stabala, a ne i sama stabla. Srodan zadatak <a href="../leetcode_0095_unique_bst_2/index.html">Unique Binary Search Trees II</a> traži baš njih, i tamo je posla neizbežno onoliko koliko je rezultat velik. Ovde broj može da se izračuna bez ijednog napravljenog čvora.</p>
        <p>U ${concept("binarno-stablo-pretrage", "stablu pretrage")} je levo od svakog čvora sve manje, a desno sve veće. To važi za cela podstabla, a ne samo za decu.</p>`],
      ["Ograničenja", `
        <p>n je između 1 i <b>19</b>. Za n = 19 je odgovor 1.767.263.190, što još staje u <code>i32</code>. Za n = 20 bi bio preko šest i po milijardi.</p>`],
      ["Ključna misao", `
        <p>Kad se izabere <b>koren</b>, sve ostalo je određeno bez pitanja: brojevi manji od njega moraju levo, a veći desno. Ostaju dva manja zadatka iste vrste, i oni ne utiču jedan na drugi.</p>
        <p>Druga važna stvar: <b>nije bitno koji su brojevi, nego koliko ih je</b>. Od 5, 6, 7 može da se napravi tačno onoliko stabala koliko i od 1, 2, 3. Zato je dovoljno pamtiti odgovor za svaku veličinu.</p>
        <pre>C(n) = C(0)·C(n−1) + C(1)·C(n−2) + … + C(n−1)·C(0)</pre>`],
      ["Gde su zamke", `
        <ul><li><b>Prazna strana je jedan način, a ne nula.</b> C(0) = 1. Sa nulom bi stablo čiji je koren najmanji broj nestalo iz zbira, a za njim i sve ostalo.</li>
        <li><b>Množi se, ne sabira.</b> Ako levo može na 2 načina, a desno na 5, stabala je 10: svako levo ide sa svakim desnim.</li>
        <li><b>Nije broj redosleda.</b> Brojeva 1, 2, 3 ima 6 redosleda, a stabala samo 5. Redosledi 2, 1, 3 i 2, 3, 1, ubacivani redom, daju isto stablo.</li></ul>`],
      ["Šta ovaj zadatak uči", `
        <p>Odgovori 1, 2, 5, 14, 42 su ${concept("katalanovi-brojevi", "Katalanovi brojevi")}, isti oni koji broje rasporede zagrada u zadatku <a href="../leetcode_0022_generate_parentheses/index.html">Generate Parentheses</a>. Četiri rešenja idu od pravila prepisanog u kod, preko tabele, do formule, a treće pokazuje <b>zašto</b> su stabla, zagrade i putevi po mreži isto pitanje.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const calls = (n) => (n <= 1 ? 1 : 5 * 3 ** (n - 2));
  const SMALL = 4;
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Pravilo prepisano u kod", height: 350,
    time: "O(3ⁿ)", space: "O(n)",
    lead: "Za svaki koren se prebroje leva i desna stabla, i to ponovnim pozivom iste funkcije. Ista veličina se zato računa mnogo puta.",
    pro: "Kod je isti kao pravilo, i odmah se vidi da je tačan", con: "Za n = 19 ima preko 600 miliona poziva",
    why: [["Prednost", "Jedan uslov i jedan zbir."], ["Mana", "Svaki novi broj utrostruči posao."]],
    frames({ n }) {
      const c = catalan(n), f = [], SUM = "count(smaller) * count(nodes - 1 - smaller)", STOP = "if nodes <= 1 {";
      const asked = Array(n + 1).fill(0), known = Array(n + 1).fill(null);
      let total = 0;
      const snap = (o) => f.push({ n, asked: [...asked], known: [...known], total, ...o });
      if (n === 1) {
        asked[1] = 1; total = 1; known[1] = 1;
        snap({ k: 1, hl: [STOP], ok: true, answer: 1, say: "Za jedan broj se odmah vraća 1. Odgovor je <b>1</b>." });
        return f;
      }
      // Za veliko n pozivi se ne prolaze jedan po jedan, nego se saberu: work[k][j] je koliko puta poziv za k pita za j.
      const work = [];
      for (let k = 0; k <= n; k++) {
        work.push(Array(n + 1).fill(0));
        work[k][k] = 1;
        if (k > 1) for (let i = 0; i < k; i++) for (let j = 0; j <= i; j++) work[k][j] += 2 * work[i][j];
      }
      const count = (k) => work[k].forEach((times, j) => { asked[j] += times; total += times; if (times) known[j] = c[j]; });
      const run = (k, depth) => {
        asked[k]++; total++;
        if (k <= 1) { known[k] = 1; return; }
        const again = asked[k] > 1;
        snap({ k, again, hl: ["(0..nodes)"], say: again ? `Opet pitanje za ${numbers(k)}, i to ${asked[k]}. put. Odgovor ${num(c[k])} je već jednom izračunat, ali ga niko nije zapisao.` : depth === 0 ? `Početno pitanje: ${numbers(k)}. Svaki od njih redom postaje koren.` : `Novo pitanje, za ${numbers(k)}. I ono se deli po korenu.` });
        let sum = 0;
        for (let i = 0; i < k; i++) {
          if (n <= SMALL) { run(i, depth + 1); run(k - 1 - i, depth + 1); } else { count(i); count(k - 1 - i); }
          sum += c[i] * c[k - 1 - i];
          if (depth === 0 || (n <= SMALL && k > 2)) snap({ k, root: i + 1, sum, parts: [c[i], c[k - 1 - i]], hl: [SUM], say: `${depth ? `Za ${numbers(k)}, k` : "K"}oren ${i + 1}: načina za levu stranu je ${num(c[i])}, a za desnu ${num(c[k - 1 - i])}, pa je proizvod ${num(c[i] * c[k - 1 - i])}. Zbir do sada: ${num(sum)}.${i === 0 && depth === 0 ? " Prazna leva strana se broji kao <b>jedan</b> način." : ""}` });
        }
        known[k] = c[k];
        if (k === 2 && n <= SMALL) snap({ k, sum, hl: [".sum()"], say: `Za dva broja: 1 · 1 + 1 · 1 = 2. Koren je manji ili veći.` });
      };
      run(n, 0);
      const most = asked.indexOf(Math.max(...asked.slice(2).concat(0)), 2);
      snap({ ok: true, answer: c[n], hl: [".sum()"], say: `Odgovor je <b>${num(c[n])}</b>. Poziva je bilo ${num(total)}, a različitih pitanja samo ${n + 1}.${most > 1 && asked[most] > 1 ? ` Za ${numbers(most)} je pitano ${times(asked[most])}.` : ""}` });
      return f;
    },
    draw(f) {
      const m = [label("t", 24, 26, `poziva: ${num(f.total)}`)];
      if (f.k) m.push(...strip(f.k, f.root, 60, { state: f.again ? "compare" : "active" }));
      if (f.parts) m.push(strong("e", C, 152, `${num(f.parts[0])} · ${num(f.parts[1])} = ${num(f.parts[0] * f.parts[1])}`));
      if (f.sum) m.push(label("z", W - 24, 26, `zbir: ${num(f.sum)}`, { anchor: "end" }));
      if (f.ok) m.push(strong("a", C, 100, `C(${f.n}) = ${num(f.answer)}`, { size: 24 }));
      m.push(label("c", C, 182, "broj stabala po veličini, a ispod: koliko puta je pitano", { anchor: "middle" }));
      m.push(...spots(f.n, 208, (i) => ({ text: f.known[i] == null ? "" : num(f.known[i]), state: f.ok && i === f.n ? "found" : i === f.k ? "active" : f.known[i] == null ? "ghost" : f.asked[i] > 1 ? "compare" : "seen", sub: f.asked[i] ? f.asked[i] > 999999 ? `${Math.round(f.asked[i] / 1e6)} mil.` : f.asked[i] > 99999 ? `${num(Math.round(f.asked[i] / 1e5) / 10)} mil.` : `${num(f.asked[i])}×` : "" }), 80));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pravilo iz zadatka se prepiše u funkciju. Za svaki koren levo ostane ${code("smaller")} brojeva, a desno ${code("nodes - 1 - smaller")}. Ista funkcija prebroji oba dela, rezultati se pomnože, a proizvodi se saberu po svim korenima.</p>
        <p>To je ${concept("rekurzija", "rekurzija")} u najčistijem obliku: zadatak se svede na manje zadatke iste vrste, sve do onih koji se rešavaju bez razmišljanja.</p>`],
      ["Zašto je tačno", `
        <p>Svako stablo ima tačno jedan koren, pa pripada tačno jednom sabirku. Za dati koren su leva i desna strana nezavisne, pa je broj parova proizvod. Nijedno stablo nije ni propušteno ni brojano dvaput.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(3<sup>n</sup>).</b> Poziv za n pokrene po dva poziva za svaku manju veličinu. Kad se to raspiše, ispada da poziv za n napravi tačno tri puta više posla nego poziv za n − 1: 5, 15, 45, 135… Za n = 19 je to ${num(calls(19))} poziva.</p>
        <p>Zanimljivo je da je to <b>manje</b> od broja stabala: 1.767.263.190. Rekurzija ne pravi stabla, nego samo množi, pa ume da bude i brža od nabrajanja. I dalje je daleko previše.</p>
        <p><b>Memorija, O(n)</b>, za pozive koji čekaju. Dubina je najviše n.</p>`],
      ["Gde se gubi vreme", `
        <p>Različitih pitanja ima samo n + 1, a na svako se odgovara iznova svaki put kad se postavi. Na sceni se ispod svakog polja vidi koliko je puta pitano. Dovoljno je zapisati odgovor prvi put, i sve ostalo otpada. To radi sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(0..nodes).map(…).sum()")} čita se isto kao matematički zbir. Tip rezultata za ${concept("sum-i-product", "<code>sum</code>")} Rust ovde vidi iz tipa funkcije.</li>
        <li>Funkcija ${code("count")} je unutar glavne. Na LeetCode-u je glavna deo strukture <code>Solution</code>, pa bi za poziv same sebe morala da se piše kao ${code("Self::num_trees")}.</li>
        <li>Ukupan zbir za n do 19 staje u <code>i32</code>. Svaki proizvod je deo tog zbira, pa ni on ne može da prekorači.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela", file: "table", title: "Svaka veličina se izračuna jednom", height: 330,
    time: "O(n²)", space: "O(n)",
    lead: "Veličine se obrađuju od manjih ka većim. Kad dođe red na jednu, sve što joj treba već stoji u tabeli.",
    pro: "Samo pravilo i jedan niz, bez ijedne formule koju treba znati", con: "Za svaku veličinu prolazi kroz sve manje",
    why: [["Prednost", "Radi i kad se pravilo malo promeni, na primer kad je visina ograničena."], ["Mana", "Dve ugnežđene petlje za ono što formula uradi jednom."]],
    frames({ n }) {
      const c = catalan(n), f = [], SUM = "trees[smaller] * trees[count - 1 - smaller]", known = [1];
      f.push({ n, known: [1], now: 0, hl: ["trees[0] = 1;"], say: "Nula brojeva daje jedno stablo, prazno. Sve ostalo se gradi odavde." });
      for (let k = 1; k <= n; k++) {
        const all = n <= 4 && k > 1;
        if (all) {
          let sum = 0;
          for (let i = 0; i < k; i++) {
            sum += c[i] * c[k - 1 - i];
            f.push({ n, known: [...known], k, root: i + 1, sum, pair: [i, k - 1 - i], hl: [SUM], say: `${numbers(k)[0].toUpperCase() + numbers(k).slice(1)}, koren ${i + 1}: levo ${i}, desno ${k - 1 - i}. U tabeli piše ${num(c[i])} i ${num(c[k - 1 - i])}, pa se dodaje ${num(c[i] * c[k - 1 - i])}.${k === 2 && i === 0 ? " Ništa se ne računa ponovo, oba broja se samo pročitaju." : ""}` });
          }
        }
        known.push(c[k]);
        const terms = range(k).map((i) => `${num(c[i])}·${num(c[k - 1 - i])}`);
        f.push({ n, known: [...known], k, now: k, use: !all, hl: ["trees[count] = (0..count)"], say: `C(${k}) = ${terms.length > 6 ? [...terms.slice(0, 3), "…", terms.at(-1)].join(" + ") : terms.join(" + ")} = <b>${num(c[k])}</b>.${k === 1 ? " Jedan broj je sam koren, a obe strane su prazne." : k === 6 ? " Sabirci su u ogledalu isti: prvi i poslednji, drugi i pretposlednji." : ""}` });
      }
      f.push({ n, known: [...known], ok: true, answer: c[n], hl: ["    trees[n]"], say: `Poslednje polje je odgovor: <b>${num(c[n])}</b>. Bilo je ${num((n * (n + 1)) / 2)} množenja, prema ${num(calls(n))} ${plural(calls(n), "pozivu", "poziva", "poziva")} kod rekurzije.` });
      return f;
    },
    draw(f) {
      const m = [];
      if (f.k) m.push(...strip(f.k, f.root, 60));
      if (f.pair) { const [a, b] = f.pair.map((i) => f.known[i]); m.push(strong("e", C, 152, `${num(a)} · ${num(b)} = ${num(a * b)}`), label("z", W - 24, 26, `zbir: ${num(f.sum)}`, { anchor: "end" })); }
      if (f.ok) m.push(strong("a", C, 100, `C(${f.n}) = ${num(f.answer)}`, { size: 24 }));
      m.push(label("c", C, 182, "trees: broj stabala po veličini", { anchor: "middle" }));
      m.push(...spots(f.n, 208, (i) => ({ text: f.known[i] == null ? "" : num(f.known[i]), state: f.ok && i === f.n ? "found" : i === f.now ? "active" : f.pair ? (f.pair.includes(i) ? "compare" : i === f.k ? "active" : f.known[i] == null ? "ghost" : "seen") : f.known[i] == null ? "ghost" : f.use && i < f.k ? "compare" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rekurzija postavlja samo n + 1 različito pitanje. Ako se odgovori zapisuju u niz, svako se računa jednom. A pošto odgovor za neku veličinu zavisi isključivo od manjih, niz može da se popuni redom, običnom petljom, i rekurzija više nije ni potrebna.</p>
        <p>To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: isti zbir kao u prethodnom rešenju, samo drugi redosled računanja.</p>`],
      ["Zašto je tačno", `
        <p>U krugu za ${code("count")} se čitaju mesta ${code("smaller")} i ${code("count - 1 - smaller")}. Oba su manja od ${code("count")}, pa su već popunjena. Pravilo je isto kao u rekurziji, a ono je već obrazloženo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za veličinu k ima k množenja, dakle ukupno n(n + 1) / 2. Za n = 19 je to 190 množenja umesto preko 600 miliona poziva.</p>
        <p><b>Memorija, O(n)</b>, za niz od n + 1 brojeva. Ovde se ne može svesti na nekoliko promenljivih, jer svaki novi član koristi <b>sve</b> prethodne, a ne samo poslednje.</p>`],
      ["Simetrija", `
        <p>Koren 1 i koren n daju isti broj stabala, jer je jedno ogledalo drugog. Isto važi za 2 i n − 1, i tako redom. Zbir bi zato mogao da se izračuna do pola, pa udvostruči, uz pažnju na srednji član kad je count neparan. Posao se prepolovi, a složenost ostaje ista.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("trees[count] = (0..count).map(…).sum()")} čita iz niza i upisuje u njega. Rust to dopušta, jer se desna strana izračuna do kraja pre nego što upis počne, pa pozajmica za čitanje do tada prestane.</li>
        <li>Indeksi su ${code("usize")}, a vrednosti ${code("i32")}. Tip elemenata se vidi iz poslednjeg reda: funkcija vraća ${code("i32")}.</li></ul>`],
    ],
  };

  // ---------- 3. putevi ----------
  const GRID = 7;
  /** Uravnoteženo stablo kao primer; preorder ga pretvara u niz koraka (čvor ili praznina). */
  const balanced = (low, high) => { if (low > high) return null; const mid = (low + high) >> 1; return { id: mid, val: mid, left: balanced(low, mid - 1), right: balanced(mid + 1, high) }; };
  function walk(root) { const out = []; const go = (t) => { if (!t) return out.push("praznina"); out.push("čvor"); go(t.left); go(t.right); }; go(root); out.pop(); return out; }
  /** ways(nodes, gaps) za ceo trougao. */
  function triangle(n) { const t = [[1]]; for (let i = 1; i <= n; i++) { const r = [1]; for (let j = 1; j <= i; j++) r.push(r[j - 1] + (t[i - 1][j] ?? 0)); t.push(r); } return t; }
  const paths = {
    id: "putevi", tab: "3. Putevi", name: "Putevi", file: "paths", title: "Stablo kao put ispod dijagonale", height: 350, fromLeft: true,
    time: "O(n²)", space: "O(n)",
    lead: "Obilazak stabla se zapiše kao niz koraka: naiđen <b>čvor</b> ili naiđeno <b>prazno mesto</b>. Broj stabala je onda broj dozvoljenih puteva, a oni se broje samim sabiranjem.",
    pro: "Samo sabiranja; pokazuje vezu sa zagradama i putevima po mreži", con: "Traži prevod zadatka u drugi oblik, a složenost je ista kao kod tabele",
    why: [["Prednost", "Nema množenja, pa radi i sa brojevima koji se teško množe."], ["Ključ", "Praznih mesta nikad ne sme da bude više nego čvorova."]],
    frames({ n }) {
      const t = triangle(n), f = [], FIRST = "ways[0] = 1;", ADD = "ways[gaps] += ways[gaps - 1];", EDGE = "ways[nodes] = ways[nodes - 1];";
      const spot = (i, j) => `${i} ${plural(i, "čvor", "čvora", "čvorova")} i ${j} ${plural(j, "praznina", "praznine", "praznina")}`;
      if (n <= GRID) {
        const steps = walk(balanced(1, n)); let i = 0, j = 0; const road = [[0, 0]];
        for (const s of steps) { if (s === "čvor") i++; else j++; road.push([i, j]); }
        f.push({ n, road, demo: true, done: [], hl: [FIRST], say: `Stablo desno se obilazi redom <b>koren, levo, desno</b>. Svaki čvor je korak udesno, a svako prazno mesto korak nadole. Poslednja praznina se ne piše, jer je uvek tu. Tako ovo stablo postaje jedan put do donjeg desnog ugla.` });
      }
      f.push({ n, done: [[0, 0]], col: 0, at: [0, 0], hl: [FIRST], say: n <= GRID ? "Broji se koliko puteva vodi do svakog polja. Do početka vodi jedan. Polja iznad dijagonale ne postoje: praznina ne sme da bude više od čvorova, jer bi stablo do tada već bilo završeno." : `Broji se na koliko načina obilazak može da stigne do zadatog broja čvorova i praznina. Za n = ${n} se crta samo niz ${code("ways")}, a za n do ${GRID} cela tabela.` });
      const done = [[0, 0]];
      for (let i = 1; i <= n; i++) {
        const each = n <= 4;
        done.push([i, 0]);
        for (let j = 1; j < i; j++) {
          done.push([i, j]);
          if (each) f.push({ n, done: [...done], col: i, at: [i, j], from: [[i - 1, j], [i, j - 1]], hl: [ADD], say: `${spot(i, j)[0].toUpperCase() + spot(i, j).slice(1)}: poslednji korak je bio čvor (${t[i - 1][j]}) ili praznina (${t[i][j - 1]}). Ukupno ${t[i][j]}.` });
        }
        done.push([i, i]);
        f.push({ n, done: [...done], col: i, at: [i, i], from: [[i, i - 1]], hl: each || i === 1 ? [EDGE] : [ADD, EDGE], say: each || i === 1 ? `Na dijagonalu vodi samo praznina, pa se ${num(t[i][i])} prepisuje.${i === 1 ? ` To je C(1) = 1.` : ` I to je C(${i}): na dijagonali stoje Katalanovi brojevi.`}` : `Za ${i} ${plural(i, "čvor", "čvora", "čvorova")} se niz popuni sleva nadesno${n <= GRID ? ", na slici odozgo nadole" : ""}: svako mesto dobije zbir starog broja i levog suseda. Na kraju je C(${i}) = <b>${num(t[i][i])}</b>.` });
      }
      f.push({ n, done, col: n, at: [n, n], ok: true, answer: t[n][n], hl: ["    ways[n]"], say: `${n <= GRID ? "U uglu" : "Na poslednjem mestu"} je odgovor: <b>${num(t[n][n])}</b>. U memoriji je sve vreme bio samo jedan niz od ${n + 1} ${plural(n + 1, "broja", "broja", "brojeva")}.` });
      return f;
    },
    draw(f) {
      const { n } = f, t = triangle(n), has = new Set(f.done.map(String)), from = new Set((f.from ?? []).map(String)), m = [];
      if (n > GRID) {
        m.push(label("c", C, 70, `ways posle ${f.col} ${plural(f.col, "čvora", "čvora", "čvorova")}; iznad polja je broj praznina`, { anchor: "middle" }));
        m.push(...spots(n, 106, (j) => ({ text: j <= f.col ? num(t[f.col][j]) : "", state: j > f.col ? "ghost" : j === f.col ? (f.ok ? "found" : "active") : "seen" })));
        return m;
      }
      const P = 56, Q = 36, x0 = 92, y0 = 56, road = new Set((f.road ?? []).map(String));
      m.push(label("ch", x0, 18, "čvorova"), label("ph", 14, y0 - 12, "praznina"));
      for (let i = 0; i <= n; i++) {
        m.push(label("x" + i, x0 + i * P + 25, y0 - 12, i, { anchor: "middle", size: 12 }), label("y" + i, x0 - 14, y0 + i * Q + 20, i, { anchor: "end", size: 12 }));
        for (let j = 0; j <= i; j++) {
          const k = `${i},${j}`, on = has.has(k);
          m.push(mark.cell(`g${i}_${j}`, x0 + i * P, y0 + j * Q, P - 6, Q - 6, on ? num(t[i][j]) : "", { size: 15, state: f.demo ? (road.has(k) ? "active" : "ghost") : !on ? "ghost" : f.ok && i === n && j === n ? "found" : String(f.at) === k ? "active" : from.has(k) ? "compare" : i < f.col ? "dim" : "seen" }));
        }
      }
      if (f.demo) m.push(...tree.marks(balanced(1, n), { x: 636, y: 90, dx: 32, dy: 54, size: 30, width: 210 }), label("dt", 636, 54, "primer stabla", { anchor: "middle" }));
      else if (!f.ok) m.push(label("d1", 736, 300, "bledo: stariji stub,", { anchor: "end" }), label("d2", 736, 318, "više nije u memoriji", { anchor: "end" }));
      if (f.ok) m.push(strong("a", 660, 120, `C(${n}) = ${num(f.answer)}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Obiđi stablo redom koren, levo, desno, i beleži samo dve stvari: „ovde je čvor“ i „ovde nema ničega“. Za stablo sa korenom 2 i decom 1 i 3 se dobije</p>
        <pre>čvor, čvor, praznina, praznina, čvor, praznina, (praznina)</pre>
        <p>Iz tog zapisa stablo može ponovo da se sastavi, i to samo na jedan način. Brojevi nisu ni potrebni: u stablu pretrage ih oblik potpuno određuje. Dakle, <b>koliko ispravnih zapisa, toliko stabala</b>.</p>`],
      ["Koji su zapisi ispravni", `
        <p>Stablo sa n čvorova ima tačno n + 1 praznih mesta. Svaki čvor popuni jedno prazno mesto i otvori dva nova, pa se broj otvorenih mesta poveća za jedan. Praznina ga smanji za jedan. Na početku je otvoreno jedno mesto, za koren.</p>
        <p>Dok obilazak traje, bar jedno mesto mora da bude otvoreno. To znači da praznina do sada <b>ne sme biti više od čvorova</b>. Poslednja praznina zatvara stablo i uvek je tu, pa se izostavlja, i ostaje po n koraka svake vrste.</p>`],
      ["Isto pitanje u tri oblika", `
        <p>Zameni „čvor“ otvorenom zagradom, a „praznina“ zatvorenom, i dobiju se tačno ispravni rasporedi iz zadatka <a href="../leetcode_0022_generate_parentheses/index.html#vracanje">Generate Parentheses</a>: ni u jednom trenutku ne sme da bude više zatvorenih.</p>
        <p>Zameni ih koracima udesno i nadole, i dobije se ${concept("kretanje-po-mrezi", "kretanje po mreži")} iz zadatka <a href="../leetcode_0062_unique_paths/index.html#jedan_red">Unique Paths</a>, samo što put ne sme da pređe dijagonalu. Petlja je skoro ista: tamo je unutrašnja išla do kraja reda, a ovde staje na dijagonali.</p>`],
      ["Zašto je dovoljan jedan niz", `
        <p>Do polja se stiže ili čvorom, iz prethodnog stuba, ili prazninom, iz istog stuba. Pre upisa u ${code("ways[gaps]")} stoji broj iz prethodnog stuba, a ${code("ways[gaps - 1]")} je već nov. Njihov zbir je baš ono što treba. Taj postupak ima svoju stranicu: ${concept("jedan-red-tabele", "Jedan red tabele")}.</p>
        <p>Na dijagonalu se ne može stići čvorom, jer bi pre toga praznina bilo više. Zato se tu broj samo prepiše.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²):</b> za n = 19 je to 171 sabiranje i 19 prepisivanja. <b>Memorija, O(n)</b>, za jedan niz.</p>
        <p>Broj koraka je skoro isti kao kod tabele, samo su množenja zamenjena sabiranjima. Na današnjem procesoru su oba jeftina, pa prava prednost ovog rešenja nije brzina, nego uvid.</p>`],
      ["Odakle onda formula", `
        <p>Puteva bez ikakvog uslova ima „2n nad n“, jer se bira kojih n od 2n koraka je udesno. Onih koji bar jednom pređu dijagonalu ima „2n nad n + 1“: preslikaj ostatak takvog puta u ogledalu, i završiće uvek u istom, pomerenom uglu. Razlika ta dva broja je</p>
        <pre>C(n) = (2n nad n) / (n + 1)</pre>
        <p>i iz nje sledi poslednje rešenje.</p>`],
    ],
  };

  // ---------- 4. formula ----------
  const formula = {
    id: "formula", tab: "4. Formula", name: "Formula", file: "formula", title: "Svaki broj iz prethodnog", height: 330, best: true, technique: [],
    time: "O(n)", space: "O(1)",
    lead: "Katalanovi brojevi imaju i direktnu vezu: C(k) se dobija iz C(k − 1) jednim množenjem i jednim deljenjem.",
    pro: "Jedna petlja, jedna promenljiva, najbrže za sve osim najmanjih n", con: "Formula se iz zadatka ne vidi, pa treba znati da su to Katalanovi brojevi",
    why: [["Zašto je izabrano", "Najbolja složenost, bez dodatne memorije, a u merenju brže od obe tabele za svako n."], ["Zamka", "Proizvod pre deljenja ne staje u <code>i32</code>, pa se računa u <code>u64</code>."]],
    frames({ n }) {
      const c = catalan(n), f = [], STEP = "trees = trees * (4 * k - 2) / (k + 1);";
      f.push({ n, k: 0, hl: ["let mut trees: u64 = 1;"], say: "Kreće se od C(0) = 1: bez ijednog broja postoji samo prazno stablo." });
      for (let k = 1; k <= n; k++) {
        const p = c[k - 1] * (4 * k - 2);
        if (n <= 6) f.push({ n, k, half: true, hl: [STEP], say: `k = ${k}: prvo množenje, ${num(c[k - 1])} · ${4 * k - 2} = ${num(p)}.${k === 1 ? " Činilac je 4k − 2, dakle 2, 6, 10, 14…" : ""}` });
        f.push({ n, k, hl: [STEP], say: n <= 6 ? `Pa deljenje: ${num(p)} / ${k + 1} = <b>${num(c[k])}</b>.${k === 3 && c[2] % 4 ? ` Obrnutim redom bi bilo 2 / 4, što je u celim brojevima nula.` : k === 1 ? " Deli se uvek bez ostatka." : ""}` : `k = ${k}: ${num(c[k - 1])} · ${4 * k - 2} / ${k + 1} = <b>${num(c[k])}</b>.${p > 2147483647 ? ` Proizvod ${num(p)} ne bi stao u <code>i32</code>.` : ""}` });
      }
      f.push({ n, k: n, ok: true, answer: c[n], hl: ["trees as i32"], say: `Posle ${n} ${plural(n, "kruga", "kruga", "krugova")} odgovor je <b>${num(c[n])}</b>. Nijedno stablo nije napravljeno, i ništa osim jednog broja nije pamćeno.` });
      return f;
    },
    draw(f) {
      const { n, k } = f, c = catalan(n), m = [], box = (key, x, w, t, text, state) => [label("l" + key, x + w / 2, 62, t, { anchor: "middle" }), mark.cell("b" + key, x, 72, w, 46, text, { state, size: String(text).length > 12 ? 14 : 18 })];
      if (k && !f.ok) {
        const p = c[k - 1] * (4 * k - 2);
        m.push(...box("a", 30, 140, `C(${k - 1})`, num(c[k - 1]), "seen"), strong("x", 190, 102, "·"), ...box("f", 210, 80, "4k − 2", 4 * k - 2, f.half ? "compare" : "seen"), strong("q", 310, 102, "="), ...box("p", 330, 170, "proizvod", num(p), f.half ? "active" : "seen"));
        if (!f.half) m.push(strong("d", 518, 102, "/"), ...box("g", 536, 54, "k + 1", k + 1, "compare"), strong("r", 606, 102, "="), ...box("c", 622, 116, `C(${k})`, num(c[k]), "active"));
      } else m.push(strong("s", C, 102, f.ok ? `C(${n}) = ${num(c[n])}` : "C(0) = 1", { size: 24 }));
      m.push(label("c", C, 182, "u memoriji je samo poslednji broj; bledi su samo radi prikaza", { anchor: "middle" }));
      const last = f.half ? k - 1 : k;
      m.push(...spots(n, 208, (i) => ({ text: i <= last ? num(c[i]) : "", state: i > last ? "ghost" : i === last ? (f.ok ? "found" : "active") : "dim" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pravilo iz zadatka gradi svaki broj od svih prethodnih. Za ${concept("katalanovi-brojevi", "Katalanove brojeve")} postoji i kraća veza, samo sa jednim:</p>
        <pre>C(k) = C(k − 1) · 2(2k − 1) / (k + 1)</pre>
        <p>Kreće se od C(0) = 1, i posle n krugova stoji odgovor.</p>`],
      ["Odakle formula", `
        <p>Iz oblika C(k) = (2k nad k) / (k + 1), do kog se dolazi u prethodnom rešenju. ${concept("binomni-koeficijenti", "Binomni koeficijent")} „2k nad k“ je (2k)! / (k! · k!). Kad se podeli onim za k − 1, skoro sve se skrati:</p>
        <pre>(2k nad k) / (2k−2 nad k−1) = 2k · (2k − 1) / (k · k) = 2(2k − 1) / k</pre>
        <p>Deljenje sa k + 1 umesto sa k dodaje još činilac k / (k + 1). Kad se pomnoži, k se skrati i ostane 2(2k − 1) / (k + 1). Isti broj je u kodu zapisan kao 4k − 2.</p>`],
      ["Zašto redosled računa nije svejedan", `
        <p>Rezultat je uvek ceo broj, ali razlomak 2(2k − 1) / (k + 1) obično nije. Zato se <b>prvo množi, pa deli</b>. Za k = 3 je 2 · 10 / 4 = 5. Da se prvo podeli 2 / 4, celobrojno bi ispala nula, i sve posle toga bi bilo nula.</p>
        <p>Isti redosled je bio važan i u <a href="../leetcode_0062_unique_paths/index.html#formula">formuli za Unique Paths</a>, gde se takođe množi i deli u svakom krugu.</p>`],
      ["Zamka: prekoračenje", `
        <p>Odgovor za n = 19 staje u <code>i32</code>, ali međurezultat ne. U poslednjem krugu je 477.638.700 · 74 = 35.345.263.800, oko šesnaest puta preko granice. Zato je promenljiva ${code("u64")}, a tek se na kraju pretvara u traženi tip. U ${code("u64")} bi ovaj postupak radio do n = 33.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> za n = 19 tačno 19 množenja i 19 deljenja. <b>Memorija, O(1)</b>, jedan broj.</p>
        <p>Deljenje je pritom daleko najskuplja računska operacija koju procesor ima, i krugovi se ne mogu preklopiti, jer svaki čeka prethodni. Zato formula nije deset puta brža od tabele, iako ima deset puta manje koraka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("1..=n as u64")} čita se kao 1..=(n as u64), jer ${code("as")} veže jače od opsega. Tako je i ${code("k")} odmah ${code("u64")}, pa u petlji nema pretvaranja.</li>
        <li>${code("trees as i32")} bi prevelik broj prećutno odsekao. Ovde je to bezbedno samo zato što zadatak ograničava n. Kad takve garancije nema, bolji je ${concept("try-from", "<code>try_from</code>")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 96, title: "Unique Binary Search Trees", difficulty: "Srednje", url: "https://leetcode.com/problems/unique-binary-search-trees/",
    meta: {
      date: "2026-12-13", card: "samo vežba: broj oblika stabala je samo formula", summary: "Broj različitih stabala pretrage sa brojevima od 1 do n",
      topics: ["Binary search tree", "Binomial coefficients", "Catalan numbers", "Grid traversal", "Math", "Recursion"],
      techniques: ["Dynamic programming", "Brute force", "Rolling array", "Recursion"],
      structures: ["Vec"],
      rust: ["sum and product"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "Četiri broja", values: { n: "4" } },
        { label: "LeetCode 1", values: { n: "3" } },
        { label: "LeetCode 2", values: { n: "1" } },
        { label: "Dva broja", values: { n: "2" } },
        { label: "Sedam brojeva", values: { n: "7" } },
        { label: "Najveće n", values: { n: "19" } },
      ],
      parse(v) {
        const s = v.n.trim();
        if (!/^\d+$/.test(s)) throw new Error("n: potreban je ceo broj.");
        const n = Number(s);
        if (n < 1 || n > 19) throw new Error("n mora da bude od 1 do 19. Za 20 odgovor više ne staje u i32.");
        return { n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * (rnd() < 0.9 ? 8 : 19)) }),
      // Nezavisno od scena: (2n nad n) - (2n nad n + 1).
      valid({ n }, v) {
        const choose = (a, b) => { let r = 1n; for (let i = 1n; i <= BigInt(b); i++) r = (r * (BigInt(a - b) + i)) / i; return r; };
        return BigInt(v) === choose(2 * n, n) - choose(2 * n, n + 1);
      },
    },
    scenes: [task, recursive, table, paths, formula],
    compare: {
      nLabel: "broj čvorova", race: [4, 7, 10, 13],
      layouts: [["mixed", "svaki poziv drugo n"], ["same", "uvek isto n"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. U prvom rasporedu je n u svakom pozivu nasumično, od 4n / 5 do n, pa procesor ne može da nauči broj krugova napamet. U drugom je uvek isto. Rekurzija nije merena preko 13, jer svaki novi broj utrostruči vreme.",
      verdictTitle: "Izabrano: formula",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v)), ratio = (a, b) => num(Math.round((a / b) * 10) / 10);
        const g = at("mixed", 19), s = at("same", 13), others = { recursive: "rekurzije", table: "tabele", paths: "puteva" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((r) => Object.keys(others).filter((k) => r[k] != null && r.formula > r[k] * 1.05).map((k) => ({ l, n: r.n, k, mine: r.formula, his: r[k] }))));
        return `<p>Za najveće dozvoljeno n = 19 traje ${round(g.formula)} ns, nema nijedan niz i staje u jednu petlju. Ima i najbolju složenost, O(n) prema O(n²), pa su i pravilo i merenje na istoj strani.</p>
        <ul><li><b>Zašto ne tabela:</b> za n = 19 traje ${round(g.table)} ns, ${ratio(g.table, g.formula)} puta duže. Ipak, to je rešenje koje se može izvesti iz samog zadatka, bez znanja o Katalanovim brojevima. Ako formulu ne pamtiš, napiši tabelu.</li>
        <li><b>Zašto ne putevi:</b> ${round(g.paths)} ns, približno kao tabela. Vrede zbog uvida, a ne zbog brzine.</li>
        <li><b>Zašto ne rekurzija:</b> već za n = 13 traje ${round(s.recursive / 1e6)} ms, prema ${round(s.formula)} ns kod formule. Za n = 19 bi bilo još 729 puta više.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `samo na najmanjim n, i to za nekoliko nanosekundi: ${lost.map((x) => `od ${others[x.k]} za n = ${x.n} (${round(x.mine)} prema ${round(x.his)} ns${x.l === "same" ? ", uvek isto n" : ""})`).join("; ")}.` : "na izmerenim veličinama nigde."}</li></ul>`;
      },
      article: [
        ["Kako se rešenja nadovezuju", `
          <ol><li><b>Rekurzija</b> je samo pravilo: izaberi koren, pomnoži strane, saberi.</li>
          <li><b>Tabela</b> primećuje da različitih pitanja ima samo n + 1.</li>
          <li><b>Putevi</b> prevode stablo u niz koraka, pa zbir proizvoda zamene sabiranjem dva suseda.</li>
          <li><b>Formula</b> primećuje da se tako dobijeni putevi broje i bez tabele, preko ${concept("binomni-koeficijenti", "binomnih koeficijenata")}.</li></ol>
          <p>Isti lanac se vidi i u zadatku <a href="../leetcode_0062_unique_paths/index.html">Unique Paths</a>: rekurzija, pamćenje, jedan red, pa formula.</p>`],
        ["Zašto dve tabele rade skoro isto", `
          <p>Obe imaju oko n² / 2 koraka. Jedna u svakom množi i sabira, a druga samo sabira. Množenje celih brojeva danas košta nekoliko taktova, a procesor ih može preklopiti, pa razlika skoro nestane. Kod puteva je uz to svaki korak vezan za prethodni, jer čita upravo upisan broj.</p>
          <p>Na malim n obe plaćaju i zauzimanje memorije za niz. Zato su im linije na početku vodoravne, a formula, koja ništa ne zauzima, kreće mnogo niže.</p>`],
        ["Kako čitati grafikon", `
          <p>Osa je logaritamska, a linija rekurzije ipak ide sve strmije. To je znak eksponencijalnog rasta. Ostale tri su blizu jedna drugoj: razlika između O(n) i O(n²) postaje velika tek kad je n veliko, a ovde je najviše 19.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Kad prepoznaš 1, 2, 5, 14:</b> formula.</li>
          <li><b>Kad ne prepoznaš:</b> tabela. Pravilo se izvede za minut, a dovoljno je brza za svako dozvoljeno n.</li>
          <li><b>Kad se traži ostatak pri deljenju velikim brojem:</b> tabela ili putevi. U formuli se deli, a posle uzimanja ostatka obično deljenje više nije dozvoljeno.</li>
          <li><b>Kad su potrebna i sama stabla:</b> <a href="../leetcode_0095_unique_bst_2/index.html">Unique Binary Search Trees II</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Isto računanje kao u tabeli, samo odozgo nadole. ${concept("memoizacija", "Pamćenje")} je korisno kad se ne zna koja će pitanja biti postavljena, a ovde se postave sva.</li>
          <li><b>Tabela do pola.</b> Koristi ogledalo i prepolovi broj množenja. Varijanta drugog rešenja, sa istom složenošću.</li>
          <li><b>Binomni koeficijent, pa jedno deljenje.</b> Ista formula u dva koraka. Međurezultat je veći, a deljenja ima jednako mnogo.</li>
          <li><b>Nabrajanje svih stabala.</b> Za n = 19 bi trebalo napraviti oko 1,8 milijardi stabala da bi se samo prebrojala.</li>
          <li><b>Gotova tabela od 19 brojeva.</b> Najbrže moguće, ali ne objašnjava ništa i radi samo zato što je n ograničeno.</li></ul>`],
      ],
    },
  });
})();
