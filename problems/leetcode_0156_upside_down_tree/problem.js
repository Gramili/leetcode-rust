// Binary Tree Upside Down: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;

  // ---------- zajedničko crtanje ----------
  // Levo je staro stablo, desno novo. Čvor stoji na starom mestu dok ga rešenje ne preveže, a zatim na
  // svom mestu u gotovom stablu. Okrenuti deo je uvek podstablo gotovog, pa se ništa ne pomera dvaput.
  const MAX_SPINE = 5, SIZE = 36, OLD = { x: 200, y: 64, width: 300, dy: 50, dx: 52 }, NEW = { x: 560, y: 64, width: 300, dy: 50, dx: 52 };
  const spineOf = (root) => { const s = []; for (let n = root; n; n = n.left) s.push(n); return s; };
  /** Gotovo stablo kao novi objekti: koren je dno grane, desno idu ostali čvorovi grane, levo njihova braća. */
  function flipped(root) {
    const s = spineOf(root);
    let built = null;
    s.forEach((n, k) => { const r = k ? s[k - 1].right : null; built = { id: n.id, val: n.val, left: r && { id: r.id, val: r.val, left: null, right: null }, right: built }; });
    return built;
  }
  const info = (root) => {
    const s = spineOf(root), all = [...s, ...s.map((n) => n.right).filter(Boolean)];
    return { s, all, val: Object.fromEntries(all.map((n) => [n.id, n.val])), old: tree.place(root, OLD), now: tree.place(flipped(root), NEW) };
  };
  const label = (key, x, y, t) => mark.text(key, x, y, t, { anchor: "middle", cls: "label", size: 14 });
  const counter = (t) => mark.text("count", W / 2, 22, t, { anchor: "middle", cls: "label", size: 15 });
  const empty = () => mark.text("none", W / 2, 140, "prazno stablo", { anchor: "middle", cls: "label", size: 18 });
  /** Ivica između dva čvora; ključ je par, pa se ista veza okrenuta naopako pomeri, a ne nestane. */
  function edge(a, b, pa, pb, state) {
    const ang = Math.atan2(pb.y - pa.y, pb.x - pa.x), r = SIZE / 2 + 1;
    return mark.link(`e${Math.min(a, b)}-${Math.max(a, b)}`, pa.x + r * Math.cos(ang), pa.y + r * Math.sin(ang), pb.x - r * Math.cos(ang), pb.y - r * Math.sin(ang), { state });
  }
  /**
   * f.moved: id-jevi na novom mestu; f.edges: [roditelj, dete, stanje] koje sada postoje; f.look(id): stanje čvora;
   * f.sub: id -> natpis ispod čvora. Sve ostalo je na starom mestu.
   */
  function board(root, f) {
    if (!root) return [empty()];
    const { all, val, old, now } = info(root), m = [label("lo", OLD.x, 34, "staro stablo"), label("ln", NEW.x, 34, "novo stablo")];
    const at = (id) => (f.moved.includes(id) ? now.get(id) : old.get(id));
    for (const [p, c, state] of f.edges) m.push(edge(p, c, at(p), at(c), state));
    for (const n of all) { const p = at(n.id); m.push(mark.cell(`n${n.id}`, p.x - SIZE / 2, p.y - SIZE / 2, SIZE, SIZE, val[n.id], { round: true, size: 16, state: f.look(n.id), sub: f.sub?.[n.id] })); }
    return m;
  }
  /** Ivice starog stabla. */
  const oldEdges = (s) => s.flatMap((n) => [...(n.left ? [[n.id, n.left.id]] : []), ...(n.right ? [[n.id, n.right.id]] : [])]);
  /** Ivice okrenutog dela, kad su prevezani čvorovi grane od k do dna. */
  const newEdges = (s, k, state = "seen") => s.slice(k + 1).flatMap((n, i) => { const p = s[k + i], r = p.right; return [[n.id, p.id, state], ...(r ? [[n.id, r.id, state]] : [])]; });
  /** Ivice okrenutog dela kad su prevezani čvorovi grane od vrha do k (obrtanje odozgo). */
  const topEdges = (s, k, state = "seen") => s.slice(1, k + 1).flatMap((n, i) => { const p = s[i], r = p.right; return [[n.id, p.id, state], ...(r ? [[n.id, r.id, state]] : [])]; });
  const answerOf = (root) => tree.format(flipped(root));

  function parseTree(text) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = [], walk = (n) => { if (n) { all.push(n); walk(n.left); walk(n.right); } };
    walk(root);
    if (all.length > 10) throw new Error("stablo: zadatak dozvoljava najviše 10 čvorova.");
    if (all.some((n) => n.val < 1 || n.val > 10)) throw new Error("stablo: vrednosti su od 1 do 10.");
    for (const n of all) if (n.right && (!n.left || n.right.left || n.right.right)) throw new Error(`stablo: desno dete čvora ${n.val} mora da bude list i da ima levog brata.`);
    if (spineOf(root).length > MAX_SPINE) throw new Error(`stablo: za prikaz leva grana sme da ima najviše ${MAX_SPINE} čvorova.`);
    return root;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stablo naopako", height: 330,
    lead: "Dato je binarno stablo u kom je svaki desni čvor list sa levim bratom, ili ga nema. Treba ga okrenuti naopako: levo dete postaje roditelj, bivši roditelj postaje njegovo desno dete, a bivši desni brat njegovo levo dete.",
    frames(p) {
      const { root } = p, f = [];
      if (!root) { f.push({ moved: [], edges: [], look: () => "idle", hl: [], answer: "", say: "Stablo je prazno, i takvo ostaje. Odgovor je prazno stablo." }); return f; }
      const { s, val } = info(root), h = s.length, ids = s.map((n) => n.id), all = info(root).all.map((n) => n.id), rights = s.map((n) => n.right).filter(Boolean);
      f.push({ moved: [], edges: oldEdges(s).map((e) => [...e, "idle"]), look: () => "idle", hl: [], say: `Stablo ima ${nodesOf(all.length)}. Oblik je uvek isti: <b>leva grana</b> od korena naniže, i uz nju po neki desni list.${rights.length ? "" : " Ovde desnih listova nema, pa je stablo samo lanac ulevo."}` });
      f.push({ moved: [], edges: oldEdges(s).map(([a, b]) => [a, b, ids.includes(b) ? "active" : "idle"]), look: (id) => (ids.includes(id) ? "active" : "idle"), hl: [], say: `Leva grana je ${s.map((n) => n.val).join(" → ")}. Njeno dno, ${s[h - 1].val}, postaje novi koren, a grana se čita odozdo: svaki čvor dobija svog bivšeg roditelja za desno dete.` });
      f.push({ moved: all, edges: newEdges(s, 0, "found"), look: () => "found", answer: answerOf(root), hl: [], say: h > 1 ? `Gotovo: ${s.slice().reverse().map((n) => n.val).join(" → ")} je sada desna ivica. ${rights.length ? `Desni listovi su prešli levo, i to <b>za jedan nivo niže</b>: ${val[rights[0].id]} je bio brat čvora ${s[1].val}, a sada mu je dete.` : ""} Isti čvorovi, samo drugačije povezani.` : "Jedan čvor nema šta da okrene: on je i stari i novi koren." });
      return f;
    },
    draw: (f, { root }) => board(root, f),
    article: [
      ["Zadatak svojim rečima", `
        <p>Uslov o desnim čvorovima kaže da stablo izgleda kao ${concept("povezana-lista", "lista")} ulevo, a uz neke čvorove te liste visi po jedan desni list. Okretanje naopako je onda <b>obrtanje te liste</b>: dno grane postaje vrh, a svaki čvor pokazuje na onoga ko je bio iznad njega. Desni list samo prati svog brata, i spušta se kod njega levo.</p>
        <p>Primer sa LeetCode-a:</p>
        <pre>[1, 2, 3, 4, 5]   ->   [4, 5, 2, null, null, 3, 1]
[]                ->   []
[1]               ->   [1]</pre>`],
      ["Šta je teško", `
        <p>Svaki čvor grane menja obe veze, a stara veza ulevo je jedini put do ostatka stabla. Ko je prepiše pre nego što je sačuva, izgubi sve ispod. Zato sva tri rešenja rade isto prevezivanje, a razlikuju se samo po tome kako čuvaju ono što još nije obrađeno: u rekurziji, u nizu, ili u dve promenljive.</p>
        <p>Druga zamka je brat: on ne ide kod svog roditelja nego kod svog <b>brata</b>, dakle levog deteta tog roditelja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10.</li><li>Vrednosti su od 1 do 10 i smeju da se ponavljaju.</li><li>Svaki desni čvor ima levog brata i nema dece.</li></ul>
        <p class="note">Zadatak je na LeetCode-u samo za pretplatnike (premium). Tekst i ograničenja su napisani po sećanju, a rešenja nisu slata na LeetCode.</p>`],
      ["Srodni zadaci", `
        <p>Obrtanje liste je zadatak <a href="../leetcode_0092_reverse_list_2/index.html">92</a>, a izmenu stabla u mestu ima i zadatak <a href="../leetcode_0114_flatten_tree/index.html">114</a>. Ovde se obe stvari spoje: stablo je, po obliku, lista.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursion", title: "Prvo se okrene sve ispod", height: 330,
    time: "O(n)", space: "O(h)",
    lead: "Poziv za čvor prvo okrene sve ispod njegovog levog deteta. Kad se vrati, levo dete je najniži čvor desne ivice novog stabla, pa mu se samo dodaju brat levo i roditelj desno.",
    pro: "Najkraće rešenje; posao svakog nivoa je dva reda", con: "Jedan otvoren poziv po čvoru leve grane",
    why: [["Prednost", "Tačnost se vidi odmah: poziv ispod vrati gotovo stablo, a ovaj doda jedan sprat."], ["Mana", "Stek raste sa dužinom grane, i merenje pokazuje da je dvostruko sporije od obrtanja u hodu."]],
    frames(p) {
      const { root } = p, f = [];
      if (!root) { f.push({ moved: [], edges: [], look: () => "idle", done: true, answer: "", hl: ["root.map(flip)"], say: `Koren je ${code("None")}, pa ${code("map")} ni ne pozove ${code("flip")}.` }); return f; }
      const { s } = info(root), h = s.length, ids = s.map((n) => n.id);
      const rightEdges = (k) => s.slice(0, k).flatMap((n) => (n.right ? [[n.id, n.right.id, "idle"]] : []));
      // Silazak: veza ulevo se skine, a dete drži lokalna promenljiva `left`.
      for (let k = 0; k < h - 1; k++) {
        const edges = [...s.slice(0, k + 1).map((n, i) => [n.id, s[i + 1].id, "dim"]), ...oldEdges(s.slice(k + 1)).map((e) => [...e, "idle"]), ...rightEdges(k + 1)];
        f.push({ moved: [], edges, look: (id) => (id === s[k].id ? "active" : ids.indexOf(id) >= 0 && ids.indexOf(id) < k ? "compare" : "idle"), sub: { [s[k].id]: "node" }, open: k + 1, hl: ["let Some(left) = node.borrow_mut().left.take() else {", "let new_root = flip(Rc::clone(&left));"], say: k === 0 ? `Poziv za koren, ${s[0].val}. Levo dete se iznese iz čvora (veza je sada prigušena: drži je samo promenljiva ${code("left")}), i poziva se ${code("flip")} za njega. Ovaj poziv čeka da se sve ispod okrene.` : `Poziv za ${s[k].val}: isto, levo dete ${s[k + 1].val} se iznese, i ide se niže. Otvorenih poziva: ${k + 1}.` });
      }
      let moved = [s[h - 1].id];
      const downDim = (k) => s.slice(0, k).map((n, i) => [n.id, s[i + 1].id, "dim"]);
      f.push({ moved: [...moved], edges: [...downDim(h - 1), ...rightEdges(h - 1)], look: (id) => (id === s[h - 1].id ? "active" : ids.includes(id) ? "compare" : "idle"), sub: { [s[h - 1].id]: "new_root" }, open: h, hl: ["return node;"], say: h > 1 ? `${s[h - 1].val} nema levo dete: to je dno grane. Ovaj poziv odmah vraća sam čvor, i on je <b>novi koren</b>. Sada se pozivi zatvaraju jedan po jedan, odozdo.` : `${s[0].val} nema levo dete, pa je on sam i novi koren.` });
      for (let k = h - 2; k >= 0; k--) {
        const n = s[k], c = s[k + 1];
        moved = [...moved, n.id, ...(n.right ? [n.right.id] : [])];
        f.push({ moved: [...moved], edges: [...downDim(k), ...rightEdges(k), ...newEdges(s, k)], look: (id) => (id === n.id ? "active" : id === c.id ? "compare" : moved.includes(id) ? "seen" : "idle"), sub: { [n.id]: "node", [c.id]: "left" }, open: k + 1, hl: ["child.left = node.borrow_mut().right.take();", "child.right = Some(node);"], say: `Povratak u poziv za ${n.val}. Njegovo levo dete ${c.val} je sada najniži čvor desne ivice novog stabla, i obe veze su mu prazne. ${n.right ? `Brat ${n.right.val} prelazi kod njega levo` : "Brata nema, pa levo ostaje prazno"}, a ${n.val} ide desno.${k === h - 2 ? " Nijedna veza se ne gubi: levo dete je pre silaska izneto u promenljivu." : ""}` });
      }
      f.push({ moved: [...moved], edges: newEdges(s, 0, "found"), look: () => "found", done: true, answer: answerOf(root), open: 0, hl: ["root.map(flip)"], say: `Svi pozivi su zatvoreni, a ${code("new_root")} je kroz sve njih stigao do vrha nepromenjen: ${s[h - 1].val}.` });
      return f;
    },
    draw: (f, { root }) => [...(root ? [counter(f.done ? "gotovo" : `otvorenih poziva: ${f.open}`)] : []), ...board(root, f)],
    article: [
      ["Ideja", `
        <p>${concept("rekurzija", "Rekurzija")} niz levu granu: ${code("flip(node)")} vraća koren okrenutog podstabla. Ako čvor nema levo dete, on je dno i sam je odgovor. Inače se prvo okrene ono ispod levog deteta, pa se levom detetu dodaju dve veze: levo brat, desno roditelj.</p>`],
      ["Zašto je tačno", `
        <p>Posle poziva za levo dete ${code("left")}, ono je u okrenutom podstablu na samom dnu desne ivice, i obe veze su mu prazne: levu mu je skinuo sopstveni poziv, a desno se ništa nije ni upisalo. Zato upis brata i roditelja ne briše ništa. Roditelj je takođe prazan: levu vezu je izgubio na početku, a desnu ovde predaje.</p>`],
      ["Redosled je ključan", `
        <p>Veza ulevo se skida <b>pre</b> poziva, jer će levo dete posle pokazivati nazad na roditelja. Da je ostala, roditelj i dete bi pokazivali jedan na drugog, a sa ${code("Rc")} takav krug ne bi nikad bio oslobođen.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan poziv po čvoru grane, i u svakom stalan broj upisa.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive, gde je h dužina leve grane. Za 10 čvorova iz zadatka to je najviše 10 poziva, ali za granu od milion čvorova stek ne bi bio dovoljan.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let Some(left) = ... else { return node; }")} spaja dva slučaja u jedan red: iznese dete ako postoji, a inače završi. Vidi ${concept("let-else", "let else")}.</li>
        <li>${code("take")} iznese vrednost i ostavi ${code("None")}, pa se jednim potezom veza i sačuva i obriše. Vidi ${concept("take", "take")}.</li>
        <li>${code("Rc::clone(&left)")} ide u poziv, a original ostaje ovde, da bi se po povratku izmenilo isto dete. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("drop(child)")} završi izmenu pre nego što se ${code("new_root")} vrati: inače bi pozajmica nad ${code("left")} živela duže od samog ${code("left")}.</li></ul>`],
    ],
  };

  // ---------- 2. niz leve grane ----------
  const VEC_Y = 300;
  const listed = {
    id: "niz", tab: "2. Niz grane", name: "Niz leve grane", file: "spine_stack", title: "Grana u niz, pa parovi odozdo", height: 350,
    time: "O(n)", space: "O(h)",
    lead: "Prvi prolaz prepiše levu granu u niz i usput skine veze ulevo. Drugi prolaz ide kroz parove (roditelj, dete) od dna ka vrhu, i svakom detetu da brata levo i roditelja desno.",
    pro: "Bez rekurzije: dugačka grana ne može da prepuni stack", con: "Niz od h veza, i dva prolaza umesto jednog",
    why: [["Prednost", "Isti posao kao rekurzija, ali stek je obična memorija na heap-u."], ["Mana", "Najsporije za male ulaze: niz se zauzima na heap-u i svaki čvor se dira dvaput."]],
    frames(p) {
      const { root } = p, f = [];
      if (!root) { f.push({ moved: [], edges: [], vec: [], look: () => "idle", done: true, answer: "", hl: ["spine.pop()"], say: `Petlja se ne izvrši, niz ostaje prazan, a ${code("pop")} vraća ${code("None")}.` }); return f; }
      const { s } = info(root), h = s.length, ids = s.map((n) => n.id);
      const rightEdges = (k) => s.slice(0, k).flatMap((n) => (n.right ? [[n.id, n.right.id, "idle"]] : []));
      f.push({ moved: [], edges: oldEdges(s).map((e) => [...e, "idle"]), vec: [], look: () => "idle", hl: ["let mut spine = Vec::new();"], say: "Prvi prolaz samo prepisuje: niz će imati čvorove leve grane, od korena naniže." });
      for (let k = 0; k < h; k++) {
        const vec = ids.slice(0, k + 1);
        f.push({ moved: [], edges: [...oldEdges(s.slice(k + 1)).map((e) => [...e, "idle"]), ...rightEdges(k + 1)], vec, look: (id) => (id === s[k].id ? "active" : vec.includes(id) ? "compare" : "idle"), hl: ["at = node.borrow_mut().left.take();", "spine.push(node);"], say: k === 0 ? `Koren ${s[0].val} ide u niz, a veza ka levom detetu se istovremeno skida. Do njega sada vodi samo ${code("at")}.` : k === h - 1 ? `${s[k].val} nema levo dete, pa ${code("at")} postaje ${code("None")}. Niz ima celu granu: ${nodesOf(h)}.` : `${s[k].val} u niz, veza ulevo se skida.` });
      }
      let moved = [s[h - 1].id];
      for (let k = h - 2; k >= 0; k--) {
        const n = s[k], c = s[k + 1];
        moved = [...moved, n.id, ...(n.right ? [n.right.id] : [])];
        f.push({ moved: [...moved], edges: [...rightEdges(k), ...newEdges(s, k)], vec: ids, pair: [k, k + 1], look: (id) => (id === c.id ? "active" : id === n.id ? "compare" : moved.includes(id) ? "seen" : "idle"), hl: ["for pair in spine.windows(2).rev() {", "open.left = parent.borrow_mut().right.take();", "open.right = Some(Rc::clone(parent));"], say: k === h - 2 ? `Drugi prolaz, od <b>poslednjeg</b> para: roditelj ${n.val}, dete ${c.val}. Dete dobija ${n.right ? `brata ${n.right.val} levo` : "prazno levo, jer brata nema"} i roditelja desno. Odozgo ne bi išlo: dete bi izgubilo svog desnog sina pre nego što ga preda svom detetu.` : `Par ${n.val}, ${c.val}: ${n.right ? `${n.right.val} levo` : "levo prazno"}, ${n.val} desno.` });
      }
      f.push({ moved: [...moved], edges: newEdges(s, 0, "found"), vec: ids.slice(0, -1), look: () => "found", done: true, answer: answerOf(root), hl: ["spine.pop()"], say: `${code("pop")} vadi poslednji element niza, dno grane ${s[h - 1].val}, i to je novi koren. Ostatak niza se oslobodi, a čvorovi ostaju, jer ih drže nove veze.` });
      return f;
    },
    draw(f, { root }) {
      if (!root) return [empty()];
      const { s, val } = info(root), n = s.length, step = 52, x0 = W / 2 - ((n - 1) * step) / 2;
      return [...board(root, f), label("lv", W / 2, VEC_Y - 12, "spine"),
        ...f.vec.map((id, i) => mark.cell(`v${i}`, x0 + i * step - 20, VEC_Y, 40, 32, val[id], { size: 15, state: f.done ? "found" : f.pair?.includes(i) ? (i === f.pair[1] ? "active" : "compare") : "seen" }))];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija pamti granu u otvorenim pozivima. Isto se može zapisati u običan ${concept("vec", "Vec")}: prvi prolaz ga napuni odozgo, a drugi ga čita odozdo, kao što se pozivi zatvaraju.</p>`],
      ["Zašto odozdo", `
        <p>Dete u paru dobija desnog sina svog roditelja i time gubi sopstvenog desnog sina. Taj sin pripada sledećem paru niže. Kad se ide odozdo, niži par je već obrađen i sin je već predat, pa ga ništa ne briše. Zato ${code("windows(2).rev()")}, a ne samo ${code("windows(2)")}. Prva verzija ovog rešenja je imala baš tu grešku, i otkrio ju je test sa dugačkom granom.</p>`],
      ["Zašto je tačno", `
        <p>U prvom prolazu se skidaju sve veze ulevo, a čvorove drži niz. U drugom svaki par upiše tačno dve veze koje u gotovom stablu postoje: dete → brat i dete → roditelj. Svaka veza gotovog stabla pripada tačno jednom paru, pa posle poslednjeg para stablo je gotovo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor grane jednom u niz, i svaki par jednom.</p>
        <p><b>Memorija, O(h).</b> Niz od h veza po 8 bajtova. Za 10 čvorova je to 80 bajtova, ali za njih se ipak traži memorija od alokatora, a to je kod malih ulaza veći deo posla.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("windows(2)")} daje parove suseda kao isečke, a ${code("rev")} ih okrene. Vidi ${concept("windows", "windows")} i ${concept("rev", "rev")}.</li>
        <li>U paru se otvara dete sa ${code("borrow_mut")}, a roditelj samo za ${code("take")} desnog sina, u istom redu. Dva različita ${code("RefCell")}-a smeju da budu otvorena istovremeno. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${code("spine.pop()")} vraća ${code("Option")}, pa je prazno stablo rešeno bez posebne provere.</li></ul>`],
    ],
  };

  // ---------- 3. obrtanje u hodu ----------
  const reversing = {
    id: "u-hodu", tab: "3. Obrtanje u hodu", name: "Obrtanje u hodu", file: "reverse_in_place", title: "Kao obrtanje liste", height: 330, best: true, technique: ["Reversing a linked list", "In-place modification"],
    time: "O(n)", space: "O(1)",
    lead: "Leva grana se obrće kao povezana lista, odozgo, u jednom prolazu. Uz prethodni čvor pamti se još samo njegov desni sin, koji čeka da postane levo dete sledećeg.",
    pro: "Jedan prolaz, stalna memorija, i najbrže u svakom merenju", con: "Četiri promenljive koje se menjaju u tačno određenom redu",
    why: [["Prednost", "Ne zavisi od dužine grane ni po memoriji ni po steku."], ["Zamka", "Desni sin mora da se izvadi pre nego što se na njegovo mesto upiše prethodnik."]],
    frames(p) {
      const { root } = p, f = [];
      if (!root) { f.push({ moved: [], edges: [], look: () => "idle", done: true, answer: "", hl: ["while let Some(node) = current {"], say: `${code("current")} je odmah ${code("None")}, petlja se ne izvrši, i vraća se prazan ${code("done")}.` }); return f; }
      const { s } = info(root), h = s.length;
      f.push({ moved: [], edges: oldEdges(s).map((e) => [...e, "idle"]), look: () => "idle", sub: { [s[0].id]: "current" }, hl: ["let mut current = root;"], say: `Tri promenljive: ${code("current")} je sledeći čvor grane, ${code("done")} koren okrenutog dela, a ${code("waiting")} desni sin poslednjeg okrenutog. Na početku su ${code("done")} i ${code("waiting")} prazni.` });
      let moved = [];
      for (let k = 0; k < h; k++) {
        const n = s[k], next = s[k + 1], w = k ? s[k - 1].right : null;
        const before = [...oldEdges(s.slice(k + 1)).map((e) => [...e, "idle"]), ...topEdges(s, k - 1)];
        f.push({ moved: [...moved, ...(n.right ? [n.right.id] : [])], edges: before, look: (id) => (id === n.id ? "active" : id === n.right?.id ? "compare" : moved.includes(id) ? "seen" : "idle"), sub: { [n.id]: "node", ...(k ? { [s[k - 1].id]: "done" } : {}), ...(next ? { [next.id]: "current" } : {}), ...(n.right ? { [n.right.id]: "own_right" } : {}), ...(w ? { [w.id]: "waiting" } : {}) },
          hl: ["current = open.left.take();", "let own_right = open.right.take();"], say: k === 0 ? `Čvor ${n.val}. Prvo se iznesu <b>obe</b> stare veze: levo dete ${next ? next.val : "(nema ga)"} ide u ${code("current")}, da se ostatak grane ne izgubi, a desni sin ${n.right ? n.right.val : "(nema ga)"} u ${code("own_right")}. ${n.right ? `On se odmah crta na svom budućem mestu: biće levo dete čvora ${next.val}.` : ""}` : `Čvor ${n.val}: ${next ? `${code("current")} = ${next.val}` : `${code("current")} postaje ${code("None")}, ovo je dno`}, ${code("own_right")} = ${n.right ? n.right.val : "ništa"}.` });
        moved = [...moved, n.id, ...(n.right ? [n.right.id] : [])];
        f.push({ moved: [...moved], edges: [...oldEdges(s.slice(k + 1)).map((e) => [...e, "idle"]), ...topEdges(s, k)], look: (id) => (id === n.id ? "active" : id === n.right?.id ? "compare" : moved.includes(id) ? "seen" : "idle"), sub: { [n.id]: "done", ...(next ? { [next.id]: "current" } : {}), ...(n.right ? { [n.right.id]: "waiting" } : {}) },
          hl: ["open.left = waiting.take();", "open.right = done.take();", "waiting = own_right;", "done = Some(node);"], say: k === 0 ? `Sada se upisuje: levo ide ${code("waiting")}, a desno ${code("done")}. Oba su prazna, jer je koren u novom stablu list na dnu desne ivice. Zatim ${code("own_right")} prelazi u ${code("waiting")}, a ${n.val} postaje ${code("done")}.` : `${n.val} dobija levo ${w ? `brata ${w.val}` : "ništa (brata nema)"}, desno ${s[k - 1].val}, i postaje koren okrenutog dela.${k === 1 ? " To je isto kao u obrtanju liste, samo sa jednom promenljivom više." : ""}` });
      }
      f.push({ moved: [...moved], edges: newEdges(s, 0, "found"), look: () => "found", done: true, answer: answerOf(root), hl: ["while let Some(node) = current {"], say: `${code("current")} je ${code("None")} i petlja staje. ${code("done")} je ${s[h - 1].val}, dno stare grane, i to je odgovor. ${s[h - 1].right ? "" : `${code("waiting")} je prazan, jer dno grane nema desnog sina.`}` });
      return f;
    },
    draw: (f, { root }) => board(root, f),
    article: [
      ["Ideja", `
        <p>Leva grana je ${concept("povezana-lista", "lista")} preko veze ${code("left")}, a gotovo stablo je ista lista, obrnuta, preko veze ${code("right")}. To je ${concept("obrtanje-povezane-liste", "obrtanje povezane liste")}: idi od vrha, i svakom čvoru upiši prethodnika. Jedina razlika je desni sin, koji ne ostaje kod svog roditelja nego prelazi kod sledećeg čvora. Zato se pamti u još jednoj promenljivoj, ${code("waiting")}, tačno jedan korak.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: ${code("done")} je koren okrenutog dela, ${code("waiting")} je desni sin čvora ${code("done")} iz starog stabla, a ${code("current")} je ostatak grane, nedirnut. Korak uzme ${code("current")}, sačuva njegove dve stare veze, upiše dve nove i pomeri sve tri promenljive za jedan. Posle koraka isto važi, za jedan čvor dalje. Kad ${code("current")} postane ${code("None")}, okrenuto je sve.</p>`],
      ["Redosled koraka", `
        <p>Obe stare veze se vade pre nego što se upiše ijedna nova. Ko bi prvo upisao ${code("open.left = waiting")}, izgubio bi ostatak grane. Ko bi prvo upisao ${code("open.right = done")}, izgubio bi desnog sina. To je ista zamka kao kod obrtanja liste, samo udvojena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan korak po čvoru grane.</p>
        <p><b>Memorija, O(1).</b> Tri ${code("Option<Rc>")} i jedna privremena, ma koliko grana bila duga. U merenju je za 10 čvorova oko dvaput brže od rekurzije i oko četiri puta brže od niza grane.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("take")} se koristi četiri puta: svaki put se vrednost iznese, a na njenom mestu ostane ${code("None")}. Tako nijedan ${code("Rc")} nema više vlasnika nego što treba, i nijedan brojač se ne menja. Vidi ${concept("take", "take")}.</li>
        <li>${code("drop(open)")} završi izmenu pre nego što se ${code("node")} premesti u ${code("done")}. Dok je čvor pozajmljen, ne može da se preda dalje.</li>
        <li>${code("while let Some(node) = current")} premešta ${code("current")} u ${code("node")}, a već prvi red u petlji upisuje novu vrednost u ${code("current")}. Vidi ${concept("while-let", "while let")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 156, title: "Binary Tree Upside Down", difficulty: "Srednje", url: "https://leetcode.com/problems/binary-tree-upside-down/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: stablo oblika leve grane sa desnim listovima i ovo prevezivanje se u stvarnim podacima ne sreću",
      summary: "Okreni naopako stablo čiji su desni čvorovi listovi sa levim bratom (premium zadatak).",
      topics: ["Binary tree", "Recursion"],
      techniques: ["In-place modification", "Reversing a linked list", "Recursion"],
      structures: ["Binary tree", "Vec"],
      rust: ["borrow and borrow_mut", "let else", "Rc and RefCell", "rev", "take", "while let", "windows"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Grana od četiri", values: { t: "1, 2, 3, 4, 5, null, null, 6, 7" } },
        { label: "LeetCode 1", values: { t: "1, 2, 3, 4, 5" } },
        { label: "LeetCode 2, prazno", values: { t: "" } },
        { label: "LeetCode 3", values: { t: "1" } },
        { label: "Brat nedostaje", values: { t: "1, 2, null, 4, 5, 6" } },
        { label: "Samo lanac", values: { t: "1, 2, null, 3, null, 4" } },
        { label: "Sve jednako", values: { t: "7, 7, 7, 7, 7" } },
      ],
      parse: (q) => ({ root: parseTree(q.t) }),
      random(rnd) {
        const h = Math.floor(rnd() * (MAX_SPINE + 1)), v = () => 1 + Math.floor(rnd() * 10);
        let root = null;
        for (let k = h - 1; k >= 0; k--) root = { val: v(), left: root, right: root && rnd() < 0.6 ? { val: v(), left: null, right: null } : null };
        return { root: tree.parse(tree.format(root)) };
      },
      /** Nezavisno od scena: grana se pročita, pa se gotovo stablo sagradi po nivoima. */
      valid({ root }, ans) {
        const s = [], r = [];
        for (let n = root; n; n = n.left) { s.push(n.val); r.push(n.right ? n.right.val : null); }
        const out = [], q = [];
        let built = null;
        s.forEach((val, k) => { built = { val, left: k && r[k - 1] != null ? { val: r[k - 1], left: null, right: null } : null, right: built }; });
        q.push(built);
        for (const n of q) { out.push(n ? n.val : null); if (n) q.push(n.left, n.right); }
        while (out.length && out.at(-1) === null) out.pop();
        return out.map(String).join(", ") === ans;
      },
    },
    scenes: [task, recursive, listed, reversing],
    compare: {
      nLabel: "dužina leve grane", race: [3, 5, 10, 30, 100, 1000, 3000],
      layouts: [["full", "svaki čvor ima brata"], ["random", "brat kod svakog drugog"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija novo stablo. Pravljenje i oslobađanje stabla se ne mere. Zadatak dozvoljava najviše 10 čvorova, dakle granu do 10 (bez braće) ili do 5 (sa braćom); veće grane pokazuju samo kako rešenja rastu.",
      verdictTitle: "Izabrano: obrtanje u hodu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ns = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const f5 = at("full", 5), r10 = at("random", 10), big = at("full", 3000);
        const loses = ["full", "random"].flatMap((l) => bench[l].flatMap((b) => { const best = Math.min(b.recursion, b.spine_stack); return best < b.reverse_in_place * 0.9 ? [`${l}, n = ${num(b.n)}`] : []; }));
        return `<p>Jedino rešenje sa stalnom memorijom, i uz to najbrže na svakoj merenoj veličini. Za punu granu od 5 čvorova sa braćom (9 čvorova, skoro najveći ulaz zadatka) traje ${ns(f5.reverse_in_place)}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> isti broj upisa, ali svaki nivo plaća poziv i povratak, i stek raste sa granom. Za granu od 5 sa braćom ${ns(f5.recursion)}, ${x(f5.recursion, f5.reverse_in_place)} puta duže; za granu od 3.000 ${x(big.recursion, big.reverse_in_place)} puta.</li>
        <li><b>Zašto ne niz grane:</b> traži memoriju za niz i dira svaki čvor dvaput. Za granu od 5 ${ns(f5.spine_stack)}, ${x(f5.spine_stack, f5.reverse_in_place)} puta duže; za granu od 10 sa braćom kod svakog drugog ${x(r10.spine_stack, r10.reverse_in_place)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "nigde; nijedno drugo rešenje ni na jednoj veličini nije brže"}.</li></ul>`;
      },
      article: [
        ["Gde čeka ostatak grane", `
          <table><thead><tr><th>rešenje</th><th>neobrađeni deo čeka</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>u otvorenim pozivima</td><td>jedan poziv po čvoru grane</td></tr>
          <tr><td>niz grane</td><td>u nizu ${code("spine")}</td><td>h veza</td></tr>
          <tr><td>obrtanje u hodu</td><td>u ${code("current")}, a desni sin u ${code("waiting")}</td><td>ništa</td></tr></tbody></table>
          <p>Prva dva rešenja obrću odozdo, pa im treba cela grana pre prvog upisa. Treće obrće odozgo, kao listu, i zato mu je dovoljno da pamti jedan korak unazad.</p>`],
        ["Zašto je jednostavnije i brže", `
          <p>Obrtanje u hodu ne poziva funkcije, ne traži memoriju i ne menja nijedan brojač vlasnika: svaki ${code("Rc")} se samo premešta iz jedne promenljive u drugu. Rekurzija svakom nivou dodaje poziv i jedno ${code("Rc::clone")}, a niz još i zauzimanje memorije, i dva prolaza.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pravljenje novog stabla.</b> Prepisati vrednosti u nove čvorove je lako, ali zadatak traži iste čvorove, a nova memorija za n čvorova je skuplja od svega ostalog.</li>
          <li><b>Rekurzija koja vraća i novi koren i dno.</b> Ista ideja kao prvo rešenje, samo sa parom u povratku.</li>
          <li><b>Rotacije.</b> Okretanje liči na niz ${concept("rotacija-stabla", "desnih rotacija")}, ali rotacija ostavlja srednje podstablo kod spuštenog čvora, a ovde brat ide kod onog koji se diže. To nije isto prevezivanje.</li></ul>`],
      ],
    },
  });
})();
