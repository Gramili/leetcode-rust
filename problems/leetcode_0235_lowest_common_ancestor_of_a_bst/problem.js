// Lowest Common Ancestor of a BST: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const vals = (xs) => join(xs.map((x) => x.val));

  // ---------- stablo i račun ----------
  const MAX_NODES = 9, MAX_LEVELS = 4, SIZE = 38, STEP = 62, PLACE = { x: 380, y: 34, dx: STEP, dy: 56 };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const order = (root) => tree.inorder(root);
  const ids = (n) => order(n).map((x) => x.id);
  const find = (root, v) => order(root).find((x) => x.val === v);
  const paint = (...pairs) => { const out = {}; for (const [list, state] of pairs) for (const i of list) out[i] = state; return out; };
  /** Čvorovi od korena do vrednosti v, pretragom po poretku. */
  function pathTo(root, v) { const out = []; for (let x = root; x; x = v < x.val ? x.left : x.right) { out.push(x); if (x.val === v) break; } return out; }
  /** Put silaska: od korena do odgovora. */
  function descent(root, p, q) {
    const out = [];
    for (let x = root; ; ) { out.push(x); if (p < x.val && q < x.val) x = x.left; else if (p > x.val && q > x.val) x = x.right; else return out; }
  }

  // ---------- zajedničko crtanje ----------
  const ROW = 250;
  const strong = (key, y, t) => mark.text(key, 380, y, t, { anchor: "middle", cls: "strong", size: 15 });
  /** Stablo sa natpisima p i q. Natpis je na strani suprotnoj od roditelja, pa ga veza ne seče. */
  function drawTree(root, p, q, look = {}, where = PLACE) {
    const at = tree.place(root, where), px = (id) => at.get(at.get(id).parent)?.x ?? Infinity;
    const tag = (key, id) => mark.text(key, at.get(id).x + (px(id) > at.get(id).x ? -27 : 27), at.get(id).y - 10, key, { anchor: "middle", cls: "strong", size: 15 });
    return [...tree.marks(root, { ...where, size: SIZE, look: (n) => ({ state: look[n.id] ?? "idle" }) }), tag("p", find(root, p).id), tag("q", find(root, q).id)];
  }
  /** Ispod stabla je isti spisak vrednosti u redu: polje svakog čvora je u njegovoj koloni. `band` je opseg od p do q. */
  function scene(root, p, q, f) {
    const at = tree.place(root, PLACE), all = order(root), [a, b] = [find(root, Math.min(p, q)), find(root, Math.max(p, q))];
    return [
      ...(f.band ? [mark.cell("band", at.get(a.id).x - 29, ROW - 5, at.get(b.id).x - at.get(a.id).x + 58, 42, "", { state: "compare" })] : []),
      ...drawTree(root, p, q, f.look),
      ...all.map((n) => mark.cell(`v${n.id}`, at.get(n.id).x - 25, ROW, 50, 32, f.row ? n.val : "", { size: String(n.val).length > 4 ? 13 : 16, state: f.row ? f.look?.[n.id] ?? "idle" : "ghost" })),
      strong("note", 320, f.note),
    ];
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Odgovor je najviši čvor u opsegu od p do q", height: 336,
    lead: "Dato je binarno stablo pretrage i dva njegova čvora, p i q. Treba vratiti najniži čvor ispod kog su oba, pri čemu se čvor računa i kao predak samom sebi.",
    frames({ root, p, q }) {
      const f = [], all = order(root), way = descent(root, p, q), goal = way.at(-1), lo = Math.min(p, q), hi = Math.max(p, q);
      const a = find(root, p), b = find(root, q), both = [a.id, b.id], band = all.filter((x) => x.val >= lo && x.val <= hi), above = way.slice(0, -1);
      f.push({ look: paint([both, "active"]), note: `p = ${p}, q = ${q}`, say: `Zadati su čvorovi ${p} i ${q}. ${p > q ? "Ovde je p veći od q: redosled nije obećan, i na to treba računati. " : ""}Traži se gde im se putevi ka korenu prvi put sretnu.` });
      f.push({ look: { ...paint([way.map((x) => x.id), "seen"], [both, "active"]), ...(both.includes(goal.id) ? {} : { [goal.id]: "compare" }) }, note: `${way.length === 1 ? "zajednički predak" : "zajednički preci"}: ${way.map((x) => x.val).join(", ")}`,
        say: `${way.length === 1 ? `Oba su samo ispod korena ${goal.val}, ako se čvor računa i ispod samog sebe.` : `Oba su ispod ${way.length === 2 ? "čvorova" : "svakog od čvorova"} ${vals(way)}. Traži se <b>najniži</b> od njih.`} Do njega se može doći i bez puteva, samo po vrednostima.` });
      f.push({ row: true, look: paint([both, "active"]), note: "sleva nadesno: od najmanjeg do najvećeg", say: "Svaki čvor se spusti u svoju kolonu. U stablu pretrage je levo sve manje, a desno sve veće, pa je red ispod stabla uređen." });
      f.push({ row: true, band: true, look: paint([band.map((x) => x.id), "compare"], [both, "active"]), note: `od ${lo} do ${hi}: ${band.map((x) => x.val).join(", ")}`, say: `U opsegu od ${lo} do ${hi}, sa krajevima, stoje ${vals(band)}. ${band.length === 2 ? "To su samo p i q, pa je jedan ispod drugog." : "Svako između krajeva je veći od jednog traženog, a manji od drugog."}` });
      f.push({ row: true, band: true, look: { ...paint([band.map((x) => x.id), "compare"], [both, "active"]), [goal.id]: "found" }, note: `najviši u opsegu: ${goal.val}`, say: `Od njih je u stablu najviši <b>${goal.val}</b>. ${both.includes(goal.id) ? `To je ujedno i ${goal.val === p ? "p" : "q"}: čvor sme da bude predak samom sebi, pa je on odgovor, a ne njegov roditelj.` : `Na njemu se p i q prvi put razdvoje: ${lo} je levo, a ${hi} desno.`}` });
      f.push({ row: true, band: true, done: true, answer: goal.val, look: { ...paint([ids(root), "dim"], [above.map((x) => x.id), "seen"], [both, "active"]), [goal.id]: "found" }, note: `odgovor: ${goal.val}`,
        say: above.length ? `Iznad odgovora ${plural(above.length, "je", "su", "je")} ${vals(above)}, i ${above.length === 1 ? "on je" : above.length === 2 ? "oba su" : "svi su"} <b>van opsega</b>: za ${above.length === 1 ? "njega" : "svakog od njih"} su p i q na istoj strani. Zato se od korena silazi dok se ne uđe u opseg, i prvi takav čvor je odgovor.` : `Koren je već u opsegu, pa nema kud da se silazi: ispod njega više nijedan čvor ne drži oba.` });
      return f;
    },
    draw: (f, { root, p, q }) => scene(root, p, q, f),
    article: [
      ["Šta se traži", `
        <p>Dobija se koren ${concept("binarno-stablo-pretrage", "binarnog stabla pretrage")} i dva čvora iz njega. Vraća se njihov najniži zajednički predak, engleski <i>lowest common ancestor</i>.</p>
        <pre>[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5],  p = 2, q = 8  ->  6
[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5],  p = 2, q = 4  ->  2
[2, 1],                                   p = 2, q = 1  ->  2</pre>
        <p>U drugom primeru je 4 ispod 2, pa je odgovor sam čvor 2.</p>`],
      ["Ključno zapažanje", `
        <p>Uzmi sve čvorove čija je vrednost između p i q, uključujući njih same. Odgovor je onaj koji je u stablu <b>najviši</b>. Zato ne treba praviti puteve ni gledati ko je kome roditelj: dovoljno je silaziti od korena dok se prvi put ne naiđe na vrednost iz tog opsega.</p>`],
      ["Zašto je to tačno", `
        <ul><li><b>Iznad odgovora nema nikoga iz opsega.</b> Svaki viši zajednički predak drži i p i q u istom detetu. Tada su oba manja od njega, ili oba veća, pa on nije između.</li>
        <li><b>Odgovor jeste u opsegu.</b> Kad bi oba bila manja od njega, oba bi bila u levom podstablu, i levo dete bi bilo niži zajednički predak. Isto važi za desno.</li>
        <li><b>Ostali iz opsega su ispod odgovora.</b> Njihova vrednost je na putu poređenja uvek sa iste strane kao p i q, pa silaze istim putem do odgovora.</li></ul>`],
      ["Zamke", `
        <ul><li><b>p veće od q.</b> Uslov ${code("p <= val && val <= q")} tada nikad nije ispunjen i silazak promaši odgovor.</li>
        <li><b>Jednakost.</b> Kad je tekući čvor baš p ili q, tu se staje. Ako se za „oba levo“ napiše ${code("p <= val && q <= val")}, silazak prođe pored čvora koji je odgovor.</li>
        <li><b>Samo jedno poređenje.</b> Da je p levo ne znači da se ide levo. Moraju oba.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 2 do 10<sup>5</sup>, a vrednosti su od −10<sup>9</sup> do 10<sup>9</sup> i sve su različite.</li>
        <li>p i q su različiti, i oba su u stablu. Zato odgovor uvek postoji.</li>
        <li>Da je stablo uravnoteženo se ne obećava. Sme da bude i lanac.</li></ul>`],
      ["Srodni zadaci", `
        <p>${problem("0236", "lowest_common_ancestor_of_a_binary_tree", "Lowest Common Ancestor of a Binary Tree")} je isto pitanje kad vrednosti ne govore ništa o mestu. Tada na koju stranu ići mora da javi obilazak. Opseg koji važi za celo podstablo je osnova i za ${problem("0098", "validate_bst", "Validate Binary Search Tree")}.</p>`],
    ],
  };

  // ---------- 1. obično stablo ----------
  const anyTree = {
    id: "obicno", tab: "1. Bez poretka", name: "Kao za obično stablo", file: "any_tree", title: "Pretraži obe strane i sačekaj ko se javi", height: 300,
    time: "O(n)", space: "O(h)",
    lead: "Rešenje koje ne zna da je stablo uređeno. Pita obe strane svakog čvora, a odgovor je onaj kome obe nešto jave. Ovde služi kao merilo: koliko poredak vredi.",
    pro: "Radi i kad stablo nije uređeno", con: "Obilazi i podstabla za koja vrednost odmah kaže da su pogrešna",
    why: [["Prednost", "Ista funkcija rešava i zadatak 236, bez ikakvog uslova o vrednostima."], ["Mana", "Ne može da stane ranije: i kad je odgovor nađen, ostatak stabla se ipak pretraži."]],
    frames({ root, p, q }) {
      const f = [], way = descent(root, p, q), goal = way.at(-1), under = new Set(ids(goal)), seen = [], hits = [], extra = [];
      f.push({ look: { [root.id]: "active" }, note: "posećeno: 0", hl: ["find(&root, p?.borrow().val, q?.borrow().val)"], say: `Traže se ${p} i ${q}. Vrednosti se porede samo na jednakost, kao da stablo nema nikakav red.` });
      let told = 0;
      const look = (id) => ({ ...paint([seen, "seen"], [hits, "found"]), [id]: hits.includes(id) ? "found" : "active" });
      const go = (x) => {
        if (!x) return null;
        const hit = x.val === p || x.val === q, onWay = way.includes(x);
        if (hit) hits.push(x.id); seen.push(x.id);
        if (!onWay && !hit) extra.push(x);
        const cut = way.slice(0, -1).find((w, i) => !ids(way[i + 1]).includes(x.id) && ids(w).includes(x.id));
        const side = cut && (p < cut.val ? "manji" : "veći");
        f.push({ look: look(x.id), note: `posećeno: ${seen.length}`, hl: hit ? ["if inner.val == p || inner.val == q {", "return Some(Rc::clone(node));"] : ["match (find(&inner.left, p, q), find(&inner.right, p, q)) {"],
          say: hit ? `${x.val} je ${x.val === p ? "p" : "q"}. Javlja sebe naviše, a ispod njega se ne gleda.` : onWay ? `${x.val} nije nijedan od njih, pa se pitaju obe strane.${x === goal ? " Jedna od njih, ili obe, krije traženo, ali se to ovde još ne zna." : ""}`
            : under.has(x.id) ? `${x.val} je ispod odgovora. Silazak bi stao kod ${goal.val} i dovde ne bi stigao.`
            : `${x.val} je <b>suvišna poseta</b>. ${told++ ? `I p i q su ${side} od ${cut.val}, a on je na drugoj strani.` : `Već kod ${cut.val} se vidi da su i p i q ${side}, dakle na drugoj strani. Ovo rešenje to ne pita.`}` });
        if (hit) return x;
        const l = go(x.left), r = go(x.right);
        if (l && r) { f.push({ look: { ...paint([seen, "seen"], [hits, "found"]), [x.id]: "active" }, note: `${x.val}: levo ${l.val}, desno ${r.val}`, hl: ["(Some(_), Some(_)) => Some(Rc::clone(node)),"], say: `Kod ${x.val} su se javile obe strane: levo ${l.val}, desno ${r.val}. On je odgovor i šalje sebe naviše.` }); return x; }
        return l ?? r;
      };
      const ans = go(root);
      f.push({ done: true, answer: ans.val, look: { ...paint([ids(root), "dim"], [extra.map((x) => x.id), "compare"], [way.map((x) => x.id), "seen"]), [ans.id]: "found" }, note: `posećeno ${seen.length}, a silazak bi posetio ${way.length}`, hl: [], say: `Do korena stiže ${ans.val}. ${plural(seen.length, "Posećen je", "Posećena su", "Posećeno je")} ${nodes(seen.length)}, a na putu od korena do odgovora ${plural(way.length, "je samo", "su samo", "ih je samo")} ${way.length}. ${extra.length ? `Suvišni su bili ${vals(extra)}.` : "U većem stablu bi razlika bila mnogo veća."}` });
      return f;
    },
    draw: (f, { root, p, q }) => [...drawTree(root, p, q, f.look), strong("note", 278, f.note)],
    article: [
      ["Ideja", `
        <p>Svaki čvor javlja naviše šta je ispod njega našao: ništa, jedan od dva tražena, ili gotov odgovor. Čvor kome se jave obe strane ima p na jednoj, a q na drugoj, i on je predak koji se traži. Detaljno, sa dokazom, ovo je obrađeno u ${problem("0236", "lowest_common_ancestor_of_a_binary_tree", "zadatku 236")}, gde bolji podatak o strani ne postoji.</p>`],
      ["Šta se ovde gubi", `
        <p>Ništa u kodu ne pita da li je p veće ili manje. Zato i za čvor čija vrednost jasno govori „oba su desno“ prvo prođe ceo levi deo. U uravnoteženom stablu od 100.000 čvorova to su desetine hiljada poseta, a put od korena do odgovora nema više od 17 čvorova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Preskače se samo ono što je ispod p i q. <b>Memorija, O(h)</b> za otvorene pozive.</p>`],
      ["Zamke", `
        <ul><li><b>Rano stajanje nije moguće.</b> Kad leva strana vrati čvor, ne zna se da li je to gotov odgovor ili samo jedan od dva tražena. Desna se mora pretražiti.</li>
        <li><b>Dubina.</b> Lanac od 100.000 čvorova znači isto toliko otvorenih poziva. U niti sa 2 MB steka, koliko Rust daje podrazumevano, program bi pukao; merenje i test zato koriste veću nit.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("spot.as_ref()?")} za prazno mesto odmah vraća ${code("None")}, a to i znači „ovde nema nikog“. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>Šablon ${code("(found, None) | (None, found)")} pokriva tri slučaja: samo levo, samo desno i ništa.</li>
        <li>Porede se vrednosti. Znak ${code("==")} nad čvorovima bi poredio cela podstabla; o tome više u zadatku 236.</li></ul>`],
    ],
  };

  // ---------- 2. dva puta ----------
  const twoPaths = {
    id: "dva_puta", tab: "2. Dva puta", name: "Dva puta od korena", file: "two_paths", title: "Zapiši oba puta i nađi gde se razdvajaju", height: 372,
    time: "O(h)", space: "O(h)",
    lead: "Poredak se koristi za dve obične pretrage: jednom do p, jednom do q. Svaka zapiše čvorove kroz koje prođe, a odgovor je poslednji na kom se zapisi slažu.",
    pro: "Svaki korak je poznat: dve pretrage i jedno poređenje nizova", con: "Zajednički početak prođe dva puta i još ga zapiše",
    why: [["Prednost", "Uz odgovor ostaju i oba puta, pa se odmah zna i rastojanje između p i q."], ["Mana", "Dva niza na gomili za nešto što može da se vidi usput."]],
    frames({ root, p, q }) {
      const f = [], a = pathTo(root, p), b = pathTo(root, q), done = { p: [], q: [] };
      const snap = (o) => f.push({ p: [...done.p], q: [...done.q], cells: {}, ...o });
      snap({ look: { [root.id]: "active" }, note: "oba niza su prazna", hl: ["let to_p = path_to(&root, p?.borrow().val);"], say: "Oba puta počinju u istom korenu. Prvo se traži p." });
      for (const [name, path, want] of [["p", a, p], ["q", b, q]]) path.forEach((x, i) => {
        done[name].push(x);
        const last = x.val === want, again = name === "q" && a[i] === x;
        snap({ look: { ...paint([path.slice(0, i).map((y) => y.id), "seen"]), [x.id]: last ? "found" : "active" }, cells: { [name + i]: last ? "found" : "active" }, note: `traži se ${name} = ${want}`, hl: [last ? "None" : want < x.val ? "node.borrow().left.clone()" : "node.borrow().right.clone()", "path.push(node);"],
          say: last ? `${x.val} je nađen. Upisuje se i on sam, jer je čvor predak samom sebi.${again ? " I ovaj čvor je već u prvom putu." : ""}` : `${want} je ${want < x.val ? "manji" : "veći"} od ${x.val}, pa se ide ${want < x.val ? "levo" : "desno"}.${again ? i ? " I ovo se prolazi drugi put." : " Ovaj čvor je prva pretraga već posetila." : i ? "" : " Čvor se usput zapiše."}` });
      });
      let same = 0;
      while (a[same] && a[same] === b[same]) same++;
      for (let i = 0; i < same; i++) snap({ look: paint([a.slice(0, i + 1).map((x) => x.id), "seen"], [[a[i].id], "compare"]), cells: { ...paint(...[...Array(i)].map((_, j) => [[`p${j}`, `q${j}`], "seen"])), [`p${i}`]: "compare", [`q${i}`]: "compare" }, note: `mesto ${i}: ${a[i].val} = ${b[i].val}`, hl: [".take_while(|(a, b)| Rc::ptr_eq(a, b))"], say: `${i ? `Na mestu ${i} je u oba puta ${a[i].val}. Najniži zajednički je zasad on.` : `Sada se putevi čitaju uporedo. Na početku je u oba koren ${a[0].val}, dakle zajednički predak.`}` });
      const shared = paint(...[...Array(same)].map((_, j) => [[`p${j}`, `q${j}`], "seen"])), goal = a[same - 1];
      const x = a[same], y = b[same];
      f.push({ p: [...a], q: [...b], done: true, answer: goal.val, look: { ...paint([ids(root), "dim"], [a.slice(0, same).map((z) => z.id), "seen"], [[...a.slice(same), ...b.slice(same)].map((z) => z.id), "active"]), [goal.id]: "found" }, cells: { ...shared, [`p${same - 1}`]: "found", [`q${same - 1}`]: "found" }, note: `odgovor: ${goal.val}`, hl: [".last()", ".map(|(shared, _)| shared)"],
        say: `${x && y ? `Na mestu ${same} su ${x.val} i ${y.val}: putevi se razdvajaju, i više se ne mogu sastati.` : `Put do ${x ? "q" : "p"} se ovde završava, jer je ${goal.val} baš taj čvor. Drugi nastavlja ispod njega.`} Poslednji zajednički je ${goal.val}. ${same > 1 ? `Zajedničkih čvorova ima ${same}, i svaki je` : "Zajednički čvor je samo jedan, i on je"} posećen dvaput.` });
      return f;
    },
    draw: (f, { root, p, q }) => {
      const line = (name, y) => [mark.text(`l${name}`, 190, y + 21, `do ${name}`, { anchor: "middle", cls: "label", size: 14 }),
        ...[...Array(MAX_LEVELS)].map((_, i) => { const x = f[name][i]; return mark.cell(`${name}${i}`, 244 + i * 72, y, 56, 32, x ? x.val : "", { size: x && String(x.val).length > 4 ? 13 : 16, state: f.cells[name + i] ?? (x ? "idle" : "ghost") }); })];
      return [...drawTree(root, p, q, f.look), ...line("p", 246), ...line("q", 288), strong("note", 352, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Zajednički preci su oni koji stoje na oba puta od korena. Pošto oba kreću iz istog mesta, zajednički deo je <b>početak</b> oba niza, a najniži zajednički predak je njegov poslednji član.</p>`],
      ["Zašto se putevi ne sastaju ponovo", `
        <p>Svaki čvor osim korena ima tačno jednog roditelja. Kad bi se putevi posle razdvajanja sreli u nekom čvoru, on bi imao dva. Zato je dovoljno čitati do prve razlike.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h):</b> dva silaska i jedno čitanje. <b>Memorija, O(h)</b> za dva niza. U uravnoteženom stablu od 100.000 čvorova je h = 17, a u lancu 100.000.</p>
        <p>Posla je iste vrste kao u silasku, ali niz raste usput, pa se nekoliko puta traži memorija. Koliko to ukupno košta, vidi se u poređenju.</p>`],
      ["Zamke", `
        <ul><li><b>Put bez poslednjeg čvora.</b> Ako se traženi čvor ne upiše u svoj put, za p iznad q bi odgovor bio p-ov roditelj.</li>
        <li><b>Različite dužine.</b> Putevi ne moraju biti jednako dugi. ${code("zip")} sam staje kod kraćeg; petlja sa indeksom bi izašla iz niza.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("zip")}, ${code("take_while")} i ${code("last")} zajedno kažu baš ono što se traži: poslednji par pre prve razlike. Vidi ${concept("zip", "zip")} i ${concept("take-while", "take_while")}.</li>
        <li>${code("Rc::ptr_eq")} pita da li je to <b>isti čvor</b> u memoriji. Oba puta su uzeta iz istog stabla, pa je to najtačnije pitanje.</li>
        <li>${code("into_iter")} troši nizove, pa odgovor može da se vrati bez nove kopije veze.</li></ul>`],
    ],
  };

  // ---------- 3. silazak ----------
  const walkDown = {
    id: "silazak", tab: "3. Silazak", name: "Silazak do razdvajanja", file: "walk_down", title: "Dok su oba na istoj strani, idi za njima", height: 336, best: true, technique: ["Binary search"],
    time: "O(h)", space: "O(1)",
    lead: "Jedan silazak od korena. Dok su p i q oba manja ili oba veća, ide se na tu stranu. Prvi čvor koji ih razdvoji, ili je jednak jednom od njih, jeste odgovor.",
    pro: "Jedan put, bez ikakvog niza i bez rekurzije", con: "Važi samo za stablo pretrage",
    why: [["Zašto ovo", "Najmanje posla koji je moguć: posete se samo čvorovi iznad odgovora i on sam."], ["Kada ne", "Kad stablo nije uređeno po istom poređenju. Tada tiho vraća pogrešan čvor."]],
    frames({ root, p, q }) {
      const f = [], way = descent(root, p, q), goal = way.at(-1), gone = [], n = order(root).length;
      const look = (id, state = "active") => ({ ...paint([gone, "dim"]), [id]: state });
      f.push({ row: true, band: true, look: {}, note: `p = ${p}, q = ${q}`, hl: ["let (p, q) = (p?.borrow().val, q?.borrow().val);", "let mut node = root?;"], say: `Od p i q se uzmu samo vrednosti, ${p} i ${q}. Uokvireni opseg u redu je ono što silazak traži, i ne mora unapred da se zna ko je u njemu.` });
      way.slice(0, -1).forEach((x, i) => {
        const left = p < x.val;
        f.push({ row: true, band: true, look: look(x.id), note: `${p} i ${q} su ${left ? "manji" : "veći"} od ${x.val}`, hl: [left ? "if p < val && q < val {" : "} else if p > val && q > val {", left ? "node.borrow().left.clone()" : "node.borrow().right.clone()"], say: `${x.val} je ${left ? "desno" : "levo"} od celog opsega. I p i q su ${left ? "levo" : "desno"}, pa on nije najniži zajednički predak: njegovo ${left ? "levo" : "desno"} dete takođe drži oba.` });
        const before = gone.length;
        gone.push(x.id, ...ids(left ? x.right : x.left));
        const cut = gone.length - before;
        f.push({ row: true, band: true, look: look(way[i + 1].id), note: `ostalo ih je ${n - gone.length} od ${n}`, hl: ["node = next?;"], say: `${plural(cut, "Otpao je", "Otpala su", "Otpalo je")} ${nodes(cut)}: ${x.val}${cut > 1 ? ` i sve ${left ? "desno" : "levo"} od njega` : ""}. ${i ? "Opet je" : "To je"} ceo ${left ? "desni" : "levi"} kraj reda, ${i ? "" : "kao u binarnoj pretrazi, "}a opseg je ostao netaknut.` });
      });
      const self = goal.val === p || goal.val === q, lo = Math.min(p, q), hi = Math.max(p, q);
      f.push({ row: true, band: true, done: true, answer: goal.val, look: { ...look(goal.id, "found"), ...paint([[p, q].filter((v) => v !== goal.val).map((v) => find(root, v).id), "active"]) }, note: self ? `${goal.val} je ${goal.val === p ? "p" : "q"}` : `${lo} < ${goal.val} < ${hi}`, hl: ["return Some(node);"],
        say: `${self ? `${goal.val} je baš ${goal.val === p ? "p" : "q"}, pa nijedan od dva stroga uslova ne važi i tu se staje.` : `${goal.val} je između njih: ${lo} je levo, a ${hi} desno. Nijedan uslov ne važi i tu se staje.`} <b>Odgovor je ${goal.val}</b>, posle ${way.length === 1 ? "jednog posećenog čvora" : `${way.length} ${plural(way.length, "posećenog čvora", "posećena čvora", "posećenih čvorova")}`}.` });
      return f;
    },
    draw: (f, { root, p, q }) => scene(root, p, q, f),
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("binarna-pretraga", "binarna pretraga")} kojoj je cilj ceo opseg umesto jedne vrednosti. Dok je tekući čvor izvan opsega, zna se na kojoj je strani, i pola stabla otpada. Kad se prvi put uđe u opseg, gotovo je.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: p i q su oba ispod tekućeg čvora, ili su on sam. Na početku je to koren, pa je očigledno.</p>
        <ul><li>Ako su oba manja, oba su u levom podstablu, pa tvrdnja važi i za levo dete. Tekući čvor nije najniži.</li>
        <li>Ako su oba veća, isto važi za desno.</li>
        <li>Inače ih nijedno dete ne drži oba, pa je najniži baš ovaj čvor.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(h):</b> u svakom koraku se siđe za jedan nivo. Za 100.000 čvorova je to najviše 17 koraka kad je stablo uravnoteženo, a do 100.000 u lancu.</p>
        <p><b>Memorija, O(1):</b> čuva se samo tekući čvor. Zato ni najduži lanac ne troši stack.</p>`],
      ["Zamke", `
        <ul><li><b>Znak ${code("<=")}.</b> Sa ${code("p <= val && q <= val")} silazak kod čvora p produži levo i prođe pored odgovora. Uslovi za silazak moraju biti strogi.</li>
        <li><b>Oduzimanje umesto dva poređenja.</b> Poznata prečica ${code("(p - val) * (q - val) > 0")} ovde prelazi opseg tipa ${code("i32")}: razlika ide do 2·10<sup>9</sup>, a proizvod do 4·10<sup>18</sup>.</li>
        <li><b>Čvor koji nije u stablu.</b> Silazak ne proverava da li p i q postoje. Zadatak to obećava; ako u drugom programu nije sigurno, posle silaska ih potraži ispod odgovora.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("p?.borrow().val")} pozajmi čvor samo dok ne prepiše broj. Pošto je ${code("i32")}, ostaje kopija i posle toga p više ne treba.</li>
        <li>${code("node = next?;")} otpusti stari čvor i preuzme novi. Veza ${code("next")} je napravljena pre toga, pa u trenutku dodele više nema nijedne otvorene pozajmice. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${code("clone")} ovde ne kopira podstablo, nego samo poveća ${concept("rc-i-refcell", "brojač vlasnika")} za jedan.</li></ul>`],
    ],
  };

  LC.start({
    number: 235, title: "Lowest Common Ancestor of a Binary Search Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "stablo",
      summary: "Najniži zajednički predak dva čvora u stablu pretrage: silazak do prvog čvora koji ih razdvoji.",
      topics: ["Binary search tree"],
      techniques: ["Binary search", "Bottom-up tree recursion", "Root-to-leaf path", "Recursion"],
      structures: ["Binary search tree", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "match", "? operator", "Rc and RefCell", "take_while", "while let", "zip"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 42 }, { id: "p", label: "p", size: 5 }, { id: "q", label: "q", size: 5 }],
      presets: [
        { label: "p veće od q", values: { t: "50, 20, 80, 10, 40, null, 90, null, null, 30, 45", p: "45", q: "30" } },
        { label: "LeetCode primer 1", values: { t: "6, 2, 8, 0, 4, 7, 9, null, null, 3, 5", p: "2", q: "8" } },
        { label: "LeetCode primer 2: p je predak", values: { t: "6, 2, 8, 0, 4, 7, 9, null, null, 3, 5", p: "2", q: "4" } },
        { label: "LeetCode primer 3", values: { t: "2, 1", p: "2", q: "1" } },
        { label: "Desno, pa levo", values: { t: "20, 10, 70, null, null, 40, 80, 30, 60", p: "30", q: "60" } },
        { label: "Lanac udesno", values: { t: "10, null, 20, null, 30, null, 40", p: "40", q: "30" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = order(root).map((x) => x.val);
        if (all.length < 2) throw new Error("stablo: treba bar dva čvora.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => Math.abs(x) > 9999)) throw new Error("stablo: za prikaz su vrednosti od -9999 do 9999.");
        const bad = all.findIndex((x, i) => i && all[i - 1] >= x);
        if (bad > 0) throw new Error(`stablo: nije stablo pretrage, jer obilazak po redu daje ${all[bad - 1]} pre ${all[bad]}.`);
        const [p, q] = ["p", "q"].map((k) => { const x = Number(v[k]); if (!/^\s*-?\d+\s*$/.test(v[k]) || !all.includes(x)) throw new Error(`${k}: mora da bude vrednost iz stabla.`); return x; });
        if (p === q) throw new Error("p i q moraju da budu različiti čvorovi.");
        return { root, p, q };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * (MAX_NODES - 1)), wide = rnd() < 0.3 ? 12 : 19999, set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * wide) - (wide >> 1));
        const v = [...set].sort((a, b) => a - b);
        const grow = (from, m, room) => {
          if (!m) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, m - 1 - half), hi = Math.min(m - 1, half), at = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: v[from + at], left: grow(from, at, room - 1), right: grow(from + at + 1, m - 1 - at, room - 1) };
        };
        const i = Math.floor(rnd() * n), j = (i + 1 + Math.floor(rnd() * (n - 1))) % n;
        return { root: tree.parse(tree.format(grow(0, n, MAX_LEVELS))), p: v[i], q: v[j] };
      },
      /** Po definiciji, bez poretka: oba su ispod odgovora, a ni ispod jednog njegovog deteta nisu oba. */
      valid({ root, p, q }, ans) {
        const holds = (x) => { const v = order(x).map((y) => y.val); return v.includes(p) && v.includes(q); }, x = find(root, ans);
        return !!x && holds(x) && !holds(x.left) && !holds(x.right);
      },
    },
    scenes: [task, anyTree, twoPaths, walkDown],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["apart", "sa obe strane korena"], ["deep", "blizu dna, isti roditelj"], ["under", "jedan ispod drugog"], ["chain", "lanac udesno"]],
      race: [10, 1000, 100000],
      benchNote: "Vreme je za jedan poziv. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, nad mnogo različitih parova p i q. Stablo je uravnoteženo, osim lanca, a čvorovi su u memoriji razbacani. Oslobađanje stabla se ne meri.",
      verdictTitle: "Izabrano: silazak do razdvajanja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(a / b < 20 ? Math.round((a / b) * 10) / 10 : Math.round(a / b));
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { any_tree: "bez poretka", two_paths: "dva puta" }, kinds = { apart: "sa obe strane korena", deep: "blizu dna", under: "jedan ispod drugog", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.walk_down).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.walk_down)}`)));
        const d = at("deep", 100000), a = at("apart", 100000), c = at("chain", 100000);
        return `<p>Ima najbolju složenost i po vremenu i po memoriji. Za 100.000 čvorova i odgovor blizu dna treba mu ${t(d.walk_down)}, dvama putevima ${t(d.two_paths)}, a rešenju bez poretka ${t(d.any_tree)}.</p>
        <ul><li><b>Koliko poredak vredi:</b> na istom stablu ${x(d.any_tree, d.walk_down)} puta. Na 1.000 čvorova je to ${x(at("deep", 1000).any_tree, at("deep", 1000).walk_down)} puta, i odnos raste sa stablom.</li>
        <li><b>Odgovor je koren:</b> silazak završi posle jednog čvora, za ${t(a.walk_down)}. Dva puta ipak idu do kraja: ${t(a.two_paths)}.</li>
        <li><b>Lanac:</b> tu je i silazak O(n), pa je prednost mala: ${t(c.walk_down)} prema ${t(c.any_tree)} bez poretka. Dva puta su tu najsporija, ${t(c.two_paths)}, jer zapisuju dva dugačka niza.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li></ul>`;
      },
      article: [
        ["Koliko svako rešenje zna", `
          <table><thead><tr><th>rešenje</th><th>šta koristi od poretka</th><th>koje čvorove poseti</th></tr></thead><tbody>
          <tr><td>bez poretka</td><td>ništa</td><td>sve, osim ispod p i q</td></tr>
          <tr><td>dva puta</td><td>gde je p, i posebno gde je q</td><td>put do p i put do q</td></tr>
          <tr><td>silazak</td><td>gde su oba odjednom</td><td>samo do odgovora</td></tr></tbody></table>
          <p>Drugi korak, od dva puta do jednog silaska, donosi i najviše pojednostavljenja: kad se oba pitanja postave istom čvoru, razilaženje se vidi odmah i nema šta da se pamti.</p>`],
        ["Kada poredak ne pomaže", `
          <p>Poredak kaže stranu, ali ne i koliko je stablo duboko. Kod lanca nijedan korak ne odbaci ništa osim jednog čvora. Zato program koji zavisi od ove brzine koristi ${concept("uravnotezeno-stablo", "uravnoteženo stablo")}.</p>`],
        ["U stvarnom programu", `
          <p>Pitanje o zajedničkom pretku se obično postavlja za foldere, kategorije ili rukovodioce. Oni nisu uređeni po vrednosti, ali zapis skoro uvek ima ${code("parent_id")}, pa se ide naviše, a ne naniže. Taj oblik je bliži zadatku ${problem("0160", "intersection_lists", "Intersection of Two Linked Lists")}.</p>
          <p>Silazak po opsegu je ipak koristan: istim pravilom indeks u bazi nađe mesto od kog dalje počinje opseg vrednosti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Isti silazak napisan rekurzivno.</b> Dva uslova i poziv umesto ${code("node = next")}. Poseti iste čvorove, a na lancu može da otvori do 100.000 poziva bez ikakve koristi.</li>
          <li><b>Uređen niz i najviši u opsegu.</b> Doslovan prevod slike iz prve scene: obilazak po redu sa dubinom, pa najmanja dubina između p i q. Za jedno pitanje je O(n). Vredi kad je pitanja mnogo, i tada radi za svako stablo; vidi poređenje u ${problem("0236", "lowest_common_ancestor_of_a_binary_tree", "zadatku 236")}.</li>
          <li><b>Skup predaka.</b> Put do p ide u ${concept("hashset", "HashSet")}, pa se na putu do q pamti poslednji koji je u njemu. To su opet dva puta, samo sa skupljim zapisom.</li></ul>`],
      ],
    },
  });
})();
