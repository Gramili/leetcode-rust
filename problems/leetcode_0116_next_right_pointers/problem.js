// Populating Next Right Pointers in Each Node: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 15, MAX_LEVELS = 4, LIMIT = 1000, LIMIT_TEXT = "1.000", CELL = 40, STEP = 44;
  /** Četiri nivoa imaju 15 kolona; sa manjim krugovima staju i na telefon. */
  const layout = (root) => (height(root) > 3 ? { size: 28, y: 30, dy: 58, dx: 31 } : { size: 36, y: 30, dy: 58, dx: 52 });
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const kidsOf = (n) => [n.left, n.right].filter(Boolean);
  /** Čvorovi po rednom broju iz zapisa, i nivoi kao spiskovi tih brojeva, sleva nadesno. */
  function index(root) {
    const by = {}, val = {}, levels = [], depth = {};
    for (let level = root ? [root] : []; level.length; level = level.flatMap(kidsOf)) { for (const n of level) { by[n.id] = n; val[n.id] = n.val; depth[n.id] = levels.length; } levels.push(level.map((n) => n.id)); }
    return { by, val, depth, levels, count: Object.keys(val).length, wide: Math.max(1, ...levels.map((l) => l.length)) };
  }
  const textSize = (t, size = 40) => (String(t).length > 4 ? (size < 32 ? 9 : 11) : String(t).length > 2 ? (size < 32 ? 11 : 13) : size < 32 ? 14 : 16);
  /** Stablo i veze `next`. `f.links` je { čvor: sused }, `f.fresh` su čvorovi čija je veza upravo upisana, a `f.road` one kojima se ide. */
  function board(root, f) {
    if (!root) return [mark.text("none", W / 2, 110, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })];
    const { size, ...where } = layout(root), at = tree.place(root, where), r = size / 2 + 2;
    return [...tree.marks(root, { ...where, size, look: (n) => ({ state: f.look(n.id), size: textSize(n.val, size) }) }),
      ...Object.keys(f.links).map((id) => { const a = at.get(+id), b = at.get(f.links[id]); return mark.link(`x${id}`, a.x + r, a.y, b.x - r, b.y, { arrow: true, state: f.fresh?.includes(+id) ? "active" : f.road?.includes(+id) ? "compare" : f.done ? "found" : "seen" }); })];
  }
  /** Red polja na stalnom mestu. Ključ polja je čvor, pa se isto polje pomera kad mu se promeni mesto. */
  function strip(key, y, label, items, slots, left = (W - slots * STEP + STEP - CELL) / 2) {
    return [mark.text("l" + key, left + (slots * STEP - STEP + CELL) / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...items.map((o) => mark.cell(key + o.id, left + o.i * STEP, y, CELL, 34, o.t, { size: textSize(o.t), state: o.state, sub: o.sub }))];
  }
  /** Nivoi pročitani samo preko veza, od prvog čvora svakog nivoa; to je odgovor scene. */
  function read(root, links) {
    const { by, val } = index(root), out = [];
    for (let first = root?.id; first != null;) {
      const row = []; let start;
      for (let id = first; id != null; id = links[id]) { row.push(val[id]); start ??= kidsOf(by[id])[0]?.id; }
      out.push(row); first = start;
    }
    return out;
  }
  const show = (rows) => code(rows.map((r) => r.join(" → ")).join(" | "));
  function parseTree(text) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = tree.inorder(root);
    if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    if (all.some((n) => n.val < -LIMIT || n.val > LIMIT)) throw new Error(`stablo: vrednosti su od −${LIMIT_TEXT} do ${LIMIT_TEXT}.`);
    return root;
  }
  /** Nivoi za proveru, nezavisno od scena: mesta sa crteža, uređena po visini pa sleva nadesno. */
  function levelsByPlace(root) {
    const out = [];
    for (const s of [...tree.place(root).values()].sort((a, b) => a.depth - b.depth || a.x - b.x)) (out[s.depth] ??= []).push(s.node.val);
    return out;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svako dobija desnog suseda", height: 240,
    lead: "Dato je savršeno binarno stablo, u kom svaki čvor ima i četvrto polje, <code>next</code>. Na početku je svuda prazno. Treba ga popuniti tako da pokazuje na prvi čvor desno, na istom nivou.",
    frames({ root }) {
      const { by, val, levels } = index(root), f = [], links = {};
      f.push({ links: {}, look: () => "idle", hl: [], say: root ? `Stablo je <b>savršeno</b>: svaki čvor ima ili oba deteta ili nijedno, a svi listovi su na istom nivou. Zato nivoi imaju redom ${levels.map((l) => l.length).join(", ")} ${plural(levels.at(-1).length, "čvor", "čvora", "čvorova")}.` : "Stablo bez ijednog čvora je dozvoljeno. Nema šta da se povezuje." });
      levels.forEach((ids, d) => {
        ids.slice(0, -1).forEach((id, i) => { links[id] = ids[i + 1]; });
        if (d === 0) return f.push({ links: {}, look: (k) => (ids.includes(k) ? "active" : "idle"), hl: [], say: `Desno od korena nema nikoga, pa ${code("next")} ostaje prazno. Isto važi za poslednji čvor svakog nivoa.` });
        f.push({ links: { ...links }, fresh: ids.slice(0, -1), look: (k) => (ids.includes(k) ? "active" : "idle"), hl: [], say: d === 1 ? `Nivo 1: ${ids.map((k) => val[k]).join(" → ")}. To su braća, deca istog roditelja.` : `Nivo ${d}: ${ids.map((k) => val[k]).join(" → ")}. ${d === 2 ? `Čvorovi ${val[ids[1]]} i ${val[ids[2]]} nemaju istog roditelja. U stablu između njih nema veze, a ipak su susedi. Takve veze su ceo zadatak.` : ""}` });
      });
      f.push({ links: { ...links }, look: () => "found", done: true, answer: read(root, links), hl: [], say: root ? `Svaki nivo je sada lista: ${show(read(root, links))}. Dodato je ${Object.keys(links).length} ${plural(Object.keys(links).length, "veza", "veze", "veza")}, a stare nisu menjane.` : "Rezultat je i dalje prazno stablo." });
      return f;
    },
    draw: (f, { root }) => board(root, f),
    article: [
      ["Šta se traži", `
        <p>Funkcija dobija koren, popuni ${code("next")} u svakom čvoru i vrati isti koren. Posle toga može da se čita ceo nivo, a da se zna samo njegov prvi čvor. O tome šta ovakva veza znači i gde se koristi piše na stranici ${concept("veza-ka-susedu", "Veza ka susedu na nivou")}.</p>
        <p>LeetCode rezultat ispisuje po nivoima, sa znakom ${code("#")} na kraju svakog: ${code("1, #, 2, 3, #, 4, 5, 6, 7, #")}. Do susednog čvora pri tom dolazi samo preko ${code("next")}.</p>`],
      ["Rust na LeetCode-u", `
        <p>Koliko se sećamo, za ovaj zadatak LeetCode <b>nema šablon za Rust</b>, pa rešenja odavde tamo ne mogu ni da se pošalju. Tip ${code("Node")} i potpis funkcije su zato napravljeni ovde, po uzoru na druge zadatke sa stablom:</p>
        <pre>pub struct Node {
    pub val: i32,
    pub left: Option&lt;Rc&lt;RefCell&lt;Node&gt;&gt;&gt;,
    pub right: Option&lt;Rc&lt;RefCell&lt;Node&gt;&gt;&gt;,
    pub next: Option&lt;Rc&lt;RefCell&lt;Node&gt;&gt;&gt;,
}</pre>
        <p>Dugme „Kopiraj za LeetCode“ daje isti oblik kao i kod drugih zadataka, ali ga ovde nema gde upotrebiti.</p>`],
      ["Dve vrste suseda", `
        <ul><li><b>Braća</b> imaju istog roditelja. On zna za oboje i lako ih poveže.</li>
        <li><b>Rođaci</b> imaju različite roditelje. Nijedan čvor ne zna za oboje, bar ne dok neko ne poveže same roditelje.</li></ul>
        <p>U savršenom stablu desno dete uvek ima suseda kod <b>prvog sledećeg</b> roditelja, i to je uvek njegovo levo dete. Ništa ne mora da se traži. Kad decu smeju da nemaju svi, to više ne važi, i dobija se zadatak 117.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo je savršeno i ima od 0 do 2<sup>12</sup> − 1 = 4.095 čvorova, dakle najviše 12 nivoa.</li><li>Vrednosti su od −1.000 do 1.000 i smeju da se ponavljaju.</li></ul>
        <p>Dodatno pitanje je rešenje sa stalnom dodatnom memorijom, pri čemu se stack rekurzije ne računa. Dva rešenja ovde prolaze i pod tim uslovom, a poslednje i bez izuzetka.</p>
        <p class="note">Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Srodni zadaci", `
        <p>Nivoi stabla bez ovih veza se čitaju u zadatku <a href="../leetcode_0102_level_order/index.html">102</a>. Tamo se nivo skuplja u niz, a ovde niz postaje suvišan.</p>`],
    ],
  };

  // ---------- 1. red ----------
  const queue = {
    id: "red", tab: "1. Red", name: "Pretraga u širinu", file: "queue", title: "Sused je sledeći u redu", height: 310,
    time: "O(n)", space: "O(n)",
    lead: "Čvorovi čekaju u redu i izlaze nivo po nivo. Kad neko izađe, na početku reda je baš njegov desni sused. Treba samo prepoznati poslednjeg na nivou.",
    pro: "Poznat postupak, isti kao za ispis stabla po nivoima", con: "U redu je na kraju oko polovine svih čvorova",
    why: [["Prednost", "Ne oslanja se na veze koje upravo pravi, pa je lako proveriti da je tačno."], ["Mana", "Ne odgovara na dodatno pitanje o stalnoj memoriji."]],
    frames({ root }) {
      const { by, val, wide, levels } = index(root), f = [], links = {}, seen = [];
      let q = root ? [root.id] : [];
      const snap = (o) => { const now = [...q], s = [...seen]; f.push({ links: { ...links }, q: now, wide, look: (k) => (o.done ? "found" : k === o.at ? "active" : k === o.to ? "compare" : s.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["root.iter().cloned().collect();"], say: root ? `U redu čeka samo koren, ${root.val}. Brojač izašlih je 0.` : "Koren ne postoji, pa je red prazan." });
      let number = 0, plain = 0, ends = 0;
      while (q.length) {
        const id = q.shift(), kids = kidsOf(by[id]);
        number++; q.push(...kids.map((k) => k.id));
        const last = Number.isInteger(Math.log2(number + 1)), to = last ? null : q[0];
        if (!last) links[id] = to;
        snap({ at: id, to, fresh: last ? [] : [id], hl: [...(kids.length ? ["queue.extend(node.left.clone());", "queue.extend(node.right.clone());"] : []), last ? "if !(number + 1).is_power_of_two() {" : "node.next = queue.front().cloned();"],
          say: `Izlazi ${val[id]}, ${number}. po redu${kids.length ? `, a na kraj ulaze njegova deca, ${kids.map((k) => k.val).join(" i ")}` : ""}. ${last ? (ends++ === 0 ? `Broj ${number} je za jedan manji od stepena dvojke, a to važi samo za <b>poslednji čvor nivoa</b>. ${q.length ? `Na početku reda je ${val[q[0]]}, ali on je već nivo niže, pa veza ostaje prazna.` : ""}` : `${number} + 1 = ${number + 1} je stepen dvojke, pa je nivo gotov i veza ostaje prazna.`) : plain++ === 0 ? `Na početku reda je sada ${val[to]}, i to je njegov sused.` : `Sused je ${val[to]}.`}` });
        seen.push(id);
      }
      snap({ done: true, answer: read(root, links), hl: ["while let Some(node) = queue.pop_front() {"], say: root ? `Red je prazan. Nivoi su povezani: ${show(levels.map((l) => l.map((k) => val[k])))}.` : "Petlja se ne izvrši nijednom." });
      return f;
    },
    draw: (f, { root }) => [...board(root, f), ...(root ? strip("q", 264, "red, izlazi se levo", f.q.map((id, i) => ({ id, i, t: index(root).val[id], state: id === f.to ? "compare" : "idle" })), f.wide) : [])],
    article: [
      ["Ideja", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} daje čvorove baš onim redom kojim treba da se povežu: ceo nivo sleva nadesno, pa sledeći. Svako pokazuje na onoga ko dolazi odmah posle njega, a taj je u tom trenutku na početku reda.</p>`],
      ["Kako se prepoznaje kraj nivoa", `
        <p>Nivoi savršenog stabla imaju 1, 2, 4, 8 čvorova. Posle celog nivoa je ukupno izašlo 1, 3, 7, 15 njih, a to je uvek za jedan manje od stepena dvojke. Zato je dovoljan brojač izašlih i provera ${code("(number + 1).is_power_of_two()")}. Vidi ${concept("obilazak-po-nivoima", "Obilazak po nivoima")} za stablo bilo kog oblika, gde se umesto toga broji koliko ih je u redu.</p>`],
      ["Zašto je tačno", `
        <p>U redu su u svakom trenutku ostatak tekućeg nivoa, pa deca već izašlih. Ako tekući čvor nije poslednji na nivou, prvi u redu je sledeći sa istog nivoa. Ako jeste, prvi u redu je početak sledećeg nivoa, i tada se veza ne upisuje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe u red i jednom izađe.</p>
        <p><b>Memorija, O(n).</b> Poslednji nivo ima (n + 1) / 2 čvorova i u jednom trenutku je ceo u redu. Za 4.095 čvorova to je 2.048 veza, oko 16 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Veza preko granice.</b> Bez provere bi poslednji na nivou pokazao na prvog na sledećem, i svi čvorovi bi bili jedna lista.</li>
        <li><b>Deca pre čitanja početka.</b> Redosled ovde ne smeta: deca idu na kraj, a kraj postaje početak samo kad je nivo gotov. Tada se veza ionako ne upisuje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("queue.front().cloned()")} pogleda prvog bez skidanja i napravi još jednu vezu ka njemu. Prazan red daje ${code("None")}. Vidi ${concept("vecdeque", "VecDeque")}.</li>
        <li>${code("let mut node = node.borrow_mut()")} otvara čvor jednom, pa se kroz istu izmenu i čitaju deca i upisuje sused. Susedu se samo poveća brojač, a njegov ${code("RefCell")} se ne otvara. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${code("root.iter().cloned().collect()")} od praznog korena pravi prazan red, a sam ${code("root")} ostaje netaknut, jer ga na kraju treba vratiti.</li></ul>`],
    ],
  };

  // ---------- 2. šav ----------
  const seam = {
    id: "sav", tab: "2. Šav", name: "Šav između podstabala", file: "seam", title: "Dve povezane polovine se sašiju", height: 240,
    time: "O(n)", space: "O(log n)",
    lead: "Ako su levo i desno podstablo svako za sebe povezani, nedostaje po jedna veza na svakom nivou, tamo gde se dodiruju. Ta mesta se prođu silaskom niz dve ivice.",
    pro: "Ne koristi nijednu već napravljenu vezu", con: "Uz svaki čvor se ponovo silazi do dna stabla",
    why: [["Prednost", "Polovine su potpuno nezavisne, pa je postupak lako shvatiti i proveriti."], ["Mana", "Oslanja se na to da su ivice pune, dakle radi samo za savršeno stablo."]],
    frames({ root }) {
      const { val } = index(root), f = [], links = {}, done = [];
      const snap = (o) => { const s = [...done]; f.push({ links: { ...links }, look: (k) => (o.done ? "found" : k === o.at ? "active" : o.pair?.includes(k) ? "compare" : s.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["sew(&root);"], say: root ? "Za svaki čvor: prvo poveži levo podstablo, pa desno, a tek onda spoj jedno sa drugim. Zato rad počinje od dna." : `Poziv dobija ${code("None")} i odmah se vraća.` });
      let seams = 0, leaf = false;
      (function sew(n) {
        if (!n) return;
        sew(n.left); sew(n.right);
        if (!n.left) { if (!leaf) { leaf = true; snap({ at: n.id, hl: ["sew(&node.left);"], say: `Prvi je na redu ${n.val}. To je list: ispod njega nema ničega, pa nema ni šta da se spaja. Tako je i kod svih ostalih listova.` }); } done.push(n.id); return; }
        seams++;
        for (let a = n.left, b = n.right, k = 0; a; a = a.right, b = b.left, k++) {
          links[a.id] = b.id;
          snap({ at: n.id, pair: [a.id, b.id], fresh: [a.id], hl: ["a.borrow_mut().next = Some(b);", ...(k ? ["left = a.borrow().right.clone();", "right = b.borrow().left.clone();"] : ["let (mut left, mut right) = (node.left.clone(), node.right.clone());"])],
            say: k === 0 ? `${a.left ? `Oba podstabla čvora ${n.val} su povezana, svako za sebe. Šav` : `Šav ispod čvora ${n.val}`} počinje od njegove dece: ${a.val} → ${b.val}.${a.left ? "" : " Ona su listovi, pa je to i ceo šav."}` : `${k === 1 ? `Nivo niže: sa leve strane se silazi <b>desno</b>, sa desne <b>levo</b>, jer se podstabla tu dodiruju. ` : "Još jedan nivo: "}${a.val} → ${b.val}.${a.left ? "" : " Dno, i šav je gotov."}` });
        }
        done.push(n.id);
      })(root);
      const m = Object.keys(links).length;
      snap({ done: true, answer: read(root, links), hl: ["let Some(node) = spot else {"], say: root ? `${seams ? `Šavova je ${seams}, a u njima ukupno ${m} ${plural(m, "veza", "veze", "veza")}. Svaka veza je napravljena tačno jednom.` : "Jedan čvor nema ispod sebe ništa, pa nema ni šavova."}` : "Rezultat je prazno stablo." });
      return f;
    },
    draw: (f, { root }) => board(root, f),
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}: reši levu polovinu, reši desnu, pa ih spoji. Kad je svaka polovina povezana za sebe, na svakom nivou nedostaje tačno jedna veza, od poslednjeg čvora leve polovine ka prvom čvoru desne.</p>
        <p>Poslednji čvorovi leve polovine su njena <b>desna ivica</b>: od korena podstabla stalno desno. Prvi čvorovi desne polovine su njena <b>leva ivica</b>. Silazi se niz obe istovremeno.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi bilo koja dva suseda na nivou i njihovog najbližeg zajedničkog pretka. Jedan je u njegovom levom, a drugi u desnom podstablu, i između njih nema nikoga. Dakle prvi je poslednji u levom, a drugi prvi u desnom, i oba su na ivicama koje se spajaju kod tog pretka. Svaka veza zato pripada tačno jednom šavu.</p>`],
      ["Zašto je O(n), iako se stalno silazi do dna", `
        <p>Kod korena silazak prolazi sve nivoe, kod njegove dece jedan manje, i tako redom. To liči na O(n log n). Međutim, visokih čvorova je malo: polovina čvorova su listovi bez šava, četvrtina ima šav dužine 1, osmina dužine 2. Pošto svaki korak napravi jednu vezu, a nijedna se ne pravi dvaput, koraka je tačno onoliko koliko i veza. Za 4.095 čvorova u 12 nivoa to je 4.095 − 12 = 4.083.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, po gornjem računu, i još 2n + 1 poziv funkcije.</p>
        <p><b>Memorija, O(log n)</b> za rekurziju. Savršeno stablo je najniže moguće, pa je za 4.095 čvorova otvoreno najviše 12 poziva i još jedan za prazno mesto.</p>`],
      ["Gde prestaje da važi", `
        <p>Da neki čvor na desnoj ivici nema desno dete, „stalno desno“ bi stalo pre dna, iako levo od ivice stablo možda ide dublje. Poslednji čvor svakog nivoa tada više nije na tom putu. Postupak se zato ne može prosto preneti na stablo bilo kog oblika.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let (Some(a), Some(b)) = (left, right)")} radi dok postoje oba, i odmah iznosi čvorove iz promenljivih. Telo ih mora ponovo popuniti, i prevodilac na to pazi. Vidi ${concept("while-let", "while let")}.</li>
        <li>Deca se pročitaju pre upisa veze, jer ${code("Some(b)")} predaje ${code("b")} dalje.</li>
        <li>Čvor ${code("node")} je pozajmljen za čitanje tokom celog poziva, a menjaju se samo čvorovi ispod njega. Zato ${code("borrow_mut")} nikad ne naiđe na otvoren čvor.</li></ul>`],
    ],
  };

  // ---------- zajedničko za treće i četvrto ----------
  const cousin = (n, links, by) => (links[n.id] == null ? null : by[links[n.id]].left);

  // ---------- 3. od roditelja ----------
  const parent = {
    id: "od-roditelja", tab: "3. Od roditelja", name: "Rekurzija od roditelja", file: "from_parent", title: "Roditelj povezuje svoju decu", height: 240,
    time: "O(n)", space: "O(log n)",
    lead: "Svaki čvor poveže svoje dvoje dece, a desno dete i sa detetom svog suseda. Suseda već zna, jer je njegovu vezu upisao njegov roditelj pre silaska.",
    pro: "Deca se prosleđuju kao reference, pa se brojači vlasnika menjaju samo kad se upisuje veza", con: "Rekurzija, makar i plitka",
    why: [["Prednost", "Svaki čvor radi isti, stalan posao: najviše dva upisa."], ["Zamka", "Veze se upisuju pre silaska. Posle njega bi bilo kasno."]],
    frames({ root }) {
      const { by } = index(root), f = [], links = {}, seen = [];
      const snap = (o) => { const s = [...seen]; f.push({ links: { ...links }, look: (k) => (o.done ? "found" : k === o.at ? "active" : o.pair?.includes(k) ? "compare" : s.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["if let Some(node) = &root {"], say: root ? "Kad se uđe u čvor, njegova sopstvena veza je već tačna. Koren nema suseda, pa kod njega to važi od početka." : "Koren ne postoji, pa nema ni poziva." });
      let brothers = 0, cousins = 0, edge = 0, leaves = 0;
      (function visit(n) {
        if (!n) return;
        if (!n.left) { if (!leaves++) snap({ at: n.id, hl: ["let (Some(left), Some(right)) = (&node.left, &node.right) else {"], say: `Čvor ${n.val} je list. Nema decu, a svog suseda je dobio od roditelja, pa se poziv odmah vraća.` }); seen.push(n.id); return; }
        links[n.left.id] = n.right.id;
        const c = cousin(n, links, by);
        if (c) links[n.right.id] = c.id;
        snap({ at: n.id, pair: [n.left.id, n.right.id, ...(c ? [c.id] : [])], fresh: [n.left.id, ...(c ? [n.right.id] : [])], road: c ? [n.id] : [], hl: ["left.borrow_mut().next = Some(right.clone());", ...(c ? ["right.borrow_mut().next = neighbour.borrow().left.clone();"] : ["if let Some(neighbour) = &node.next {"])],
          say: `Čvor ${n.val}${brothers++ ? ":" : " povezuje svoju decu:"} ${n.left.val} → ${n.right.val}. ${c ? (cousins++ ? `Preko suseda ${by[links[n.id]].val}: ${n.right.val} → ${c.val}.` : `Njegov sused je ${by[links[n.id]].val}, a to zna jer mu je roditelj tu vezu već upisao. Prvo dete tog suseda je ${c.val}, pa je ${n.right.val} → ${c.val}. Tako su povezani i rođaci.`) : edge++ ? `Suseda nema, pa je ${n.right.val} poslednji na nivou.` : `Desno od ${n.val} nema nikoga, pa je ${n.right.val} poslednji na svom nivou i veza mu ostaje prazna.`}` });
        seen.push(n.id);
        visit(n.left); visit(n.right);
      })(root);
      snap({ done: true, answer: read(root, links), hl: ["visit(node);"], say: root ? `Svi pozivi su završeni: ${show(read(root, links))}.` : "Vraća se isti prazan koren." });
      return f;
    },
    draw: (f, { root }) => board(root, f),
    article: [
      ["Ideja", `
        <p>Braću povezuje roditelj. Za rođake je potreban neko ko zna i desno dete jednog i levo dete drugog roditelja. To može sam roditelj, ako zna ko mu je sused. A zna, jer je njegova veza ${code("next")} popunjena nivo ranije.</p>
        <p>Dakle: ${code("right.next = node.next.left")}. Rezultat prethodnog nivoa je alat za sledeći.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja je da čvor u trenutku ulaska već ima tačnu vezu. Za koren je to tačno, jer suseda nema. Ako važi za čvor, on deci upiše tačne veze pre nego što u njih uđe, pa važi i za njih. Tako se prenosi do listova.</p>
        <p>Levo dete susednog roditelja sigurno postoji: sused je na istom nivou kao i tekući čvor, a u savršenom stablu ili svi na nivou imaju decu ili niko.</p>`],
      ["Da li je redosled poziva važan", `
        <p>Ovde nije. Za rad u čvoru treba samo njegova veza i <b>grana</b> stabla od suseda ka detetu, a grane postoje od početka. Ne gleda se nijedna veza iz drugog podstabla. U zadatku 117 to nije tako, i tamo se mora ići prvo desno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po jedan poziv za svaki čvor, sa najviše dva upisa.</p>
        <p><b>Memorija, O(log n)</b>, najviše 12 otvorenih poziva. Zadatak kaže da se stack rekurzije ne računa, pa se i ovo prihvata kao stalna memorija.</p>`],
      ["Zamke", `
        <ul><li><b>Silazak pre povezivanja.</b> Deca bi tada tražila rođake preko veze koja još nije upisana, i te veze bi ostale prazne.</li>
        <li><b>Provera samo levog deteta.</b> U savršenom stablu je dovoljna, jer deca dolaze u paru. Ovde se ipak proveravaju oba, pa uslov odmah daje i ${code("left")} i ${code("right")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let (Some(left), Some(right)) = (&node.left, &node.right) else { return; }")} u jednom redu rešava listove i daje obe reference. Vidi ${concept("let-else", "let else")}.</li>
        <li>Dok je ${code("node")} otvoren za čitanje, otvaraju se deca za izmenu i sused za čitanje. To su različiti čvorovi, svaki sa svojim ${code("RefCell")}, pa se ne sudaraju.</li>
        <li>${code("neighbour.borrow().left.clone()")} je već ${code("Option")}, pa se upisuje bez pakovanja u ${code("Some")}.</li></ul>`],
    ],
  };

  // ---------- 4. gornji nivo ----------
  const above = {
    id: "gornji-nivo", tab: "4. Gornji nivo", name: "Gornji nivo kao lista", file: "level_above", title: "Povezan nivo zamenjuje red", height: 240, best: true, technique: ["Next pointers on a level", "Level-order traversal"],
    time: "O(n)", space: "O(1)",
    lead: "Isti dva upisa po čvoru, ali bez rekurzije. Kroz nivo koji je već povezan ide se preko <code>next</code>, i usput se povezuje nivo ispod.",
    pro: "Stalna memorija bez ikakvog izuzetka, i obične petlje", con: "Radi samo ako su veze gornjeg nivoa već ispravne",
    why: [["Prednost", "Nema ni reda ni rekurzije: ono što se pravi odmah se i koristi."], ["Mana", "Pri prelasku na suseda mu se menja brojač vlasnika, a to rekurzija ne radi."]],
    frames({ root }) {
      const { by, val, levels } = index(root), f = [], links = {}, seen = [];
      const snap = (o) => { const s = [...seen]; f.push({ links: { ...links }, look: (k) => (o.done ? "found" : k === o.at ? "active" : o.pair?.includes(k) ? "compare" : s.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["let mut first = root.clone();"], say: root ? "Nivo 0 je samo koren. Nema šta da se poveže, dakle već je ispravna lista od jednog člana." : "Koren ne postoji, pa petlja ni ne počinje." });
      let first = 0, road = 0;
      for (let d = 0; d + 1 < levels.length; d++) {
        for (const [i, id] of levels[d].entries()) {
          const n = by[id];
          links[n.left.id] = n.right.id;
          const c = cousin(n, links, by);
          if (c) links[n.right.id] = c.id;
          snap({ at: id, pair: [n.left.id, n.right.id, ...(c ? [c.id] : [])], fresh: [n.left.id, ...(c ? [n.right.id] : [])], road: levels[d].slice(0, -1), hl: [...(i === 0 ? ["first = start.borrow().left.clone();"] : []), "left.borrow_mut().next = Some(right.clone());", ...(c ? ["right.borrow_mut().next = neighbour.borrow().left.clone();"] : [])],
            say: `${i === 0 ? (first++ === 0 ? `Pre prolaska se zapamti gde počinje sledeći nivo, kod čvora ${n.left.val}. Zatim se povezuju deca čvora ${n.val}: ` : `Sada se prolazi nivo ${d}. Prvi je čvor ${val[id]}: `) : road++ === 0 ? `Preko veze ${code("next")}, napravljene u prošlom krugu, stiže se do suseda. Čvor ${val[id]}: ` : `Dalje preko ${code("next")}, čvor ${val[id]}: `}${n.left.val} → ${n.right.val}${c ? `, pa ${n.right.val} → ${c.val}${road <= 1 && i === 0 && d === 1 ? `, jer je ${by[links[id]].val} sused čvora ${n.val}` : ""}` : `, a ${n.right.val} je poslednji`}.` });
          seen.push(id);
        }
      }
      if (root) snap({ at: levels.at(-1)[0], hl: ["if first.is_none() {"], say: `${val[levels.at(-1)[0]]} nema levo dete. U savršenom stablu to znači da ga nema niko na nivou, pa se poslednji nivo ni ne prolazi. Time se preskače oko polovine stabla.` });
      snap({ done: true, answer: read(root, links), hl: ["while let Some(start) = first {"], say: root ? `Gotovo: ${show(read(root, links))}.` : "Vraća se isti prazan koren." });
      return f;
    },
    draw: (f, { root }) => board(root, f),
    article: [
      ["Ideja", `
        <p>Red u prvom rešenju služi da se od jednog čvora nivoa stigne do sledećeg. Ali baš tome služi i ${code("next")}. Kad je gornji nivo povezan, on <b>jeste</b> red, upisan u samo stablo, i poseban više nije potreban.</p>
        <p>Spoljna petlja silazi po levim detetima, po jedan nivo. Unutrašnja ide udesno kroz nivo i radi isto što i rekurzija iz prethodnog rešenja.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga ${code("first")} je prvi čvor nivoa koji je ceo povezan. Za nivo 0 to važi. Krug prođe sve njegove čvorove, i svakom detetu upiše suseda: levom brata, desnom levo dete sledećeg roditelja, ili ništa ako je roditelj poslednji. Time je povezan i sledeći nivo, a njegov prvi čvor je levo dete prvog.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Prolaze se svi nivoi osim poslednjeg, dakle 2.047 od 4.095 čvorova, i u svakom se upišu dve veze (na kraju nivoa jedna).</p>
        <p><b>Memorija, O(1).</b> Pamte se početak sledećeg nivoa i tekući čvor. Nema ni steka, pa ovde nije potreban izuzetak iz dodatnog pitanja.</p>`],
      ["Zamke", `
        <ul><li><b>Početak sledećeg nivoa.</b> Mora da se zapamti pre prolaska udesno. Veza ka levom susedu ne postoji, pa se unazad ne može.</li>
        <li><b>Prolaz kroz listove.</b> Nije greška, ali je uzaludan. Listovi su polovina stabla, i zato se staje čim prvi čvor nema dete.</li>
        <li><b>Drugačiji oblik.</b> Ako prvi čvor nivoa nema levo dete, a neki drugi ima, petlja bi stala prerano. Ovde se to ne može desiti.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(start) = first")} iznosi čvor iz promenljive, a prvi red u telu je odmah ponovo popuni.</li>
        <li>${code("let node = node.borrow()")} prekriva ime čvora njegovom pozajmicom. Obe vrednosti žive do kraja kruga, a oslobađaju se obrnutim redom, prvo pozajmica, pa čvor. Zato je ovo dozvoljeno.</li>
        <li>${code("current = node.next.clone()")} pravi novu vezu ka susedu. ${concept("rc-i-refcell", "Rc")} brojač mu se pri tom poveća, a na kraju kruga smanji.</li>
        <li>Krug vlasnika ne nastaje: veze idu samo naniže i udesno. Zato se stablo posle upotrebe oslobodi celo, što test i proverava.</li></ul>`],
    ],
  };

  LC.start({
    number: 116, title: "Populating Next Right Pointers in Each Node", difficulty: "Srednje", url: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: savršeno stablo se u programima čuva kao niz, pa se sused na nivou dobija računom",
      summary: "U savršenom binarnom stablu upiši svakom čvoru vezu ka desnom susedu na istom nivou.",
      topics: ["Binary tree", "Linked list", "Recursion"],
      techniques: ["In-place modification", "Level-order traversal", "Divide and conquer", "Depth-first search", "Breadth-first search", "Recursion", "Next pointers on a level"],
      structures: ["Binary tree", "Linked list", "VecDeque"],
      rust: ["borrow and borrow_mut", "clone", "extend", "let else", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Četiri nivoa", values: { t: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15" } },
        { label: "LeetCode 1", values: { t: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "LeetCode 2, prazno", values: { t: "" } },
        { label: "Samo koren", values: { t: "5" } },
        { label: "Jedna braća", values: { t: "-1000, 0, 1000" } },
        { label: "Sve jednako", values: { t: "7, 7, 7, 7, 7, 7, 7" } },
      ],
      parse(q) {
        const root = parseTree(q.t), n = tree.inorder(root).length;
        if (n !== 2 ** height(root) - 1) throw new Error("stablo: mora da bude savršeno, dakle 1, 3, 7 ili 15 čvorova bez ijednog null.");
        return { root };
      },
      random: (rnd) => ({ root: tree.parse(Array.from({ length: 2 ** Math.floor(rnd() * (MAX_LEVELS + 1)) - 1 }, () => Math.floor(rnd() * 2001) - 1000).join(",")) }),
      valid: ({ root }, ans) => JSON.stringify(ans) === JSON.stringify(levelsByPlace(root)),
    },
    scenes: [task, queue, seam, parent, above],
    compare: {
      nLabel: "broj čvorova", race: [3, 7, 127, 1023, 4095],
      layouts: [["by_level", "memorija po nivoima"], ["by_branch", "memorija po granama"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija novo, drugačije stablo. Pravljenje i oslobađanje stabla se ne mere, a pomoćna memorija rešenja se meri. Oblik je uvek savršen, pa se menja samo raspored čvorova u memoriji: redom po nivoima, kao kad se stablo pravi iz LeetCode zapisa, ili podstablo po podstablo.",
      verdictTitle: "Izabrano: gornji nivo kao lista",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const a = at("by_level", 4095), b = at("by_branch", 4095);
        const names = { queue: "red", seam: "šav", from_parent: "od roditelja" }, kinds = { by_level: "po nivoima", by_branch: "po granama" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.level_above * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${num(Math.round(r[s]))} prema ${num(Math.round(r.level_above))} ns`)));
        return `<p>Sva rešenja su linearna, a ovo je jedino bez ikakve dodatne memorije. Uz to i merenje ide njemu u korist: najveće dozvoljeno stablo, sa 4.095 čvorova, poveže za ${us(a.level_above)} kad čvorovi stoje po nivoima, i za ${us(b.level_above)} kad stoje po granama.</p>
        <ul><li><b>Zašto ne od roditelja:</b> radi iste upise, ali ulazi i u svaki list, i za svaki čvor plaća poziv funkcije. Traje ${x(a.from_parent, a.level_above)} puta duže po nivoima, a ${x(b.from_parent, b.level_above)} puta po granama.</li>
        <li><b>Zašto ne šav:</b> do svakog nivoa silazi iznova, niz dve ivice. Za isto stablo mu treba ${us(a.seam)}, dakle ${x(a.seam, a.level_above)} puta duže.</li>
        <li><b>Zašto ne red:</b> svaki čvor uđe i izađe iz reda, a red mora i da se zauzme. Traje ${us(a.queue)}, ${x(a.queue, a.level_above)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Ko zna za oba suseda", `
          <p>Veza između rođaka traži nekoga ko zna za oba. Rešenja se razlikuju po tome ko je to.</p>
          <table><thead><tr><th>rešenje</th><th>oba suseda zna</th><th>koristi već napravljene veze</th></tr></thead><tbody>
          <tr><td>red</td><td>red: jedan je upravo izašao, drugi je na početku</td><td>ne</td></tr>
          <tr><td>šav</td><td>njihov najbliži zajednički predak</td><td>ne</td></tr>
          <tr><td>od roditelja</td><td>roditelj levog, preko svog suseda</td><td>da</td></tr>
          <tr><td>gornji nivo</td><td>isto</td><td>da, i za prolaz kroz nivo</td></tr></tbody></table>`],
        ["Šta donosi savršen oblik", `
          <p>Svako od četiri rešenja ga koristi na drugi način: red po broju čvorova zna gde je kraj nivoa, šav zna da su ivice pune, a druga dva znaju da susedni roditelj sigurno ima levo dete. Nijedno u ovom obliku ne radi za proizvoljno stablo. Šta se tada menja pokazuje zadatak 117.</p>`],
        ["Dva različita „bez dodatne memorije“", `
          <p>Rekurzija od roditelja po tekstu zadatka prolazi, jer se stek ne računa. Za 12 nivoa to i jeste zanemarljivo. Petlja kroz gornji nivo ne troši ni stack, pa ista zamisao ostaje bezbedna i kad stablo nije plitko.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo je savršeno:</b> gornji nivo.</li>
          <li><b>Čvorovi se usput i ispisuju ili skupljaju po nivoima:</b> red, jer je nivo tada ionako u rukama.</li>
          <li><b>Podstabla se prave odvojeno, pa se kasnije spajaju:</b> šav. On jedini povezuje dve već gotove polovine bez prolaska kroz njih.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija nad parom suseda.</b> Česta kratka verzija: poveži dva čvora, pa pozovi isto za decu prvog, za decu drugog i za par između njih. Na svakom nivou se broj poziva utrostruči, a čvorova je samo dvaput više, pa se isti parovi povezuju iznova. Za 12 nivoa to je 88.573 poziva za 4.083 veze. Složenost je oko O(n<sup>1,59</sup>), a ne O(n).</li>
          <li><b>Dva niza umesto reda.</b> Isti obilazak, samo drugačije čuvan nivo. Obrađen je u zadatku <a href="../leetcode_0102_level_order/index.html#dva-niza">102</a>.</li>
          <li><b>Račun sa rednim brojevima.</b> Kad je savršeno stablo u nizu, sused čvora i je i + 1, i veze nisu ni potrebne. Zadatak ipak daje čvorove, a ne niz.</li></ul>`],
      ],
    },
  });
})();
