// B-tree: široki čvorovi koji se dele kad se napune. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const HEIGHT = 392, M = 4;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const times = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const ARENA = "../../rust_patterns/arena_indices/index.html", SKIP = "../skip_list/index.html";
  const sorted = (keys) => [...keys].sort((a, b) => a - b);
  const answerOf = ({ keys, find }) => `${sorted(keys).join(" ")}; ${find}: ${keys.includes(find) ? "ima" : "nema"}`;
  const top = (left, right) => [...(left ? [label("top", 8, 24, left)] : []), ...(right ? [strong("cnt", W - 12, 24, right, { anchor: "end" })] : [])];
  const colX = (i, n) => (W - (n * 72 - 28)) / 2 + i * 72;

  // ---------- binarno stablo ----------
  /** Stablo iz redosleda dodavanja: { key: { left, right, depth, up } }. */
  function grow(keys) {
    const t = {}; let root = null;
    for (const key of keys) {
      let up = null, at = root;
      while (at != null) { up = at; at = key < at ? t[at].left : t[at].right; }
      t[key] = { left: null, right: null, up, depth: up == null ? 0 : t[up].depth + 1 };
      if (up == null) root = key; else t[up][key < up ? "left" : "right"] = key;
    }
    return { t, root };
  }
  const descend = ({ t, root }, key) => { const path = []; let at = root; while (at != null) { path.push(at); if (at === key) break; at = key < at ? t[at].left : t[at].right; } return path; };
  const deepest = ({ t }) => Math.max(0, ...Object.values(t).map((n) => n.depth + 1));
  /** Kolone su mesta po veličini u `all`, pa se čvorovi ne pomeraju dok stablo raste. */
  function drawTree(tree, all, { look = () => "idle", wires = {}, y0 = 44, pitch = 34, h = 23 } = {}) {
    const order = sorted(all), x = (k) => colX(order.indexOf(k), order.length), y = (k) => y0 + tree.t[k].depth * pitch, out = [];
    for (const k of Object.keys(tree.t).map(Number)) {
      const n = tree.t[k];
      if (n.up != null) out.push(mark.link("w" + k, x(n.up) + 22, y(n.up) + h, x(k) + 22, y(k), { state: wires[k] ?? "idle" }));
      out.push(mark.cell("k" + k, x(k), y(k), 44, h, String(k), { size: 15, state: look(k) }));
    }
    return out;
  }

  // ---------- B-stablo ----------
  /** Isti postupak kao u Rustu, za M = 4. `seen(what, info)` se zove posle svake promene. */
  function btree() {
    const b = { nodes: [{ keys: [], kids: [] }], root: 0 };
    const split = (p, slot) => {
      const parent = b.nodes[p], left = b.nodes[parent.kids[slot]], leaf = !left.kids.length, right = { keys: left.keys.slice(M / 2), kids: leaf ? [] : left.kids.slice(M / 2) };
      const up = left.keys[M / 2 - 1];
      left.keys = left.keys.slice(0, M / 2 - 1);
      left.kids = leaf ? [] : left.kids.slice(0, M / 2);
      b.nodes.push(right);
      parent.kids.splice(slot + 1, 0, b.nodes.length - 1);
      parent.keys.splice(slot, 0, up);
      return { up, left: parent.kids[slot], right: parent.kids[slot + 1], parent: p };
    };
    b.insert = (key, seen = () => {}) => {
      const full = (i) => b.nodes[i].keys.length === M - 1;
      let cmp = 0;
      if (full(b.root)) {
        b.nodes.push({ keys: [], kids: [b.root] });
        b.root = b.nodes.length - 1;
        seen("root", split(b.root, 0));
      }
      let at = b.root;
      for (;;) {
        const n = b.nodes[at];
        let slot = n.keys.filter((k) => k < key).length;
        cmp += n.keys.length;
        if (!n.kids.length) { const moved = n.keys.length - slot; n.keys.splice(slot, 0, key); seen("put", { at, moved }); return cmp; }
        if (full(n.kids[slot])) { const s = split(at, slot); seen("split", s); if (key > s.up) slot++; }
        at = n.kids[slot];
      }
    };
    b.copy = () => ({ root: b.root, nodes: b.nodes.map((n) => ({ keys: [...n.keys], kids: [...n.kids] })) });
    return b;
  }
  const shape = (b) => { const rows = []; let row = [b.root]; while (row.length) { rows.push(row); row = row.flatMap((i) => b.nodes[i].kids); } return rows; };
  const SLOT = 34, NW = 3 * SLOT + 4, NH = 38;
  /** Listovi su uvek dole, a viši nivoi iznad njih, pa se vidi da stablo raste naviše. */
  function drawWide(b, { look = () => "idle", node = () => "idle", wires = {}, base = 262, pitch = 88 } = {}) {
    const rows = shape(b), leaves = rows.at(-1), x = {}, y = {}, out = [], gap = 16, width = leaves.length * (NW + gap) - gap;
    leaves.forEach((id, i) => { x[id] = (W - width) / 2 + i * (NW + gap); });
    for (const row of [...rows].reverse().slice(1)) for (const id of row) { const k = b.nodes[id].kids; x[id] = (x[k[0]] + x[k.at(-1)]) / 2; }
    rows.forEach((row, d) => row.forEach((id) => { y[id] = base - (rows.length - 1 - d) * pitch; }));
    for (const row of rows) for (const id of row) b.nodes[id].kids.forEach((kid, i) => out.push(mark.link("w" + kid, x[id] + 2 + i * SLOT, y[id] + NH, x[kid] + NW / 2, y[kid], { state: wires[kid] ?? "idle" })));
    for (const row of rows) for (const id of row) {
      out.push(mark.cell("n" + id, x[id], y[id], NW, NH, "", { state: node(id) }));
      b.nodes[id].keys.forEach((k, i) => out.push(mark.cell("k" + k, x[id] + 4 + i * SLOT, y[id] + 4, SLOT - 4, NH - 8, String(k), { size: 16, state: look(k, id) })));
    }
    return out;
  }

  // ---------- zadatak ----------
  /** Ravnomerno binarno stablo: sredina je koren. */
  const balanced = (keys) => { const out = [], s = sorted(keys), half = (lo, hi) => { if (lo > hi) return; const mid = (lo + hi) >> 1; out.push(s[mid]); half(lo, mid - 1); half(mid + 1, hi); }; half(0, s.length - 1); return grow(out); };
  const READS = [[1, 20], [3, 10], [15, 5]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Put do ključa je skuplji od poređenja", height: 330,
    lead: "Uređen niz je brz za pretragu, a spor za dodavanje. Stablo popravlja dodavanje, ali svaki korak vodi na drugo mesto u memoriji. Slika pokazuje šta se dobije kad se više ključeva spakuje u jedan čvor.",
    article: [
      ["Šta se traži", `
        <p>Uređen skup brojeva: dodaj ključ, proveri da li postoji, prođi redom. To radi ${concept("btreeset", "BTreeSet")} iz standardne biblioteke; ovde se pravi od nule. Unos je spisak ključeva redom kojim stižu i jedan koji se traži, a odgovor su ključevi po veličini i da li traženi postoji.</p>`],
      ["Dve cene", `
        <p>Uobičajeno je da se broje poređenja. Svaka pretraga koja polovi ima ih oko log₂ n, i po tome su uređen niz i dobro binarno stablo jednaki. Ali poređenje dva broja je najjeftiniji deo posla. Skuplje je da ti brojevi <b>stignu</b> do procesora.</p>
        <p>Memorija se ne čita bajt po bajt, nego u redovima, najčešće od 64 bajta. Kad je red već u brzoj memoriji procesora, čitanje je skoro besplatno. Kad nije, čeka se glavna memorija, a za to vreme bi procesor stigao da uradi na stotine poređenja.</p>`],
      ["Ključno zapažanje", `
        <p>U binarnom stablu svaki korak ide u drugi čvor, a čvorovi su razbacani: koliko poređenja, toliko čekanja. Ali ako su roditelj i oba deteta u istom redu memorije, dva koraka koštaju jedno čekanje. Sa 15 ključeva u čvoru, jedno čekanje posluži za četiri polovljenja.</p>
        <p>Pravilo je zato: <b>broj čekanja je visina stabla, a visina se smanjuje širinom čvora</b>. Za milion ključeva to je oko 20 nivoa sa jednim ključem po čvoru, a pet sa petnaest.</p>`],
      ["Šta ostaje da se reši", `
        <p>Niz i stablo su zapravo dva kraja iste lestvice. Niz je jedan ogroman čvor: nema skokova, ali upis pomera sve. Binarno stablo ima najmanje moguće čvorove: upis ne pomera ništa, ali je skokova najviše. B-stablo bira širinu između: dovoljno veliku da jedno čitanje mnogo vredi, a dovoljno malu da pomeranje u čvoru ne košta.</p>
        <p>Teško pitanje je šta kad se čvor napuni. Na njega odgovara treća scena.</p>`],
    ],
    frames(input) {
      const { keys, find } = input, s = sorted(keys), n = s.length, f = [], tree = balanced(keys), path = descend(tree, find), c = path.length, extra = s[0] - 1;
      f.push({ kind: "row", row: s, top: "uređen niz", right: `ključeva: ${n}`, say: `Ključevi po veličini, jedan do drugog. Traži se <b>${find}</b>. U ovakvom nizu se gleda sredina i odbacuje polovina, pa je pretraga brza.` });
      f.push({ kind: "row", row: [extra, ...s], fresh: extra, top: `dodat je ${extra}`, right: `pomereno ključeva: ${n}`, say: `Dodavanje je druga priča. Da bi ${extra} došao na početak, svih ${n} mora da se pomeri za jedno mesto. Sa milion ključeva to je milion pomeranja za jedan upis.` });
      f.push({ kind: "tree", tree, path, top: "stablo: svaki ključ je poseban čvor", right: `poređenja: ${c}, čitanja: ${c}`, say: `U stablu se ništa ne pomera: nov ključ je nov čvor na kraju nekog puta. Pretraga za ${find} ide označenim putem. Ali svaki čvor je na drugom mestu u memoriji, pa je <b>svako poređenje i jedno čitanje</b> sa tog mesta.` });
      f.push({ kind: "tree", tree, path, group: true, top: "isto stablo, po tri ključa zajedno", right: `poređenja: ${c}, čitanja: ${Math.ceil(c / 2)}`, say: `Isti ključevi i isti put, samo su roditelj i njegova deca spakovani u jedan čvor. Poređenja ima koliko i pre, a čitanja ${Math.ceil(c / 2) < c ? `samo ${Math.ceil(c / 2)}, jer drugo poređenje zatekne ključ koji je već stigao` : "takođe, jer je put ovde kratak"}.` });
      f.push({ kind: "bars", upto: 0, top: "milion ključeva", right: "", say: "Na malom primeru je razlika mala, pa evo računa za milion ključeva. Sa jednim ključem po čvoru svaki nivo prepolovi ostatak: potrebno je oko <b>20</b> nivoa, jer je 2²⁰ oko milion." });
      f.push({ kind: "bars", upto: 2, top: "milion ključeva", right: "", say: "Čvor sa 3 ključa ima 4 deteta, pa je dovoljno 10 nivoa, a sa 15 ključeva i 16 dece samo <b>5</b>. Dodavanje pomera ključeve, ali samo unutar jednog čvora." });
      f.push({ kind: "full", answer: answerOf(input), top: "ostaje pitanje", right: "", say: `Ostaje jedno: šta kad u čvor više ne staje? Nov čvor ispod napravio bi dugačak krak, kao u običnom stablu. Rešenje je u trećoj sceni. Skup iz unosa je ${s.join(", ")}, a ${find} ${keys.includes(find) ? "postoji" : "ne postoji"}.` });
      return f;
    },
    draw(f, input) {
      const out = top(f.top, f.right), n = input.keys.length;
      if (f.kind === "row") return [...out, ...f.row.map((k, i) => mark.cell("k" + k, (W - f.row.length * 64) / 2 + i * 64, 140, 60, 42, String(k), { size: 18, state: f.fresh == null ? "idle" : f.fresh === k ? "active" : "compare" }))];
      if (f.kind === "tree") {
        const order = sorted(input.keys), x = (k) => colX(order.indexOf(k), n), boxes = [];
        if (f.group) for (const k of order) {
          const t = f.tree.t[k];
          if (t.depth % 2) continue;
          const all = [k, t.left, t.right].filter((v) => v != null), lo = Math.min(...all.map(x)), hi = Math.max(...all.map(x));
          boxes.push(mark.cell("g" + k, lo - 8, 52 + t.depth * 62, hi - lo + 60, all.length > 1 ? 112 : 50, "", { state: f.path.includes(k) ? "seen" : "dim" }));
        }
        return [...out, ...boxes, ...drawTree(f.tree, input.keys, { y0: 60, pitch: 62, h: 34, look: (k) => (f.path.includes(k) ? "active" : "idle"), wires: Object.fromEntries(f.path.map((k) => [k, "active"])) })];
      }
      if (f.kind === "bars") return [...out, label("bh", 30, 62, "ključeva u čvoru"), label("bh2", 210, 62, "nivoa, dakle čitanja u jednoj pretrazi"),
        ...READS.slice(0, f.upto + 1).flatMap(([per, levels], i) => { const y = 84 + i * 66; return [strong("p" + i, 90, y + 27, String(per), { anchor: "middle", size: 18 }), ...Array.from({ length: levels }, (_, j) => mark.cell(`b${i}_${j}`, 210 + j * 24, y, 21, 40, "", { state: i === 2 ? "found" : i ? "active" : "compare" })), strong("r" + i, 706, y + 27, String(levels), { size: 18 })]; })];
      return [...out, mark.cell("box", 250, 120, 200, 64, "", {}), ...[10, 20, 30].map((k, i) => mark.cell("f" + k, 258 + i * 63, 128, 58, 48, String(k), { size: 18, state: "seen" })), mark.cell("wait", 258 + 63, 226, 58, 48, "25", { size: 18, state: "compare" }), mark.link("in", 350, 224, 350, 188, { arrow: true, state: "compare" }), label("q", 470, 156, "pun čvor: tri mesta, tri ključa"), label("q2", 400, 254, "gde sa njim?")];
    },
  };

  // ---------- 1. uređen niz ----------
  const halving = (s, key) => { const steps = []; let lo = 0, hi = s.length; while (lo < hi) { const mid = (lo + hi) >> 1; steps.push({ lo, hi, mid }); if (s[mid] === key) break; if (s[mid] < key) lo = mid + 1; else hi = mid; } return steps; };
  const vec = {
    id: "niz", tab: "1. Uređen niz", name: "Uređen niz", file: "sorted_vec", title: "Pretraga polovi, a upis pomera", height: 250,
    time: "O(n)", space: "O(n)",
    lead: "Ključevi stoje po veličini u jednom Vec-u. Pretraga je najbrža od sva tri rešenja, ali upis mora da napravi mesto.",
    pro: "Najbrža pretraga i najmanje memorije; upis na kraj ne pomera ništa", con: "Upis u sredinu pomera sve iza, pa je dodavanje O(n)",
    article: [
      ["Ideja", `
        <p>Najprostiji uređen skup je ${concept("vec", "Vec")} koji se drži uređenim. ${concept("binarna-pretraga", "Binarna pretraga")} nađe ključ, ili mesto na koje bi došao, za log₂ n poređenja. Onda ${concept("vec-insert", "Vec::insert")} pomeri sve iza tog mesta i upiše ključ.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog upisa niz je uređen. Mesto koje vrati pretraga ima sve manje ključeve levo i sve veće desno, pa je niz uređen i posle. Ključ koji već postoji se ne upisuje, jer pretraga tada vrati ${code("Ok")}.</p>`],
      ["Zašto je pomeranje ipak brzo", `
        <p>Pomeranje je jedno kopiranje uzastopnog komada memorije, jedan od poslova koje računar radi najbrže. Hiljadu ključeva od četiri bajta je četiri kilobajta. Zato O(n) ovde ima malu cenu po ključu, i niz je na malim skupovima ispred mnogih struktura sa boljom složenošću.</p>
        <p>Ali O(n) ipak stigne. Pravljenje skupa od n nasumičnih ključeva pomeri ukupno oko n²/4 njih: za 1.000 je to 250 hiljada, a za 100.000 dve i po milijarde.</p>`],
      ["Zamke", `
        <ul><li><b>Dodavanje jedan po jedan kad se zna sve unapred.</b> Tada se ključevi samo dopišu, pa jednom urede: O(n log n) umesto O(n²).</li>
        <li><b>Na kom mestu staje pretraga.</b> Animacija polovi na klasičan način. Funkcija iz standardne biblioteke bira korake nešto drugačije, da izbegne grananja, pa redosled mesta koja gleda ne mora da bude isti. Rezultat jeste.</li></ul>`],
      ["Složenost", `
        <p>Pretraga je O(log n), dodavanje O(n), zbog čega je kao skup koji se menja označen sa O(n). Memorija je četiri bajta po ključu, plus mesto koje ${code("Vec")} drži u rezervi, najviše još toliko.</p>`],
      ["Detalji u Rustu", `
        <p>${code("binary_search")} vraća ${code("Result")}: ${code("Ok(mesto)")} kad ključ postoji, a ${code("Err(mesto)")} kad ne postoji. Greška ovde nije kvar, nego korisna informacija: mesto na koje ključ treba da dođe.</p>`],
    ],
    frames(input) {
      const { keys, find } = input, f = [];
      let total = 0;
      f.push({ row: [], top: "prazan niz", right: "pomereno: 0", hl: ["keys: Vec<i32>,"], say: "Na početku je niz prazan. Svaki ključ će odmah doći na svoje mesto po veličini." });
      keys.forEach((key, i) => {
        const row = sorted(keys.slice(0, i + 1)), at = row.indexOf(key), moved = row.length - 1 - at;
        total += moved;
        f.push({ row, fresh: key, from: at + 1, top: `dodaje se ${key}`, right: `pomereno ukupno: ${total}`, hl: ["self.keys.insert(at, key);"], say: moved ? `${key} dolazi na mesto ${at}. Svi iza njega su se pomerili za jedno mesto: ${moved}.` : `${key} je ${i ? "veći od svih, pa ide na kraj. Pomeranja nema" : "prvi ključ, i nema koga da pomeri"}.` });
      });
      const s = sorted(keys), steps = halving(s, find);
      steps.forEach((x, i) => f.push({ row: s, ...x, top: `traži se ${find}`, right: `poređenja: ${i + 1}`, hl: ["self.keys.binary_search(&key).is_ok()"], say: `Sredina dela koji je ostao je mesto ${x.mid}, ključ ${s[x.mid]}. ${s[x.mid] === find ? "To je traženi." : `${s[x.mid] < find ? "Manji je od" : "Veći je od"} ${find}, pa ${s[x.mid] < find ? "otpada on i sve levo" : "otpada on i sve desno"} od njega.`}` }));
      const hit = keys.includes(find);
      f.push({ row: s, done: true, hit: hit ? find : null, top: hit ? `${find} postoji` : `${find} ne postoji`, right: `pomereno ukupno: ${total}`, hl: ["Ok(_) => false,"], answer: answerOf(input), say: `${hit ? `Ključ ${find} <b>postoji</b>` : `Nije ostalo nijedno mesto, pa ${find} <b>ne postoji</b>`}. Pretraga je imala ${times(steps.length)}. Cena je bila ranije: dodavanja su ukupno pomerila ključeva: ${total}.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...f.row.map((k, i) => mark.cell("k" + k, (W - f.row.length * 68) / 2 + i * 68, 100, 62, 46, String(k), { size: 18, sub: String(i), state: f.hit === k ? "found" : f.done ? "dim" : f.fresh != null ? (f.fresh === k ? "active" : i >= f.from ? "compare" : "idle") : f.mid === i ? "active" : i < f.lo || i >= f.hi ? "dim" : "idle" }))],
  };

  // ---------- 2. binarno stablo ----------
  const bst = {
    id: "stablo", tab: "2. Binarno stablo", name: "Binarno stablo", file: "search_tree", title: "Oblik određuje redosled dodavanja", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Svaki ključ je čvor sa dva deteta. Dodavanje ne pomera ništa, ali nijedno pravilo ne čuva stablo da se ne pretvori u listu.",
    pro: "Dodavanje je jedan upis na kraju puta; za nasumičan redosled je i pretraga logaritamska", con: "Uzlazan ulaz ga pretvori u listu; svaki korak je skok na drugo mesto u memoriji",
    article: [
      ["Ideja", `
        <p>${concept("binarno-stablo-pretrage", "Binarno stablo pretrage")}: levo od čvora su svi manji ključevi, desno svi veći. Pretraga u svakom čvoru bira jednu stranu. Dodavanje prođe isti put i na njegovom kraju, gde nema deteta, okači nov čvor.</p>`],
      ["Zašto je tačno", `
        <p>Nov čvor dospe na jedino mesto na koje bi ga i pretraga tražila: na svakom koraku su obe odluke donete istim poređenjem. Zato ga svaka sledeća pretraga nađe, a za ostale ključeve se ništa nije promenilo.</p>`],
      ["Zašto se izrodi", `
        <p>Prvi ključ ostaje koren zauvek, a svaki čvor ostaje gde je i nastao. Oblik je dakle zapis redosleda. Kad ključevi stižu od najmanjeg ka najvećem, svaki ide desno od prethodnog, i stablo je ${concept("povezana-lista", "lista")} sa suvišnim poljem za levo dete.</p>
        <p>To nije retkost. Redni brojevi, datumi i podaci pročitani iz uređenog fajla stižu baš tako. Na nasumičnom redosledu je dubina samo nekoliko puta veća od najmanje moguće, pa program dugo radi dobro i uspori tek kad stigne uređen ulaz.</p>`],
      ["Zamke", `
        <ul><li><b>Rekurzija.</b> Stablo duboko koliko ima ključeva prepuni stack čim ih je dovoljno. Zato su ovde i pretraga i obilazak petlje, a obilazak svoj spisak čvorova koji čekaju drži u ${code("Vec")}-u, dakle na heap-u.</li>
        <li><b>Brisanje sa ${code("Box")}.</b> Uobičajeno stablo od ${code("Option&lt;Box&lt;Node&gt;&gt;")} se i oslobađa rekurzivno, pa duboko stablo padne tek kad nestaje. Čvorovi u jednom ${code("Vec")}-u to nemaju; vidi <a href="${ARENA}">Arena indices</a>.</li></ul>`],
      ["Složenost", `
        <p>Najgore je O(n) po operaciji, i O(n²) za pravljenje. Nasumičan redosled u proseku daje put od oko 1,39 · log₂ n poređenja. Memorija je 12 bajtova po ključu: ključ i dva redna broja dece.</p>`],
      ["Kako se to obično popravlja", `
        <p>${concept("uravnotezeno-stablo", "Uravnotežena stabla")} (AVL, <a href="../red_black_tree/index.html">crveno-crno</a>) posle svakog dodavanja proveravaju visine i po potrebi okrenu nekoliko čvorova. Visina tada ostaje O(log n), ali čvor i dalje ima jedan ključ, pa je čitanja koliko i poređenja. B-stablo oba problema rešava odjednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Deca su niz od dva broja, pa se strana bira mestom 0 ili 1, a ne dvema granama koje rade isto.</li>
        <li>${code("while let Some(node) = self.nodes.get_mut(...)")} pokriva i prazno stablo: mesto 0 tada ne postoji, i petlja se preskoči.</li></ul>`],
    ],
    frames(input) {
      const { keys, find } = input, f = [];
      let total = 0;
      keys.forEach((key, i) => {
        const tree = grow(keys.slice(0, i + 1)), path = descend(tree, key), up = path.at(-2);
        total += path.length - 1;
        f.push({ tree, path, fresh: key, top: `dodaje se ${key}`, right: `visina: ${deepest(tree)}`, hl: i ? ["node.kids[side] = new;"] : ["self.nodes.push(Node {"], say: i === 0 ? `Prvi ključ, ${key}, postaje koren. Tu ostaje zauvek, ma šta došlo posle njega.` : `${times(path.length - 1)}, pa ${key} staje ${key < up ? "levo" : "desno"} ispod ${up}. ${i === 1 ? "Ništa drugo se ne pomera." : deepest(tree) === i + 1 ? "Svaki ključ je do sada produžio isti krak: <b>ovo je lista</b>." : ""}` });
      });
      const tree = grow(keys), path = descend(tree, find), hit = keys.includes(find);
      path.forEach((k, i) => f.push({ tree, path: path.slice(0, i + 1), at: k, top: `traži se ${find}`, right: `poređenja: ${i + 1}`, hl: [k === find ? "Ordering::Equal => return true," : find < k ? "Ordering::Less => node.kids[0]," : "Ordering::Greater => node.kids[1],"], say: k === find ? `U čvoru je baš ${find}.` : `${find} je ${find < k ? "manji" : "veći"} od ${k}, pa se ide ${find < k ? "levo" : "desno"}${(find < k ? tree.t[k].left : tree.t[k].right) == null ? ", a tamo nema ničega" : ""}.` }));
      const best = Math.ceil(Math.log2(keys.length + 1)), h = deepest(tree);
      f.push({ tree, path, hit: hit ? find : null, done: true, top: hit ? `${find} postoji` : `${find} ne postoji`, right: `visina: ${h}, najmanja moguća: ${best}`, hl: ["pub fn contains(&self, key: i32) -> bool {"], answer: answerOf(input), say: `${hit ? `<b>Postoji</b>` : `<b>Ne postoji</b>`}, a pretraga je imala ${times(path.length)}. Visina stabla je ${h}, dok bi isti ključevi u ravnomernom stablu imali visinu ${best}. ${h > best ? "Razliku je napravio samo redosled dodavanja." : "Ovaj redosled mu je odgovarao."}` });
      return f;
    },
    draw(f, input) {
      return [...top(f.top, f.right), ...drawTree(f.tree, input.keys, {
        look: (k) => (f.hit === k ? "found" : f.fresh === k || f.at === k ? "active" : f.path.includes(k) ? "seen" : f.done ? "dim" : "idle"),
        wires: Object.fromEntries(f.path.slice(1).map((k) => [k, "active"])),
      })];
    },
  };

  // ---------- 3. B-stablo ----------
  const wide = {
    id: "bstablo", tab: "3. B-stablo", name: "B-stablo", file: "b_tree", title: "Pun čvor se deli, a srednji ključ ide gore", height: HEIGHT - 60, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Čvor na slici ima mesta za tri ključa i četiri deteta. Kad se napuni, podeli se na dva, i stablo raste naviše umesto u jedan krak.",
    pro: "O(log n) za svaki redosled; malo skokova kroz memoriju, jer čvor drži više ključeva", con: "Duži kod; čvorovi su delimično prazni; brisanje je posebno složeno, i ovde nije napisano",
    article: [
      ["Ideja", `
        <p>Čvor drži do ${code("M - 1")} uređenih ključeva i, ako nije list, jedno dete više. Dete između dva ključa sadrži sve ključeve između njih. Za ${code("M = 4")}, kao na slici, to su tri ključa i četiri deteta; u merenju je ${code("M = 16")}.</p>
        <p>Pretraga u čvoru prebroji koliko ključeva je manje od traženog. Taj broj je ujedno i redni broj deteta u koje se silazi, jer ispred svakog deteta stoje tačno ključevi manji od njegovih.</p>`],
      ["Deljenje", `
        <p>Pun čvor sa ključevima 10, 20, 30 postaje dva čvora, [10] i [30], a <b>srednji ključ 20 prelazi u roditelja</b>, između njih. Roditelj tako dobije i ključ koji ih razdvaja i jedno dete više. Redosled po veličini se ne menja, jer je 20 i dalje između 10 i 30.</p>
        <p>Deli se <b>na putu nadole</b>, pre nego što se u pun čvor uđe. Zato u roditelju uvek ima mesta za srednji ključ: da je bio pun, i on bi bio podeljen korak ranije. Povratak naviše nikad ne treba, pa nema ni rekurzije ni pamćenja puta.</p>`],
      ["Zašto su svi listovi na istoj dubini", `
        <p>Postoji samo jedno mesto u kodu gde stablo postaje više: kad je pun <b>koren</b>. Iznad njega se napravi nov, i time se <b>svim</b> listovima put produži za jedan, istovremeno. Obično deljenje dodaje čvor pored postojećeg, na istoj dubini. Dugačak krak zato ne može da nastane, ma kakav bio redosled.</p>
        <p>Nije potrebno nikakvo naknadno uravnotežavanje. Ravnoteža nije nešto što se popravlja, nego posledica toga odakle stablo raste.</p>`],
      ["Zamke", `
        <ul><li><b>Posle deljenja treba ponovo izabrati stranu.</b> Srednji ključ je sada u roditelju, pa traženi može da pripadne desnoj polovini. Ko to zaboravi, upiše ključ u pogrešan čvor, i pretraga ga više ne nađe.</li>
        <li><b>Srednji ključ može da bude baš onaj koji se dodaje.</b> Tada se odmah vraća ${code("false")}.</li>
        <li><b>Dupli ključ ume da podeli čvor</b>, jer se deli pre nego što se zna da li ključ postoji. Skup ostaje ispravan, samo čvorovi budu nešto prazniji.</li>
        <li><b>Neparan broj dece.</b> ${code("M")} mora da bude paran, da polovine budu jednake. To proverava ${code("const { assert!(...) }")}, pa se pogrešan ${code("M")} otkrije već pri prevođenju.</li></ul>`],
      ["Složenost", `
        <p>Svaki čvor osim korena ima bar ${code("M / 2 - 1")} ključeva, pa bar ${code("M / 2")} dece. Za ${code("M = 16")} svaki nivo zato množi broj čvorova sa najmanje 8, i milion ključeva stane u najviše sedam nivoa. U svakom se pregleda najviše 15 ključeva koji su u memoriji jedan do drugog.</p>
        <p>Čvor za ${code("M = 16")} zauzima 144 bajta. Pri uzlaznom dodavanju levi čvorovi ostaju napola puni, sa po sedam ključeva, pa je to oko 20 bajtova po ključu. Uređen niz ima četiri.</p>`],
      ["Brisanje nije napisano", `
        <p>Ova izvedba ume da doda i da nađe, ali <b>ne i da obriše</b>. Brisanje ima više slučajeva od dodavanja: čvor koji ostane premalo popunjen mora da pozajmi ključ od suseda ili da se sa njim spoji, i to može da se ponovi na svakom nivou. Kako se to radi, objašnjeno je sa slikom u tabu „Dublje“. <a href="${SKIP}">Skip list</a> brisanje ima, i tamo je jednostavno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>${code("const M: usize")} je deo tipa.</b> Nizovi ${code("[i32; M]")} su zato u samom čvoru, a ne na posebnom mestu na heap-u. Isti kod radi za uzak čvor na slici i za široke u merenju.</li>
        <li><b>Jedno mesto za ključ je uvek prazno.</b> Dece ima ${code("M")}, a ključeva najviše ${code("M - 1")}. Niz dužine ${code("M - 1")} bi tražio račun sa ${code("M")} u tipu, a to stabilan Rust ne dozvoljava.</li>
        <li><b>Ključevi se broje bez prekida.</b> ${code("filter(...).count()")} pregleda i one iza traženog mesta, ali nema grananja koje bi procesor pogrešno predvideo, a prevodilac sme da poredi više ključeva odjednom.</li>
        <li><b>Čvorovi su u jednom ${code("Vec")}-u</b>, a deca su redni brojevi od četiri bajta. Sa ${code("Box")} bi svaka veza bila osam bajtova.</li></ul>`],
    ],
    frames(input) {
      const { keys, find } = input, f = [], b = btree(), told = {};
      let splits = 0;
      const snap = (o) => f.push({ b: b.copy(), right: `visina: ${shape(b).length}, deljenja: ${splits}`, ...o });
      snap({ top: "prazno stablo", hl: ["nodes: vec![Node::new(true)],"], say: "Na početku postoji jedan prazan čvor. On je i koren i list. Ima mesta za tri ključa." });
      keys.forEach((key) => b.insert(key, (what, o) => {
        if (what !== "put") splits++;
        if (what === "root") snap({ top: `dodaje se ${key}`, up: o.up, nodes: [o.left, o.right], hl: ["self.root = (self.nodes.len() - 1) as u32;", "self.split(self.root, 0);"], say: told.root ? `Koren je opet pun. Deli se, a ${o.up} prelazi u nov koren. Svi listovi su istovremeno za jedan nivo dublji.` : `Treba dodati ${key}, ali koren je pun. Deli se na dva čvora, a srednji ključ, <b>${o.up}</b>, prelazi u nov koren iznad njih. Stablo je poraslo <b>naviše</b>, pa su oba lista na istoj dubini.` });
        if (what === "split") snap({ top: `dodaje se ${key}`, up: o.up, nodes: [o.left, o.right], hl: ["self.split(at, slot);"], say: told.split ? `Na putu za ${key} je opet pun čvor: ${o.up} ide gore, a ostatak se deli na dva.` : `Put za ${key} vodi u pun čvor, pa se on deli <b>pre ulaska</b>. Srednji ključ, ${o.up}, prelazi u roditelja. U roditelju sigurno ima mesta, jer bi inače i on već bio podeljen. Visina ostaje ista.` });
        if (what === "put") snap({ top: `dodaje se ${key}`, fresh: key, hl: ["node.put(slot, key);"], say: `${key} se upisuje u list.${o.moved ? ` Pomereno je ključeva: ${o.moved}, i to samo u ovom čvoru.` : told.put ? "" : " Nema većih od njega, pa se ništa ne pomera."}` });
        told[what] = true;
      }));
      let at = b.root, cmp = 0;
      const path = [], hit = keys.includes(find);
      for (;;) {
        const n = b.nodes[at], slot = n.keys.filter((k) => k < find).length, here = n.keys[slot] === find;
        path.push(at); cmp += n.keys.length;
        snap({ top: `traži se ${find}`, path: [...path], at, less: n.keys.slice(0, slot), hit: here ? find : null, right: `pročitano čvorova: ${path.length}`, hl: ["let slot = node.slot(key);", ...(here || !n.kids.length ? [] : ["node = &self.nodes[node.kids[slot] as usize];"])], say: `${path.length === 1 ? "Pretraga kreće od korena. " : ""}Ključevi u čvoru: ${n.keys.join(", ")}. Manjih od ${find}: ${slot}. ${here ? `Na tom mestu je baš ${find}.` : n.kids.length ? `Na tom mestu nije ${find}, pa se silazi u dete sa rednim brojem ${slot}.` : `Na tom mestu nije ${find}, a list nema decu.`}` });
        if (here || !n.kids.length) break;
        at = n.kids[slot];
      }
      const thin = descend(grow(keys), find).length;
      snap({ top: hit ? `${find} postoji` : `${find} ne postoji`, path, hit: hit ? find : null, done: true, right: `čvorova na putu: ${path.length}`, hl: ["pub fn contains(&self, key: i32) -> bool {"], answer: answerOf(input), say: `${hit ? "<b>Postoji</b>" : "<b>Ne postoji</b>"}. Pročitano čvorova: ${path.length}, a u binarnom stablu na istom ulazu ${thin}. Poređenja je bilo ${cmp}, ali su u istom čvoru ključevi jedan do drugog.` });
      return f;
    },
    draw(f) {
      const look = (k, id) => (f.hit === k ? "found" : f.fresh === k || f.up === k ? "active" : f.done ? "dim" : f.at === id ? (f.less.includes(k) ? "seen" : "compare") : "idle");
      const node = (id) => (f.nodes?.includes(id) ? "found" : f.path?.includes(id) ? "active" : "idle");
      return [...top(f.top, f.right), ...drawWide(f.b, { look, node, wires: Object.fromEntries((f.path ?? []).slice(1).map((id) => [id, "active"])) })];
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj ključeva u skupu",
    layouts: [["trazenje", "pretraga"], ["dodavanje", "dodavanje, nasumičan red"], ["uzlazno", "dodavanje, uzlazan red"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svaki skup u novom procesu. B-stablo ima <code>M = 16</code>. Ključevi su <code>i32</code>; pretraga je nad skupom dodavanim nasumičnim redom, i pola traženih ne postoji. Dodavanje je vreme pravljenja celog skupa podeljeno brojem ključeva. Gde kolona nema broj, rešenje je O(n) po operaciji i predugo bi trajalo. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: B-stablo",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), N = 100000, M = 1000000;
      const find = at(bench.trazenje, M), add = at(bench.dodavanje, N), up = at(bench.uzlazno, 10000), top = at(bench.uzlazno, M), last = at(bench.dodavanje, M);
      const versus = (mine, other) => (mine <= other ? `${r(other / mine)} puta brže` : `${r(mine / other)} puta sporije`);
      const row = (name, key) => `<tr><td>${name}</td><td>${r(find[key])}</td><td>${r(last[key])}</td><td>${r(top[key])}</td></tr>`;
      return `<p>B-stablo je jedino od tri rešenja koje ima O(log n) za svaku operaciju i svaki redosled. Na ${num(N)} ključeva koji stižu nasumično dodaje ${versus(add.b_tree, add.sorted_vec)} od uređenog niza, a na ${num(10000)} koji stižu uzlazno ${versus(up.b_tree, up.search_tree)} od binarnog stabla.</p>
        <ul><li><b>Gde gubi, pretraga:</b> uređen niz na ${num(M)} ključeva traži za ${r(find.sorted_vec)} ns, a B-stablo za ${r(find.b_tree)} ns. Skup koji se jednom napravi i posle samo čita treba da bude niz.</li>
        <li><b>Gde gubi, uzlazan ulaz:</b> upis na kraj niza ne pomera ništa, pa niz na ${num(M)} ključeva dodaje za ${r(top.sorted_vec)} ns, a B-stablo za ${r(top.b_tree)} ns.</li>
        <li><b>Binarno stablo i na ulazu koji mu odgovara:</b> sa ${num(M)} ključeva u nasumičnom redosledu B-stablo traži ${versus(find.b_tree, find.search_tree)}, a dodaje ${versus(last.b_tree, last.search_tree)}. Razlika je u broju skokova kroz memoriju.</li>
        <li><b>Prema biblioteci:</b> ${code("BTreeSet")} na istom skupu traži za ${r(find.std)} ns, a dodaje za ${r(last.std)} ns. Iste je vrste, samo ume i da briše, i radi sa svakim tipom koji ima redosled. U stvarnom programu uzmi njega.</li></ul>
        <p>Isti kod sa različitom širinom čvora, na ${num(M)} ključeva, u nanosekundama:</p>
        <table><thead><tr><th>širina</th><th>pretraga</th><th>dodavanje, nasumično</th><th>dodavanje, uzlazno</th></tr></thead><tbody>
        ${row("M = 4 (kao na slici)", "narrow")}${row("M = 16 (izabrano)", "b_tree")}${row("M = 128", "wide")}</tbody></table>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U rasporedu „dodavanje, nasumičan red“ linija uređenog niza je dugo najniža ili među najnižima, pa naglo krene uvis: to je pomeranje koje postaje skuplje od pretrage. U rasporedu „uzlazan red“ isto uradi binarno stablo, još ranije. B-stablo nema takvo mesto ni u jednom rasporedu.</p>`],
      ["Zašto uska verzija ne vredi", `
        <p>Sa ${code("M = 4")} čvor ima od jednog do tri ključa. Nivoa je tada skoro koliko i u binarnom stablu, a uz svaki ide još i posao oko deljenja i pomeranja. Ispravno je i O(log n), ali ne koristi ono zbog čega su čvorovi široki.</p>
        <p>Sa ${code("M = 128")} nivoa je malo, ali se u svakom čvoru pregleda i pomera mnogo ključeva. Koliko je to dobro ili loše, zavisi od toga da li skup staje u brzu memoriju: pogledaj tabelu iznad. Isto važi i za disk, gde je jedno čitanje hiljadama puta skuplje, pa baze uzimaju čvorove od više kilobajta.</p>`],
      ["Zašto niz pobeđuje u pretrazi", `
        <p>Niz je najgušći mogući raspored: četiri bajta po ključu i nijedan broj deteta. Isti broj ključeva zauzima nekoliko puta manje memorije, pa ga veći deo staje u brzu. Prvih nekoliko koraka svake pretrage uvek gleda ista mesta, i ona su zato već pri ruci.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>uređen niz</th><th>binarno stablo</th><th>B-stablo</th></tr></thead><tbody>
        <tr><td>svi ključevi od a do b</td><td>dve pretrage i isečak</td><td>obilazak dela stabla</td><td>obilazak dela stabla, po čvorovima</td></tr>
        <tr><td>k-ti po veličini</td><td>odmah, po mestu</td><td>broj potomaka u svakom čvoru</td><td>broj potomaka uz svako dete</td></tr>
        <tr><td>brisanje</td><td>${code("Vec::remove")}, O(n)</td><td>zamena sledećim po veličini</td><td>pozajmica ili spajanje čvorova</td></tr>
        <tr><td>vrednost uz ključ</td><td>još jedan niz ili par</td><td>polje u čvoru</td><td>još jedan niz u čvoru, da ključevi ostanu zajedno</td></tr>
        <tr><td>podaci su na disku</td><td>upis menja pola fajla</td><td>čitanje po poređenju</td><td>jedno čitanje po nivou; zato baze koriste ovo</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>AVL i crveno-crno stablo.</b> Rešavaju samo jedan od dva problema binarnog stabla, oblik, a čvor im i dalje ima jedan ključ. Crveno-crno je napravljeno i izmereno na stranici <a href="../red_black_tree/index.html">Red-black tree</a>, a pravilo AVL stabla je u pojmu ${concept("uravnotezeno-stablo", "uravnoteženo stablo")}.</li>
        <li><b>B+ stablo.</b> Svi ključevi su u listovima, a listovi su i međusobno vezani, pa je prolaz po redu obična šetnja kroz listu. Deljenje i rast su isti. To je oblik koji se najčešće sreće u bazama: <a href="../b_plus_tree/index.html"><b>B+ tree</b></a>.</li>
        <li><b>Skip list.</b> Isti zadatak bez uravnotežavanja, sa visinama iz novčića: <a href="${SKIP}">posebna stranica</a>.</li>
        <li><b>Deljenje u povratku.</b> Može i da se prvo siđe do lista, pa da se puni čvorovi dele na putu naviše. Čvorovi su tada nešto puniji, ali put mora da se pamti.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const ASC = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const T = (root, leaves) => (root ? { root: 0, nodes: [{ keys: root, kids: leaves.map((_, i) => i + 1) }, ...leaves.map((keys) => ({ keys, kids: [] }))] } : { root: 1, nodes: [null, ...leaves.map((keys) => ({ keys, kids: [] }))] });
  const line = (key, y, cells, look) => cells.map((t, i) => mark.cell(key + i, 24 + i * 44, y, 42, 36, t, { size: 13, state: look(i) }));
  const NODES3 = Array.from({ length: 16 }, (_, i) => ["ključ", "levo", "desno"][i % 3]);
  const figures = {
    "Zašto je širok čvor dobar za memoriju": {
      label: "Jedno čitanje memorije donese 64 bajta, dakle 16 polja", height: 284,
      frames: () => [
        { a: "all", say: "Memorija stiže u redovima od 64 bajta. Ovo je jedan takav red u kome su čvorovi <b>binarnog stabla</b>, po tri broja: ključ i dva deteta. U red ih stane pet, i ključ šestog." },
        { a: "use", say: "Pretraga je došla zbog jednog čvora. Od celog reda joj trebaju njegov ključ i jedno dete, dakle <b>2 od 16</b> polja. Ostali čvorovi su tu jer su dodavani u isto vreme, a ne zato što su na istom putu." },
        { a: "use", b: "all", say: "Ispod su ključevi jednog čvora <b>B-stabla</b> sa <code>M = 16</code>: petnaest ključeva i jedno prazno mesto. I oni zauzimaju 64 bajta." },
        { a: "use", b: "use", say: "Ovde je koristan ceo red: svih 15 ključeva učestvuje u izboru jednog od 16 deteta. Binarnom stablu za isto treba <b>četiri</b> čvora, jedan za drugim." },
        { a: "use", b: "use", c: true, say: "Posle toga treba još jedno polje iz niza dece. Zajedno su to dva reda memorije za četiri polovljenja. Čvor ne počinje uvek tačno na početku reda, pa niz ume da se prelomi na dva; i tada je to mnogo manje od četiri odvojena skoka." },
      ],
      draw: (f) => [label("la", 24, 24, "binarno stablo: jedan red memorije"), ...line("a", 36, NODES3, (i) => (f.a === "all" ? (Math.floor(i / 3) % 2 ? "seen" : "idle") : i === 6 || i === 8 ? "active" : "dim")),
        ...(f.b ? [label("lb", 24, 112, "B-stablo: ključevi jednog čvora"), ...line("b", 124, Array.from({ length: 16 }, (_, i) => (i < 15 ? String((i + 1) * 10) : "")), (i) => (i === 15 ? "ghost" : f.b === "all" ? "idle" : "active"))] : []),
        ...(f.c ? [label("lc", 24, 200, "B-stablo: deca istog čvora"), ...line("c", 212, Array.from({ length: 16 }, (_, i) => `#${i + 20}`), (i) => (i === 9 ? "found" : "dim"))] : [])],
    },
    "Kako koren raste naviše": {
      label: "Uzlazni ključevi od 10 do 100, samo trenuci kad se nešto deli", height: 330,
      frames() {
        const b = btree(), f = [];
        let before = b.copy();
        for (const key of ASC) b.insert(key, (what, o) => {
          if (what === "root") {
            f.push({ b: before, full: before.root, say: `${f.length ? "Koren je opet pun" : "Koren je pun"}, a treba dodati ${key}. Visina je ${shape(before).length}.` });
            f.push({ b: b.copy(), up: o.up, grew: true, say: `Nov koren je <b>iznad</b> starog i za početak ima samo ${o.up}. Visina je ${shape(b).length}. Listovi su ostali gde su bili, a put do svakog je duži za isti jedan korak.` });
          } else if (what === "split") f.push({ b: b.copy(), up: o.up, say: `Dodaje se ${key}. Pun čvor na putu se podelio <b>u širinu</b>: ${o.up} je otišao gore, a visina je ista.` });
          before = b.copy();
        });
        f.push({ b: b.copy(), end: true, say: `Svih ${ASC.length} ključeva je stiglo uzlazno, što je najgori ulaz za binarno stablo. Ono bi imalo visinu ${ASC.length}, a ovo ima ${shape(b).length}, i svi listovi su u istom redu.` });
        return f;
      },
      draw: (f) => [...top(f.end ? "gotovo" : f.grew ? "nov koren" : f.full != null ? "pun koren" : "podela u širinu", `visina: ${shape(f.b).length}`), ...drawWide(f.b, { look: (k) => (k === f.up ? "active" : "idle"), node: (id) => (f.full === id ? "compare" : f.end && !f.b.nodes[id].kids.length ? "found" : "idle") })],
    },
    "Brisanje": {
      label: "Tri slučaja; čvor ima najviše tri ključa, a najmanje jedan", height: 260,
      frames: () => [
        { b: T([40], [[10, 20], [50, 60, 70]]), mark: 20, top: "briše se 20", say: "Ovo nije u kodu, nego objašnjenje šta bi trebalo dopisati. Prvi slučaj: ključ je u listu koji ima i viška. Samo se izbriše." },
        { b: T([40], [[10], [50, 60, 70]]), mark: 10, top: "briše se 10", say: "Drugi slučaj: 10 je jedini ključ u svom listu. Prazan list bi pokvario pravilo da svaki čvor ima bar jedan ključ, pa se traži pomoć od suseda." },
        { b: T([50], [[40], [60, 70]]), moved: [40, 50], top: "pozajmica", say: "Sused ima višak, pa se <b>pozajmljuje preko roditelja</b>: 40 silazi u prazan list, a 50 prelazi na njegovo mesto. Direktno ne može, jer bi 50 došao levo od 40." },
        { b: T([50], [[40], [60, 70]]), mark: 60, top: "briše se 60", say: "Briše se i 60. Opet prvi slučaj: u listu ostaje 70." },
        { b: T([50], [[40], [70]]), mark: 70, top: "briše se 70", say: "Treći slučaj: 70 je poslednji u svom listu, a ni sused nema višak. Pozajmice nema." },
        { b: T(null, [[40, 50]]), moved: [50], top: "spajanje", say: "Zato se dva lista <b>spajaju</b>, zajedno sa ključem koji ih je razdvajao. Roditelj time gubi ključ, pa isti problem može da se ponovi nivo iznad. Ovde je roditelj bio koren i ostao je prazan: stablo je <b>niže</b> za jedan." },
      ],
      draw: (f) => [...top(f.top, `visina: ${shape(f.b).length}`), ...drawWide(f.b, { base: 180, pitch: 96, look: (k) => (f.mark === k ? "compare" : f.moved?.includes(k) ? "found" : "idle") })],
    },
  };
  const deep = {
    title: "Širina, rast i brisanje", figures,
    article: [
      ["Zašto je širok čvor dobar za memoriju", `
        <p>Procesor računa mnogo brže nego što glavna memorija odgovara. Zato između njih stoji nekoliko slojeva brze memorije, i podaci se u nju donose u redovima od 64 bajta. Struktura je brza kad je u jednom donetom redu mnogo onoga što će odmah zatrebati.</p>
        <p>Čvor binarnog stabla od toga koristi dva polja. Čvor B-stabla sa 15 ključeva koristi sve. Zato je širina ${code("M = 16")} izabrana po meri reda: 16 ključeva od po četiri bajta je tačno 64 bajta. Za veće ključeve bi ista logika dala uži čvor.</p>
        <p>Standardna biblioteka uzima najviše 11 ključeva po čvoru, bez obzira na njihovu veličinu. To je provereno ovde, po veličini memorije koju ${code("BTreeSet")} zatraži za prvi ključ.</p>`],
      ["Kako koren raste naviše", `
        <p>Binarno stablo dobija čvorove na dnu, pa se krak produži tamo gde ključevi stižu. B-stablo se na dnu samo širi. Višak koji ne staje putuje gore kao jedan srednji ključ, i tek ako nigde usput nema mesta, stigne do vrha i napravi nov koren.</p>
        <p>Koliko se često to dešava? Za sledeći nivo treba bar ${code("M / 2")} puta više ključeva nego za prethodni. Najmanje popunjeno stablo visine ${code("h")} ima ${code("2 · (M / 2)ʰ⁻¹ − 1")} ključeva, a test uz svaki oblik proverava i tu granicu.</p>
        <table><thead><tr><th>ključeva</th><th>najviše nivoa, M = 4</th><th>najviše nivoa, M = 16</th><th>najviše nivoa, M = 128</th></tr></thead><tbody>
        ${[1000, 1000000, 1000000000].map((n) => `<tr><td>${n.toLocaleString("de-DE")}</td>${[2, 8, 64].map((t) => { let h = 1; while (2 * t ** h - 1 <= n) h++; return `<td>${h}</td>`; }).join("")}</tr>`).join("")}</tbody></table>`],
      ["Brisanje", `
        <p>Dodavanje ima jedan težak slučaj, pun čvor, i jedan lek. Brisanje ih ima više. Čvor koji bi ostao ispod donje granice prvo pokuša da <b>pozajmi</b> od levog ili desnog suseda, preko ključa u roditelju. Ako nijedan nema višak, <b>spoji</b> se sa jednim od njih, i pritom povuče ključ iz roditelja. Roditelj tako može da ostane premali, i sve se ponavlja iznad njega.</p>
        <p>Uz to, ključ koji se briše ne mora da bude u listu. Iz unutrašnjeg čvora ne može samo da nestane, jer razdvaja dva deteta. Zameni se najvećim iz levog deteta, koji je uvek u listu, pa se onda taj obriše odande.</p>
        <p>Zbog tolikog broja slučajeva ovde nije napisano. Programi ga ponekad i izbegnu: samo označe ključ kao obrisan, pa povremeno naprave stablo iznova.</p>`],
      ["Kako se bira širina", `
        <ul><li><b>U memoriji</b>: da ključevi zauzmu jedan ili nekoliko redova od 64 bajta. Širi čvor znači manje nivoa, ali više pomeranja pri upisu.</li>
        <li><b>Na disku</b>: da čvor zauzme jednu stranicu, najčešće od 4 do 16 kilobajta. Tada staje na stotine ključeva, pa milijarda redova tabele ima samo nekoliko nivoa, a gornji su stalno u memoriji.</li>
        <li><b>Uvek meriti.</b> Tabela u poređenju pokazuje isti kod u tri širine: nijedna nije najbolja zato što je najveća ili najmanja.</li></ul>`],
      ["Analogija", `
        <p>Biblioteka sa policama i natpisima. Na kraju reda stoji natpis sa nekoliko slova, i jedan pogled na njega isključi skoro sve police. Binarno stablo bi bilo biblioteka sa po jednim slovom na natpisu: posle svakog pogleda hoda se do sledećeg. Čitanje natpisa je brzo, hodanje nije, pa na natpis treba staviti više. Kad se polica napuni, pored nje se stavi nova, i jedan red se dopiše na natpis.</p>`],
      ["Veze sa drugim strukturama", `
        <ul><li><a href="../lsm_tree/index.html"><b>LSM tree</b></a>: druga podela posla. Izmena se ne upisuje na svoje mesto, nego se dopisuje, a redosled se sređuje kasnije, spajanjem.</li>
          <li><b>${concept("btreeset", "BTreeSet")}</b> i ${code("BTreeMap")} su ova struktura, sa brisanjem, iteratorima u oba smera i pristupom opsegu.</li>
        <li><b>${concept("binarno-stablo-pretrage", "Binarno stablo pretrage")}</b> je krajnost sa jednim ključem po čvoru.</li>
        <li><b><a href="../red_black_tree/index.html">Crveno-crno stablo</a></b> je B-stablo sa ${code("M = 4")} zapisano u binarnim čvorovima: crveni čvor je ključ koji pripada istom širokom čvoru kao njegov roditelj.</li>
        <li><b><a href="${SKIP}">Skip list</a></b> daje isti očekivani broj koraka bez deljenja, ali i bez ključeva koji su u memoriji zajedno.</li>
        <li>Strukturu su objavili R. Bayer i E. McCreight početkom sedamdesetih, za podatke na disku.</li><li><a href="../../memory/btree_map_layout/index.html"><b>BTreeMap in memory</b></a>: čvorovi biblioteke na heap-u: jedanaest mesta, podela i spajanje.</li></ul>`],
    ],
  };

  LC.start({
    title: "B-tree", group: "Ordered sets", home: "data_structures/index.html", strict: true,
    summary: "Uređen skup sa širokim čvorovima: pun čvor se deli, srednji ključ ide gore, i stablo raste od korena naviše, pa je O(log n) za svaki redosled.",
    input: {
      fields: [{ id: "keys", label: "dodaju se", size: 28 }, { id: "find", label: "traži se", size: 4 }],
      presets: [
        { label: "Skoro uzlazno: binarno stablo je lista", values: { keys: "10 20 30 40 50 60 70 80 90 15", find: "80" } },
        { label: "Izmešano: oba stabla su niska", values: { keys: "50 20 80 10 30 70 90 40 60 25", find: "60" } },
        { label: "Silazno: niz pomera sve", values: { keys: "90 80 70 60 50 40 30 20 10", find: "20" } },
        { label: "Ključa nema", values: { keys: "10 20 30 40 50 60 70 80 90 15", find: "45" } },
        { label: "Tačno jedno deljenje", values: { keys: "10 20 30 25", find: "25" } },
        { label: "Sve staje u jedan čvor", values: { keys: "7 4", find: "7" } },
      ],
      parse(v) {
        const read = (s) => { if (!/^\d{1,2}$/.test(s) || Number(s) < 1) throw new Error("Ključevi su celi brojevi od 1 do 99."); return Number(s); };
        const keys = v.keys.trim().split(/[\s,]+/).filter(Boolean).map(read);
        if (keys.length < 2 || keys.length > 10) throw new Error("Za prikaz treba od 2 do 10 ključeva.");
        if (new Set(keys).size !== keys.length) throw new Error("Ključevi u skupu su različiti; isti broj je upisan dvaput.");
        return { keys, find: read(v.find.trim()) };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 9), keys = new Set();
        while (keys.size < n) keys.add(1 + Math.floor(rnd() * 99));
        const list = rnd() < 0.3 ? sorted([...keys]) : [...keys];
        return { keys: list, find: rnd() < 0.6 ? list[Math.floor(rnd() * n)] : 1 + Math.floor(rnd() * 99) };
      },
      /** Nezavisno od scena: odgovor se čita nazad i poredi sa skupom iz unosa. */
      valid({ keys, find }, ans) {
        const [all, rest] = ans.split("; "), got = all.split(" ").map(Number), set = new Set(keys);
        return got.length === set.size && got.every((k, i) => set.has(k) && (!i || got[i - 1] < k)) && rest === `${find}: ${set.has(find) ? "ima" : "nema"}`;
      },
    },
    scenes: [task, vec, bst, wide],
    compare,
    deep,
  });
})();
