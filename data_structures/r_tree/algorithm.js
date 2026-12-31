// R-tree: pravougaonici u grupama sa zajedničkim okvirom; okviri smeju da se preklapaju. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const SIDE = 16, CELL = 4, MAX = 4, MOST = 12, LETTERS = "abcdefghjklm";
  const code = (s) => `<code>${LC.esc(String(s))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const rectsN = (n) => `${n} ${plural(n, "pravougaonik", "pravougaonika", "pravougaonika")}`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });

  // ---------- račun ----------
  // Pravougaonik je [[x, y], [x, y]], donji levi i gornji desni ugao; brojevi su polja, pa ivice pripadaju.
  const L = (id) => LETTERS[id];
  const touch = (a, b) => [0, 1].every((k) => a[0][k] <= b[1][k] && b[0][k] <= a[1][k]);
  const join = (a, b) => [[0, 1].map((k) => Math.min(a[0][k], b[0][k])), [0, 1].map((k) => Math.max(a[1][k], b[1][k]))];
  const around = (list) => list.reduce(join);
  const areaOf = (r) => (r[1][0] - r[0][0] + 1) * (r[1][1] - r[0][1] + 1);
  const shared = (a, b) => [0, 1].map((k) => Math.max(0, Math.min(a[1][k], b[1][k]) + 1 - Math.max(a[0][k], b[0][k]))).reduce((x, y) => x * y);
  const mid = (r, k) => r[0][k] + r[1][k];
  const span = (r) => `${r[0].join(",")}..${r[1].join(",")}`;
  const names = (ids) => ([...ids].sort((a, b) => a - b).map(L).join(", ") || "nijedan");
  const short = (ids) => `dodiruje: ${[...ids].sort((a, b) => a - b).map(L).join(" ") || "nijedan"}`;
  const answerOf = (ids) => `prozor dodiruje: ${names(ids)}`;
  const hitsOf = ({ rects, window }) => rects.map((_, i) => i).filter((i) => touch(rects[i], window));
  const chunks = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n));

  /** Isti postupak kao u `packed.rs`. */
  function pack(rects) {
    const ids = rects.map((_, i) => i).sort((a, b) => mid(rects[a], 0) - mid(rects[b], 0) || a - b), groups = Math.ceil(rects.length / MAX), strips = Math.ceil(Math.sqrt(groups));
    const byX = [...ids], tiles = chunks(ids, strips * MAX), sorted = tiles.map((s) => [...s].sort((a, b) => mid(rects[a], 1) - mid(rects[b], 1) || a - b)), order = sorted.flat();
    return { byX, tiles, sorted, order, strips, groups: chunks(order, MAX) };
  }

  /** Isti postupak kao u `grown.rs`; `see` dobija šta se desilo. */
  function makeGrown() {
    const t = { nodes: [{ leaf: true, entries: [] }], root: 0 };
    const bounds = (n) => around(t.nodes[n].entries.map((e) => e.r)), sort = (list, k) => list.sort((a, b) => mid(a.r, k) - mid(b.r, k) || a.id - b.id);
    function split(at) {
      const all = t.nodes[at].entries, least = Math.ceil(MAX / 3); let best = null;
      for (const axis of [0, 1]) { sort(all, axis); for (let cut = least; cut <= all.length - least; cut++) { const a = around(all.slice(0, cut).map((e) => e.r)), b = around(all.slice(cut).map((e) => e.r)), cost = [shared(a, b), areaOf(a) + areaOf(b)]; if (!best || cost[0] < best.cost[0] || (cost[0] === best.cost[0] && cost[1] < best.cost[1])) best = { cost, axis, cut }; } }
      sort(all, best.axis); t.nodes[at].entries = all.slice(0, best.cut); t.nodes.push({ leaf: t.nodes[at].leaf, entries: all.slice(best.cut) });
      return { r: bounds(t.nodes.length - 1), id: t.nodes.length - 1, axis: best.axis, common: best.cost[0] };
    }
    function insert(at, e, see) {
      const n = t.nodes[at]; let extra = null;
      if (n.leaf) { n.entries.push(e); see("in", { at }); } else {
        const cost = (x) => [areaOf(join(x.r, e.r)) - areaOf(x.r), areaOf(x.r)], costs = n.entries.map(cost);
        const best = costs.reduce((b, c, i) => (c[0] < costs[b][0] || (c[0] === costs[b][0] && c[1] < costs[b][1]) ? i : b), 0), child = n.entries[best].id;
        see("choose", { at, child, costs: costs.map((c) => c[0]), best });
        const more = insert(child, e, see); n.entries[best].r = bounds(child); if (more) n.entries.push({ r: more.r, id: more.id });
      }
      if (t.nodes[at].entries.length > MAX) { extra = split(at); see("split", { at, other: extra.id, axis: extra.axis, common: extra.common }); }
      return extra;
    }
    t.add = (r, id, see = () => {}) => {
      const extra = insert(t.root, { r, id }, see);
      if (extra) { t.nodes.push({ leaf: false, entries: [{ r: bounds(t.root), id: t.root }, { r: extra.r, id: extra.id }] }); t.root = t.nodes.length - 1; see("root", {}); }
    };
    return t;
  }
  /** Stablo za crtanje: { key, r, kids } ili { key, item }. Usred dodavanja okvir u roditelju još nije osvežen, pa se računa iz dece. */
  const shapeOf = (t, at = t.root) => { const n = t.nodes[at], kids = n.leaf ? n.entries.map((e) => ({ key: `i${e.id}`, item: e.id, r: e.r })) : n.entries.map((e) => shapeOf(t, e.id)); return { key: `n${at}`, leaf: n.leaf, kids, r: kids.length ? around(kids.map((k) => k.r)) : null }; };
  const shapeOfPacked = (rects, groups) => { const leaves = groups.map((g, i) => ({ key: `n${i}`, leaf: true, kids: g.map((id) => ({ key: `i${id}`, item: id, r: rects[id] })), r: around(g.map((id) => rects[id])) })); return leaves.length === 1 ? leaves[0] : { key: "root", leaf: false, kids: leaves, r: around(rects) }; };
  const innerOf = (s) => (s.item != null ? [] : [s, ...s.kids.flatMap(innerOf)]);
  const leavesOf = (s) => innerOf(s).filter((n) => n.leaf);
  const itemsOf = (s) => (s.item != null ? [s.item] : s.kids.flatMap(itemsOf));

  // ---------- crtanje mape ----------
  const U = 20, X0 = 36, Y0 = 20, S = SIDE * U, RX = 384, H = 372;
  const box = ([[x0, y0], [x1, y1]]) => ({ x: X0 + x0 * U, y: Y0 + S - (y1 + 1) * U, w: (x1 - x0 + 1) * U, h: (y1 - y0 + 1) * U });
  const area = (key, r, state) => { const b = box(r); return mark.cell(key, b.x, b.y, b.w, b.h, "", { over: true, state }); };
  const ticks = () => [0, 4, 8, 12, 15].flatMap((i) => [label(`tx${i}`, X0 + (i + 0.5) * U, Y0 + S + 18, String(i), { size: 12, anchor: "middle" }), label(`ty${i}`, 18, Y0 + S - i * U - 6, String(i), { size: 12, anchor: "middle" })]);
  const outline = (key, r, state, out = 0) => { const b = box(r), [x0, y0, x1, y1] = [b.x - out, b.y - out, b.x + b.w + out, b.y + b.h + out]; return [mark.link(`${key}a`, x0, y0, x1, y0, { state }), mark.link(`${key}b`, x1, y0, x1, y1, { state }), mark.link(`${key}c`, x1, y1, x0, y1, { state }), mark.link(`${key}d`, x0, y1, x0, y0, { state })]; };
  /** Polje za slovo svakog pravougaonika: unutar njega, po mogućstvu tamo gde nema drugih. Mali biraju prvi. */
  function seats(rects) {
    const taken = new Set(), out = [];
    for (const i of rects.map((_, i) => i).sort((a, b) => areaOf(rects[a]) - areaOf(rects[b]) || a - b)) {
      let best = null; const r = rects[i];
      for (let y = r[1][1]; y >= r[0][1]; y--) for (let x = r[0][0]; x <= r[1][0]; x++) { if (taken.has(`${x},${y}`)) continue; const cover = rects.filter((o) => touch(o, [[x, y], [x, y]])).length; if (!best || cover < best.cover) best = { x, y, cover }; }
      if (!best) return null;
      taken.add(`${best.x},${best.y}`); out[i] = [best.x, best.y];
    }
    return out;
  }
  const plane = () => [...ticks(), mark.cell("plane", X0, Y0, S, S, "", { over: true })];
  /** Veći ispod manjih, da se svaki vidi; `look(i)` vraća stanje, a `null` znači da ga još nema. */
  function shapes(rects, look = () => "idle") {
    const at = seats(rects), shown = rects.map((_, i) => i).filter((i) => look(i) !== null).sort((a, b) => areaOf(rects[b]) - areaOf(rects[a]) || a - b);
    return [...shown.map((i) => area(`r${i}`, rects[i], look(i))), ...shown.map((i) => mark.text(`rl${i}`, X0 + (at[i][0] + 0.5) * U, Y0 + S - at[i][1] * U - 6, L(i), { cls: "strong", size: 12, anchor: "middle", onWire: true }))];
  }
  const info = (list, y = 296) => list.map((t, i) => (i ? label : strong)(`info${i}`, RX, y + i * 22, t));
  const inCells = ([[x0, y0], [x1, y1]]) => { const out = []; for (let r = y0 >> 2; r <= y1 >> 2; r++) for (let c = x0 >> 2; c <= x1 >> 2; c++) out.push(r * 4 + c); return out; };
  const cellRect = (c) => [[(c % 4) * CELL, (c >> 2) * CELL], [(c % 4) * CELL + 3, (c >> 2) * CELL + 3]];
  const gridCells = (look = () => "idle") => [...Array(16)].map((_, c) => area(`g${c}`, cellRect(c), look(c)));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pravougaonik nije tačka: jedan ugao nije dovoljan", height: H,
    lead: "Zgrade, parcele i putevi su pravougaonici različite veličine, a pita se koji dodiruju prozor na ekranu. Slika pokazuje zašto podela mape, koja radi za tačke, ovde ili greši ili pravi kopije, i šta se dobija kad se dele predmeti umesto mape.",
    article: [
      ["Šta se traži", `
        <p>Data je lista pravougaonika. Za svaki prozor treba vratiti brojeve svih koji ga <b>dodiruju</b>, makar jednim poljem. Oblik sa krivim ivicama se svodi na ovo: prvo se po njegovom okviru nađu kandidati, pa se tek za njih računa tačno.</p>
        <p>U polju za unos ${code("1,1..3,2")} je pravougaonik od polja 1,1 do polja 3,2, i oba mu pripadaju. Slova dobijaju redom: prvi je a. Slovo i je preskočeno, da se u rečenici ne meša sa veznikom.</p>`],
      ["Kada se dva pravougaonika dodiruju", `
        <p>Kad se po <b>obe</b> ose nijedan ne završava pre nego što drugi počne. To je isto pravilo kao za termine na stranici ${page("data_structures/interval_tree", "Interval tree")}, samo dvaput. Lakše se misli obrnuto: ne dodiruju se ako je jedan ceo levo, desno, ispod ili iznad drugog.</p>`],
      ["Zašto ne kao tačke", `
        <p>${page("data_structures/quadtree", "Quadtree")} i ${page("data_structures/kd_tree", "k-d tree")} povuku granicu i kažu: sve je ili sa jedne ili sa druge strane. Tačka uvek jeste, a pravougaonik može da stoji <b>preko</b> granice. Tada mora da bude na obe strane, ili da ostane iznad obe.</p>`],
      ["Ključno zapažanje", `
        <p>Ne mora da se deli mapa. Mogu da se podele <b>pravougaonici</b>, u grupe od po nekoliko bliskih, i oko svake grupe da se opiše zajednički okvir. Ako prozor ne dodiruje okvir, ne dodiruje nikoga iz grupe. Svaki pravougaonik je tačno u jednoj grupi, pa nema ni kopija ni duplih odgovora.</p>
        <p>Cena je što okviri smeju da se <b>preklapaju</b>. Prozor koji padne u dva okvira mora da pogleda obe grupe. Zato je ceo posao u tome kako se grupe biraju.</p>`],
    ],
    frames(input) {
      const { rects, window } = input, n = rects.length, hits = hitsOf(input), f = [], w = inCells(window);
      const corner = rects.map((r) => inCells([r[0], r[0]])[0]), missed = hits.filter((i) => !w.includes(corner[i])), copies = rects.map((r) => inCells(r).length), sum = copies.reduce((a, b) => a + b), big = copies.indexOf(Math.max(...copies));
      const { groups } = pack(rects), boxes = groups.map((g) => around(g.map((i) => rects[i]))), open = groups.map((_, i) => i).filter((i) => touch(boxes[i], window)), read = open.flatMap((i) => groups[i]);
      f.push({ look: () => "idle", info: [`pravougaonika: ${n}`], say: `Na mapi ${plural(n, "je", "su", "je")} ${rectsN(n)}, različitih veličina, i neki se preklapaju. Najveći pokriva ${Math.max(...rects.map(areaOf))} polja, a najmanji ${Math.min(...rects.map(areaOf))}.` });
      f.push({ win: true, look: (i) => (hits.includes(i) ? "found" : "compare"), info: [`provera: ${n}`, short(hits)], say: `Prozor je oivičen. Bez pripreme se proverava svih ${n}, a ${plural(hits.length, "dodiruje ga", "dodiruju ga", "dodiruje ga")} ${hits.length}. Na mapi grada ih je na stotine hiljada, a prozor se pomera sa svakim pokretom prsta.` });
      f.push({ win: true, grid: (c) => (w.includes(c) ? "seen" : "idle"), look: (i) => (missed.includes(i) ? "compare" : w.includes(corner[i]) ? "active" : "dim"), info: ["upis po donjem levom uglu", `propušteno: ${missed.map(L).join(" ") || "nijedan"}`], say: missed.length ? `Prva ideja, kao za tačke: svaki upiši u ćeliju svog donjeg levog ugla, pa gledaj samo ćelije koje prozor dodiruje. ${plural(missed.length, "Pravougaonik", "Pravougaonici", "Pravougaonici")} ${names(missed)} ${plural(missed.length, "dodiruje prozor, a upisan je", "dodiruju prozor, a upisani su", "dodiruju prozor, a upisani su")} drugde. <b>Odgovor je pogrešan.</b>` : `Prva ideja, kao za tačke: svaki upiši u ćeliju svog donjeg levog ugla. Ovde slučajno niko nije propušten, ali pravougaonik koji počinje u drugoj ćeliji i seže do prozora bi bio.` });
      f.push({ win: true, grid: (c) => (inCells(rects[big]).includes(c) ? "compare" : "idle"), look: (i) => (i === big ? "active" : "idle"), info: ["upis u svaku ćeliju", `upisa: ${sum} za ${n}`, `od toga ${L(big)}: ${copies[big]}`], say: `Popravka: upiši ga u <b>svaku</b> ćeliju koju dodiruje. Sada je tačno, ali je ${rectsN(n)} postalo ${sum} upisa, od toga ${copies[big]} samo za ${L(big)}. A isti pravougaonik se u jednom pitanju pojavi više puta.` });
      f.push({ boxes: groups.map((_, i) => i), look: () => "idle", groups, info: [`grupa: ${groups.length}, najviše po ${MAX}`, ...groups.map((g, i) => `${i + 1}: ${g.map(L).join(", ")}`)], say: `Obrnuto: umesto mape podeli <b>pravougaonike</b>. Bliski idu u istu grupu, a oko grupe je zajednički okvir. ${groups.length > 1 ? "Okviri ne moraju da pokriju mapu, a smeju i da se preklope." : "Ovde ih je toliko malo da je grupa samo jedna."} Upisa je tačno ${n}.` });
      f.push({ win: true, boxes: open, off: groups.map((_, i) => i).filter((i) => !open.includes(i)), look: (i) => (hits.includes(i) ? "found" : read.includes(i) ? "seen" : "dim"), answer: answerOf(hits), info: [short(hits), `provera okvira: ${groups.length}`, `provera pravougaonika: ${read.length} od ${n}`], say: `Prozor se prvo poredi sa okvirima. ${groups.length - open.length ? `Ne dodiruje ih ${groups.length - open.length}, i <b>cele te grupe otpadaju</b>.` : "Ovde dodiruje sve, pa ne otpada ništa."} Pojedinačno se ${plural(read.length, "proverava", "proveravaju", "proverava")} ${read.length}. Ista zamisao se ponavlja: i okviri mogu da se grupišu, i tako nastaje stablo.` });
      return f;
    },
    draw(f, { rects, window }) {
      const { groups } = pack(rects), b = (i) => around(groups[i].map((k) => rects[k]));
      return [...plane(), ...(f.grid ? gridCells(f.grid) : []), ...shapes(rects, f.look), ...(f.boxes ?? []).flatMap((i) => outline(`b${i}`, b(i), "active", 3)), ...(f.off ?? []).flatMap((i) => outline(`b${i}`, b(i), "ghost", 3)), ...(f.win ? outline("w", window, "found") : []), ...info(f.info, 130)];
    },
  };

  // ---------- 1. prolaz ----------
  const apart = (r, w) => (r[1][0] < w[0][0] ? "ceo je levo" : r[0][0] > w[1][0] ? "ceo je desno" : r[1][1] < w[0][1] ? "ceo je ispod" : r[0][1] > w[1][1] ? "ceo je iznad" : null);
  const scan = {
    id: "prolaz", tab: "1. Prolaz kroz sve", name: "Prolaz kroz sve", file: "scan", title: "Najviše četiri poređenja za svaki", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Pravougaonici stoje u nizu. Za svaki prozor se redom proveri svaki.",
    pro: "Dodavanje je push, a provera je kratka i ide redom kroz memoriju", con: "Cena pitanja ne zavisi od toga koliko je prozor mali",
    article: [
      ["Ideja", `<p>Jedna petlja i funkcija ${code("touch")}. Kad je već prvo poređenje negativno, ostala se ne računaju, jer ${code("all")} staje na prvom „ne“.</p>`],
      ["Koliko košta", `<p>Pravougaonik zauzima 16 bajtova, pa ih u jednu liniju keša staje četiri, i čitaju se redom. Zato je za stotinak pravougaonika ovo u istom redu veličine kao i stabla. Brojke su u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Kad je dovoljno", `<ul><li>Pravougaonika je do nekoliko stotina.</li><li>Pita se jednom, pa se spisak baci.</li><li>Prozor ionako obuhvata skoro sve.</li></ul>`],
      ["Zamka: strogo ili ne", `<p>Ovde su brojevi <b>polja</b>, i ivice pripadaju, pa je poređenje ${code("<=")}. Za prave koordinate se obično uzima isto, da se ne izgubi pravougaonik koji samo naleže. Kad ivica ne sme da se računa, kao kod termina koji se nadovezuju, ide strogo ${code("<")}. Mešanje ta dva daje grešku koja se vidi samo na dodiru.</p>`],
    ],
    frames(input) {
      const { rects, window } = input, f = [], found = [];
      f.push({ at: -1, found: [], info: ["pogledano: 0"], hl: ["for (id, rect) in (0..).zip(&self.rects) {"], say: `Prozor je ${span(window)}. Niz ide redom kojim su pravougaonici stigli, bez veze sa mestom na mapi.` });
      rects.forEach((r, i) => { const why = apart(r, window); if (!why) found.push(i); f.push({ at: i, found: [...found], info: [`pogledano: ${i + 1} od ${rects.length}`, short(found)], hl: why ? ["if touch(rect, window) {"] : ["out.push(id);"], say: `${L(i)}, ${span(r)}: ${why ? `${why} od prozora.`.replace("ispod od prozora", "ispod prozora").replace("iznad od prozora", "iznad prozora") : "ni levo, ni desno, ni ispod, ni iznad, dakle <b>dodiruje ga</b>."}` }); });
      f.push({ at: rects.length, found, answer: answerOf(found), info: [short(found), `pogledano: ${rects.length} od ${rects.length}`], hl: ["pub fn touching(&self, window: &Rect) -> Vec<u32> {"], say: `Odgovor: ${names(found)}. Proverenih je ${rects.length}, koliko bi ih bilo i za prozor od jednog polja.` });
      return f;
    },
    draw(f, { rects, window }) {
      const look = (i) => (f.found.includes(i) ? "found" : i === f.at ? "active" : i < f.at ? "seen" : "idle");
      return [...plane(), ...shapes(rects, look), ...outline("w", window, "found"), label("t", RX, 34, "niz, redom kojim su stigli"), ...rects.map((r, i) => mark.cell(`l${i}`, RX + (i % 2) * 180, 50 + (i >> 1) * 36, 170, 28, `${L(i)}  ${span(r)}`, { size: 13, state: look(i) })), ...info(f.info)];
    },
  };

  // ---------- 2. mreža ----------
  const grid = {
    id: "mreza", tab: "2. Mreža ćelija", name: "Mreža ćelija", file: "grid", title: "Jedan pravougaonik, upisan u svaku ćeliju ispod sebe", height: H,
    time: "O(n · ćelije) najgore", space: "O(broj upisa)",
    lead: "Mapa je podeljena na jednake ćelije. Pravougaonik se upisuje u svaku koju dodiruje, a pri pitanju se svaki javi samo jednom, iz ćelije u kojoj počinje njegov zajednički deo sa prozorom.",
    pro: "Dodavanje je jeftino, a dugački i uski pravougaonici joj ne smetaju", con: "Veličina ćelije je jedna za celu mapu, a velika oblast ostavlja kopiju u svakoj ćeliji",
    article: [
      ["Ideja", `<p>Ista mreža kao za tačke na stranici ${page("data_structures/quadtree", "Quadtree")}, uz jednu razliku: tačka ima jednu ćeliju, a pravougaonik onoliko koliko ih pokriva. Ćelija zato drži samo brojeve, a pravougaonici su u posebnom nizu, da se ne bi kopirali celi.</p>`],
      ["Isti broj više puta", `<p>Pravougaonik koji sa prozorom deli tri ćelije našao bi se u odgovoru triput. Obično se to rešava skupom već viđenih, ali može i bez memorije: zajednički deo dva pravougaonika je opet pravougaonik, i ima <b>jedan</b> donji levi ugao. Broj se javlja samo iz ćelije u kojoj je taj ugao. Svaka ćelija to izračuna sama za sebe, a tačno jedna potvrdi.</p>`],
      ["Dugačko i veliko", `<p>Put kroz celu mapu je u onoliko ćelija kolika je mapa široka, i to se podnosi. Oblast koja je velika po obe ose je u broju ćelija na <b>kvadrat</b>. Zato mreža podnosi puteve, a ne okruge.</p>`],
      ["Gde pukne", `<p>Kao i kod tačaka: kad je sve u jednom gradu, a ćelija je izabrana prema celoj mapi, ceo grad je u nekoliko ćelija. Raspored „grozd“ u <a href="#poredjenje">merenju</a> to pokazuje.</p>`],
      ["Detalji u Rustu", `<p>${code("rect.map(|corner| self.cell(corner))")} radi nad nizom od dva ugla i vraća opet niz od dva, pa se rastavi na ${code("[from, to]")} bez indeksa. ${code("min")} u ${code("cell")} čuva od prozora koji viri preko ivice mape.</p>`],
    ],
    frames(input) {
      const { rects, window } = input, f = [], lists = [...Array(16)].map(() => []); let writes = 0;
      const snap = (o) => f.push({ lists: lists.map((l) => [...l]), found: [], seen: [], hot: [], added: rects.length, ...o });
      const first = inCells(rects[0]); first.forEach((c) => lists[c].push(0)); writes += first.length;
      snap({ added: 1, now: 0, hot: first, info: [`upisa: ${writes} za 1 pravougaonik`], hl: ["let [from, to] = rect.map(|corner| self.cell(corner));"], say: `Prvi je a, ${span(rects[0])}. Uglovi mu daju prvu i poslednju ćeliju, pa se njegov broj upisuje u sve između, ovde u ${first.length}. Ćelije su brojane odozdo, sleva nadesno.` });
      const before = [...writes.toString()].join("");
      rects.slice(1).forEach((r, k) => { const c = inCells(r); c.forEach((x) => lists[x].push(k + 1)); writes += c.length; });
      const big = rects.reduce((b, r, i) => (inCells(r).length > inCells(rects[b]).length ? i : b), 0);
      snap({ now: big, hot: inCells(rects[big]), info: [`upisa: ${writes} za ${rects.length}`, `najviše: ${L(big)}, u ćelija: ${inCells(rects[big]).length}`], hl: ["self.cells[((row << self.across) + col) as usize].push(id);"], say: `Kad su svi upisani, ${rectsN(rects.length)} ima ${writes} upisa (posle prvog ih je bilo ${before}). Najviše kopija ima ${L(big)}: ${inCells(rects[big]).length}.` });
      const found = [], seen = new Set(), done = []; let checks = 0;
      for (let r = window[0][1] >> 2; r <= window[1][1] >> 2; r++) for (let c = window[0][0] >> 2; c <= window[1][0] >> 2; c++) {
        const at = r * 4 + c, mine = lists[at], good = [], twice = [];
        for (const id of mine) { checks++; seen.add(id); if (!touch(rects[id], window)) continue; const start = [0, 1].map((k) => Math.max(rects[id][0][k], window[0][k])); (inCells([start, start])[0] === at ? good : twice).push(id); }
        found.push(...good); done.push(at);
        snap({ win: true, hot: [at], done: [...done], found: [...found], seen: [...seen], info: [`provera: ${checks}`, short(found)], hl: ["if !touch(rect, window) {", ...(good.length ? ["out.push(id);"] : twice.length ? ["if self.cell(low) == [col, row] {"] : [])], say: `Ćelija ${at}: ${mine.length ? `u spisku ${mine.map(L).join(", ")}.` : "prazna."}${good.length ? ` Javlja se: ${names(good)}.` : ""}${twice.length ? ` ${names(twice)}: ${plural(twice.length, "dodiruje", "dodiruju", "dodiruju")} prozor, ali zajednički deo počinje u drugoj ćeliji, i <b>odande se ${plural(twice.length, "javlja", "javljaju", "javljaju")}</b>.` : ""}${mine.length && !good.length && !twice.length ? " Niko od njih ne dodiruje prozor." : ""}` });
      }
      snap({ win: true, end: true, done, found, seen: [...seen], answer: answerOf(found), info: [short(found), `provera: ${checks}, a pravougaonika ${rects.length}`], hl: ["pub fn touching(&self, window: &Rect) -> Vec<u32> {"], say: `Odgovor: ${names(found)}. Provera je bilo ${checks}, za ${done.length} ${plural(done.length, "ćeliju", "ćelije", "ćelija")}. ${checks > rects.length ? "To je više nego kod prolaza, jer se iste kopije gledaju više puta." : "Kopije se broje svaka za sebe."}` });
      return f;
    },
    draw(f, { rects, window }) {
      const look = (i) => (i >= f.added ? null : f.found.includes(i) ? "found" : i === f.now ? "active" : f.seen.includes(i) ? "seen" : "idle"), state = (c) => (f.hot.includes(c) ? "active" : f.done?.includes(c) ? "seen" : "idle");
      return [...plane(), ...gridCells(state), ...shapes(rects, look), ...(f.win ? outline("w", window, "found") : []), label("t", RX, 26, "ćelija i brojevi upisani u nju"),
        ...f.lists.flatMap((l, c) => { const x = RX + (c % 2) * 184, y = 38 + (c >> 1) * 28; return [label(`cl${c}`, x + 20, y + 16, String(c), { anchor: "end", size: 13 }), mark.cell(`cc${c}`, x + 28, y, 140, 23, l.map(L).join(" ") || "–", { size: l.length > 8 ? 10 : 13, state: l.length ? state(c) : f.hot.includes(c) ? "active" : "ghost" })]; }), ...info(f.info)];
    },
  };

  // ---------- crtanje stabla ----------
  const TY = 50, TD = 50, IW = 26;
  /** Pravougaonici su uvek u najnižem redu, a iznad svake grupe je njen čvor. */
  function drawTree(root, look, { bottom = 200 } = {}) {
    const items = itemsOf(root), step = Math.min(31, 366 / Math.max(1, items.length)), X = new Map(items.map((id, i) => [id, RX + i * step])), links = [], cells = [];
    const walk = (n, depth) => {
      if (n.item != null) { const x = X.get(n.item); cells.push(mark.cell(`t${n.key}`, x, bottom, IW, 26, L(n.item), { size: 14, state: look(n) })); return x + IW / 2; }
      const xs = n.kids.map((k) => walk(k, depth + 1)), lift = (k) => (k.item != null ? bottom : bottom - height(k) * TD), y = bottom - height(n) * TD, from = xs[0] - 13, to = xs.at(-1) + 13, mid = (from + to) / 2;
      n.kids.forEach((k, i) => links.push(mark.link(`e${k.key}`, Math.min(to, Math.max(from, xs[i])), y + 20, xs[i], lift(k), { state: look(k) === "dim" ? "ghost" : "idle" })));
      cells.push(mark.cell(`t${n.key}`, from, y, to - from, 20, "", { state: look(n) }));
      return mid;
    };
    walk(root, 0);
    return [...links, ...cells];
  }
  const height = (n) => (n.item != null ? 0 : n.leaf || !n.kids.length ? 1 : 1 + height(n.kids[0]));
  /** Pitanje nad stablom, zajedničko za oba: isti obilazak, a različite grupe. */
  function query(root, window, rects, hl, snap, startState) {
    const marks = { ...startState }, found = []; let frames = 0, checks = 0; const dim = (n) => { marks[n.key] = "dim"; if (n.kids) n.kids.forEach(dim); };
    const visit = (n, first) => {
      const yes = n.kids.filter((k) => k.r && touch(k.r, window)), no = n.kids.filter((k) => !yes.includes(k)); checks += n.kids.length;
      marks[n.key] = "active"; no.forEach(dim); yes.forEach((k) => { marks[k.key] = n.leaf ? "found" : "compare"; if (n.leaf) found.push(k.item); });
      const lost = no.flatMap(itemsOf).length;
      snap({ marks: { ...marks }, found: [...found], open: n, info: [`provera do sada: ${checks}`, short(found)], hl: [hl.touch, ...(yes.length ? [n.leaf ? hl.out : hl.down] : [])], say: n.leaf ? `${first ? "Pitanje. Stablo je samo jedna grupa" : "Grupa"} ${itemsOf(n).map(L).join(", ")}: ${yes.length ? `prozor ${plural(yes.length, "dodiruje", "dodiruju", "dodiruju")} ${yes.map((k) => L(k.item)).join(", ")}.` : `<b>niko ne dodiruje prozor</b>, iako ga njihov zajednički okvir dodiruje. Okvir pokriva i prazan prostor između njih, i to je cena grupisanja.`}` : `${first ? "Pitanje, od korena. " : ""}Prozor se poredi sa ${n.kids.length} ${plural(n.kids.length, "okvirom", "okvira", "okvira")}, a dodiruje ${yes.length}. ${no.length ? `${plural(lost, "Otpada", "Otpadaju", "Otpada")} ${rectsN(lost)}, bez ijedne provere.` : "Ništa ne otpada."}` });
      frames++; marks[n.key] = "seen";
      if (!n.leaf) yes.forEach((k) => visit(k, false));
    };
    visit(root, true);
    return { found, checks, marks };
  }
  const treeScene = (f, { rects, window }, t) => {
    const look = (n) => f.marks[n.key] ?? "idle", shown = f.root ? new Set(itemsOf(f.root)) : null;
    const state = (i) => (shown && !shown.has(i) ? null : f.look ? f.look(i) : f.marks[`i${i}`] ?? "idle");
    const boxes = f.root ? innerOf(f.root).filter((n) => n.r && n !== (f.hideRoot ? f.root : null)) : [];
    return [...plane(), ...shapes(rects, state), ...boxes.flatMap((n) => outline(`b${n.key}`, n.r, look(n) === "dim" ? "ghost" : ["active", "compare"].includes(look(n)) ? look(n) : "seen", 3 * (n.leaf ? 1 : 0))), ...(f.win ? outline("w", window, "found") : []), label("t", RX, 30, t), ...(f.root ? drawTree(f.root, look) : []), ...(f.extra ?? []), ...info(f.info, 270)];
  };

  // ---------- 3. R-tree koji raste ----------
  const G = { push: "self.nodes[at].entries.push(new);", choose: "let best = self.choose(at, &new.0);", widen: "self.nodes[at].entries[best].0 = self.bounds(child);", split: "(self.nodes[at].entries.len() > self.max).then(|| self.split(at))", cut: "let rest = all.split_off(cut);", root: "self.root = self.nodes.len() - 1;", touch: "if !touch(rect, window) {", out: "out.push(*id);", down: "self.collect(*id as usize, window, out);" };
  const grown = {
    id: "raste", tab: "3. Dodavanje jednog po jednog", name: "R-tree, jedan po jedan", file: "grown", title: "Nov ide tamo gde najmanje smeta, a prepuna grupa se deli", height: H,
    time: "O(n) najgore, log n za dodavanje", space: "O(n)",
    lead: "Svaki nov pravougaonik silazi kroz stablo, uvek u grupu čiji okvir zbog njega najmanje poraste. Grupa sa više od četiri zapisa se deli na dve, i podela se po potrebi penje do korena.",
    pro: "Dodavanje dira jedan put kroz stablo, pa struktura nikad ne mora da se pravi iznova", con: "Grupe zavise od reda dolaska i ne popravljaju se, pa se okviri vremenom sve više preklapaju",
    article: [
      ["Ideja", `<p>Isti rast kao kod ${page("data_structures/b_tree", "B-tree-ja")}: lista se deli kad se prepuni, a nov nivo nastaje samo kad se podeli koren. Zato su svi listovi na istoj dubini, bez ijedne rotacije. Razlika je što za pravougaonike ne postoji jedan red, pa nema ni „levo manje, desno veće“. Umesto ključa, u čvoru je okvir.</p>`],
      ["Kuda ide nov", `<p>Za svaki okvir se izračuna za koliko bi se polja povećao da primi novog, i bira se najmanje povećanje. Kad je isto, bira se manji okvir. To je pravilo iz originalnog rada Antonina Guttmana (1984). Odluka je mesna i brza, ali se donosi <b>bez znanja</b> o tome ko će tek stići.</p>`],
      ["Kako se deli", `<p>Zapisi se poređaju po sredini, jednom po x i jednom po y, pa se proba svaki rez koji oba dela ostavlja bar do trećine punim. Uzima se onaj čija se dva okvira najmanje preklapaju, a kad je isto, onaj sa manjom ukupnom površinom. Merila su po ugledu na R*-tree (1990); on uz to neke zapise i vadi iz grupe pa ih dodaje ponovo.</p>`],
      ["Zašto nijedan deo ne sme da bude mali", `<p>Bez donje granice bi najmanje preklapanje često dao rez „jedan sam, svi ostali zajedno“. Grupe od po jednog člana ne odbacuju ništa, a stablo postaje visoko.</p>`],
      ["Više puteva", `<p>U B-tree-ju pitanje za jedan ključ ide jednim putem. Ovde prozor može da dodirne više okvira na istom nivou, pa se silazi u svaki. U najgorem slučaju, kad se svi okviri preklapaju, obiđe se celo stablo. Garancija O(log n) za pitanje zato ne postoji, ni za jedan prozor.</p>`],
      ["Složenost", `<p>Dodavanje je jedan put naniže i po jedna podela na nivou. Test ${code("all_agree_with_the_model")} poredi sva četiri rešenja sa brojanjem polje po polje, uključujući i spisak u kom su svi pravougaonici isti, kad nijedna podela ništa ne razdvaja.</p>`],
    ],
    frames(input) {
      const { rects, window } = input, f = [], t = makeGrown(); let splits = 0;
      const snap = (o) => f.push({ root: shapeOf(t), marks: {}, info: [], ...o }), first = Math.min(MAX, rects.length);
      for (let i = 0; i < first; i++) t.add(rects[i], i);
      snap({ info: [`u stablu: ${first}`, "grupa: 1"], hl: [G.push], say: `${first === rects.length ? "Svi" : "Prvi"} pravougaonici, ${names([...Array(first).keys()])}, stanu u jednu grupu. Oko njih je zajednički okvir, a desno je stablo: gornja traka je čvor, a ispod su njegovi pravougaonici.` });
      for (let i = first; i < rects.length; i++) {
        let choice = null, parts = [], rooted = false; const path = [];
        // Stanje pre podele se ne crta: podela i nov koren su jedan korak na slici.
        t.add(rects[i], i, (what, o) => { if (what === "choose") { path.push(`n${o.at}`); choice = o; } if (what === "in") path.push(`n${o.at}`); if (what === "split") { splits++; parts.push(o); } if (what === "root") rooted = true; });
        const marks = Object.fromEntries(path.map((k) => [k, "active"])); marks[`i${i}`] = "active"; parts.forEach((p) => { marks[`n${p.at}`] = "compare"; marks[`n${p.other}`] = "compare"; });
        const pick = choice ? `Okviri na poslednjem izboru bi porasli za: ${choice.costs.join(", ")}. Bira se ${choice.costs[choice.best]}${choice.costs.filter((c) => c === choice.costs[choice.best]).length > 1 ? ", i to manji od takvih okvira" : ""}.` : "Grupa je samo jedna, pa izbora nema.", p = parts[0];
        snap({ marks, info: [`stiže ${L(i)}, ${span(rects[i])}`, `u stablu: ${i + 1}, podela: ${splits}`], hl: p ? [G.split, G.cut, ...(rooted ? [G.root] : [])] : [G.choose, G.widen], say: `${L(i)}: ${pick} ${p ? `Grupa sada ima ${MAX + 1}, pa se <b>deli</b> po ${"xy"[p.axis]}. ${p.common ? `Okviri dva dela dele ${p.common} ${plural(p.common, "polje", "polja", "polja")}: bolji rez ne postoji.` : "Okviri dva dela se ne preklapaju."}${parts.length > 1 ? " Zbog toga je i čvor iznad prepun, pa se deli i on." : ""}${rooted ? " Koren se podelio, pa iznad nastaje nov, i stablo ima nivo više." : ""}` : "Ima mesta."}` });
      }
      const root = shapeOf(t), { found, checks, marks } = query(root, window, rects, G, (o) => f.push({ root, win: true, ...o }), {});
      f.push({ root, win: true, marks, answer: answerOf(found), info: [short(found), `provera: ${checks}, a pravougaonika ${rects.length}`], hl: ["pub fn touching(&self, window: &Rect) -> Vec<u32> {"], say: `Odgovor: ${names(found)}, posle ${checks} ${plural(checks, "provere", "provere", "provera")}. Grupe su nastale redom dolaska: ${leavesOf(root).map((n) => itemsOf(n).map(L).join("")).join(", ")}. Da su stigli drugačije, bile bi drugačije.` });
      return f;
    },
    draw: (f, input) => treeScene(f, input, "čvorovi i njihovi pravougaonici"),
  };

  // ---------- 4. R-tree odjednom ----------
  const P = { x: "ids.sort_by_key(|&id| (middle(id, 0), id));", strips: "let strips = (groups as f64).sqrt().ceil() as usize;", y: "strip.sort_by_key(|&id| (middle(id, 1), id));", up: "levels.push(below.chunks(max).map(around).collect());", touch: "if !touch(rect, window) {", out: "out.push(self.ids[i]);", down: "self.collect([level - 1, i * self.max], window, out);" };
  const row = (ids, state) => { const step = Math.min(31, 366 / ids.length); return ids.map((id, i) => mark.cell(`ti${id}`, RX + i * step, 200, IW, 26, L(id), { size: 14, state: state(id, i) })); };
  const packed = {
    id: "odjednom", tab: "4. Pakovanje odjednom", name: "R-tree, složen odjednom", file: "packed", title: "Trake po x, u traci red po y, pa seci redom", height: H, best: true,
    time: "O(n) najgore, malo po prozoru", space: "O(n)",
    lead: "Kad su svi poznati, ne pogađa se: poređaju se po x i podele na trake, svaka traka se poređa po y, i seče se na grupe po četiri. Isto se ponavlja nad okvirima, do jednog.",
    pro: "Grupe su pune i zbijene, a stablo su nizovi bez ijednog pokazivača", con: "Nov pravougaonik traži pravljenje iznova, a dugački šire okvire svojih grupa",
    article: [
      ["Ideja", `<p>Postupak se zove <b>Sort-Tile-Recursive</b> (Leutenegger, Lopez i Edgington, 1997). Red samo po x bi dao uske, visoke grupe; svaka bi išla od dna do vrha mape. Zato se po x seče samo na trake, a po y se seče u traci. Traka ima približno koliko i grupa u traci, pa okviri ispadnu približno kvadratni.</p>`],
      ["Koliko traka", `<p>Za n pravougaonika i grupe od po M treba n / M grupa. Da bi bile kvadratne, traka je koren iz toga. Broj se zaokružuje naviše, pa je samo poslednja grupa nepuna.</p>`],
      ["Stablo bez pokazivača", `<p>Okvir na mestu i u nivou iznad obuhvata mesta od i · M do i · M + M ispod. Mesto deteta se računa, kao kod ${page("data_structures/binary_heap", "binary heap-a")}. Zato nivoi mogu da budu obični nizovi, a okviri jedne grupe stoje jedan do drugog, pa se svih M poredi uz čitanje samo nekoliko linija keša.</p>`],
      ["Zašto se ređa po sredini", `<p>Red po levoj ivici bi dugačak pravougaonik stavio uz one koji počinju gde i on, iako mu je veći deo drugde. Sredina je pošteniji predstavnik, a ređanje po zbiru dve ivice daje isti red bez deljenja.</p>`],
      ["Zamka: dugačak u grupi sitnih", `<p>Postupak gleda samo sredinu, a ne i veličinu. Put preko cele mape upadne u grupu sa tri kućice, i okvir te grupe postane dugačak kao put. Svaki prozor uz put tada otvara i kućice. Dovoljan je jedan takav na sto da se to vidi u <a href="#poredjenje">merenju</a>, u rasporedu „putevi“. Šta se radi protiv toga, piše u tabu „Dublje“.</p>`],
      ["Zamka: prazan spisak", `<p>${code("chunks_mut(0)")} puca, a za nula pravougaonika je i broj traka nula. Zato stoji ${code(".max(1)")}. Petlja koja pravi nivoe staje na jednom ili nijednom okviru, pa prazno stablo ima jedan prazan nivo.</p>`],
      ["Složenost", `<p>Pravljenje su dva sortiranja i jedan prolaz po nivou, O(n log n). Za pitanje nema garancije bolje od O(n), kao ni kod jednog R-tree-ja, jer okviri smeju da se preklapaju. Na sitnim pravougaonicima se, međutim, preklapaju malo, pa se silazi u nekoliko grupa.</p>`],
    ],
    frames(input) {
      const { rects, window } = input, n = rects.length, f = [], p = pack(rects), S2 = (i) => (i % 2 ? "compare" : "active");
      const plain = (o) => f.push({ root: null, marks: {}, ...o });
      plain({ order: rects.map((_, i) => i), look: () => "idle", info: [`pravougaonika: ${n}`, `u grupi najviše: ${MAX}`], hl: ["let mut ids: Vec<u32> = (0..rects.len() as u32).collect();"], say: `Svi su poznati pre prvog pitanja, pa red dolaska nije važan. Premeštaju se samo njihovi <b>brojevi</b>, desno.` });
      plain({ order: p.byX, look: () => "seen", info: ["poređani po sredini, po x"], hl: [P.x], say: `Prvo po sredini, sleva nadesno: ${p.byX.map(L).join(", ")}.` });
      const strip = (id) => p.tiles.findIndex((s) => s.includes(id));
      plain({ order: p.byX, look: (id) => S2(strip(id)), info: [`grupa: ${p.groups.length}, traka: ${p.strips}`, `u traci najviše: ${p.strips * MAX}`], hl: [P.strips], say: `Treba ${p.groups.length} ${plural(p.groups.length, "grupa", "grupe", "grupa")}, a koren iz toga, naviše, je ${p.strips}. ${p.tiles.length > 1 ? `Niz se seče na ${p.tiles.length} ${plural(p.tiles.length, "traku", "trake", "traka")}: ${p.tiles.map((s) => s.map(L).join("")).join(" i ")}.` : `Svi staju u jednu traku, jer u nju ide do ${p.strips * MAX}.`}` });
      const group = (id) => p.groups.findIndex((g) => g.includes(id));
      plain({ order: p.order, look: (id) => ["active", "compare", "found"][group(id) % 3], info: ["u traci: odozdo naviše", `grupe: ${p.groups.map((g) => g.map(L).join("")).join(", ")}`], hl: [P.y], say: `Svaka traka se poređa po y, za sebe. Zatim se seče redom, po ${MAX}. Boje su grupe${n % MAX ? `, a u poslednjoj ${plural(n % MAX, "je", "su", "je")} ${n % MAX}` : ""}.` });
      const root = shapeOfPacked(rects, p.groups);
      f.push({ root, hideRoot: root.kids[0].item == null, marks: Object.fromEntries(leavesOf(root).map((x) => [x.key, "active"])), info: [`okvira: ${p.groups.length}`, "ispod njih niz mesta: " + p.order.length], hl: [P.up], say: `Oko svake grupe ide okvir. ${p.groups.length > 1 ? `Kad bi ih bilo više od ${MAX}, isto bi se ponovilo nad njima; ovde je dovoljan još samo koren.` : "Grupa je jedna, pa je njen okvir već koren."} Nijedna adresa se ne čuva: grupa i počinje na mestu ${MAX} · i.` });
      const { found, checks, marks } = query(root, window, rects, P, (o) => f.push({ root, win: true, ...o }), {});
      f.push({ root, win: true, marks, answer: answerOf(found), info: [short(found), `provera: ${checks}, a pravougaonika ${n}`], hl: ["pub fn touching(&self, window: &Rect) -> Vec<u32> {"], say: `Odgovor: ${names(found)}, posle ${checks} ${plural(checks, "provere", "provere", "provera")}. ${checks >= n ? `Na ovako malo pravougaonika to nije manje od ${n}: dobitak dolazi tek kad otpadaju cele grane sa hiljadama njih.` : `Prolaz bi ih imao ${n}, a razlika raste sa svakim novim nivoom.`}` });
      return f;
    },
    draw(f, input) { return treeScene(f.order ? { ...f, extra: row(f.order, f.look) } : f, input, f.order ? "niz brojeva, u trenutnom redu" : "čvorovi i njihovi pravougaonici"); },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["scan", "prolaz"], ["grid", "mreža"], ["grown", "R-tree, jedan po jedan"], ["packed", "R-tree, odjednom"]];
  const compare = {
    nLabel: "broj pravougaonika",
    layouts: [["grozd", "pitanje, sve u gradu"], ["sitni", "pitanje, ravnomerno"], ["putevi", "pitanje, uz dugačke puteve"], ["oblasti", "pitanje, uz velike oblasti"], ["dodavanje", "jedno dodavanje, pa pitanje"]],
    benchNote: "Nanosekunde po pitanju, a u poslednjem rasporedu po paru dodavanje i pitanje. Prozor dodirne u proseku dvadesetak pravougaonika, a pita se tamo gde ih ima. „Sve u gradu“: 99 od 100 je u kvadratu 64 puta užem od mape. „Putevi“: svaki stoti je do 256 puta duži po jednoj osi; „oblasti“: svaki stoti je do 64 puta veći po obe. Mreža ima u proseku dva pravougaonika po ćeliji, a čvor oba stabla 16 zapisa. Stablo složeno odjednom se posle dodavanja pravi iznova. Medijana do 9 krugova od po najmanje 5 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: R-tree, složen odjednom",
    verdict(bench, num) {
      const K = 100000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brže` : mine / other >= 1.15 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const town = at(bench.grozd, K), even = at(bench.sitni, K), road = at(bench.putevi, K), big = at(bench.oblasti, K), add = at(bench.dodavanje, K), make = at(bench.pravljenje, K), mem = at(bench.memorija, K), small = at(bench.sitni, 100);
      const line = (name, x, show = t) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      const saved = town.grown - town.packed, rebuild = make.packed * K;
      return `<p>${num(K)} pravougaonika:</p>
        <table><thead><tr><th></th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${line("pitanje, sve u gradu", town)}${line("pitanje, ravnomerno", even)}${line("pitanje, uz puteve", road)}${line("pitanje, uz oblasti", big)}${line("dodavanje i pitanje", add)}${line("pravljenje, po pravougaoniku", make)}${line("bajtova po pravougaoniku", mem, r)}</tbody></table>
        <p>Kad su pravougaonici poznati unapred, a to je slučaj sa mapom, crtežom i rasporedom na strani, stablo složeno odjednom na zgusnutim podacima je prema mreži ${versus(town.packed, town.grid)}, a prema stablu koje je raslo ${versus(town.packed, town.grown)}. Pravi se ${r(make.grown / make.packed)} puta brže od njega, a memorije troši jedva više od samog niza: ${r(mem.packed)} umesto ${r(mem.scan)} bajtova po pravougaoniku.</p>
        <ul><li><b>Gde gubi, dugački pravougaonici:</b> kad je svaki stoti dugačak put, prema mreži je ${versus(road.packed, road.grid)} (${t(road.packed)} prema ${t(road.grid)}). Put razvuče okvir cele svoje grupe, a u mreži samo zauzme ćelije ispod sebe.</li>
        <li><b>Gde gubi, dodavanje:</b> svako traži pravljenje iznova, ${t(add.packed)} prema ${t(add.grown)} kod stabla koje raste i ${t(add.grid)} kod mreže.</li>
        <li><b>Koliko pitanja opravdava pravljenje:</b> ${saved > 0 ? `na zgusnutim podacima je pitanje kraće za ${t(saved)} nego kod stabla koje raste, pa se pravljenje od ${t(rebuild)} otplati posle oko ${num(Math.round(rebuild / saved / 100) * 100)} pitanja` : "ovde pitanje nije kraće nego kod stabla koje raste"}. Prema prolazu (${t(town.scan)}) dovoljno ih je oko ${num(Math.ceil(rebuild / (town.scan - town.packed)))}.</li>
        <li><b>Malo pravougaonika:</b> na ${num(100)} je pitanje prema prolazu ${versus(small.packed, small.scan)}, ali su to ${t(small.packed)} i ${t(small.scan)}.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Rasporedi „sve u gradu“ i „ravnomerno“ imaju isti broj pravougaonika i približno isto toliko pogodaka. Razlika između njihovih linija za mrežu je cena toga što je ćelija izabrana prema celoj mapi. Kod stabla složenog odjednom te razlike skoro nema, jer grupe prate podatke.</p>
        <p>Raspored „putevi“ pokazuje obrnuto: tamo oba stabla rastu brže od mreže. Okviri dugačkih se preklapaju sa svačijim.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>pravougaonici</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>do nekoliko stotina, ili jedno pitanje</td><td>prolaz kroz sve</td></tr>
        <tr><td>poznati unapred, bilo kako raspoređeni</td><td>R-tree, složen odjednom</td></tr>
        <tr><td>dodaju se dok se pita</td><td>R-tree koji raste, ili mrežu ako su ravnomerni</td></tr>
        <tr><td>slične veličine, ravnomerno po mapi, ili mnogo dugačkih i uskih</td><td>mrežu</td></tr>
        <tr><td>jedna osa: od–do po vremenu</td><td>${page("data_structures/interval_tree", "Interval tree")}</td></tr>
        <tr><td>tačke</td><td>${page("data_structures/quadtree", "Quadtree")} ili ${page("data_structures/kd_tree", "k-d tree")}</td></tr>
        <tr><td>podaci su u bazi</td><td>njen prostorni indeks; SQLite ima modul R*Tree</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>prolaz</th><th>mreža</th><th>raste</th><th>odjednom</th></tr></thead><tbody>
        <tr><td>obriši jedan</td><td>${code("swap_remove")}</td><td>iz svake ćelije ispod njega</td><td>nađi list, pa skupi okvire naviše; ovde nije napisano</td><td>oznaka da je obrisan, do sledećeg pravljenja</td></tr>
        <tr><td>dodaj nekoliko dnevno</td><td>${code("push")}</td><td>${code("add")}</td><td>${code("add")}</td><td>nove drži sa strane i gledaj prolazom, a noću napravi iznova</td></tr>
        <tr><td>koji sadrže tačku</td><td colspan="4">prozor od jednog polja; ništa se ne menja</td></tr>
        <tr><td>najbliži pravougaonik</td><td>jedna petlja</td><td>prstenovi ćelija</td><td colspan="2">red čvorova po rastojanju do okvira, u ${page("data_structures/binary_heap", "gomili")}</td></tr>
        <tr><td>učitaj sa diska</td><td>niz</td><td>niz po ćeliji</td><td>čvorovi sa brojevima</td><td>nizovi se čitaju kakvi jesu</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema prostornu strukturu. Paket ${code("rstar")} je R*-tree i ima oba načina: ${code("RTree::bulk_load")} odjednom, i ${code("insert")} po jedan; njegova dokumentacija preporučuje prvi kad su podaci poznati, jer je mnogo brži od ubacivanja po jedan. Nije meren ovde. SQLite uz tabelu ${code("rtree")} čuva granice kao 32-bitne brojeve sa pokretnim zarezom, pa ih po potrebi malo proširi; tačna provera kandidata ostaje na programu.</p>
        <p><a href="https://docs.rs/rstar/latest/rstar/struct.RTree.html">rstar::RTree</a>, <a href="https://www.sqlite.org/rtree.html">The SQLite R*Tree Module</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Red po Hilbertovoj krivoj.</b> Sredine se poređaju po jednoj krivoj koja obilazi mapu, pa se seče redom. Isto pakovanje, drugi redosled; nije mereno ovde.</li>
        <li><b>Ponovno ubacivanje.</b> R*-tree iz prepune grupe izvadi nekoliko najudaljenijih i doda ih od početka. Popravlja grupe nastale ranim dolaskom, a dodavanje je skuplje.</li>
        <li><b>Quadtree za pravougaonike.</b> Svaki stoji u najmanjem kvadratu u koji ceo staje. Bez kopija, ali i sitan pravougaonik preko sredine mape ostaje u korenu, i gleda ga svako pitanje.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const EIGHT = [[[1, 1], [2, 3]], [[12, 12], [14, 13]], [[2, 5], [4, 6]], [[11, 10], [12, 10]], [[4, 2], [5, 3]], [[13, 9], [14, 10]], [[1, 7], [2, 8]], [[10, 13], [11, 14]]];
  const WIN8 = [[4, 4], [6, 7]], GOOD = [[0, 2, 4, 6], [1, 3, 5, 7]], POOR = [[0, 1, 2, 3], [4, 5, 6, 7]];
  const boxesOf = (list, groups) => groups.map((g) => around(g.map((i) => list[i])));
  const quality = {
    label: "istih osam pravougaonika i isti prozor, dve podele", height: H,
    frames: () => [
      { groups: POOR, say: "Grupe po redu dolaska: a, b, c, d i e, f, g, h. Pravougaonici su stizali čas sa jednog, čas sa drugog kraja, pa svaka grupa ima članove na oba, i okviri pokrivaju skoro istu, veliku površinu." },
      { groups: POOR, win: true, say: "Prozor dodiruje oba okvira, pa se proverava svih osam. Stablo postoji, a ne štedi ništa. Odgovor je i dalje tačan: <b>loša podela kvari samo brzinu</b>, i zato se teško primeti." },
      { groups: GOOD, say: "Isti pravougaonici, grupisani po blizini. Okviri su mali i ne preklapaju se." },
      { groups: GOOD, win: true, say: "Prozor dodiruje samo jedan okvir, i druga četiri otpadaju. Pakovanje do ovakvih grupa dolazi redom, a dodavanje jednog po jednog samo ako ima sreće sa redosledom." },
    ],
    draw(f) { const b = boxesOf(EIGHT, f.groups), open = b.map((x) => !f.win || touch(x, WIN8)), read = f.groups.filter((_, i) => open[i]).flat(); return [...plane(), ...shapes(EIGHT, (i) => (!f.win ? (f.groups[0].includes(i) ? "active" : "compare") : !read.includes(i) ? "dim" : touch(EIGHT[i], WIN8) ? "found" : "seen")), ...b.flatMap((x, i) => outline(`b${i}`, x, !f.win ? (i ? "compare" : "active") : open[i] ? "active" : "ghost", 3)), ...(f.win ? outline("w", WIN8, "found") : []), ...info([f.groups === POOR ? "grupe po redu dolaska" : "grupe po blizini", `zajedničkih polja okvira: ${shared(b[0], b[1])}`, ...(f.win ? [`provera pravougaonika: ${read.length} od 8`] : [])], 150)]; },
  };
  const FIVE = [[[1, 2], [3, 4]], [[2, 11], [4, 13]], [[6, 3], [8, 5]], [[7, 10], [9, 12]], [[12, 4], [13, 6]]];
  const cutsOf = () => [0, 1].flatMap((axis) => { const ids = FIVE.map((_, i) => i).sort((a, b) => mid(FIVE[a], axis) - mid(FIVE[b], axis) || a - b); return [2, 3].map((cut) => { const g = [ids.slice(0, cut), ids.slice(cut)], b = boxesOf(FIVE, g); return { axis, g, b, common: shared(b[0], b[1]), sum: areaOf(b[0]) + areaOf(b[1]) }; }); });
  const splitting = {
    label: "pet pravougaonika, a u grupu staju četiri", height: H,
    frames() {
      const cuts = cutsOf(), best = cuts.reduce((b, c) => (c.common < b.common || (c.common === b.common && c.sum < b.sum) ? c : b));
      const cost = (c) => `zajedničkih polja: ${c.common}, ukupna površina: ${c.sum}`;
      return [...cuts.map((c, i) => ({ c, say: `Red po ${"xy"[c.axis]}, rez posle ${c.g[0].length}: ${c.g.map((g) => g.map(L).join("")).join(" i ")}. ${cost(c)[0].toUpperCase()}${cost(c).slice(1)}.${i === 0 ? " Zajednička polja su ona u kojima bi prozor otvarao obe grupe." : ""}` })), { c: best, end: true, say: `Izabran je rez ${best.g.map((g) => g.map(L).join("")).join(" i ")}, po ${"xy"[best.axis]}. Proba se samo ${cuts.length}, a ne svih mogućih podela na dva dela: red po jednoj osi već stavlja bliske jedne do drugih.` }];
    },
    draw: (f) => [...plane(), ...shapes(FIVE, (i) => (f.c.g[0].includes(i) ? "active" : "compare")), ...f.c.b.flatMap((x, i) => outline(`b${i}`, x, f.end ? "found" : i ? "compare" : "active", 3)), ...info([`po ${"xy"[f.c.axis]}: ${f.c.g.map((g) => g.map(L).join("")).join(" i ")}`, `zajedničkih polja: ${f.c.common}`, `ukupna površina: ${f.c.sum}`, ...(f.end ? ["izabrano"] : [])], 150)],
  };
  const ROAD = [[0, 0], [15, 15]], PIECES = [0, 1, 2, 3].map((i) => [[i * 4, i * 4], [i * 4 + 3, i * 4 + 3]]), WINR = [[1, 10], [4, 13]];
  const roadFields = [...Array(16).keys()].map((i) => mark.cell(`p${i}`, X0 + i * U, Y0 + S - (i + 1) * U, U, U, "", { over: true, state: "seen" }));
  const road = {
    label: "kos put od ugla do ugla, i prozor daleko od njega", height: H,
    frames: () => [
      { boxes: [], say: "Put ide koso preko mape i zauzima 16 polja od 256. Prozor je gore levo, i put ga ne dodiruje." },
      { boxes: [ROAD], hit: true, say: "Okvir puta je <b>cela mapa</b>. Svaki prozor ga dodiruje, pa je put kandidat za svako pitanje, a i okvir grupe u kojoj je postaje cela mapa." },
      { boxes: PIECES, say: "Isti put isečen na četiri dela. Četiri mala okvira zajedno pokrivaju četvrtinu mape, i prozor ne dodiruje nijedan. Cena su četiri zapisa umesto jednog, i isti broj puta može da se javi više puta, pa ga treba propustiti jednom." },
    ],
    draw: (f) => [...plane(), ...roadFields, ...f.boxes.flatMap((x, i) => outline(`b${i}`, x, f.hit ? "compare" : "active", f.hit ? 3 : 0)), ...outline("w", WINR, "found"), ...info([f.boxes.length ? `okvira: ${f.boxes.length}` : "samo put i prozor", f.boxes.length ? `pokrivenih polja: ${f.boxes.reduce((s, b) => s + areaOf(b), 0)} od 256` : "polja pod putem: 16 od 256", ...(f.boxes.length ? [f.hit ? "prozor dodiruje okvir" : "prozor ne dodiruje nijedan"] : [])], 150)],
  };
  const deep = {
    title: "R-tree: koliko vrede grupe",
    figures: { "Kvalitet grupa": quality, "Kako se bira rez": splitting, "Dugačko i koso": road },
    article: [
      ["Čemu služi", `<p>Za oblike koji imaju veličinu, a pita se šta je u nekom delu: zgrade i parcele na karti, prozori i dugmad pod mišem, natpisi na karti koji ne smeju da se preklope, sudari predmeta u igri, delovi štampane ploče preblizu jedan drugom. Svuda se prvo traže kandidati po okviru, pa se tek oni računaju tačno.</p>`],
      ["Kvalitet grupa", `<p>Za razliku od uravnoteženog stabla pretrage, visina ovde nije mera. Oba stabla sa slike imaju dva nivoa i pune grupe. Mera je koliko se okviri <b>preklapaju</b> i koliko praznog prostora pokrivaju. To se iz odgovora ne vidi, pa ako R-tree radi sporije nego što treba, prvo izbroj koliko čvorova prosečno pitanje otvori.</p>`],
      ["Kako se bira rez", `<p>Podela M + 1 zapisa na dva dela ima reda 2<sup>M</sup> mogućnosti, previše za svaku prepunu grupu. Red po jednoj osi ih svede na nekoliko, i među njima se uzme najbolja. Kad svi rezovi imaju nula zajedničkih polja, presuđuje manja ukupna površina: manji okvir ređe smeta i budućim prozorima.</p>`],
      ["Dugačko i koso", `<p>Okvir pretpostavlja da oblik ispunjava svoj pravougaonik. Kos put, reka i granica države to ne čine. Zato se dugačke linije seku na kraće delove pre upisa. Ista mera pomaže i protiv rasporeda „putevi“ iz merenja, ali sečenje samo po sebi nije mereno ovde.</p>`],
      ["Analogija", `<p>Sadržaj atlasa: države su po stranama, a uz svaku stranu piše od kog do kog stepena ide. Traži se mesto, otvaraju se samo strane čiji opseg ga obuhvata, i nekad su to dve, jer se strane na ivicama preklapaju. Atlas u kom su države razvrstane po abecedi imao bi iste strane, i svaka bi pokrivala pola sveta.</p>`],
      ["Kako se implementira", `<ol><li>Napiši ${code("touch")} i prolaz kroz sve. To je i test za sve ostalo.</li><li>Ako su podaci poznati, složi ih odjednom: dva sortiranja i nivoi okvira. Tu nema nijednog teškog dela.</li><li>Ako moraju da se dodaju, kreni od B-tree-ja: silazak, podela, nov koren. Zameni samo „kuda“ i „gde se seče“.</li><li>Posle dodavanja osveži okvire na <b>celom</b> putu. Okvir koji je ostao premali znači izgubljen odgovor.</li><li>Testiraj i kad su svi isti, i kad su tačke, i kad jedan pokriva sve.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> nema veličine ćelije i nema granica mape; radi za bilo koje koordinate.</li><li><b>Za:</b> svaki pravougaonik je zapisan jednom.</li><li><b>Protiv:</b> nema garancije za pitanje; jedan nepovoljan raspored preklopi sve okvire.</li><li><b>Protiv:</b> stablo koje raste pamti istoriju: rana loša podela ostaje i kad stigne deset puta više podataka.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/quadtree", "Quadtree")}</b>: deli mapu umesto predmeta; bolji kad se tačke stalno pomeraju.</li><li><b>${page("data_structures/kd_tree", "K-d tree")}</b>: isto pakovanje odjednom, ali za tačke, pa se delovi nikad ne preklapaju.</li><li><b>${page("data_structures/interval_tree", "Interval tree")}</b>: isto pitanje „ko se preklapa“, na jednoj osi, sa garancijom za ravnotežu.</li><li><b>${page("data_structures/b_tree", "B-tree")}</b>: isti rast odozdo naviše.</li><li>Pojmovi: ${concept("sortiranje", "sortiranje")}, ${concept("odsecanje", "odsecanje")}, ${concept("podeli-pa-vladaj", "podeli pa vladaj")}.</li></ul>`],
    ],
  };

  LC.start({
    title: "R-tree", group: "Range queries", home: "data_structures/index.html", strict: true, date: "2026-12-30",
    summary: "Koji pravougaonici dodiruju prozor: bliski su u grupama sa zajedničkim okvirom, pa grupa čiji okvir prozor ne dodiruje otpada cela.",
    input: {
      fields: [{ id: "rects", label: "pravougaonici, slova redom, bez i", size: 74 }, { id: "window", label: "prozor", size: 11 }],
      presets: [
        { label: "Zgrade i jedan dugačak put", values: { rects: "1,1..3,2 1,12..3,15 13,12..15,14 2,4..4,6 9,1..10,4 11,5..14,7 12,9..13,11 4,11..6,13 0,8..15,9 5,2..6,3", window: "7,7..11,10" } },
        { label: "Jedna oblast preko svega", values: { rects: "0,0..14,14 2,2..3,3 6,1..7,2 12,3..13,4 3,11..4,12 10,10..11,12 7,7..8,8", window: "5,5..9,9" } },
        { label: "Dolaze čas levo, čas desno", values: { rects: "1,1..2,3 12,12..14,13 2,5..4,6 11,10..12,10 4,2..5,3 13,9..14,10 1,7..2,8 10,13..11,14", window: "4,4..6,7" } },
        { label: "Okvir dodiruje, a niko unutra", values: { rects: "0,0..2,2 0,12..2,15 6,0..7,2 6,13..7,15 12,1..14,3 11,11..13,13 14,6..15,8", window: "3,5..5,9" } },
        { label: "Samo četiri: jedna grupa", values: { rects: "1,1..5,5 4,4..9,9 8,8..12,12 11,11..15,15", window: "5,5..8,8" } },
      ],
      parse(v) {
        const one = (s) => {
          const m = /^(\d{1,2}),(\d{1,2})\.\.(\d{1,2}),(\d{1,2})$/.exec(s), n = m?.slice(1).map(Number);
          if (!m || n.some((x) => x >= SIDE)) throw new Error(`„${s}“ nije pravougaonik. Piše se 1,1..3,2, a brojevi su od 0 do ${SIDE - 1}.`);
          if (n[0] > n[2] || n[1] > n[3]) throw new Error(`„${s}“: prvo donji levi ugao, pa gornji desni.`);
          return [[n[0], n[1]], [n[2], n[3]]];
        };
        const rects = v.rects.trim().split(/\s+/).filter(Boolean).map(one);
        if (rects.length < 2 || rects.length > MOST) throw new Error(`Za prikaz treba od 2 do ${MOST} pravougaonika.`);
        if (!seats(rects)) throw new Error("Pravougaonici su previše jedan preko drugog; nema polja u kom bi svako slovo stajalo samo.");
        return { rects, window: one(v.window.trim()) };
      },
      random(rnd) {
        const d = (n) => Math.floor(rnd() * n), one = (most) => { const low = [d(16), d(16)]; return [low, low.map((x) => Math.min(15, x + d(most)))]; }, n = 2 + d(MOST - 1), most = [2, 4, 8][d(3)];
        for (;;) { const rects = Array.from({ length: n }, () => (rnd() < 0.1 ? one(16) : one(most))); if (seats(rects)) return { rects, window: one(8) }; }
      },
      /** Nezavisno od scena: deli li bar jedno polje, brojano polje po polje. */
      valid({ rects, window }, ans) {
        const fields = ([[x0, y0], [x1, y1]]) => { const out = new Set(); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) out.add(x * 16 + y); return out; }, w = fields(window);
        const hit = rects.flatMap((r, i) => ([...fields(r)].some((p) => w.has(p)) ? [LETTERS[i]] : []));
        return ans === `prozor dodiruje: ${hit.join(", ") || "nijedan"}`;
      },
    },
    scenes: [task, scan, grid, grown, packed], compare, deep,
  });
})();
