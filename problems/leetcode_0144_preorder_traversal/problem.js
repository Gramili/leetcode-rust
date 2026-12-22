// Binary Tree Preorder Traversal: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const inorder94 = (scene, t) => `<a href="../leetcode_0094_inorder_traversal/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const list = (ids, val) => code(`[${ids.map((i) => val[i]).join(", ")}]`);

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 36, dy: 54, dx: 48 };
  const preorder = (n) => (n ? [n, ...preorder(n.left), ...preorder(n.right)] : []);
  /** Čvorovi pod rednim brojem iz zapisa, vrednosti po istom broju, i redosled čvor, levo, desno. */
  const index = (root) => { const by = {}, val = {}; for (const n of tree.inorder(root)) { by[n.id] = n; val[n.id] = n.val; } return { by, val, order: preorder(root).map((n) => n.id) }; };
  const levels = (n) => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);
  const drawTree = (root, look) => tree.marks(root, { ...PLACE, size: SIZE, look });
  /** Red polja na stalnim mestima: `slots` je broj mesta, pa se polja ne pomeraju kad red raste. */
  function strip(key, y, label, items, slots, { w = 46, look = () => ({}) } = {}) {
    const step = w + 4, left = (W - slots * step + 4) / 2;
    return [mark.text("l" + key, W / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...items.map((t, i) => mark.cell(key + i, left + i * step, y, w, 34, t, { size: String(t).length > 6 ? 9 : String(t).length > 3 ? 12 : 16, ...look(i) }))];
  }
  function parseTree(text, low, high, least) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = tree.inorder(root);
    if (all.length < least) throw new Error(`stablo: treba bar ${least} ${plural(least, "čvor", "čvora", "čvorova")}.`);
    if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (levels(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    if (all.some((n) => n.val < low || n.val > high)) throw new Error(`stablo: vrednosti su od ${low} do ${high}.`);
    return root;
  }
  /** Nasumičan oblik sa zadatim vrednostima; zapis je isti kao u polju za unos. */
  function grow(values, rnd, room = MAX_LEVELS) {
    const half = 2 ** (room - 1) - 1, n = values.length;
    if (!n) return null;
    const from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
    return { val: values[at], left: grow(values.slice(0, at), rnd, room - 1), right: grow(values.slice(at + 1), rnd, room - 1) };
  }
  /** Nit od prethodnika do čvora, malo odmaknuta od grane. */
  function thread(root, from, to, state) {
    const at = tree.place(root, PLACE), a = at.get(from), b = at.get(to), t = Math.atan2(b.y - a.y, b.x - a.x), r = SIZE / 2 + 2, s = 0.5;
    return mark.link(`t${from}`, a.x + r * Math.cos(t + s), a.y + r * Math.sin(t + s), b.x - r * Math.cos(t - s), b.y - r * Math.sin(t - s), { arrow: true, state });
  }

  const look = (f) => (n) => ({ state: f.done ? "found" : n.id === f.at ? "active" : f.path?.includes(n.id) ? "compare" : f.out.includes(n.id) ? "seen" : "idle" });
  const count = (root) => Math.max(1, tree.inorder(root).length);
  const output = (f, root, val) => strip("o", 376, "rezultat", f.out.map((i) => val[i]), count(root), { look: (i) => ({ state: f.done ? "found" : f.fresh && i === f.out.length - 1 ? "active" : "seen" }) });
  const empty = (f) => (f.none ? [mark.text("none", W / 2, 120, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })] : []);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Čvor, levo, desno", height: 425,
    lead: "Dato je binarno stablo. Treba vratiti vrednosti svih čvorova tako da svaki čvor stoji ispred celog svog podstabla, a levo podstablo ispred desnog.",
    frames({ root }) {
      const { by, val, order } = index(root), f = [];
      f.push({ out: [], none: !root, hl: [], say: root ? `Ovo je drugi od tri osnovna redosleda. U zadatku <a href="../leetcode_0094_inorder_traversal/index.html">94</a> čvor je stajao između svoja dva podstabla, a ovde stoji <b>ispred</b> oba (engleski: <i>preorder</i>).` : "Stablo bez ijednog čvora je dozvoljeno. Rezultat je tada prazan niz." });
      const parent = {};
      for (const id of order) for (const c of [by[id].left, by[id].right]) if (c) parent[c.id] = id;
      order.forEach((id, i) => {
        const n = by[id], up = parent[id], p = up == null ? null : by[up];
        const why = i === 0 ? "koren je prvi, jer je ispred svega ostalog" : p.left?.id === id ? `levo je dete čvora ${p.val}, pa dolazi odmah posle njega` : p.left ? `desno je dete čvora ${p.val}, a levo podstablo tog čvora je već celo zapisano` : `desno je dete čvora ${p.val}, koji levo nema nikoga`;
        f.push({ out: order.slice(0, i + 1), at: id, fresh: true, hl: [], say: `Čvor ${n.val}: ${why}.` });
      });
      f.push({ out: order, done: true, none: !root, answer: order.map((i) => val[i]), hl: [], say: root ? `Rezultat je ${list(order, val)}. Ovo je redosled u kom se do čvorova prvi put stiže kad se stablo obilazi u dubinu, sleva nadesno.` : "Rezultat je prazan niz." });
      return f;
    },
    draw(f, { root }) { const { val } = index(root); return [...drawTree(root, look(f)), ...empty(f), ...output(f, root, val)]; },
    article: [
      ["Šta se traži", `
        <p>Ovo je ${concept("obilazak-stabla", "obilazak stabla")} sa pravilom „čvor, pa levo podstablo, pa desno“. Kao i kod <a href="../leetcode_0094_inorder_traversal/index.html">zadatka 94</a>, pravilo važi na svakom nivou: posle čvora mora da dođe <b>celo</b> levo podstablo, pa tek onda išta desno.</p>
        <p>Od tri osnovna redosleda ovaj je najprirodniji: čvor se zapiše čim se do njega stigne, i nikad ne mora da čeka.</p>`],
      ["Gde se sreće", `
        <p>Ovako se ispisuje sadržaj foldera sa uvlačenjem: naziv foldera pa sve u njemu. Isto tako se stablo zapisuje da bi kasnije moglo da se napravi ponovo, jer koren dolazi prvi; na tome počiva zadatak <a href="../leetcode_0105_tree_from_preorder_inorder/index.html">105</a>.</p>`],
      ["Kako se čita ulaz", `
        <p>Stablo se zadaje nivo po nivo, sleva nadesno, a ${code("null")} znači da na tom mestu nema čvora. Detaljnije je objašnjeno u ${inorder94("zadatak", "zadatku 94")}.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Koren sme da bude ${code("None")}.</li>
        <li><b>Čvor samo sa desnim detetom.</b> Posle njega odmah dolazi desno dete; prazno levo mesto se preskače.</li>
        <li><b>Jednake vrednosti.</b> Dozvoljene su, pa se čvorovi ne smeju prepoznavati po vrednosti.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 100.</li><li>Vrednosti su od −100 do 100.</li></ul>
        <p>Kao i u zadatku 94, dodatno pitanje je može li bez rekurzije. Kod ovog redosleda je iterativno rešenje najjednostavnije od sva tri.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Zapis ide ispred oba poziva", height: 425,
    time: "O(n)", space: "O(h)",
    lead: "Isto rešenje kao u zadatku 94, samo je red sa zapisivanjem premešten na početak: čvor, pa poziv za levo, pa poziv za desno.",
    pro: "Tri reda, bez ikakve izmene brojača vlasnika", con: "Otvori po jedan poziv za svaki nivo, čak i kad je put jedan lanac",
    why: [["Prednost", "Najbrže za sasvim mala stabla, jer nema ni jednog zauzimanja memorije."], ["Mana", "Na lancima je sporije od steka, a za vrlo duboka stabla ne radi."]],
    frames({ root }) {
      const { val } = index(root), f = [], open = [], out = [];
      let first = true, sawNone = false;
      const snap = (o) => f.push({ open: [...open], path: [...open], out: [...out], ...o });
      snap({ none: !root, hl: ["let mut out = Vec::new();"], say: "Svi pozivi dopisuju u isti niz, kao u zadatku 94." });
      const visit = (n, side, up) => {
        open.push(n.id);
        out.push(n.id);
        snap({ at: n.id, fresh: true, hl: ["let node = node.borrow();", "out.push(node.val);"], say: `${first ? `Prvi poziv dobija koren, ${n.val}, i odmah ga zapisuje: ovo je jedina razlika u odnosu na zadatak 94. Ništa iz podstabla ne sme da bude ispred njega.` : `Poziv za ${n.val}, ${side} dete čvora ${up}. Zapisuje ga odmah.`}` });
        first = false;
        if (n.left) {
          snap({ at: n.id, hl: ["visit(&node.left, out);"], say: `Sledi celo levo podstablo čvora ${n.val}, od ${n.left.val}.` });
          visit(n.left, "levo", n.val);
        } else if (!sawNone) {
          sawNone = true;
          snap({ at: n.id, hl: ["visit(&node.left, out);"], say: `Levo od ${n.val} nema nikoga: taj poziv dobija ${code("None")} i odmah se vraća.` });
        }
        if (n.right) {
          snap({ at: n.id, hl: ["visit(&node.right, out);"], say: `${n.left ? `Levo podstablo čvora ${n.val} je gotovo` : `Levo od ${n.val} nema ničega`}, pa je na redu desno, od ${n.right.val}.` });
          visit(n.right, "desno", n.val);
        }
        open.pop();
      };
      if (root) visit(root);
      snap({ done: true, none: !root, answer: out.map((i) => val[i]), hl: ["visit(&root, &mut out);"], say: root ? `Vratio se i prvi poziv. Rezultat je ${list(out, val)}.` : `Koren je ${code("None")}, pa se prvi poziv odmah vraća, a niz ostaje prazan.` });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, look(f)), ...empty(f), ...strip("s", 304, "otvoreni pozivi, od korena naniže", f.open.map((i) => val[i]), Math.max(1, levels(root)), { look: (i) => ({ state: i === f.open.length - 1 ? "active" : "compare" }) }), ...output(f, root, val)];
    },
    article: [
      ["Ideja", `
        <p>${inorder94("rekurzija", "Rekurzivno rešenje zadatka 94")} ima tri reda: poziv za levo, zapis, poziv za desno. Kad se zapis premesti ispred oba poziva, dobija se ovaj redosled. Ostalo je isto, pa i sve što tamo piše o pozajmicama i o tome zašto funkcija prima mesto, a ne čvor.</p>
        <p>Pošto je zapis prvi, čvor ne čeka ništa: ${concept("rekurzija", "rekurzija")} ovde pamti samo kuda posle levog podstabla treba desno.</p>`],
      ["Zašto je tačno", `
        <p>Po veličini stabla. Prazno stablo ne zapiše ništa. Za neprazno se prvo zapiše koren, pa ispravno obiđeno levo podstablo, pa desno, jer su oba manja. To je tačno pravilo iz zadatka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno 2n + 1 poziva, po jedan za svaki čvor i svako prazno mesto. Za 100 čvorova to je 201.</p>
        <p><b>Memorija, O(h).</b> Otvoreni su samo pozivi na putu od korena do tekućeg čvora: kod uravnoteženog stabla od 100 čvorova oko 7, kod lanca 100.</p>`],
      ["Zamke", `
        <ul><li><b>Spajanje nizova.</b> Funkcija koja vraća svoj ${code("Vec")} i spaja ga sa decom prepisuje iste brojeve na svakom nivou; kod lanca je to O(n²).</li>
        <li><b>Repni poziv.</b> Drugi poziv je poslednji u funkciji, ali Rust ne garantuje da će ga pretvoriti u skok, pa dubina ostaje h.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let Some(node) = spot else")} je ${concept("let-else", "let else")}: prazno mesto završi poziv.</li>
        <li>${code("node.borrow()")} traje do kraja poziva, i to ne smeta, jer svako dete ima svoj ${code("RefCell")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Nigde nema ${code("clone")}, pa brojači u ${concept("rc-i-refcell", "Rc")} ostaju netaknuti.</li></ul>`],
    ],
  };

  // ---------- 2. sopstveni stek ----------
  /** Kadrovi steka; najveća visina steka se čuva u svakom kadru, da mesta za polja budu stalna. */
  function stackFrames(root) {
    const { by, val } = index(root), f = [], out = [], stack = root ? [root.id] : [];
    const snap = (o) => f.push({ open: [...stack], path: [...stack], out: [...out], ...o });
    snap({ none: !root, hl: ["let mut stack: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();"], say: root ? `Stek na početku sadrži samo koren. Na steku su podstabla koja <b>čekaju da budu obiđena</b>, a ne put nazad kao u ${inorder94("stek", "zadatku 94")}.` : "Prazan koren daje prazan stek, i petlja ne krene nijednom." });
    let pops = 0, pushes = 0;
    while (stack.length) {
      const n = by[stack.pop()];
      out.push(n.id);
      snap({ at: n.id, fresh: true, hl: ["while let Some(node) = stack.pop() {", "out.push(node.val);"], say: pops++ === 0 ? `Sa vrha se skida ${n.val} i odmah zapisuje. Niko iz njegovog podstabla ne dolazi pre njega, pa nema razloga da čeka.` : `Skida se ${n.val} i zapisuje.` });
      const kids = [n.right, n.left].filter(Boolean);
      if (kids.length) {
        for (const c of kids) stack.push(c.id);
        const both = n.right && n.left;
        snap({ at: n.id, hl: [...(n.right ? ["stack.push(right);"] : []), ...(n.left ? ["stack.push(left);"] : [])], say: both ? (pushes++ === 0 ? `Na stek idu oba deteta, ali <b>prvo desno</b>, ${n.right.val}, pa levo, ${n.left.val}. Stek vraća obrnutim redom, pa će levo izaći prvo, a desno čekati dok se celo levo podstablo ne obiđe.` : `Na stek idu ${n.right.val} pa ${n.left.val}; levo je na vrhu.`) : `Na stek ide jedino dete, ${kids[0].val}.` });
      } else if (stack.length) {
        snap({ at: n.id, hl: [], say: `${n.val} nema dece. Na vrhu steka čeka ${val[stack.at(-1)]}, desno dete nekog čvora čije je levo podstablo upravo završeno.` });
      }
    }
    const most = Math.max(1, ...f.map((x) => x.open.length));
    snap({ done: true, none: !root, answer: out.map((i) => val[i]), hl: ["while let Some(node) = stack.pop() {"], say: root ? `Stek je prazan. Rezultat je ${list(out, val)}. Na steku je najviše bilo ${most} ${plural(most, "čvor", "čvora", "čvorova")} odjednom.` : "Rezultat je prazan niz." });
    for (const x of f) x.most = most;
    return f;
  }
  const stacked = {
    id: "stek", tab: "2. Stek", name: "Sopstveni stek", file: "explicit_stack", title: "Desno dete čeka na steku", height: 425, best: true, technique: ["Tree traversal"],
    time: "O(n)", space: "O(h)",
    lead: "Skini čvor sa steka, zapiši ga, pa stavi na stek desno pa levo dete. Kod ovog redosleda je to cela petlja, bez silaska u unutrašnjoj petlji.",
    pro: "Ne zavisi od stack-a programa, a petlja je kraća nego u zadatku 94", con: "Svako dete dobija još jednog vlasnika",
    why: [["Prednost", "Na lancima je znatno brže od rekurzije, a lanac od milion čvorova prolazi bez problema."], ["Mana", "Za stabla od desetak čvorova je sporije od rekurzije, jer zauzima memoriju za stek."]],
    frames: ({ root }) => stackFrames(root),
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, look(f)), ...empty(f), ...strip("s", 304, "stek, vrh je desno", f.open.map((i) => val[i]), f.most, { look: (i) => ({ state: i === f.open.length - 1 ? "active" : "compare" }) }), ...output(f, root, val)];
    },
    article: [
      ["Ideja", `
        <p>Kod ${inorder94("stek", "redosleda iz zadatka 94")} čvor mora da sačeka svoje levo podstablo, pa ${concept("stek", "stek")} čuva čvorove koji čekaju. Ovde čvor ne čeka ništa: zapiše se čim izađe sa steka. Na steku su zato <b>podstabla koja tek treba obići</b>, a ne preci.</p>
        <p>Jedina zamka je redosled ubacivanja. Stek vraća poslednje ubačeno, pa desno dete ide prvo, da bi levo izašlo pre njega.</p>`],
      ["Zašto je tačno", `
        <p>Kad se skine čvor x, njegova deca dođu na vrh, iznad svega što je bilo ranije. Sve što se ubaci dok se obilazi levo podstablo leži iznad desnog deteta, pa desno izlazi tek kad je levo podstablo potpuno obiđeno. To je pravilo „x, celo levo, celo desno“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor tačno jednom uđe na stek i jednom izađe: za 100 čvorova 100 ubacivanja i 100 skidanja.</p>
        <p><b>Memorija, O(h).</b> Na steku je najviše po jedno desno dete sa svakog nivoa puta, plus tekuće levo. Kod lanca ulevo ili udesno je to stalno jedan ili dva čvora, pa je ovde stek bolji od rekurzije koja otvori 100 poziva.</p>`],
      ["Zamke", `
        <ul><li><b>Obrnut redosled ubacivanja.</b> Ako levo ide prvo, dobija se čvor, desno, levo. To nije greška u svakom kontekstu: obrnuto, baš to daje ${code("postorder")} u <a href="../leetcode_0145_postorder_traversal/index.html#obrnuto">zadatku 145</a>.</li>
        <li><b>Prazna deca na steku.</b> Ako se ubacuje i ${code("None")}, stek naraste duplo, a svako skidanje mora da proverava.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("root.into_iter().collect()")} pravi stek od nula ili jednog čvora: ${code("Option")} je i sam niz dužine 0 ili 1.</li>
        <li>${code("let node = node.borrow();")} senči ime: ${code("Rc")} ostaje živ do kraja kruga, a dalje se radi sa pozajmicom.</li>
        <li>${code("node.right.clone()")} kopira vezu, ne podstablo. Vidi ${concept("rc-i-refcell", "Rc i RefCell")} i ${concept("push-i-pop", "push i pop")}.</li></ul>`],
    ],
  };

  // ---------- 3. Moris ----------
  const morris = {
    id: "moris", tab: "3. Moris", name: "Morisov obilazak", file: "morris", title: "Zapis pri prvom dolasku", height: 425,
    time: "O(n)", space: "O(1)",
    lead: "Isti hod kroz stablo kao u zadatku 94, sa istim nitima. Razlika je u jednom redu: čvor se zapisuje kad se nit pravi, a ne kad se briše.",
    pro: "Bez steka i rekurzije, ma koliko stablo bilo duboko", con: "Čvor sa levim detetom se poseti dvaput, a stablo se usput menja",
    why: [["Prednost", "Ne postoji dubina koja može da ga obori."], ["Mana", "Dok radi, niko drugi ne sme da koristi stablo."]],
    frames({ root }) {
      const { by, val } = index(root), f = [], out = [], threads = {};
      const snap = (o) => f.push({ out: [...out], threads: { ...threads }, ...o });
      snap({ none: !root, hl: ["let mut current = root;"], say: root ? `Isti hod kao ${inorder94("moris", "Morisov obilazak u zadatku 94")}: nit iz najdesnijeg čvora levog podstabla vodi nazad. Pamti se samo tekući čvor.` : "Koren je prazan, pa nema ni šta da se obilazi." });
      let cur = root?.id, made = 0, cut = 0;
      while (cur != null) {
        const n = by[cur], right = () => threads[cur] ?? n.right?.id ?? null;
        if (!n.left) {
          out.push(cur);
          const nit = threads[cur] != null, to = right();
          snap({ at: cur, fresh: true, use: nit ? cur : null, hl: ["let Some(left) = left else {"], say: `Levo od ${n.val} nema nikoga, pa se zapisuje. ${nit ? `Desna veza je nit, i vodi nazad u ${val[to]}.` : to != null ? `Dalje desno, na ${val[to]}.` : "Desno nema nikoga, pa je obilazak gotov."}` });
          cur = to;
          continue;
        }
        const walk = [n.left.id];
        while (by[walk.at(-1)].right) walk.push(by[walk.at(-1)].right.id);
        const last = walk.at(-1);
        if (threads[last] == null) {
          threads[last] = cur;
          out.push(cur);
          snap({ at: cur, path: walk, fresh: true, use: last, hl: ["None => {", "last.borrow_mut().right = Some(node.clone());"], say: made++ ? `Prvi dolazak u ${n.val}: zapisuje se, nit ${val[last]} → ${n.val}, pa levo na ${n.left.val}.` : `Čvor ${n.val} ima levo podstablo. Prethodnik je ${val[last]}, a desna veza mu je prazna, dakle ovo je <b>prvi</b> dolazak. U zadatku 94 se ovde samo ostavljala nit; ovde se ${n.val} i zapisuje, jer je ispred svog podstabla. Zatim levo, na ${n.left.val}.` });
          cur = n.left.id;
        } else {
          delete threads[last];
          snap({ at: cur, path: [last], hl: ["last.borrow_mut().right = None;"], say: cut++ ? `Nit ${val[last]} → ${n.val} se briše; ${n.val} je već zapisan. ${n.right ? `Desno, na ${n.right.val}.` : threads[cur] != null ? `Nit ga vodi u ${val[threads[cur]]}.` : "Desno nema nikoga."}` : `Drugi dolazak u ${n.val}: nit od ${val[last]} postoji, pa je levo podstablo gotovo. Čvor je zapisan još prvi put, sada se samo briše nit. ${n.right ? `Ide se desno, na ${n.right.val}.` : threads[cur] != null ? `Njegovom niti se ide u ${val[threads[cur]]}.` : "Desno nema nikoga."}` });
          cur = right();
        }
      }
      snap({ done: true, none: !root, answer: out.map((i) => val[i]), hl: ["while let Some(node) = current {"], say: root ? `Rezultat je ${list(out, val)}, a sve niti su obrisane.` : "Petlja se ne izvrši nijednom, i rezultat je prazan niz." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root), keys = Object.keys(f.threads);
      return [...drawTree(root, look(f)), ...empty(f), ...keys.map((k) => thread(root, +k, f.threads[k], +k === f.use ? "active" : "compare")),
        mark.text("threads", W / 2, 314, keys.length ? `niti u stablu: ${keys.map((k) => `${val[k]} → ${val[f.threads[k]]}`).join(", ")}` : "u stablu nema nijedne niti", { anchor: "middle", cls: "label", size: 15 }), ...output(f, root, val)];
    },
    article: [
      ["Ideja", `
        <p>${concept("morisov-obilazak", "Morisov obilazak")} kroz čvor sa levim detetom prolazi dvaput: kad pravi nit, i kad je briše. Za ${code("inorder")} se zapisuje pri drugom prolazu, posle levog podstabla. Za ovaj redosled čvor mora da bude ispred levog podstabla, pa se zapisuje pri <b>prvom</b>.</p>
        <p>Hod kroz stablo, traženje prethodnika i niti su potpuno isti kao u ${inorder94("moris", "zadatku 94")}. Premešten je samo jedan red.</p>`],
      ["Zašto je tačno", `
        <p>Prvi dolazak u čvor je trenutak pre silaska levo, dakle pre svega iz njegovog podstabla. Čvor bez levog deteta se posećuje jednom, i tada se zapisuje. Svaki čvor je zato zapisan tačno jednom, i to čim se do njega stigne odozgo, što je baš preorder.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Kroz svaku desnu ivicu levog podstabla prođe se dvaput, pri pravljenju i pri brisanju niti. Za 100 čvorova najviše oko 200 dodatnih koraka.</p>
        <p><b>Memorija, O(1).</b> Niti koriste prazna mesta koja već postoje u čvorovima.</p>`],
      ["Zamke", `
        <ul><li><b>Zapis na pogrešnom prolazu.</b> Ko zapisuje pri brisanju niti, dobija inorder; ko zapisuje na oba, dobija čvorove dvaput.</li>
        <li><b>Prekid na pola.</b> Nit ostaje u stablu kao krug, a kod ${code("Rc")} se tada ni memorija ne oslobodi.</li>
        <li><b>Poređenje po vrednosti.</b> ${code("Rc::ptr_eq")} pita da li je isti čvor; vrednosti smeju da se ponavljaju.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let next = last.borrow().right.clone();")} je u posebnom redu, da pozajmica ne traje kroz ceo ${code("match")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Grana sa uslovom ${code("if !Rc::ptr_eq(...)")} razdvaja običnu vezu od niti. Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 144, title: "Binary Tree Preorder Traversal", difficulty: "Lako", url: "https://leetcode.com/problems/binary-tree-preorder-traversal/",
    meta: {
      date: "2026-12-17",
      card: "stablo",
      summary: "Vrati vrednosti binarnog stabla redom: čvor, levo podstablo, desno podstablo.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Morris traversal", "Tree traversal", "Depth-first search", "Recursion"],
      structures: ["Binary tree", "Stack"],
      rust: ["borrow and borrow_mut", "clone", "let else", "match guards", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Desno čeka dugo", values: { t: "1, 2, 3, 4, 5, null, 6, null, null, 7" } },
        { label: "LeetCode 1", values: { t: "1, null, 2, 3" } },
        { label: "LeetCode 2", values: { t: "1, 2, 3, 4, 5, null, 8, null, null, 6, 7, 9" } },
        { label: "Lanac ulevo", values: { t: "5, 4, null, 3, null, 2, null, 1" } },
        { label: "Lanac udesno", values: { t: "1, null, 2, null, 3, null, 4, null, 5" } },
        { label: "Sve jednako", values: { t: "7, 7, 7, 7, 7" } },
        { label: "Prazno stablo", values: { t: "" } },
      ],
      parse: (q) => ({ root: parseTree(q.t, -100, 100, 0) }),
      random(rnd) {
        const values = Array.from({ length: Math.floor(rnd() * 12) }, () => Math.floor(rnd() * 201) - 100);
        return { root: tree.parse(tree.format(grow(values, rnd))) };
      },
      /** Nezavisno od scena: spajanje nizova, čvor pa levi pa desni. */
      valid({ root }, ans) {
        const walk = (n) => (n ? [n.val].concat(walk(n.left), walk(n.right)) : []);
        const want = walk(root);
        return ans.length === want.length && String(ans) === String(want);
      },
    },
    scenes: [task, recursive, stacked, morris],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumičan oblik"], ["right", "lanac udesno"], ["left", "lanac ulevo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje i oslobađanje stabla se ne mere. Zadatak dozvoljava do 100 čvorova; 1.000 je tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: sopstveni stek",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), us = (v) => num(Math.round(v / 10) / 100);
        const r = at("random", 100), left = at("left", 100), right = at("right", 100), names = { recursive: "rekurzija", morris: "Moris" }, kinds = { random: "nasumičan oblik", right: "lanac udesno", left: "lanac ulevo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].filter((b) => b.n <= 100).flatMap((b) => Object.keys(names).filter((s) => b[s] < b.explicit_stack * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${num(Math.round(b[s]))} prema ${num(Math.round(b.explicit_stack))} ns`)));
        return `<p>Sva tri rešenja su linearna, pa odlučuje merenje. Za najveće dozvoljeno stablo, 100 čvorova, sopstveni stek je na nasumičnom obliku izjednačen sa rekurzijom (${us(r.explicit_stack)} prema ${us(r.recursive)} µs), a na lancima je jasno brži: ${x(left.recursive, left.explicit_stack)} puta ulevo i ${x(right.recursive, right.explicit_stack)} puta udesno. Uz to ga nijedna dubina ne obara.</p>
        <ul><li><b>Zašto ne rekurzija, kao u zadatku 94:</b> tamo je stek morao da silazi levo i drži sve pretke, pa je na nasumičnom stablu gubio. Ovde je petlja jednostavnija od rekurzije: svaki čvor jednom uđe i jednom izađe, a na lancu je na steku stalno najviše jedan ili dva. Rekurzija na lancu otvori sto poziva.</li>
        <li><b>Zašto ne Moris:</b> ne troši memoriju, ali na nasumičnom stablu traje ${x(r.morris, r.explicit_stack)} puta koliko stek, jer kroz čvorove sa levim detetom prolazi dvaput i piše po stablu. Na lancu udesno nema šta da upisuje, pa je tu najbrži: ${us(right.morris)} µs.</li>
        <li><b>Gde izabrano gubi</b> (do 100 čvorova, za više od 5 %): ${loses.length ? `${loses.join("; ")}. Kod sasvim malih stabala preteže jedno zauzimanje memorije za sam stek, a rekurzija ga nema.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Šta je drugačije nego u zadatku 94", `
          <p>Sva tri rešenja su ista kao u <a href="../leetcode_0094_inorder_traversal/index.html#poredjenje">zadatku 94</a>, samo sa premeštenim zapisom. Najviše se promenio stek: ovde na njemu nisu preci koji čekaju, nego podstabla koja tek treba obići, pa petlja nema unutrašnji silazak levo.</p>
          <table><thead><tr><th>rešenje</th><th>kada se čvor zapisuje</th><th>u zadatku 94</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>pre oba poziva</td><td>između poziva</td></tr>
          <tr><td>sopstveni stek</td><td>čim se skine sa steka</td><td>kad se skine, posle silaska levo</td></tr>
          <tr><td>Moris</td><td>kad se pravi nit</td><td>kad se nit briše</td></tr></tbody></table>`],
        ["Kada koje rešenje", `
          <ul><li><b>Uobičajeno:</b> sopstveni stek. Kod ovog redosleda je kratak, ne zavisi od dubine, i od stotinak čvorova naviše nije sporiji od rekurzije.</li>
          <li><b>Stablo od svega nekoliko čvorova, mnogo puta zaredom:</b> rekurzija, jer ne zauzima memoriju za stek.</li>
          <li><b>Obilazak treba da staje i nastavlja</b> (iterator, ispis stranicu po stranicu): sopstveni stek, jer je običan podatak koji može da se sačuva.</li>
          <li><b>Memorije zaista nema:</b> Moris, ako niko drugi ne koristi stablo.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek samo sa desnom decom.</b> Ide se levo dokle može, uz zapis svakog čvora, a na stek ide samo desno dete. Manje ubacivanja, ali ista ideja kao drugo rešenje.</li>
          <li><b>Stek sa oznakom.</b> Isti kod za sva tri redosleda; ovde nepotreban, jer čvor nikad ne čeka. Prikazan je u <a href="../leetcode_0145_postorder_traversal/index.html#oznaka">zadatku 145</a>, gde ima smisla.</li>
          <li><b>Rekurzija koja vraća niz.</b> Ista ideja kao prvo rešenje, uz nepotrebno prepisivanje.</li></ul>`],
      ],
    },
  });
})();
