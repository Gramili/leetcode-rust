// Quadtree: predmeti koji se pomeraju po mapi; kvadrat se deli na četiri tek kad se prepuni. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const BITS = 4, SIDE = 1 << BITS, CELL = 4, CAP = 2, MOST = 9, LETTERS = "abcdefghi";
  const code = (s) => `<code>${LC.esc(String(s))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const things = (n) => `${n} ${plural(n, "predmet", "predmeta", "predmeta")}`;
  const squares = (n) => `${n} ${plural(n, "kvadrat", "kvadrata", "kvadrata")}`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });

  // ---------- račun ----------
  // Operacija je { id, to: [x, y] } ili { id, del: true }. Predmet je slovo.
  const name = (p) => `${p[0]},${p[1]}`;
  const inside = (p, { low, high }) => low[0] <= p[0] && p[0] <= high[0] && low[1] <= p[1] && p[1] <= high[1];
  const letters = (list) => ([...list].sort().join(", ") || "nema nikog");
  const answerOf = (list) => `u pravougaoniku: ${letters(list)}`;
  function finalPlaces(ops) { const at = new Map(); for (const o of ops) if (o.del) at.delete(o.id); else at.set(o.id, o.to); return at; }
  const hits = (at, rect) => [...at].filter(([, p]) => inside(p, rect)).map(([id]) => id);
  const touches = (n, { low, high }) => n.x <= high[0] && low[0] <= n.x + n.side - 1 && n.y <= high[1] && low[1] <= n.y + n.side - 1;
  const covered = (n, { low, high }) => low[0] <= n.x && n.x + n.side - 1 <= high[0] && low[1] <= n.y && n.y + n.side - 1 <= high[1];
  const isNew = (ops, i) => !ops[i].del && !finalPlaces(ops.slice(0, i)).has(ops[i].id);

  // ---------- quadtree, istim postupkom kao u Rustu ----------
  const quarter = (p, half) => (p[0] & half ? 1 : 0) + (p[1] & half ? 2 : 0);
  const leafNode = (x, y, side, items = []) => ({ id: `${x}_${y}_${side}`, x, y, side, items, kids: null });
  const copy = (n) => ({ ...n, items: n.items && [...n.items], kids: n.kids && n.kids.map(copy) });
  const nodesOf = (n) => (n.kids ? [n, ...n.kids.flatMap(nodesOf)] : [n]);
  const leavesOf = (n) => nodesOf(n).filter((x) => !x.kids);
  const itemsOf = (n) => leavesOf(n).flatMap((x) => x.items);
  function makeTree(side = SIDE, cap = CAP) {
    const t = { root: leafNode(0, 0, side), at: new Map() };
    const leaf = (p) => { let n = t.root; while (n.kids) n = n.kids[quarter(p, n.side / 2)]; return n; };
    function insert(id, p, see) {
      let n = leaf(p); n.items.push(id); t.at.set(id, p); see("in", n);
      while (n.items.length > cap && n.side > 1) {
        const h = n.side / 2, old = n.items;
        n.kids = [0, 1, 2, 3].map((k) => leafNode(n.x + (k & 1) * h, n.y + (k >> 1) * h, h, old.filter((i) => quarter(t.at.get(i), h) === k)));
        n.items = null; see("split", n); n = n.kids[quarter(p, h)];
      }
    }
    function take(id, p, see) {
      const path = [t.root]; while (path.at(-1).kids) path.push(path.at(-1).kids[quarter(p, path.at(-1).side / 2)]);
      const last = path.pop(); last.items = last.items.filter((i) => i !== id); see("out", last);
      for (const n of path.reverse()) {
        if (n.kids.some((k) => k.kids)) return;
        const total = n.kids.flatMap((k) => k.items);
        if (total.length * 2 > cap) return;
        n.items = total; n.kids = null; see("merge", n);
      }
    }
    t.run = (o, see = () => {}) => {
      const old = t.at.get(o.id);
      if (o.del) { t.at.delete(o.id); take(o.id, old, see); return; }
      if (old) {
        const n = leaf(old);
        if (n === leaf(o.to)) { t.at.set(o.id, o.to); see("same", n); return; }
        take(o.id, old, see);
      }
      insert(o.id, o.to, see);
    };
    return t;
  }
  const treeAfter = (ops) => { const t = makeTree(); ops.forEach((o) => t.run(o)); return t; };

  // ---------- crtanje mape ----------
  const U = 20, X0 = 36, Y0 = 20, S = SIDE * U, RX = 384, H = 372;
  const area = (key, x, y, w, h, state) => mark.cell(key, X0 + x * U, Y0 + S - (y + h) * U, w * U, h * U, "", { over: true, state });
  const ticks = () => [0, 4, 8, 12, 15].flatMap((i) => [label(`tx${i}`, X0 + (i + 0.5) * U, Y0 + S + 18, String(i), { size: 12, anchor: "middle" }), label(`ty${i}`, 18, Y0 + S - i * U - 6, String(i), { size: 12, anchor: "middle" })]);
  /** Predmeti na istom mestu dele jedan krug, sa svim slovima. */
  function dots(at, look = () => "idle") {
    const spots = new Map(), rank = ["dim", "idle", "seen", "active", "compare", "found"];
    for (const [id, p] of at) spots.set(name(p), [...(spots.get(name(p)) ?? []), id]);
    return [...spots.values()].map((ids) => { const p = at.get(ids[0]), t = ids.join(""), state = ids.map((i) => look(i)).sort((a, b) => rank.indexOf(b) - rank.indexOf(a))[0]; return mark.cell(`d${ids[0]}`, X0 + p[0] * U, Y0 + S - (p[1] + 1) * U, U, U, t, { round: true, over: true, size: t.length > 2 ? 10 : 12, state }); });
  }
  const frameOf = ({ low, high }, state = "active") => { const [x0, x1, y0, y1] = [X0 + low[0] * U, X0 + (high[0] + 1) * U, Y0 + S - (high[1] + 1) * U, Y0 + S - low[1] * U]; return [mark.link("r0", x0, y0, x1, y0, { state }), mark.link("r1", x1, y0, x1, y1, { state }), mark.link("r2", x1, y1, x0, y1, { state }), mark.link("r3", x0, y1, x0, y0, { state })]; };
  const plane = () => [...ticks(), mark.cell("plane", X0, Y0, S, S, "", { over: true })];
  const info = (list, y = 300) => list.map((t, i) => (i ? label : strong)(`info${i}`, RX, y + i * 22, t));
  const gridCells = (look = () => "idle", side = CELL) => { const n = SIDE / side, out = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push(area(`g${side}_${r * n + c}`, c * side, r * side, side, side, look(r * n + c))); return out; };
  const cellOf = (p) => Math.floor(p[1] / CELL) * (SIDE / CELL) + Math.floor(p[0] / CELL);
  const opText = (o, old) => (o.del ? `${o.id} odlazi sa mape` : old ? `${o.id} ide sa ${name(old)} na ${name(o.to)}` : `${o.id} dolazi na ${name(o.to)}`);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gužva je na jednom mestu, a mapa je velika", height: H,
    lead: "Vozila se dodaju i pomeraju po mapi, a ekran stalno pita ko je u njegovom pravougaoniku. Slika pokazuje zašto nijedna jedinstvena veličina ćelije nije dobra, i šta se menja kad se deli samo tamo gde je gužva.",
    article: [
      ["Šta se traži", `
        <p>Tri operacije: ${code("put(id, mesto)")} dodaje predmet <b>ili mu menja mesto</b>, ${code("remove(id)")} ga sklanja, a ${code("within(low, high)")} vraća brojeve svih u pravougaoniku, sa ivicama. Tako rade praćenje vozila, igra sa mnogo likova i uređivač crteža.</p>
        <p>U polju za unos ${code("a:3,5")} stavlja predmet a na mesto x = 3, y = 5. Isto slovo drugi put znači pomeranje, a ${code("-a")} odlazak. Mapa je 16 × 16 polja, i koordinate su celi brojevi.</p>`],
      ["Šta je drugačije nego kod k-d stabla", `
        <p>${page("data_structures/kd_tree", "K-d tree")} rešava isto pitanje za tačke koje <b>miruju</b>: deli ih po medijani, a medijana zavisi od svih. Kad se jedna tačka pomeri, granice više ne valjaju, pa se stablo pravi iznova. Ovde se menja jedno mesto, a pita odmah posle toga.</p>`],
      ["Ključno zapažanje", `
        <p>Granice mogu da budu <b>poznate unapred</b>: uvek tačno na polovini kvadrata, bez obzira na to gde su predmeti. Od predmeta zavisi samo <b>da li</b> se kvadrat deli. Zato pomeranje jednog predmeta može da promeni samo kvadrat iz kog je otišao i kvadrat u koji je došao. Ostatak mape to ne primećuje.</p>`],
      ["Šta se dobija kod pitanja", `
        <p>Kvadrat koji pravougaonik ne dodiruje otpada sa svim što je u njemu, posle jednog poređenja. Kvadrat koji je ceo unutra uzima se takođe bez pregleda: svi iz njega su odgovor. Pojedinačno se proveravaju samo predmeti u kvadratima koje ivica preseca.</p>`],
    ],
    frames({ ops, rect }) {
      const t = treeAfter(ops), at = t.at, n = at.size, inn = hits(at, rect), f = [], leaves = leavesOf(t.root);
      const crowd = [...Array(16)].map((_, c) => [...at.values()].filter((p) => cellOf(p) === c).length), most = Math.max(...crowd), full = crowd.indexOf(most);
      const touched = [...Array(16)].map((_, c) => c).filter((c) => touches({ x: (c % 4) * 4, y: (c >> 2) * 4, side: 4 }, rect)), read = [...at.values()].filter((p) => touched.includes(cellOf(p))).length;
      const small = Math.min(...leaves.map((l) => l.side)), big = Math.max(...leaves.map((l) => l.side));
      f.push({ look: () => "idle", info: [`predmeta: ${n}`, "pitanje: ko je u pravougaoniku"], say: `Mapa 16 × 16 i ${things(n)} na njoj. Oivičen je pravougaonik od ${name(rect.low)} do ${name(rect.high)}: to je deo koji ekran trenutno prikazuje.` });
      f.push({ look: () => "compare", info: [`proverenih mesta: ${n}`, `od njih u pravougaoniku: ${inn.length}`], say: `Bez ikakve pripreme se proverava svaki. Ovde je to ${n}, a na mapi sa milion vozila milion provera <b>za svako pomeranje ekrana</b>.` });
      f.push({ grid: CELL, cells: touched, look: (id) => (touched.includes(cellOf(at.get(id))) ? "compare" : "dim"), info: [`ćelija koje dodiruje: ${touched.length} od 16`, `u njima predmeta: ${read}`, `u najpunijoj ćeliji: ${most}`], say: `Mreža ćelija 4 × 4 pomaže: gledaju se samo ćelije koje pravougaonik dodiruje, i u njima ${read}. Ali najpunija ćelija ima ${most} od ${n}${most * 2 > n && n > 2 ? ". Ko pita bilo šta u njoj, pregleda pola mape" : ""}. Na pravoj mapi je to centar grada.` });
      f.push({ grid: 1, look: () => "idle", info: ["ćelija: 256", `najviše zauzetih: ${new Set([...at.values()].map(name)).size}`], say: `Da se ćelije usitne? Sada je gužva razdvojena koliko može, ali ćelija ima <b>256 za ${things(n)}</b>. Prazne zauzimaju memoriju, a širok pravougaonik mora da ih obiđe sve. Ćelija dobra za grad je loša za polje oko njega.` });
      f.push({ tree: true, look: () => "idle", info: [`kvadrata: ${leaves.length}`, big === small ? `svi sa stranicom ${big}` : `najveći ${big} × ${big}, najmanji ${small} × ${small}`, `granica: ${CAP} po kvadratu`], say: leaves.length === 1 ? `Treća mogućnost: deli samo tamo gde je gužva, na primer kad je u kvadratu više od ${CAP}. Ovde gužve nema, pa je <b>cela mapa jedan kvadrat</b>.` : `Treća mogućnost: svaki kvadrat sa više od ${CAP} predmeta podeli na četiri, i samo njega. Dovoljno je <b>${squares(leaves.length)}</b>: veliki tamo gde je prazno, mali u gužvi.` });
      const cut = leaves.filter((l) => touches(l, rect)), looked = cut.filter((l) => !covered(l, rect)).flatMap((l) => l.items).length, skipped = leaves.length - cut.length;
      f.push({ tree: true, cut: cut.map((l) => l.id), look: (id) => (inn.includes(id) ? "found" : "idle"), answer: answerOf(inn), info: [answerOf(inn), `pojedinačno proverenih: ${looked} od ${n}`, `preskočenih kvadrata: ${skipped} od ${leaves.length}`], say: `Za isti pravougaonik se pojedinačno ${plural(looked, "proverava", "proveravaju", "proverava")} ${things(looked)}. Granice su uvek na polovini, pa ih pomeranje predmeta nikad ne pomera: menja se samo <b>da li</b> je neki kvadrat podeljen. Kako se to održava dok se sve kreće, pokazuje treće rešenje.` });
      return f;
    },
    draw(f, { ops, rect }) {
      const t = treeAfter(ops);
      return [...plane(), ...(f.grid ? gridCells((c) => (f.cells?.includes(c) ? "seen" : "idle"), f.grid) : []), ...(f.tree ? leavesOf(t.root).map((l) => area(`q${l.id}`, l.x, l.y, l.side, l.side, f.cut?.includes(l.id) ? "seen" : "idle")) : []), ...frameOf(rect), ...dots(t.at, f.look), ...info(f.info, 150)];
    },
  };

  // ---------- 1. prolaz ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz kroz sve", name: "Prolaz kroz sve", file: "scan", title: "Pomeranje je jedan upis, a pitanje gleda svakoga", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Niz u kom na mestu id stoji gde je taj predmet. Pomeranje je jedan upis, a pitanje je petlja kroz ceo niz.",
    pro: "Najjeftinije moguće pomeranje, i ništa što može da se pokvari", con: "Pitanje raste sa brojem predmeta na celoj mapi, a ne sa onim što je na ekranu",
    article: [
      ["Ideja", `<p>Predmeti imaju male brojeve, pa je dovoljan niz: ${code("at[id]")} je mesto, a ${code("None")} znači da predmeta nema. Oslobođeno mesto ostaje u nizu, i pitanje ga i dalje pogleda. Odakle mali brojevi kad se predmeti stalno smenjuju, piše na stranici ${page("data_structures/slab_generations", "Slab with generations")}.</p>`],
      ["Kad je dovoljno", `<p>Do nekoliko stotina predmeta, ili kad se svi pomere između dva pitanja. Provera je par poređenja nad susednim podacima, pa na malo predmeta ovo nije spora metoda nego početna. Druga dva rešenja takođe drže ovaj niz, jer pri pomeranju moraju da znaju <b>odakle</b> predmet odlazi.</p>`],
      ["Gde pukne", `<p>Kad je pitanja mnogo. Sto igrača i deset hiljada predmeta je milion provera za svaku sliku, i to bez obzira na to što svaki igrač vidi dvadesetak.</p>`],
      ["Detalji u Rustu", `<p>${code("place.is_some_and(...)")} spaja dva pitanja, ima li ga i da li je unutra, bez ugnežđenog ${code("if let")}. ${code("(0..).zip(&self.at)")} daje broj kao ${code("u32")}, dok bi ${code("enumerate")} dao ${code("usize")} koji treba pretvarati.</p>`],
    ],
    frames({ ops, rect }) {
      const f = [], at = new Map(), order = [...new Set(ops.map((o) => o.id))].sort();
      const snap = (o) => f.push({ at: new Map(at), order, found: [], seen: [], now: null, ...o });
      let i = 0; while (i < ops.length && isNew(ops, i)) { at.set(ops[i].id, ops[i].to); i++; }
      snap({ info: [`upisa: ${i}`], hl: ["self.at[slot] = Some(point);"], say: `${plural(i, "Dolazi", "Dolaze", "Dolazi")} ${things(i)}. Za svaki je upisano samo gde je, na njegovom mestu u nizu.` });
      for (; i < ops.length; i++) {
        const o = ops[i], old = at.get(o.id); if (o.del) at.delete(o.id); else at.set(o.id, o.to);
        snap({ now: o.id, info: [`upisa: ${i + 1}`, opText(o, old)], hl: [o.del ? "*place = None;" : "self.at[slot] = Some(point);"], say: `${opText(o, old)}. ${o.del ? "Mesto u nizu ostaje, prazno." : "Jedan upis, i gotovo: niko drugi se ne pomera i ništa se ne proverava."}` });
      }
      const found = [], seen = [];
      order.forEach((id) => {
        const p = at.get(id), hit = p && inside(p, rect); if (hit) found.push(id); seen.push(id);
        snap({ ask: true, now: id, found: [...found], seen: [...seen], info: [`pogledano: ${seen.length} od ${order.length}`, `nađeno: ${letters(found)}`], hl: hit ? ["out.push(id);"] : ["if place.is_some_and(|p| inside(p, low, high)) {"], say: p ? `${id} je na ${name(p)}: ${hit ? "<b>unutra</b>." : "spolja."}${seen.length === 1 ? " Pitanje kreće od početka niza, a ne od mesta na mapi, jer niz o mapi ne zna ništa." : ""}` : `Na mestu ${id} nema predmeta, ali je i ono pogledano.` });
      });
      snap({ ask: true, found, seen, answer: answerOf(found), info: [answerOf(found), `pogledano: ${order.length} od ${order.length}`], hl: ["pub fn within(&self, low: Point, high: Point) -> Vec<u32> {"], say: `Odgovor: ${letters(found)}. Pogledana su sva mesta u nizu, njih ${order.length}, i sledeće pitanje će opet pogledati sva.` });
      return f;
    },
    draw(f, { rect }) {
      const look = (id) => (f.found.includes(id) ? "found" : f.now === id ? "active" : f.seen.includes(id) ? "seen" : "idle");
      return [...plane(), ...(f.ask ? frameOf(rect) : []), ...dots(f.at, look), label("t", RX, 34, "niz at: mesto svakog predmeta"),
        ...f.order.map((id, i) => mark.cell(`l${id}`, RX + (i % 3) * 122, 50 + Math.floor(i / 3) * 40, 112, 30, f.at.has(id) ? `${id}  ${name(f.at.get(id))}` : `${id}  –`, { size: 14, state: f.at.has(id) ? look(id) : f.now === id ? "active" : "ghost" })), ...info(f.info, 210)];
    },
  };

  // ---------- 2. mreža ----------
  const grid = {
    id: "mreza", tab: "2. Mreža ćelija", name: "Mreža ćelija", file: "grid", title: "Svaka ćelija ima svoj spisak, a predmet se seli", height: H,
    time: "O(n) najgore", space: "O(n + ćelije)",
    lead: "Mapa je podeljena na jednake ćelije, i svaka drži spisak svojih predmeta. Mali pokret najčešće ostane u istoj ćeliji, a pitanje gleda samo ćelije koje pravougaonik dodiruje.",
    pro: "Kad su predmeti ravnomerni, pitanje je najbrže od svih, a mali pokret menja jedan zapis", con: "Jedna veličina ćelije za celu mapu: gužva sve stavi u jednu, a sitna podela troši memoriju na prazno",
    article: [
      ["Ideja", `<p>Broj ćelije se dobija pomeranjem bita, jer je stranica stepen dvojke: ${code("x >> shift")} je kolona. Za razliku od mreže na stranici <a href="../kd_tree/index.html#mreza">K-d tree</a>, koja sve tačke složi u jedan niz i posle toga se ne menja, ovde svaka ćelija ima svoj ${code("Vec")}, pa predmet može da pređe iz jedne u drugu.</p>`],
      ["Pomeranje", `<p>Iz niza ${code("at")} se sazna stara ćelija. Ako je nova ista, menja se samo mesto u spisku. Ako nije, predmet se izbaci iz jednog spiska i doda u drugi. Izbacivanje traži predmet po spisku ćelije, pa je i <b>pomeranje</b> skupo u punoj ćeliji, a ne samo pitanje.</p>`],
      ["Kolika ćelija", `<p>Dobra mera je veličina pitanja: ako ekran uvek pokriva isto toliko mape, ćelija te veličine znači da se gledaju najviše četiri. To rešava i gužvu, jer se u pregledanim ćelijama nađe tek nekoliko puta više predmeta nego u odgovoru. Problem nastaje kad su pitanja razne veličine, ili kad je pitanje toliko sitno prema mapi da takvih ćelija ima previše.</p>`],
      ["Gde pukne", `<p>Prosek od dva predmeta po ćeliji ne kaže ništa o najpunijoj. Kad je 99 od 100 predmeta u jednom gradu, mreža pravljena prema celoj mapi ima ceo grad u nekoliko ćelija, i pretvara se u prolaz. Raspored „grozd“ u <a href="#poredjenje">merenju</a> to pokazuje.</p>`],
      ["Zamka: pravougaonik preko ivice", `<p>Pitanje sme da viri van mape, a ćelija tamo nema. Zato se gornji ugao prvo ograniči na poslednje polje. Bez toga bi indeks izašao iz niza, ili bi, još gore, pogodio početak sledećeg reda.</p>`],
    ],
    frames({ ops, rect }) {
      const f = [], at = new Map(); let inPlace = 0, moved = 0;
      const snap = (o) => f.push({ at: new Map(at), found: [], seen: [], now: null, hot: [], ...o });
      let i = 0; while (i < ops.length && isNew(ops, i)) { at.set(ops[i].id, ops[i].to); i++; }
      const crowd = () => Math.max(...[...at.values()].map((p) => [...at.values()].filter((q) => cellOf(q) === cellOf(p)).length));
      snap({ info: [`predmeta: ${at.size}, ćelija: 16`, `u najpunijoj: ${crowd()}`], hl: ["self.cells[to].push((id, point));"], say: `Svaki predmet ide u spisak svoje ćelije. Desno su samo ćelije koje nisu prazne; brojane su odozdo, sleva nadesno. U najpunijoj ${plural(crowd(), "je", "su", "je")} ${crowd()} od ${at.size}.` });
      for (; i < ops.length; i++) {
        const o = ops[i], old = at.get(o.id), from = old && cellOf(old), to = o.del ? null : cellOf(o.to);
        if (o.del) at.delete(o.id); else at.set(o.id, o.to);
        const same = old && from === to; if (same) inPlace++; else moved++;
        snap({ now: o.id, hot: [from, to].filter((c) => c != null), info: [opText(o, old), `prelazaka: ${moved}, ostanaka: ${inPlace}`], hl: o.del ? ["self.cells[from].retain(|item| item.0 != id);"] : same ? ["list[place].1 = point;"] : old ? ["list.swap_remove(place);", "self.cells[to].push((id, point));"] : ["self.cells[to].push((id, point));"], say: o.del ? `${o.id} se izbacuje iz spiska ćelije ${from}.` : same ? `${opText(o, old)}. To je ista ćelija, ${from}, pa se u spisku menja samo mesto.` : old ? `${opText(o, old)}. Iz spiska ćelije ${from} prelazi u spisak ćelije ${to}.` : `${opText(o, old)}, dakle u ćeliju ${to}.` });
      }
      const cols = SIDE / CELL, [c0, r0] = rect.low.map((x) => Math.floor(x / CELL)), [c1, r1] = rect.high.map((x) => Math.floor(x / CELL)), found = [], seen = [], done = [];
      for (let r = r0; r <= r1; r++) {
        const now = []; for (let c = c0; c <= c1; c++) now.push(r * cols + c);
        const mine = [...at].filter(([, p]) => now.includes(cellOf(p))), good = mine.filter(([, p]) => inside(p, rect)).map(([id]) => id);
        seen.push(...mine.map(([id]) => id)); found.push(...good); done.push(...now);
        snap({ ask: true, hot: now, done: [...done], found: [...found], seen: [...seen], info: [`ćelija do sada: ${done.length}`, `pogledano: ${seen.length}`, `nađeno: ${letters(found)}`], hl: ["for &(id, p) in &self.cells[c] {", "if inside(p, low, high) {"], say: `${r === r0 ? "Pitanje. " : ""}Red ${r}, ćelije: ${now.join(", ")}. U njima ${plural(mine.length, "je", "su", "je")} ${things(mine.length)}, a u pravougaoniku ${good.length}.${r === r0 ? " Ćelija koju ivica preseca ima i one koji ne pripadaju, pa se svaki proveri." : ""}` });
      }
      snap({ ask: true, end: true, done, found, seen, answer: answerOf(found), info: [answerOf(found), `pogledano: ${seen.length} od ${at.size}`, `ćelija: ${done.length} od 16`], hl: ["pub fn within(&self, low: Point, high: Point) -> Vec<u32> {"], say: `Odgovor: ${letters(found)}. Pregledano je ${things(seen.length)} u ${done.length} ${plural(done.length, "ćeliji", "ćelije", "ćelija")}. Šta će ispasti, zavisi od toga da li je veličina ćelije pogođena, a ona je izabrana pre nego što se znalo gde će gužva biti.` });
      return f;
    },
    draw(f, { rect }) {
      const look = (id) => (f.found.includes(id) ? "found" : f.now === id ? "active" : f.seen.includes(id) ? "seen" : "idle"), byCell = new Map();
      for (const [id, p] of f.at) byCell.set(cellOf(p), [...(byCell.get(cellOf(p)) ?? []), id]);
      const rows = [...byCell].sort((a, b) => a[0] - b[0]), state = (c) => (f.hot.includes(c) ? "active" : f.done?.includes(c) ? "seen" : "idle");
      return [...plane(), ...gridCells(state), ...(f.ask ? frameOf(rect, f.end ? "found" : "active") : []), ...dots(f.at, look), label("t", RX, 26, "ćelije koje nisu prazne"),
        ...rows.flatMap(([c, ids], i) => [label(`cl${c}`, RX + 22, 53 + i * 25, String(c), { anchor: "end", size: 13 }), mark.cell(`cc${c}`, RX + 32, 38 + i * 25, 34 + ids.length * 22, 21, ids.join(" "), { size: 13, state: state(c) })]), ...info(f.info)];
    },
  };

  // ---------- 3. quadtree ----------
  function drawTree(root, look, { y0 = 52, dy = 46, width = 366, x0 = RX } = {}) {
    const leaves = leavesOf(root), step = Math.min(34, width / leaves.length), w = Math.min(26, step - 1), spot = new Map(), out = [], links = [];
    let next = 0;
    const place = (n, d) => { const xs = n.kids ? n.kids.map((k) => place(k, d + 1)) : [x0 + (next++ + 0.5) * step], x = (xs[0] + xs.at(-1)) / 2; spot.set(n, [x, y0 + d * dy]); return x; };
    place(root, 0);
    for (const n of nodesOf(root)) {
      const [x, y] = spot.get(n);
      for (const k of n.kids ?? []) { const [kx, ky] = spot.get(k); links.push(mark.link(`e${k.id}`, x, y + 18, kx, ky, { state: look(k) === "dim" ? "ghost" : "idle" })); }
      const wide = n.kids ? Math.max(8, w) : w;
      out.push(mark.cell(`n${n.id}`, x - wide / 2, y, wide, 18, n.kids ? "" : String(n.items.length), { size: 12, state: look(n), round: !!n.kids }));
    }
    return [...links, ...out];
  }
  const Q = { push: "items.push((id, point));", full: "if items.len() <= self.cap || side == 1 {", four: "let kids = self.four(parts);", same: "item.1 = point;", bits: "if (0..2).all(|a| (old[a] ^ point[a]) < side) {", out: "items.retain(|item| item.0 != id);", half: "if total * 2 > self.cap {", merge: "self.nodes[node] = Node::Leaf(all);", miss: "if (0..2).any(|a| end[a] < low[a] || high[a] < corner[a]) {", whole: "return self.gather(node, out);", down: "self.collect(kid, from, half, (low, high), out);", check: "for &(id, p) in items {" };
  const sq = (n) => `${n.side} × ${n.side} od ${n.x},${n.y}`;
  const quad = {
    id: "stablo", tab: "3. Quadtree", name: "Quadtree", file: "quad", title: "Prepun kvadrat se deli na četiri, a prazan se spaja", height: H, best: true,
    time: "O(dubina) po izmeni", space: "O(n) uz ograničenu dubinu",
    lead: "Koren pokriva celu mapu. Kad u kvadratu ima više predmeta od granice, deli se na četiri jednaka. Kad se dovoljno isprazni, četiri se spajaju u jedan. Podela prati gužvu dok se ona kreće.",
    pro: "Izmena dira samo jedan put kroz stablo, a gužva dobija sitne kvadrate bez ijednog podešavanja", con: "Dubinu određuje razmak između predmeta; na ravnomernim podacima gubi od mreže",
    article: [
      ["Ideja", `<p>List drži do ${code("cap")} predmeta. Pun list postaje unutrašnji čvor sa četvoro dece: dole levo, dole desno, gore levo, gore desno. Ovo je druga vrsta strukture sa istim imenom; ona za <b>slike</b>, gde se deli kvadrat koji nije jedne boje, opisana je na stranici pojma ${concept("kvadratno-stablo", "Quadtree")}.</p>`],
      ["Četvrtina je par bita", `<p>Stranica mape je stepen dvojke, pa je „da li je tačka u desnoj polovini“ isto što i „da li je taj bit broja x jedan“. ${code("quarter")} zato ne poredi sa sredinom, nego čita po jedan bit od x i y. Slika je u tabu „Dublje“.</p>`],
      ["Mali pokret", `<p>Ako stara i nova tačka imaju iste sve bite iznad stranice kvadrata, u istom su kvadratu. To proverava ${code("(old ^ new) < side")}: ${concept("xor", "XOR")} ostavlja samo bite koji se razlikuju. Tada se menja jedno mesto u listu, i stablo ostaje isto.</p>`],
      ["Zašto se deli u petlji", `<p>Posle jedne podele svi mogu da završe u istoj četvrtini, i ona je opet prepuna. Prepun može da bude samo kvadrat u koji je ušao <b>nov</b> predmet, jer su pre njega svi bili u redu, pa petlja prati samo njega.</p>`],
      ["Zamka: isto mesto", `<p>Tri predmeta na istom mestu nijedna podela ne može da razdvoji. Bez uslova ${code("side == 1")} petlja bi delila zauvek. Ovde je granica prirodna, jer je najmanji kvadrat jedno polje i tu list sme da bude prepun. Sa koordinatama ${code("f64")} takva granica ne postoji sama od sebe, pa mora da se zada: najveća dubina ili najmanja stranica. Test ${code("the_same_place_many_times")} stavlja 1.000 predmeta na jedno mesto.</p>`],
      ["Spajanje tek na pola", `<p>Deli se kad ih je više od granice, a spaja kad ih ostane najviše pola granice. Da su obe odluke na istom broju, predmet koji se njiše preko ivice kvadrata bi ga svaki put delio i spajao. Oslobođene četvorke idu u spisak ${code("free")} i koriste se ponovo.</p>`],
      ["Složenost", `<p>Izmena prolazi jedan put, dug najviše log₂ od stranice mape: 20 nivoa za mapu od milion polja u širinu. Pitanje obilazi kvadrate koje ivica preseca i one unutar pravougaonika. Test ${code("all_agree_with_the_model")} posle desetina hiljada nasumičnih izmena poredi sva tri rešenja sa običnom mapom, i proverava da listovi pokrivaju celu mapu bez preklapanja.</p>`],
    ],
    frames({ ops, rect }) {
      const f = [], t = makeTree(); let splits = 0, merges = 0, shownSame = false, shownSplit = false;
      const snap = (o) => f.push({ root: copy(t.root), at: new Map(t.at), marks: {}, found: [], now: null, ...o });
      const counts = () => `podela: ${splits}, spajanja: ${merges}, listova: ${leavesOf(t.root).length}`;
      for (const o of ops) {
        const old = t.at.get(o.id); let first = true;
        t.run(o, (what, n) => {
          const lead = first ? `${opText(o, old)}. ` : ""; first = false;
          const base = { now: o.id, info: [opText(o, old), "", counts()].filter(Boolean) };
          if (what === "in") { const over = n.items.length > CAP; snap({ ...base, marks: { [n.id]: over ? "compare" : "active" }, hl: [Q.push, ...(over ? [Q.full] : [])], say: `${old ? "Ulazi u" : `${lead}To je`} kvadrat ${sq(n)}, i sada ih je u njemu ${n.items.length}. ${over ? (n.side === 1 ? "Više je od granice, ali kvadrat 1 × 1 nema šta da podeli: svi su na istom mestu." : `Granica je ${CAP}, pa mora da se deli.`) : "Ima mesta."}` }); }
          if (what === "split") { splits++; const over = n.kids.find((k) => k.items.length > CAP); base.info[1] = counts(); snap({ ...base, marks: Object.fromEntries(n.kids.map((k) => [k.id, k === over ? "compare" : "active"])), hl: [Q.four], say: `Kvadrat ${sq(n)} postaje četiri sa stranicom ${n.side / 2}, i u njima je redom: ${n.kids.map((k) => k.items.length).join(", ")}.${over ? (over.side === 1 ? " Jedan je i dalje prepun, ali je to jedno jedino polje, i tu se staje." : " Svi su pali u istu četvrtinu, pa se ona deli opet.") : shownSplit || n.side === SIDE ? "" : " Ostatak mape nije ni pogledan."}` }); shownSplit ||= n.side < SIDE; }
          if (what === "same") { snap({ ...base, marks: { [n.id]: "active" }, hl: [Q.bits, Q.same], say: `${lead}I staro i novo mesto su u kvadratu ${sq(n)}, pa se menja samo mesto u spisku.${shownSame ? "" : " Što je kvadrat veći prema pokretu, to se češće dešava."}` }); shownSame = true; }
          if (what === "out") snap({ ...base, gone: old ? o.id : null, marks: { [n.id]: "active" }, hl: [Q.out], say: `${lead}Izlazi iz kvadrata ${sq(n)}. U njemu ostaje: ${n.items.length}.` });
          if (what === "merge") { merges++; base.info[1] = counts(); snap({ ...base, gone: o.id, marks: { [n.id]: "found" }, hl: [Q.half, Q.merge], say: `U četiri kvadrata ispod ${sq(n)} je ukupno ${n.items.length}, a to je najviše pola granice. <b>Spajaju se u jedan</b>, i četiri čvora su slobodna za neku drugu podelu.` }); }
        });
      }
      const marks = {}, found = []; let read = 0, taken = 0; const total = t.at.size;
      const status = () => [`proverenih: ${read}, uzetih bez provere: ${taken}`, `nađeno: ${letters(found)}`];
      const paint = (n, state) => nodesOf(n).forEach((k) => { marks[k.id] = state; });
      const visit = (n, first) => {
        if (n.kids) {
          const out = n.kids.filter((k) => !touches(k, rect)), whole = n.kids.filter((k) => covered(k, rect)), rest = n.kids.filter((k) => !out.includes(k) && !whole.includes(k));
          marks[n.id] = "seen"; out.forEach((k) => paint(k, "dim")); whole.forEach((k) => { paint(k, "found"); taken += itemsOf(k).length; found.push(...itemsOf(k)); }); rest.forEach((k) => { marks[k.id] = "active"; });
          const lost = out.flatMap(itemsOf).length;
          snap({ ask: true, marks: { ...marks }, found: [...found], info: ["pitanje, od korena nadole", ...status()], hl: [Q.down, ...(out.length ? [Q.miss] : []), ...(whole.length ? [Q.whole] : [])], say: `${first ? "Pitanje. Koren je dodirnut, pa se gledaju njegova četiri kvadrata." : `Kvadrat ${sq(n)} je podeljen, pa se gledaju njegova četiri.`} ${out.length ? `Van pravougaonika: ${out.length}${lost ? `, i sa njima ${plural(lost, "otpada", "otpadaju", "otpada")} ${things(lost)}` : ", a u njima ionako nema nikog"}.` : "Nijedan ne otpada."}${whole.length ? ` Celih unutra: ${whole.length}, i <b>iz njih se uzima sve bez provere</b>.` : ""}` });
          rest.forEach((k) => visit(k, false));
          return;
        }
        read += n.items.length; const good = n.items.filter((id) => inside(t.at.get(id), rect)); found.push(...good); marks[n.id] = "seen";
        snap({ ask: true, marks: { ...marks, [n.id]: "compare" }, checking: [...n.items], found: [...found], info: ["pitanje, od korena nadole", ...status()], hl: [Q.check], say: `${first ? "Pitanje. " : ""}Kvadrat ${sq(n)} preseca ivica pravougaonika. ${n.items.length ? `U njemu ${plural(n.items.length, "se proverava", "se proveravaju", "se proverava")} ${things(n.items.length)}, a unutra ${plural(good.length, "je", "su", "je")} ${good.length}.` : "Prazan je."}` });
      };
      if (covered(t.root, rect)) { paint(t.root, "found"); found.push(...t.at.keys()); taken = total; snap({ ask: true, marks: { ...marks }, found: [...found], info: ["pitanje", ...status()], hl: [Q.whole], say: "Pitanje. Pravougaonik je cela mapa, pa se uzima sve, bez ijedne provere." }); } else visit(t.root, true);
      snap({ ask: true, end: true, marks, found, answer: answerOf(found), info: [answerOf(found), `provereno ${read}, bez provere ${taken}, od ${total}`, counts()], hl: ["pub fn within(&self, low: Point, high: Point) -> Vec<u32> {"], say: `Odgovor: ${letters(found)}. Od ${total} ${plural(total, "predmeta", "predmeta", "predmeta")} pojedinačno ${plural(read, "je proveren", "su proverena", "je provereno")} ${read}, a bez provere ${plural(taken, "je uzet", "su uzeta", "je uzeto")} ${taken}. ${Object.values(marks).includes("dim") ? "Zatamnjeni kvadrati nisu otvarani, ma koliko predmeta bilo u njima." : ""}` });
      return f;
    },
    draw(f, { rect }) {
      const look = (n) => f.marks[n.id] ?? "idle", at = new Map(f.at); if (f.gone) at.delete(f.gone);
      const dot = (id) => (f.found.includes(id) ? "found" : f.checking?.includes(id) ? "compare" : f.now === id ? "active" : "idle");
      return [...plane(), ...leavesOf(f.root).map((n) => area(`q${n.id}`, n.x, n.y, n.side, n.side, look(n))), ...(f.ask ? frameOf(rect, f.end ? "found" : "active") : []), ...dots(at, dot), label("t", RX, 34, "stablo; broj je koliko ih je u kvadratu"), ...drawTree(f.root, look), ...info(f.info)];
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["scan", "prolaz"], ["grid", "mreža"], ["fine", "sitna mreža"], ["kd", "k-d tree iznova"], ["quad", "quadtree"]];
  const compare = {
    nLabel: "broj predmeta",
    layouts: [["mesano", "jedan pokret, pa pitanje"], ["grozd", "samo pitanje, gužva"], ["ravnomerno", "samo pitanje, ravnomerno"], ["siroko", "široko pitanje"], ["pomeranje", "svi se pomere"]],
    benchNote: "Nanosekunde; kod „svi se pomere“ <b>po predmetu</b>, inače po operaciji. Mapa je 2²⁰ × 2²⁰. Gužva: 99 od 100 predmeta je u kvadratu 256 puta užem od mape, i pita se za mesta oko predmeta. Pitanje nađe oko 20 predmeta, a široko oko trećine svih. Mreža ima ćeliju sa u proseku dva predmeta, a „sitna mreža“ uvek ćeliju 512 × 512, to jest četiri miliona ćelija. K-d tree sa svoje stranice se posle svake izmene pravi iznova. U list quadtree-ja staje 16 predmeta. Medijana do 9 krugova od po najmanje 5 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Gde nema broja, merenje bi trajalo predugo. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: quadtree",
    verdict(bench, num) {
      const K = 100000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns == null ? "nije mereno" : ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brži` : mine / other >= 1.15 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brz");
      const mix = row(bench.mesano, K), even = row(bench.ravnomerno, K), town = row(bench.grozd, K), wide = row(bench.siroko, K), all = row(bench.pomeranje, K), mem = row(bench.memorija, K), small = row(bench.mesano, 100), few = row(bench.memorija, 10000), mid = row(bench.mesano, 10000);
      const line = (name, x, show = t) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      const fineWins = bench.mesano.filter((x) => x.fine * 1.1 < x.quad).map((x) => num(x.n)), share = (all.kd / all.quad) * 100;
      return `<p>${num(K)} predmeta, od kojih je većina u jednom gradu:</p>
        <table><thead><tr><th></th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${line("jedan pokret, pa pitanje", mix)}${line("samo pitanje, gužva", town)}${line("samo pitanje, ravnomerno", even)}${line("široko pitanje", wide)}${line("svi se pomere, po predmetu", all)}${line("bajtova po predmetu", mem, r)}</tbody></table>
        <p>Kad se predmeti pomeraju pojedinačno, a između se pita, quadtree za pokret i pitanje zajedno troši ${t(mix.quad)}. Prema mreži pravljenoj po celoj mapi (${t(mix.grid)}) je ${versus(mix.quad, mix.grid)}, a prema k-d stablu koje se pravi iznova (${t(mix.kd)}) ${versus(mix.quad, mix.kd)}. Uz to nema veličinu koju treba pogoditi pre nego što se zna gde će gužva biti.</p>
        <ul><li><b>Gde gubi, ravnomerni predmeti:</b> tu je quadtree prema mreži ${versus(even.quad, even.grid)} (${t(even.quad)} prema ${t(even.grid)}).</li>
        <li><b>Gde gubi, svi se pomere pre sledećeg pitanja:</b> po predmetu quadtree troši ${t(all.quad)}, a k-d tree se napravi iznova za ${t(all.kd)}. ${share < 100 ? `Na ${num(K)} predmeta quadtree se isplati samo ako se između dva pitanja pomeri manje od oko ${r(share)} % predmeta.` : "Na ovoj veličini quadtree tu ipak ne gubi."}</li>
        <li><b>Gde gubi, ćelija je unapred pogođena:</b> ${fineWins.length ? `sitna mreža je u mešovitom radu brža za n = ${fineWins.join(", ")}` : "sitna mreža ovde nije brža ni na jednoj veličini"}. Cena je što i za ${num(10000)} predmeta drži ${r((few.fine * 10000) / 1048576)} MiB (quadtree ${r((few.quad * 10000) / 1024)} KiB), pri čemu troši ${t(mid.fine)} prema ${t(mid.quad)}.</li>
        <li><b>Malo predmeta:</b> na ${num(100)} je quadtree u mešovitom radu prema prolazu ${versus(small.quad, small.scan)} (${t(small.quad)} prema ${t(small.scan)}), a prolaz je desetak redova koda.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U rasporedu „jedan pokret, pa pitanje“ se vidi svaka od tri cene. Prolaz raste sa brojem predmeta. Mreža takođe, jer ceo grad stane u nekoliko njenih ćelija, a predmet se pri pokretu još i traži po spisku ćelije. K-d tree na pitanje odgovara brzo, ali se za svaki pokret pravi ceo.</p>
        <p>„Svi se pomere“ je obrnut slučaj: cena pravljenja se podeli na sve predmete. Quadtree tada za svakog posebno silazi kroz stablo, čiji su čvorovi razbacani po memoriji, dok gradnja k-d stabla radi nad jednim nizom.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>predmeti i pitanja</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>do nekoliko stotina</td><td>prolaz kroz sve</td></tr>
        <tr><td>raspoređeni ravnomerno, ili su pitanja uvek iste veličine a mapa nije ogromna</td><td>mrežu, sa ćelijom veličine pitanja</td></tr>
        <tr><td>gužva se ne zna unapred, pomeraju se pojedinačno</td><td>quadtree</td></tr>
        <tr><td>miruju, ili se svi pomere odjednom</td><td>${page("data_structures/kd_tree", "k-d tree")}, iznova posle svakog talasa</td></tr>
        <tr><td>nisu tačke nego pravougaonici</td><td>${page("data_structures/r_tree", "R-tree")}</td></tr>
        <tr><td>podaci su u bazi</td><td>prostorni indeks baze; u PostgreSQL-u SP-GiST nad tipom ${code("point")} podrazumevano koristi ${code("quad_point_ops")}, dakle quadtree</td></tr></tbody></table>
        <p><a href="https://www.postgresql.org/docs/current/spgist.html">SP-GiST Indexes</a>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>prolaz</th><th>mreža</th><th>quadtree</th></tr></thead><tbody>
        <tr><td>samo koliko ih je unutra</td><td>brojač u petlji</td><td>brojač u petlji</td><td>broj uz svaki čvor; ceo kvadrat unutra je tada jedno sabiranje</td></tr>
        <tr><td>najbliži predmet</td><td>jedna petlja</td><td>prstenovi oko ćelije</td><td>isto odsecanje kao u ${page("data_structures/kd_tree", "k-d stablu")}, sa rastojanjem do kvadrata</td></tr>
        <tr><td>mapa nema ivice</td><td>ništa</td><td>${code("HashMap")} od ćelije ka spisku</td><td>nov koren iznad starog, sa duplo većom stranicom</td></tr>
        <tr><td>treća dimenzija</td><td>još jedno poređenje</td><td>još jedna petlja, i mnogo više ćelija</td><td>osmoro dece umesto četvoro (octree)</td></tr>
        <tr><td>predmet ima veličinu</td><td>poređenje dva pravougaonika</td><td>upis u svaku ćeliju koju dodiruje</td><td>upis u najmanji kvadrat u koji ceo staje; oni na granicama ostaju pri vrhu</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Mreža u heš mapi.</b> Prazne ćelije ne zauzimaju ništa, pa sitna ćelija postaje jeftina i na velikoj mapi. Dobar izbor kad su pitanja uvek iste veličine; široko pitanje i dalje obilazi sve ćelije. Nije merena ovde.</li>
        <li><b>K-d tree kao scena.</b> Ima svoju stranicu; ovde je samo u merenju.</li>
        <li><b>Quadtree u jednom uređenom nizu.</b> Biti od x i y se isprepletu u jedan broj, i tačke se urede po njemu. Kvadrat stabla je tada opseg u nizu. Odlično za čitanje, a pomeranje opet pomera niz.</li>
        <li><b>Tačka u svakom čvoru.</b> Stariji oblik deli kvadrat baš na mestu tačke, pa oblik zavisi od reda ubacivanja, a brisanje je teško.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const gapFrames = [[4, "Dva predmeta na 0,0 i 1,0, a u kvadrat staje samo jedan. Cela mapa je jedan prepun kvadrat."], [2, "Prva podela ih ne razdvaja: oba su u donjoj levoj četvrtini."], [1, "Ni druga. Svaka podela je dodala tri nova kvadrata, i svi su prazni."], [0, "Ni treća."], [-1, "Tek četvrta: susedna polja imaju različit poslednji bit. <b>Trinaest listova za dva predmeta.</b> Na mapi od milion polja bi bilo 20 podela i 61 list."]];
  const pairTree = (a, b, times) => { const root = leafNode(0, 0, 16, ["a", "b"]), at = new Map([["a", a], ["b", b]]); let n = root; for (let i = 0; i < times && n?.items?.length > 1; i++) { const h = n.side / 2, old = n.items; n.kids = [0, 1, 2, 3].map((k) => leafNode(n.x + (k & 1) * h, n.y + (k >> 1) * h, h, old.filter((id) => quarter(at.get(id), h) === k))); n.items = null; n = n.kids.find((k) => k.items.length > 1); } return { root, at }; };
  const gap = {
    label: "dva predmeta, a u kvadrat staje jedan", height: H,
    frames: () => [...gapFrames.map(([, say], i) => ({ a: [0, 0], b: [1, 0], times: i, say })), { a: [7, 0], b: [8, 0], times: 4, say: "Isti razmak, ali preko sredine mape: 7 je 0111, a 8 je 1000, pa se razdvoje odmah. Zato dubina zavisi i od toga <b>gde</b> su predmeti, a ne samo koliko su blizu." }],
    draw(f) { const { root, at } = pairTree(f.a, f.b, f.times), bad = (n) => (n.items?.length > 1 ? "compare" : n.items?.length ? "found" : "idle"); return [...plane(), ...leavesOf(root).map((n) => area(`q${n.id}`, n.x, n.y, n.side, n.side, bad(n))), ...dots(at), label("t", RX, 34, "stablo"), ...drawTree(root, (n) => (n.kids ? "seen" : bad(n))), ...info([`listova: ${leavesOf(root).length}`, `predmeta: 2, podela: ${nodesOf(root).filter((n) => n.kids).length}`])]; },
  };
  const bin = (x) => x.toString(2).padStart(4, "0");
  const bits = {
    label: "mesto x = 5, y = 12, na mapi 16 × 16", height: 250,
    frames: () => [
      { k: 0, say: "Brojevi 5 i 12, zapisani sa po četiri bita. Mapa ima stranicu 16, dakle četiri podele do jednog polja." },
      { k: 1, say: "Najviši bit od x kaže levo ili desno na celoj mapi, a od y dole ili gore. Ovde 0 i 1: gornja leva četvrtina, broj 0 + 2 · 1 = 2." },
      { k: 2, say: "Sledeći par, 1 i 1, bira četvrtinu <b>unutar</b> te četvrtine: gore desno, broj 3. Nijedno poređenje sa sredinom nije bilo potrebno." },
      { k: 3, say: "Par 0 i 0: dole levo, broj 0." },
      { k: 4, say: "Par 1 i 0: dole desno, broj 1. Put kroz stablo je 2, 3, 0, 1, i on <b>jeste</b> mesto, samo zapisano po nivoima. Kad se ti brojevi zapišu jedan do drugog, dobije se jedan ključ po kom se tačke mogu i urediti." },
    ],
    draw(f) {
      const x = bin(5), y = bin(12), X = (i) => 170 + i * 74;
      return [label("lx", 40, 47, "x = 5"), label("ly", 40, 101, "y = 12"), label("lq", 40, 167, "četvrtina"), ...[0, 1, 2, 3].flatMap((i) => [mark.cell(`x${i}`, X(i), 26, 58, 34, x[i], { size: 16, state: i === f.k - 1 ? "active" : i < f.k ? "seen" : "idle" }), mark.cell(`y${i}`, X(i), 80, 58, 34, y[i], { size: 16, state: i === f.k - 1 ? "active" : i < f.k ? "seen" : "idle" }), mark.cell(`q${i}`, X(i), 146, 58, 34, i < f.k ? String(+x[i] + 2 * +y[i]) : "", { size: 16, sub: `${8 >> i} × ${8 >> i}`, state: i < f.k ? "found" : "ghost" })]), strong("s", 40, 236, f.k ? `kvadrat: ${16 >> f.k} × ${16 >> f.k}` : "kvadrat: cela mapa, 16 × 16")];
    },
  };
  const STEPS = [5, 4, 5, 4, 5];
  const flicker = {
    label: "granica je 4; peti predmet se njiše preko ivice kvadrata", height: 250,
    frames: () => STEPS.map((n, i) => { const seen = STEPS.slice(0, i + 1), eager = seen.length, lazy = 1; return { n, i, eager, lazy, say: ["Peti predmet uđe, kvadrat je prepun i deli se. Oba pravila ovde rade isto.", "Predmet izađe, ostalo ih je četiri. Pravilo „spoji čim stane“ odmah spaja, i pravi nov spisak. Pravilo sa rezervom čeka da ih ostane najviše dva.", "Predmet se vratio. Levo se opet deli, desno se ne dešava ništa.", "I opet izlazi, pa levo opet spaja.", "Pet koraka jednog predmeta: levo <b>pet prepravki</b>, desno jedna. Rezerva košta malo memorije: podela ostane i kad više nije neophodna."][i] }; }),
    draw(f) {
      const side = (key, x, title, split, count) => [strong(`${key}t`, x, 30, title), ...(split ? [0, 1, 2, 3].map((k) => mark.cell(`${key}q${k}`, x + (k & 1) * 60, 48 + (k >> 1) * 60, 58, 58, "", { state: "active" })) : [mark.cell(`${key}q`, x, 48, 118, 118, "", { state: "idle" })]), label(`${key}n`, x + 140, 90, `prepravki: ${count}`), label(`${key}s`, x + 140, 116, split ? "podeljen" : "jedan kvadrat")];
      return [...side("e", 40, "spoji čim ih je najviše 4", f.n > 4, f.eager), ...side("l", 410, "spoji kad ih je najviše 2", true, f.lazy), strong("n", 40, 210, `predmeta u kvadratu: ${f.n}`), label("c", 410, 210, `korak ${f.i + 1} od 5`)];
    },
  };
  const deep = {
    title: "Quadtree: granice su stalne, a podela nije",
    figures: { "Dubina prati razmak": gap, "Četvrtina je par bita": bits, "Rezerva kod spajanja": flicker },
    article: [
      ["Čemu služi", `<p>Za predmete koji se stalno kreću po ravni, a pita se šta je u nekom delu: vozila na karti, likovi u igri i ono što svaki igrač vidi, čestice koje se sudaraju samo sa bliskima, oblici u uređivaču crteža.</p>`],
      ["Dubina prati razmak", `<p>K-d tree sa n tačaka ima log₂ n nivoa, ma kako bile raspoređene. Ovde dva predmeta jedan do drugog mogu da naprave put do samog dna. Zato je veća granica po listu korisna i protiv dubine: tek kad je u jednom malom mestu <b>više od granice</b> predmeta, podela ide dalje. Brojke 61 i 4 sa slike proverava test ${code("depth_follows_the_gap")}.</p>`],
      ["Četvrtina je par bita", `<p>Isto čitanje bita odozgo koristi i ${page("data_structures/trie", "trie")} nad bitima broja: quadtree je trie nad <b>parovima</b> bita. Otud i ista osobina: oblik ne zavisi od reda kojim su ključevi stigli. (Uz spajanje sa rezervom to nije sasvim tačno: posle brisanja može da ostane podela koje kod svežeg stabla ne bi bilo.)</p>`],
      ["Rezerva kod spajanja", `<p>Dve različite granice, jedna za deljenje i jedna za spajanje, sprečavaju stalno prepravljanje. Isto se radi i kod niza koji raste: udvostruči se kad se napuni, a smanji tek kad je četvrtina puna. Test ${code("no_flicker_on_the_border")} šeta predmet preko ivice i proverava da se broj kvadrata ne menja.</p>`],
      ["Analogija", `<p>Pošta deli grad na rejone. U centru je rejon jedna zgrada, na selu desetine kilometara. Kad se izgradi novo naselje, deli se samo taj rejon, a poštari na drugom kraju grada o tome ne moraju da znaju.</p>`],
      ["Kako se implementira", `<ol><li>Stranicu mape uzmi kao stepen dvojke, a koordinate pretvori u cele brojeve ako može.</li><li>Čvorove drži u jednom ${code("Vec")}-u, a četvoro dece jedno do drugog, pa je dovoljan jedan indeks. Obrazac je na stranici ${page("rust_patterns/arena_indices", "Arena indices")}.</li><li>Uz broj predmeta u listu čuva i mesto, da pitanje ne skače u drugi niz.</li><li>Odredi gde se deljenje zaustavlja <b>pre</b> nego što probaš dva ista mesta.</li><li>Spajaj sa rezervom, i vrati oslobođene čvorove u opticaj.</li><li>Testiraj protiv obične mape, u talasima punjenja i pražnjenja, sa malo mesta da se predmeti često poklope.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> izmena dira jedan put; nema trenutka u kom se cela struktura pravi iznova.</li><li><b>Za:</b> ceo kvadrat unutar pravougaonika se uzima bez provere pojedinačnih mesta.</li><li><b>Protiv:</b> mora da se zna veličina mape.</li><li><b>Protiv:</b> svaki list je poseban ${code("Vec")}, pa obilazak skače po memoriji.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/kd_tree", "K-d tree")}</b>: granica ide kroz tačku, pa je stablo uravnoteženo, ali ne trpi izmenu.</li><li><b>${page("data_structures/r_tree", "R-tree")}</b>: granice se prilagođavaju predmetima, a predmeti imaju veličinu.</li><li><b>${page("data_structures/segment_tree", "Segment tree")}</b>: ista podela na pola u jednoj dimenziji, i isto pravilo „ceo unutra, ceo spolja, ili dalje“.</li><li><b><a href="../../problems/leetcode_0427_construct_quad_tree/index.html">Construct Quad Tree</a></b>: vrsta za slike.</li><li>Strukturu za tačke su opisali Raphael Finkel i Jon Louis Bentley 1974. godine.</li></ul>`],
    ],
  };

  LC.start({
    title: "Quadtree", group: "Range queries", home: "data_structures/index.html", strict: true, date: "2026-12-30",
    summary: "Ko je u pravougaoniku, dok se predmeti pomeraju: kvadrat se deli na četiri kad se prepuni i spaja kad se isprazni, pa izmena dira samo jedan put.",
    input: {
      fields: [{ id: "ops", label: "redom: a:3,5 stavi ili pomeri, -a skloni", size: 62 }, { id: "rect", label: "pravougaonik", size: 11 }],
      presets: [
        { label: "Gužva dole desno, a jedan se odseli", values: { ops: "a:1,14 b:13,13 c:9,2 d:10,1 e:11,3 f:8,0 g:3,5 e:10,3 e:5,4", rect: "2,1..9,6" } },
        { label: "Tri na istom mestu: deli se do dna", values: { ops: "a:5,5 b:5,5 c:12,3 d:5,5 -b", rect: "4,4..7,7" } },
        { label: "Ravnomerno: mreža je dovoljna", values: { ops: "a:1,1 b:6,2 c:9,1 d:14,3 e:2,9 f:5,13 g:10,10 h:13,14 h:12,13", rect: "4,0..11,7" } },
        { label: "Gužva se raziđe: kvadrati se spajaju", values: { ops: "a:2,2 b:3,3 c:1,3 d:12,12 a:13,2 b:2,13 -c", rect: "0,0..7,7" } },
        { label: "Pravougaonik je cela mapa", values: { ops: "a:0,0 b:15,15 c:7,8 d:8,7 e:8,8", rect: "0,0..15,15" } },
      ],
      parse(v) {
        const point = (s) => { const m = /^(\d{1,2}),(\d{1,2})$/.exec(s); if (!m || Number(m[1]) >= SIDE || Number(m[2]) >= SIDE) throw new Error(`„${s}“ nije mesto. Piše se x,y, a oba su od 0 do ${SIDE - 1}.`); return [Number(m[1]), Number(m[2])]; };
        const here = new Map();
        const ops = v.ops.trim().split(/\s+/).filter(Boolean).map((s) => {
          const m = /^(?:[-−–]([a-i])|([a-i]):(.+))$/.exec(s);
          if (!m) throw new Error(`„${s}“ nije ni a:3,5 ni -a. Predmeti su slova od a do ${LETTERS.at(-1)}.`);
          if (m[1]) { if (!here.has(m[1])) throw new Error(`Predmet ${m[1]} u tom trenutku nije na mapi.`); here.delete(m[1]); return { id: m[1], del: true }; }
          const to = point(m[3]); if (here.has(m[2]) && name(here.get(m[2])) === name(to)) throw new Error(`Predmet ${m[2]} je već na ${name(to)}.`); here.set(m[2], to);
          if ([...here.values()].filter((p) => name(p) === name(to)).length > 3) throw new Error("Na jednom mestu mogu da se nacrtaju najviše tri predmeta.");
          return { id: m[2], to };
        });
        if (ops.length < 3 || ops.length > 14) throw new Error("Za prikaz treba od 3 do 14 operacija.");
        if (!here.size) throw new Error("Na kraju treba da ostane bar jedan predmet.");
        const ends = v.rect.trim().split("..");
        if (ends.length !== 2) throw new Error("Pravougaonik se piše kao 2,1..9,6.");
        const [low, high] = ends.map((s) => point(s.trim()));
        if (low[0] > high[0] || low[1] > high[1]) throw new Error("Pravougaonik: prvo donji levi ugao, pa gornji desni.");
        return { ops, rect: { low, high } };
      },
      random(rnd) {
        const d = (n) => Math.floor(rnd() * n), tight = [2, 5, 16][d(3)], many = 2 + d(MOST - 1), here = new Map(), ops = [], from = [d(17 - tight), d(17 - tight)];
        for (let left = 3 + d(12); left > 0; left--) {
          const id = LETTERS[d(many)];
          if (here.size > 1 && here.has(id) && rnd() < 0.2) { here.delete(id); ops.push({ id, del: true }); continue; }
          const to = from.map((x) => x + d(tight));
          if (here.has(id) && name(here.get(id)) === name(to)) continue;
          if ([...here].filter(([k, p]) => k !== id && name(p) === name(to)).length > 2) { const q = [d(16), 15 * d(2)]; if ([...here.values()].some((p) => name(p) === name(q))) continue; here.set(id, q); ops.push({ id, to: q }); continue; }
          here.set(id, to); ops.push({ id, to });
        }
        while (ops.length < 3) ops.push({ id: LETTERS[8 - ops.length], to: [ops.length, 3] });
        const a = [d(16), d(16)], b = [d(16), d(16)];
        return { ops, rect: { low: [Math.min(a[0], b[0]), Math.min(a[1], b[1])], high: [Math.max(a[0], b[0]), Math.max(a[1], b[1])] } };
      },
      /** Nezavisno od scena: za svako slovo poslednja operacija, pa četiri poređenja. */
      valid({ ops, rect }, ans) {
        const inn = [...LETTERS].filter((l) => { const last = ops.findLast((o) => o.id === l); return last && !last.del && last.to[0] >= rect.low[0] && last.to[0] <= rect.high[0] && last.to[1] >= rect.low[1] && last.to[1] <= rect.high[1]; });
        return ans === `u pravougaoniku: ${inn.join(", ") || "nema nikog"}`;
      },
    },
    scenes: [task, scan, grid, quad], compare, deep,
  });
})();
