// Binary Tree Inorder Traversal: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const list = (ids, val) => code(`[${ids.map((i) => val[i]).join(", ")}]`);

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 36, dy: 54, dx: 48 };
  /** Čvorovi pod rednim brojem iz zapisa, i vrednosti po istom broju. */
  const index = (root) => { const by = {}, val = {}; for (const n of tree.inorder(root)) { by[n.id] = n; val[n.id] = n.val; } return { by, val, order: tree.inorder(root).map((n) => n.id) }; };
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
  /** Nasumičan oblik u koji se vrednosti upisuju redom obilaska; zapis je isti kao u polju za unos. */
  function grow(values, rnd, room = MAX_LEVELS) {
    const half = 2 ** (room - 1) - 1, n = values.length;
    if (!n) return null;
    const from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
    return { val: values[at], left: grow(values.slice(0, at), rnd, room - 1), right: grow(values.slice(at + 1), rnd, room - 1) };
  }
  /** Nit od prethodnika do čvora. Susedne su kolone, pa između njih nema nikoga; malo je odmaknuta od grane. */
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
    id: "zadatak", tab: "Zadatak", title: "Levo, čvor, desno", height: 425,
    lead: "Dato je binarno stablo. Treba vratiti vrednosti svih čvorova, tako da ispred svakog čvora stoji sve iz njegovog levog podstabla, a iza njega sve iz desnog.",
    frames({ root }) {
      const { by, val, order } = index(root), f = [];
      f.push({ out: [], none: !root, hl: [], say: root ? "Stablo može da se čita na više načina. Ovde se traži redosled levo, čvor, desno (engleski: <i>inorder</i>), i to pravilo važi za svaki čvor, ne samo za koren." : "Stablo bez ijednog čvora je dozvoljeno. Rezultat je tada prazan niz." });
      order.forEach((id, i) => {
        const n = by[id], why = n.left && n.right ? `levo podstablo je već zapisano, a desno dolazi posle njega` : n.left ? "levo podstablo je već zapisano, a desnog nema" : n.right ? "levo nema nikoga, pa dolazi pre svog desnog podstabla" : "nema dece, pa nema ni čega da se čeka";
        f.push({ out: order.slice(0, i + 1), at: id, fresh: true, hl: [], say: `${i === 0 ? "Prvi je onaj do kog se dođe kad se od korena ide stalno levo: čvor" : "Na redu je čvor"} ${val[id]}: ${why}.` });
      });
      f.push({ out: order, done: true, none: !root, answer: order.map((i) => val[i]), hl: [], say: root ? `Rezultat je ${list(order, val)}. Na slici je svaki čvor u svojoj koloni, pa se rezultat dobija i prostim čitanjem stabla sleva nadesno.` : "Rezultat je prazan niz." });
      return f;
    },
    draw(f, { root }) { const { val } = index(root); return [...drawTree(root, look(f)), ...empty(f), ...output(f, root, val)]; },
    article: [
      ["Šta se traži", `
        <p>${concept("binarno-stablo", "Binarno stablo")} nema prirodan „prvi“ i „sledeći“ element kao niz, pa redosled mora da se dogovori. Ovaj zadatak je osnovna vežba za ${concept("obilazak-stabla", "obilazak stabla")}: poseti svaki čvor tačno jednom, i to dogovorenim redom.</p>
        <p>Pravilo je kratko, ali se primenjuje na svakom nivou. Zato nije dovoljno zapisati levo dete, pa čvor: pre čvora mora da dođe <b>celo</b> njegovo levo podstablo.</p>`],
      ["Kako se čita ulaz", `
        <p>Stablo se zadaje nivo po nivo, sleva nadesno, a ${code("null")} znači da na tom mestu nema čvora. Deca praznog mesta se ne pišu. U zapisu ${code("1, null, 2, 3")} trojka je zato levo dete dvojke, a ne nečije dete sa praznog mesta.</p>`],
      ["U čemu je teškoća", `
        <p>Veze u stablu vode samo naniže. Kad se iz čvora siđe levo, on još nije zapisan, i kasnije mora da se vrati do njega. Pitanje je gde se pamti put nazad, a svako od tri rešenja odgovara drugačije:</p>
        <ul><li>rekurzija ga ostavlja na stack-u programa;</li><li>drugo rešenje ima sopstveni stek;</li><li>Morisov obilazak ga upiše u samo stablo.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Koren sme da bude ${code("None")}.</li>
        <li><b>Čvor sa samo jednim detetom.</b> Kad levog deteta nema, čvor je odmah na redu, i to pre desnog.</li>
        <li><b>Jednake vrednosti.</b> Dozvoljene su, pa se čvorovi ne smeju prepoznavati po vrednosti.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 100.</li><li>Vrednosti su od −100 do 100.</li></ul>
        <p>Stablo nije obavezno ${concept("binarno-stablo-pretrage", "stablo pretrage")}. Kad jeste, rezultat je uređen niz, i na tome počivaju zadaci <a href="../leetcode_0098_validate_bst/index.html">98</a> i <a href="../leetcode_0099_recover_bst/index.html">99</a>.</p>
        <p>Na LeetCode-u uz zadatak stoji i dodatno pitanje: rekurzivno rešenje je lako, a može li bez rekurzije? Na to odgovaraju drugo i treće.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Pravilo prepisano u kod", height: 425, best: true, technique: ["Tree traversal", "Recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Funkcija obiđe levo podstablo tako što pozove samu sebe, zapiše čvor, pa na isti način obiđe desno. Put nazad pamti sam jezik.",
    pro: "Tri reda koji čitaju isto kao i tekst zadatka", con: "Dubina poziva je visina stabla, pa vrlo dugačak lanac može da prepuni stack",
    why: [["Prednost", "Čvorovi se samo čitaju, pa se nijedan brojač vlasnika ne menja."], ["Mana", "Za stabla duboka desetine hiljada nivoa treba drugo rešenje."]],
    frames({ root }) {
      const { val } = index(root), f = [], open = [], out = [];
      let first = true, sawNone = false, sawWrite = false;
      const snap = (o) => f.push({ open: [...open], path: [...open], out: [...out], ...o });
      snap({ none: !root, hl: ["let mut out = Vec::new();"], say: "Rezultat je jedan niz koji svi pozivi dele. Da svaki poziv vraća svoj, isti brojevi bi se prepisivali na svakom nivou." });
      const visit = (n, side, up) => {
        open.push(n.id);
        const next = n.left ? `Pre njega dolazi levo podstablo, pa se poziva funkcija za ${n.left.val}.` : sawNone ? "Levo nema nikoga." : `Levo nema nikoga: taj poziv dobija ${code("None")} i odmah se vraća.`;
        if (!n.left) sawNone = true;
        snap({ at: n.id, hl: ["let node = node.borrow();", ...(n.left ? ["visit(&node.left, out);"] : [])], say: `${first ? `Prvi poziv dobija koren, ${n.val}.` : `Poziv za čvor ${n.val}, ${side} dete čvora ${up}.`} ${next}` });
        first = false;
        if (n.left) visit(n.left, "levo", n.val);
        out.push(n.id);
        snap({ at: n.id, fresh: true, hl: ["out.push(node.val);", ...(n.right ? ["visit(&node.right, out);"] : [])], say: `${n.left ? `Levo podstablo čvora ${n.val} je gotovo` : `Ispred čvora ${n.val} nema ničega`}, pa se ${n.val} zapisuje.${sawWrite ? "" : " Ovaj red stoji između dva poziva, i baš zato je redosled levo, čvor, desno."} ${n.right ? `Sada je na redu desno podstablo.` : "Desno nema nikoga, pa se poziv završava."}` });
        sawWrite = true;
        if (n.right) visit(n.right, "desno", n.val);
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
        <p>Podstablo je i samo stablo. Pravilo „levo, čvor, desno“ zato može da se primeni na njega bez ikakve izmene, i to je posao za ${concept("rekurzija", "rekurziju")}: funkcija dva puta pozove samu sebe, a između ta dva poziva zapiše čvor.</p>
        <p>Pomeranjem tog jednog reda dobijaju se i ostala dva redosleda: ispred oba poziva je ${code("preorder")}, a iza oba ${code("postorder")}.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po veličini stabla. Za prazno stablo se ne zapiše ništa, što je tačno. Ako funkcija ispravno obilazi sva manja stabla, onda ispravno obiđe levo i desno podstablo, jer su oba manja od celog. Između njih stoji čvor, pa je i ceo redosled ispravan.</p>
        <p>Svaki čvor se zapiše tačno jednom: do njega vodi samo jedna veza, ona od roditelja.</p>`],
      ["Zašto funkcija prima mesto, a ne čvor", `
        <p>Parametar je ${code("&Option<...>")}, dakle mesto koje može da bude i prazno. Zahvaljujući tome, pre poziva ne mora da se pita da li dete postoji. Provera stoji na jednom mestu, na početku funkcije, i pokriva i prazno stablo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za n čvorova ima tačno 2n + 1 poziva: po jedan za svaki čvor i za svako od n + 1 praznih mesta. Za 100 čvorova to je 201 poziv.</p>
        <p><b>Memorija, O(h)</b>, gde je h visina. Istovremeno su otvoreni samo pozivi na putu od korena do tekućeg čvora. Za uravnoteženo stablo od 100 čvorova to je oko 7, a za lanac 100. Rezultat se ne računa.</p>`],
      ["Zamke", `
        <ul><li><b>Spajanje nizova.</b> Kraće izgleda funkcija koja vraća ${code("Vec")}, pa roditelj spoji levi, sebe i desni. Za lanac se tada isti brojevi prepisuju na svakom nivou, i vreme postaje O(n²).</li>
        <li><b>Dubina.</b> Ovde je najviše 100. Za lanac od stotina hiljada čvorova stek bi se prepunio, i program bi se prekinuo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.borrow()")} daje sadržaj čvora za čitanje. Pozajmica traje do kraja poziva, dakle i dok rade pozivi za decu. To ne smeta, jer svako dete ima svoj ${code("RefCell")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Nigde nema ${code("clone")}. Pošto se prosleđuju reference, brojači u ${concept("rc-i-refcell", "Rc")} ostaju netaknuti, i tu je glavna ušteda u odnosu na druga dva rešenja.</li>
        <li>${code("let Some(node) = spot else")} je ${concept("let-else", "let else")}: prazno mesto završi poziv, a ostatak funkcije ne mora da bude uvučen.</li>
        <li>Pomoćna funkcija je unutar glavne, pa na LeetCode može da se prenese sve odjednom.</li></ul>`],
    ],
  };

  // ---------- 2. sopstveni stek ----------
  const stacked = {
    id: "stek", tab: "2. Stek", name: "Sopstveni stek", file: "explicit_stack", title: "Rekurzija zapisana kao petlja", height: 425,
    time: "O(n)", space: "O(h)",
    lead: "Ide se levo dokle može, a svaki čvor usput ostaje na steku. Kad levo više nema nikoga, sa steka se skida onaj koji je na redu.",
    pro: "Dubina stabla ne zavisi od stack-a programa", con: "Svaki čvor mora da dobije još jednog vlasnika, a to znači izmenu brojača",
    why: [["Prednost", "Stek je na heap-u, pa i lanac od milion čvorova prolazi."], ["Mana", "Za ovako mala stabla samo dodaje posao."]],
    frames({ root }) {
      const { by, val } = index(root), f = [], open = [], out = [];
      const snap = (o) => f.push({ open: [...open], path: [...open], out: [...out], ...o });
      snap({ none: !root, hl: ["let mut current = root;"], say: root ? `${code("current")} je koren podstabla koje je sledeće na redu. Na početku je to celo stablo, a stek je prazan.` : `${code("current")} je prazno od samog početka.` });
      let cur = root, pushes = 0, pops = 0, rights = 0;
      for (;;) {
        while (cur) {
          open.push(cur.id);
          snap({ at: cur.id, hl: ["stack.push(node);"], say: pushes++ === 0 ? `Čvor ${cur.val} ne sme odmah da se zapiše, jer pre njega dolazi sve što je levo. Zato čeka na steku, a ide se ${cur.left ? `na levo dete, ${cur.left.val}` : "levo, gde nema nikoga"}.` : `I ${cur.val} ide na stek. ${cur.left ? `Dalje levo, na ${cur.left.val}.` : "Levo od njega nema nikoga, pa se silazak završava."}` });
          cur = cur.left;
        }
        if (!open.length) break;
        const n = by[open.pop()];
        out.push(n.id);
        snap({ at: n.id, fresh: true, hl: ["out.push(node.borrow().val);", "current = node.borrow().right.clone();"], say: `${pops++ === 0 ? `Sa vrha steka se skida ${n.val}. On je poslednji ušao, dakle najdublji je, i levo od njega više nema nezapisanih.` : `Sa steka se skida ${n.val}: njegovo levo podstablo je gotovo.`} ${n.right ? (rights++ ? `Dalje desno, na ${n.right.val}.` : `Sada dolazi njegovo desno podstablo, i od čvora ${n.right.val} sve kreće ispočetka.`) : "Desno nema nikoga, pa se odmah skida sledeći."}` });
        cur = n.right;
      }
      snap({ done: true, none: !root, answer: out.map((i) => val[i]), hl: ["let Some(node) = stack.pop() else {"], say: root ? `Stek je prazan, a desno nema više nikoga. Rezultat je ${list(out, val)}.` : "Nema ni čvora ni steka, pa se odmah vraća prazan niz." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, look(f)), ...empty(f), ...strip("s", 304, "stek, vrh je desno", f.open.map((i) => val[i]), Math.max(1, levels(root)), { look: (i) => ({ state: i === f.open.length - 1 ? "active" : "compare" }) }), ...output(f, root, val)];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija koristi stack programa da zapamti gde treba da se vrati. Ovde taj posao radi obična promenljiva, ${concept("stek", "stek")} u kom su čvorovi koji čekaju. Redosled posete je potpuno isti.</p>
        <p>Na steku nisu svi preci tekućeg čvora, nego samo oni od kojih se otišlo <b>levo</b>. Od kog se otišlo desno, taj je već zapisan i više nije potreban.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog skidanja važi: sve što je levo od čvora na vrhu steka već je zapisano. U početku to obezbeđuje silazak do kraja levo. Posle skidanja čvora prelazi se u njegovo desno podstablo. Kad se i ono završi, na vrhu je najbliži predak od kog se otišlo levo, a njegovo levo podstablo je upravo obiđeno celo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Petlja je u petlji, ali svaki čvor tačno jednom uđe na stek i tačno jednom izađe. Za 100 čvorova to je 200 operacija nad stekom.</p>
        <p><b>Memorija, O(h).</b> Najgori je lanac ulevo, gde su na steku svi čvorovi odjednom. Kod lanca udesno je na steku uvek najviše jedan, pa je ovde bolji od rekurzije.</p>`],
      ["Zamke", `
        <ul><li><b>Uslov za kraj.</b> Prazan stek sam po sebi nije kraj: posle skidanja korena je prazan, a desno podstablo tek čeka. Zato se stek proverava tek posle silaska levo.</li>
        <li><b>Zapisivanje pri ulasku.</b> Ko zapiše čvor kad ga stavi na stek, dobije drugi redosled, ${code("preorder")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.borrow().left.clone()")} kopira samo vezu, a ne podstablo: brojač u ${code("Rc")} poraste za jedan. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>Bez tog poziva ne ide. Referenca na dete bi zavisila od pozajmice čvora, a ona traje samo do kraja naredbe.</li>
        <li>${code("while let Some(node) = current")} uzima čvor iz promenljive, a telo petlje u nju odmah upiše sledeći. Kompajler proverava da je to urađeno pre novog kruga.</li>
        <li>Dodatni vlasnici nestanu kad nestanu i promenljive, pa stablo na kraju opet ima samo prvobitne.</li></ul>`],
    ],
  };

  // ---------- 3. Moris ----------
  const morris = {
    id: "moris", tab: "3. Moris", name: "Morisov obilazak", file: "morris", title: "Put nazad je upisan u stablo", height: 425,
    time: "O(n)", space: "O(1)",
    lead: "Pre silaska levo, poslednji čvor levog podstabla dobije privremenu vezu ka tekućem. Kad se kroz nju vrati, veza se briše.",
    pro: "Nikakva dodatna memorija, ma koliko stablo bilo duboko", con: "Svaki čvor sa levim detetom se poseti dvaput, a stablo se usput menja",
    why: [["Prednost", "Ne postoji dubina koja može da ga obori."], ["Mana", "Dok radi, niko drugi ne sme da koristi stablo."]],
    frames({ root }) {
      const { by, val } = index(root), f = [], out = [], threads = {};
      const snap = (o) => f.push({ out: [...out], threads: { ...threads }, ...o });
      snap({ none: !root, hl: ["let mut current = root;"], say: root ? "Nema ni steka ni rekurzije. Jedino što se pamti je tekući čvor, a put nazad će se upisivati u desne veze koje su prazne." : "Koren je prazan, pa nema ni šta da se obilazi." });
      let cur = root?.id, made = 0, plain = 0, cut = 0;
      while (cur != null) {
        const n = by[cur], right = () => threads[cur] ?? n.right?.id ?? null;
        if (!n.left) {
          out.push(cur);
          const nit = threads[cur] != null, to = right();
          snap({ at: cur, fresh: true, use: nit ? cur : null, hl: ["let Some(left) = left else {"], say: `Levo od čvora ${n.val} nema nikoga, pa se odmah zapisuje. ${nit ? (plain++ ? `Nit vodi nazad u ${val[to]}.` : `Njegova desna veza nije obično dete, nego nit ostavljena ranije. Ona vodi nazad u ${val[to]}, bez ikakvog steka.`) : to != null ? `Dalje se ide desno, na ${val[to]}.` : "Desno nema nikoga, pa je obilazak gotov."}` });
          cur = to;
          continue;
        }
        const walk = [n.left.id];
        while (by[walk.at(-1)].right) walk.push(by[walk.at(-1)].right.id);
        const last = walk.at(-1);
        if (threads[last] == null) {
          snap({ at: cur, path: walk, hl: ["let mut last = left.clone();", "Some(next) if !Rc::ptr_eq(&next, &node) => last = next,"], say: made ? `Čvor ${n.val} ima levo podstablo. Najdesniji u njemu je ${val[last]}.` : `Čvor ${n.val} ima levo podstablo, pa još ne sme da se zapiše. Traži se njegov prethodnik: od levog deteta se ide desno dokle može, i stiže se do ${val[last]}. On će biti zapisan tačno pre čvora ${n.val}.` });
          threads[last] = cur;
          snap({ at: cur, path: [last], use: last, hl: ["last.borrow_mut().right = Some(node.clone());", "current = Some(left);"], say: made++ ? `Prazna desna veza čvora ${val[last]} postaje nit ka ${n.val}. Silazi se na ${n.left.val}.` : `Desna veza čvora ${val[last]} je prazna, dakle ovde se dolazi prvi put. U nju se upiše nit ka ${n.val}, i tek onda se silazi levo, na ${n.left.val}.` });
          cur = n.left.id;
        } else {
          delete threads[last];
          out.push(cur);
          snap({ at: cur, path: [last], fresh: true, hl: ["last.borrow_mut().right = None;"], say: `${cut++ ? `Nit od ${val[last]} postoji, dakle levo podstablo čvora ${n.val} je gotovo.` : `Opet čvor ${n.val}, i opet se traži prethodnik. Ovog puta desna veza čvora ${val[last]} vodi baš u ${n.val}, a to znači da je levo podstablo već obiđeno.`} Nit se briše, ${n.val} se zapisuje${n.right ? `, i ide se desno, na ${n.right.val}` : threads[cur] != null ? `, i njegovom niti se ide u ${val[threads[cur]]}` : ". Desno nema nikoga"}.` });
          cur = right();
        }
      }
      snap({ done: true, none: !root, answer: out.map((i) => val[i]), hl: ["while let Some(node) = current {"], say: root ? `Nema više kuda. Rezultat je ${list(out, val)}, a sve niti su obrisane, pa je stablo isto kao na početku.` : "Petlja se ne izvrši nijednom, i rezultat je prazan niz." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root), keys = Object.keys(f.threads);
      return [...drawTree(root, look(f)), ...empty(f), ...keys.map((k) => thread(root, +k, f.threads[k], +k === f.use ? "active" : "compare")),
        mark.text("threads", W / 2, 314, keys.length ? `niti u stablu: ${keys.map((k) => `${val[k]} → ${val[f.threads[k]]}`).join(", ")}` : "u stablu nema nijedne niti", { anchor: "middle", cls: "label", size: 15 }), ...output(f, root, val)];
    },
    article: [
      ["Ideja", `
        <p>Čvor se zapisuje odmah posle poslednjeg čvora svog levog podstabla. Taj poslednji je najdesniji, pa mu je desna veza sigurno prazna. ${concept("morisov-obilazak", "Morisov obilazak")} u nju privremeno upiše put nazad.</p>
        <p>Stablo ima n čvorova i 2n veza, a koristi ih samo n − 1. Praznog mesta, dakle, uvek ima dovoljno.</p>`],
      ["Kako se zna koji je put po redu", `
        <p>Kroz čvor sa levim detetom se prolazi dvaput. Prvi put treba sići levo, a drugi put zapisati čvor. Ništa se posebno ne beleži: ako je desna veza prethodnika prazna, ovo je prvi put, a ako vodi u tekući čvor, drugi.</p>`],
      ["Zašto je tačno", `
        <p>Nit postoji od trenutka kad se siđe levo do trenutka kad se iz levog podstabla izađe. Iz njega se izlazi samo preko najdesnijeg čvora, a njegova desna veza vodi baš gde treba. Zato se čvor zapisuje tačno posle celog levog podstabla, a pre desnog.</p>
        <p>Svaka nit koja se napravi se i obriše, jer se kroz nju uvek prođe. Testovi posle svakog poziva porede stablo sa početnim, i broje vlasnike korena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Traženje prethodnika liči na dodatnu petlju, ali se kroz svaku desnu vezu zbog toga prođe najviše dvaput: pri pravljenju niti i pri brisanju. Za 100 čvorova to je najviše oko 200 dodatnih koraka, a ne 100 · 100.</p>
        <p><b>Memorija, O(1).</b> Nekoliko promenljivih. Niti ne zauzimaju ništa novo, jer mesto za vezu već postoji u čvoru.</p>`],
      ["Zamke", `
        <ul><li><b>Prekid na pola.</b> Ako se petlja napusti ranije, u stablu ostane krug. Sledeći obilazak tada nikad ne stane, a kod ${code("Rc")} se ni memorija ne oslobodi.</li>
        <li><b>Poređenje po vrednosti.</b> Vrednosti smeju da se ponavljaju. ${code("Rc::ptr_eq")} pita da li je to isti čvor.</li>
        <li><b>Poređenje sa ==.</b> Nad ${code("Rc")} ono poredi sadržaj, dakle cela podstabla. Uz niti bi se tako vrtelo ukrug.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Ovde je ${code("Rc<RefCell>")} zaista potreban: prethodnik i roditelj istovremeno pokazuju na isti čvor. Sa ${code("Box")} ovo ne bi moglo da se napiše.</li>
        <li>${code("let next = last.borrow().right.clone();")} stoji u posebnom redu. Da je ceo izraz u ${code("match")}, pozajmica bi trajala kroz sve grane, i ${code("borrow_mut")} bi prekinuo program. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Uslov uz granu, ${code("if !Rc::ptr_eq(...)")}, razdvaja običnu vezu od niti. Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 94, title: "Binary Tree Inorder Traversal", difficulty: "Lako", url: "https://leetcode.com/problems/binary-tree-inorder-traversal/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Vrati vrednosti binarnog stabla redom: levo podstablo, čvor, desno podstablo.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Morris traversal", "Tree traversal", "Depth-first search", "Recursion"],
      structures: ["Binary tree", "Stack"],
      rust: ["borrow and borrow_mut", "clone", "let else", "match guards", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Prethodnik nije levo dete", values: { t: "1, 2, 3, 4, 5, null, 6, null, null, 7" } },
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
      /** Nezavisno od scena: obilazak s desna ulevo, koji rezultat puni od kraja. */
      valid({ root }, ans) {
        const want = [], walk = (n) => { if (n) { walk(n.right); want.unshift(n.val); walk(n.left); } };
        walk(root);
        return String(ans) === String(want) && ans.length === want.length;
      },
    },
    scenes: [task, recursive, stacked, morris],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumičan oblik"], ["right", "lanac udesno"], ["left", "lanac ulevo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje i oslobađanje stabla se ne mere. Zadatak dozvoljava do 100 čvorova; 1.000 je tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: rekurzija",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 10) / 100);
        const r = at("random", 100), right = at("right", 100), names = { explicit_stack: "stek", morris: "Moris" }, kinds = { random: "nasumičan oblik", right: "lanac udesno", left: "lanac ulevo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.recursive * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${num(Math.round(b[s]))} prema ${num(Math.round(b.recursive))} ns`)));
        return `<p>Sva tri rešenja su linearna, pa odlučuje koliko se radi po čvoru. Rekurzija samo čita: ne menja ni veze ni brojače vlasnika. Stablo nasumičnog oblika sa 100 čvorova obiđe za ${us(r.recursive)} µs, a uz to je i najkraća.</p>
        <ul><li><b>Zašto ne sopstveni stek:</b> za isto stablo traje ${x(r.explicit_stack, r.recursive)} puta koliko rekurzija. Ima smisla tek kad je stablo toliko duboko da bi stack programa mogao da se prepuni, a ovde je dubina najviše 100.</li>
        <li><b>Zašto ne Moris:</b> jedini ne troši memoriju, ali za nasumičan oblik traje ${x(r.morris, r.recursive)} puta duže, jer kroz svaki čvor sa levim detetom prolazi dvaput i pri tom piše po stablu.</li>
        <li><b>Izuzetak je lanac udesno:</b> tu niko nema levo dete, pa Moris nema šta da upisuje i prelazi ga jednom petljom. Za 100 čvorova mu treba ${us(right.morris)} µs, a rekurziji ${us(right.recursive)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Tri mesta za isti podatak", `
          <p>Svako rešenje mora da zna kuda da se vrati kad završi levo podstablo. Razlikuju se samo po tome gde to piše.</p>
          <table><thead><tr><th>rešenje</th><th>gde je put nazad</th><th>šta ga ograničava</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>na steku programa</td><td>veličina steka</td></tr>
          <tr><td>sopstveni stek</td><td>u nizu na heap-u</td><td>slobodna memorija</td></tr>
          <tr><td>Moris</td><td>u praznim vezama stabla</td><td>stablo mora da sme da se menja</td></tr></tbody></table>`],
        ["Zašto je rekurzija ovde brža od petlje", `
          <p>Često se čuje da je petlja uvek brža. Ovde nije, i razlog je tip čvora. Rekurzija dobija reference, a petlja mora da napravi još jednog vlasnika za svaki čvor. To znači povećanje i kasnije smanjenje brojača, dakle dva upisa u memoriju čvora koji bi inače samo bio pročitan.</p>
          <p>Kod dugog lanca ulevo se odnos obrne: rekurzija tada otvori onoliko poziva koliko ima čvorova, a svaki poziv zauzme više mesta nego jedan član steka. Najjasnije se vidi za 1.000 čvorova, što je van granica zadatka, ali prednost steka počinje već kod najvećih dozvoljenih lanaca.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo razumne dubine:</b> rekurzija.</li>
          <li><b>Moguć je vrlo dubok lanac:</b> sopstveni stek.</li>
          <li><b>Obilazak treba da staje i nastavlja:</b> sopstveni stek. On je običan podatak, pa može da se sačuva između dva poziva, i tako nastaje iterator.</li>
          <li><b>Memorije zaista nema:</b> Moris, ako niko drugi ne koristi stablo.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek sa oznakom.</b> Uz svaki čvor se čuva i da li je levo podstablo već obiđeno. Zgodno je, jer isti kod daje sva tri redosleda, ali svaki čvor ide na stek dvaput. Varijanta drugog rešenja.</li>
          <li><b>Rekurzija koja vraća niz.</b> Ista ideja kao prvo rešenje, uz nepotrebno prepisivanje.</li>
          <li><b>Veza ka roditelju.</b> Sa njom ne bi trebao ni stek ni nit, ali čvor iz zadatka je nema.</li></ul>`],
      ],
    },
  });
})();
