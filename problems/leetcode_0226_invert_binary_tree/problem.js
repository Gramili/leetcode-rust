// Invert Binary Tree: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- stablo i račun ----------
  const MAX_NODES = 9, MAX_LEVELS = 4, CELL = 46, STEP = 50;
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const all = (n) => (n ? [n, ...all(n.left), ...all(n.right)] : []);
  const ids = (n) => all(n).map((x) => x.id);
  /** Kopija istog oblika, sa istim id; `swapped` su čvorovi kojima su deca zamenjena. */
  const copy = (n, swapped = () => false) => {
    if (!n) return null;
    const left = copy(n.left, swapped), right = copy(n.right, swapped);
    return swapped(n.id) ? { ...n, left: right, right: left } : { ...n, left, right };
  };
  const mirror = (n) => copy(n, () => true);
  const answerOf = (root) => `[${tree.format(root)}]`;
  const kidsOf = (n) => [n.left, n.right].filter(Boolean);
  /** Šta se desilo pri zameni kod čvora `n`, gledano pre zamene. */
  const swapText = (n) => (n.left && n.right ? `${n.left.val} prelazi desno, a ${n.right.val} levo` : n.left ? `${n.left.val} prelazi desno, a levo ostaje prazno` : `${n.right.val} prelazi levo, a desno ostaje prazno`);

  // ---------- zajedničko crtanje ----------
  const ONE = { x: 380, y: 34, dx: 50, dy: 54 }, LEFT = { x: 190, y: 56, dx: 40, dy: 52 }, RIGHT = { ...LEFT, x: 570 };
  const strong = (key, y, t) => mark.text(key, 380, y, t, { anchor: "middle", cls: "strong", size: 15 });
  const nothing = (x = 380, y = 70) => mark.text("none", x, y, "prazno stablo", { anchor: "middle", cls: "label", size: 18 });
  /** Dva stabla sa osom ogledala između. `shown` ograničava koji se čvorovi desno vide. */
  function pair(f, titles) {
    if (!f.left) return [nothing()];
    const right = tree.marks(f.right, { ...RIGHT, key: "m", size: 32, look: (n) => ({ state: f.lookRight?.[n.id] ?? "idle" }) })
      .filter((m) => { const id = Number(m.key.slice(2)); return m.key[1] === "n" ? f.shown.includes(id) : f.shown.includes(id) && f.shown.includes(f.up[id]); });
    return [
      mark.text("tl", LEFT.x, 18, titles[0], { anchor: "middle", cls: "label", size: 14 }), mark.text("tr", RIGHT.x, 18, titles[1], { anchor: "middle", cls: "label", size: 14 }),
      mark.link("axis", 380, 8, 380, 236, { state: "compare" }),
      ...tree.marks(f.left, { ...LEFT, key: "o", size: 32, look: (n) => ({ state: f.look?.[n.id] ?? "idle" }) }), ...right,
    ];
  }
  /** Roditelj svakog čvora. */
  const parents = (root) => { const up = {}; for (const n of all(root)) for (const k of kidsOf(n)) up[k.id] = n.id; return up; };
  const paint = (...pairs) => { const out = {}; for (const [list, state] of pairs) for (const i of list) out[i] = state; return out; };
  /** Red polja na stalnim mestima ispod stabla. */
  function strip(y, label, items, slots) {
    const left = 380 - (slots * STEP - 4) / 2;
    return [mark.text("sl", 380, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...(items.length ? items.map((o, i) => mark.cell(`s${o.id}`, left + i * STEP, y, CELL, 32, o.val, { size: 16, state: o.state })) : [mark.text("se", 380, y + 21, "prazno", { anchor: "middle", size: 13 })])];
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Odraz stabla u ogledalu", height: 290,
    lead: "Treba okrenuti celo stablo kao u ogledalu i vratiti njegov koren. Slika zvuči kao geometrija, a svodi se na jednu radnju: u svakom čvoru zameni levo i desno dete.",
    frames({ root }) {
      if (!root) return [{ left: null, say: "Stablo bez ijednog čvora je dozvoljeno." }, { left: null, done: true, note: "odgovor: prazno stablo", answer: "[]", say: "U ogledalu se ne vidi ništa, pa je i odgovor prazno stablo." }];
      const f = [], flipped = mirror(root), up = parents(root), every = ids(root), base = { right: flipped, up, shown: every };
      f.push({ ...base, left: root, shown: [], note: "ogledalo je uspravna crta na sredini", say: "Desno od stabla je ogledalo. Odraz ne menja visinu: čvor ostaje na istom nivou. Menja se samo strana, pa ono što je krajnje levo postaje krajnje desno." });
      const shown = [];
      for (let row = [root], d = 0; row.length; row = row.flatMap(kidsOf), d++) {
        const now = row.map((n) => n.id), vals = row.map((n) => n.val); shown.push(...now);
        const sides = row.map((n) => ({ n, p: all(root).find((x) => x.id === up[n.id]) })).filter((o) => o.p).map(({ n, p }) => `${n.val} je bio ${p.left === n ? "levo" : "desno"} od ${p.val}, a sada je ${p.left === n ? "desno" : "levo"}`);
        f.push({ ...base, left: root, shown: [...shown], look: paint([now, "compare"]), lookRight: paint([now, "active"]), note: `nivo ${d}: ${vals.join(", ")} postaje ${[...vals].reverse().join(", ")}`,
          say: d === 0 ? `Koren ${root.val} je sam na svom nivou i ostaje koren.` : `${sides.slice(0, 2).join("; ")}.${d === 1 ? " Roditelj je ostao isti, promenila se samo strana." : sides.length > 2 ? " Isto važi i za ostale na ovom nivou." : ""}` });
      }
      const inner = all(root).filter((n) => n.left || n.right);
      if (inner.length) {
        f.push({ ...base, left: root, look: paint([inner.map((n) => n.id), "compare"]), lookRight: paint([inner.map((n) => n.id), "found"]), note: "isti roditelj, druga strana", say: "Svako dete je u odrazu kod istog roditelja, samo sa druge strane. To je cela razlika između dve slike. Zato se odraz dobija tako što se u <b>svakom čvoru zamene levo i desno dete</b>. Sledi provera: zamene idu jedna po jedna, levo, a cilj stoji desno." });
        const swapped = new Set();
        inner.forEach((n, k) => {
          swapped.add(n.id);
          const left = copy(root, (id) => swapped.has(id)), rest = inner.length - k - 1;
          // Čvor je na svom mestu kad su svi njegovi preci već zamenjeni.
          const ok = every.filter((id) => { for (let p = up[id]; p != null; p = up[p]) if (!swapped.has(p)) return false; return true; });
          f.push({ ...base, left, look: { ...paint([every, "compare"], [ok, "found"]), [n.id]: "active" }, lookRight: paint([ok, "found"]), note: `kao u ogledalu stoji ${ok.length} od ${every.length}`,
            say: `Zamena kod ${n.val}: ${swapText(n)}.${k === 0 ? ` Sa decom se sele i cela podstabla, ali <b>unutar njih je redosled ostao stari</b>. ${rest ? "Zato jedna zamena nije dovoljna." : "Ovde ispod nema šta da se menja."}` : rest ? "" : " To je bio poslednji čvor sa decom, i dve slike su iste."}` });
        });
        // Zamka: zamena između dva silaska, pa se desno pročita tek posle nje.
        const wrong = (n) => { if (!n) return null; const left = wrong(n.left); return { ...n, left: n.right, right: wrong(left) }; };
        const bad = wrong(root);
        if (tree.format(bad) !== tree.format(flipped)) {
          const one = wrong(root.left), l = ids(root.left), r = ids(root.right);
          f.push({ ...base, left: { ...root, left: one }, look: { ...paint([l, "compare"]), [root.id]: "active" }, note: "zamka, 1. korak: prvo levo podstablo", say: `A da se zamena stavi između dva silaska: levo, zamena, desno? Opet od početka. Prvo se obradi podstablo levo od ${root.val}${root.left ? `, ono sa korenom ${root.left.val}` : ", a tamo nema ničega"}.` });
          f.push({ ...base, left: { ...root, left: root.right, right: one }, look: { ...paint([l, "compare"], [r, "idle"]), [root.id]: "active" }, note: "zamka, 2. korak: zamena kod korena", say: `Zatim koren zameni decu. Ono što je upravo obrađeno sada stoji <b>desno</b>${root.right ? `, a ${root.right.val}, do kog se još nije stiglo, levo` : ""}.` });
          f.push({ ...base, left: bad, look: { ...paint([l, "compare"], [r, "dim"]), [root.id]: "active" }, note: "zamka, 3. korak: desno je ista strana kao malopre", say: `Na redu je „desno“, a to je ista strana po drugi put.${root.left ? " Dve zamene se tamo ponište." : ""}${root.right ? ` Podstablo sa korenom ${root.right.val} nije obrađeno nijednom.` : ""} Rezultat nije odraz. Zamena sme pre oba silaska ili posle oba, ali ne između.` });
        }
      }
      f.push({ ...base, left: flipped, done: true, look: paint([every, "found"]), lookRight: paint([every, "found"]), note: "odraz: levo i desno zamenjeni u svakom čvoru", answer: answerOf(flipped), say: `Odgovor je ${code(answerOf(flipped))}. Rešenja se razlikuju po tome kako obilaze čvorove, i da li menjaju zadato stablo ili prave novo.` });
      return f;
    },
    draw: (f) => [...pair(f, ["stablo", "u ogledalu"]), ...(f.note ? [strong("note", 270, f.note)] : [])],
    article: [
      ["Šta se traži", `
        <p>Iz korena ${concept("binarno-stablo", "binarnog stabla")} treba vratiti koren njegovog odraza u ogledalu.</p>
        <pre>[4, 2, 7, 1, 3, 6, 9]  ->  [4, 7, 2, 9, 6, 3, 1]
[2, 1, 3]              ->  [2, 3, 1]
[]                     ->  []</pre>
        <p>U zapisu po nivoima se vidi isto što i na slici: svaki nivo je pročitan zdesna nalevo, zajedno sa praznim mestima.</p>`],
      ["Ključno zapažanje", `
        <p>Ogledalo ne menja ko je kome dete. Menja samo stranu. Odraz celog stabla je zato koren, levo od njega odraz <b>desnog</b> podstabla, a desno odraz <b>levog</b>. Kad se ta rečenica odmota do lista, ostaje jedna radnja: zameni decu u svakom čvoru.</p>
        <p>Animacija to proverava brojanjem: posle svake zamene kaže koliko čvorova već stoji na mestu koje im ogledalo daje.</p>`],
      ["Redosled zamena", `
        <p>Zamena kod jednog čvora ne zavisi od zamene kod nekog drugog. Zato je svejedno kojim se redom čvorovi obilaze: odozgo, odozdo ili po nivoima. Važno je samo da svaki dođe na red <b>tačno jednom</b>. Dva puta je isto što i nijednom.</p>`],
      ["Zamke", `
        <ul><li><b>Zamena samo kod korena.</b> Podstabla pređu na drugu stranu, ali im unutrašnjost ostane neokrenuta.</li>
        <li><b>Zamena između dva silaska.</b> Posle nje „desno“ znači ono što je bilo levo. Ista strana se obradi dvaput, a druga nijednom. Ko baš hoće takav redosled, drugi put mora da siđe opet <b>levo</b>.</li>
        <li><b>Zamena vrednosti umesto veza.</b> Radi samo dok obe strane imaju isti oblik. Čim jedno dete nedostaje, vrednost nema gde da pređe.</li>
        <li><b>Samo jedno dete.</b> I prazno mesto učestvuje u zameni. Provera „ako postoje oba deteta“ bi takav čvor preskočila.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 100.</li><li>Vrednosti su od −100 do 100.</li><li>O obliku se ne kaže ništa, pa dubina može da bude 100.</li></ul>`],
      ["Srodni zadaci", `
        <p>Da li je stablo jednako svom odrazu, pita ${problem("0101", "symmetric_tree", "Symmetric Tree")}, i tamo se to proverava bez okretanja. Jednakost dva stabla je ${problem("0100", "same_tree", "Same Tree")}.</p>`],
    ],
  };

  const start = (hl) => (root) => (root ? null : [{ hl, root: null, waiting: [], say: "Korena nema, pa nema ni šta da se menja." }, { hl, root: null, waiting: [], done: true, note: "odgovor: prazno stablo", answer: "[]", say: "Vraća se ono što je i dobijeno: prazno stablo." }]);

  // ---------- 1. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "swap_recursive", title: "Zameni decu, pa siđi u oba", height: 320, best: true, technique: ["Depth-first search", "Recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Kod čvora se zamene dve veze, pa se isti postupak pozove za oba deteta. Put nazad pamti stack programa.",
    pro: "Nijedan čvor se ne kopira i nijedan brojač vlasnika se ne dira", con: "Otvorenih poziva ima koliko je stablo duboko",
    why: [["Zašto ovo", "Najbrže na nasumičnim i punim stablima, a kod prati rečenicu iz zadatka."], ["Kada ne", "Kad stablo može da bude lanac od mnogo hiljada čvorova: tada spisak čvorova."]],
    frames({ root }) {
      const none = start(["if let Some(root) = &root {"])(root); if (none) return none;
      const f = [], swapped = new Set(), done = [], path = [], snap = (o) => f.push({ root: copy(root, (id) => swapped.has(id)), done: [...done], waiting: path.map((n) => ({ id: n.id, val: n.val })), ...o });
      snap({ hl: ["invert(root);"], say: "Prvi poziv dobija koren. Svaki poziv ima isti posao: zameni decu jednog čvora, pa prepusti ostalo pozivima za njih." });
      let leaves = 0, moved = 0;
      const go = (n, hl, how) => {
        path.push(n); swapped.add(n.id);
        const kids = [n.right, n.left].filter(Boolean); // deca posle zamene, levo pa desno
        snap({ at: n.id, hl: [...hl, "std::mem::swap(&mut node.left, &mut node.right);"], note: kids.length ? `zamenjena deca čvora ${n.val}` : `${n.val} je list`,
          say: !kids.length ? `${how}${n.val} je list. ${leaves++ ? "Nema dece, pa se poziv odmah vraća." : "Zamene se dva prazna mesta, što ne menja ništa, i nema kuda dalje. Poseban slučaj nije potreban."}`
            : `${how}${moved++ ? "Zamena" : `Zamena kod ${n.val}`}: ${swapText(n)}.${moved === 1 ? ` Premeštene su samo <b>dve veze</b>, a ${kids.some((k) => k.left || k.right) ? "cela podstabla su pošla za njima" : "deca su pošla za njima"}.` : ""}` });
        if (n.right) go(n.right, ["invert(left);"], `Levo od ${n.val}, gledano posle zamene. `);
        if (n.left) go(n.left, ["invert(right);"], `Desno od ${n.val}, gledano posle zamene. `);
        path.pop(); done.push(n.id);
      };
      go(root, ["invert(root);"], "");
      const out = mirror(root), count = done.length;
      f.push({ root: out, done: [], waiting: [], end: true, hl: ["    root"], note: `zamena: ${count}, po jedna za svaki čvor`, answer: answerOf(out), say: `Svi pozivi su se vratili. Vraća se <b>isti koren</b> kao na početku, jer nijedan čvor nije ni napravljen ni obrisan. Odgovor je ${code(answerOf(out))}.` });
      return f;
    },
    draw: (f, { root }) => (f.root ? [...tree.marks(f.root, { ...ONE, size: 34, look: (n) => ({ state: f.end ? "found" : n.id === f.at ? "active" : f.waiting.some((w) => w.id === n.id) ? "compare" : f.done.includes(n.id) ? "found" : "idle" }) }),
      ...(f.note ? [strong("note", 240, f.note)] : []), ...strip(276, "otvoreni pozivi, od korena do trenutnog čvora", f.waiting.map((w) => ({ ...w, state: w.id === f.at ? "active" : "compare" })), height(root))]
      : [nothing(), ...(f.note ? [strong("note", 240, f.note)] : [])]),
    article: [
      ["Ideja", `
        <p>Odraz stabla je koren sa zamenjenim stranama, pri čemu je i svaka strana okrenuta. To je rečenica koja samu sebe pominje, pa se kod piše skoro od reči do reči: zameni, pa pozovi isto za levo i za desno. Vidi ${concept("rekurzija", "Rekurzija")}.</p>`],
      ["Zašto je tačno", `
        <p>Za list je tačno: nema šta da se okrene. Ako pozivi za decu ispravno okrenu svoja podstabla, a ovaj poziv ih zameni, celo podstablo je okrenuto. Pošto je stablo konačno, zaključak se popne od listova do korena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor dobije tačno jedan poziv. Broj premeštanja ne zavisi od veličine podstabala: zamena kod korena sa 50 čvorova ispod premesti dve veze, kao i zamena kod lista.</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive. Puno stablo od 100 čvorova ima 7 nivoa, a lanac 100.</p>`],
      ["Zamke", `
        <ul><li><b>Zamena između dva poziva.</b> Opisana je uz zadatak, i u testovima postoji kao primer pogrešnog postupka.</li>
        <li><b>Duboko stablo.</b> Na najviše 100 nivoa nema opasnosti. Bez te granice bi lanac mogao da prepuni stack programa, a to obori ceo program i ne može da se uhvati kao greška.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&mut *node.borrow_mut()")} od čuvara ${code("RefMut")} napravi običnu referencu. Bez toga ${code("swap")} ne prolazi: svako ${code("node.left")} bi išlo kroz čuvara posebno, pa bi on bio pozajmljen za izmenu dvaput odjednom. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${concept("mem-swap", "std::mem::swap")} zameni sadržaj dva mesta. Vlasnici ostaju isti, pa se brojači ${concept("rc-i-refcell", "Rc")} ne menjaju.</li>
        <li>Dozvola za izmenu čvora traje i dok rade pozivi za decu. To je u redu, jer deca imaju sopstveni ${code("RefCell")}. Kad bi dva roditelja delila isto dete, ili kad bi dete vodilo nazad, ${code("borrow_mut")} bi prekinuo program.</li>
        <li>${code("if let Some(left) = &node.left")} proverava dete pre poziva. Tako se za prazna mesta, kojih ima više nego čvorova, poziv i ne pravi.</li></ul>`],
    ],
  };

  // ---------- 2. spisak ----------
  const stack = {
    id: "spisak", tab: "2. Spisak čvorova", name: "Spisak čvorova", file: "swap_stack", title: "Uzmi bilo koji, zameni, dopiši decu", height: 320,
    time: "O(n)", space: "O(h)",
    lead: "Umesto rekurzije postoji spisak čvorova kojima deca još nisu zamenjena. Uzima se poslednji, a njegova deca idu na kraj spiska.",
    pro: "Dubina stabla ne opterećuje stack programa", con: "Za svaki čvor pravi i gasi još jednog vlasnika",
    why: [["Prednost", "Na dugačkom lancu je brži od rekurzije i ne može da prepuni stack."], ["Mana", "Na običnim stablima plaća spisak i brojače vlasnika."]],
    frames({ root }) {
      const none = start(["while let Some(node) = waiting.pop() {"])(root); if (none) return none;
      const f = [], swapped = new Set(), waiting = [root], snap = (o) => f.push({ root: copy(root, (id) => swapped.has(id)), done: [...swapped], waiting: waiting.map((n) => ({ id: n.id, val: n.val })), ...o });
      snap({ hl: ["root.iter().cloned().collect();"], say: "U spisku je na početku samo koren. Pravilo je: u spisku su čvorovi kojima deca još nisu zamenjena, i svaki uđe tačno jednom." });
      let free = false, leaves = 0, most = 1;
      while (waiting.length) {
        const n = waiting.pop(), kids = [n.right, n.left].filter(Boolean), others = waiting.map((w) => w.val);
        swapped.add(n.id); waiting.push(...kids); most = Math.max(most, waiting.length);
        const order = !free && others.length; if (order) free = true;
        snap({ at: n.id, fresh: kids.map((k) => k.id), hl: ["std::mem::swap(&mut node.left, &mut node.right);", ...(n.right ? ["waiting.extend(node.left.clone());"] : []), ...(n.left ? ["waiting.extend(node.right.clone());"] : [])], note: kids.length ? `zamenjena deca čvora ${n.val}` : `${n.val} je list`,
          say: `Sa kraja spiska se uzima ${n.val}. ${kids.length ? `${swapText(n)[0].toUpperCase()}${swapText(n).slice(1)}. U spisak ${kids.length === 1 ? "ide" : "idu"} ${join(kids.map((k) => k.val))}.` : leaves++ ? "Dece nema." : "Dece nema, pa se u spisak ništa ne dopisuje."}${order ? ` ${join(others)} i dalje ${others.length === 1 ? "čeka" : "čekaju"}, ali to ništa ne kvari: <b>zamena kod jednog čvora ne zavisi od drugih</b>, pa bi i svaki drugi redosled bio dobar.` : ""}` });
      }
      const out = mirror(root);
      f.push({ root: out, done: [], waiting: [], end: true, hl: ["    root"], note: `zamena: ${swapped.size}, po jedna za svaki čvor`, answer: answerOf(out), say: `Spisak je prazan, dakle nema više čvora kome deca nisu zamenjena. Najviše ih je čekalo ${most}. Odgovor je ${code(answerOf(out))}.` });
      return f;
    },
    draw: (f) => (f.root ? [...tree.marks(f.root, { ...ONE, size: 34, look: (n) => ({ state: f.end ? "found" : n.id === f.at ? "active" : f.waiting.some((w) => w.id === n.id) ? "compare" : f.done.includes(n.id) ? "found" : "idle" }) }),
      ...(f.note ? [strong("note", 240, f.note)] : []), ...strip(276, "waiting: čekaju na zamenu, uzima se poslednji", f.waiting.map((w) => ({ ...w, state: f.fresh?.includes(w.id) ? "active" : "compare" })), 5)]
      : [nothing(), ...(f.note ? [strong("note", 240, f.note)] : [])]),
    article: [
      ["Ideja", `
        <p>Rekurzija pamti put nazad, a ovde ga nema: čvor se obradi ceo čim se uzme, i na njega se više ne vraća. Zato je dovoljan spisak čvorova koji tek čekaju. To je ${concept("pretraga-u-dubinu", "pretraga u dubinu")} sa sopstvenim ${concept("stek", "stekom")}.</p>`],
      ["Zašto je tačno", `
        <p>Svaki čvor osim korena ima tačno jednog roditelja, pa u spisak uđe tačno jednom: kad je roditelj uzet. Pošto svaki koji uđe bude i uzet, svakom se deca zamene jednom. Redosled uzimanja se u ovom dokazu nigde ne pominje.</p>`],
      ["Stek ili red", `
        <p>Ako se uzima prvi umesto poslednjeg, isti kod obilazi stablo po nivoima. To je druga navika, a ne drugo rešenje: zamene su iste, samo drugim redom. Razlika je u memoriji. Kod punog stabla red drži ceo najširi nivo, a stek samo po jednog suseda sa svakog nivoa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(h)</b>: pri silasku na svakom nivou ostane najviše jedan čvor koji čeka. Kod lanca je u spisku uvek samo jedan, i zato mu dubina ne smeta.</p>`],
      ["Zamke", `
        <ul><li><b>Prazna mesta u spisku.</b> Ako se dopisuju i prazna deca, spisak je duplo duži, a svako uzimanje mora da proveri da li je nešto uzeto.</li>
        <li><b>Brisanje dubokog stabla.</b> Ni ovo rešenje ne spasava program ako lanac od mnogo hiljada čvorova na kraju obriše sam Rust. Oslobađanje ugnježdenih čvorova je takođe rekurzivno.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.left.clone()")} ne kopira podstablo, nego pravi još jednog vlasnika čvora. Vidi ${concept("clone", "clone")}.</li>
        <li>${code("waiting.extend(node.left.clone())")} radi i za prazno mesto, jer je ${code("Option")} niz od nula ili jednog člana. Vidi ${concept("extend", "extend")}.</li>
        <li>${code("root.iter().cloned().collect()")} istim trikom napravi spisak sa korenom, ili prazan ako korena nema.</li>
        <li>${code("while let Some(node) = waiting.pop()")} se završi sam kad spisak ostane prazan. Vidi ${concept("while-let", "while let")}.</li></ul>`],
    ],
  };

  // ---------- 3. kopija ----------
  const copied = {
    id: "kopija", tab: "3. Okrenuta kopija", name: "Okrenuta kopija", file: "mirrored_copy", title: "Novo stablo, a staro ostaje kakvo je bilo", height: 290,
    time: "O(n)", space: "O(n)",
    lead: "Ništa se ne zamenjuje. Pravi se novo stablo, u kom levo dete nastaje od desnog, a desno od levog. Zadato stablo se samo čita.",
    pro: "Ko god još drži zadato stablo, vidi ga nepromenjeno", con: "Za svaki čvor zauzme novu memoriju, pa je nekoliko puta sporije",
    why: [["Prednost", "Nema izmene, pa nema ni pitanja kojim redom se menja."], ["Mana", "Traženje memorije za svaki čvor je skuplje od same zamene."]],
    frames({ root }) {
      if (!root) return [{ left: null, hl: ["let node = node.as_ref()?.borrow();"], say: "Odraz praznog mesta je prazno mesto." }, { left: null, done: true, hl: ["mirrored(&root)"], note: "odgovor: prazno stablo", answer: "[]", say: "Upitnik je odmah vratio None, i to je ceo odgovor." }];
      const out = mirror(root), up = parents(root), f = [], made = [], path = [], snap = (o) => f.push({ left: root, right: out, up, shown: [...made], ...o });
      snap({ hl: ["mirrored(&root)"], look: { [root.id]: "active" }, note: "novo stablo je još prazno", say: "Levo je zadato stablo i ono se više neće promeniti. Desno nastaje novo. Koren mora da sačeka, jer novi čvor odmah pri nastanku dobija oba deteta." });
      let leaves = 0, crossed = 0;
      const go = (n) => {
        path.push(n.id);
        if (n.right) go(n.right);
        if (n.left) go(n.left);
        path.pop(); made.push(n.id);
        const kids = kidsOf(n);
        const parts = [n.right ? `levo ${n.right.val} (bilo je desno)` : "levo prazno", n.left ? `desno ${n.left.val} (bilo je levo)` : "desno prazno"];
        snap({ look: { ...paint([made, "seen"], [path, "compare"]), [n.id]: "active" }, lookRight: { ...paint([made, "idle"], [kids.map((k) => k.id), "found"]), [n.id]: "active" }, note: `novih čvorova: ${made.length}`,
          hl: [...(n.right ? ["left: mirrored(&node.right),"] : []), ...(n.left ? ["right: mirrored(&node.left),"] : []), "Some(Rc::new(RefCell::new(copy)))"],
          say: !kids.length ? (leaves++ ? `Nov list ${n.val}.` : `Prvi gotov čvor je ${n.val}, jer nema dece koju bi čekao. Zauzme se memorija i upiše vrednost.`) : `Novi čvor ${n.val} dobija decu: ${parts.join(", ")}.${crossed++ ? "" : " <b>Strane se ukrste pri samom upisu</b>, pa kasnije nema šta da se zameni."}` });
      };
      go(root);
      snap({ done: true, hl: ["mirrored(&root)"], lookRight: paint([made, "found"]), note: "oba stabla postoje", answer: answerOf(out), say: `Novo stablo je gotovo: ${code(answerOf(out))}. Napravljeno ${plural(made.length, "je", "su", "je")} ${made.length} ${plural(made.length, "čvor", "čvora", "čvorova")}, a zadato stablo je ostalo ${code(answerOf(root))}.` });
      return f;
    },
    draw: (f) => [...pair(f, ["zadato stablo", "novo stablo"]), ...(f.note ? [strong("note", 270, f.note)] : [])],
    article: [
      ["Ideja", `
        <p>Prva dva rešenja menjaju zadato stablo. Ovo opisuje kako odraz izgleda i po tom opisu ga napravi: ista vrednost, levo odraz desnog, desno odraz levog.</p>`],
      ["Kada je razlika važna", `
        <p>Stablo u ovom zadatku drži ${concept("rc-i-refcell", "Rc")}, dakle može da ima više vlasnika. Ako neko drugi čuva isti koren, posle prva dva rešenja i on vidi okrenuto stablo, a da to niko nije najavio. Kopija takvo iznenađenje isključuje.</p>
        <p>Cena je memorija: za trenutak postoje oba stabla.</p>`],
      ["Zašto je tačno", `
        <p>Za prazno mesto vraća prazno mesto. Za čvor pretpostavi da pozivi za decu vraćaju njihove odraze. Novi čvor ih dobija na suprotnim stranama, a to je definicija odraza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, ali sa skupljim korakom: za svaki čvor se traži nova memorija. <b>Memorija, O(n)</b> za novo stablo i O(h) za pozive.</p>`],
      ["Zamke", `
        <ul><li><b>Neukršteno.</b> ${code("left: mirrored(&node.left)")} prevodilac primi bez primedbe, a rezultat je obična kopija.</li>
        <li><b>Ponovno korišćenje starih čvorova.</b> Ako se u novi čvor stavi ${code("node.right.clone()")} umesto odraza, novo i staro stablo dele podstablo, a ono nije okrenuto.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.as_ref()?")} za prazno mesto odmah vraća ${code("None")} iz funkcije. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>Dovoljan je ${code("borrow()")}. Program zato ne bi pao ni kad bi neko drugi u istom trenutku čitao stablo.</li>
        <li>Čvor se sastavlja pisanjem svih polja: ${code("TreeNode { val, left, right }")}. Da je jedno zaboravljeno, kod se ne bi preveo.</li></ul>`],
    ],
  };

  /** Nivoi sa praznim mestima, za proveru odgovora nezavisnu od scena. */
  function rows(root) {
    const out = [];
    for (let row = [root]; row.some(Boolean); row = row.filter(Boolean).flatMap((n) => [n.left, n.right])) out.push(row.map((n) => (n ? n.val : null)));
    return out;
  }

  LC.start({
    number: 226, title: "Invert Binary Tree", difficulty: "Lako", url: "https://leetcode.com/problems/invert-binary-tree/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "stablo",
      summary: "Odraz binarnog stabla u ogledalu: u svakom čvoru se zamene levo i desno dete.",
      topics: ["Binary tree"],
      techniques: ["In-place modification", "Depth-first search", "Recursion"],
      structures: ["Binary tree", "Stack"],
      rust: ["borrow and borrow_mut", "clone", "extend", "if let", "mem::swap", "? operator", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 46 }],
      presets: [
        { label: "Nejednake strane", values: { t: "4, 2, 7, 1, null, 6, 9, null, 3" } },
        { label: "LeetCode primer", values: { t: "4, 2, 7, 1, 3, 6, 9" } },
        { label: "Samo jedno dete", values: { t: "1, 2, null, 3" } },
        { label: "Već simetrično", values: { t: "1, 2, 2, 3, null, null, 3" } },
        { label: "Cik-cak", values: { t: "1, 2, null, null, 3, 4" } },
        { label: "Jedan čvor", values: { t: "-100" } },
        { label: "Prazno stablo", values: { t: "" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const nodes = all(root);
        if (nodes.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (nodes.some((n) => Math.abs(n.val) > 100)) throw new Error("stablo: vrednosti su od −100 do 100.");
        return { root };
      },
      random(rnd) {
        const grow = (n, room) => {
          if (!n) return null;
          const half = 2 ** (room - 1) - 1, from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
          return { val: Math.floor(rnd() * 201) - 100, left: grow(at, room - 1), right: grow(n - 1 - at, room - 1) };
        };
        return { root: tree.parse(tree.format(grow(Math.floor(rnd() * (MAX_NODES + 1)), MAX_LEVELS))) };
      },
      valid: ({ root }, ans) => JSON.stringify(rows(tree.parse(ans))) === JSON.stringify(rows(root).map((row) => row.reverse())),
    },
    scenes: [task, recursive, stack, copied],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["random", "nasumično stablo"], ["full", "puno stablo"], ["chain", "lanac ulevo"]],
      race: [10, 30, 100, 1000, 10000],
      benchNote: "Vreme je za jedan poziv. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje ulaza i oslobađanje oba stabla se ne mere. Zadatak dozvoljava do 100 čvorova, a veće mere pokazuju kuda stvar ide.",
      verdictTitle: "Izabrano: rekurzija",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { swap_stack: "spisak", mirrored_copy: "kopija" }, kinds = { random: "nasumično", full: "puno", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.swap_recursive).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.swap_recursive)}`)));
        const r = at("random", 100), f = at("full", 100), c = at("chain", 100);
        return `<p>Sva tri rešenja su O(n), pa odlučuje merenje. Za nasumično stablo od 100 čvorova, što je najviše po zadatku, rekurziji treba ${t(r.swap_recursive)}.</p>
        <ul><li><b>Zašto ne spisak čvorova:</b> na istom stablu mu treba ${t(r.swap_stack)}, ili ${x(r.swap_stack, r.swap_recursive)} puta više, a na punom ${x(f.swap_stack, f.swap_recursive)} puta. Za svaki čvor poveća i smanji brojač vlasnika, a rekurzija radi preko referenci.</li>
        <li><b>Lanac:</b> na 100 čvorova u nizu rekurziji treba ${t(c.swap_recursive)}, a spisku ${t(c.swap_stack)}. U spisku je tada uvek samo jedan čvor, dok rekurzija otvori 100 poziva.</li>
        <li><b>Zašto ne kopija:</b> ${t(r.mirrored_copy)}, ili ${x(r.mirrored_copy, r.swap_recursive)} puta više. Obilazak je isti, a razlika je cena novih čvorova: za svaki se traži memorija.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od ostala dva."}</li></ul>`;
      },
      article: [
        ["U čemu se zaista razlikuju", `
          <table><thead><tr><th>rešenje</th><th>zadato stablo</th><th>ko pamti šta je ostalo</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>menja se</td><td>stek programa</td><td>O(h)</td></tr>
          <tr><td>spisak čvorova</td><td>menja se</td><td>niz na gomili</td><td>O(h)</td></tr>
          <tr><td>okrenuta kopija</td><td>ostaje</td><td>stek programa</td><td>O(n)</td></tr></tbody></table>
          <p>Prva dva rade potpuno iste zamene. Razlikuju se po tome gde stoji ono što čeka, a to odlučuje šta se dešava kad je stablo duboko. Treće se razlikuje po ishodu: posle njega postoje dva stabla.</p>`],
        ["Duboko stablo", `
          <p>Zadatak dozvoljava 100 čvorova, pa je rekurzija bezbedna za svaki oblik. U programu u kom granice nema, stack niti je ograničen, a gomila nije. Tada se bira spisak čvorova, a pre brisanja se stablo mora i rastaviti petljom: Rust ugnježdene čvorove oslobađa rekurzivno.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Dubina je poznata i mala:</b> rekurzija.</li>
          <li><b>Stablo dolazi iz tuđeg unosa:</b> spisak čvorova.</li>
          <li><b>Još neko koristi isto stablo:</b> okrenuta kopija.</li>
          <li><b>Odraz je potreban samo za prikaz ili poređenje:</b> nijedno. Čitaj stablo tako da se desno obilazi pre levog, i ništa se ne menja. Tako radi ${problem("0101", "symmetric_tree", "Symmetric Tree")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red umesto steka</b> (${concept("pretraga-u-sirinu", "pretraga u širinu")}). Iste zamene drugim redom, sa više memorije na širokom stablu. To nije druga ideja, nego drugi kraj istog spiska.</li>
          <li><b>Rekurzija koja prvo siđe, pa onda zameni.</b> Takođe tačno i jednako dugo: zamena posle oba silaska je isto što i pre oba.</li>
          <li><b>${concept("morisov-obilazak", "Morisov obilazak")}.</b> Dodatna memorija bi bila O(1), ali on put nazad upisuje u iste veze koje se ovde zamenjuju. Za stablo od najviše 100 čvorova ta složenost nema opravdanja.</li></ul>`],
      ],
    },
  });
})();
