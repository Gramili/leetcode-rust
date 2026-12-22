// Lowest Common Ancestor of a Binary Tree: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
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
  const MAX_NODES = 9, MAX_LEVELS = 4, SIZE = 38, STEP = 62, PLACE = { x: 380, y: 34, dx: STEP, dy: 64 };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const order = (root) => tree.inorder(root);
  const ids = (n) => order(n).map((x) => x.id);
  const find = (root, v) => order(root).find((x) => x.val === v);
  const paint = (...pairs) => { const out = {}; for (const [list, state] of pairs) for (const i of list) out[i] = state; return out; };
  /** Roditelj svakog čvora, po id-u. */
  const parents = (root) => { const out = {}; for (const x of order(root)) for (const c of [x.left, x.right]) if (c) out[c.id] = x; return out; };
  /** Put od korena do čvora, zajedno sa njim. */
  const pathTo = (root, x) => { const up = parents(root), out = []; for (let y = x; y; y = up[y.id]) out.unshift(y); return out; };
  const common = (root, p, q) => { const a = pathTo(root, p), b = pathTo(root, q); return a.filter((x, i) => b[i] === x); };

  // ---------- zajedničko crtanje ----------
  const strong = (key, y, t) => mark.text(key, 380, y, t, { anchor: "middle", cls: "strong", size: 15 });
  /** Stablo sa natpisima p i q. Natpis je na strani suprotnoj od roditelja, pa ga veza ne seče. `edge` je stanje veze ka roditelju. */
  function drawTree(root, p, q, { look = {}, sub = {}, edge = {} }) {
    const at = tree.place(root, PLACE), px = (id) => at.get(at.get(id).parent)?.x ?? Infinity;
    const tag = (key, id) => mark.text(key, at.get(id).x + (px(id) > at.get(id).x ? -27 : 27), at.get(id).y - 10, key, { anchor: "middle", cls: "strong", size: 15 });
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: look[n.id] ?? "idle", edge: edge[n.id], sub: sub[n.id] ?? "" }) }), tag("p", p.id), tag("q", q.id)];
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najniži čvor koji ispod sebe ima oba", height: 312,
    lead: "Dato je binarno stablo i dva njegova čvora, p i q. Treba vratiti najniži čvor ispod kog su oba, pri čemu se čvor računa i kao predak samom sebi. Vrednosti nisu ni u kakvom redu.",
    frames({ root, p, q }) {
      const f = [], all = order(root), both = [p.id, q.id], a = pathTo(root, p), b = pathTo(root, q), shared = common(root, p, q), goal = shared.at(-1);
      f.push({ look: paint([both, "active"]), note: `p je ${p.val}, q je ${q.val}`, say: `Traži se gde se putevi čvorova ${p.val} i ${q.val} ka korenu prvi put sretnu.` });
      // Pravilo iz stabla pretrage, primenjeno gde ne važi.
      const trail = []; let x = root;
      while (x) { trail.push(x); const v = x.val; if (p.val < v && q.val < v) x = x.left; else if (p.val > v && q.val > v) x = x.right; else break; }
      const side = trail.length > 1 || !x ? (p.val < root.val ? "manji" : "veći") : null;
      f.push({ look: { ...paint([trail.map((y) => y.id), "compare"], [both, "active"]) }, note: x ? `silazak po vrednosti bi stao kod ${x.val}` : "silazak po vrednosti bi ispao iz stabla", say: `${side ? `Da je ovo stablo pretrage, iz „oba su ${side} od ${root.val}“ bi sledilo „oba su ${side === "manji" ? "levo" : "desno"}“.` : `Da je ovo stablo pretrage, koren ${root.val} bi razdvojio p i q i tu bi se stalo.`} ${x === goal ? "Ovde bi to slučajno pogodilo" : "To ovde daje pogrešan odgovor"}. Vrednosti <b>ne govore ništa</b> o tome gde je ko.` });
      f.push({ look: { ...paint([a.map((y) => y.id), "compare"]), [p.id]: "active", [q.id]: "active" }, edge: paint([a.map((y) => y.id), "compare"]), note: `preci od p: ${a.map((y) => y.val).reverse().join(", ")}`, say: `Put od p naviše. Svaki čvor na njemu ima p ispod sebe, a ${p.val} je na spisku i sam.` });
      f.push({ look: { ...paint([[...a, ...b].map((y) => y.id), "compare"], [shared.map((y) => y.id), "seen"], [both, "active"]) }, edge: paint([[...a, ...b].map((y) => y.id), "compare"], [shared.map((y) => y.id), "seen"]), note: `zajednički: ${shared.map((y) => y.val).join(", ")}`, say: `Dodat je put od q. ${shared.length === 1 ? `Putevi se sreću tek u korenu ${goal.val}.` : `Na oba puta su ${vals(shared)}. Kad se putevi jednom sretnu, do korena idu zajedno.`}` });
      const count = Object.fromEntries(all.map((y) => [y.id, ids(y).filter((i) => both.includes(i)).length]));
      const twos = all.filter((y) => count[y.id] === 2), ones = all.filter((y) => count[y.id] === 1);
      f.push({ sub: count, look: paint([both, "active"]), note: "broj ispod: koliko traženih drži taj čvor", say: "Isto može da se vidi i bez puteva. Uz svaki čvor je broj: koliko od ta dva ima u njegovom podstablu, računajući njega." });
      f.push({ sub: count, look: paint([twos.map((y) => y.id), "seen"], [ones.map((y) => y.id), "compare"], [both, "active"]), edge: paint([twos.map((y) => y.id), "seen"]), note: `dvojku ${plural(twos.length, "ima", "imaju", "ima")}: ${shared.map((y) => y.val).join(", ")}`, say: `${twos.length === 1 ? "Dvojku ima samo koren." : "Dvojke čine jedan lanac od korena naniže."} Dve dvojke nikad nisu jedna pored druge, jer bi im za to trebala četiri tražena čvora. Traži se najniža.` });
      const kids = [goal.left, goal.right].filter(Boolean), self = goal === p || goal === q;
      f.push({ sub: count, done: true, answer: goal.val, look: { ...paint([ids(root), "dim"], [both, "active"]), [goal.id]: "found" }, edge: paint([kids.filter((y) => count[y.id]).map((y) => y.id), "found"]), note: `odgovor: ${goal.val}`,
        say: `Odgovor je <b>${goal.val}</b>. ${self ? `Dvojka je nastala tako što je ${goal.val} i sam tražen, a drugi je negde ispod njega.` : `Tu se dvojka prvi put pojavi: jedinica sleva, jedinica zdesna.`} ${shared.length > 1 ? "Iznad je takođe svuda 2, ali tamo obe dolaze iz istog deteta." : ""} Rešenja se razlikuju po tome kako do te dvojke dođu.` });
      return f;
    },
    draw: (f, { root, p, q }) => [...drawTree(root, p, q, f), strong("note", 296, f.note)],
    article: [
      ["Šta se traži", `
        <p>Dobija se koren ${concept("binarno-stablo", "binarnog stabla")} i dva čvora iz njega. Vraća se njihov najniži zajednički predak, engleski <i>lowest common ancestor</i>.</p>
        <pre>[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4],  p = 5, q = 1  ->  3
[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4],  p = 5, q = 4  ->  5
[1, 2],                                   p = 1, q = 2  ->  1</pre>
        <p>U drugom primeru je 4 ispod 5, pa je odgovor sam čvor 5.</p>`],
      ["Ključno zapažanje", `
        <p>Svakom čvoru pripiši koliko od dva tražena drži u svom podstablu: 0, 1 ili 2. Odgovor je <b>najniža dvojka</b>. Ona nastaje na tačno dva načina:</p>
        <ul><li>jedinica stigne sleva, a druga zdesna;</li><li>čvor je i sam tražen, a ispod njega je drugi.</li></ul>
        <p>Svaka viša dvojka je samo prosleđena: obe jedinice su joj stigle iz istog deteta.</p>`],
      ["Po čemu je ovo teže od zadatka 235", `
        <p>U ${problem("0235", "lowest_common_ancestor_of_a_bst", "zadatku 235")} vrednost kaže na kojoj su strani p i q, pa je dovoljan jedan silazak. Ovde to ne zna niko dok se ne pogleda. U najgorem slučaju se mora obići celo stablo, jer poslednji neposećen čvor uvek može da bude baš q.</p>`],
      ["Zamke", `
        <ul><li><b>Čvor je predak samom sebi.</b> Ako je q ispod p, odgovor je p, a ne njegov roditelj.</li>
        <li><b>Ista vrednost nije isti čvor.</b> Zadatak obećava da su sve vrednosti različite, pa se ovde sme porediti po vrednosti. U stablu gde se ponavljaju to vraća pogrešan čvor; kako se tada poredi, piše u prvom rešenju.</li>
        <li><b>Oba moraju da postoje.</b> Prvo rešenje se na to oslanja, i bez tog obećanja bi za jedan jedini nađen čvor vratilo njega.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 2 do 10<sup>5</sup>, a vrednosti su od −10<sup>9</sup> do 10<sup>9</sup> i sve su različite.</li>
        <li>p i q su različiti, i oba su u stablu.</li>
        <li>O obliku se ne govori ništa, pa stablo sme da bude i lanac od 10<sup>5</sup> nivoa. To odlučuje i o izboru rešenja.</li></ul>`],
    ],
  };

  // ---------- 1. dva javljanja ----------
  const twoReports = {
    id: "javljanja", tab: "1. Dva javljanja", name: "Dva javljanja", file: "two_reports", title: "Svaki čvor javlja naviše šta je našao", height: 312,
    time: "O(n)", space: "O(h)",
    lead: "Rekurzija u kojoj svako podstablo roditelju vrati jedno: ništa, nađeni čvor, ili gotov odgovor. Čvor kome se jave obe strane je najniži zajednički predak.",
    pro: "Najkraće, i svaki čvor se obradi jednom", con: "Na dubokom stablu prepuni stack, a kad nađe odgovor ne ume da stane",
    why: [["Prednost", "Nema nikakve pomoćne strukture: dovoljna je povratna vrednost."], ["Mana", "Lanac od 100.000 čvorova je dozvoljen, a toliko otvorenih poziva ne staje u običnu nit."]],
    frames({ root, p, q }) {
      const f = [], sub = {}, edge = {}, open = [], done = [], goal = common(root, p, q).at(-1), n = order(root).length;
      let visited = 0, empty = 0, passed = 0, hits = 0;
      const snap = (x, state, o) => f.push({ sub: { ...sub }, edge: { ...edge }, look: { ...paint([open, "compare"], [done, "seen"]), [x.id]: state }, ...o });
      snap(root, "active", { note: "", hl: ["report(&root, p?.borrow().val, q?.borrow().val)"], say: `Koren ${root.val} pita obe svoje strane, a one dalje svoju decu. Odgovori stižu odozdo, i pišu se ispod čvorova: nađeni čvor ili crta, kad nema ničega.` });
      const go = (x) => {
        if (!x) return null;
        visited++; open.push(x.id);
        const close = (got) => { open.pop(); done.push(x.id); sub[x.id] = got ? got.val : "–"; if (got) edge[x.id] = "found"; };
        if (x === p || x === q) {
          close(x); hits++;
          const below = ids(x).length - 1;
          snap(x, "found", { note: `${x.val} javlja sebe`, hl: ["if inner.val == p || inner.val == q {", "return Some(Rc::clone(node));"], say: `${x.val} je ${x === p ? "p" : "q"} i odmah javlja sebe. ${below ? `<b>Ispod njega se ne gleda</b>${hits === 1 ? ", iako tamo može da bude drugi" : ""}: ${hits === 1 ? `ako jeste, odgovor je baš ${x.val}` : "drugi je već nađen na drugom mestu"}.` : "Ispod njega nema ničega."}` });
          return x;
        }
        const l = go(x.left), r = go(x.right), got = l && r ? x : l ?? r;
        close(got);
        const leaf = !x.left && !x.right;
        if (l && r) snap(x, "found", { note: `${x.val}: levo ${l.val}, desno ${r.val}`, hl: ["(Some(_), Some(_)) => Some(Rc::clone(node)),"], say: `Kod ${x.val} stižu <b>dva javljanja</b>: ${l.val} sleva i ${r.val} zdesna. Pošto su na različitim stranama, niko niži ne drži oba. ${x.val} zato naviše javlja sebe.` });
        else if (got) snap(x, "active", { note: `${x.val} prosleđuje ${got.val}`, hl: ["(found, None) | (None, found) => found,"], say: `${x.val} ima jedno javljanje, ${got.val}, sa ${l ? "leve" : "desne"} strane. ${passed++ ? "I on ga samo prosledi." : `Prosledi ga bez izmene. Da li je to jedan od traženih ili gotov odgovor, ${x.val} <b>ne zna i ne mora da zna</b>.`}` });
        else snap(x, "active", { note: `${x.val} nema šta da javi`, hl: ["(found, None) | (None, found) => found,"], say: leaf ? empty++ ? `${x.val} je takođe list bez traženog: javlja da nema ničega.` : `${x.val} nije tražen, a obe strane su prazne. Javlja ${code("None")}: ovde nema ničega.` : `Nijedna strana čvora ${x.val} nije našla ništa, pa ni on.` });
        return got;
      };
      const ans = go(root), last = goal === p ? q : p;
      f.push({ done: true, answer: ans.val, sub: { ...sub }, edge: { ...edge }, look: { ...paint([ids(root), "dim"], [done, "seen"], [[p.id, q.id], "active"]), [ans.id]: "found" }, note: `odgovor: ${ans.val}, posećeno ${visited} od ${n}`, hl: [],
        say: `Iz korena izlazi ${ans.val}. ${goal === p || goal === q ? `${last.val} se nikad nije javio. Pošto sigurno postoji, jedino mesto koje nije pregledano je ispod ${goal.val}, i zato je odgovor tačan.` : `${plural(visited, "Posećen je", "Posećena su", "Posećeno je")} ${nodes(visited)}. Posle dva javljanja se ipak išlo do kraja, jer korenu niko ne kaže da je gotovo.`}` });
      return f;
    },
    draw: (f, { root, p, q }) => [...drawTree(root, p, q, f), strong("note", 296, f.note)],
    article: [
      ["Ideja", `
        <p>Ko je ispod čvora zna samo ono što je ispod. Zato podatak ide ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}. Umesto broja 0, 1 ili 2 iz prve scene, dete vraća korisniju stvar: sam čvor koji je našlo.</p>`],
      ["Zašto je tačno", `
        <p>Za svako podstablo povratna vrednost znači: ${code("None")} ako nema nijednog, p ili q ako je tu tačno jedan, a najniži zajednički predak ako su oba. To se proveri od listova naviše:</p>
        <ul><li>prazno mesto vraća ${code("None")};</li>
        <li>čvor koji je p vraća p. To je tačno i ako je q ispod, jer je p tada predak oba;</li>
        <li>dve neprazne strane znače jedan levo i jedan desno, pa je odgovor ovaj čvor;</li>
        <li>jedna neprazna strana već nosi tačan podatak, pa se samo prosledi.</li></ul>`],
      ["Zašto sme da stane na p", `
        <p>Funkcija ispod p ne gleda, pa ni ne zna da li je q tamo. Ako jeste, niko drugi se neće javiti i do korena stigne p, što je tačan odgovor. Ako nije, javiće se sa druge strane.</p>
        <p>Zaključak važi <b>samo zato što oba sigurno postoje</b>. Kad q uopšte ne bi bio u stablu, rezultat bi opet bio p, i ta dva slučaja se ne bi razlikovala. Tada se mora gledati i ispod, i brojati koliko je nađeno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Preskače se jedino ono što je ispod p i q. Kad se odgovor nađe levo, desna strana korena se svejedno obiđe cela.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive. Na lancu od 100.000 čvorova, prevedeno sa optimizacijama, nije bilo dovoljno ni 4 MB steka; prošlo je tek sa 8 MB. Rust novoj niti daje 2 MB.</p>`],
      ["Kad se vrednosti ponavljaju", `
        <p>Tada ${code("val == p")} više ne pita „da li je ovo taj čvor“. Ni ${code("node == p")} nije rešenje: ${code("Rc")} i ${code("RefCell")} porede sadržaj, i to <b>celo podstablo</b>, pa je i sporo i daje istinu za dve jednake grane na različitim mestima.</p>
        <p>Pravo pitanje je ${code("Rc::ptr_eq(node, p)")}: da li obe veze vode u isti čvor u memoriji. Taj oblik je u modulu ${code("by_identity")} u ${code("src/lib.rs")}, sa testom u kom poređenje po vrednosti pogreši. U programu sa podacima iz baze istu ulogu ima id.</p>
        <p>Za sam zadatak je izabrana vrednost jer je obećano da je jedinstvena, a tako rešenje ne zavisi od toga da li sajt prosleđuje baš čvorove iz stabla ili njihove kopije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match")} nad parom odgovora stavlja sva četiri slučaja na jedno mesto, a prevodilac proverava da nijedan ne nedostaje. Vidi ${concept("match", "match")}.</li>
        <li>${code("spot.as_ref()?")} je ceo slučaj praznog mesta. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>Pozajmica ${code("inner")} ostaje otvorena dok traju pozivi za decu. To je dozvoljeno jer svi samo čitaju.</li></ul>`],
    ],
  };

  // ---------- 2. roditelji ----------
  const ROW = 284;
  const parentMap = {
    id: "roditelji", tab: "2. Roditelji", name: "Mapa roditelja", file: "parent_map", title: "Zapiši ko je kome roditelj, pa se penji", height: 366,
    time: "O(n)", space: "O(n)",
    lead: "Čvor zna svoju decu, ali ne i roditelja. Jedan obilazak to zapiše u mapu. Posle toga se od p i od q ide naviše, a prvi čvor koji je na oba puta je odgovor.",
    pro: "Kad je mapa jednom napravljena, svako novo pitanje je samo penjanje", con: "Za jedno pitanje pravi mapu od skoro celog stabla",
    why: [["Prednost", "Isti oblik ima stvaran podatak: zapis sa poljem parent_id je već ova mapa."], ["Mana", "Upis u mapu je mnogo skuplji od same posete čvoru."]],
    frames({ root, p, q }) {
      const f = [], wait = [root], map = {}, linked = [], seen = [], up = parents(root);
      let missing = 2;
      const snap = (o) => f.push({ map: { ...map }, cells: {}, ...o });
      snap({ look: { [root.id]: "active" }, note: "mapa je prazna", hl: ["let mut waiting = vec![root];"], say: "U donjem redu će ispod svakog čvora pisati njegov roditelj. Koren ga nema, pa će njegovo polje ostati prazno." });
      while (wait.length) {
        const x = wait.pop(); seen.push(x.id);
        const hit = x === p || x === q;
        if (hit) missing--;
        const kids = [x.left, x.right].filter(Boolean), stop = hit && !missing;
        if (!stop) for (const c of [x.right, x.left]) if (c) { map[c.id] = x.val; linked.push(c.id); wait.push(c); }
        const fresh = stop ? [] : kids.map((c) => c.id);
        snap({ look: { ...paint([wait.map((c) => c.id), "compare"], [seen, "seen"], [[p, q].filter((c) => seen.includes(c.id)).map((c) => c.id), "found"]), [x.id]: hit ? "found" : "active" }, edge: paint([linked, "seen"], [fresh, "found"]), cells: paint([linked, "seen"], [fresh, "found"]), note: `upisano roditelja: ${linked.length}`,
          hl: stop ? ["if missing == 0 {", "break;"] : kids.length ? ["parent.insert(child.borrow().val, Rc::clone(&node));"] : ["while let Some(node) = waiting.pop() {"],
          say: stop ? `${x.val} je drugi traženi. Oba puta naviše su već u mapi, pa <b>obilazak staje</b>.${wait.length ? ` ${vals([...wait].reverse())} ${wait.length === 1 ? "ostaje neposećen" : "ostaju neposećeni"}.` : ""}` : `${hit ? `${x.val} je prvi nađen od dva. ` : ""}${kids.length ? `Za ${vals(kids)} se upisuje roditelj ${x.val}.` : `${x.val} nema decu, pa nema ni šta da se upiše.`}` });
        if (stop) break;
      }
      const climbed = [], base = () => paint([linked, "seen"]);
      for (let x = p; x; x = up[x.id]) {
        climbed.push(x.id);
        snap({ look: { ...paint([ids(root), "dim"], [climbed, "seen"]), [q.id]: climbed.includes(q.id) ? "seen" : "found", [x.id]: "active" }, edge: paint([climbed, "seen"]), cells: { ...base(), [x.id]: "active" }, note: `preci od p: ${climbed.map((i) => order(root).find((y) => y.id === i).val).join(", ")}`, hl: [x === p ? "let mut above_p = HashSet::from([p_val]);" : "above_p.insert(val);"], say: x === p ? `Sada naviše. Skup predaka počinje od samog ${p.val}${up[x.id] ? `, a u mapi piše da mu je roditelj ${up[x.id].val}` : ", koji je koren, pa drugih nema"}.` : up[x.id] ? `I ${x.val} ide u skup. Iznad njega je ${up[x.id].val}.` : `${x.val} nema roditelja u mapi: to je koren i penjanje je gotovo.` });
      }
      const tried = [];
      for (let x = q; ; x = up[x.id]) {
        const ok = climbed.includes(x.id);
        const look = { ...paint([ids(root), "dim"], [climbed, "seen"], [tried.map((y) => y.id), "compare"]), [x.id]: ok ? "found" : "active" };
        if (!ok) { snap({ look, edge: paint([climbed, "seen"]), cells: { ...base(), [x.id]: "active" }, note: `${x.val} nije predak od p`, hl: ["while !above_p.contains(&node.borrow().val) {"], say: `${x === q ? `Od q se penje isto tako, ali se usput pita skup. ${x.val} nije u njemu` : `Ni ${x.val} nije u skupu`}, pa se ide kod roditelja ${up[x.id].val}.` }); tried.push(x); continue; }
        snap({ done: true, answer: x.val, look, edge: paint([climbed, "seen"], [tried.map((y) => y.id), "compare"]), cells: base(), note: `odgovor: ${x.val}`, hl: ["while !above_p.contains(&node.borrow().val) {"], say: `${x.val} je u skupu. Pošto se išlo odozdo, ovo je <b>prvi</b>, dakle najniži, koji je predak oba. ${x === q ? `To je sam q: ${p.val} je ispod njega.` : x === p ? `To je sam p: ${q.val} je ispod njega.` : ""}` });
        break;
      }
      return f;
    },
    draw: (f, { root, p, q }) => {
      const at = tree.place(root, PLACE);
      return [...drawTree(root, p, q, f), mark.text("lab", 14, ROW + 21, "roditelj", { cls: "label", size: 13 }),
        ...order(root).map((x) => mark.cell(`m${x.id}`, at.get(x.id).x - 25, ROW, 50, 32, f.map[x.id] ?? "", { size: 16, state: x.id in f.map ? f.cells[x.id] ?? "seen" : "ghost" })), strong("note", 346, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje o precima je lako kad se može ići naviše: od svakog čvora vodi tačno jedan put do korena. Zadati čvor ima veze samo naniže, pa se veze naviše prvo zapišu u ${concept("hashmap", "HashMap")}.</p>
        <p>Posle toga su putevi od p i od q dve liste koje se na nekom mestu spoje i do kraja idu zajedno. To je isti oblik kao u zadatku ${problem("0160", "intersection_lists", "Intersection of Two Linked Lists")}.</p>`],
      ["Zašto je tačno", `
        <p>U skupu su svi preci od p, sa njim samim. Od q se prelaze njegovi preci redom odozdo naviše. Prvi koji je u skupu je predak oba, a svi niži preci od q su već provereni i nisu. Petlja uvek nađe odgovor, jer je koren u skupu.</p>`],
      ["Kada je obilazak gotov", `
        <p>Roditelj se upisuje kad se čvor <b>stavi na stek</b>, dakle pre nego što se poseti. Zato u trenutku kad je drugi traženi nađen, u mapi sigurno stoje svi preci oba, i ostatak stabla ne treba.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> za obilazak i još O(h) za dva penjanja. <b>Memorija, O(n):</b> za stablo od 100.000 čvorova mapa može da ima 99.999 unosa.</p>`],
      ["Zamke", `
        <ul><li><b>Penjanje sa obe strane istovremeno.</b> Ako se oba pomeraju po jedan korak i porede, mimoići će se čim nisu na istoj dubini. Zato skup, ili prethodno izjednačavanje dubina.</li>
        <li><b>Skup bez samog p.</b> Ako je q ispod p, jedini ispravan odgovor bi nedostajao.</li>
        <li><b>Krug u podacima.</b> Stablo ga nema, ali tabela sa poljem ${code("parent_id")} greškom može da ga ima, i tada se penjanje ne završava.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[&inner.right, &inner.left].into_iter().flatten()")} prođe samo kroz decu koja postoje.</li>
        <li>Mapa čuva ${code("Rc")}, a ne samo vrednost, jer na kraju treba vratiti čvor.</li>
        <li>U poslednjoj petlji novi čvor ide prvo u ${code("up")}, pa tek onda u ${code("node")}. Dok se ${code("node")} čita, ne sme da mu se dodeli nova vrednost.</li></ul>`],
    ],
  };

  // ---------- 3. jedan put ----------
  const onePath = {
    id: "jedan_put", tab: "3. Jedan put", name: "Jedan put sa stekom", file: "one_path", title: "Pamti put, i dokle je prvi nađeni još na njemu", height: 372, best: true, technique: ["Tree traversal", "Root-to-leaf path"],
    time: "O(n)", space: "O(h)",
    lead: "Obilazak sa sopstvenim stekom čuva samo put od korena do tekućeg čvora. Kad se prvi nađe, ceo put je njegov. Dalje se pamti najkraća dužina na koju je put skraćen: toliko početnih čvorova je još zajedničko.",
    pro: "Bez rekurzije, i staje čim nađe drugog", con: "Manje očigledno od prvog rešenja",
    why: [["Zašto ovo", "Jedino ima malu memoriju, a da pri tom radi i na lancu od 100.000 čvorova."], ["Kada ne", "Kad je stablo sigurno plitko, prvo rešenje je kraće."]],
    frames({ root, p, q }) {
      const f = [], wait = [], path = [], n = order(root).length;
      let shared = null, visited = 0, kept = 0, x = root, cut = 0, before = null;
      const snap = (state, o) => f.push({ path: [...path], shared, look: { ...paint([wait.map(([c]) => c.id), "compare"], [path.map((y) => y.id), "seen"]), ...(shared == null ? {} : paint([path.slice(0, shared).map((y) => y.id), "found"])), [x.id]: state }, ...o });
      const onStack = () => (wait.length ? ` Na steku ${wait.length === 1 ? "čeka" : "čekaju"} ${vals(wait.map(([c]) => c).reverse())}.` : "");
      snap("active", { note: "put je prazan", hl: ["let mut node = root?;"], say: `Kreće se od korena ${root.val}. Donji red je put od korena do tekućeg čvora, i zasad je prazan.` });
      for (;;) {
        visited++; path.push(x);
        const d = path.length - 1, hit = x === p || x === q, backHl = cut ? ["path.truncate(depth);", ...(shared != null ? ["shared = shared.map(|count| count.min(depth));"] : [])] : ["path.push(node);"];
        if (hit && shared != null) {
          const ans = path[shared - 1], self = ans === p || ans === q;
          snap("active", { note: `zajedničko: ${shared}`, hl: backHl, say: `${x.val} je drugi traženi. ${cut ? `Pre njega je put skraćen na ${d}` : "Pre njega put nije skraćivan"}, pa je zajedničko ${!cut || shared === before ? "ostalo" : `palo sa ${before} na`} ${shared}.` });
          f.push({ done: true, answer: ans.val, path: [...path], shared, look: { ...paint([ids(root), "dim"], [path.map((y) => y.id), "seen"], [[p.id, q.id], "active"]), [ans.id]: "found" }, goal: shared - 1, note: `odgovor: ${ans.val}, posećeno ${visited} od ${n}`, hl: ["Some(count) => return Some(path.swap_remove(count - 1)),"], say: `Poslednji zajednički stoji na mestu ${shared - 1}: <b>${ans.val}</b>. ${self ? "To je prvi nađeni, jer je drugi ispod njega." : "Sve iza njega na putu je dodato posle prvog nađenog."} ${visited < n ? `${plural(n - visited, "Nije posećen", "Nisu posećena", "Nije posećeno")} ${nodes(n - visited)}, jer se odmah staje.` : "Drugi je bio poslednji na redu, pa su posećeni svi."}` });
          return f;
        }
        if (x.left && x.right) wait.push([x.right, path.length]);
        if (hit) { shared = path.length; snap("active", { note: `zajedničko: ${shared}`, hl: ["None => shared = Some(path.len()),"], say: `${x.val} je prvi nađen. Na putu ${shared === 1 ? "je samo on" : "su svi njegovi preci, i on sam"}, pa je zasad zajedničko ${shared}. Od sada taj broj može samo da se <b>smanji</b>.` }); }
        else snap("active", { note: shared == null ? "još nijedan nije nađen" : `zajedničko: ${shared}`, hl: backHl,
          say: shared == null
            ? cut ? `Grana je gotova, pa se sa steka uzima ${x.val}. On ima ${d} ${plural(d, "pretka", "pretka", "predaka")}: put se skrati na ${d}, i ${x.val} se doda.` : `${x.val} nije tražen i ide na put. ${x.left && x.right ? `Levo se ide odmah.${onStack()}` : x.left || x.right ? "Ima samo jedno dete, i tu se ide odmah." : "Dece nema, pa je ova grana gotova."}`
            : cut && shared < before ? `Grana je gotova i put se skrati na ${d}, pa se doda ${x.val}. Zajedničko pada sa ${before} na <b>${shared}</b>: ${path[shared - 1].val} je najniži koji je predak i prvom nađenom i ovome.`
            : `Dodat je ${x.val}. ${kept++ ? `Zajedničko je i dalje ${shared}.` : `On nije predak prvog nađenog, pa zajedničko ostaje ${shared}.`}` });
        if (x.left || x.right) { x = x.left ?? x.right; cut = 0; continue; }
        const [next, depth] = wait.pop();
        cut = path.length - depth; before = shared; path.length = depth; x = next;
        if (shared != null) shared = Math.min(shared, depth);
      }
    },
    draw: (f, { root, p, q }) => [...drawTree(root, p, q, f), mark.text("lab", 190, ROW + 21, "put", { anchor: "middle", cls: "label", size: 14 }),
      ...[...Array(MAX_LEVELS)].flatMap((_, i) => { const x = f.path[i]; return [
        mark.cell(`c${i}`, 244 + i * 72, ROW, 56, 32, x ? x.val : "", { size: 16, state: !x ? "ghost" : f.done && i !== f.goal ? "seen" : f.shared != null && i < f.shared ? "found" : i === f.path.length - 1 ? "active" : "seen" }),
        mark.text(`i${i}`, 272 + i * 72, ROW + 48, i, { anchor: "middle", cls: "label", size: 12 })]; }), strong("note", 360, f.note)],
    article: [
      ["Ideja", `
        <p>Obilazak u dubinu u svakom trenutku stoji na kraju jednog puta od korena. Kad se pomera sa jednog čvora na drugi, put se prvo skrati, pa produži. Između prvog i drugog nađenog čvora put se nekoliko puta skrati, i preživi samo njegov početak. Ono što je preživelo su baš zajednički preci.</p>
        <p>Zato ne treba čuvati put do prvog. Dovoljan je jedan broj: najmanja dužina do koje je put od tada skraćen.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: prvih ${code("shared")} čvorova na putu su preci prvog nađenog, a ostali nisu.</p>
        <ul><li>Kad se prvi nađe, to važi za ceo put.</li>
        <li>Skraćivanje na ${code("depth")} skida krajnje čvorove. Njihova podstabla su završena, pa se oni neće vratiti na put.</li>
        <li>Svaki čvor dodat posle toga je nov i nije predak prvog nađenog, pa se broj nikad ne povećava.</li></ul>
        <p>Kad se nađe drugi, na putu su njegovi preci. Zajednički su oni prvih ${code("shared")}, a najniži je poslednji od njih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju, kad je drugi traženi poslednji na redu. Inače obilazak stane ranije.</p>
        <p><b>Memorija, O(h).</b> Na putu je najviše h čvorova, a na steku čeka najviše po jedno desno dete za svaki nivo. Oba niza su na gomili, pa lanac od 100.000 čvorova prolazi i u niti sa 64 KB steka.</p>`],
      ["Zamke", `
        <ul><li><b>Zajedničko se smanjuje zajedno sa putem.</b> Ako se ${code("shared")} ne skrati u istom koraku kad i put, za dva deteta istog čvora bi odgovor bio prvi nađeni, umesto roditelja.</li>
        <li><b>Broj predaka, a ne nivo od 1.</b> Koren ima 0 predaka, pa je odgovor na mestu ${code("count - 1")}. Zajedničko nikad ne padne ispod 1, jer svako ko čeka na steku ima bar koren iznad sebe.</li>
        <li><b>Put bez skraćivanja.</b> Stek ne javlja da je grana završena. Zato uz svaki čvor stoji dubina; vidi ${concept("put-od-korena-do-lista", "Put od korena do lista")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Option<usize>")} razlikuje „prvi još nije nađen“ od „zajedničko je toliko“, pa nije potrebna posebna oznaka.</li>
        <li>${code("swap_remove(count - 1)")} izvadi čvor iz niza bez pomeranja ostalih i bez nove veze ka njemu. Niz se odmah potom odbacuje, pa poremećen redosled nije važan. Vidi ${concept("swap-remove", "swap_remove")}.</li>
        <li>${code("waiting.extend(right.map(...))")}: ${code("Option")} se ponaša kao niz od nula ili jednog člana, pa za prazno dete ne doda ništa. Vidi ${concept("extend", "extend")}.</li>
        <li>${code("match")} vraća sledeći čvor, i u svakoj grani ga daje. Zato ${code("node")} nikad nije prazan, i petlja ne proverava da li ga ima.</li>
        <li>Levo dete ne ide na stek, nego se odmah posećuje. Tako čvor sa jednim detetom stek uopšte ne dira.</li></ul>`],
    ],
  };

  LC.start({
    number: 236, title: "Lowest Common Ancestor of a Binary Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "stablo",
      summary: "Najniži zajednički predak dva čvora u stablu bez poretka: obilazak koji pamti jedan put i koliko je od njega ostalo zajedničko.",
      topics: ["Binary tree"],
      techniques: ["Tree traversal", "Bottom-up tree recursion", "Root-to-leaf path", "Recursion"],
      structures: ["Binary tree", "HashMap", "HashSet", "Stack", "Vec"],
      rust: ["borrow and borrow_mut", "extend", "match", "? operator", "Rc and RefCell", "swap_remove", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 40 }, { id: "p", label: "p", size: 5 }, { id: "q", label: "q", size: 5 }],
      presets: [
        { label: "Sa dve strane čvora 5", values: { t: "3, 5, 1, 6, 2, 0, 8, null, null, 7, 4", p: "6", q: "4" } },
        { label: "LeetCode primer 1", values: { t: "3, 5, 1, 6, 2, 0, 8, null, null, 7, 4", p: "5", q: "1" } },
        { label: "LeetCode primer 2: p je predak", values: { t: "3, 5, 1, 6, 2, 0, 8, null, null, 7, 4", p: "5", q: "4" } },
        { label: "LeetCode primer 3", values: { t: "1, 2", p: "1", q: "2" } },
        { label: "Oba na desnom kraju", values: { t: "4, 9, 2, 7, 1, 5, 3, null, null, null, null, null, null, 8, 6", p: "8", q: "6" } },
        { label: "Lanac cik-cak", values: { t: "7, 2, null, null, 9, 4", p: "4", q: "2" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = order(root).map((x) => x.val);
        if (all.length < 2) throw new Error("stablo: treba bar dva čvora.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => Math.abs(x) > 999)) throw new Error("stablo: za prikaz su vrednosti od -999 do 999.");
        if (new Set(all).size < all.length) throw new Error("stablo: vrednosti moraju da budu različite.");
        const [p, q] = ["p", "q"].map((k) => { if (!/^\s*-?\d+\s*$/.test(v[k]) || !all.includes(Number(v[k]))) throw new Error(`${k}: mora da bude vrednost iz stabla.`); return find(root, Number(v[k])); });
        if (p === q) throw new Error("p i q moraju da budu različiti čvorovi.");
        return { root, p, q };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * (MAX_NODES - 1)), wide = rnd() < 0.3 ? 12 : 1999, set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * wide) - (wide >> 1));
        const v = [...set];
        const grow = (from, m, room) => {
          if (!m) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, m - 1 - half), hi = Math.min(m - 1, half), at = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: v[from + at], left: grow(from, at, room - 1), right: grow(from + at + 1, m - 1 - at, room - 1) };
        };
        const root = tree.parse(tree.format(grow(0, n, MAX_LEVELS))), i = Math.floor(rnd() * n), j = (i + 1 + Math.floor(rnd() * (n - 1))) % n;
        return { root, p: find(root, v[i]), q: find(root, v[j]) };
      },
      /** Po definiciji: oba su ispod odgovora, a ni ispod jednog njegovog deteta nisu oba. */
      valid({ root, p, q }, ans) {
        const holds = (x) => { const all = order(x); return all.includes(p) && all.includes(q); }, x = find(root, ans);
        return !!x && holds(x) && !holds(x.left) && !holds(x.right);
      },
    },
    scenes: [task, twoReports, parentMap, onePath],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["left", "oba na levom kraju"], ["apart", "sa obe strane korena"], ["under", "jedan ispod drugog"], ["chain", "lanac udesno"]],
      race: [10, 1000, 100000],
      benchNote: "Vreme je za jedan poziv. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, nad mnogo različitih parova p i q, u niti sa dovoljno steka za rekurziju. Stablo je uravnoteženo, osim lanca, a čvorovi su u memoriji razbacani. Oslobađanje stabla se ne meri.",
      verdictTitle: "Izabrano: jedan put sa stekom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { two_reports: "dva javljanja", parent_map: "mapa roditelja" }, kinds = { left: "levi kraj", apart: "sa obe strane korena", under: "jedan ispod drugog", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.one_path).map((s) => `<li>${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.one_path)}</li>`)));
        const l = at("left", 100000), a = at("apart", 100000), c = at("chain", 100000);
        return `<p>Vreme u najgorem slučaju je svima O(n). Odlučuje to što zadatak dozvoljava lanac od 100.000 čvorova: <b>rekurzija na njemu ruši program</b> u niti sa 2 ili 4 MB steka, a izabrano rešenje prolazi i sa 64 KB.</p>
        <ul><li><b>Sa obe strane korena</b>, 100.000 čvorova: jedan put ${t(a.one_path)}, dva javljanja ${t(a.two_reports)}, mapa roditelja ${t(a.parent_map)}.</li>
        <li><b>Rano stajanje:</b> kad su oba na levom kraju, ${t(l.one_path)} prema ${t(l.two_reports)} za dva javljanja. Rekurzija je odgovor našla jednako rano, ali nije mogla da stane.</li>
        <li><b>Mapa roditelja</b> na istom mestu treba ${t(l.parent_map)}, ili ${x(l.parent_map, l.one_path)} puta više od jednog puta: i ona staje rano, ali za svaki čvor upisuje u mapu.</li>
        <li><b>Lanac</b>, u niti sa dovoljno steka: dva javljanja ${t(c.two_reports)}, a izabrano ${t(c.one_path)}, dakle ${x(c.one_path, c.two_reports)} puta sporije. Verovatan razlog: put od toliko čvorova stoji u nizu koji usput raste, a svaka veza na njemu menja i brojač vlasnika u čvoru.</li></ul>
        ${loses.length ? `<p><b>Gde izabrano gubi</b>, sve na šta je naišlo merenje:</p><ul>${loses.join("")}</ul>` : "<p>Izabrano ne gubi ni na jednom merenom rasporedu.</p>"}`;
      },
      article: [
        ["Tri načina da se sazna ko je iznad", `
          <table><thead><tr><th>rešenje</th><th>gde stoji put do korena</th><th>kada staje</th></tr></thead><tbody>
          <tr><td>dva javljanja</td><td>u otvorenim pozivima</td><td>posle celog stabla</td></tr>
          <tr><td>mapa roditelja</td><td>u mapi, za sve čvorove</td><td>kod drugog nađenog, pa još dva penjanja</td></tr>
          <tr><td>jedan put</td><td>u nizu, samo za tekući čvor</td><td>kod drugog nađenog</td></tr></tbody></table>`],
        ["Kada je rekurzija ipak bolji izbor", `
          <p>Prvo rešenje ima najmanje koda i nema nijednu pomoćnu strukturu. Ako se zna da je stablo plitko, na primer zato što ga gradi program koji ga održava uravnoteženim, razlog protiv njega otpada. Na vrlo malim stablima je i brže, jer ne traži memoriju na heap-u.</p>
          <p>Kad dubinu određuje tuđ unos, to više nije pitanje ukusa: prepunjen stack u Rustu ne može da se uhvati i obara ceo program.</p>`],
        ["U stvarnom programu", `
          <p>Traži se najbliži zajednički rukovodilac dva zaposlena, zajednički folder dva fajla ili kategorija iznad dva proizvoda. Takvi podaci skoro uvek već imaju ${code("parent_id")}, dakle mapa roditelja je gotova i <b>obilazak ne treba</b>: ide se samo naviše, O(h). Sva tri rešenja sa ove strane su potrebna tek kad su podaci ugnježdeni, kao JSON ili sintaksno stablo, i čvor ne zna ko je iznad njega.</p>`],
        ["Mnogo pitanja nad istim stablom", `
          <p>Svako rešenje odavde bi za svako pitanje krenulo iz početka. Kad je pitanja mnogo, a stablo se ne menja, isplati se priprema:</p>
          <ul><li><b>Roditelj i dubina svakog čvora.</b> Dublji se podigne za razliku dubina, pa idu zajedno dok se ne sretnu. Priprema O(n), pitanje O(h), memorija O(n). Za plitke hijerarhije je to i kraj priče.</li>
          <li><b>Skokovi po stepenima dvojke.</b> Uz svaki čvor stoji predak na 1, 2, 4, 8... koraka. Priprema i memorija O(n log n), pitanje O(log n) i za lanac.</li>
          <li><b>Ojlerov obilazak.</b> Upiše se dubina svaki put kad obilazak prođe kroz čvor. Zajednički predak je najplići upis između dva čvora, što je ista ona misao kao „najmanja dužina puta“ u izabranom rešenju, samo sa spremljenim minimumima. Sa tabelom minimuma je pitanje O(1), a priprema O(n log n).</li></ul>
          <p>Ovi oblici ovde nisu ni napisani ni mereni.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva zapisana puta.</b> Put do p i put do q, pa poslednji zajednički. To je pristup iz kog je nastao izabrani: kad se primeti da prvi put od trenutka nalaženja samo gubi kraj, kopija postaje suvišna i ostaje jedan broj. Poređenje dva cela puta je prikazano u ${problem("0235", "lowest_common_ancestor_of_a_bst", "zadatku 235")}.</li>
          <li><b>Rekurzija koja broji nađene.</b> Vraća 0, 1 ili 2, a prvi čvor sa dvojkom zapamti. Isti obilazak kao dva javljanja, uz spoljnu promenljivu. Vredi kad p ili q možda ne postoji.</li>
          <li><b>Pitanje „da li je ispod“ za svaki čvor posebno.</b> Od korena se silazi u dete koje sadrži oba, a to se svaki put proverava obilaskom. Na lancu je to O(n²).</li></ul>`],
      ],
    },
  });
})();
