// Flatten Binary Tree to Linked List: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 8, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 36, dy: 52, dx: 50 }, STEP = 58;
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const preorder = (n) => (n ? [n, ...preorder(n.left), ...preorder(n.right)] : []);
  const index = (root) => { const nodes = preorder(root); return { order: nodes.map((n) => n.id), val: Object.fromEntries(nodes.map((n) => [n.id, n.val])), by: Object.fromEntries(nodes.map((n) => [n.id, n])) }; };
  /** Zapis gotove liste, isti kao LeetCode odgovor; to je odgovor scene. */
  const chain = (vals) => vals.flatMap((v, i) => (i ? ["null", v] : [v])).join(", ");
  const arrow = (key, x1, y1, x2, y2, state, r = SIZE / 2 + 2) => { const a = Math.atan2(y2 - y1, x2 - x1); return mark.link(key, x1 + r * Math.cos(a), y1 + r * Math.sin(a), x2 - r * Math.cos(a), y2 - r * Math.sin(a), { arrow: true, state }); };
  const label = (key, y, text) => mark.text(key, W / 2, y, text, { anchor: "middle", cls: "label", size: 14 });
  const empty = () => mark.text("none", W / 2, 120, "prazno stablo", { anchor: "middle", cls: "label", size: 18 });
  const slotX = (i, n) => W / 2 + (i - (n - 1) / 2) * STEP;

  /**
   * Stablo iz kog čvorovi odlaze u listu ispod. `out` je Map id -> redni broj u listi; isti čvor se tada nacrta
   * dole, pa ga motor odnese do tog mesta, a u stablu ostaje prazan trag. `cut` su čvorovi kojima su deca već
   * odvojena, a `free` se tiče jednog deteta čija je veza prekinuta.
   */
  function board(root, f, y) {
    if (!root) return [empty()];
    const { order, val } = index(root), spots = tree.place(root, PLACE), n = order.length, out = f.out ?? new Map(), cut = f.cut ?? [], m = [];
    for (const s of tree.marks(root, { ...PLACE, size: SIZE, look: (k) => ({ state: f.look(k.id) }) })) {
      const id = +s.key.slice(1);
      if (s.type === "link") { if (!cut.includes(spots.get(id).parent)) m.push(s); continue; }
      if (!out.has(id)) { m.push(s); continue; }
      m.push({ ...s, key: `g${id}`, state: "ghost" }, mark.cell(s.key, slotX(out.get(id), n) - SIZE / 2, y, SIZE, SIZE, val[id], { round: true, size: s.size, state: f.look(id) }));
    }
    for (const id of out.keys()) { const i = out.get(id), to = order[i + 1]; if (out.has(to) && !f.loose?.includes(id)) m.push(arrow(`r${id}`, slotX(i, n), y + SIZE / 2, slotX(i + 1, n), y + SIZE / 2, f.fresh === id ? "active" : "seen")); }
    return m;
  }

  function parseTree(text) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = preorder(root);
    if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    if (all.some((n) => n.val < -100 || n.val > 100)) throw new Error("stablo: vrednosti su od −100 do 100.");
    return root;
  }
  /** Nasumičan oblik koji staje na scenu. */
  function grow(values, rnd, room = MAX_LEVELS) {
    const half = 2 ** (room - 1) - 1, n = values.length;
    if (!n) return null;
    const from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
    return { val: values[at], left: grow(values.slice(0, at), rnd, room - 1), right: grow(values.slice(at + 1), rnd, room - 1) };
  }
  const listOf = (order, val) => order.map((id) => val[id]).join(" → ");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stablo postaje lista", height: 365,
    lead: "Dato je binarno stablo. Treba ga prevezati tako da svaki čvor ima samo desno dete, a da čvorovi niz te desne veze idu redom: koren, pa levo podstablo, pa desno.",
    frames({ root }) {
      const { order, val } = index(root), f = [], idle = () => "idle";
      f.push({ look: idle, hl: [], say: root ? "Redosled koji se traži zove se <b>preorder</b>: prvo sam čvor, zatim celo njegovo levo podstablo, pa celo desno. Isto pravilo važi i unutar svakog podstabla." : "Stablo bez ijednog čvora je dozvoljeno. Nema šta da se prevezuje." });
      order.forEach((id, i) => f.push({ look: (k) => (k === id ? "active" : order.indexOf(k) < i ? "seen" : "idle"), out: new Map(order.slice(0, i + 1).map((k, j) => [k, j])), hl: [], say: i === 0 ? `Prvi je koren, ${val[id]}.` : index(root).by[order[i - 1]].left?.id === id ? `Iza ${val[order[i - 1]]} ide njegovo levo dete, ${val[id]}.` : index(root).by[order[i - 1]].right?.id === id ? `Čvor ${val[order[i - 1]]} nema levo dete, pa iza njega ide desno, ${val[id]}.` : `Čvor ${val[order[i - 1]]} je list, i njime se završava jedno levo podstablo. Sledi desno dete najbližeg pretka koji ga još čeka: ${val[id]}. Između ova dva čvora u stablu nema veze, i nju treba napraviti.` }));
      f.push({ look: () => "found", out: new Map(order.map((k, j) => [k, j])), cut: order, hl: [], answer: chain(order.map((id) => val[id])), say: root ? `Rezultat je ${listOf(order, val)}. To su isti čvorovi, samo drugačije povezani: svaka leva veza je prazna, a desna vodi na sledeći.` : "Rezultat je i dalje prazno stablo." });
      return f;
    },
    draw: (f, { root }) => [...board(root, f, 310), ...(root ? [label("lo", 298, "lista, preko desnih veza")] : [])],
    article: [
      ["Šta se traži", `
        <p>Funkcija ne vraća ništa, nego menja stablo koje je dobila. Na kraju svaki čvor ima praznu levu vezu, a desna pokazuje na sledeći čvor. Stablo je tada isto što i ${concept("povezana-lista", "jednostruko povezana lista")}, samo što se veza zove ${code("right")} umesto ${code("next")}.</p>
        <p>Redosled je onaj iz ${concept("obilazak-stabla", "obilaska")} preorder: čvor, levo, desno. Za stablo ${code("1, 2, 5, 3, 4, null, 6")} to je ${code("1 → 2 → 3 → 4 → 5 → 6")}.</p>`],
      ["U čemu je teškoća", `
        <p>Izmena se radi nad istim vezama po kojima se stablo obilazi. Kad se u ${code("right")} upiše sledeći čvor liste, put do starog desnog podstabla više ne postoji. Sva četiri rešenja su odgovor na pitanje šta uraditi sa desnim podstablom dok se ne završi levo:</p>
        <ul><li>zapamti sve čvorove unapred, pa tek onda menjaj;</li><li>ostavi desno dete na steku;</li><li>idi od kraja, pa je desno podstablo već gotovo;</li><li>okači ga odmah tamo gde će na kraju i biti.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Izgubljeno podstablo.</b> Red ${code("node.right = node.left")} bez prethodno sačuvane desne veze briše celo desno podstablo. U Rustu se ono odmah i oslobodi, jer mu je to bila poslednja veza.</li>
        <li><b>Zaboravljena leva veza.</b> Ako leve veze ostanu, do istog čvora vode dva puta, i rezultat nije lista.</li>
        <li><b>Poslednji nije najdublji.</b> Poslednji čvor podstabla u redosledu preorder je onaj do kog se stigne idući stalno desno, a kad desnog nema, levo. On ne mora da bude ni na poslednjem nivou.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 2.000.</li><li>Vrednosti su od −100 do 100 i smeju da se ponavljaju, pa se čvorovi ne smeju razlikovati po vrednosti.</li></ul>
        <p>Dodatno pitanje uz zadatak je da li može <b>u mestu, sa O(1) dodatne memorije</b>. Može, i to je poslednja scena.</p>
        <p class="note">Tekst i ograničenja su napisani po sećanju, a rešenja nisu slata na LeetCode.</p>`],
      ["Srodni zadaci", `
        <p>Obilasci stabla su objašnjeni u zadatku <a href="../leetcode_0094_inorder_traversal/index.html">94</a>. Izmenu veza tokom obilaska, i to privremenu, koristi i Morisov obilazak u zadatku <a href="../leetcode_0099_recover_bst/index.html#moris">99</a>. Obrnut posao, od liste do stabla, je zadatak <a href="../leetcode_0109_sorted_list_to_bst/index.html">109</a>.</p>`],
    ],
  };

  // ---------- 1. spisak čvorova ----------
  const collecting = {
    id: "spisak", tab: "1. Spisak", name: "Spisak čvorova", file: "collect_nodes", title: "Prvo sve zapiši, pa poveži", height: 365,
    time: "O(n)", space: "O(n)",
    lead: "Običan obilazak prepiše čvorove u niz, redom koji se traži. Kad je ceo redosled poznat, svaki čvor se poveže sa sledećim iz niza.",
    pro: "Čitanje i izmena su odvojeni, pa nijedna veza ne može da se izgubi", con: "Niz od n veza pored samog stabla, i rekurzija povrh toga",
    why: [["Prednost", "Isti postupak radi za bilo koji redosled: promeni se samo obilazak."], ["Mana", "Ne odgovara na dodatno pitanje, jer memorija raste sa brojem čvorova."]],
    frames({ root }) {
      const { order, val } = index(root), f = [], n = order.length;
      f.push({ list: [], links: 0, look: () => "idle", hl: ["let mut nodes = Vec::new();"], say: root ? "Obilazak samo čita. Dok on traje, u stablu se ne menja nijedna veza." : "Stablo je prazno, pa će i spisak ostati prazan." });
      order.forEach((id, i) => f.push({ list: order.slice(0, i + 1), links: 0, at: id, look: (k) => (k === id ? "active" : order.indexOf(k) < i ? "seen" : "idle"), hl: ["nodes.push(node.clone());"], say: i ? `Zatim ${val[id]}.` : `Koren, ${val[id]}, se zapiše pre svoje dece. U spisak ide veza ka čvoru, a ne vrednost, jer će taj čvor trebati menjati.` }));
      for (let i = 0; i + 1 < n; i++) f.push({ list: order, links: i + 1, cut: order.slice(0, i + 1), look: (k) => (k === order[i] ? "active" : k === order[i + 1] ? "compare" : order.indexOf(k) < i ? "seen" : "idle"), hl: ["node.left = None;", "node.right = Some(pair[1].clone());"], say: i === 0 ? `Drugi deo. Prvi par je ${val[order[0]]} i ${val[order[1]]}: čvoru ${val[order[0]]} se leva veza isprazni, a desna pokaže na ${val[order[1]]}. Ostatak stabla time gubi vezu sa korenom, ali ne nestaje, jer ga drži spisak.` : `Sledeći par: ${val[order[i]]} → ${val[order[i + 1]]}.` });
      f.push({ list: order, links: Math.max(0, n - 1), cut: order, look: () => "found", done: true, answer: chain(order.map((id) => val[id])), hl: ["for pair in nodes.windows(2) {"], say: n > 1 ? `Parova je ${n - 1}. Poslednji čvor, ${val[order.at(-1)]}, nije prvi ni u jednom paru, i ne mora ni da bude: on je u stablu list, pa su mu obe veze već prazne.` : n ? "Jedan čvor ne pravi nijedan par. Lista je već gotova." : "Nema nijednog para, i ništa se ne menja." });
      return f;
    },
    draw(f, { root }) {
      if (!root) return [empty()];
      const { order, val } = index(root), n = order.length, y = 310;
      return [...board(root, f, y), label("lo", 298, "nodes"),
        ...f.list.map((id, i) => mark.cell(`v${i}`, slotX(i, n) - 19, y, 38, 34, val[id], { size: String(val[id]).length > 3 ? 12 : 16, state: f.done ? "found" : id === f.at || (f.links === i + 1 && !f.at) ? "active" : f.links && i === f.links ? "compare" : "seen" })),
        ...Array.from({ length: f.links }, (_, i) => arrow(`r${i}`, slotX(i, n), y + 17, slotX(i + 1, n), y + 17, i === f.links - 1 && !f.done ? "active" : "seen", 21))];
    },
    article: [
      ["Ideja", `
        <p>Nezgodno je menjati veze po kojima se upravo ide. Najjednostavnije je ne raditi to istovremeno. U prvom delu se stablo samo čita i pravi se ${concept("vec", "niz")} čvorova redom preorder. U drugom delu stablo više nikome ne treba, jer je redosled u nizu.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog dela niz sadrži svaki čvor tačno jednom, traženim redom. Drugi deo za svaka dva suseda upiše vezu ${code("right")} i obriše ${code("left")}. Posle toga iz prvog čvora vodi tačno jedan put, i prolazi kroz sve.</p>
        <p>Samo poslednji čvor niza ostaje nedirnut. On je sigurno list: da ima dete, ono bi u redosledu bilo posle njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za 2.000 čvorova to je 2.000 upisa u niz i 1.999 parova.</p>
        <p><b>Memorija, O(n).</b> Veza zauzima 8 bajtova, pa je niz za 2.000 čvorova oko 16 KB. Uz to ide i rekurzija duboka O(h).</p>`],
      ["Zamke", `
        <ul><li><b>Spisak vrednosti umesto čvorova.</b> Može da se napravi nova lista od prepisanih vrednosti, ali zadatak traži izmenu postojećeg stabla. Ko u programu drži vezu ka nekom starom čvoru, očekuje da ga i dalje nađe u listi.</li>
        <li><b>Brisanje bez drugog vlasnika.</b> Kad se prvom čvoru isprazne obe veze, sve ispod njega bi nestalo. Ovde ne nestaje samo zato što niz drži po jednu vezu ka svakom čvoru.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.clone()")} pravi još jednog vlasnika istog čvora, a čvor se ne kopira. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("nodes.windows(2)")} daje isečke od po dva suseda: prvi i drugi, drugi i treći, i tako do kraja. Za niz kraći od dva ne daje nijedan, pa su prazno stablo i jedan čvor rešeni bez posebne provere. Vidi ${concept("windows", "windows")}.</li>
        <li>U jednom koraku se sa ${concept("borrow-i-borrow-mut", "borrow_mut")} otvara samo prvi čvor para. Drugom se samo poveća brojač vlasnika.</li></ul>`],
    ],
  };

  // ---------- 2. stek ----------
  const stacking = {
    id: "stek", tab: "2. Stek", name: "Stek", file: "stack", title: "Desno dete čeka na steku", height: 450,
    time: "O(n)", space: "O(h)",
    lead: "Sa vrha steka se skine čvor i zakači na kraj liste. Njegova deca se pre toga odvoje i stave na stek: prvo desno, pa levo iznad njega.",
    pro: "Bez rekurzije, i lista se gradi od početka ka kraju", con: "Stek mora da zauzme memoriju i kad je stablo malo",
    why: [["Prednost", "Dubina stabla ne opterećuje stack programa."], ["Zamka", "Desno dete mora na stek pre levog, inače lista ide pogrešnim redom."]],
    frames({ root }) {
      const { order, val, by } = index(root), f = [], list = [], cut = [];
      let stack = root ? [root.id] : [];
      const snap = (o) => { const now = [...list], s = [...stack], at = o.at; f.push({ stack: s, out: new Map(now.map((id, i) => [id, i])), cut: [...cut], look: (k) => (o.done ? "found" : k === at ? "active" : now.includes(k) ? "seen" : s.includes(k) ? "compare" : "idle"), ...o }); };
      snap({ hl: ["root.iter().cloned().collect();"], say: root ? `Na steku je samo koren, ${root.val}. Lista je prazna.` : "Koren ne postoji, pa je i stek prazan." });
      let i = 0;
      while (stack.length) {
        const id = stack.pop(), n = by[id], kids = [n.right, n.left].filter(Boolean), last = list.at(-1);
        stack.push(...kids.map((k) => k.id)); cut.push(id); list.push(id);
        snap({ at: id, fresh: last, hl: ["while let Some(node) = stack.pop() {", ...(n.right ? ["stack.extend(open.right.take());"] : []), ...(n.left ? ["stack.extend(open.left.take());"] : []), ...(last != null ? ["before.borrow_mut().right = Some(node);"] : [])],
          say: `${i++ === 0 ? `Skida se ${n.val} i postaje prvi u listi.` : `Skida se ${n.val} i kači iza ${val[last]}.`} ${kids.length === 2 ? `Deca se odvajaju od njega: prvo ${n.right.val} na stek, pa ${n.left.val} iznad.${i === 1 ? ` Levo dete je na vrhu, pa dolazi odmah, a ${n.right.val} čeka dok se ne završi ceo levi deo.` : ""}` : kids.length ? `Na stek ide samo ${kids[0].val}, jer ${n.left ? "desnog" : "levog"} deteta nema.` : stack.length ? `Dece nema, pa je sledeći onaj ko je najkraće čekao: ${val[stack.at(-1)]}.` : "Dece nema, a i stek je prazan."}` });
      }
      snap({ done: true, answer: chain(order.map((id) => val[id])), hl: ["let mut last: Option<Node> = None;"], say: root ? `Stek je prazan, i svi čvorovi su u listi: ${listOf(order, val)}. Promenljiva ${code("last")} pokazuje na ${val[order.at(-1)]}, kome iza nema nikoga.` : "Petlja se ne izvrši nijednom." });
      return f;
    },
    draw(f, { root }) {
      if (!root) return [empty()];
      const { order, val } = index(root), n = order.length;
      return [...board(root, f, 390), label("lo", 378, "lista, preko desnih veza"), label("ls", 296, "stek, vrh je desno"),
        ...f.stack.map((id, i) => mark.cell(`s${id}`, slotX(i, n) - 20, 306, 40, 34, val[id], { size: String(val[id]).length > 3 ? 12 : 16, state: i === f.stack.length - 1 ? "compare" : "idle" }))];
    },
    article: [
      ["Ideja", `
        <p>${concept("stek", "Stek")} drži ono što u listi tek treba da dođe, i to tako da je sledeći uvek na vrhu. Kad se čvor skine, iza njega treba da dođe celo levo podstablo, pa celo desno, pa sve što je i dotad čekalo. Zato se desno dete stavi prvo, a levo preko njega.</p>`],
      ["Zašto se ništa ne izgubi", `
        <p>Pre nego što se čvoru upiše nova desna veza, stara je već prešla na stek. U svakom trenutku se čvor nalazi na tačno jednom mestu: u gotovom delu liste, na steku, ili u podstablu nekoga ko je na steku.</p>`],
      ["Zašto je redosled dobar", `
        <p>Posmatra se čvor u trenutku kad je skinut. Njegovo levo dete je na vrhu. Dok se levo podstablo ne potroši, sve što se stavlja na stek pripada njemu i stoji iznad desnog deteta. Desno zato dolazi tek kad levog više nema, a to je pravilo preorder.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom dođe na stek i jednom ode.</p>
        <p><b>Memorija, O(h).</b> Na steku čeka najviše po jedno desno dete za svaki nivo iznad tekućeg. Za uravnoteženo stablo od 2.000 čvorova to je desetak veza. Kod lanca je na steku uvek samo jedan čvor, dakle manje nego što bi potrošila rekurzija.</p>`],
      ["Zamke", `
        <ul><li><b>Obrnut redosled dece.</b> Ako levo ide prvo na stek, dobije se čvor, desno, levo.</li>
        <li><b>Kačenje na vrh steka.</b> Umesto promenljive ${code("last")} često se piše da tekući čvor pokaže na onog koji je trenutno na vrhu steka. I to je tačno, ali tek pošto su deca stavljena.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("take", "take")} iznese dete i na njegovom mestu ostavi ${code("None")}. Jednim potezom se dete sačuva i leva veza isprazni.</li>
        <li>${code("stack.extend(...)")} prima ${code("Option")} kao zbirku od nula ili jednog člana, pa nema provere da li dete postoji. Vidi ${concept("extend", "extend")}.</li>
        <li>Unutrašnje vitičaste zagrade završavaju ${code("borrow_mut")} pre nego što ${code("node")} pređe u listu. Dok izmena traje, čvor ne bi mogao da se preda dalje.</li>
        <li>${code("last.replace(node.clone())")} upiše novi kraj i vrati stari, koji se odmah poveže. Vidi ${concept("option-replace", "Option::replace")}.</li></ul>`],
    ],
  };

  // ---------- 3. od kraja ----------
  const backwards = {
    id: "od-kraja", tab: "3. Od kraja", name: "Obilazak od kraja", file: "from_the_end", title: "Lista se gradi unazad", height: 400,
    time: "O(n)", space: "O(h)",
    lead: "Stablo se obilazi obrnutim redom: desno, levo, pa čvor. Tako svaki čvor dolazi na red kad je sve što u listi ide posle njega već gotovo, i samo stane ispred toga.",
    pro: "Svaki čvor se otvori jednom, i nijedan brojač vlasnika se ne menja", con: "Dubina rekurzije je visina stabla",
    why: [["Prednost", "Desna veza se menja tek kad je desno podstablo potrošeno, pa nema šta da se čuva."], ["Mana", "Za lanac od 2.000 čvorova otvoreno je 2.000 poziva. To staje, ali milion ne bi."]],
    frames({ root }) {
      const { order, val } = index(root), f = [], open = [], done = [], cut = [];
      const snap = (o) => { const now = [...open], d = [...done]; f.push({ out: new Map(d.map((id) => [id, order.indexOf(id)])), head: d[0], cut: [...cut], look: (k) => (o.done ? "found" : k === o.at ? "active" : d.includes(k) ? "seen" : now.includes(k) ? "compare" : "idle"), ...o }); };
      snap({ hl: ["if let Some(node) = root.take() {"], say: root ? `Svaki poziv dobija ${code("after")}, gotov deo liste koji dolazi posle njegovog podstabla. Na početku je prazan, a popunjava se od poslednjeg mesta ka prvom.` : "Stablo je prazno, pa se ne poziva ništa." });
      let first = true, linked = 0;
      (function go(n) {
        if (!n) return;
        open.push(n.id); cut.push(n.id);
        if (n.left || n.right) snap({ at: n.id, hl: ["let (left, right) = (open.left.take(), open.right.take());", n.right ? "after = Some(visit(right, after));" : "after = Some(visit(left, after));"], say: `${first ? `Ulazi se u koren, ${n.val}. Oba deteta se odmah iznesu iz čvora, pa su mu veze prazne. On sam mora da sačeka, jer je u listi prvi.` : `Ulazi se u ${n.val}.`} ${n.right ? `Prvo se ide <b>desno</b>, na ${n.right.val}${first && n.left ? `, jer desno podstablo u listi dolazi na kraju` : ""}.` : `Desnog deteta nema, pa se ide levo, na ${n.left.val}.`}` });
        first = false;
        go(n.right); go(n.left);
        open.pop();
        const next = done[0];
        done.unshift(n.id);
        snap({ at: n.id, fresh: n.id, hl: ["open.right = after;", "drop(open);"], say: next == null ? `Čvor ${n.val} nema nijedno dete, a gotov deo je prazan. To znači da je on <b>poslednji</b> u listi.` : `${n.left || n.right ? `Podstabla čvora ${n.val} su gotova. ` : `Čvor ${n.val} je list. `}Staje ispred gotovog dela, dakle ispred ${val[next]}${linked++ === 0 ? ". Njegova desna veza je prazna, pa se upisom ništa ne gubi" : ""}.` });
      })(root);
      snap({ done: true, answer: chain(order.map((id) => val[id])), hl: ["*root = Some(visit(node, None));"], say: root ? `Koren je stigao poslednji i stao na prvo mesto. Lista je ${listOf(order, val)}.` : "Koren je i dalje prazan." });
      return f;
    },
    draw(f, { root }) {
      if (!root) return [empty()];
      const { order } = index(root), n = order.length;
      return [...board(root, f, 316), label("lo", 298, "lista, popunjava se zdesna nalevo"), ...(f.head == null ? [] : [mark.pointer("after", slotX(order.indexOf(f.head), n), 358, "početak")])];
    },
    article: [
      ["Ideja", `
        <p>Redosled preorder je čvor, levo, desno. Pročitan unazad, to je <b>desno, levo, čvor</b>. Ako se stablo obilazi tako, čvorovi stižu od poslednjeg ka prvom, a ${concept("povezana-lista", "lista")} se najlakše gradi baš od kraja: novi čvor pokaže na dotadašnji početak i sam postane početak.</p>`],
      ["Zašto baš unazad rešava problem", `
        <p>Kad se ide od početka, čvoru treba upisati sledećeg dok mu desno podstablo još nije obrađeno, pa ono mora negde da se skloni. Kad se ide od kraja, desna veza se menja tek pošto je celo desno podstablo već u listi. Stara veza više nikome ne treba.</p>`],
      ["Zašto je tačno", `
        <p>Poziv obećava sledeće: ako ${code("after")} sadrži sve što u listi ide posle podstabla, vraća se lista u kojoj je to podstablo dodato ispred. Poziv za desno dete dobija sve posle čvora i dodaje desno podstablo. Poziv za levo dobija to i dodaje levo. Na kraju čvor stane na početak. Ako nekog deteta nema, ${code("after")} ostaje kakav je bio.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za n čvorova ima tačno n poziva, jer se za prazna mesta funkcija i ne poziva.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive, oko 11 za uravnoteženo stablo od 2.000 čvorova, a 2.000 za lanac.</p>`],
      ["Zamke", `
        <ul><li><b>Levo pre desnog.</b> Ako se pozivi zamene, dobije se čvor, desno, levo.</li>
        <li><b>Čitanje dece posle upisa.</b> Kad bi se ${code("right")} upisao pre poziva za levo dete, deo iz levog podstabla bi se preskočio: do njega iz čvora više ne bi vodila nijedna veza.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Nigde nema ${concept("clone", "clone")}. Funkcija čvor dobija u vlasništvo, a ne na pozajmicu, i na kraju ga vrati. Svaki čvor u svakom trenutku ima tačno jednog vlasnika, pa se brojač u ${code("Rc")} ne menja.</li>
        <li>${code("root.take()")} na početku iznosi koren iz tuđeg mesta i privremeno tamo ostavlja ${code("None")}. Na kraju se u isto mesto upiše početak liste, a to je opet isti čvor. Vidi ${concept("take", "take")}.</li>
        <li>${code("after = Some(visit(right, after))")} predaje gotov deo pozivu i odmah prima nazad duži. Pošto vlasništvo putuje kroz argument i rezultat, nije potrebna nijedna ${code("&mut")} referenca.</li>
        <li>${code("drop(open)")} završava izmenu čvora. Bez toga bi ${code("node")} bio pozajmljen u trenutku kad treba da se vrati, i program se ne bi preveo.</li>
        <li>Čvor je otvoren za izmenu i dok rade pozivi za njegovu decu. To ne smeta, jer svako dete ima svoj ${code("RefCell")}, a do roditelja se odozdo ne dolazi.</li></ul>`],
    ],
  };

  // ---------- 4. premeštanje ----------
  const LOW = { y: 30, dy: 40, dx: 46 };
  const copyTree = (n) => n && { ...n, left: copyTree(n.left), right: copyTree(n.right) };
  const splicing = {
    id: "premestanje", tab: "4. Premeštanje", name: "Premeštanje podstabla", file: "splice", title: "Desno podstablo ide na kraj levog", height: 345, best: true, technique: ["In-place modification"],
    time: "O(n)", space: "O(1)",
    lead: "U listi desno podstablo dolazi odmah iza poslednjeg čvora levog. Zato se tamo i okači, a levo podstablo pređe na desnu stranu. Ništa se ne pamti sa strane.",
    pro: "Stalna memorija i za lanac, bez rekurzije i bez steka", con: "Poslednji čvor levog podstabla mora da se potraži",
    why: [["Prednost", "Odgovara na dodatno pitanje iz zadatka, i ne može da prepuni stack."], ["Mana", "Dok radi, stablo je u međustanju koje nije ni staro ni novo."]],
    frames({ root }) {
      const { order, val } = index(root), f = [], now = copyTree(root), seen = [];
      const snap = (o) => { const s = [...seen]; f.push({ shape: copyTree(now), look: (k) => (o.done ? "found" : k === o.at ? "active" : k === o.last || o.path?.includes(k) ? "compare" : s.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["let mut current = root.clone();"], say: root ? "Pamti se samo tekući čvor. Za svaki je jedino pitanje da li ima levo dete." : "Stablo je prazno, pa nema ni tekućeg čvora." });
      let moved = 0, skipped = 0, n = now;
      while (n) {
        const { left, right } = n;
        if (left && right) {
          const path = [left];
          while (path.at(-1).right) path.push(path.at(-1).right);
          const last = path.at(-1), ids = path.map((k) => k.id);
          snap({ at: n.id, path: ids, last: last.id, hl: ["Some(next) => last = next,"], say: `Čvor ${n.val} ima oba deteta. ${moved ? "Traži se" : "U listi iza njega ide celo levo podstablo, pa tek onda desno. Zato se traži"} poslednji čvor levog podstabla: od ${left.val} ${path.length > 1 ? `udesno dok ima kuda, do ${last.val}` : "ne može udesno, pa je to on sam"}.` });
          last.right = right; n.right = left; n.left = null;
          snap({ at: n.id, last: last.id, hl: ["last.borrow_mut().right = Some(right);", "open.right = Some(left);"], say: `${right.val}, sa svim ispod sebe, se kači desno od ${last.val}, a ${left.val} prelazi na desnu stranu čvora ${n.val}. ${moved++ ? "" : `To su samo tri izmenjene veze, ma koliko podstabla bila velika. Za ${n.val} je posao završen.`}` });
        } else if (left) {
          n.right = left; n.left = null;
          snap({ at: n.id, hl: ["open.right = Some(left);"], say: `Čvor ${n.val} ima samo levo dete. Desno nema šta da se sačuva, pa ${left.val} prosto pređe na desnu stranu.` });
        } else snap({ at: n.id, hl: ["current = open.right.clone();"], say: right ? `Čvor ${n.val} nema levo dete, pa je već u redu. ${skipped++ ? "Ide se dalje" : "Sledeći u listi je njegovo desno dete"}, na ${right.val}.` : `Čvor ${n.val} nema nijedno dete, pa je on kraj liste.` });
        seen.push(n.id);
        n = n.right;
      }
      snap({ done: true, answer: tree.format(now), hl: ["while let Some(node) = current {"], say: root ? `Iza ${val[order.at(-1)]} nema nikoga i petlja staje. Sve leve veze su prazne, a desne daju ${listOf(order, val)}.` : "Petlja se ne izvrši nijednom." });
      return f;
    },
    draw: (f, { root }) => (root ? tree.marks(f.shape, { ...LOW, size: 32, look: (n) => ({ state: f.look(n.id) }) }) : [empty()]),
    article: [
      ["Ideja", `
        <p>U redosledu preorder iza čvora ide celo levo podstablo, a odmah iza njegovog <b>poslednjeg</b> čvora dolazi koren desnog podstabla. Umesto da se desno podstablo čuva dok ne dođe na red, ono se odmah veže na mesto gde će u listi i stajati.</p>
        <p>Poslednji čvor levog podstabla se nađe idući od levog deteta udesno dok može. Istu šetnju ima i ${concept("morisov-obilazak", "Morisov obilazak")}, samo što je tamo veza privremena, a ovde ostaje.</p>`],
      ["Najdesniji nije uvek i poslednji", `
        <p>Šetnja udesno staje na čvoru koji nema desno dete, ali možda ima <b>levo</b>. U starom stablu on tada nije poslednji po redosledu preorder, jer iza njega ide njegovo levo podstablo. Ipak ne smeta: kad petlja stigne do njega, on ima i levo dete i okačeno desno podstablo, pa se isti korak ponovi i desno podstablo ode još dalje.</p>`],
      ["Zašto je tačno", `
        <p>Nijedan korak ne menja redosled preorder celog stabla. Pre koraka je on: čvor, levo, desno. Posle je: čvor, pa levo podstablo, na čiji je desni kraj dodato desno. To je isti niz.</p>
        <p>Osim toga, obrađen čvor nema levo dete, a dalje se ide samo udesno. Kad petlja stane, nijedan čvor nema levo dete. Takvo stablo je lista, a njen redosled je onaj početni.</p>`],
      ["Zašto je O(n), kad ima petlju u petlji", `
        <p>Unutrašnja petlja prelazi samo desne veze levog podstabla. Svaka veza može da se nađe na takvom putu najviše jednom: kad se levo podstablo premesti na desnu stranu, petlja se kroz te čvorove dalje kreće kao kroz listu, i ni jedan raniji čvor više nema levo podstablo. Za n čvorova zato ima najviše n koraka ukupno u unutrašnjoj petlji, i tačno n u spoljašnjoj.</p>
        <p><b>Memorija, O(1):</b> tri veze, ${code("node")}, ${code("left")} i ${code("last")}, i za deset i za dve hiljade čvorova.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled upisa.</b> Desno podstablo mora da se okači pre nego što se u ${code("right")} upiše levo. Obrnuto bi ga izbrisalo.</li>
        <li><b>Šetnja kad desnog nema.</b> Ako čvor ima samo levo dete, nema šta da se kači, pa ni poslednji ne mora da se traži. Kod lanca ulevo to štedi sve šetnje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let next = last.borrow().right.clone();")} stoji u posebnom redu s razlogom. Pozajmica ${code("borrow()")} se završi na kraju tog reda, pa ${code("last")} u sledećem sme da se promeni.</li>
        <li>Čvor ${code("node")} je sve vreme otvoren za izmenu. Šetnja ga nikad ne dotakne, jer kreće od levog deteta i ide naniže. Da ga dotakne, program bi stao sa porukom da je vrednost već pozajmljena. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Svaki korak šetnje poveća brojač vlasnika sledećem čvoru, a smanji prethodnom. To je cena koju obilazak od kraja nema.</li>
        <li>${code("root.clone()")} je druga veza ka istom korenu. Koren liste je isti čvor kao koren stabla, pa se u ${code("root")} na kraju ništa ne upisuje.</li></ul>`],
    ],
  };

  LC.start({
    number: 114, title: "Flatten Binary Tree to Linked List", difficulty: "Srednje", url: "https://leetcode.com/problems/flatten-binary-tree-to-linked-list/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: redosled po dubini se u programu dobija obilaskom (kartica stablo), bez prevezivanja i uništavanja samog stabla",
      summary: "Preveži binarno stablo na mestu u listu: desne veze idu redom čvor, levo, desno, a leve su prazne.",
      topics: ["Binary tree", "Linked list", "Recursion"],
      techniques: ["Appending to a list tail", "In-place modification", "Tree traversal", "Depth-first search", "Recursion"],
      structures: ["Binary tree", "Linked list", "Stack", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "extend", "let else", "Option::replace", "Rc and RefCell", "take", "while let", "windows"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Poslednji nije najdublji", values: { t: "1, 2, 6, 3, 5, 7, null, null, 4" } },
        { label: "LeetCode 1", values: { t: "1, 2, 5, 3, 4, null, 6" } },
        { label: "LeetCode 2, prazno", values: { t: "" } },
        { label: "LeetCode 3", values: { t: "0" } },
        { label: "Najdesniji ima levo dete", values: { t: "1, 2, 5, null, 3, null, null, 4" } },
        { label: "Lanac ulevo", values: { t: "1, 2, null, 3, null, 4, null, 5" } },
        { label: "Već je lista", values: { t: "1, null, 2, null, 3, null, 4" } },
        { label: "Sve jednako", values: { t: "7, 7, 7, 7, 7, 7, 7" } },
      ],
      parse: (q) => ({ root: parseTree(q.t) }),
      random: (rnd) => ({ root: tree.parse(tree.format(grow(Array.from({ length: Math.floor(rnd() * (MAX_NODES + 1)) }, () => Math.floor(rnd() * 201) - 100), rnd))) }),
      /** Nezavisno od scena: samo desne veze, a vrednosti redom sa steka. */
      valid({ root }, ans) {
        const want = [], waiting = [root], got = [];
        while (waiting.length) { const n = waiting.pop(); if (n) { want.push(n.val); waiting.push(n.right, n.left); } }
        for (let n = tree.parse(ans); n; n = n.right) { if (n.left) return false; got.push(n.val); }
        return String(want) === String(got);
      },
    },
    scenes: [task, collecting, stacking, backwards, splicing],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 100, 1000, 2000],
      layouts: [["random", "nasumičan oblik"], ["full", "uravnoteženo"], ["chain", "lanac"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija novo, drugačije stablo. Pravljenje i oslobađanje stabla se ne mere, a pomoćna memorija rešenja se meri. Zadatak dozvoljava do 2.000 čvorova.",
      verdictTitle: "Izabrano: premeštanje podstabla",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const r = at("random", 2000), full = at("full", 2000), chain = at("chain", 2000), worst = (s) => Math.max(r[s], full[s], chain[s]);
        const names = { collect_nodes: "spisak", stack: "stek", from_the_end: "od kraja" }, kinds = { random: "nasumičan oblik", full: "uravnoteženo", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => { const s = Object.keys(names).sort((p, q) => b[p] - b[q])[0]; return b[s] < b.splice * 0.9 ? [`${kinds[l]}, n = ${num(b.n)}: ${names[s]}, ${num(Math.round(b[s]))} prema ${num(Math.round(b.splice))} ns`] : []; }));
        return `<p>Sva četiri rešenja su linearna, a nijedno nije najbrže za svaki oblik. Zato odlučuje ono što zadatak i pita u dodatnom pitanju: ovo jedino radi sa <b>stalnom memorijom</b>, i dubina stabla mu ne može ništa. Najsporiji od tri oblika sa 2.000 čvorova završi za ${us(worst("splice"))}.</p>
        <ul><li><b>Zašto ne od kraja:</b> ono je glavni takmac. Ne menja nijedan brojač vlasnika, i za 2.000 čvorova mu treba ${us(full.from_the_end)} prema ${us(full.splice)} kod uravnoteženog stabla, i ${us(r.from_the_end)} prema ${us(r.splice)} kod nasumičnog. Kod lanca je obrnuto: ${us(chain.from_the_end)} prema ${us(chain.splice)}. Najsporiji oblik mu traje ${us(worst("from_the_end"))}, a uz to mu je potreban stek dubok koliko i stablo.</li>
        <li><b>Zašto ne stek:</b> vreme je slično. Za 2.000 čvorova, stek prema izabranom: nasumičan oblik ${us(r.stack)} prema ${us(r.splice)}, uravnoteženo ${us(full.stack)} prema ${us(full.splice)}, lanac ${us(chain.stack)} prema ${us(chain.splice)}. Uz to zauzima memoriju za stek.</li>
        <li><b>Zašto ne spisak:</b> najlakše se razume, ali za isto stablo traje ${us(r.collect_nodes)}, dakle ${x(r.collect_nodes, r.splice)} puta duže, i pravi niz od n veza.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini"}. Ko zna da stabla nisu duboka i da mu je vreme najvažnije, treba da uzme obilazak od kraja.</li></ul>`;
      },
      article: [
        ["Gde čeka desno podstablo", `
          <p>Sva četiri rešenja menjaju iste veze. Razlikuju se po tome gde je desno podstablo dok levo ne prođe.</p>
          <table><thead><tr><th>rešenje</th><th>desno podstablo čeka</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>spisak</td><td>u nizu, kao i svi ostali čvorovi</td><td>n veza</td></tr>
          <tr><td>stek</td><td>na steku, samo njegov koren</td><td>do jedne veze po nivou</td></tr>
          <tr><td>od kraja</td><td>ne čeka, jer se obrađuje prvo</td><td>jedan poziv po nivou</td></tr>
          <tr><td>premeštanje</td><td>na svom konačnom mestu u stablu</td><td>ništa</td></tr></tbody></table>`],
        ["Zašto oblik stabla menja redosled", `
          <p>Premeštanje plaća šetnju do poslednjeg čvora levog podstabla, i to samo kad čvor ima <b>oba</b> deteta. Kod uravnoteženog stabla takvih je oko polovine, a kod lanca nema nijednog, pa šetnje ne postoje.</p>
          <p>Obilazak od kraja plaća dubinu: svaki otvoreni poziv zauzima deo steka. Kod uravnoteženog stabla je otvoreno najviše 11 poziva i isti mali deo memorije se stalno koristi, a kod lanca ih je 2.000. Zato je lanac premeštanju najlakši, a obilasku od kraja najteži.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Dubina nije poznata ili je memorija ograničena:</b> premeštanje.</li>
          <li><b>Stablo je sigurno plitko, a poziva je mnogo:</b> od kraja.</li>
          <li><b>Traži se neki drugi redosled</b>, na primer levo, čvor, desno: spisak, u kom se menja samo mesto jednog reda.</li>
          <li><b>Stablo treba samo pročitati tim redom:</b> nijedno. Običan obilazak daje isti redosled, a stablo ostane celo.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija koja vraća poslednji čvor.</b> Poravna levo, poravna desno, pa ih spoji, i vrati kraj. To je premeštanje bez šetnje, ali sa rekurzijom, dakle spoj trećeg i četvrtog rešenja.</li>
          <li><b>Morisov obilazak sa nitima.</b> Nit od poslednjeg čvora levog podstabla vodi do istog mesta kao i ovde. Razlika je što bi se posle brisala, a ovde treba da ostane. Vidi zadatak <a href="../leetcode_0094_inorder_traversal/index.html#moris">94</a>.</li>
          <li><b>Nova lista od prepisanih vrednosti.</b> Stari čvorovi ne bi bili u rezultatu, a zadatak traži izmenu u mestu.</li></ul>`],
      ],
    },
  });
})();
