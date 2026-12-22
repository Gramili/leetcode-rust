// Minimum Depth of Binary Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  /** Prvi put vraća true, kasnije false; za objašnjenja koja se ne ponavljaju. */
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 12, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 48 };
  const index = (root) => { const by = {}, up = {}; (function walk(n, p) { if (n) { by[n.id] = n; up[n.id] = p; walk(n.left, n); walk(n.right, n); } })(root, null); return { by, up }; };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const isLeaf = (n) => !n.left && !n.right;
  const kidsOf = (n) => [n.left, n.right].filter(Boolean);
  const pathTo = (up, n) => (n ? [...pathTo(up, up[n.id]), n.id] : []);
  /** Putevi do svih listova, sleva nadesno. */
  const pathsOf = (root) => { const { up } = index(root); return tree.inorder(root).filter(isLeaf).map((n) => pathTo(up, n)); };
  const shortest = (root) => pathsOf(root).reduce((a, b) => (b.length < a.length ? b : a), pathsOf(root)[0] ?? []);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const note = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  /** Stablo, i uz čvor po potrebi broj iz `tags`. Broj stoji sa strane na koju ne ide veza ka roditelju. */
  function drawTree(root, f) {
    const spots = tree.place(root, PLACE), { up } = index(root), tags = [];
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = up[id]?.left?.id === +id;
      tags.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: 15 }));
    }
    const state = (id) => (f.path?.includes(id) ? "found" : f.at === id ? "active" : f.wait?.includes(id) ? "compare" : f.cut?.includes(id) ? "dim" : f.seen?.includes(id) ? "seen" : "idle");
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: state(n.id) }) }), ...tags, ...(root ? [] : [note("none", 130, "prazno stablo")])];
  }
  /** Red polja, uvek oko sredine scene. */
  function strip(key, y, label, items, look = () => "idle") {
    const step = 54, left = (W - Math.max(1, items.length) * step + 4) / 2;
    return [note("l" + key, y - 10, label), ...items.map(({ id, t }, i) => mark.cell(key + id, left + i * step, y, 50, 34, t, { size: String(t).length > 5 ? 11 : String(t).length > 3 ? 13 : 16, state: look(i) }))];
  }
  const verdict = (n) => `Odgovor je ${code(n)}.`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najkraći put od korena do lista", height: 340,
    lead: "Dato je binarno stablo. Koliko čvorova ima <b>najkraći</b> put koji kreće od korena i ide naniže do lista? List je čvor koji nema nijedno dete.",
    frames({ root }) {
      const f = [], { by } = index(root);
      if (!root) { f.push({ say: "Stablo bez ijednog čvora je dozvoljeno." }, { done: true, answer: 0, text: "0", say: `Lista nema, pa nema ni puta. Dogovoreno je da je tada odgovor nula. ${verdict(0)}` }); return f; }
      const tagsOf = (p) => Object.fromEntries(p.map((id, i) => [id, i + 1])), all = pathsOf(root), best = shortest(root);
      f.push({ at: root.id, tags: { [root.id]: 1 }, say: `Broje se čvorovi na putu, i koren ${root.val} je prvi.` });
      const half = Object.values(by).filter((n) => kidsOf(n).length === 1).sort((a, b) => pathTo(index(root).up, a).length - pathTo(index(root).up, b).length)[0];
      if (half) f.push({ at: half.id, say: `Čvor ${half.val} ima samo ${half.left ? "levo" : "desno"} dete. On <b>nije list</b>, pa put ne sme da se završi na njemu. Prazno mesto pored deteta nije put dužine nula, nego puta tamo nema.` });
      const shown = all.length > 5 ? [...all.filter((p) => p !== best).slice(0, 4), best] : all;
      for (const p of shown) f.push({ at: p.at(-1), wait: p, tags: tagsOf(p), say: `Put do lista ${by[p.at(-1)].val}: ${code(p.map((id) => by[id].val).join(" → "))}, dakle ${nodesOf(p.length)}.` });
      f.push({ done: true, path: best, tags: tagsOf(best), answer: best.length, text: String(best.length), say: `${all.length === 1 ? "To je jedini put." : `Najkraći put ima ${nodesOf(best.length)}.`} ${verdict(best.length)}` });
      return f;
    },
    draw: (f, { root }) => [counter("koliko je daleko najbliži list?"), ...drawTree(root, f), ...formula(325, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Nađi list koji je najbliži korenu i prebroj čvorove na putu do njega, računajući i koren i list.</p>
        <pre>[3, 9, 20, null, null, 15, 7]                       ->  2
[2, null, 3, null, 4, null, 5, null, 6]             ->  5
[]                                                  ->  0</pre>
        <p>Drugi primer je lanac. Iako koren ima prazno mesto levo, jedini list je na samom dnu.</p>`],
      ["Zašto nije Maximum Depth sa zamenjenim znakom", `
        <p>Zadatak <a href="../leetcode_0104_max_depth/index.html">Maximum Depth</a> izgleda isto, samo traži najduži put. Dve stvari su ipak drugačije.</p>
        <p><b>Prazna strana.</b> Kod najveće dubine prazno mesto prijavi nulu, a pošto se uzima veći broj, ta nula se nikad ne primeti. Ovde se uzima manji, pa bi nula uvek pobedila.</p>
        <p><b>Rano zaustavljanje.</b> Da bi se znalo koji je list najdalji, moraju da se pogledaju svi. Za najbliži je dovoljno da se zna da ništa plićeg nema, a za to ne treba gledati dubinu stabla. Zbog toga se i izbor najboljeg rešenja menja.</p>`],
      ["Zamke", `
        <ul><li><b>Čvor sa jednim detetom.</b> ${code("1 + min(levo, desno)")} za stablo ${code("[1, 2]")} daje 1, a tačno je 2.</li>
        <li><b>Prazno stablo.</b> Odgovor je nula. To je jedini slučaj u kom prazno mesto sme da znači nulu.</li>
        <li><b>Prvi list sleva.</b> Obilazak u dubinu ne nailazi prvo na najbliži list. U početnom primeru je prvi na koji naiđe ujedno i najdalji.</li></ul>`],
      ["Gde se isto pitanje sreće", `
        <p>Najbliže nešto u hijerarhiji: najplići folder u kom postoji fajl sa podešavanjima, najmanji broj klikova do kraja menija, najkraći niz odluka. Uvek je reč o ${concept("put-od-korena-do-lista", "putu od korena")}, i uvek se isplati da se gleda po udaljenosti.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 0 do 100.000 čvorova, deset puta više nego Maximum Depth.</li>
        <li>Vrednosti su od −1000 do 1000, i za odgovor nisu važne.</li></ul>
        <p>Toliko čvorova sme da bude i u jednom lancu, pa je ovde dubina rekurzije ozbiljno pitanje.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Manje od dva, ali samo ako postoje oba", height: 345,
    time: "O(n)", space: "O(h)",
    lead: "Svako dete kaže koliko je daleko najbliži list ispod njega. Roditelj uzme manji od ta dva broja i doda sebe. Ako ima samo jedno dete, nema šta da bira.",
    pro: "Tri slučaja su tri reda koda, i nijedan čvor ne dobija novog vlasnika", con: "Pogleda svaki čvor, i kad je list odmah ispod korena",
    why: [["Prednost", "Kod govori isto što i definicija, pa je lako proveriti da je tačan."], ["Zamka", "Nula sa prazne strane ne sme da uđe u poređenje."]],
    frames({ root }) {
      const f = [], open = [], tags = {}, seen = [], first = tick(), start = "root.as_ref().map_or(0, nearest)";
      const LEAF = "(None, None) => 1,", ONE = "(Some(only), None) | (None, Some(only)) => 1 + nearest(only),", TWO = "(Some(left), Some(right)) => 1 + nearest(left).min(nearest(right)),";
      const snap = (o) => f.push({ wait: [...open], tags: { ...tags }, seen: [...seen], ...o });
      if (!root) { snap({ hl: [start], say: `Koren je ${code("None")}, pa se funkcija i ne poziva, nego se odmah uzima nula.` }); snap({ done: true, answer: 0, hl: [start], say: verdict(0) }); return f; }
      const go = (n) => {
        open.push(n.id);
        const kids = kidsOf(n);
        if (!kids.length) { tags[n.id] = 1; snap({ at: n.id, hl: [LEAF], say: `${n.val} je list, pa je najbliži list on sam. Vraća 1.${first("leaf") ? " Broj uz čvor će biti udaljenost do najbližeg lista ispod njega." : ""}` }); }
        else if (kids.length === 1) {
          snap({ at: n.id, hl: [ONE], say: `Čvor ${n.val} ima samo ${n.left ? "levo" : "desno"} dete. ${first("one") ? `Da se i prazna strana računa kao nula, ispalo bi da je list odmah tu, a nije. Zato se pita samo ${kids[0].val}.` : `Pita se samo ${kids[0].val}.`}` });
          const a = go(kids[0]);
          tags[n.id] = a + 1;
          snap({ at: n.id, hl: [ONE], say: `Čvor ${n.val} dobija ${a} od jedinog deteta i vraća ${a + 1}.` });
        } else {
          snap({ at: n.id, hl: [TWO], say: first("two") ? `Čvor ${n.val} ima oba deteta. Najbliži list može da bude na bilo kojoj strani, pa mora da čuje obe. Prvo levo, ${n.left.val}.` : `Čvor ${n.val} pita oba deteta, prvo ${n.left.val}.` });
          const a = go(n.left);
          snap({ at: n.id, hl: [TWO], say: `Levo od čvora ${n.val} je list na udaljenosti ${a}. ${a === 1 && first("sure") ? `Bolje od toga ne postoji, ali funkcija to ne koristi, pa svejedno pita i desno, ${n.right.val}.` : `Sada desno, ${n.right.val}.`}` });
          const b = go(n.right);
          tags[n.id] = 1 + Math.min(a, b);
          snap({ at: n.id, hl: [TWO], say: `Čvor ${n.val} ima ${a} sleva i ${b} zdesna. ${a === b ? "Isto su" : `Manji je ${Math.min(a, b)}`}, pa vraća ${tags[n.id]}.` });
        }
        seen.push(n.id);
        open.pop();
        return tags[n.id];
      };
      const best = go(root), size = tree.inorder(root).length;
      snap({ done: true, path: shortest(root), answer: best, hl: [start], say: `Koren je vratio ${best}. ${size === 1 ? "Pregledan je jedini čvor." : `Pregledani su svi čvorovi, njih ${size}, iako je list bio na nivou ${best}.`} ${verdict(best)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? `gotovo, odgovor ${f.answer}` : `otvorenih poziva: ${f.wait.length}`), ...drawTree(root, f), note("leg", 332, "broj uz čvor: udaljenost do najbližeg lista")],
    article: [
      ["Ideja", `
        <p>Najkraći put iz čvora ide kroz ono dete koje je bliže listu. Podatak se vraća ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}, kao i kod najveće dubine. Razlika je u tome što ovde postoje tri slučaja, a ne dva:</p>
        <pre>list                 1
jedno dete           1 + dete
oba deteta           1 + manje od (levo, desno)</pre>`],
      ["Zašto srednji slučaj mora da postoji", `
        <p>Za prazno mesto bi po navici stajala nula. Čvor sa jednim detetom bi tada od te dve strane izabrao praznu, i prijavio da je on sam list. Greška se zatim prenosi do korena: za lanac od 5 čvorova bi odgovor bio 1.</p>
        <p>Drugi način da se to popravi je da prazno mesto vrati ogroman broj umesto nule. Tada minimum radi sam, ali za prazno stablo treba poseban uslov, i treba paziti da ogroman broj plus jedan ne pređe granicu tipa.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide od listova naviše. Za list je udaljenost 1. Svaki put iz unutrašnjeg čvora ide kroz neko njegovo dete koje postoji, i dalje je to put iz tog deteta. Ako su brojevi za decu tačni, najmanji od njih uvećan za jedan je tačan za čvor.</p>`],
      ["Zašto ne može da stane ranije", `
        <p>Kad levo dete vrati 1, desno ne može da bude bolje, pa bi se moglo preskočiti. To pomaže samo u tom jednom slučaju. Ako levo vrati 5, desno mora da se obiđe, i to celo, jer poziv ne zna da ga zanima samo udaljenost manja od 5. Kad bi mu se ta granica poslala, nastalo bi sledeće rešenje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, i to uvek, a ne samo u najgorem slučaju. Svaki čvor dobije tačno jedan poziv.</p>
        <p><b>Memorija, O(h).</b> Lanac od 100.000 čvorova otvori 100.000 poziva. Na ovom računaru je u optimizovanom prevodu svaki zauzeo 32 bajta steka, dakle ukupno oko 3 MB, a glavna nit obično ima 8 MB. Bez optimizacija bi bilo višestruko više, pa testovi takav lanac proveravaju u niti sa većim stekom. Toliko steka traži i samo oslobađanje lanca, jer čvor oslobađa dete, ono svoje dete, i tako redom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match (&node.left, &node.right)")} gleda oba deteta odjednom. Kompajler proverava da su pokrivena sva četiri spoja, pa srednji slučaj ne može da se zaboravi. Vidi ${concept("match", "match")}.</li>
        <li>${code("(Some(only), None) | (None, Some(only))")} su dva oblika sa istim nastavkom. Ime ${code("only")} mora da postoji u oba, i da bude istog tipa.</li>
        <li>${code("&node.left")} u ${code("match")} znači da je ${code("only")} referenca, pa se ništa ne vadi iz stabla i nema nijednog ${code("clone")}.</li></ul>`],
    ],
  };

  // ---------- 2. silazak sa granicom ----------
  const pruned = {
    id: "granica", tab: "2. Silazak sa granicom", name: "Silazak sa granicom", file: "pruned_descent", title: "Ne silazi dublje od najboljeg do sada", height: 345,
    time: "O(n)", space: "O(h)",
    lead: "Obilazak u dubinu koji sa sobom nosi dubinu, a svi pozivi dele najbolji rezultat do sada. Kad se nađe list, njegova dubina postaje granica, i ispod nje se više ne ide.",
    pro: "Ništa ne upisuje u niz, a duboke delove preskače čim naiđe na neki list", con: "Ako je najbliži list na kraju obilaska, pre toga prođe kroz skoro celo stablo",
    why: [["Prednost", "Nijedan čvor se ne upisuje u niz i ne dobija novog vlasnika."], ["Mana", "Koliko će da preskoči zavisi od toga na kojoj strani je bliži list."]],
    frames({ root }) {
      const f = [], first = tick(), open = [], tags = {}, seen = [], cut = [];
      let best = Infinity, end = null;
      const snap = (o) => f.push({ best: best === Infinity ? "još nema" : best, wait: [...open], tags: { ...tags }, seen: [...seen], cut: [...cut], ...o });
      if (!root) { snap({ hl: ["let Some(root) = root else {"], say: "Koren je prazan, i to mora posebno da se reši. U praznom stablu nema lista, pa bi granica ostala najveći mogući broj." }); snap({ done: true, answer: 0, hl: ["return 0;"], say: verdict(0) }); return f; }
      snap({ at: root.id, hl: ["let mut best = i32::MAX;", "visit(&root, 1, &mut best);"], say: `Kreće se od korena ${root.val}, na dubini 1. Granica još ne postoji, pa je postavljena na najveći mogući broj. Uz svaki čvor će pisati njegova dubina.` });
      const go = (n, d) => {
        const kids = kidsOf(n);
        open.push(n.id);
        tags[n.id] = d;
        if (!kids.length) {
          const had = best;
          best = d; end = n;
          snap({ at: n.id, hl: ["*best = depth;"], say: `${n.val} je list na dubini ${d}${had === Infinity ? ", prvi na koji se naišlo. Sada postoji granica: dublje od nje više nema razloga da se ide" : `, bliži od prethodnog. Granica se spušta sa ${had} na ${d}`}.` });
        }
        kids.forEach((k, i) => {
          if (d + 1 < best) {
            snap({ at: n.id, hl: ["if depth + 1 < *best {", "visit(child, depth + 1, best);"], say: best === Infinity ? `Čvor ${n.val}, dubina ${d}. Lista još nema, pa nema ni granice. Silazi se u ${k.val}.${kids.length === 1 && first("one") ? " Prazno mesto se preskače, pa čvor sa jednim detetom ne traži poseban slučaj." : ""}` : `Iz čvora ${n.val} bi se sišlo na dubinu ${d + 1}, što je manje od ${best}. Silazi se u ${k.val}.` });
            go(k, d + 1);
          } else {
            const all = tree.inorder(k).map((x) => x.id);
            cut.push(...all);
            snap({ at: n.id, hl: ["if depth + 1 < *best {"], say: `${i || !first("cut") ? "" : "Ovde granica prvi put pomaže. "}Dete ${k.val} je na dubini ${d + 1}, a list na dubini ${best} je već nađen. ${all.length > 1 ? `Preskače se, zajedno sa svime ispod: ${nodesOf(all.length)}.` : "Bolje od toga ne može da bude, pa se preskače."}` });
          }
        });
        open.pop(); seen.push(n.id);
      };
      go(root, 1);
      const size = tree.inorder(root).length;
      snap({ done: true, path: pathTo(index(root).up, end), answer: best, hl: ["visit(&root, 1, &mut best);"], say: `Svi pozivi su gotovi. Ušlo se u ${seen.length} od ${nodesOf(size)}${seen.length < size ? ", ostali su preskočeni" : ", dakle ovde ništa nije ušteđeno"}. ${verdict(best)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`best: ${f.best}`), ...drawTree(root, f), note("leg", 332, "broj je dubina, bledi čvorovi su preskočeni")],
    article: [
      ["Ideja", `
        <p>Dubina na putu naniže samo raste. Ako je već nađen list na dubini 4, sve što je na dubini 4 ili ispod nje nije bolje. Zato ceo taj deo sme da se preskoči, a da se ništa ne izgubi.</p>
        <p>To je ${concept("odsecanje", "odsecanje")} po najboljem do sada. Uslov je bezbedan baš zato što dubina ne može da se smanji. Za zbir vrednosti, kao u zadatku <a href="../leetcode_0112_path_sum/index.html">Path Sum</a>, to ne važi, pa tamo ovakve granice nema.</p>`],
      ["Naniže i naviše u istom pozivu", `
        <p>Prvo rešenje vraća broj naviše, i deca ne znaju ništa o ostatku stabla. Ovde podaci idu na dva načina. Dubina putuje naniže kao parametar, i svaki poziv ima svoju. Granica je jedna za sve, pa ono što nađe levo podstablo odmah važi i za desno.</p>`],
      ["Zašto je tačno", `
        <p>Na kraju je svaki čvor ili posećen ili preskočen. Preskočen je samo ako je njegova dubina bar kolika je dubina nekog već nađenog lista. Među preskočenima zato ne može da bude bliži list, nego najviše isto toliko blizu. Odgovor je samo broj, pa je to svejedno.</p>`],
      ["Kad ne pomaže", `
        <p>Koren ima desno jedan jedini list, a levo 99.998 čvorova podeljenih popola. Obilazak prvo siđe levo i nađe list na dubini 17 ili 18. Zatim obiđe sve što je pliće od najbližeg lista na toj strani, a to je preko 30.000 čvorova. Tek na kraju pogleda desno i vidi da je odgovor 2. Sa zamenjenim stranama bi bio gotov odmah.</p>
        <p>Unapred se ne zna koji je slučaj. U merenju je to raspored „list uz koren“, gde je list na nasumičnoj strani.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju. U svaki čvor se uđe najviše jednom.</p>
        <p><b>Memorija, O(h).</b> Lanac od 100.000 čvorova otvori 100.000 poziva, isto kao i prvo rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("best: &mut i32")} je jedan broj koji svi pozivi smeju da menjaju, ali uvek samo onaj najdublji. Čita se i menja kroz ${code("*best")}.</li>
        <li>${code("i32::MAX")} je početna granica, pa prvi list uvek prođe. Vidi ${concept("min-max", "i32::MIN i i32::MAX")}.</li>
        <li>Kod lista nije potrebno ${code("depth.min(*best)")}. Do te linije se stiže samo ako je dubina manja od granice, pa je dovoljna obična dodela.</li></ul>`],
    ],
  };

  // ---------- 3. nivo po nivo ----------
  const levels = {
    id: "nivoi", tab: "3. Nivo po nivo", name: "Nivo po nivo", file: "level_by_level", best: true, technique: ["Level-order traversal", "Breadth-first search"], title: "Prvi list je ujedno i najbliži", height: 432,
    time: "O(n)", space: "O(n)",
    lead: "Stablo se gleda red po red, od korena naniže. Čim neki čvor ima dete koje je list, posao je gotov, jer su svi plići redovi već pregledani.",
    pro: "Nikad ne siđe ispod nivoa najbližeg lista, ma koliko stablo ispod toga bilo veliko", con: "U memoriji drži ceo nivo, a svaki čvor u njemu dobija novog vlasnika",
    why: [["Prednost", "Rani kraj je siguran, a ne stvar sreće: ne zavisi od toga na kojoj je strani list."], ["Mana", "Kad su svi listovi na dnu, svejedno mora da prođe kroz sve nivoe iznad njih."]],
    frames({ root }) {
      const f = [], first = tick(), tags = {}, seen = [], { up } = index(root);
      let level = [], below = [], depth = 1;
      const cells = (l) => l.map((n) => ({ id: n.id, t: n.val }));
      const snap = (o) => f.push({ depth, level: cells(level), below: cells(below), wait: level.map((n) => n.id), tags: { ...tags }, seen: [...seen], ...o });
      if (!root) { snap({ depth: 0, hl: ["let Some(root) = root else {"], say: "Koren je prazan. Petlja ispod računa na to da neki list postoji, pa se prazno stablo rešava pre nje." }); snap({ depth: 0, done: true, answer: 0, hl: ["return 0;"], say: verdict(0) }); return f; }
      const size = tree.inorder(root).length;
      tags[root.id] = 1;
      if (isLeaf(root)) { snap({ at: root.id, hl: ["if is_leaf(&root) {"], say: `Koren ${root.val} nema dece, pa je on sam list.` }); snap({ done: true, path: [root.id], answer: 1, hl: ["return 1;"], say: verdict(1) }); return f; }
      level = [root];
      snap({ hl: ["let mut level = vec![root];"], say: `Koren ${root.val} nije list, pa ulazi u prvi nivo. Pravilo za ceo postupak: u ${code("level")} su samo čvorovi za koje se već zna da nisu listovi.` });
      for (;;) {
        for (let count = level.length; count; count--) {
          const n = level.shift();
          for (const k of kidsOf(n)) {
            tags[k.id] = depth + 1;
            if (isLeaf(k)) {
              const looked = Object.keys(tags).length;
              snap({ at: k.id, hl: ["if is_leaf(child) {"], say: `Dete ${k.val} čvora ${n.val} nema svoju decu. To je prvi list na koji se naišlo, a na ${depth === 1 ? "prvom nivou ga nema" : `prvih ${depth} ${plural(depth, "nivo", "nivoa", "nivoa")} ga nema`}. Bližeg zato ne može da bude.` });
              snap({ done: true, path: pathTo(up, k), answer: depth + 1, hl: ["return depth + 1;"], say: `Pogledano je ${looked} od ${nodesOf(size)}${looked < size ? `, a ${size - looked === 1 ? "jedan nije" : `ostalih ${size - looked} nije`} ni dodirnuto` : ""}. ${verdict(depth + 1)}` });
              return f;
            }
            below.push(k);
            snap({ at: k.id, hl: ["if is_leaf(child) {", "below.push(child.clone());"], say: `Dete ${k.val} čvora ${n.val} ima ${kidsOf(k).length === 1 ? "jedno dete" : "oba deteta"}, pa nije list. Ide u sledeći nivo.${first("later") ? " Ispod njega se još ne gleda, jer na ovom nivou možda ima list." : ""}` });
          }
          seen.push(n.id);
        }
        [level, below] = [below, level];
        depth++;
        snap({ hl: ["std::mem::swap(&mut level, &mut below);", "depth += 1;"], say: `Ceo ${depth}. nivo je pogledan i lista nema, dakle odgovor je bar ${depth + 1}. ${first("swap") ? "Nizovi zamene uloge: ono što je skupljeno postaje tekući nivo, a ispražnjeni niz čeka sledeću decu." : "Nizovi opet menjaju uloge."}` });
      }
    },
    draw: (f, { root }) => [counter(`depth = ${f.depth}`), ...drawTree(root, f), ...strip("q", 325, "level, ono što je ostalo od tekućeg nivoa", f.level, () => "compare"), ...strip("b", 384, "below, sledeći nivo", f.below)],
    article: [
      ["Ideja", `
        <p>Traži se najbliži list, pa treba gledati po udaljenosti: prvo sve na dubini 1, pa sve na dubini 2, i tako dalje. To je ${concept("obilazak-po-nivoima", "obilazak po nivoima")}, odnosno ${concept("pretraga-u-sirinu", "pretraga u širinu")} od korena. Prvi pogodak je ujedno i najbolji, i ništa posle njega nije potrebno.</p>
        <p>U zadatku <a href="../leetcode_0104_max_depth/index.html#nivoi">Maximum Depth</a> isti obilazak nije izabran, jer tamo mora da prođe kroz sve nivoe. Ovde ga spasava rani kraj.</p>`],
      ["Zašto se list traži među decom", `
        <p>Uobičajeno je da se pitanje „da li je ovo list“ postavi kad čvor dođe na red. Tada se ceo nivo prvo upiše u niz, pa se tek onda pogleda njegov prvi član. Kod punog stabla je najniži nivo polovina svih čvorova, i svi bi bili upisani da bi se pogledao jedan.</p>
        <p>Ovde se dete pogleda odmah, kroz roditelja. Ako je list, odgovor je tu, i ono se nikad ne upisuje. U nizovima su zato samo čvorovi koji nisu listovi.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: na dubini ${code("depth")} i iznad nje nema lista. Za koren je to provereno pre petlje. U krugu se pogledaju sva deca, dakle ceo sledeći nivo. Ako je neko list, od njega bližeg nema. Ako nije nijedno, isto tvrđenje važi i za sledeći krug.</p>
        <p>Petlja nema uslov za kraj, a ipak se uvek završi. Nivo bez lista ima bar jedno dete ispod sebe, pa sledeći nikad nije prazan, a stablo ima konačno mnogo nivoa.</p>`],
      ["Koliko se preskoči", `
        <p>To zavisi od oblika stabla:</p>
        <table><thead><tr><th>oblik</th><th>pogledano čvorova</th></tr></thead><tbody>
        <tr><td>list uz koren, a sa druge strane sve ostalo</td><td>2 ili 3</td></tr>
        <tr><td>potpuno popunjeno, 65.535 čvorova</td><td>32.768: svi iznad dna, i prvi na dnu</td></tr>
        <tr><td>lanac</td><td>svi</td></tr></tbody></table>
        <p>Silazak sa granicom ima iste brojeve u druga dva reda, ali u prvom može da prođe kroz desetine hiljada čvorova. Obična rekurzija u sva tri pogleda sve.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju, a tačnije: onoliko koliko ima čvorova do nivoa najbližeg lista. Ako je taj list na dubini d, to je najviše 2<sup>d</sup> − 1, bez obzira na veličinu stabla.</p>
        <p><b>Memorija, O(n).</b> Najviše dva susedna nivoa. U nizovima nema listova, pa kod punog stabla od 65.535 čvorova najširi upisan nivo ima 16.384 člana.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("level.drain(..)")} vadi čvorove iz niza, a prazan niz i njegova memorija ostaju. Vidi ${concept("drain", "Vec::drain")}.</li>
        <li>${code("return")} iz sredine petlje je bezbedan: ${code("drain")} pri napuštanju sam oslobodi ono što nije pročitano.</li>
        <li>${code("std::mem::swap")} menja samo dva mala zapisa o nizovima, a ne njihov sadržaj. Vidi ${concept("mem-swap", "mem::swap")}.</li>
        <li>${code("loop")} bez ${code("break")}: kompajler zna da se iza njega nikad ne stiže, pa funkciji ne treba vrednost na kraju.</li></ul>`],
    ],
  };

  LC.start({
    number: 111, title: "Minimum Depth of Binary Tree", difficulty: "Lako", url: "https://leetcode.com/problems/minimum-depth-of-binary-tree/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Nađi broj čvorova na najkraćem putu od korena do lista binarnog stabla.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Level-order traversal", "Bottom-up tree recursion", "Pruning", "Depth-first search", "Breadth-first search", "Root-to-leaf path", "Recursion"],
      structures: ["Binary tree", "Vec"],
      rust: ["as_mut and as_ref", "borrow and borrow_mut", "clone", "i32::MIN and i32::MAX", "let else", "match", "mem::swap", "push and pop", "Rc and RefCell", "Vec::drain"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 42 }],
      presets: [
        { label: "Levo je prvo duboko", values: { t: "1, 2, 3, null, 4, 5, 9, 6, 7, null, null, 10, null, 8" } },
        { label: "LeetCode 1", values: { t: "3, 9, 20, null, null, 15, 7" } },
        { label: "LeetCode 2", values: { t: "2, null, 3, null, 4, null, 5, null, 6" } },
        { label: "List odmah desno", values: { t: "1, 2, 3, 4, 5, null, null, 6, 7, 8, 9" } },
        { label: "Prazno mesto nije list", values: { t: "1, 2" } },
        { label: "Potpuno popunjeno", values: { t: "4, 2, 6, 1, 3, 5, 7" } },
        { label: "Jedan čvor", values: { t: "0" } },
        { label: "Prazno stablo", values: { t: "" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 1000)) throw new Error("stablo: vrednosti su od −1000 do 1000.");
        return { root };
      },
      random(rnd) {
        let room = Math.floor(rnd() * (MAX_NODES + 1));
        const grow = (depth) => { if (!depth || !room || (depth < MAX_LEVELS && rnd() < 0.25)) return null; room--; const n = { val: Math.floor(rnd() * 201) - 100 }; n.left = grow(depth - 1); n.right = grow(depth - 1); return n; };
        return { root: tree.parse(tree.format(grow(MAX_LEVELS))) };
      },
      /** Nezavisno od scena: od svakog čvora bez dece se broji do korena, pa se uzme najmanji broj. */
      valid({ root }, ans) {
        const { by, up } = index(root);
        let want = Infinity;
        for (const n of Object.values(by)) if (!n.left && !n.right) { let k = 0; for (let x = n; x; x = up[x.id]) k++; want = Math.min(want, k); }
        return ans === (root ? want : 0);
      },
    },
    scenes: [task, recursive, pruned, levels],
    compare: {
      nLabel: "broj čvorova", race: [10, 1000, 10000, 100000],
      layouts: [["random", "nasumičan oblik"], ["even", "svi listovi na dnu"], ["near", "list uz koren"], ["chain", "lanac"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Kod nasumičnog oblika svaki čvor deli ostatak na nasumičnom mestu, pa je neki list obično blizu korena. Kod „lista uz koren“ je taj list na nasumičnoj strani, a sve ostalo je sa druge, podeljeno popola. Zadatak dozvoljava do 100.000 čvorova.",
      verdictTitle: "Izabrano: nivo po nivo",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 10000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 100000), e = at("even", 100000), k = at("near", 100000), c = at("chain", 100000), names = { recursive: "rekurzija", pruned_descent: "silazak sa granicom" }, kinds = { random: "nasumičan oblik", even: "svi listovi na dnu", near: "list uz koren", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => { const bad = bench[l].filter((b) => b[s] < b.level_by_level * 0.97); if (!bad.length) return []; const worst = bad.reduce((a, b) => (b.level_by_level / b[s] > a.level_by_level / a[s] ? b : a)); return [`<li>${names[s]}, ${kinds[l]}, n = ${bad.map((b) => num(b.n)).join(", ")}; najviše za n = ${num(worst.n)}: ${t(worst[s])} prema ${t(worst.level_by_level)}, odnos ${x(worst.level_by_level, worst[s])}</li>`]; }));
        return `<p>Sva tri rešenja su u najgorem slučaju linearna, ali samo ovo <b>sigurno</b> ne silazi ispod najbližeg lista. Kad je list odmah ispod korena stabla od 100.000 čvorova, odgovor nađe za ${t(k.level_by_level)}, a silasku sa granicom treba ${t(k.pruned_descent)}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> uvek pogleda sve. Za nasumično stablo od 100.000 čvorova treba joj ${t(r.recursive)}, a obilasku po nivoima ${t(r.level_by_level)}. Odnos je ${x(r.recursive, r.level_by_level)}.</li>
        <li><b>Zašto ne silazak sa granicom:</b> po čvoru je jeftiniji, jer ništa ne upisuje u niz. Ali koliko će čvorova da obiđe zavisi od strane na kojoj je bliži list. Za 100.000 čvorova je njegovo vreme podeljeno sa vremenom izabranog: ${x(r.pruned_descent, r.level_by_level)} za nasumičan oblik, ${x(e.pruned_descent, e.level_by_level)} kad su svi listovi na dnu, ${x(c.pruned_descent, c.level_by_level)} za lanac i ${x(k.pruned_descent, k.level_by_level)} za list uz koren. Najveći gubitak izabranog je mali prema tom poslednjem dobitku.</li></ul>
        ${loses.length ? `<p><b>Gde izabrano gubi</b>, za više od 3 %:</p><ul>${loses.join("")}</ul>` : "<p><b>Gde izabrano gubi:</b> ni na jednoj merenoj veličini i obliku nije sporije od drugih za više od 3 %.</p>"}`;
      },
      article: [
        ["Šta sme da se preskoči", `
          <p>Razlika između tri rešenja je u tome kada znaju da je ostatak stabla nevažan.</p>
          <table><thead><tr><th>rešenje</th><th>šta zna o ostatku</th><th>šta preskače</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>ništa</td><td>ništa</td><td>otvorene pozive</td></tr>
          <tr><td>silazak sa granicom</td><td>najbolji list do sada</td><td>sve ispod njega, ali tek pošto ga nađe</td><td>otvorene pozive</td></tr>
          <tr><td>nivo po nivo</td><td>da plićeg lista nema</td><td>sve ispod prvog lista</td><td>jedan ceo nivo</td></tr></tbody></table>`],
        ["Isti obilasci, drugačiji izbor nego kod najveće dubine", `
          <p>U zadatku <a href="../leetcode_0104_max_depth/index.html#poredjenje">Maximum Depth</a> je izabrana rekurzija. Tamo svako rešenje mora da pogleda svaki čvor, pa odlučuje cena jednog koraka, a ona je kod rekurzije najmanja. Ovde prvo odlučuje <b>broj</b> koraka. Jedna reč u zadatku, najbliži umesto najdalji, menja redosled.</p>
          <p>Zato rešenje ne treba birati po tome kako se zadatak zove ili kom kodu liči, nego po pitanju: da li odgovor može da se zna pre kraja?</p>`],
        ["Najgori slučaj i obično stablo", `
          <p>Po najgorem slučaju su sva tri ista: lanac ima samo jedan list, i on je na kraju, pa nikakvo preskakanje ne pomaže. Složenost O(n) to i kaže. Ne kaže koliko se koje rešenje zaustavi ranije kad je list blizu. Za obilazak po nivoima može i preciznije: najviše 2<sup>d</sup> − 1 pogledanih čvorova, gde je d odgovor. Druga dva rešenja takvu granicu nemaju.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Najbliži čvor sa nekom osobinom:</b> nivo po nivo.</li>
          <li><b>Stablo je malo, do stotinak čvorova, ili memorije nema za ceo nivo:</b> silazak sa granicom. Na malim stablima je u merenju uglavnom brži, a pamti samo jednu granu.</li>
          <li><b>Udaljenost do najbližeg lista treba za svaki čvor</b>, a ne samo za koren: rekurzija. Ona te brojeve ionako računa, samo ih treba zapisati.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Silazak sa granicom uz sopstveni stek.</b> Isti obilazak bez rekurzije. Za lanac mu je dovoljan jedan član, ali svaki čvor dobija novog vlasnika, a slabost sa pogrešnom stranom ostaje.</li>
          <li><b>Red umesto dva niza.</b> Isti obilazak po nivoima, ali granica nivoa se tada ne vidi, pa uz čvor mora da stoji dubina.</li>
          <li><b>Sve dublja pretraga.</b> Obilazak u dubinu sa granicom 1, pa 2, pa 3, dok se ne naiđe na list. Spaja rani kraj sa malom memorijom, ali gornje nivoe obilazi iznova, i za lanac postaje O(n²).</li>
          <li><b>Morisov obilazak.</b> Broji dubinu bez dodatne memorije, kao u zadatku <a href="../leetcode_0104_max_depth/index.html#moris">Maximum Depth</a>. Ne sme da stane dok ne obriše sve privremene veze, pa uvek prođe kroz celo stablo. Baš ono što ovde donosi dobitak kod njega nije moguće.</li></ul>`],
      ],
    },
  });
})();
