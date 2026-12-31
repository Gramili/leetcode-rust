// B+ tree: svi zapisi su u listovima, a listovi su povezani, pa se opseg čita redom. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const M = 4, MOST = 11;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const BTREE = "data_structures/b_tree", VEC = "../../concepts/vec.html";
  const top = (left, right) => [strong("top", 8, 24, left), ...(right ? [strong("cnt", W - 8, 24, right, { anchor: "end" })] : [])];

  // ---------- ključevi, zapisi i odgovor ----------
  // Zapis je slovo po redu dolaska: prvi upisan je a, drugi b.
  const sorted = (keys) => [...keys].sort((a, b) => a - b);
  const letters = (keys) => Object.fromEntries(keys.map((k, i) => [k, "abcdefghijk"[i]]));
  const inside = ({ lo, hi }, k) => k >= lo && k <= hi;
  const hits = (input) => sorted(input.keys).filter((k) => inside(input, k));
  const listOf = (ks, rec) => (ks.length ? ks.map((k) => k + rec[k]).join(" ") : "nema nijednog");
  const answerOf = (input) => `${listOf(hits(input), letters(input.keys))} (${hits(input).length})`;
  const records = (n) => `${n} ${plural(n, "zapis", "zapisa", "zapisa")}`;
  const drawOut = (out, rec, y) => [label("ol", 8, y + 21, "izašlo"), ...(out.length ? out.map((k, i) => mark.cell("o" + k, 66 + i * 62, y, 56, 32, k + rec[k], { size: 15, state: "found" })) : [label("on", 66, y + 21, "još ništa")])];

  // ---------- B-stablo ----------
  /** Isti postupak kao u Rustu, za M = 4: najviše tri zapisa u čvoru. */
  function btree(keys) {
    const b = { nodes: [{ keys: [], kids: [] }], root: 0 }, full = (i) => b.nodes[i].keys.length === M - 1;
    const split = (p, slot) => {
      const parent = b.nodes[p], left = b.nodes[parent.kids[slot]], leaf = !left.kids.length;
      b.nodes.push({ keys: left.keys.slice(M / 2), kids: leaf ? [] : left.kids.slice(M / 2) });
      parent.kids.splice(slot + 1, 0, b.nodes.length - 1); parent.keys.splice(slot, 0, left.keys[M / 2 - 1]);
      left.keys = left.keys.slice(0, M / 2 - 1); if (!leaf) left.kids = left.kids.slice(0, M / 2);
    };
    for (const key of keys) {
      if (full(b.root)) { b.nodes.push({ keys: [], kids: [b.root] }); b.root = b.nodes.length - 1; split(b.root, 0); }
      let at = b.root;
      for (;;) {
        const n = b.nodes[at], slot = n.keys.filter((k) => k < key).length;
        if (!n.kids.length) { n.keys.splice(slot, 0, key); break; }
        if (full(n.kids[slot])) split(at, slot); else at = n.kids[slot];
      }
    }
    return b;
  }
  /** Obilazak opsega kao u Rustu; `see(what, info)` se zove posle svakog koraka. */
  function walkB(b, { lo, hi }, see) {
    const path = [], leaf = (i) => !b.nodes[i].kids.length;
    let at = b.root;
    for (;;) {
      const n = b.nodes[at], slot = n.keys.filter((k) => k < lo).length, last = leaf(at) || n.keys[slot] === lo;
      path.push({ at, slot }); see("down", { path, at, slot, last });
      if (last) break;
      at = n.kids[slot];
    }
    for (;;) {
      const t = path.at(-1);
      if (!t) { see("end", { path }); return; }
      const n = b.nodes[t.at];
      if (t.slot === n.keys.length) { path.pop(); see("up", { path, from: t.at, at: path.at(-1)?.at }); continue; }
      const key = n.keys[t.slot];
      if (key > hi) { see("stop", { path, at: t.at, key }); return; }
      t.slot++; see("out", { path, at: t.at, key });
      if (!leaf(t.at)) for (let kid = n.kids[t.slot]; ; kid = b.nodes[kid].kids[0]) { path.push({ at: kid, slot: 0 }); see("down", { path, at: kid, slot: 0, last: leaf(kid), next: true }); if (leaf(kid)) break; }
    }
  }
  const visitsB = (b, input) => { const v = []; walkB(b, input, (what, o) => { if (what === "down" || (what === "up" && o.at != null)) v.push({ at: o.at, back: what === "up" }); }); return v; };
  const shape = (b) => { const rows = []; let row = [b.root]; while (row.length) { rows.push(row); row = row.flatMap((i) => b.nodes[i].kids); } return rows; };
  const BS = 34, BW = 3 * BS + 4, NH = 36;
  function drawB(b, rec, { look = () => "idle", node = () => "idle", base = 196, pitch = 76 } = {}) {
    const rows = shape(b), leaves = rows.at(-1), x = {}, y = {}, out = [], gap = 16, width = leaves.length * (BW + gap) - gap;
    leaves.forEach((id, i) => { x[id] = (W - width) / 2 + i * (BW + gap); });
    for (const row of [...rows].reverse().slice(1)) for (const id of row) { const k = b.nodes[id].kids; x[id] = (x[k[0]] + x[k.at(-1)]) / 2; }
    rows.forEach((row, d) => row.forEach((id) => { y[id] = base - (rows.length - 1 - d) * pitch; }));
    for (const id of rows.flat()) b.nodes[id].kids.forEach((kid, i) => out.push(mark.link("w" + kid, x[id] + 2 + i * BS, y[id] + NH, x[kid] + BW / 2, y[kid])));
    for (const id of rows.flat()) {
      out.push(mark.cell("n" + id, x[id], y[id], BW, NH, "", { state: node(id) }));
      b.nodes[id].keys.forEach((k, i) => out.push(mark.cell("k" + k, x[id] + 4 + i * BS, y[id] + 4, BS - 4, NH - 8, k + rec[k], { size: 14, state: look(k, id) })));
    }
    return out;
  }

  // ---------- B+ stablo ----------
  /** Isti postupak kao u Rustu, za M = 4: list ima do četiri zapisa, a čvor iznad do tri putokaza. */
  function bplus() {
    const t = { inner: [], leaves: [{ keys: [], next: null }], root: 0, height: 0 };
    const full = (at, level) => (level ? t.inner[at].keys.length === M - 1 : t.leaves[at].keys.length === M);
    const split = (p, slot, level) => {
      const parent = t.inner[p], kid = parent.kids[slot], list = level ? t.inner : t.leaves, left = list[kid], right = list.length;
      let up;
      if (level) { up = left.keys[M / 2 - 1]; list.push({ keys: left.keys.slice(M / 2), kids: left.kids.slice(M / 2) }); left.keys = left.keys.slice(0, M / 2 - 1); left.kids = left.kids.slice(0, M / 2); }
      else { list.push({ keys: left.keys.slice(M / 2), next: left.next }); left.keys = left.keys.slice(0, M / 2); left.next = right; up = list[right].keys[0]; }
      parent.keys.splice(slot, 0, up); parent.kids.splice(slot + 1, 0, right);
      return { up, level, left: kid, right };
    };
    const slotOf = (at, key) => t.inner[at].keys.filter((k) => k <= key).length;
    t.insert = (key, see = () => {}) => {
      if (full(t.root, t.height)) {
        t.inner.push({ keys: [], kids: [t.root] }); t.root = t.inner.length - 1;
        const s = split(t.root, 0, t.height); t.height++; see("root", s);
      }
      let at = t.root;
      for (let level = t.height - 1; level >= 0; level--) {
        let slot = slotOf(at, key);
        if (full(t.inner[at].kids[slot], level)) { see("split", split(at, slot, level)); slot = slotOf(at, key); }
        at = t.inner[at].kids[slot];
      }
      const leaf = t.leaves[at]; leaf.keys.splice(leaf.keys.filter((k) => k < key).length, 0, key); see("put", { at, key });
    };
    t.slotOf = slotOf;
    t.copy = () => ({ ...t, inner: t.inner.map((n) => ({ keys: [...n.keys], kids: [...n.kids] })), leaves: t.leaves.map((n) => ({ ...n, keys: [...n.keys] })) });
    return t;
  }
  /** Čvorovi po nivoima; poslednji red su listovi. */
  const rowsOf = (t) => { const rows = []; let row = [t.root]; for (let i = 0; i < t.height; i++) { rows.push(row); row = row.flatMap((at) => t.inner[at].kids); } return [...rows, row]; };
  const PS = 32, LW = 4 * PS + 4, IW = 3 * PS + 4;
  function drawPlus(t, rec, { look = () => "idle", guide = () => "idle", node = () => "idle", hop = () => "idle", base = 196, pitch = 76 } = {}) {
    const rows = rowsOf(t), leaves = rows.at(-1), out = [], gap = 22, width = leaves.length * (LW + gap) - gap, mid = rows.map(() => ({}));
    leaves.forEach((id, i) => { mid.at(-1)[id] = (W - width) / 2 + i * (LW + gap) + LW / 2; });
    for (let d = rows.length - 2; d >= 0; d--) for (const id of rows[d]) { const k = t.inner[id].kids; mid[d][id] = (mid[d + 1][k[0]] + mid[d + 1][k.at(-1)]) / 2; }
    const y = (d) => base - (rows.length - 1 - d) * pitch;
    rows.slice(0, -1).forEach((row, d) => row.forEach((id) => t.inner[id].kids.forEach((kid, i) => out.push(mark.link(`w${d}_${kid}`, mid[d][id] - IW / 2 + 2 + i * PS, y(d) + NH, mid[d + 1][kid], y(d + 1))))));
    rows.slice(0, -1).forEach((row, d) => row.forEach((id) => {
      const x = mid[d][id] - IW / 2;
      out.push(mark.cell("i" + id, x, y(d), IW, NH, "", { state: node("i" + id) }));
      t.inner[id].keys.forEach((k, i) => out.push(mark.cell("g" + k, x + 4 + i * PS, y(d) + 4, PS - 4, NH - 8, String(k), { size: 14, state: guide(k, id) })));
    }));
    for (const id of leaves) {
      const x = mid.at(-1)[id] - LW / 2, n = t.leaves[id];
      out.push(mark.cell("l" + id, x, base, LW, NH, "", { state: node("l" + id) }));
      n.keys.forEach((k, i) => out.push(mark.cell("k" + k, x + 4 + i * PS, base + 4, PS - 4, NH - 8, k + rec[k], { size: 14, state: look(k, id) })));
      if (n.next != null) out.push(mark.link("next" + id, x + LW + 2, base + NH / 2, x + LW + gap - 2, base + NH / 2, { arrow: true, state: hop(id) }));
    }
    return out;
  }

  // ---------- zadatak ----------
  const CW = 66, rowX = (n, i) => (W - n * CW) / 2 + i * CW + 3;
  const drawRow = (row, rec, y, look) => row.map((k, i) => mark.cell("k" + k, rowX(row.length, i), y, 60, 40, k + rec[k], { size: 17, state: look(k, i) }));
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko je sledeći, kad se list potroši?", height: 330,
    lead: "Iz uređene mape se traže svi zapisi sa ključem od jedne do druge granice. Slika prati čitanje u B-stablu i pokazuje mesto na kom se stalno vraća naviše.",
    article: [
      ["Šta se traži", `
        <p>Uređena mapa: ${code("insert(ključ, vrednost)")}, ${code("get(ključ)")} i ${code("range(od, do)")}, koji daje sve zapise iz opsega <b>redom po ključu</b>. Na slici je zapis slovo uz ključ: prvi upisan je a, drugi b.</p>
        <p>Opseg je najčešće pitanje koje se postavlja bazi: računi od prvog do petnaestog, merenja od podneva do jedan, sledećih pedeset redova na strani.</p>`],
      ["Dva dela posla", `
        <p>Opseg se sastoji od dva različita pitanja. Prvo, <b>gde počinje</b>; to je obična pretraga i u svakom stablu je brza. Drugo, <b>ko je sledeći</b>; to se ponavlja za svaki zapis, pa odlučuje o ceni kad je opseg dugačak.</p>`],
      ["Šta B-stablo ne zna", `
        <p>${page(BTREE, "B-stablo")} drži zapise u svim čvorovima. Između dva susedna lista uvek stoji jedan zapis, i on je u čvoru iznad njih. Zato se posle svakog lista ide gore po taj zapis, pa opet dole. List ne zna ko je posle njega, i mora da se pamti ceo put od korena.</p>`],
      ["Ključno zapažanje", `
        <p>Čvorovi iznad listova imaju dva posla: da usmere pretragu i da čuvaju zapise. Za usmeravanje je dovoljan ključ. Ako <b>svi zapisi siđu u listove</b>, između dva lista više nema nikoga, i list može da pokaže pravo na sledeći.</p>`],
    ],
    frames(input) {
      const { keys, lo, hi } = input, row = sorted(keys), b = btree(keys), v = visitsB(b, input), h = hits(input), f = [], d = shape(b).length;
      const back = v.findIndex((x) => x.back), high = h.filter((k) => shape(b).slice(0, -1).flat().some((id) => b.nodes[id].keys.includes(k)));
      f.push({ kind: "row", row, look: () => "idle", top: "zapisi po ključu", right: `ukupno: ${row.length}`, say: `Mapa ima ${records(row.length)}. Broj je ključ, a slovo je ono što uz njega stoji. Na slici su poređani, a u memoriji mogu da budu bilo gde.` });
      f.push({ kind: "row", row, look: (k) => (inside(input, k) ? "found" : "dim"), top: `traže se ključevi od ${lo} do ${hi}`, right: `u opsegu: ${h.length}`, say: h.length ? `Traže se svi od <b>${lo}</b> do <b>${hi}</b>, redom. To su dva pitanja: gde opseg počinje, i posle svakog zapisa, ko je sledeći.` : `Od ${lo} do ${hi} nema nijednog. I to mora da se utvrdi: nađe se mesto gde bi opseg počeo, i vidi se da je prvi sledeći već prevelik.` });
      f.push({ kind: "tree", b, look: (k) => (inside(input, k) ? "found" : "idle"), visits: [], top: "isti zapisi u B-stablu", right: `nivoa: ${d}`, say: `Isti zapisi u B-stablu sa najviše tri u čvoru. ${high.length ? `Traženi su na više nivoa: ${high.join(", ")} ${high.length === 1 ? "stoji" : "stoje"} <b>iznad</b> listova.` : d > 1 ? "Traženi su ovde svi u listovima, ali zapisa ima i iznad njih." : "Ovde sve staje u jedan čvor, pa muke još nema."}` });
      const until = back < 0 ? v.length : back;
      f.push({ kind: "tree", b, look: (k) => (inside(input, k) ? "found" : "idle"), visits: v.slice(0, until), top: "spuštanje do početka", right: `pročitano čvorova: ${until}`, say: `Početak se nađe običnom pretragom. ${until === 1 ? "Ovde je dovoljan jedan čvor." : `Dole je redom svaki pročitan čvor, zasad njih ${until}.`}` });
      if (back >= 0) {
        f.push({ kind: "tree", b, look: (k) => (inside(input, k) ? "found" : "idle"), visits: v.slice(0, back + 1), top: "list je potrošen", right: `pročitano čvorova: ${back + 1}`, say: "U listu više nema zapisa. Ko je posle njega, u listu ne piše: to zna samo čvor iznad. Zato se ide <b>nazad naviše</b>, u čvor koji je već bio pročitan." });
        const backs = v.filter((x) => x.back).length;
        f.push({ kind: "tree", b, look: (k) => (inside(input, k) ? "found" : "idle"), visits: v, top: "ceo obilazak", right: `povraci naviše: ${backs}`, say: `Do kraja opsega je pročitano čvorova: ${v.length}. Od toga su povraci naviše: ${backs}. Uz to se sve vreme pamti put od korena, jer se bez njega ne zna gde se vratiti.` });
      }
      f.push({ kind: "ask", answer: answerOf(input), top: "šta ako su svi zapisi dole?", say: `Levo je B-stablo: između dva lista stoji zapis 30, i do njega se mora gore. Desno je isti zapis spušten u list, a gore je ostao samo broj koji usmerava. Tada između dva lista <b>nema nikoga</b>, i prvi može da pokaže na drugi. Za opseg iznad, odgovor je ${answerOf(input)}.` });
      return f;
    },
    draw(f, { keys }) {
      const rec = letters(keys);
      if (f.kind === "row") return [...top(f.top, f.right), ...drawRow(f.row, rec, 130, f.look)];
      if (f.kind === "tree") {
        const w = Math.min(70, (W - 16) / Math.max(1, f.visits.length)), last = f.visits.at(-1);
        return [...top(f.top, f.right), ...drawB(f.b, rec, { look: f.look, node: (id) => (last?.at === id ? "active" : "idle") }),
          ...(f.visits.length ? [label("vl", 8, 266, "pročitani čvorovi, redom (piše prvi ključ; narandžasto je povratak naviše)")] : []),
          ...f.visits.map((x, i) => mark.cell("v" + i, 8 + i * w, 276, w - 6, 32, String(f.b.nodes[x.at].keys[0]), { size: 14, state: x.back ? "compare" : i === f.visits.length - 1 ? "active" : "seen" }))];
      }
      const pair = (key, x, ks) => [mark.cell(key, x, 190, 110, 44, ""), ...ks.map((k, i) => mark.cell(`${key}${k}`, x + 6 + i * 50, 196, 46, 32, k, { size: 15, state: k === "30c" ? "found" : "idle" }))];
      return [...top(f.top), label("a", 30, 70, "zapis između dva lista"), mark.cell("p", 130, 90, 62, 40, "30c", { size: 16, state: "compare" }), mark.link("pa", 140, 132, 85, 188), mark.link("pb", 182, 132, 241, 188), ...pair("x", 30, ["10a", "20b"]), ...pair("y", 186, ["40d", "50e"]),
        label("b", 420, 70, "gore samo putokaz"), mark.cell("q", 520, 90, 62, 40, "30", { size: 16, state: "ghost" }), mark.link("qa", 530, 132, 475, 188), mark.link("qb", 572, 132, 656, 188), ...pair("u", 420, ["10a", "20b"]), mark.cell("z", 586, 190, 160, 44, ""), ...["30c", "40d", "50e"].map((k, i) => mark.cell("z" + k, 592 + i * 50, 196, 46, 32, k, { size: 15, state: i ? "idle" : "found" })), mark.link("n", 532, 212, 584, 212, { arrow: true, state: "found" })];
    },
  };

  // ---------- 1. uređen niz ----------
  const bound = (row, ok, from = 0) => { const steps = []; let lo = from, hi = row.length; while (lo < hi) { const mid = (lo + hi) >> 1, yes = ok(row[mid]); steps.push({ lo, hi, mid, yes }); if (yes) lo = mid + 1; else hi = mid; } return { at: lo, steps }; };
  const vec = {
    id: "niz", tab: "1. Uređen niz", name: "Uređen niz", file: "sorted_vec", title: "Opseg je isečak, a upis pomera sve iza sebe", height: 200,
    time: "opseg O(log n + k), upis O(n)", space: "O(n)",
    lead: "Zapisi stoje jedan do drugog, pa „ko je sledeći“ znači sledeće mesto. Za opseg se nađu samo dve granice.",
    pro: "Najbrži opseg i najmanje memorije: rezultat je gotov isečak", con: "Upis u sredinu pomera sve iza sebe, pa je punjenje kvadratno",
    article: [
      ["Ideja", `
        <p>Ključevi su u jednom ${concept("vec", "<code>Vec</code>")}-u, a vrednosti na istim mestima u drugom. Dve ${concept("binarna-pretraga", "binarne pretrage")} nađu prvo mesto čiji ključ nije manji od donje granice i prvo čiji je veći od gornje. Sve između je odgovor.</p>`],
      ["Zašto je ovo donja granica", `
        <p>Posle druge pretrage nema više nikakvog traženja: prolaz je čitanje uzastopnih mesta, a procesor takvo čitanje unapred predvidi. Sam prolaz ne može da bude brži od ovoga; stablo može da dobije samo na traženju početka. Zato ova scena nije tu kao loš primer, nego kao <b>mera</b>: B+ stablo pokušava da joj se približi, a da zadrži brz upis.</p>`],
      ["Gde se lomi", `
        <p>Nov ključ mora da dođe na svoje mesto, i pomera sve iza njega, u oba niza. Pomeranje je brzo po bajtu, ali ga ima za ceo ostatak niza. Kako to izgleda korak po korak je na stranici ${page(BTREE, "B-tree")}; ovde je samo zbir.</p>`],
      ["Kad je ovo dovoljno", `
        <p>Kad se podaci jednom učitaju, urede i posle samo čitaju. Tada se upis ne plaća, i ništa sa ove stranice nije brže. Isto važi kad novi ključevi uvek dolaze na kraj, kao kod vremena merenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "<code>partition_point</code>")} vraća broj početnih elemenata za koje uslov važi, dakle baš granicu. Animacija polovi na klasičan način; biblioteka sme da bira korake drugačije, a granica je ista.</li>
        <li>${code("range")} vraća dva isečka, bez kopiranja i bez iteratora. Dok su pozajmljeni, prevodilac ne dozvoljava upis u mapu.</li>
        <li>Kad su granice obrnute, druga pretraga vrati nulu, pa su isečci prazni.</li></ul>`],
    ],
    frames(input) {
      const { keys, lo, hi } = input, row = sorted(keys), f = [], n = row.length, moved = keys.reduce((s, k, i) => s + keys.slice(0, i).filter((x) => x > k).length, 0);
      f.push({ row, look: () => "idle", top: "sve je na svom mestu", right: `pomeranja pri upisu: ${moved}`, hl: ["self.keys.insert(at, key);", "self.values.insert(at, value);"], say: `Zapisi su već upisani, svaki na svoje mesto. ${moved ? `Usput su drugi zapisi pomereni za jedno mesto ukupno ${moved} ${plural(moved, "put", "puta", "puta")}.` : "Stizali su uzlazno, pa niko nije morao da se pomeri."}` });
      const a = bound(row, (k) => k < lo), z = bound(row, (k) => k <= hi, a.at);
      a.steps.forEach((s, i) => f.push({ row, look: (_, j) => (j === s.mid ? "active" : j < s.lo || j >= s.hi ? "dim" : "idle"), top: `gde počinje: prvi koji nije manji od ${lo}`, right: `poređenja: ${i + 1}`, hl: [".partition_point(|&key| key < from);"], say: `Na sredini preostalog dela je ${row[s.mid]}. ${s.yes ? `Manji je od ${lo}, pa je početak desno od njega.` : `Nije manji od ${lo}, pa je početak tu ili levo.`}` }));
      z.steps.forEach((s, i) => f.push({ row, look: (_, j) => (j === s.mid ? "active" : j < s.lo || j >= s.hi ? "dim" : "idle"), top: `gde se završava: prvi veći od ${hi}`, right: `poređenja: ${a.steps.length + i + 1}`, hl: [".partition_point(|&key| key <= to);"], say: `Druga granica se traži samo desno od prve. ${row[s.mid]} ${s.yes ? `nije veći od ${hi}, pa pripada opsegu, i kraj je desno.` : `je veći od ${hi}, pa je kraj tu ili levo.`}` }));
      f.push({ row, look: (k) => (inside(input, k) ? "found" : "dim"), top: `opseg: ${records(z.at - a.at)}`, right: `poređenja: ${a.steps.length + z.steps.length}`, hl: ["(&self.keys[inside.clone()], &self.values[inside])"], say: z.at > a.at ? `Od mesta ${a.at} do ${z.at - 1} su svi traženi, jedan do drugog. Čita se redom, bez ijednog novog pitanja.` : "Obe granice su na istom mestu, pa je isečak prazan." });
      const small = row[0] - 1;
      f.push({ row: [small, ...row], fresh: small, look: (k) => (k === small ? "active" : "compare"), top: `a šta ako sada stigne ${small}?`, right: `pomeranja: ${n}`, answer: answerOf(input), hl: ["self.keys.insert(at, key);", "self.values.insert(at, value);"], say: `Cena je u upisu. Najmanji ključ ide na početak, pa se pomera sve iza njega; pomeranja: ${n}. Sa milion zapisa to je milion pomeranja u svakom od dva niza, za jedan upis. Odgovor na pitanje je bio: ${answerOf(input)}.` });
      return f;
    },
    draw(f, { keys }) {
      const rec = letters(keys), w = Math.min(CW, 62), n = f.row.length;
      return [...top(f.top, f.right), ...f.row.map((k, i) => mark.cell("k" + k, (W - n * w) / 2 + i * w + 3, 80, w - 6, 40, k === f.fresh ? String(k) : k + rec[k], { size: 16, sub: String(i), state: f.look(k, i) }))];
    },
  };

  // ---------- 2. B-stablo ----------
  const bt = {
    id: "bstablo", tab: "2. B-stablo", name: "B-stablo", file: "b_tree", title: "Obilazak pamti ceo put, i stalno se vraća", height: 390,
    time: "O(log n + k)", space: "O(n)",
    lead: "Zapisi su u svim čvorovima. Obilazak po redu je moguć, ali uz spisak čvorova od korena do trenutnog mesta.",
    pro: "Zapis blizu vrha se nađe ranije; nijedan ključ se ne ponavlja", con: "Posle svakog lista povratak naviše; obilazak nosi ceo put sa sobom",
    article: [
      ["Ideja", `
        <p>Građa je ista kao na stranici ${page(BTREE, "B-tree")}, gde je objašnjeno i deljenje. Jedina razlika je što uz svaki ključ stoji i vrednost, i to <b>u svakom čvoru</b>. Kad se pun čvor podeli, srednji zapis ceo prelazi u roditelja.</p>`],
      ["Kako se ide redom", `
        <p>Redosled je: sve ispod levog deteta, pa zapis u čvoru, pa sve ispod sledećeg deteta. Da bi se to nastavilo sa bilo kog mesta, pamti se put: ${code("path")} je spisak parova (čvor, dokle se u njemu stiglo). Na vrhu spiska je čvor iz kog se upravo čita.</p>
        <p>Tri pravila opisuju ceo obilazak. Ima još zapisa u čvoru: daj sledeći. Čvor nije list: posle datog zapisa siđi do prvog lista desno od njega. Čvor je potrošen: skini ga sa spiska i nastavi u roditelju.</p>`],
      ["Zašto je složenost ipak dobra", `
        <p>Kroz svaku vezu se prođe najviše jednom nadole i jednom naviše, pa je obilazak k zapisa i ovde O(log n + k). Povratak naviše nije u logaritmu, nego u stalnoj ceni po zapisu: posle svakog zapisa se pita da li je čvor potrošen, da li je list, i da li treba silaziti.</p>`],
      ["Gde je bolje od B+ stabla", `
        <p>${code("get")} sme da stane čim nađe ključ, i pre lista. To zvuči kao velika prednost, ali nije: u čvoru sa 32 deteta je iznad listova samo oko jedan od dvadesetak zapisa, pa skoro sve pretrage ipak stignu do dna.</p>`],
      ["Zamka", `
        <p>Obilazak drži brojeve čvorova i mesta u njima. Jedan upis usred obilaska može da podeli čvor i pomeri zapise, pa bi sve zapamćeno pokazivalo na pogrešno mesto. U Rustu to ne može da se desi slučajno: ${code("Range")} pozajmljuje stablo, i ${code("insert")} se dok on postoji ne prevodi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("impl Iterator for Range")} traži samo ${code("next")}, a petlja, zbir i sve ostalo dolazi besplatno; vidi ${page("rust_patterns/custom_iterator", "Custom iterator")}.</li>
        <li>${code("path")} je ${code("Vec")}, pa svaki upit zauzme malo memorije na heap-u. Mogao bi da bude niz stalne dužine, jer je visina mala.</li>
        <li>Standardni ${concept("btreemap", "<code>BTreeMap</code>")} je takođe B-stablo sa zapisima u svim čvorovima. Prema izvornom kodu, umesto spiska čvorova svaki čvor zna svog roditelja.</li></ul>`],
    ],
    frames(input) {
      const { keys, lo } = input, b = btree(keys), rec = letters(keys), f = [], out = [];
      let reads = 0, ups = 0, toldUp = false, toldOut = false;
      const snap = (o) => f.push({ b, path: [], out: [...out], right: `pročitano čvorova: ${reads}`, ...o });
      const name = (id) => `[${b.nodes[id].keys.join(" ")}]`;
      snap({ top: "B-stablo sa svim zapisima", hl: ["values: [u64; M],"], say: `Stablo je već napravljeno. Zapis uz ključ stoji u svakom čvoru, i u onima iznad listova. Dole će pisati put koji obilazak pamti.` });
      walkB(b, input, (what, o) => {
        const path = o.path.map((p) => ({ ...p }));
        if (what === "down") { reads++; snap({ path, at: o.at, top: o.next ? "silazak do sledećeg po redu" : `traži se početak, ${lo}`, hl: o.next ? ["let mut kid = node.kids[*slot];", "kid = self.tree.nodes[kid as usize].kids[0];"] : ["path.push((at, slot));", "let slot = node.slot(from);"], say: o.next ? `Sledeći po veličini je skroz levo ispod sledećeg deteta. Silazi se u čvor ${name(o.at)}, i on se dodaje na put.` : `U čvoru ${name(o.at)} manjih od ${lo} ima ${o.slot}. ${o.last ? "Tu počinje čitanje." : `Silazi se u dete ${o.slot}, a ovaj čvor <b>ostaje zapamćen</b>, jer će se kroz njega vraćati.`}` }); }
        if (what === "out") { out.push(o.key); snap({ path, at: o.at, key: o.key, top: `izlazi ${o.key}${rec[o.key]}`, hl: ["let item = (node.keys[*slot], node.values[*slot]);", "*slot += 1;"], say: toldOut ? `Izlazi ${o.key}${rec[o.key]}.${b.nodes[o.at].kids.length ? " Ovaj zapis je iznad listova, pa posle njega sledi silazak." : ""}` : `Prvi u opsegu je ${o.key}, sa zapisom ${rec[o.key]}. Mesto u čvoru se pomera za jedan.` }); toldOut = true; }
        if (what === "up") { if (o.at != null) reads++; ups++; snap({ path, at: o.at, gone: o.from, top: "čvor je potrošen", hl: ["self.path.pop();"], say: o.at == null ? `Čvor ${name(o.from)} je potrošen, a iznad njega nema nikoga. Prošlo se kroz celo stablo.` : toldUp ? `Čvor ${name(o.from)} je potrošen. Opet nazad naviše, u ${name(o.at)}.` : `U čvoru ${name(o.from)} više nema ničega, a u njemu ne piše ko je sledeći. Skida se sa puta, i <b>ponovo se čita</b> čvor iznad: ${name(o.at)}.` }); toldUp = true; }
        if (what === "stop") snap({ path, at: o.at, stop: o.key, top: `${o.key} je iza kraja opsega`, hl: ["if item.0 > self.to {"], say: `Sledeći je ${o.key}, a to je više od ${input.hi}. Obilazak staje.` });
      });
      snap({ done: true, top: "kraj", right: `pročitano čvorova: ${reads}, povrataka: ${ups}`, answer: answerOf(input), hl: ["path: Vec<(u32, usize)>,"], say: `Izašlo zapisa: ${out.length}. Pročitano čvorova: ${reads}, računajući i ponovljene. Naviše se ne ide zato što nešto nije nađeno, nego zato što redosled ide kroz roditelje.` });
      return f;
    },
    draw(f, { keys }) {
      const rec = letters(keys), on = new Set(f.path.map((p) => p.at));
      return [...top(f.top, f.right), ...drawB(f.b, rec, { look: (k) => (f.stop === k ? "compare" : f.key === k ? "active" : f.out.includes(k) ? "found" : f.done ? "dim" : "idle"), node: (id) => (f.at === id ? "active" : f.gone === id ? "ghost" : on.has(id) ? "seen" : "idle") }),
        label("pl", 8, 262, "path: zapamćen put, od korena do trenutnog čvora"),
        ...(f.path.length ? f.path.map((p, i) => mark.cell("p" + i, 8 + i * 170, 272, 160, 30, f.b.nodes[p.at].keys.join(" "), { size: 14, sub: `mesto ${p.slot} od ${f.b.nodes[p.at].keys.length}`, state: i === f.path.length - 1 ? "active" : "seen" })) : [label("pe", 8, 292, "prazan")]), ...drawOut(f.out, rec, 346)];
    },
  };

  // ---------- 3. B+ stablo ----------
  const plus = {
    id: "bplus", tab: "3. B+ stablo", name: "B+ stablo", file: "b_plus_tree", title: "Zapisi dole, putokazi gore, a listovi u nizu", height: 330, best: true,
    time: "O(log n + k)", space: "O(n)",
    lead: "Čvorovi iznad listova sadrže samo ključeve za usmeravanje. Svaki list zna sledeći, pa se kroz stablo prolazi jednom, a dalje se ide pravo.",
    pro: "Posle prvog lista čitanje ide samo udesno; mesto u obilasku su dva broja; upis je O(log n)", con: "Pretraga uvek ide do lista; neki ključevi su upisani dvaput; upis mora da održava i vezu",
    article: [
      ["Ideja", `
        <p>Postoje dve vrste čvorova. ${code("Leaf")} ima ključeve, vrednosti i broj sledećeg lista. ${code("Inner")} ima samo ključeve i decu, i ti ključevi su <b>putokazi</b>: levo od putokaza 30 su svi manji od 30, a desno 30 i svi veći.</p>
        <p>Opseg se zato čita ovako: jednom se siđe do lista u kom bi bila donja granica, a posle se ide od lista do lista, dok se ne naiđe na ključ iznad gornje granice.</p>`],
      ["Šta se menja u deljenju", `
        <p>Deljenje na putu nadole i rast od korena su isti kao u ${page(BTREE, "B-stablu")}. Razlika je u tome šta ide gore.</p>
        <ul><li><b>List:</b> prvi ključ desne polovine se <b>prepiše</b> gore. Zapis ostaje u listu, jer gore zapisa ne sme da bude.</li>
        <li><b>Čvor putokaza:</b> srednji ključ se <b>premesti</b> gore, kao u B-stablu. Tu iza njega ne stoji zapis, pa nema šta da ostane dole.</li></ul>
        <p>Ko u listu premesti ključ umesto da ga prepiše, izgubi zapis. Ko ga u čvoru putokaza prepiše umesto da ga premesti, dobije suvišan putokaz i jedno dete manje nego što treba.</p>`],
      ["Zašto je niz listova uvek ispravan", `
        <p>Veza se menja samo kad se list deli. Nov list uzme vezu starog, a stari pokaže na nov: isto kao umetanje u ${concept("povezana-lista", "povezanu listu")} iza poznatog čvora. Nov list ima ključeve veće od starog, a manje od svega što je iza njega, pa redosled ostaje tačan. Test posle svakog punjenja poredi niz listova sa redosledom kroz stablo.</p>`],
      ["Zamke", `
        <ul><li><b>Jednakost ide desno.</b> U čvoru putokaza se broje ključevi ${code("<=")} traženog, a u listu ${code("<")}. Kad se to pomeša, ključ koji je jednak putokazu se traži u levom listu, gde ga nema.</li>
        <li><b>Početak može da bude iza poslednjeg zapisa u listu.</b> Za opseg od 35 kad list ima 20 i 30, prvi zapis je tek u sledećem listu. Zato ${code("next")} prvo proveri da li je list potrošen, pa tek onda čita.</li>
        <li><b>Putokaz nije dokaz.</b> Ključ gore ne znači da zapis postoji: posle brisanja putokaz ostaje. ${code("get")} zato uvek silazi do lista. Slika je u tabu „Dublje“.</li></ul>`],
      ["Složenost", `
        <p>Do prvog lista ima ${code("height")} koraka, uvek isto. Čitanje k zapisa dalje dodirne najviše oko 2k / M + 2 lista, jer je bez brisanja svaki list bar napola pun. Za ${code("M = 32")} i sto zapisa to je najviše osam listova, a put od korena se plati samo jednom.</p>`],
      ["Brisanje", `
        <p>${code("remove")} briše samo u listu, i ništa ne spaja. Ovde je to lako baš zato što zapisa iznad nema: ne treba tražiti zamenu za ključ koji razdvaja decu. Cena je što listovi mogu da ostanu poluprazni ili prazni. Ako se mnogo briše, stablo povremeno treba napraviti iznova, ili dopisati spajanje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Listovi i čvorovi iznad njih su u dva odvojena ${code("Vec")}-a, pa nema ni ${code("enum")}-a ni polja koje bi u jednoj vrsti stajalo prazno. Koji je broj na redu, zna se po nivou: do lista ima tačno ${code("height")} koraka.</li>
        <li>${code("END")} je ${code("u32::MAX")}. ${code("get")} na tom mestu vrati ${code("None")}, a ${code("?")} završi obilazak bez posebne provere.</li>
        <li>${code("Range")} drži i pozajmicu trenutnog lista, da ga ne bi tražio po broju za svaki zapis.</li></ul>`],
    ],
    frames(input) {
      const { keys, lo, hi } = input, t = bplus(), rec = letters(keys), f = [], out = [], told = {};
      const snap = (o) => f.push({ t: t.copy(), out: [...out], right: `listova: ${t.leaves.length}, putokaza: ${t.inner.reduce((s, n) => s + n.keys.length, 0)}`, ...o });
      snap({ top: "prazno stablo", hl: ["leaves: vec![first],"], say: "Na početku postoji samo jedan prazan list, i on je koren. U list staju četiri zapisa." });
      keys.forEach((key, i) => t.insert(key, (what, o) => {
        const adding = `dodaje se ${key}${rec[key]}`;
        if (what === "put") { snap({ top: adding, fresh: key, hl: ["leaf.keys[slot] = key;", "leaf.values[slot] = value;"], say: i ? `${key}${rec[key]} ide u svoj list.` : `Prvi zapis, ${key}${rec[key]}. Dok sve staje u jedan list, nema ni putokaza.` }); return; }
        const nodes = o.level ? [`i${o.left}`, `i${o.right}`] : [`l${o.left}`, `l${o.right}`], grew = what === "root" ? ` Iznad nije bilo nikoga, pa je nastao nov koren, i svi listovi su za nivo dublji.` : "";
        if (!o.level) { snap({ top: `${adding}: list se deli`, up: o.up, nodes, hop: o.left, hl: ["self.leaves.push(Leaf {", "std::mem::replace(&mut left.next, new);", "(keys[0], new)"], say: told.leaf ? `Pun list se deli, a ${o.up} se prepisuje gore. Nov list ulazi u niz odmah iza starog.${grew}` : `Put za ${key} vodi u pun list, pa se on deli na dva. Prvi ključ desnog lista, <b>${o.up}</b>, se <b>prepisuje</b> gore kao putokaz, a zapis ${o.up}${rec[o.up]} ostaje dole. Levi list odmah pokazuje na nov.${grew}` }); told.leaf = true; }
        else { snap({ top: `${adding}: deli se čvor putokaza`, up: o.up, nodes, hl: ["let up = left.keys[half - 1];", "(up, new)"], say: `Pun je i čvor putokaza. I on se deli, ali se ${o.up} sada <b>premešta</b> gore: to je samo broj, i ne treba na dva mesta.${grew}` }); }
      }));
      let at = t.root, reads = 0; const path = [];
      const go = (o) => snap({ path: [...path], right: `pročitano čvorova: ${reads}`, ...o });
      for (let level = t.height; level > 0; level--) {
        const slot = t.slotOf(at, lo), n = t.inner[at]; path.push("i" + at); reads++;
        go({ top: `traži se početak, ${lo}`, at: "i" + at, less: n.keys.slice(0, slot), hl: ["at = node.kids[node.slot(key)];"], say: `${path.length === 1 ? "Stablo je gotovo, sada opseg. " : ""}Putokaza koji nisu veći od ${lo}: ${slot}. Silazi se u dete ${slot}, i ovaj čvor <b>više neće trebati</b>.` });
        at = n.kids[slot];
      }
      let slot = t.leaves[at].keys.filter((k) => k < lo).length, first = true;
      for (;;) {
        const n = t.leaves[at], more = n.keys.slice(slot).filter((k) => k <= hi), over = n.keys.slice(slot).find((k) => k > hi);
        path.push("l" + at); reads++; out.push(...more);
        go({ top: first ? "prvi list" : "sledeći list", at: "l" + at, stop: over, now: more, hl: [...(more.length ? ["let value = self.leaf.values[self.slot];", "self.slot += 1;"] : []), ...(over != null ? ["if key > self.to {"] : []), ...(!more.length && over == null ? ["while self.slot == self.leaf.len {"] : [])], say: `${first ? `Ovde bi bio ključ ${lo}.${slot ? ` Manjih od njega: ${slot}, i oni se preskaču.` : ""} ` : ""}${more.length ? `Redom ${plural(more.length, "izlazi", "izlaze", "izlazi")} ${more.map((k) => k + rec[k]).join(", ")}.` : over == null ? "U ovom listu nema ničega iz opsega." : ""} ${over != null ? `${over} je veće od ${hi}, pa je to kraj.` : ""}`.trim() });
        first = false;
        if (over != null) break;
        if (n.next == null) { go({ top: "nema sledećeg lista", at: "l" + at, last: true, hl: ["self.leaf = self.leaves.get(self.leaf.next as usize)?;"], say: "Iza ovog lista nema nikoga, pa se obilazak završava." }); break; }
        go({ top: "pravo na sledeći list", at: "l" + n.next, hop: at, hl: ["self.leaf = self.leaves.get(self.leaf.next as usize)?;", "self.slot = 0;"], say: told.hop ? "List je potrošen, i opet se ide pravo na sledeći." : `List je potrošen, a u njemu piše ko je sledeći. Prelazi se <b>pravo udesno</b>, bez povratka naviše i bez zapamćenog puta.` });
        told.hop = true; at = n.next; slot = 0;
      }
      const other = visitsB(btree(keys), input).length;
      go({ done: true, top: "kraj", right: `pročitano čvorova: ${reads}`, answer: answerOf(input), hl: ["leaves: &'a [Leaf<M>],", "leaf: &'a Leaf<M>,"], say: `Izašlo zapisa: ${out.length}. Pročitano čvorova: ${reads}, a u B-stablu na istom unosu ${other}${reads > other ? ": ovde je B-stablo prošlo bolje, jer je opseg kratak, a silaz ovde uvek ide do lista" : ""}. Mesto u obilasku su samo list i broj u njemu.` });
      return f;
    },
    draw(f, { keys }) {
      const rec = letters(keys), on = new Set(f.path ?? []);
      return [...top(f.top, f.right), ...drawPlus(f.t, rec, {
        look: (k) => (f.stop === k ? "compare" : f.fresh === k || f.now?.includes(k) ? "active" : f.up === k && f.nodes[0][0] === "l" ? "compare" : f.out.includes(k) ? "found" : f.done ? "dim" : "idle"),
        guide: (k, id) => (f.up === k ? "active" : f.at === "i" + id ? (f.less.includes(k) ? "seen" : "compare") : "ghost"),
        node: (id) => (f.at === id ? "active" : f.nodes?.includes(id) ? "found" : on.has(id) ? "seen" : "idle"), hop: (id) => (f.hop === id ? "active" : "idle"),
      }), label("lg", 8, 262, f.last ? "poslednji list nema vezu dalje" : "puno: zapis u listu, isprekidano: putokaz, strelica: sledeći list"), ...drawOut(f.out, rec, 284)];
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["sorted", "uređen niz"], ["b_tree", "B-stablo"], ["b_plus", "B+ stablo"], ["std", "BTreeMap"]];
  const compare = {
    nLabel: "broj zapisa u mapi",
    layouts: [["opseg", "opseg od oko 100 zapisa"], ["ceo", "svi zapisi redom, po zapisu"], ["jedan", "jedan ključ"], ["dodavanje", "dodavanje, nasumičan red"]],
    benchNote: "Nanosekunde. <b>Opseg</b> je vreme jednog upita koji sabere oko 100 vrednosti od nasumičnog mesta, <b>jedan ključ</b> jednog traženja, a kod ostala dva je vreme po zapisu. Ključ je <code>u32</code>, vrednost <code>u64</code>, a ključevi su dodavani nasumičnim redom. Oba stabla imaju <code>M = 32</code>. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Gde kolona nema broj, punjenje niza bi trajalo predugo. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: B+ stablo",
    verdict(bench, num) {
      const N = 100000, B = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns == null ? "nije mereno" : ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${r(other / mine)} puta brže` : mine / other >= 1.1 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const get = (key, n) => at(bench[key], n), range = get("opseg", N), one = get("jedan", N), oneB = get("jedan", B), add = get("dodavanje", N), mem = get("memorija", B), all = get("ceo", N);
      const row = (name, x, show = t) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      const wide = (name, k) => `<tr><td>${name}</td>${["opseg", "jedan", "dodavanje"].map((key) => `<td>${t(get(key, B)[k])}</td>`).join("")}<td>${r(mem[k])}</td></tr>`;
      return `<p>Sva tri stabla upisuju u O(log n), a niz u O(n). Među stablima, B+ stablo na ${num(N)} zapisa čita opseg ${versus(range.b_plus, range.b_tree)} od B-stabla sa istom širinom čvora, a ${versus(range.b_plus, range.std)} od ${code("BTreeMap")}. Kod prolaza kroz sve zapise je ${versus(all.b_plus, all.b_tree)} od B-stabla.</p>
        <table><thead><tr><th>n = ${num(N)}</th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${row("opseg od oko 100", range)}${row("ceo prolaz, po zapisu", all)}${row("jedan ključ", one)}${row("dodavanje", add)}${row(`bajtova po zapisu, n = ${num(B)}`, mem, r)}</tbody></table>
        <ul><li><b>Gde gubi, opseg bez upisa:</b> uređen niz isti opseg čita za ${t(range.sorted)}, a B+ stablo za ${t(range.b_plus)}; ceo prolaz je po zapisu ${t(all.sorted)} prema ${t(all.b_plus)}. Ako se podaci posle učitavanja ne menjaju, uzmi niz. Čim se menjaju: upis u niz na ${num(N)} zapisa traje ${t(add.sorted)}, a ovde ${t(add.b_plus)}.</li>
        <li><b>Gde ne dobija ništa, jedan ključ:</b> prema B-stablu je na ${num(N)} zapisa ${versus(one.b_plus, one.b_tree)}, i na ${num(B)} ${versus(oneB.b_plus, oneB.b_tree)}. Ko nikad ne čita opseg, ne treba mu ni ova struktura, nego ${page("data_structures/hash_map", "heš mapa")}.</li>
        <li><b>Memorija:</b> na ${num(B)} zapisa je ${r(mem.b_plus)} bajtova po zapisu, prema ${r(mem.b_tree)} u B-stablu i ${r(mem.std)} u ${code("BTreeMap")}. Deo toga je prazno mesto koje oba stabla ovde drže u ${code("Vec")}-u za rast; ${code("BTreeMap")} svaki čvor zauzima posebno.</li>
        <li><b>U stvarnom programu</b> prvo ide ${code("BTreeMap::range")}: gotov je, ume da briše i radi sa svakim uređenim ključem. Sopstveno B+ stablo se isplati kad su čitanja opsega najveći deo posla, ili kad su čvorovi strane na disku.</li></ul>
        <p>Isto B+ stablo sa različitom širinom čvora, na ${num(B)} zapisa:</p>
        <table><thead><tr><th>širina</th><th>opseg</th><th>jedan ključ</th><th>dodavanje</th><th>bajtova po zapisu</th></tr></thead><tbody>
        ${wide("M = 8", "w8")}${wide("M = 16", "w16")}${wide("M = 32 (izabrano)", "b_plus")}${wide("M = 128", "w128")}</tbody></table>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U opsegu od sto zapisa ulaze i silaz do početka i samo čitanje. Kad je mapa mala, silaz je manji deo vremena, i vidi se skoro samo korak „ko je sledeći“. Kad je mapa velika, sve više se čeka da čvorovi stignu iz glavne memorije, a to čekanje imaju oba stabla.</p>
        <p>B-stablo ovde ne gubi zbog broja pročitanih čvorova: sa 32 deteta je povratak naviše redak. Gubi zato što posle <b>svakog</b> zapisa mora da pita da li je čvor list i da li treba silaziti, i zato što put drži u posebnom spisku na heap-u.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>uređen niz</th><th>B-stablo</th><th>B+ stablo</th></tr></thead><tbody>
        <tr><td>sledećih 50 redova posle zadatog ključa</td><td>jedna pretraga i isečak</td><td>silaz i obilazak sa putem</td><td>silaz i nekoliko listova</td></tr>
        <tr><td>opseg od većeg ka manjem</td><td>isti isečak, unazad</td><td>isti obilazak, u ogledalu</td><td>treba i veza ka prethodnom listu</td></tr>
        <tr><td>brisanje</td><td>${code("Vec::remove")}, O(n)</td><td>više slučajeva, vidi ${page(BTREE, "B-tree")}</td><td>brisanje u listu; spajanje po želji</td></tr>
        <tr><td>vrednost od nekoliko stotina bajtova</td><td>pomeranje je još skuplje</td><td>čvorovi iznad se napune zapisima, i stablo je više</td><td>samo listovi rastu</td></tr>
        <tr><td>svi podaci stižu odjednom, uređeni</td><td>samo se prepišu</td><td>dodaju se jedan po jedan</td><td>listovi se napune redom, pa se iznad njih dopišu putokazi</td></tr></tbody></table>`],
      ["Ko ovo koristi", `
        <ul><li><b>SQLite</b> ima obe vrste. Prema opisu njegovog formata fajla, stabla tabela sve podatke drže u listovima, a unutrašnje strane imaju samo ključeve i pokazivače na decu. Stabla indeksa nemaju poseban podatak uz ključ.</li>
        <li><b>PostgreSQL</b> u svakoj strani indeksa čuva vezu ka desnom i ka levom susedu, a stranu izbacuje iz stabla tek kad ostane potpuno prazna. To piše u ${code("README")} fajlu uz njegov izvorni kod.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Spajanje posle brisanja.</b> Pravila su ista kao u B-stablu, i opisana su na ${page(BTREE, "njegovoj stranici")}.</li>
        <li><b>Veza ka prethodnom listu.</b> Još jedan broj u listu, za čitanje unazad. Pri deljenju se tada menja i list desno od novog.</li>
        <li><b>Skip list.</b> Najniži nivo joj je takođe povezan niz svih zapisa, pa opseg čita na isti način, ali po jedan zapis u čvoru: ${page("data_structures/skip_list", "Skip list")}.</li>
        <li><b>LSM tree.</b> Opseg mora da spaja nekoliko uređenih delova odjednom: ${page("data_structures/lsm_tree", "LSM tree")}.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  // Strana od 4 KB, ključ i broj strane po 4 bajta, zapis 100 bajtova.
  const PAGE = 4096, KEY = 4, KID = 4, REC = 100, MANY = 1e8;
  const perB = Math.floor((PAGE - KID) / (KEY + REC + KID)), perI = Math.floor((PAGE - KID) / (KEY + KID)), perL = Math.floor((PAGE - KID) / (KEY + REC));
  const levelsB = () => { let h = 1; while ((perB + 1) ** h - 1 < MANY) h++; return h; }, levelsP = () => { let h = 1; while (perL * (perI + 1) ** (h - 1) < MANY) h++; return h; };
  const small = (keys, leaves) => ({ inner: [{ keys, kids: leaves.map((_, i) => i) }], leaves: leaves.map((k, i) => ({ keys: k, next: i + 1 < leaves.length ? i + 1 : null })), root: 0, height: 1 });
  const REC5 = letters([10, 20, 30, 40, 50, 60, 70]);
  const figures = {
    "Zašto su putokazi sitni": {
      label: `Strana od 4 KB; ključ i broj strane po ${KEY} bajta, zapis ${REC} bajtova`, height: 270,
      frames: () => [
        { n: 1, say: `Čvor na disku je jedna strana, na primer 4 KB. U B-stablu uz svaki ključ stoji i ceo zapis, pa ih u stranu stane samo <b>${perB}</b>.` },
        { n: 2, say: `U čvoru B+ stabla iznad listova su samo ključ i broj strane, zajedno 8 bajtova. U istu stranu ih stane <b>${perI}</b>, pa jedan pogled bira među ${perI + 1} dece.` },
        { n: 3, say: `List nosi zapise, pa ih ima ${perL}, otprilike koliko i čvor B-stabla. Ali listovi su samo jedan nivo, a širina svih ostalih nivoa određuje visinu.` },
        { n: 4, say: `Za sto miliona zapisa, sa punim čvorovima, B-stablo ima <b>${levelsB()}</b> nivoa, a B+ stablo <b>${levelsP()}</b>. Svaki nivo je jedno čitanje sa diska, osim gornjih, koji ostaju u memoriji.` },
      ],
      draw: (f) => [["čvor B-stabla", perB, "zapisa", "compare"], ["B+ stablo, iznad listova", perI, "putokaza", "found"], ["B+ stablo, list", perL, "zapisa", "active"]].slice(0, f.n).flatMap(([name, n, what, state], i) => [label("n" + i, 16, 34 + i * 66, name), mark.cell("b" + i, 16, 44 + i * 66, Math.round((n / perI) * 560), 30, "", { state }), strong("v" + i, 28 + Math.round((n / perI) * 560), 65 + i * 66, `${n} ${what}`)]).concat(f.n > 3 ? [strong("h", 16, 250, `sto miliona zapisa: ${levelsB()} nivoa prema ${levelsP()}`)] : []),
    },
    "Brisanje i stari putokaz": {
      label: "Briše se ključ koji je ujedno i putokaz", height: 240,
      frames: () => [
        { t: small([30, 50], [[10, 20], [30, 40], [50, 60, 70]]), hot: 30, top: "briše se 30", say: "Ključ 30 je na dva mesta: kao zapis u listu, i kao putokaz iznad." },
        { t: small([30, 50], [[10, 20], [40], [50, 60, 70]]), guide: 30, top: "zapis je obrisan, putokaz je ostao", say: "Brisanje je diralo samo list. Putokaz 30 i dalje važi: levo su manji od 30, a desno nisu. <b>Putokaz ne mora da postoji kao ključ.</b>" },
        { t: small([30, 50], [[10, 20], [40], [50, 60, 70]]), guide: 30, at: "l1", top: "traži se 30", say: "Pretraga za 30 naiđe na putokaz 30, ali tu ne sme da stane. Ide desno, u listu nalazi samo 40, i tek to je odgovor: ključa nema." },
        { t: small([30, 50], [[10, 20], [], [50, 60, 70]]), at: "l1", top: "obrisan je i 40", say: "List je ostao prazan, i to je dozvoljeno. Pretraga u njemu ne nađe ništa, a obilazak ga preskoči. Zato je u kodu <code>while</code>, a ne <code>if</code>: praznih može da bude i više zaredom." },
        { t: small([30, 50], [[10, 20], [30], [50, 60, 70]]), hot: 30, top: "30 je ponovo upisan", say: "Kad 30 ponovo stigne, putokaz ga odvede u isti list. Ništa nije trebalo popravljati." },
      ],
      draw: (f) => [...top(f.top), ...drawPlus(f.t, REC5, { base: 160, pitch: 90, look: (k) => (k === f.hot ? "active" : "idle"), guide: (k) => (k === f.guide ? "compare" : k === f.hot ? "active" : "ghost"), node: (id) => (id === f.at ? "active" : "idle") })],
    },
  };
  const deep = {
    title: "B+ tree: podela na putokaze i zapise", figures,
    article: [
      ["Problem", `
        <p>Uređena mapa ima dva korisnika. Jedan traži jedan ključ, i zanima ga samo koliko je put dugačak. Drugi čita redom, i zanima ga samo koliko košta korak do sledećeg. B-stablo je pravljeno za prvog. B+ stablo prvom ne odmaže mnogo, a drugom daje skoro niz.</p>`],
      ["Zašto su putokazi sitni", `
        <p>Koliko dece čvor ima, zavisi od toga koliko mesta zauzme jedan red u njemu. Kad u čvorovima iznad listova nema zapisa, veličina zapisa više ne utiče na širinu, pa ni na visinu stabla. Što je zapis veći, razlika je veća. U merenju na ovoj stranici zapis ima samo osam bajtova, pa se ta prednost jedva vidi; na strani diska sa redom tabele je glavni razlog.</p>`],
      ["Brisanje i stari putokaz", `
        <p>Putokaz je granica, a ne ključ. Mora da bude veći od svega levo i ne veći od bilo čega desno, i to je sve. Zato brisanje zapisa ne mora da ga dira, a zato i može da se izabere <b>kraći</b> putokaz: između reči „jabuka“ i „kruška“ dovoljno je slovo „k“. Baze sa tekstualnim ključevima tako dobijaju još šire čvorove.</p>
        <p>Test ${code("remove_leaves_the_signpost")} proverava baš ovaj slučaj, a ${code("remove_same_as_std")} briše dok svi listovi ne ostanu prazni, i posle svake grupe koraka poredi obilazak sa ${code("BTreeMap")}.</p>`],
      ["Nastavak od mesta", `
        <p>Spisak se često čita po stranama: prvo pedeset redova, pa na zahtev još pedeset. Između dva zahteva neko može da upiše nov red, pa se list i mesto u njemu ne smeju čuvati. Čuva se <b>poslednji viđen ključ</b>, a sledeća strana je nov opseg od njega. To košta jedan silaz, i ne preskače i ne ponavlja redove, za razliku od „preskoči prvih 5.000“, koje uz to mora da pređe svih 5.000.</p>`],
      ["Analogija", `
        <p>Registratori na polici i natpisi na krajevima polica. Na natpisu piše od kog broja počinje polica, i na njemu nema nijednog dokumenta. Kad se nađe prvi registrator, ostali se uzimaju redom, bez vraćanja do natpisa. Ako se neki dokument baci, natpis ostaje tačan. U B-stablu bi poneki dokument visio na samom natpisu, i ko čita redom, morao bi svaki put da se vrati do njega.</p>`],
      ["Kako se implementira", `
        <ol><li>Kreni od B-stabla i razdvoj dve vrste čvorova; zapis ostavi samo u listu.</li>
        <li>Odredi stranu za jednakost, i drži je se svuda: ovde jednak ključ ide desno.</li>
        <li>Napiši dva deljenja: list prepisuje ključ gore, čvor putokaza ga premešta.</li>
        <li>U deljenju lista prevedi vezu: nov uzima staru, a stari pokazuje na nov.</li>
        <li>Testiraj sa ${code("M = 4")}, jer se tada sve deli često, i poredi obilazak kroz veze sa obilaskom kroz stablo.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> obilazak je dva broja, pa ne zauzima memoriju i lako se pravi.</li>
        <li><b>Za:</b> visina ne zavisi od veličine zapisa.</li>
        <li><b>Za:</b> brisanje dira samo listove.</li>
        <li><b>Protiv:</b> nijedna pretraga ne može da stane ranije.</li>
        <li><b>Protiv:</b> uzlazan ulaz ostavlja listove napola pune, jer se list deli po sredini, a u levu polovinu više niko ne upisuje.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page(BTREE, "B-tree")}</b>: odakle širina, deljenje i rast od korena, i kako se spajaju čvorovi.</li>
        <li><b>${page("data_structures/lsm_tree", "LSM tree")}</b>: izmena se ne upisuje na svoje mesto, nego se dopisuje; upis je jeftiniji, a opseg skuplji.</li>
        <li><b>${page("data_structures/skip_list", "Skip list")}</b>: takođe povezan najniži nivo, bez deljenja.</li>
        <li><b>${page("rust_patterns/custom_iterator", "Custom iterator")}</b>: kako se piše tip kao što je ${code("Range")}.</li></ul>`],
    ],
  };

  LC.start({
    title: "B+ tree", group: "Ordered sets", home: "data_structures/index.html", strict: true,
    summary: "Uređena mapa za čitanje opsega: zapisi su samo u listovima, a listovi su povezani, pa se posle prvog ide pravo na sledeći, bez povratka naviše.",
    input: {
      fields: [{ id: "keys", label: "dodaju se", size: 34 }, { id: "range", label: "opseg", size: 7 }],
      presets: [
        { label: "Opseg preko više listova", values: { keys: "10 20 30 40 50 60 70 80 90 15 95", range: "35-85" } },
        { label: "Ceo opseg, izmešan ulaz", values: { keys: "50 20 80 10 30 70 90 40 60 25", range: "1-99" } },
        { label: "Kratak opseg: B-stablo čita manje", values: { keys: "10 20 30 40 50 60 70 80 90 15", range: "40-40" } },
        { label: "Između dva ključa nema ničega", values: { keys: "10 20 30 40 50 60 70", range: "31-39" } },
        { label: "Sve staje u jedan list", values: { keys: "30 10 20", range: "10-25" } },
      ],
      parse(v) {
        const keys = v.keys.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s) || Number(s) < 2) throw new Error("Ključevi su celi brojevi od 2 do 99."); return Number(s); });
        if (keys.length < 2 || keys.length > MOST) throw new Error(`Za prikaz treba od 2 do ${MOST} ključeva.`);
        if (new Set(keys).size !== keys.length) throw new Error("Isti ključ je upisan dvaput.");
        const m = /^\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\s*$/.exec(v.range);
        if (!m || Number(m[1]) > Number(m[2])) throw new Error("Opseg se piše kao 35-85, od manjeg ka većem.");
        return { keys, lo: Number(m[1]), hi: Number(m[2]) };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * (MOST - 1)), keys = new Set();
        while (keys.size < n) keys.add(2 + Math.floor(rnd() * 98));
        const list = rnd() < 0.3 ? sorted([...keys]) : [...keys], a = 1 + Math.floor(rnd() * 99), b = 1 + Math.floor(rnd() * 99);
        return { keys: list, lo: Math.min(a, b), hi: Math.max(a, b) };
      },
      /** Nezavisno od scena: odgovor se čita nazad i poredi sa unosom. */
      valid({ keys, lo, hi }, ans) {
        const m = /^(.*) \((\d+)\)$/.exec(ans); if (!m) return false;
        const got = m[1] === "nema nijednog" ? [] : m[1].split(" ").map((s) => [parseInt(s, 10), s.at(-1)]);
        return got.length === Number(m[2]) && got.every(([k, r], i) => keys["abcdefghijk".indexOf(r)] === k && k >= lo && k <= hi && (!i || got[i - 1][0] < k)) && keys.filter((k) => k >= lo && k <= hi).length === got.length;
      },
    },
    scenes: [task, vec, bt, plus], compare, deep,
  });
})();
