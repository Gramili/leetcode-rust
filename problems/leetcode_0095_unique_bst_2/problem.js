// Unique Binary Search Trees II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, tree, W } = LC;
  const C = W / 2, MAX = 4;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const num = (n) => n.toLocaleString("sr-Latn");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const trees = (n) => `${num(n)} ${plural(n, "stablo", "stabla", "stabala")}`;
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const list = (n) => Array.from({ length: n }, (_, i) => i);
  const CATALAN = [1, 1, 2, 5, 14];
  const span = (low, high) => (low > high ? "prazno" : low === high ? `${low}` : `${low}–${high}`);

  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 20, anchor: "middle", ...o });
  const make = (val, left, right) => ({ id: val, val, left, right });
  const text = (t) => tree.format(t);
  const nodesOf = (t) => (t ? [t, ...nodesOf(t.left), ...nodesOf(t.right)] : []);

  /** Tabela known[len][low], kao u rešenju. Podstabla su isti objekti u više stabala. */
  function sharedTable(n) {
    const known = [list(n + 2).map(() => [null])];
    for (let len = 1; len <= n; len++) {
      known.push([]);
      for (let low = 1; low <= n + 1 - len; low++) known[len][low] = list(len).flatMap((s) => known[s][low].flatMap((a) => known[len - 1 - s][low + s + 1].map((b) => make(low + s, a, b))));
    }
    return known;
  }
  const build = (low, high) => (low > high ? [null] : list(high - low + 1).flatMap((i) => build(low, low + i - 1).flatMap((a) => build(low + i + 1, high).map((b) => make(low + i, a, b)))));
  const shifted = (t, by) => t && make(t.val + by, shifted(t.left, by), shifted(t.right, by));

  /** Sitna stabla u redovima po pet. `look(node, i)` vraća stanje čvora. */
  function forest(key, all, top, look = () => ({}), o = {}) {
    const cols = Math.min(5, all.length), wide = o.wide ?? 144;
    return all.flatMap((t, i) => tree.marks(t, { key: `${key}${i}_`, x: C + ((i % cols) - (cols - 1) / 2) * wide, y: top + Math.floor(i / cols) * 118, dx: 25, dy: 27, size: 23, look: (k) => ({ size: 12, ...look(k, i) }) }));
  }
  /** Spisak sa jedne strane korena; prazno stablo je isprekidano polje. */
  function side(key, all, x0, slot, top, state) {
    return all.flatMap((t, i) => {
      const x = x0 + (i + 0.5) * slot;
      return t ? tree.marks(t, { key: `${key}${i}_`, x, y: top + 12, dx: 19, dy: 24, size: 20, look: () => ({ size: 11, state }) }) : [mark.cell(`${key}${i}`, x - 14, top, 28, 24, "∅", { size: 13, state: "ghost" })];
    });
  }
  /** Levi spisak puta desni, pa ispod sva stabla koja tako nastaju. */
  function product(f, x0, x1, top, below) {
    const { root, lefts, rights, made } = f, slot = Math.min(88, (x1 - x0 - 90) / (lefts.length + rights.length)), wide = slot * (lefts.length + rights.length) + 90, from = (x0 + x1 - wide) / 2, right = from + lefts.length * slot + 90;
    const m = [
      ...side("a", lefts, from, slot, top, "seen"), ...side("b", rights, right, slot, top, "compare"),
      mark.cell("root", from + lefts.length * slot + 30, top - 3, 30, 30, root, { round: true, size: 15, state: "active" }),
      label("la", from + (lefts.length * slot) / 2, top - 14, f.leftName, { anchor: "middle" }), label("lb", right + (rights.length * slot) / 2, top - 14, f.rightName, { anchor: "middle" }),
    ];
    if (made) m.push(label("lm", C, below - 24, f.madeName ?? `${lefts.length} · ${rights.length} = ${trees(made.length)} sa korenom ${root}`, { anchor: "middle" }), ...forest("r", made, below, (k) => ({ state: k.val === root ? "active" : k.val < root ? "seen" : "compare" })));
    return m;
  }
  const corner = (f) => (f.count == null ? [] : [label("cnt", W - 24, 24, `napravljeno stabala: ${f.count}`, { anchor: "end" })]);
  const finale = (f, note) => [strong("a", C, 34, trees(f.all.length)), ...(note ? [label("note", C, 60, note, { anchor: "middle" })] : []), ...forest("r", f.all, 100, f.look ?? (() => ({ state: "found" })))];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sva stabla pretrage sa brojevima od 1 do n", height: 450,
    lead: "Dato je <b>n</b>. Napravi <b>sva različita</b> stabla pretrage u kojima se svaki broj od 1 do n javlja tačno jednom. Redosled stabala u rezultatu nije bitan.",
    frames({ n }) {
      const all = build(1, n), f = [];
      f.push({ n, shown: 0, all, say: `Brojevi su od 1 do ${n}. U stablu pretrage je levo od čvora sve manje, a desno sve veće, pa se sa istim brojevima menja samo oblik.` });
      for (let r = 1; r <= n; r++) {
        const same = all.filter((t) => t.val === r).length;
        f.push({ n, root: r, all, say: `Sa korenom ${r}: levo ${plural(r - 1, "ide", "idu", "ide")} ${r === 1 ? "ništa" : numbers(r - 1)}, desno ${r === n ? "ništa" : numbers(n - r)}. ${plural(same, "Postoji", "Postoje", "Postoji")} ${trees(same)}.` });
      }
      f.push({ n, all, ok: true, answer: all.map(text), say: `Ukupno ${trees(all.length)}. Rezultat je spisak korena, a LeetCode svako stablo ispisuje po nivoima, na primer ${code(`[${text(all[0])}]`)}.` });
      return f;
    },
    draw(f) {
      if (f.ok) return finale(f);
      const P = 48, x0 = C - (f.n * P - 8) / 2;
      if (!f.root) return [label("l", C, 120, "brojevi koje treba rasporediti", { anchor: "middle" }), ...list(f.n).map((i) => mark.cell("v" + i, x0 + i * P, 140, 40, 40, i + 1, { round: true }))];
      return [strong("a", C, 34, `koren ${f.root}`), ...forest("r", f.all, 100, (k, i) => ({ state: f.all[i].val === f.root ? (k.val === f.root ? "active" : "idle") : f.all[i].val < f.root ? "seen" : "dim", edge: f.all[i].val > f.root ? "dim" : "idle" }))];
    },
    article: [
      ["Šta se traži", `
        <p>Spisak svih ${concept("binarno-stablo-pretrage", "stabala pretrage")} sa brojevima 1, 2, …, n. Dva stabla su različita ako im se razlikuje oblik. Brojevi ne donose ništa novo: kad je oblik poznat, u njega brojevi staju na samo jedan način, jer obilazak levo, koren, desno mora da ih da po redu.</p>`],
      ["Ograničenja", `
        <p>n je najviše <b>8</b>, a tada stabala ima 1430. Broj stabala je ${concept("katalanovi-brojevi", "Katalanov broj")} Cₙ: 1, 2, 5, 14, 42, 132, 429, 1430. Kako da se izračuna bez pravljenja stabala, pitanje je zadatka <a href="../leetcode_0096_unique_bst/index.html">Unique Binary Search Trees</a>.</p>
        <p>Na ovoj stranici se crta do n = ${MAX}, jer 42 stabla više ne mogu da se vide odjednom. Rešenja rade za svako n.</p>`],
      ["Ključna misao", `
        <p>Izaberi koren. Manji brojevi moraju levo, veći desno, i tu nema izbora. Bira se samo kako će svaka strana izgledati, a strane ne zavise jedna od druge. Zato <b>svako levo podstablo ide sa svakim desnim</b>.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Prazna strana je jedna mogućnost.</b> Za prazan opseg se vraća spisak u kome je jedno prazno stablo, <code>[None]</code>, a ne prazan spisak. Sa praznim spiskom petlja po parovima ne bi napravila ništa, i rezultat bi bio prazan za svako n.</li>
        <li><b>Permutacije daju duplikate.</b> Ako se brojevi redom ubacuju u stablo, 2, 1, 3 i 2, 3, 1 daju isto stablo. Za n = 8 je redosleda 40.320, a stabala 1430.</li>
        <li><b>Deljenje čvorova.</b> Isti čvor sme da visi u više stabala rezultata. LeetCode to prihvata, jer stabla samo čita, ali izmena jednog tada menja i druga. Koje rešenje šta radi, piše uz svako.</li></ul>`],
      ["Tip u Rustu", `
        <p>Stablo je <code>Option&lt;Rc&lt;RefCell&lt;TreeNode&gt;&gt;&gt;</code>. ${concept("rc-i-refcell", "<code>Rc</code>")} dopušta da čvor ima više vlasnika, a <code>RefCell</code> da se menja i kad ih ima više. U većini zadataka sa stablima taj tip samo smeta. Ovde je prvi put stvarno koristan: deljenje podstabala bez njega ne bi bilo moguće.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  /** Koliko puta se traži svaki neprazan opseg u rekurziji. */
  function asked(n) { const m = new Map(); const go = (a, b) => { if (a > b) return; m.set(span(a, b), (m.get(span(a, b)) ?? 0) + 1); for (let r = a; r <= b; r++) { go(a, r - 1); go(r + 1, b); } }; go(1, n); return m; }
  const recursion = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija po opsegu", file: "range_recursion", title: "Svaki broj redom u koren", height: 450,
    time: "O(Cₙ)", space: "O(Cₙ)",
    lead: "Funkcija vraća sva stabla za brojeve od low do high. Za svaki koren pozove samu sebe za levi i desni deo, pa spoji svaki par.",
    pro: "Najkraći kod, prepisano pravilo iz zadatka", con: "Isti opseg se pravi iznova kad god zatreba, za n = 4 i po nekoliko puta",
    why: [["Prednost", "Jedna funkcija od nekoliko redova."], ["Mana", "Za n = 8 napravi 7832 čvora, a dovoljno je 2974."]],
    frames({ n }) {
      const f = [], made = [], LEFT = "let lefts = build(low, root - 1);", RIGHT = "let rights = build(root + 1, high);", PAIR = "trees.push(Some(Rc::new(RefCell::new(node))));";
      f.push({ n, start: true, count: 0, say: `Prvi poziv traži sva stabla za opseg ${span(1, n)}. Svaki broj iz njega će redom biti koren.`, hl: ["build(1, n)"] });
      for (let root = 1; root <= n; root++) {
        const lefts = build(1, root - 1), rights = build(root + 1, n), now = lefts.flatMap((a) => rights.map((b) => make(root, a, b)));
        const o = { n, root, lefts, rights, leftName: `levo: ${span(1, root - 1)}`, rightName: `desno: ${span(root + 1, n)}` };
        if (n > 1) f.push({ ...o, count: made.length, hl: [LEFT, RIGHT], say: `Koren ${root}. Za levu stranu se traže sva stabla od ${root === 1 ? "praznog opsega, a to je jedno, prazno" : `${span(1, root - 1)}, i ${plural(lefts.length, "dobije", "dobiju", "dobije")} se ${lefts.length}`}. Za desnu ${root === n ? "je opseg prazan, pa je opet jedno" : `od ${span(root + 1, n)}, njih ${rights.length}`}.` });
        made.push(...now);
        f.push({ ...o, made: now, count: made.length, hl: [PAIR], say: n === 1 ? "Koren 1, a obe strane su prazne. Jedan prazan levi i jedan prazan desni daju jedan par, dakle jedno stablo." : `Svako levo sa svakim desnim: ${lefts.length} · ${rights.length} = ${now.length}. ${root === 1 ? "Za svaki par nastaje nov koren, a podstabla se samo povežu." : root === 2 && n > 2 ? `Broj 1 je ovde list ispod ${trees(now.length)}${now.length > 1 ? ", i to <b>isti čvor</b>, a ne kopija" : ""}.` : ""}` });
      }
      const often = [...asked(n)].filter(([, k]) => k > 1).sort((a, b) => b[1] - a[1])[0];
      if (often) f.push({ n, waste: true, count: made.length, hl: [LEFT, RIGHT], say: `Koliko je puta koji opseg tražen u celoj rekurziji. Opseg ${often[0]} je napravljen ${often[1]} puta, svaki put od nule. Taj posao može da se izbegne.` });
      f.push({ n, all: made, ok: true, answer: made.map(text), hl: ["build(1, n)"], say: `Spisak je gotov: ${trees(made.length)}. Nijedno se ne ponavlja, jer se razlikuju po korenu, levoj ili desnoj strani.` });
      return f;
    },
    draw(f) {
      if (f.ok) return finale(f);
      if (f.start) return [strong("a", C, 60, `opseg ${span(1, f.n)}`), ...list(f.n).map((i) => mark.cell("v" + i, C - (f.n * 48 - 8) / 2 + i * 48, 90, 40, 40, i + 1, { state: "active" }))];
      if (f.waste) {
        const all = asked(f.n), m = [strong("a", C, 50, "koliko puta je tražen koji opseg")];
        for (let len = 1; len <= f.n; len++) for (let low = 1; low <= f.n + 1 - len; low++) {
          const s = span(low, low + len - 1), k = all.get(s), x = C - ((f.n + 1 - len) * 110 - 14) / 2 + (low - 1) * 110;
          m.push(mark.cell("w" + s, x, 80 + (len - 1) * 84, 96, 42, s, { size: 18, sub: `${k} ${plural(k, "put", "puta", "puta")}`, state: k > 1 ? "compare" : "seen" }));
        }
        return m;
      }
      return [...corner(f), ...product(f, 20, 740, 70, 220)];
    },
    article: [
      ["Ideja", `
        <p>Funkcija ${code("build(low, high)")} vraća <b>sva</b> stabla sa brojevima od ${code("low")} do ${code("high")}. Svaki broj iz opsega redom postane koren. Manji čine levi opseg, veći desni, a za njih ista funkcija vrati dva spiska.</p>
        <p>Ostaje da se napravi svaki par: jedno levo, jedno desno i nov koren iznad njih. Od 2 leva i 5 desnih nastaje 10 stabala. Ovakva podela na dva nezavisna dela je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}.</p>`],
      ["Zašto je tačno", `
        <p><b>Nijedno ne nedostaje.</b> Uzmi bilo koje stablo pretrage. Ono ima neki koren, levo su mu tačno manji brojevi iz opsega, a desno veći. Oba podstabla su u spiskovima, pa je i njihov par napravljen.</p>
        <p><b>Nijedno se ne ponavlja.</b> Dva stabla iz spiska se razlikuju bar po korenu, levom ili desnom podstablu. Skup za uklanjanje duplikata zato nije potreban.</p>`],
      ["Zašto [None], a ne prazan spisak", `
        <p>Za ${code("low > high")} nema brojeva, i od njih se pravi tačno jedno stablo: prazno. Spisak zato ima jedan član, ${code("None")}. To je isto što i C₀ = 1 kod računanja broja stabala.</p>
        <p>Kad bi se vratio prazan spisak, unutrašnja petlja za koren 1 ne bi imala šta da uzme sa leve strane. Nestali bi i listovi, jer su kod njih obe strane prazne, a za njima i sve ostalo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(Cₙ)</b>, što može da iznenadi, jer se opsezi računaju iznova. Broj poziva je 3ⁿ, a broj stabala raste skoro kao 4ⁿ, dakle brže. Ponavljanje zato ostaje u granicama konstantnog činioca, ali on nije mali: za n = 8 se napravi 7832 čvora, a samo 1430 ih je na vrhu nekog rezultata.</p>
        <p><b>Memorija, O(Cₙ)</b>. Podstabla se ne kopiraju, nego dele, pa rezultat ne zauzima n · Cₙ čvorova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("left.clone()")} nad <code>Option&lt;Rc&lt;…&gt;&gt;</code> ne kopira podstablo. ${concept("clone", "Kopira se")} samo pokazivač, a broj vlasnika poraste za jedan. Cena je ista za list i za stablo od hiljadu čvorova.</li>
        <li>${code("for left in &lefts")} samo pozajmljuje spisak. To je potrebno za desni, jer se kroz njega prolazi ponovo za svako levo stablo.</li>
        <li>${code("type Tree")} unutar funkcije je samo kraće ime za dugačak tip. Može da stoji u funkciji, pa kod i dalje može da se nalepi na LeetCode.</li></ul>`],
      ["Deljenje čvorova", `
        <p>Kad je levo jedno podstablo, a desno dva, oba nova stabla pokazuju na <b>isto</b> levo. Za zadatak je to u redu, jer niko stabla posle ne menja. Posledice su opisane kod izabranog rešenja, koje deli još više.</p>`],
    ],
  };

  // ---------- 2. po broju čvorova ----------
  const byCount = {
    id: "broj_cvorova", tab: "2. Po broju čvorova", name: "Po broju čvorova", file: "by_count", title: "Isti oblici, samo pomereni brojevi", height: 500,
    time: "O(n · Cₙ)", space: "O(n · Cₙ)",
    lead: "Stabla od 3, 4, 5 imaju iste oblike kao stabla od 1, 2, 3. Zato se pamti samo po jedan spisak za svaki <b>broj čvorova</b>, a desna strana se prepiše sa uvećanim brojevima.",
    pro: "Svako stablo ima svoje čvorove, pa sme slobodno da se menja", con: "Prepisuje cela podstabla, i to za svako stablo iznova",
    why: [["Prednost", "Pamti se n spiskova umesto n² / 2, a stabla su nezavisna."], ["Mana", "Pomeren broj je drugi broj, pa čvor ne može da se podeli, nego mora da se napravi."]],
    frames({ n }) {
      const shapes = [[null]], f = [], SHIFT = "right: shifted(right, root),";
      f.push({ n, sizes: [1], count: 0, hl: ["vec![vec![None]]"], say: "Spisak za nula čvorova ima jedno stablo, prazno. Svaki sledeći spisak se sastavlja od prethodnih." });
      let count = 0;
      for (let k = 1; k <= n; k++) {
        const all = [];
        for (let root = 1; root <= k; root++) {
          const lefts = shapes[root - 1], rights = shapes[k - root], made = lefts.flatMap((a) => rights.map((b) => make(root, shifted(a, 0), shifted(b, root))));
          all.push(...made); count += made.length * k;
          const by = k - root;
          f.push({ n, k, root, lefts, rights, made, count, sizes: shapes.map((s) => s.length), use: [root - 1, by], leftName: `shapes[${root - 1}]`, rightName: by ? `shapes[${by}], pa + ${root}` : `shapes[0]`, hl: [SHIFT], say: `${k} ${plural(k, "čvor", "čvora", "čvorova")}, koren ${root}. ${by ? `Desno ${plural(by, "treba", "trebaju", "treba")} ${by === 1 ? `broj ${root + 1}` : `brojevi ${span(root + 1, k)}`}: to je ${code(`shapes[${by}]`)} sa svakim brojem uvećanim za ${root}.` : k === 1 ? "Obe strane su prazne." : "Desno nema ničega."}${root > 1 ? ` Levo ${root === 2 ? "je broj 1" : `su brojevi ${span(1, root - 1)}`}, bez izmene.` : ""} ${k === 3 && root === 1 ? "U oba slučaja se prave novi čvorovi." : ""}` });
        }
        shapes.push(all);
      }
      f.push({ n, all: shapes[n], ok: true, answer: shapes[n].map(text), hl: ["shapes.pop()"], say: `Poslednji spisak je rezultat: ${trees(shapes[n].length)}. Usput ${plural(count, "je napravljen", "su napravljena", "je napravljeno")} ${num(count)} ${plural(count, "čvor", "čvora", "čvorova")}, jer se ništa ne deli.` });
      return f;
    },
    draw(f) {
      if (f.ok) return finale(f, "nijedan čvor nije u dva stabla");
      const P = 92, x0 = C - ((f.n + 1) * P - 12) / 2, m = [label("cnt", W - 24, 24, `napravljeno čvorova: ${f.count}`, { anchor: "end" }), label("sh", 24, 24, "shapes: koliko ima oblika")];
      for (let i = 0; i <= f.n; i++) m.push(mark.cell("s" + i, x0 + i * P, 40, P - 12, 34, f.sizes[i] ?? "", { size: 17, sub: `${i} ${plural(i, "čvor", "čvora", "čvorova")}`, state: f.use?.includes(i) ? "compare" : i === f.k ? "active" : f.sizes[i] ? "seen" : "ghost" }));
      if (f.k) m.push(...product(f, 20, 740, 142, 282));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rekurzija razlikuje opsege 1–3 i 4–6, a njihova stabla izgledaju isto. Bitno je samo koliko brojeva ima, a ne koji su. Dovoljan je zato po jedan spisak za svaku veličinu, sa brojevima od 1.</p>
        <p>Za koren ${code("root")} je leva strana već ispravna, jer su tu brojevi od 1 do ${code("root - 1")}. Desna treba da ima brojeve veće od korena, pa se svakom doda ${code("root")}.</p>`],
      ["Zašto je tačno", `
        <p>Dodavanje istog broja svim čvorovima ne menja poredak: ko je bio manji, ostaje manji. Pomereno stablo pretrage je opet stablo pretrage. I obrnuto, svako stablo od ${code("root + 1")} do ${code("count")} dobija se iz tačno jednog stabla iz spiska.</p>`],
      ["Zašto se kopira i leva strana", `
        <p>Leva bi mogla da se deli, jer joj se brojevi ne menjaju. Desna ne može: čvor ima jednu vrednost, a isti oblik je potreban sa različitim brojevima.</p>
        <p>Kad se već polovina kopira, ovde se kopira sve. Tako rešenje dobija osobinu koju ona sa deljenjem nemaju: svaki čvor pripada samo jednom stablu, i svako stablo sme da se menja kao da drugih nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · Cₙ).</b> Svako stablo od n čvorova se napravi čvor po čvor. Spiskovi za manje veličine dodaju samo konstantan deo, jer brzo opadaju. Za n = 8 se ukupno napravi 15.521 čvor, od toga 11.440 u samom rezultatu.</p>
        <p><b>Memorija, O(n · Cₙ)</b>, i to je najmanje što može kad su stabla zaista odvojena.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("tree.as_ref()?")} odmah vraća ${code("None")} za prazno stablo. ${concept("operator-upitnik", "Operator <code>?</code>")} ovde menja ceo uslov, jer funkcija i sama vraća <code>Option</code>.</li>
        <li>${concept("borrow-i-borrow-mut", "<code>borrow()</code>")} daje privremeni pristup čvoru iza <code>RefCell</code>-a. Pozajmica traje do kraja funkcije, i tokom dubljih poziva. To ne smeta, jer se čvorovi samo čitaju.</li>
        <li>Obično ${code("clone()")} ovde ne bi valjalo: dalo bi još jednog vlasnika istog čvora, a ne nov čvor. Za pravu kopiju mora da se napiše funkcija.</li></ul>`],
    ],
  };

  // ---------- 3. dodavanje najvećeg ----------
  const edgeOf = (t) => (t ? [t, ...edgeOf(t.right)] : []);
  const withLargest = (t, v, depth) => (depth === 0 ? make(v, t, null) : make(t.val, t.left, withLargest(t.right, v, depth - 1)));
  const insert = {
    id: "dodavanje", tab: "3. Dodavanje najvećeg", name: "Dodavanje najvećeg", file: "insert_largest", title: "Nov broj staje samo na desnu ivicu", height: 450,
    time: "O(n · Cₙ)", space: "O(n · Cₙ)",
    lead: "Od svakog stabla sa brojevima od 1 do k − 1 prave se sva stabla u koja je dodat i broj k. Pošto je najveći, može da stane samo duž <b>desne ivice</b>.",
    pro: "Bez opsega i bez rekurzije po njima; stabla nastaju jedno iz drugog", con: "Za svaki položaj se kopira celo stablo",
    why: [["Prednost", "Svako stablo ima tačno jednog prethodnika, pa duplikata nema."], ["Mana", "Posao je isti kao kod prethodnog rešenja, a izmena veza je osetljivija."]],
    frames({ n }) {
      let all = [null]; const f = [{ n, stage: 0, parent: null, count: 1, hl: ["vec![None]"], say: "Polazi se od jednog, praznog stabla. Brojevi se dodaju redom, od najmanjeg." }];
      const TOP = "next.push(top(largest, copy(tree)));", TAKE = "parent.borrow_mut().right.take();", HANG = "parent.borrow_mut().right = top(largest, below);";
      for (let v = 1; v <= n; v++) {
        const next = [];
        all.forEach((t, at) => {
          const edge = edgeOf(t), made = list(edge.length + 1).map((d) => withLargest(t, v, d)), o = { n, v, parent: t, edge: edge.map((e) => e.val), at, of: all.length };
          if (v <= 3 && t) {
            f.push({ ...o, made: made.slice(0, 1), count: next.length + 1, hl: [TOP], say: `Dodaje se ${v}. Prvi položaj: ${v} je nov koren, a celo staro stablo je levo, jer je sve u njemu manje.` });
            for (let d = 1; d <= edge.length; d++) f.push({ ...o, made: made.slice(0, d + 1), under: edge[d - 1].val, count: next.length + d + 1, hl: [TAKE, HANG], say: `${v} kao desno dete čvora ${edge[d - 1].val}. ${edge[d] ? `Tu je visio ${edge[d].val}, pa sa svime ispod sebe prelazi levo od ${v}.` : "Tu nije bilo ničega, pa je novi čvor list."}` });
          } else f.push({ ...o, made, count: next.length + made.length, hl: t ? [HANG] : [TOP], say: t ? `Stablo ${at + 1} od ${all.length}. Desna ivica je ${edge.map((e) => e.val).join(", ")}, pa za ${v} ima ${made.length} ${plural(made.length, "mesto", "mesta", "mesta")}: iznad svih${edge.length > 1 ? " i ispod svakog od njih" : " i ispod korena"}.` : `Broj ${v} u prazno stablo: ostaje sam.` });
          next.push(...made);
        });
        all = next;
      }
      f.push({ n, all, ok: true, answer: all.map(text), hl: ["trees = next;"], say: `Svi brojevi su dodati: ${trees(all.length)}. Istaknut je najveći. Kad se on ukloni, dobija se tačno jedno stablo iz prethodnog kruga, pa se ništa ne ponavlja.` });
      return f;
    },
    draw(f) {
      if (f.ok) return finale({ ...f, look: (k) => ({ state: k.val === f.n ? "active" : "found" }) });
      const m = [label("cnt", W - 24, 24, f.v ? `sa brojem ${f.v}: ${f.count}` : "", { anchor: "end" }), label("p", C, 40, f.v > 1 ? `stablo ${f.at + 1} od ${f.of} iz prethodnog kruga` : "početno stablo", { anchor: "middle" })];
      m.push(...(f.parent ? tree.marks(f.parent, { key: "p", x: C, y: 76, dx: 40, dy: 44, size: 34, look: (k) => ({ state: k.val === f.under ? "active" : f.edge.includes(k.val) ? "compare" : "idle" }) }) : [mark.cell("pe", C - 22, 70, 44, 36, "∅", { state: "ghost" })]));
      if (f.made) m.push(label("q", C, 262, "nova stabla", { anchor: "middle" }), ...forest("r", f.made, 294, (k, i) => ({ state: k.val === f.v ? "active" : i === f.made.length - 1 || f.v > 3 ? "idle" : "seen" }), { wide: 160 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se stablo deli, ono se <b>dograđuje</b>. Ako su poznata sva stabla sa brojevima od 1 do k − 1, gde sve može da se umetne k?</p>
        <p>Broj k je veći od svih. Kreni od korena: k nikad ne može levo, pa je uvek na putu koji od korena ide stalno desno. Taj put je desna ivica. Novi čvor može da stane iznad nje, između dva njena čvora ili na kraj. Ono što je bilo ispod tog mesta sve je manje od k, pa prelazi levo od njega.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi bilo koje stablo od 1 do k i ukloni k. On nema desno dete, jer ničeg većeg nema. Kad na njegovo mesto dođe njegovo levo podstablo, dobije se stablo od 1 do k − 1, i to samo jedno. Dakle, svako stablo ima <b>tačno jednog prethodnika</b> i tačno jedno mesto na kom je k umetnut.</p>
        <p>Iz toga sledi i jedno i drugo: ništa ne nedostaje i ništa se ne ponavlja. Isto razmišljanje je kod ${concept("permutacije", "permutacija")}: najveći broj se umeće na sva mesta u svaku kraću.</p>`],
      ["Koliko ima mesta", `
        <p>Stablo čija desna ivica ima e čvorova daje e + 1 novih. Na sceni se to vidi za n = 3: od stabla sa korenom 1 i desnim detetom 2 nastaju tri, a od onog sa korenom 2 dva. Zajedno ih je pet.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · Cₙ).</b> Za svako novo stablo se kopira prethodno, a do mesta umetanja se ide niz ivicu, najviše n koraka. <b>Memorija, O(n · Cₙ)</b>, jer svako stablo ima svoje čvorove.</p>
        <p>Dok se pravi krug k, u memoriji su i sva stabla iz prethodnog. Ona su oko četiri puta malobrojnija, pa to nije veliki dodatak.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("parent.borrow_mut().right.take()")} skida podstablo i na njegovom mestu ostavlja ${code("None")}. Tako se veza premesti bez ijednog novog vlasnika. Više na stranici ${concept("take", "<code>take</code>")}.</li>
        <li>Skidanje i vezivanje su u dva odvojena reda. Svaki ${concept("borrow-i-borrow-mut", "<code>borrow_mut</code>")} se tako završi pre sledećeg. Dva istovremena na istom čvoru bi prekinula program.</li>
        <li>Hod niz ivicu koristi ${code("node.borrow().right.clone()")}: nov vlasnik sledećeg čvora, a ne kopija. Bez toga bi pozajmica čvora morala da traje i pošto se sa njega ode.</li></ul>`],
    ],
  };

  // ---------- 4. deljena podstabla ----------
  const shared = {
    id: "deljenje", tab: "4. Deljena podstabla", name: "Deljena podstabla", file: "shared_ranges", title: "Svaki opseg jednom, a čvorovi zajednički", height: 480, best: true, technique: ["Interval DP", "Structural sharing"],
    time: "O(Cₙ)", space: "O(Cₙ)",
    lead: "Opsezi se rešavaju od kratkih ka dugačkim i čuvaju u tabeli. Novo stablo napravi <b>samo svoj koren</b>, a podstabla uzima gotova iz tabele.",
    pro: "Najmanje napravljenih čvorova i ubedljivo najbrže za veće n", con: "Stabla dele čvorove, pa izmena jednog menja i druga",
    why: [["Zašto je izabrano", "Po jedan nov čvor za svako stablo. Ništa se ne računa dvaput i ništa se ne kopira."], ["Cena", "Rezultat je samo za čitanje. Ko hoće da menja stabla, treba mu rešenje 2 ili 3."]],
    frames({ n }) {
      const known = sharedTable(n), f = [], PAIR = "trees.push(Some(Rc::new(RefCell::new(node))));", done = [];
      let count = 0;
      const snap = (o) => f.push({ n, done: [...done], count, ...o });
      snap({ hl: ["vec![vec![vec![None]; n + 2]]"], say: "Red za dužinu nula je popunjen odmah: prazan opseg daje jedno prazno stablo. Tabela se popunjava od kratkih opsega ka dugačkim." });
      for (let len = 1; len <= n; len++) for (let low = 1; low <= n + 1 - len; low++) {
        const name = span(low, low + len - 1);
        if (len === 1 && n > 1) { done.push(name); count++; if (low === n) snap({ leaves: true, hl: [PAIR], say: `Opsezi od jednog broja: po jedno stablo, bez dece. Napravljeno je ${n} ${plural(n, "čvor", "čvora", "čvorova")}, i više se <b>nikad</b> neće praviti.` }); continue; }
        for (let s = 0; s < len; s++) {
          const root = low + s, lefts = known[s][low], rights = known[len - 1 - s][root + 1], made = lefts.flatMap((a) => rights.map((b) => make(root, a, b)));
          const ln = span(low, root - 1), rn = span(root + 1, low + len - 1);
          count += made.length;
          if (s === len - 1) done.push(name);
          snap({ cell: name, use: [ln, rn], root, lefts, rights, made, leftName: `levo: ${ln}`, rightName: `desno: ${rn}`, madeName: `opseg ${name}, koren ${root}: novih čvorova ${made.length}`, hl: [PAIR], say: `Opseg ${name}, koren ${root}. ${n === 1 ? "Obe strane su prazne." : `${[ln, rn].filter((x) => x !== "prazno").map((x) => `Opseg ${x}`).join(" i ")} ${s && s < len - 1 ? "su" : "je"} već u tabeli.`} ${plural(made.length, "Nastaje", "Nastaju", "Nastaje")} ${trees(made.length)}, a ${plural(made.length, "nov je", "nova su", "novih je")} samo ${made.length} ${plural(made.length, "čvor", "čvora", "čvorova")}.` });
        }
      }
      const all = known[n][1], ones = all.filter((t) => nodesOf(t).includes(known[1][1][0])).length;
      if (n >= 3) snap({ leak: true, all, hl: ["left: left.clone(),"], say: `Posledica deljenja: istaknuti list 1 je <b>jedan isti čvor</b> u ${trees(ones)}. Ko bi ga promenio u jednom, promenio bi ga u svima. Za rezultat koji se samo čita to nije važno.` });
      snap({ all, ok: true, answer: all.map(text), hl: [".and_then(|mut row| row.pop())"], say: `Opseg ${span(1, n)} je rezultat: ${trees(all.length)}. ${n > 1 ? `Na slici je ${n * all.length} ${plural(n * all.length, "krug", "kruga", "krugova")}, a u memoriji samo ${count} ${plural(count, "čvor", "čvora", "čvorova")}.` : "Napravljen je samo jedan čvor."}` });
      return f;
    },
    draw(f) {
      const one = f.leak && sharedTable(f.n)[1][1][0].val;
      if (f.leak) return [strong("a", C, 34, "isti čvor u više stabala"), ...forest("r", f.all, 100, (k) => ({ state: k.val === one && !k.left && !k.right ? "active" : "idle" }))];
      if (f.ok) return finale(f, f.n > 1 ? `čvorova u memoriji: ${f.count}, a ne ${f.n * f.all.length}` : "");
      const m = [label("t", 24, 24, "known: broj stabala po opsegu"), label("cnt", W - 24, 24, `napravljeno čvorova: ${f.count}`, { anchor: "end" })];
      for (let len = 1; len <= f.n; len++) for (let low = 1; low <= f.n + 1 - len; low++) {
        const s = span(low, low + len - 1), full = f.done.includes(s);
        m.push(mark.cell("k" + s, 24 + (low - 1) * 60 + (len - 1) * 30, 40 + (len - 1) * 56, 52, 28, full ? CATALAN[len] : "", { size: 15, sub: s, state: s === f.cell ? "active" : f.use?.includes(s) ? "compare" : full ? "seen" : "ghost" }));
      }
      if (f.root) m.push(...product(f, 280, 745, 100, 316));
      if (f.leaves) m.push(label("lv", 512, 86, "gotovi čvorovi iz prvog reda", { anchor: "middle" }), ...list(f.n).map((i) => mark.cell("v" + i, 512 - (f.n * 56 - 16) / 2 + i * 56, 104, 40, 40, i + 1, { round: true, state: "active" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Različitih opsega ima samo n(n + 1) / 2, za n = 8 svega 36. Svaki se reši jednom i upiše u tabelu, a ko ga zatraži, pročita ga. To je ${concept("dp-po-intervalima", "dinamičko programiranje po intervalima")}: duži opseg se sastavlja od dva kraća, pa se ide od kratkih ka dugačkim.</p>
        <p>U tabeli su ovde cela stabla, a ne brojevi. Kad se od njih pravi veće, ona se <b>ne kopiraju</b>. Napravi se samo nov koren, a njegova deca su već postojeći čvorovi. Taj postupak ima svoju stranicu: ${concept("zajednicki-delovi", "Zajednički delovi")}.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo je isto kao u rekurziji, a menja se samo odakle dolaze spiskovi. Za koren unutar opsega dužine ${code("len")} obe strane su kraće od ${code("len")}, pa su njihovi redovi tabele već popunjeni.</p>`],
      ["Šta znači deljenje", `
        <p>U rezultatu za n = 8 je 1430 stabala od po 8 čvorova, dakle 11.440 mesta. Različitih čvorova je samo <b>2974</b>. List sa brojem 1 visi u 429 stabala odjednom.</p>
        <p>Dok se stabla samo čitaju, razlika se ne vidi. LeetCode svako stablo prođe i ispiše, pa rešenje prihvata. Ali čim neko upiše nešto u čvor, promena se pojavi u <b>svakom</b> stablu koje ga sadrži. Test ${code("change_leaks_only_when_shared")} to i pokazuje na sva četiri rešenja.</p>
        <p>Zato u zajedničkom kodu ovakav rezultat treba jasno označiti kao nepromenljiv, ili vratiti kopije. Tip na to ne upozorava: <code>Rc&lt;RefCell&lt;…&gt;&gt;</code> dopušta izmenu kroz bilo kog vlasnika.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(Cₙ).</b> Jedan nov čvor po stablu, za svaki opseg. Najdužih opsega je malo, a kraći imaju sve manje stabala, pa je zbir manji od dvostrukog Cₙ čim n poraste: za n = 8 je to 2974, prema 1430 traženih korena. Brže od Cₙ ne može, jer je toliko dugačak i sam spisak.</p>
        <p><b>Memorija, O(Cₙ)</b>, za iste te čvorove. Na kraju u tabeli nema suvišnih: svako manje stablo je deo nekog traženog.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("left.clone()")} je ovde <code>Rc::clone</code>: prepiše pokazivač i poveća brojač vlasnika. Nov vlasnik ne zauzima memoriju.</li>
        <li>${code("known.pop()")} ${concept("push-i-pop", "iznosi")} poslednji red iz tabele. Kad funkcija završi, ostatak tabele se oslobodi, ali čvorovi ostaju, jer ih drže stabla iz rezultata. Brojači se samo smanje.</li>
        <li>Oslobađanje <code>Rc</code> stabla je rekurzivno. Sa osam nivoa to nije važno, ali bi stablo od milion čvorova u jednom lancu prepunilo stack.</li>
        <li>${code("row")} se popunjava odvojeno, pa se tek onda dodaje u ${code("known")}. Dok se iz tabele čita, u nju ne može da se upisuje.</li></ul>`],
    ],
  };

  LC.start({
    number: 95, title: "Unique Binary Search Trees II", difficulty: "Srednje", url: "https://leetcode.com/problems/unique-binary-search-trees-ii/",
    meta: {
      date: "2026-12-13", card: "samo vežba: nabrajanje oblika stabala nema primenu", summary: "Sva različita stabla pretrage sa brojevima od 1 do n",
      topics: ["Binary tree", "Binary search tree", "Catalan numbers", "Recursion"],
      techniques: ["Dynamic programming", "Interval DP", "Divide and conquer", "Recursion", "Structural sharing"],
      structures: ["Binary tree", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "? operator", "push and pop", "Rc and RefCell", "take"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "Četiri broja", values: { n: "4" } },
        { label: "LeetCode 1", values: { n: "3" } },
        { label: "LeetCode 2", values: { n: "1" } },
        { label: "Dva broja", values: { n: "2" } },
      ],
      parse(v) {
        const s = v.n.trim();
        if (!/^\d+$/.test(s)) throw new Error("n: potreban je ceo broj.");
        const n = Number(s);
        if (n < 1) throw new Error("n mora da bude bar 1.");
        if (n > MAX) throw new Error(`Na sceni je n najviše ${MAX}: za 5 ima već 42 stabla. Rešenja rade i za veće.`);
        return { n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX) }),
      // Nezavisno od scena: koliko treba, sva različita i svako uređeno.
      valid: ({ n }, all) => all.length === CATALAN[n] && new Set(all).size === all.length && all.every((t) => tree.inorder(tree.parse(t)).map((k) => k.val).join() === list(n).map((i) => i + 1).join()),
    },
    scenes: [task, recursion, byCount, insert, shared],
    compare: {
      nLabel: "broj čvorova u stablu", race: [3, 5, 8, 10],
      layouts: [["any", "jedini ulaz je n"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje ide u svežem procesu, jer rešenja zauzimaju memoriju čvor po čvor. Meri se pravljenje stabala, a ne i njihovo oslobađanje. Zadatak dozvoljava n do 8, a 10 je dodato da se vidi nastavak.",
      verdictTitle: "Izabrano: deljena podstabla",
      verdict(bench, num) {
        const at = (n) => bench.any.find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ratio = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => `${round(v / 1000)} µs`;
        const g = at(8), others = { range_recursion: "rekurzija", by_count: "po broju čvorova", insert_largest: "dodavanje najvećeg" };
        const lost = bench.any.filter((r) => Object.keys(others).some((k) => r.shared_ranges > r[k] * 1.05));
        return `<p>Za najveće dozvoljeno n = 8 sva stabla napravi za ${us(g.shared_ranges)}. Ima najbolju moguću složenost, O(Cₙ), jer je toliko dugačak i sam rezultat, a od rešenja sa istom složenošću je u merenju brže.</p>
        <ul><li><b>Zašto ne rekurzija:</b> složenost je ista i podstabla se takođe dele, ali se opsezi prave iznova. Za n = 8 traje ${us(g.range_recursion)}, ${ratio(g.range_recursion, g.shared_ranges)} puta duže. Kod joj je najkraći, i za n do 8 je i to sasvim dovoljno.</li>
        <li><b>Zašto ne po broju čvorova:</b> ${us(g.by_count)}, ${ratio(g.by_count, g.shared_ranges)} puta duže, jer kopira svaki čvor. Ali jedino ono i sledeće vraćaju <b>nezavisna</b> stabla. Ako će se stabla menjati, treba izabrati jedno od ta dva.</li>
        <li><b>Zašto ne dodavanje najvećeg:</b> ${us(g.insert_largest)}. Isti posao kao prethodno, a izmena veza traži više pažnje.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `na najmanjim n, jer tabela ima svoju cenu. ${lost.map((r) => { const k = Object.keys(others).sort((a, b) => r[a] - r[b])[0]; return `Za n = ${r.n} je najbrže ${others[k]}: ${num(Math.round(r[k]))} prema ${num(Math.round(r.shared_ranges))} ns`; }).join(". ")}. Reč je o delovima mikrosekunde.` : "na izmerenim veličinama nigde."}</li></ul>`;
      },
      article: [
        ["Kako se rešenja razlikuju", `
          <p>Sva četiri prave ista stabla. Razlikuju se po odgovoru na dva pitanja: <b>šta se pamti</b> i <b>da li se čvorovi dele</b>.</p>
          <ul><li><b>Rekurzija</b> ne pamti ništa, a deli ono što joj je pri ruci.</li>
          <li><b>Po broju čvorova</b> pamti spisak za svaku veličinu, ali ga mora kopirati.</li>
          <li><b>Dodavanje najvećeg</b> pamti samo prethodni krug, i takođe kopira.</li>
          <li><b>Deljena podstabla</b> pamte spisak za svaki opseg, pa ništa ne kopiraju.</li></ul>`],
        ["Koliko se čvorova napravi za n = 8", `
          <table><tr><th>Rešenje</th><th>Napravljenih čvorova</th><th>Čvorova u rezultatu</th></tr>
          <tr><td>Rekurzija</td><td>7832</td><td>7832</td></tr>
          <tr><td>Po broju čvorova</td><td>15.521</td><td>11.440</td></tr>
          <tr><td>Dodavanje najvećeg</td><td>15.521</td><td>11.440</td></tr>
          <tr><td>Deljena podstabla</td><td>2974</td><td>2974</td></tr></table>
          <p>Svaki čvor je zasebno zauzimanje memorije, a ono je ovde najskuplja radnja. Zato redosled u merenju uglavnom prati ovu tabelu.</p>`],
        ["Da li je deljenje dozvoljeno", `
          <p>Zadatak traži „sva stabla“ i ne kaže smeju li da imaju zajedničke čvorove. LeetCode ih samo čita, pa prolazi. U razgovoru za posao vredi to reći naglas: „podstabla su zajednička, rezultat je samo za čitanje“. To je odluka, a ne sitnica.</p>
          <p>U jezicima bez ovako jasnog vlasništva, kao što su Java i Python, deljenje se dogodi samo od sebe i lako ostane neprimećeno. U Rustu ga odaje tip ${concept("rc-i-refcell", "<code>Rc</code>")}. Sa <code>Box</code>, koji ima jednog vlasnika, ovo rešenje ne bi moglo ni da se prevede.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Rezultat se samo čita:</b> deljena podstabla.</li>
          <li><b>Stabla će se menjati:</b> po broju čvorova ili dodavanje najvećeg.</li>
          <li><b>Najmanje koda:</b> rekurzija.</li>
          <li><b>Potreban je samo broj:</b> <a href="../leetcode_0096_unique_bst/index.html">Unique Binary Search Trees</a>, bez ijednog čvora.</li></ul>
          <p>Isti postupak, svako levo sa svakim desnim, radi i za tekst: u zadatku <a href="../leetcode_0022_generate_parentheses/index.html#prvi_par">Generate Parentheses</a> tako nastaju svi rasporedi zagrada. Razlika je što tekstovi ne mogu da dele delove, pa se tamo sve prepisuje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem po opsegu.</b> Ista tabela kao u izabranom rešenju, samo popunjena odozgo. Pošto trebaju svi opsezi, ${concept("memoizacija", "pamćenje")} ne štedi ništa, a traži proveru pri svakom pozivu.</li>
          <li><b>Sve permutacije, pa uklanjanje duplikata.</b> Za n = 8 bi se 40.320 redosleda ubacivalo u stablo da bi ostalo 1430 različitih.</li>
          <li><b>Po broju čvorova, uz deljenu levu stranu.</b> Štedi deo kopiranja, ali gubi nezavisnost stabala, pa nema prednost nijednog od dva pristupa.</li>
          <li><b>Prevod iz zapisa koraka.</b> Svako stablo je jedan ispravan niz čvorova i praznina, kao u <a href="../leetcode_0096_unique_bst/index.html#putevi">trećem rešenju zadatka 96</a>. Nizovi bi mogli da se nabrajaju vraćanjem unazad, pa da se od svakog sastavi stablo. Složenost je ista kao kod rešenja sa kopiranjem.</li></ul>`],
      ],
    },
  });
})();
