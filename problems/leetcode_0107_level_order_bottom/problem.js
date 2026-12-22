// Binary Tree Level Order Traversal II: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const list = (vals) => `[${vals.join(", ")}]`;
  const lists = (rows) => code(`[${rows.map(list).join(", ")}]`);

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 36, dy: 54, dx: 44 }, CELL = 40, STEP = 44, GAP = 14;
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  /** Čvorovi po rednom broju iz zapisa, i nivoi kao spiskovi tih brojeva. */
  function index(root) {
    const val = {}, depth = {}, by = {}, levels = [];
    for (const { node, depth: d } of tree.place(root, PLACE).values()) { by[node.id] = node; val[node.id] = node.val; depth[node.id] = d; (levels[d] ??= []).push(node.id); }
    return { by, val, depth, levels, count: Object.keys(val).length, wide: Math.max(1, ...levels.map((l) => l.length)) };
  }
  const textSize = (t) => (String(t).length > 4 ? 11 : String(t).length > 3 ? 13 : 16);
  /** Stablo, sa rednim brojem nivoa levo od njega. `look(id)` vraća stanje čvora. */
  function drawTree(root, look, sub = () => undefined, tag = (d) => `nivo ${d}`) {
    if (!root) return [mark.text("none", W / 2, 120, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })];
    const left = Math.min(...[...tree.place(root, PLACE).values()].map((s) => s.x)) - SIZE / 2 - 10;
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: look(n.id), sub: sub(n.id) }) }),
      ...index(root).levels.map((_, d) => mark.text(`d${d}`, left, PLACE.y + d * PLACE.dy + 4, tag(d), { anchor: "end", cls: "label", size: 12 }))];
  }
  /** Red polja na stalnom mestu. `key` polja je čvor, pa se isto polje pomera kad mu se promeni mesto. */
  function strip(key, y, label, items, slots, left = (W - slots * STEP + STEP - CELL) / 2) {
    return [mark.text("l" + key, left + (slots * STEP - STEP + CELL) / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...items.map((o, i) => mark.cell(key + (o.id ?? i), left + i * STEP, y, CELL, 34, o.t, { size: textSize(o.t), state: o.state, sub: o.sub }))];
  }
  /** Dva niza jedan pored drugog; prelazak čvora iz jednog u drugi je pomeranje istog polja. */
  function pair(y, [leftLabel, leftItems], [rightLabel, rightItems], wide) {
    const block = wide * STEP - STEP + CELL, gap = Math.max(40, 150 - block), left = (W - 2 * block - gap) / 2;
    return [...strip("w", y, leftLabel, leftItems, wide, left).map((m, i) => (i ? m : { ...m, key: "lw1" })), ...strip("w", y, rightLabel, rightItems, wide, left + block + gap).map((m, i) => (i ? m : { ...m, key: "lw2" }))];
  }
  /**
   * Rezultat: grupe polja, po jedna za nivo. `rows` je spisak { d, ids }, redom kojim stoje u rezultatu. Svaka
   * grupa odmah dobija širinu celog nivoa, da se susedne ne bi pomerale dok se ona puni.
   */
  function result(y, root, rows, look = () => "seen", label = "rezultat") {
    const { val, levels, count } = index(root), total = Math.max(CELL, count * STEP + (levels.length - 1) * GAP - 4);
    const m = [mark.text("lo", W / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 })];
    let x = (W - total) / 2;
    for (const { d, ids } of rows) {
      const width = levels[d].length * STEP - STEP + CELL;
      m.push(mark.text(`g${d}`, x + width / 2, y + 50, `nivo ${d}`, { anchor: "middle", cls: "label", size: 12 }));
      ids.forEach((id, i) => m.push(id == null ? mark.cell(`z${d}_${i}`, x + i * STEP, y, CELL, 34, "0", { size: 16, state: "ghost" }) : mark.cell(`o${id}`, x + i * STEP, y, CELL, 34, val[id], { size: textSize(val[id]), state: look(id, d) })));
      x += width + GAP + 4;
    }
    return m;
  }
  function parseTree(text, low, high) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = tree.inorder(root);
    if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    if (all.some((n) => n.val < low || n.val > high)) throw new Error(`stablo: vrednosti su od ${low} do ${high}.`);
    return root;
  }
  /** Nasumičan oblik koji staje na scenu. */
  function grow(values, rnd, room = MAX_LEVELS) {
    const half = 2 ** (room - 1) - 1, n = values.length;
    if (!n) return null;
    const from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
    return { val: values[at], left: grow(values.slice(0, at), rnd, room - 1), right: grow(values.slice(at + 1), rnd, room - 1) };
  }
  const randomTree = (rnd, limit) => ({ root: tree.parse(tree.format(grow(Array.from({ length: Math.floor(rnd() * (MAX_NODES + 1)) }, () => Math.floor(rnd() * (2 * limit + 1)) - limit), rnd))) });
  /** Nivoi za proveru, nezavisno od scena: mesta sa crteža, uređena po visini pa sleva nadesno. */
  function levelsByPlace(root) {
    const out = [];
    for (const s of [...tree.place(root).values()].sort((a, b) => a.depth - b.depth || a.x - b.x)) (out[s.depth] ??= []).push(s.node.val);
    return out;
  }
  const copy = (rows) => rows.map((r) => ({ d: r.d, ids: [...r.ids] }));
  const valuesOf = (rows, val) => rows.map((r) => r.ids.map((id) => val[id]));
  const rowState = (f) => (id, d) => (f.done ? "found" : f.at === id || f.now?.includes(id) || f.hot?.includes(d) ? "active" : "seen");
  const treeState = (f) => (id) => (f.done ? "found" : f.at === id || f.now?.includes(id) ? "active" : f.wait?.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) || f.old?.includes(id) ? "seen" : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Od najdubljeg nivoa ka korenu", height: 440,
    lead: "Vrati vrednosti stabla po nivoima, ali tako da najdublji nivo bude prvi, a koren poslednji. Unutar nivoa je redosled običan, sleva nadesno.",
    frames({ root }) {
      const { by, val, levels } = index(root), f = [], rows = [], last = levels.length - 1;
      f.push({ rows: [], hl: [], say: root ? `Nivoi se i dalje broje od korena: on je nivo 0. Menja se samo redosled ispisa, pa je prvi na redu nivo ${last}.` : "Stablo bez ijednog čvora je dozvoljeno. Nema nijednog nivoa, pa je rezultat prazan spisak." });
      for (let d = last; d >= 0; d--) {
        rows.push({ d, ids: levels[d] });
        const leaf = d < last && levels[d].map((id) => by[id]).find((n) => !n.left && !n.right);
        const told = f.some((x) => x.leaf);
        f.push({ rows: copy(rows), now: levels[d], leaf: !!leaf, hl: [], say: `Nivo ${d}: ${code(list(levels[d].map((id) => val[id])))}.${leaf && !told ? ` Čvor ${leaf.val} nema dece, a ipak nije u prvom spisku. Nivo je rastojanje od <b>korena</b>, a ne od dna.` : d === last && last ? " Ovo su čvorovi najdalji od korena, a od njega se kreće." : d === 0 ? " Koren je uvek poslednji." : ""}` });
      }
      const r = valuesOf(rows, val);
      f.push({ rows: copy(rows), done: true, answer: r, hl: [], say: `Rezultat je ${lists(r)}${root ? `. Svaki spisak je isti kao u zadatku 102, samo su spiskovi poređani obrnuto` : ""}.` });
      return f;
    },
    draw: (f, { root }) => [...drawTree(root, treeState(f)), ...result(360, root, f.rows, rowState(f))],
    article: [
      ["Šta se traži", `
        <p>Isti nivoi kao u zadatku <a href="../leetcode_0102_level_order/index.html">102</a>, samo obrnutim redom. Za stablo ${code("3, 9, 20, null, null, 15, 7")} rezultat je ${code("[[15, 7], [9, 20], [3]]")}. Brojevi unutar nivoa ostaju sleva nadesno. Obrće se spoljni spisak, a unutrašnji ne.</p>
        <p>O samom obilasku piše na stranici ${concept("obilazak-po-nivoima", "Obilazak po nivoima")}.</p>`],
      ["U čemu je teškoća", `
        <p>Stablo se može čitati samo odozgo: u ruci je koren, a do najdubljih čvorova se stiže tek na kraju. Prvi deo rezultata je dakle poslednji koji se sazna. Ostaje pitanje šta raditi sa nivoima koji su stigli prerano:</p>
        <ul><li>stalno ih pomerati da se napravi mesto ispred njih;</li>
        <li>složiti ih običnim redom, pa na kraju obrnuti;</li>
        <li>unapred saznati koliko će ih biti, i svaki staviti na konačno mesto;</li>
        <li>zapamtiti sve čvorove, a rezultat praviti tek od poslednjih.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Nivo nije visina podstabla.</b> Primamljivo je grupisati čvorove po tome koliko su daleko od lista ispod sebe. Tada bi svi listovi završili zajedno, u prvom spisku. To je drugo pitanje. Početni primer ima list koji je tik ispod korena.</li>
        <li><b>Obrtanje pogrešnog spiska.</b> Ako se obrne i svaki nivo, dobije se čitanje zdesna nalevo.</li>
        <li><b>Prazno stablo.</b> Rezultat je ${code("[]")}, bez ijednog nivoa.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 2.000.</li><li>Vrednosti su od −1.000 do 1.000 i smeju da se ponavljaju.</li></ul>
        <p>Nivoa može da bude najviše 2.000, kad je stablo lanac. To je slučaj u kom se vidi cena pomeranja: svaki nivo ima jedan broj, a spiskova je najviše moguće.</p>`],
      ["Kada ovo zaista treba", `
        <p>Redosled od dna ka vrhu je redosled u kom su deca uvek gotova pre roditelja. Tako se brišu ugnežđeni folderi, i tako se zbirovi prenose sa stavki na kategorije, a sa njih na nadređene kategorije. Tada se obično ne traže spiskovi po nivoima, nego samo taj redosled, a njega najjednostavnije daje četvrto rešenje.</p>`],
    ],
  };

  // ---------- 1. ubacivanje na početak ----------
  const insert = {
    id: "ubacivanje", tab: "1. Na početak", name: "Ubacivanje na početak", file: "insert_front", title: "Svaki novi nivo ispred svih", height: 490,
    time: "O(n²)", space: "O(n)",
    lead: "Stablo se obilazi odozgo naniže, pomoću reda. Svaki pročitan nivo se u rezultat stavlja na prvo mesto, ispred svih ranijih.",
    pro: "Rezultat je u svakom trenutku u traženom redosledu", con: "Svi raniji nivoi se pomeraju, pa lanac košta kvadratno",
    why: [["Prednost", "Nema završnog koraka koji bi mogao da se zaboravi."], ["Mana", "Za 2.000 nivoa ima skoro dva miliona pomeranja."]],
    frames({ root }) {
      const { by, val, levels, wide } = index(root), f = [], rows = [];
      let moves = 0;
      f.push({ rows: [], q: root ? [root.id] : [], moves, hl: ["root.into_iter().collect();"], say: root ? "U redu čeka koren. Kad se nivo skine sa reda, u redu ostaje tačno sledeći nivo." : "Koren ne postoji, pa je red prazan od početka." });
      levels.forEach((ids, d) => {
        const old = levels.slice(0, d).flat(), kids = levels[d + 1] ?? [];
        f.push({ rows: copy(rows), q: [...kids], now: ids, old, moves, hl: ["level.push(node.val);", "queue.extend(node.left.clone());", "queue.extend(node.right.clone());"], say: `Sa reda se ${ids.length === 1 ? "skida" : "skidaju"} ${ids.map((id) => val[id]).join(", ")}, i to je nivo ${d}. ${kids.length ? `U red ${kids.length === 1 ? "ulazi" : "ulaze"} ${kids.map((id) => val[id]).join(", ")}.` : "Dece nema nijedan, pa je red prazan."}` });
        moves += rows.length;
        rows.unshift({ d, ids });
        f.push({ rows: copy(rows), q: [...kids], old: [...old, ...ids], hot: [d], moves, hl: ["out.insert(0, level);"], say: d === 0 ? "Rezultat je prazan, pa nivo 0 samo staje u njega." : `Nivo ${d} mora na prvo mesto, pa se ${d === 1 ? "nivo 0 pomera" : `${d} ${plural(d, "raniji nivo pomera", "ranija nivoa pomeraju", "ranijih nivoa pomera")}`} za jedno mesto.${d === 1 ? " Pomera se samo zapis o nivou, a ne i brojevi u njemu." : d === 2 ? " Nivo 0 je već drugi put pomeren, a biće i ubuduće, sa svakim novim." : ""}` });
      });
      f.push({ rows: copy(rows), q: [], moves, done: true, answer: valuesOf(rows, val), hl: ["while !queue.is_empty() {"], say: root ? `Red je prazan. Rezultat je ${lists(valuesOf(rows, val))}. Za ${levels.length} ${plural(levels.length, "nivo", "nivoa", "nivoa")} je bilo ${moves} ${plural(moves, "pomeranje", "pomeranja", "pomeranja")}.` : "Petlja se ne izvrši nijednom, i rezultat je prazan spisak." });
      f.forEach((x) => { x.wide = wide; });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, treeState({ ...f, wait: f.q })), ...strip("q", 308, "red", f.q.map((id) => ({ id, t: val[id], state: "compare" })), Math.max(2, f.wide)),
        ...result(398, root, f.rows, rowState(f)), mark.text("moves", W / 2, 476, `pomeranja nivoa: ${f.moves}`, { anchor: "middle", cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `
        <p>Zadatak kaže „odozdo naviše“, a čita se odozgo naniže. Najneposrednije je da svaki novi nivo stane ispred dotadašnjih. Posle poslednjeg je prvi baš najdublji, i posla više nema.</p>
        <p>Nivoi se dobijaju ${concept("pretraga-u-sirinu", "pretragom u širinu")}: pre svakog nivoa se zapamti koliko je čvorova u redu, i toliko se skine.</p>`],
      ["Zašto je tačno", `
        <p>Posle obrade nivoa d, u rezultatu su nivoi d, d − 1, …, 0, tim redom. Za d = 0 je to jasno. Ubacivanje nivoa d + 1 na mesto 0 ostavlja redosled ostalih nepromenjen, pa tvrdnja važi i dalje.</p>`],
      ["Šta se tačno pomera", `
        <p>Spoljni ${code("Vec")} ne sadrži brojeve, nego za svaki nivo mali zapis: adresu, kapacitet i dužinu, ukupno 24 bajta. ${concept("vec-insert", "Vec::insert")} pomera te zapise, a brojevi ostaju gde jesu. Zato je ovo rešenje za širok, a plitak oblik sasvim dobro: nivoa je malo, i pomera se par stotina bajtova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + h²),</b> gde je h broj nivoa. Pomeranja ima 0 + 1 + … + (h − 1), dakle h(h − 1) / 2. Za 11 nivoa, koliko ima potpuno stablo od 2.000 čvorova, to je 55. Za lanac od 2.000 nivoa je 1.999.000 pomeranja po 24 bajta, oko 48 MB prepisivanja. Pošto h sme da bude n, najgori slučaj je O(n²).</p>
        <p><b>Memorija, O(n)</b> za red: najširi nivo ima do oko polovine čvorova.</p>`],
      ["Zamke", `
        <ul><li><b>Prolazi na testovima.</b> Granica od 2.000 čvorova je mala, pa kvadratno rešenje radi za oko milisekundu ili dve. Sa deset puta više nivoa posao je sto puta veći.</li>
        <li><b>Isti obrazac u drugim jezicima.</b> ${code("list.insert(0, x)")} i ${code("unshift")} izgledaju kao jedna operacija, a u petlji daju kvadratno vreme.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Popravka bez promene ideje bi bila ${concept("vecdeque", "VecDeque")}: njegov ${code("push_front")} je O(1). Zadatak međutim traži ${code("Vec")}, pa bi na kraju sledilo i pretvaranje, a ${code("reverse")} rešava isto bez druge strukture.</li>
        <li>${code("let Some(node) = queue.pop_front() else")} je ${concept("let-else", "let else")}. Red u toj petlji ne može da bude prazan, ali kompajler to ne zna, pa se slučaj mora pokriti.</li></ul>`],
    ],
  };

  // ---------- 2. obrtanje na kraju ----------
  const flip = {
    id: "obrtanje", tab: "2. Obrtanje", name: "Obrtanje na kraju", file: "reverse_at_end", title: "Složi kako stiže, pa obrni jednom", height: 480, best: true, technique: ["Level-order traversal", "Breadth-first search"],
    time: "O(n)", space: "O(n)",
    lead: "Nivoi se dodaju na kraj, u redosledu u kom se čitaju. Kad stablo bude obiđeno, spisak nivoa se obrne jednim pozivom.",
    pro: "Običan obilazak po nivoima i jedna naredba na kraju", con: "Dok se ne obrne, rezultat je u pogrešnom redosledu",
    why: [["Prednost", "Svaki nivo se pomeri najviše jednom, umesto sa svakim sledećim."], ["Zamka", "Obrće se spisak nivoa, a ne sadržaj svakog nivoa."]],
    frames({ root }) {
      const { by, val, wide } = index(root), f = [], rows = [];
      let cur = root ? [root.id] : [], next = [], count = 0;
      const snap = (o) => f.push({ rows: copy(rows), cur: [...cur], next: [...next], wide, ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? `U nizu ${code("current")} je nivo koji se čita. Za sada se o traženom redosledu ne razmišlja: obilazi se odozgo naniže.` : "Koren ne postoji, pa nema nijednog nivoa." });
      while (cur.length) {
        const d = rows.length;
        rows.push({ d, ids: [] });
        while (cur.length) {
          const id = cur.shift(), n = by[id], kids = [n.left, n.right].filter(Boolean);
          rows[d].ids.push(id); next.push(...kids.map((k) => k.id));
          snap({ at: id, hl: ["level.push(node.val);", ...(n.left ? ["next.extend(node.left.clone());"] : []), ...(n.right ? ["next.extend(node.right.clone());"] : [])], say: `Čvor ${n.val} ide u nivo ${d}. ${kids.length ? `${kids.length > 1 ? "Deca" : "Dete"} ${kids.map((k) => k.val).join(" i ")} ${kids.length > 1 ? "čekaju" : "čeka"} u ${code("next")}.` : `Nema dece.${d && next.length + cur.length ? " To ne menja njegov nivo: i dalje je na istom rastojanju od korena kao i ostali ovde." : ""}`}` });
        }
        [cur, next] = [next, []];
        snap({ swap: true, hl: ["out.push(level);", "mem::swap(&mut current, &mut next);"], say: `Nivo ${d} je gotov i dodat na kraj.${count++ ? "" : " U konačnom rezultatu će biti poslednji, ali se to ne rešava sada. Dodavanje na kraj ne pomera nikoga."}${cur.length ? "" : " Dece više nema, pa je ovo bio najdublji nivo."}` });
      }
      const n = rows.length;
      for (let i = 0; i < Math.floor(n / 2); i++) {
        const a = rows[i], b = rows[n - 1 - i];
        [rows[i], rows[n - 1 - i]] = [b, a];
        snap({ hot: [a.d, b.d], hl: ["out.reverse();"], say: `${i === 0 ? "Sada dolazi obrtanje. Prvi i poslednji spisak zamene mesta" : "Zatim isto urade sledeća dva, bliža sredini"}: nivo ${b.d} je sada ispred nivoa ${a.d}.${i === 0 ? " Brojevi u njima se ne prepisuju." : ""}` });
      }
      snap({ done: true, answer: valuesOf(rows, val), hl: ["out.reverse();"], say: root ? `${n % 2 && n > 1 ? `Srednji nivo, ${rows[(n - 1) / 2].d}, ostaje gde jeste. ` : n === 1 ? "Jedan nivo nema sa kim da se zameni. " : ""}Rezultat je ${lists(valuesOf(rows, val))}.` : "Nema šta da se obrne, i rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, treeState({ ...f, wait: [...f.cur, ...f.next] })),
        ...pair(308, ["current", f.cur.map((id) => ({ id, t: val[id], state: f.swap ? "active" : "compare" }))], ["next", f.next.map((id) => ({ id, t: val[id], state: "idle" }))], f.wide), ...result(398, root, f.rows, rowState(f))];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se redosled čuva ispravnim u svakom trenutku, popravi se jednom, na kraju. Obrtanje spiska od h članova je h / 2 zamena. Održavanje redosleda usput je tražilo h² / 2 pomeranja.</p>
        <p>Isti obrazac se sreće svuda gde se rezultat dobija od kraja ka početku: pri ispisu cifara broja, pri vraćanju puta od cilja do početka, pri sabiranju dugih brojeva.</p>`],
      ["Zašto je tačno", `
        <p>Obilazak sa dva niza je isti kao u zadatku <a href="../leetcode_0102_level_order/index.html">102</a>: ${code("current")} na početku svakog kruga sadrži ceo nivo, sleva nadesno. Posle petlje su u rezultatu nivoi 0, 1, …, h − 1. Obrtanje mesto i šalje na mesto h − 1 − i, pa je na mestu 0 nivo h − 1, dakle najdublji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom pročita. Nivoa ima najviše koliko i čvorova, pa je obrtanje najviše 1.000 zamena po 24 bajta.</p>
        <p><b>Memorija, O(n)</b> u najgorem slučaju, za dva susedna nivoa. Obrtanje je u mestu.</p>`],
      ["Zamke", `
        <ul><li><b>Obrtanje na pogrešnom mestu.</b> Ako se ${code("reverse")} nađe unutar petlje, redosled se okreće posle svakog nivoa, i rezultat je pomešan.</li>
        <li><b>Obrtanje pojedinačnih nivoa.</b> ${code("level.reverse()")} bi dao čitanje zdesna nalevo, što je deo zadatka <a href="../leetcode_0103_zigzag_level_order/index.html">103</a>, a ne ovog.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("out.reverse()")} nad ${code("Vec<Vec<i32>>")} menja mesta unutrašnjim nizovima, a njihov sadržaj ne dira. Vidi ${concept("swap-i-reverse", "swap i reverse")}.</li>
        <li>Alternativa je ${code("out.into_iter().rev().collect()")}. Ona pravi novi spoljni niz ili bar prepisuje sve zapise, a čitljivija nije. ${concept("rev", "rev")} je pravi izbor kad se rezultat samo prolazi, a ne vraća.</li>
        <li>${concept("drain", "drain")} i ${concept("mem-swap", "mem::swap")} zajedno čuvaju već zauzetu memoriju, pa se za lanac ne zauzimaju novi nizovi za čvorove na svakom od 2.000 nivoa.</li></ul>`],
    ],
  };

  // ---------- 3. prvo visina ----------
  const measureFirst = {
    id: "visina", tab: "3. Prvo visina", name: "Prvo visina", file: "height_first", title: "Dva prolaza, bez premeštanja", height: 490,
    time: "O(n)", space: "O(h)",
    lead: "Prvi prolaz samo prebroji nivoe. Tada se zna mesto svakog od njih, pa drugi prolaz svaku vrednost upiše odmah tamo gde treba da ostane.",
    pro: "Jedina dodatna memorija su otvoreni pozivi", con: "Svaki čvor se poseti dvaput",
    why: [["Prednost", "Nijedan nivo se ne pomera, i čvorovi se samo čitaju."], ["Mana", "Put do čvorova u memoriji je skup, a ovde se plaća dvaput."]],
    frames({ root }) {
      const { val, depth, levels } = index(root), f = [], rows = [], tall = {};
      const snap = (o) => f.push({ rows: copy(rows), tall: { ...tall }, ...o });
      snap({ hl: ["fn height(spot: &Tree) -> usize {"], say: root ? "Prvi prolaz računa visinu, dakle broj nivoa. Visina čvora je za jedan veća od veće visine među njegovom decom, pa deca moraju da budu gotova pre roditelja." : "Visina praznog stabla je 0." });
      let first = true, two = false;
      (function go(n) {
        if (!n) return 0;
        const a = go(n.left), b = go(n.right), h = 1 + Math.max(a, b);
        tall[n.id] = h;
        snap({ at: n.id, hl: ["1 + height(&node.left).max(height(&node.right))"], say: !a && !b ? `Čvor ${n.val} nema dece, pa mu je visina 1.${first ? " Visina praznog mesta je 0." : ""}` : `Ispod čvora ${n.val} su visine ${a} i ${b}. Njegova je 1 + ${Math.max(a, b)} = ${h}.${a !== b && a && b && !two ? " Računa se samo veća, jer je pitanje koliko ima nivoa, a ne koliko čvorova." : ""}` });
        if (a && b) two = a !== b || two;
        first = false;
        return h;
      })(root);
      const h = levels.length;
      for (let d = h - 1; d >= 0; d--) rows.push({ d, ids: [] });
      if (root) snap({ hl: ["let mut out = vec![Vec::new(); height(&root)];"], say: `Nivoa ima ${h}, pa se odmah pravi ${h} ${plural(h, "prazan spisak", "prazna spiska", "praznih spiskova")}. Poslednji je za koren, a prvi za najdublji nivo. Od ovog trenutka se ništa više neće pomerati.` });
      let filled = 0;
      (function go(n) {
        if (!n) return;
        const d = depth[n.id], at = h - 1 - d;
        rows[at].ids.push(n.id);
        snap({ at: n.id, second: true, hl: ["own.push(node.val);"], say: filled++ === 0 ? `Drugi prolaz. Koren dobija sve spiskove, i upisuje se u poslednji. Deci prosleđuje samo one ispred njega, pa je i za njih „svoj“ opet poslednji.` : `Čvor ${n.val} je dobio ${at + 1} ${plural(at + 1, "spisak", "spiska", "spiskova")}, i upisuje se u ${at ? "poslednji od njih" : "njega"}, za nivo ${d}.` });
        go(n.left); go(n.right);
      })(root);
      snap({ second: true, done: true, answer: valuesOf(rows, val), hl: ["fill(&root, &mut out);"], say: root ? `Rezultat je ${lists(valuesOf(rows, val))}, i nastao je već u traženom redosledu.` : "Spisak od 0 nivoa je i rezultat." });
      return f;
    },
    draw(f, { root }) {
      const { levels } = index(root);
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.second ? (f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle") : f.tall[id] ? "compare" : "idle")),
        mark.text("phase", W / 2, 312, f.second || f.rows.length ? `nivoa: ${levels.length}` : "prvi prolaz: visine podstabala", { anchor: "middle", cls: "label", size: 15 }),
        ...Object.entries(f.tall).map(([id, h]) => { const s = tree.place(root, PLACE).get(+id); return mark.text(`h${id}`, s.x + SIZE / 2 + 3, s.y - 10, `h${h}`, { cls: "label", size: 12 }); }),
        // Spiskovi za nivoe postoje i dok su prazni.
        ...result(398, root, f.rows, rowState(f), f.rows.length ? "out" : ""), ...f.rows.flatMap(({ d }) => outline(root, f.rows, d))];
    },
    article: [
      ["Ideja", `
        <p>Jedini razlog zbog kog nivo ne može odmah na svoje mesto jeste to što se ne zna koliko će nivoa doći posle njega. Taj broj se može saznati unapred, jednim jeftinim prolazom. Kad je h poznato, nivo d ide na mesto h − 1 − d.</p>`],
      ["Smanjivanje isečka umesto računa", `
        <p>Kod ne računa h − 1 − d. Funkcija dobija ${concept("isecak", "isečak")} redova i uvek piše u poslednji, a deci prosledi sve osim njega. Koren tako dobija h redova, njegova deca h − 1, i tako dalje.</p>
        <p>Prednost je u tome što dubina uopšte ne postoji kao broj, pa se ne može ni pogrešiti za jedan. Dubinu predstavlja dužina onoga što je ostalo.</p>`],
      ["Zašto je tačno", `
        <p>Čvor na dubini d dobija prvih h − d redova, a poslednji među njima je na mestu h − 1 − d. Taj red dobija tačno čvorove sa dubine d. Pošto se levo podstablo obilazi pre desnog, u red ulaze sleva nadesno.</p>
        <p>Redova nikad ne ponestane: postojanje čvora na dubini d znači da je h bar d + 1.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, ali sa dva prolaza, svaki po 2n + 1 poziva. Za 2.000 čvorova je to 8.002 poziva.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive. Ovo je jedino rešenje na strani koje ne pamti čvorove, pa je za uravnoteženo stablo najštedljivije: oko 11 otvorenih poziva umesto hiljadu zapamćenih veza.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled provera u ${code("fill")}.</b> Deca najdubljih čvorova su prazna mesta, i za njih više nema redova. Zato se prvo gleda da li čvor postoji, pa tek onda uzima red.</li>
        <li><b>Visina podstabla umesto dubine.</b> Visina se računa samo da bi se saznao ukupan broj nivoa. Ko bi čvor upisao u red prema njegovoj sopstvenoj visini, stavio bi sve listove zajedno.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("split_last_mut()")} vraća poslednji element i isečak ostalih, oba za menjanje. Bez toga bi kompajler odbio istovremeni upis u red i prosleđivanje ostatka. Vidi ${concept("split-first", "split_first i split_last")}.</li>
        <li>${code("vec![Vec::new(); h]")} pravi h praznih nizova. Prazan ${code("Vec")} ne zauzima memoriju na heap-u, pa je to samo jedno zauzimanje.</li>
        <li>${code("height(...).max(...)")} je metoda nad brojem, i čita se sleva nadesno: visina levog, ili desnog ako je veća.</li></ul>`],
    ],
  };
  /** Okviri praznih mesta u redovima koji su napravljeni, a još nisu puni. */
  function outline(root, rows, d) {
    const { levels, count } = index(root), total = Math.max(CELL, count * STEP + (levels.length - 1) * GAP - 4);
    let x = (W - total) / 2;
    for (const r of rows) {
      const n = levels[r.d].length;
      if (r.d === d) return Array.from({ length: n - r.ids.length }, (_, i) => mark.cell(`u${d}_${r.ids.length + i}`, x + (r.ids.length + i) * STEP, 398, CELL, 34, "", { state: "ghost" }));
      x += n * STEP - STEP + CELL + GAP + 4;
    }
    return [];
  }

  // ---------- 4. jedan spisak ----------
  const one = {
    id: "jedan-spisak", tab: "4. Jedan spisak", name: "Jedan spisak od kraja", file: "one_list", title: "Zapamti sve, pa čitaj unazad", height: 490,
    time: "O(n)", space: "O(n)",
    lead: "Svi čvorovi se ređaju u jedan niz, nivo za nivoom, i iz njega se ništa ne skida. Uz to se pamti gde koji nivo počinje. Rezultat se pravi od poslednjeg nivoa ka prvom.",
    pro: "Niz je usput i spisak svih čvorova u redosledu „deca pre roditelja“, kad se čita od kraja", con: "Drži veze ka svim čvorovima odjednom",
    why: [["Prednost", "Čitan unazad, isti niz služi za zbirove i brisanje od dna ka vrhu."], ["Mana", "Za uzano stablo pamti sve, a dovoljan bi bio jedan čvor."]],
    frames({ root }) {
      const { by, val, levels } = index(root), f = [], rows = [], starts = [];
      let nodes = root ? [root.id] : [], start = 0;
      const snap = (o) => f.push({ rows: copy(rows), nodes: [...nodes], starts: [...starts], ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? "Spisak počinje korenom. Isti niz će biti i red za čekanje i zapis svega što je viđeno." : "Koren ne postoji, pa je spisak prazan." });
      while (start < nodes.length) {
        const end = nodes.length, d = starts.length;
        starts.push(start);
        const now = nodes.slice(start, end), kids = now.flatMap((id) => [by[id].left, by[id].right].filter(Boolean));
        nodes.push(...kids.map((k) => k.id));
        snap({ now, hl: ["starts.push(start);", "nodes.extend(node.left.clone());", "nodes.extend(node.right.clone());"], say: `Nivo ${d} počinje na mestu ${start}${now.length > 1 ? ` i ide do mesta ${end - 1}` : ""}. ${kids.length ? `Pročitaju se njegovi čvorovi, a na kraj spiska ${kids.length > 1 ? "stanu" : "stane"} ${kids.map((k) => k.val).join(", ")}.` : "Nijedan nema dece, pa spisak više ne raste."}${d === 0 ? " Koren ostaje u spisku, ne skida se." : ""}` });
        start = end;
      }
      if (root) snap({ hl: ["while start < nodes.len() {"], say: `Sledeći nivo bi počeo na mestu ${start}, a spisak tu i prestaje. Svi čvorovi su zapisani, a počeci nivoa su ${code(list(starts))}.` });
      for (let d = starts.length - 1; d >= 0; d--) {
        const ids = nodes.slice(starts[d]);
        nodes = nodes.slice(0, starts[d]);
        rows.push({ d, ids });
        snap({ hot: [d], old: levels.slice(0, d).flat(), hl: ["nodes.drain(start..).map(value).collect();"], say: `${d === starts.length - 1 ? `Poslednji nivo je na kraju spiska, od mesta ${starts[d]}. Taj deo se odseče i postaje prvi spisak rezultata.` : `Sada je na kraju nivo ${d}, od mesta ${starts[d]}. Odseče se i on.`}${d === 0 ? " Spisak je prazan." : ""}` });
      }
      snap({ done: true, answer: valuesOf(rows, val), hl: ["starts.iter().rev().map(cut).collect()"], say: root ? `Rezultat je ${lists(valuesOf(rows, val))}. Nivoi su odmah nastajali traženim redom.` : "Nema nijednog početka nivoa, pa je i rezultat prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      const { val, count, depth } = index(root);
      // Dok se skuplja, čekaju tek dodati; dok se odseca, čekaju svi koji su još u spisku.
      const wait = f.nodes.filter((id) => (f.now ? depth[id] > depth[f.now[0]] : f.rows.length > 0));
      return [...drawTree(root, treeState({ ...f, wait, old: f.nodes })),
        ...strip("a", 308, "nodes; ispod prvog čvora svakog nivoa je njegovo mesto", f.nodes.map((id, i) => ({ id, t: val[id], sub: f.starts.includes(i) ? i : "", state: f.now?.includes(id) ? "active" : wait.includes(id) ? "compare" : "seen" })), Math.max(1, count)), ...result(408, root, f.rows, rowState(f))];
    },
    article: [
      ["Ideja", `
        <p>Običan red za ${concept("obilazak-po-nivoima", "obilazak po nivoima")} zaboravlja čvor čim ga obradi. Ako se umesto skidanja samo pomera mesto čitanja, u nizu ostane ceo obilazak: prvo koren, pa nivo 1, i tako do najdubljeg. Pročitan unazad, to je obilazak od dna ka vrhu.</p>`],
      ["Zašto je tačno", `
        <p>Deo niza od ${code("start")} do kraja je na početku svakog kruga tačno jedan nivo. Njegova deca se dodaju iza, pa je dotadašnji kraj tačno početak sledećeg nivoa. Početak svakog se zapamti, i zato se kasnije zna gde treba seći.</p>
        <p>Seče se od poslednjeg. Kad je nivo d + 1 odsečen, nivo d je na samom kraju niza, i opet je dovoljan samo njegov početak.</p>`],
      ["Deca uvek posle roditelja", `
        <p>U ovom nizu svako dete stoji iza svog roditelja. Prolaz od kraja ka početku zato naiđe na svu decu pre roditelja, bez rekurzije i bez brojanja nivoa. To je razlog da se postupak zapamti: zbirovi podstabala, visine i brisanje mogu da se urade jednom običnom petljom unazad.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz naviše i jedno sečenje unazad. Odsecanje sa kraja niza ne pomera nikoga.</p>
        <p><b>Memorija, O(n) uvek,</b> a ne samo kod širokih stabala: 2.000 veza po 8 bajtova je 16 KB, i za lanac. Niz usput raste, pa se veze nekoliko puta prepišu na veće mesto.</p>`],
      ["Zamke", `
        <ul><li><b>Sečenje od početka.</b> ${code("drain(..end)")} bi posle svakog nivoa pomerao sve preostale čvorove ka početku.</li>
        <li><b>Petlja nad nizom koji raste.</b> Granica ${code("end")} mora da se zapamti pre dodavanja dece. Inače bi ceo ostatak stabla upao u isti nivo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Rc::clone(&nodes[i])")} je neophodan. Dok traje pozajmica čvora unutar niza, u taj niz ne sme da se dodaje, jer dodavanje može da ga premesti u memoriji. Sopstvena veza ka čvoru tu zavisnost prekida.</li>
        <li>${concept("drain", "nodes.drain(start..)")} odseca kraj i daje vlasništvo nad čvorovima, pa se usput smanjuju i brojači vlasnika.</li>
        <li>Zatvaranje ${code("cut")} menja ${code("nodes")} pri svakom pozivu. Metoda ${code("map")} to dozvoljava, a pozivi idu redom jer ${code("collect")} traži jedan po jedan nivo.</li></ul>`],
    ],
  };

  LC.start({
    number: 107, title: "Binary Tree Level Order Traversal II", difficulty: "Srednje", url: "https://leetcode.com/problems/binary-tree-level-order-traversal-ii/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Vrati vrednosti binarnog stabla po nivoima, od najdubljeg nivoa do korena.",
      topics: ["Binary tree"],
      techniques: ["Level-order traversal", "Tree traversal", "Depth-first search", "Breadth-first search", "Recursion"],
      structures: ["Binary tree", "Vec", "VecDeque"],
      rust: ["borrow and borrow_mut", "clone", "extend", "let else", "mem::swap", "Rc and RefCell", "rev", "split_first and split_last", "swap and reverse", "Vec::drain", "Vec::insert", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "List odmah ispod korena", values: { t: "1, 2, 3, null, null, 4, 5, 6, null, null, 7" } },
        { label: "LeetCode 1", values: { t: "3, 9, 20, null, null, 15, 7" } },
        { label: "LeetCode 2", values: { t: "1" } },
        { label: "Prazno stablo", values: { t: "" } },
        { label: "Potpuno stablo", values: { t: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Lanac", values: { t: "1, 2, null, null, 3, 4, null, null, 5" } },
      ],
      parse: (q) => ({ root: parseTree(q.t, -1000, 1000) }),
      random: (rnd) => randomTree(rnd, 1000),
      valid: ({ root }, ans) => JSON.stringify(ans) === JSON.stringify(levelsByPlace(root).reverse()),
    },
    scenes: [task, insert, flip, measureFirst, one],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 100, 1000, 2000],
      layouts: [["random", "nasumičan oblik"], ["full", "uravnoteženo"], ["chain", "lanac"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje i oslobađanje stabla se ne mere, a pomoćna memorija rešenja se meri. Zadatak dozvoljava do 2.000 čvorova.",
      verdictTitle: "Izabrano: obrtanje na kraju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 2000), chain = at("chain", 2000), full = at("full", 2000), names = { insert_front: "na početak", height_first: "prvo visina", one_list: "jedan spisak" }, kinds = { random: "nasumičan oblik", full: "uravnoteženo", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => { const s = Object.keys(names).sort((p, q) => b[p] - b[q])[0]; return b[s] < b.reverse_at_end * 0.95 ? [`${kinds[l]}, n = ${num(b.n)}: ${names[s]}, ${num(Math.round(b[s]))} prema ${num(Math.round(b.reverse_at_end))} ns`] : []; }));
        return `<p>Linearno je, a od ostalih linearnih rešenja na velikim stablima radi najmanje posla po čvoru. Za 2.000 čvorova nasumičnog oblika traje ${us(r.reverse_at_end)}, i u toj brojci je i obrtanje.</p>
        <ul><li><b>Zašto ne ubacivanje na početak:</b> za lanac od 2.000 nivoa traje ${us(chain.insert_front)} prema ${us(chain.reverse_at_end)}, dakle ${x(chain.insert_front, chain.reverse_at_end)} puta duže. Kod uravnoteženog stabla nivoa je samo 11, pa je odnos ${x(full.insert_front, full.reverse_at_end)}, i to najviše zbog reda, a ne zbog pomeranja.</li>
        <li><b>Zašto ne prvo visina:</b> ne pomera ništa i troši najmanje memorije, ali kroz stablo prolazi dvaput. Za nasumičan oblik je odnos ${x(r.height_first, r.reverse_at_end)}.</li>
        <li><b>Zašto ne jedan spisak:</b> niz čvorova mora da naraste do veličine celog stabla. Za nasumičan oblik traje ${x(r.one_list, r.reverse_at_end)} puta koliko izabrano, a za lanac ${x(chain.one_list, chain.reverse_at_end)}.</li>
        <li><b>Gde izabrano gubi:</b> razlike veće od 5 %: ${loses.length ? loses.join("; ") : "nema ih"}.</li></ul>`;
      },
      article: [
        ["Kada se plaća redosled", `
          <p>Nivoi stižu obrnuto od traženog, i to se negde mora nadoknaditi.</p>
          <table><thead><tr><th>rešenje</th><th>kada se redosled popravlja</th><th>cena za h nivoa</th></tr></thead><tbody>
          <tr><td>na početak</td><td>posle svakog nivoa</td><td>h² / 2 pomeranja</td></tr>
          <tr><td>obrtanje</td><td>jednom, na kraju</td><td>h / 2 zamena</td></tr>
          <tr><td>prvo visina</td><td>pre upisa</td><td>još jedan prolaz kroz stablo</td></tr>
          <tr><td>jedan spisak</td><td>pri čitanju</td><td>pamćenje svih čvorova</td></tr></tbody></table>`],
        ["Manje premeštanja nije i manje vremena", `
          <p>Rešenje sa visinom izgleda najčistije: svaka vrednost ide pravo na mesto. Ipak, najskuplji deo posla nije upis nego dolazak do čvora, jer su čvorovi razbacani po memoriji. Drugi prolaz taj deo ponovi ceo. Naspram toga je obrtanje najviše 1.000 zamena malih zapisa koji stoje jedan do drugog.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Trebaju nivoi od dna ka vrhu:</b> obrtanje na kraju.</li>
          <li><b>Treba samo redosled „deca pre roditelja“</b>, za zbirove ili brisanje: jedan spisak, pa petlja unazad.</li>
          <li><b>Memorija je tesna, a stablo široko i plitko:</b> prvo visina.</li>
          <li><b>Nivoa je sigurno malo:</b> i ubacivanje na početak je dovoljno dobro, ali ga je lako zameniti, pa za njega nema pravog razloga.</li></ul>`],
        ["Da li obrtanje uopšte treba", `
          <p>U stvarnom programu rezultat često niko ne traži kao gotov spisak, nego ga odmah čita. Tada je dovoljan običan spisak nivoa i ${code("for level in levels.iter().rev()")}. Ovde se spisak vraća, pa redosled mora da bude i zapisan.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>VecDeque sa dodavanjem na početak.</b> Ispravlja prvo rešenje na O(n), ali se na kraju ipak pretvara u ${code("Vec")}. Postupak je isti.</li>
          <li><b>Rekurzija sa dubinom, pa obrtanje.</b> Ista ideja kao izabrano rešenje, uz drugačiji obilazak. Na malim stablima je taj obilazak brži, a na velikim sporiji, što je izmereno u zadatku <a href="../leetcode_0102_level_order/index.html">102</a>.</li>
          <li><b>Grupisanje po visini podstabla.</b> Izgleda kao prečica, a daje pogrešan rezultat čim listovi nisu na istom nivou.</li></ul>`],
      ],
    },
  });
})();
