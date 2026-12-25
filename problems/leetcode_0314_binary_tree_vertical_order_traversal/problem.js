// Binary Tree Vertical Order Traversal: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const columns = (n) => `${n} ${plural(n, "kolona", "kolone", "kolona")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const num = (n) => (n < 0 ? `−${-n}` : String(n));
  const show = (a) => `[${a.map((c) => `[${c.join(", ")}]`).join(", ")}]`;

  // ---------- račun ----------
  const MAX_NODES = 11, MAX_LEVELS = 4;
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  /** Za svaki čvor po broju: kolona, dubina i roditelj; uz to red obilaska u širinu i u dubinu. */
  function index(root) {
    const at = {}, wide = [], deep = [];
    const go = (n, col, row, up, side) => { if (!n) return; at[n.id] = { n, val: n.val, col, row, up, side }; deep.push(n.id); go(n.left, col - 1, row + 1, n.id, "levo"); go(n.right, col + 1, row + 1, n.id, "desno"); };
    go(root, 0, 0, null, null);
    for (let level = root ? [root] : []; level.length; level = level.flatMap((n) => [n.left, n.right].filter(Boolean))) wide.push(...level.map((n) => n.id));
    const cols = wide.map((id) => at[id].col), low = Math.min(0, ...cols), high = Math.max(0, ...cols);
    /** Čvorovi po kolonama, iz datog redosleda. */
    const group = (order) => { const out = {}; for (const id of order) (out[at[id].col] ??= []).push(id); return out; };
    return { at, wide, deep, low, high, group, count: wide.length };
  }
  const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
  /** Odgovor iz grupa čvorova: vrednosti po kolonama, sleva nadesno. */
  const finish = ({ at, low, high, count }, groups) => (count ? range(low, high).map((c) => groups[c].map((id) => at[id].val)) : []);

  // ---------- crtanje ----------
  const SIZE = 30, STRIDE = 96, TOP = 50, DY = 60, LIST = 262, OUT = 340, H = 470;
  const colX = ({ low, high }, c) => 380 + (c - (low + high) / 2) * STRIDE;
  /** Stablo sa čvorovima u stvarnim kolonama; oni sa istog mesta stoje jedan do drugog. */
  function picture(ix, look, lit) {
    const { at, wide, low, high } = ix;
    if (!wide.length) return [mark.text("none", 380, 130, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })];
    const spot = {};
    for (const id of wide) {
      const { col, row } = at[id], same = wide.filter((o) => at[o].col === col && at[o].row === row);
      spot[id] = [colX(ix, col) + (same.indexOf(id) - (same.length - 1) / 2) * (SIZE + 4), TOP + row * DY];
    }
    const edges = wide.filter((id) => at[id].up != null).map((id) => {
      const [x1, y1] = spot[at[id].up], [x2, y2] = spot[id], a = Math.atan2(y2 - y1, x2 - x1), r = SIZE / 2 + 1;
      return mark.link("e" + id, x1 + r * Math.cos(a), y1 + r * Math.sin(a), x2 - r * Math.cos(a), y2 - r * Math.sin(a));
    });
    return [
      ...range(low, high).map((c) => mark.text("k" + c, colX(ix, c), 18, `kolona ${num(c)}`, { anchor: "middle", cls: c === lit ? "strong" : "label", size: 13 })),
      ...edges,
      ...wide.map((id) => mark.cell("n" + id, spot[id][0] - SIZE / 2, spot[id][1] - SIZE / 2, SIZE, SIZE, at[id].val, { round: true, size: String(at[id].val).length > 3 ? 11 : 15, state: look(id) })),
    ];
  }
  /** Spiskovi ispod stabla, svaki pod svojom kolonom. `slots[c]` je unapred zauzeto mesto. */
  const lists = (ix, groups, { fresh, done, slots = {} } = {}) => range(ix.low, ix.high).flatMap((c) => {
    const ids = groups[c] ?? [], x = colX(ix, c) - 22, y = (i) => OUT + i * 28;
    return [...ids.map((id, i) => mark.cell("o" + id, x, y(i), 44, 25, ix.at[id].val, { size: 15, state: id === fresh ? "active" : done ? "found" : "seen" })),
      ...range(ids.length, (slots[c] ?? 0) - 1).map((i) => mark.cell(`g${c}_${i}`, x, y(i), 44, 25, "", { state: "ghost" }))];
  });
  /** Red polja iznad spiskova. */
  const strip = (label, items, empty = "prazan") => { const left = 380 - (items.length * 50 - 4) / 2; return [mark.text("ls", 380, LIST - 6, label, { anchor: "middle", cls: "label", size: 13 }),
    ...(items.length ? items.map((o, i) => mark.cell(o.key, left + i * 50, LIST, 46, 28, o.text, { size: 14, state: o.state })) : [mark.text("es", 380, LIST + 19, empty, { anchor: "middle", size: 13 })])]; };
  const closing = (f) => (f.done ? [mark.text("line", 380, LIST + 18, `odgovor: ${show(f.answer)}`, { anchor: "middle", cls: "strong", size: Math.min(15, Math.floor(730 / (0.6 * (9 + show(f.answer).length)))) })] : []);
  const emptyFrames = (hl, last) => [{ groups: {}, hl, say: "Stablo bez ijednog čvora je dozvoljeno. Nema čvorova, pa nema ni kolona." }, { groups: {}, done: true, answer: [], hl: last, say: "Odgovor je prazan spisak, bez ijedne kolone." }];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Čitanje stabla po kolonama", height: H,
    lead: "Koren je u koloni 0. Levo dete je za jednu kolonu levo od roditelja, a desno za jednu desno. Treba vratiti vrednosti po kolonama, sleva nadesno, a u svakoj koloni odozgo nadole.",
    frames({ root }) {
      const ix = index(root), { at, wide, deep, group, low, high } = ix, f = [];
      if (!root) return emptyFrames();
      const right = group(wide), wrong = group(deep), n = high - low + 1;
      f.push({ groups: {}, say: `Stablo je nacrtano tako da se kolone vide: svaki korak levo ili desno pomera za tačno jednu. ${nodes(wide.length)} ${plural(wide.length, "je", "su", "je")} u ${n} ${n === 1 ? "koloni" : "kolona"}, od ${num(low)} do ${num(high)}.` });
      const bad = range(low, high).find((c) => String(wrong[c]) !== String(right[c]));
      if (bad != null) {
        const vals = (g) => g[bad].map((id) => at[id].val).join(", ");
        f.push({ groups: { [bad]: wrong[bad] }, lit: bad, trap: true, say: `<b>Prva zamka.</b> Ko stablo obiđe u dubinu, levo pa desno, i vrednosti samo dopisuje u kolonu, u koloni ${num(bad)} dobije ${vals(wrong)}. Traži se ${vals(right)}, jer viši čvor ide prvi. Leva grana je sišla duboko, pa skrenula u kolonu do koje desna još nije stigla.` });
      }
      const groups = {};
      for (const c of range(low, high)) {
        groups[c] = right[c];
        const ids = right[c], tie = ids.map((id) => ids.filter((o) => at[o].row === at[id].row)).find((s) => s.length > 1);
        const smaller = tie?.some((id, i) => i && at[id].val < at[tie[i - 1]].val);
        f.push({ groups: { ...groups }, lit: c, say: `Kolona ${num(c)}, odozgo nadole: ${join(ids.map((id) => at[id].val))}.${tie ? ` ${join(tie.map((id) => at[id].val))} su i na istoj dubini. <b>Tada ide onaj koji je levlji</b>${smaller ? ", iako mu vrednost nije manja: vrednosti se nigde ne porede" : ""}.` : ""}` });
      }
      f.push({ groups, done: true, answer: finish(ix, groups), say: `Odgovor ima ${columns(n)}. Redosled dakle određuju tri stvari, ovim redom: <b>kolona, dubina, pa mesto sleva nadesno</b>. Rešenja se razlikuju po tome koje od njih dobiju usput, a za koje moraju posebno da rade.` });
      return f;
    },
    draw(f, { root }) {
      const ix = index(root), inside = (id) => ix.at[id].col === f.lit;
      return [...picture(ix, (id) => (f.done ? "found" : inside(id) ? "active" : f.groups[ix.at[id].col] ? "found" : "idle"), f.lit), ...lists(ix, f.groups, { done: !f.trap }),
        ...(f.trap ? [mark.text("line", 380, LIST + 18, "u dubinu, bez sortiranja: pogrešno", { anchor: "middle", cls: "strong", size: 15 })] : []), ...closing(f)];
    },
    article: [
      ["Šta se traži", `
        <p>Iz korena ${concept("binarno-stablo", "binarnog stabla")} treba vratiti spisak kolona. Prazno stablo daje prazan spisak.</p>
        <pre>[3, 9, 20, null, null, 15, 7]  ->  [[9], [3, 15], [20], [7]]
[3, 9, 8, 4, 0, 1, 7]          ->  [[4], [9], [3, 0, 1], [8], [7]]
[]                             ->  []</pre>
        <p>U drugom primeru su 3, 0 i 1 u istoj koloni. Koren je najviši, a 0 i 1 su na istoj dubini, pa ide levlji: 0.</p>`],
      ["Ključno zapažanje", `
        <p>Kolona se ne traži, nego se <b>nosi</b>. Koren dobija 0, a svako dete broj roditelja umanjen ili uvećan za jedan. Isto tako se nosi i dubina.</p>
        <p>Kolone nemaju rupe. Do kolone 3 se stiže samo kroz 1 i 2, jer se svakim korakom pomera za jednu. Zato je za odgovor dovoljno znati krajnju levu i krajnju desnu.</p>`],
      ["Zamke", `
        <ul><li><b>Obilazak u dubinu bez dubine.</b> Redosled posete nije redosled odozgo nadole. Leva grana može da skrene udesno i uđe u kolonu pre čvora koji je u njoj viši.</li>
        <li><b>Sortiranje po vrednosti.</b> Kod iste kolone i iste dubine ide levlji, a ne manji. Srodan zadatak sa LeetCode-a, 987 (<i>Vertical Order Traversal of a Binary Tree</i>), baš tu traži obrnuto: manju vrednost prvo. Lako se pomešaju.</li>
        <li><b>Levlji na crtežu.</b> Dva čvora sa istog mesta su levo i desno po tome iz koje grane dolaze, a ne po koloni, jer im je kolona ista.</li>
        <li><b>Negativni brojevi.</b> Kolona −2 ne može da bude indeks niza. Mora ili mapa, ili pomeraj.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 100.</li><li>Vrednosti su od −100 do 100 i smeju da se ponavljaju.</li><li>O obliku se ne kaže ništa: može da bude i lanac od 100 nivoa, a tada ima i 100 kolona.</li></ul>`],
      ["Srodni zadaci", `
        <p>Po redovima umesto po kolonama: ${problem("0102", "level_order", "Level Order Traversal")}. Samo krajnji čvor svakog reda: ${problem("0199", "binary_tree_right_side_view", "Right Side View")}.</p>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sortAll = {
    id: "sortiranje", tab: "1. Sortiranje", name: "U dubinu, pa sortiranje", file: "sort_all", technique: ["Depth-first search", "Sorting", "Grouping consecutive runs"], title: "Svaki čvor zapamti svoje mesto, a redosled se pravi na kraju", height: H,
    time: "O(n log n)", space: "O(n)",
    lead: "Stablo se obiđe u dubinu, a uz svaku vrednost se zapišu kolona i dubina. Posle toga se spisak uredi, pa se iseče tamo gde se kolona menja.",
    pro: "Kratko, i radi za svaki redosled obilaska koji ide levo pre desnog", con: "Sortira ono što je obilaskom po nivoima već uređeno",
    why: [["Prednost", "Pravilo iz zadatka se vidi u jednom redu: ključ je (kolona, dubina)."], ["Mana", "Jedino uz mapu ima logaritam, a uz to je i rekurzivno."]],
    frames({ root }) {
      const ix = index(root), { at, deep, count } = ix, f = [];
      if (!root) return emptyFrames(["visit(&root, 0, 0, &mut seen);"], ["seen.chunk_by(|a, b| a.0 == b.0)"]);
      f.push({ list: [], groups: {}, hl: ["visit(&root, 0, 0, &mut seen);"], say: "Kreće se od korena, u koloni 0 i na dubini 0. Spisak je prazan. U njega će ići trojke: kolona, dubina, vrednost." });
      deep.forEach((id, i) => {
        const { val, col, row, up, side } = at[id];
        f.push({ list: deep.slice(0, i + 1), now: id, groups: {}, hl: ["seen.push((col, row, node.val));", ...(side === "levo" ? ["visit(&node.left, col - 1, row + 1, seen);"] : side === "desno" ? ["visit(&node.right, col + 1, row + 1, seen);"] : [])],
          say: up == null ? `Koren ${val} je prvi u spisku.` : `${side === "levo" ? "Levo" : "Desno"} od ${at[up].val} je ${val}: kolona ${num(at[up].col)} ${side === "levo" ? "− 1" : "+ 1"} = ${num(col)}, dubina ${row}.${i === 1 ? " Oba broja dolaze od roditelja, ništa se ne računa iz početka." : ""}` });
      });
      const sorted = deep.map((id, i) => [id, i]).sort((a, b) => at[a[0]].col - at[b[0]].col || at[a[0]].row - at[b[0]].row || a[1] - b[1]).map((x) => x[0]);
      const tie = sorted.findIndex((id, i) => i && at[id].col === at[sorted[i - 1]].col && at[id].row === at[sorted[i - 1]].row);
      if (count > 1) f.push({ list: sorted, sorted: true, groups: {}, hl: ["seen.sort_by_key(|&(col, row, _)| (col, row));"], say: `Spisak se uredi po koloni, a kod iste kolone po dubini.${tie > 0 ? ` ${at[sorted[tie - 1]].val} i ${at[sorted[tie]].val} imaju isti ključ (${num(at[sorted[tie]].col)}, ${at[sorted[tie]].row}). Sortiranje je stabilno, pa ostaju kako su i posećeni: levlji prvi.` : ""}` });
      const groups = ix.group(sorted), ans = finish(ix, groups);
      f.push({ list: sorted, sorted: true, cut: true, groups, hl: ["seen.chunk_by(|a, b| a.0 == b.0)"], say: `Jednake kolone su sada jedna do druge. Seče se svuda gde se kolona promeni, i dobije se ${columns(ans.length)}.` });
      f.push({ groups, done: true, answer: ans, hl: [".map(|column| column.iter().map(|&(_, _, val)| val).collect())"], say: `Kolona i dubina su poslužile samo za redosled. U odgovor idu vrednosti: ${code(show(ans))}.` });
      return f;
    },
    draw(f, { root }) {
      const ix = index(root), { at } = ix;
      const step = 64, left = 380 - ((f.list?.length ?? 0) * step - 6) / 2;
      return [...picture(ix, (id) => (f.done ? "found" : id === f.now ? "active" : f.list?.includes(id) ? "seen" : "idle"), f.now == null ? undefined : at[f.now].col), ...lists(ix, f.groups, { done: f.done }), ...closing(f),
        ...(f.list && !f.done ? [mark.text("ls", 380, LIST - 6, f.sorted ? "seen, uređeno: kolona, dubina, a ispod vrednost" : "seen: kolona, dubina, a ispod vrednost", { anchor: "middle", cls: "label", size: 13 }),
          ...(f.list.length ? f.list.map((id, i) => mark.cell("s" + id, left + i * step, LIST, 58, 28, `${at[id].col}, ${at[id].row}`, { size: 14, sub: at[id].val, state: id === f.now ? "active" : f.cut ? "found" : f.sorted ? "compare" : "seen" })) : [mark.text("es", 380, LIST + 19, "prazan", { anchor: "middle", size: 13 })])] : [])];
    },
    article: [
      ["Ideja", `
        <p>Obilazak i redosled su dva odvojena posla. Prvo ${concept("pretraga-u-dubinu", "pretraga u dubinu")} pokupi sve čvorove, svaki sa svojim mestom. Zatim ${concept("sortiranje", "sortiranje")} napravi redosled, a ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")} ga podeli na kolone.</p>`],
      ["Zašto je tačno", `
        <p>Ključ (kolona, dubina) rešava prva dva pravila. Treće, sleva nadesno na istom mestu, rešava <b>stabilnost</b>: elementi sa jednakim ključem ostaju u redosledu u kom su upisani.</p>
        <p>A upisani su sleva nadesno. Dva čvora na istoj dubini imaju najnižeg zajedničkog pretka: jedan je u njegovoj levoj strani, a drugi u desnoj, i leva se cela obiđe pre desne.</p>`],
      ["Zamke", `
        <ul><li><b>${code("sort()")} nad celim trojkama</b> bi kod istog mesta uporedio i vrednosti. U početnom primeru bi kolona 0 postala 3, 1, 6 umesto 3, 6, 1.</li>
        <li><b>${code("sort_unstable_by_key")}</b> je obično brži, ali ne obećava ništa o jednakim ključevima. Greška bi se pojavila samo ponekad, na većim stablima.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: obilazak je O(n), a sortiranje ostalo. Za 100 čvorova je to oko 100 · 7 poređenja.</p>
        <p><b>Memorija, O(n)</b>: trojka za svaki čvor, pomoćni prostor za stabilno sortiranje, i rekurzija duboka koliko i stablo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("chunk_by")} deli niz na isečke susednih elemenata za koje uslov važi. Vidi ${concept("chunk-by", "chunk_by")}.</li>
        <li>Par ${code("(col, row)")} se poredi prvo po prvom članu, pa po drugom. Vidi ${concept("leksikografski-poredak", "leksikografski poredak")}.</li>
        <li>${code("visit")} prima ${code("&Tree")}, pa se nijedan vlasnik čvora ne kopira. To je razlog što je ovo rešenje na malim stablima blizu ostalih, iako sortira.</li></ul>`],
    ],
  };

  // ---------- obilazak u širinu, zajednički za 2. i 3. ----------
  const queueItems = (ix, ids) => ids.map((id) => ({ key: "q" + id, text: ix.at[id].val, state: "compare" }));
  const kidsOf = (n) => [n.left, n.right].filter(Boolean).map((k) => k.id);
  const EXTEND = (n) => [...(n.left ? ["queue.extend(node.left.clone()"] : []), ...(n.right ? ["queue.extend(node.right.clone()"] : [])];
  const kidsSay = (ix, kids) => (kids.length ? ` ${kids.length === 1 ? "Na kraj reda ide" : "Na kraj reda idu"} ${join(kids.map((k) => `${ix.at[k].val} (kolona ${num(ix.at[k].col)})`))}.` : " Dece nema.");

  const columnMap = {
    id: "mapa", tab: "2. Mapa kolona", name: "Mapa kolona", file: "column_map", technique: ["Level-order traversal"], title: "Broj kolone je ključ, a spisak vrednosti ono što mapa čuva", height: H,
    time: "O(n log n)", space: "O(n)",
    lead: "Stablo se obilazi po nivoima, pa čvorovi stižu tačno onim redom kojim treba da stoje u koloni. Svaki se samo dopiše u spisak svoje kolone, a uređena mapa drži kolone poređane.",
    pro: "Najkraći put do tačnog odgovora: mapa prihvata i negativne kolone", con: "Za svaki čvor traži kolonu u mapi, iako je ona uvek tik do prethodne",
    why: [["Prednost", "Nema sortiranja, pomeraja ni računanja širine."], ["Mana", "Kad je kolona mnogo, svaki upis je pretraga po uređenoj mapi."]],
    frames({ root }) {
      const ix = index(root), { at, count } = ix, f = [];
      if (!root) return emptyFrames(["queue.extend(root.map(|node| (node, 0)));"], ["columns.into_values().collect()"]);
      const queue = [root.id], done = [];
      f.push({ queue: [...queue], done: [], groups: {}, hl: ["queue.extend(root.map(|node| (node, 0)));"], say: "U redu je samo koren, sa kolonom 0. Mapa je prazna: kolona nastane tek kad u nju stigne prvi čvor." });
      while (queue.length) {
        const id = queue.shift(), { n, val, col, row } = at[id], isNew = !done.some((o) => at[o].col === col), before = done.filter((o) => at[o].col === col), kids = kidsOf(n);
        done.push(id); queue.push(...kids);
        const tie = before.filter((o) => at[o].row === row);
        f.push({ now: id, queue: [...queue], done: [...done], groups: ix.group(done), hl: ["columns.entry(col).or_default().push(node.val);", ...EXTEND(n)],
          say: `${val} izlazi iz reda, u koloni ${num(col)}. ${isNew ? "Te kolone još nema u mapi, pa nastaje prazan spisak i u njega ulazi" : `Ispred njega ${before.length === 1 ? "je" : "su"} već ${join(before.map((o) => at[o].val))}`}${isNew ? ` ${val}` : tie.length ? `; ${join(tie.map((o) => at[o].val))} ${tie.length === 1 ? "je" : "su"} na istoj dubini, ali levlje` : ", na manjoj dubini"}.${kidsSay(ix, kids)}` });
      }
      const groups = ix.group(done), ans = finish(ix, groups);
      f.push({ done, groups, end: true, queue: [], answer: ans, hl: ["columns.into_values().collect()"], say: `Red je prazan. Uređena mapa daje kolone od najmanje ka najvećoj, a brojevi kolona se odbacuju: ${code(show(ans))}. ${count === 1 ? "" : "Nijedan spisak nije morao da se sređuje."}` });
      return f.map(({ end, ...o }) => (end ? { ...o, finished: true } : o));
    },
    draw(f, { root }) {
      const ix = index(root), last = f.finished || f.done === true, seen = Array.isArray(f.done) ? f.done : [];
      return [...picture(ix, (id) => (last ? "found" : id === f.now ? "active" : seen.includes(id) ? "seen" : f.queue.includes(id) ? "compare" : "idle"), f.now == null ? undefined : ix.at[f.now].col),
        ...(last ? closing({ done: true, answer: f.answer }) : f.queue ? strip("queue: red čekanja, prvi izlazi levi", queueItems(ix, f.queue)) : []), ...lists(ix, f.groups, { fresh: f.now, done: last })];
    },
    article: [
      ["Ideja", `
        <p>${concept("obilazak-po-nivoima", "Obilazak po nivoima")} posećuje čvorove odozgo nadole, a na istoj dubini sleva nadesno. To su baš drugo i treće pravilo iz zadatka. Ostaje samo prvo, kolona, a nju rešava mapa.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi dva čvora iz iste kolone. Viši je u redu bio ranije, pa je i u spisak dopisan ranije. Kad su na istoj dubini, levlji je ranije ušao u red. Zato dopisivanje na kraj uvek pogodi pravo mesto.</p>`],
      ["Zašto uređena mapa", `
        <p>${concept("btreemap", "BTreeMap")} čuva ključeve uređene, pa kolone na kraju izlaze sleva nadesno. ${concept("hashmap", "HashMap")} bi svaki upis obavio u O(1), ali kolone bi izlazile u proizvoljnom redu.</p>
        <p>Sa heš mapom se zato uz put pamte najmanja i najveća kolona, pa se na kraju prođe od jedne do druge. To radi jer kolone nemaju rupe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> u najgorem slučaju. Tačnije je O(n log k), gde je k broj kolona. Puno stablo od 63 čvora ima samo 11 kolona, dok lanac od 100 čvorova ima 100.</p>
        <p><b>Memorija, O(n)</b>: svaka vrednost je u nekom spisku, a u redu je najviše jedan nivo i početak sledećeg.</p>`],
      ["Zamke", `
        <ul><li><b>Kolona mora da putuje uz čvor.</b> U redu su zato parovi (čvor, kolona). Sam čvor ne zna gde je.</li>
        <li><b>Stek umesto reda</b> pretvara ovo u obilazak u dubinu, i redosled u kolonama se pokvari.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("entry(col).or_default()")} vrati spisak te kolone, a ako ga nema, prvo napravi prazan. Vidi ${concept("entry", "entry")} i ${concept("or-default", "or_default")}.</li>
        <li>${code("into_values()")} preda spiskove redom ključeva, bez kopiranja. Vidi ${concept("into-values", "into_values")}.</li>
        <li>${code("queue.extend(node.left.clone().map(...))")} doda jedno ili nijedno dete, jer se ${code("Option")} ponaša kao spisak od najviše jednog člana. Vidi ${concept("extend", "extend")}.</li></ul>`],
    ],
  };

  // ---------- 3. red koji raste na oba kraja ----------
  const twoEnds = {
    id: "dva-kraja", tab: "3. Rast na oba kraja", name: "Kolone rastu na oba kraja", file: "two_ends", technique: ["Level-order traversal"], title: "Nova kolona može da nastane samo na ivici", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Isti obilazak po nivoima, ali bez mape. Kolone stoje jedna do druge, a kad zatreba nova, dodaje se levo ili desno od postojećih. Pomeraj pamti koliko ih je dodato levo.",
    pro: "Linearno, a kolona se nađe jednim sabiranjem", con: "Spisak svake kolone raste malo po malo, sa više zauzimanja memorije",
    why: [["Prednost", "Jedan prolaz, bez pretrage i bez brojanja unapred."], ["Mana", "Dužina kolone se ne zna, pa se memorija traži iznova kako raste."]],
    frames({ root }) {
      const ix = index(root), { at } = ix, f = [];
      if (!root) return emptyFrames(["queue.extend(root.map(|node| (node, 0)));"], ["columns.into()"]);
      const queue = [root.id], done = [];
      let shift = 0, size = 0, told = false;
      f.push({ queue: [...queue], done: [], groups: {}, shift, size, hl: ["let mut shift = 0;", "queue.extend(root.map(|node| (node, 0)));"], say: `U redu je koren. Kolona još nema. ${code("shift")} je broj kolona dodatih levo, za sada 0, a mesto kolone je uvek ${code("col + shift")}.` });
      while (queue.length) {
        const id = queue.shift(), { n, val, col } = at[id], kids = kidsOf(n), first = !size, left = col + shift < 0, right = !left && col + shift === size;
        if (left) { shift++; size++; } else if (right) size++;
        done.push(id); queue.push(...kids);
        const where = left ? `Kolona ${num(col)} bi bila na mestu −1, dakle levo od svih. Dodaje se na početak, a ${code("shift")} postaje ${shift}.${told ? "" : " <b>Mesta svih ostalih se time pomere za jedan, i to je ceo račun.</b> Sami spiskovi se ne prepisuju."}`
          : first ? "Mesto 0 je tik iza poslednje kolone, jer kolona još nema. Dodaje se prva."
          : right ? `Kolona ${num(col)} bi bila na mestu ${col + shift}, tik iza poslednje. Dodaje se na kraj.` : `Kolona ${num(col)} je na mestu ${num(col)} + ${shift} = ${col + shift}, i već postoji.`;
        if (left) told = true;
        f.push({ now: id, queue: [...queue], done: [...done], groups: ix.group(done), shift, size, hl: [...(left ? ["columns.push_front(Vec::new());", "shift += 1;"] : right ? ["columns.push_back(Vec::new());"] : []), "columns[(col + shift) as usize].push(node.val);", ...EXTEND(n)], say: `Na redu je ${val}. ${where}${kidsSay(ix, kids)}` });
      }
      const groups = ix.group(done), ans = finish(ix, groups);
      f.push({ queue: [], done, groups, shift, size, finished: true, answer: ans, hl: ["columns.into()"], say: `Red je prazan, a kolone već stoje sleva nadesno: ${code(show(ans))}. ${size === 1 ? "Kolona je samo jedna." : `Levo je dodato ${shift}, a desno od korena ${size - 1 - shift}.`}` });
      return f;
    },
    draw(f, { root }) {
      const ix = index(root), last = f.finished || f.done === true, seen = Array.isArray(f.done) ? f.done : [];
      return [...picture(ix, (id) => (last ? "found" : id === f.now ? "active" : seen.includes(id) ? "seen" : f.queue.includes(id) ? "compare" : "idle"), f.now == null ? undefined : ix.at[f.now].col),
        ...(last ? closing({ done: true, answer: f.answer }) : [...strip("queue: red čekanja, prvi izlazi levi", queueItems(ix, f.queue ?? [])), ...(f.queue ? [mark.text("sh", 20, LIST + 19, `shift = ${f.shift}`, { cls: "strong", size: 14 })] : [])]),
        ...range(0, (f.size ?? 0) - 1).map((i) => mark.text("m" + (i - f.shift), colX(ix, i - f.shift), OUT - 10, `mesto ${i}`, { anchor: "middle", cls: "label", size: 12 })),
        ...lists(ix, f.groups, { fresh: f.now, done: last })];
    },
    article: [
      ["Ideja", `
        <p>Mapa iz prethodnog rešenja može da primi bilo koji ključ, a ovde to nije potrebno: kolone su uzastopni brojevi. Za uzastopne ključeve je dovoljan niz, samo što ovaj raste na oba kraja. Baš to ume ${concept("vecdeque", "VecDeque")}.</p>`],
      ["Zašto nova kolona nedostaje samo na ivici", `
        <p>Čvor dolazi na red posle svog roditelja, a roditelj je u susednoj koloni, koja tada već postoji. Zato je kolona čvora ili među postojećima, ili tačno jednu mesto izvan njih. Dva slučaja su dovoljna, i nijedan ne traži petlju.</p>`],
      ["Čemu služi pomeraj", `
        <p>Kad se kolona doda na početak, svim ostalima se mesto poveća za jedan. Umesto da se pamti novo mesto svake, pamti se koliko ih je dodato levo. Kolona c je tada uvek na mestu ${code("c + shift")}, a koren baš na mestu ${code("shift")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: po čvoru jedno sabiranje, jedan upis i najviše jedna nova kolona, a dodavanje na oba kraja je u proseku O(1).</p>
        <p><b>Memorija, O(n).</b> Spisak kolone ne zna koliko će narasti. Kad se prepuni, zauzme veći prostor i prepiše se.</p>`],
      ["Zamke", `
        <ul><li><b>Pomeraj se menja pre upisa.</b> Posle ${code("push_front")} stari zbir ${code("col + shift")} pokazuje na −1. Zato se u kodu računa ponovo, a ne čuva.</li>
        <li><b>${code("Vec::insert(0, ...)")}</b> radi isto, ali svaki put pomeri sve kolone. Kod lanca ulevo je to O(n²).</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(col + shift) as usize")} je bezbedno tek kad je zbir proveren: ${code("-1 as usize")} je ogroman broj, a ne greška.</li>
        <li>${code("columns.into()")} pretvara ${code("VecDeque")} u ${code("Vec")}. Spiskovi se ne kopiraju, samo se, ako treba, poređaju njihova zaglavlja.</li></ul>`],
    ],
  };

  // ---------- 4. brojanje ----------
  const countFirst = {
    id: "brojanje", tab: "4. Prvo prebroj", name: "Prvo prebroj, pa razvrstaj", file: "count_first", best: true, technique: ["Level-order traversal", "Counting"], title: "Jedan spisak po nivoima, pa svaka kolona zauzme tačno koliko joj treba", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Prvo se napravi jedan spisak svih čvorova, po nivoima. Usput se saznaju krajnje kolone. Zatim se prebroji koliko koja kolona ima čvorova, i tek onda se čvorovi razvrstaju.",
    pro: "Svaka kolona zauzme memoriju jednom, i nijedan spisak ne mora da raste", con: "Dva dodatna prolaza kroz spisak, i svi čvorovi su u njemu do kraja",
    why: [["Zašto ovo", "Linearno je, a u merenju najbrže za svaki oblik stabla."], ["Kada ne", "Kad kolone treba davati usput, pre nego što je stablo celo obiđeno."]],
    frames({ root }) {
      const ix = index(root), { at, wide, low, high, count } = ix, f = [];
      if (!root) return emptyFrames(["let Some(root) = root else { return Vec::new() };"], ["let Some(root) = root else { return Vec::new() };"]);
      const list = [root.id];
      let lo = 0, hi = 0;
      f.push({ list: [...list], head: 0, lo, hi, groups: {}, hl: ["nodes.push((root, 0_i32));"], say: "Spisak počinje od korena, u koloni 0. On će biti i red čekanja i zapis svih čvorova: iz njega se ništa ne briše, samo se pomera mesto dokle se stiglo." });
      wide.forEach((id, i) => {
        const { n, val, col } = at[id], kids = kidsOf(n), edge = col < lo ? "low" : col > hi ? "high" : null;
        lo = Math.min(lo, col); hi = Math.max(hi, col); list.push(...kids);
        f.push({ list: [...list], head: i, now: id, lo, hi, groups: {}, hl: [...(edge === "low" ? ["low = low.min(col);"] : edge === "high" ? ["high = high.max(col);"] : ["while let Some((node, col)) = nodes.get(head) {"]), ...(n.left ? ["nodes.extend(left.map("] : []), ...(n.right ? ["nodes.extend(right.map("] : [])],
          say: `${i + 1}. u spisku je ${val}, u koloni ${num(col)}. ${edge ? `To je nova krajnja ${edge === "low" ? "leva" : "desna"} kolona. ` : ""}${kids.length ? `Na kraj ${kids.length === 1 ? "ide" : "idu"} ${join(kids.map((k) => `${at[k].val} (kolona ${num(at[k].col)})`))}.` : "Dece nema."}${i === count - 1 && count > 1 ? " Iza njega više nema nikoga, i obilazak je gotov." : ""}` });
      });
      const full = ix.group(wide), slots = Object.fromEntries(range(low, high).map((c) => [c, full[c].length])), sizes = range(low, high).map((c) => slots[c]);
      f.push({ list, sizes: true, lo, hi, slots, groups: {}, hl: ["sizes[(col - low) as usize] += 1;", "let mut columns: Vec<_> = sizes.into_iter().map(Vec::with_capacity).collect();"], say: `Kolone idu od ${num(low)} do ${num(high)}, dakle ima ih ${high - low + 1}. Broj čvorova po kolonama je ${code(`[${sizes.join(", ")}]`)}. <b>Svaka kolona odmah zauzme tačno toliko mesta</b>, i više neće morati da raste.` });
      wide.forEach((id, i) => {
        const { val, col, row } = at[id], done = wide.slice(0, i + 1), before = wide.slice(0, i).filter((o) => at[o].col === col);
        f.push({ list, head: i, now: id, put: true, lo, hi, slots, groups: ix.group(done), hl: ["columns[(col - low) as usize].push(node.borrow().val);"],
          say: `${val} ide u kolonu ${num(col)}, na mesto ${num(col)} − (${num(low)}) = ${col - low}${i ? "" : " u nizu kolona"}. ${!before.length ? "Prvi je u njoj." : at[before.at(-1)].row === row ? `Ispred je ${at[before.at(-1)].val} sa iste dubine, jer je levlji.` : `Ispred ${before.length === 1 ? `je ${at[before[0]].val}, koji je viši` : `su ${join(before.map((o) => at[o].val))}, koji su viši`}.`}` });
      });
      const ans = finish(ix, full);
      f.push({ finished: true, groups: full, lo, hi, answer: ans, hl: ["for (node, col) in nodes {"], say: `Sva mesta su popunjena, i nijedno nije ostalo prazno: ${code(show(ans))}. Kroz spisak se prošlo triput, ali svaki prolaz radi samo jednu malu stvar.` });
      return f;
    },
    draw(f, { root }) {
      const ix = index(root), { at } = ix, last = f.finished || f.done === true;
      if (last) return [...picture(ix, () => "found"), ...closing({ done: true, answer: f.answer }), ...lists(ix, f.groups, { done: true })];
      const state = (id, i) => (id === f.now ? "active" : f.sizes ? "compare" : f.put ? (i < f.head ? "found" : "seen") : i < f.head ? "seen" : "compare");
      return [...picture(ix, (id) => { const i = f.list?.indexOf(id) ?? -1; return i < 0 ? "idle" : state(id, i); }, f.now == null ? undefined : at[f.now].col),
        ...(f.list ? [...strip("nodes: svi čvorovi, po nivoima", f.list.map((id, i) => ({ key: "q" + id, text: at[id].val, state: state(id, i) }))),
          mark.text("lh", 380, LIST + 48, `low = ${num(f.lo)}, high = ${num(f.hi)}`, { anchor: "middle", cls: "strong", size: 14 })] : []),
        ...lists(ix, f.groups, { fresh: f.now, slots: f.slots })];
    },
    article: [
      ["Ideja", `
        <p>${concept("obilazak-po-nivoima", "Obilazak po nivoima")} daje čvorove tačno onim redom kojim treba da stoje u kolonama. Zato ih je dovoljno razvrstati po koloni tako da se taj redosled ne pokvari.</p>
        <p>Kolona ima malo i uzastopne su, pa razvrstavanje ne traži poređenja. Prvo se prebroji koliko ih gde ide, a zatim svaki ode na svoje mesto. To je isti raspored posla kao kod ${concept("prebrojavanje", "prebrojavanja")} i ${concept("kante-po-vrednosti", "kanti po vrednosti")}.</p>`],
      ["Zašto je tačno", `
        <p>Spisak je uređen po dubini, a na istoj dubini sleva nadesno. Prolazi se redom i dopisuje na kraj, pa dva čvora iste kolone ostaju u istom međusobnom redosledu. Kolone su poređane jer je mesto kolone ${code("col - low")}, a to raste sa kolonom.</p>`],
      ["Zašto se isplati brojati", `
        <p>Bez brojanja bi svaka kolona krenula od praznog spiska, pa rasla. ${code("Vec")} brojeva prvo zauzme četiri mesta, pa osam, pa šesnaest, i pri svakom rastu se obraća alokatoru. Ovde se za svaku kolonu obraća tačno jednom.</p>
        <p>Drugo što se štedi je sam red čekanja. Iz njega se ništa ne vadi, pa čvor ne menja mesto između obilaska i razvrstavanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: obilazak, brojanje i razvrstavanje su po jedan prolaz. Niz za brojanje ima najviše n članova, jer svaka kolona ima bar jedan čvor.</p>
        <p><b>Memorija, O(n)</b>: spisak od najviše 100 parova po 16 bajtova, dakle 1.600 bajtova, i sam odgovor.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Raspon od 0 do 0 je jedna kolona, pa bi bez izlaska na početku odgovor bio ${code("[[]]")} umesto ${code("[]")}.</li>
        <li><b>Raspon uključuje oba kraja</b>, pa je kolona ${code("high - low + 1")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("nodes.get(head)")} pozajmljuje spisak, a dodavanje dece ga menja. Zato se deca prvo izvade u ${code("(left, right)")}, u svom bloku, da se pozajmica završi pre dodavanja.</li>
        <li>${code("clone()")} pravi još jednog vlasnika čvora, a ne kopiju podstabla. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("map(Vec::with_capacity)")} od svakog broja napravi prazan spisak sa toliko mesta. Vidi ${concept("with-capacity", "with_capacity")}.</li>
        <li>${code("let Some(root) = root else { return Vec::new() };")} rešava prazno stablo pre svega ostalog. Vidi ${concept("let-else", "let else")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 314, title: "Binary Tree Vertical Order Traversal", difficulty: "Srednje", url: "https://leetcode.com/problems/binary-tree-vertical-order-traversal/",
    meta: {
      date: "2026-12-25",
      card: "grupisanje",
      summary: "Vrednosti binarnog stabla po kolonama sleva nadesno, a u svakoj koloni odozgo nadole.",
      topics: ["Binary tree", "Sorting"],
      techniques: ["Counting", "Depth-first search", "Grouping consecutive runs", "Level-order traversal", "Sorting"],
      structures: ["Binary tree", "BTreeMap", "Vec", "VecDeque"],
      rust: ["borrow and borrow_mut", "chunk_by", "clone", "entry", "extend", "into_values", "let else", "or_default", "Rc and RefCell", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 52 }],
      presets: [
        { label: "Obe zamke odjednom", values: { t: "3, 9, 8, 4, 6, 1, 7, null, null, null, 2, 5" } },
        { label: "LeetCode 1", values: { t: "3, 9, 20, null, null, 15, 7" } },
        { label: "LeetCode 2", values: { t: "3, 9, 8, 4, 0, 1, 7" } },
        { label: "Leva grana prelazi udesno", values: { t: "1, 2, 3, null, 5, null, null, null, 6" } },
        { label: "Lanac ulevo", values: { t: "1, 2, null, 3, null, 4" } },
        { label: "Jednake vrednosti", values: { t: "5, 5, 5, null, 5, 5" } },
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
      /** Nezavisno od scena: put od korena (L, R) daje i kolonu i dubinu, a kod istog mesta i ko je levlji. */
      valid({ root }, ans) {
        const all = [], go = (n, path) => { if (n) { all.push({ path, val: n.val, col: [...path].reduce((s, x) => s + (x === "L" ? -1 : 1), 0) }); go(n.right, path + "R"); go(n.left, path + "L"); } };
        go(root, "");
        all.sort((a, b) => a.col - b.col || a.path.length - b.path.length || (a.path < b.path ? -1 : 1));
        const out = [];
        all.forEach((o, i) => { if (!i || o.col !== all[i - 1].col) out.push([]); out.at(-1).push(o.val); });
        return JSON.stringify(ans) === JSON.stringify(out);
      },
    },
    scenes: [task, sortAll, columnMap, twoEnds, countFirst],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumično stablo"], ["full", "puno stablo"], ["chain", "lanac ulevo"]],
      race: [10, 30, 100, 1000],
      benchNote: "Vreme je za jedan poziv. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo; pravljenje i rastavljanje stabla se ne meri. Zadatak dozvoljava do 100 čvorova, a mera 1.000 pokazuje kuda stvar ide. Sva tri obilaska po nivoima unapred zauzmu mesto za 100 čvorova u redu, odnosno spisku.",
      verdictTitle: "Izabrano: prvo prebroj, pa razvrstaj",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { sort_all: "sortiranje", column_map: "mapa kolona", two_ends: "rast na oba kraja" }, kinds = { random: "nasumično", full: "puno", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.count_first).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.count_first)}`)));
        const r = at("random", 100), s = at("random", 10), c = at("chain", 100);
        return `<p>Linearna su samo poslednja dva rešenja, a između njih odlučuje merenje. Za nasumično stablo od 100 čvorova, što je najviše po zadatku, izabranom treba ${t(r.count_first)}.</p>
        <ul><li><b>Zašto ne rast na oba kraja:</b> ista složenost, ali ${t(r.two_ends)}, dakle ${x(r.two_ends, r.count_first)} puta više. Za 10 čvorova je razlika mala: ${t(s.two_ends)} prema ${t(s.count_first)}.</li>
        <li><b>Zašto ne mapa kolona:</b> ${t(r.column_map)}, ili ${x(r.column_map, r.count_first)} puta više. Na lancu, gde svaki čvor ima svoju kolonu, ${t(c.column_map)} prema ${t(c.count_first)}.</li>
        <li><b>Zašto ne sortiranje:</b> ${t(r.sort_all)}, ili ${x(r.sort_all, r.count_first)} puta više, i uz to rekurzija.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od ostalih."}</li></ul>`;
      },
      article: [
        ["Ko donosi koje pravilo", `
          <p>Redosled određuju kolona, dubina i mesto sleva nadesno. Rešenja ih dobijaju na različite načine:</p>
          <table><thead><tr><th>rešenje</th><th>kolona</th><th>dubina</th><th>sleva nadesno</th></tr></thead><tbody>
          <tr><td>sortiranje</td><td>ključ</td><td>ključ</td><td>stabilnost</td></tr>
          <tr><td>mapa kolona</td><td>uređena mapa</td><td>obilazak</td><td>obilazak</td></tr>
          <tr><td>rast na oba kraja</td><td>mesto u redu</td><td>obilazak</td><td>obilazak</td></tr>
          <tr><td>prvo prebroj</td><td>mesto u nizu</td><td>obilazak</td><td>obilazak</td></tr></tbody></table>
          <p>Obilazak po nivoima dva pravila daje besplatno. Zato je logaritam potreban samo onome ko ga ne koristi, ili ko kolonu traži u opštoj mapi.</p>`],
        ["Odakle razlika između dva linearna", `
          <p>Broj koraka je skoro isti, a izabrano kroz spisak prolazi čak i više puta. Razlika je u memoriji. Kod rasta na oba kraja svaki spisak kolone počinje prazan i zauzima prostor kad zatreba, a duže kolone to rade više puta. Izabrano za svaku kolonu zauzme prostor jednom, tačne veličine.</p>
          <p>Ovo je opšta pouka: kad se podaci dele u grupe, a ključ je mali ceo broj, jedan prolaz za brojanje se lako vrati.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Ključevi su uzastopni celi brojevi</b> (kolona, dan u mesecu, nivo): prvo prebroj.</li>
          <li><b>Ključevi su retki ili proizvoljni</b> (datumi sa velikim rupama, imena): mapa. Niz bi tada bio uglavnom prazan.</li>
          <li><b>Podaci stižu jedan po jedan</b>, a raspon se ne zna: rast na oba kraja.</li>
          <li><b>Kod istog mesta odlučuje vrednost</b>, kao u zadatku 987: sortiranje, sa vrednošću u ključu.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Heš mapa sa najmanjom i najvećom kolonom.</b> Ista ideja kao uređena mapa. Skida logaritam, ali zadržava računanje heša za svaki čvor, a pošto su kolone uzastopne, niz radi isti posao prostije.</li>
          <li><b>Prvo izmeriti širinu, pa obići po nivoima.</b> Jedan obilazak u dubinu nađe krajnje kolone, a drugi popuni niz. Izabrano rešenje širinu sazna u istom obilasku.</li>
          <li><b>U dubinu, pa dva razvrstavanja brojanjem</b>, po dubini i po koloni. To je ${concept("radiks-sortiranje", "radiks sortiranje")} sa dve cifre, i takođe je O(n). U probnom merenju je za 100 čvorova bilo sporije od izabranog, a za 10 najsporije od svih.</li></ul>`],
      ],
    },
  });
})();
