// Serialize and Deserialize N-ary Tree: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, nary } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const parts = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;
  const kidsOf = (n) => (n === 0 ? "nema dece" : `ima ${n} ${plural(n, "dete", "deteta", "dece")}`);

  // ---------- račun ----------
  const MAX_NODES = 8, MAX_LEVELS = 5, MAX_VAL = 10000, END = "#", CHILD = 2, NEXT = 1;
  const preorder = (n) => (n ? [n, ...n.children.flatMap(preorder)] : []);
  const show = (root) => `[${nary.format(root)}]`;
  const idsOf = (root) => preorder(root).map((n) => n.id);
  /** Za svaki čvor njegov roditelj, i da li posle njega ima još braće. */
  function kin(root) {
    const up = {}, next = {};
    for (const n of preorder(root)) n.children.forEach((c, i) => { up[c.id] = n; next[c.id] = i + 1 < n.children.length; });
    return { up, next };
  }
  const list = (vals) => (vals.length < 2 ? vals.join("") : `${vals.slice(0, -1).join(", ")} i ${vals.at(-1)}`);

  // ---------- crtanje ----------
  const SIZE = 38, H = 440;
  /** Plitko stablo dobija više mesta u visinu, da veze ka krajnjoj deci ne pređu preko braće. */
  const spot = (root) => ({ y: 54, width: 320, dx: 46, dy: [90, 90, 90, 90, 66, 48][nary.levels(root).length] });
  const paint = (ids, state, base = {}) => { const out = { ...base }; for (const i of ids) out[i] = state; return out; };
  /** Red polja sleva. Mesta zavise samo od `slots`, pa se polja ne pomeraju dok red raste. */
  function strip(key, y, label, items, slots, none, max = 46) {
    const step = Math.min(max, 712 / Math.max(1, slots));
    return [mark.text(key + "_", 24, y - 10, label, { cls: "label", size: 14 }),
      ...items.map((o, i) => mark.cell(key + i, 24 + i * step, y, step - 3, 34, o.t, { size: String(o.t).length > 3 ? 12 : 16, state: o.state ?? "idle", sub: o.sub })),
      ...(items.length ? [] : [mark.text(key + "e", 24, y + 23, none, { cls: "label", size: 14 })])];
  }
  /** Isto stablo sa samo dve vrste veza: ka prvom detetu i ka sledećem bratu. */
  function twoLinks(root, look) {
    const spots = nary.place(root, { ...spot(root), x: 570 }), r = SIZE / 2 + 1, links = [];
    const arrow = (a, b, key, state) => { const p = spots.get(a.id), q = spots.get(b.id), t = Math.atan2(q.y - p.y, q.x - p.x); links.push(mark.link(key, p.x + r * Math.cos(t), p.y + r * Math.sin(t), q.x - r * Math.cos(t), q.y - r * Math.sin(t), { arrow: true, state })); };
    for (const n of preorder(root)) {
      if (n.children.length) arrow(n, n.children[0], `b${n.id}`, look[n.id] === "active" ? "active" : "idle");
      n.children.slice(1).forEach((c, i) => arrow(n.children[i], c, `s${c.id}`, look[n.children[i].id] === "active" ? "active" : "idle"));
    }
    return [...links, ...preorder(root).map((n) => { const s = spots.get(n.id); return mark.cell(`rn${n.id}`, s.x - SIZE / 2, s.y - SIZE / 2, SIZE, SIZE, n.val, { round: true, size: String(n.val).length > 3 ? 12 : 16, state: look[n.id] ?? "idle" }); })];
  }
  /**
   * Kadar: L boje levog stabla; R { root, made, linked, look, two } desno stablo koje nastaje (ili drugo celo);
   * msg delovi poruke, slots koliko ih ukupno ima; wait šta kod trenutno pamti.
   */
  function draw(f) {
    const out = [mark.text("tl", 190, 18, "root: ulaz za serialize", { anchor: "middle", cls: "label", size: 14 })];
    if (f.root) out.push(...nary.marks(f.root, { ...spot(f.root), x: 190, size: SIZE, look: (n) => ({ state: f.L?.[n.id] ?? "idle" }) }));
    else out.push(mark.text("l0", 190, 60, "prazno stablo: None", { anchor: "middle", size: 15 }));
    if (f.title) out.push(mark.text("tr", 570, 18, f.title, { anchor: "middle", cls: "label", size: 14 }));
    if (f.R?.two) out.push(...twoLinks(f.R.root, f.R.look ?? {}));
    else if (f.R?.root) {
      const { root, made, linked, look } = f.R;
      const keep = (m) => { const id = Number(m.key.slice(2)); return m.type === "link" ? !linked || linked.includes(id) : !made || made.includes(id); };
      out.push(...nary.marks(root, { ...spot(root), x: 570, size: SIZE, key: "r", look: (n) => ({ state: look?.[n.id] ?? "idle" }) }).filter(keep));
    } else if (f.R) out.push(mark.text("r0", 570, 60, f.R.text ?? "prazno stablo: None", { anchor: "middle", size: 15 }));
    out.push(...strip("m", 306, f.label ?? "poruka: jedan String", f.msg, f.slots, f.none ?? "prazan tekst", f.wide ?? 46));
    if (f.wait) out.push(...strip("w", 392, f.waitLabel, f.wait, 9, "prazno"));
    return out;
  }
  const written = (all, k, now = 1) => all.slice(0, k).map((x, i) => ({ t: x.t, sub: x.sub, state: i >= k - now ? "active" : "seen" }));
  const reading = (all, now, done) => all.map((x, i) => ({ t: x.t, sub: x.sub, state: now.includes(i) ? "active" : done(i) ? "seen" : "idle" }));
  const finish = (root, back, all, o) => ({ root, title: "stablo koje vraća deserialize", msg: all.map((x) => ({ t: x.t, sub: x.sub, state: "seen" })), slots: all.length, L: paint(idsOf(root), "seen"), answer: show(back), ...o, R: { root, look: paint(idsOf(root), "found") } });

  // ---------- 0. zadatak ----------
  /** Drugo stablo sa istim preorderom: poslednji čvor pređe pod korena, ili siđe pod čvor ispred sebe. */
  function lookalike(root) {
    const other = nary.parse(nary.format(root)), all = preorder(other), { up } = kin(other), last = all.at(-1), from = up[last?.id];
    if (!from) return null;
    if (from === other && other.children.length < 2) return null;
    from.children.pop();
    (from === other ? all.at(-2) : other).children.push(last);
    return other;
  }
  const endTokens = (n, up = null) => (n ? [{ t: String(n.val), node: n, up }, ...n.children.flatMap((c) => endTokens(c, n)), { t: END, end: n }] : []);
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Treba zapisati i gde se deca završavaju", height: H,
    lead: "Čvor sme da ima koliko god dece. Treba napisati par funkcija: <code>serialize</code> pravi od takvog stabla jedan tekst, a <code>deserialize</code> iz tog teksta vraća isto stablo. Oblik teksta nije propisan.",
    frames({ root }) {
      const f = [], all = preorder(root), n = all.length, ends = endTokens(root), other = root && lookalike(root), values = all.map((x) => ({ t: String(x.val) })), slots = ends.length;
      const back = readEnd(ends).root, widest = root && all.reduce((a, b) => (b.children.length > a.children.length ? b : a));
      f.push({ root, msg: [], slots, none: "?", say: root ? `Stablo ima ${nodes(n)}. Svaki čvor drži spisak svoje dece, a taj spisak može da bude prazan ili dugačak. U fajl ili preko mreže ne mogu adrese, nego samo tekst, i iz njega mora da se vrati <b>isto</b> stablo.` : `Stablo sme da bude prazno. I to mora da ima svoj zapis, iz kog se vraća ${code("None")}.` });
      if (root) f.push({ root, msg: values.map((x) => ({ ...x, state: "active" })), slots, label: "prvi pokušaj: samo vrednosti, čvor pa njegova deca redom", L: paint(idsOf(root), "active"), say: `Prvi pokušaj su same vrednosti: čvor, pa redom cela podstabla njegove dece.${widest.children.length ? ` Čvor ${widest.val} ${kidsOf(widest.children.length)}, ali se iz ovog niza to ne vidi.` : " Za jedan jedini čvor bi to bilo dovoljno."}` });
      if (other) f.push({ root, title: "drugo stablo, isti zapis", R: { root: other, look: paint(idsOf(other), "compare") }, msg: values.map((x) => ({ ...x, state: "compare" })), slots, label: "isti tekst za oba stabla", say: `Desno stablo ima drugačiji oblik, a daje <b>isti</b> tekst. Kod binarnog stabla bi pomoglo da se označe prazna mesta, jer svaki čvor ima tačno dva. Ovde mesta nisu unapred određena, pa nema ni šta da se označi.` });
      f.push({ root, msg: ends.map((x) => ({ t: x.t, state: x.end ? "compare" : "idle" })), slots, label: "taraba kaže: ovaj čvor nema više dece", L: paint(idsOf(root), "seen"), say: root ? `Umesto praznih mesta zapisuje se <b>kraj</b>: posle poslednjeg deteta svakog čvora ide taraba. Pošto svaki čvor ima tačno jednu, poruka ima 2 · ${n} = ${parts(2 * n)}. Drugi način je da uz čvor piše koliko dece ima, ili samo ima li ih i ima li sledećeg brata.` : "Prazan tekst nije zapis nijednog drugog stabla, pa sme da znači baš prazno." });
      f.push(finish(root, back, ends, { say: root ? `Iz takve poruke se dobija početno stablo, ${code(show(root))}, sa novim čvorovima. Četiri rešenja se razlikuju po tome kako beleže oblik, i koliko im za to treba mesta.` : `Vraćeno je prazno stablo, ${code("[]")}.` }));
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Struktura ${code("Codec")} ima dve funkcije. ${code("serialize(root)")} stablo pretvara u ${code("String")}, a ${code("deserialize(data)")} od tog teksta ponovo pravi stablo. Proverava se samo krug: posle oba koraka mora da se dobije stablo istog oblika, sa istim vrednostima i istim redosledom dece.</p>
        <p>Primer: koren 1 ima decu 3, 2 i 4, a trojka decu 5 i 6. LeetCode to stablo piše kao ${code("[1,null,3,2,4,null,5,6]")}, dakle po nivoima, sa ${code("null")} između grupa dece. Naša poruka ne mora tako da izgleda.</p>
        <p>Obe funkcije su kao na dva računara. Druga zna samo ono što piše u tekstu, pa se u strukturi ništa ne sme sačuvati.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10<sup>4</sup>, dakle stablo sme da bude prazno.</li>
        <li>Vrednosti su od 0 do 10<sup>4</sup> i smeju da se ponavljaju. Negativnih nema.</li>
        <li>Visina je najviše 1.000. Jedan čvor sme da ima i svih 9.999 ostalih kao decu.</li></ul>`],
      ["Ključno zapažanje", `
        <p>U zadatku ${problem("0297", "serialize_deserialize_binary_tree", "", "297")}, sa binarnim stablom, svaki čvor ima dva mesta za decu, i dovoljno je zapisati koja su prazna. U ${concept("stablo-sa-vise-dece", "stablu sa proizvoljnim brojem dece")} mesta nema. Pitanje je zato drugačije: <b>gde se spisak dece završava?</b> Tri su odgovora:</p>
        <ul><li><b>oznaka kraja</b> posle poslednjeg deteta;</li>
        <li><b>broj dece</b> zapisan uz čvor;</li>
        <li><b>dva bita</b> uz čvor: ima li dece, i ima li posle njega još braće.</li></ul>`],
      ["U Rustu", `
        <p>LeetCode ovaj zadatak nema u Rustu. Čvor je ovde prevod njegovog: ${code("NaryNode { val, children: Vec<Rc<RefCell<NaryNode>>> }")}, a potpisi su ${code("serialize(&self, root: Option<Rc<RefCell<NaryNode>>>) -> String")} i obrnuto za ${code("deserialize")}. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Mora da ima zapis koji nije zapis nijednog drugog stabla.</li>
        <li><b>List i čvor čija su deca gotova.</b> Oba znače „nema više dece“, i za oba to mora negde da piše.</li>
        <li><b>Granica između brojeva.</b> Bez zareza bi ${code("1, 2")} i ${code("12")} bili isti tekst.</li>
        <li><b>Vrlo širok čvor.</b> Broj dece ne mora da bude jedna cifra, ni da stane u jedan bajt.</li></ul>`],
    ],
  };

  // ---------- 1. oznaka kraja ----------
  /** Zaista čita poruku, kao rekurzija u Rustu; `see` dobija svaki korak. */
  function readEnd(tokens, see) {
    let at = 0;
    const open = [], linked = [];
    const read = () => {
      const i = at++, token = tokens[i];
      if (!token || token.t === END) { if (token) see?.({ i, closes: open.at(-1), open: [...open], linked: [...linked] }); return null; }
      const node = { id: token.node.id, val: Number(token.t), children: [] }, up = open.at(-1);
      open.push(node);
      see?.({ i, node, up, open: [...open], linked: [...linked] });
      for (let child; (child = read()); ) { node.children.push(child); linked.push(child.id); }
      open.pop();
      return node;
    };
    return { root: read() };
  }
  const marker = {
    id: "oznaka-kraja", tab: "1. Oznaka kraja", name: "Oznaka kraja", file: "end_marker", title: "Čvor, njegova deca, pa taraba", height: H, technique: ["Recursion", "Tree traversal"],
    time: "O(n)", space: "O(h)",
    lead: "Napiši vrednost, pa redom cela podstabla sve dece, pa tarabu. Čitanje ima isti oblik: uzmi broj, pa čitaj decu dok ne naiđe taraba.",
    pro: "Najkraći kod, poruka je čitljiva, i radi za bilo koje brojeve", con: "Dubina poziva prati visinu stabla, a oznaka košta dva bajta za svaki čvor",
    why: [["Prednost", "Isto što i zagrade u JSON-u: početak čvora i kraj čvora."], ["Mana", "Listovi su obično većina čvorova, a svaki nosi tarabu."]],
    frames({ root }) {
      const f = [], all = endTokens(root), by = Object.fromEntries(preorder(root).map((n) => [n.id, n])), ids = Object.keys(by), slots = all.length, wl = "otvoreni pozivi, od korena";
      const calls = (open, now) => open.map((n) => ({ t: String(n.val), state: n.id === now ? "active" : "compare" }));
      f.push({ root, msg: [], none: "još ništa", slots, wait: [], waitLabel: wl, hl: ["if let Some(root) = &root {"], say: root ? "Prvo pisanje. Tekst je prazan, a svi pozivi će dopisivati u isti." : "Korena nema, pa se ne piše ništa. Prazan tekst je zapis praznog stabla." });
      const open = [], done = [];
      let ends = 0;
      all.forEach((x, k) => {
        if (x.node) open.push(x.node);
        const at = x.node ?? x.end;
        f.push({ root, L: paint([at.id], "active", paint(open.map((n) => n.id), "compare", paint(done, "seen"))), msg: written(all, k + 1), slots, wait: calls(open, at.id), waitLabel: wl,
          hl: [x.node ? 'write!(out, "{},", node.val).unwrap();' : 'out.push_str("#,");'],
          say: x.node ? (!x.up ? `Koren ${x.t} se piše prvi, pre svoje dece.` : `${x.t} je ${x.up.children.indexOf(x.node) + 1}. dete čvora ${x.up.val}.${k === 1 ? " Pre njegove braće mora da se zapiše sve što je ispod njega." : ""}`)
            : ends++ ? `Čvor ${x.end.val} ${x.end.children.length ? "nema više dece" : "nema dece"}: taraba, i poziv se vraća${x.end === root ? ". Poruka je gotova." : "."}`
              : `Čvor ${x.end.val} ${x.end.children.length ? "nema više dece" : "nema nijedno dete"}, i to se <b>zapisuje</b>. Bez ove tarabe bi čitač sledeću vrednost stavio ispod njega.` });
        if (x.end) { open.pop(); done.push(x.end.id); }
      });
      const dim = paint(ids, "dim");
      if (root) f.push({ root, title: "stablo koje pravi deserialize", R: { text: "još ništa" }, msg: reading(all, [], () => false), slots, wait: [], waitLabel: wl, L: dim, hl: ["read(&mut data.split(','))"], say: `Poruka ima ${parts(slots)}. Čitanje od nje vidi samo tekst: ${code("split")} ga seče na zarezima, a svi pozivi uzimaju delove iz istog iteratora.` });
      const made = [];
      let told = 0;
      const { root: back } = readEnd(all, (s) => {
        if (s.node) made.push(s.node.id);
        const shut = s.closes, still = s.open.filter((n) => n !== shut), above = still.at(-1), linked = shut && above ? [...s.linked, shut.id] : s.linked;
        f.push({ root, title: "stablo koje pravi deserialize", R: { root, made: [...made], linked: [...linked], look: { ...paint(made, "seen"), ...paint(still.map((n) => n.id), "compare"), ...(s.node ? { [s.node.id]: "active" } : { [shut.id]: "found" }) } }, msg: reading(all, [s.i], (i) => i < s.i), slots, wait: calls(still, s.node?.id), waitLabel: wl, L: dim,
          hl: s.node ? ["let val = parts.next()?.parse().ok()?;"] : shut === s.open[0] ? ["Some(Rc::new(RefCell::new(node)))"] : ["while let Some(child) = read(parts) {", "node.children.push(child);"],
          say: s.node ? (!s.up ? `Prvi deo je ${s.node.val}, i to je koren. Sada čita decu, jedno po jedno, dok ne naiđe na svoju tarabu.` : `${s.node.val} je broj, dakle još jedno dete čvora ${s.up.val}. Veza se upisuje tek kad ono bude celo.`)
            : `Taraba nije broj, pa ${told++ ? `je spisak dece čvora ${shut.val} gotov.` : `${code("parse")} ne uspe i poziv vrati ${code("None")}. Time petlja čvora ${shut.val} staje, i njegov spisak dece je gotov.`}${above ? ` ${shut.val} ulazi u spisak čvora ${above.val}.` : " To je bio koren."}` });
      });
      f.push(root ? finish(root, back, all, { wait: [], waitLabel: wl, hl: ["read(&mut data.split(','))"], say: `Vraćeno je ${code(show(back))}. Nijedan poziv nije unapred znao koliko dece ima; svaki je čitao do svoje tarabe.` })
        : finish(root, back, all, { wait: [], waitLabel: wl, hl: ["let val = parts.next()?.parse().ok()?;"], say: `Čitanje: ${code("split")} praznog teksta daje jedan prazan deo. On nije broj, pa upitnik odmah vrati ${code("None")}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Zapis podstabla ima jednostavno pravilo: <b>broj, pa nula ili više takvih zapisa, pa taraba</b>. Pravilo pominje samo sebe, pa odmah daje ${concept("rekurzija", "rekurzivnu")} funkciju, i za pisanje i za čitanje.</p>
        <p>To je isto što i zagrade: broj je otvorena zagrada, a taraba zatvorena. Zapis ${code("7(3(5)2 3(5))")} nosi isti podatak. Zadatak ${problem("0385", "mini_parser", "rekurzija", "385")} čita baš takav tekst, sa uglastim zagradama.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: ${code("read")}, pozvan na početku zapisa nekog podstabla, potroši tačno taj zapis i vrati to podstablo. Posle broja petlja čita decu, i po istoj tvrdnji svako dete potroši tačno svoj deo. Kad dece više nema, sledeća je baš taraba ovog čvora, jer su sve tarabe dece već potrošene. Tada petlja stane.</p>`],
      ["Koliko je poruka duga", `
        <p>Svaki čvor daje jedan broj i jednu tarabu, dakle 2n delova bez obzira na oblik. Za 10.000 čvorova sa vrednostima ravnomerno od 0 do 10.000 to je 68.891 bajt, a od toga tarabe sa zarezima zauzimaju tačno 20.000.</p>
        <p>Može i kraće: zagrade se pišu samo oko čvora koji ima dece, a list je običan broj. Tada oznake plaćaju samo unutrašnji čvorovi. Čitač zauzvrat posle svakog broja mora da pogleda jedan znak unapred.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> za obe funkcije. <b>Memorija, O(h)</b> za otvorene pozive, uz poruku i samo stablo.</p>
        <p>Visina je po zadatku do 1.000, i to nije opasno. Koliko se sme dublje, izmereno je na lancu, u niti sa 2 MB stack-a, koliko Rust daje novoj niti: u izdanju ${code("--release")} čitanje izdrži skoro 12.000 nivoa, a pisanje skoro 19.000. Bez optimizacija oba izdrže nešto preko 7.000. Preko toga program padne, i ta greška se ne može uhvatiti.</p>`],
      ["Zamke", `
        <ul><li><b>Svaki poziv svoj iterator.</b> Kad bi se delovi kopirali umesto da se dele, drugo dete bi počelo od istog mesta kao prvo.</li>
        <li><b>Taraba samo za listove.</b> Tada se ne vidi gde se završavaju deca čvora koji ih ima, i dva oblika opet daju isti tekst.</li>
        <li><b>Skraćena poruka.</b> Kad tekst nestane usred čitanja, ${code("next()")} vraća ${code("None")}, isto kao za tarabu. Čitač tada tiho vrati manje stablo. Za poruke iz tuđih ruku treba razlikovati ta dva slučaja; brojanje mesta koja čekaju objašnjeno je u zadatku ${problem("0331", "verify_preorder_serialization", "slobodna_mesta", "331")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("parts.next()?.parse().ok()?")} spaja tri slučaja: nema više delova, deo je taraba, deo je broj. Vidi ${concept("operator-upitnik", "operator ?")} i ${concept("parse", "parse")}.</li>
        <li>${code("while let Some(child) = read(parts)")}: isti poziv i pravi dete i javlja da dece više nema. Vidi ${concept("while-let", "while let")}.</li>
        <li>Čvor je obična vrednost dok mu deca stižu. Tek ceo ide u ${code("Rc<RefCell>")}, pa nema nijednog ${code("borrow_mut")}.</li></ul>`],
    ],
  };

  // ---------- 2. nivo po nivo ----------
  /** Koren, pa za svaki čvor redom njegova deca i taraba. */
  function levelTokens(root) {
    if (!root) return [];
    const out = [{ t: String(root.val), node: root }];
    for (const level of nary.levels(root)) for (const n of level) out.push(...n.children.map((c) => ({ t: String(c.val), node: c })), { t: END, end: n });
    return out;
  }
  const byLevel = {
    id: "nivoi", tab: "2. Nivo po nivo", name: "Nivo po nivo", file: "levels", title: "Grupa dece, pa taraba", height: H, technique: ["Level-order traversal"],
    time: "O(n)", space: "O(n)",
    lead: "Prvo koren, a zatim za svaki čvor, redom kojim su čvorovi zapisani, cela grupa njegove dece i taraba. Red pamti ko još čeka svoju decu. Rekurzije nema.",
    pro: "Dubina nije opasnost, a poruka liči na zapis koji koristi sam LeetCode", con: "Isto toliko oznaka kao u prvom rešenju, a svaki čvor još prolazi kroz red",
    why: [["Prednost", "Braća su u poruci jedno do drugog."], ["Mana", "Poruka je duga kao sa oznakom kraja, a ceo nivo čeka u redu."]],
    frames({ root }) {
      const f = [], all = levelTokens(root), ids = idsOf(root), slots = all.length, dim = paint(ids, "dim");
      const wl = "red: čvorovi čija deca još nisu zapisana, prvi je levo", rl = "red: čvorovi čija deca još nisu pročitana, prvi je levo";
      const line = (q) => q.map((n) => ({ t: String(n.val), state: "compare" }));
      f.push({ root, L: root ? { [root.id]: "active" } : {}, msg: written(all, root ? 1 : 0), slots, wait: root ? line([root]) : [], waitLabel: wl, hl: root ? ["let mut waiting = VecDeque::from([root]);"] : ["let Some(root) = root else {"], say: root ? `Koren ${root.val} se piše odmah, jer nije ničije dete. U red ulazi zato što njegova deca još nisu zapisana.` : "Korena nema, pa se vraća prazan tekst." });
      let queue = root ? [root] : [], k = 1, told = 0, empties = 0;
      const seen = [];
      while (queue.length) {
        const n = queue.shift(), kids = n.children;
        queue.push(...kids); k += kids.length + 1;
        f.push({ root, L: { ...paint(seen, "seen"), ...paint(queue.map((x) => x.id), "compare"), ...paint(kids.map((c) => c.id), "active"), [n.id]: "found" }, msg: written(all, k, kids.length + 1), slots, wait: line(queue), waitLabel: wl,
          hl: kids.length ? ['write!(out, "{},", child.borrow().val).unwrap();', "waiting.push_back(Rc::clone(child));", 'out.push_str("#,");'] : ['out.push_str("#,");'],
          say: `Iz reda izlazi ${n.val}. ${kids.length ? `${kids.length === 1 ? "Piše se njegovo jedino dete" : "Pišu se njegova deca"}, ${list(kids.map((c) => c.val))}, pa taraba za kraj grupe.` : `Dece nema, pa se piše samo taraba.${empties++ ? "" : " Prazna grupa mora da se vidi, inače bi sledeća pripala pogrešnom čvoru."}`}${kids.length && !told++ ? ` ${kids.length === 1 ? "Dete staje" : "Deca staju"} na kraj reda, iza svih koji već čekaju.` : ""}` });
        seen.push(n.id);
      }
      // Čitanje: pravi čvorove iz teksta poruke, a id služi samo crtežu.
      const made = [], linked = [];
      const read = (x) => { if (!x || x.t === END) return null; made.push(x.node.id); return { id: x.node.id, val: Number(x.t), children: [] }; };
      const back = read(all[0]) ?? null;
      const base = { root, L: dim, title: "stablo koje pravi deserialize", slots, waitLabel: rl };
      if (root) f.push({ ...base, R: { root, made: [...made], linked: [], look: { [back.id]: "active" } }, msg: reading(all, [0], () => false), wait: line([back]), hl: ["let root = node(parts.next()?)?;"], say: `Sada čitanje. Prvi deo je koren, ${back.val}. On čeka svoju decu, pa ide u red.` });
      queue = back ? [back] : [];
      let at = 1, first = true;
      while (queue.length) {
        const up = queue.shift(), from = at;
        for (let c; (c = read(all[at++])); ) { up.children.push(c); linked.push(c.id); queue.push(c); }
        const kids = up.children;
        f.push({ ...base, R: { root, made: [...made], linked: [...linked], look: { ...paint(made, "seen"), ...paint(queue.map((n) => n.id), "compare"), ...paint(kids.map((n) => n.id), "active"), [up.id]: "found" } }, msg: reading(all, Array.from({ length: at - from }, (_, i) => from + i), (i) => i < from), wait: line(queue),
          hl: ["while let Some(child) = parts.next().and_then(node) {", ...(kids.length ? ["parent.children.push(child);"] : [])],
          say: `${first ? "Čvorovi iz reda izlaze istim redom kao pri pisanju, pa je sledeća grupa uvek od prvog. " : ""}Čvor ${up.val} uzima sve do tarabe: ${kids.length ? list(kids.map((n) => n.val)) : "ništa, dakle nema dece"}.` });
        first = false;
      }
      f.push(root ? finish(root, back, all, { wait: [], waitLabel: rl, hl: ["while let Some(parent) = waiting.pop_front() {"], say: `Red je prazan i sve je pročitano: ${code(show(back))}. Delovi su isti kao kod oznake kraja, samo drugim redom, pa je i poruka jednako duga.` })
        : finish(root, back, all, { wait: [], waitLabel: rl, hl: ["let root = node(parts.next()?)?;"], say: `Čitanje: prazan deo nije broj, pa ${code("node")} vrati ${code("None")}, a upitnik završi celu funkciju.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>${concept("obilazak-po-nivoima", "Obilazak po nivoima")} ide kroz ${concept("vecdeque", "red")}: ko je prvi ušao, prvi izlazi. Pisac za svaki čvor koji izađe zapiše celu grupu dece, a čitač za svaki čvor koji izađe pročita jednu grupu. Oba reda se pune istim redosledom.</p>`],
      ["Zašto je tačno", `
        <p>Pisac stavlja decu u red tačno onda kad ih zapiše, pa čvorovi iz reda izlaze istim redom kojim stoje u poruci. I čitač svaki pročitan čvor odmah stavi u red. Zato k-ta grupa u poruci pripada k-tom čvoru poruke, i kod pisca i kod čitača.</p>
        <p>To važi samo ako <b>svaki</b> čvor ima svoju grupu, makar i praznu. Zato i listovi pišu tarabu.</p>`],
      ["Veza sa zapisom na LeetCode-u", `
        <p>Zapis ${code("[1,null,3,2,4,null,5,6]")} je isti ovaj, sa ${code("null")} umesto tarabe. Dve su razlike: posle korena odmah stoji jedan ${code("null")}, jer se koren računa kao grupa za sebe, i sve oznake sa samog kraja su izostavljene.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(n)</b>: u redu istovremeno stoje delovi dva susedna nivoa. Ako koren ima 9.999 dece, sva su u redu odjednom. Kod lanca je u njemu po jedan čvor.</p>
        <p>Poruka ima 2n delova, isto kao u prvom rešenju: 68.891 bajt za 10.000 čvorova iz istog primera.</p>`],
      ["Zamke", `
        <ul><li><b>Preskočena prazna grupa.</b> Kad bi list ostao bez tarabe, sledeća grupa bi pripala njemu.</li>
        <li><b>Stek umesto reda.</b> Grupe bi se čitale drugim redom nego što su pisane.</li>
        <li><b>Dva pozajmljivanja.</b> ${code("parent.borrow_mut()")} traje dok se čita cela grupa. To je u redu, jer je dete uvek nov čvor, pa niko ne dira roditelja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("parts.next().and_then(node)")}: kad dela nema ili nije broj, rezultat je ${code("None")}, i petlja staje. Pri tome je taraba već potrošena, a to i treba.</li>
        <li>${code("Rc::clone(&child)")} pravi drugu vezu ka istom čvoru, a ne nov čvor: jedna stoji u redu, a druga kod roditelja. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${concept("let-else", "let else")} na početku rešava prazno stablo pre ičega drugog.</li></ul>`],
    ],
  };

  // ---------- 3. broj dece ----------
  const countTokens = (root) => preorder(root).flatMap((n) => [{ t: String(n.val), node: n }, { t: String(n.children.length), of: n, sub: "dece" }]);
  const counted = {
    id: "broj-dece", tab: "3. Broj dece", name: "Broj dece uz čvor", file: "child_count", title: "Uz vrednost piše koliko dece ima", height: H, technique: ["Serialization", "Bottom-up tree recursion"],
    time: "O(n)", space: "O(n)",
    lead: "Oznake kraja nestaju kad uz čvor piše koliko dece ima. I vrednost i broj dece su do 10.000, pa svaki staje u jedan znak. Čita se od kraja, i tada su deca gotova pre roditelja.",
    pro: "Broj dece se zna unapred, pa se spisak zauzme jednom i tačno", con: "Dva znaka po čvoru, a pisac mora da zna broj dece pre prvog deteta",
    why: [["Prednost", "Bez rekurzije, i bez ijednog čvora koji se menja posle nastanka."], ["Mana", "Listovi su obično većina, a svaki troši ceo znak samo da kaže nula."]],
    frames({ root }) {
      const f = [], all = countTokens(root), order = preorder(root), n = order.length, ids = idsOf(root), dim = paint(ids, "dim");
      const base = { root, slots: all.length, label: "poruka: broj svakog znaka, po dva za čvor" };
      const wl = "stek: čvorovi koji čekaju, vrh je desno", rl = "gotova podstabla bez roditelja, vrh je desno";
      const line = (s) => s.map((x, i) => ({ t: String(x.val), state: i === s.length - 1 ? "active" : "compare" }));
      const stack = root ? [root] : [], seen = [];
      f.push({ ...base, msg: [], none: "još ništa", wait: line(stack), waitLabel: wl, hl: ["let mut stack = Vec::from_iter(root);"], say: root ? "Na steku je na početku samo koren. Petlja skida po jedan čvor dok stek ne ostane prazan." : "Stablo je prazno, pa je prazan i stek. Petlja se neće izvršiti nijednom." });
      let told = 0;
      order.forEach((_, k) => {
        const x = stack.pop();
        stack.push(...[...x.children].reverse());
        f.push({ ...base, L: { ...paint(seen, "seen"), ...paint(stack.map((y) => y.id), "compare"), [x.id]: "active" }, msg: written(all, 2 * k + 2, 2), wait: line(stack), waitLabel: wl,
          hl: ["out.push(sign(node.val as usize));", "out.push(sign(node.children.len()));", ...(x.children.length ? ["stack.extend(node.children.iter().rev().cloned());"] : [])],
          say: `Piše se ${x.val}, i odmah iza toga ${x.children.length}: ${kidsOf(x.children.length)}.${x.children.length > 1 && !told++ ? " Deca idu na stek obrnuto, da bi prvo dete bilo na vrhu i izašlo prvo." : !x.children.length && k + 1 < n ? ` Sledeći sa steka je ${stack.at(-1).val}.` : ""}` });
        seen.push(x.id);
      });
      const done = [], made = [], linked = [], right = { ...base, L: dim, title: "stablo koje pravi deserialize", waitLabel: rl };
      f.push({ ...right, R: { text: "još ništa" }, msg: reading(all, [], () => false), wait: [], hl: ["let mut signs = data.chars().rev().map(u32::from);"], say: root ? `Poruka ima 2 · ${n} = ${2 * n} ${plural(2 * n, "znak", "znaka", "znakova")}. Čita se <b>od kraja</b>. U poruci je roditelj uvek ispred svojih potomaka, pa otpozadi svaki čvor dolazi tek kad su mu sva deca već sastavljena.` : "Poruka je prazan tekst, i nema šta da se čita." });
      told = 0;
      for (let i = n - 1; i >= 0; i--) {
        const count = Number(all[2 * i + 1].t), node = { id: all[2 * i].node.id, val: Number(all[2 * i].t), children: done.splice(done.length - count).reverse() };
        done.push(node); made.push(node.id); linked.push(...node.children.map((c) => c.id));
        f.push({ ...right, R: { root, made: [...made], linked: [...linked], look: { ...paint(made, "seen"), ...paint(done.map((x) => x.id), "compare"), [node.id]: "active" } }, msg: reading(all, [2 * i, 2 * i + 1], (j) => j > 2 * i), wait: line(done),
          hl: count ? ["let children = done.drain(from..).rev().collect();"] : ["while let Some(count) = signs.next() {", "let val = signs.next()? as i32;"],
          say: `Otpozadi prvo dolazi broj dece, ${count}, pa vrednost, ${node.val}. ${!count ? (i === n - 1 ? `Bez dece je gotov odmah${n > 1 ? ", i čeka svog roditelja" : ""}.` : "Ni njemu ništa ne treba, pa staje na vrh steka.") : count === 1 ? `Sa vrha se skida jedno podstablo, ${node.children[0].val}.` : `Sa vrha se skida ${count} ${plural(count, "podstablo", "podstabla", "podstabala")}: ${list(node.children.map((c) => c.val))}.${told++ ? "" : " Prvo dete je pročitano poslednje, pa je na vrhu, i zato se uzimaju obrnutim redom."}`}` });
      }
      f.push({ ...finish(root, done.pop() ?? null, all, { ...base, wait: [], waitLabel: rl, hl: ["done.pop()"] }), say: root ? `Na steku je ostalo jedno podstablo bez roditelja, a to je koren: ${code(show(root))}.` : `${code("done.pop()")} na praznom spisku daje ${code("None")}, a to je prazno stablo.` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Kad se unapred zna koliko dece dolazi, oznaka kraja ne treba. To je ${concept("prefiks-duzine", "dužina ispred sadržaja")}, primenjena na spisak dece.</p>
        <p>Brojevi se pri tome ne pišu ciframa. Rust-ov ${code("char")} prima preko milion različitih brojeva, a ovde nijedan nije veći od 10.000. Zato je svaki broj jedan znak, i zarezi nestaju.</p>`],
      ["Zašto se čita od kraja", `
        <p>U poruci stoji čvor, pa celo prvo podstablo, pa celo drugo, i tako redom. Pročitano otpozadi je obrnuto: poslednje podstablo, i na kraju čvor. Kad se stigne do čvora, sva njegova deca su sastavljena i leže na vrhu steka. Čvor ih skine onoliko koliko mu piše, i sam postane jedno gotovo podstablo. Vidi ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog čvora na steku stoje tačno ona podstabla koja su cela pročitana, a roditelj im još nije, i to tako da je ono koje je u poruci najranije na vrhu. Deca tekućeg čvora su u poruci odmah iza njega, pa su to baš gornjih ${code("count")} podstabala, prvo dete na vrhu. Na kraju ostane samo koren.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(n)</b> u najgorem slučaju: ako koren ima 9.999 dece, sva su na steku odjednom, i pri pisanju i pri čitanju. Kod lanca je na steku po jedan čvor.</p>
        <p>Poruka ima 2n znakova. Za isti primer od 10.000 čvorova, po troje dece, to je 37.824 bajta: broj dece uzima jedan bajt, a vrednost najčešće tri.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled dece.</b> Bez ${code("rev()")} pri pisanju ili pri čitanju deca izađu obrnuta. Ako se izostavi na oba mesta, greške se poništavaju, i krug prođe iako poruka nije ona koja je opisana.</li>
        <li><b>Granica vrednosti.</b> Zabranjeni su znakovi od 55.296 do 57.343, a negativan broj uopšte nije znak. Ovde je sve do 10.000, pa ne smeta.</li>
        <li><b>Neispravna poruka.</b> Kad piše više dece nego što ih ima na steku, oduzimanje ode ispod nule i program stane. Za poruke iz tuđih ruku to treba proveriti.</li>
        <li><b>Broj dece mora da se zna unapred.</b> Ko decu čita jedno po jedno, na primer stranicu po stranicu, mora prvo sve da ih skupi.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("done.drain(from..).rev().collect()")} skine poslednjih nekoliko i složi ih u nov niz. Dužina se zna unapred, pa se memorija zauzme jednom. Vidi ${concept("drain", "Vec::drain")} i ${concept("rev", "rev")}.</li>
        <li>${code("stack.extend(node.children.iter().rev().cloned())")} kopira veze, a ne čvorove.</li>
        <li>Čvor se pravi odjednom, sa gotovom decom, pa nema nijednog ${code("borrow_mut")}.</li></ul>`],
    ],
  };

  // ---------- 4. dva bita ----------
  const signs = (kids, next) => `${kids ? "↓" : ""}${next ? "→" : ""}`;
  const packTokens = (root) => { const { next } = kin(root); return preorder(root).map((n) => { const kids = n.children.length > 0, bro = !!next[n.id]; return { t: String(n.val * 4 + (kids ? CHILD : 0) + (bro ? NEXT : 0)), node: n, sub: `${n.val} ${signs(kids, bro)}`.trim() }; }); };
  const inWords = (kids, next) => (kids && next ? "ima dece i ima sledećeg brata" : kids ? "ima dece, a posle njega nema braće" : next ? "nema dece, a ima sledećeg brata" : "nema ni dece ni sledećeg brata");
  const twoBits = {
    id: "dete-i-brat", tab: "4. Dete i brat", name: "Dete i brat, dva bita", file: "two_links", best: true, technique: ["Serialization", "Bit packing"], title: "Ima li dece, i ima li sledećeg brata", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Broj dece uopšte nije potreban. Uz čvor su dovoljna dva odgovora sa da ili ne: ima li dece, i ima li posle njega još braće. Sa vrednošću do 10.000 sve staje u jedan znak, a čita se redom, od početka.",
    pro: "Jedan znak po čvoru, najkraća poruka; čita se redom kako stiže", con: "Oslanja se na to da vrednosti nisu veće od 10.000, a poruka nije čitljiva",
    why: [["Zašto ovo", "Polovina znakova prema broju dece, i nijedna oznaka kraja."], ["Kada ne", "Kad vrednosti nemaju granicu, ili poruku treba da čita čovek: tada oznaka kraja."]],
    frames({ root }) {
      const f = [], all = packTokens(root), { next } = kin(root), n = all.length, ids = idsOf(root), dim = paint(ids, "dim");
      const base = { root, slots: n, wide: 80, label: "poruka: broj svakog znaka; ispod je vrednost, ↓ ima dece, → ima sledećeg brata" };
      const wl = "stek: čvorovi koji čekaju, vrh je desno", rl = "otvoreni čvorovi: deca im tek stižu, najdublji je desno";
      const line = (s) => s.map((x, i) => ({ t: String(x.val), state: i === s.length - 1 ? "active" : "compare" }));
      const stack = root ? [root] : [], seen = [], view = (look) => (root ? { title: "isto stablo: prvo dete ↓ i sledeći brat →", R: { two: true, root, look } } : {});
      f.push({ ...base, ...view({}), msg: [], none: "još ništa", wait: line(stack), waitLabel: wl, hl: ["let mut stack = Vec::from_iter(root.map(|root| (root, 0)));"], say: root ? `Desno je isto stablo sa drugačijim vezama: svaki čvor zna samo svoje <b>prvo dete</b> i svog <b>sledećeg brata</b>. Do ostale dece se stiže od brata do brata. To su najviše dve veze po čvoru, kao u binarnom stablu, a za dva pitanja „ima li je“ dovoljna su dva bita.` : "Stablo je prazno, pa je prazan i stek. Petlja se neće izvršiti nijednom." });
      let told = 0;
      all.forEach((x, k) => {
        const node = stack.pop(), kids = node.children.length > 0, bro = !!next[node.id], look = { ...paint(seen, "seen"), [node.id]: "active" };
        stack.push(...[...node.children].reverse());
        f.push({ ...base, ...view(look), L: { ...paint(seen, "seen"), ...paint(stack.map((y) => y.id), "compare"), [node.id]: "active" }, msg: written(all, k + 1), wait: line(stack), waitLabel: wl,
          hl: ["let code = node.val as u32 * 4 + child + next;", ...(kids ? ["stack.push((Rc::clone(child), next));"] : [])],
          say: k === 0 ? `Koren je ${node.val} i ${inWords(kids, bro)}. Vrednost se pomnoži sa 4, da se oslobode mesta za dva bita, pa se dodaju 2 za decu i 1 za brata: ${node.val} · 4 + ${(kids ? 2 : 0) + (bro ? 1 : 0)} = <b>${x.t}</b>. U tekst ide znak sa tim brojem.`
            : `${node.val} ${inWords(kids, bro)}: ${node.val} · 4 + ${(kids ? 2 : 0) + (bro ? 1 : 0)} = ${x.t}.${kids && !told++ ? " Uz svako dete na stek ide i njegov bit za brata; samo poslednje ga nema." : ""}` });
        seen.push(node.id);
      });
      const right = { ...base, L: dim, title: "stablo koje pravi deserialize", waitLabel: rl }, open = [], made = [], linked = [];
      f.push({ ...right, R: { text: "još ništa" }, msg: reading(all, [], () => false), wait: [], hl: ["let mut open: Vec<Rc<RefCell<NaryNode>>> = Vec::new();"], say: root ? `Poruka ima ${n} ${plural(n, "znak", "znaka", "znakova")}, tačno koliko i čvorova. Čita se od početka. Pamte se samo čvorovi kojima deca još stižu.` : "Poruka je prazan tekst, i nema šta da se čita." });
      let back = null, shut = 0;
      all.forEach((x, i) => {
        // Vrednost i bitovi se računaju nazad iz broja, kao u Rustu.
        const c = Number(x.t), node = { id: x.node.id, val: Math.floor(c / 4), children: [] }, up = open.at(-1), kids = (c & CHILD) !== 0, bro = (c & NEXT) !== 0;
        if (up) { up.children.push(node); linked.push(node.id); } else back = node;
        const closed = bro ? undefined : open.pop();
        if (kids) open.push(node);
        made.push(node.id);
        f.push({ ...right, R: { root, made: [...made], linked: [...linked], look: { ...paint(made, "seen"), ...paint(open.map((y) => y.id), "compare"), ...(closed ? { [closed.id]: "found" } : {}), [node.id]: "active" } }, msg: reading(all, [i], (j) => j < i), wait: line(open),
          hl: [up ? "Some(up) => up.borrow_mut().children.push(Rc::clone(&node))," : "None => root = Some(Rc::clone(&node)),", ...(closed ? ["open.pop();"] : []), ...(kids ? ["open.push(node);"] : [])],
          say: `${c} : 4 = ${node.val} i ostatak ${c % 4}: ${inWords(kids, bro)}. ${!up ? "Otvorenih nema, pa je ovo koren." : `Ide pod poslednji otvoren čvor, ${up.val}.`}${closed ? (shut++ ? ` ${closed.val} se zatvara.` : ` Braće više nema, dakle ${closed.val} je dobio svu decu i <b>zatvara se</b>. To je ono što je u prvom rešenju govorila taraba.`) : ""}${kids ? ` ${node.val} se otvara, jer njegova deca tek dolaze.` : ""}` });
      });
      f.push({ ...finish(root, back, all, { ...base, wait: [], waitLabel: rl, hl: ["for code in data.chars().map(u32::from) {"] }), say: root ? `Poruka je pročitana, i nijedan čvor nije ostao otvoren: ${code(show(back))}. Isti čvorovi, u istom redosledu, sa jednim znakom po čvoru.` : `Nijedan čvor nije pročitan, pa ${code("root")} ostaje ${code("None")}: prazno stablo.` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Svako stablo sa proizvoljnim brojem dece može da se zapiše sa samo dve veze po čvoru: <b>levo je prvo dete, a desno sledeći brat</b>. Tako nastaje binarno stablo sa istim čvorovima, i pretvaranje radi u oba smera. Više o tome je na stranici ${concept("stablo-sa-vise-dece", "N-ary tree")}.</p>
        <p>Za binarno stablo već postoji kratak zapis: vrednost i dva bita, ima li levo i ima li desno. Zadatak ${problem("0297", "serialize_deserialize_binary_tree", "jedan_znak", "297")} ga koristi. Ovde ta dva bita dobijaju nova imena, a samo binarno stablo ne mora ni da se napravi.</p>`],
      ["Zašto međukorak nije potreban", `
        <p>Preorder binarnog oblika je: čvor, pa sve levo (njegova deca), pa sve desno (njegova dalja braća). Preorder početnog stabla je: čvor, pa podstabla njegove dece, pa dalja braća. To je isti redosled. Zato pisac samo obiđe početno stablo i uz svaki čvor upiše bitove.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog znaka važi: u ${code("open")} su tačno čvorovi kojima bar jedno dete još nije stiglo, od najplićeg do najdubljeg. Preorder posle čvora daje prvo ono što je ispod njega, pa sledeći znak pripada najdubljem otvorenom.</p>
        <p>Ako novi čvor nema sledećeg brata, roditelju je stiglo poslednje dete, pa izlazi. Ako novi čvor ima dece, ulazi. Tvrdnja važi i posle znaka. Na kraju su sva deca stigla, pa je ${code("open")} prazan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(n)</b> u najgorem slučaju, i to pri <b>pisanju</b>: ako koren ima 9.999 dece, sva su na steku. Pri čitanju se pamte samo otvoreni čvorovi, najviše h, a kod lanca najviše jedan, jer se roditelj zatvori čim stigne njegovo jedino dete.</p>
        <p>Poruka ima n znakova. Za isti primer od 10.000 čvorova to je 29.456 bajtova, prema 37.824 za broj dece i 68.891 za prva dva rešenja. Znak sa brojem od 2.048 naviše u UTF-8 zauzima tri bajta, a manji jedan ili dva.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled dve provere.</b> Prvo se zatvara roditelj, pa se otvara novi čvor. Obrnuto bi ${code("pop")} izbacio baš čvor koji je upravo ušao.</li>
        <li><b>Granica vrednosti.</b> Najveći broj je 10.000 · 4 + 3 = 40.003. Znakovi od 55.296 ne postoje, pa ovaj zapis radi do vrednosti 13.823. Preko toga, i za negativne brojeve, ostaje ista ideja, ali se vrednost piše ciframa ili u bajtovima.</li>
        <li><b>Koren.</b> Njegov bit za brata je uvek 0. Pri čitanju tada ${code("open.pop()")} na praznom nizu samo vrati ${code("None")}.</li>
        <li><b>Neispravna poruka.</b> Kod ne proverava ulaz. Za poruku iz tuđih ruku posle poslednjeg znaka treba proveriti da je ${code("open")} prazan, i da posle korena nije stigao još jedan.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("char::from_u32")} vraća ${code("Option")}, jer nije svaki broj znak. Vidi ${concept("char-from", "char::from")}.</li>
        <li>${code("match open.last()")} razdvaja koren od svih ostalih bez posebne promenljive. Vidi ${concept("match", "match")}.</li>
        <li>Roditelj je već u ${code("Rc<RefCell>")} kad mu dete stigne, pa se menja kroz ${concept("borrow-i-borrow-mut", "borrow_mut")}. Pozajmljivanje traje samo tu jednu naredbu.</li>
        <li>Broj dece čitač ne zna unapred, pa njegov ${code("Vec")} raste: prvo na četiri mesta, pa duplo. To je cena čitanja od početka.</li></ul>`],
    ],
  };

  LC.start({
    number: 428, title: "Serialize and Deserialize N-ary Tree", difficulty: "Teško", url: "https://leetcode.com/problems/serialize-and-deserialize-n-ary-tree/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "stablo",
      summary: "Stablo sa proizvoljnim brojem dece pretvori u tekst, i iz tog teksta vrati isto stablo.",
      topics: ["N-ary tree", "Recursion", "Strings"],
      techniques: ["Bit packing", "Bottom-up tree recursion", "Length prefix", "Level-order traversal", "Recursion", "Serialization", "Tree traversal"],
      structures: ["N-ary tree", "Stack", "String", "VecDeque"],
      rust: ["? operator", "borrow and borrow_mut", "char::from", "clone", "extend", "format!", "impl and methods", "let else", "match", "parse", "push and pop", "Rc and RefCell", "rev", "split", "Vec::drain", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 46 }],
      presets: [
        { label: "Iste vrednosti", values: { t: "7, null, 3, 2, 3, null, 5, null, null, 5" } },
        { label: "LeetCode 1", values: { t: "1, null, 3, 2, 4, null, 5, 6" } },
        { label: "Prazno stablo", values: { t: "" } },
        { label: "Jedan čvor", values: { t: "0" } },
        { label: "Lanac", values: { t: "1, null, 2, null, 3, null, 4, null, 5" } },
        { label: "Jedan sa mnogo dece", values: { t: "9, null, 1, 2, 3, 4, 5, 6, 7" } },
        { label: "Najveće vrednosti", values: { t: "10000, null, 0, 10000, null, null, 10000, 0" } },
      ],
      parse(v) {
        let root;
        try { root = nary.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = preorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (nary.levels(root).length > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x.val < 0 || x.val > MAX_VAL)) throw new Error("stablo: vrednosti su od 0 do 10.000.");
        for (const x of all) x.val = x.val || 0; // -0 iz unosa je obična nula
        return { root };
      },
      random(rnd) {
        const n = Math.floor(rnd() * (MAX_NODES + 1)), span = [2, 10, MAX_VAL + 1][Math.floor(rnd() * 3)], all = [];
        for (let i = 0; i < n; i++) {
          const node = { val: Math.floor(rnd() * span), children: [], depth: 1 };
          if (i) { const free = all.filter((x) => x.depth < MAX_LEVELS), up = free[Math.floor(rnd() * free.length)]; node.depth = up.depth + 1; up.children.push(node); }
          all.push(node);
        }
        return { root: nary.parse(nary.format(all[0])) };
      },
      /** Nezavisno od scena: odgovor se pročita kao stablo i uporedi čvor po čvor. */
      valid({ root }, a) {
        const same = (x, y) => (!x || !y ? x === y : x.val === y.val && x.children.length === y.children.length && x.children.every((c, i) => same(c, y.children[i])));
        return same(root, nary.parse(a));
      },
    },
    scenes: [task, marker, byLevel, counted, twoBits],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["both", "oba koraka"], ["write", "samo serialize"], ["read", "samo deserialize"], ["deep", "duboke grane"], ["wide", "sve pod korenom"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za jedno stablo. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugo stablo, sa vrednostima od 0 do 10.000. U prva tri merenja je roditelj svakog čvora nasumičan raniji čvor. „Duboke grane“ su grane od 999 čvorova ispod korena, a „sve pod korenom“ je jedan čvor sa svom decom; oba mere pisanje i čitanje zajedno. Pravljenje ulaza i oslobađanje oba stabla se ne mere.",
      verdictTitle: "Izabrano: dete i brat, dva bita",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const names = { end_marker: "oznaka kraja", levels: "nivo po nivo", child_count: "broj dece" }, kinds = { both: "oba koraka", write: "pisanje", read: "čitanje", deep: "duboke grane", wide: "sve pod korenom" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.two_links * 0.97).map((k) => `${kinds[l]}, n = ${num(o.n)}, ${names[k]}: ${t(o[k])} prema ${t(o.two_links)}`)));
        const b = at("both", 10000), d = at("deep", 10000), w = at("wide", 10000);
        return `<p>Sva četiri rešenja su O(n), pa odlučuju merenje i dužina poruke. Za 10.000 čvorova nasumičnog oblika oba koraka zajedno traju ${t(b.two_links)}, prema ${t(b.child_count)} za broj dece, ${t(b.end_marker)} za oznaku kraja i ${t(b.levels)} za nivoe.</p>
        <ul><li><b>Prema ciframa:</b> oznaka kraja u istom merenju traje ${x(b.end_marker, b.two_links)}, a nivo po nivo ${x(b.levels, b.two_links)} puta koliko izabrano.</li>
        <li><b>Prema broju dece:</b> razlika u vremenu je manja nego prema ciframa. Za 10.000 čvorova je odnos ${x(b.child_count, b.two_links)} kod nasumičnog oblika, ${x(d.child_count, d.two_links)} kod dubokih grana i ${x(w.child_count, w.two_links)} kad je sve pod korenom. Poruka uz to nikad nije duža: 29.456 prema 37.824 bajta u primeru sa po troje dece.</li>
        <li><b>Gde izabrano gubi u brzini, razlike preko 3 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom obliku i veličini"}.</li>
        <li><b>Gde gubi inače:</b> poruka se ne može čitati okom, i važi samo za vrednosti od 0 do 13.823. Bez te granice bi izbor bio isti zapis sa dva bita, ali sa vrednostima u bajtovima, ili oznaka kraja kad poruku čita čovek.</li></ul>`;
      },
      article: [
        ["Kako svako beleži oblik", `
          <p>Bajtovi su za 10.000 čvorova sa po troje dece i vrednostima ravnomerno od 0 do 10.000. Isto je izmereno i kad su svi čvorovi pod korenom: menja se samo broj dece, i to za dva bajta.</p>
          <table><thead><tr><th>rešenje</th><th>oblik</th><th>zapis čvora</th><th>bajtova</th></tr></thead><tbody>
          <tr><td>oznaka kraja</td><td>taraba posle poslednjeg deteta</td><td>cifre, zarez, taraba, zarez</td><td>68.891</td></tr>
          <tr><td>nivo po nivo</td><td>taraba posle svake grupe</td><td>cifre, zarez, taraba, zarez</td><td>68.891</td></tr>
          <tr><td>broj dece</td><td>broj uz vrednost</td><td>dva znaka</td><td>37.824</td></tr>
          <tr><td>dete i brat</td><td>dva bita uz vrednost</td><td>jedan znak</td><td>29.456</td></tr></tbody></table>`],
        ["Šta je od toga oblik, a šta cifre", `
          <p>Prva dva rešenja pišu ciframa, a druga dva jednim znakom po broju, pa poređenje nije samo između načina da se zabeleži oblik. Kad se oduzmu same vrednosti, za oblik ostaje: 20.000 bajtova za tarabe sa zarezima, 10.000 za broj dece, a za dva bita ništa osim što vrednost pomnožena sa 4 češće traži tri bajta umesto dva.</p>
          <p>I broj dece i dva bita mogu da se pišu ciframa. Tada su poruke duže, ali vrede za svaki ${code("i32")}.</p>`],
        ["Dubina i širina", `
          <p>Stablo može da bude nezgodno na dva načina. Dubina smeta samo prvom rešenju, jer je na stack-u po jedan poziv za svaki nivo. Zadatak je ograničava na 1.000. Ostala tri su u testu prošla i lanac od 300.000 čvorova.</p>
          <p>Širina smeta memoriji ostalih: čvor sa 9.999 dece ih sve stavi na stek ili u red. To je na heap-u i ne ruši program. Ko i to želi da izbegne, na steku umesto same dece drži mesto do kog se u spisku stiglo, po jedno za svaki nivo.</p>`],
        ["U stvarnom programu", `
          <p>Stablo sa mnogo dece je oblik foldera, komentara i JSON-a. Za čuvanje se obično uzme gotova biblioteka, i to je prvo rešenje: zagrade umesto taraba. Kad je stablo duboko ili poruka mora da bude mala, uzima se niz čvorova sa podatkom o obliku uz svaki.</p>
          <p>Između broja dece i dva bita odlučuje ko piše. Broj dece mora da se zna pre prvog deteta, a dva bita traže samo da se zna da li posle ovog deteta ima još jedno. Čitač sa dva bita uz to vraća roditelja odmah, dok poruka još stiže.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zagrade, ${code("1(3(5 6)2 4)")}.</b> Isto što i oznaka kraja, samo bez oznake za listove. Poruka je kraća, a čitanje ima jedan slučaj više.</li>
          <li><b>Pravo pretvaranje u binarno stablo</b>, pa zapis iz zadatka 297. Daje iste bitove kao četvrto rešenje, a usput zauzme još n čvorova.</li>
          <li><b>Broj dece, čitan od početka.</b> Rekurzija koja pročita vrednost i broj, pa toliko puta pozove samu sebe. Ista poruka, a dubina opet zavisi od stabla.</li>
          <li><b>Redni broj roditelja uz svaki čvor.</b> Tako stoji u bazama. Čvorovi smeju da dođu bilo kojim redom, ali redni broj roditelja košta više od dva bita.</li></ul>`],
      ],
    },
  });
})();
