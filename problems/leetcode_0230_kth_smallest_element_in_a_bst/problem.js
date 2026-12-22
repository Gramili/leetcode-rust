// Kth Smallest Element in a BST: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- stablo i račun ----------
  const MAX_NODES = 9, MAX_LEVELS = 4, SIZE = 38, STEP = 62, PLACE = { x: 380, y: 34, dx: STEP, dy: 52 };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const order = (root) => tree.inorder(root);
  const ids = (n) => order(n).map((x) => x.id);
  const rowsOf = (root) => { const out = []; for (let row = [root]; row.length; row = row.flatMap((n) => [n.left, n.right].filter(Boolean))) out.push(row); return out; };
  const paint = (...pairs) => { const out = {}; for (const [list, state] of pairs) for (const i of list) out[i] = state; return out; };

  // ---------- zajedničko crtanje ----------
  const LINE = 240;
  const strong = (key, y, t) => mark.text(key, 380, y, t, { anchor: "middle", cls: "strong", size: 15 });
  /**
   * Stablo, a ispod njega red u kom svaki čvor ima polje u istoj koloni. Kolone su redosled obilaska,
   * pa je red uređen. `line` su čvorovi čije je polje popunjeno, `drops` oni od kojih se crta strelica naniže.
   */
  function scene(root, f) {
    const at = tree.place(root, PLACE), all = order(root);
    return [
      ...(f.drops ?? []).map((id) => mark.link(`d${id}`, at.get(id).x, at.get(id).y + SIZE / 2 + 2, at.get(id).x, LINE - 3, { arrow: true, state: "compare" })),
      ...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: f.look?.[n.id] ?? "idle" }) }),
      ...all.flatMap((n, i) => [
        mark.cell(`q${n.id}`, at.get(n.id).x - 25, LINE, 50, 32, f.line?.includes(n.id) ? n.val : "", { size: String(n.val).length > 4 ? 13 : 16, state: f.line?.includes(n.id) ? f.cells?.[n.id] ?? "seen" : "ghost" }),
        mark.text(`r${i}`, at.get(n.id).x, LINE + 48, i + 1, { anchor: "middle", cls: "label", size: 12 })]),
      ...(f.note ? [strong("note", 322, f.note)] : []),
    ];
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stablo pretrage je uređen niz, samo razmaknut po visini", height: 340,
    lead: "Dato je binarno stablo pretrage i broj k. Treba vratiti k-tu najmanju vrednost, brojano od 1.",
    frames({ root, k }) {
      const all = order(root), n = all.length, byLevels = rowsOf(root), listed = byLevels.flat(), f = [], goal = all[k - 1], left = ids(root.left), right = ids(root.right);
      f.push({ note: `k = ${k}`, say: `U stablu ${plural(n, "je", "su", "je")} ${nodes(n)}. Traži se ${k}. po veličini, a ispod stabla čeka ${n === 1 ? "jedno mesto" : "red od toliko mesta"}, od najmanjeg do najvećeg.` });
      f.push({ look: { [listed[k - 1].id]: "compare" }, note: `${k}. u zapisu po nivoima: ${listed[k - 1].val}`, say: `Zapis stabla ide nivo po nivo i <b>nije uređen</b>. U njemu je ${k}. ${listed[k - 1].val}, a to ${listed[k - 1] === goal ? "je ovde tačno samo slučajno" : "nije odgovor"}. O veličini ne govori nivo, nego strana.` });
      f.push({ look: { ...paint([left, "found"], [right, "compare"]), [root.id]: "active" }, note: `levo ${left.length}, koren, desno ${right.length}`, say: `U stablu pretrage je levo od ${root.val} sve manje, a desno sve veće. ${left.length ? `Levo ${plural(left.length, "je", "su", "je")} ${nodes(left.length)}, pa je ${root.val} tačno ${left.length + 1}. po veličini.` : `Levo nema nikoga, pa je ${root.val} najmanji.`}` });
      const line = [];
      byLevels.forEach((row, d) => {
        const now = row.map((x) => x.id); line.push(...now);
        f.push({ line: [...line], drops: now, look: { ...paint([line, "seen"]), ...paint([now, "active"]) }, cells: paint([now, "active"]), note: d === 0 ? `${root.val} ide na mesto ${left.length + 1}` : `nivo ${d}: ${row.map((x) => x.val).join(", ")}`,
          say: d === 0 ? `Koren se spusti pravo naniže, na svoje mesto. Manji će stati levo od njega, a veći desno, i više se neće mešati.` : d === 1 ? `Isto pravilo važi u svakom podstablu. ${join(row.map((x) => x.val))} ${row.length > 1 ? "padaju svaki na svoju stranu, tako da između ostane mesta tačno za njihove potomke." : "ostavlja mesta tačno za svoje potomke."}` : `${join(row.map((x) => x.val))}: opet svako u svojoj koloni.` });
      });
      f.push({ line, cells: paint([line, "compare"]), note: "sleva nadesno: od najmanjeg do najvećeg", say: `Red je uređen, a brojevi se međusobno nijednom nisu poredili. Čitanje kolona sleva nadesno je redosled <b>levo, čvor, desno</b>, i važi u svakom podstablu.` });
      f.push({ line, done: true, answer: goal.val, look: { ...paint([ids(root), "dim"]), ...paint([all.slice(0, k).map((x) => x.id), "seen"]), [goal.id]: "found" }, cells: { ...paint([all.slice(k).map((x) => x.id), "dim"]), [goal.id]: "found" }, note: `odgovor: ${goal.val}`, say: `${k}. polje je ${goal.val}. ${k < n ? `Ono što je desno od njega (${all.slice(k).map((x) => x.val).join(", ")}) za odgovor uopšte nije bilo potrebno.` : "To je ujedno i najveći, pa su ovde bili potrebni svi."} Rešenja se razlikuju po tome šta urade sa čvorovima koji ne utiču na odgovor.` });
      return f;
    },
    draw: (f, { root }) => scene(root, f),
    article: [
      ["Šta se traži", `
        <p>Iz korena ${concept("binarno-stablo-pretrage", "binarnog stabla pretrage")} i broja k treba vratiti k-tu najmanju vrednost.</p>
        <pre>[3, 1, 4, null, 2],              k = 1  ->  1
[5, 3, 6, 2, 4, null, null, 1],  k = 3  ->  3</pre>
        <p>Zadatak ima i dodatno pitanje: šta ako se stablo često menja, a k-ti se često traži? O tome govori poslednje rešenje.</p>`],
      ["Ključno zapažanje", `
        <p>Stablo pretrage je uređen niz čiji su članovi razmaknuti po visini. Ako svaki čvor dobije svoju kolonu po redosledu levo, čvor, desno, i spusti se naniže, brojevi padnu u uređen red. Zato je k-ti najmanji isto što i k-ti u tom ${concept("obilazak-stabla", "obilasku")}.</p>
        <p>Iz iste slike sledi i druga stvar: mesto čvora u podstablu je broj čvorova levo od njega, plus jedan. Ko zna taj broj, ne mora da obilazi.</p>`],
      ["Zašto je red uređen", `
        <p>Uzmi bilo koja dva čvora. Ako je jedan iznad drugog, drugi je u njegovom levom ili desnom podstablu, pa pravilo stabla odmah kaže koji je manji. Ako nije, imaju najnižeg zajedničkog pretka: jedan je levo od njega, dakle manji, a drugi desno, dakle veći. U oba slučaja manji ima levlju kolonu.</p>`],
      ["Zamke", `
        <ul><li><b>Brojanje po nivoima.</b> k-ti u zapisu ulaza nema veze sa k-tim po veličini.</li>
        <li><b>k kreće od 1.</b> Niz kreće od 0, pa je odgovor na mestu k − 1.</li>
        <li><b>Najmanji nije obavezno list.</b> To je čvor do kog se dođe idući samo levo, a on sme da ima desno dete.</li>
        <li><b>Posle čvora ne dolazi obavezno njegov roditelj.</b> Ako čvor ima desno podstablo, sledeći je najmanji iz njega.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 10<sup>4</sup>, a k je od 1 do broja čvorova, pa odgovor uvek postoji.</li><li>Vrednosti su od 0 do 10<sup>4</sup>.</li><li>Stablo ne mora da bude uravnoteženo. Sme da bude i lanac od 10<sup>4</sup> nivoa.</li></ul>`],
      ["Srodni zadaci", `
        <p>Sam obilazak, sa tri načina da se zapamti put nazad, je ${problem("0094", "inorder_traversal", "Inorder Traversal")}. Obilazak koji može da stane i kasnije nastavi je ${problem("0173", "bst_iterator", "BST Iterator")}.</p>`],
    ],
  };

  // ---------- 1. ceo obilazak ----------
  const fullWalk = {
    id: "ceo", tab: "1. Ceo obilazak", name: "Ceo obilazak", file: "full_walk", title: "Prepiši sve, pa pročitaj k-ti", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Stablo se obiđe redom levo, čvor, desno i prepiše u niz. Niz je uređen, pa je odgovor na mestu k − 1.",
    pro: "Najkraće, a uređen niz ostaje i za druga pitanja", con: "Obiđe i prepiše celo stablo i kad je k = 1",
    why: [["Prednost", "Ako se stablo ne menja, svako sledeće k je samo čitanje iz niza."], ["Mana", "Za jedno k radi i sve ono što dolazi posle njega."]],
    frames({ root, k }) {
      const all = order(root), n = all.length, f = [], line = [];
      f.push({ look: { [root.id]: "active" }, note: "niz je prazan", hl: ["write_down(&root, &mut sorted);"], say: "Obilazak kreće od korena, ali se koren ne upisuje prvi. Pre njega ide celo njegovo levo podstablo." });
      all.forEach((x, i) => {
        line.push(x.id);
        f.push({ line: [...line], look: { ...paint([line, "seen"]), [x.id]: "active" }, cells: { [x.id]: "active" }, note: `upisano: ${i + 1} od ${n}`, hl: ["sorted.push(node.val);"],
          say: i === 0 ? `Prvi na redu je ${x.val}: levo od njega nema ničega.` : i === k - 1 ? `Upisan je ${x.val}, i to je ${k}. po redu. <b>Odgovor je već u nizu</b>${i < n - 1 ? ", ali obilazak to ne zna i ide dalje" : ""}.` : i >= k ? `${x.val}: posao koji na odgovor više ne utiče.` : `Sledeći je ${x.val}, veći od svih dosadašnjih.` });
      });
      f.push({ line, done: true, answer: all[k - 1].val, look: { ...paint([line, "seen"]), [all[k - 1].id]: "found" }, cells: { [all[k - 1].id]: "found" }, note: `sorted[${k - 1}] = ${all[k - 1].val}`, hl: ["sorted[k as usize - 1]"], say: `Na mestu ${k - 1} je ${all[k - 1].val}. ${plural(n, "Posećen je", "Posećena su", "Posećeno je")} ${nodes(n)}, a ${k < n ? `za odgovor ${plural(k, "je bio dovoljan", "su bila dovoljna", "je bilo dovoljno")} ${k}` : "ovde su svi i bili potrebni"}.` });
      return f;
    },
    draw: (f, { root }) => scene(root, f),
    article: [
      ["Ideja", `
        <p>Pitanje o stablu se pretvori u pitanje o nizu. Kad je niz uređen, k-ti najmanji je član na mestu k − 1. Sortiranje nije potrebno, jer ${concept("obilazak-stabla", "obilazak po redu")} niz već pravi uređenim.</p>`],
      ["Zašto je tačno", `
        <p>Za svaki čvor se prvo upiše sve levo, dakle sve manje, pa on sam, pa sve desno, dakle sve veće. Ako su delovi uređeni, uređen je i spoj, a prazan deo je uređen sam po sebi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> bez obzira na k. Za 10.000 čvorova i k = 1 se upiše 10.000 brojeva, a pročita prvi.</p>
        <p><b>Memorija, O(n)</b> za niz i O(h) za otvorene pozive.</p>`],
      ["Zamke", `
        <ul><li><b>Pomeraj za jedan.</b> ${code("sorted[k]")} vraća sledeći po veličini, a za k = n prekida program.</li>
        <li><b>Niz zastareva.</b> Čim se stablo promeni, upisani red više ne važi.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("write_down")} dobija niz kao ${code("&mut Vec<i32>")}. Svi pozivi dopisuju u isti niz, pa nema spajanja manjih.</li>
        <li>k je ${code("i32")}, a indeks mora da bude ${code("usize")}. U ${code("k as usize - 1")} se prvo menja tip, pa oduzima; pošto je k bar 1, rezultat nikad nije ispod nule.</li></ul>`],
    ],
  };

  // ---------- 2. stani kod k ----------
  const early = {
    id: "stani", tab: "2. Stani kod k", name: "Obilazak do k-tog", file: "stop_at_k", title: "Broji usput i vrati se čim brojač padne na nulu", height: 340, best: true, technique: ["Tree traversal", "Recursion"],
    time: "O(h + k)", space: "O(h)",
    lead: "Isti obilazak, ali se ništa ne zapisuje: svaki čvor smanji brojač. Kad brojač padne na nulu, odgovor je tu, i svi otvoreni pozivi se odmah vraćaju.",
    pro: "Ne dira ništa desno od odgovora i ne pravi nikakav niz", con: "Za veliko k obiđe skoro celo stablo",
    why: [["Zašto ovo", "Za jedno pitanje najmanje posla: put do najmanjeg i k čvorova."], ["Kada ne", "Kad se k-ti traži stalno iznova: tada stablo treba da pamti veličine."]],
    frames({ root, k }) {
      const all = order(root), n = all.length, f = [], line = [], path = [], touched = new Set();
      let left = k, answer = null, downs = 0, rights = 0;
      const snap = (o) => f.push({ line: [...line], touched: touched.size, ...o });
      const look = (at, state = "active") => ({ ...paint([path.map((x) => x.id), "compare"], [line, "seen"]), [at]: state });
      snap({ look: { [root.id]: "active" }, note: `treba još: ${left}`, hl: ["let mut left = k;", "find(&root, &mut left)"], say: `Brojač kaže koliko čvorova još treba izbrojati. Na početku je to ${k}.` });
      const go = (x) => {
        if (!x || answer) return;
        const down = [x]; path.push(x); touched.add(x.id);
        while (down.at(-1).left) { const next = down.at(-1).left; down.push(next); path.push(next); touched.add(next.id); }
        const fresh = down.length > 1;
        if (fresh) snap({ look: look(down.at(-1).id), note: `treba još: ${left}`, hl: ["let found = find(&node.left, left);"], say: `Od ${x.val} se ide levo dokle može: ${down.map((y) => y.val).join(" → ")}. ${downs++ ? "Usput se opet ništa ne broji." : `Usput se <b>ništa ne broji</b>, jer svako na tom putu ima ispod sebe nekog manjeg. Čvorovi na putu čekaju.`}` });
        for (const y of down.reverse()) {
          left--; line.push(y.id); path.splice(path.indexOf(y), 1);
          if (!left) { answer = y; snap({ look: look(y.id, "found"), cells: { [y.id]: "found" }, note: "brojač je 0", hl: ["if *left == 0 {", "return Some(node.val);"], say: `Na redu je ${y.val}. Brojač pada na <b>0</b>, dakle ovo je ${k}. po veličini.` }); return; }
          snap({ look: look(y.id), cells: { [y.id]: "active" }, note: `treba još: ${left}`, hl: ["*left -= 1;", ...(y.right ? ["find(&node.right, left)"] : [])], say: `${line.length === 1 ? `Najmanji je ${y.val}: levo od njega nema ničega.` : `Na redu je ${y.val}, jer je sve manje od njega izbrojano.`} Treba još ${left}. ${y.right ? `${rights++ ? "Ima" : "Pre povratka naviše mora da se prođe"} desno podstablo, sa korenom ${y.right.val}.` : ""}` });
          go(y.right);
          if (answer) return;
        }
      };
      go(root);
      const rest = all.filter((x) => !touched.has(x.id)).map((x) => x.id), wait = path.length;
      f.push({ line, done: true, answer: answer.val, look: { ...paint([ids(root), "seen"], [rest, "dim"]), [answer.id]: "found" }, cells: { [answer.id]: "found" }, note: `odgovor: ${answer.val}, posećeno ${touched.size} od ${n}`, hl: ["if found.is_some() {", "return found;"], say: `${wait ? `Pozivi koji su čekali (${join(path.map((x) => x.val))}) vide da je odgovor nađen i samo ga proslede.` : "Nijedan drugi poziv ne čeka sa poslom."} ${rest.length ? `${plural(rest.length, "Nedirnut je ostao", "Nedirnuta su ostala", "Nedirnuto je ostalo")} ${nodes(rest.length)}.` : "Ovde su posećeni svi, jer ih toliko treba ili stoje na putu."}` });
      return f;
    },
    draw: (f, { root }) => scene(root, f),
    article: [
      ["Ideja", `
        <p>U uređenom nizu za k-ti član ne treba ništa posle njega. Ni u obilasku. Pošto ${concept("obilazak-stabla", "obilazak")} vrednosti daje od najmanje naviše, dovoljno je brojati i stati. Niz ne treba, jer se od njega ionako čita jedan član.</p>`],
      ["Zašto je tačno", `
        <p>Čvor smanji brojač tek kad su izbrojani svi iz njegovog levog podstabla. Kad neki čvor dođe na red, izbrojani su tačno svi manji od njega. Onaj kod kog brojač padne na nulu ima zato tačno k − 1 manjih.</p>`],
      ["Kako se staje usred rekurzije", `
        <p>Običan ${code("return")} završi samo jedan poziv, a iznad njega ih može biti još mnogo. Zato poziv vraća ${code("Option<i32>")}: ${code("Some")} znači „gotovo je, evo odgovora“, a ${code("None")} „nije ovde, nastavi“. Svaki poziv posle levog podstabla prvo pogleda šta je dobio, i ako je gotovo, prosledi to naviše.</p>
        <p>Ako se ta provera izostavi, rezultat može da ostane tačan samo uz dodatnu promenljivu, ali se obiđe celo stablo i ušteda nestane.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h + k).</b> Silazak do najmanjeg je najviše h, a posle toga se izbroji k čvorova. Dodatno se može posetiti samo onaj ko je na putu, a takvih je najviše h.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive. U uravnoteženom stablu od 10.000 čvorova je to 14, a u lancu svih 10.000.</p>`],
      ["Zamke", `
        <ul><li><b>Brojanje na silasku.</b> Ako se brojač smanji pre odlaska levo, broji se redosled čvor, levo, desno, a on nije uređen.</li>
        <li><b>Brojač po vrednosti.</b> Kad bi ${code("find")} dobio ${code("i32")} umesto ${code("&mut i32")}, svaki poziv bi imao svoju kopiju, i roditelj ne bi znao koliko je levo izbrojano.</li>
        <li><b>Lanac od 10.000 čvorova.</b> Toliko duboka rekurzija zavisi od veličine stack-a niti. Preveden sa optimizacijama, ovaj kod je na takvom lancu prošao u niti sa 1 MB. Bez optimizacija su pozivi veći, pa test koristi veću nit.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.as_ref()?")} za prazno mesto odmah vraća ${code("None")}, što ovde baš i znači „nije nađeno, nastavi“. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>Upitnik ne može da zameni proveru posle levog podstabla. On izlazi na ${code("None")}, a ovde treba izaći na ${code("Some")}. Zato stoji ${concept("is-some-and-i-is-none-or", "is_some")} i običan ${code("return")}.</li>
        <li>${code("expect")} na kraju kaže zašto greške nema: zadatak obećava da je k najviše koliko i čvorova.</li></ul>`],
    ],
  };

  // ---------- 3. stablo sa veličinama ----------
  const clone = (x) => x && { ...x, left: clone(x.left), right: clone(x.right) };
  const count = (x) => (x ? 1 + count(x.left) + count(x.right) : 0);
  const sizesOf = (root) => Object.fromEntries(order(root).map((x) => [x.id, count(x)]));
  /** Dodaje vrednost i vraća { root, path }; put su čvorovi kojima raste veličina. */
  function insert(root, val) {
    const copy = clone(root), path = []; let x = copy;
    for (;;) { path.push(x.id); const side = val < x.val ? "left" : "right"; if (!x[side]) { x[side] = { id: 100, val, left: null, right: null }; return { root: copy, path }; } x = x[side]; }
  }
  /** Vrednost za primer izmene: ona koje nema, po mogućstvu manja od k-te, i što bliže korenu. */
  function newcomer(root, k) {
    const v = order(root).map((x) => x.val), out = [];
    if (v[0] > 0) out.push([v[0] - 1, 0]);
    v.forEach((a, i) => { const b = v[i + 1] ?? 10001; if (b - a > 1) out.push([i + 1 < v.length ? (a + b) >> 1 : Math.min(a + 10, 10000), i + 1]); });
    return out.map(([val, at]) => ({ val, at, depth: insert(root, val).path.length })).sort((a, b) => (b.at < k) - (a.at < k) || a.depth - b.depth)[0];
  }
  const counted = {
    id: "velicine", tab: "3. Veličine", name: "Stablo sa veličinama", file: "counted_tree", title: "Broj čvorova levo kaže kuda dalje", height: 390,
    time: "O(n)", space: "O(n)",
    lead: "Svaki čvor pamti koliko ih je u njegovom podstablu. Tada se k-ti traži jednim silaskom, kao obična pretraga. Priprema je skuplja od jednog pitanja, ali se plaća jednom.",
    pro: "Posle pripreme je svako pitanje O(h), i izmena stabla takođe", con: "Za samo jedno pitanje je najsporije, jer prvo mora da napravi svoje stablo",
    why: [["Prednost", "Odgovor na dodatak zadatka: česte izmene i česta pitanja."], ["Mana", "Zadati čvor nema polje za veličinu, pa se celo stablo prepisuje."]],
    frames({ root, k }) {
      const f = [], sizes = {}, full = sizesOf(root), n = full[root.id];
      const val = Object.fromEntries(order(root).map((x) => [x.id, x.val]));
      f.push({ root, sizes: {}, look: {}, note: "još nijedna veličina nije poznata", hl: ["let tree = counted(&root);"], say: "Priprema: pravi se stablo istog oblika, u kom svaki čvor ispod sebe ima zapisanu veličinu svog podstabla." });
      let leaves = 0;
      const prepare = (x) => {
        if (!x) return;
        prepare(x.left); prepare(x.right); sizes[x.id] = full[x.id];
        const l = full[x.left?.id] ?? 0, r = full[x.right?.id] ?? 0;
        f.push({ root, sizes: { ...sizes }, look: { ...paint([Object.keys(sizes), "seen"], [[x.left?.id, x.right?.id].filter((i) => i != null), "compare"]), [x.id]: "active" }, note: `veličina za ${x.val}: ${l} + 1 + ${r} = ${l + 1 + r}`, hl: ["size: size(&left) + 1 + size(&right),"], say: !l && !r ? (leaves++ ? `${x.val} je list: 1.` : `${x.val} nema dece, pa je njegova veličina 1. Deca uvek idu pre roditelja, jer mu trebaju njihovi brojevi.`) : `${x.val}: levo ${l}, desno ${r}, i on sam, ukupno ${l + 1 + r}.` });
      };
      prepare(root);
      /** Jedno pitanje: kadrovi i nađena vrednost. */
      const ask = (top, start, quiet) => {
        const sz = sizesOf(top), gone = []; let x = top, want = start, steps = 0;
        for (;;) {
          steps++;
          const rank = (sz[x.left?.id] ?? 0) + 1;
          const step = { root: top, sizes: sz, look: { ...paint([gone, "dim"], [ids(x.left), "compare"]), [x.id]: want === rank ? "found" : "active" }, note: `traži se ${want}. ispod ${x.val}, a on je ${rank}.` };
          if (want === rank) { if (!quiet) f.push({ ...step, hl: ["if k == rank {", "return node.val;"], say: `Levo od ${x.val} ${rank > 1 ? `${plural(rank - 1, "je", "su", "je")} ${rank - 1}` : "nema nikoga"}, pa je on ${rank}. u svom podstablu, a baš taj se i traži. ${plural(steps, "Posećen je", "Posećena su", "Posećeno je")} ${nodes(steps)} od ${sz[top.id]}.` }); return x.val; }
          const goLeft = want < rank;
          if (!quiet) f.push({ ...step, hl: goLeft ? ["if k < rank {", "spot = &node.left;"] : ["k -= rank;", "spot = &node.right;"], say: goLeft ? `Levo od ${x.val} je ${rank - 1}, dakle on je ${rank}. Traži se ${want}., manji od njega: <b>ide se levo</b>, a ${x.val} i sve desno otpada.` : `Ispred i sa ${x.val} ${plural(rank, "je", "su", "je")} ${nodes(rank)}. Svi su premali i <b>preskaču se bez obilaska</b>. Desno se traži ${want} − ${rank} = ${want - rank}.` });
          gone.push(x.id, ...ids(goLeft ? x.right : x.left)); if (!goLeft) want -= rank; x = goLeft ? x.left : x.right;
        }
      };
      const answer = ask(root, k, false), extra = newcomer(root, k), after = insert(root, extra.val), now = ask(after.root, k, true);
      f.push({ root: after.root, sizes: sizesOf(after.root), look: { ...paint([after.path, "active"]), 100: "found" }, note: `dodat ${extra.val}: na putu je svako veći za 1`, hl: [], say: `Dodatak zadatka: stablo se menja. Stiže ${extra.val}. Na putu od korena do njegovog mesta ${after.path.length === 1 ? "je samo koren, i njemu se" : `${plural(after.path.length, "je", "su", "je")} ${nodes(after.path.length)}, i svakom se`} veličina poveća za 1. <b>Nijedan drugi broj ne mora da se menja.</b>` });
      f.push({ root: after.root, sizes: sizesOf(after.root), look: { [order(after.root)[k - 1].id]: "found" }, note: `sada je ${k}. po veličini ${now}`, hl: ["let rank = size(&node.left) + 1;"], say: `Isto pitanje sada daje ${now}${now === answer ? `, kao i pre, jer ${extra.val} dolazi iza njega` : ` umesto ${answer}, jer je ispred stigao jedan manji`}. Niz prepisan iz starog stabla bi pogrešio, a veličine su tačne odmah posle izmene.` });
      f.push({ root, sizes: full, look: { [order(root)[k - 1].id]: "found" }, done: true, answer, note: `odgovor za zadato stablo: ${answer}`, hl: ["return node.val;"], say: `Brisanjem broja ${extra.val} isti put se smanji za 1, i stablo je kao na početku. Odgovor zadatka je ${answer}. Za jedno pitanje je pripremljeno svih ${n} veličina; ta cena ima smisla tek kad pitanja ima više.` });
      return f;
    },
    draw: (f) => [...tree.marks(f.root, { ...PLACE, dy: 64, size: SIZE, look: (x) => ({ state: f.look?.[x.id] ?? "idle", ...(f.sizes[x.id] ? { sub: f.sizes[x.id] } : {}) }) }), strong("note", 372, f.note)],
    article: [
      ["Ideja", `
        <p>Za k-ti član nije važno ko je levo, nego samo <b>koliko</b> ih je. Ako se taj broj zna, jedno poređenje kaže da li je odgovor ovde, levo ili desno. To je ${concept("binarna-pretraga", "binarna pretraga")} u kojoj se umesto vrednosti poredi redni broj.</p>`],
      ["Zašto je tačno", `
        <p>Čvor je u svom podstablu na mestu ${code("rank")}, što je broj čvorova levo plus jedan. Ako se traži manji broj, odgovor je levo i redni broj se ne menja. Ako se traži veći, levo podstablo i čvor su ispred njega, pa se u desnom traži za toliko manji.</p>`],
      ["Dodatak zadatka: česte izmene", `
        <p>Dodavanje i brisanje menjaju broj čvorova samo u podstablima koja sadrže to mesto, a to su ona na putu od korena. Svakom se doda ili oduzme 1. Deo za dodavanje izgleda ovako:</p>
        <pre>while let Some(node) = spot {
    node.size += 1;
    spot = if val &lt; node.val { &amp;mut node.left } else { &amp;mut node.right };
}</pre>
        <p>Ceo oblik, sa brisanjem, je u modulu ${code("changing")} u ${code("src/lib.rs")} ovog zadatka. Testovi ga porede sa običnim uređenim nizom posle svake izmene. Koliko održavanje košta, izmereno je u poređenju.</p>`],
      ["Može li to nad zadatim čvorom", `
        <p>Ne direktno. ${code("TreeNode")} ima samo vrednost i dva deteta, a u Rustu polje ne može naknadno da se doda. Ostaju dve mogućnosti: sopstveno stablo, kao ovde, ili ${concept("hashmap", "HashMap")} od adrese čvora do veličine. Druga bi na svakom koraku silaska tražila po heš tabeli, a pri brisanju čvora bi morala da se čisti i ona.</p>
        <p>Pošto novo stablo ima jednog vlasnika, dovoljan mu je ${code("Box")}, bez ${code("Rc")} i ${code("RefCell")}.</p>`],
      ["Složenost", `
        <p><b>Ovako pozvano, O(n)</b> vremena i memorije: svaki poziv ponovo pravi celo stablo. Kad se stablo sačuva, priprema se plaća jednom, a pitanje, dodavanje i brisanje su O(h).</p>
        <p>O(h) je malo samo ako je stablo plitko. Za lanac je h = n, pa ozbiljna primena traži i ${concept("uravnotezeno-stablo", "uravnoteženo stablo")}.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno ${code("k -= rank")}.</b> Desno podstablo broji svoje čvorove od 1 i ne zna koliko ih je preskočeno.</li>
        <li><b>Brisanje vrednosti koje nema.</b> Ako se veličine smanje na putu naniže, a čvor se ne nađe, brojevi ostanu pogrešni. Zato se smanjuju tek u povratku.</li>
        <li><b>Brojanje bez pamćenja.</b> Ako se levo podstablo svaki put prebroji iznova, na lancu ulevo se za malo k dobije O(n²).</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.as_ref().map_or(0, |node| node.size)")} daje 0 za prazno mesto, pa nigde nema posebnog slučaja. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>${code("(spot, mut k)")}: ${code("spot")} je referenca koja se pomera niz stablo. Vidi ${concept("option-box", "Option&lt;Box&lt;T&gt;&gt;")}.</li>
        <li>${code("unreachable!")} označava mesto do kog ispravan ulaz ne stiže. Ako k ipak bude preveliko, program stane sa porukom, umesto da vrati izmišljen broj.</li></ul>`],
    ],
  };

  LC.start({
    number: 230, title: "Kth Smallest Element in a BST", difficulty: "Srednje", url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "stablo",
      summary: "k-ta najmanja vrednost u binarnom stablu pretrage: obilazak po redu koji stane čim izbroji k čvorova.",
      topics: ["Binary search tree"],
      techniques: ["Binary search", "Tree traversal", "Bottom-up tree recursion", "Recursion"],
      structures: ["Binary search tree", "Vec"],
      rust: ["as_mut and as_ref", "borrow and borrow_mut", "let else", "? operator", "Option<Box<T>>", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 46 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Odgovor u sredini", values: { t: "50, 20, 70, 10, 40, 60, 80, null, null, 30", k: "4" } },
        { label: "LeetCode primer 1", values: { t: "3, 1, 4, null, 2", k: "1" } },
        { label: "LeetCode primer 2", values: { t: "5, 3, 6, 2, 4, null, null, 1", k: "3" } },
        { label: "Najmanji ima desno dete", values: { t: "40, 10, 50, null, 30, null, null, 20", k: "2" } },
        { label: "k = n", values: { t: "40, 20, 60, 10, 30, 50, 70", k: "7" } },
        { label: "Lanac ulevo", values: { t: "40, 30, null, 20, null, 10", k: "1" } },
        { label: "Jedan čvor", values: { t: "0", k: "1" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const v = order(root).map((x) => x.val);
        if (!v.length) throw new Error("stablo: treba bar jedan čvor.");
        if (v.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (v.some((x) => x < 0 || x > 10000)) throw new Error("stablo: vrednosti su od 0 do 10.000.");
        const bad = v.findIndex((x, i) => i && v[i - 1] >= x);
        if (bad > 0) throw new Error(`stablo: nije stablo pretrage, jer obilazak po redu daje ${v[bad - 1]} pre ${v[bad]}.`);
        const k = Number(q.k);
        if (!/^\s*\d+\s*$/.test(q.k) || k < 1 || k > v.length) throw new Error(`k: ceo broj od 1 do ${v.length}.`);
        return { root, k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_NODES), wide = rnd() < 0.3 ? 12 : 10001, set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * wide));
        const v = [...set].sort((a, b) => a - b);
        const grow = (from, m, room) => {
          if (!m) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, m - 1 - half), hi = Math.min(m - 1, half), at = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: v[from + at], left: grow(from, at, room - 1), right: grow(from + at + 1, m - 1 - at, room - 1) };
        };
        return { root: tree.parse(tree.format(grow(0, n, MAX_LEVELS))), k: 1 + Math.floor(rnd() * n) };
      },
      /** Nezavisno od obilaska: odgovor je u stablu i ima tačno k − 1 manjih. */
      valid({ root, k }, ans) { const v = rowsOf(root).flat().map((x) => x.val); return v.includes(ans) && v.filter((x) => x < ans).length === k - 1; },
    },
    scenes: [task, fullWalk, early, counted],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumično stablo, nasumično k"], ["first", "k = 1"], ["last", "k = n"], ["chain", "lanac ulevo, k = 1"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za jedan poziv. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, nad bar 100 različitih stabala. Oslobađanje zadatog stabla se ne meri, a stablo sa veličinama svoje oslobađa u izmerenom vremenu.",
      verdictTitle: "Izabrano: obilazak do k-tog",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { full_walk: "ceo obilazak", counted_tree: "veličine" }, kinds = { random: "nasumično", first: "k = 1", last: "k = n", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.stop_at_k).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.stop_at_k)}`)));
        const r = at("random", 10000), a = at("first", 10000), z = at("last", 10000), c = at("changing", 10000), worth = Math.ceil(r.counted_tree / (c.query_walk - c.query_counted));
        return `<p>Za 10.000 čvorova i nasumično k izabranom treba ${t(r.stop_at_k)}, a celom obilasku ${t(r.full_walk)}, ili ${x(r.full_walk, r.stop_at_k)} puta više.</p>
        <ul><li><b>Malo k:</b> za k = 1 je razlika ogromna, ${t(a.stop_at_k)} prema ${t(a.full_walk)}. Siđe se jednom granom i gotovo je.</li>
        <li><b>Najveće k:</b> za k = n oba obiđu sve, ${t(z.stop_at_k)} prema ${t(z.full_walk)}. Rano stajanje tu ne štedi čvorove, nego samo niz.</li>
        <li><b>Zašto ne veličine:</b> za jedno pitanje ${t(r.counted_tree)}, ili ${x(r.counted_tree, r.stop_at_k)} puta više, jer se prvo pravi celo novo stablo.</li>
        <li><b>Gde izabrano gubi:</b> na jednom pitanju ${loses.length ? `: ${loses.join("; ")}` : "ni na jednoj merenoj veličini"}. Na ponovljenim pitanjima gubi ubedljivo, i o tome je tabela.</li></ul>
        <p><b>Dodatak zadatka, stablo koje se menja.</b> Stablo sa veličinama je napravljeno jednom i čuva se; k je nasumično.</p>
        <table><thead><tr><th>čvorova</th><th>pitanje: obilazak do k-tog</th><th>pitanje: veličine</th><th>izmena bez veličina</th><th>izmena sa veličinama</th></tr></thead><tbody>${bench.changing.map((b) => `<tr><td>${num(b.n)}</td><td>${t(b.query_walk)}</td><td>${t(b.query_counted)}</td><td>${t(b.change_plain)}</td><td>${t(b.change_counted)}</td></tr>`).join("")}</tbody></table>
        <p>Održavanje veličina izmenu na 10.000 čvorova poskupi za ${t(c.change_counted - c.change_plain)}, a pitanje ubrza ${num(Math.round(c.query_walk / c.query_counted))} puta. Pravljenje takvog stabla se isplati već posle ${worth} ${plural(worth, "pitanja", "pitanja", "pitanja")}.</p>`;
      },
      article: [
        ["Šta svako rešenje uradi sa suvišnim čvorovima", `
          <table><thead><tr><th>rešenje</th><th>manji od odgovora</th><th>veći od odgovora</th></tr></thead><tbody>
          <tr><td>ceo obilazak</td><td>upiše</td><td>upiše</td></tr>
          <tr><td>obilazak do k-tog</td><td>izbroji</td><td>ne dira, osim onih na putu</td></tr>
          <tr><td>stablo sa veličinama</td><td>preskoči cela podstabla</td><td>preskoči cela podstabla</td></tr></tbody></table>
          <p>Svaki red zna nešto više o stablu od prethodnog, i zato radi manje. Treće rešenje to znanje mora prvo da plati.</p>`],
        ["Jedno pitanje ili mnogo", `
          <p>Zadatak poziva funkciju jednom, i tu pobeđuje najmanje pripreme. U programu koji stalno pita (na kom sam mestu na listi, koja je stota cena) odnos se obrće. Pitanje za izbor je samo da li se stablo između pitanja <b>menja</b>:</p>
          <ul><li><b>ne menja se:</b> ceo obilazak jednom, pa je svako pitanje čitanje iz niza;</li>
          <li><b>menja se:</b> stablo sa veličinama, jer i izmena i pitanje prođu samo jedan put od korena.</li></ul>
          <p>Standardni ${code("BTreeMap")} veličine podstabala ne pamti, pa k-ti u njemu znači brojanje od početka.</p>`],
        ["Duboko stablo", `
          <p>Zadatak dozvoljava lanac od 10.000 čvorova, a rekurzija tada otvori isto toliko poziva. Za ovu granicu je to provereno, uz napomenu iz drugog rešenja. Gde granice nema, isti obilazak se piše sa sopstvenim ${concept("stek", "stekom")}: levi put ide na stek, a sledeći po veličini je uvek na vrhu. Tako je urađen ${problem("0173", "bst_iterator", "BST Iterator")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sopstveni stek sa ranim stajanjem.</b> Iste posete istim redom i isto O(h + k), samo put nazad stoji na gomili. To je oblik drugog rešenja, a ne nova ideja.</li>
          <li><b>${concept("morisov-obilazak", "Morisov obilazak")}.</b> Opet isti redosled, uz O(1) memorije. Ali rano stajanje tu ne štedi sve: niti upisane u stablo moraju da se obrišu, pa obilazak ipak mora da se dovrši, ili da se niti traže ponovo.</li>
          <li><b>Brojanje levog podstabla bez pamćenja.</b> Za jedno pitanje izbegne novo stablo, ali isti čvorovi mogu da se broje više puta, na lancu i O(n²).</li>
          <li><b>${concept("binaryheap", "Gomila")} od k najmanjih.</b> Radi za svaki skup brojeva, ali ne koristi to što je stablo već uređeno.</li></ul>`],
      ],
    },
  });
})();
