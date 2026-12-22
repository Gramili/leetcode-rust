// Binary Tree Level Order Traversal: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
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

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stablo po nivoima", height: 440,
    lead: "Dato je binarno stablo. Treba vratiti njegove vrednosti nivo po nivo: prvo koren, pa njegovu decu, pa decu njihove dece. Svaki nivo je poseban spisak, sleva nadesno.",
    frames({ root }) {
      const { by, val, levels } = index(root), f = [];
      f.push({ rows: [], now: [], hl: [], say: root ? "Nivo čine svi čvorovi koji su jednako daleko od korena. Koren je na nivou 0, njegova deca na nivou 1, i tako dalje." : "Stablo bez ijednog čvora je dozvoljeno. Nema nijednog nivoa, pa je rezultat prazan spisak." });
      levels.forEach((ids, d) => {
        // Susedi na nivou koji nisu deca istog roditelja: veza između njih u stablu ne postoji.
        const up = (id) => Object.values(by).find((n) => n.left?.id === id || n.right?.id === id)?.id;
        const i = ids.findIndex((id, k) => k && up(id) !== up(ids[k - 1]));
        f.push({ rows: levels.slice(0, d + 1).map((l, k) => ({ d: k, ids: l })), now: ids, hl: [], say: `Nivo ${d}: ${code(list(ids.map((id) => val[id])))}.${d && i > 0 ? ` Čvorovi ${val[ids[i - 1]]} i ${val[ids[i]]} su u rezultatu jedan do drugog, a nemaju istog roditelja. U stablu između njih nema veze, i tu je sva teškoća zadatka.` : d === 0 ? " Koren je uvek sam." : ""}` });
      });
      f.push({ rows: levels.map((l, k) => ({ d: k, ids: l })), now: [], done: true, answer: levels.map((l) => l.map((id) => val[id])), hl: [], say: `Rezultat je ${lists(levels.map((l) => l.map((id) => val[id])))}${root ? `: ${levels.length} ${plural(levels.length, "nivo", "nivoa", "nivoa")}, svaki kao poseban spisak` : ""}.` });
      return f;
    },
    draw: (f, { root }) => [...drawTree(root, (id) => (f.done ? "found" : f.now.includes(id) ? "active" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle")), ...result(360, root, f.rows, (id) => (f.done ? "found" : f.now.includes(id) ? "active" : "seen"))],
    article: [
      ["Šta se traži", `
        <p>Rezultat nije jedan niz, nego niz nizova: po jedan za svaki nivo. Za stablo ${code("3, 9, 20, null, null, 15, 7")} to je ${code("[[3], [9, 20], [15, 7]]")}. Ovaj redosled se zove ${concept("obilazak-po-nivoima", "obilazak po nivoima")}.</p>
        <p>Nivo je rastojanje od korena, a ne mesto na crtežu. Dva čvora su na istom nivou ako do njih od korena vodi isti broj koraka, makar bili na suprotnim krajevima stabla.</p>`],
      ["U čemu je teškoća", `
        <p>Čvor zna samo za svoju decu. Ne zna za suseda na istom nivou, a ni za roditelja. Nivo se zato ne može prosto „pročitati“: ili se unapred skupi, ili se čvorovi posete drugim redom, pa se svaki zapiše tamo gde pripada.</p>
        <p>Pet rešenja na ovoj strani su pet odgovora na to pitanje:</p>
        <ul><li>za svaki nivo se ponovo kreće od korena;</li><li>uz svaku vrednost se zapiše dubina, pa se sve uredi;</li><li>rekurzija nosi dubinu i piše pravo u red svog nivoa;</li><li>čvorovi čekaju u jednom redu, a nivoi se razdvajaju brojanjem;</li><li>svaki nivo ima svoj niz.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Rezultat je ${code("[]")}, a ne ${code("[[]]")}. Nivo bez ijednog čvora ne postoji.</li>
        <li><b>Rupe.</b> Prazno mesto se u rezultat ne upisuje. Nivo ${code("[1, 6, 9]")} ne govori da između 1 i 6 nedostaje jedno dete.</li>
        <li><b>Granica nivoa.</b> Ako se čvorovi samo redom prepišu, dobije se jedan dug niz. Treba znati i gde se koji nivo završava.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 2.000.</li><li>Vrednosti su od −1.000 do 1.000 i smeju da se ponavljaju.</li><li>O obliku se ne kaže ništa. Najdublje stablo je lanac sa 2.000 nivoa, a najšire ima poslednji nivo od oko 1.000 čvorova.</li></ul>
        <p>Ta dva krajnja slučaja odlučuju o memoriji: rekurziji smeta dubina, a rešenjima koja drže ceo nivo smeta širina.</p>`],
      ["Srodni zadaci", `
        <p>Isti obilazak, samo sa drugačijim ispisom, traže <a href="../leetcode_0103_zigzag_level_order/index.html">103</a>, gde se smer menja od nivoa do nivoa, i <a href="../leetcode_0107_level_order_bottom/index.html">107</a>, gde nivoi idu odozdo naviše. Ko stablo po nivoima poredi umesto da ga ispisuje, dobije jedno od rešenja zadatka <a href="../leetcode_0100_same_tree/index.html">100</a>.</p>`],
    ],
  };

  // ---------- 1. od korena za svaki nivo ----------
  const again = {
    id: "od-korena", tab: "1. Od korena", name: "Od korena za svaki nivo", file: "from_the_root", title: "Za svaki nivo ispočetka", height: 440,
    time: "O(n²)", space: "O(h)",
    lead: "Skupi sve čvorove koji su tačno d koraka ispod korena. Kad se završi sa jednim d, kreni od korena ponovo, sa d + 1.",
    pro: "Ne pamti ništa između dva nivoa", con: "Gornji nivoi se prolaze iznova za svaki donji, pa lanac traje kvadratno",
    why: [["Prednost", "Kad treba samo jedan nivo, ovo je najkraći put do njega."], ["Mana", "Koren se poseti onoliko puta koliko ima nivoa, i još jednom."]],
    frames({ root }) {
      const { val, levels } = index(root), f = [], rows = [];
      let visits = 0;
      f.push({ rows: [], path: [], now: [], visits, hl: ["let mut out = Vec::new();"], say: root ? "Rezultat je na početku prazan. Broj gotovih nivoa je uvek i dubina nivoa koji je sledeći, pa poseban brojač nije potreban." : "Stablo je prazno, i prvi pokušaj da se skupi nivo 0 neće naći nikoga." });
      levels.forEach((ids, d) => {
        const above = levels.slice(0, d).flat();
        visits += above.length;
        if (d) f.push({ rows: copy(rows), path: above, now: [], visits, hl: ["collect(&node.left, below - 1, level);", "collect(&node.right, below - 1, level);"], say: `${d === 1 ? `Za nivo 1 se opet kreće od korena. Koren je već zapisan, pa se kroz njega samo prolazi.` : `Nivo ${d}, i opet od korena. Da bi se do njega stiglo, prolazi se kroz ${nodesOf(above.length)} koji su već obrađeni.`} Sa svakim korakom naniže je ${code("below")} za jedan manje.` });
        rows.push({ d, ids }); visits += ids.length;
        f.push({ rows: copy(rows), path: above, now: ids, visits, hl: ["level.push(node.val);"], say: `${d === 0 ? `Za nivo 0 je ${code("below")} odmah 0, pa se zapisuje sam koren.` : `Kod ovih čvorova je ${code("below")} stiglo do 0, pa se ${ids.length === 1 ? "zapisuje jedan" : "zapisuju"}: ${ids.map((id) => val[id]).join(", ")}.`}${d === 0 && levels.length > 1 ? " Na njegovu decu se sada ne ide, jer su ona već nivo niže." : ""}` });
      });
      const all = levels.flat();
      visits += all.length;
      f.push({ rows: copy(rows), path: all, now: [], visits, done: true, answer: valuesOf(rows, val), hl: ["if level.is_empty() {"], say: root ? `Nivo ${levels.length} je prazan, i to je znak za kraj. Da bi se to saznalo, obiđeno je celo stablo još jednom. Ukupno je bilo ${visits} poseta za ${nodesOf(all.length)}.` : "Nivo 0 je prazan, pa je gotovo. Rezultat je prazan spisak." });
      return f;
    },
    draw: (f, { root }) => [...drawTree(root, (id) => (f.done ? "found" : f.now.includes(id) ? "active" : f.path.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle")),
      mark.text("visits", W / 2, 312, `poseta do sada: ${f.visits}`, { anchor: "middle", cls: "label", size: 15 }), ...result(360, root, f.rows, (id) => (f.done ? "found" : f.now.includes(id) ? "active" : "seen"))],
    article: [
      ["Ideja", `
        <p>Pitanje „šta je na nivou d“ može da se postavi i detetu, samo sa d − 1. Čvor koji je od korena udaljen d koraka, od deteta je udaljen jedan manje. Kad d padne na nulu, traženi čvor je baš ovaj. To je cela pomoćna funkcija.</p>
        <p>Spoljna petlja je zove za d = 0, 1, 2, i staje na prvom nivou koji ispadne prazan.</p>`],
      ["Zašto je tačno", `
        <p>Do svakog čvora od korena vodi tačno jedan put, pa se u pozivu za nivo d svaki čvor tog nivoa nađe tačno jednom. Levo podstablo se obilazi pre desnog, i zato su vrednosti uređene sleva nadesno.</p>
        <p>Kraj je ispravan zato što nivoi nemaju rupa: čvor na nivou d + 1 ima roditelja na nivou d. Ako je nivo d prazan, prazni su i svi ispod njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h).</b> Svaki nivo se plaća obilaskom svega iznad njega. Kod uravnoteženog stabla to nije strašno: poslednji nivo ima oko polovine čvorova, pa svi raniji obilasci zajedno koštaju otprilike koliko jedan ili dva puna. Nevolja je lanac. Tamo je h = n, i za 2.000 čvorova ima 1 + 2 + … + 2.000 + 2.000, dakle oko dva miliona poseta.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive. Rezultat se ne računa.</p>`],
      ["Zamke", `
        <ul><li><b>Provera posle upisa.</b> Da se prazan nivo doda pa tek onda proveri, u rezultatu bi ostao višak, ${code("[]")}.</li>
        <li><b>Nastavljanje ispod cilja.</b> Kad je ${code("below")} nula, mora da se stane. Bez toga bi ${code("below - 1")} otišlo ispod nule, a kod tipa ${code("usize")} to u probnoj verziji prekida program.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("out.len()")} je i dubina sledećeg nivoa. Jedan podatak manje znači i jednu mogućnost manje da se dva broja razilaze.</li>
        <li>Pomoćna funkcija prima ${code("&Tree")}, dakle mesto koje može da bude prazno. ${concept("let-else", "let else")} na početku rešava i dete koje ne postoji i prazno stablo.</li>
        <li>${code("level")} se prosleđuje kao ${code("&mut Vec")}, pa svi pozivi dopisuju u isti niz.</li></ul>`],
      ["Kada se ipak isplati", `
        <p>Kad se traži <b>samo jedan</b> nivo, na primer „sve direktne kategorije na trećem nivou“, jedan poziv ove funkcije je dovoljan, ne pravi pomoćne nizove i staje čim stigne do te dubine. Tek ponavljanje za svaki nivo ga čini sporim.</p>`],
    ],
  };

  // ---------- 2. dubina uz vrednost, pa sortiranje ----------
  const sorted = {
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje po dubini", file: "sort_by_depth", title: "Prvo zapiši, pa razvrstaj", height: 490,
    time: "O(n log n)", space: "O(n)",
    lead: "Obiđi stablo kako je najlakše, i uz svaku vrednost zapiši na kojoj je dubini. Posle je to običan spisak, koji se uredi po dubini i iseče na nivoe.",
    pro: "Obilazak i razvrstavanje su odvojeni, pa radi i kad podaci stignu bilo kojim redom", con: "Uređuje nešto što se može upisati odmah na pravo mesto",
    why: [["Prednost", "Isti postupak važi i za redove iz baze koji imaju kolonu dubine."], ["Zamka", "Sortiranje mora da bude stabilno, inače se izgubi redosled sleva nadesno."]],
    frames({ root }) {
      const { val, depth, levels } = index(root), f = [], pairs = [], rows = [];
      f.push({ pairs: [], rows: [], hl: ["let mut pairs = Vec::new();"], say: root ? "Prvi deo posla je samo spisak parova: dubina i vrednost. O nivoima se još ne razmišlja." : "Nema čvorova, pa je i spisak parova prazan." });
      let first = true;
      (function go(n) {
        if (!n) return;
        pairs.push(n.id);
        f.push({ pairs: [...pairs], at: n.id, rows: [], hl: ["pairs.push((depth, node.val));"], say: `${first ? `Koren ulazi prvi: vrednost ${n.val}, dubina 0. Dubina je ispisana ispod polja.` : `Čvor ${n.val} je na dubini ${depth[n.id]}.`}${first ? " Deca dobijaju za jedan veću dubinu, i obilaze se prvo levo, pa desno." : ""}` });
        first = false;
        go(n.left); go(n.right);
      })(root);
      const order = pairs.map((id, i) => [depth[id], i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
      if (root) f.push({ pairs: order, rows: [], moved: true, hl: ["pairs.sort_by_key(|&(depth, _)| depth);"], say: `${String(order) === String(pairs) ? "Spisak je već bio uređen po dubini, pa sortiranje ne pomera ništa." : "Spisak se uređuje po dubini. Parovi iste dubine se među sobom ne porede, i zato ostaju onim redom kojim su zapisani."} Pošto je obilazak išao levo pa desno, taj red je baš onaj koji se traži.` });
      levels.forEach((ids, d) => { rows.push({ d, ids: order.filter((id) => depth[id] === d) }); f.push({ pairs: order, cut: d, rows: copy(rows), hl: [".chunk_by(|a, b| a.0 == b.0)"], say: `${d === 0 ? "Sada su jednake dubine jedna pored druge, pa se spisak samo iseče tamo gde se dubina promeni. " : ""}Deo sa dubinom ${d} postaje ${d + 1}. spisak: ${code(list(ids.map((id) => val[id])))}.` }); });
      f.push({ pairs: order, rows: copy(rows), done: true, answer: valuesOf(rows, val), hl: ["visit(&root, 0, &mut pairs);"], say: root ? `Rezultat je ${lists(valuesOf(rows, val))}.` : "Sortiranje i sečenje praznog spiska daju prazan rezultat." });
      return f;
    },
    draw(f, { root }) {
      const { val, depth, count } = index(root);
      const state = (id) => (f.done ? "found" : f.at === id || f.cut === depth[id] || f.moved ? "active" : "seen");
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id || f.cut === depth[id] ? "active" : f.pairs.includes(id) ? "seen" : "idle")),
        ...strip("p", 308, "pairs: vrednost, a ispod nje dubina", f.pairs.map((id) => ({ id, t: val[id], sub: depth[id], state: state(id) })), Math.max(1, count)), ...result(408, root, f.rows, (id, d) => (f.done ? "found" : f.cut === d ? "active" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Nivo je samo osobina čvora, kao boja ili datum. Kad se uz svaku vrednost zapiše i njena dubina, stablo više nije potrebno: ostao je spisak koji treba grupisati po jednom polju. Za to postoji proveren postupak, uredi pa iseci, opisan na stranici ${concept("grupisanje-uzastopnih", "Grupisanje uzastopnih")}.</p>`],
      ["Zašto sortiranje mora da bude stabilno", `
        <p>Poredi se samo dubina, pa su svi čvorovi istog nivoa za ${concept("sortiranje", "sortiranje")} jednaki. Stabilno sortiranje jednake ostavlja u zatečenom redosledu, a nestabilno sme da ih ispremešta. Metoda ${code("sort_by_key")} je stabilna, ${concept("sort-unstable-by-key", "sort_unstable_by_key")} nije.</p>
        <p>Greška ne bi pala na malim primerima, jer se kratki nizovi i tamo uređuju umetanjem. Pojavila bi se tek na većem stablu.</p>`],
      ["Zašto je tačno", `
        <p>Posle sortiranja su parovi uređeni po dubini, dakle nivo 0, pa nivo 1, i tako redom. Unutar nivoa je sačuvan redosled obilaska. U njemu levo podstablo dolazi pre desnog u svakom čvoru, pa je od dva čvora istog nivoa prvi uvek onaj koji je više levo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> u opštem slučaju. Obilazak je linearan, a sortiranje od 2.000 parova traži najviše oko 2.000 · 11 poređenja. U praksi je manje: obilazak u dubinu već daje duge rastuće delove, a lanac daje potpuno uređen spisak, i ugrađeno sortiranje to ume da iskoristi.</p>
        <p><b>Memorija, O(n)</b> za spisak parova, i još najviše toliko za samo sortiranje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("chunk_by(|a, b| a.0 == b.0)")} seče ${concept("isecak", "isečak")} tamo gde dva suseda nisu jednaka po dubini. Dobijeni delovi gledaju u isti niz, pa se do ${code("collect")} ništa ne kopira. Vidi ${concept("chunk-by", "chunk_by")}.</li>
        <li>Dva ${code("collect")} prave dva sloja rezultata: unutrašnji jedan nivo, a spoljni spisak nivoa. Tip ${code("Vec<Vec<i32>>")} se čita iz potpisa funkcije.</li>
        <li>Obrazac ${code("|&(depth, _)| depth")} odmah rastavlja par, a donja crta kaže da vrednost namerno ne učestvuje.</li></ul>`],
      ["Gde se ovo sreće", `
        <p>Baza umesto stabla često vrati redove sa kolonom dubine, na primer rezultat rekurzivnog upita nad kategorijama. Stabla tada nema, a ovaj postupak i dalje radi. Uz veliki broj redova je bolje da ih baza uredi sama.</p>`],
    ],
  };

  // ---------- 3. rekurzija sa dubinom ----------
  const recursive = {
    id: "rekurzija", tab: "3. Rekurzija", name: "Rekurzija sa dubinom", file: "recursive", title: "Svako u red svog nivoa", height: 490,
    time: "O(n)", space: "O(h)",
    lead: "Obilazak ide u dubinu, dakle pogrešnim redom, ali to ne smeta. Svaki poziv zna na kojoj je dubini, pa vrednost upisuje pravo u spisak tog nivoa.",
    pro: "Najkraći kod, i najbrži na malim stablima", con: "Redovi nivoa rastu pomalo, pa se njihova memorija zauzima više puta",
    why: [["Prednost", "Čvorovi se samo čitaju, i nijedan brojač vlasnika se ne menja."], ["Mana", "Dubina poziva je visina stabla: ovde najviše 2.000, što staje."]],
    frames({ root }) {
      const { val } = index(root), f = [], rows = [], open = [];
      const snap = (o) => f.push({ rows: copy(rows), open: [...open], ...o });
      snap({ hl: ["let mut out = Vec::new();"], say: root ? "Nivoi još ne postoje. Svaki će nastati kad prvi čvor stigne na njegovu dubinu." : "Nivoi još ne postoje, a kod praznog stabla neće ni nastati." });
      let first = true, late = false, deepest = -1;
      (function go(n, d) {
        if (!n) return;
        open.push(n.id);
        const fresh = d === rows.length;
        if (fresh) rows.push({ d, ids: [] });
        rows[d].ids.push(n.id);
        const back = !fresh && d < deepest && !late;
        if (back) late = true;
        deepest = Math.max(deepest, d);
        snap({ at: n.id, hl: [...(fresh ? ["out.push(Vec::new());"] : []), "out[depth].push(node.val);"], say: `${first ? `Koren ${n.val} je na dubini 0, a redova ima 0. Zato se prvo otvara nov red, pa se vrednost upisuje u njega.` : fresh ? `Čvor ${n.val} je prvi na dubini ${d}, pa se za nivo ${d} otvara nov red.` : `Čvor ${n.val} je na dubini ${d}. Red za nivo ${d} već postoji, pa se vrednost dopisuje na njegov kraj.`}${back ? ` Ovo je vredno zastajanja: nivo ${deepest} je već započet, a nivo ${d} još nije gotov. Nivoi se pune naizmenično, i svaki čvor ipak ode gde treba.` : ""}` });
        first = false;
        go(n.left, d + 1); go(n.right, d + 1);
        open.pop();
      })(root, 0);
      snap({ done: true, answer: valuesOf(rows, val), hl: ["visit(&root, 0, &mut out);"], say: root ? `Svi pozivi su završeni. Rezultat je ${lists(valuesOf(rows, val))}, iako nijedan nivo nije bio obiđen odjednom.` : `Prvi poziv dobija ${code("None")} i odmah se vraća. Rezultat je prazan spisak.` });
      return f;
    },
    draw(f, { root }) {
      const { val, levels } = index(root);
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.open.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle")),
        ...strip("s", 308, "otvoreni pozivi, od korena naniže; ispod je dubina", f.open.map((id, i) => ({ id, t: val[id], sub: i, state: id === f.at ? "active" : "compare" })), Math.max(1, levels.length)), ...result(408, root, f.rows, (id) => (f.done ? "found" : f.at === id ? "active" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Nivoi ne moraju da se <b>obilaze</b> redom da bi se redom <b>zapisali</b>. Dovoljno je da svaki čvor zna svoj nivo. Dubina se zato prosleđuje kao parametar: koren dobija 0, a svako dete za jedan više od roditelja. Ostalo je obična ${concept("pretraga-u-dubinu", "pretraga u dubinu")}.</p>
        <p>Ovo je sortiranje iz prethodnog rešenja kad se zna da su ključevi mali celi brojevi: umesto poređenja, dubina je odmah i redni broj pregrade.</p>`],
      ["Zašto uvek nedostaje najviše jedan red", `
        <p>Uslov je ${code("depth == out.len()")}, a ne ${code("depth >= out.len()")}. Do dubine d se stiže samo kroz roditelja na dubini d − 1, a on je svoj red već otvorio. Redova dakle ima bar d, pa je dovoljno dodati jedan, i ${code("out[depth]")} uvek postoji.</p>`],
      ["Zašto je tačno", `
        <p>Svaki čvor se poseti jednom i upiše u red sa rednim brojem svoje dubine, pa je u pravom spisku. Za redosled unutar spiska posmatraj dva čvora istog nivoa i njihovog najbližeg zajedničkog pretka. Jedan je u levom, a drugi u desnom podstablu tog pretka. Levo se obiđe celo pre desnog, pa je levi čvor upisan ranije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za n čvorova ima 2n + 1 poziva, jer se funkcija poziva i za prazna mesta. Za 2.000 čvorova to je 4.001 poziv.</p>
        <p><b>Memorija, O(h).</b> Otvoreni su samo pozivi na putu do tekućeg čvora: oko 11 kod uravnoteženog stabla od 2.000 čvorova, a 2.000 kod lanca.</p>`],
      ["Zamke", `
        <ul><li><b>Desno pre levog.</b> Ako se pozivi zamene, svaki nivo izađe obrnut. Zadatak <a href="../leetcode_0103_zigzag_level_order/index.html">103</a> od toga pravi pitanje.</li>
        <li><b>Dubina kao promenljiva koja se menja.</b> Ko umesto ${code("depth + 1")} u pozivu poveća zajednički brojač, mora i da ga smanji na povratku. Parametar to radi sam.</li>
        <li><b>Vrlo dubok lanac.</b> Za 2.000 nivoa ima mesta napretek, a za stotine hiljada stack programa ne bi bio dovoljan. Isto važi i za samo oslobađanje takvog stabla.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("out[depth].push(...)")} prvo nađe red, pa ga menja. Prosleđuje se ${code("&mut Vec<Vec<i32>>")}, pa nema ni kopiranja ni spajanja rezultata.</li>
        <li>Svaki red kreće kao ${code("Vec::new()")}, bez zauzete memorije, i raste na 4, 8, 16 mesta. Kod širokih nivoa se zato brojevi nekoliko puta prepisuju. Rešenja koja unapred znaju širinu to ne plaćaju. Vidi ${concept("with-capacity", "with_capacity")}.</li>
        <li>Nigde nema ${concept("clone", "clone")}, jer se deca prosleđuju kao reference.</li></ul>`],
    ],
  };

  // ---------- 4. red ----------
  const queue = {
    id: "red", tab: "4. Red", name: "Red sa brojanjem", file: "queue", title: "Ko je prvi ušao, prvi izlazi", height: 480,
    time: "O(n)", space: "O(n)",
    lead: "Čvorovi čekaju u redu. Kad neko izađe, na kraj reda staju njegova deca. Da bi se nivoi razdvojili, pre svakog se prebroji koliko ih u redu ima.",
    pro: "Opšti postupak, isti kao za najkraći put kroz mrežu", con: "Svako dodavanje i skidanje računa mesto u kružnom nizu",
    why: [["Prednost", "Radi i za mreže u kojima se slojevi ne mogu unapred razdvojiti."], ["Zamka", "Dužina reda se čita pre petlje. U petlji se već menja."]],
    frames({ root }) {
      const { by, val, wide } = index(root), f = [], rows = [];
      let q = root ? [root.id] : [], left = 0;
      const snap = (o) => f.push({ rows: copy(rows), q: [...q], left, wide, ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? `U redu čeka samo koren, ${root.val}.` : "Koren ne postoji, pa je red prazan od početka." });
      let pops = 0;
      while (q.length) {
        const d = rows.length, count = q.length;
        left = count; rows.push({ d, ids: [] });
        snap({ hl: ["let count = queue.len();"], say: `${d === 0 ? "Pre obrade nivoa se zapamti koliko je čvorova u redu: 1. Toliko će ih biti skinuto, bez obzira na to ko u međuvremenu uđe." : `U redu ${count === 1 ? "je tačno jedan čvor, i on je ceo" : `${plural(count, "je", "su", "je")} ${nodesOf(count)}, i to je ceo`} nivo ${d}. Roditelji su izašli, a unuci još nisu ušli.`}` });
        for (; left;) {
          const id = q.shift(), n = by[id], kids = [n.left, n.right].filter(Boolean);
          left--; rows[d].ids.push(id); q.push(...kids.map((k) => k.id));
          snap({ at: id, fresh: kids.map((k) => k.id), hl: ["level.push(node.val);", ...(n.left ? ["queue.extend(node.left.clone());"] : []), ...(n.right ? ["queue.extend(node.right.clone());"] : [])], say: `${pops++ === 0 ? "Sa početka reda izlazi" : "Izlazi"} ${n.val} i ide u nivo ${d}. ${kids.length ? `Na kraj ${kids.length > 1 ? "staju njegova deca" : "staje njegovo dete"}, ${kids.map((k) => k.val).join(" i ")}${left ? `, iza ${left === 1 ? "onoga koji" : "onih koji"} još čeka${left === 1 ? "" : "ju"} sa ovog nivoa` : ""}.` : "Dece nema, pa niko ne ulazi."}${left ? "" : ` Skinuto je onoliko čvorova koliko je zapamćeno, pa je nivo gotov.`}` });
        }
      }
      snap({ done: true, answer: valuesOf(rows, val), hl: ["while !queue.is_empty() {"], say: root ? `Red je prazan, pa dubljih nivoa nema. Rezultat je ${lists(valuesOf(rows, val))}.` : "Petlja se ne izvrši nijednom, i rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.q.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle")),
        ...strip("q", 308, f.left ? `red, izlazi se levo; još ${f.left} sa ovog nivoa` : "red, izlazi se levo", f.q.map((id, i) => ({ id, t: val[id], state: i < f.left ? "compare" : "idle" })), Math.max(2, f.wide + 1)), ...result(398, root, f.rows, (id) => (f.done ? "found" : f.at === id ? "active" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} obilazi prvo sve što je blizu, pa ono što je dalje. Za to služi red: deca staju na kraj, pa na njih dolazi tek kad prođu svi koji su čekali pre njih. Tako čvorovi izlaze tačno po nivoima.</p>`],
      ["Kako se nivoi razdvajaju", `
        <p>Sam red daje jedan dug niz, bez granica. Granica se dobija iz jednog zapažanja: u trenutku kad je ceo nivo d skinut, u redu su tačno čvorovi nivoa d + 1. Svi su ušli, jer su njihovi roditelji obrađeni, a niko sa nivoa d + 2 nije, jer njihovi roditelji nisu.</p>
        <p>Zato se broj čvorova u redu zapamti <b>pre</b> petlje. Dok petlja radi, u redu su pomešana dva nivoa, ali prvih ${code("count")} je sigurno sa tekućeg.</p>`],
      ["Zašto je tačno", `
        <p>Redosled unutar nivoa prati redosled roditelja: ako su roditelji uređeni sleva nadesno, i svaki na kraj stavi prvo levo pa desno dete, uređena su i deca. Za koren je to očigledno, a onda se prenosi sa nivoa na nivo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe u red i jednom izađe. Za 2.000 čvorova je to 4.000 operacija nad redom.</p>
        <p><b>Memorija, O(n)</b> u najgorem slučaju. Poslednji nivo potpunog stabla ima oko polovine svih čvorova, dakle oko 1.000 ovde. Kod lanca je u redu uvek samo jedan.</p>`],
      ["Zamke", `
        <ul><li><b>${code("for _ in 0..queue.len()")}</b> radi, jer se granica izračuna jednom, na početku. Petlja ${code("while i < queue.len()")} ne radi: dužina raste dok deca ulaze, pa bi svi nivoi završili u prvom.</li>
        <li><b>Prazna mesta u redu.</b> Neki zapisi ubacuju i ${code("None")}, pa ga odbacuju pri izlasku. Tada dužina reda više nije broj čvorova na nivou, i poslednji nivo ispadne prazan spisak viška.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("vecdeque", "VecDeque")} skida sa početka u O(1). Sa ${code("Vec::remove(0)")} bi se svi ostali pomerali, i posao bi postao kvadratan.</li>
        <li>${code("Option")} može da se koristi kao zbirka od nula ili jednog člana. Zato ${code("queue.extend(node.left.clone())")} dodaje dete ako postoji, a inače ništa, bez ijednog ${code("if")}. Isto tako ${code("root.into_iter().collect()")} od praznog korena pravi prazan red. Vidi ${concept("extend", "extend")}.</li>
        <li>U redu moraju da budu vlasnici (${code("Rc")}), a ne reference. Pozajmica iz ${code("node.borrow()")} traje samo jedan krug, pa referenca na dete ne bi smela da ostane u redu. Otud ${concept("clone", "clone")}, koji samo poveća brojač.</li></ul>`],
    ],
  };

  // ---------- 5. dva niza ----------
  const two = {
    id: "dva-niza", tab: "5. Dva niza", name: "Tekući i sledeći nivo", file: "current_and_next", title: "Svaki nivo ima svoj niz", height: 480, best: true, technique: ["Level-order traversal", "Breadth-first search"],
    time: "O(n)", space: "O(n)",
    lead: "Jedan niz drži nivo koji se upravo čita, a u drugi se skupljaju njihova deca. Na kraju nivoa dva niza zamene uloge, pa ni brojanje ni red nisu potrebni.",
    pro: "Dva obična niza čija se memorija koristi iznova", con: "Na stablima od nekoliko čvorova je rekurzija brža",
    why: [["Prednost", "Širina nivoa se zna unapred, pa se svaki red rezultata zauzme jednom."], ["Mana", "Svako dete dobija još jednog vlasnika, pa mu se menja brojač."]],
    frames({ root }) {
      const { by, val, wide } = index(root), f = [], rows = [];
      let cur = root ? [root.id] : [], next = [];
      const snap = (o) => f.push({ rows: copy(rows), cur: [...cur], next: [...next], wide, ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? `U nizu ${code("current")} je nivo 0, dakle samo koren. Niz ${code("next")} je prazan i čeka decu.` : "Koren ne postoji, pa je i tekući nivo prazan." });
      let count = 0;
      while (cur.length) {
        const d = rows.length, all = cur.length;
        rows.push({ d, ids: [] });
        if (d) snap({ hl: ["Vec::with_capacity(current.len());"], say: `${d === 1 ? `Nivo 1 ima ${nodesOf(all)}. To se zna pre čitanja, pa se za rezultat odmah zauzme tačno toliko mesta.` : `Nivo ${d}: ${nodesOf(all)}.`}` });
        while (cur.length) {
          const id = cur.shift(), n = by[id], kids = [n.left, n.right].filter(Boolean);
          rows[d].ids.push(id); next.push(...kids.map((k) => k.id));
          snap({ at: id, hl: ["level.push(node.val);", ...(n.left ? ["next.extend(node.left.clone());"] : []), ...(n.right ? ["next.extend(node.right.clone());"] : [])], say: `${count++ ? "Čvor" : "Čita se čvor"} ${n.val} ide u nivo ${d}. ${kids.length ? `${kids.length > 1 ? "Deca" : "Dete"} ${kids.map((k) => k.val).join(" i ")} ${kids.length > 1 ? "idu" : "ide"} u ${code("next")}${count === 1 ? ", a ne među one koji se sada čitaju" : ""}.` : "Nema dece."}` });
        }
        [cur, next] = [next, []];
        if (cur.length) snap({ swap: true, hl: ["mem::swap(&mut current, &mut next);"], say: d === 0 ? `Nivo 0 je pročitan do kraja. Nizovi zamene uloge: skupljena deca postaju tekući nivo, a ispražnjeni niz će primiti sledeće. Ne prepisuje se nijedan čvor.` : `Nivo ${d} je gotov, i nizovi opet zamene uloge.` });
      }
      snap({ done: true, answer: valuesOf(rows, val), hl: ["while !current.is_empty() {"], say: root ? `Poslednji nivo nije ostavio nijedno dete, pa je posle zamene ${code("current")} prazan i petlja staje. Rezultat je ${lists(valuesOf(rows, val))}.` : "Petlja se ne izvrši nijednom, i rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.cur.includes(id) ? "compare" : f.next.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle")),
        ...pair(308, ["current", f.cur.map((id) => ({ id, t: val[id], state: f.swap ? "active" : "compare" }))], ["next", f.next.map((id) => ({ id, t: val[id], state: "idle" }))], f.wide), ...result(398, root, f.rows, (id) => (f.done ? "found" : f.at === id ? "active" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Red iz prethodnog rešenja u svakom trenutku sadrži delove dva susedna nivoa, pa broj kaže gde je granica. Ako se ti delovi razdvoje u dva niza, granica je vidljiva sama od sebe: tekući nivo je gotov kad je njegov niz pročitan. O samom obilasku piše na stranici ${concept("obilazak-po-nivoima", "Obilazak po nivoima")}.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga važi: ${code("current")} sadrži tačno sve čvorove nivoa d, sleva nadesno, a ${code("next")} je prazan. Za d = 0 je to koren. Krug pročita sve čvorove redom i za svaki doda prvo levo, pa desno dete, pa je na kraju u ${code("next")} tačno ceo nivo d + 1, opet sleva nadesno. Zamena vraća isto stanje za d + 1.</p>
        <p>Prazan nivo znači da nijedan čvor iznad nema dece, i tada dublje nema ničega.</p>`],
      ["Zašto je brže od reda", `
        <p>Broj koraka je isti, ali je svaki jednostavniji. Niz se čita od početka do kraja, pravo kroz memoriju. Red je kružni niz, pa se za svaki ulaz i izlaz računa mesto i proverava da li je stigao do kraja i treba da krene ispočetka.</p>
        <p>Od rekurzije je na velikim stablima brže i zato što se širina nivoa zna pre prvog upisa. Red rezultata se zauzme jednom, umesto da raste i prepisuje se.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe u niz i jednom iz njega izađe. Zamena na kraju nivoa je stalna, jer se menjaju samo dva mala zapisa, a ne sadržaj.</p>
        <p><b>Memorija, O(n)</b> u najgorem slučaju: dva susedna nivoa potpunog stabla su oko tri četvrtine svih čvorova. Za 2.000 čvorova je to do 1.500 veza, oko 12 KB. Kod lanca je dovoljno mesto za po jedan čvor.</p>`],
      ["Zamke", `
        <ul><li><b>Samo jedan niz.</b> Dodavanje dece u niz kroz koji petlja upravo prolazi Rust odbija da prevede, jer je niz već pozajmljen. U jezicima bez te provere se nivoi pomešaju, ili petlja čita oslobođenu memoriju.</li>
        <li><b>Nov niz u svakom krugu.</b> ${code("current = next; next = Vec::new();")} je tačno, ali za lanac zauzima i oslobađa memoriju 2.000 puta. Zamena čuva već zauzetu.</li>
        <li><b>${code("swap")} bez pražnjenja.</b> Da ${code("drain")} nije ispraznio tekući niz, stari nivo bi posle zamene bio u ${code("next")}, i petlja nikad ne bi stala.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("current.drain(..)")} iznosi čvorove jedan po jedan i prazni niz, a zauzeto mesto ostaje. ${code("into_iter()")} bi uz čvorove odneo i memoriju. Vidi ${concept("drain", "Vec::drain")}.</li>
        <li>${concept("mem-swap", "mem::swap")} zameni dva mala zapisa (adresa, dužina, kapacitet), pa cena ne zavisi od broja čvorova.</li>
        <li>${code("next.extend(node.left.clone())")} radi jer je ${code("Option")} i sam nešto kroz šta se može proći: daje jedno dete ili nijedno. Vidi ${concept("extend", "extend")}.</li>
        <li>Vezu koja se iznese iz niza oslobodi kraj kruga. Pošto čvor i dalje pripada stablu, samo se smanji brojač. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 102, title: "Binary Tree Level Order Traversal", difficulty: "Srednje", url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Vrati vrednosti binarnog stabla po nivoima, svaki nivo kao poseban spisak sleva nadesno.",
      topics: ["Binary tree"],
      techniques: ["Grouping consecutive runs", "Level-order traversal", "Tree traversal", "Depth-first search", "Breadth-first search", "Recursion", "Sorting"],
      structures: ["Binary tree", "Vec", "VecDeque"],
      rust: ["borrow and borrow_mut", "chunk_by", "clone", "extend", "let else", "mem::swap", "Rc and RefCell", "Vec::drain", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Susedi bez istog roditelja", values: { t: "5, 3, 8, 1, null, 6, 9, null, 2, null, null, 4" } },
        { label: "LeetCode 1", values: { t: "3, 9, 20, null, null, 15, 7" } },
        { label: "LeetCode 2", values: { t: "1" } },
        { label: "Prazno stablo", values: { t: "" } },
        { label: "Potpuno stablo", values: { t: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Lanac", values: { t: "1, 2, null, null, 3, 4, null, null, 5" } },
        { label: "Sve jednako", values: { t: "7, 7, 7, null, 7, 7" } },
      ],
      parse: (q) => ({ root: parseTree(q.t, -1000, 1000) }),
      random: (rnd) => randomTree(rnd, 1000),
      valid: ({ root }, ans) => JSON.stringify(ans) === JSON.stringify(levelsByPlace(root)),
    },
    scenes: [task, again, sorted, recursive, queue, two],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 100, 1000, 2000],
      layouts: [["random", "nasumičan oblik"], ["full", "uravnoteženo"], ["chain", "lanac"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje i oslobađanje stabla se ne mere, a pomoćna memorija rešenja se meri. Zadatak dozvoljava do 2.000 čvorova.",
      verdictTitle: "Izabrano: tekući i sledeći nivo",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 2000), full = at("full", 2000), chain = at("chain", 2000), ten = at("random", 10);
        const names = { from_the_root: "od korena", sort_by_depth: "sortiranje", recursive: "rekurzija", queue: "red" }, kinds = { random: "nasumičan oblik", full: "uravnoteženo", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => { const s = Object.keys(names).sort((p, q) => b[p] - b[q])[0]; return b[s] < b.current_and_next * 0.95 ? [`${kinds[l]}, n = ${num(b.n)}: ${names[s]}, ${num(Math.round(b[s]))} prema ${num(Math.round(b.current_and_next))} ns`] : []; }));
        return `<p>Tri rešenja su linearna, pa odlučuje merenje na najvećim dozvoljenim stablima. Za 2.000 čvorova nasumičnog oblika dva niza završe za ${us(r.current_and_next)}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> najkraća je i ne dira brojače vlasnika, ali redovi nivoa rastu pomalo, i ponekad se sve prepisuje. Za 2.000 čvorova je odnos ${x(r.recursive, r.current_and_next)} kod nasumičnog i ${x(full.recursive, full.current_and_next)} kod uravnoteženog stabla.</li>
        <li><b>Zašto ne red:</b> isti postupak, ali kroz kružni niz i bez razdvojenih nivoa. Za 2.000 čvorova traje ${x(r.queue, r.current_and_next)} puta koliko dva niza.</li>
        <li><b>Zašto ne sortiranje:</b> ima goru složenost, a za nasumičan oblik traje ${x(r.sort_by_depth, r.current_and_next)} puta duže.</li>
        <li><b>Zašto ne od korena:</b> lanac od 2.000 čvorova obilazi ${us(chain.from_the_root)}, što je ${x(chain.from_the_root, chain.current_and_next)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> na malim stablima. Za 10 čvorova nasumičnog oblika rekurziji treba ${us(ten.recursive)}, a dvama nizovima ${us(ten.current_and_next)}, jer prvo moraju da zauzmu memoriju. Sve razlike veće od 5 %: ${loses.length ? loses.join("; ") : "nema ih"}.</li></ul>`;
      },
      article: [
        ["Gde je zapisan nivo", `
          <p>Svako rešenje mora da zna kom nivou čvor pripada. Razlikuju se po tome gde taj podatak stoji.</p>
          <table><thead><tr><th>rešenje</th><th>nivo se vidi iz</th><th>redosled obilaska</th></tr></thead><tbody>
          <tr><td>od korena</td><td>broja preostalih koraka</td><td>po nivoima, ali iznova</td></tr>
          <tr><td>sortiranje</td><td>broja zapisanog uz vrednost</td><td>u dubinu</td></tr>
          <tr><td>rekurzija</td><td>parametra poziva</td><td>u dubinu</td></tr>
          <tr><td>red</td><td>broja čvorova u redu</td><td>po nivoima</td></tr>
          <tr><td>dva niza</td><td>niza u kom čvor stoji</td><td>po nivoima</td></tr></tbody></table>`],
        ["Dubina protiv širine", `
          <p>Rekurzija pamti put od korena, dakle visinu h. Red i dva niza pamte najširi nivo. Za lanac je prvo 2.000, a drugo 1. Za potpuno stablo je prvo 11, a drugo oko 1.000. Nijedno nije uvek manje.</p>
          <p>Važnija je razlika u tome <b>gde</b> je ta memorija. Pozivi su na stack-u programa, koji je mali i ne raste, a nizovi na heap-u. Kod nepoznate dubine zato su nizovi bezbedniji.</p>`],
        ["Zašto su red i dva niza posebna rešenja", `
          <p>Oba obilaze stablo istim redom, pa liče na dve varijante iste ideje. Razlikuje se ono na čemu se najčešće greši: kod reda su dva nivoa u istoj strukturi, i granicu čuva broj koji mora da se pročita u pravom trenutku. Kod dva niza te granice nema, pa nema ni greške. Razlikuje se i vreme, i to dovoljno da odluči izbor.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Trebaju svi nivoi, stablo može da bude veliko ili duboko:</b> dva niza.</li>
          <li><b>Stabla su mala, a poziva mnogo:</b> rekurzija.</li>
          <li><b>Treba samo jedan nivo:</b> jedan poziv iz prvog rešenja.</li>
          <li><b>Podaci su redovi sa dubinom, bez stabla:</b> sortiranje i sečenje.</li>
          <li><b>Traži se najkraći put kroz mrežu:</b> red, uz spisak već viđenih mesta.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red sa oznakom kraja nivoa.</b> Posle svakog nivoa se u red ubaci prazan znak. Ista ideja kao brojanje, uz više posebnih slučajeva.</li>
          <li><b>Red parova (čvor, dubina).</b> Dubina se čuva uz svaki čvor iako je cela grupa deli. Spoj drugog i četvrtog rešenja.</li>
          <li><b>Iznošenje dece sa ${code("take")}.</b> Brojači se ne bi menjali, ali bi stablo bilo rastureno dok se čita, a pozivalac ga možda još koristi.</li></ul>`],
      ],
    },
  });
})();
