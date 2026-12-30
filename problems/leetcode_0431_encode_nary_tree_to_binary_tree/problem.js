// Encode N-ary Tree to Binary Tree: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, nary, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const list = (vals) => (vals.length < 2 ? vals.join("") : `${vals.slice(0, -1).join(", ")} i ${vals.at(-1)}`);

  // ---------- račun ----------
  const MAX_NODES = 8, MAX_LEVELS = 5, MAX_VAL = 9999, HELPER = 100;
  const preorder = (n) => (n ? [n, ...n.children.flatMap(preorder)] : []);
  const binaryOrder = (b) => (b ? [b, ...binaryOrder(b.left), ...binaryOrder(b.right)] : []);
  const show = (root) => `[${nary.format(root)}]`;
  const ids = (l) => l.map((n) => n.id);
  /** Levo prvo dete, desno sledeći brat. */
  function toBinary(n, later = []) {
    return n ? { id: n.id, val: n.val, left: toBinary(n.children[0], n.children.slice(1)), right: toBinary(later[0], later.slice(1)) } : null;
  }
  /** Obrnuto, samo iz veza binarnog stabla. */
  function fromBinary(b) {
    if (!b) return null;
    const children = [];
    for (let c = b.left; c; c = c.right) children.push(fromBinary(c));
    return { id: b.id, val: b.val, children };
  }
  /** Deca kao listovi: pomoćni čvorovi imaju id od HELPER naviše i vrednost 0. */
  function toBalanced(root) {
    let next = HELPER;
    const join = (l) => {
      if (!l.length) return null;
      if (l.length === 1) return { id: l[0].id, val: l[0].val, left: join(l[0].children), right: null };
      const id = next++, half = Math.floor(l.length / 2);
      return { id, val: 0, covers: l, left: join(l.slice(0, half)), right: join(l.slice(half)) };
    };
    return join(root ? [root] : []);
  }
  const fromBalanced = (b) => (!b ? [] : b.right ? [...fromBalanced(b.left), ...fromBalanced(b.right)] : [{ id: b.id, val: b.val, children: fromBalanced(b.left) }]);
  /** Trojke iz popisa: vrednost, ima li dece, ima li sledećeg brata. */
  const triples = (b) => binaryOrder(b).map((x) => ({ id: x.id, val: x.val, child: !!x.left, next: !!x.right }));
  const signs = (x) => `${x.child ? "↓" : ""}${x.next ? "→" : ""}` || "–";
  const inWords = (x) => (x.child && x.next ? "ima dece i ima sledećeg brata" : x.child ? "ima dece, a posle njega nema braće" : x.next ? "nema dece, a ima sledećeg brata" : "nema ni dece ni sledećeg brata");

  // ---------- crtanje ----------
  const SIZE = 30, H = 476, TOP = 46, DEEP = 265;
  const depth = (b) => (b ? 1 + Math.max(depth(b.left), depth(b.right)) : 0);
  const fall = (levels, most) => Math.min(most, DEEP / Math.max(1, levels - 1));
  const leftSpot = (root) => ({ x: 175, y: TOP, width: 290, dx: 44, dy: fall(nary.levels(root).length, 84) });
  const rightSpot = (b) => ({ x: 555, y: TOP, width: 370, dx: 44, dy: fall(depth(b), 62) });
  const paint = (l, state, base = {}) => { const out = { ...base }; for (const i of l) out[i] = state; return out; };
  /** Red polja sleva; mesta zavise samo od `step`, pa se polja ne pomeraju dok red raste. */
  const strip = (key, y, label, items, none, step) => [mark.text(key + "_", 24, y - 10, label, { cls: "label", size: 14 }),
    ...items.map((o, i) => mark.cell(key + i, 24 + i * step, y, step - 4, 32, o.t, { size: String(o.t).length > 5 ? 12 : 15, state: o.state ?? "idle", sub: o.sub })),
    ...(items.length ? [] : [mark.text(key + "e", 24, y + 22, none, { cls: "label", size: 14 })])];
  /** Samo ono što je već napravljeno (`made`) i povezano sa roditeljem (`linked`). */
  const only = (marks, { made, linked }) => marks.filter((m) => { const id = Number(m.key.slice(2)); return m.type === "link" ? !linked || linked.includes(id) : !made || made.includes(id); });
  /** Početno stablo, ali samo sa dve vrste veza: ka prvom detetu i ka sledećem bratu. */
  function twoLinks(root, look, hot) {
    const spots = nary.place(root, { ...leftSpot(root), x: 555 }), r = SIZE / 2 + 1, links = [];
    const arrow = (a, b, key) => { const p = spots.get(a.id), q = spots.get(b.id), t = Math.atan2(q.y - p.y, q.x - p.x); links.push(mark.link(key, p.x + r * Math.cos(t), p.y + r * Math.sin(t), q.x - r * Math.cos(t), q.y - r * Math.sin(t), { arrow: true, state: hot?.includes(b.id) ? "active" : "idle" })); };
    for (const n of preorder(root)) n.children.forEach((c, i) => arrow(i ? n.children[i - 1] : n, c, `w${c.id}`));
    return [...links, ...preorder(root).map((n) => { const s = spots.get(n.id); return mark.cell(`bn${n.id}`, s.x - SIZE / 2, s.y - SIZE / 2, SIZE, SIZE, n.val, { round: true, size: String(n.val).length > 3 ? 12 : 16, state: look?.[n.id] ?? "idle" }); })];
  }
  /**
   * Kadar: L i R su { tree, title, look, made, linked }. L crta stablo sa proizvoljnim brojem dece, R binarno
   * (ili `two: true` za isto stablo sa dve veze). rows: najviše dva reda polja { label, items, none }.
   */
  function draw(f) {
    const { L, R } = f, out = [mark.text("tl", 175, 18, L.title ?? "početno stablo", { anchor: "middle", cls: "label", size: 14 }), mark.text("tr", 555, 18, R.title ?? "binarno stablo", { anchor: "middle", cls: "label", size: 14 })];
    const nothing = (key, x, side) => mark.text(key, x, 70, side.empty ?? "None", { anchor: "middle", size: 15 });
    if (L.tree && (!L.made || L.made.length)) out.push(...only(nary.marks(L.tree, { ...leftSpot(L.tree), size: SIZE, key: "a", look: (n) => ({ state: L.look?.[n.id] ?? "idle" }) }), L));
    else out.push(nothing("l0", 175, L));
    if (R.two) out.push(...twoLinks(R.tree, R.look, R.hot));
    else if (R.tree && (!R.made || R.made.length)) out.push(...only(tree.marks(R.tree, { ...rightSpot(R.tree), size: SIZE, key: "b", look: (n) => ({ state: R.look?.[n.id] ?? (n.id >= HELPER ? "ghost" : "idle"), edge: R.hot?.includes(n.id) ? "active" : "idle" }) }), R));
    else out.push(nothing("r0", 555, R));
    (f.rows ?? []).forEach((row, i) => out.push(...strip("mw"[i], [352, 434][i], row.label, row.items, row.none ?? "prazno", row.step ?? 62)));
    return out;
  }
  const cells = (l, now = () => false) => l.map((x) => ({ t: String(x.val), state: now(x) ? "active" : "compare" }));
  /** Spisak u jednom polju: ceo kad je kratak, inače prvi i poslednji. */
  const brief = (vals) => (vals.join(" ").length <= 9 ? vals.join(" ") : `${vals[0]}…${vals.at(-1)}`);
  const EMPTY = "još ništa", BACK = "stablo koje vraća decode";
  const finish = (back, b, o) => ({ ...o, L: { tree: back, title: BACK, look: paint(ids(preorder(back)), "found") }, R: { tree: b, look: paint(ids(binaryOrder(b)).filter((i) => i < HELPER), "seen") }, answer: show(back) });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko god dece, a samo dve veze", height: H,
    lead: "Čvor početnog stabla sme da ima koliko god dece, a čvor binarnog ima tačno dva mesta, levo i desno. Treba napisati <code>encode</code>, koja prvo pretvara u drugo, i <code>decode</code>, koja iz drugog vraća isto prvo. Oblik binarnog stabla nije propisan.",
    frames({ root }) {
      const f = [], all = preorder(root), b = toBinary(root), wide = all.reduce((a, n) => (n.children.length > (a?.children.length ?? -1) ? n : a), null);
      if (!root) { f.push({ L: { tree: null }, R: { tree: null, empty: "?" }, say: `Stablo sme da bude prazno. Tada ${code("encode")} dobija ${code("None")}.` }, { L: { tree: null, title: BACK }, R: { tree: null }, answer: show(null), say: `I binarno stablo je prazno, i iz njega se vraća prazno: ${code("[]")}. Nijedno drugo stablo ne daje ${code("None")}, pa zabune nema.` }); return f; }
      const k = wide.children.length;
      f.push({ L: { tree: root }, R: { tree: null, empty: "?" }, say: `Stablo ima ${nodes(all.length)}. ${k ? `Čvor ${wide.val} ima ${k} ${plural(k, "dete", "deteta", "dece")}${k > 2 ? ", a u binarnom čvoru ima mesta za samo dva" : ""}.` : "Koren nema dece."} Nijedan podatak ne sme da se izgubi: ni vrednost, ni ko je čije dete, ni redosled dece.` });
      if (k) f.push({ L: { tree: root, look: paint(ids(wide.children), "compare", { [wide.id]: "active" }) }, R: { two: true, tree: root, title: "isti čvorovi, druge veze", look: paint(ids(wide.children), "compare", { [wide.id]: "active" }), hot: ids(wide.children) }, say: `Roditelj ne mora da zna svu svoju decu. Dovoljno je da zna <b>prvo dete</b>, a da svako dete zna svog <b>sledećeg brata</b>. Od ${wide.val} se tako stiže redom do ${list(wide.children.map((c) => c.val))}.` });
      const order = ids(all);
      if (all.length > 1) f.push({ L: { tree: root }, R: { two: true, tree: root, title: "isti čvorovi, druge veze", look: paint(order, "seen") }, say: `Kad svaki čvor zadrži samo te dve veze, ni od jednog ne polaze više od dve. A dve veze po čvoru su baš ono što binarno stablo ima.` });
      f.push({ L: { tree: root }, R: { tree: b, title: "binarno: levo prvo dete, desno sledeći brat", look: paint(order, "active") }, say: all.length > 1 ? `Dogovor: <b>levo</b> je prvo dete, <b>desno</b> je sledeći brat. Čvorovi su isti, samo su drugačije nacrtani. Koren nema brata, pa mu je desno uvek prazno.` : "Jedan čvor bez dece i bez braće: binarno stablo je isti taj čvor." });
      const second = all.find((n) => n.children.length > 1);
      if (second) f.push({ L: { tree: root, look: paint(ids(second.children), "compare", { [second.id]: "active" }) }, R: { tree: b, title: "binarno: levo prvo dete, desno sledeći brat", look: paint(ids(second.children), "compare", { [second.id]: "active" }), hot: ids(second.children) }, say: `Povratak: deca čvora ${second.val} su njegovo levo dete, pa sve redom nadesno dok ima veze: ${list(second.children.map((c) => c.val))}. Desna veza <b>nije</b> dete, i to je ono što se najlakše pobrka.` });
      f.push(finish(fromBinary(b), b, { say: `Dobija se početno stablo, ${code(show(root))}. Prva tri rešenja prave baš ovaj oblik, a četvrto drugačiji, sa manjom dubinom kad je dece mnogo.` }));
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Struktura ${code("Codec")} ima dve funkcije. ${code("encode")} dobija stablo u kom čvor drži spisak dece, i vraća binarno stablo. ${code("decode")} dobija samo to binarno stablo i mora da napravi početno: isti oblik, iste vrednosti, isti redosled dece.</p>
        <p>Kako binarno stablo izgleda, zadatak ne propisuje. Proverava se samo ceo krug. U strukturi se između dva poziva ništa ne sme sačuvati, kao da funkcije rade na dva računara.</p>
        <p>Primer: ${code("[1,null,3,2,4,null,5,6]")} je koren 1 sa decom 3, 2 i 4, a trojka ima decu 5 i 6.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10<sup>4</sup>.</li>
        <li>Vrednosti su od 0 do 10<sup>4</sup> i smeju da se ponavljaju.</li>
        <li>Visina početnog stabla je najviše 1000. Visina binarnog nije ograničena, i to je važno: jedan čvor sme da ima 9.999 dece.</li></ul>`],
      ["Zašto se ništa ne gubi", `
        <p>Svaki čvor osim korena je ili prvo dete, ili nečiji sledeći brat, i to tačno jedno od ta dva. Zato na njega pokazuje tačno jedna veza, a njena strana kaže šta je. Broj čvorova ostaje isti.</p>
        <p>Obrnuto, kad se u binarnom stablu pođe levo pa stalno desno, dobiju se tačno deca, i tačno onim redom. Postupak se ponovi za svako dete, i početno stablo je tu.</p>`],
      ["Preslikavanje je jedan na jedan", `
        <p>Važi i više od toga: <b>svako</b> binarno stablo čiji koren nema desnu vezu nastaje od tačno jednog početnog. Dakle dva različita stabla nikad ne daju isto binarno, a nijedan takav oblik ne ostaje neiskorišćen.</p>
        <p>To se vidi i brojanjem. Stabala sa n čvorova u kojima je redosled dece važan ima koliko i binarnih stabala sa n − 1 čvorom: 1, 1, 2, 5, 14, 42, 132 za n od 1 do 7. To su ${concept("katalanovi-brojevi", "Katalanovi brojevi")}. Test u projektu za svako n do 7 prođe kroz sva binarna stabla i proveri da su odgovori različiti, i da se iz svakog vrati isto binarno.</p>`],
      ["U Rustu", `
        <p>LeetCode ovaj zadatak nema u Rustu. Čvor je ovde prevod njegovog: ${code("NaryNode { val, children: Vec<Rc<RefCell<NaryNode>>> }")}, a binarni je uobičajeni ${code("TreeNode")}. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>`],
      ["Zamke", `
        <ul><li><b>Prvo dete levo, drugo desno.</b> Radi dok niko nema više od dvoje dece, a kod trećeg nema gde.</li>
        <li><b>Desna veza korena.</b> Koren nema braće, pa je prazna. Ako nije, to binarno stablo nije nastalo od jednog stabla, nego od više njih.</li>
        <li><b>Prazno stablo</b> mora da ostane prazno, a ne čvor sa nulom.</li>
        <li><b>Mnogo dece je duboko binarno stablo.</b> Koren sa 9.999 dece ima visinu 2, a u binarnom obliku 10.000.</li></ul>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija po deci", file: "recursive", title: "Kroz decu petlja, u dubinu rekurzija", height: H, technique: ["Recursion", "Tree traversal"],
    time: "O(n)", space: "O(h)",
    lead: "Funkcija od jednog čvora pravi njegovu kopiju sa svom decom ispod. Decu uzima od poslednjeg ka prvom: kad dete nastane, brat koji ide posle njega već čeka.",
    pro: "Najkraće, i sem samih stabala troši samo otvorene pozive", con: "Dubina poziva prati visinu početnog stabla",
    why: [["Prednost", "Čvor se u oba smera napravi kao obična vrednost, i tek gotov ide u Rc."], ["Mana", "Stablo dublje od nekoliko hiljada nivoa prepuni stack."]],
    frames({ root }) {
      const f = [], b = toBinary(root), made = [], linked = [], open = [], src = "root.map(|root| Rc::new(RefCell::new(binary(&root))))", dst = "root.map(|root| Rc::new(RefCell::new(nary(&root.borrow()))))";
      const calls = () => [{ label: "otvoreni pozivi, od korena", items: cells(open, (x) => x === open.at(-1)) }];
      f.push({ L: { tree: root }, R: { tree: b, made: [], empty: root ? EMPTY : "None" }, rows: calls(), hl: [src], say: root ? `${code("encode")} poziva ${code("binary")} za koren. Ta funkcija vraća kopiju čvora zajedno sa svime ispod njega.` : `Korena nema, pa ${code("map")} ne radi ništa i vraća ${code("None")}.` });
      let told = 0;
      const look = (now) => ({ ...paint(made, "seen"), ...paint(ids(open), "compare"), ...now });
      const enc = (n) => {
        open.push(n); made.push(n.id);
        const now = look({ [n.id]: "active" }), last = n.children.at(-1);
        f.push({ L: { tree: root, look: now }, R: { tree: b, made: [...made], linked: [...linked], look: now }, rows: calls(), hl: ["let mut out = TreeNode::new(node.val);"], say: `Kopija čvora ${n.val}, još bez veza. ${last ? `Prvo ide poslednje dete, ${last.val}${n.children.length > 1 && !(told & 1) ? ((told |= 1), ", jer ono nema sledećeg brata, pa mu desna veza ostaje prazna") : ""}.` : "Dece nema, pa je gotov."}` });
        for (let i = n.children.length - 1; i >= 0; i--) {
          const c = n.children[i], after = n.children[i + 1];
          enc(c);
          open.pop();
          // Veza roditelja se pomera sa mlađeg brata na ovo dete; mlađi sada visi o njemu.
          if (after) linked.push(after.id);
          const first = i === 0;
          if (first) linked.push(c.id);
          const at = look({ [n.id]: "active", [c.id]: "found", ...(after ? { [after.id]: "found" } : {}) });
          f.push({ L: { tree: root, look: at }, R: { tree: b, made: [...made], linked: [...linked], look: at, hot: [...(after ? [after.id] : []), ...(first ? [c.id] : [])] }, rows: calls(), hl: ["child.right = out.left.take();", "out.left = Some(Rc::new(RefCell::new(child)));"],
            say: `${c.val} je gotov. ${after ? `Desno dobija ${after.val}, koji je do sada stajao kao prvo dete` : "Mlađeg brata nema, pa je desno prazno"}, a ${c.val} postaje levo od ${n.val}${first ? ", i to ostaje: pravo prvo dete" : `, dok ne stigne ${n.children[i - 1].val}`}.` });
        }
      };
      if (root) {
        enc(root); open.pop();
        const back = [], tied = [], up = {};
        for (const n of preorder(root)) for (const c of n.children) up[c.id] = n;
        const seen = () => paint(back, "seen");
        f.push({ L: { tree: root, made: [], title: BACK, empty: EMPTY }, R: { tree: b, look: paint(ids(binaryOrder(b)), "seen") }, rows: calls(), hl: [dst], say: `Binarno stablo je gotovo. ${code("decode")} od njega vidi samo veze levo i desno.` });
        const dec = (x) => {
          open.push(x); back.push(x.id);
          const p = up[x.id], brother = p && b && binaryOrder(b).find((y) => y.right?.id === x.id);
          f.push({ L: { tree: root, made: [...back], linked: [...tied], title: BACK, look: { ...seen(), ...paint(ids(open), "compare"), [x.id]: "active" } }, R: { tree: b, look: { ...paint(ids(open), "compare"), [x.id]: "active" }, hot: p ? [x.id] : [] }, rows: calls(), hl: p ? ["while let Some(child) = next {", brother ? "next = child.right.clone();" : "let mut next = node.left.clone();"] : ["let mut out = NaryNode::new(node.val);"],
            say: !p ? `Koren ${x.val}. Njegova deca su levo, pa sve nadesno.` : brother ? `Desno od ${brother.val} je ${x.val}: sledeće dete istog roditelja, ${p.val}.` : `Levo od ${p.val} je ${x.val}: njegovo prvo dete.${!(told & 2) ? ((told |= 2), " Pre brata se rekurzivno rešava sve što je ispod njega.") : ""}` });
          for (let c = x.left; c; c = c.right) { dec(c); open.pop(); tied.push(c.id); }
        };
        dec(b); open.pop();
      }
      f.push(finish(fromBinary(b), b, { rows: calls(), hl: [dst], say: root ? `Svi pozivi su se vratili: ${code(show(root))}. Kroz braću je išla petlja, pa je najviše otvorenih poziva bilo koliko početno stablo ima nivoa, ${nary.levels(root).length}.` : `Isto važi i u drugom smeru: iz praznog se vraća prazno, ${code("[]")}.` }));
      if (!root) f.at(-1).R.title = "binarno stablo, prazno";
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Kopija čvora je: ista vrednost, levo kopija prvog deteta, desno ništa. Desnu vezu ne popunjava sam čvor, nego njegov <b>roditelj</b>, jer samo on zna ko je sledeći brat.</p>`],
      ["Zašto od poslednjeg deteta", `
        <p>Dete u desnu vezu upisuje brata posle sebe, dakle taj brat mora da postoji. Kad se ide otpozadi, on je upravo napravljen i stoji u ${code("out.left")}. Ta veza je usput „prvo dete do sada“: svako novo dete je preuzme kao svoje desno, pa sedne na njeno mesto. Isto se jednostruko povezana lista gradi od kraja.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: ${code("binary(x)")} vraća binarni oblik celog podstabla čvora x, sa praznom desnom vezom. Za list je tačno. Inače po istoj tvrdnji svako dete daje svoj deo, a petlja ih samo poveže redom. Pri povratku ${code("nary")} ide levo, pa desno dok ima veza, i dobija istu decu istim redom.</p>`],
      ["Kroz braću petlja, a ne rekurzija", `
        <p>Kraće bi bilo da funkcija pozove samu sebe i za levo i za desno, jer je i binarno stablo tako definisano. Ali tada se dubina meri po <b>binarnom</b> stablu, i koren sa 9.999 dece otvori 10.000 poziva. Sa petljom dubina prati početno stablo, a ono ima najviše 1000 nivoa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki čvor je jednom dete svog roditelja. <b>Memorija, O(h)</b> za otvorene pozive, uz samo novo stablo.</p>
        <p>Koliko se sme dublje, izmereno je na lancu, u niti sa 2 MB stack-a, koliko Rust daje novoj niti. U izdanju ${code("--release")} oba smera zajedno izdrže oko 10.000 nivoa, a bez optimizacija nešto preko 6.000.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("child.right = out.left.take()")} premešta vezu bez brojanja vlasnika. Vidi ${concept("take", "take")}.</li>
        <li>${code("binary")} vraća ${code("TreeNode")}, a ne ${code("Rc")}. Zato roditelj sme da mu upiše desnu vezu bez ${code("borrow_mut")}.</li>
        <li>${code("let child = child.borrow()")} zaklanja ime: ${code("Rc")} i dalje živi, ali se ispod koristi samo njegov sadržaj. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  // ---------- 2. nivo po nivo ----------
  const byLevel = {
    id: "red", tab: "2. Red", name: "Nivo po nivo, sa redom", file: "levels", title: "U redu čekaju parovi: čvor i njegova kopija", height: H, technique: ["Level-order traversal"],
    time: "O(n)", space: "O(n)",
    lead: "Kopija čvora nastaje čim se on prvi put vidi, a veze dobija kasnije, kad izađe iz reda. Zato uz svaki čvor u redu stoji i njegova kopija.",
    pro: "Dubina stabla ne može da prepuni stack", con: "Svaki čvor prođe kroz red, i kopija se menja posle nastanka",
    why: [["Prednost", "Obična petlja, ista u oba smera."], ["Mana", "Ceo nivo čeka u redu, a uz svaki čvor idu dve veze sa brojanjem vlasnika."]],
    frames({ root }) {
      const f = [], b = toBinary(root), all = preorder(root);
      const rows = (q) => [{ label: "red: čvorovi čija deca još čekaju, prvi je levo", items: cells(q) }];
      const byId = new Map(binaryOrder(b).map((x) => [x.id, x]));
      if (!root) f.push({ L: { tree: null }, R: { tree: null }, rows: rows([]), hl: ["let copy = Rc::new(RefCell::new(TreeNode::new(root.borrow().val)));"], say: `Korena nema, pa upitnik u prvom redu odmah vraća ${code("None")}. Do reda se i ne stiže.` });
      const run = (forward) => {
        const made = [root.id], linked = [], done = [];
        let q = [root], told = 0;
        const view = (now, hot) => {
          const look = { ...paint(made, "seen"), ...paint(ids(q), "compare"), ...now };
          return forward ? { L: { tree: root, look }, R: { tree: b, made: [...made], linked: [...linked], look, hot } } : { L: { tree: root, title: BACK, made: [...made], linked: [...linked], look }, R: { tree: b, look, hot } };
        };
        f.push({ ...view({ [root.id]: "active" }), rows: rows(q), hl: [forward ? "let copy = Rc::new(RefCell::new(TreeNode::new(root.borrow().val)));" : "let copy = Rc::new(RefCell::new(NaryNode::new(root.borrow().val)));"], say: forward ? `Kopija korena ${root.val} postoji, ali još nema veze. U red ide par: čvor i njegova kopija.` : `Isti postupak u drugom smeru: nov koren ${root.val}, i u redu par.` });
        while (q.length) {
          const n = q.shift(), kids = n.children;
          q = [...q, ...(forward ? [...kids].reverse() : kids)];
          made.push(...ids(kids)); linked.push(...ids(kids)); done.push(n.id);
          const why = !kids.length ? "" : forward ? (told++ ? "" : " Lanac se veže od poslednjeg ka prvom, da bi sledeći brat već postojao. Zato i u red ulaze tim redom; na rezultat to ne utiče.") : told++ ? "" : " U binarnom stablu: levo, pa nadesno dok ima veze.";
          f.push({ ...view({ [n.id]: "found", ...paint(ids(kids), "active") }, ids(kids)), rows: rows(q),
            hl: forward ? (kids.length ? ["made.right = next;", "twin.borrow_mut().left = next;"] : ["twin.borrow_mut().left = next;"]) : kids.length ? ["children.push(Rc::clone(&made));", "twin.borrow_mut().children = children;"] : ["let mut next = node.borrow().left.clone();"],
            say: `Iz reda izlazi ${n.val}. ${kids.length ? `${kids.length === 1 ? "Pravi se njegovo jedino dete" : "Prave se njegova deca"}, ${list(kids.map((c) => c.val))}, i odmah ${kids.length === 1 ? "se povezuje" : "se povezuju"}.` : forward ? "Dece nema, pa leva veza ostaje prazna." : `Levo ${byId.get(n.id).left ? "" : "nema ničega"}, dakle nema dece.`}${why}` });
        }
      };
      if (root) { run(true); run(false); }
      f.push(finish(fromBinary(b), b, { rows: rows([]), hl: ["let copy = Rc::new(RefCell::new(NaryNode::new(root.borrow().val)));"], say: root ? `Red je prazan i sve je povezano: ${code(show(root))}. Kroz red je u svakom smeru prošlo svih ${all.length}.` : `Ni ${code("decode")} nema šta da radi: ${code("[]")}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("obilazak-po-nivoima", "obilazak po nivoima")} koji usput gradi drugo stablo. U redu nije samo čvor, nego par: čvor koji se čita i kopija koja se dopunjava. Bez para bi za svaki čvor trebalo tražiti gde mu je kopija.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: za svaki par u redu kopija već ima vrednost i, kod binarnog, vezu ka bratu, a nema još decu. Kad par izađe, deca dobiju kopije, povežu se, i sama uđu u red. Svaki čvor uđe tačno jednom, pa na kraju nijedna kopija ne ostane nedovršena.</p>`],
      ["Redosled u redu nije važan", `
        <p>Umesto reda može i stek: čvorovi bi se obrađivali drugim redom, a veze bi bile iste, jer svaki par nosi sve što mu treba. Razlika je samo u tome koliko ih čeka odjednom: red drži ceo nivo, a stek decu čvorova sa trenutnog puta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(n)</b> u najgorem slučaju: kad su svi čvorovi deca korena, svi su odjednom u redu, a svako mesto drži dve veze.</p>`],
      ["Zamke", `
        <ul><li><b>Veza napravljena, a kopija nije u redu.</b> Tada čvor postoji, ali ostane bez dece.</li>
        <li><b>Dva ${code("borrow")} odjednom.</b> ${code("child.borrow().right.clone()")} mora da se završi pre nego što ${code("child")} pređe u red. Naredba se završava tačkom i zarezom, a sa njom i pozajmljivanje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let root = root?;")} rešava prazno stablo u jednom redu. Vidi ${concept("operator-upitnik", "operator ?")}.</li>
        <li>${code("Rc::clone(&made)")} pravi drugu vezu ka istom čvoru: jedna ide u red, a druga u stablo.</li>
        <li>Desna veza se upisuje dok je ${code("made")} još obična vrednost, a leva tek kasnije, kroz ${concept("borrow-i-borrow-mut", "borrow_mut")}.</li></ul>`],
    ],
  };

  // ---------- 3. od kraja ----------
  const fromEnd = {
    id: "od-kraja", tab: "3. Od kraja popisa", name: "Popis, pa od kraja", file: "from_the_end", best: true, title: "Čvor nastaje kad su mu obe veze gotove", height: H, technique: ["Tree traversal", "Bottom-up tree recursion"],
    time: "O(n)", space: "O(n)",
    lead: "Prvo se čvorovi popišu redom „čvor, pa sve ispod njega“, a uz svaki stoji ima li dece i ima li sledećeg brata. Zatim se popis čita otpozadi: ono na šta čvor treba da pokaže tada već leži na vrhu steka.",
    pro: "Bez rekurzije, i nijedan čvor se ne menja posle nastanka", con: "Popis i dva steka zauzimaju memoriju pored samih stabala",
    why: [["Zašto ovo", "Ne zavisi od dubine, a na velikim i dubokim stablima je među najbržima."], ["Kada ne", "Za sasvim mala stabla: rekurzija je kraća i brža."]],
    frames({ root }) {
      const f = [], b = toBinary(root), plan = triples(b), byId = new Map(binaryOrder(b).map((x) => [x.id, x]));
      const items = (upTo, at, done = () => false) => plan.slice(0, upTo).map((x, i) => ({ t: String(x.val), sub: signs(x), state: i === at ? "active" : done(i) ? "seen" : "idle" }));
      const listed = "popis: vrednost; ispod: ↓ ima dece, → ima sledećeg brata", waiting = "stek: čvorovi koji čekaju, vrh je desno", ready = "gotovi delovi koje niko nije uzeo, vrh je desno";
      const rows = (l, label, s, none) => [{ label: listed, items: l, step: 80, none: "prazan" }, { label, items: cells(s, (x) => x === s.at(-1)), none, step: 80 }];
      let stack = root ? [root] : [];
      f.push({ L: { tree: root }, R: { tree: b, made: [], empty: root ? EMPTY : "None" }, rows: rows([], waiting, stack), hl: ["stack.extend(root.map(|root| (root, false)));"], say: root ? "Prvo popis. Na steku je koren, uz napomenu da nema sledećeg brata." : "Stablo je prazno, pa su prazni i stek i popis." });
      const seen = [];
      plan.forEach((x, i) => {
        const n = stack.pop();
        stack = [...stack, ...[...n.children].reverse()];
        f.push({ L: { tree: root, look: { ...paint(seen, "seen"), ...paint(ids(stack), "compare"), [n.id]: "active" } }, R: { tree: b, made: [], empty: EMPTY }, rows: rows(items(i + 1, i, () => true), waiting, stack), hl: ["list.push((node.val, !node.children.is_empty(), has_next));", ...(n.children.length ? ["stack.push((Rc::clone(child), has_next));"] : [])],
          say: `${n.val} ${inWords(x)}.${i === 0 && n.children.length > 1 ? " Deca idu na stek obrnuto, pa prvo izlazi prvo." : ""}` });
        seen.push(n.id);
      });
      const build = (forward) => {
        const made = [], linked = [];
        let done = [], told = 0;
        for (let i = plan.length - 1; i >= 0; i--) {
          const x = plan[i], n = forward ? byId.get(x.id) : null, hot = [];
          let say;
          if (forward) {
            const left = x.child ? done.at(-1) : null, right = x.next ? done.at(x.child ? -2 : -1) : null;
            done = [...done.slice(0, done.length - (x.child ? 1 : 0) - (x.next ? 1 : 0)), n];
            for (const c of [left, right]) if (c) { linked.push(c.id); hot.push(c.id); }
            say = `${i === plan.length - 1 ? "Sada popis unazad. " : ""}${x.val}: ${left && right ? `sa vrha uzima ${left.val} kao levo, pa ${right.val} kao desno` : left ? `ima samo decu, pa sa vrha uzima ${left.val} kao levo` : right ? `ima samo brata, pa sa vrha uzima ${right.val} kao desno` : "ne treba mu ništa, i odmah je gotov"}.${left && right && !told++ ? " Deca su u popisu bliže čvoru nego brat, pa su otpozadi stigla kasnije i leže iznad njega." : ""}`;
          } else {
            // Deo je spisak braće; na crtežu ga predstavlja onaj koji je poslednji stigao.
            const children = x.child ? done.at(-1).all : [], rest = x.child ? done.slice(0, -1) : done, me = { id: x.id, val: x.val };
            const siblings = x.next ? [me, ...rest.at(-1).all] : [me];
            done = [...(x.next ? rest.slice(0, -1) : rest), { all: siblings, val: brief(siblings.map((s) => s.val)) }];
            for (const c of children) { linked.push(c.id); hot.push(c.id); }
            say = `${i === plan.length - 1 ? `${code("decode")} prvo popiše binarno stablo. Popis je <b>isti</b>: „ima li levo“ je „ima li dece“, a „ima li desno“ je „ima li brata“. Opet se ide otpozadi, ali su delovi sada spiskovi braće. ` : ""}${x.val}: ${children.length ? `ceo spisak sa vrha, ${list(children.map((c) => c.val))}, ${children.length === 1 ? "postaje njegovo jedino dete" : "postaju njegova deca"}` : "nema dece"}${x.next ? "; staje u spisak svoje braće" : i ? "; poslednji je među braćom, pa počinje nov spisak" : ""}.`;
          }
          made.push(x.id);
          const look = { ...paint(made, "seen"), ...paint(hot, "found"), [x.id]: "active" };
          f.push({ ...(forward ? { L: { tree: root, look: { [x.id]: "active" } }, R: { tree: b, made: [...made], linked: [...linked], look, hot } } : { L: { tree: root, title: BACK, made: [...made], linked: [...linked], look }, R: { tree: b, look: { [x.id]: "active" } } }),
            rows: rows(items(plan.length, i, (j) => j > i), ready, done),
            hl: forward ? ["let left = if has_child { done.pop() } else { None };", "let right = if has_next { done.pop() } else { None };", "done.push(Rc::new(RefCell::new(TreeNode { val, left, right })));"] : [...(x.child ? ["children = done.pop()?;"] : []), "let node = Rc::new(RefCell::new(NaryNode { val, children }));", x.next ? "Some(siblings) if has_next => siblings.push(node)," : "done.push(siblings);"], say });
        }
      };
      if (root) { build(true); build(false); }
      f.push(finish(fromBinary(b), b, { rows: rows(items(plan.length, -1, () => true), ready, [], "prazno"), hl: ["done.pop()?.pop()"], say: root ? `Ostao je jedan spisak sa jednim članom, i to je koren: ${code(show(root))}.` : `Na steku nema nijednog dela, pa ${code("done.pop()?")} vraća ${code("None")}: ${code("[]")}.` }));
      if (!root) f.at(-1).R.title = "binarno stablo, prazno";
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju kopija nastaje pre svojih veza, pa se posle menja. Ovde je obrnuto: čvor se pravi tek kad postoji sve na šta pokazuje. Za to treba ići od dna, a to se dobija kad se redosled „čvor, pa sve ispod njega“ pročita otpozadi. Vidi ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}.</p>`],
      ["Zašto su veze na vrhu steka", `
        <p>U popisu iza čvora stoji: ceo deo njegove dece, pa ceo deo njegove dalje braće. Otpozadi se zato prvo sastave braća, pa deca, pa dođe sam čvor. Na steku su tada deca na vrhu, a brat odmah ispod. Čvor uzme ono što mu dva podatka iz popisa kažu da ima, i sam ostane kao jedan gotov deo.</p>
        <p>Na kraju ostane samo koren, jer je svaki drugi čvor nečije dete ili nečiji brat, pa ga je neko uzeo.</p>`],
      ["Isti popis u oba smera", `
        <p>Binarno stablo se popiše redom „čvor, levo, desno“. Levo su deca, a desno dalja braća, pa izađe isti niz trojki kao iz početnog stabla. To je i dokaz da se ništa ne gubi: oba stabla su samo dva crteža istog popisa.</p>
        <p>Taj popis, sa po dva bita uz vrednost, u zadatku ${problem("0428", "serialize_deserialize_nary_tree", "dete-i-brat", "428")} je cela poruka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza, i u svakom stalan broj koraka po čvoru. <b>Memorija, O(n)</b> za popis i stekove, i oslobađa se pre povratka.</p>
        <p>Test prolazi i lanac od 300.000 čvorova, tristo puta dublji od dozvoljenog.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled dva skidanja.</b> Prvo levo, pa desno. Obrnuto daje stablo iste veličine, u kom su deca i braća zamenila mesta.</li>
        <li><b>Spisak braće je obrnut.</b> Najmlađi je stigao prvi, pa ${code("decode")} spisak okrene kad ga preda roditelju.</li>
        <li><b>Binarno stablo sa desnom vezom u korenu</b> nije nastalo od jednog stabla. Kod to ne prijavljuje, nego vrati samo prvo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("TreeNode { val, left, right }")} se pravi odjednom, pa pri gradnji nema nijednog ${code("borrow_mut")}, i nijedan čvor ne dobija drugog vlasnika.</li>
        <li>${code("Vec::with_capacity(64)")} odmah uzima mesto. Bez toga bi i kod malih stabala tri niza rasla od nule, a to se u probi videlo na 10 čvorova. Vidi ${concept("with-capacity", "with_capacity")}.</li>
        <li>${code("Some(siblings) if has_next")} spaja dva pitanja u jednu granu: ima li spiska, i pripada li mu ovaj čvor. Vidi ${concept("match-sa-uslovom", "match guards")}.</li></ul>`],
    ],
  };

  // ---------- 4. uravnoteženo ----------
  const balanced = {
    id: "uravnotezeno", tab: "4. Uravnotežena deca", name: "Uravnotežena deca", file: "balanced", title: "Deca kao listovi, a između njih pomoćni čvorovi", height: H, technique: ["Divide and conquer", "Recursion"],
    time: "O(n)", space: "O(n)",
    lead: "Braća se dele na dve polovine, pa svaka opet na dve, dok ne ostane po jedno. Podele su pomoćni čvorovi. Raspoznaju se po obliku: pomoćni uvek ima desnu vezu, a pravi je nikad nema.",
    pro: "Čvor sa k dece dodaje dubinu oko log₂ k, a ne k", con: "Do dva puta više čvorova u binarnom stablu",
    why: [["Prednost", "Do svakog deteta se stiže u nekoliko koraka, a ni oslobađanje nije duboko."], ["Mana", "Pomoćni čvorovi troše memoriju i vreme."]],
    frames({ root }) {
      const f = [], b = toBalanced(root), order = binaryOrder(b), total = order.length, extra = order.filter((x) => x.id >= HELPER).length;
      const start = "join(&Vec::from_iter(root))", under = (x) => ids(binaryOrder(x)).filter((i) => i < HELPER);
      f.push({ L: { tree: root }, R: { tree: b, made: [], empty: root ? EMPTY : "None" }, rows: [{ label: "braća u ovom pozivu", items: root ? cells([root]) : [] }], hl: [start], say: root ? `${code("join")} dobija spisak braće i vraća stablo čiji su listovi baš ta braća. Na početku je na spisku samo koren.` : `Spisak braće je prazan, pa ${code("join")} vraća ${code("None")}.` });
      const made = [], up = new Map();
      let told = 0;
      for (const x of order) for (const c of [x.left, x.right]) if (c) up.set(c.id, x);
      const near = (made) => paint(made.filter((i) => i < HELPER), "seen");
      for (const x of order) {
        made.push(x.id);
        const node = x.id < HELPER ? preorder(root).find((n) => n.id === x.id) : null, k = node?.children.length ?? 0, braca = x.covers ?? [node], half = Math.floor(braca.length / 2);
        const say = node ? `Na spisku je samo ${x.val}, pa je to pravi čvor. Desno ostaje prazno, a levo ide ${k ? `stablo od njegove dece, ${list(node.children.map((c) => c.val))}` : "ništa, jer dece nema"}.`
          : `${braca.length} braće: pomoćni čvor, levo ${list(braca.slice(0, half).map((c) => c.val))}, desno ${list(braca.slice(half).map((c) => c.val))}.${told++ ? "" : " Njegova vrednost je 0 i ne znači ništa; ne raspoznaje se po njoj, jer i pravi čvor sme da ima vrednost 0."}`;
        f.push({ L: { tree: root, look: paint(ids(braca), node ? "active" : "compare", near(made)) }, R: { tree: b, made: [...made], linked: [...made], look: { ...near(made), [x.id]: "active" }, hot: [x.id] }, rows: [{ label: "braća u ovom pozivu", items: cells(braca, () => !!node) }], hl: node ? ["out.left = join(&only.children);"] : ["out.left = join(first);", "out.right = join(second);"], say });
      }
      if (root) {
        const back = [], tied = [], parentOf = {};
        for (const n of preorder(root)) for (const c of n.children) parentOf[c.id] = n;
        f.push({ L: { tree: root, title: BACK, made: [], empty: EMPTY }, R: { tree: b, look: paint(under(b), "seen") }, rows: [{ label: "čija deca se sada skupljaju", items: [] }], hl: ["split(&root, &mut top);"], say: `Binarno stablo ima ${nodes(total)}, od toga ${extra} ${plural(extra, "pomoćni", "pomoćna", "pomoćnih")}. ${code("split")} ide kroz njega i u spisak dopisuje samo prave.` });
        let first = true;
        for (const x of order) {
          const p = parentOf[x.id < HELPER ? x.id : x.covers[0].id], helper = x.id >= HELPER;
          if (!helper) { back.push(x.id); tied.push(x.id); }
          f.push({ L: { tree: root, title: BACK, made: [...back], linked: [...tied], look: { ...paint(back, "seen"), ...(p ? { [p.id]: "compare" } : {}), ...(helper ? {} : { [x.id]: "active" }) } }, R: { tree: b, look: { ...paint(back, "seen"), ...(p ? { [p.id]: "compare" } : {}), [x.id]: "active" }, hot: [x.id] }, rows: [{ label: "čija deca se sada skupljaju", items: p ? cells([p]) : [], none: "ničija: ovo je koren" }], hl: helper ? ["if at.right.is_some() {"] : ["split(&at.left, &mut node.children);", "out.push(Rc::new(RefCell::new(node)));"],
            say: helper ? `Ima desnu vezu, dakle pomoćni.${first ? ((first = false), ` Obe polovine idu u isti spisak, pa ${p.val} i ne primeti da je ovde bila podela.`) : ` I njegove obe polovine idu u spisak čvora ${p.val}.`}` : `Desno je prazno, dakle pravi čvor, ${x.val}. ${p ? `Ide u spisak dece čvora ${p.val}, a` : "To je koren, a"} levo od njega počinju njegova deca.` });
        }
      }
      f.push(finish(fromBalanced(b)[0] ?? null, b, { rows: [{ label: "čija deca se sada skupljaju", items: [], none: "gotovo" }], hl: ["top.pop()"], say: root ? `Vraćeno je ${code(show(root))}. Binarno stablo ovde ima ${depth(b)} ${plural(depth(b), "nivo", "nivoa", "nivoa")}, a oblik „prvo dete, sledeći brat“ bi ih imao ${depth(toBinary(root))}.${depth(b) >= depth(toBinary(root)) ? " Za ovako malo dece dobitka nema, jer pomoćni čvorovi i sami dodaju nivoe." : ""}` : `Ni jedan čvor nije dopisan, pa je rezultat ${code("[]")}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>U obliku „prvo dete, sledeći brat“ se do k-tog deteta ide kroz svu braću pre njega. Umesto lanca, braća ovde stoje kao <b>listovi uravnoteženog stabla</b>: podeli spisak na pola, reši svaku polovinu, i spoji ih jednim pomoćnim čvorom. Vidi ${concept("podeli-pa-vladaj", "podeli pa vladaj")}.</p>`],
      ["Kako se pomoćni čvor prepoznaje", `
        <p>Vrednost ne može da posluži kao oznaka, jer je svaka od 0 do 10.000 dozvoljena, a zadatak ne kaže da sme da se upiše nešto van toga. Zato odlučuje oblik:</p>
        <ul><li><b>pravi čvor</b> ima levo svoju decu, a desno uvek prazno;</li>
        <li><b>pomoćni čvor</b> ima najmanje dva deteta ispod sebe, pa su mu obe polovine neprazne.</li></ul>
        <p>Dakle, ${code("right.is_some()")} je tačan odgovor na pitanje „da li je pomoćni“.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: ${code("split")} iz stabla koje je napravio ${code("join(braća)")} dopiše baš tu braću, istim redom. Za jedno dete je tačno: desno je prazno, pa se napravi čvor, a njegova deca su po istoj tvrdnji tačna. Za više njih se dopiše leva polovina, pa desna, a to je početni redosled.</p>`],
      ["Dubina i broj čvorova", `
        <p>Roditelj sa k dece dodaje najviše ⌈log₂ k⌉ pomoćnih nivoa. Koren sa 9.999 dece ima 16 nivoa umesto 10.000.</p>
        <p>Pomoćnih čvorova je za svakog roditelja jedan manje nego dece. U tom primeru ih je 9.998, pa binarno stablo ima 19.998 čvorova umesto 10.000. Više od dvostrukog ne može.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, jer je čvorova manje od 2n, a svaki se napravi i pročita jednom. <b>Memorija, O(n)</b> zbog pomoćnih čvorova. Otvorenih poziva je koliko binarno stablo ima nivoa.</p>
        <p>Dubina početnog stabla se ne smanjuje: lanac od 1000 čvorova je i ovde lanac.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match siblings")} sa oblicima ${code("[]")}, ${code("[only]")} i ${code("_")} pokriva prazan spisak, jedno dete i sve ostalo. Vidi ${concept("sabloni-isecaka", "Slice patterns")}.</li>
        <li>${code("split_at")} daje dva isečka istog niza, bez kopiranja.</li>
        <li>${code("&mut node.children")} se predaje kao mesto za upis, pa se spiskovi iz dve polovine ne spajaju, nego odmah nastaje jedan.</li></ul>`],
    ],
  };

  LC.start({
    number: 431, title: "Encode N-ary Tree to Binary Tree", difficulty: "Teško", url: "https://leetcode.com/problems/encode-n-ary-tree-to-binary-tree/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "stablo",
      summary: "Stablo sa proizvoljnim brojem dece pretvori u binarno, i iz binarnog vrati isto stablo.",
      topics: ["Binary tree", "N-ary tree", "Recursion"],
      techniques: ["Bottom-up tree recursion", "Divide and conquer", "Level-order traversal", "Recursion", "Tree traversal"],
      structures: ["Binary tree", "N-ary tree", "Stack", "VecDeque"],
      rust: ["? operator", "borrow and borrow_mut", "clone", "extend", "impl and methods", "last_mut", "match guards", "mem::take", "push and pop", "Rc and RefCell", "rev", "Slice patterns", "split_at", "swap and reverse", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 46 }],
      presets: [
        { label: "Četvoro dece", values: { t: "1, null, 3, 2, 4, 8, null, 5, 6, null, null, 7" } },
        { label: "LeetCode 1", values: { t: "1, null, 3, 2, 4, null, 5, 6" } },
        { label: "Prazno stablo", values: { t: "" } },
        { label: "Jedan čvor", values: { t: "0" } },
        { label: "Lanac", values: { t: "1, null, 2, null, 3, null, 4, null, 5" } },
        { label: "Jedan sa mnogo dece", values: { t: "9, null, 1, 2, 3, 4, 5, 6, 7" } },
        { label: "Same nule", values: { t: "0, null, 0, 0, 0, null, 0, 0" } },
      ],
      parse(v) {
        let root;
        try { root = nary.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = preorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (nary.levels(root).length > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x.val < 0 || x.val > MAX_VAL)) throw new Error("stablo: za prikaz vrednosti treba da budu od 0 do 9999.");
        for (const x of all) x.val = x.val || 0; // -0 iz unosa je obična nula
        return { root };
      },
      random(rnd) {
        const n = Math.floor(rnd() * (MAX_NODES + 1)), span = [2, 10, MAX_VAL + 1][Math.floor(rnd() * 3)], all = [];
        for (let i = 0; i < n; i++) {
          const node = { val: Math.floor(rnd() * span), children: [], depth: 1 };
          if (i) { const free = all.filter((x) => x.depth < MAX_LEVELS), up = free[Math.floor(rnd() * free.length)]; node.depth = up.depth + 1; up.children.push(node); }
          all.push(node);
        }
        return { root: nary.parse(nary.format(all[0])) };
      },
      /** Nezavisno od scena: odgovor se pročita kao stablo i uporedi čvor po čvor. */
      valid({ root }, a) {
        const same = (x, y) => (!x || !y ? x === y : x.val === y.val && x.children.length === y.children.length && x.children.every((c, i) => same(c, y.children[i])));
        return same(root, nary.parse(a));
      },
    },
    scenes: [task, recursive, byLevel, fromEnd, balanced],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 10000],
      layouts: [["both", "oba koraka"], ["encode", "samo encode"], ["decode", "samo decode"], ["deep", "duboke grane"], ["wide", "sve pod korenom"]],
      benchNote: "Vreme je za jedno stablo. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugo stablo. U prva tri merenja je roditelj svakog čvora nasumičan raniji čvor. „Duboke grane“ su grane od 999 čvorova ispod korena, a „sve pod korenom“ je jedan čvor sa svom decom; oba mere <code>encode</code> i <code>decode</code> zajedno. Pravljenje ulaza i oslobađanje stabala se ne mere.",
      verdictTitle: "Izabrano: popis, pa od kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const names = { recursive: "rekurzija", levels: "red", balanced: "uravnotežena deca" }, kinds = { both: "oba koraka", encode: "encode", decode: "decode", deep: "duboke grane", wide: "sve pod korenom" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.from_the_end * 0.97).map((k) => `${kinds[l]}, n = ${num(o.n)}, ${names[k]}: ${t(o[k])} prema ${t(o.from_the_end)}`)));
        const b = at("both", 10000), d = at("deep", 10000), w = at("wide", 10000), s = at("both", 10);
        return `<p>Sva četiri rešenja su O(n), pa odlučuje merenje. Prva tri prave iste čvorove, a četvrto i pomoćne, pa se razlike svode na to kako se do čvorova stiže i šta se usput pamti. Za 10.000 čvorova nasumičnog oblika oba koraka traju ${t(b.from_the_end)}, prema ${t(b.recursive)} za rekurziju, ${t(b.levels)} za red i ${t(b.balanced)} za uravnoteženu decu.</p>
        <ul><li><b>Prema rekurziji:</b> za 10.000 čvorova je odnos ${x(b.recursive, b.from_the_end)} kod nasumičnog oblika, ${x(d.recursive, d.from_the_end)} kod dubokih grana i ${x(w.recursive, w.from_the_end)} kad je sve pod korenom. Na 10 čvorova je ${x(s.recursive, s.from_the_end)}. Rekurzija troši manje dodatne memorije i kraća je, a izabrano ne zavisi od dubine. Presudio je najteži od ta tri oblika: rekurziji treba ${t(Math.max(b.recursive, d.recursive, w.recursive))}, a izabranom ${t(Math.max(b.from_the_end, d.from_the_end, w.from_the_end))}. Za plitka stabla je rekurzija podjednako dobar izbor.</li>
        <li><b>Prema redu:</b> za 10.000 čvorova je odnos ${x(b.levels, b.from_the_end)} kod nasumičnog oblika i ${x(d.levels, d.from_the_end)} kod dubokih grana.</li>
        <li><b>Prema uravnoteženoj deci:</b> kad je svih 10.000 pod korenom, odnos je ${x(w.balanced, w.from_the_end)}, jer se pravi još skoro toliko pomoćnih čvorova. Kod dubokih grana pomoćnih skoro da nema, pa je odnos ${x(d.balanced, d.from_the_end)}.</li>
        <li><b>Gde izabrano gubi, razlike preko 3 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom obliku i veličini"}.</li></ul>`;
      },
      article: [
        ["Dva oblika, tri načina da se napravi prvi", `
          <table><thead><tr><th>rešenje</th><th>binarni oblik</th><th>kad čvor dobija veze</th><th>dodatna memorija</th><th>dubina poziva</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>prvo dete, sledeći brat</td><td>levu dok nastaje, desnu od roditelja</td><td>otvoreni pozivi</td><td>visina početnog</td></tr>
          <tr><td>red</td><td>isti</td><td>desnu odmah, levu kasnije</td><td>red parova</td><td>1</td></tr>
          <tr><td>od kraja popisa</td><td>isti</td><td>obe odmah</td><td>popis i stekovi</td><td>1</td></tr>
          <tr><td>uravnotežena deca</td><td>pomoćni čvorovi</td><td>obe dok nastaje</td><td>do n − 2 pomoćna čvora</td><td>visina binarnog</td></tr></tbody></table>`],
        ["Šta se dešava posle, kad se binarno stablo oslobađa", `
          <p>Ovo se u zadatku ne vidi, a u programu ume da iznenadi. Koren sa 9.999 dece daje lanac od 10.000 desnih veza. Kad takvo stablo prestane da se koristi, Rust ga oslobađa <b>rekurzivno</b>, vezu po vezu.</p>
          <p>Izmereno u niti sa 2 MB stack-a: bez optimizacija lanac od oko 7.600 veza još prođe, a duži obori program, dakle i ovaj od 10.000. U izdanju ${code("--release")} granica je oko 65.000. Glavna nit obično ima 8 MB, pa se greška pokaže tek kad se isti kod pusti u drugoj niti ili u testu.</p>
          <p>Lek je da se veze pre kraja raskinu petljom, kako rade testovi ovog zadatka, ili uravnotežen oblik, kod kog je taj lanac dubok 16.</p>`],
        ["Kada koji oblik", `
          <ul><li><b>Prvo dete, sledeći brat:</b> skoro uvek. Nijedan čvor više, a deca se ionako čitaju redom. Tako jezgro Linux-a drži procese: svaki ima vezu ka svojoj deci i ka braći.</li>
          <li><b>Uravnotežena deca:</b> kad treba brzo stići do deteta po rednom broju, ili kad se binarno stablo posle obrađuje rekurzijom, a dece ume da bude na hiljade.</li></ul>`],
        ["Zašto redosled veza utiče na brzinu", `
          <p>Sva rešenja čitaju iste čvorove i zauzimaju nove. Popis u jednom prolazu dodirne svu decu jednog čvora zaredom, i procesor tada može da dohvata više njih odjednom. Rekurzija posle svakog deteta silazi u njegovo podstablo, pa sledeće dete čeka. To je moguće objašnjenje za razliku u ${code("encode")} kod velikih stabala; nije posebno mereno.</p>
          <p>Kod sasvim malih stabala dohvatanje čvorova ne pravi razliku, pa ostaje cena popisa i stekova, koje rekurzija nema.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija i kroz braću.</b> Dva poziva umesto petlje, isti rezultat, ali dubina prati binarno stablo.</li>
          <li><b>Stek umesto reda.</b> Isti kod kao drugo rešenje, sa drugim redosledom obrade.</li>
          <li><b>Levo sledeći brat, desno prvo dete.</b> Isto preslikavanje u ogledalu.</li>
          <li><b>Zapis u tekst, pa čitanje iz njega.</b> Zadatak ${problem("0428", "serialize_deserialize_nary_tree", "", "428")} to rešava; ovde bi binarno stablo bilo samo nosilac poruke.</li></ul>`],
      ],
    },
  });
})();
