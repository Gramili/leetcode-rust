// Construct Quad Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (dir, t, scene = "") => `<a href="../leetcode_${dir}/index.html${scene && `#${scene}`}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  // ---------- stablo ----------
  const MAX_LEAVES = 28, PLACES = ["gore levo", "gore desno", "dole levo", "dole desno"];
  /** Kvadrat { r, c, size } podeljen na četiri, redom iz zadatka. */
  const split = ({ r, c, size }) => { const h = size / 2; return [[r, c], [r, c + h], [r + h, c], [r + h, c + h]].map(([a, b]) => ({ r: a, c: b, size: h })); };
  const cells = ({ r, c, size }) => range(size * size).map((i) => [r + Math.floor(i / size), c + (i % size)]);
  const plain = (g, q) => cells(q).every(([r, c]) => g[r][c] === g[q.r][q.c]);
  /** Gotovo stablo. `key` je put od korena, npr. "r12", pa je isti u svim kadrovima. */
  function build(g, q = { r: 0, c: 0, size: g.length }, key = "r", depth = 0) {
    const leaf = plain(g, q);
    return { ...q, key, depth, leaf, val: g[q.r][q.c], kids: leaf ? [] : split(q).map((p, i) => build(g, p, key + i, depth + 1)) };
  }
  const all = (n) => [n, ...n.kids.flatMap(all)];
  const leaves = (n) => (n.kids.length ? n.kids.flatMap(leaves) : [n]);
  /** Zapis po nivoima kao na LeetCode-u: [isLeaf, val], a null za decu lista. */
  function levelOrder(root) {
    const out = [], waiting = [root];
    for (const n of waiting) { out.push(n ? `[${n.leaf ? 1 : 0},${n.leaf ? n.val : 1}]` : "null"); if (n) waiting.push(...(n.leaf ? [null, null, null, null] : n.kids)); }
    while (out.at(-1) === "null") out.pop();
    return `[${out.join(",")}]`;
  }
  const where = (n) => (n.key === "r" ? "Cela tabela" : `Kvadrat ${n.size} × ${n.size}, ${PLACES[n.key.at(-1)]}`);
  const lower = (t) => t[0].toLowerCase() + t.slice(1);

  // ---------- crtanje ----------
  const CELL = 23, GX = 60, GY = 34, RX = 400, TREE = 292, DY = 48, HEIGHT = 470;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 17, ...o });
  /** Razmak posle svaka dva i svaka četiri polja, da se kvadrati vide i bez linija. */
  const spot = (i) => i * CELL + Math.floor(i / 2) * 3 + Math.floor(i / 4) * 6;
  const has = (q, r, c) => r >= q.r && r < q.r + q.size && c >= q.c && c < q.c + q.size;
  const table = (g, look) => g.flatMap((row, r) => row.map((v, c) => mark.cell(`g${r}-${c}`, GX + spot(c), GY + spot(r), CELL - 1, CELL - 1, v, { size: 13, state: look(r, c) })));
  /** Mesta u stablu računaju se iz celog stabla, pa se čvorovi ne pomeraju dok ono nastaje. */
  function treeMarks(root, shown, look) {
    const list = leaves(root), step = Math.min(44, (W - 40) / list.length), x = {}, size = Math.min(26, step - 3), m = [];
    list.forEach((n, i) => { x[n.key] = W / 2 + (i - (list.length - 1) / 2) * step; });
    const put = (n) => { if (n.kids.length) { n.kids.forEach(put); x[n.key] = (x[n.kids[0].key] + x[n.kids[3].key]) / 2; } };
    put(root);
    const big = (n) => (n.leaf ? size : 26);
    for (const n of all(root)) {
      if (!shown.has(n.key)) continue;
      const y = TREE + n.depth * DY;
      for (const k of n.kids) if (shown.has(k.key)) m.push(mark.link(`e${k.key}`, x[n.key], y + 13, x[k.key], y + DY - big(k) / 2, { state: "idle" }));
      m.push(mark.cell(`t${n.key}`, x[n.key] - big(n) / 2, y - big(n) / 2, big(n), big(n), n.leaf ? n.val : "·", { round: !n.leaf, size: size < 24 && n.leaf ? 12 : 14, state: look(n) }));
    }
    return m;
  }
  const base = (g, root, f) => [
    label("lg", GX, 22, "tabela"), label("lt", 24, TREE - 18, "stablo"),
    ...table(g, (r, c) => (f.done ? (g[r][c] ? "found" : "idle") : !f.q ? "idle" : !has(f.q, r, c) ? "dim" : f.odd && f.odd[0] === r && f.odd[1] === c ? "compare" : f.read && !f.read(r, c) ? "idle" : "active")),
    ...treeMarks(root, f.shown, (n) => (f.done ? "found" : n.key === f.at ? "active" : f.near?.includes(n.key) ? "compare" : n.leaf ? "seen" : "idle")),
    ...(f.lines ?? []).map((t, i) => strong(`x${i}`, RX, 60 + i * 28, t)),
  ];
  /** Četiri dela spojena u panelu desno, onako kako stoje u kvadratu. */
  const quad = (parts, state) => parts.map((p, i) => mark.cell(`q${i}`, RX + (i % 2) * 86, 120 + Math.floor(i / 2) * 44, 80, 38, p.leaf ? p.val : "podeljen", { size: p.leaf ? 18 : 13, state }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kvadrat jedne boje je jedan list", height: HEIGHT,
    lead: "Tabela od nula i jedinica se zapisuje kao stablo. Kvadrat u kom je sve isto je jedan <b>list</b>, ma koliko bio velik. Ostali se dele na četiri jednaka dela, i isto pravilo važi za svaki od njih.",
    frames({ g }) {
      const root = build(g), f = [], n = g.length, nodes = all(root), shown = new Set();
      f.push({ shown: new Set(), say: `Tabela je ${n} × ${n}, dakle ima ${fields(n * n)}. Stranica je uvek stepen dvojke, pa svaki kvadrat može da se polovi sve do jednog polja.` });
      shown.add("r");
      if (root.leaf) f.push({ shown: new Set(shown), q: root, at: "r", lines: ["sva polja su ista"], say: `Sva polja su ${root.val}. Nema šta da se deli: celo stablo je jedan čvor, list sa vrednošću ${root.val}.` });
      else {
        const odd = cells(root).find(([r, c]) => g[r][c] !== root.val);
        f.push({ shown: new Set(shown), q: root, at: "r", odd, lines: ["nije jedne boje", "deli se na četiri"], say: `U tabeli ima i nula i jedinica, pa koren nije list. On sam ne nosi podatak: ${code("val")} mu može biti bilo šta, a na slici je zato tačka.` });
        root.kids.forEach((k, i) => {
          for (const x of all(k)) shown.add(x.key);
          f.push({ shown: new Set(shown), q: k, at: k.key, lines: [`${i + 1}. dete: ${PLACES[i]}`, k.leaf ? `list, vrednost ${k.val}` : `deli se dalje, ${all(k).length} ${plural(all(k).length, "čvor", "čvora", "čvorova")}`], say: `${i + 1}. dete je kvadrat ${k.size} × ${k.size} ${PLACES[i]}. ${k.leaf ? `${k.size > 1 ? `Ceo je jedne boje, pa ${plural(k.size ** 2, "ga", "sva", "svih")} ${fields(k.size ** 2)} zamenjuje jedan list.` : "Jedno polje je uvek jedne boje."}` : `Nije jedne boje, pa i on ima svoje četvoro dece, istim redom: gore levo, gore desno, dole levo, dole desno.`}` });
        });
      }
      f.push({ shown: new Set(nodes.map((x) => x.key)), done: true, answer: levelOrder(root), lines: [`${fields(n * n)}`, `${leaves(root).length} ${plural(leaves(root).length, "list", "lista", "listova")}, ${nodes.length} ${plural(nodes.length, "čvor", "čvora", "čvorova")} ukupno`], say: `Gotovo stablo ima ${nodes.length} ${plural(nodes.length, "čvor", "čvora", "čvorova")}. Važno je da je <b>najmanje moguće</b>: četiri lista iste boje sa istim roditeljem ne smeju da ostanu, jer je tada i roditelj jednobojan.` });
      return f;
    },
    draw: (f, { g }) => base(g, build(g), f),
    article: [
      ["Šta se traži", `
        <p>Od tabele n × n treba napraviti ${concept("kvadratno-stablo", "kvadratno stablo")}. Čvor ima dva podatka: ${code("is_leaf")} kaže da li je kvadrat jedne boje, a ${code("val")} koje je. Čvor koji nije list ima tačno četvoro dece: gore levo, gore desno, dole levo i dole desno.</p>
        <p>Za tabelu ${code("[[0,1],[1,0]]")} zapis po nivoima je ${code("[[0,1],[1,0],[1,1],[1,1],[1,0]]")}. Svaki par je ${code("[is_leaf, val]")}: prvi je koren, koji nije list, a za njim četiri lista.</p>`],
      ["Vrednost čvora koji nije list", `
        <p>Zadatak kaže da je svejedno šta piše u ${code("val")} kad čvor nije list. Rešenja ovde uvek upisuju ${code("true")}, kao u primerima na sajtu. Iz toga sledi i zamka: četvoro dece sa istim ${code("val")} ne znači istu boju, jer neko od njih možda nije list.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela je kvadratna, a n je stepen dvojke od 1 do 64.</li><li>Svako polje je 0 ili 1.</li></ul>
        <p>Za n = 1 odgovor je jedan list. Najviše čvorova daje šahovska tabla: za 64 × 64 to je 4.096 listova i 1.365 ostalih, ukupno 5.461.</p>
        <p class="note">Tekst i ograničenja su napisani po sećanju, a rešenja nisu slata na LeetCode.</p>`],
      ["U čemu je razlika među rešenjima", `
        <p>Sva četiri prave isto stablo. Razlikuju se samo po tome kako odgovaraju na pitanje „da li je ovaj kvadrat jedne boje“: čitanjem svih polja, iz odgovora za četiri dela, iz unapred sabranih zbirova, ili tako što ceo komad reda pročitaju kao jedan broj.</p>`],
      ["Rust na LeetCode-u", `
        <p>LeetCode ovaj zadatak nema u Rustu. Čvor je ovde ${code("QuadNode { val, is_leaf, top_left, top_right, bottom_left, bottom_right }")}, a svako dete je ${code("Option<Box<QuadNode>>")}. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>`],
      ["Srodni zadaci", `
        <p>Podelu na polovine umesto na četvrtine ima ${problem("0108_sorted_array_to_bst", "108")}. Grane u kojima je sve isto, ali u binarnom stablu koje je već dato, broji ${problem("0250_count_univalue_subtrees", "250")}. Zbirove po pravougaonicima koristi ${problem("0304_range_sum_query_2d_immutable", "304", "uglovi")}.</p>`],
    ],
  };

  // ---------- 1. provera kvadrata ----------
  const checking = {
    id: "pregled", tab: "1. Pregled kvadrata", name: "Pregled celog kvadrata", file: "check_square", title: "Pročitaj kvadrat, pa ga po potrebi podeli", height: HEIGHT, technique: ["Brute force"],
    time: "O(n² log n)", space: "O(log n)",
    lead: "Kvadrat se čita red po red dok se ne naiđe na drugu boju. Ako se to ne desi, on je list. Ako se desi, deli se na četiri, i svaki deo se čita ispočetka.",
    pro: "Tačno ono što piše u zadatku, bez ijednog dodatnog podatka", con: "Polja pročitana u velikom kvadratu čitaju se ponovo u manjem",
    why: [["Prednost", "Pregled staje na prvoj razlici, pa se šarena tabela deli skoro bez čitanja."], ["Mana", "Kad je razlika na kraju kvadrata, pročita se sve pre nje, i to na svakom nivou."]],
    frames({ g }) {
      const root = build(g), f = [], shown = new Set();
      let reads = 0, first = true;
      f.push({ shown: new Set(), lines: ["pročitano: 0"], hl: ["Some(build(&grid, 0, grid.len()))"], say: `Kreće se od cele tabele. Kvadrat je zadat svojim redovima, levom kolonom i stranicom.` });
      (function go(n) {
        shown.add(n.key);
        const list = cells(n), stop = list.findIndex(([r, c]) => g[r][c] !== n.val), count = stop < 0 ? list.length : stop + 1;
        reads += count;
        f.push({ shown: new Set(shown), q: n, at: n.key, odd: stop < 0 ? null : list[stop], read: stop < 0 ? null : (r, c) => (r - n.r) * n.size + (c - n.c) <= stop, lines: [`u ovom kvadratu: ${count} od ${n.size ** 2}`, `pročitano: ${reads}`], hl: n.leaf ? ["return Box::new(QuadNode::new(color == 1, true));"] : [".all(|row| row[left..left + size].iter().all(|&x| x == color));", "let (top, bottom) = rows.split_at(half);"],
          say: n.leaf ? `${where(n)}: ${n.size > 1 ? `sva ${plural(count, "polje", "polja", "polja")} su ${n.val}, i to se zna tek kad se ${plural(count, "pročita", "pročitaju", "pročitaju")}` : `jedno polje, uvek jedne boje`}. List sa vrednošću ${n.val}.` : `${where(n)}: prvo polje je ${n.val}, a ${count}. po redu je ${1 - n.val}. ${first ? "Tu pregled staje, jer je jedna razlika dovoljna. Kvadrat se deli, a pročitana polja se zaboravljaju: delovi će ih čitati ponovo." : "Deli se na četiri."}` });
        if (!n.leaf) first = false;
        n.kids.forEach(go);
      })(root);
      const total = g.length ** 2;
      f.push({ shown: new Set(all(root).map((n) => n.key)), done: true, answer: levelOrder(root), lines: [`polja: ${total}`, `čitanja: ${reads}`], hl: ["Box::new(node)"], say: `Gotovo. Polja je ${total}, a čitanja ${plural(reads, "je bilo", "su bila", "je bilo")} ${reads}${reads > total ? `, dakle ${reads - total} viška` : ""}.` });
      return f;
    },
    draw: (f, { g }) => base(g, build(g), f),
    article: [
      ["Ideja", `
        <p>Pravilo iz zadatka je već rekurzivno, pa se samo prepiše: ako je kvadrat jedne boje, vrati list; ako nije, podeli ga i pozovi isto za svaki deo. Boja se uzme sa prvog polja, a sva ostala se porede sa njom.</p>`],
      ["Zašto je tačno", `
        <p>Kvadrat 1 × 1 je uvek jedne boje, pa se deljenje sigurno završava. Kvadrat veći od toga se deli samo ako u njemu ima obe boje. Zato četiri dela nikad ne mogu da budu četiri lista iste boje, i stablo je najmanje moguće bez ikakvog naknadnog spajanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² log n)</b> kao gornja granica: na svakom nivou kvadrati zajedno pokrivaju najviše celu tabelu, dakle n² polja, a nivoa je log₂ n + 1. Za n = 64 to je najviše 7 · 4.096 = 28.672 čitanja.</p>
        <p>U praksi je manje. Da bi se kvadrat čitao dugo, prvi redovi moraju da budu iste boje, a tada su gornji delovi listovi i dublje se ne ide. Ako se pregled ne prekida na razlici, nego se uvek čita sve, šahovska tabla stvarno plati svih 28.672.</p>
        <p><b>Memorija, O(log n)</b>: otvorenih poziva je najviše 7. Samo stablo se ne računa, jer je ono odgovor.</p>`],
      ["Zamke", `
        <ul><li><b>Prepisivanje delova.</b> Lako je za svaki deo napraviti novu, manju tabelu. To radi, ali na svakom nivou kopira celu tabelu. Dovoljno je proslediti gde deo počinje.</li>
        <li><b>Redosled dece.</b> Drugo dete je gore <b>desno</b>, a ne dole levo. Zamena ta dva daje stablo tabele preklopljene preko dijagonale.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Redovi se dele sa ${concept("split-at", "split_at")}, bez kopiranja, a kolone moraju da ostanu broj ${code("left")}, jer je svaki red poseban ${code("Vec")}.</li>
        <li>${code("all")} staje čim naiđe na prvo ${code("false")}, i spoljašnji i unutrašnji. Vidi ${concept("any-i-all", "any i all")}.</li>
        <li>${code("Option<Box<QuadNode>>")}: čvor sadrži čvorove, pa bez ${code("Box")} ne bi imao konačnu veličinu. Vidi ${concept("option-box", "Option&lt;Box&lt;T&gt;&gt;")}.</li></ul>`],
    ],
  };

  // ---------- 2. spajanje listova ----------
  const merging = {
    id: "spajanje", tab: "2. Spajanje listova", name: "Spajanje četiri lista", file: "merge_leaves", title: "Prvo delovi, pa odluka o celini", height: HEIGHT, technique: ["Bottom-up tree recursion"],
    time: "O(n²)", space: "O(log n)",
    lead: "Rekurzija odmah siđe do pojedinačnih polja. Na povratku svaki kvadrat dobije četiri gotova dela: ako su sva četiri listovi iste boje, i on je list te boje.",
    pro: "Svako polje se čita tačno jednom, ma kakva tabela bila", con: "Do dna silazi i kad je cela tabela jedne boje",
    why: [["Prednost", "Odluka o kvadratu košta četiri poređenja, bez obzira na njegovu veličinu."], ["Zamka", "Ista vrednost nije dovoljna: deo koji nije list ima val koji ništa ne znači."]],
    frames({ g }) {
      const root = build(g), f = [], shown = new Set(), byKey = Object.fromEntries(all(root).map((n) => [n.key, n]));
      let merged = 0, kept = 0, trap = false;
      f.push({ shown: new Set(), lines: [], hl: g.length === 1 ? ["if size == 1 {"] : ["let half = size / 2;"], say: `Prvo se silazi do dna, bez ikakve provere usput. ${g.length > 1 ? "Na slici su pozivi za pojedinačna polja izostavljeni, i svaki kadar je povratak iz jednog većeg kvadrata." : "Ovde je dno odmah tu."}` });
      (function go(q, key) {
        if (q.size === 1) { if (byKey[key]) shown.add(key); return { leaf: true, val: g[q.r][q.c] }; }
        const parts = split(q).map((p, i) => go(p, key + i)), same = parts.every((p) => p.leaf && p.val === parts[0].val);
        if (byKey[key]) shown.add(key);
        const mixed = !same && parts.some((p) => !p.leaf), vals = parts.map((p) => p.val).join(", ");
        const at = `${key === "r" ? "Cela tabela" : `Kvadrat ${q.size} × ${q.size}, ${PLACES[key.at(-1)]}`}`;
        f.push({ shown: new Set(shown), q, at: byKey[key] ? key : null, parts, same, lines: ["četiri dela:"], hl: same ? ["return QuadNode::new(color, true);"] : ["if parts.iter().all(|part| part.is_leaf && part.val == color) {", "parts.map(|part| Some(Box::new(part)));"],
          say: same ? `${at}: četiri lista, svi ${parts[0].val}. ${merged++ ? "Postaju jedan." : "Umesto njih ostaje jedan list iste boje, i roditelj će ga videti kao da je oduvek bio jedan."}` : mixed ? `${at}: ${parts.filter((p) => !p.leaf).length === 1 ? "jedan deo je i sam podeljen" : "neki delovi su i sami podeljeni"}, pa ovo ne može da bude list.${trap ? "" : (trap = true, " Zato se prvo pita da li je deo list, a tek onda koje je vrednosti.")}` : `${at}: sva četiri dela su listovi, ali vrednosti su ${vals}. ${kept++ ? "Ostaje podeljen." : "Nisu iste, pa čvor zadržava svoje četvoro dece."}` });
        return same ? { leaf: true, val: parts[0].val } : { leaf: false };
      })({ r: 0, c: 0, size: g.length }, "r");
      f.push({ shown: new Set(all(root).map((n) => n.key)), done: true, answer: levelOrder(root), lines: [`polja: ${g.length ** 2}`, `čitanja: ${g.length ** 2}`, `spajanja: ${merged}`], hl: ["Some(Box::new(build(&grid, 0, grid.len())))"], say: `Svako polje je pročitano tačno jednom, ukupno ${g.length ** 2}. ${merged ? `Spajanja četiri lista u jedan ${plural(merged, "je bilo", "su bila", "je bilo")} ${merged}.` : "Nijednom četiri lista nisu spojena u jedan."}` });
      return f;
    },
    draw(f, { g }) { return [...base(g, build(g), f), ...(f.parts ? [...quad(f.parts, f.same ? "found" : "compare"), strong("v", RX, 236, f.same ? "→ jedan list" : "→ ostaje podeljen")] : [])]; },
    article: [
      ["Ideja", `
        <p>Pregled odozgo pita isto pitanje više puta: za veliki kvadrat, pa za njegove delove. Ovde se pitanje okrene. Ako se za četiri dela već zna da li su jednobojni i koje su boje, za ceo kvadrat ne treba pročitati nijedno polje. To je ${concept("od-dece-ka-roditelju", "račun od dece ka roditelju")}.</p>`],
      ["Zašto je tačno", `
        <p>Kvadrat je jedne boje tačno onda kad je svaki deo jedne boje i kad su te boje iste. Deo je jedne boje tačno onda kad je iz poziva vraćen kao list. Znači, uslov „sva četiri su listovi i imaju isti ${code("val")}“ je ista tvrdnja kao „sva polja su ista“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Poziva ima n² za polja, pa n²/4, n²/16 i tako dalje, ukupno manje od 4/3 · n². Za n = 64 to je 5.461 poziv. Toliko ih je <b>za svaku</b> tabelu, i kad je cela jedne boje.</p>
        <p><b>Memorija, O(log n)</b>: najviše 7 otvorenih poziva, i u svakom do četiri nezavršena dela.</p>`],
      ["Cena koja se u oznaci ne vidi", `
        <p>O(n²) je bolja granica nego kod pregleda odozgo, ali jedno polje ovde košta ceo poziv funkcije i jedan čvor na stack-u. Pregled čita susedne brojeve iz istog reda, a to procesor radi mnogo brže. Kod tabele 64 × 64 sa velikim jednobojnim delovima zato ovo rešenje u merenju gubi od onog sa lošijom granicom. Brojke su u poređenju.</p>`],
      ["Zamke", `
        <ul><li><b>Izostavljena provera ${code("is_leaf")}.</b> Četiri podeljena dela imaju svi ${code("val = true")}. Bez te provere bi postali list pun jedinica, i pola slike bi nestalo.</li>
        <li><b>Izostavljeno spajanje.</b> Stablo bi i tada opisivalo istu tabelu, ali bi uvek imalo 4/3 · n² čvorova, a zadatak traži najmanje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija vraća ${code("QuadNode")}, a ne ${code("Box")}. Čvor koji se spoji nikad ne stigne na heap, pa se memorija zauzima samo za ono što ostaje u stablu.</li>
        <li>${code("parts.map(...)")} nad nizom od četiri člana vraća opet niz od četiri, pa se odmah rastavi u četiri imena.</li></ul>`],
    ],
  };

  // ---------- 3. zbirovi ----------
  const sums = {
    id: "zbirovi", tab: "3. Zbirovi", name: "Prefiksni zbirovi", file: "prefix_sums", title: "Koliko jedinica ima u kvadratu", height: HEIGHT, technique: ["2D prefix sums"],
    time: "O(n²)", space: "O(n²)",
    lead: "Kvadrat je jedne boje ako u njemu nema nijedne jedinice, ili su sve jedinice. Broj jedinica se iz unapred sabranih zbirova dobija iz četiri broja, za kvadrat bilo koje veličine.",
    pro: "Odluka o svakom kvadratu košta isto, i deli se samo ono što treba", con: "Tabela zbirova je veća od ulaza, i mora da se napravi i kad ne zatreba",
    why: [["Prednost", "Isti zbirovi odgovaraju i na druga pitanja, na primer da li je bar pola kvadrata popunjeno."], ["Mana", "Još (n + 1)² brojeva, da bi se rešilo pitanje sa odgovorom da ili ne."]],
    frames({ g }) {
      const n = g.length, root = build(g), f = [], shown = new Set(), P = range(n + 1).map(() => Array(n + 1).fill(0));
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) P[r + 1][c + 1] = P[r][c + 1] + P[r + 1][c] - P[r][c] + g[r][c];
      let first = true;
      f.push({ shown: new Set(), P, upto: 0, hl: ["let mut cells = vec![0; width * width];"], say: `Tabela zbirova ima red i kolonu više od ulaza, i oni ostaju nule. Na mestu (r, c) će stajati broj jedinica u prvih r redova i prvih c kolona.` });
      f.push({ shown: new Set(), P, upto: n, hl: ["line += x;", "cells[(r + 1) * width + c + 1] = above + line;"], say: `Svako mesto je zbir iznad plus ovaj red dovde. U donjem desnom uglu je ukupan broj jedinica, ${P[n][n]}.` });
      (function go(q) {
        shown.add(q.key);
        const a = P[q.r + q.size][q.c + q.size], b = P[q.r + q.size][q.c], c = P[q.r][q.c + q.size], d = P[q.r][q.c], ones = a - b - c + d, area = q.size ** 2;
        f.push({ shown: new Set(shown), P, upto: n, q, at: q.key, sum: `${a} − ${b} − ${c} + ${d} = ${ones}, od ${area}`, hl: q.leaf ? ["return Box::new(QuadNode::new(ones > 0, true));"] : ["if ones == 0 || ones as usize == size * size {", "let ones = at(end_row, end_col) - at(end_row, col) - above;"],
          say: q.leaf ? `${where(q)}: jedinica je ${ones} od ${area}, ${ones ? "dakle sve" : "nijedna"}. List sa vrednošću ${q.val}.` : `${where(q)}: jedinica je ${ones} od ${area}. ${first ? `Računa se iz četiri ugla: sve do donjeg desnog, manje ono levo, manje ono iznad, plus ugao koji je oduzet dvaput. Nije ni 0 ni ${area}, pa se kvadrat deli.` : "Ni nula ni sve, pa se deli."}` });
        if (!q.leaf) first = false;
        q.kids.forEach(go);
      })(root);
      const count = all(root).length;
      f.push({ shown: new Set(all(root).map((x) => x.key)), P, upto: n, done: true, answer: levelOrder(root), hl: ["Some(Sums { cells, width }.node(0, 0, n))"], say: `Proverenih kvadrata: ${count}. Za svaki su dovoljna četiri čitanja, umesto polje po polje. Tabela zbirova se na kraju baca.` });
      return f;
    },
    draw(f, { g }) {
      const n = g.length, w = 27, q = f.q, corner = (r, c) => q && (r === q.r || r === q.r + q.size) && (c === q.c || c === q.c + q.size);
      return [...base(g, build(g), f), label("lp", RX, 22, "zbirovi"),
        ...f.P.flatMap((row, r) => row.map((v, c) => mark.cell(`p${r}-${c}`, RX + c * w, 30 + r * 22, w - 1, 21, f.upto || !r || !c ? v : "", { size: 12, state: corner(r, c) ? (r > q.r && c > q.c ? "active" : "compare") : f.upto || !r || !c ? "idle" : "ghost" }))),
        ...(f.sum ? [strong("s", RX, 258, f.sum)] : [])];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „da li su sva polja ista“ se pretvara u pitanje „koliko ima jedinica“. Pošto su polja samo 0 i 1, zbir polja je broj jedinica. Jednobojan kvadrat ima zbir 0 ili tačno size². Za zbirove kvadrata postoji poznata priprema, ${concept("prefiksni-zbirovi-u-tabeli", "prefiksni zbirovi u tabeli")}, ista kao u zadatku ${problem("0304_range_sum_query_2d_immutable", "304", "uglovi")}.</p>`],
      ["Zbir iz četiri broja", `
        <p>Od zbira do donjeg desnog ugla oduzme se sve levo od kvadrata i sve iznad njega. Polja koja su i levo i iznad tada su oduzeta dvaput, pa se jednom vrate. U kodu su dva člana spojena u ${code("above")}: to je deo iznad kvadrata, ali samo u njegovim kolonama.</p>`],
      ["Zašto se sada isplati ići odozgo", `
        <p>Pregled odozgo je imao manu da se veliki kvadrat čita ceo. Ovde veliki i mali koštaju isto, pa se ne gubi ništa ako se prvo pita za veliki. A dobija se što se jednobojan deo dalje ne deli: za tabelu jedne boje je dovoljno jedno pitanje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> za pripremu, i još stalna cena po čvoru, a čvorova je najviše 4/3 · n².</p>
        <p><b>Memorija, O(n²)</b>: za n = 64 je 65 · 65 = 4.225 brojeva od po 4 bajta, oko 17 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Samo jedna od dve provere.</b> Zbir 0 je jednobojan kvadrat isto koliko i zbir size².</li>
        <li><b>Tabela zbirova bez dodatnog reda i kolone.</b> Tada svaki kvadrat uz ivicu traži poseban slučaj.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Zbirovi su u jednom ${code("Vec")}-u, red za redom, pa se mesto računa kao ${code("r * width + c")}. To je jedno zauzimanje memorije umesto n + 1.</li>
        <li>Funkcija unutar funkcije ne vidi njene promenljive. Zato je rekurzija metoda male strukture ${code("Sums")}, koja nosi zbirove i širinu. Vidi ${concept("impl-i-metode", "impl i metode")}.</li></ul>`],
    ],
  };

  // ---------- 4. redovi kao bitovi ----------
  const bits = {
    id: "bitovi", tab: "4. Redovi kao bitovi", name: "Redovi kao bitovi", file: "bit_rows", title: "Ceo komad reda u jednom poređenju", height: HEIGHT, best: true, technique: ["Bit packing"],
    time: "O(n²)", space: "O(n)",
    lead: "Red od najviše 64 nule i jedinice staje u jedan broj od 64 bita. Kvadrat stranice k se tada proverava sa najviše k poređenja, a ne k².",
    pro: "Provera kvadrata je k koraka umesto k², a pregled i dalje staje na prvoj razlici", con: "Važi dok red staje u 64 bita; za širu tabelu treba više reči po redu",
    why: [["Prednost", "Priprema je jedan prolaz, a pomoćna memorija najviše 512 bajtova."], ["Mana", "Pomeranje i maska su manje čitljivi od poređenja polja."]],
    frames({ g }) {
      const n = g.length, root = build(g), f = [], shown = new Set(), words = g.map((r) => r.join(""));
      let steps = 0, first = true, flat = true;
      f.push({ shown: new Set(), words: range(n).map(() => ""), hl: ["Some(build(&rows, 0))"], say: `Red tabele je niz nula i jedinica, a to je već zapis broja u binarnom sistemu. Treba ga samo tako i sačuvati.` });
      f.push({ shown: new Set(), words, hl: [".map(|row| row.iter().fold(0, |bits, &x| (bits << 1) | x as u64))"], say: `Svaki red je sada jedan broj. Prvo polje reda je najviši bit, pa se zapis čita isto kao tabela. Polja se posle ovoga više ne čitaju.` });
      (function go(q) {
        shown.add(q.key);
        const part = range(q.size).map((i) => words[q.r + i].slice(q.c, q.c + q.size)), one = /^(0+|1+)$/.test(part[0]), stop = one ? part.findIndex((p) => p !== part[0]) : 0, used = q.leaf ? q.size : stop + 1;
        steps += used;
        const say = q.leaf ? `${where(q)}: ${q.size > 1 ? `${q.size === 2 ? "oba reda su" : q.size === 4 ? "sva četiri reda su" : `svih ${q.size} redova je`} ${part[0]}. ${flat ? (flat = false, `Prvi je jednobojan, a ostali su mu jednaki, pa je to list. ${plural(q.size, "Pročitan je", "Pročitana su", "Pročitano je")} ${q.size} ${plural(q.size, "broj", "broja", "brojeva")} umesto ${q.size ** 2} polja.`) : `List sa vrednošću ${q.val}.`}` : `jedan bit, ${part[0]}, i list.`}`
          : `${where(q)}: ${!one ? `već prvi red, ${part[0]}, ima obe boje.` : `prvi red je ${part[0]}, a ${stop + 1}. je ${part[stop]}.`} ${first ? "Pregled staje i kvadrat se deli." : "Deli se."}`;
        f.push({ shown: new Set(shown), words, q, at: q.key, used, lines: [], note: `koraka: ${steps}`, hl: q.leaf ? ["return Box::new(QuadNode::new(first != 0, true));"] : one ? ["&& rows[1..].iter().all(|row| (row >> shift) & full == first);"] : ["let plain = (first == 0 || first == full)", "let first = (rows[0] >> shift) & full;"], say });
        if (!q.leaf) first = false;
        q.kids.forEach(go);
      })(root);
      f.push({ shown: new Set(all(root).map((x) => x.key)), words, note: `koraka: ${steps}`, done: true, answer: levelOrder(root), hl: ["Box::new(node)"], say: `Gotovo, posle ${n * n} čitanja za pripremu i ${steps} ${plural(steps, "koraka", "koraka", "koraka")} nad brojevima. Što su jednobojni delovi veći, to jedan korak zameni više polja.` });
      return f;
    },
    draw(f, { g }) {
      const n = g.length, q = f.q, w = n * 12 + 16;
      const m = [...base(g, build(g), { ...f, read: q && ((r) => r - q.r < f.used) }), label("lw", RX, 22, "rows, svaki red je jedan broj")];
      f.words.forEach((t, i) => m.push(mark.cell(`w${i}`, RX, 32 + i * 24, w, 22, t, { size: 15, state: !t ? "ghost" : q && i >= q.r && i < q.r + f.used ? "active" : q && i >= q.r && i < q.r + q.size ? "idle" : q ? "dim" : "idle" })));
      if (q) m.push(mark.cell("mask", RX + w + 24, 32 + q.r * 24, q.size * 12 + 16, 22, words(g, q), { size: 15, state: q.size > 1 && !/^(0+|1+)$/.test(words(g, q)) ? "compare" : "active" }), label("lm", RX + w + 24, 46 + (q.r + 1) * 24, "first"));
      if (f.note) m.push(strong("st", RX, 252, f.note));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pregled odozgo je spor zato što poredi polje po polje. Polje nosi samo jedan bit, a u tabeli zauzima 32. Kad se red ${concept("pakovanje-u-bite", "spakuje u bite")}, komad reda širine do 64 postaje jedan broj, i pitanje „da li su svi isti“ je jedno poređenje: svi biti nula, ili svi jedinica.</p>`],
      ["Kako se izdvoji komad reda", `
        <p>Komad širine ${code("size")} sa ${code("shift")} kolona desno od njega: broj se pomeri udesno za ${code("shift")}, pa se sa ${code("full")} zadrži najnižih ${code("size")} bitova. Za red ${code("11110010")} i desnu polovinu to je ${code("shift = 0")}, ${code("full = 1111")}, i ostaje ${code("0010")}. Vidi ${concept("pomeranje-bitova", "pomeranje bitova")}.</p>`],
      ["Zašto je tačno", `
        <p>Kvadrat je jedne boje ako je njegov prvi red jedne boje i ako su svi ostali redovi jednaki prvom. Prvo se proverava poređenjem sa 0 i sa ${code("full")}, a drugo poređenjem brojeva. Deljenje je isto kao kod pregleda odozgo, pa je i stablo isto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Priprema pročita svako polje jednom. Posle toga kvadrat stranice k košta najviše k koraka, a takvih je (n/k)². Zbir po nivoima je n²/n + ... + n²/2 + n², dakle manje od 2n². Velikih kvadrata ima malo i jeftini su: cela tabela 64 × 64 košta najviše 64 koraka, a ne 4.096.</p>
        <p><b>Memorija, O(n)</b>: 64 broja od 8 bajtova za najveću tabelu.</p>`],
      ["Granica od 64", `
        <p>Rešenje se oslanja na ograničenje iz zadatka. Za tabelu 128 × 128 bi red bio dva broja, a kod bi morao da pazi u kom od njih je komad. Kvadrati do 64 su uvek ceo komad jednog broja, jer počinju na umnošku svoje stranice, pa bi samo najviši nivoi bili drugačiji.</p>`],
      ["Zamke", `
        <ul><li><b>${code("(1 << size) - 1")} za size = 64.</b> Pomeranje za celu širinu tipa u Rustu obara program u razvojnoj verziji, a u drugoj daje pogrešnu masku. ${code("u64::MAX >> (64 - size)")} radi za svaki size od 1 do 64.</li>
        <li><b>Leva polovina je viša.</b> Prvo polje reda je najviši bit, pa levi deo ima <b>veći</b> pomeraj.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("fold(0, |bits, &x| (bits << 1) | x as u64)")} gradi broj cifru po cifru: postojeće pomeri ulevo i dopiši novi bit. Vidi ${concept("fold", "fold")}.</li>
        <li>Stranica kvadrata se ne prosleđuje, jer je jednaka broju redova u isečku.</li></ul>`],
    ],
  };
  /** Prvi red kvadrata kao tekst od nula i jedinica. */
  function words(g, q) { return g[q.r].slice(q.c, q.c + q.size).join(""); }

  // ---------- ulaz ----------
  function parse(text) {
    const rows = text.replace(/\]\s*,\s*\[/g, "/").replace(/[[\],\s]/g, "").split("/");
    const n = rows.length;
    if (![1, 2, 4, 8].includes(n)) throw new Error("tabela: broj redova za prikaz je 1, 2, 4 ili 8, a redovi se odvajaju znakom /.");
    if (rows.some((r) => r.length !== n)) throw new Error(`tabela: svaki red mora da ima ${n} ${plural(n, "polje", "polja", "polja")}, koliko ima i redova.`);
    if (rows.some((r) => /[^01]/.test(r))) throw new Error("tabela: dozvoljeni su samo 0 i 1.");
    const g = rows.map((r) => [...r].map(Number));
    if (leaves(build(g)).length > MAX_LEAVES) throw new Error(`tabela: stablo za prikaz sme da ima najviše ${MAX_LEAVES} listova.`);
    return { g };
  }

  LC.start({
    number: 427, title: "Construct Quad Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/construct-quad-tree/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "stablo",
      summary: "Od kvadratne tabele nula i jedinica napravi stablo u kom je svaki jednobojan kvadrat jedan list, a ostali imaju četvoro dece.",
      topics: ["Array", "Matrix", "Recursion"],
      techniques: ["2D prefix sums", "Bit packing", "Bottom-up tree recursion", "Brute force", "Divide and conquer"],
      structures: ["Matrix", "Quadtree", "Vec"],
      rust: ["any and all", "Bit shifts", "fold", "impl and methods", "Option<Box<T>>", "split_at"],
    },
    input: {
      fields: [{ id: "g", label: "tabela, redovi odvojeni sa /", size: 74 }],
      presets: [
        { label: "Razlika na kraju kvadrata", values: { g: "11110011/11110011/11111100/11111100/11110000/11110000/11110000/11110001" } },
        { label: "LeetCode 1", values: { g: "01/10" } },
        { label: "LeetCode 2", values: { g: "11110000/11110000/11111111/11111111/11110000/11110000/11110000/11110000" } },
        { label: "Jedno polje", values: { g: "0" } },
        { label: "Jedna boja", values: { g: "1111/1111/1111/1111" } },
        { label: "Šahovska tabla", values: { g: "0101/1010/0101/1010" } },
        { label: "Podeljen deo i tri lista", values: { g: "1011/0111/1111/1111" } },
      ],
      parse: (q) => parse(q.g),
      random(rnd) {
        for (;;) {
          const n = 2 ** Math.floor(rnd() * 4), g = range(n).map(() => Array(n).fill(rnd() < 0.5 ? 0 : 1)), low = rnd() < 0.5;
          for (const row of g) row.fill(low ? 0 : 1);
          for (let k = Math.floor(rnd() * 5); k > 0; k--) {
            const r = Math.floor(rnd() * n), c = Math.floor(rnd() * n), h = 1 + Math.floor(rnd() * (n - r)), w = 1 + Math.floor(rnd() * (n - c)), v = rnd() < 0.5 ? 0 : 1;
            for (let i = r; i < r + h; i++) g[i].fill(v, c, c + w);
          }
          if (leaves(build(g)).length <= MAX_LEAVES) return { g };
        }
      },
      /** Nezavisno od scena: iz zapisa se oboji prazna tabela, i ne sme biti četiri ista lista ispod istog čvora. */
      valid({ g }, ans) {
        const items = JSON.parse(ans), n = g.length, out = range(n).map(() => Array(n).fill(null)), waiting = [{ r: 0, c: 0, size: n, up: null }];
        const under = new Map();
        let i = 0;
        for (const q of waiting) {
          const item = items[i++] ?? null;
          if (!q) { if (item) return false; continue; }
          if (!item) return false;
          const [leaf, val] = item;
          if (q.up) under.set(q.up, [...(under.get(q.up) ?? []), leaf ? val : "x"]);
          if (leaf) { for (let r = q.r; r < q.r + q.size; r++) out[r].fill(val, q.c, q.c + q.size); waiting.push(null, null, null, null); }
          else { const h = q.size / 2; if (h < 1) return false; for (const [r, c] of [[0, 0], [0, h], [h, 0], [h, h]]) waiting.push({ r: q.r + r, c: q.c + c, size: h, up: q }); }
        }
        return i >= items.length && JSON.stringify(out) === JSON.stringify(g) && [...under.values()].every((v) => new Set(v).size > 1 || v[0] === "x");
      },
    },
    scenes: [task, checking, merging, sums, bits],
    compare: {
      nLabel: "stranica tabele", race: [2, 4, 8, 16, 32, 64],
      layouts: [["blocks", "pravougaonici"], ["random", "slučajna polja"], ["uniform", "jedna boja"], ["corner", "razlika u uglu"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu. n je stranica tabele, pa polja ima n². U vreme ulazi i oslobađanje ulazne tabele, a oslobađanje stabla ne. Zadatak dozvoljava n do 64.",
      verdictTitle: "Izabrano: redovi kao bitovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { blocks: "pravougaonici", random: "slučajna polja", uniform: "jedna boja", corner: "razlika u uglu" }, others = { check_square: "pregled", merge_leaves: "spajanje", prefix_sums: "zbirovi" };
        const row = (s) => Object.keys(kinds).map((l) => `${kinds[l]} ${t(at(l, 64)[s])} prema ${t(at(l, 64).bit_rows)}`).join(", ");
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(others).filter((k) => r[k] < r.bit_rows * 0.9).map((k) => `${others[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.bit_rows)}`)));
        return `<p>Tri rešenja imaju granicu O(n²). Među njima redovi kao bitovi imaju kratku pripremu, ne silaze u jednobojne delove, i troše najviše 512 bajtova pomoćne memorije. Tabelu 64 × 64 od nekoliko pravougaonika obrade za ${t(at("blocks", 64).bit_rows)}.</p>
        <ul><li><b>Zašto ne pregled celog kvadrata:</b> kod je najkraći, i na šarenoj tabeli staje posle nekoliko polja. Ali granica mu je O(n² log n). Za n = 64: ${row("check_square")}.</li>
        <li><b>Zašto ne spajanje listova:</b> ima dobru granicu i ne troši memoriju, ali za svako polje poziva funkciju, i kad je tabela jedne boje. Za n = 64: ${row("merge_leaves")}.</li>
        <li><b>Zašto ne zbirovi:</b> pravi tabelu od (n + 1)² brojeva za pitanje na koje je dovoljan jedan bit po polju. Za n = 64: ${row("prefix_sums")}.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj tabeli"}.</li></ul>`;
      },
      article: [
        ["Šta se plaća za odluku o jednom kvadratu", `
          <table><thead><tr><th>rešenje</th><th>kvadrat stranice k</th><th>priprema</th><th>silazi u jednobojan deo</th></tr></thead><tbody>
          <tr><td>pregled</td><td>do k² polja</td><td>nema</td><td>ne</td></tr>
          <tr><td>spajanje</td><td>četiri poređenja</td><td>nema</td><td>da, do svakog polja</td></tr>
          <tr><td>zbirovi</td><td>četiri čitanja</td><td>(n + 1)² zbirova</td><td>ne</td></tr>
          <tr><td>bitovi</td><td>do k koraka</td><td>n brojeva</td><td>ne</td></tr></tbody></table>`],
        ["Kod šarene tabele odlučuje samo stablo", `
          <p>Kad je svako polje slučajno, skoro svako polje je svoj list, i stablo 64 × 64 ima preko 5.000 čvorova. Svaki od njih je posebno zauzimanje memorije, isto u svim rešenjima. Taj deo posla je tada mnogo veći od provera, pa su i razlike među rešenjima srazmerno manje nego kod tabele jedne boje.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Tabela do 64, ili široka a samo 0 i 1:</b> redovi kao bitovi, po potrebi sa više reči po redu.</li>
          <li><b>Polja imaju više boja:</b> spajanje listova radi bez izmene. Zbirovi i bitovi se oslanjaju na to da su vrednosti samo 0 i 1.</li>
          <li><b>List sme da bude i „skoro jednobojan“,</b> kao kod sažimanja slike: zbirovi, jer daju koliko ima jedinica, a ne samo da li su sve iste.</li>
          <li><b>Polja stižu jedno po jedno ili se menjaju:</b> spajanje, jer izmena jednog polja menja samo odluke na putu od njega do korena.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Odozdo bez rekurzije.</b> Prvo n² listova, pa nivo po nivo upola manja tabela čvorova. Ista ideja kao spajanje, ali uz pomoćnu tabelu od n² čvorova.</li>
          <li><b>Zajednički listovi.</b> Sva deca iste boje mogu da budu jedan te isti čvor, sa ${concept("rc-i-refcell", "Rc")} umesto ${code("Box")}. Memorije je manje, ali oblik čvora iz zadatka to ne predviđa.</li>
          <li><b>Pregled bez prekida na prvoj razlici.</b> Isti kod, samo uvek plaća najgori slučaj.</li></ul>`],
      ],
    },
  });
})();
