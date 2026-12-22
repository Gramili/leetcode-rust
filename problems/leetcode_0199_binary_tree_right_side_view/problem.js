// Binary Tree Right Side View: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const list = (xs) => `[${xs.join(", ")}]`;

  // ---------- stablo i račun ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { x: 310, y: 46, dy: 52, dx: 46 };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  /** Čvorovi po broju, njihove dubine, i nivoi sleva nadesno. */
  function index(root) {
    const by = {}, val = {}, depth = {}, up = {}, levels = [];
    if (root) for (const s of tree.place(root, PLACE).values()) { by[s.node.id] = s.node; val[s.node.id] = s.node.val; depth[s.node.id] = s.depth; up[s.node.id] = s.parent; }
    for (let row = root ? [root] : []; row.length; row = row.flatMap((n) => [n.left, n.right].filter(Boolean))) levels.push(row.map((n) => n.id));
    return { by, val, depth, up, levels, count: Object.keys(by).length, wide: Math.max(1, ...levels.map((l) => l.length)) };
  }

  // ---------- zajedničko crtanje ----------
  const EYE = 646, CELL = 46, STEP = 50;
  /**
   * Stablo, i desno od njega stub „pogled“: na svakom nivou po jedno mesto, u visini tog nivoa.
   * `view[d]` je čvor koji se tu vidi. `rays` su nivoi za koje se crta zrak od čvora do pogleda.
   */
  function scene(root, { view = [], look = () => "idle", rays = [], fresh = -1, title = "pogled" }) {
    if (!root) return [mark.text("none", PLACE.x, 130, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })];
    const { val, levels } = index(root), at = tree.place(root, PLACE), y = (d) => PLACE.y + d * PLACE.dy;
    return [
      ...rays.filter((d) => view[d] != null).map((d) => mark.link(`ray${d}`, at.get(view[d]).x + SIZE / 2 + 4, y(d), EYE - 5, y(d), { arrow: true, state: d === fresh ? "active" : "compare" })),
      ...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: look(n.id) }) }),
      mark.text("eye", EYE + CELL / 2, 18, title, { anchor: "middle", cls: "label", size: 14 }),
      ...levels.flatMap((_, d) => [mark.text(`d${d}`, 8, y(d) + 4, `nivo ${d}`, { cls: "label", size: 12 }),
        mark.cell(`v${d}`, EYE, y(d) - 17, CELL, 34, view[d] == null ? "" : val[view[d]], { size: 16, state: view[d] == null ? "ghost" : d === fresh ? "active" : "found" })]),
    ];
  }
  /** Red polja na stalnim mestima ispod stabla; `slots` je broj mesta, pa se polja ne pomeraju kad red raste. */
  function strip(key, y, label, items, slots, x = 380) {
    const left = x - (slots * STEP - 4) / 2;
    return [mark.text("l" + key, x, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...(items.length ? items.map((o, i) => mark.cell(key + o.id, left + i * STEP, y, CELL, 34, o.text, { size: 16, state: o.state })) : [mark.text("e" + key, x, y + 22, "prazno", { anchor: "middle", size: 13 })])];
  }
  const line = (y, t) => mark.text("line", 380, y, t, { anchor: "middle", cls: "strong", size: 15 });
  const finish = (root, view) => { const { val } = index(root); return view.map((id) => val[id]); };

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se vidi sa desne strane", height: 350,
    lead: "Stoji se desno od stabla i gleda ulevo. Na svakom nivou se vidi samo čvor koji je najviše desno, jer zaklanja sve iza sebe. Treba vratiti vrednosti koje se vide, od vrha ka dnu.",
    frames({ root }) {
      const { by, val, depth, levels } = index(root), f = [];
      if (!root) return [{ view: [], say: "Stablo bez ijednog čvora je dozvoljeno. Nema nivoa, pa nema ni šta da se vidi." }, { view: [], done: true, answer: [], say: "Odgovor je prazan niz." }];
      f.push({ view: [], now: [], rays: [], say: `Desno od stabla je stub sa po jednim mestom za svaki nivo. Nivo je rastojanje od korena, i na jednom nivou se vidi tačno jedan čvor. Zato odgovor ima onoliko brojeva koliko stablo ima nivoa, ovde ${levels.length}.` });
      const right = []; for (let n = root; n; n = n.right) right.push(n.id);
      const lost = levels.length - right.length;
      f.push({ view: right, now: right, rays: [], trap: true, say: `Prva pomisao: od korena samo desno. Tako se stiže do ${join(right.map((id) => val[id]))}. ${lost > 0 ? `<b>Tu put staje, a ${lost === 1 ? "jedan nivo je ostao prazan" : `${lost} ${plural(lost, "nivo je ostao prazan", "nivoa su ostala prazna", "nivoa je ostalo prazno")}`}.</b> Ispod tog dna postoje čvorovi, i njih sada ništa ne zaklanja.` : "U ovom stablu je to slučajno dovoljno, jer desni put stiže do poslednjeg nivoa. Čim je neki drugi deo stabla dublji, nije."}` });
      const view = [];
      let crossed = false;
      levels.forEach((ids, d) => {
        const id = ids.at(-1); view.push(id);
        const hidden = ids.slice(0, -1).map((x) => val[x]), off = !right.includes(id);
        const why = ids.length === 1 ? `Na nivou ${d} je samo ${val[id]}, pa se on i vidi.` : `Na nivou ${d} su ${join(ids.map((x) => val[x]))}. Vidi se ${val[id]}, a zaklanja ${join(hidden)}.`;
        const extra = !off ? "" : crossed ? " I on je van desnog puta." : ` ${val[id]} nije na desnom putu: ${depth[right.at(-1)] < d ? `taj put se završio na nivou ${depth[right.at(-1)]}, pa pogled prolazi dalje ulevo` : "do njega vodi i neka leva grana"}.`;
        if (off) crossed = true;
        f.push({ view: [...view], now: ids, rays: view.map((_, k) => k), fresh: d, say: why + extra });
      });
      const last = levels.map((l) => l.at(-1));
      f.push({ view: last, now: [], rays: last.map((_, k) => k), done: true, answer: finish(root, last), say: `Odgovor je ${code(list(finish(root, last)))}. Pravilo ima samo jednu rečenicu: <b>poslednji čvor na svakom nivou</b>. Čvor nigde ne piše na kom je nivou ni da li je poslednji, pa se rešenja razlikuju po tome kako to saznaju.` });
      return f;
    },
    draw: (f, { root }) => [...scene(root, { view: f.view, rays: f.rays ?? [], fresh: f.fresh ?? -1, title: f.trap ? "samo desno" : "pogled", look: (id) => (f.done ? (f.view.includes(id) ? "found" : "seen") : f.trap ? (f.now.includes(id) ? "compare" : "idle") : id === f.view[f.fresh] ? "active" : f.now.includes(id) ? "compare" : f.view.includes(id) ? "found" : "idle") }),
      ...(f.done ? [line(318, `odgovor: ${list(f.answer)}`)] : [])],
    article: [
      ["Šta se traži", `
        <p>Iz korena ${concept("binarno-stablo", "binarnog stabla")} treba vratiti niz: po jedna vrednost za svaki nivo, počev od korena.</p>
        <pre>[1, 2, 3, null, 5, null, 4]        ->  [1, 3, 4]
[1, 2, 3, 4, null, null, null, 5]  ->  [1, 3, 4, 5]
[1, null, 3]                       ->  [1, 3]
[]                                 ->  []</pre>
        <p>Drugi primer je onaj koji se lako promaši: 4 i 5 su skroz levo, a ipak se vide, jer desno od njih na tim nivoima nema nikoga.</p>`],
      ["Ključno zapažanje", `
        <p>„Vidi se“ zvuči kao pitanje o slici, a u stvari je pitanje o nivoima. Na svakom nivou koji postoji vidi se tačno jedan čvor, poslednji sleva nadesno. Niti se neki nivo ne vidi, niti se sa istog nivoa vide dva.</p>
        <p>Zato se zadatak svodi na jedno od sledećeg:</p>
        <ul><li>skupi ceo nivo, pa uzmi poslednjeg;</li>
        <li>obilazi stablo tako da na svaki nivo prvi stigne baš onaj koji se vidi;</li>
        <li>sastavi pogled od dva manja, pogleda na levo i na desno podstablo.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Samo desno.</b> Put po desnim vezama daje tačan odgovor jedino kad je desna strana i najdublja. Početni primer i kadar posle uvoda pokazuju gde puca.</li>
        <li><b>Desno, a kad ga nema, levo.</b> I ovo je pogrešno. U početnom primeru se od 3 ide na 6, a 6 nema decu: put je gotov, a 7 i 8 su u sasvim drugoj grani.</li>
        <li><b>Vidi se čvor, a ne desno dete.</b> Najdesniji na nivou sme da bude levo dete svog roditelja. U početnom primeru su to i 7 i 8.</li>
        <li><b>Jednake vrednosti.</b> Brojevi smeju da se ponavljaju, pa „da li je ova vrednost već u odgovoru“ nije provera. Proverava se nivo.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 100.</li><li>Vrednosti su od −100 do 100.</li><li>O obliku se ne kaže ništa: stablo može da bude i lanac od 100 nivoa.</li></ul>
        <p>Sa najviše 100 nivoa rekurzija je bezbedna. Kad granice ne bi bilo, dubina bi postala važno pitanje; o tome je reč u poređenju.</p>`],
      ["Srodni zadaci", `
        <p>Ceo nivo, a ne samo njegov kraj, traži ${problem("0102", "level_order", "Level Order Traversal")}. Sused desno na istom nivou se povezuje u ${problem("0116", "next_right_pointers", "Populating Next Right Pointers")}.</p>`],
    ],
  };

  // ---------- 1. nivo po nivo ----------
  const byLevels = {
    id: "nivoi", tab: "1. Nivo po nivo", name: "Nivo po nivo", file: "levels", title: "Skupi ceo nivo, uzmi poslednjeg", height: 460,
    time: "O(n)", space: "O(w)",
    lead: "Ceo nivo stoji u jednom nizu, sleva nadesno. Poslednji u nizu se vidi. Deca svih čvorova iz niza, istim redom, čine sledeći nivo.",
    pro: "Pravilo iz zadatka se čita pravo iz koda, a dubina stabla ne opterećuje stek", con: "Drži ceo nivo, iako je od njega potreban samo jedan čvor",
    why: [["Prednost", "Bez rekurzije, pa radi i na lancu proizvoljne dužine."], ["Mana", "Za svaki čvor pravi i gasi još jednog vlasnika, i to ga usporava."]],
    frames({ root }) {
      const { by, val, levels } = index(root), f = [], view = [];
      const snap = (o) => f.push({ view: [...view], ...o });
      const items = (ids, state) => ids.map((id) => ({ id, text: val[id], state }));
      snap({ level: items(levels[0] ?? [], "compare"), next: [], hl: ["root.into_iter().collect();"], say: root ? `Prvi niz sadrži samo koren. U njemu će uvek stajati tačno jedan nivo, ceo, sleva nadesno.` : `Korena nema, pa je niz od početka prazan.` });
      let warned = false;
      levels.forEach((ids, d) => {
        const last = ids.at(-1); view.push(last);
        snap({ now: ids, at: last, fresh: d, level: ids.map((id) => ({ id, text: val[id], state: id === last ? "active" : "compare" })), next: [], hl: ["while let Some(last) = level.last() {", "view.push(last.borrow().val);"], say: d === 0 ? `Poslednji u nizu je ${val[last]}: on se vidi na nivou 0.` : `Nivo ${d} je ${code(list(ids.map((id) => val[id])))}. ${ids.length > 1 ? `Poslednji je ${val[last]}, i on zaklanja ostale.` : `${val[last]} je sam na nivou, pa se vidi.`}` });
        const next = [];
        ids.forEach((id, i) => {
          const kids = [by[id].left, by[id].right].filter(Boolean).map((n) => n.id), hid = i < ids.length - 1;
          next.push(...kids);
          const warn = hid && kids.length && !warned && !by[last].left && !by[last].right;
          if (warn) warned = true;
          snap({ now: ids.slice(i + 1), at: id, level: [...ids.slice(i + 1)].map((x) => ({ id: x, text: val[x], state: "compare" })), next: next.map((x) => ({ id: x, text: val[x], state: kids.includes(x) ? "active" : "seen" })), hl: ["for node in level.drain(..) {", ...(by[id].left ? ["next.extend(node.left.clone());"] : []), ...(by[id].right ? ["next.extend(node.right.clone());"] : [])], say: `${val[id]} izlazi iz niza. ${kids.length ? `${kids.length === 1 ? `Njegovo dete ${val[kids[0]]} ide` : `Njegova deca ${join(kids.map((k) => val[k]))} idu`} u sledeći nivo.` : "Dece nema."}${warn ? ` ${val[id]} se ne vidi, ali ne sme da se preskoči: ${val[last]}, koji ga zaklanja, nema decu, pa do sledećeg nivoa vode samo zaklonjeni čvorovi.` : ""}` });
        });
      });
      snap({ done: true, answer: finish(root, view), level: [], next: [], hl: ["std::mem::swap(&mut level, &mut next);"], say: `Niz je prazan: nivoa više nema. Odgovor je ${code(list(finish(root, view)))}. ${root ? `${Object.keys(by).length === 1 ? "Jedini čvor" : `Svaki od ${nodes(Object.keys(by).length)}`} je jednom ušao u niz i jednom izašao.` : ""}` });
      return f;
    },
    draw: (f, { root }) => { const { wide } = index(root); return [...scene(root, { view: f.view, fresh: f.fresh ?? -1, rays: f.done ? f.view.map((_, d) => d) : f.fresh != null ? [f.fresh] : [], look: (id) => (f.done ? (f.view.includes(id) ? "found" : "seen") : id === f.at ? "active" : f.now?.includes(id) || f.level.some((o) => o.id === id) ? "compare" : f.view.includes(id) ? "found" : "idle") }),
      ...(f.done ? [line(330, `odgovor: ${list(f.answer)}`)] : [...strip("a", 320, "level: trenutni nivo", f.level, wide), ...strip("b", 400, "next: njihova deca, sledeći nivo", f.next, wide)])]; },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("obilazak-po-nivoima", "obilazak po nivoima")} sa dva niza, isti kao u zadatku ${problem("0102", "level_order", "102")}. Tamo se u odgovor prepisuje ceo nivo, a ovde samo njegov poslednji član.</p>`],
      ["Zašto je tačno", `
        <p>Nulti nivo je koren, dakle uređen je sleva nadesno. Ako je to tačno za jedan nivo, tačno je i za sledeći: deca levljeg čvora stoje pre dece desnijeg, a kod istog roditelja ide levo pa desno. Zato je poslednji u nizu uvek najdesniji na nivou.</p>`],
      ["Zašto se ne sme nastaviti samo od vidljivog", `
        <p>Primamljiva ušteda je da se u sledeći nivo stave samo deca poslednjeg čvora. Ali onaj ko se vidi na jednom nivou ne mora da ima decu. Na sledećem se tada vidi potomak nekog od zaklonjenih, pa su potrebni svi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor uđe u niz i izađe iz njega jednom.</p>
        <p><b>Memorija, O(w)</b>, gde je w širina najšireg nivoa. Kod lanca je to jedan čvor. Kod punog stabla je poslednji nivo polovina svih: od 63 čvora u nizu su 32.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Niz koji počinje bez ijednog člana odmah prekida petlju, pa poseban slučaj nije potreban.</li>
        <li><b>Granica nivoa.</b> Sa jednim redom umesto dva niza mora da se zapamti koliko je čvorova bilo na početku nivoa, inače se ne zna ko je poslednji.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(last) = level.last()")} obavlja dva posla: proverava da nivo nije prazan, i daje njegovog poslednjeg člana. Vidi ${concept("while-let", "while let")}.</li>
        <li>${code("Option")} može da se pretvori u niz od nula ili jednog člana. Zato ${code("next.extend(node.left.clone())")} radi i kad deteta nema, bez ${code("if let")}. Vidi ${concept("extend", "extend")}.</li>
        <li>${concept("drain", "drain")} isprazni niz, a zauzetu memoriju mu ostavi. Uz ${concept("mem-swap", "mem::swap")} se dva niza koriste naizmenično kroz ceo obilazak.</li>
        <li>${code("clone()")} ne kopira podstablo, nego pravi još jednog vlasnika čvora. To je mala radnja, ali se ponavlja za svaki čvor.</li></ul>`],
    ],
  };

  // ---------- 2. desno pre levog ----------
  const rightFirst = {
    id: "desno-prvo", tab: "2. Desno pre levog", name: "Desno pre levog", file: "right_first", title: "Prvi na nivou je onaj koji se vidi", height: 440, best: true, technique: ["Depth-first search", "Recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Stablo se obilazi u dubinu, ali se uvek prvo ide desno. Tada na svaki nivo prvi stigne baš najdesniji čvor. Da li je neko već bio na nivou, kaže dužina odgovora.",
    pro: "Samo čita stablo: bez pomoćnih nizova i bez novih vlasnika čvorova", con: "Rekurzija je duboka koliko i stablo",
    why: [["Zašto ovo", "Jednako vreme O(n) kao i ostala, a u merenju najbrže na svim oblicima do 100 čvorova, koliko zadatak dozvoljava."], ["Kada ne", "Kad stablo može da bude lanac od mnogo hiljada čvorova: tada nivo po nivo."]],
    frames({ root }) {
      const { by, val, count } = index(root), f = [], view = [], seen = [], path = [];
      const snap = (o) => f.push({ view: [...view], seen: [...seen], path: [...path], ...o });
      snap({ hl: ["visit(&root, 0, &mut view);"], say: root ? `Odgovor je na početku prazan. Njegova dužina ima značenje: to je <b>broj nivoa na kojima je već neko bio</b>. Kreće se od korena, na dubini 0.` : "Korena nema. Prvi poziv se odmah vraća." });
      let hiddenSaid = 0, skipSaid = false, reached = 0, jumpSaid = false;
      const go = (n, d, side) => {
        if (!n) return;
        path.push(n.id);
        const was = view.length, isNew = d === was;
        if (isNew) view.push(n.id);
        const from = side === "levo" ? "visit(&node.left, depth + 1, view);" : side === "desno" ? "visit(&node.right, depth + 1, view);" : null;
        const up = path.length > 1 ? val[path.at(-2)] : null, fromLeft = side === "levo";
        let say;
        if (isNew) {
          say = `${d === 0 ? `Koren ${val[n.id]}: dubina 0, dužina 0.` : `${side === "desno" ? "Desno" : "Levo"} od ${up} je ${val[n.id]}, na dubini ${d}. Dužina odgovora je takođe ${was}.`} Jednake su, dakle na ovom nivou još niko nije bio, i <b>${val[n.id]} se vidi</b>.${fromLeft && !jumpSaid ? " Do njega je dovela leva grana, ali desno od njega na ovom nivou nema nikoga, jer bi taj bio posećen ranije." : ""}`;
          if (fromLeft) jumpSaid = true;
          reached = Math.max(reached, d);
        } else {
          say = `${side === "desno" ? "Desno" : "Levo"} od ${up} je ${val[n.id]}, na dubini ${d}, a odgovor već ima ${was} ${plural(was, "broj", "broja", "brojeva")}. ${hiddenSaid++ ? `Nivo ${d} je zauzeo ${val[view[d]]}.` : `Na nivou ${d} je pre njega bio ${val[view[d]]}, koji je desnije, pa ${val[n.id]} ostaje zaklonjen.`}`;
          if (!skipSaid && (n.left || n.right)) { skipSaid = true; say += " Ipak se silazi i kroz njega: ispod može da bude nivo do kog desna strana nije stigla."; }
        }
        snap({ at: n.id, fresh: isNew ? d : -1, was, depth: d, isNew, hl: [...(from ? [from] : []), "if depth == view.len() {", ...(isNew ? ["view.push(node.val);"] : [])], say });
        go(n.right, d + 1, "desno"); seen.push(n.id); go(n.left, d + 1, "levo");
        path.pop();
      };
      go(root, 0, null);
      snap({ done: true, answer: finish(root, view), hl: ["let Some(node) = node else { return };"], say: `${count === 1 ? "Posećen je jedini čvor" : `Posećeno je svih ${count}`}, a upisano ${view.length}: ${code(list(finish(root, view)))}. ${root ? "Nijedan upisan broj nije kasnije menjan ni brisan, jer je prvi na nivou odmah i pravi." : ""}` });
      return f;
    },
    draw(f, { root }) {
      const { val, levels } = index(root), visited = new Set(f.path.concat(f.seen));
      return [...scene(root, { view: f.view, fresh: f.fresh ?? -1, rays: f.done ? f.view.map((_, d) => d) : f.fresh >= 0 ? [f.fresh] : [], look: (id) => (f.done ? (f.view.includes(id) ? "found" : "seen") : id === f.at ? "active" : f.path.includes(id) ? "compare" : f.view.includes(id) ? "found" : visited.has(id) ? "seen" : "idle") }),
        ...(f.done ? [line(330, `odgovor: ${list(f.answer)}`)] : [
          ...strip("p", 320, "otvoreni pozivi, od korena do trenutnog čvora", f.path.map((id) => ({ id, text: val[id], state: id === f.at ? "active" : "compare" })), Math.max(1, levels.length)),
          line(400, f.at == null ? "dužina odgovora: 0" : `dubina ${f.depth} ${f.isNew ? "=" : "<"} dužina ${f.was}: ${f.isNew ? "nov nivo, upiši" : "nivo je već viđen"}`)])];
    },
    article: [
      ["Ideja", `
        <p>Obična ${concept("pretraga-u-dubinu", "pretraga u dubinu")} ide čvor, levo, desno. Ako se zameni redosled, pa se prvo siđe desno, čvorovi istog nivoa se posećuju zdesna nalevo. Prvi posećen na nivou je tada onaj koji se vidi, a svi posle njega su iza.</p>
        <p>Ostaje pitanje kako znati da je neko prvi na svom nivou. Posebna oznaka nije potrebna: u odgovoru je po jedan broj za svaki nivo na kom je neko već bio, pa je dovoljno uporediti dubinu sa njegovom dužinom.</p>`],
      ["Zašto je tačno", `
        <p><b>Redosled.</b> Uzmi dva čvora sa istog nivoa i njihovog najnižeg zajedničkog pretka. Jedan je u njegovom desnom podstablu, a drugi u levom. Celo desno se obiđe pre levog, pa desniji uvek stigne prvi.</p>
        <p><b>Dužina.</b> U dubinu se silazi po jedan nivo, pa pre nego što se stigne do dubine d, na svim manjim dubinama je već neko bio. Zato dubina nikad nije veća od dužine: ili je jednaka (nov nivo), ili je manja (nivo je viđen).</p>`],
      ["Zašto se leva strana ne preskače", `
        <p>Kad čvor na levoj strani nije vidljiv, to još ništa ne govori o njegovim potomcima. U početnom primeru 6 zaklanja 5, a ispod 5 je 7, koji se vidi. Koliko je duboko levo podstablo ne zna se dok se ne obiđe, pa se posete svi čvorovi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedna poseta po čvoru, a u njoj jedno poređenje.</p>
        <p><b>Memorija, O(h)</b>: u istom trenutku je otvoreno onoliko poziva koliko je čvor dubok. Puno stablo od 63 čvora ima 6 nivoa; lanac od 100 čvorova ima 100. Ni jedno ni drugo nije problem za stek.</p>`],
      ["Zamke", `
        <ul><li><b>Levo pre desnog.</b> Zamena dva poslednja reda i dalje radi bez greške, ali vraća pogled sa leve strane.</li>
        <li><b>Upis pod uslovom „veće“.</b> Uslov ${code("depth > view.len()")} nikad ne bi bio ispunjen, pa bi odgovor ostao prazan.</li>
        <li><b>Bez granice za dubinu.</b> Zadatak daje najviše 100 čvorova. Gde takve granice nema, prepunjen stack obori ceo program i ne može da se uhvati kao greška.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("visit")} dobija ${code("&Tree")}, referencu na mesto gde dete stoji ili ne stoji. Nijedan ${concept("rc-i-refcell", "Rc")} se ne kopira, pa se brojači vlasnika ne diraju. U merenju je upravo to razlika u odnosu na nivo po nivo.</li>
        <li>${code("let Some(node) = node else { return };")} odmah završi poziv za dete koje ne postoji. Vidi ${concept("let-else", "let else")}.</li>
        <li>${code("node.borrow()")} traje do kraja poziva, dakle i dok rade pozivi za decu. To sme, jer niko u stablo ne upisuje: ${concept("borrow-i-borrow-mut", "borrow")} dozvoljava proizvoljno mnogo čitalaca odjednom.</li>
        <li>Pomoćna funkcija je unutar glavne, pa se ceo blok može kopirati na LeetCode.</li></ul>`],
    ],
  };

  // ---------- 3. spajanje pogleda ----------
  const mergeViews = {
    id: "spajanje", tab: "3. Spajanje pogleda", name: "Spajanje pogleda", file: "merge_views", title: "Pogled se sastavlja od dva manja", height: 460,
    time: "O(n)", space: "O(n)",
    lead: "Svako podstablo ima svoj pogled. Pogled roditelja je on sam, pa pogled desnog deteta, a ispod njegovog dna deo levog koji viri dublje.",
    pro: "Nivo se nigde ne broji: potrebne su samo dužine dva pogleda", con: "Za svaki list se pravi nov niz, pa je na većim stablima najsporije",
    why: [["Prednost", "Najjasnije pokazuje zašto se leva strana uopšte vidi."], ["Mana", "Mnogo malih zauzimanja memorije za isti broj koraka."]],
    frames({ root }) {
      const { val, depth, count } = index(root), f = [], done = [];
      f.push({ say: root ? `Prvo se sastave pogledi na podstabla, pa tek onda pogled na celo stablo. Redovi ispod su poravnati po nivoima: isti stub je isti nivo.` : "Prazno stablo ima prazan pogled.", hl: ["let mut view = view_of(&root);"], done: [] });
      let dropped = 0, leafSaid = 0;
      const go = (n) => {
        if (!n) return [];
        const right = go(n.right), left = go(n.left), more = Math.max(0, left.length - right.length);
        // Ovde su pogledi zapisani od vrha ka dnu, jer se tako crtaju.
        const view = [n.id, ...right, ...left.slice(right.length)];
        const hid = left.length - more; dropped += hid;
        const say = !left.length && !right.length ? (leafSaid++ ? `${val[n.id]} je list, i vidi samo sebe.` : `${val[n.id]} nema decu. Pogled na podstablo od jednog čvora je taj čvor.`)
          : !left.length ? `Levo od ${val[n.id]} nema ničega. Ispod njega se vidi sve što se videlo na desnom podstablu: ${join(right.map((x) => val[x]))}.`
          : !right.length ? `Desno od ${val[n.id]} nema ničega, pa levo ništa ne zaklanja: vidi se ceo njegov pogled, ${join(left.map((x) => val[x]))}.`
          : more ? `Kod ${val[n.id]} desni pogled ima ${right.length} ${plural(right.length, "nivo", "nivoa", "nivoa")}, a levi ${left.length}. Desno zaklanja ${join(left.slice(0, right.length).map((x) => val[x]))}, a <b>ispod njegovog dna viri ${join(left.slice(right.length).map((x) => val[x]))}</b>.`
          : `Kod ${val[n.id]} levi pogled nije dublji od desnog, pa se od njega ne vidi ništa: ${join(left.map((x) => val[x]))} ${left.length === 1 ? "je zaklonjen" : "su zaklonjeni"}.`;
        done.push(n.id);
        f.push({ at: n.id, d: depth[n.id], right, left, hid, view, done: [...done], say,
          hl: [...(more ? [...(right.length ? ["view.truncate(view.len() - right.len());", "view.extend(right);"] : ["let mut view = view_of(&node.left);"])] : right.length ? ["view = right;"] : []), "view.push(node.val);"] });
        return view;
      };
      const all = go(root);
      f.push({ end: true, full: all, done: [...done], answer: all.map((id) => val[id]), hl: ["view.reverse();"], say: `Pogled na celo stablo je ${code(list(all.map((id) => val[id])))}. ${count === 1 ? "U kodu su pogledi zapisani odozdo naviše, pa se na kraju okreću." : root ? `Od ${nodes(count)} ${all.length === 1 ? "se vidi 1" : `${plural(all.length, "se vidi", "se vide", "se vidi")} ${all.length}`}, a ${dropped === 0 ? "nijedan nije zaklonjen" : `${dropped} ${plural(dropped, "je zaklonjen", "su zaklonjena", "je zaklonjeno")}. Svaki zaklonjen je odbačen tačno jednom`}. U kodu su pogledi zapisani odozdo naviše, pa se na kraju okreću.` : ""}` });
      return f;
    },
    draw(f, { root }) {
      const { val, levels } = index(root), n = levels.length, x0 = 250, col = (d) => x0 + d * STEP;
      const row = (key, y, label, ids, from, state) => [mark.text("l" + key, x0 - 12, y + 22, label, { anchor: "end", cls: "label", size: 14 }), ...ids.map((id, i) => mark.cell(`${key}${from + i}`, col(from + i), y, CELL, 34, val[id], { size: 16, state: state(i) }))];
      const inside = new Set(f.at == null ? [] : (function all(x) { return x ? [x.id, ...all(x.left), ...all(x.right)] : []; })(index(root).by[f.at]));
      return [...scene(root, { view: f.end ? f.full : [], rays: f.end ? f.full.map((_, d) => d) : [], look: (id) => (f.end ? (f.full.includes(id) ? "found" : "seen") : id === f.at ? "active" : f.view?.includes(id) ? "compare" : inside.has(id) || f.done.includes(id) ? "seen" : "idle") }),
        ...(f.end ? [line(330, `odgovor: ${list(f.answer)}`)] : [
          ...levels.map((_, d) => mark.text(`h${d}`, col(d) + CELL / 2, 300, `nivo ${d}`, { anchor: "middle", cls: "label", size: 12 })),
          ...(f.at == null ? [mark.text("wait", x0 + n * STEP / 2, 350, "još nema nijednog pogleda", { anchor: "middle", cls: "label", size: 14 })] : [
            ...row("r", 310, "pogled desno", f.right, f.d + 1, () => "compare"),
            ...row("w", 354, "pogled levo", f.left, f.d + 1, (i) => (i < f.hid ? "dim" : "compare")),
            ...row("s", 406, `zajedno, od ${val[f.at]}`, f.view, f.d, (i) => (i ? "found" : "active"))])])];
    },
    article: [
      ["Ideja", `
        <p>Prethodna dva rešenja gledaju stablo odozgo. Ovo sastavlja odgovor ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}: svaki poziv vrati ceo pogled na svoje podstablo, a roditelj od dva napravi jedan.</p>
        <p>Pravilo spajanja je ključno zapažanje zadatka zapisano kao račun. Desno podstablo visine r zaklanja prvih r nivoa levog. Od levog zato ostaje ono što je dublje od r, a to može da bude i ništa.</p>`],
      ["Zašto je tačno", `
        <p>U podstablu je na svakom nivou svaki čvor desne strane desnije od svakog čvora leve. Dokle desna strana stiže, vidi se njen najdesniji, a to je baš pogled na nju. Ispod toga od desne strane nema nikoga, pa se vidi najdesniji iz leve. Koren je sam na svom nivou.</p>`],
      ["Zašto prepisivanje ne kvari vreme", `
        <p>Kad je levo dublje, desni pogled se prepisuje u levi niz. Izgleda kao da bi to moglo da se ponavlja na svakom nivou i da naraste do O(n · h).</p>
        <p>Ne može: za svaki prepisan broj iz desnog pogleda odbačen je po jedan iz levog, onaj sa istog nivoa. Odbačen čvor se više nigde ne pojavljuje, pa je prepisivanja ukupno najviše n. Kad je desno dublje ili jednako, ne prepisuje se ništa, nego se uzme ceo niz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(n)</b> u najgorem slučaju: dok se radi leva strana, pogledi desnih čekaju. Uz to je tu i rekurzija, kao u drugom rešenju.</p>`],
      ["Zamke", `
        <ul><li><b>Dužina umesto dubine.</b> Porede se visine dva podstabla, a ne brojevi čvorova. Pogled ima tačno jedan član po nivou, pa je njegova dužina ujedno i visina.</li>
        <li><b>Dodavanje na početak.</b> Da je pogled zapisan od vrha, roditelj bi išao na početak niza i svaki put pomerao sve ostale. Na lancu bi to bilo O(n²).</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("truncate")} skrati niz na mestu, a ${code("extend(right)")} u njega preseli drugi. Zauzima se nova memorija samo ako ne staje.</li>
        <li>${code("view = right")} je premeštanje, a ne kopiranje: stari niz se oslobodi, a novi promeni vlasnika.</li>
        <li>${code("Vec::new()")} za nepostojeće dete ne zauzima memoriju. Prvo zauzimanje je tek kad list upiše sebe.</li></ul>`],
    ],
  };

  LC.start({
    number: 199, title: "Binary Tree Right Side View", difficulty: "Srednje", url: "https://leetcode.com/problems/binary-tree-right-side-view/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "stablo",
      summary: "Vrednosti čvorova koji se vide sa desne strane binarnog stabla: najdesniji na svakom nivou.",
      topics: ["Binary tree"],
      techniques: ["Level-order traversal", "Bottom-up tree recursion", "Depth-first search", "Recursion"],
      structures: ["Binary tree", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "extend", "let else", "mem::swap", "push and pop", "Rc and RefCell", "swap and reverse", "Vec::drain", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 52 }],
      presets: [
        { label: "Leva strana je dublja", values: { t: "1, 2, 3, 4, 5, null, 6, 9, null, 7, null, null, null, null, null, 8" } },
        { label: "LeetCode primer", values: { t: "1, 2, 3, null, 5, null, 4" } },
        { label: "Sve desno je plitko", values: { t: "1, 2, 3, 4, null, null, null, 5" } },
        { label: "Puno stablo", values: { t: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Cik-cak", values: { t: "1, 2, null, null, 3, 4, null, null, 5" } },
        { label: "Jednake vrednosti", values: { t: "5, 5, 5, 5, null, null, null, 5" } },
        { label: "Jedan čvor", values: { t: "7" } },
        { label: "Prazno stablo", values: { t: "" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 100)) throw new Error("stablo: vrednosti su od −100 do 100.");
        return { root };
      },
      random(rnd) {
        const grow = (n, room) => {
          if (!n) return null;
          const half = 2 ** (room - 1) - 1, from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
          return { val: Math.floor(rnd() * 201) - 100, left: grow(at, room - 1), right: grow(n - 1 - at, room - 1) };
        };
        return { root: tree.parse(tree.format(grow(Math.floor(rnd() * (MAX_NODES + 1)), MAX_LEVELS))) };
      },
      /** Nezavisno od scena: na svakoj visini na crtežu pobeđuje čvor sa najvećim x. */
      valid({ root }, ans) {
        const best = [];
        for (const s of tree.place(root).values()) if (!best[s.depth] || s.x > best[s.depth].x) best[s.depth] = s;
        return String(ans) === String(best.map((s) => s.node.val));
      },
    },
    scenes: [task, byLevels, rightFirst, mergeViews],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumično stablo"], ["full", "puno stablo"], ["chain", "lanac ulevo"]],
      race: [10, 30, 100, 1000],
      benchNote: "Vreme je za jedan poziv. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo; pravljenje i rastavljanje stabla se ne meri. Zadatak dozvoljava do 100 čvorova, a veće mere pokazuju kuda stvar ide.",
      verdictTitle: "Izabrano: desno pre levog",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { levels: "nivo po nivo", merge_views: "spajanje pogleda" }, kinds = { random: "nasumično", full: "puno", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.right_first).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.right_first)}`)));
        const r = at("random", 100), f = at("full", 100), c = at("chain", 100), big = at("chain", 10000);
        return `<p>Sva tri rešenja su O(n), pa odlučuje merenje. Za nasumično stablo od 100 čvorova, što je najviše po zadatku, izabranom treba ${t(r.right_first)}.</p>
        <ul><li><b>Zašto ne nivo po nivo:</b> na istom stablu mu treba ${t(r.levels)}, dakle ${x(r.levels, r.right_first)} puta više, a na punom ${x(f.levels, f.right_first)} puta. Za svaki čvor pravi još jednog vlasnika i prolazi ga kroz dva niza, dok rekurzija samo čita.</li>
        <li><b>Zašto ne spajanje pogleda:</b> ${t(r.merge_views)}, ili ${x(r.merge_views, r.right_first)} puta više. Posao po čvoru je isti, ali svaki list zauzme svoj niz u memoriji.</li>
        <li><b>Lanac:</b> na 100 čvorova je rekurzija i dalje najbrža, ${t(c.right_first)} prema ${t(c.levels)} za nivo po nivo. Sa dubinom se prednost topi: na 10.000 čvorova je ${t(big.right_first)} prema ${t(big.levels)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od ostala dva."}</li></ul>`;
      },
      article: [
        ["Tri puta do istog pravila", `
          <table><thead><tr><th>rešenje</th><th>kako zna ko je poslednji na nivou</th><th>šta drži u memoriji</th></tr></thead><tbody>
          <tr><td>nivo po nivo</td><td>ceo nivo stoji u nizu</td><td>najširi nivo, O(w)</td></tr>
          <tr><td>desno pre levog</td><td>prvi stiže na nivo</td><td>put od korena, O(h)</td></tr>
          <tr><td>spajanje pogleda</td><td>desno podstablo zaklanja levo do svoje dubine</td><td>pogledi koji čekaju, O(n)</td></tr></tbody></table>
          <p>U sva tri se obiđe svaki čvor. To ne može da se izbegne: i poslednji posećen list može da bude onaj na dnu, koji se vidi.</p>`],
        ["Širina protiv visine", `
          <p>O(w) i O(h) se ne mogu porediti bez oblika stabla. Puno stablo od 10.000 čvorova ima 14 nivoa, a hiljade čvorova na jednom nivou: tu je rekurzija štedljivija. Kod lanca je obrnuto: u nizu je uvek jedan čvor, a otvorenih poziva ima koliko i čvorova.</p>
          <p>Razlika nije samo u broju bajtova. Niz raste na heap-u i ograničen je memorijom računara, a otvoreni pozivi stoje na stack-u niti, koji je mnogo manji. Zato se za stabla bez granice za dubinu bira nivo po nivo.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Dubina je poznata i mala, ili je stablo uravnoteženo:</b> desno pre levog.</li>
          <li><b>Stablo dolazi iz tuđeg unosa, pa može da bude i lanac:</b> nivo po nivo.</li>
          <li><b>Traži se i nešto drugo o nivou</b> (zbir, najveći, broj čvorova): nivo po nivo, jer je ceo nivo tu.</li>
          <li><b>Pogledi na sva podstabla su potrebni</b>, a ne samo na celo stablo: spajanje, jer ih usput sva i napravi.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Jedan red i brojanje.</b> Isti obilazak po nivoima, samo sa jednim ${concept("vecdeque", "VecDeque")} i zapamćenim brojem čvorova nivoa. Ideja je ista kao u prvom rešenju.</li>
          <li><b>Levo pre desnog, sa prepisivanjem.</b> Običan obilazak u kom svaki čvor upiše sebe na mesto svog nivoa, pa poslednji upis ostane. Isto vreme, ali se svaki nivo upisuje više puta.</li>
          <li><b>Sopstveni stek</b> sa parovima (čvor, dubina). To je drugo rešenje bez rekurzije, i vredi ga napisati kad dubina nije ograničena, a stablo je široko.</li>
          <li><b>${concept("morisov-obilazak", "Morisov obilazak")}.</b> Radio bi sa O(1) dodatne memorije, ali mora da broji dubinu i pri povratku kroz niti, i privremeno menja stablo. Za najviše 100 čvorova se to ne isplati.</li></ul>`],
      ],
    },
  });
})();
