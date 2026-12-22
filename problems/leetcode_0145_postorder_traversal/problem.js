// Binary Tree Postorder Traversal: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const at94 = (scene, t) => `<a href="../leetcode_0094_inorder_traversal/index.html#${scene}">${t}</a>`;
  const at144 = (scene, t) => `<a href="../leetcode_0144_preorder_traversal/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const list = (ids, val) => code(`[${ids.map((i) => val[i]).join(", ")}]`);

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 36, dy: 54, dx: 48 }, DUMMY = 1000;
  const postorder = (n) => (n ? [...postorder(n.left), ...postorder(n.right), n] : []);
  /** Čvorovi pod rednim brojem iz zapisa, vrednosti po istom broju, i redosled levo, desno, čvor. */
  const index = (root) => { const by = {}, val = {}; for (const n of tree.inorder(root)) { by[n.id] = n; val[n.id] = n.val; } return { by, val, order: postorder(root).map((n) => n.id) }; };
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

  const look = (f) => (n) => ({ state: n.id === DUMMY ? (n.id === f.at ? "active" : "ghost") : f.done ? "found" : n.id === f.at ? "active" : f.path?.includes(n.id) ? "compare" : f.out.includes(n.id) ? "seen" : "idle" });
  const count = (root) => Math.max(1, tree.inorder(root).length);
  /** Rezultat; poslednjih `f.fresh` polja je upravo dopisano. */
  const output = (f, root, val, y = 376, label = "rezultat") => strip("o", y, label, f.out.map((i) => val[i]), count(root), { look: (i) => ({ state: f.done ? "found" : i >= f.out.length - (f.fresh ?? 0) ? "active" : "seen" }) });
  const empty = (f) => (f.none ? [mark.text("none", W / 2, 120, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })] : []);
  const stackStrip = (f, val, label) => strip("s", 304, label, f.open.map((i) => val[i]), f.most, { look: (i) => ({ state: i === f.open.length - 1 ? "active" : "compare" }) });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Levo, desno, čvor", height: 425,
    lead: "Dato je binarno stablo. Treba vratiti vrednosti svih čvorova tako da svaki čvor stoji iza celog svog podstabla, a levo podstablo ispred desnog.",
    frames({ root }) {
      const { by, val, order } = index(root), f = [];
      f.push({ out: [], none: !root, hl: [], say: root ? `Treći osnovni redosled. U <a href="../leetcode_0094_inorder_traversal/index.html">zadatku 94</a> čvor je bio između podstabala, u <a href="../leetcode_0144_preorder_traversal/index.html">144</a> ispred njih, a ovde je <b>iza</b> oba (engleski: <i>postorder</i>). Koren je zato poslednji.` : "Stablo bez ijednog čvora je dozvoljeno. Rezultat je tada prazan niz." });
      order.forEach((id, i) => {
        const n = by[id], why = n.left && n.right ? `oba njegova podstabla, od ${n.left.val} i od ${n.right.val}, već su zapisana` : n.left || n.right ? `njegovo jedino dete, ${(n.left ?? n.right).val}, već je zapisano sa celim podstablom` : "nema dece, pa nema šta da čeka";
        f.push({ out: order.slice(0, i + 1), at: id, fresh: 1, hl: [], say: `${i === 0 ? "Prvi je list do kog se stiže kad se od korena ide levo kad god može, a desno samo kad levo nema nikoga: čvor" : "Na redu je čvor"} ${n.val}: ${why}.` });
      });
      f.push({ out: order, done: true, none: !root, answer: order.map((i) => val[i]), hl: [], say: root ? `Rezultat je ${list(order, val)}. Svaki čvor je zapisan tek kad su sva njegova deca gotova, pa ovaj redosled odgovara poslu koji od dece pravi nešto za roditelja.` : "Rezultat je prazan niz." });
      return f;
    },
    draw(f, { root }) { const { val } = index(root); return [...drawTree(root, look(f)), ...empty(f), ...output(f, root, val)]; },
    article: [
      ["Šta se traži", `
        <p>${concept("obilazak-stabla", "Obilazak stabla")} sa pravilom „levo podstablo, desno podstablo, pa čvor“. Pravilo važi na svakom nivou, kao i u zadacima <a href="../leetcode_0094_inorder_traversal/index.html">94</a> i <a href="../leetcode_0144_preorder_traversal/index.html">144</a>.</p>
        <p>Od tri redosleda ovaj je najteži bez rekurzije: čvor se vidi prvi, a zapisuje poslednji, pa mora da sačeka <b>oba</b> podstabla. Kod inorder-a je čekao samo levo, a kod preorder-a ništa.</p>`],
      ["Gde se sreće", `
        <p>Svuda gde se roditelj obrađuje tek kad su gotova deca: brisanje foldera (prvo sadržaj, pa folder), veličina foldera, oslobađanje memorije, izračunavanje izraza zapisanog kao stablo. Tehnika ${concept("od-dece-ka-roditelju", "od dece ka roditelju")} je upravo ovaj redosled.</p>`],
      ["Kako se čita ulaz", `
        <p>Stablo se zadaje nivo po nivo, a ${code("null")} znači da na tom mestu nema čvora. Vidi ${at94("zadatak", "zadatak 94")}.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Koren sme da bude ${code("None")}.</li>
        <li><b>Drugi dolazak u čvor.</b> Kad se iz levog podstabla vrati u čvor, on još nije na redu: čeka se i desno.</li>
        <li><b>Jednake vrednosti.</b> Čvorovi se ne smeju prepoznavati po vrednosti.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 100.</li><li>Vrednosti su od −100 do 100.</li></ul>
        <p>I ovde je dodatno pitanje da li može bez rekurzije. Ovde ima više različitih odgovora nego kod druga dva redosleda.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Zapis ide iza oba poziva", height: 425,
    time: "O(n)", space: "O(h)",
    lead: "Isto rešenje kao u zadacima 94 i 144, sa zapisom posle oba poziva. Rekurzija ovde ne mora ništa posebno da pamti: povratak iz drugog poziva je baš trenutak kad je čvor na redu.",
    pro: "Tri reda, bez ikakve izmene brojača vlasnika", con: "Otvori po jedan poziv za svaki nivo, i sporija je na lancima",
    why: [["Prednost", "Kod ovog redosleda je razlika u jednostavnosti najveća: ostala rešenja su zapetljanija."], ["Mana", "Za vrlo duboka stabla ne radi."]],
    frames({ root }) {
      const { val } = index(root), f = [], open = [], out = [];
      let first = true, sawNone = false, sawWrite = false;
      const snap = (o) => f.push({ open: [...open], path: [...open], out: [...out], ...o });
      snap({ none: !root, hl: ["let mut out = Vec::new();"], say: "Svi pozivi dopisuju u isti niz." });
      const visit = (n, side, up) => {
        open.push(n.id);
        const next = n.left ? `Prvo celo levo podstablo, od ${n.left.val}.` : n.right ? `Levo nema nikoga${sawNone ? "" : `: taj poziv dobija ${code("None")} i odmah se vraća`}. Sledi desno, od ${n.right.val}.` : "Nema dece.";
        if (!n.left) sawNone = true;
        snap({ at: n.id, hl: ["let node = node.borrow();", ...(n.left ? ["visit(&node.left, out);"] : n.right ? ["visit(&node.right, out);"] : [])], say: `${first ? `Prvi poziv dobija koren, ${n.val}. Koren se zapisuje poslednji, pa poziv ostaje otvoren do samog kraja.` : `Poziv za ${n.val}, ${side} dete čvora ${up}.`} ${next}` });
        first = false;
        if (n.left) visit(n.left, "levo", n.val);
        if (n.left && n.right) snap({ at: n.id, hl: ["visit(&node.right, out);"], say: `Levo podstablo čvora ${n.val} je gotovo, ali ${n.val} i dalje čeka: na redu je desno, od ${n.right.val}.` });
        if (n.right) visit(n.right, "desno", n.val);
        out.push(n.id);
        snap({ at: n.id, fresh: 1, hl: ["out.push(node.val);"], say: `${n.left || n.right ? `Oba podstabla čvora ${n.val} su gotova` : `${n.val} je list`}, pa se zapisuje.${sawWrite ? "" : " Ovaj red stoji posle oba poziva, i to je cela razlika u odnosu na zadatke 94 i 144."}` });
        sawWrite = true;
        open.pop();
      };
      if (root) visit(root);
      snap({ done: true, none: !root, answer: out.map((i) => val[i]), hl: ["visit(&root, &mut out);"], say: root ? `Vratio se i prvi poziv, poslednji je zapisan koren. Rezultat je ${list(out, val)}.` : `Koren je ${code("None")}, pa niz ostaje prazan.` });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, look(f)), ...empty(f), ...strip("s", 304, "otvoreni pozivi, od korena naniže", f.open.map((i) => val[i]), Math.max(1, levels(root)), { look: (i) => ({ state: i === f.open.length - 1 ? "active" : "compare" }) }), ...output(f, root, val)];
    },
    article: [
      ["Ideja", `
        <p>Ista funkcija kao u ${at94("rekurzija", "zadatku 94")}, samo sa zapisom posle oba poziva. Kod ovog redosleda ${concept("rekurzija", "rekurzija")} ima posebnu prednost: povratak iz drugog poziva je baš trenutak kad je čvor na redu, i to niko ne mora da beleži. Petlja mora nekako da razlikuje prvi i drugi povratak u čvor, i zato su ostala rešenja zapetljanija.</p>`],
      ["Zašto je tačno", `
        <p>Po veličini stabla: prazno ne zapiše ništa, a neprazno zapiše ispravno obiđeno levo, pa desno podstablo, pa koren.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> 2n + 1 poziva; za 100 čvorova 201.</p>
        <p><b>Memorija, O(h).</b> Otvoreni su pozivi na putu od korena do tekućeg čvora. Koren ostaje otvoren do kraja, kao i svi preci čvora koji se zapisuje.</p>`],
      ["Zamke", `
        <ul><li><b>Spajanje nizova.</b> Vraćanje sopstvenog ${code("Vec")} i spajanje sa decom je kod lanca O(n²).</li>
        <li><b>Dubina.</b> Lanac od stotina hiljada čvorova prepuni stack programa.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let Some(node) = spot else")} je ${concept("let-else", "let else")}.</li>
        <li>Pozajmica iz ${code("node.borrow()")} traje dok rade oba poziva za decu, i to je u redu, jer svako dete ima svoj ${code("RefCell")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Nema ${code("clone")}, pa brojači u ${concept("rc-i-refcell", "Rc")} ostaju netaknuti.</li></ul>`],
    ],
  };

  // ---------- 2. obrnut preorder ----------
  function reversedFrames(root) {
    const { by, val } = index(root), f = [], out = [], stack = root ? [root.id] : [];
    const snap = (o) => f.push({ open: [...stack], path: [...stack], out: [...out], ...o });
    snap({ none: !root, hl: ["let mut stack: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();"], say: root ? `Trik: redosled „čvor, desno, levo“ je isti ${at144("stek", "stek iz zadatka 144")}, samo sa zamenjenim stranama. Pročitan od kraja, taj niz je tačno „levo, desno, čvor“. Zato se prvo pravi on, pa se okrene.` : "Prazan koren daje prazan stek." });
    let pops = 0, both = 0;
    while (stack.length) {
      const n = by[stack.pop()];
      out.push(n.id);
      const kids = [n.left, n.right].filter(Boolean);
      for (const c of kids) stack.push(c.id);
      snap({ at: n.id, fresh: 1, hl: ["out.push(node.val);", ...(n.left ? ["stack.push(left);"] : []), ...(n.right ? ["stack.push(right);"] : [])], say: `${pops++ === 0 ? `Skida se ${n.val} i odmah zapisuje u niz koji će biti okrenut. Koren je tu prvi, a posle okretanja biće poslednji, kako i treba.` : `Skida se ${n.val} i zapisuje.`} ${kids.length === 2 ? (both++ ? `Na stek ${n.left.val} pa ${n.right.val}.` : `Na stek ide prvo levo, ${n.left.val}, pa desno, ${n.right.val}: obrnuto od zadatka 144, pa se desno podstablo obilazi prvo.`) : kids.length ? `Na stek ide ${kids[0].val}.` : "Nema dece."}` });
    }
    const most = Math.max(1, ...f.map((x) => x.open.length)), back = [...out].reverse();
    if (root) snap({ at: null, out: back, fresh: 0, flip: true, hl: ["out.reverse();"], say: `Niz ${list(out, val)} je „čvor, desno, levo“. Okretanjem postaje ${list(back, val)}: sve što je bilo ispred čvora sada je iza njega, a desno i levo su opet u pravom redu.` });
    snap({ done: true, none: !root, out: back, answer: back.map((i) => val[i]), hl: [], say: root ? `Rezultat je ${list(back, val)}. Na steku je najviše bilo ${most} ${plural(most, "čvor", "čvora", "čvorova")}.` : "Rezultat je prazan niz." });
    for (const x of f) x.most = most;
    return f;
  }
  const reversed = {
    id: "obrnuto", tab: "2. Obrnuto", name: "Obrnut preorder", file: "reversed_preorder", title: "Čvor, desno, levo, pa naopačke", height: 425, best: true, technique: ["Tree traversal"],
    time: "O(n)", space: "O(h)",
    lead: "Stekom se obiđe „čvor, desno, levo“, što je preorder sa zamenjenim stranama, a na kraju se ceo niz okrene. Čvor nikad ne mora da čeka.",
    pro: "Najjednostavnija petlja, i najbrža na lancima", con: "Rezultat se tek na kraju dovodi u pravi red, pa ne može da se daje deo po deo",
    why: [["Prednost", "Ni jedan čvor ne čeka na steku, pa nema oznaka ni drugih prolaza."], ["Mana", "Ne radi kao iterator: prvi tačan član se zna tek na kraju."]],
    frames: ({ root }) => reversedFrames(root),
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, look(f)), ...empty(f), ...stackStrip(f, val, "stek, vrh je desno"), ...output(f, root, val, 376, f.done || f.flip ? "rezultat, okrenut" : "čvor, desno, levo")];
    },
    article: [
      ["Ideja", `
        <p>Čvor se kod ovog redosleda vidi prvi, a zapisuje poslednji. Umesto da čeka, zapisuje se odmah, ali u niz koji će na kraju biti okrenut. Treba samo da redosled pre okretanja bude obrnut od traženog: ako je traženo „levo, desno, čvor“, onda „čvor, desno, levo“.</p>
        <p>Taj redosled je ${at144("stek", "preorder iz zadatka 144")} sa zamenjenim stranama, pa ga daje ista petlja u kojoj levo dete ulazi na ${concept("stek", "stek")} pre desnog.</p>`],
      ["Zašto je tačno", `
        <p>Obrnut niz obrne i svaki deo. U nizu „čvor, desno podstablo, levo podstablo“ je svako podstablo i samo zapisano kao „čvor, desno, levo“. Kad se ceo niz okrene, dobija se „levo okrenuto, desno okrenuto, čvor“, a okrenuta podstabla su po istom pravilu već u redosledu „levo, desno, čvor“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe na stek i jednom izađe, a okretanje je još n/2 zamena: za 100 čvorova 50.</p>
        <p><b>Memorija, O(h)</b> za stek; okretanje radi u mestu. Kod lanca je na steku stalno najviše jedan čvor.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled ubacivanja.</b> Ovde levo ide prvo. Ako se prepiše petlja iz zadatka 144 bez izmene, posle okretanja se dobija „desno, levo, čvor“.</li>
        <li><b>Obilazak sa prekidom.</b> Kad treba samo prvih k čvorova, ovo ne pomaže: prvi tačan član je poslednji zapisan.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("out.reverse()")} okreće niz u mestu, zamenom parova sa oba kraja. Vidi ${concept("swap-i-reverse", "swap i reverse")}.</li>
        <li>${code("root.into_iter().collect()")} pravi stek od nula ili jednog čvora.</li>
        <li>${code("node.left.clone()")} kopira samo vezu: brojač u ${concept("rc-i-refcell", "Rc")} poraste za jedan.</li></ul>`],
    ],
  };

  // ---------- 3. stek sa oznakom ----------
  function flaggedFrames(root) {
    const { by, val } = index(root), f = [], out = [], stack = root ? [[root.id, false]] : [];
    const snap = (o) => f.push({ open: stack.map((s) => s[0]), marks: stack.map((s) => s[1]), path: stack.map((s) => s[0]), out: [...out], ...o });
    snap({ none: !root, hl: ["stack.push((root, false));"], say: root ? "Uz svaki čvor na steku stoji oznaka: da li su mu deca već poslata na obilazak. Koren kreće bez nje." : "Koren je prazan, pa je i stek prazan." });
    let firsts = 0, seconds = 0;
    while (stack.length) {
      const [id, expanded] = stack.pop(), n = by[id];
      if (expanded) {
        out.push(id);
        snap({ at: id, fresh: 1, hl: ["out.push(node.borrow().val);"], say: seconds++ ? `${n.val} sa oznakom: zapisuje se.` : `${n.val} je drugi put na vrhu, sada sa oznakom. Sve što je stavljeno iznad njega, dakle celo njegovo podstablo, već je skinuto i zapisano. Na redu je on.` });
        continue;
      }
      stack.push([id, true]);
      if (n.right) stack.push([n.right.id, false]);
      if (n.left) stack.push([n.left.id, false]);
      const kids = [n.left, n.right].filter(Boolean);
      snap({ at: id, hl: ["stack.push((node, true));", ...(n.right ? ["stack.push((right, false));"] : []), ...(n.left ? ["stack.push((left, false));"] : [])], say: firsts++ ? `${n.val} prvi put: vraća se sa oznakom${kids.length ? `, a iznad njega ${kids.map((c) => c.val).reverse().join(" pa ")}` : ""}.` : `${n.val} je prvi put na vrhu, bez oznake. Još ne sme da se zapiše, pa se vraća na stek, sada <b>sa</b> oznakom. Iznad njega idu deca, desno pa levo, da bi levo izašlo prvo.` });
    }
    const most = Math.max(1, ...f.map((x) => x.open.length));
    snap({ done: true, none: !root, answer: out.map((i) => val[i]), hl: [], say: root ? `Stek je prazan. Rezultat je ${list(out, val)}. Svaki čvor je dvaput skinut sa steka, a na njemu je najviše bilo ${most} ${plural(most, "par", "para", "parova")}.` : "Rezultat je prazan niz." });
    for (const x of f) x.most = most;
    return f;
  }
  const flagged = {
    id: "oznaka", tab: "3. Oznaka", name: "Stek sa oznakom", file: "flagged_stack", title: "Prvi put pošalji decu, drugi put zapiši", height: 450,
    time: "O(n)", space: "O(h)",
    lead: "Uz svaki čvor na steku stoji da li su mu deca već poslata. Prvi put na vrhu, čvor se vraća sa oznakom i ispod svoje dece; drugi put se zapisuje.",
    pro: "Rezultat nastaje odmah u pravom redu, i isti kod daje sva tri redosleda", con: "Svaki čvor dvaput prolazi kroz stek",
    why: [["Prednost", "Može da se pretvori u iterator koji daje čvor po čvor."], ["Mana", "Duplo više rada sa stekom nego obrnut preorder."]],
    frames: ({ root }) => flaggedFrames(root),
    draw(f, { root }) {
      const { val } = index(root);
      const s = strip("s", 304, "stek, vrh je desno; ✓ znači da su deca poslata", f.open.map((i) => val[i]), f.most, { look: (i) => ({ state: i === f.open.length - 1 ? "active" : f.marks[i] ? "seen" : "compare", sub: f.marks[i] ? "✓" : "" }) });
      return [...drawTree(root, look(f)), ...empty(f), ...s, ...output(f, root, val, 400)];
    },
    article: [
      ["Ideja", `
        <p>Petlja mora da razlikuje dva susreta sa istim čvorom: prvi, kad deca tek treba da se obiđu, i drugi, kad su gotova. Rekurzija to zna po mestu u kodu, a ovde to piše u samom ${concept("stek", "steku")}, kao ${code("bool")} uz čvor.</p>
        <p>Pri prvom susretu čvor se vrati na stek sa oznakom, a iznad njega idu deca. Sve što deca donesu na stek leži iznad njega, pa on izlazi tek kad je celo podstablo gotovo.</p>`],
      ["Zašto je tačno", `
        <p>Između trenutka kad se čvor vrati sa oznakom i trenutka kad ponovo izađe, skida se samo ono što je iznad njega: njegova deca i sve što ona dodaju, dakle tačno njegovo podstablo. Levo dete je na vrhu, pa se levo podstablo obiđe pre desnog.</p>`],
      ["Isti kod za sva tri redosleda", `
        <p>Pri prvom susretu se na stek stavljaju tri stavke: čvor sa oznakom i dvoje dece. Njihov redosled određuje obilazak. Za ${at94("zadatak", "inorder")} čvor sa oznakom ide između dece, a za ${at144("zadatak", "preorder")} na vrh. Zato se ovaj oblik koristi kad isti kod mora da podrži više redosleda.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor dvaput uđe i dvaput izađe sa steka: za 100 čvorova 200 ubacivanja i 200 skidanja, duplo više nego obrnut preorder.</p>
        <p><b>Memorija, O(h).</b> Na steku je put od korena, i uz svaki čvor na tom putu najviše jedno dete koje čeka.</p>`],
      ["Zamke", `
        <ul><li><b>Zapis bez oznake.</b> Ko zapiše čvor pri prvom susretu, dobija preorder.</li>
        <li><b>Pozajmica preko push.</b> Deca se kopiraju u posebnom bloku, pre nego što se čvor premesti na stek.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Par ${code("(Rc<...>, bool)")} se rastavlja već u ${code("while let Some((node, expanded))")}. Vidi ${concept("while-let", "while let")}.</li>
        <li>Blok ${code("{ let inner = node.borrow(); ... }")} vrati obe veze ka deci i završi pozajmicu. Tek posle toga ${code("node")} sme da se premesti u stek.</li></ul>`],
    ],
  };

  // ---------- 4. Moris ----------
  const withDummy = (root) => ({ id: DUMMY, val: "P", left: root, right: null });
  const morris = {
    id: "moris", tab: "4. Moris", name: "Morisov obilazak", file: "morris", title: "Desna ivica, odozdo naviše", height: 465,
    time: "O(n)", space: "O(1)",
    lead: "Niti kao u zadatku 94, uz privremeni koren iznad stabla. Kad se nit briše, desna ivica levog podstabla se dopiše u rezultat i okrene.",
    pro: "Nikakva dodatna memorija, ma koliko stablo bilo duboko", con: "Najsporije: svaki čvor prođe kroz nit, ivicu i okretanje",
    why: [["Prednost", "Ne postoji dubina koja može da ga obori."], ["Mana", "Najduže, a stablo se usput menja."]],
    frames({ root }) {
      const top = withDummy(root), { by, val } = index(top), f = [], out = [], threads = {};
      const snap = (o) => f.push({ out: [...out], threads: { ...threads }, ...o });
      snap({ none: !root, at: DUMMY, hl: ["dummy.borrow_mut().left = root;"], say: root ? `Iznad korena se doda privremeni čvor P, kome je celo stablo levo podstablo. Bez njega bi desna ivica pravog korena ostala nezapisana, jer se ivice zapisuju samo kad se briše nit, a do korena ne vodi nijedna.` : "Stablo je prazno, pa privremeni koren nema levo podstablo." });
      let cur = DUMMY, moves = 0, made = 0, cut = 0;
      while (cur != null) {
        const n = by[cur], right = () => threads[cur] ?? n.right?.id ?? null;
        if (!n.left) {
          const nit = threads[cur] != null, to = right();
          snap({ at: cur, use: nit ? cur : null, hl: ["let Some(left) = left else {"], say: moves++ ? `${n.val}: levo nema nikoga. ${nit ? `Nit vodi u ${val[to]}.` : to != null ? `Desno na ${val[to]}.` : "Dalje nema kuda."}` : `Levo od ${n.val} nema nikoga, ali se ${n.val} <b>ne</b> zapisuje: čeka svoje desno podstablo i biće zapisan sa nekom ivicom. ${nit ? `Desna veza je nit nazad u ${val[to]}.` : to != null ? `Ide se desno, na ${val[to]}.` : ""}` });
          cur = to;
          continue;
        }
        const walk = [n.left.id];
        while (by[walk.at(-1)].right) walk.push(by[walk.at(-1)].right.id);
        const last = walk.at(-1);
        if (threads[last] == null) {
          threads[last] = cur;
          snap({ at: cur, path: walk, use: last, hl: ["last.borrow_mut().right = Some(node.clone());"], say: made++ ? `${n.val}: nit ${val[last]} → ${n.val}, pa levo na ${n.left.val}.` : `${n.val} ima levo podstablo. Prethodnik je ${val[last]}, desna veza mu je prazna, pa je ovo prvi dolazak: ostavlja se nit kao u zadatku 94, i silazi levo, na ${n.left.val}.` });
          cur = n.left.id;
        } else {
          delete threads[last];
          const edge = walk.filter((id) => id !== DUMMY);
          out.push(...[...edge].reverse());
          snap({ at: cur, path: edge, fresh: edge.length, hl: ["out[start..].reverse();"], say: `${cut++ ? `Nit ${val[last]} → ${n.val} se briše, a ivica ${edge.map((i) => val[i]).join(" → ")} ide u rezultat odozdo.` : `Drugi dolazak u ${n.val}: levo podstablo je obiđeno. Nit se briše, a <b>desna ivica</b> levog podstabla, od ${n.left.val} do ${val[last]}, dopisuje se u rezultat okrenuta. Svaki njen čvor je roditelj sledećeg, pa odozdo naviše znači deca pre roditelja. Ostali delovi tih podstabala su već zapisani ranije.`}${n.id === DUMMY ? " Ovo je bila desna ivica celog stabla, sa korenom na kraju." : ""}` });
          cur = right();
        }
      }
      snap({ done: true, none: !root, answer: out.map((i) => val[i]), hl: ["while let Some(node) = current {"], say: root ? `Privremeni koren nema desno dete, i obilazak staje. Rezultat je ${list(out, val)}, a sve niti su obrisane.` : "Rezultat je prazan niz." });
      return f;
    },
    draw(f, { root }) {
      const top = withDummy(root), { val } = index(top), keys = Object.keys(f.threads);
      return [...drawTree(top, look(f)), ...empty(f), ...keys.map((k) => thread(top, +k, f.threads[k], +k === f.use ? "active" : "compare")),
        mark.text("threads", W / 2, 360, keys.length ? `niti u stablu: ${keys.map((k) => `${val[k]} → ${val[f.threads[k]]}`).join(", ")}` : "u stablu nema nijedne niti", { anchor: "middle", cls: "label", size: 15 }), ...output(f, root, val, 414)];
    },
    article: [
      ["Ideja", `
        <p>${concept("morisov-obilazak", "Morisov obilazak")} prolazi kroz stablo isto kao u ${at94("moris", "zadatku 94")}, ali se čvorovi zapisuju na trećem mestu. Kad se nit od prethodnika do čvora x briše, levo podstablo čvora x je obiđeno. Tada se zapiše <b>desna ivica</b> tog podstabla, od levog deteta do prethodnika, odozdo naviše.</p>
        <p>Desna ivica je lanac u kom je svaki čvor roditelj sledećeg, pa je odozdo naviše tačno „deca pre roditelja“. Leva podstabla njenih čvorova su zapisana ranije, kad su brisane njihove niti.</p>`],
      ["Privremeni koren", `
        <p>Ivice se zapisuju samo pri brisanju niti, a desna ivica celog stabla (koren, njegovo desno dete, i tako dalje) nije ničije levo podstablo. Zato se iznad korena doda čvor P, kome je celo stablo levo dete. Njegovu nit pravi i briše najdesniji čvor stabla, i tada se zapiše i ta ivica, sa korenom na kraju.</p>`],
      ["Obrtanje ivice", `
        <p>U klasičnom opisu ivica se okreće menjanjem desnih veza: okrene se, pročita, pa vrati. Ovde se njeni čvorovi dopišu u rezultat odozgo, pa se okrene taj deo rezultata. Rezultat se ionako vraća, pa dodatne memorije i dalje nema, a stablo se ne dira više nego što je potrebno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Kroz svaku desnu ivicu se prođe tri puta: pri pravljenju niti, pri brisanju i pri zapisu, a okreće se jednom. Za 100 čvorova to je i dalje nekoliko stotina koraka.</p>
        <p><b>Memorija, O(1)</b> pored rezultata: jedan privremeni čvor i nekoliko promenljivih.</p>`],
      ["Zamke", `
        <ul><li><b>Bez privremenog korena</b> ostaje nezapisana desna ivica celog stabla, pa i sam koren.</li>
        <li><b>Prekid na pola</b> ostavlja krug u stablu.</li>
        <li><b>Vrednost privremenog korena</b> ne sme da uđe u rezultat. Ovde ne može, jer on nikad nije deo ivice nekog levog podstabla.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("dummy.borrow_mut().left = root;")} premešta koren u privremeni čvor; kad ${code("dummy")} nestane na kraju funkcije, nestaje i taj vlasnik, pa stablo opet ima samo pozivaoca.</li>
        <li>${code("out[start..].reverse()")} okreće samo upravo dopisan deo. Vidi ${concept("swap-i-reverse", "swap i reverse")}.</li>
        <li>Nit i čvor se porede sa ${code("Rc::ptr_eq")}, kao u zadatku 94. Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 145, title: "Binary Tree Postorder Traversal", difficulty: "Lako", url: "https://leetcode.com/problems/binary-tree-postorder-traversal/",
    meta: {
      date: "2026-12-17",
      card: "stablo",
      summary: "Vrati vrednosti binarnog stabla redom: levo podstablo, desno podstablo, čvor.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Morris traversal", "Tree traversal", "Bottom-up tree recursion", "Depth-first search", "Recursion"],
      structures: ["Binary tree", "Stack"],
      rust: ["borrow and borrow_mut", "clone", "let else", "match guards", "push and pop", "Rc and RefCell", "swap and reverse", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Ivice različite dužine", values: { t: "1, 2, 3, 4, 5, null, 6, null, null, 7, 8" } },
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
      /** Nezavisno od scena: spajanje nizova, levi pa desni pa čvor. */
      valid({ root }, ans) {
        const walk = (n) => (n ? walk(n.left).concat(walk(n.right), [n.val]) : []);
        const want = walk(root);
        return ans.length === want.length && String(ans) === String(want);
      },
    },
    scenes: [task, recursive, reversed, flagged, morris],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumičan oblik"], ["right", "lanac udesno"], ["left", "lanac ulevo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje i oslobađanje stabla se ne mere. Zadatak dozvoljava do 100 čvorova; 1.000 je tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: obrnut preorder",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), us = (v) => num(Math.round(v / 10) / 100);
        const r = at("random", 100), left = at("left", 100), right = at("right", 100), names = { recursive: "rekurzija", flagged_stack: "stek sa oznakom", morris: "Moris" }, kinds = { random: "nasumičan oblik", right: "lanac udesno", left: "lanac ulevo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].filter((b) => b.n <= 100).flatMap((b) => Object.keys(names).filter((s) => b[s] < b.reversed_preorder * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${num(Math.round(b[s]))} prema ${num(Math.round(b.reversed_preorder))} ns`)));
        return `<p>Sva četiri rešenja su linearna, pa odlučuje merenje. Za 100 čvorova obrnut preorder je na nasumičnom stablu izjednačen sa rekurzijom (${us(r.reversed_preorder)} prema ${us(r.recursive)} µs), a na lancima je brži: ${x(left.recursive, left.reversed_preorder)} puta ulevo i ${x(right.recursive, right.reversed_preorder)} puta udesno. Uz to ne zavisi od stack-a programa.</p>
        <ul><li><b>Zašto ne rekurzija:</b> najkraća je, ali na lancu otvara sto poziva, dok obrnut preorder na steku drži jedan čvor.</li>
        <li><b>Zašto ne stek sa oznakom:</b> svaki čvor dvaput prođe kroz stek, pa na nasumičnom stablu traje ${x(r.flagged_stack, r.reversed_preorder)} puta duže. Vredi samo kad rezultat treba davati čvor po čvor, u pravom redu.</li>
        <li><b>Zašto ne Moris:</b> ne troši memoriju, ali je najsporiji: ${x(r.morris, r.reversed_preorder)} puta na nasumičnom stablu, jer svaku ivicu prođe tri puta i piše po stablu.</li>
        <li><b>Gde izabrano gubi</b> (do 100 čvorova, za više od 5 %): ${loses.length ? `${loses.join("; ")}. Kod sasvim malih stabala preteže jedno zauzimanje memorije za stek, a rekurzija ga nema.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Šta čvor čeka", `
          <p>Kod tri osnovna redosleda razlikuje se koliko čvor čeka posle prvog susreta. Od toga zavisi koliko je teško rešenje bez rekurzije.</p>
          <table><thead><tr><th>redosled</th><th>čvor čeka</th><th>petlja sa stekom</th></tr></thead><tbody>
          <tr><td>preorder (144)</td><td>ništa</td><td>skini, zapiši, stavi decu</td></tr>
          <tr><td>inorder (94)</td><td>levo podstablo</td><td>silazak levo, preci na steku</td></tr>
          <tr><td>postorder (145)</td><td>oba podstabla</td><td>oznaka posete, ili obrnut preorder</td></tr></tbody></table>
          <p>Obrnut preorder zaobiđe čekanje: radi kao najlakši redosled, a cenu plaća jednim okretanjem na kraju.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Treba ceo niz:</b> obrnut preorder.</li>
          <li><b>Treba čvor po čvor, u pravom redu</b> (brisanje dok se obilazi, iterator): stek sa oznakom.</li>
          <li><b>Stablo od svega nekoliko čvorova, mnogo puta zaredom:</b> rekurzija, jer ne zauzima memoriju za stek.</li>
          <li><b>Memorije zaista nema:</b> Moris, ako niko drugi ne koristi stablo.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek sa poslednjim zapisanim.</b> Umesto oznake uz svaki čvor pamti se samo poslednji zapisani čvor: ako je to desno dete čvora na vrhu, ili desnog deteta nema, čvor je na redu. Manje memorije od oznake, ali ista ideja: razlikovati prvi i drugi susret.</li>
          <li><b>Dva steka.</b> Drugi stek umesto okretanja niza; isto što i obrnut preorder.</li>
          <li><b>Moris sa obrtanjem veza.</b> Ivica se okreće menjanjem desnih veza, umesto u rezultatu. Ista ideja, samo više pisanja po stablu.</li></ul>`],
      ],
    },
  });
})();
