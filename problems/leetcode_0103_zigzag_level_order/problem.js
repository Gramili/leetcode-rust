// Binary Tree Zigzag Level Order Traversal: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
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
  /** Broj nivoa i smer čitanja; stoji levo od stabla. */
  const arrow = (d) => `${d} ${d % 2 ? "←" : "→"}`;
  const rowState = (f) => (id) => (f.done ? "found" : f.at === id || f.now?.includes(id) ? "active" : "seen");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Cik-cak kroz nivoe", height: 440,
    lead: "Vrati vrednosti stabla po nivoima, ali tako da se smer menja: nivo 0 sleva nadesno, nivo 1 zdesna nalevo, nivo 2 opet sleva nadesno, i tako dalje.",
    frames({ root }) {
      const { val, levels } = index(root), f = [], rows = [];
      f.push({ rows: [], hl: [], say: root ? "Levo od stabla su broj nivoa i strelica sa smerom čitanja. Parni nivoi se čitaju sleva nadesno, a neparni zdesna nalevo. Nivo korena je 0, dakle paran." : "Stablo bez ijednog čvora je dozvoljeno. Nema nijednog nivoa, pa ni smera." });
      levels.forEach((ids, d) => {
        const order = d % 2 ? [...ids].reverse() : ids;
        rows.push({ d, ids: order });
        f.push({ rows: copy(rows), now: ids, hl: [], say: `Nivo ${d} je u stablu ${code(list(ids.map((id) => val[id])))}, a čita se ${d % 2 ? "zdesna nalevo" : "sleva nadesno"}${d % 2 ? `: ${code(list(order.map((id) => val[id])))}` : ", dakle isto tako"}.${ids.length === 1 && d ? " Sa jednim čvorom se smer ne vidi, ali se svejedno računa: sledeći nivo ide na drugu stranu." : ""}` });
      });
      const r = valuesOf(rows, val);
      f.push({ rows: copy(rows), done: true, answer: r, hl: [], say: root ? `Rezultat je ${lists(r)}. Redosled samih nivoa je običan, od korena naniže. Okrenut je samo sadržaj svakog drugog.` : `Rezultat je ${lists(r)}.` });
      return f;
    },
    draw: (f, { root }) => [...drawTree(root, (id) => (f.done ? "found" : f.now?.includes(id) ? "active" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle"), undefined, arrow), ...result(360, root, f.rows, rowState(f))],
    article: [
      ["Šta se traži", `
        <p>Ovo je ${concept("obilazak-po-nivoima", "obilazak po nivoima")} iz zadatka <a href="../leetcode_0102_level_order/index.html">102</a>, sa jednom izmenom: svaki drugi nivo se ispisuje obrnuto. Za stablo ${code("3, 9, 20, null, null, 15, 7")} rezultat je ${code("[[3], [20, 9], [15, 7]]")}.</p>
        <p>Koliko god izmena delovala sitno, pitanje je dobro: <b>gde</b> u programu treba da stoji smer?</p>`],
      ["Četiri mesta za smer", `
        <p>Svako rešenje na ovoj strani smer smešta drugde:</p>
        <ul><li>posle upisa: nivo se skupi kao i obično, pa se obrne;</li>
        <li>u stranu na koju se dodaje: na kraj reda ili na njegov početak;</li>
        <li>u redni broj mesta: i od početka, ili i od kraja;</li>
        <li>u samo kretanje: čvorovi se zaista posećuju čas sleva, čas zdesna.</li></ul>
        <p>Prva tri stablo obilaze uvek isto. Samo četvrto menja i obilazak, i zato je kod njega najlakše pogrešiti.</p>`],
      ["Zamke", `
        <ul><li><b>Okretanje obilaska umesto ispisa.</b> Ako se kod neparnih nivoa deca dodaju obrnutim redom, a čvorovi i dalje čitaju istim, pokvari se i <b>sledeći</b> nivo, jer on nasleđuje pogrešan redosled.</li>
        <li><b>Parnost.</b> Koren je nivo 0 i ide sleva nadesno. Ko broji od 1, okrene pogrešne nivoe. Na stablu sa jednim čvorom se to ne vidi.</li>
        <li><b>Nivo sa rupama.</b> Obrće se redosled postojećih čvorova. Prazna mesta se nigde ne pojavljuju.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 2.000.</li><li>Vrednosti su od −100 do 100 i smeju da se ponavljaju.</li><li>Za prazno stablo se vraća prazan spisak.</li></ul>
        <p>Stablo sme da bude i lanac od 2.000 nivoa. Tada svaki nivo ima jedan čvor, i smer ne menja ništa, ali troškovi po nivou dolaze do izražaja.</p>`],
    ],
  };

  // ---------- 1. naknadno obrtanje ----------
  const flip = {
    id: "obrtanje", tab: "1. Naknadno obrtanje", name: "Naknadno obrtanje", file: "reverse_after", title: "Skupi kao i uvek, pa obrni", height: 480, best: true, technique: ["Level-order traversal", "Breadth-first search"],
    time: "O(n)", space: "O(n)",
    lead: "Nivo se skuplja sleva nadesno, bez ijedne misli o smeru. Kad je gotov, i ako je neparan, njegov spisak se obrne u mestu.",
    pro: "Običan obilazak i jedan dodatni red, koji se lako proveri", con: "Vrednosti neparnih nivoa se upisuju, pa još jednom premeštaju",
    why: [["Prednost", "Obilazak ne zna za smer, pa se ne može njime pokvariti."], ["Mana", "Na malim stablima rekurzija sa dva kraja ume da bude jednako brza."]],
    frames({ root }) {
      const { by, val, wide } = index(root), f = [], rows = [];
      let cur = root ? [root.id] : [], next = [], flips = 0;
      const snap = (o) => f.push({ rows: copy(rows), cur: [...cur], next: [...next], wide, ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? `U nizu ${code("current")} je nivo koji se čita, za početak samo koren. U ${code("next")} će se skupljati deca. Oba niza su uvek uređena sleva nadesno.` : "Koren ne postoji, pa nema nijednog nivoa." });
      while (cur.length) {
        const d = rows.length;
        rows.push({ d, ids: [] });
        while (cur.length) {
          const id = cur.shift(), n = by[id], kids = [n.left, n.right].filter(Boolean), start = !rows[d].ids.length;
          rows[d].ids.push(id); next.push(...kids.map((k) => k.id));
          snap({ at: id, hl: [...(start ? ["let backwards = out.len() % 2 == 1;"] : []), "level.push(node.val);"], say: `${start ? `Počinje nivo ${d}, ${d % 2 ? "neparan, pa će na kraju biti obrnut. Za sada se puni kao svaki drugi:" : "paran:"} ` : ""}${start ? "" : "Na kraj se dodaje "}${val[id]}${start ? " ide na prvo mesto" : ""}.${kids.length ? ` ${kids.length > 1 ? "Deca" : "Dete"} ${kids.map((k) => k.val).join(" i ")} ${kids.length > 1 ? "idu" : "ide"} u ${code("next")}${flips === 0 && d === 1 && start ? ", prvo levo pa desno, i ovde" : ""}.` : ""}` });
        }
        if (d % 2) {
          const before = list(rows[d].ids.map((id) => val[id]));
          rows[d].ids.reverse();
          snap({ now: rows[d].ids, hl: ["level.reverse();"], say: rows[d].ids.length === 1 ? `Nivo ${d} ima samo jedan čvor, pa obrtanje ne menja ništa.` : `Nivo ${d} je potpun i sada se obrće: ${code(before)} postaje ${code(list(rows[d].ids.map((id) => val[id])))}.${flips++ ? "" : ` Niz ${code("next")} se ne dira: u njemu su deca i dalje sleva nadesno, baš kako treba sledećem nivou.`}` });
        }
        [cur, next] = [next, []];
        if (cur.length) snap({ swap: true, hl: ["mem::swap(&mut current, &mut next);"], say: d === 0 ? "Nizovi zamene uloge, i skupljena deca postaju nivo koji se čita." : `Zamena uloga, pa na red dolazi nivo ${d + 1}.` });
      }
      snap({ done: true, answer: valuesOf(rows, val), hl: ["while !current.is_empty() {"], say: root ? `Nema više nivoa. Rezultat je ${lists(valuesOf(rows, val))}.` : "Petlja se ne izvrši nijednom, i rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id || f.now?.includes(id) ? "active" : f.cur.includes(id) || f.next.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle"), undefined, arrow),
        ...pair(308, ["current", f.cur.map((id) => ({ id, t: val[id], state: f.swap ? "active" : "compare" }))], ["next", f.next.map((id) => ({ id, t: val[id], state: "idle" }))], f.wide), ...result(398, root, f.rows, rowState(f))];
    },
    article: [
      ["Ideja", `
        <p>Nivo pročitan zdesna nalevo je isti nivo, samo obrnut. Zato nema razloga da obilazak zna za smer. On radi ono što već ume, a smer se popravi na gotovom spisku, jednim pozivom.</p>
        <p>Ovo je opšte pravilo, korisno i van stabala: kad se dva zahteva mogu razdvojiti, razdvoj ih. Redosled obilaska i redosled ispisa su dva zahteva.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga niz ${code("current")} sadrži ceo nivo d, sleva nadesno. To važi za koren, a održava se zato što svaki čvor u ${code("next")} dodaje prvo levo, pa desno dete, i to važi <b>i na neparnim nivoima</b>. Obrće se samo ${code("level")}, spisak brojeva koji više niko ne čita tokom obilaska. Greška sa jednog nivoa zato ne može da pređe na drugi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Obrtanje niza od k brojeva je k / 2 zamena, pa su sva obrtanja zajedno najviše n / 2. Za 2.000 čvorova to je ispod hiljadu zamena, i to nad brojevima koji su jedan do drugog, što procesor radi po nekoliko odjednom.</p>
        <p><b>Memorija, O(n)</b> za dva susedna nivoa. Obrtanje je u mestu i ne traži novi niz.</p>`],
      ["Zamke", `
        <ul><li><b>Obrtanje niza čvorova umesto niza brojeva.</b> Da se obrne ${code("next")}, deca bi na sledećem nivou bila čitana zdesna, a ona njihova bi opet bila dodavana levo pa desno. Rezultat bi bio pomešan, a ne obrnut.</li>
        <li><b>Provera posle upisa.</b> Dubina se čita iz ${code("out.len()")}. Posle ${code("out.push(level)")} je ona već za jedan veća, pa bi se okrenuli parni nivoi. Zato se ${code("backwards")} izračuna na početku kruga.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("level.reverse()")} menja niz u mestu. Iterator ${code("rev()")} ne bi menjao ništa, samo bi drugačije čitao. Vidi ${concept("swap-i-reverse", "swap i reverse")}.</li>
        <li>${code("Vec::with_capacity(current.len())")} zauzme tačno potrebno mesto, pa ni upis ni obrtanje ne prepisuju niz.</li>
        <li>${concept("drain", "drain")} prazni ${code("current")}, a ostavlja mu memoriju, i ${concept("mem-swap", "mem::swap")} je odmah daje na ponovnu upotrebu.</li></ul>`],
      ["Veza sa ostalim rešenjima", `
        <p>Isto obrtanje može da se uradi i na samom kraju, jednim prolazom kroz svaki drugi nivo: ${code("out.iter_mut().skip(1).step_by(2)")}. Ta varijanta se slaže sa bilo kojim rešenjem zadatka 102, pa i sa rekurzijom, i vredi je zapamtiti kad se postojeći kod ne sme dirati.</p>`],
    ],
  };

  // ---------- 2. upis na dva kraja ----------
  const ends = {
    id: "dva-kraja", tab: "2. Dva kraja", name: "Upis na dva kraja", file: "both_ends", title: "Dodaj na kraj ili na početak", height: 490,
    time: "O(n)", space: "O(n)",
    lead: "Čvorovi svakog nivoa stižu sleva nadesno. Na parnim nivoima svaki staje na kraj svog reda, a na neparnim na početak, ispred svih ranijih.",
    pro: "Ne treba znati širinu nivoa, pa radi i uz običnu rekurziju", con: "Dodavanje na početak traži drugačiji niz, koji se na kraju pretvara u Vec",
    why: [["Prednost", "Red je u svakom trenutku ispravno okrenut, i dok još nije potpun."], ["Zamka", "Sa običnim Vec bi dodavanje na početak pomeralo ceo red."]],
    frames({ root }) {
      const { val } = index(root), f = [], rows = [], open = [];
      const snap = (o) => f.push({ rows: copy(rows), open: [...open], ...o });
      snap({ hl: ["let mut rows = Vec::new();"], say: root ? "Stablo se obilazi rekurzijom, levo pa desno. Svaki nivo će dobiti svoj red kome može da se dodaje sa oba kraja." : "Stablo je prazno, pa se nijedan red neće ni otvoriti." });
      let fronts = 0, backs = 0;
      (function go(n, d) {
        if (!n) return;
        open.push(n.id);
        const fresh = d === rows.length;
        if (fresh) rows.push({ d, ids: [] });
        const old = rows[d].ids.map((id) => val[id]);
        if (d % 2) rows[d].ids.unshift(n.id); else rows[d].ids.push(n.id);
        snap({ at: n.id, hl: [d % 2 ? "rows[depth].push_front(node.val);" : "rows[depth].push_back(node.val);"], say: `Čvor ${n.val} je na dubini ${d}, ${d % 2 ? "neparnoj" : "parnoj"}. ${fresh ? `Red je tek otvoren, pa je ${n.val} u njemu sam.` : d % 2 ? `Zato staje na <b>početak</b>, ispred ${old.join(", ")}.${fronts++ ? "" : " U stablu je desno od njega, a u rezultatu treba da bude levo, i to se ovim postiže."}` : `Zato staje na kraj, iza ${old.join(", ")}.${backs++ ? "" : " Ovde je redosled isti kao u stablu."}`}` });
        go(n.left, d + 1); go(n.right, d + 1);
        open.pop();
      })(root, 0);
      snap({ done: true, answer: valuesOf(rows, val), hl: ["rows.into_iter().map(Vec::from).collect()"], say: root ? `Svaki red se pretvara u običan ${code("Vec")}. Rezultat je ${lists(valuesOf(rows, val))}.` : "Nema redova, pa je rezultat prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      const { val, levels } = index(root);
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.open.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle"), undefined, arrow),
        ...strip("s", 308, "otvoreni pozivi, od korena naniže; ispod je dubina", f.open.map((id, i) => ({ id, t: val[id], sub: i, state: id === f.at ? "active" : "compare" })), Math.max(1, levels.length)), ...result(408, root, f.rows, rowState(f), f.done ? "rezultat" : "rows")];
    },
    article: [
      ["Ideja", `
        <p>Kad se u red stalno dodaje na početak, poslednji dodat je prvi. Redosled se tako okrene sam od sebe, jedan po jedan. Ako se istim redom stigne kao i za paran nivo, dovoljno je promeniti <b>kraj</b> na koji se dodaje.</p>
        <p>Pošto se ne traži da nivo bude skupljen odjednom, obilazak može da bude najobičnija ${concept("pretraga-u-dubinu", "pretraga u dubinu")} koja nosi dubinu.</p>`],
      ["Zašto je tačno", `
        <p>Rekurzija obilazi levo podstablo pre desnog, pa čvorovi svakog nivoa stižu sleva nadesno, makar između njih prošli i čvorovi sa drugih nivoa. Posle svakog upisa važi: red parnog nivoa je sleva nadesno, a red neparnog zdesna nalevo. Nov čvor je desno od svih dotadašnjih na svom nivou, i u oba slučaja staje na pravi kraj.</p>`],
      ["Zašto ne Vec", `
        <p>${code("Vec::insert(0, x)")} pomeri sve za jedno mesto, pa bi nivo od k čvorova koštao oko k² / 2 pomeranja. Za najširi dozvoljeni nivo, oko 1.000 čvorova, to je pola miliona. ${concept("vecdeque", "VecDeque")} je kružni niz: početak mu nije vezan za mesto 0, pa se pomeri samo on, a elementi ostaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor je jedan poziv i jedno dodavanje. Pretvaranje u ${code("Vec")} na kraju je još najviše n premeštanja.</p>
        <p><b>Memorija, O(n)</b> za redove pre pretvaranja i najviše 2.000 otvorenih poziva kod lanca. Kad je početak već na mestu 0, ${code("Vec")} preuzme istu memoriju.</p>`],
      ["Zamke", `
        <ul><li><b>Promena redosleda obilaska uz promenu kraja.</b> Ako se na neparnim nivoima još i desno dete poseti prvo, dve izmene se ponište, a deca ispod budu okrenuta bez razloga.</li>
        <li><b>Parnost dubine, a ne reda.</b> Odlučuje ${code("depth")}, parametar poziva. Broj redova ${code("rows.len()")} za to ne služi, jer su u rekurziji istovremeno otvoreni i dublji nivoi.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Vec::from(deque)")} postoji u biblioteci i ne zauzima novu memoriju. Ako je sadržaj prelomljen preko kraja niza, ili ne počinje od nule, prvo ga premesti.</li>
        <li>${code(".map(Vec::from)")} prosleđuje samu funkciju, bez zatvaranja. Tip odredi potpis: traži se ${code("Vec<Vec<i32>>")}.</li>
        <li>Nema nijednog ${concept("clone", "clone")}, jer rekurzija čvorove samo gleda kroz reference.</li></ul>`],
    ],
  };

  // ---------- 3. izračunato mesto ----------
  const place = {
    id: "mesto", tab: "3. Izračunato mesto", name: "Upis na izračunato mesto", file: "by_index", title: "Prvo prazan red, pa svako na svoje", height: 480,
    time: "O(n)", space: "O(n)",
    lead: "Širina nivoa se zna pre čitanja. Zato može odmah da se napravi ceo red, pun nula, a svaki čvor se upiše na mesto koje mu pripada: i-to od početka ili i-to od kraja.",
    pro: "Svaka vrednost se upiše jednom, i to odmah na konačno mesto", con: "Svaki red se prvo popuni nulama koje niko neće pročitati",
    why: [["Prednost", "Nema nikakvog premeštanja posle upisa."], ["Zamka", "Poslednje mesto je count − 1, pa je ogledalo od i jednako count − 1 − i."]],
    frames({ root }) {
      const { by, val, wide } = index(root), f = [], rows = [];
      let cur = root ? [root.id] : [], next = [], shown = 0;
      const snap = (o) => f.push({ rows: copy(rows), cur: [...cur], next: [...next], wide, ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? `U ${code("current")} su čvorovi nivoa, uvek sleva nadesno. Za početak je to koren.` : "Koren ne postoji, pa nema nijednog nivoa." });
      while (cur.length) {
        const d = rows.length, count = cur.length, back = d % 2 === 1;
        rows.push({ d, ids: Array(count).fill(null) });
        snap({ hl: ["let mut level = vec![0; count];"], say: `Nivo ${d} ima ${nodesOf(count)}, pa se pravi red od ${count} ${plural(count, "nule", "nule", "nula")}. ${d === 0 ? "Mesta postoje pre nego što je ijedna vrednost upisana, i zato smeju da se pune bilo kojim redom." : back ? `Nivo je neparan: puniće se <b>od kraja</b> ka početku.` : "Nivo je paran: puniće se od početka."}` });
        for (let i = 0; i < count; i++) {
          const id = cur.shift(), n = by[id], at = back ? count - 1 - i : i, kids = [n.left, n.right].filter(Boolean);
          rows[d].ids[at] = id; next.push(...kids.map((k) => k.id));
          snap({ at: id, hl: ["let at = if backwards { count - 1 - i } else { i };", "level[at] = node.val;"], say: `Čvor ${n.val} je na nivou ${d} po redu ${i}. ${back ? `Mesto je ${code(`${count} - 1 - ${i} = ${at}`)}.` : `I mesto mu je ${at}.`}${back && !shown++ ? " Izraz daje isto mesto, samo brojano sa drugog kraja." : ""}${kids.length ? ` U ${code("next")} ${kids.length > 1 ? "idu" : "ide"} ${kids.map((k) => k.val).join(" i ")}.` : ""}` });
        }
        [cur, next] = [next, []];
        if (cur.length) snap({ swap: true, hl: ["mem::swap(&mut current, &mut next);"], say: `Nivo ${d} je popunjen do poslednjeg mesta. Nizovi zamene uloge.` });
      }
      snap({ done: true, answer: valuesOf(rows, val), hl: ["while !current.is_empty() {"], say: root ? `Nema više nivoa. Rezultat je ${lists(valuesOf(rows, val))}, i nijedna vrednost nije premeštana.` : "Petlja se ne izvrši nijednom, i rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root);
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.cur.includes(id) || f.next.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle"), undefined, arrow),
        ...pair(308, ["current", f.cur.map((id) => ({ id, t: val[id], state: f.swap ? "active" : "compare" }))], ["next", f.next.map((id) => ({ id, t: val[id], state: "idle" }))], f.wide), ...result(398, root, f.rows, rowState(f))];
    },
    article: [
      ["Ideja", `
        <p>Dodavanje na kraj je samo jedan način da se popuni niz. Ako je dužina poznata, niz može da se napravi unapred, i tada redosled upisa više nije važan: važno je samo da svako pogodi svoje mesto. Smer se tako svodi na račun.</p>`],
      ["Ogledalo rednog broja", `
        <p>U redu od ${code("count")} mesta, mesto i od početka i mesto ${code("count - 1 - i")} su jednako daleko od svojih krajeva. Za četiri mesta:</p>
        <pre>i                0  1  2  3
count - 1 - i    3  2  1  0</pre>
        <p>Zbir je uvek ${code("count - 1")}. Isti izraz se sreće i kod ${concept("palindrom", "palindroma")} i kod ogledanja slike.</p>`],
      ["Zašto je tačno", `
        <p>Dok i ide od 0 do ${code("count - 1")}, oba izraza prođu kroz svako mesto tačno jednom. Zato su na kraju sve nule zamenjene, i nijedna vrednost nije upisana preko druge. Čvorovi stižu sleva nadesno, pa je levi na neparnom nivou dalje od početka, kako se i traži.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom pročita i jednom upiše. Uz to ide popunjavanje nulama, ukupno n brojeva.</p>
        <p><b>Memorija, O(n)</b> za dva susedna nivoa, isto kao kod naknadnog obrtanja.</p>`],
      ["Zamke", `
        <ul><li><b>${code("count - i")}</b> umesto ${code("count - 1 - i")} za i = 0 gađa mesto iza kraja, i program se prekida.</li>
        <li><b>Čitanje dužine u pogrešnom trenutku.</b> ${code("count")} mora da se uzme pre nego što se niz isprazni. U petlji bi dužina već bila druga, a Rust je tamo ni ne bi dao, jer je niz pozajmljen.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![0; count]")} od sistema traži već očišćenu memoriju. Za male nizove to znači i prepisivanje nula, a taj posao ostala rešenja nemaju.</li>
        <li>${code("level[at]")} proverava da li je mesto u granicama. ${code("push")} umesto toga proverava ima li još mesta, pa tu nema velike razlike.</li>
        <li>${concept("enumerate", "enumerate")} nad ${concept("drain", "drain")} daje i redni broj i čvor, pa brojač ne treba voditi ručno.</li></ul>`],
    ],
  };

  // ---------- 4. dva steka ----------
  const stacks = {
    id: "stekovi", tab: "4. Dva steka", name: "Dva steka", file: "two_stacks", title: "Hodaj cik-cak", height: 480,
    time: "O(n)", space: "O(n)",
    lead: "Ovde se zaista ide čas udesno, čas ulevo. Čvorovi sledećeg nivoa se stavljaju na stek, a stek ih vraća obrnutim redom, pa se smer menja sam.",
    pro: "Vrednosti se dobijaju odmah u traženom redosledu", con: "Dve stvari moraju da se slože: stek koji okreće i redosled dece",
    why: [["Prednost", "Jedino rešenje koje čvorove i posećuje cik-cak, pa može da stane usput."], ["Zamka", "Ako se promeni samo jedno od to dvoje, greška se vidi tek na trećem nivou."]],
    frames({ root }) {
      const { by, val, wide } = index(root), f = [], rows = [];
      let cur = root ? [root.id] : [], next = [], lefts = 0, rights = 0;
      const snap = (o) => f.push({ rows: copy(rows), cur: [...cur], next: [...next], wide, ...o });
      snap({ hl: ["root.into_iter().collect();"], say: root ? "Oba niza su sada stekovi: dodaje se i skida sa iste strane, na slici sa desne. Na prvom je samo koren." : "Koren ne postoji, pa je stek prazan od početka." });
      while (cur.length) {
        const d = rows.length, left = d % 2 === 1;
        rows.push({ d, ids: [] });
        while (cur.length) {
          const id = cur.pop(), n = by[id], kids = (left ? [n.right, n.left] : [n.left, n.right]).filter(Boolean), start = !rows[d].ids.length;
          rows[d].ids.push(id); next.push(...kids.map((k) => k.id));
          const tell = kids.length === 2 && (left ? !lefts++ : !rights++);
          snap({ at: id, hl: ["level.push(node.val);", left ? "(&node.right, &node.left)" : "(&node.left, &node.right)"], say: `${start && d ? `Nivo ${d} ide ${left ? "ulevo" : "udesno"}. ` : ""}Sa vrha steka se skida ${n.val}${start && d === 1 ? ", poslednji koji je ušao, a to je najdesniji" : ""}. ${kids.length ? `${kids.length > 1 ? "Na drugi stek idu" : "Na drugi stek ide"} ${kids.map((k) => k.val).join(", pa ")}${tell ? left ? ". Sada prvo <b>desno</b> dete, pa levo, da bi levo bilo na vrhu" : ". Prvo levo dete, pa desno, i zato je desno na vrhu" : ""}.` : "Nema dece."}` });
        }
        [cur, next] = [next, []];
        if (cur.length) snap({ swap: true, hl: ["mem::swap(&mut current, &mut next);"], say: `Nivo ${d} je gotov, i stekovi zamene uloge. Na vrhu je ${val[cur.at(-1)]}, čvor na kome sledeći nivo počinje.` });
      }
      snap({ done: true, answer: valuesOf(rows, val), hl: ["while !current.is_empty() {"], say: root ? `Oba steka su prazna. Rezultat je ${lists(valuesOf(rows, val))}, a ništa nije ni obrtano ni računato.` : "Petlja se ne izvrši nijednom, i rezultat je prazan spisak." });
      return f;
    },
    draw(f, { root }) {
      const { val } = index(root), stack = (ids, live) => ids.map((id, i) => ({ id, t: val[id], state: live && (f.swap ? i === ids.length - 1 : false) ? "active" : live ? "compare" : "idle" }));
      return [...drawTree(root, (id) => (f.done ? "found" : f.at === id ? "active" : f.cur.includes(id) || f.next.includes(id) ? "compare" : f.rows.some((r) => r.ids.includes(id)) ? "seen" : "idle"), undefined, arrow),
        ...pair(308, ["current, vrh desno", stack(f.cur, true)], ["next, vrh desno", stack(f.next, false)], f.wide), ...result(398, root, f.rows, rowState(f))];
    },
    article: [
      ["Ideja", `
        <p>Kad se stigne do desnog kraja nivoa, prirodno je spustiti se i krenuti nazad ulevo, kao kad se njiva ore brazdu po brazdu. Sledeći nivo tada počinje od dece poslednjeg pročitanog čvora. „Poslednji koji je ušao, prvi izlazi“ je tačno ono što radi ${concept("stek", "stek")}.</p>`],
      ["Zašto se i deca okreću", `
        <p>Stek okrene <b>ceo</b> sledeći nivo, dakle i redosled roditelja i redosled braće. Na parnom nivou se čvorovi čitaju sleva, a deca ulaze levo pa desno, pa je na steku ceo nivo sleva nadesno. Čitanje sa vrha ga daje zdesna nalevo, što se i traži.</p>
        <p>Na neparnom nivou se čvorovi čitaju zdesna. Da bi ceo sledeći nivo na steku bio uređen zdesna nalevo, i braća moraju da uđu tim redom: desno pa levo. Kad bi ostalo levo pa desno, porodice bi bile okrenute, a braća u njima ne.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja koja se održava: na početku parnog nivoa je na steku ceo nivo uređen zdesna nalevo, sa najlevljim na vrhu. Na početku neparnog je obrnuto. Za koren je to tačno. Prethodni odeljak pokazuje da svaki krug iz jednog stanja pravi drugo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe na stek i jednom izađe. Obrtanja nema.</p>
        <p><b>Memorija, O(n)</b> za dva susedna nivoa, kao i kod ostalih rešenja sa dva niza.</p>`],
      ["Zamke", `
        <ul><li><b>Samo jedan stek.</b> Deca bi stala preko čvorova koji još čekaju, i obilazak bi se pretvorio u pretragu u dubinu. Zato su potrebna dva.</li>
        <li><b>Mala provera.</b> Stablo sa dva nivoa ne otkriva grešku u redosledu dece. Treba bar tri nivoa i čvor sa dva deteta na nivou 1.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(node) = current.pop()")} sme da dodaje u ${code("next")}, jer je to drugi niz. Čak bi smela i u isti, pošto ${code("pop")} ne drži pozajmicu. Kompajler zato ovde ne štiti od zamke sa jednim stekom.</li>
        <li>Par ${code("(first, second)")} sadrži reference, pa izbor redosleda ne pravi nijednu kopiju. ${concept("clone", "clone")} se radi tek pri dodavanju.</li>
        <li>Ispražnjen stek zadržava memoriju, i posle ${concept("mem-swap", "mem::swap")} prima sledeći nivo.</li></ul>`],
    ],
  };

  LC.start({
    number: 103, title: "Binary Tree Zigzag Level Order Traversal", difficulty: "Srednje", url: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: naizmeničan smer čitanja se u programima ne sreće, a obično čitanje po nivoima je zadatak 102",
      summary: "Vrati vrednosti binarnog stabla po nivoima, ali tako da svaki drugi nivo ide zdesna nalevo.",
      topics: ["Binary tree"],
      techniques: ["Level-order traversal", "Tree traversal", "Depth-first search", "Breadth-first search", "Recursion"],
      structures: ["Binary tree", "Stack", "Vec", "VecDeque"],
      rust: ["borrow and borrow_mut", "clone", "enumerate", "extend", "mem::swap", "push and pop", "Rc and RefCell", "swap and reverse", "Vec::drain", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Četiri nivoa", values: { t: "1, 2, 3, 4, 5, null, 6, null, 7, 8, null, null, 9" } },
        { label: "LeetCode 1", values: { t: "3, 9, 20, null, null, 15, 7" } },
        { label: "LeetCode 2", values: { t: "1" } },
        { label: "Prazno stablo", values: { t: "" } },
        { label: "Potpuno stablo", values: { t: "1, 2, 3, 4, 5, 6, 7" } },
        { label: "Uzan pa širok", values: { t: "1, 2, null, 3, 4, 5, 6, 7, 8" } },
        { label: "Lanac", values: { t: "1, 2, null, null, 3, 4, null, null, 5" } },
      ],
      parse: (q) => ({ root: parseTree(q.t, -100, 100) }),
      random: (rnd) => randomTree(rnd, 100),
      valid: ({ root }, ans) => JSON.stringify(ans) === JSON.stringify(levelsByPlace(root).map((l, d) => (d % 2 ? l.reverse() : l))),
    },
    scenes: [task, flip, ends, place, stacks],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 100, 1000, 2000],
      layouts: [["random", "nasumičan oblik"], ["full", "uravnoteženo"], ["chain", "lanac"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje i oslobađanje stabla se ne mere, a pomoćna memorija rešenja se meri. Zadatak dozvoljava do 2.000 čvorova.",
      verdictTitle: "Izabrano: naknadno obrtanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { both_ends: "dva kraja", by_index: "izračunato mesto", two_stacks: "dva steka" }, kinds = { random: "nasumičan oblik", full: "uravnoteženo", chain: "lanac" };
        // Geometrijska sredina odnosa prema izabranom, za velika stabla.
        const mean = (s) => { const all = Object.keys(kinds).flatMap((l) => [100, 1000, 2000].map((n) => Math.log(at(l, n)[s] / at(l, n).reverse_after))); return num(Math.round(Math.exp(all.reduce((a, b) => a + b, 0) / all.length) * 100) / 100); };
        const r = at("random", 2000);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => { const s = Object.keys(names).sort((p, q) => b[p] - b[q])[0]; return b[s] < b.reverse_after * 0.95 ? [`${kinds[l]}, n = ${num(b.n)}: ${names[s]}, ${num(Math.round(b[s]))} prema ${num(Math.round(b.reverse_after))} ns`] : []; }));
        return `<p>Sva četiri rešenja su linearna. Tri koja koriste dva niza rade skoro isti posao, pa među njima odlučuje jednostavnost: naknadno obrtanje je običan obilazak po nivoima i jedan red više. Za 2.000 čvorova nasumičnog oblika traje ${us(r.reverse_after)}.</p>
        <ul><li><b>Zašto ne izračunato mesto:</b> u proseku za stabla od 100 čvorova naviše traje ${mean("by_index")} puta koliko izabrano. Razlika je mala, a svaki upis traži račun u kome je lako promašiti za jedan.</li>
        <li><b>Zašto ne dva steka:</b> u proseku ${mean("two_stacks")} puta koliko izabrano. Smer tu menja i obilazak, pa tačnost zavisi od dve izmene koje moraju da se slože.</li>
        <li><b>Zašto ne dva kraja:</b> u proseku ${mean("both_ends")} puta koliko izabrano, jer redovi rastu pomalo, a na kraju se svaki pretvara u običan niz.</li>
        <li><b>Gde izabrano gubi:</b> razlike veće od 5 %: ${loses.length ? loses.join("; ") : "nema ih"}.</li></ul>`;
      },
      article: [
        ["Gde stoji smer", `
          <table><thead><tr><th>rešenje</th><th>smer je u</th><th>obilazak</th><th>šta se plaća</th></tr></thead><tbody>
          <tr><td>naknadno obrtanje</td><td>obradi gotovog nivoa</td><td>uvek isti</td><td>premeštanje pola vrednosti</td></tr>
          <tr><td>dva kraja</td><td>strani na koju se dodaje</td><td>uvek isti</td><td>kružni niz i pretvaranje</td></tr>
          <tr><td>izračunato mesto</td><td>rednom broju mesta</td><td>uvek isti</td><td>popunjavanje nulama</td></tr>
          <tr><td>dva steka</td><td>redosledu poseta</td><td>menja se</td><td>grananje za svaki čvor</td></tr></tbody></table>`],
        ["Zašto obrtanje nije skupo", `
          <p>Na papiru je naknadno obrtanje najlošije od tri rešenja sa dva niza: jedino ono vrednosti premešta dvaput. U merenju se to jedva primećuje. Brojevi jednog nivoa stoje jedan do drugog, zauzimaju po četiri bajta, i obrću se bez ijednog grananja.</p>
          <p>Glavni trošak svih rešenja je nešto drugo: odlazak do svakog čvora, koji je negde u memoriji, i izmena njegovog brojača vlasnika. To je isto u sva tri.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Uobičajen slučaj:</b> naknadno obrtanje.</li>
          <li><b>Već postoji funkcija koja vraća nivoe:</b> isto to, samo na kraju, nad svakim drugim nivoom.</li>
          <li><b>Rezultat ide u unapred zauzet prostor</b>, na primer u sliku ili tabelu: izračunato mesto.</li>
          <li><b>Traži se prvi čvor na koji se naiđe idući cik-cak:</b> dva steka, jer jedino ona mogu da stanu usred nivoa.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Jedan VecDeque sa dva smera.</b> Na parnim nivoima se skida sa početka i dodaje na kraj, na neparnim obrnuto. To je spoj dva steka u jednom nizu: ista ideja, a pravila je teže proveriti.</li>
          <li><b>Dva obilaska.</b> Jednom levo pa desno za parne nivoe, pa jednom desno pa levo za neparne. Ništa se ne obrće, ali se svaki čvor poseti dvaput.</li>
          <li><b>Rekurzija sa obrtanjem na kraju.</b> Ista ideja kao izabrano rešenje, uz drugačiji obilazak. Na malim stablima je brža, a na velikim sporija, što je izmereno u zadatku <a href="../leetcode_0102_level_order/index.html">102</a>.</li></ul>`],
      ],
    },
  });
})();
