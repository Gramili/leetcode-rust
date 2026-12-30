// Convert Binary Search Tree to Sorted Doubly Linked List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (dir, t, scene = "") => `<a href="../leetcode_${dir}/index.html${scene && `#${scene}`}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const show = (v) => String(v).replace("-", "−");

  // ---------- stablo ----------
  const MAX_NODES = 8, MAX_LEVELS = 5, SIZE = 34, STEP = 72;
  const levels = (n) => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);
  const copy = (n) => n && { ...n, left: copy(n.left), right: copy(n.right) };
  const ids = (n) => tree.inorder(n).map((k) => k.id);
  /** Sve o ulaznom stablu: čvorovi po veličini, vrednost, dubina i kolona svakog. */
  function study(root) {
    const order = ids(root), val = {}, by = {}, depth = {}, col = {};
    (function walk(n, d) { if (!n) return; val[n.id] = show(n.val); by[n.id] = n; depth[n.id] = d; walk(n.left, d + 1); walk(n.right, d + 1); })(root, 0);
    order.forEach((id, i) => { col[id] = W / 2 + (i - (order.length - 1) / 2) * STEP; });
    return { order, val, by, depth, col, n: order.length };
  }
  const names = (s, list) => list.map((id) => s.val[id]).join(", ");
  const answer = (s) => `[${s.order.map((id) => s.by[id].val).join(",")}]`;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t, o = {}) => label(key, W / 2, y, t, { anchor: "middle", ...o });
  const empty = (f) => [middle("none", 120, "prazno stablo", { size: 18 }), ...(f.done ? [middle("ret", 170, "vraća se None", { size: 18 })] : [])];
  /** Strelica od kruga do kruga, pomerena popreko za `off`. */
  function wire(key, x1, y1, x2, y2, state, off = 0) {
    const a = Math.atan2(y2 - y1, x2 - x1), r = SIZE / 2 + 2, nx = -Math.sin(a) * off, ny = Math.cos(a) * off;
    return mark.link(key, x1 + r * Math.cos(a) + nx, y1 + r * Math.sin(a) + ny, x2 - r * Math.cos(a) + nx, y2 - r * Math.sin(a) + ny, { arrow: true, state });
  }
  /** Veze sused-sused u oba smera: gornja je right, donja left. */
  const pair = (s, a, b, y, state) => [wire(`r${a}-${b}`, s.col[a], y, s.col[b], y, state, -6), wire(`l${b}-${a}`, s.col[b], y, s.col[a], y, state, -6)];
  /** Dve veze koje zatvaraju krug, ispod reda čvorova. Spoljna je right poslednjeg, unutrašnja left prvog. */
  function closing(s, list, y, state, name = "") {
    const a = s.col[list[0]], b = s.col[list.at(-1)], r = SIZE / 2 + 1, foot = (dx) => y + Math.sqrt(r * r - dx * dx);
    const loop = (key, from, to, dx1, dx2, drop) => [mark.link(`${key}1${name}`, from + dx1, foot(dx1), from + dx1, y + drop, { state }), mark.link(`${key}2${name}`, from + dx1, y + drop, to + dx2, y + drop, { state }), mark.link(`${key}3${name}`, to + dx2, y + drop, to + dx2, foot(dx2), { state, arrow: true })];
    return [...loop("cr", b, a, 11, -11, 34), ...loop("cl", a, b, -3, 3, 26)];
  }
  const node = (s, id, y, state) => mark.cell(`n${id}`, s.col[id] - SIZE / 2, y - SIZE / 2, SIZE, SIZE, s.val[id], { round: true, size: s.val[id].length > 4 ? 10 : s.val[id].length > 3 ? 12 : 15, state });

  /**
   * Kadar: `y` je visina svakog čvora, `edges` preostale veze stabla [roditelj, dete], `lists` nizovi čvorova
   * povezanih u oba smera, a `closed` kaže koji su od njih i zatvoreni u krug.
   */
  function board(s, f) {
    const m = [];
    for (const [p, c] of f.edges) m.push(wire(`e${p}-${c}`, s.col[p], f.y[p], s.col[c], f.y[c], "idle"));
    f.lists.forEach((list, k) => {
      const y = f.y[list[0]], hot = (a, b) => (f.fresh?.some(([p, q]) => p === a && q === b) ? "active" : "seen");
      for (let i = 0; i + 1 < list.length; i++) m.push(...pair(s, list[i], list[i + 1], y, f.done ? "found" : hot(list[i], list[i + 1])));
      if (f.closed?.[k]) m.push(...closing(s, list, y, f.done ? "found" : "seen", `_${list[0]}`));
    });
    for (const id of s.order) m.push(node(s, id, f.y[id], f.look(id)));
    return m;
  }
  const TOP = 34, DY = 50, LIST = 316;
  const treeY = (s, dy = DY) => Object.fromEntries(s.order.map((id) => [id, TOP + s.depth[id] * dy]));
  const edgesOf = (root) => { const out = []; (function walk(n) { if (!n) return; for (const c of [n.left, n.right]) if (c) { out.push([n.id, c.id]); walk(c); } })(root); return out; };
  /** Prazan ulaz: dva kadra, isti u svakoj sceni. */
  const nothing = (first, hl1, hl2) => [{ hl: hl1, say: first }, { hl: hl2, done: true, answer: "[]", say: "Vraća se prazna veza, <code>None</code>. Nema čvora koji bi mogao da bude početak kruga." }];

  function parseTree(text) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = tree.inorder(root);
    if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (levels(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    if (all.some((n) => n.val < -1000 || n.val > 1000)) throw new Error("stablo: vrednosti su od −1.000 do 1.000.");
    if (all.some((n, i) => i && all[i - 1].val >= n.val)) throw new Error("stablo: nije stablo pretrage (levo manje, desno veće, bez ponavljanja).");
    return root;
  }
  /** Nasumičan oblik koji staje na scenu, sa vrednostima uređenim kao u stablu pretrage. */
  function grow(values, rnd, room = MAX_LEVELS) {
    const half = 2 ** (room - 1) - 1, n = values.length;
    if (!n) return null;
    const from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
    return { val: values[at], left: grow(values.slice(0, at), rnd, room - 1), right: grow(values.slice(at + 1), rnd, room - 1) };
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kolone već stoje kako treba", height: 370,
    lead: "Dato je stablo pretrage. Njegove čvorove treba prevezati u <b>krug</b> uređen po veličini, u kom svaki zna i prethodnog i sledećeg. Novi čvorovi se ne prave.",
    frames({ root }) {
      if (!root) return nothing("Stablo bez čvorova je dozvoljeno.", [], []);
      const s = study(root), f = [], y = treeY(s), edges = edgesOf(root), { order, val, n } = s, flat = Object.fromEntries(order.map((id) => [id, LIST]));
      const L = ids(root.left), R = ids(root.right);
      f.push({ y, edges, lists: [], look: () => "idle", say: `U stablu pretrage je levo sve manje, a desno sve veće. Čvorovi su nacrtani tako da svaki ima svoju kolonu, i zato su kolone sleva nadesno <b>već uređene</b> po veličini.` });
      f.push({ y, edges, lists: [], look: (id) => (id === root.id ? "active" : L.includes(id) ? "seen" : "compare"), say: `Primer je koren, ${val[root.id]}. ${L.length ? `Levo od njega ${L.length === 1 ? "je" : "su"} ${names(s, L)}` : "Levo nema ničega, pa je on najmanji"}${R.length ? `, a desno ${names(s, R)}` : L.length ? ", a desno ničega, pa je on najveći" : ". Desno takođe nema ničega"}. U uređenom redu mu je mesto baš između te dve grupe, i to pravilo važi za svaki čvor.` });
      f.push({ y: flat, edges: [], lists: [], look: () => "seen", say: n > 1 ? "Zato je redosled poznat i bez ijednog poređenja: svaki čvor se samo spusti niz svoju kolonu. To je isto što i obilazak „levo, čvor, desno“. Ostaje da se promene veze." : "Čvor je samo jedan, pa se nema šta porediti." });
      if (n > 1) f.push({ y: flat, edges: [], lists: [order], look: () => "seen", say: `Dve veze koje svaki čvor već ima dobijaju novo značenje: ${code("left")} je prethodni (donja strelica), a ${code("right")} sledeći (gornja). Novih polja nema, i stare veze ka deci se prepisuju. U tome je teškoća: po njima se stablo i obilazi.` });
      f.push({ y: flat, edges: [], lists: [order], closed: [true], look: (id) => (id === order[0] ? "active" : "seen"), say: n > 1 ? `Krajevi se vežu jedan za drugi. Posle ${val[order.at(-1)]} opet dolazi ${val[order[0]]}, a pre ${val[order[0]]} je ${val[order.at(-1)]}. Lista zato nema nijednu praznu vezu.` : `Krug od jednog čvora: ${val[order[0]]} je sam sebi i prethodni i sledeći. Ovde kod koji istovremeno menja „oba kraja“ dvaput otvara isti čvor.` });
      f.push({ y: flat, edges: [], lists: [order], closed: [true], done: true, answer: answer(s), look: () => "found", say: `Vraća se najmanji čvor, ${val[order[0]]}. Od njega se niz ${code("right")} pročita ${names(s, order)}, a niz ${code("left")} isto to unazad.` });
      return f;
    },
    draw: (f, { root }) => (root ? board(study(root), f) : empty(f)),
    article: [
      ["Šta se traži", `
        <p>Ulaz je ${concept("binarno-stablo-pretrage", "stablo pretrage")}, a izlaz je ${concept("dvostruko-povezana-lista", "dvostruko povezana lista")} od istih čvorova. Svaki čvor zadržava svoju vrednost, a njegove dve veze menjaju smisao: ${code("left")} postaje „prethodni“, a ${code("right")} „sledeći“. Lista je kružna, pa je prethodni od najmanjeg najveći, i obrnuto. Vraća se veza ka najmanjem čvoru.</p>
        <p>Za stablo ${code("4, 2, 5, 1, 3")} krug je ${code("1, 2, 3, 4, 5")}, pa opet 1.</p>`],
      ["U čemu je teškoća", `
        <p>Redosled je lak: to je ${concept("obilazak-stabla", "obilazak")} levo, čvor, desno. Teže je što se prepisuju baš one veze po kojima se obilazi. Kad čvor dobije sledećeg u ${code("right")}, do njegovog starog desnog podstabla više ne vodi ništa. Četiri rešenja se razlikuju po tome kako čuvaju ono što još nije obiđeno.</p>`],
      ["Jedan čvor, dva kraja", `
        <p>U stablu od jednog čvora je prvi isto što i poslednji. Mnoga rešenja tu padnu. U Rustu se vidi odmah: ako se ${code("first.borrow_mut()")} i ${code("last.borrow_mut()")} drže u isto vreme, program stane sa porukom da je vrednost već pozajmljena, jer su to dve izmene jednog istog ${code("RefCell")}. U svim rešenjima ovde se zato otvara jedan po jedan čvor, u posebnim redovima. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</p>`],
      ["Krug se u Rustu ne oslobađa sam", `
        <p>${concept("rc-i-refcell", "Rc")} oslobodi čvor kad mu nestane poslednji vlasnik. U krugu svaki čvor ima vlasnika u susedu, pa brojač nikad ne padne na nulu, ni kad program zaboravi celu listu. Memorija ostaje zauzeta do kraja programa.</p>
        <p>Zadatak traži baš takav krug, pa ga rešenja i prave. U testovima se posle provere krug raskine funkcijom ${code("ring_free")}, i proverava se da je svaki čvor stvarno ostao bez drugih vlasnika. U sopstvenom programu bi veza unazad bila ${concept("weak", "Weak")}, kao u zadatku ${problem("0430_flatten_a_multilevel_doubly_linked_list", "430")}.</p>`],
      ["Rust na LeetCode-u", `
        <p>LeetCode ovaj zadatak nema u Rustu. Potpis je ovde ${code("fn tree_to_doubly_list(root: Tree) -> Tree")}, gde je ${code("Tree")} isto što i ${code("Option<Rc<RefCell<TreeNode>>>")}, kao u ostalim zadacima sa stablima. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 2.000, dakle stablo sme da bude i prazno.</li><li>Vrednosti su od −1.000 do 1.000 i sve su različite.</li><li>Izmena mora da bude u mestu.</li></ul>
        <p class="note">Tekst i ograničenja su napisani po sećanju (zadatak na sajtu traži pretplatu), a rešenja nisu slata na LeetCode.</p>`],
      ["Srodni zadaci", `
        <p>Obilazak levo, čvor, desno je zadatak ${problem("0094_inorder_traversal", "94")}, a isti obilazak koji ume da stane posle svakog čvora ${problem("0173_bst_iterator", "173")}. U zadatku ${problem("0114_flatten_tree", "114")} stablo takođe postaje lista, ali jednostruka i redom čvor, levo, desno. Obrnut posao, od uređene liste do stabla, je ${problem("0109_sorted_list_to_bst", "109")}.</p>`],
    ],
  };

  // ---------- 1. spisak ----------
  const collecting = {
    id: "spisak", tab: "1. Spisak", name: "Spisak čvorova", file: "node_list", title: "Prvo zapiši redosled, pa poveži", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "Običan obilazak prepiše veze ka čvorovima u niz, od najmanjeg ka najvećem. Kad je ceo redosled poznat, stare veze više nikome ne trebaju, i svaka dva suseda se povežu.",
    pro: "Čitanje i izmena su odvojeni, pa nijedno podstablo ne može da se izgubi", con: "Niz od n veza, i rekurzija povrh njega",
    why: [["Prednost", "Zatvaranje kruga nije poseban korak: poslednji i prvi su samo još jedan par."], ["Mana", "Memorija raste sa brojem čvorova, a svakom čvoru se dvaput prilazi."]],
    frames({ root }) {
      if (!root) return nothing("Obilazak ne nađe nijedan čvor, i spisak ostaje prazan.", ["collect(&root, &mut nodes);"], ["let mut before = nodes.last()?;"]);
      const s = study(root), { order, val, n } = s, f = [], y = treeY(s), all = edgesOf(root), y2 = Object.fromEntries(order.map((id) => [id, LIST]));
      f.push({ y, edges: all, lists: [], strip: [], look: () => "idle", hl: ["let mut nodes = Vec::new();"], say: "Prvi deo samo čita. Dok traje obilazak, u stablu se ne menja nijedna veza." });
      order.forEach((id, i) => f.push({ y, edges: all, lists: [], strip: order.slice(0, i + 1), look: (k) => (k === id ? "active" : order.indexOf(k) < i ? "seen" : "idle"), hl: ["nodes.push(node.clone());"], say: i === 0 ? `Levo dok može, i prvi u spisku je ${val[id]}, najmanji. Upisuje se veza ka čvoru, a ne broj, jer će se taj čvor kasnije menjati.` : i === n - 1 ? `Poslednji je ${val[id]}, najveći. Spisak je gotov.` : `Sledeći po veličini je ${val[id]}.` }));
      f.push({ y: y2, edges: [], lists: [], strip: order, look: (k) => (k === order[0] ? "active" : k === order.at(-1) ? "compare" : "seen"), hl: ["let mut before = nodes.last()?;"], say: n > 1 ? `Drugi deo. Čvorovi su zbog preglednosti spušteni u red. Za prvi par se unapred uzme ${code("before")} = ${val[order.at(-1)]}, dakle poslednji čvor. Tako je prvi par koji se povezuje baš onaj koji zatvara krug.` : `Drugi deo. Poslednji u spisku je isti čvor kao prvi, pa će se povezati sam sa sobom.` });
      f.push({ y: y2, edges: [], lists: [[...order]].map(() => [order[0]]), ring: true, strip: order, look: (k) => (k === order[0] ? "active" : k === order.at(-1) ? "compare" : "seen"), hl: ["before.borrow_mut().right = Some(node.clone());", "node.borrow_mut().left = Some(before.clone());"], say: n > 1 ? `Prvi par, ${val[order.at(-1)]} i ${val[order[0]]}: sledeći od najvećeg je najmanji, a prethodni od najmanjeg je najveći.` : `Čvor ${val[order[0]]} dobija sebe i za sledećeg i za prethodnog. To su dva reda, pa se isti čvor otvori dvaput zaredom, a ne istovremeno.` });
      for (let i = 1; i < n; i++) f.push({ y: y2, edges: [], lists: [order.slice(0, i + 1)], ring: true, fresh: [[order[i - 1], order[i]]], strip: order, look: (k) => (k === order[i] ? "active" : k === order[i - 1] ? "compare" : "seen"), hl: ["before = node;", "for node in &nodes {"], say: i === 1 ? `Sledeći par, ${val[order[0]]} i ${val[order[1]]}. Stara deca čvora se pri upisu gube iz njega, ali ne nestaju: svaki čvor drži još i spisak.` : `Par ${val[order[i - 1]]} i ${val[order[i]]}.` });
      f.push({ y: y2, edges: [], lists: [order], ring: true, strip: order, done: true, answer: answer(s), look: () => "found", hl: ["nodes.first().cloned()"], say: `${plural(n, "Povezan je", "Povezana su", "Povezano je")} ${n} ${plural(n, "par", "para", "parova")}, koliko ima i čvorova. Vraća se prvi iz spiska, ${val[order[0]]}. Sam spisak se na kraju oslobodi, a čvorovi ostaju u krugu.` });
      return f;
    },
    draw(f, { root }) {
      if (!root) return empty(f);
      const s = study(root), m = board(s, f);
      if (f.ring) m.push(...closing(s, s.order, LIST, f.done ? "found" : f.lists[0].length === 1 ? "active" : "seen"));
      f.strip.forEach((id, i) => m.push(mark.cell(`v${i}`, s.col[id] - 22, f.ring || f.y[s.order[0]] === LIST ? 230 : 316, 44, 32, s.val[id], { size: s.val[id].length > 4 ? 12 : 15, state: "idle" })));
      return [...m, middle("ln", f.ring || f.y[s.order[0]] === LIST ? 218 : 304, "nodes")];
    },
    article: [
      ["Ideja", `
        <p>Najjednostavnije je ne menjati ono što se upravo čita. Prvi deo je običan ${concept("obilazak-stabla", "obilazak")} levo, čvor, desno, koji u ${concept("vec", "niz")} upisuje veze ka čvorovima. Drugi deo stablo više i ne gleda: sve što mu treba je u nizu.</p>`],
      ["Zašto je tačno", `
        <p>U stablu pretrage obilazak levo, čvor, desno daje čvorove rastuće. Zato je u nizu prethodni po veličini uvek na mestu ispred. Svaki čvor u drugom delu tačno jednom bude ${code("node")}, i tada dobije ${code("left")}, i tačno jednom bude ${code("before")}, i tada dobije ${code("right")}. Posle petlje nijedna stara veza nije ostala.</p>`],
      ["Zatvaranje kruga bez posebnog slučaja", `
        <p>Petlja ne kreće od praznog prethodnika, nego od <b>poslednjeg</b> čvora. Par (poslednji, prvi) se tako poveže na samom početku, istim redovima kao i svi ostali. Kad je čvor jedan, on je i poslednji i prvi, i petlja ga poveže sa samim sobom, a kad nema nijednog, ${code("nodes.last()?")} odmah vrati ${code("None")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za 2.000 čvorova to je 2.000 upisa u niz i 2.000 parova.</p>
        <p><b>Memorija, O(n).</b> Veza zauzima 8 bajtova, pa su to 16 KB za 2.000 čvorova, a dok niz raste i nešto više. Uz to ide i rekurzija duboka koliko i stablo.</p>`],
      ["Zamke", `
        <ul><li><b>Spisak vrednosti umesto čvorova.</b> Od njega bi se napravili novi čvorovi, a zadatak traži iste. Ko je zapamtio neki čvor stabla, očekuje da ga nađe u listi.</li>
        <li><b>Povezivanje u toku obilaska.</b> Ako se veze menjaju već u funkciji ${code("collect")}, ona i dalje drži čvor pozajmljen za čitanje dok obilazi desno, i program stane.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.clone()")} ne kopira čvor, nego pravi još jednog vlasnika. Vidi ${concept("clone", "clone")}.</li>
        <li>${code("let open = node.borrow();")} traje kroz oba poziva. To sme, jer pozajmica za čitanje može da bude više, a svako dete ima svoj ${code("RefCell")}.</li>
        <li>${code("before = node")} prepisuje samo referencu na mesto u nizu, pa se nijedan brojač ne menja.</li>
        <li>${code("nodes.first().cloned()")} pretvara ${code("Option<&Rc<..>>")} u ${code("Option<Rc<..>>")}.</li></ul>`],
    ],
  };

  // ---------- 2. stek ----------
  const stacking = {
    id: "stek", tab: "2. Stek", name: "Obilazak sa stekom", file: "stack", title: "Svaki čvor se veže čim dođe na red", height: 430,
    time: "O(n)", space: "O(h)",
    lead: "Obilazak daje čvorove po veličini, pa je dovoljno pamtiti poslednji dodat. Svaki sledeći se veže iza njega, a na kraju se poveže prvi sa poslednjim.",
    pro: "Jedan prolaz, i na steku samo čvorovi koji čekaju", con: "Kod lanca ulevo na steku su svi čvorovi",
    why: [["Prednost", "Isti oblik kao obilazak iz zadatka 94, uz dve promenljive više."], ["Zamka", "Desno dete mora da se iznese pre nego što se veza right prepiše."]],
    frames({ root }) {
      if (!root) return nothing("Nema korena, pa ni prvog silaska ulevo.", ["let mut current = root;"], ["let (first, last) = (first?, last?);"]);
      const s = study(root), { val, by, order, n } = s, f = [], stack = [], list = [], y = treeY(s);
      let edges = edgesOf(root), at = root, downs = 0, pops = 0;
      const snap = (o) => { const st = [...stack]; f.push({ y: { ...y }, edges: [...edges], lists: list.length ? [[...list]] : [], stack: st, look: (id) => (o.done ? "found" : id === o.at ? "active" : list0.includes(id) ? "seen" : st.includes(id) ? "compare" : "idle"), ...o }); };
      let list0 = [];
      snap({ hl: ["let mut stack: Vec<Node> = Vec::new();"], say: `Stek je prazan, a ${code("current")} je koren, ${val[root.id]}. Najmanji čvor je onaj do kog se stigne idući stalno levo.` });
      while (at || stack.length) {
        if (at) {
          const path = [];
          for (; at; at = at.left) { path.push(at.id); stack.push(at.id); const id = at.id; if (at.left) edges = edges.filter(([p, c]) => !(p === id && c === at.left.id)); }
          const more = path.length > 1;
          snap({ hl: ["current = node.borrow_mut().left.take();", "stack.push(node);"], say: `${downs++ ? "Opet levo dok može" : "Levo dok može"}: na stek ${more ? "idu" : "ide"} ${names(s, path)}. ${more && downs === 1 ? "Veza ka levom detetu se pri tom odmah prazni. Neće više trebati, jer ono samo stoji na steku iznad roditelja." : more ? "Leve veze su ispražnjene." : `Čvor ${val[path[0]]} nema levo dete.`}` });
        }
        const id = stack.pop(), k = by[id], last = list.at(-1);
        if (k.right) edges = edges.filter(([p]) => p !== id);
        list.push(id); list0 = [...list]; y[id] = LIST;
        snap({ at: id, fresh: last == null ? [] : [[last, id]], hl: ["current = node.borrow_mut().right.take();", ...(last == null ? ["None => first = Some(node.clone()),"] : ["before.borrow_mut().right = Some(node.clone());", "node.borrow_mut().left = Some(before);"])],
          say: `${last == null ? `Sa vrha se skida ${val[id]}, najmanji od svih. Pre njega nema nikoga, pa postaje ${code("first")}.` : `Skida se ${val[id]} i veže iza ${val[last]}, u oba smera.`} ${k.right ? `Njegovo desno dete, ${val[k.right.id]}, je pre toga izneto${pops++ ? "" : `: sve u tom podstablu je veće od ${val[id]}, a manje od onih koji čekaju na steku`}.` : stack.length ? `Desno nema ničega, pa je sledeći na redu ${val[stack.at(-1)]}.` : "Desno nema ničega, a i stek je prazan."}` });
        at = k.right;
      }
      snap({ closed: [true], hl: ["first.borrow_mut().left = Some(last.clone());", "last.borrow_mut().right = Some(first.clone());"], say: n > 1 ? `Svi čvorovi su u listi, ali krajevi su još otvoreni. Zato se ${val[order[0]]} i ${val[order.at(-1)]} vežu jedan za drugi.` : `I ${code("first")} i ${code("last")} su isti čvor. Vezuje se sam za sebe, u dva odvojena reda.` });
      snap({ closed: [true], done: true, answer: answer(s), hl: ["Some(first)"], say: `Vraća se ${val[order[0]]}. Svaki čvor je jednom stavljen na stek i jednom skinut.` });
      return f;
    },
    draw(f, { root }) {
      if (!root) return empty(f);
      const s = study(root), left = W / 2 - (s.n * 50 - 6) / 2;
      return [...board(s, f), middle("ls", 380, f.stack.length ? "stek, vrh je desno" : "stek je prazan"), ...f.stack.map((id, i) => mark.cell(`s${id}`, left + i * 50, 390, 44, 32, s.val[id], { size: s.val[id].length > 4 ? 12 : 15, state: i === f.stack.length - 1 ? "compare" : "idle" }))];
    },
    article: [
      ["Ideja", `
        <p>Redosled obilaska je već redosled liste, pa spisak svih čvorova nije potreban. Dovoljne su dve promenljive: ${code("last")}, čvor posle kog se dodaje, i ${code("first")}, da bi krug na kraju mogao da se zatvori. Obilazak drži ${concept("stek", "stek")} čvorova čije je levo podstablo još u toku, isto kao u zadatku ${problem("0094_inorder_traversal", "94", "stek")}.</p>`],
      ["Zašto se ništa ne izgubi", `
        <p>Čvor menja veze tek kad se skine sa steka. Leva mu je tada prazna, jer je levo podstablo već obrađeno. Desna se iznese u ${code("current")} neposredno pre upisa. Svaki čvor je zato uvek na tačno jednom mestu: u listi, na steku, ispod nekog sa steka, ili ispod ${code("current")}.</p>`],
      ["Zašto je redosled dobar", `
        <p>Na vrhu steka je čvor kome je levo podstablo prazno ili potrošeno. Sve ostalo je veće: njegovo desno podstablo po pravilu stabla, a oni ispod njega na steku zato što je on u njihovom levom podstablu. Dakle, skida se uvek najmanji od preostalih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom dođe na stek i jednom ode, i dobije dve nove veze.</p>
        <p><b>Memorija, O(h).</b> Za uravnoteženo stablo od 2.000 čvorova to je do 11 veza. Za lanac ulevo je svih 2.000 čvorova na steku pre nego što se ijedan poveže. Isto toliko bi duboka bila i rekurzija.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled dva upisa.</b> Desno dete čvora se čita pre nego što sledeći čvor prepiše vezu ${code("right")}. Ovde ga ${concept("take", "take")} iznosi čim se čvor skine.</li>
        <li><b>Zaboravljeno zatvaranje.</b> Bez poslednja dva reda lista je uređena, ali nije krug, a prvom čvoru je ${code("left")} prazna.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let (first, last) = (first?, last?);")}: za prazno stablo su oba ${code("None")}, i ${concept("operator-upitnik", "?")} vrati ${code("None")} iz cele funkcije.</li>
        <li>Svaki ${code("borrow_mut()")} živi samo do kraja svog reda. Zato je u redu što su kod jednog čvora ${code("first")} i ${code("last")} isti.</li>
        <li>${code("match last.take()")} iznosi dotadašnji kraj, i ta veza prelazi u ${code("left")} novog čvora. Tako se broj vlasnika menja samo onoliko koliko lista stvarno traži.</li></ul>`],
    ],
  };

  // ---------- 3. krugovi ----------
  const RY = 60;
  const joining = {
    id: "krugovi", tab: "3. Spajanje krugova", name: "Spajanje krugova", file: "join_rings", title: "Svako podstablo postane svoj krug", height: 330, technique: ["Divide and conquer"],
    time: "O(n)", space: "O(h)",
    lead: "Levo podstablo postane krug, desno podstablo postane krug, a sam čvor je krug od jednog. Tri kruga se spoje redom levo, čvor, desno.",
    pro: "Svako spajanje su četiri upisa, ma koliko krugovi bili veliki", con: "Rekurzija duboka koliko i stablo, i najviše izmena po čvoru",
    why: [["Prednost", "Svaki međurezultat je ceo ispravan krug, pa se svaki deo može proveriti posebno."], ["Mana", "Veze istih krajeva se prepisuju po više puta, na svakom nivou iznova."]],
    frames({ root }) {
      if (!root) return nothing("Poziv za prazno mesto odmah vraća prazan krug.", ["let node = spot?;"], ["ring(root)"]);
      const s = study(root), { val, order, n } = s, f = [], y = treeY(s, RY), rings = [];
      let edges = edgesOf(root), joins = 0, singles = 0, enters = 0;
      const snap = (o) => { const rs = rings.map((r) => [...r]), hot = o.hot ?? []; f.push({ y: { ...y }, edges: [...edges], lists: rs, closed: rs.map(() => true), look: (id) => (o.done ? "found" : hot.includes(id) ? "active" : o.other?.includes(id) ? "compare" : rs.some((r) => r.includes(id)) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["ring(root)"], say: `Od korena, ${val[root.id]}, se traži: „od celog svog podstabla napravi krug i vrati najmanji čvor“. Isto će on tražiti od svoje dece.` });
      const join = (a, b, d) => {
        const i = rings.findIndex((r) => r[0] === a[0]), both = [...a, ...b];
        for (const id of both) y[id] = TOP + d * RY;
        rings.splice(i, 2, both);
        joins++;
        snap({ hot: a, other: b, fresh: [[a.at(-1), b[0]]], hl: ["let a_last = a.borrow_mut().left.replace(b_last.clone())?;", ...(joins === 1 ? ["let b_last = b.borrow().left.clone()?;"] : ["a_last.borrow_mut().right = Some(b.clone());", "b_last.borrow_mut().right = Some(a.clone());"])],
          say: `Krug ${names(s, a)} i krug ${names(s, b)} postaju jedan: ${names(s, both)}. ${joins === 1 ? `Menjaju se samo četiri veze, na dva mesta gde se krugovi dodiruju: ${val[a.at(-1)]} sa ${val[b[0]]}, i ${val[b.at(-1)]} sa ${val[a[0]]}. Poslednji čvor se ne traži, jer u krugu stoji odmah levo od prvog.` : joins === 2 ? "Opet četiri upisa. Unutrašnjost krugova se ne dira." : ""}` });
        return both;
      };
      (function ring(k, d) {
        const kids = [k.left, k.right].filter(Boolean);
        edges = edges.filter(([p]) => p !== k.id);
        const at = rings.findIndex((r) => order.indexOf(r[0]) > order.indexOf(k.id));
        rings.splice(at < 0 ? rings.length : at, 0, [k.id]);
        snap({ hot: [k.id], hl: ["let left = node.borrow_mut().left.replace(node.clone());", "let right = node.borrow_mut().right.replace(node.clone());"], say: kids.length ? `Čvor ${val[k.id]} iznosi svoju decu (${names(s, kids.map((c) => c.id))}), a umesto njih u obe veze upiše sebe.${enters++ ? "" : " Time je i sam ispravan krug, od jednog čvora, i spajanje ne mora da zna da je on poseban."}` : `Čvor ${val[k.id]} je list, pa je ${singles++ ? "odmah gotov krug od jednog" : "njegov krug od jednog čvora već ceo odgovor za to podstablo"}.` });
        let own = [k.id];
        if (k.left) own = join(ring(k.left, d + 1), own, d);
        if (k.right) own = join(own, ring(k.right, d + 1), d);
        return own;
      })(root, 0);
      snap({ done: true, answer: answer(s), hl: ["join(front, ring(right))"], say: n > 1 ? `Ostao je jedan krug. Spajanja je bilo ${joins}, za jedno manje nego čvorova. Vraća se njegov početak, ${val[order[0]]}.` : `Nije bilo nijednog spajanja. Vraća se ${val[order[0]]}.` });
      return f;
    },
    draw: (f, { root }) => (root ? board(study(root), f) : empty(f)),
    article: [
      ["Ideja", `
        <p>${concept("podeli-pa-vladaj", "Podeli pa vladaj")}: pretpostavi se da pozivi za levo i desno dete ispravno naprave krug od svog podstabla. U stablu pretrage je sve levo manje od čvora, a sve desno veće. Zato je dovoljno nadovezati: levi krug, čvor, desni krug. Nijedno poređenje vrednosti nije potrebno.</p>`],
      ["Spajanje dva kruga", `
        <p>Krug ${code("a")} ima početak i kraj, i krug ${code("b")} isto. Posle spajanja iza kraja prvog dolazi početak drugog, a iza kraja drugog početak prvog. To su dva dodira, svaki sa dve veze, dakle četiri upisa. Kraj kruga je ${code("a.left")}, pa šetnja kroz listu nije potrebna. Kod obične, otvorene liste kraj bi morao da se traži ili da se vraća posebno. Kružni oblik ovde nije samo zahtev zadatka nego i olakšica.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja „poziv vraća uređen krug svih čvorova podstabla“ važi za list. Ako važi za decu, onda su levi krug, čvor i desni krug tri uređena niza čije se vrednosti ne preklapaju, pa je i nadovezan niz uređen. Prazno dete daje ${code("None")}, a ${code("join")} tada vrati drugi krug bez izmene.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor osim korena je dete jednom, i za njega ide jedno spajanje stalne cene: 1.999 za 2.000 čvorova.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive. Za uravnoteženo stablo je to jedanaestak, a za lanac 2.000.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled upisa.</b> Kraj kruga ${code("b")} mora da se pročita pre nego što se ${code("b.left")} prepiše. Isto važi i za ${code("a")}, zato ${concept("option-replace", "replace")} upiše novu vezu i vrati staru jednim potezom.</li>
        <li><b>Krug od jednog.</b> Tada su ${code("a")} i ${code("a_last")} isti čvor. Sva četiri upisa i dalje rade, jer svaki otvara čvor posebno.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.borrow_mut().left.replace(node.clone())")} vadi levo dete i na njegovo mesto upisuje sam čvor.</li>
        <li>${code("(a, b) => return a.or(b)")}: od dve vrednosti od kojih je bar jedna prazna, vrati onu koja postoji. Obe grane rade nad vrednostima u vlasništvu, pa nema kloniranja.</li>
        <li>Isti postupak radi i bez rekurzije, ali bi tada na steku morala da čeka i oznaka dokle se stiglo, i kod više ne bi bio jednostavan.</li></ul>`],
    ],
  };

  // ---------- 4. rotacije ----------
  const VY = 38, LOW = 366;
  const rotating = {
    id: "rotacije", tab: "4. Rotacije", name: "Rotacije", file: "rotations", title: "Izvuci najmanji čvor na vrh", height: 412, best: true, technique: ["Tree rotation", "In-place modification"],
    time: "O(n)", space: "O(1)",
    lead: "Dok vrh ima levo dete, rotacija udesno podigne to dete na vrh. Kad levog deteta nema, vrh je najmanji od preostalih i odlazi u listu.",
    pro: "Bez steka i bez rekurzije: pamte se samo vrh i dva kraja liste", con: "Manje očigledno zašto je ukupno O(n)",
    why: [["Prednost", "Dubina stabla ne može ništa: i lanac od 2.000 čvorova radi u istoj memoriji."], ["Mana", "Dok radi, stablo je pola stablo a pola lista, i niko drugi ne sme da ga čita."]],
    frames({ root }) {
      if (!root) return nothing("Vrha nema, i petlja se ne izvrši nijednom.", ["let mut current = root;"], ["let (first, last) = (first?, last?);"]);
      const s = study(root), { val, order, n } = s, f = [], list = [];
      let top = copy(root), turns = 0, leaves = 0;
      const snap = (o) => {
        const y = {}, now = [...list];
        (function walk(k, d) { if (!k) return; y[k.id] = 28 + d * VY; walk(k.left, d + 1); walk(k.right, d + 1); })(top, 0);
        for (const id of now) y[id] = LOW;
        const at = o.at ?? top?.id;
        f.push({ y, edges: edgesOf(top), lists: now.length ? [now] : [], look: (id) => (o.done ? "found" : id === at ? "active" : id === o.down ? "compare" : id === o.between ? "compare" : now.includes(id) ? "seen" : "idle"), ...o });
      };
      snap({ hl: ["let mut current = root;"], say: `Pamti se samo vrh, sada ${val[top.id]}, i kraj liste koja nastaje. Za vrh je jedino pitanje da li ima levo dete.` });
      while (top) {
        if (top.left) {
          const k = top, l = top.left, mid = l.right;
          k.left = mid; l.right = k; top = l;
          snap({ down: k.id, between: mid?.id, hl: ["let between = left.borrow_mut().right.take();", "node.borrow_mut().left = between;", "left.borrow_mut().right = Some(node);", "current = Some(left);"], say: turns++ === 0 ? `Vrh ${val[k.id]} ima levo dete, ${val[l.id]}, dakle nije najmanji. <b>Rotacija udesno</b>: ${val[l.id]} ide na vrh, a ${val[k.id]} silazi desno od njega. ${mid ? `Podstablo sa korenom ${val[mid.id]} je između njih po veličini, pa samo menja roditelja. ` : ""}Kolone se nisu pomerile, i redosled je isti.` : `${val[k.id]} ima levo dete ${val[l.id]}, pa opet rotacija.${mid ? ` Podstablo sa korenom ${val[mid.id]} prelazi sa ${val[l.id]} na ${val[k.id]}.` : ""}` });
        } else {
          const k = top, before = list.at(-1);
          top = k.right; list.push(k.id);
          snap({ at: k.id, fresh: before == null ? [] : [[before, k.id]], hl: ["current = node.borrow_mut().right.take();", ...(before == null ? ["None => first = Some(node.clone()),"] : ["before.borrow_mut().right = Some(node.clone());", "node.borrow_mut().left = Some(before);"])],
            say: leaves++ === 0 ? `Vrh ${val[k.id]} nema levo dete. Sve ostalo je desno od njega, dakle veće, pa je on <b>najmanji</b> i prvi odlazi u listu.${top ? ` Novi vrh je njegovo desno dete, ${val[top.id]}.` : ""}` : `${val[k.id]} nema levo dete, pa ide iza ${val[before]}.${top ? ` Novi vrh je ${val[top.id]}.` : " Stablo je potrošeno."}` });
        }
      }
      snap({ closed: [true], hl: ["first.borrow_mut().left = Some(last.clone());", "last.borrow_mut().right = Some(first.clone());"], say: n > 1 ? `Ostaju krajevi: ${val[order[0]]} i ${val[order.at(-1)]} se vežu jedan za drugi.` : "Prvi i poslednji su isti čvor, pa se vezuje sam za sebe, u dva odvojena reda." });
      snap({ closed: [true], done: true, answer: answer(s), hl: ["Some(first)"], say: `Vraća se ${val[order[0]]}. ${plural(turns, "Bila je", "Bile su", "Bilo je")} ${turns} ${plural(turns, "rotacija", "rotacije", "rotacija")} i ${n} ${plural(n, "odlazak", "odlaska", "odlazaka")} u listu. Rotacija nikad nema više od n − 1.` });
      return f;
    },
    draw: (f, { root }) => (root ? board(study(root), f) : empty(f)),
    article: [
      ["Ideja", `
        <p>Najmanji čvor stabla pretrage je onaj levo od kog nema ničega. Ostala rešenja ga traže silaskom, pa moraju da zapamte put nazad. Ovde se ne silazi: ${concept("rotacija-stabla", "rotacija")} podiže levo dete na vrh, a vrh spušta desno. Put nazad se tako ne pamti sa strane, nego postaje deo stabla, kao niz desnih veza.</p>`],
      ["Zašto rotacija ne kvari redosled", `
        <p>Neka je vrh V, njegovo levo dete L, a podstablo desno od L neka je S. Po veličini je L, pa S, pa V. Posle rotacije je L na vrhu, V desno od njega, a S levo od V. Pročitano sleva nadesno, opet je L, S, V. Na slici se to vidi po kolonama: čvorovi menjaju samo visinu.</p>`],
      ["Zašto je O(n), iako stablo prvo postane dublje", `
        <p>Posmatra se <b>desni put</b>: vrh, njegovo desno dete, desno dete tog deteta i tako do kraja. Rotacija stavi levo dete na početak tog puta i nikoga ne izbaci, pa je put za jedan duži. Sa puta se odlazi samo u listu, i nikad nazad. Svaki čvor zato najviše jednom stigne na put, a koren je na njemu od početka. Rotacija ima najviše n − 1, i uz njih n odlazaka u listu: za 2.000 čvorova najviše 3.999 prolaza petlje.</p>`],
      ["Memorija", `
        <p><b>O(1):</b> vrh, početak i kraj liste, ma kakvo stablo bilo. Isti postupak je prva polovina algoritma Day-Stout-Warren za uravnotežavanje stabla, i objašnjen je i u zadatku ${problem("0109_sorted_list_to_bst", "109", "rotacije")}.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno podstablo S.</b> Ako se u ${code("left.right")} upiše čvor pre nego što se S sačuva, S nestane. Zato ga ${concept("take", "take")} prvo iznese, a upis dolazi posle.</li>
        <li><b>Pogrešan smer.</b> Rotacija ulevo bi na vrh dizala veće čvorove, i lista bi krenula od najvećeg.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let left = node.borrow_mut().left.take();")} stoji u svom redu, ispred ${code("if let")}. Da je u samom uslovu, u izdanjima pre 2024. bi pozajmica trajala kroz celo telo, i sledeći ${code("node.borrow_mut()")} bi oborio program. Vidi ${concept("if-let", "if let")}.</li>
        <li>Levo dete i čvor su dva različita ${code("RefCell")}, a ipak se otvaraju jedan za drugim, a ne zajedno. Tako nema o čemu da se razmišlja.</li>
        <li>${code("left.borrow_mut().right = Some(node);")} predaje čvor, a ne kopiju veze. Rotacija zato ne menja nijedan brojač vlasnika.</li>
        <li>${code("while let Some(node) = current")} uzima vrh iz promenljive, pa svaki prolaz mora da joj da novu vrednost: ili levo dete posle rotacije, ili desno posle odlaska u listu.</li></ul>`],
    ],
  };

  LC.start({
    number: 426, title: "Convert Binary Search Tree to Sorted Doubly Linked List", difficulty: "Srednje", url: "https://leetcode.com/problems/convert-binary-search-tree-to-sorted-doubly-linked-list/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "samo vežba: u programu se uređen redosled čita iz BTreeMap ili obilaskom (kartica stablo), a stablo se zbog toga ne razgrađuje; krug od Rc veza se uz to ne oslobađa sam",
      summary: "Preveži stablo pretrage na mestu u kružnu dvostruko povezanu listu, uređenu od najmanjeg ka najvećem.",
      topics: ["Binary search tree", "Binary tree", "Linked list"],
      techniques: ["Appending to a list tail", "Divide and conquer", "In-place modification", "Recursion", "Tree rotation", "Tree traversal"],
      structures: ["Binary search tree", "Doubly linked list", "Stack", "Vec"],
      rust: ["? operator", "borrow and borrow_mut", "clone", "if let", "let else", "Option::replace", "Rc and RefCell", "take", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 42 }],
      presets: [
        { label: "Čvor između deteta i roditelja", values: { t: "5, 2, 7, 1, 4, null, 8, null, null, 3" } },
        { label: "LeetCode 1", values: { t: "4, 2, 5, 1, 3" } },
        { label: "LeetCode 2", values: { t: "2, 1, 3" } },
        { label: "Prazno", values: { t: "" } },
        { label: "Jedan čvor", values: { t: "6" } },
        { label: "Dva čvora", values: { t: "2, 1" } },
        { label: "Lanac ulevo", values: { t: "5, 4, null, 3, null, 2, null, 1" } },
        { label: "Lanac udesno", values: { t: "1, null, 2, null, 3, null, 4" } },
        { label: "Cik-cak", values: { t: "1, null, 9, 2, null, null, 8, 5" } },
      ],
      parse: (q) => ({ root: parseTree(q.t) }),
      random: (rnd) => {
        const n = Math.floor(rnd() * (MAX_NODES + 1)), set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * 2001) - 1000);
        return { root: tree.parse(tree.format(grow([...set].sort((a, b) => a - b), rnd))) };
      },
      /** Nezavisno od scena: iste vrednosti kao u zapisu stabla, sortirane. */
      valid: ({ root }, ans) => ans === JSON.stringify((tree.format(root).match(/-?\d+/g) ?? []).map(Number).sort((a, b) => a - b)),
    },
    scenes: [task, collecting, stacking, joining, rotating],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 100, 1000, 2000],
      layouts: [["random", "nasumičan oblik"], ["full", "uravnoteženo"], ["left", "lanac ulevo"], ["right", "lanac udesno"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija novo stablo. Pravljenje i oslobađanje čvorova se ne mere, a pomoćna memorija rešenja se meri. Zadatak dozvoljava do 2.000 čvorova.",
      verdictTitle: "Izabrano: rotacije",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { random: "nasumičan oblik", full: "uravnoteženo", left: "lanac ulevo", right: "lanac udesno" }, others = { node_list: "spisak", stack: "stek", join_rings: "krugovi" };
        const row = (s, n = 2000) => Object.keys(kinds).map((l) => `${kinds[l]} ${t(at(l, n)[s])} prema ${t(at(l, n).rotations)}`).join(", ");
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(others).filter((k) => r[k] < r.rotations * 0.9).map((k) => `${others[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.rotations)}`)));
        const worst = Math.max(...Object.keys(kinds).map((l) => at(l, 2000).rotations));
        return `<p>Sva četiri rešenja su O(n), a rotacije jedine rade sa <b>stalnom memorijom</b>, za svaki oblik stabla. Stek je na nekim oblicima brži, ali razlika je nekoliko mikrosekundi i za najveće stablo, pa odlučuje memorija. Najsporiji od četiri merena oblika sa 2.000 čvorova traje ${t(worst)}.</p>
        <ul><li><b>Zašto ne stek:</b> isti redosled i isto povezivanje, ali uz niz koji raste do visine stabla. Za 2.000 čvorova, stek prema rotacijama: ${row("stack")}.</li>
        <li><b>Zašto ne spajanje krugova:</b> svako spajanje prepisuje i krajeve koji će na sledećem nivou opet biti prepisani. Za 2.000 čvorova: ${row("join_rings")}. Uz to mu treba rekurzija duboka koliko i stablo.</li>
        <li><b>Zašto ne spisak:</b> svakom čvoru prilazi dvaput i pravi niz od n veza. Za 2.000 čvorova: ${row("node_list")}.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini i obliku"}.</li></ul>`;
      },
      article: [
        ["Gde čeka ono što još nije obiđeno", `
          <table><thead><tr><th>rešenje</th><th>put nazad ka većim čvorovima</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>spisak</td><td>ne treba: ceo redosled je u nizu</td><td>n veza, i rekurzija</td></tr>
          <tr><td>stek</td><td>na steku</td><td>do jedne veze po nivou</td></tr>
          <tr><td>spajanje krugova</td><td>u otvorenim pozivima</td><td>jedan poziv po nivou</td></tr>
          <tr><td>rotacije</td><td>u samom stablu, kao desne veze</td><td>ništa</td></tr></tbody></table>`],
        ["Zašto stek ume da bude brži", `
          <p>Stek svakom čvoru prilazi radi skidanja sa vrha i radi upisa veza. Izabrano rešenje uz to za skoro svaki čvor napravi i jednu rotaciju, a ona menja tri veze. Zato u merenju stek dobija na nasumičnim i uravnoteženim stablima od 2.000 čvorova. Kod lanca udesno rotacija nema, a kod lanca ulevo i stek naraste do 2.000 veza, i vremena su tamo blizu. Ko sigurno zna da stablo nije duboko i da mu je važno samo vreme, može mirno da uzme stek.</p>`],
        ["Kada je oblik stabla važan", `
          <p>Lanac udesno je već uređen: rotacija nema nijedna, i ostaje samo povezivanje. Kod lanca ulevo ih je n − 1, najviše moguće, i sve se dese pre prvog odlaska u listu. Stek tada drži sve čvorove, a rekurzivna rešenja imaju otvoreno n poziva. Za 2.000 čvorova to još staje u stack programa, a za milion ne bi.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Dubina nije poznata ili memorije nema:</b> rotacije.</li>
          <li><b>Kod treba da bude odmah jasan drugome:</b> stek ili spisak. Prvi je poznat obilazak uz dve promenljive, a u drugom ništa ne može da se izgubi.</li>
          <li><b>Delovi stabla se obrađuju odvojeno,</b> na primer uporedo: spajanje krugova, jer je svaki međurezultat ceo. U Rustu bi za više niti umesto ${code("Rc")} bio potreban ${code("Arc")}.</li>
          <li><b>Treba samo pročitati vrednosti redom:</b> nijedno. Obilazak daje isto, a stablo ostaje celo.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzivan obilazak sa promenljivom ${code("last")}.</b> Isto što i stek, samo što čvorove koji čekaju drže otvoreni pozivi.</li>
          <li><b>${concept("morisov-obilazak", "Morisov obilazak")}.</b> I on je bez dodatne memorije. Nit od prethodnika ka čvoru je baš veza ${code("right")} iz tražene liste, pa ne mora ni da se briše. Ali za svaki čvor sa levim detetom mora da se prošeta do prethodnika, i to dvaput. Rotacije tu šetnju nemaju. Nije meren ovde.</li>
          <li><b>Nova lista od vrednosti.</b> Zadatak traži iste čvorove.</li></ul>`],
      ],
    },
  });
})();
