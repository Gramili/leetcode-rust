// Recover Binary Search Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const list = (ids, val) => code(`[${ids.map((i) => val[i]).join(", ")}]`);

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 36, dy: 54, dx: 48 };
  /** Čvorovi pod rednim brojem iz zapisa, i vrednosti po istom broju. */
  const index = (root) => { const by = {}, val = {}; for (const n of tree.inorder(root)) { by[n.id] = n; val[n.id] = n.val; } return { by, val, order: tree.inorder(root).map((n) => n.id) }; };
  const levels = (n) => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);
  const drawTree = (root, look) => tree.marks(root, { ...PLACE, size: SIZE, look });
  /** Šira polja samo kad ima dugih brojeva, da red stane i na telefon. */
  const cellWidth = (root) => (tree.inorder(root).some((n) => String(n.val).length > 5) ? 56 : 46);
  /** Red polja na stalnim mestima: `slots` je broj mesta, pa se polja ne pomeraju kad red raste. */
  function strip(key, y, label, items, slots, { w = 46, look = () => ({}) } = {}) {
    const step = w + 4, left = (W - slots * step + 4) / 2;
    return [mark.text("l" + key, W / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...items.map((t, i) => mark.cell(key + i, left + i * step, y, w, 34, t, { size: String(t).length > 6 ? 9 : String(t).length > 3 ? 12 : 16, ...look(i) }))];
  }
  function parseTree(text, low, high, least) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = tree.inorder(root);
    if (all.length < least) throw new Error(`stablo: treba bar ${least} ${plural(least, "čvor", "čvora", "čvorova")}.`);
    if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (levels(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    if (all.some((n) => n.val < low || n.val > high)) throw new Error(`stablo: vrednosti su od ${low} do ${high}.`);
    return root;
  }
  /** Nasumičan oblik u koji se vrednosti upisuju redom obilaska; zapis je isti kao u polju za unos. */
  function grow(values, rnd, room = MAX_LEVELS) {
    const half = 2 ** (room - 1) - 1, n = values.length;
    if (!n) return null;
    const from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
    return { val: values[at], left: grow(values.slice(0, at), rnd, room - 1), right: grow(values.slice(at + 1), rnd, room - 1) };
  }
  /** Nit od prethodnika do čvora. Susedne su kolone, pa između njih nema nikoga; malo je odmaknuta od grane. */
  function thread(root, from, to, state) {
    const at = tree.place(root, PLACE), a = at.get(from), b = at.get(to), t = Math.atan2(b.y - a.y, b.x - a.x), r = SIZE / 2 + 2, s = 0.5;
    return mark.link(`t${from}`, a.x + r * Math.cos(t + s), a.y + r * Math.sin(t + s), b.x - r * Math.cos(t - s), b.y - r * Math.sin(t - s), { arrow: true, state });
  }

  const MIN = -(2 ** 31), MAX = 2 ** 31 - 1;
  const look = (f) => (n) => ({ text: f.val[n.id], state: f.done ? "found" : f.mark?.includes(n.id) ? "compare" : n.id === f.at ? "active" : f.out?.includes(n.id) ? "seen" : "idle" });
  /** Zapis stabla sa vrednostima iz kadra; to je odgovor scene. */
  const written = (root, val) => tree.format((function copy(n) { return n && { val: val[n.id], left: copy(n.left), right: copy(n.right) }; })(root));
  const swapped = (val, a, b) => ({ ...val, [a]: val[b], [b]: val[a] });
  /** Niz obiđenih vrednosti; mesta na kojima opada su istaknuta. */
  const walked = (f, root, y = 312) => strip("o", y, "redom obilaska", f.out.map((i) => f.val[i]), tree.inorder(root).length, { w: cellWidth(root), look: (i) => ({ state: f.done ? "found" : f.mark?.includes(f.out[i]) ? "compare" : f.out[i] === f.at ? "active" : "seen" }) });
  /** Dva krivca, svaki u svom polju. */
  const guilty = (f, y = 390) => [["first", f.first], ["second", f.second]].flatMap(([t, id], i) => { const x = W / 2 + (i ? 75 : -75); return [mark.text("g" + t, x, y - 10, t, { anchor: "middle", cls: "label", size: 14 }), mark.cell("g" + t, x - 55, y, 110, 34, id == null ? "None" : f.val[id], { size: 15, state: f.done ? "found" : id == null ? "dim" : "compare" })]; });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve vrednosti su zamenile mesta", height: 365,
    lead: "Stablo pretrage je bilo ispravno, a onda su dve vrednosti greškom zamenjene. Treba ih vratiti, tako da oblik stabla ostane isti.",
    frames({ root }) {
      const { val, order } = index(root), sorted = order.map((i) => val[i]).sort((a, b) => a - b), bad = order.filter((id, i) => val[id] !== sorted[i]), fixed = swapped(val, ...bad);
      return [
        { val, out: [], hl: [], say: "Levo od svakog čvora treba da bude sve manje, a desno sve veće. Ovde to ne važi. Poznato je samo da su <b>tačno dve</b> vrednosti zamenile mesta, a ne i koje." },
        { val, out: order, hl: [], say: `Kad se stablo čita redom levo, čvor, desno, trebalo bi da se dobije rastući niz. Dobija se ${list(order, val)}.` },
        { val, out: order, mark: bad, hl: [], say: `Na pogrešnom mestu su ${val[bad[0]]} i ${val[bad[1]]}. Ostale vrednosti su tamo gde treba.` },
        { val: fixed, out: order, done: true, answer: written(root, fixed), hl: [], say: `Kad zamene mesta, niz raste i stablo je opet ispravno. Nijedan čvor se nije pomerio, samo su dva promenila vrednost.` },
      ];
    },
    draw(f, { root }) { return [...drawTree(root, look(f)), ...(f.out.length ? walked(f, root) : [])]; },
    article: [
      ["Šta se traži", `
        <p>Dato je ${concept("binarno-stablo-pretrage", "stablo pretrage")} u kom su dve vrednosti zamenile mesta. Funkcija ne vraća ništa, nego popravlja stablo na mestu. Veze među čvorovima se ne smeju menjati.</p>`],
      ["Od stabla do niza", `
        <p>${concept("obilazak-stabla", "Obilazak")} levo, čvor, desno kod ispravnog stabla daje rastući niz. Pitanje zato može da glasi i ovako: u uređenom nizu su dva broja zamenila mesta, nađi ih. To je mnogo lakše zamisliti od stabla.</p>`],
      ["Najveća zamka", `
        <p>Zamenjeni brojevi ne moraju da budu susedi, ni u stablu ni u nizu. Niz ${code("1, 8, 4, 6, 7, 3, 9")} opada na dva mesta: 8 &gt; 4 i 7 &gt; 3. Krivci su <b>prvi iz prvog</b> i <b>drugi iz drugog</b> pada, dakle 8 i 3.</p>
        <p>Ko zameni samo prvi par koji ne valja, 8 i 4, dobije stablo koje i dalje nije ispravno.</p>`],
      ["A kad su susedi", `
        <p>U nizu ${code("1, 2, 4, 3, 5")} postoji samo jedan pad, 4 &gt; 3, i oba krivca su u njemu. Rešenje mora da pokrije i taj slučaj, a da ne zna unapred koji je.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 2 do 1.000.</li>
        <li>Vrednosti su od −2<sup>31</sup> do 2<sup>31</sup> − 1.</li>
        <li>Zamenjene su tačno dve vrednosti. Ispravno stablo se, dakle, ne pojavljuje.</li></ul>
        <p>Uz zadatak stoji i dodatno pitanje: rešenje sa memorijom O(n) je lako, a može li sa stalnom? Može, i to je treća scena.</p>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Spisak pa sortiranje", file: "sort_values", title: "Uredi vrednosti, pa ih vrati istim redom", height: 365,
    time: "O(n log n)", space: "O(n)",
    lead: "Vrednosti se prepišu u niz, niz se sortira, pa se istim redom upišu nazad. Nije važno koje su dve bile pogrešne.",
    pro: "Popravlja stablo ma koliko vrednosti bilo izmešano", con: "Ne koristi ono najvažnije što zadatak kaže, da su samo dve pogrešne",
    why: [["Prednost", "Nema posebnih slučajeva, pa ni susedi nisu izuzetak."], ["Mana", "Dva obilaska, sortiranje i upis u svaki čvor, zbog dve vrednosti."]],
    frames({ root }) {
      const { val, order } = index(root), f = [], n = order.length, list0 = order.map((i) => val[i]), sorted = [...list0].sort((a, b) => a - b);
      f.push({ val, values: [], hl: ["let mut values = Vec::new();"], say: "Prvi obilazak samo čita. Redosled je levo, čvor, desno." });
      order.forEach((id, i) => f.push({ val, at: id, values: list0.slice(0, i + 1), hl: ["values.push(node.val);"], say: i ? `Zatim ${val[id]}${val[id] < list0[i - 1] ? `. To je manje od prethodnog, ${list0[i - 1]}, ali se ovde na to ne obraća pažnja` : ""}.` : `Prvi je ${val[id]}, najlevlji čvor.` }));
      f.push({ val, values: sorted, tidy: true, hl: ["values.sort_unstable();"], say: `Niz se sortira. Sada je to tačno ono što bi ispravno stablo dalo: ${code(`[${sorted.join(", ")}]`)}.` });
      let now = val;
      order.forEach((id, i) => {
        const same = val[id] === sorted[i];
        now = { ...now, [id]: sorted[i] };
        f.push({ val: now, at: same ? id : null, mark: same ? [] : [id], out: order.slice(0, i), values: sorted, next: i, tidy: true, hl: ["node.val = val;"], say: `${i === 0 ? "Drugi obilazak ide istim redom, i svakom čvoru upisuje sledeću vrednost iz niza. " : ""}${same ? `U čvor se upisuje ${sorted[i]}, isto što je i bilo.` : `Ovde je stajalo ${val[id]}, a upisuje se ${sorted[i]}. Ovo je jedan od dva pogrešna.`}` });
      });
      f.push({ val: now, values: sorted, tidy: true, done: true, answer: written(root, now), hl: ["write(root, &mut values.into_iter());"], say: `Stablo je ispravno. Upisano je svih ${n} vrednosti, a promenile su se samo dve.` });
      return f;
    },
    draw(f, { root }) {
      return [...drawTree(root, look(f)), ...strip("v", 312, f.tidy ? "values, sortirano" : "values", f.values, tree.inorder(root).length, { w: cellWidth(root), look: (i) => ({ state: f.done ? "found" : f.next != null ? (i === f.next ? "active" : i < f.next ? "seen" : "idle") : !f.tidy && i === f.values.length - 1 ? "active" : "idle" }) })];
    },
    article: [
      ["Ideja", `
        <p>Ispravno stablo datog oblika i sa datim vrednostima postoji samo jedno: najmanja vrednost ide u prvi čvor po redu obilaska, sledeća u drugi, i tako dalje. Zato ne mora da se traži šta je pogrešno. Dovoljno je upisati kako treba da bude.</p>`],
      ["Zašto je tačno", `
        <p>Posle upisa obilazak daje sortiran niz, a to je isto što i ispravno stablo. Skup vrednosti je ostao isti, kao i oblik. Pošto je takvo stablo jedinstveno, dobijeno je baš ono od pre greške.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>, zbog ${concept("sortiranje", "sortiranja")}. Niz je skoro uređen, pa ono u praksi radi brže nego na izmešanom. Dva obilaska su O(n).</p>
        <p><b>Memorija, O(n).</b> Za 1.000 čvorova niz od 4 kilobajta, i rekurzija duboka O(h).</p>`],
      ["Kada je baš ovo dobro", `
        <p>Kad se ne zna koliko je vrednosti na pogrešnom mestu. Druga dva rešenja računaju na to da su tačno dve, i sa tri zamenjene ne bi radila.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("write")} dobija običnu referencu ${code("&Link")}, a ipak menja čvor. To omogućava ${code("RefCell")}: ${code("borrow_mut")} pravilo o jednoj izmeni proverava dok program radi. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Čvor ostaje pozajmljen za izmenu i dok rade pozivi za decu. To je dozvoljeno, jer je svako dete u svom ${code("RefCell")}.</li>
        <li>Vrednosti stižu kao iterator, ${code("&mut impl Iterator<Item = i32>")}. Svi pozivi uzimaju iz istog, pa ne treba nikakav brojač mesta.</li>
        <li>${code("sort_unstable")} ne čuva redosled jednakih, a ovde jednakih ni nema.</li></ul>`],
    ],
  };

  // ---------- zajedničko za drugo i treće ----------
  const finish = (snap, root, state, val, after) => {
    const now = swapped(val, state.first, state.second);
    snap({ val: now, done: true, answer: written(root, now), hl: ["mem::swap(&mut first.val, &mut second.val);"], say: `${after} ${val[state.first]} i ${val[state.second]} menjaju mesta. Menjaju se samo vrednosti, a čvorovi ostaju gde su bili.` });
  };

  // ---------- 2. dva pada ----------
  const violations = {
    id: "padovi", tab: "2. Dva pada", name: "Dva pada u obilasku", file: "two_violations", title: "Nađi gde niz opada", height: 440, best: true, technique: ["Tree traversal", "Depth-first search"],
    time: "O(n)", space: "O(h)",
    lead: "Tokom obilaska se svaki čvor poredi sa prethodnim. Mesta na kojima vrednost opadne otkrivaju oba krivca, i na kraju se zamene.",
    pro: "Jedan obilazak, i upis u samo dva čvora", con: "Pravilo za jedan i za dva pada mora pažljivo da se izvede",
    why: [["Prednost", "Koristi to što su pogrešne tačno dve vrednosti, pa ništa ne prepisuje."], ["Mana", "Memorija i dalje zavisi od dubine stabla."]],
    frames({ root }) {
      const { val, order } = index(root), f = [], s = { first: null, second: null }, STEP = ["let before = previous.replace(node.clone());", "let bigger = before.filter(|b| b.borrow().val > node.borrow().val);"];
      let out = [];
      const snap = (o) => f.push({ val, out: [...out], ...s, ...o });
      snap({ hl: ["visit(root, &mut None, &mut wrong);"], say: "Obilazak je levo, čvor, desno. Pamti se prethodni čvor, i do dva krivca. Na početku nema ni jednog ni drugog." });
      order.forEach((id, i) => {
        out = order.slice(0, i + 1);
        const b = val[id], before = order[i - 1], a = val[before];
        if (!i) return snap({ at: id, hl: [STEP[0]], say: `Prvi čvor je ${b}. Pre njega nema nikoga, pa se samo pamti.` });
        if (a < b) return snap({ at: id, hl: STEP, say: i === 1 || s.first == null ? `${a} < ${b}, niz raste.` : `${a} < ${b}, u redu. Krivci ostaju isti.` });
        if (s.first == null) {
          s.first = before; s.second = id;
          return snap({ at: id, mark: [before, id], hl: [STEP[1], "None => *wrong = Some((before, node.clone())),"], say: `Prvi pad: ${a} > ${b}. Prevelika vrednost je došla prerano, dakle prvi krivac je onaj ispred, ${a}. Drugi je za sada ${b}. Ako drugog pada ne bude, to je i tačan odgovor.` });
        }
        s.second = id;
        snap({ at: id, mark: [before, id], hl: [STEP[1], "Some((_, second)) => *second = node.clone(),"], say: `Drugi pad: ${a} > ${b}. Sada je premala vrednost došla prekasno, pa je krivac onaj iza, ${b}. On zamenjuje ranijeg kandidata, a prvi krivac, ${val[s.first]}, ostaje.` });
      });
      snap({ mark: [s.first, s.second], hl: ["if let Some((first, second)) = wrong {"], say: `Obilazak je gotov. Krivci su ${val[s.first]} i ${val[s.second]}.` });
      finish(snap, root, s, val, "Na kraju,");
      return f;
    },
    draw(f, { root }) { return [...drawTree(root, look(f)), ...walked(f, root), ...guilty(f)]; },
    article: [
      ["Ideja", `
        <p>Uzmi rastući niz i zameni mesta dvama brojevima, manjem x i većem y. Veći sada stoji levo, pa niz <b>odmah posle njega</b> opadne. Manji stoji desno, pa niz opadne <b>neposredno pre njega</b>. Svuda drugde i dalje raste.</p>
        <p>Dakle: iz prvog pada se uzima levi, a iz drugog desni.</p>`],
      ["Zašto jedno pravilo pokriva oba slučaja", `
        <p>Kad su zamenjeni susedi, oba pada su isti pad. Zato se već pri prvom zapišu i levi i desni. Ako drugog pada nema, par je tačan. Ako ga ima, desni se zameni novim.</p>
        <p>Više od dva pada ne može da bude, jer su tačno dve vrednosti pogrešne.</p>`],
      ["Zašto je tačno", `
        <p>Neka su x &lt; y, a y stoji na ranijem mestu. Ispred y su vrednosti manje i od x, pa tu nema pada. Iza y je ili x, ili neka vrednost između njih, u oba slučaja manja od y: prvi pad, i levi je y. Ispred x je takođe ili y ili vrednost između njih, veća od x: poslednji pad, i desni je x. Između ta dva mesta su brojevi u svom prvobitnom, rastućem redu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan obilazak sa po jednim poređenjem. Za 1.000 čvorova 999 poređenja i jedna zamena.</p>
        <p><b>Memorija, O(h)</b>, za otvorene pozive. Uz to samo tri zapamćena čvora.</p>`],
      ["Zamke", `
        <ul><li><b>Zamena pri prvom padu.</b> Ne sme se odmah menjati, jer se još ne zna da li postoji drugi pad. Osim toga, izmena usred obilaska bi pokvarila dalja poređenja.</li>
        <li><b>Prekid posle prvog pada.</b> Iz istog razloga obilazak mora da ide dalje. Posle drugog pada bi smeo da stane, ali to bi tražilo da svaki poziv vraća da li je gotovo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Pamte se čvorovi, a ne vrednosti, jer na kraju u njih treba upisati. ${code("node.clone()")} pravi još jednog vlasnika istog čvora. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("previous.replace(...)")} upiše novi prethodni i vrati stari, u jednom potezu. Vidi ${concept("option-replace", "Option::replace")}.</li>
        <li>${code("filter")} nad ${code("Option")} zadrži vrednost samo ako ispunjava uslov, a inače ostavi ${code("None")}. Tako „postoji prethodni“ i „veći je od ovog“ postanu jedno pitanje.</li>
        <li>${code("mem::swap")} traži dve izmenjive reference. Dva različita čvora imaju dva odvojena ${code("RefCell")}, pa se ${code("borrow_mut")} ne sudaraju. Vidi ${concept("mem-swap", "mem::swap")}.</li>
        <li>Obilazak drži čvorove pozajmljene samo za čitanje, a sve se te pozajmice završe pre zamene.</li></ul>`],
    ],
  };

  // ---------- 3. Moris ----------
  const morris = {
    id: "moris", tab: "3. Moris", name: "Morisov obilazak", file: "morris", title: "Isti padovi, bez ikakvog steka", height: 440,
    time: "O(n)", space: "O(1)",
    lead: "Pravilo o padovima je isto, a menja se samo obilazak. Put nazad se privremeno upiše u prazne desne veze, pa ne treba ni rekurzija ni stek.",
    pro: "Memorija ne zavisi ni od broja čvorova ni od dubine", con: "Više posla po čvoru, i stablo koje je dok radi u neobičnom stanju",
    why: [["Prednost", "Odgovara na dodatno pitanje iz zadatka: stalna memorija."], ["Mana", "Sme da stane tek kad obriše sve niti."]],
    frames({ root }) {
      const { by, val } = index(root), f = [], s = { first: null, second: null }, threads = {}, out = [];
      const snap = (o) => f.push({ val, out: [...out], threads: { ...threads }, ...s, ...o });
      snap({ hl: ["let mut current = root.clone();"], say: "Pamte se samo tekući čvor, prethodni i dva krivca. Put nazad ide u samo stablo." });
      let cur = root.id, made = 0, cuts = 0;
      while (cur != null) {
        const n = by[cur];
        let open = "", hl = ["current = node.borrow().right.clone();"];
        if (n.left) {
          let last = n.left;
          while (last.right) last = last.right;
          if (threads[last.id] == null) {
            threads[last.id] = cur;
            snap({ at: cur, use: last.id, hl: ["last.borrow_mut().right = Some(node.clone());", "current = Some(left);"], say: made++ ? `Nit od ${val[last.id]} ka ${val[cur]}, pa levo na ${n.left.val}.` : `Čvor ${val[cur]} mora da sačeka svoje levo podstablo. Najdesniji u njemu je ${val[last.id]}, i njegova prazna desna veza postaje nit ka ${val[cur]}. Tek onda se silazi levo, na ${n.left.val}.` });
            cur = n.left.id;
            continue;
          }
          delete threads[last.id];
          hl = ["last.borrow_mut().right = None;"];
          open = cuts++ ? `Nit od ${val[last.id]} se briše. ` : `Kroz nit se stiglo nazad u ${val[cur]}. Levo podstablo je gotovo, pa se nit od ${val[last.id]} briše. `;
        }
        const before = out.at(-1), a = val[before], b = val[cur];
        out.push(cur);
        if (before == null) snap({ at: cur, hl, say: `${open}Levo od čvora ${b} nema nikoga, pa je on prvi po redu. Prethodnog nema.` });
        else if (a < b) snap({ at: cur, hl, say: `${open}${a} < ${b}, niz raste.${s.second != null && out.length > 2 && Object.keys(threads).length ? " Obilazak ide dalje, jer u stablu još ima niti." : ""}` });
        else if (s.first == null) { s.first = before; s.second = cur; snap({ at: cur, mark: [before, cur], hl: [...hl, "None => wrong = Some((before, node)),"], say: `${open}Prvi pad: ${a} > ${b}. Prvi krivac je ${a}, a ${b} je za sada drugi.` }); }
        else { s.second = cur; snap({ at: cur, mark: [before, cur], hl: [...hl, "Some((_, second)) => *second = node,"], say: `${open}Drugi pad: ${a} > ${b}. Drugi krivac je ipak ${b}.${Object.keys(threads).length ? " Sve se već zna, ali se ne sme stati: preostale niti moraju da se obrišu." : ""}` }); }
        cur = threads[cur] ?? n.right?.id ?? null;
      }
      finish(snap, root, s, val, "Obilazak je gotov, i nijedna nit nije ostala.");
      return f;
    },
    draw(f, { root }) {
      return [...drawTree(root, look(f)), ...Object.keys(f.threads).map((k) => thread(root, +k, f.threads[k], +k === f.use ? "active" : "compare")), ...walked(f, root), ...guilty(f)];
    },
    article: [
      ["Ideja", `
        <p>Drugo rešenje memoriju troši samo na rekurziju. ${concept("morisov-obilazak", "Morisov obilazak")} je zamenjuje nitima: pre silaska levo, najdesniji čvor levog podstabla dobije privremenu vezu ka tekućem. Detaljno, korak po korak, opisan je u zadatku <a href="../leetcode_0094_inorder_traversal/index.html#moris">94</a>.</p>
        <p>Čvorovi stižu istim redom, pa se pravilo o dva pada prepisuje bez izmene.</p>`],
      ["Zašto se ne sme stati ranije", `
        <p>Posle drugog pada su oba krivca poznata, i prirodno je prekinuti petlju. Ali niti koje tada postoje ostale bi u stablu. Ono bi imalo krug, i prvi sledeći obilazak, čak i onaj koji proverava rezultat, nikad se ne bi završio.</p>`],
      ["Da li pogrešne vrednosti smetaju", `
        <p>Ne smetaju. Niti zavise samo od oblika stabla, a oblik je ispravan. Vrednosti se čitaju tek kad čvor dođe na red.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor sa levim detetom se poseti dvaput, a traženje prethodnika ukupno pređe svaku vezu najviše dvaput. Za 1.000 čvorova to je nekoliko hiljada koraka.</p>
        <p><b>Memorija, O(1).</b> Nekoliko promenljivih, i za uravnoteženo stablo i za lanac.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje čvorova.</b> ${code("Rc::ptr_eq")}, a ne ${code("==")}. Drugo bi poredilo cela podstabla, a uz niti bi se vrtelo ukrug.</li>
        <li><b>Redosled.</b> Sledeći čvor se pročita pre nego što se ${code("node")} preda u ${code("wrong")}, jer posle toga više nije naš.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("root.clone()")} je potreban, jer funkcija dobija ${code("&mut")} i ne sme da isprazni tuđe mesto.</li>
        <li>${code("last.borrow().right.is_none()")} je pozajmica koja se završi sa uslovom, pa ${code("borrow_mut")} u telu ne pravi sudar.</li>
        <li>Test posle svakog poziva proverava da koren ima tačno jednog vlasnika. Zaostala nit ka korenu bi se tu videla.</li></ul>`],
    ],
  };

  LC.start({
    number: 99, title: "Recover Binary Search Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/recover-binary-search-tree/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: popravka tačno dva zamenjena čvora se ne sreće",
      summary: "U stablu pretrage su dve vrednosti greškom zamenjene. Vrati ih na mesto, bez promene oblika.",
      topics: ["Binary tree", "Binary search tree", "Recursion"],
      techniques: ["In-place modification", "Morris traversal", "Tree traversal", "Depth-first search", "Recursion", "Sorting"],
      structures: ["Binary tree"],
      rust: ["borrow and borrow_mut", "clone", "if let", "mem::swap", "Option::replace", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Dva pada", values: { t: "6, 8, 3, 1, 4, 7, 9" } },
        { label: "LeetCode 1", values: { t: "1, 3, null, null, 2" } },
        { label: "LeetCode 2", values: { t: "3, 1, 4, null, null, 2" } },
        { label: "Susedi, jedan pad", values: { t: "4, 2, 6, 1, 3, 7, 5" } },
        { label: "Roditelj i dete", values: { t: "5, 3, 8, 4, 2, 7, 9" } },
        { label: "Prvi i poslednji", values: { t: "4, 2, 6, 7, 3, 5, 1" } },
        { label: "Krajevi tipa i32", values: { t: "0, 2147483647, -2147483648" } },
      ],
      parse(q) {
        const root = parseTree(q.t, MIN, MAX, 2), now = tree.inorder(root).map((n) => n.val), sorted = [...now].sort((a, b) => a - b);
        if (new Set(now).size < now.length) throw new Error("stablo: vrednosti moraju da budu različite.");
        const bad = now.filter((v, i) => v !== sorted[i]).length;
        if (bad !== 2) throw new Error(`stablo: tačno dve vrednosti treba da budu zamenjene, a ovde je na pogrešnom mestu ${bad}.`);
        return { root };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 10), values = [];
        for (let i = 0, v = -20; i < n; i++) values.push((v += 1 + Math.floor(rnd() * 8)));
        const i = Math.floor(rnd() * n), j = (i + 1 + Math.floor(rnd() * (n - 1))) % n;
        [values[i], values[j]] = [values[j], values[i]];
        return { root: tree.parse(tree.format(grow(values, rnd))) };
      },
      /** Nezavisno od scena: isti oblik, a svaki čvor unutar granica svojih predaka. */
      valid({ root }, ans) {
        const same = (a, b) => (a && b ? same(a.left, b.left) && same(a.right, b.right) : !a && !b);
        const fits = (n, lo, hi) => !n || (lo < n.val && n.val < hi && fits(n.left, lo, n.val) && fits(n.right, n.val, hi));
        const all = (n) => (n ? [n.val, ...all(n.left), ...all(n.right)] : []), key = (n) => String(all(n).sort((a, b) => a - b)), fixed = tree.parse(ans);
        return same(root, fixed) && fits(fixed, -Infinity, Infinity) && key(root) === key(fixed);
      },
    },
    scenes: [task, sorting, violations, morris],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "bilo koje dve vrednosti"], ["neighbours", "susedne vrednosti"], ["chain", "lanac ulevo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje i oslobađanje stabla se ne mere.",
      verdictTitle: "Izabrano: dva pada u obilasku",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 100) / 10);
        const r = at("random", 1000), c = at("chain", 1000), names = { sort_values: "sortiranje", morris: "Moris" }, kinds = { random: "bilo koje dve", neighbours: "susedne", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.two_violations * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${num(Math.round(b[s]))} prema ${num(Math.round(b.two_violations))} ns`)));
        return `<p>Jedan obilazak, po jedno poređenje u svakom čvoru i jedna zamena na kraju. Najveće dozvoljeno stablo, sa 1.000 čvorova, popravi za ${us(r.two_violations)} µs.</p>
        <ul><li><b>Zašto ne sortiranje:</b> za isto stablo traje ${x(r.sort_values, r.two_violations)} puta duže. Sve prepiše dvaput, i još sortira, a treba ispraviti samo dva broja.</li>
        <li><b>Zašto ne Moris:</b> ima istu složenost vremena, a memoriju manju. Ipak traje ${x(r.morris, r.two_violations)} puta duže za nasumičan oblik, i ${x(c.morris, c.two_violations)} puta za lanac. Uz 1.000 čvorova rekurzija nije duboka, pa ušteda memorije ne vredi toliko.</li>
        <li><b>Da li su zamenjeni susedi ili ne</b>, za vreme je skoro svejedno: sva rešenja uvek obiđu celo stablo.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Koliko ko koristi iz teksta zadatka", `
          <table><thead><tr><th>rešenje</th><th>šta zna o grešci</th><th>upisa vrednosti</th></tr></thead><tbody>
          <tr><td>sortiranje</td><td>ništa</td><td>n</td></tr>
          <tr><td>dva pada</td><td>tačno dve vrednosti su pogrešne</td><td>2</td></tr>
          <tr><td>Moris</td><td>isto</td><td>2, ali i po dva upisa za svaku nit</td></tr></tbody></table>
          <p>Što se više zna o grešci, manje se radi. Cena je to što rešenje radi samo za baš takvu grešku.</p>`],
        ["Šta Moris zaista štedi", `
          <p>Memorija rekurzije zavisi od dubine. Za uravnoteženo stablo od 1.000 čvorova otvoreno je oko 10 poziva, a za lanac 1.000. I ovo drugo je mali deo steka koji program dobija. Moris bi se isplatio tek kad bi stablo bilo mnogo dublje od onoga što zadatak dozvoljava.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Tačno dve zamenjene vrednosti:</b> dva pada.</li>
          <li><b>Nepoznat broj grešaka:</b> sortiranje.</li>
          <li><b>Vrlo duboko stablo i stroga memorija:</b> Moris.</li>
          <li><b>Samo treba znati da li je stablo ispravno:</b> zadatak <a href="../leetcode_0098_validate_bst/index.html">98</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Probaj svaki par.</b> Zameni dve vrednosti, proveri stablo, i vrati ako ne valja. To je O(n³): za 1.000 čvorova oko 500.000 parova, i uz svaki ceo obilazak.</li>
          <li><b>Obilazak sa sopstvenim stekom.</b> Isto pravilo o padovima, drugačiji obilazak. Vidi zadatak <a href="../leetcode_0094_inorder_traversal/index.html#stek">94</a>.</li>
          <li><b>Spisak čvorova umesto vrednosti.</b> Prepišu se čvorovi, pa se padovi traže u nizu. Između prvog i drugog rešenja: bez sortiranja, ali i dalje sa O(n) memorije.</li>
          <li><b>Zamena čvorova umesto vrednosti.</b> Morale bi da se menjaju veze roditelja i dece, a rezultat bi bio isti.</li></ul>`],
      ],
    },
  });
})();
