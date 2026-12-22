// Inorder Successor in BST: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const show = (v) => String(v).replace("-", "−");

  // ---------- stablo i račun ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 38, PLACE = { x: 380, y: 34, dx: 60, dy: 52 };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const order = (root) => tree.inorder(root);
  const ids = (n) => order(n).map((x) => x.id);
  const paint = (...pairs) => { const out = {}; for (const [list, state] of pairs) for (const i of list) out[i] = state; return out; };
  const find = (root, p) => order(root).find((x) => x.val === p);
  const ans = (x) => (x ? String(x.val) : "None");

  // ---------- crtanje ----------
  const ROW = 284, H = 396;
  /** Stablo, a ispod njega iste vrednosti po redu, sa oznakom p. */
  function draw(f, { root, p }) {
    const at = tree.place(root, PLACE), all = order(root), look = (n) => f.look?.[n.id] ?? "idle";
    return [
      ...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: look(n) }) }),
      ...all.map((n) => mark.cell(`v${n.id}`, at.get(n.id).x - 24, ROW, 48, 30, f.row === false ? "" : show(n.val), { size: 15, state: f.row === false ? "ghost" : look(n) })),
      mark.pointer("p", at.get(find(root, p).id).x, ROW + 34, "p"),
      mark.text("note", 380, 384, f.note, { anchor: "middle", cls: "strong", size: 15 }),
    ];
  }
  const last = (root, s, rest, more) => ({ answer: ans(s), look: { ...paint([ids(root), "dim"], [rest, "seen"]), ...(s ? { [s.id]: "found" } : {}) }, note: s ? `odgovor: čvor ${show(s.val)}` : "odgovor: None, veće nema", ...more });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sledeći po veličini je nekad dole, a nekad gore", height: H,
    lead: "Dato je binarno stablo pretrage i jedan njegov čvor p. Treba vratiti čvor sa najmanjom vrednošću većom od p, dakle onaj koji u obilasku po redu dolazi odmah posle njega. Ako je p najveći, odgovor je <code>None</code>.",
    frames({ root, p }) {
      const f = [], all = order(root), i = all.findIndex((x) => x.val === p), x = all[i], s = all[i + 1], bigger = all.slice(i + 1);
      f.push({ row: false, look: { [x.id]: "active" }, note: `p = ${show(p)}`, say: `Stablo ima ${nodes(all.length)}, a p je čvor ${show(p)}. Traži se prvi veći od njega.` });
      f.push({ look: { [x.id]: "active" }, note: "isti čvorovi, poređani po veličini", say: "Svaki čvor se spusti u svoju kolonu. U stablu pretrage je sve levo manje, a sve desno veće, pa ispod nastane uređen niz. Sledbenik je prvo polje desno od p." });
      if (!s) f.push({ look: { ...paint([ids(root), "dim"]), [x.id]: "active" }, note: "desno od p nema ničega", say: `${show(p)} je najveća vrednost u stablu. Iza nje nema nikoga, i to je ispravan slučaj, a ne greška.` });
      else {
        const below = ids(x.right).includes(s.id);
        f.push({ look: { ...paint([ids(root), "dim"], [bigger.map((y) => y.id), "compare"]), [x.id]: "active" }, note: `većih od p: ${bigger.length}`, say: `${bigger.length === 1 ? `Veći od p je samo ${show(s.val)}` : `Većih od p ima ${bigger.length}, a treba najmanji među njima, ${show(s.val)}`}. U nizu je to susedno polje. Pitanje je gde je on u stablu.` });
        f.push({ look: { ...paint([ids(root), "dim"], [below ? ids(x.right) : [], "compare"]), [x.id]: "active", [s.id]: "found" }, note: below ? "p ima desno dete: sledbenik je ispod" : "p nema desno dete: sledbenik je iznad", say: below ? `p ima desno podstablo, i sve u njemu je veće od p. ${s === x.right ? `Njegov najmanji je baš desno dete, jer levo od ${show(s.val)} nema ničega.` : `Njegov najmanji je ${show(s.val)}, najlevlji čvor, a ne samo desno dete ${show(x.right.val)}.`}` : `p nema desno podstablo, pa ispod njega nema nikog većeg. Sledbenik je <b>predak</b>: ${show(s.val)}. ${x === s.left ? "Ovde je to roditelj." : `Roditelj čvora p je manji od njega, pa mora da se ide još više.`}` });
      }
      f.push({ ...last(root, s, [x.id]), say: s ? `Odgovor je <b>čvor ${show(s.val)}</b>. Vraća se sam čvor, a ne samo vrednost. Ostaje pitanje kako do njega bez prolaska kroz celo stablo.` : `Odgovor je ${code("None")}.` });
      return f;
    },
    draw,
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[2, 1, 3],                       p = 1  ->  2
[5, 3, 6, 2, 4, null, null, 1],  p = 6  ->  null</pre>
        <p>Ulaz su koren i sam čvor p, a ne njegova vrednost. I odgovor je čvor. U Rustu je „nema ga“ ${code("None")}.</p>`],
      ["Ključno zapažanje", `
        <p>${concept("sledbenik-u-stablu", "Sledbenik")} je na jednom od dva mesta:</p>
        <ul><li><b>Ispod p</b>, ako p ima desno dete: najmanji čvor desnog podstabla.</li>
        <li><b>Iznad p</b>, ako desnog deteta nema: najbliži predak kome je p u levom podstablu.</li></ul>
        <p>Trećeg mesta nema. Kad desno podstablo postoji, svaki predak veći od p je veći i od svega u njemu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 10<sup>4</sup>, a vrednosti od −10<sup>5</sup> do 10<sup>5</sup>.</li>
        <li>Sve vrednosti su različite, i p je sigurno u stablu.</li>
        <li>Čvor ne zna svog roditelja. Oblik u kome zna je zadatak 510, Inorder Successor in BST II.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Sledbenik nije samo desno dete.</b> Od desnog deteta se ide još levo, dokle može.</li>
        <li><b>Sledbenik nije samo roditelj.</b> Ako je p desno dete, roditelj je manji od njega.</li>
        <li><b>Najveći čvor.</b> Nema ni desno dete ni većeg pretka, i odgovor je ${code("None")}.</li></ul>`],
      ["Srodni zadaci", `
        <p>Ko sledbenike traži jedan za drugim, dobija iterator iz zadatka ${problem("0173", "bst_iterator", "od_korena", "Binary Search Tree Iterator")}. Isti silazak, sa pamćenjem najbližeg, je ${problem("0270", "closest_binary_search_tree_value", "silazak", "Closest Binary Search Tree Value")}.</p>`],
    ],
  };

  // ---------- 1. po redu ----------
  const walk = {
    id: "po_redu", tab: "1. Po redu", name: "Obilazak po redu", file: "in_order", title: "Idi redom, i stani jedan korak posle p", height: H,
    time: "O(n)", space: "O(h)",
    lead: "Definicija prevedena u kod: obilazi čvorove od najmanjeg, i kad se vrati p, sledeći koji izađe je odgovor. Ne poredi nijednu vrednost.",
    pro: "Radi i kad stablo nije uređeno, jer mu je važan samo redosled obilaska", con: "Prođe kroz sve što je manje od p, iako se unapred zna da to ne može da bude odgovor",
    why: [["Prednost", "Isti obilazak kao u svakom drugom zadatku, uz jedan bool."], ["Mana", "Za p blizu kraja se obiđe skoro celo stablo."]],
    frames({ root, p }) {
      const f = [], stack = [], past = [], all = order(root); let spot = root, found = false;
      const look = (o) => ({ ...paint([past, "seen"], [stack.map((x) => x.id), "compare"]), ...o });
      const down = () => { while (spot) { stack.push(spot); spot = spot.left; } };
      down();
      f.push({ look: look(), note: `na steku: ${stack.map((x) => show(x.val)).join(", ")}`, hl: ["spot = node.borrow().left.clone();", "stack.push(node);"], say: `Od korena se ide levo dok može, a čvorovi ostaju na steku. Na vrhu je ${show(stack.at(-1).val)}, najmanji u stablu.` });
      for (;;) {
        const x = stack.pop();
        if (!x) { f.push({ ...last(root, null, past), hl: ["let node = stack.pop()?;"], say: `Stek je prazan, a posle p nije izašao niko. Upitnik odmah vraća ${code("None")}. Posećeno je svih ${all.length}.` }); return f; }
        if (found) {
          f.push({ look: look({ [x.id]: "active" }), note: `prethodni je bio p, sada izlazi ${show(x.val)}`, hl: ["if found {"], say: `Izlazi ${show(x.val)}, a ${code("found")} je već postavljen. Znači da je prethodni bio p.` });
          f.push({ ...last(root, x, past), hl: ["return Some(node);"], say: `Odgovor je <b>čvor ${show(x.val)}</b>. Izašlo je ${past.length + 1} od ${all.length}${past.length > 1 ? `, a svi pre p su obiđeni samo da bi se do njega stiglo` : ""}.` });
          return f;
        }
        found = x.val === p; spot = x.right; past.push(x.id); down();
        f.push({ look: look({ [x.id]: "active" }), note: found ? "ovo je p" : `izašlo: ${past.length}`, hl: ["found = Rc::ptr_eq(&node, &p);", "spot = node.borrow().right.clone();"], say: found ? `${show(x.val)} je p. Od sada ${code("found")} važi, i prvi sledeći je odgovor.${x.right ? ` Desno podstablo ide na red, pa je na vrhu steka ${show(stack.at(-1).val)}.` : stack.length ? ` Desno nema ničega, pa sledeći već čeka na steku: ${show(stack.at(-1).val)}.` : ""}` : past.length === 1 ? `${show(x.val)} izlazi prvi. Nije p, pa se ide dalje. ${x.right ? `Desno od njega je podstablo čiji je najmanji ${show(stack.at(-1).val)}.` : "Desno od njega nema ničega."}` : `${show(x.val)} nije p.${x.right ? ` Sledeći je najmanji iz njegovog desnog podstabla, ${show(stack.at(-1).val)}.` : ""}` });
      }
    },
    draw,
    article: [
      ["Ideja", `<p>${concept("obilazak-stabla", "Obilazak po redu")} daje čvorove od najmanjeg ka najvećem. Sledbenik je po definiciji onaj koji izlazi odmah posle p. Dovoljno je zapamtiti da je p upravo izašao.</p>`],
      ["Zašto ne ceo niz", `<p>Mogli bi da se upišu svi čvorovi u niz, pa da se nađe p. To je isto vreme u najgorem slučaju, ali O(n) memorije i uvek pun obilazak. Ovde se stane čim se odgovor pojavi.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u najgorem slučaju: silazak do najmanjeg, pa svi do p. Kad je p najmanji, gotovo je posle jednog silaska, a kad je najveći, obiđe se svih 10.000 čvorova. <b>Memorija, O(h)</b> za stek.</p>`],
      ["Zamke", `
        <ul><li><b>Provera ${code("found")} posle postavljanja.</b> Ako se u istom krugu prvo postavi pa proveri, vrati se sam p.</li>
        <li><b>Stajanje na p.</b> Desno podstablo od p mora prvo da uđe na stek, inače se preskoči baš ono gde je odgovor.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Rc::ptr_eq")} pita da li je to isti čvor u memoriji. Poređenje sa ${code("==")} bi uporedilo i cela podstabla ispod njega; vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("stack.pop()?")} radi dva posla: skida čvor, a kad ga nema, vraća ${code("None")} iz cele funkcije. Vidi ${concept("operator-upitnik", "operator ?")}.</li></ul>`],
    ],
  };

  // ---------- 2. silazak ----------
  const descend = {
    id: "silazak", tab: "2. Silazak od korena", name: "Silazak od korena", file: "descend", technique: ["Binary search", "Tree successor"], title: "Zapamti poslednjeg od kog se skrenulo levo", height: H,
    time: "O(h)", space: "O(1)",
    lead: "Od p treba samo vrednost. Kreni od korena: čvor veći od nje je kandidat, i bolji može da bude samo levo od njega. Čvor koji nije veći otpada zajedno sa svime levo.",
    pro: "Jedna petlja, bez posebnih slučajeva; radi i za vrednost koje u stablu nema", con: "Uvek ide do dna, i kad je odgovor odmah ispod p",
    why: [["Prednost", "Najkraći ispravan kod sa vremenom O(h)."], ["Mana", "Ne koristi to što je čvor p već u rukama."]],
    frames({ root, p }) {
      const f = [], gone = [], way = [], n = order(root).length; let best = null, spot = root, told = false;
      f.push({ look: { [root.id]: "active" }, note: `tražimo najmanji veći od ${show(p)}`, hl: ["let wanted = p?.borrow().val;", "let mut spot = root;"], say: `Od čvora p se uzme samo broj ${show(p)}. Kreće se od korena, a kandidata još nema.` });
      while (spot) {
        const x = spot, big = x.val > p, off = big ? x.right : x.left, cut = ids(off), was = best;
        if (big) best = x;
        spot = big ? x.left : x.right;
        gone.push(...cut, ...(big ? [] : [x.id]));
        f.push({ look: { ...paint([way, "seen"], [gone, "dim"]), ...(was && !big ? { [was.id]: "found" } : {}), [x.id]: "active", ...(spot ? { [spot.id]: "compare" } : {}) }, note: best ? `kandidat: ${show(best.val)}` : "kandidata još nema", hl: big ? ["if node.borrow().val > wanted {", "best = Some(node);"] : ["spot = node.borrow().right.clone();"],
          say: big ? `${show(x.val)} je veći od ${show(p)}, pa je ${was ? `bolji kandidat od ${show(was.val)}, jer je manji` : "kandidat"}. ${cut.length ? `Sve desno od njega je još veće, pa ${plural(cut.length, "otpada", "otpadaju", "otpada")} ${nodes(cut.length)}. ` : ""}${spot ? "Bolji može da bude samo levo." : "Levo nema ničega."}`
            : `${show(x.val)} ${x.val === p ? "je sam p" : `je manji od ${show(p)}`}, dakle nije veći. Otpada ${cut.length ? "zajedno sa svime levo od njega" : "samo on"}${told ? "" : ", a kandidat se ne menja"}. ${spot ? "Dalje se ide desno." : "Desno nema ničega."}` });
        if (!big) told = true;
        way.push(x.id);
      }
      f.push({ ...last(root, best, way), hl: ["let mut best = None;"], say: best ? `Put je gotov, i važi poslednji kandidat: <b>čvor ${show(best.val)}</b>. ${plural(way.length, "Posećen je", "Posećena su", "Posećeno je")} ${nodes(way.length)} od ${n}. ${way.at(-1) === best.id ? "" : "Poslednji posećen čvor nije odgovor, pa je pamćenje neophodno."}` : `Nijednom se nije skrenulo levo, pa kandidata nema: ${show(p)} je najveća vrednost. Odgovor je ${code("None")}.` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Ovo je ${concept("binarna-pretraga", "binarna pretraga")} za prvu vrednost veću od zadate, samo što sredinu bira oblik stabla. U uređenom nizu isto radi ${concept("partition-point", "partition_point")} sa uslovom ${code("v <= x")}.</p>`],
      ["Zašto je tačno", `<p>Tokom silaska važi: odgovor je ili zapamćeni kandidat, ili je u podstablu u koje se ulazi. Kad je čvor veći od tražene vrednosti, sve desno je lošije od njega. Kad nije, sve levo je još manje. U oba slučaja se odbaci samo ono što sigurno nije odgovor.</p>`],
      ["Šta se dešava kod p", `<p>Petlja ne staje na p. On nije veći od sebe, pa se skrene desno i nastavi. Ako desno podstablo postoji, svi u njemu su veći od p, pa se dalje ide stalno levo, do najmanjeg. Oba slučaja iz zadatka tako ispadnu iz istog pravila, bez posebnog uslova.</p>`],
      ["Složenost", `<p><b>Vreme, O(h)</b>: jedan put do dna. U uravnoteženom stablu od 10.000 čvorova je to najviše 14 poseta, a u lancu do 10.000. <b>Memorija, O(1)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Znak ≥ umesto &gt;.</b> Tada bi kandidat bio sam p, a levo od njega nema boljeg.</li>
        <li><b>Rani izlaz kod p.</b> Tačan je samo ako p nema desno dete.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.borrow().val > wanted")} pozajmi čvor samo dok traje poređenje. Zato čvor posle toga sme da se premesti u ${code("best")}.</li>
        <li>Veza levo se kopira <b>pre</b> premeštanja, jer se posle ${code("Some(node)")} do čvora više ne dolazi pod starim imenom. Vidi ${concept("clone", "clone")}.</li></ul>`],
    ],
  };

  // ---------- 3. dva slučaja ----------
  const cases = {
    id: "dva_slucaja", tab: "3. Dva slučaja", name: "Dva slučaja", file: "two_cases", best: true, technique: ["Binary search", "Tree successor"], title: "Ima desno dete: dole. Nema ga: gore.", height: H,
    time: "O(h)", space: "O(1)",
    lead: "Čvor p je već dat, pa se kreće od njega. Ako ima desno dete, odgovor je najmanji ispod njega i koren nije ni potreban. Inače se od korena silazi do p i pamti poslednji od kog se skrenulo levo.",
    pro: "Kad p ima desno dete, put je najčešće kratak; u merenju najbrže za bilo koji čvor", con: "Dva odvojena puta kroz kod, i svaki mora da se proveri",
    why: [["Zašto ovo", "Ista složenost kao silazak, a u proseku manje poseta."], ["Kada ne", "Kad je poznata samo vrednost, a ne i čvor: tada silazak od korena."]],
    frames({ root, p }) {
      const f = [], all = order(root), n = all.length, x = find(root, p), way = [];
      f.push({ look: { [x.id]: "active", ...(x.right ? { [x.right.id]: "compare" } : {}) }, note: x.right ? "p ima desno dete" : "p nema desno dete", hl: ["let below = p.borrow().right.clone();"], say: `Kreće se od samog p, a ne od korena. ${x.right ? `Desno dete postoji, ${show(x.right.val)}, pa je sledbenik u tom podstablu.` : "Desnog deteta nema, pa ispod p nema nijednog većeg. Ko god da je sledbenik, iznad je."}` });
      if (x.right) {
        let node = x.right;
        for (;;) {
          way.push(node.id);
          const left = node.left;
          f.push({ look: { ...paint([ids(root), "dim"], [ids(x.right), "idle"], [way, "seen"]), [x.id]: "seen", [node.id]: "active", ...(left ? { [left.id]: "compare" } : {}) }, note: left ? `levo od ${show(node.val)} ima još` : `levo od ${show(node.val)} nema ničega`, hl: [left ? "Some(smaller) => node = smaller," : "None => return Some(node),"], say: left ? `${show(node.val)} je veći od p, ali levo od njega je ${show(left.val)}, koji je manji, a i dalje veći od p. Ide se levo.` : `Levo od ${show(node.val)} nema ničega, pa je to najmanji čvor u podstablu.` });
          if (!left) break;
          node = left;
        }
        f.push({ ...last(root, node, [x.id, ...way]), hl: ["let left = node.borrow().left.clone();"], say: `Odgovor je <b>čvor ${show(node.val)}</b>. Ispod p ${plural(way.length, "je pogledan", "su pogledana", "je pogledano")} ${nodes(way.length)} od ${n}. ${x === root ? "Ovde je p koren, pa se krenulo od istog mesta kao i u prethodnom rešenju." : "Koren i put od njega do p nisu ni dodirnuti."}` });
        return f;
      }
      let spot = root, above = null;
      for (;;) {
        const big = p < spot.val, me = spot.val === p, was = above;
        if (big) above = spot;
        f.push({ look: { ...paint([ids(root), "dim"], [way, "seen"]), ...(was ? { [was.id]: "found" } : {}), [spot.id]: "active", [x.id]: me ? "active" : "compare" }, note: above ? `poslednji veći na putu: ${show(above.val)}` : "većeg na putu još nema", hl: big ? ["if wanted < node.borrow().val {", "above = Some(node);"] : ["spot = node.borrow().right.clone();"],
          say: me ? `Stiglo se do p. Desno od njega nema ničega, pa se petlja završava. ${above ? `Važi poslednji predak od kog se skrenulo levo, ${show(above.val)}.` : "Nijednom se nije skrenulo levo."}` : big ? `${show(spot.val)} je veći od p, pa se ide levo i on se zapamti. ${was ? `Bolji je od ${show(was.val)}, jer je niže na putu, dakle manji.` : "Svi koji dođu posle njega na ovom putu biće manji od njega."}` : `${show(spot.val)} je manji od p. Ide se desno, a pamti se isto što i dosad.` });
        if (me) break;
        way.push(spot.id); spot = big ? spot.left : spot.right;
      }
      f.push({ ...last(root, above, [...way, x.id]), hl: ["let mut above = None;"], say: above ? `Odgovor je <b>čvor ${show(above.val)}</b>. Na putu od korena do p ${plural(way.length, "je bio", "su bila", "je bilo")} ${nodes(way.length)}.` : `Nema ni desnog deteta ni većeg pretka, pa je p najveći. Odgovor je ${code("None")}.` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Silazak od korena prvo prođe put do p, a tek onda traži ispod njega. Kad p ima desno dete, taj prvi deo je suvišan: odgovor je sigurno ispod p, a do p ne mora da se dolazi, jer je dat.</p>`],
      ["Zašto je tačno, kad desno dete postoji", `<p>Sve u desnom podstablu je veće od p. Neka je a predak veći od p. Tada je p u njegovom levom podstablu, a sa njim i celo podstablo ispod p, pa je a veći i od svih njih. Najmanji u desnom podstablu je zato manji od svakog drugog kandidata. Najmanji je onaj do koga se stigne idući stalno levo.</p>`],
      ["Zašto je tačno, kad ga nema", `<p>Veći od p su tada samo preci od kojih se skrenulo levo i ono što im je desno. Od takvih predaka najmanji je najniži, jer je svaki sledeći na putu u levom podstablu prethodnog. Zato se pri svakom skretanju levo stari zapis sme prepisati.</p>`],
      ["Koliko je put kratak", `<p>U uravnoteženom stablu otprilike polovina čvorova ima desno dete. Većina takvih je pri dnu, jer je tamo i većina čvorova, pa ispod sebe imaju samo nivo ili dva. Zato je u prvom slučaju put najčešće jedan ili dva koraka, dok silazak od korena uvek prođe celu visinu.</p>`],
      ["Složenost", `<p><b>Vreme, O(h)</b> u oba slučaja, <b>memorija O(1)</b>. Za čvor bez desnog deteta posao je isti kao kod silaska, uz jednu proveru više.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje desnog deteta.</b> Tačno je samo kad ono nema levo dete.</li>
        <li><b>Traženje roditelja umesto pretka.</b> Ako je p desno dete, i roditelj je desno dete, treba se peti više puta.</li>
        <li><b>Drugi slučaj spojen sa prvim.</b> Ako se posle neuspelog prvog slučaja vrati ${code("None")}, svaki list dobije pogrešan odgovor.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let left = node.borrow().left.clone();")} je poseban red namerno. U ${code("match node.borrow().left.clone()")} bi pozajmica živela do kraja celog ${code("match")}-a, pa ${code("node = smaller")} ne bi prošlo.</li>
        <li>Kod p se u drugoj petlji ne staje posebno: nije veći od sebe, skrene se desno, a tamo nema ničega.</li>
        <li>Vraća se ${code("Rc")} ka postojećem čvoru, dakle još jedan vlasnik istog čvora, a ne kopija.</li></ul>`],
    ],
  };

  LC.start({
    number: 285, title: "Inorder Successor in BST", difficulty: "Srednje", url: "https://leetcode.com/problems/inorder-successor-in-bst/", strict: true,
    meta: {
      date: "2026-12-22",
      card: "opseg-u-uredjenom",
      summary: "Za dati čvor stabla pretrage nađi čvor sa prvom većom vrednošću, ili None ako ga nema.",
      topics: ["Binary search tree"],
      techniques: ["Binary search", "Tree successor", "Tree traversal"],
      structures: ["Binary search tree", "Stack"],
      rust: ["? operator", "borrow and borrow_mut", "clone", "if let", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 42 }, { id: "p", label: "p", size: 7 }],
      presets: [
        { label: "Sledbenik ispod, ali nije dete", values: { t: "50, 20, 90, 10, 30, 70, 95, null, null, null, 40, 60, 80", p: "50" } },
        { label: "Sledbenik je daleki predak", values: { t: "50, 20, 90, 10, 30, 70, 95, null, null, null, 40, 60, 80", p: "40" } },
        { label: "LeetCode 1", values: { t: "2, 1, 3", p: "1" } },
        { label: "LeetCode 2: p je najveći", values: { t: "5, 3, 6, 2, 4, null, null, 1", p: "6" } },
        { label: "Duboko levo ispod desnog deteta", values: { t: "10, 5, 60, null, null, 40, 70, 20", p: "10" } },
        { label: "Lanac udesno", values: { t: "10, null, 20, null, 30, null, 40", p: "20" } },
        { label: "Lanac ulevo", values: { t: "40, 30, null, 20, null, 10", p: "10" } },
        { label: "Samo jedan čvor", values: { t: "0", p: "0" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = order(root).map((x) => x.val);
        if (!all.length) throw new Error("stablo: treba bar jedan čvor.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x < -999 || x > 999)) throw new Error("stablo: za prikaz su vrednosti od −999 do 999.");
        const bad = all.findIndex((x, i) => i && all[i - 1] >= x);
        if (bad > 0) throw new Error(`stablo: nije stablo pretrage, jer obilazak po redu daje ${all[bad - 1]} pre ${all[bad]}.`);
        const p = Number(v.p.trim().replace("−", "-"));
        if (!v.p.trim() || !all.includes(p)) throw new Error("p: mora da bude vrednost nekog čvora iz stabla.");
        return { root, p: p || 0 };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_NODES), wide = rnd() < 0.5 ? 14 : 1900, set = new Set();
        while (set.size < n) set.add(Math.floor((rnd() - 0.5) * wide) || 0);
        const v = [...set].sort((a, b) => a - b);
        const grow = (from, m, room) => {
          if (!m) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, m - 1 - half), hi = Math.min(m - 1, half), at = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: v[from + at], left: grow(from, at, room - 1), right: grow(from + at + 1, m - 1 - at, room - 1) };
        };
        return { root: tree.parse(tree.format(grow(0, n, MAX_LEVELS))), p: v[Math.floor(rnd() * n)] };
      },
      /** Nezavisno od reda u stablu: najmanja od svih većih vrednosti. */
      valid({ root, p }, a) {
        const all = []; const go = (x) => { if (x) { all.push(x.val); go(x.left); go(x.right); } }; go(root);
        const bigger = all.filter((x) => x > p);
        return a === (bigger.length ? String(Math.min(...bigger)) : "None");
      },
    },
    scenes: [task, walk, descend, cases],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["any", "p je bilo koji čvor"], ["no_right", "p nema desno dete"], ["first", "p je najmanji"], ["chain", "lanac ulevo"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za jedan poziv. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, nad mnogo različitih čvorova. Stablo je uravnoteženo, osim lanca, a čvorovi su u memoriji razbacani. Oslobađanje stabla se ne meri.",
      verdictTitle: "Izabrano: dva slučaja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(a / b < 20 ? Math.round((a / b) * 10) / 10 : Math.round(a / b));
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { in_order: "po redu", descend: "silazak" }, kinds = { any: "bilo koji čvor", no_right: "bez desnog deteta", first: "najmanji", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.two_cases * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.two_cases)}`)));
        const a = at("any", 10000), a1 = at("any", 1000), r = at("no_right", 1000), m = at("first", 10000), c = at("chain", 10000);
        return `<p>Oba silaska su O(h) bez dodatne memorije, pa odlučuje merenje. Za bilo koji čvor od 10.000 dva slučaja traju ${t(a.two_cases)}, silazak od korena ${t(a.descend)}, a obilazak po redu ${t(a.in_order)}.</p>
        <ul><li><b>Odakle prednost:</b> kad p ima desno dete, put od korena do p se preskoči. Za 1.000 čvorova je to ${x(a1.descend, a1.two_cases)} puta manje vremena u proseku.</li>
        <li><b>Kad desnog deteta nema,</b> prednost ne može ni da postoji, jer oba idu istim putem: ${t(r.two_cases)} prema ${t(r.descend)} za 1.000 čvorova.</li>
        <li><b>Najbolji slučaj za obilazak po redu</b> je najmanji čvor. I tada je sporiji, ${t(m.in_order)} prema ${t(m.two_cases)}, jer usput puni stek.</li>
        <li><b>Lanac ulevo:</b> nijedan čvor nema desno dete, a visina je n, pa su i oba silaska O(n): ${t(c.two_cases)} i ${t(c.descend)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje koristi", `
          <table><thead><tr><th>rešenje</th><th>od p uzima</th><th>koje čvorove poseti</th></tr></thead><tbody>
          <tr><td>po redu</td><td>adresu</td><td>sve do p, i još jedan</td></tr>
          <tr><td>silazak od korena</td><td>vrednost</td><td>ceo put do dna</td></tr>
          <tr><td>dva slučaja</td><td>desno dete, pa vrednost</td><td>samo ispod p, ili samo iznad</td></tr></tbody></table>`],
        ["Kada je silazak od korena bolji izbor", `
          <p>Kad p nije čvor nego broj: „prvi termin posle 14:30“, a termina u 14:30 nema. Dva slučaja tada nemaju odakle da krenu. Razlika u brzini je nekoliko desetina nanosekundi, pa je u svom programu kraći kod čest razlog da se uzme on.</p>`],
        ["U stvarnom programu", `
          <p>Stablo je obično ${concept("btreeset", "BTreeSet")} ili ${code("BTreeMap")}, i sledbenik je ${code("range((Excluded(x), Unbounded)).next()")}. U uređenom nizu je to element na mestu ${code("partition_point(|v| *v <= x)")}, a u bazi ${code("WHERE kljuc > ? ORDER BY kljuc LIMIT 1")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi čvorovi u niz.</b> Isto što i obilazak po redu, uz O(n) memorije.</li>
          <li><b>Rekurzivan silazak.</b> Isti put, uz memoriju O(h).</li>
          <li><b>${concept("morisov-obilazak", "Morisov obilazak")}.</b> Obilazak po redu bez steka. Smanjio bi memoriju, ali vreme ostaje O(n), a stablo se privremeno menja.</li>
          <li><b>Penjanje od p ka korenu.</b> Tražilo bi vezu ka roditelju, koju ovaj čvor nema. Sa njom drugi slučaj ne bi morao da kreće od korena.</li></ul>`],
      ],
    },
  });
})();
