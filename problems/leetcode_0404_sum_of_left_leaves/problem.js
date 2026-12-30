// Sum of Left Leaves: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  /** Prvi put vraća true, kasnije false; za objašnjenja koja se ne ponavljaju. */
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- račun ----------
  const MAX_NODES = 11, MAX_LEVELS = 5;
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const isLeaf = (n) => !n.left && !n.right;
  /** Čvorovi redom čvor, levo, desno, svaki sa podatkom da li je levo dete. */
  const preorder = (n, left = false) => (n ? [{ n, left }, ...preorder(n.left, true), ...preorder(n.right)] : []);
  const plus = (a, b) => `${a} + ${b < 0 ? `(${b})` : b} = ${a + b}`;
  const sumText = (vals) => vals.map((v, i) => (i && v < 0 ? `(${v})` : v)).join(" + ");

  // ---------- crtanje ----------
  const SIZE = 36, PLACE = { y: 60, dy: 54, dx: 56 };
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const strong = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const drawTree = (root, f) => tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: f.at === n.id ? "active" : f.hit?.includes(n.id) ? "found" : f.wait?.includes(n.id) ? "compare" : f.seen?.includes(n.id) ? "seen" : "idle", edge: f.edge?.includes(n.id) ? "active" : undefined }) });
  /** Red polja, uvek oko sredine scene, sa natpisom iznad. */
  function strip(key, y, name, items, look = () => "compare", w = 86) {
    const left = (W - items.length * w + 6) / 2;
    return [middle("l" + key, y - 10, name), ...items.map(({ id, t }, i) => mark.cell(key + id, left + i * w, y, w - 6, 32, t, { size: 14, state: look(i) }))];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva uslova: list, i to levi", height: 340,
    lead: "Dato je binarno stablo. Saberi vrednosti svih čvorova koji nemaju decu, a <b>levo</b> su dete svog roditelja.",
    frames({ root }) {
      const f = [], all = preorder(root), leaves = all.filter((x) => isLeaf(x.n)), good = leaves.filter((x) => x.left), bad = leaves.filter((x) => !x.left), inner = all.filter((x) => x.left && !isLeaf(x.n));
      const ids = (l) => l.map((x) => x.n.id), names = (l) => l.map((x) => x.n.val).join(", ");
      f.push({ text: "", say: `Stablo ima ${nodesOf(all.length)}. Za svaki se postavljaju dva pitanja: ima li dece, i kojom vezom visi o roditelju.` });
      f.push({ wait: ids(leaves), text: `listovi: ${names(leaves)}`, say: `Prvo pitanje: bez dece ${leaves.length === 1 ? "je" : "su"} ${names(leaves)}. ${leaves.length === 1 ? "To je jedini list" : "To su listovi"}, i samo oni dolaze u obzir.` });
      const lefts = all.filter((x) => x.left);
      if (lefts.length) f.push({ wait: ids(lefts), edge: ids(lefts), text: `leva deca: ${names(lefts)}`, say: `Drugo pitanje: na levoj vezi ${lefts.length === 1 ? "visi" : "vise"} ${names(lefts)}.${inner.length ? ` Čvor ${inner[0].n.val} jeste levo dete, ali <b>ima decu</b>, pa se ne sabira.` : ""}` });
      if (all.length === 1) f.push({ at: root.id, text: "koren nema roditelja", say: `Koren jeste list, ali nije ničije dete, pa nije ni levo. Ne sabira se.` });
      else if (bad.length) f.push({ at: bad[0].n.id, text: `${bad[0].n.val} je desni list`, say: `List ${bad[0].n.val} visi na desnoj vezi, pa ni on ne ulazi u zbir. U samom čvoru ne piše na kojoj je strani: to zna samo roditelj.` });
      const total = good.reduce((s, x) => s + x.n.val, 0);
      f.push({ hit: ids(good), answer: total, text: good.length > 1 ? `${sumText(good.map((x) => x.n.val))} = ${total}` : `zbir = ${total}`, say: good.length ? `Oba uslova ${good.length === 1 ? "ispunjava" : "ispunjavaju"} ${names(good)}. Odgovor je <b>${total}</b>.` : `Nijedan čvor ne ispunjava oba uslova. Zbir ničega je <b>0</b>.` });
      return f;
    },
    draw: (f, { root }) => [...drawTree(root, f), strong("t", 326, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>U stablu ${code("[3, 9, 20, null, null, 15, 7]")} listovi su 9, 15 i 7. Levi su 9 (dete čvora 3) i 15 (dete čvora 20), pa je odgovor 24. Za stablo od jednog čvora, ${code("[1]")}, odgovor je 0.</p>`],
      ["Šta je ovde novo", `
        <p>Da li je čvor list, vidi se iz njega samog. Da li je <b>levi</b>, ne vidi se: u čvoru stoje samo vrednost i veze ka deci. Taj podatak mora da dođe odozgo. Zato se sva rešenja razlikuju po istom pitanju: ko pamti kojom se vezom sišlo.</p>
        <ul><li>rekurzija ga drži u jednoj promenljivoj, za ceo silazak ulevo;</li>
        <li>stek ga čuva uz svaki čvor koji čeka;</li>
        <li>Morisov obilazak ga ne pamti, nego levo dete proverava dok je još kod roditelja.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Levo dete koje nije list.</b> Ne sabira se, ma koliko levo bilo. U njegovom podstablu ipak može da bude levih listova, pa se u njega mora sići.</li>
        <li><b>Koren koji je sam list.</b> Nema roditelja, pa nije ničije levo dete. Odgovor je 0, a ne njegova vrednost.</li>
        <li><b>Levi list u desnom podstablu.</b> „Levi“ se odnosi na neposrednog roditelja, a ne na levu polovinu stabla.</li>
        <li><b>List na dnu desnog lanca.</b> Ako čvor visi na desnoj vezi, ne ulazi u zbir, ni kad je jedino dete.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 1 do 1000 čvorova.</li>
        <li>Vrednosti su od −1000 do 1000, pa zbir može da bude i negativan. Po veličini ne prelazi milion, i ${code("i32")} je dovoljan.</li>
        <li>O obliku nema obećanja: svih 1000 čvorova sme da bude u jednom lancu.</li></ul>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija sa oznakom", file: "recursive", best: true, technique: ["Depth-first search", "Recursion"], title: "Petlja ulevo, poziv udesno", height: 400,
    time: "O(n)", space: "O(h)",
    lead: "Jedan poziv silazi levim vezama dokle može, i uz put za svako desno dete pokrene nov poziv. Promenljiva <code>is_left</code> kaže da li je bar jednom siđeno ulevo, dakle da li je tekući čvor nečije levo dete.",
    pro: "Poziva ima samo koliko i desnih veza, plus jedan; dugačak lanac ulevo je obična petlja", con: "Dugačak lanac udesno i dalje otvara poziv po čvoru",
    why: [["Zašto je izabrano", "Bez zauzimanja memorije na heap-u, i najbrže na stablima nasumičnog oblika."], ["Zamka", "Oznaka važi za tekući čvor. Mora da se postavi tek posle prvog silaska ulevo."]],
    frames({ root }) {
      const f = [], open = [], seen = [], hit = [], first = tick();
      let calls = 0;
      const snap = (o) => f.push({ calls, open: open.map((x) => ({ ...x })), seen: [...seen], hit: [...hit], ...o });
      const TAKE = "total += node.val;", CALL = "total += sum(right.clone());", STEP = "is_left = true;", START = "let mut is_left = false;", BACK = "return total;";
      snap({ hl: ["root.map_or(0, sum)"], say: `Koren ${root.val} dobija prvi poziv. Pravilo koje važi za svaki poziv: čvor od kog kreće <b>nije</b> levo dete. Za koren je to tačno, jer nema roditelja.` });
      const sum = (top) => {
        calls++;
        const me = { id: calls, top: top.val, total: 0, left: false };
        open.push(me);
        let n = top;
        snap({ at: n.id, what: `poziv od čvora ${n.val}`, hl: [START], say: top === root ? `Poziv kreće sa zbirom 0 i oznakom ${code("is_left = false")}.` : `Nov poziv, od desnog deteta ${n.val}. Ima svoj zbir i svoju oznaku, i ona je opet ${code("false")}.` });
        for (;;) {
          const here = n;
          seen.push(n.id);
          if (n.right) {
            snap({ at: n.id, what: `čvor ${n.val}: nije list`, edge: [n.right.id], hl: [CALL], say: `Čvor ${n.val} ima desno dete ${n.right.val}, pa <b>nije list</b>${me.left && first("inner") ? ", iako jeste levo dete" : ""}. ${first("call") ? "Desna strana dobija poseban poziv, a ovaj čeka njen zbir." : "Za desnu stranu ide nov poziv."}` });
            const got = sum(n.right);
            const was = me.total;
            me.total += got;
            snap({ at: here.id, what: `desna strana: ${got}`, hl: [CALL], say: `Desna strana čvora ${here.val} je vratila ${got}: ${code(plus(was, got))}. ${here.left ? "Sada je na redu leva veza." : "Leve veze nema."}` });
          } else if (me.left && !n.left) {
            const was = me.total;
            me.total += n.val;
            hit.push(n.id);
            snap({ at: n.id, what: `čvor ${n.val}: levi list`, hl: [TAKE], say: `Čvor ${n.val} nema decu, a do njega se stiglo levom vezom. To je <b>levi list</b>: ${code(plus(was, n.val))}.` });
          } else if (!n.left) {
            snap({ at: n.id, what: `čvor ${n.val}: list, ali ne levi`, hl: ["} else if is_left && node.left.is_none() {"], say: `Čvor ${n.val} nema decu, ali je ${code("is_left")} ${code("false")}: ${n === root ? "koren nije ničije levo dete" : "visi na desnoj vezi"}. Ne dodaje se.` });
          }
          if (!n.left) break;
          n = n.left;
          const told = me.left;
          me.left = true;
          snap({ at: n.id, what: `silazak levo, u ${n.val}`, edge: [n.id], hl: ["node = left;", STEP], say: told ? `Još jedan korak ulevo, u ${n.val}, u istom pozivu.` : `Silazi se levo, u ${n.val}. ${first("step") ? `Za to ne treba nov poziv: dovoljno je pomeriti ${code("node")}. Oznaka postaje ${code("true")} i do kraja ovog poziva se ne menja.` : `Oznaka ovog poziva postaje ${code("true")}.`}` });
        }
        open.pop();
        if (top !== root) snap({ what: `vraćeno: ${me.total}`, hl: [BACK], say: `Levo više nema ničega, pa poziv od čvora ${top.val} vraća ${code(me.total)}.` });
        return me.total;
      };
      const total = sum(root), n = preorder(root).length;
      snap({ answer: total, hl: ["root.map_or(0, sum)"], say: `Prvi poziv vraća <b>${total}</b>. Za ${nodesOf(n)} je bilo ${calls} ${plural(calls, "poziv", "poziva", "poziva")}: jedan za koren i po jedan za svako desno dete.` });
      return f;
    },
    draw: (f, { root }) => [label("c", 24, 24, `poziva do sada: ${f.calls}`), label("w", W - 24, 24, f.what ?? "", { anchor: "end" }), ...drawTree(root, f),
      ...(f.open.length ? strip("o", 344, "otvoreni pozivi, tekući je desno: čvor od kog kreće, zbir, oznaka", f.open.map((x) => ({ id: x.id, t: `${x.top}: ${x.total}, ${x.left ? "levo" : "–"}` })), (i) => (i === f.open.length - 1 ? "active" : "compare"), 124) : [middle("lo", 334, f.answer == null ? "nijedan poziv još nije otvoren" : `odgovor: ${f.answer}`)])],
    article: [
      ["Ideja", `
        <p>Leve veze dele stablo na nizove: od korena ulevo do kraja, pa od svakog desnog deteta opet ulevo do kraja. Svaki čvor je u tačno jednom takvom nizu. Jedan poziv obradi jedan niz.</p>
        <p>Prvi čvor niza nije levo dete, a svi ostali jesu. Zato je za oznaku dovoljna jedna promenljiva po pozivu, i ona se promeni najviše jednom.</p>`],
      ["Zašto je tačno", `
        <p>Čvor se sabira kad su tačna oba uslova: ${code("is_left")} je ${code("true")}, a obe veze su prazne. Prvi uslov važi za svaki čvor osim prvog u nizu, i baš to je definicija levog deteta. Do svakog čvora se stiže jednom, jer svaka desna veza pokrene tačno jedan poziv, a svaku levu pređe petlja.</p>
        <p>Posledica: jedan poziv sam doda najviše <b>jednu</b> vrednost, onu sa kraja svog niza. Sve ostalo su zbirovi koje su vratili drugi pozivi.</p>`],
      ["Kraći oblik, i zašto nije on", `
        <p>Isti postupak se obično piše sa dva poziva, a oznaka je parametar:</p>
        <pre>fn sum(spot: &amp;Option&lt;Rc&lt;RefCell&lt;TreeNode&gt;&gt;&gt;, is_left: bool) -> i32 {
    let Some(node) = spot else { return 0; };
    let node = node.borrow();
    if node.left.is_none() &amp;&amp; node.right.is_none() {
        return if is_left { node.val } else { 0 };
    }
    sum(&amp;node.left, true) + sum(&amp;node.right, false)
}</pre>
        <p>Čita se lakše, i za razgovor o ideji je bolji. Ali otvara poziv i za svaki korak ulevo, i za svako prazno mesto pored jedinog deteta. Izmeren je uz ostala rešenja, i brojke su u poređenju.</p>`],
      ["Redosled obilaska", `
        <p>U kodu se prvo reši desna strana čvora, pa se tek onda silazi levo. To je suprotno od uobičajenog. Zbir ne zavisi od redosleda, a ovako posle poziva ne ostaje ništa što bi trebalo zapamtiti: silazak levo je poslednji korak, pa može da bude petlja.</p>`],
      ["Koliko duboko ide", `
        <p>Otvorenih poziva ima najviše koliko i desnih veza na jednom putu, plus jedan. Za lanac ulevo je to jedan poziv, ma koliko lanac bio dug. Za lanac udesno je n, i to je najgori slučaj: 1000 poziva za najveće dozvoljeno stablo. Test pušta i njega, u običnoj niti od 2 MB.</p>
        <p>Kad bi dubina bila neograničena, ni ovo ne bi bilo dovoljno. Tada pomaže tek <a href="#stek">sopstveni stek</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki čvor jednom. <b>Memorija, O(h)</b>, na stack-u programa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Blok ${code("let left = { ... };")} ograničava pozajmicu. Kad se završi, ${code("borrow()")} je vraćen, pa ${code("node = left")} sme da zameni vlasnika. Bez bloka prevodilac to ne dozvoljava. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${code("right.clone()")} uveća brojač u ${concept("rc-i-refcell", "Rc")}, a čvor ostaje jedan. Funkcija prima vlasništvo da bi petlja mogla da drži svoj ${code("node")}.</li>
        <li>${code("root.map_or(0, sum)")}: prazno stablo daje 0, a inače se zove ${code("sum")}. Zadatak prazno stablo ne daje, ali tip ga dozvoljava.</li></ul>`],
    ],
  };

  // ---------- 2. stek ----------
  const stacked = {
    id: "stek", tab: "2. Stek sa oznakom", name: "Stek sa oznakom", file: "explicit_stack", technique: ["Depth-first search"], title: "Uz svaki čvor piše kojom je vezom došao", height: 400,
    time: "O(n)", space: "O(h)",
    lead: "Čvorovi koji čekaju stoje na steku, i uz svaki stoji oznaka da li je levo dete. Oznaku upisuje roditelj, u trenutku kad dete stavi na stek.",
    pro: "Dubina stabla ne troši stack programa, i lanac u bilo koju stranu je običan slučaj", con: "Traži memoriju na heap-u već za prvi čvor, pa na malim stablima kasni",
    why: [["Prednost", "Na dugačkim lancima udesno je brži od rekurzije, i ne može da prepuni stack programa."], ["Mana", "Svaki čvor prođe kroz niz: jedan upis, jedno skidanje i jedan nov vlasnik."]],
    frames({ root }) {
      const f = [], stack = [{ n: root, left: false }], seen = [], hit = [], first = tick();
      let total = 0;
      const snap = (o) => f.push({ total, stack: stack.map((x) => ({ id: x.n.id, t: `${x.n.val}: ${x.left ? "levo" : "–"}` })), wait: stack.map((x) => x.n.id), seen: [...seen], hit: [...hit], ...o });
      snap({ hl: ["stack.extend(root.map(|root| (root, false)));"], say: `Na stek ide koren ${root.val}, sa oznakom ${code("false")}, jer nije ničije levo dete. Na slici umesto nje stoji crta.` });
      while (stack.length) {
        const { n, left } = stack.pop(), kids = [n.left, n.right].filter(Boolean);
        seen.push(n.id);
        if (n.right) stack.push({ n: n.right, left: false });
        if (n.left) stack.push({ n: n.left, left: true });
        if (kids.length) snap({ at: n.id, hl: [...(n.right ? ["stack.push((right.clone(), false));"] : []), ...(n.left ? ["stack.push((left.clone(), true));"] : [])], say: `Skida se ${n.val}. Ima decu, pa se ne sabira${left && first("inner") ? ", iako je levo dete" : ""}. Na stek ${kids.length === 1 ? "ide" : "idu"} ${[n.right && `${n.right.val} sa ${code("false")}`, n.left && `${n.left.val} sa ${code("true")}`].filter(Boolean).join(" i ")}.${kids.length === 2 && first("order") ? " Levo dete ide poslednje, pa je na vrhu i obrađuje se prvo." : ""}` });
        else if (left) {
          const was = total;
          total += n.val;
          hit.push(n.id);
          snap({ at: n.id, hl: ["total += node.val;"], say: `Skida se ${n.val}: oznaka je ${code("true")}, a dece nema. Levi list, ${code(plus(was, n.val))}.` });
        } else snap({ at: n.id, hl: ["if is_left && node.left.is_none() && node.right.is_none() {"], say: `Skida se ${n.val}: dece nema, ali je oznaka ${code("false")}. ${n === root ? "Koren se ne sabira." : first("right") ? "Desni list se ne sabira, i ne ostavlja ništa na steku." : "Ne sabira se."}` });
      }
      snap({ answer: total, hl: ["while let Some((node, is_left)) = stack.pop() {"], say: `Stek je prazan, pa su obiđeni svi čvorovi, svaki jednom. Odgovor je <b>${total}</b>.` });
      return f;
    },
    draw: (f, { root }) => [label("c", 24, 24, `total = ${f.total}`), ...drawTree(root, f), ...(f.stack.length ? strip("s", 344, "stack, vrh je desno: čvor i njegova oznaka", f.stack, (i) => (i === f.stack.length - 1 ? "active" : "compare"), 100) : [middle("ls", 334, f.answer == null ? "stek je prazan" : `odgovor: ${f.answer}`)])],
    article: [
      ["Ideja", `
        <p>Rekurzija podatke o čekanju drži na stack-u programa. Ovde je to običan niz parova: čvor, i odgovor na pitanje da li je levo dete. Isti kostur ima ${problem("0112_path_sum", "Path Sum")}, samo tamo uz čvor stoji broj, a ovde jedan bit.</p>`],
      ["Zašto oznaka mora da putuje", `
        <p>Kad se čvor skine sa steka, njegov roditelj je odavno skinut, i put do njega nije nigde zapisan. Da li je dete bilo levo, znao je samo roditelj, i to u trenutku kad ga je stavljao. Zato se tada i upisuje.</p>`],
      ["Može i bez oznake", `
        <p>Umesto da dete nosi oznaku, roditelj može odmah da pogleda svoje levo dete. Ako je list, doda ga u zbir i ne stavi ga na stek. Tada su na steku samo čvorovi, bez parova. Taj oblik koristi <a href="#moris">sledeće rešenje</a>, jer tamo oznaka nema gde da stoji.</p>`],
      ["Koliko čvorova čeka", `
        <p>Skida se uvek poslednji stavljen. Dok se obrađuje jedno podstablo, na svakom nivou iznad njega čeka najviše jedan brat. Zato na steku nikad nema više od h + 1 čvorova. Za lanac, ulevo ili udesno, to je samo jedan.</p>`],
      ["Red umesto steka", `
        <p>Sa ${concept("red", "redom")} bi se stablo obilazilo ${concept("obilazak-po-nivoima", "po nivoima")}. Zbir je isti, jer redosled nije važan. Razlika je u memoriji: u redu stoji ceo nivo, a najširi nivo punog stabla ima oko polovine svih čvorova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki čvor jednom uđe i jednom izađe. <b>Memorija, O(h)</b>, na heap-u: veza i oznaka zauzimaju 16 bajtova, jer se bit dopuni do pune reči.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("stack.extend(root.map(...))")}: ${code("Option")} može da se prođe kao spisak sa najviše jednim članom, pa prazan koren ne traži poseban uslov. Vidi ${concept("extend", "extend")}.</li>
        <li>${concept("while-let", "while let")} razdvoji par odmah u zaglavlju petlje.</li>
        <li>Kratak oblik ${code("total += ...")} stoji pre stavljanja dece. Redosled nije bitan: list dece nema, pa se izvrši samo jedno od ta dva.</li></ul>`],
    ],
  };

  // ---------- 3. Moris ----------
  const morris = {
    id: "moris", tab: "3. Moris", name: "Morisov obilazak", file: "morris", technique: ["Morris traversal"], title: "Roditelj proveri dete, a nit vrati nazad", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Svaki čvor pogleda svoje levo dete: ako je list, sabere ga i ide dalje udesno. Inače siđe levo, a u najdesniji čvor levog podstabla prethodno upiše privremenu vezu nazad.",
    pro: "Ista memorija za svaki oblik stabla: nekoliko promenljivih", con: "Kroz neke čvorove prolazi više puta, i menja stablo dok radi",
    why: [["Prednost", "Nema ni poziva ni steka, pa dubina nije važna."], ["Mana", "Na stablima nasumičnog oblika je od 10 čvorova naviše sporiji od oba prethodna, a dok radi niko drugi ne sme da čita stablo."]],
    frames({ root }) {
      const f = [], threads = new Map(), seen = [], hit = [], first = tick(), by = new Map(preorder(root).map((x) => [x.n.id, x.n]));
      let total = 0, cur = root;
      const snap = (o) => f.push({ total, threads: [...threads].map(([a, b]) => ({ id: a, t: `${by.get(a).val} → ${by.get(b).val}` })), seen: [...seen], hit: [...hit], ...o });
      const right = (n) => (threads.has(n.id) ? by.get(threads.get(n.id)) : n.right);
      const go = (n) => { const to = right(n); return !to ? "Desno nema ničega, pa je obilazak gotov." : threads.has(n.id) ? `Desna veza je nit, i vodi <b>nazad</b> u ${to.val}.` : `Ide se desno, u ${to.val}.`; };
      const mark1 = (n) => { if (!seen.includes(n.id)) seen.push(n.id); };
      snap({ hl: ["let mut current = root;"], say: `Kreće se od korena ${root.val}. On sam se nikad ne proverava kao list: proverava se samo nečije levo dete.` });
      while (cur) {
        const n = cur;
        mark1(n);
        if (!n.left) {
          snap({ at: n.id, hl: ["let Some(left) = left else {"], say: `Čvor ${n.val} nema levo dete, pa ovde nema šta da se proveri. ${go(n)}` });
          cur = right(n);
          continue;
        }
        if (isLeaf(n.left)) {
          const was = total;
          total += n.left.val;
          hit.push(n.left.id);
          snap({ at: n.id, edge: [n.left.id], hl: ["total += val;"], say: `Levo dete čvora ${n.val} je ${n.left.val}, i ono je list: ${code(plus(was, n.left.val))}. ${first("skip") ? "U njega se ne silazi. " : ""}${go(n)}` });
          cur = right(n);
          continue;
        }
        const walk = [n.left];
        while (walk.at(-1).right) walk.push(walk.at(-1).right);
        const last = walk.at(-1);
        if (threads.has(last.id)) {
          threads.delete(last.id);
          snap({ at: n.id, wait: walk.map((x) => x.id), hl: ["last.borrow_mut().right = None;"], say: `Ponovo u čvoru ${n.val}. Od levog deteta udesno se stiže do ${last.val}, a njegova nit pokazuje baš ovamo. Levo je dakle obiđeno: nit se briše, i stablo je tu opet kakvo je bilo. ${go(n)}` });
          cur = right(n);
        } else {
          threads.set(last.id, n.id);
          snap({ at: n.id, wait: walk.map((x) => x.id), hl: ["last.borrow_mut().right = Some(node.clone());"], say: `Levo dete čvora ${n.val} je ${n.left.val}, i <b>nije list</b>, pa mora da se siđe. ${first("thread") ? `Pre toga se obezbeđuje povratak: najdesniji čvor levog podstabla je ${last.val}, desna veza mu je prazna, i u nju se upiše nit ka ${n.val}.` : `Nit za povratak ide iz ${last.val}.`}` });
          cur = n.left;
        }
      }
      snap({ over: true, answer: total, hl: ["while let Some(node) = current {"], say: `Nema više kuda, i nijedna nit nije ostala. Odgovor je <b>${total}</b>.` });
      return f;
    },
    draw: (f, { root }) => [label("c", 24, 24, `total = ${f.total}`), ...drawTree(root, f), ...(f.threads.length ? strip("t", 344, "niti: iz kog čvora, u koji", f.threads, () => "compare", 110) : [middle("lt", 334, f.over ? `odgovor: ${f.answer}` : "u stablu nema nijedne niti")])],
    article: [
      ["Ideja", `
        <p>${concept("morisov-obilazak", "Morisov obilazak")} koristi prazne desne veze kao podsetnik za povratak. Osnovni postupak je korak po korak u zadatku ${problem("0094_inorder_traversal", "Binary Tree Inorder Traversal")}. Niti na slici nisu strelice, nego spisak ispod stabla.</p>`],
      ["Zašto proverava roditelj", `
        <p>Do čvora se ovde stiže na tri načina: levom vezom, desnom vezom i kroz nit. Kad se u njega uđe, ne vidi se kojim. Oznaka „ja sam levo dete“ bi zato morala stalno da se popravlja. Kad proverava roditelj, pitanje strane i ne postoji: gleda se samo ${code("node.left")}.</p>`],
      ["Zamka: nit čini da list ne izgleda kao list", `
        <p>Čvor u čiju je desnu vezu upisana nit više nema obe veze prazne. Ako bi se u levi list prvo upisala nit, pa se tek onda pitalo da li je list, odgovor bi bio „nije“.</p>
        <p>Ovde se to ne dešava. Levi list je najdesniji čvor samo u podstablu koje čini on sam, dakle jedino za svog roditelja. A roditelj ga prepozna pre nego što bi upisao nit, i u njega uopšte ne siđe.</p>`],
      ["Preskočen silazak", `
        <p>Običan Morisov obilazak bi i u levi list upisao nit, sišao u njega i odmah se vratio. Ovde se to preskače, pa svaki levi list uštedi jedan ulazak, jedan upis i jedno brisanje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: put do najdesnijeg čvora se prolazi dvaput, jednom pri upisu i jednom pri brisanju niti. Ti putevi se za različite čvorove ne preklapaju, pa je ukupno i dalje linearno. <b>Memorija, O(1)</b>.</p>`],
      ["Kad ovo ne sme", `
        <p>Dok obilazak traje, u stablu postoje krugovi. Ako bi neko drugi u tom trenutku obilazio isto stablo, vrteo bi se bez kraja. Zato funkcija ne sme ni da izađe pre kraja, a ovde ni nema razloga: zbir se zna tek posle poslednjeg čvora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Rc::ptr_eq")} poredi adrese. Poređenje vrednosti ne bi valjalo, jer isti broj sme da stoji u više čvorova. Vidi ${concept("match-sa-uslovom", "match guards")}.</li>
        <li>${code("last.borrow_mut()")} prolazi samo ako taj čvor niko trenutno ne pozajmljuje. Zato se veze čitaju kroz ${code("clone")}, a pozajmica odmah završi.</li>
        <li>${code("(uslov).then_some(vrednost)")} daje ${code("Some")} kad je uslov tačan, a inače ${code("None")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 404, title: "Sum of Left Leaves", difficulty: "Lako", url: "https://leetcode.com/problems/sum-of-left-leaves/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: podatak koji se uz čvor nosi naniže je na kartici stablo već pokriven zadatkom 98, a zbir samo levih listova se u programima ne sreće, jer u hijerarhijama deca nemaju levu i desnu stranu",
      summary: "Zbir vrednosti svih listova koji su levo dete svog roditelja.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Depth-first search", "Morris traversal", "Recursion"],
      structures: ["Binary tree", "Stack", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "extend", "if let", "let else", "match guards", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Levo dete koje nije list", values: { t: "3, 9, 20, 4, 6, 15, 7, null, null, -2" } },
        { label: "LeetCode 1", values: { t: "3, 9, 20, null, null, 15, 7" } },
        { label: "LeetCode 2: samo koren", values: { t: "1" } },
        { label: "Levi list u desnom podstablu", values: { t: "1, null, 2, 3" } },
        { label: "Nijedan levi list", values: { t: "1, 2, 5, null, 3, null, 6" } },
        { label: "Lanac ulevo", values: { t: "1, 2, null, 3, null, 4, null, 5" } },
        { label: "Lanac udesno", values: { t: "1, null, 2, null, 3, null, 4, null, 5" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        if (!root) throw new Error("stablo: potreban je bar jedan čvor.");
        const all = preorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova. Zadatak dozvoljava do 1000.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => Math.abs(x.n.val) > 99)) throw new Error("stablo: za prikaz vrednosti treba da budu od −99 do 99.");
        return { root };
      },
      random(rnd) {
        let room = 1 + Math.floor(rnd() * MAX_NODES);
        const grow = (depth) => { if (!depth || !room || (depth < MAX_LEVELS && rnd() < 0.3)) return null; room--; const n = { val: Math.floor(rnd() * 41) - 20 }; n.left = grow(depth - 1); n.right = grow(depth - 1); return n; };
        return { root: tree.parse(tree.format(grow(MAX_LEVELS))) };
      },
      /** Nezavisno od scena: svaki roditelj gleda svoje levo dete. */
      valid({ root }, ans) {
        let sum = 0;
        const line = [root];
        for (const n of line) { if (n.left && !n.left.left && !n.left.right) sum += n.left.val; line.push(...[n.left, n.right].filter(Boolean)); }
        return ans === sum;
      },
    },
    scenes: [task, recursive, stacked, morris],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 100, 1000],
      layouts: [["random", "nasumičan oblik"], ["balanced", "podeljeno popola"], ["left", "lanac ulevo"], ["right", "lanac udesno"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Zadatak dozvoljava do 1000 čvorova.",
      verdictTitle: "Izabrano: rekurzija sa oznakom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), t = (v) => (v < 10000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const a = at("random", 1000), s = at("random", 10), l = at("left", 1000), r = at("right", 1000), names = { explicit_stack: "stek", morris: "Moris" }, kinds = { random: "nasumičan oblik", balanced: "podeljeno popola", left: "lanac ulevo", right: "lanac udesno" };
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((q) => Object.keys(names).filter((m) => q[m] < q.recursive * 0.97).map((m) => `<li>${kinds[k]}, n = ${num(q.n)}: ${names[m]}, ${t(q[m])} prema ${t(q.recursive)}</li>`)));
        return `<p>Sva tri rešenja su O(n). Za 1000 čvorova nasumičnog oblika rekurziji treba ${t(a.recursive)}.</p>
        <ul><li><b>Zašto ne stek:</b> ${t(a.explicit_stack)} za isto stablo, odnos ${x(a.explicit_stack, a.recursive)}. Na malom stablu zauzimanje memorije pojede više od samog posla: za 10 čvorova je odnos ${x(s.explicit_stack, s.recursive)}.</li>
        <li><b>Zašto ne Moris:</b> jedini ima stalnu memoriju, ali za nasumičan oblik mu treba ${t(a.morris)}, odnos ${x(a.morris, a.recursive)}. Uz to privremeno menja stablo.</li>
        <li><b>Zašto ne kraći oblik sa dva poziva:</b> ${t(a.two_calls)} za nasumičan oblik, odnos ${x(a.two_calls, a.recursive)}, a za lanac ulevo ${t(l.two_calls)} prema ${t(l.recursive)}. Za lanac udesno je ${t(r.two_calls)} prema ${t(r.recursive)}${r.two_calls < r.recursive * 0.97 ? ", pa je tu kraći oblik brži" : ""}.</li>
        <li><b>Gde izabrano gubi:</b>${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima ni od jednog za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Ko zna da je čvor levo dete", `
          <table><thead><tr><th>rešenje</th><th>gde stoji podatak</th><th>koliko puta se čuva</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>promenljiva u pozivu</td><td>jednom za ceo niz levih veza</td></tr>
          <tr><td>stek</td><td>uz čvor na steku</td><td>jednom za svaki čvor koji čeka</td></tr>
          <tr><td>Moris</td><td>nigde, pita roditelj</td><td>nijednom</td></tr></tbody></table>`],
        ["Zašto lanac ulevo i lanac udesno nisu isti", `
          <p>Zadatak je skoro simetričan, a vreme izabranog rešenja nije. Levi lanac je jedna petlja u jednom pozivu. Desni je poziv u pozivu, do dna, pa isto toliko povrataka.</p>
          <p>Morisu je baš desni lanac najlakši: niko nema levo dete, pa nema ni niti ni ponovnog prolaza. Od tri rešenja je tu najbrži, a na levom lancu od 10 čvorova naviše najsporiji.</p>
          <p>Mogla je da se izabere i obrnuta podela: petlja udesno, a poziv ulevo. Tada bi se zamenilo i koji je lanac skup. Ovako je izabrano zato što je oznaka ista za ceo levi niz, pa se kod svodi na jednu promenljivu.</p>`],
        ["Duboko koso stablo", `
          <p>Granica je 1000 čvorova, i sva tri rešenja najdublji lanac prođu u običnoj niti testa. Preko te granice opasnost nije samo u rešenju. Kad stablo više nikome ne treba, čvorovi se oslobađaju jedan iz drugog, i to je takođe rekurzija. Test sa lancem od 200.000 čvorova zato i steku i Morisu daje nit sa velikim stack-om, iako njima on ne treba: treba oslobađanju ulaza.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo razumne dubine:</b> rekurzija. Kad brzina nije važna, kraći oblik sa dva poziva.</li>
          <li><b>Dubina dolazi spolja i nije ograničena:</b> stek.</li>
          <li><b>Memorije nema, a stablo niko drugi ne gleda:</b> Moris.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red i obilazak po nivoima.</b> Isti kod kao stek, sa drugim redosledom i više memorije na širokom stablu.</li>
          <li><b>Rekurzija u kojoj roditelj proverava levo dete.</b> Ista ideja, samo podatak ne putuje naniže. Proveru „da li je levo dete list“ ovde ima Moris, jer drugačije ne može.</li>
          <li><b>Prvo skupiti sve listove, pa izdvojiti leve.</b> Spisak bi i tako morao da nosi oznaku, a zbiru spisak ne treba.</li></ul>`],
      ],
    },
  });
})();
